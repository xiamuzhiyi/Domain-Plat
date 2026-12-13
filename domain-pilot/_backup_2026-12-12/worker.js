/**
 * Domain Pilot · Cloudflare Worker
 * 静态页面托管 + 域名管理 API（D1）
 * 不依赖 Node API，可直接部署到 Cloudflare Workers。
 */

const COOKIE_NAME = 'dp_session';
const SESSION_DAYS = 7;
const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

// 「永久有效」统一用哨兵日期存库：不改表结构、排序与分档逻辑全部照旧，展示层换成「永久有效」
const PERMANENT_DATE = '2099-12-31';
const PERMANENT_TERM = '长期';

// 部署后可以用 /api/health 里的 build 字段确认线上跑的是哪一版
const BUILD = '2026.12.12.3';

function isPermanent(row) {
  if (!row) return false;
  if (row.term === PERMANENT_TERM) return true;
  return String(row.expires_at || '') >= '2099-01-01';
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

// D1 里缺表时给出「该执行哪个 SQL」的明确提示，避免只看到 500
const MIGRATION_HINTS = {
  api_tokens: '数据库缺少 api_tokens 表，请在 D1 控制台执行 migration-004-api.sql',
  api_usage: '数据库缺少 api_usage 表，请在 D1 控制台执行 migration-004-api.sql',
  app_settings: '数据库缺少 app_settings 表，请在 D1 控制台执行 migration-003-settings.sql',
  domain_records: '数据库缺少 domain_records 表，请执行 schema.sql 建表',
};

function migrationHint(err) {
  const message = String(err?.message || err || '');
  const table = Object.keys(MIGRATION_HINTS).find((name) => message.includes(`no such table: ${name}`));
  return table ? MIGRATION_HINTS[table] : '';
}

export default {
  async fetch(request, env) {
    try {
      return await handleRequest(request, env);
    } catch (err) {
      console.error('[domain-pilot] unhandled error:', err?.stack || err);
      const hint = migrationHint(err);
      return json({ error: hint || '服务器内部错误', hint, detail: String(err?.message || err) }, 500);
    }
  },
};

export async function handleRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  if (path.startsWith('/api/')) {
    // CSRF 基础防护：写操作必须同源
    if (MUTATING.has(request.method)) {
      const origin = request.headers.get('Origin');
      if (origin && origin !== url.origin) {
        return json({ error: '请求来源不被允许' }, 403);
      }
    }

    if (path === '/api/health' && request.method === 'GET') {
      return json({ ok: true, service: 'domain-pilot', build: BUILD, time: new Date().toISOString() });
    }
    if (path === '/api/session' && request.method === 'GET') {
      return json({ authenticated: await isAuthed(request, env), demo: !env.ADMIN_PASSWORD });
    }
    if (path === '/api/login' && request.method === 'POST') {
      return await login(request, env);
    }
    if (path === '/api/logout' && request.method === 'POST') {
      return logout();
    }

    // 公开开发者 API：Bearer 令牌鉴权，不依赖浏览器会话
    if (path === '/api/v1/health' && request.method === 'GET') {
      return json({ ok: true, service: 'domain-pilot', api: 'v1', build: BUILD, time: new Date().toISOString() });
    }
    if (path.startsWith('/api/v1/')) return await handlePublicApi(request, env, path, url);

    if (!(await isAuthed(request, env))) {
      return json({ error: '请先登录', code: 'LOGIN_REQUIRED' }, 401);
    }

    if (path === '/api/domains' && request.method === 'GET') return await listDomains(url, env);
    if (path === '/api/domains' && request.method === 'POST') return await createDomain(request, env);
    if (path === '/api/export' && request.method === 'GET') return await exportCsv(env);
    if (path === '/api/import/lookup' && request.method === 'POST') return await lookupDomain(request, env);
    if (path === '/api/import/json' && request.method === 'POST') return await importJson(request, env);
    if (path === '/api/import/api' && request.method === 'POST') return await importFromApi(request, env);
    if (path === '/api/sync/batch' && request.method === 'POST') return await syncBatch(request, env);
    if (path === '/api/settings' && request.method === 'GET') return await getSettings(env);
    if (path === '/api/settings' && request.method === 'POST') return await saveSettings(request, env);
    if (path === '/api/tokens' && request.method === 'GET') return await listApiTokens(env);
    if (path === '/api/tokens' && request.method === 'POST') return await createApiToken(request, env);
    if (path === '/api/proxy' && request.method === 'POST') return await proxyRequest(request, env);

    const tokenDetail = path.match(/^\/api\/tokens\/(\d+)$/);
    if (tokenDetail && request.method === 'DELETE') return await revokeApiToken(Number(tokenDetail[1]), env);

    const detail = path.match(/^\/api\/domains\/(\d+)(?:\/(renew|sync))?$/);
    if (detail) {
      const id = Number(detail[1]);
      const action = detail[2];
      if (action === 'renew' && request.method === 'POST') return await renewDomain(id, env);
      if (action === 'sync' && request.method === 'POST') return await syncDomain(id, env);
      if (!action && request.method === 'PATCH') return await updateDomain(id, request, env);
      if (!action && request.method === 'DELETE') return await deleteDomain(id, env);
    }

    return json({ error: '接口不存在' }, 404);
  }

  return serveAsset(request, env, url);
}

/* ---------------------------------- 鉴权 ---------------------------------- */

async function isAuthed(request, env) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) return false;
  const cookie = parseCookie(request.headers.get('Cookie') || '')[COOKIE_NAME];
  if (!cookie) return false;
  const [payload, signature] = cookie.split('.');
  if (!payload || !signature) return false;
  const expected = await hmac(payload, env.SESSION_SECRET);
  if (!safeEqual(signature, expected)) return false;
  try {
    const data = JSON.parse(decodeBase64Url(payload));
    return data?.v === 1 && typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

async function login(request, env) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    return json({ error: '管理员密码未配置。请先执行 wrangler secret put ADMIN_PASSWORD 与 SESSION_SECRET。' }, 503);
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: '请求格式错误' }, 400);
  }
  if (typeof body?.password !== 'string') return json({ error: '请输入密码' }, 400);
  if (!safeEqual(body.password, env.ADMIN_PASSWORD)) {
    return json({ error: '密码不正确' }, 401);
  }
  const payload = encodeBase64Url(JSON.stringify({
    v: 1,
    exp: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
  }));
  const signature = await hmac(payload, env.SESSION_SECRET);
  return json({ ok: true }, 200, {
    'Set-Cookie': `${COOKIE_NAME}=${payload}.${signature}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}`,
  });
}

function logout() {
  return json({ ok: true }, 200, {
    'Set-Cookie': `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`,
  });
}

async function hmac(text, secret) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text));
  return encodeBase64Url(String.fromCharCode(...new Uint8Array(sig)));
}

function encodeBase64Url(str) {
  const bytes = typeof str === 'string' ? new TextEncoder().encode(str) : str;
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(str) {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function parseCookie(header) {
  const result = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    result[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return result;
}

/* -------------------------------- 域名数据 -------------------------------- */

const ALLOWED_FIELDS = [
  'name', 'term', 'status', 'dns_provider', 'registrar', 'registrar_url',
  'expires_at', 'cert_expires_at', 'ips', 'tags', 'note', 'auto_renew',
];

async function listDomains(url, env) {
  const result = await env.DB.prepare('SELECT * FROM domains').all();
  const rows = (result.results || []).map(normalizeRow).map(decorate);
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const status = url.searchParams.get('status') || '';
  const dns = url.searchParams.get('dns') || '';
  const expiry = url.searchParams.get('expiry') || '';
  const sort = url.searchParams.get('sort') || 'expires_asc';

  let items = rows.filter((row) => {
    if (status && row.status !== status) return false;
    if (dns && row.dns_provider !== dns) return false;
    if (expiry && expiryBucket(row) !== expiry) return false;
    if (!q) return true;
    return [row.name, row.registrar, row.dns_provider, row.ips.join(' '), row.tags.join(' '), row.note]
      .join(' ').toLowerCase().includes(q);
  });

  const comparators = {
    expires_asc: (a, b) => a.expires_at.localeCompare(b.expires_at),
    expires_desc: (a, b) => b.expires_at.localeCompare(a.expires_at),
    cert_asc: (a, b) => (a.cert_expires_at || '9999').localeCompare(b.cert_expires_at || '9999'),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  items.sort(comparators[sort] || comparators.expires_asc);

  return json({ items, total: items.length, stats: buildStats(rows) });
}

// 到期分档：normal > 30 天，soon 0–30 天，expired < 0 天。统计与筛选共用同一口径。
function expiryBucket(row) {
  const days = row.days_left;
  if (days === null || days === undefined) return 'normal';
  if (days < 0) return 'expired';
  if (days <= 30) return 'soon';
  return 'normal';
}

function buildStats(rows) {
  const active = rows.filter((r) => r.status === '使用中').length;
  const soon = rows.filter((r) => expiryBucket(r) === 'soon').length;
  const expired = rows.filter((r) => expiryBucket(r) === 'expired').length;
  const normal = rows.filter((r) => expiryBucket(r) === 'normal').length;
  const expiring30 = soon;
  const certAlert = rows.filter((r) => r.cert_days_left !== null && r.cert_days_left <= 60).length;
  const dnsMap = {};
  for (const row of rows) dnsMap[row.dns_provider] = (dnsMap[row.dns_provider] || 0) + 1;
  return { total: rows.length, active, expiring30, soon, expired, normal, certAlert, dnsMap };
}

async function createDomain(request, env) {
  const body = await readJson(request);
  if (!body) return json({ error: '请求格式错误' }, 400);
  const data = validate(body);
  if (data.error) return json({ error: data.error }, 400);

  const now = nowText();
  try {
    await env.DB.prepare(`
      INSERT INTO domains (name, term, status, dns_provider, registrar, registrar_url,
        expires_at, cert_expires_at, ips, tags, note, auto_renew,
        registered_at, rdap_status, last_synced_at, dns_records, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      data.name, data.term, data.status, data.dns_provider, data.registrar, data.registrar_url,
      data.expires_at, data.cert_expires_at, JSON.stringify(data.ips), JSON.stringify(data.tags),
      data.note, data.auto_renew ? 1 : 0, data.registered_at || null, data.rdap_status,
      data.last_synced_at || null, JSON.stringify(data.dns_records), now, now
    ).run();
  } catch (err) {
    if (String(err?.message || '').includes('UNIQUE')) return json({ error: '该域名已存在' }, 409);
    throw err;
  }
  return json({ ok: true, item: decorate(normalizeRow(await findRow(env, data.name))) }, 201);
}

async function updateDomain(id, request, env) {
  const existing = await env.DB.prepare('SELECT * FROM domains WHERE id = ?').bind(id).first();
  if (!existing) return json({ error: '域名不存在' }, 404);
  const body = await readJson(request);
  if (!body) return json({ error: '请求格式错误' }, 400);

  const merged = { ...normalizeRow(existing), ...body };
  const data = validate(merged);
  if (data.error) return json({ error: data.error }, 400);

  try {
    await env.DB.prepare(`
      UPDATE domains SET name=?, term=?, status=?, dns_provider=?, registrar=?, registrar_url=?,
        expires_at=?, cert_expires_at=?, ips=?, tags=?, note=?, auto_renew=?,
        registered_at=?, rdap_status=?, last_synced_at=?, dns_records=?, updated_at=?
      WHERE id=?
    `).bind(
      data.name, data.term, data.status, data.dns_provider, data.registrar, data.registrar_url,
      data.expires_at, data.cert_expires_at, JSON.stringify(data.ips), JSON.stringify(data.tags),
      data.note, data.auto_renew ? 1 : 0, data.registered_at || null, data.rdap_status,
      data.last_synced_at || null, JSON.stringify(data.dns_records), nowText(), id
    ).run();
  } catch (err) {
    if (String(err?.message || '').includes('UNIQUE')) return json({ error: '该域名已存在' }, 409);
    throw err;
  }
  const row = await env.DB.prepare('SELECT * FROM domains WHERE id = ?').bind(id).first();
  return json({ ok: true, item: decorate(normalizeRow(row)) });
}

async function renewDomain(id, env) {
  const row = await env.DB.prepare('SELECT * FROM domains WHERE id = ?').bind(id).first();
  if (!row) return json({ error: '域名不存在' }, 404);
  const item = decorate(normalizeRow(row));
  if (item.permanent) return json({ error: '该域名已标记为永久有效，无需续期' }, 400);
  const base = new Date(item.expires_at + 'T00:00:00Z');
  const today = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z');
  const start = base > today ? base : today;
  const years = termYears(item.term);
  start.setUTCFullYear(start.getUTCFullYear() + years);
  const next = start.toISOString().slice(0, 10);

  await env.DB.prepare("UPDATE domains SET expires_at = ?, renewed_at = ?, status = '使用中', updated_at = ? WHERE id = ?")
    .bind(next, new Date().toISOString().slice(0, 10), nowText(), id).run();
  return json({ ok: true, previous_expires_at: item.expires_at, expires_at: next });
}

async function deleteDomain(id, env) {
  await env.DB.prepare('DELETE FROM domains WHERE id = ?').bind(id).run();
  return json({ ok: true });
}

async function exportCsv(env) {
  const result = await env.DB.prepare('SELECT * FROM domains ORDER BY expires_at ASC').all();
  const header = ['域名', '期限', '状态', 'DNS服务商', '注册商', '注册商链接', '注册日期', '域名到期', '证书到期', '解析IP', '解析记录', '标签', '备注'];
  const lines = [header, ...(result.results || []).map(normalizeRow).map((r) => [
    r.name, r.term, r.status, r.dns_provider, r.registrar, r.registrar_url, r.registered_at, r.expires_at,
    r.cert_expires_at || '', r.ips.join(' '),
    (r.dns_records || []).map((rec) => `${rec.type} ${rec.name} → ${rec.content}`).join('; '),
    r.tags.join(' '), r.note,
  ])];
  const csv = '\uFEFF' + lines.map((cols) => cols.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="domain-pilot-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

/* ---------------------------- 注册信息 / DNS 导入 ---------------------------- */

const DOMAIN_RE = /^(\*\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;
const DNS_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS', 'CAA'];
const DOH_ENDPOINTS = [
  'https://doh.pub/dns-query',
  'https://dns.alidns.com/resolve',
  'https://cloudflare-dns.com/dns-query',
];
const DNS_TYPE_ID = { 1: 'A', 2: 'NS', 5: 'CNAME', 6: 'SOA', 15: 'MX', 16: 'TXT', 28: 'AAAA', 257: 'CAA' };

function cleanDomain(input) {
  return String(input || '').trim().toLowerCase()
    .replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '').replace(/:\d+$/, '');
}

async function lookupDomain(request, env) {
  const body = await readJson(request);
  if (!body) return json({ error: '请求格式错误' }, 400);
  const domain = cleanDomain(body.domain);
  if (!DOMAIN_RE.test(domain) || domain.startsWith('*.')) {
    return json({ error: '请输入有效的域名，例如 example.com' }, 400);
  }

  const provider = ['auto', 'cloudflare', 'dnspod', 'aliyun', 'doh'].includes(body.provider) ? body.provider : 'auto';
  const [rdapResult, dnsResult] = await Promise.allSettled([
    fetchRdap(domain),
    fetchDomainDns(domain, env, provider),
  ]);

  const registration = rdapResult.status === 'fulfilled'
    ? rdapResult.value
    : { error: reasonText(rdapResult.reason) };
  const dns = dnsResult.status === 'fulfilled'
    ? dnsResult.value
    : { configured: false, records: [], ips: [], error: reasonText(dnsResult.reason) };

  if (registration.error && dns.error) {
    return json({ error: `注册信息与解析记录查询均失败：${registration.error}；${dns.error}` }, 502);
  }
  return json({ domain, registration, dns, suggestion: buildSuggestion(domain, registration, dns) });
}

async function syncDomain(id, env) {
  const row = await env.DB.prepare('SELECT * FROM domains WHERE id = ?').bind(id).first();
  if (!row) return json({ error: '域名不存在' }, 404);
  const current = normalizeRow(row);
  const [rdapResult, dnsResult] = await Promise.allSettled([
    fetchRdap(current.name),
    fetchDomainDns(current.name, env, 'auto'),
  ]);
  const registration = rdapResult.status === 'fulfilled' ? rdapResult.value : { error: reasonText(rdapResult.reason) };
  const dns = dnsResult.status === 'fulfilled' ? dnsResult.value : { error: reasonText(dnsResult.reason) };

  if (registration.error && dns.error) {
    return json({ error: `${registration.error}；${dns.error}` }, 502);
  }

  const next = { ...current, last_synced_at: new Date().toISOString() };
  if (!registration.error) {
    if (registration.registrar) next.registrar = registration.registrar;
    if (registration.registrarUrl) next.registrar_url = registration.registrarUrl;
    if (registration.expiration) next.expires_at = registration.expiration;
    if (registration.registration) next.registered_at = registration.registration;
    if (registration.status?.length) next.rdap_status = registration.status.join('; ');
  }
  const suggestion = buildSuggestion(current.name, registration, dns);
  if (!dns.error && dns.configured) {
    next.dns_provider = suggestion.dns_provider || next.dns_provider;
    next.dns_records = dns.records || [];
    if (dns.ips?.length) next.ips = dns.ips;
  }

  const data = validate(next);
  if (data.error) return json({ error: data.error }, 400);
  await env.DB.prepare(`
    UPDATE domains SET registrar=?, registrar_url=?, registered_at=?, rdap_status=?,
      expires_at=?, ips=?, dns_records=?, dns_provider=?, last_synced_at=?, updated_at=?
    WHERE id=?
  `).bind(
    data.registrar, data.registrar_url, data.registered_at || null, data.rdap_status,
    data.expires_at, JSON.stringify(data.ips), JSON.stringify(data.dns_records),
    data.dns_provider, data.last_synced_at, nowText(), id
  ).run();

  const updated = normalizeRow(await env.DB.prepare('SELECT * FROM domains WHERE id = ?').bind(id).first());
  return json({ ok: true, item: decorate(updated), registration, dns });
}

// 分批拉取解析记录：每次只处理少量域名，避免一次请求打满 Worker 的子请求上限
async function syncBatch(request, env) {
  const body = (await readJson(request)) || {};
  const mode = body.mode === 'all' ? 'all' : 'pending';
  const limit = clampNumber(body.limit, 4, 1, 8);

  let rows;
  if (mode === 'all') {
    const cursor = clampNumber(body.cursor, 0, 0, Number.MAX_SAFE_INTEGER);
    rows = await env.DB.prepare(
      'SELECT id, name, dns_provider, ips, last_synced_at FROM domains WHERE id > ? ORDER BY id ASC LIMIT ?'
    ).bind(cursor, limit).all();
  } else {
    rows = await env.DB.prepare(
      'SELECT id, name, dns_provider, ips, last_synced_at FROM domains WHERE last_synced_at IS NULL ORDER BY id ASC LIMIT ?'
    ).bind(limit).all();
  }

  const list = rows.results || [];
  let updated = 0;
  const failed = [];
  let nextCursor = Number(body.cursor) || 0;

  for (const row of list) {
    nextCursor = Math.max(nextCursor, Number(row.id) || 0);
    try {
      const dns = await fetchDomainDns(row.name, env, 'auto');
      if (dns.error || !dns.configured) {
        failed.push({ name: row.name, reason: String(dns.error || '未配置 DNS 数据源').slice(0, 120) });
        continue;
      }
      const records = dns.records || [];
      const ips = dns.ips?.length ? dns.ips : null;
      const provider = !row.dns_provider || row.dns_provider === '待确认'
        ? ({ 'Cloudflare API': 'Cloudflare', 'DNSPod API': 'DNSPod', '阿里云 DNS API': '阿里云' }[dns.source] || '其他 DNS')
        : row.dns_provider;
      await env.DB.prepare(`
        UPDATE domains SET dns_records = ?, ips = ?, dns_provider = ?, last_synced_at = ?, updated_at = ?
        WHERE id = ?
      `).bind(
        JSON.stringify(records),
        JSON.stringify(ips || parseList(row.ips)),
        provider,
        new Date().toISOString(),
        nowText(),
        row.id
      ).run();
      updated++;
    } catch (err) {
      failed.push({ name: row.name, reason: reasonText(err).slice(0, 120) });
    }
  }

  let remaining = 0;
  let done = false;
  if (mode === 'all') {
    const rest = await env.DB.prepare('SELECT COUNT(*) AS total FROM domains WHERE id > ?').bind(nextCursor).first();
    remaining = Number(rest?.total || 0);
    done = list.length < limit || remaining === 0;
  } else {
    const rest = await env.DB.prepare('SELECT COUNT(*) AS total FROM domains WHERE last_synced_at IS NULL').first();
    remaining = Number(rest?.total || 0);
    done = remaining === 0;
  }

  return json({
    ok: true,
    mode,
    processed: list.length,
    updated,
    failed: failed.slice(0, 10),
    failed_count: failed.length,
    remaining,
    next_cursor: nextCursor,
    done,
  });
}

async function fetchRdap(domain) {
  const response = await timedFetch(
    `https://rdap.org/domain/${encodeURIComponent(domain)}`,
    { headers: { Accept: 'application/rdap+json', 'User-Agent': 'DomainPilot/1.0' } },
    10000
  );
  if (!response.ok) throw new Error(`RDAP 返回 ${response.status}`);
  const data = await response.json();
  const events = {};
  for (const event of data.events || []) {
    if (event.eventAction && event.eventDate) events[event.eventAction] = String(event.eventDate).slice(0, 10);
  }
  const entity = (data.entities || []).find((item) => (item.roles || []).includes('registrar'));
  return {
    source: 'RDAP',
    registrar: vcardValue(entity, 'fn') || entity?.handle || '',
    registrarUrl: vcardValue(entity, 'url') || (data.links || []).find((link) => link.rel === 'about')?.href || '',
    registration: events.registration || '',
    expiration: events.expiration || '',
    status: (data.status || []).slice(0, 20),
    nameservers: (data.nameservers || []).map((ns) => ns.ldhName).filter(Boolean).slice(0, 20),
  };
}

function vcardValue(entity, key) {
  const list = entity?.vcardArray?.[1];
  if (!Array.isArray(list)) return '';
  const item = list.find((entry) => Array.isArray(entry) && entry[0] === key);
  return item ? String(item[3] || '') : '';
}

async function fetchDomainDns(domain, env, provider = 'auto') {
  const notes = [];
  const wants = (name) => provider === 'auto' || provider === name;

  if (wants('cloudflare')) {
    if (env.CF_API_TOKEN) {
      try {
        const cf = await fetchCloudflareDns(domain, env.CF_API_TOKEN);
        if (cf.configured) return cf;
        if (cf.note) notes.push(cf.note);
      } catch (err) {
        notes.push(`Cloudflare API：${reasonText(err)}`);
      }
    } else if (provider === 'cloudflare') {
      notes.push('未配置 CF_API_TOKEN。');
    }
  }

  if (wants('dnspod')) {
    if (env.DNSPOD_SECRET_ID && env.DNSPOD_SECRET_KEY) {
      try {
        return await fetchDnspodDns(domain, env);
      } catch (err) {
        notes.push(`DNSPod API：${reasonText(err)}`);
      }
    } else if (provider === 'dnspod') {
      notes.push('未配置 DNSPOD_SECRET_ID / DNSPOD_SECRET_KEY。');
    }
  }

  if (wants('aliyun')) {
    if (env.ALIYUN_ACCESS_KEY_ID && env.ALIYUN_ACCESS_KEY_SECRET) {
      try {
        return await fetchAliyunDns(domain, env);
      } catch (err) {
        notes.push(`阿里云 DNS API：${reasonText(err)}`);
      }
    } else if (provider === 'aliyun') {
      notes.push('未配置 ALIYUN_ACCESS_KEY_ID / ALIYUN_ACCESS_KEY_SECRET。');
    }
  }

  if (provider !== 'doh' && notes.length && provider !== 'auto') {
    return { configured: false, source: 'none', records: [], ips: [], error: notes.join(' ') };
  }
  if (wants('doh') || provider === 'auto') {
    const doh = await fetchDohDns(domain);
    if (doh.error) return { ...doh, note: notes.join(' ') || doh.error };
    return { ...doh, note: [...notes, doh.note].filter(Boolean).join(' ') };
  }
  return { configured: false, source: 'none', records: [], ips: [], error: notes.join(' ') || '未配置任何 DNS API 凭证' };
}

async function fetchDnspodDns(domain, env) {
  const host = 'dnspod.tencentcloudapi.com';
  const action = 'DescribeRecordList';
  const contentType = 'application/json; charset=utf-8';
  const timestamp = Math.floor(Date.now() / 1000);
  const date = new Date(timestamp * 1000).toISOString().slice(0, 10);
  const payload = JSON.stringify({ Domain: domain, Offset: 0, Limit: 100 });
  const signedHeaders = 'content-type;host;x-tc-action';
  const canonicalHeaders = `content-type:${contentType}\nhost:${host}\nx-tc-action:${action.toLowerCase()}\n`;
  const canonicalRequest = `POST\n/\n\n${canonicalHeaders}\n${signedHeaders}\n${await sha256Hex(payload)}`;
  const stringToSign = `TC3-HMAC-SHA256\n${timestamp}\n${date}/dnspod/tc3_request\n${await sha256Hex(canonicalRequest)}`;
  const secretDate = await hmacBytes(`TC3${env.DNSPOD_SECRET_KEY}`, date);
  const secretService = await hmacBytes(secretDate, 'dnspod');
  const secretSigning = await hmacBytes(secretService, 'tc3_request');
  const signature = hexEncode(await hmacBytes(secretSigning, stringToSign));
  const authorization = `TC3-HMAC-SHA256 Credential=${env.DNSPOD_SECRET_ID}/${date}/dnspod/tc3_request, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const response = await timedFetch(`https://${host}/`, {
    method: 'POST',
    headers: {
      'Content-Type': contentType,
      'X-TC-Action': action,
      'X-TC-Timestamp': String(timestamp),
      'X-TC-Version': '2021-03-23',
      Authorization: authorization,
    },
    body: payload,
  }, 10000);
  const json = await response.json();
  const error = json?.Response?.Error;
  if (!response.ok || error) throw new Error(error ? `${error.Code}: ${error.Message}` : `DNSPod API ${response.status}`);
  const records = (json.Response?.RecordList || []).map((record) => ({
    type: String(record.Type || '').toUpperCase(),
    name: record.Name === '@' ? domain : `${record.Name || '@'}.${domain}`,
    content: String(record.Value || ''),
    ttl: Number(record.TTL) || 0,
    proxied: false,
    priority: record.MX ? Number(record.MX) : null,
  }));
  return {
    configured: true,
    source: 'DNSPod API',
    records,
    ips: records.filter((r) => ['A', 'AAAA'].includes(r.type)).map((r) => r.content),
    note: `通过腾讯云 DNSPod API 读取 ${records.length} 条解析记录。`,
  };
}

async function fetchAliyunDns(domain, env) {
  const params = {
    Action: 'DescribeDomainRecords',
    Version: '2015-01-09',
    Format: 'JSON',
    AccessKeyId: env.ALIYUN_ACCESS_KEY_ID,
    SignatureNonce: crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '') : String(Date.now() + Math.random()),
    SignatureMethod: 'HMAC-SHA1',
    SignatureVersion: '1.0',
    Timestamp: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    DomainName: domain,
    PageNumber: '1',
    PageSize: '100',
  };
  const canonical = Object.keys(params).sort()
    .map((key) => `${percentEncode(key)}=${percentEncode(String(params[key]))}`).join('&');
  const stringToSign = `GET&${percentEncode('/')}&${percentEncode(canonical)}`;
  const signature = await hmacSha1Base64(`${env.ALIYUN_ACCESS_KEY_SECRET}&`, stringToSign);
  const url = `https://alidns.aliyuncs.com/?${canonical}&Signature=${percentEncode(signature)}`;
  const response = await timedFetch(url, { headers: { Accept: 'application/json' } }, 10000);
  const json = await response.json();
  if (!response.ok || json?.Code) throw new Error(json?.Message || `阿里云 DNS API ${response.status}`);
  const records = (json?.DomainRecords?.Record || []).map((record) => ({
    type: String(record.Type || '').toUpperCase(),
    name: record.RR === '@' ? domain : `${record.RR || '@'}.${domain}`,
    content: String(record.Value || ''),
    ttl: Number(record.TTL) || 0,
    proxied: false,
    priority: record.Priority === undefined || record.Priority === null ? null : Number(record.Priority),
  }));
  return {
    configured: true,
    source: '阿里云 DNS API',
    records,
    ips: records.filter((r) => ['A', 'AAAA'].includes(r.type)).map((r) => r.content),
    note: `通过阿里云 DNS API 读取 ${records.length} 条解析记录。`,
  };
}

async function fetchDohDns(domain) {
  let lastError = '';
  for (const base of DOH_ENDPOINTS) {
    try {
      const groups = await Promise.all(DNS_TYPES.map((type) => queryDoh(base, domain, type)));
      const records = dedupeRecords(groups.flat().filter(Boolean));
      const host = new URL(base).hostname;
      return {
        configured: true,
        source: 'DNS-over-HTTPS',
        endpoint: host,
        records,
        ips: records.filter((r) => ['A', 'AAAA'].includes(r.type)).map((r) => r.content),
        note: records.length
          ? `通过 ${host} 读取 ${records.length} 条公开 DNS 记录；非 Cloudflare 托管也可查询。`
          : `通过 ${host} 查询成功，但该域名暂无公开 DNS 记录。`,
      };
    } catch (err) {
      lastError = reasonText(err);
    }
  }
  return {
    configured: false,
    source: 'none',
    records: [],
    ips: [],
    error: `公共 DNS 查询失败：${lastError}`,
  };
}

async function queryDoh(base, domain, type) {
  const url = `${base}?name=${encodeURIComponent(domain)}&type=${type}`;
  const response = await timedFetch(url, {
    headers: { Accept: 'application/dns-json', 'User-Agent': 'DomainPilot/1.0' },
  }, 8000);
  if (!response.ok) throw new Error(`DoH ${response.status}`);
  const json = await response.json();
  if (json.Status !== 0) return [];
  const answers = Array.isArray(json.Answer) ? json.Answer : [];
  return answers.map((answer) => {
    const parsed = parseDohRecord(type, answer.data);
    return {
      type: DNS_TYPE_ID[answer.type] || type,
      name: String(answer.name || domain).replace(/\.$/, ''),
      content: parsed.content,
      ttl: Number(answer.TTL) || 0,
      proxied: false,
      priority: parsed.priority,
    };
  });
}

function parseDohRecord(type, raw) {
  let value = String(raw ?? '');
  let priority = null;
  if (type === 'MX') {
    const match = value.match(/^(\d+)\s+(.+)$/);
    if (match) {
      priority = Number(match[1]);
      value = match[2];
    }
  }
  if (type === 'TXT') {
    value = value.replace(/^"|"$/g, '').replace(/"\s+"/g, ' ');
  }
  if (['CNAME', 'NS', 'MX'].includes(type) && value !== '.') value = value.replace(/\.$/, '');
  return { content: value.slice(0, 500), priority };
}

function dedupeRecords(records) {
  const seen = new Set();
  return records.filter((record) => {
    const key = `${record.type}|${record.name}|${record.content}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function guessDnsProvider(nameservers = []) {
  const text = nameservers.join(' ').toLowerCase();
  if (text.includes('cloudflare')) return 'Cloudflare';
  if (text.includes('dnspod') || text.includes('tencent')) return 'DNSPod';
  if (text.includes('aliyun') || text.includes('hichina')) return '阿里云';
  if (text.includes('huawei') || text.includes('hwclouds')) return '华为云';
  if (text.includes('godaddy')) return 'GoDaddy';
  if (text.includes('namesilo')) return 'Namesilo';
  return '';
}

async function fetchCloudflareDns(domain, token) {
  if (!token) {
    return {
      configured: false, source: 'none', records: [], ips: [],
      note: '未配置 CF_API_TOKEN。',
    };
  }
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  const zonesResponse = await timedFetch(
    `https://api.cloudflare.com/client/v4/zones?name=${encodeURIComponent(domain)}&status=active&per_page=5`,
    { headers }, 10000
  );
  const zonesJson = await zonesResponse.json();
  if (!zonesResponse.ok || !zonesJson.success) {
    throw new Error(zonesJson?.errors?.[0]?.message || `Cloudflare API 返回 ${zonesResponse.status}`);
  }
  const zone = (zonesJson.result || [])[0];
  if (!zone) {
    return { configured: false, source: 'none', records: [], ips: [], note: '该域名未在当前 Cloudflare 账户中找到 Zone。' };
  }
  const recordsResponse = await timedFetch(
    `https://api.cloudflare.com/client/v4/zones/${zone.id}/dns_records?per_page=100`,
    { headers }, 10000
  );
  const recordsJson = await recordsResponse.json();
  if (!recordsResponse.ok || !recordsJson.success) {
    throw new Error(recordsJson?.errors?.[0]?.message || `Cloudflare DNS API 返回 ${recordsResponse.status}`);
  }
  const records = (recordsJson.result || []).map((record) => ({
    type: String(record.type || '').toUpperCase(),
    name: record.name || '',
    content: record.content || '',
    ttl: record.ttl || 0,
    proxied: Boolean(record.proxied),
    priority: record.priority ?? null,
  }));
  return {
    configured: true,
    source: 'Cloudflare API',
    zone_id: zone.id,
    zone_name: zone.name,
    records,
    ips: records.filter((record) => ['A', 'AAAA'].includes(record.type)).map((record) => record.content),
    note: `通过 Cloudflare API 读取 ${records.length} 条解析记录（含代理状态与 TTL）。`,
  };
}

const TEXT_ENCODER = new TextEncoder();

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', TEXT_ENCODER.encode(text));
  return hexEncode(new Uint8Array(digest));
}

function hexEncode(bytes) {
  return Array.from(bytes).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hmacBytes(key, data) {
  const keyData = typeof key === 'string' ? TEXT_ENCODER.encode(key) : key;
  const cryptoKey = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, TEXT_ENCODER.encode(data)));
}

async function hmacSha1Base64(key, data) {
  const cryptoKey = await crypto.subtle.importKey('raw', TEXT_ENCODER.encode(key), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, TEXT_ENCODER.encode(data));
  let binary = '';
  for (const byte of new Uint8Array(signature)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function percentEncode(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}

async function timedFetch(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function reasonText(reason) {
  if (reason?.name === 'AbortError') return '查询超时';
  return String(reason?.message || reason || '未知错误');
}

function buildSuggestion(domain, registration = {}, dns = {}) {
  const years = yearsBetween(registration.registration, registration.expiration);
  const options = [1, 2, 3, 5, 10];
  const term = years
    ? `${['一', '两', '三', '五', '十'][options.indexOf(options.reduce((best, item) => Math.abs(item - years) < Math.abs(best - years) ? item : best))]}年期`
    : '一年期';
  return {
    name: domain,
    term,
    status: '使用中',
    dns_provider: guessDnsProvider(registration.nameservers) || (dns.source === 'Cloudflare API' ? 'Cloudflare' : '其他 DNS'),
    registrar: registration.registrar || '',
    registrar_url: registration.registrarUrl || '',
    expires_at: registration.expiration || '',
    registered_at: registration.registration || '',
    rdap_status: (registration.status || []).join('; '),
    ips: dns.ips || [],
    dns_records: dns.records || [],
    note: dns.configured
      ? `自动导入 · ${dns.records?.length || 0} 条记录 · ${dns.source || 'DNS'}`
      : '自动导入 · 来源 RDAP',
    last_synced_at: new Date().toISOString(),
  };
}

function yearsBetween(start, end) {
  if (!start || !end) return 0;
  const a = new Date(start + 'T00:00:00Z').getTime();
  const b = new Date(end + 'T00:00:00Z').getTime();
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return 0;
  return (b - a) / (365.25 * 86400000);
}

/* ------------------------------ 个性化设置 ------------------------------ */

const ACCENTS = {
  '#4ade80': ['#16a34a', 'rgba(74, 222, 128, .12)'],
  '#60a5fa': ['#2563eb', 'rgba(96, 165, 250, .12)'],
  '#a78bfa': ['#7c3aed', 'rgba(167, 139, 250, .12)'],
  '#fb923c': ['#ea580c', 'rgba(251, 146, 60, .12)'],
  '#f472b6': ['#db2777', 'rgba(244, 114, 182, .12)'],
};

async function readSettingsObject(env) {
  const result = await env.DB.prepare('SELECT key, value FROM app_settings').all();
  const values = {};
  for (const row of result.results || []) values[row.key] = row.value;
  return {
    avatar: values.avatar || '',
    background: values.background || '',
    accent: values.accent || '#4ade80',
  };
}

async function getSettings(env) {
  return json(await readSettingsObject(env));
}

async function saveSettings(request, env) {
  const body = await readJson(request);
  if (!body) return json({ error: '请求格式错误' }, 400);
  const values = {};

  for (const key of ['avatar', 'background']) {
    if (body[key] === undefined) continue;
    if (body[key] === null || body[key] === '') {
      values[key] = '';
      continue;
    }
    if (typeof body[key] !== 'string' || !validImageDataUrl(body[key])) {
      return json({ error: `${key === 'avatar' ? '头像' : '背景图'}格式不正确或超过 1.5 MB` }, 400);
    }
    values[key] = body[key];
  }

  if (body.accent !== undefined) {
    if (!ACCENTS[body.accent]) return json({ error: '主题色不在可选范围内' }, 400);
    values.accent = body.accent;
  }
  if (!Object.keys(values).length) return json({ error: '没有需要保存的设置' }, 400);

  const now = nowText();
  for (const [key, value] of Object.entries(values)) {
    await env.DB.prepare(`
      INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `).bind(key, value, now).run();
  }
  return json({ ok: true, settings: await readSettingsObject(env) });
}

function validImageDataUrl(value) {
  const match = String(value).match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
  return Boolean(match && match[2].length <= 2_000_000);
}

/* ------------------------------ 批量导入（JSON / 注册商 API） ------------------------------ */

const IMPORT_NAME_KEYS = ['name', 'domain', 'domainName', 'domain_name', 'DomainName', 'host', 'zone', 'zone_name'];
const IMPORT_EXPIRE_KEYS = ['expires_at', 'expirationDate', 'expiration', 'expires', 'expireDate', 'expiry', 'ExpirationDate', 'endDate', 'dueDate', 'expire_time'];
const IMPORT_REG_DATE_KEYS = ['registered_at', 'registrationDate', 'registration', 'RegistrationDate', 'createDate', 'createdAt', 'regDate'];
const IMPORT_REG_KEYS = ['registrar', 'system', 'registrarName', 'Registrar', 'platform'];
const IMPORT_REG_URL_KEYS = ['registrar_url', 'systemURL', 'registrarUrl', 'registrarURL', 'url'];
const IMPORT_STATUS_KEYS = ['status', 'domainStatus', 'domain_status'];
const IMPORT_TERM_KEYS = ['term', 'renewalPeriod', 'period', 'years'];
const IMPORT_NOTE_KEYS = ['note', 'registerAccount', 'remark', 'account', 'memo'];
const IMPORT_DNS_KEYS = ['dns_provider', 'dnsProvider', 'dns', 'nameserver_provider'];

function readPath(source, path) {
  if (!path) return undefined;
  let current = source;
  for (const key of String(path).split('.')) {
    if (current === null || current === undefined) return undefined;
    current = current[key.trim()];
  }
  return current;
}

// 界面占位符写的是「result / data / data.list」这种多候选形式，这里让斜杠和逗号都当候选分隔符
function readPathAny(source, spec) {
  if (!spec) return undefined;
  for (const candidate of String(spec).split(/[\/,，]/)) {
    const path = candidate.trim();
    if (!path) continue;
    const value = readPath(source, path);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
}

function pickField(raw, map, field, keys) {
  if (map && map[field]) {
    const value = readPathAny(raw, map[field]);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  for (const key of keys) {
    const value = readPath(raw, key);
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
}

function toDateText(value) {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'number') {
    const ms = value < 1e11 ? value * 1000 : value;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
  }
  const text = String(value).trim();
  const match = text.match(/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
  if (match) {
    return `${match[1]}-${String(match[2]).padStart(2, '0')}-${String(match[3]).padStart(2, '0')}`;
  }
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}

function yearsFromPeriod(value) {
  const text = String(value ?? '').toLowerCase();
  const num = Number((text.match(/\d+/) || [])[0]);
  if (!num) return 0;
  if (/year|年|yr/.test(text)) return num;
  if (/month|月/.test(text)) return Math.max(1, Math.round(num / 12));
  if (/day|天/.test(text)) return Math.max(1, Math.round(num / 365));
  return num;
}

function termLabel(years) {
  const map = { 1: '一年期', 2: '两年期', 3: '三年期', 5: '五年期', 10: '十年期' };
  return map[years] || `${Math.max(1, years)}年期`;
}

// 注册商 / 平台名归一化：备份数据里 system 可能是品牌名、裸域名，也可能是一段 URL
const PLATFORM_ALIASES = {
  spaceship: ['Spaceship', 'https://www.spaceship.com/'],
  'dpdns.org': ['DPDNS', 'https://dash.domain.digitalplat.org/'],
  'indevs.in': ['Indevs', 'https://domain.stackryze.com/login'],
  'ae.kg': ['AE.KG', 'https://registry.kevsrv.me/dashboard'],
  'eu.cc': ['EU.cc', 'https://www.gname.com/'],
  'dnsneko.com': ['DNSNeko', 'https://www.dnsneko.com'],
  'dnsneko': ['DNSNeko', 'https://www.dnsneko.com'],
  dnshe: ['DNSHE', 'https://www.dnshe.com'],
  hapdns: ['HapDNS', 'https://hapdns.com/'],
  digitalplat: ['DigitalPlat', 'https://dashboard.digitalplat.org/'],
  namecheap: ['Namecheap', 'https://www.namecheap.com/'],
  godaddy: ['GoDaddy', 'https://www.godaddy.com/'],
  cloudflare: ['Cloudflare', 'https://dash.cloudflare.com/'],
  'nic.ica': ['NIC.ICA', 'https://nic.ica'],
};

function platformLabel(system, urlValue) {
  const raw = String(system || '').trim();
  const url = String(urlValue || '').trim();
  const alias = PLATFORM_ALIASES[raw.toLowerCase()];
  if (alias) return { registrar: alias[0], url: url || alias[1] };
  if (/^https?:\/\//i.test(raw)) {
    try {
      const host = new URL(raw).hostname.replace(/^www\./, '');
      return { registrar: host, url: url || raw };
    } catch {
      return { registrar: raw, url };
    }
  }
  if (!raw) return { registrar: '—', url };
  return { registrar: raw.replace(/^www\./, ''), url: url || (/\./.test(raw) ? `https://${raw}` : '') };
}

function importStatus(expires) {
  const days = expires ? daysLeft(expires) : null;
  if (days === null) return '使用中';
  if (days < 0) return '已到期';
  if (days <= 30) return '待续期';
  return '使用中';
}

function extractImportList(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === 'object') {
    for (const key of ['items', 'domains', 'data', 'list', 'records', 'result']) {
      if (Array.isArray(parsed[key])) return parsed[key];
    }
  }
  return [];
}

function normalizeImportList(list, map = null) {
  const items = [];
  const invalid = [];
  list.forEach((raw, index) => {
    if (!raw || typeof raw !== 'object') {
      invalid.push({ index: index + 1, name: '', reason: '不是对象' });
      return;
    }
    const name = cleanDomain(pickField(raw, map, 'name', IMPORT_NAME_KEYS));
    if (!name || !DOMAIN_RE.test(name) || name.startsWith('*.')) {
      invalid.push({ index: index + 1, name: String(name || '').slice(0, 60), reason: '域名格式不正确' });
      return;
    }
    let expires = toDateText(pickField(raw, map, 'expires_at', IMPORT_EXPIRE_KEYS));
    // 免费子域名平台常把「永久」表示成 expires_at: null + never_expires: 1，
    // 直接留空会被当成缺日期拦下来，这里折成远端哨兵日期 + 长期
    const neverExpires = ['never_expires', 'neverExpires', 'permanent', 'is_permanent', 'no_expiry']
      .some((key) => {
        const value = readPath(raw, key);
        return value === 1 || value === true || value === '1' || value === 'true';
      });
    if (!expires && neverExpires) expires = '2099-12-31';
    const registered = toDateText(pickField(raw, map, 'registered_at', IMPORT_REG_DATE_KEYS));
    const rawTerm = pickField(raw, map, 'term', IMPORT_TERM_KEYS);
    const years = yearsFromPeriod(rawTerm) || Math.max(1, Math.round(yearsBetween(registered, expires)) || 0);
    // 有的平台用 2099 / 4102415999 表示「长期」，按注册日推算会得到 73 年期这种离谱值；
    // 只有「没给期限、纯靠日期推算」时才折叠成长期，显式写了 99 年期的数据保持原样
    const longTerm = !rawTerm && years > 30;
    const platform = platformLabel(
      pickField(raw, map, 'registrar', IMPORT_REG_KEYS),
      pickField(raw, map, 'registrar_url', IMPORT_REG_URL_KEYS)
    );
    const explicitNote = String(pickField(raw, map, 'note', ['note', 'remark', 'memo']) || '').trim();
    const account = String(readPath(raw, 'registerAccount') || readPath(raw, 'account') || '').trim();
    const groups = String(readPath(raw, 'groups') || '').trim();
    items.push({
      name,
      term: longTerm ? PERMANENT_TERM : rawTerm && !years ? String(rawTerm).slice(0, 20) : termLabel(years || 1),
      status: importStatus(expires),
      permanent: longTerm || neverExpires,
      dns_provider: String(pickField(raw, map, 'dns_provider', IMPORT_DNS_KEYS) || '').trim().slice(0, 40) || '待确认',
      registrar: platform.registrar.slice(0, 80) || '—',
      registrar_url: platform.url.slice(0, 200),
      expires_at: expires,
      registered_at: registered,
      ips: [],
      tags: [],
      note: explicitNote || [account ? `账号 ${account}` : '', groups].filter(Boolean).join(' · ').slice(0, 200),
      auto_renew: false,
      dns_records: [],
    });
  });
  return { items, invalid };
}

function importStats(items) {
  const stats = { normal: 0, soon: 0, expired: 0, missing: 0 };
  for (const item of items) {
    if (!item.expires_at) { stats.missing++; continue; }
    const bucket = expiryBucket({ days_left: daysLeft(item.expires_at) });
    stats[bucket]++;
  }
  return stats;
}

// 预览里标出「已存在」，让用户导入前就知道哪些会被更新、哪些是新增
async function markExisting(items, env) {
  const names = [...new Set(items.map((item) => item.name).filter(Boolean))];
  const existing = new Set();
  for (let index = 0; index < names.length; index += 90) {
    const chunk = names.slice(index, index + 90);
    try {
      const result = await env.DB.prepare(
        `SELECT name FROM domains WHERE name IN (${chunk.map(() => '?').join(',')})`
      ).bind(...chunk).all();
      for (const row of result.results || []) existing.add(row.name);
    } catch {
      // 查询失败就当全部新增，不影响预览
    }
  }
  for (const item of items) item.exists = existing.has(item.name);
  return items.filter((item) => item.exists).length;
}

async function importJson(request, env) {
  const body = await readJson(request);
  if (!body) return json({ error: '请求格式错误' }, 400);

  // 写入模式：前端把预览里确认过的条目回传
  if (body.apply) {
    return await applyImport(body.items, env, body.tag || 'JSON 导入');
  }

  let parsed;
  if (Array.isArray(body.items)) {
    parsed = body.items;
  } else {
    const text = String(body.text || '').trim();
    if (!text) return json({ error: '请粘贴 JSON 内容，或选择备份文件' }, 400);
    if (text.length > 2_000_000) return json({ error: '内容过大，请分批导入（单次上限 2 MB）' }, 400);
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      return json({ error: `JSON 解析失败：${String(err.message || err).slice(0, 160)}` }, 400);
    }
  }

  const list = extractImportList(parsed);
  if (!list.length) {
    return json({ error: '没有找到域名数组。支持直接是数组，或对象中包含 items / domains / data 数组。' }, 400);
  }
  if (list.length > 500) return json({ error: `本次识别到 ${list.length} 条，超过单次 500 条上限，请分批导入` }, 400);

  const { items, invalid } = normalizeImportList(list);
  const existingCount = await markExisting(items, env);
  return json({
    ok: true,
    source: 'json',
    total: list.length,
    valid: items.length,
    existing_count: existingCount,
    invalid: invalid.slice(0, 30),
    invalid_count: invalid.length,
    items,
    stats: importStats(items),
  });
}

async function importFromApi(request, env) {
  const body = (await readJson(request)) || {};
  const source = ['custom', 'cloudflare'].includes(body.source) ? body.source : 'custom';
  const selfOrigin = new URL(request.url).origin;

  let target = '';
  let method = 'GET';
  let headerMap = {};
  let payload;
  let listPath = '';
  let map = body.map && typeof body.map === 'object' ? body.map : {};
  let sourceLabel = '自定义接口';

  if (source === 'cloudflare') {
    if (!env.CF_API_TOKEN) {
      return json({ error: '未配置 CF_API_TOKEN，无法读取 Cloudflare 域名列表' }, 501);
    }
    target = 'https://api.cloudflare.com/client/v4/zones?per_page=50&page=1';
    headerMap = { Authorization: `Bearer ${env.CF_API_TOKEN}` };
    listPath = 'result';
    map = { name: 'name', ...map };
    sourceLabel = 'Cloudflare Zones API';
  } else {
    target = String(body.url || '').trim();
    if (!target) return json({ error: '请填写接口地址' }, 400);
    if (target.startsWith('/')) target = new URL(target, selfOrigin).toString();
    const blocked = blockedTargetReason(target, selfOrigin);
    if (blocked) return json({ error: blocked }, 400);
    method = String(body.method || 'GET').toUpperCase();
    if (!['GET', 'POST', 'PUT', 'PATCH'].includes(method)) {
      return json({ error: `不支持的请求方法 ${method}` }, 400);
    }
    for (const line of String(body.headers || '').split('\n')) {
      const index = line.indexOf(':');
      if (index <= 0) continue;
      const key = line.slice(0, index).trim();
      const value = line.slice(index + 1).trim();
      if (!key) continue;
      if (['host', 'content-length', 'connection'].includes(key.toLowerCase())) continue;
      headerMap[key] = value;
    }
    if (body.headerObject && typeof body.headerObject === 'object') {
      Object.assign(headerMap, body.headerObject);
    }
    if (!Object.keys(headerMap).some((key) => key.toLowerCase() === 'user-agent')) {
      headerMap['User-Agent'] = 'DomainPilot/1.0';
    }
    if (!['GET', 'HEAD'].includes(method) && body.body) payload = String(body.body);
    listPath = String(body.list_path || '').trim();
  }

  let response;
  let note = '';
  if (['GET', 'HEAD'].includes(method) && body.body && String(body.body).trim()) {
    note = `${method} 请求不会携带请求体，已忽略「请求体」里的内容。分页 / 筛选参数请直接写进接口地址，例如 ?page=1&size=50。`;
  }
  try {
    response = await timedFetch(target, { method, headers: headerMap, body: payload, redirect: 'follow' }, 15000);
  } catch (err) {
    let host = target;
    try { host = new URL(target).host; } catch { /* 保留原始串 */ }
    return json({
      error: `接口请求失败（${host}）：${reasonText(err)}`,
      detail: '常见原因：域名拼写错误或尚未解析、目标站点只允许特定 IP 访问、缺少鉴权头、响应超过 15 秒。可先用浏览器或 curl 直接请求该地址，能拿到 JSON 再回来配置。',
    }, 502);
  }
  const text = await response.text();
  if (!response.ok) {
    return json({ error: `接口返回 ${response.status}：${text.replace(/\s+/g, ' ').slice(0, 200)}` }, 502);
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return json({ error: '接口返回的不是 JSON，无法解析域名列表' }, 502);
  }

  let list = listPath ? readPathAny(parsed, listPath) : parsed;
  if (!Array.isArray(list)) list = extractImportList(parsed);
  if (!Array.isArray(list) || !list.length) {
    return json({
      error: '没有从返回结果里找到域名数组',
      detail: listPath ? `「列表路径」${listPath} 取不到数组，检查路径写法（例如 result / data.list / data）` : '试试填写「列表路径」，例如 result、data 或 data.list',
      sample: text.slice(0, 500),
    }, 400);
  }

  const { items, invalid } = normalizeImportList(list.slice(0, 500), map);
  const existingCount = await markExisting(items, env);
  return json({
    ok: true,
    source,
    source_label: sourceLabel,
    note,
    total: list.length,
    valid: items.length,
    existing_count: existingCount,
    invalid: invalid.slice(0, 30),
    invalid_count: invalid.length,
    items,
    stats: importStats(items),
    sample: text.slice(0, 600),
  });
}

async function applyImport(items, env, tag) {
  if (!Array.isArray(items) || !items.length) return json({ error: '没有可导入的条目' }, 400);
  if (items.length > 500) return json({ error: '单次最多导入 500 条' }, 400);

  // 同一批里重复出现的域名只保留最后一条（后面的视为更新的数据）
  const deduped = [];
  const seen = new Map();
  for (const raw of items) {
    if (!raw || typeof raw !== 'object') continue;
    const key = String(raw.name || '').trim().toLowerCase();
    if (!key) { deduped.push(raw); continue; }
    if (seen.has(key)) deduped[seen.get(key)] = raw;
    else { seen.set(key, deduped.length); deduped.push(raw); }
  }

  const now = nowText();
  let inserted = 0;
  let updated = 0;
  const failed = [];

  // 先批量取回已存在行的标签与续期标记，导入时做合并而不是整行覆盖
  const names = deduped.map((item) => String(item.name || '').trim().toLowerCase()).filter(Boolean);
  const previous = new Map();
  for (let index = 0; index < names.length; index += 90) {
    const chunk = names.slice(index, index + 90);
    try {
      const result = await env.DB.prepare(
        `SELECT name, tags, auto_renew FROM domains WHERE name IN (${chunk.map(() => '?').join(',')})`
      ).bind(...chunk).all();
      for (const row of result.results || []) previous.set(row.name, row);
    } catch {
      // 取不到就当全部新增
    }
  }

  for (const raw of deduped) {
    const key = String(raw.name || '').trim().toLowerCase();
    const before = previous.get(key);
    const previousTags = before ? parseList(before.tags) : [];
    const payload = {
      ...raw,
      tags: [...new Set([...previousTags, ...(Array.isArray(raw.tags) ? raw.tags : []), tag])],
    };
    const data = validate(payload);
    if (data.error) {
      failed.push({ name: raw.name || '', reason: data.error });
      continue;
    }
    try {
      // 已存在则用最新数据覆盖（证书日 / 注册日 / IP / 解析记录 / 备注为空时保留旧值）
      await env.DB.prepare(`
        INSERT INTO domains (name, term, status, dns_provider, registrar, registrar_url,
          expires_at, cert_expires_at, ips, tags, note, auto_renew,
          registered_at, rdap_status, last_synced_at, dns_records, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(name) DO UPDATE SET
          term = excluded.term,
          status = excluded.status,
          dns_provider = CASE WHEN excluded.dns_provider IN ('', '待确认') THEN dns_provider ELSE excluded.dns_provider END,
          registrar = excluded.registrar,
          registrar_url = excluded.registrar_url,
          expires_at = excluded.expires_at,
          cert_expires_at = CASE WHEN COALESCE(excluded.cert_expires_at, '') = '' THEN cert_expires_at ELSE excluded.cert_expires_at END,
          registered_at = CASE WHEN COALESCE(excluded.registered_at, '') = '' THEN registered_at ELSE excluded.registered_at END,
          ips = CASE WHEN excluded.ips = '[]' THEN ips ELSE excluded.ips END,
          dns_records = CASE WHEN excluded.dns_records = '[]' THEN dns_records ELSE excluded.dns_records END,
          tags = excluded.tags,
          note = CASE WHEN excluded.note = '' THEN note ELSE excluded.note END,
          last_synced_at = COALESCE(excluded.last_synced_at, last_synced_at),
          auto_renew = MAX(auto_renew, excluded.auto_renew),
          updated_at = excluded.updated_at
      `).bind(
        data.name, data.term, data.status, data.dns_provider, data.registrar, data.registrar_url,
        data.expires_at, data.cert_expires_at, JSON.stringify(data.ips), JSON.stringify(data.tags),
        data.note, data.auto_renew ? 1 : 0, data.registered_at || null, data.rdap_status,
        data.last_synced_at || null, JSON.stringify(data.dns_records), now, now
      ).run();
      if (before) updated++;
      else inserted++;
    } catch (err) {
      failed.push({ name: data.name, reason: String(err?.message || err).slice(0, 160) });
    }
  }

  return json({
    ok: true,
    total: deduped.length,
    input_total: items.length,
    inserted,
    updated,
    skipped: 0,
    failed: failed.slice(0, 20),
    failed_count: failed.length,
  });
}

/* ------------------------------ 开发者 API 令牌 ------------------------------ */

const API_TOKEN_PREFIX = 'dp_live_';
const RATE_LIMIT_PER_MIN = 60;

function randomApiToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return API_TOKEN_PREFIX + encodeBase64Url(bytes);
}

function publicToken(row) {
  const scopes = parseList(row.scopes);
  return {
    id: row.id,
    name: row.name,
    prefix: row.prefix,
    scopes: scopes.length ? scopes : ['read'],
    can_write: scopes.includes('write'),
    created_at: row.created_at,
    last_used_at: row.last_used_at || '',
    revoked_at: row.revoked_at || '',
    active: !row.revoked_at,
  };
}

async function listApiTokens(env) {
  const result = await env.DB.prepare('SELECT * FROM api_tokens ORDER BY id DESC').all();
  const tokens = (result.results || []).map(publicToken);
  return json({
    tokens,
    active: tokens.filter((token) => token.active).length,
    rate_limit: RATE_LIMIT_PER_MIN,
  });
}

async function createApiToken(request, env) {
  const body = (await readJson(request)) || {};
  const name = String(body.name || '默认令牌').trim().slice(0, 40) || '默认令牌';
  const scopes = body.scope === 'write' ? ['read', 'write'] : ['read'];
  const token = randomApiToken();
  const hash = await sha256Hex(token);
  const prefix = token.slice(0, API_TOKEN_PREFIX.length + 6);

  await env.DB.prepare(`
    INSERT INTO api_tokens (name, prefix, token_hash, scopes, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).bind(name, prefix, hash, JSON.stringify(scopes), nowText()).run();

  const row = await env.DB.prepare('SELECT * FROM api_tokens WHERE token_hash = ?').bind(hash).first();
  // 明文令牌只在这里返回一次，之后任何接口都只给前缀
  return json({ ok: true, token, info: publicToken(row) }, 201);
}

async function revokeApiToken(id, env) {
  const row = await env.DB.prepare('SELECT * FROM api_tokens WHERE id = ?').bind(id).first();
  if (!row) return json({ error: '令牌不存在' }, 404);
  if (row.revoked_at) return json({ ok: true, already_revoked: true });
  await env.DB.prepare('UPDATE api_tokens SET revoked_at = ? WHERE id = ?').bind(nowText(), id).run();
  return json({ ok: true });
}

async function authenticateApiToken(request, env) {
  const header = request.headers.get('Authorization') || '';
  const bearer = header.match(/^Bearer\s+(\S+)$/i);
  const raw = (bearer ? bearer[1] : '') || request.headers.get('X-API-Key') || '';
  if (!raw) {
    return {
      error: json({
        error: '缺少访问令牌',
        hint: '在请求头中加入 Authorization: Bearer <令牌>',
        code: 'TOKEN_MISSING',
      }, 401, { 'WWW-Authenticate': 'Bearer' }),
    };
  }
  if (!raw.startsWith(API_TOKEN_PREFIX)) {
    return { error: json({ error: '令牌格式不正确', code: 'TOKEN_INVALID' }, 401) };
  }
  const hash = await sha256Hex(raw);
  const row = await env.DB.prepare('SELECT * FROM api_tokens WHERE token_hash = ?').bind(hash).first();
  if (!row) return { error: json({ error: '令牌无效', code: 'TOKEN_INVALID' }, 401) };
  if (row.revoked_at) return { error: json({ error: '令牌已被撤销', code: 'TOKEN_REVOKED' }, 401) };
  return { row, scopes: parseList(row.scopes) };
}

async function checkRateLimit(env, tokenId) {
  const windowStart = Math.floor(Date.now() / 60000);
  await env.DB.prepare(`
    INSERT INTO api_usage (token_id, window_start, count) VALUES (?, ?, 1)
    ON CONFLICT(token_id) DO UPDATE SET
      count = CASE WHEN window_start = excluded.window_start THEN count + 1 ELSE 1 END,
      window_start = excluded.window_start
  `).bind(tokenId, windowStart).run();
  const row = await env.DB.prepare('SELECT window_start, count FROM api_usage WHERE token_id = ?')
    .bind(tokenId).first();
  const count = Number(row?.count || 1);
  return {
    allowed: count <= RATE_LIMIT_PER_MIN,
    count,
    limit: RATE_LIMIT_PER_MIN,
    remaining: Math.max(0, RATE_LIMIT_PER_MIN - count),
    reset: (windowStart + 1) * 60,
  };
}

/* ------------------------------ 公开开发者 API ------------------------------ */

async function handlePublicApi(request, env, path, url) {
  const auth = await authenticateApiToken(request, env);
  if (auth.error) return auth.error;

  const rate = await checkRateLimit(env, auth.row.id);
  const rateHeaders = {
    'X-RateLimit-Limit': String(rate.limit),
    'X-RateLimit-Remaining': String(rate.remaining),
    'X-RateLimit-Reset': String(rate.reset),
    'X-RateLimit-Window': '60',
  };
  if (!rate.allowed) {
    const retryAfter = Math.max(1, rate.reset - Math.floor(Date.now() / 1000));
    return json({
      error: '请求过于频繁',
      detail: `每个令牌每分钟最多 ${rate.limit} 次请求，请在 ${retryAfter} 秒后重试`,
      code: 'RATE_LIMITED',
    }, 429, { ...rateHeaders, 'Retry-After': String(retryAfter) });
  }

  try {
    await env.DB.prepare('UPDATE api_tokens SET last_used_at = ? WHERE id = ?')
      .bind(nowText(), auth.row.id).run();
  } catch { /* 记录最近使用时间失败不影响请求 */ }

  const method = request.method;
  const needsWrite = auth.scopes.includes('write');
  const respond = async (response) => {
    const headers = new Headers(response.headers);
    for (const [key, value] of Object.entries(rateHeaders)) headers.set(key, value);
    return new Response(response.body, { status: response.status, headers });
  };

  if (path === '/api/v1/usage' && method === 'GET') {
    return respond(json({
      ok: true,
      data: { token: publicToken(auth.row), window_seconds: 60, used: rate.count, remaining: rate.remaining, limit: rate.limit },
    }));
  }

  if (path === '/api/v1/domains' && method === 'GET') {
    return respond(await apiDomains(url, env));
  }
  if (path === '/api/v1/records' && method === 'GET') {
    return respond(await apiRecords(url, env));
  }
  if (path === '/api/v1/records' && method === 'POST') {
    if (!needsWrite) return respond(json({ error: '该令牌只有读取权限', code: 'SCOPE_DENIED' }, 403));
    return respond(await apiCreateRecord(request, env));
  }
  if (path === '/api/v1/records' && method === 'DELETE') {
    if (!needsWrite) return respond(json({ error: '该令牌只有读取权限', code: 'SCOPE_DENIED' }, 403));
    return respond(await apiDeleteRecord(request, env, url));
  }

  const dnsMatch = path.match(/^\/api\/v1\/domains\/([^/]+)\/dns$/);
  if (dnsMatch && method === 'GET') return respond(await apiDomainDns(decodeURIComponent(dnsMatch[1]), url, env));
  const oneMatch = path.match(/^\/api\/v1\/domains\/([^/]+)$/);
  if (oneMatch && method === 'GET') return respond(await apiDomainOne(decodeURIComponent(oneMatch[1]), env));

  return respond(json({ error: '接口不存在', code: 'NOT_FOUND' }, 404));
}

async function loadDomainRows(env) {
  const result = await env.DB.prepare('SELECT * FROM domains').all();
  return (result.results || []).map(normalizeRow).map(decorate);
}

function publicDomain(row) {
  return {
    name: row.name,
    status: row.status,
    term: row.term,
    registrar: row.registrar,
    registrar_url: row.registrar_url,
    dns_provider: row.dns_provider,
    expires_at: row.expires_at,
    days_left: row.days_left,
    registered_at: row.registered_at,
    cert_expires_at: row.cert_expires_at,
    cert_days_left: row.cert_days_left,
    ips: row.ips,
    tags: row.tags,
    note: row.note,
    auto_renew: row.auto_renew,
    record_count: (row.dns_records || []).length,
    last_synced_at: row.last_synced_at,
    expiry_state: expiryBucket(row),
  };
}

async function apiDomains(url, env) {
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const status = url.searchParams.get('status') || '';
  const expiry = url.searchParams.get('expiry') || '';
  const limit = clampNumber(url.searchParams.get('limit'), 50, 1, 200);
  const offset = clampNumber(url.searchParams.get('offset'), 0, 0, 100000);
  const format = url.searchParams.get('format') || 'json';

  let rows = await loadDomainRows(env);
  rows = rows.filter((row) => {
    if (status && row.status !== status) return false;
    if (expiry && expiryBucket(row) !== expiry) return false;
    if (!q) return true;
    return [row.name, row.registrar, row.dns_provider, row.ips.join(' '), row.tags.join(' ')]
      .join(' ').toLowerCase().includes(q);
  });
  rows.sort((a, b) => a.expires_at.localeCompare(b.expires_at));

  const page = rows.slice(offset, offset + limit).map(publicDomain);
  if (format === 'csv') {
    return csvResponse('api-domains', [
      ['name', 'status', 'dns_provider', 'registrar', 'expires_at', 'days_left', 'cert_expires_at', 'ips', 'tags'],
      ...page.map((row) => [
        row.name, row.status, row.dns_provider, row.registrar, row.expires_at,
        row.days_left ?? '', row.cert_expires_at, row.ips.join(' '), row.tags.join(' '),
      ]),
    ]);
  }
  return json({
    ok: true,
    data: page,
    meta: { total: rows.length, returned: page.length, limit, offset, generated_at: new Date().toISOString() },
  });
}

async function apiDomainOne(host, env) {
  const name = cleanDomain(host);
  const row = (await loadDomainRows(env)).find((item) => item.name === name);
  if (!row) return json({ error: '域名不存在', code: 'DOMAIN_NOT_FOUND' }, 404);
  return json({ ok: true, data: publicDomain(row) });
}

async function apiDomainDns(host, url, env) {
  const name = cleanDomain(host);
  const row = (await loadDomainRows(env)).find((item) => item.name === name);
  if (!row) return json({ error: '域名不存在', code: 'DOMAIN_NOT_FOUND' }, 404);
  const format = url.searchParams.get('format') || 'json';
  const live = ['1', 'true', 'yes'].includes((url.searchParams.get('live') || '').toLowerCase());

  let records = row.dns_records || [];
  let source = 'cache';
  let note = '';
  if (live) {
    const dns = await fetchDomainDns(name, env, 'auto').catch((err) => ({ error: reasonText(err) }));
    if (dns?.error && !dns?.records?.length) {
      return json({ error: `实时查询失败：${dns.error}`, code: 'DNS_LOOKUP_FAILED' }, 502);
    }
    if (dns?.configured) {
      records = dns.records || records;
      source = dns.source || 'live';
      note = dns.note || '';
      await env.DB.prepare('UPDATE domains SET dns_records = ?, ips = ?, dns_provider = ?, last_synced_at = ?, updated_at = ? WHERE id = ?')
        .bind(JSON.stringify(records), JSON.stringify(dns.ips || row.ips), row.dns_provider, new Date().toISOString(), nowText(), row.id)
        .run();
    }
  }

  if (format === 'csv') {
    return csvResponse(`${name}-dns`, [
      ['type', 'name', 'content', 'ttl', 'proxied'],
      ...records.map((record) => [record.type, record.name, record.content, record.ttl || '', record.proxied ? 'true' : 'false']),
    ]);
  }
  return json({
    ok: true,
    data: records.map((record) => ({
      type: record.type,
      name: record.name,
      content: record.content,
      ttl: record.ttl || 0,
      proxied: Boolean(record.proxied),
      priority: record.priority ?? null,
    })),
    meta: { domain: name, count: records.length, source, note, live, generated_at: new Date().toISOString() },
  });
}

async function apiRecords(url, env) {
  const domain = cleanDomain(url.searchParams.get('domain') || '');
  const type = (url.searchParams.get('type') || '').toUpperCase();
  const format = url.searchParams.get('format') || 'json';
  const rows = await loadDomainRows(env);

  const flat = [];
  for (const row of rows) {
    if (domain && row.name !== domain) continue;
    for (const record of row.dns_records || []) {
      if (type && record.type !== type) continue;
      flat.push({
        domain: row.name,
        type: record.type,
        name: record.name,
        content: record.content,
        ttl: record.ttl || 0,
        proxied: Boolean(record.proxied),
      });
    }
  }

  if (format === 'csv') {
    return csvResponse('api-records', [
      ['domain', 'type', 'name', 'content', 'ttl', 'proxied'],
      ...flat.map((record) => [record.domain, record.type, record.name, record.content, record.ttl, record.proxied ? 'true' : 'false']),
    ]);
  }
  return json({ ok: true, data: flat, meta: { total: flat.length, generated_at: new Date().toISOString() } });
}

async function apiCreateRecord(request, env) {
  const body = (await readJson(request)) || {};
  const domain = cleanDomain(body.domain || body.zone);
  if (!DOMAIN_RE.test(domain)) return json({ error: 'domain 不正确，例如 example.com' }, 400);
  const sub = String(body.subdomain ?? body.name ?? '@').trim().replace(/\.$/, '');
  const type = String(body.type || 'A').toUpperCase();
  if (!['A', 'AAAA', 'CNAME', 'TXT', 'MX', 'CAA', 'NS', 'SRV'].includes(type)) {
    return json({ error: `不支持的记录类型 ${type}` }, 400);
  }
  const target = String(body.target ?? body.content ?? '').trim();
  if (!target) return json({ error: 'target 不能为空' }, 400);
  if (!env.CF_API_TOKEN) {
    return json({
      error: '写入解析需要配置 CF_API_TOKEN（DNS 编辑权限）',
      code: 'WRITE_NOT_CONFIGURED',
      detail: '当前只支持写入 Cloudflare 托管的域名；DNSPod / 阿里云 的写入接口尚未接入。',
    }, 501);
  }

  const fqdn = !sub || sub === '@' ? domain : `${sub}.${domain}`;
  const ttl = clampNumber(body.ttl, 1, 1, 86400);
  const payload = {
    type,
    name: fqdn,
    content: target,
    ttl: ttl === 1 ? 1 : ttl,
    proxied: type === 'A' || type === 'AAAA' ? Boolean(body.proxied) : false,
  };
  if (type === 'MX' && body.priority !== undefined) payload.priority = clampNumber(body.priority, 10, 0, 65535);

  let zone;
  try {
    zone = await findCloudflareZone(domain, env.CF_API_TOKEN);
  } catch (err) {
    return json({ error: `Cloudflare 查询失败：${reasonText(err)}`, code: 'PROVIDER_ERROR' }, 502);
  }
  if (!zone) {
    return json({
      error: `域名 ${domain} 不在当前 Cloudflare 账户中`,
      code: 'ZONE_NOT_FOUND',
      detail: '如果该域名托管在 DNSPod / 阿里云，请在该服务商控制台修改解析。',
    }, 409);
  }

  try {
    const result = await cloudflareRequest(env.CF_API_TOKEN, `/zones/${zone.id}/dns_records`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await refreshDomainRecords(domain, env);
    return json({ ok: true, data: { zone_id: zone.id, ...publicRecord(result.result) }, meta: { applied: true } }, 201);
  } catch (err) {
    return json({ error: `写入失败：${reasonText(err)}`, code: 'WRITE_FAILED' }, 502);
  }
}

async function apiDeleteRecord(request, env, url) {
  const body = (await readJson(request)) || {};
  const domain = cleanDomain(body.domain || url.searchParams.get('domain') || '');
  if (!DOMAIN_RE.test(domain)) return json({ error: 'domain 不正确，例如 example.com' }, 400);
  const sub = String(body.subdomain ?? body.name ?? url.searchParams.get('subdomain') ?? '').trim().replace(/\.$/, '');
  const type = String(body.type || url.searchParams.get('type') || '').toUpperCase();
  const target = String(body.target ?? body.content ?? url.searchParams.get('target') ?? '').trim();
  if (!sub && !type && !target) {
    return json({ error: '请至少指定 subdomain / type / target 之一，避免误删整域记录' }, 400);
  }
  if (!env.CF_API_TOKEN) {
    return json({
      error: '删除解析需要配置 CF_API_TOKEN（DNS 编辑权限）',
      code: 'WRITE_NOT_CONFIGURED',
    }, 501);
  }

  const fqdn = !sub || sub === '@' ? domain : `${sub}.${domain}`;
  let zone;
  try {
    zone = await findCloudflareZone(domain, env.CF_API_TOKEN);
  } catch (err) {
    return json({ error: `Cloudflare 查询失败：${reasonText(err)}`, code: 'PROVIDER_ERROR' }, 502);
  }
  if (!zone) return json({ error: `域名 ${domain} 不在当前 Cloudflare 账户中`, code: 'ZONE_NOT_FOUND' }, 409);

  try {
    const list = await cloudflareRequest(
      env.CF_API_TOKEN,
      `/zones/${zone.id}/dns_records?per_page=100&name=${encodeURIComponent(fqdn)}`
    );
    const matches = (list.result || []).filter((record) => {
      if (type && String(record.type).toUpperCase() !== type) return false;
      if (target && String(record.content) !== target) return false;
      return true;
    });
    if (!matches.length) return json({ error: '没有匹配的解析记录', code: 'RECORD_NOT_FOUND' }, 404);

    for (const record of matches) {
      await cloudflareRequest(env.CF_API_TOKEN, `/zones/${zone.id}/dns_records/${record.id}`, { method: 'DELETE' });
    }
    await refreshDomainRecords(domain, env);
    return json({
      ok: true,
      data: matches.map(publicRecord),
      meta: { deleted: matches.length, zone_id: zone.id },
    });
  } catch (err) {
    return json({ error: `删除失败：${reasonText(err)}`, code: 'WRITE_FAILED' }, 502);
  }
}

function publicRecord(record) {
  return {
    id: record?.id || '',
    type: String(record?.type || '').toUpperCase(),
    name: record?.name || '',
    content: record?.content || '',
    ttl: Number(record?.ttl) || 0,
    proxied: Boolean(record?.proxied),
    priority: record?.priority ?? null,
  };
}

async function findCloudflareZone(domain, token) {
  const data = await cloudflareRequest(token, `/zones?name=${encodeURIComponent(domain)}&status=active&per_page=5`);
  return (data.result || [])[0] || null;
}

async function cloudflareRequest(token, path, init = {}) {
  const response = await timedFetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  }, 12000);
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data?.errors?.[0]?.message || `Cloudflare API ${response.status}`);
  }
  return data;
}

async function refreshDomainRecords(domain, env) {
  const row = await findRow(env, domain);
  if (!row) return;
  try {
    const dns = await fetchCloudflareDns(domain, env.CF_API_TOKEN);
    if (!dns.configured) return;
    await env.DB.prepare('UPDATE domains SET dns_records = ?, ips = ?, last_synced_at = ?, updated_at = ? WHERE id = ?')
      .bind(JSON.stringify(dns.records || []), JSON.stringify(dns.ips || []), new Date().toISOString(), nowText(), row.id)
      .run();
  } catch {
    // 缓存刷新失败不影响写入结果
  }
}

function csvResponse(filename, rows) {
  const csv = '\uFEFF' + rows
    .map((cols) => cols.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\r\n');
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

function clampNumber(value, fallback, min, max) {
  if (value === null || value === undefined || value === '') return fallback;
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

/* --------------------------- 任意网站 API 调试代理 --------------------------- */

const PROXY_MAX_BODY = 200_000;
const PROXY_TIMEOUT_MS = 15000;
const BLOCKED_HOSTS = new Set([
  'localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]',
  'metadata.google.internal', 'metadata.tencentyun.com', '169.254.169.254',
]);

function blockedTargetReason(rawUrl, selfOrigin = '') {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return '地址格式不正确，需要以 http:// 或 https:// 开头';
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) return '只支持 http / https 协议';
  // 本站地址放行（例如调试自己的 /api/v1/...），但要避开代理接口自身，防止递归
  if (selfOrigin && parsed.origin === selfOrigin) {
    if (parsed.pathname === '/api/proxy') return '不能把代理接口本身作为目标地址';
    return '';
  }
  const host = parsed.hostname.toLowerCase();
  if (BLOCKED_HOSTS.has(host)) return '该地址不允许访问（本机 / 云元数据）';
  if (host.endsWith('.local') || host.endsWith('.internal') || host.endsWith('.localhost')) {
    return '该地址不允许访问（内网域名）';
  }
  if (/^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) {
    return '该地址不允许访问（内网地址段）';
  }
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return '该地址不允许访问（内网地址段）';
  if (/^127\./.test(host)) return '该地址不允许访问（本机回环）';
  return '';
}

async function proxyRequest(request, env) {
  const body = await readJson(request);
  if (!body) return json({ error: '请求格式错误' }, 400);

  const target = String(body.url || '').trim();
  if (!target) return json({ error: '请填写目标地址' }, 400);
  const blocked = blockedTargetReason(target, new URL(request.url).origin);
  if (blocked) return json({ error: blocked }, 400);

  const method = String(body.method || 'GET').toUpperCase();
  if (!['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'].includes(method)) {
    return json({ error: `不支持的请求方法 ${method}` }, 400);
  }

  const headers = {};
  for (const item of Array.isArray(body.headers) ? body.headers : []) {
    const key = String(item?.key ?? '').trim();
    if (!key) continue;
    const lower = key.toLowerCase();
    if (['host', 'content-length', 'connection', 'transfer-encoding', 'accept-encoding'].includes(lower)) continue;
    headers[key] = String(item?.value ?? '');
  }

  const init = { method, headers, redirect: 'follow' };
  // 部分站点（如 rdap.org）会拒绝空 UA 的请求，这里补一个默认值
  if (!Object.keys(headers).some((key) => key.toLowerCase() === 'user-agent')) {
    headers['User-Agent'] = 'DomainPilot/1.0';
  }
  if (!['GET', 'HEAD'].includes(method) && body.body) init.body = String(body.body);

  const started = Date.now();
  let response;
  try {
    response = await timedFetch(target, init, PROXY_TIMEOUT_MS);
  } catch (err) {
    return json({
      error: `请求失败：${reasonText(err)}`,
      detail: '目标站点可能拒绝连接、证书错误或超时（15 秒）',
    }, 502);
  }
  const duration = Date.now() - started;

  let text = '';
  try {
    text = await response.text();
  } catch {
    text = '';
  }
  const truncated = text.length > PROXY_MAX_BODY;
  const contentType = response.headers.get('content-type') || '';
  return json({
    ok: response.ok,
    status: response.status,
    status_text: response.statusText,
    duration_ms: duration,
    size: text.length,
    truncated,
    content_type: contentType,
    headers: Object.fromEntries(response.headers),
    body: truncated ? text.slice(0, PROXY_MAX_BODY) : text,
  });
}

/* -------------------------------- 工具函数 -------------------------------- */

async function readJson(request) {
  try { return await request.json(); } catch { return null; }
}

function normalizeRow(row) {
  return {
    ...row,
    ips: parseList(row.ips),
    tags: parseList(row.tags),
    auto_renew: Boolean(row.auto_renew),
    cert_expires_at: row.cert_expires_at || '',
    registrar_url: row.registrar_url || '',
    note: row.note || '',
    registered_at: row.registered_at || '',
    rdap_status: row.rdap_status || '',
    last_synced_at: row.last_synced_at || '',
    dns_records: parseRecords(row.dns_records),
  };
}

function parseRecords(value) {
  if (Array.isArray(value)) return value.slice(0, 100).map(safeRecord).filter(Boolean);
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.slice(0, 100).map(safeRecord).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function safeRecord(record) {
  if (!record || typeof record !== 'object') return null;
  return {
    type: String(record.type || '').slice(0, 20),
    name: String(record.name || '').slice(0, 255),
    content: String(record.content || '').slice(0, 500),
    ttl: Number(record.ttl) || 0,
    proxied: Boolean(record.proxied),
    priority: record.priority === null || record.priority === undefined ? null : Number(record.priority),
  };
}

function parseList(value) {
  if (Array.isArray(value)) return value.filter(Boolean).map(String);
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter(Boolean).map(String) : [];
  } catch {
    return String(value).split(/[,，\s]+/).filter(Boolean);
  }
}

function decorate(row) {
  return {
    ...row,
    permanent: isPermanent(row),
    days_left: isPermanent(row) ? null : daysLeft(row.expires_at),
    cert_days_left: row.cert_expires_at ? daysLeft(row.cert_expires_at) : null,
  };
}

function daysLeft(dateStr) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`).getTime();
  if (Number.isNaN(target)) return null;
  const today = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z').getTime();
  return Math.round((target - today) / 86400000);
}

function termYears(term) {
  const map = { '一年期': 1, '两年期': 2, '三年期': 3, '五年期': 5, '十年期': 10 };
  if (map[term]) return map[term];
  const match = String(term).match(/(\d+)/);
  return match ? Math.max(1, Number(match[1])) : 1;
}

function nowText() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

function validate(input) {
  const data = {};
  data.name = String(input.name || '').trim().toLowerCase();
  if (!data.name) return { error: '域名不能为空' };
  if (!/^(\*\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(data.name)) {
    return { error: '域名格式不正确，例如 example.com' };
  }
  for (const field of ['term', 'status', 'dns_provider', 'registrar', 'registrar_url', 'note']) {
    data[field] = String(input[field] ?? '').trim();
  }
  data.term = data.term || '一年期';
  data.status = data.status || '使用中';
  data.dns_provider = data.dns_provider || 'Cloudflare';
  data.registrar = data.registrar || '—';
  const wantsPermanent = Boolean(input.never_expires) || data.term === PERMANENT_TERM;
  if (wantsPermanent) {
    data.term = PERMANENT_TERM;
    data.expires_at = PERMANENT_DATE;
  } else {
    data.expires_at = validDate(input.expires_at);
    if (!data.expires_at) return { error: '请填写有效的域名到期日期，或勾选「永久有效」' };
  }
  data.cert_expires_at = input.cert_expires_at ? (validDate(input.cert_expires_at) || '') : '';
  if (input.cert_expires_at && !data.cert_expires_at) return { error: '证书有效期格式不正确' };
  data.ips = Array.isArray(input.ips) ? input.ips : parseList(input.ips);
  data.tags = Array.isArray(input.tags) ? input.tags : parseList(input.tags);
  data.auto_renew = Boolean(input.auto_renew);
  data.registered_at = validDate(input.registered_at);
  data.rdap_status = String(input.rdap_status || '').slice(0, 500);
  data.last_synced_at = String(input.last_synced_at || '').slice(0, 40);
  data.dns_records = parseRecords(input.dns_records);
  return data;
}

function validDate(value) {
  if (!value) return '';
  const text = String(value).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return '';
  const date = new Date(text + 'T00:00:00Z');
  return Number.isNaN(date.getTime()) ? '' : text;
}

async function findRow(env, name) {
  return await env.DB.prepare('SELECT * FROM domains WHERE name = ?').bind(name).first();
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

async function serveAsset(request, env, url) {
  if (!env.ASSETS) return new Response('静态资源绑定 ASSETS 未配置', { status: 500 });
  let path = decodeURIComponent(url.pathname);
  if (!path.includes('.') || path.endsWith('/')) path = path.replace(/\/+$/, '') + '/index.html';
  const assetRequest = new Request(new URL(path, url.origin).toString(), request);
  const response = await env.ASSETS.fetch(assetRequest);
  if (response.status === 404 && !path.endsWith('/index.html')) {
    return env.ASSETS.fetch(new Request(new URL("/index.html", url.origin).toString(), request));
  }
  const type = MIME[path.slice(path.lastIndexOf('.')).toLowerCase()];
  if (!type) return response;
  return new Response(response.body, {
    status: response.status,
    headers: { ...Object.fromEntries(response.headers), 'Content-Type': type },
  });
}
