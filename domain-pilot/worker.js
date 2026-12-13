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
// 界面上「永久有效」是期限下拉里的一个选项，接口侧同时接受「永久有效」这个写法
const PERMANENT_TERMS = new Set([PERMANENT_TERM, '永久有效']);

// 登录失败限流：同一来源 10 分钟内最多 10 次
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;

// JSON 请求体上限：导入类接口要带解析记录，放宽到 8 MB，其余接口共用同一个上限
const MAX_JSON_BYTES = 8 * 1024 * 1024;

// 部署后可以用 /api/health 里的 build 字段确认线上跑的是哪一版
const BUILD = '2026.12.13.2';

function isPermanent(row) {
  if (!row) return false;
  if (PERMANENT_TERMS.has(row.term)) return true;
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

// 新增列与对应迁移文件：Worker 首次请求时自动补齐，省得漏跑迁移整页报错
const ADDED_COLUMNS = [
  ['health', "TEXT NOT NULL DEFAULT '{}'", 'migration-006-health.sql'],
  ['health_checked_at', 'TEXT', 'migration-006-health.sql'],
  ['cf_account', "TEXT NOT NULL DEFAULT ''", 'migration-007-cf-account.sql'],
  ['registrar_account', "TEXT NOT NULL DEFAULT ''", 'migration-008-registrar-credentials.sql'],
  ['registrar_password', "TEXT NOT NULL DEFAULT ''", 'migration-008-registrar-credentials.sql'],
];
// 每个 isolate 只探测一次；失败也标记已尝试，避免每个请求都打一次 DDL
let columnsChecked = false;

async function ensureColumns(env) {
  if (columnsChecked) return;
  columnsChecked = true;
  try {
    const info = await env.DB.prepare('PRAGMA table_info(domains)').all();
    const names = new Set((info.results || []).map((row) => row.name));
    for (const [name, type, file] of ADDED_COLUMNS) {
      if (names.has(name)) continue;
      try {
        await env.DB.prepare(`ALTER TABLE domains ADD COLUMN ${name} ${type}`).run();
      } catch (err) {
        // 并发请求可能已经补上了，忽略即可；其它错误才提示手动执行
        if (!String(err?.message || '').includes('duplicate column')) {
          console.warn(`[domain-pilot] 自动补列 ${name} 失败，请手动执行 ${file}：`, reasonText(err));
        }
      }
    }
  } catch (err) {
    console.warn('[domain-pilot] 检查 domains 表结构失败：', reasonText(err));
  }
}

function migrationHint(err) {
  const message = String(err?.message || err || '');
  const table = Object.keys(MIGRATION_HINTS).find((name) => message.includes(`no such table: ${name}`));
  if (table) return MIGRATION_HINTS[table];
  // 列名可能带表名前缀（no such column: domains.health），也可能报 table domains has no column named health
  const missing = ADDED_COLUMNS.find(([name]) => new RegExp(`(?:no such column:\\s*(?:\\w+\\.)?${name}\\b)|(?:has no column named ${name}\\b)`).test(message));
  if (missing) return `数据库缺少 ${missing[0]} 字段，请在 D1 控制台执行 ${missing[2]}`;
  return '';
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
      // 请求体上限：readJson 会把整个 body 读进内存，先按 Content-Length 拦掉超大请求
      const declared = Number(request.headers.get('Content-Length') || 0);
      if (declared > MAX_JSON_BYTES) {
        return json({ error: `请求体过大（${Math.round(declared / 1048576)} MB），单次上限 8 MB` }, 413);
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

    // 首次请求时补齐新增列（等价于 migration-006/007/008），避免漏跑迁移导致整页报错
    await ensureColumns(env);

    if (path === '/api/domains' && request.method === 'GET') return await listDomains(url, env);
    if (path === '/api/domains' && request.method === 'POST') return await createDomain(request, env);
    if (path === '/api/export' && request.method === 'GET') return await exportCsv(env);
    if (path === '/api/import/lookup' && request.method === 'POST') return await lookupDomain(request, env);
    if (path === '/api/import/json' && request.method === 'POST') return await importJson(request, env);
    if (path === '/api/import/api' && request.method === 'POST') return await importFromApi(request, env);
    if (path === '/api/sync/batch' && request.method === 'POST') return await syncBatch(request, env);
    if (path === '/api/health/batch' && request.method === 'POST') return await checkHealthBatch(request, env);
    if (path === '/api/settings' && request.method === 'GET') return await getSettings(env);
    if (path === '/api/settings' && request.method === 'POST') return await saveSettings(request, env);
    // 只回账号名，令牌永远不出 Worker
    if (path === '/api/cf-accounts' && request.method === 'GET') {
      return json({
        ok: true,
        accounts: cfAccounts(env).map((item) => ({ label: item.label })),
        default: cfTokenFor(env, '').label,
      });
    }
    if (path === '/api/tokens' && request.method === 'GET') return await listApiTokens(env);
    if (path === '/api/tokens' && request.method === 'POST') return await createApiToken(request, env);
    if (path === '/api/proxy' && request.method === 'POST') return await proxyRequest(request, env);

    const tokenDetail = path.match(/^\/api\/tokens\/(\d+)$/);
    if (tokenDetail && request.method === 'DELETE') return await revokeApiToken(Number(tokenDetail[1]), env);

    const detail = path.match(/^\/api\/domains\/(\d+)(?:\/(renew|sync|records|check|credentials))?$/);
    if (detail) {
      const id = Number(detail[1]);
      const action = detail[2];
      if (action === 'renew' && request.method === 'POST') return await renewDomain(id, env);
      if (action === 'sync' && request.method === 'POST') return await syncDomain(id, env);
      if (action === 'check' && request.method === 'POST') return await checkDomainHealth(id, env);
      if (action === 'records' && request.method === 'GET') return await getDomainRecords(id, env);
      if (action === 'credentials' && request.method === 'GET') return await getDomainCredentials(id, env);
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

  // 失败次数限流：密码是唯一防线，必须挡住暴力枚举
  const key = clientKey(request);
  const limit = await checkLoginLimit(env, key);
  if (!limit.allowed) {
    return json({
      error: '登录失败次数过多，请稍后再试',
      detail: `同一来源 ${LOGIN_WINDOW_MS / 60000} 分钟内最多 ${LOGIN_MAX_ATTEMPTS} 次失败尝试`,
      code: 'LOGIN_RATE_LIMITED',
    }, 429, { 'Retry-After': String(Math.ceil(LOGIN_WINDOW_MS / 1000)) });
  }

  if (!(await passwordMatches(body.password, env.ADMIN_PASSWORD))) {
    await recordLoginFailure(env, key);
    return json({ error: '密码不正确' }, 401);
  }
  await clearLoginLimit(env, key);

  const payload = encodeBase64Url(JSON.stringify({
    v: 1,
    exp: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000,
  }));
  const signature = await hmac(payload, env.SESSION_SECRET);
  return json({ ok: true }, 200, {
    'Set-Cookie': `${COOKIE_NAME}=${payload}.${signature}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}`,
  });
}

// 两边都先做 SHA-256 再比，避免 safeEqual 因长度不等提前返回而泄露密码长度
async function passwordMatches(input, expected) {
  const [a, b] = await Promise.all([sha256Hex(String(input)), sha256Hex(String(expected))]);
  return safeEqual(a, b);
}

function clientKey(request) {
  const raw = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'local';
  return String(raw).split(',')[0].trim().slice(0, 64) || 'local';
}

async function checkLoginLimit(env, key) {
  const windowStart = Math.floor(Date.now() / LOGIN_WINDOW_MS);
  try {
    const row = await env.DB.prepare('SELECT window_start, count FROM login_attempts WHERE key = ?').bind(key).first();
    if (!row || Number(row.window_start) !== windowStart) return { allowed: true, count: 0 };
    const count = Number(row.count || 0);
    return { allowed: count < LOGIN_MAX_ATTEMPTS, count };
  } catch (err) {
    // 没执行 migration-005-login.sql 时不阻塞登录，只在日志里提醒
    console.warn('[domain-pilot] login_attempts 表不可用，登录限流未生效：', err?.message || err);
    return { allowed: true, count: 0 };
  }
}

async function recordLoginFailure(env, key) {
  const windowStart = Math.floor(Date.now() / LOGIN_WINDOW_MS);
  try {
    await env.DB.prepare(`
      INSERT INTO login_attempts (key, window_start, count) VALUES (?, ?, 1)
      ON CONFLICT(key) DO UPDATE SET
        count = CASE WHEN window_start = excluded.window_start THEN count + 1 ELSE 1 END,
        window_start = excluded.window_start
    `).bind(key, windowStart).run();
  } catch { /* 同上：表缺失时忽略 */ }
}

async function clearLoginLimit(env, key) {
  try { await env.DB.prepare('DELETE FROM login_attempts WHERE key = ?').bind(key).run(); } catch { /* 忽略 */ }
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

// 列表页只需要「有多少条解析记录」，不必把每条记录都回给前端：
// 500 域名 × 100 条记录 ≈ 5 MB 响应，光 JSON 序列化就会打爆 Workers Free 的 10 ms CPU 上限。
// 记录数直接在 SQL 里用 json_array_length 算，Worker 侧完全不解析 dns_records。
const LIST_COLUMNS = `
  id, name, term, status, dns_provider, registrar, registrar_url, expires_at, cert_expires_at,
  ips, tags, note, auto_renew, renewed_at, registered_at, rdap_status, last_synced_at,
  health, health_checked_at, cf_account, created_at, updated_at,
  CASE WHEN json_valid(dns_records) THEN json_array_length(dns_records) ELSE 0 END AS record_count
`;

async function listDomains(url, env) {
  // ?records=1 才带上完整解析记录（导出 JSON 备份时用）
  const withRecords = ['1', 'true'].includes((url.searchParams.get('records') || '').toLowerCase());
  // 客户端时区偏移（分钟，东八区 = 480）；不传就按 UTC 算，保持接口兼容
  const tz = clampNumber(url.searchParams.get('tz'), 0, -720, 840);
  let result;
  let degraded = false;
  try {
    result = await env.DB.prepare(
      withRecords ? 'SELECT * FROM domains' : `SELECT ${LIST_COLUMNS} FROM domains`
    ).all();
  } catch (err) {
    // 新列缺失时退回旧字段集：宁可少几个字段，也不能让整页域名消失
    if (withRecords || !migrationHint(err)) throw err;
    console.warn('[domain-pilot] 列表退回旧字段集：', reasonText(err));
    degraded = true;
    result = await env.DB.prepare(`SELECT ${LEGACY_LIST_COLUMNS} FROM domains`).all();
  }
  const rows = (result.results || []).map(withRecords ? normalizeRow : normalizeRowLite).map((row) => decorate(row, tz));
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
  // 用 hasOwn 判断，否则 ?sort=__proto__ 会取到 Object.prototype 并把 sort 搞崩
  items.sort(Object.hasOwn(comparators, sort) ? comparators[sort] : comparators.expires_asc);

  return json({ items, total: items.length, stats: buildStats(rows), degraded });
}

// 解析记录明细按需单查，列表页不再整包携带
async function getDomainRecords(id, env) {
  const row = await env.DB.prepare('SELECT id, name, dns_records, last_synced_at FROM domains WHERE id = ?').bind(id).first();
  if (!row) return json({ error: '域名不存在' }, 404);
  return json({
    ok: true,
    id: row.id,
    name: row.name,
    records: parseRecords(row.dns_records),
    last_synced_at: row.last_synced_at || '',
  });
}

// 注册商账号 / 密码备忘：只在编辑弹窗打开时单条取一次，其余接口一律不下发
async function getDomainCredentials(id, env) {
  const row = await env.DB.prepare(
    'SELECT id, name, registrar_account, registrar_password FROM domains WHERE id = ?'
  ).bind(id).first();
  if (!row) return json({ error: '域名不存在' }, 404);
  return json({
    ok: true,
    id: row.id,
    name: row.name,
    registrar_account: row.registrar_account || '',
    registrar_password: row.registrar_password || '',
  });
}

// 兜底字段集：新增列缺失时列表仍然要能打开（少 health / cf_account，其余照常）
const LEGACY_LIST_COLUMNS = `
  id, name, term, status, dns_provider, registrar, registrar_url, expires_at, cert_expires_at,
  ips, tags, note, auto_renew, renewed_at, registered_at, rdap_status, last_synced_at,
  created_at, updated_at,
  CASE WHEN json_valid(dns_records) THEN json_array_length(dns_records) ELSE 0 END AS record_count
`;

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
        registered_at, rdap_status, last_synced_at, dns_records, cf_account,
        registrar_account, registrar_password, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      data.name, data.term, data.status, data.dns_provider, data.registrar, data.registrar_url,
      data.expires_at, data.cert_expires_at, JSON.stringify(data.ips), JSON.stringify(data.tags),
      data.note, data.auto_renew ? 1 : 0, data.registered_at || null, data.rdap_status,
      data.last_synced_at || null, JSON.stringify(data.dns_records), data.cf_account,
      data.registrar_account, data.registrar_password, now, now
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
  // 账号 / 密码不随列表接口下发，前端没传这两个字段时必须保留原值（否则一次普通编辑就把备忘清空了）
  for (const field of ['registrar_account', 'registrar_password']) {
    if (!(field in body)) merged[field] = existing[field] || '';
  }
  const data = validate(merged);
  if (data.error) return json({ error: data.error }, 400);

  try {
    await env.DB.prepare(`
      UPDATE domains SET name=?, term=?, status=?, dns_provider=?, registrar=?, registrar_url=?,
        expires_at=?, cert_expires_at=?, ips=?, tags=?, note=?, auto_renew=?,
        registered_at=?, rdap_status=?, last_synced_at=?, dns_records=?, cf_account=?,
        registrar_account=?, registrar_password=?, updated_at=?
      WHERE id=?
    `).bind(
      data.name, data.term, data.status, data.dns_provider, data.registrar, data.registrar_url,
      data.expires_at, data.cert_expires_at, JSON.stringify(data.ips), JSON.stringify(data.tags),
      data.note, data.auto_renew ? 1 : 0, data.registered_at || null, data.rdap_status,
      data.last_synced_at || null, JSON.stringify(data.dns_records), data.cf_account,
      data.registrar_account, data.registrar_password, nowText(), id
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
  const csv = toCsv(lines);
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
    fetchDomainDns(domain, env, provider, body.account),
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
    fetchDomainDns(current.name, env, 'auto', current.cf_account),
  ]);
  const registration = rdapResult.status === 'fulfilled' ? rdapResult.value : { error: reasonText(rdapResult.reason) };
  const dns = dnsResult.status === 'fulfilled' ? dnsResult.value : { error: reasonText(dnsResult.reason) };

  if (registration.error && dns.error) {
    return json({ error: `${registration.error}；${dns.error}` }, 502);
  }

  const next = { ...current, last_synced_at: new Date().toISOString() };
  const permanent = isPermanent(current);
  if (!registration.error) {
    if (registration.registrar) next.registrar = registration.registrar;
    if (registration.registrarUrl) next.registrar_url = registration.registrarUrl;
    // 永久有效的域名不拿 RDAP 到期日去覆盖哨兵日期，否则「长期」和真实日期会对不上
    if (registration.expiration && !permanent) next.expires_at = registration.expiration;
    if (registration.registration) next.registered_at = registration.registration;
    if (registration.status?.length) next.rdap_status = registration.status.join('; ');
  }
  if (!dns.error && dns.configured) {
    // 只在认得出服务商、或原值还是占位值时才改写，
    // 否则用公共 DoH 同步一次就会把已有的正确服务商冲成「其他 DNS」
    const guessed = guessDnsProvider(registration.nameservers) || (dns.source === 'Cloudflare API' ? 'Cloudflare' : '');
    const placeholder = !next.dns_provider || next.dns_provider === '待确认' || next.dns_provider === '其他 DNS';
    if (guessed) next.dns_provider = guessed;
    else if (placeholder) {
      // 认不出 DNS 服务商时跟注册商保持一致；注册商也没有才退到「其他 DNS」
      next.dns_provider = registration.registrar || next.registrar || '其他 DNS';
    }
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
  // 每个域名最多 7 次 DoH 子请求，Workers Free 每次调用上限 50 次子请求，所以每批最多 4 个
  const limit = clampNumber(body.limit, 4, 1, 4);

  let rows;
  if (mode === 'all') {
    const cursor = clampNumber(body.cursor, 0, 0, Number.MAX_SAFE_INTEGER);
    rows = await env.DB.prepare(
      'SELECT id, name, dns_provider, registrar, ips, cf_account, last_synced_at FROM domains WHERE id > ? ORDER BY id ASC LIMIT ?'
    ).bind(cursor, limit).all();
  } else {
    rows = await env.DB.prepare(
      'SELECT id, name, dns_provider, registrar, ips, cf_account, last_synced_at FROM domains WHERE last_synced_at IS NULL ORDER BY id ASC LIMIT ?'
    ).bind(limit).all();
  }

  const list = rows.results || [];
  let updated = 0;
  const failed = [];
  let nextCursor = Number(body.cursor) || 0;

  for (const row of list) {
    nextCursor = Math.max(nextCursor, Number(row.id) || 0);
    try {
      const dns = await fetchDomainDns(row.name, env, 'auto', row.cf_account);
      if (dns.error || !dns.configured) {
        failed.push({ name: row.name, reason: String(dns.error || '未配置 DNS 数据源').slice(0, 120) });
        continue;
      }
      const records = dns.records || [];
      const ips = dns.ips?.length ? dns.ips : null;
      const known = { 'Cloudflare API': 'Cloudflare', 'DNSPod API': 'DNSPod', '阿里云 DNS API': '阿里云' }[dns.source] || '';
      const placeholder = !row.dns_provider || row.dns_provider === '待确认' || row.dns_provider === '其他 DNS';
      // 认不出服务商且原值还是占位值时，跟注册商保持一致；注册商也没有才写「其他 DNS」
      const provider = placeholder ? (known || row.registrar || '其他 DNS') : row.dns_provider;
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
  // pending 模式按「还没同步过」捞行，失败的行不会写 last_synced_at，
  // 不加这道判断的话 remaining 永远不为 0，前端会一直转到轮次上限
  let stalled = false;
  if (mode === 'all') {
    const rest = await env.DB.prepare('SELECT COUNT(*) AS total FROM domains WHERE id > ?').bind(nextCursor).first();
    remaining = Number(rest?.total || 0);
    done = list.length < limit || remaining === 0;
  } else {
    const rest = await env.DB.prepare('SELECT COUNT(*) AS total FROM domains WHERE last_synced_at IS NULL').first();
    remaining = Number(rest?.total || 0);
    stalled = list.length > 0 && updated === 0;
    done = remaining === 0 || stalled;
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
    stalled,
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

/* ------------------------------ Cloudflare 多账号 ------------------------------ */

// CF_API_TOKENS 存多账号，两种写法都认：
//   JSON：{"账号A":"令牌A","账号B":"令牌B"}
//   多行：账号A=令牌A  /  账号A:令牌A  /  裸令牌（归到「默认」）
// CF_API_TOKEN 继续作为「默认」账号，旧部署什么都不用改。
function cfAccounts(env) {
  const accounts = [];
  const seen = new Set();
  const push = (label, token) => {
    const name = String(label || '').trim().slice(0, 40) || '默认';
    const value = String(token || '').trim();
    if (!value || seen.has(name)) return;
    seen.add(name);
    accounts.push({ label: name, token: value });
  };

  const raw = String(env.CF_API_TOKENS || '').trim();
  if (raw) {
    if (raw.startsWith('{')) {
      // 写成 JSON 就必须是合法 JSON：解析失败直接整段忽略，
      // 否则会被当成「账号名=令牌」在第一个冒号处切开，切出半截账号名
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          for (const [label, token] of Object.entries(parsed)) push(label, token);
        }
      } catch {
        console.warn('[domain-pilot] CF_API_TOKENS 不是合法 JSON，已忽略（账号名要用双引号、末尾不能有逗号）');
      }
    } else {
      for (const line of raw.split(/[\r\n]+/)) {
        const text = line.trim();
        if (!text || text.startsWith('#')) continue;
        const index = text.search(/[=:]/);
        if (index <= 0) {
          push('默认', text);
          continue;
        }
        push(text.slice(0, index), text.slice(index + 1));
      }
    }
  }
  if (env.CF_API_TOKEN) push('默认', env.CF_API_TOKEN);
  return accounts;
}

// 取某个账号的令牌；没指定账号就只用「默认」账号（CF_API_TOKEN），
// 账号名对不上时返回空令牌，由调用方给提示
function cfTokenFor(env, label) {
  const accounts = cfAccounts(env);
  const wanted = String(label || '').trim();
  if (wanted) return accounts.find((item) => item.label === wanted) || { label: wanted, token: '' };
  return accounts.find((item) => item.label === '默认') || { label: '', token: '' };
}

async function fetchDomainDns(domain, env, provider = 'auto', account = '') {
  const notes = [];
  const wants = (name) => provider === 'auto' || provider === name;

  if (wants('cloudflare')) {
    const { label, token } = cfTokenFor(env, account);
    if (token) {
      try {
        const cf = await fetchCloudflareDns(domain, token);
        if (cf.configured) return cf;
        if (cf.note) notes.push(cf.note);
      } catch (err) {
        notes.push(`Cloudflare API${label ? `（${label}）` : ''}：${reasonText(err)}`);
      }
    } else if (provider === 'cloudflare') {
      notes.push(account ? `未找到 Cloudflare 账号「${account}」的令牌。` : '未配置 CF_API_TOKEN。');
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

// 记住上次成功的 DoH 端点：某个端点挂掉时每个域名要白烧 7 次子请求，
// 有了偏好顺序后稳态只会打一个端点，分批同步才不会被 50 次子请求上限卡住
let preferredDohEndpoint = DOH_ENDPOINTS[0];

async function fetchDohDns(domain) {
  let lastError = '';
  const endpoints = [preferredDohEndpoint, ...DOH_ENDPOINTS.filter((base) => base !== preferredDohEndpoint)];
  for (const base of endpoints) {
    try {
      const groups = await Promise.all(DNS_TYPES.map((type) => queryDoh(base, domain, type)));
      const records = dedupeRecords(groups.flat().filter(Boolean));
      const host = new URL(base).hostname;
      preferredDohEndpoint = base;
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

/* ------------------------------ 健康检测（HTTP / DNS / 证书） ------------------------------ */

const HEALTH_TIMEOUT_MS = 8000;
const HEALTH_DNS_TYPES = ['A', 'AAAA', 'NS'];
// 兜底的第三方证书检测接口：可用 SSL_CHECK_API 覆盖地址、SSL_CHECK_API_KEY 传鉴权
const SSL_CHECK_ENDPOINT = 'https://v1.apizero.cn/api/ssl';
// 每批最多 3 个域名：单个域名约 6~8 次子请求，Workers Free 每次调用上限 50 次
const HEALTH_BATCH_SIZE = 3;

// 证书里的 hosts 是否覆盖这个域名（支持 *.example.com 这种单层通配）
function hostCovers(hosts, domain) {
  const name = String(domain || '').toLowerCase();
  return (hosts || []).some((host) => {
    const h = String(host || '').toLowerCase();
    if (h === name) return true;
    if (!h.startsWith('*.')) return false;
    const base = h.slice(2);
    if (!name.endsWith(`.${base}`)) return false;
    return !name.slice(0, -(base.length + 1)).includes('.');
  });
}

async function checkHttp(domain) {
  let lastError = '';
  // 先试 https，任何 HTTP 响应（包括 4xx/5xx）都算「在线」；连不上再退回 http
  for (const [scheme, method] of [['https', 'HEAD'], ['http', 'GET']]) {
    const target = `${scheme}://${domain}/`;
    if (blockedTargetReason(target)) {
      lastError = '目标地址不允许访问';
      continue;
    }
    const started = Date.now();
    try {
      const response = await timedFetch(target, {
        method,
        redirect: 'follow',
        headers: { 'User-Agent': 'DomainPilot/1.0', Accept: '*/*' },
      }, HEALTH_TIMEOUT_MS);
      return {
        state: 'online',
        scheme,
        status: response.status,
        ms: Date.now() - started,
        final_url: response.url || target,
      };
    } catch (err) {
      lastError = reasonText(err);
    }
  }
  return { state: 'offline', error: lastError || '连接失败' };
}

async function checkDns(domain) {
  let lastError = '';
  const endpoints = [preferredDohEndpoint, ...DOH_ENDPOINTS.filter((base) => base !== preferredDohEndpoint)];
  for (const base of endpoints) {
    try {
      const groups = await Promise.all(HEALTH_DNS_TYPES.map((type) => queryDoh(base, domain, type)));
      const records = dedupeRecords(groups.flat().filter(Boolean));
      preferredDohEndpoint = base;
      return {
        state: records.length ? 'ok' : 'empty',
        ips: records.filter((r) => ['A', 'AAAA'].includes(r.type)).map((r) => r.content).slice(0, 20),
        ns: records.filter((r) => r.type === 'NS').map((r) => r.content).slice(0, 20),
        endpoint: new URL(base).hostname,
      };
    } catch (err) {
      lastError = reasonText(err);
    }
  }
  return { state: 'failed', error: `DNS 查询失败：${lastError}` };
}

// Workers 拿不到对端证书，优先用 Cloudflare SSL API 读边缘证书的颁发者与到期时间
async function certFromCloudflare(domain, token) {
  const zone = await findCloudflareZone(domain, token);
  if (!zone) return null;
  const data = await cloudflareRequest(token, `/zones/${zone.id}/ssl/certificate_packs?per_page=50`);
  const candidates = [];
  for (const pack of data.result || []) {
    for (const cert of pack.certificates || []) {
      if (cert.status && cert.status !== 'active') continue;
      const hosts = cert.hosts?.length ? cert.hosts : (pack.hosts || []);
      if (!hostCovers(hosts, domain)) continue;
      candidates.push({ cert, pack, hosts });
    }
  }
  if (!candidates.length) return null;
  // 边缘会挑有效期最长的那张，检测也取最晚到期的
  candidates.sort((a, b) => String(b.cert.expires_on || '').localeCompare(String(a.cert.expires_on || '')));
  const { cert, pack, hosts } = candidates[0];
  const validTo = String(cert.expires_on || '').slice(0, 10);
  return {
    source: 'cloudflare',
    state: validTo && daysLeft(validTo) < 0 ? 'expired' : 'valid',
    issuer: cert.issuer || pack.certificate_authority || '',
    subject: hosts[0] || domain,
    domains: hosts.slice(0, 50),
    valid_from: String(cert.uploaded_on || pack.created_on || '').slice(0, 10),
    valid_to: validTo,
    signature: cert.signature || '',
    pack_type: pack.type || '',
    note: 'Cloudflare 边缘证书（不是源站证书）',
  };
}

async function certFromThirdParty(domain, env) {
  const base = String(env.SSL_CHECK_API || SSL_CHECK_ENDPOINT).trim();
  const blocked = blockedTargetReason(base);
  if (blocked) throw new Error(`SSL_CHECK_API 配置有误：${blocked}`);
  const url = `${base}${base.includes('?') ? '&' : '?'}domain=${encodeURIComponent(domain)}`;
  const headers = { Accept: 'application/json', 'User-Agent': 'DomainPilot/1.0' };
  if (env.SSL_CHECK_API_KEY) headers.Authorization = `Bearer ${env.SSL_CHECK_API_KEY}`;
  const response = await timedFetch(url, { headers }, 12000);
  if (!response.ok) throw new Error(`证书检测接口返回 ${response.status}`);
  const json = await response.json();
  if (json?.code !== undefined && Number(json.code) !== 0) {
    throw new Error(String(json.msg || '证书检测接口返回异常'));
  }
  const data = json?.data || {};
  if (!data.is_ssl) {
    return { source: 'third-party', state: 'none', error: '该域名未部署 SSL 证书，或无法建立 TLS 连接' };
  }
  return {
    source: 'third-party',
    state: data.is_expired ? 'expired' : 'valid',
    issuer: data.issuer || '',
    agency: data.issuing_agency || '',
    subject: data.common_name || domain,
    domains: Array.isArray(data.domains) ? data.domains.slice(0, 50) : [],
    valid_from: String(data.start_date || '').slice(0, 10),
    valid_to: String(data.expire_date || '').slice(0, 10),
    signature: data.signature_algorithm || '',
    fingerprint: String(data.fingerprint || '').slice(0, 64),
    remote: data.remote_address || '',
    note: '第三方证书检测接口',
  };
}

async function checkCert(domain, env, account = '') {
  const notes = [];
  const { label, token } = cfTokenFor(env, account);
  if (token) {
    try {
      const cf = await certFromCloudflare(domain, token);
      if (cf) return cf;
      notes.push(`域名不在 Cloudflare 账号${label ? `「${label}」` : ''}中`);
    } catch (err) {
      notes.push(`Cloudflare${label ? `（${label}）` : ''}：${reasonText(err)}`);
    }
  } else {
    notes.push(account ? `未找到 Cloudflare 账号「${account}」的令牌` : '未配置 CF_API_TOKEN');
  }
  try {
    return await certFromThirdParty(domain, env);
  } catch (err) {
    notes.push(`第三方接口：${reasonText(err)}`);
  }
  return { source: 'none', state: 'unknown', error: notes.join('；') };
}

function overallState(http, dns, ssl) {
  if (http.state === 'offline' || dns.state === 'failed' || ['expired', 'none'].includes(ssl.state)) return 'bad';
  const left = ssl.state === 'valid' ? daysLeft(ssl.valid_to) : null;
  if (left !== null && left <= 30) return 'warn';
  if (http.state === 'online' && dns.state === 'ok' && ssl.state === 'valid') return 'ok';
  return 'unknown';
}

async function runHealthCheck(domain, env, account = '') {
  const [http, dns, ssl] = await Promise.all([
    checkHttp(domain).catch((err) => ({ state: 'offline', error: reasonText(err) })),
    checkDns(domain).catch((err) => ({ state: 'failed', error: reasonText(err) })),
    checkCert(domain, env, account).catch((err) => ({ source: 'none', state: 'unknown', error: reasonText(err) })),
  ]);
  const checkedAt = new Date().toISOString();
  const health = { checked_at: checkedAt, overall: overallState(http, dns, ssl), http, dns, ssl };
  // 证书到期日与现有字段合并：检测到有效日期就回填，证书监控页直接复用
  const certDate = validDate(ssl.valid_to);
  return { health, certDate };
}

async function saveHealth(env, id, health, certDate) {
  await env.DB.prepare(`
    UPDATE domains SET health = ?, health_checked_at = ?,
      cert_expires_at = CASE WHEN ? = '' THEN cert_expires_at ELSE ? END,
      updated_at = ?
    WHERE id = ?
  `).bind(JSON.stringify(health), health.checked_at, certDate || '', certDate || '', nowText(), id).run();
}

async function checkDomainHealth(id, env) {
  const row = await env.DB.prepare('SELECT * FROM domains WHERE id = ?').bind(id).first();
  if (!row) return json({ error: '域名不存在' }, 404);
  const { health, certDate } = await runHealthCheck(normalizeRow(row).name, env, row.cf_account);
  await saveHealth(env, id, health, certDate);
  const updated = await env.DB.prepare('SELECT * FROM domains WHERE id = ?').bind(id).first();
  return json({ ok: true, health, cert_expires_at: certDate || '', item: decorate(normalizeRow(updated)) });
}

async function checkHealthBatch(request, env) {
  const body = (await readJson(request)) || {};
  const limit = clampNumber(body.limit, HEALTH_BATCH_SIZE, 1, HEALTH_BATCH_SIZE);
  const cursor = clampNumber(body.cursor, 0, 0, Number.MAX_SAFE_INTEGER);
  const rows = await env.DB.prepare('SELECT id, name, cf_account FROM domains WHERE id > ? ORDER BY id ASC LIMIT ?')
    .bind(cursor, limit).all();
  const list = rows.results || [];
  let nextCursor = Number(body.cursor) || 0;
  let checked = 0;
  const failed = [];
  for (const row of list) {
    nextCursor = Math.max(nextCursor, Number(row.id) || 0);
    try {
      const { health, certDate } = await runHealthCheck(cleanDomain(row.name), env, row.cf_account);
      await saveHealth(env, row.id, health, certDate);
      checked++;
    } catch (err) {
      failed.push({ name: row.name, reason: reasonText(err).slice(0, 120) });
    }
  }
  const rest = await env.DB.prepare('SELECT COUNT(*) AS total FROM domains WHERE id > ?').bind(nextCursor).first();
  const remaining = Number(rest?.total || 0);
  return json({
    ok: true,
    processed: list.length,
    checked,
    failed: failed.slice(0, 10),
    failed_count: failed.length,
    remaining,
    next_cursor: nextCursor,
    done: list.length < limit || remaining === 0,
  });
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
// 期限的单位常拆在单独字段里（renewalPeriod: 6 + renewalUnit: month），漏读会把 6 个月算成 6 年
const IMPORT_TERM_UNIT_KEYS = ['renewalUnit', 'unit', 'periodUnit', 'termUnit'];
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

function yearsFromPeriod(value, unit = '') {
  const text = String(value ?? '').toLowerCase();
  const num = Number((text.match(/\d+/) || [])[0]);
  if (!num) return 0;
  // 单位可能和数字写在一起（"6 month"），也可能拆在 renewalUnit 字段里
  const hint = `${text} ${String(unit ?? '').toLowerCase()}`;
  if (/year|年|yr/.test(hint)) return num;
  if (/month|月/.test(hint)) return Math.max(1, Math.round(num / 12));
  if (/day|天/.test(hint)) return Math.max(1, Math.round(num / 365));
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
    // 也有平台同时给了真实到期日。两种都统一折成哨兵日期 + 长期，
    // 否则预览会显示「永久有效」、入库后却变成普通倒计时
    const neverExpires = ['never_expires', 'neverExpires', 'permanent', 'is_permanent', 'no_expiry']
      .some((key) => {
        const value = readPath(raw, key);
        return value === 1 || value === true || value === '1' || value === 'true';
      });
    if (neverExpires) expires = PERMANENT_DATE;
    const registered = toDateText(pickField(raw, map, 'registered_at', IMPORT_REG_DATE_KEYS));
    const rawTerm = pickField(raw, map, 'term', IMPORT_TERM_KEYS);
    const rawUnit = pickField(raw, map, 'term_unit', IMPORT_TERM_UNIT_KEYS);
    const years = yearsFromPeriod(rawTerm, rawUnit) || Math.max(1, Math.round(yearsBetween(registered, expires)) || 0);
    // 有的平台用 2099 / 4102415999 表示「长期」，按注册日推算会得到 73 年期这种离谱值；
    // 只有「没给期限、纯靠日期推算」时才折叠成长期，显式写了 99 年期的数据保持原样
    const longTerm = !rawTerm && years > 30;
    const permanent = longTerm || neverExpires;
    const platform = platformLabel(
      pickField(raw, map, 'registrar', IMPORT_REG_KEYS),
      pickField(raw, map, 'registrar_url', IMPORT_REG_URL_KEYS)
    );
    const explicitNote = String(pickField(raw, map, 'note', ['note', 'remark', 'memo']) || '').trim();
    const account = String(readPath(raw, 'registerAccount') || readPath(raw, 'account') || '').trim();
    const groups = String(readPath(raw, 'groups') || '').trim();
    items.push({
      name,
      term: permanent ? PERMANENT_TERM : rawTerm && !years ? String(rawTerm).slice(0, 20) : termLabel(years || 1),
      status: importStatus(expires),
      permanent,
      // 带上这个标记，写入时 validate() 才会真正落成「长期 + 哨兵日期」，预览与入库保持一致
      never_expires: permanent,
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

// 注册商接口的返回体上限：超过就提示改用分页，避免整包读进内存
const IMPORT_MAX_RESPONSE = 5 * 1024 * 1024;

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
  // 导入时给这批域名打上 Cloudflare 账号名，之后同步解析 / 证书检测才知道该用哪个令牌
  let cfAccount = String(body.account || '').trim().slice(0, 40);

  if (source === 'cloudflare') {
    const { label, token } = cfTokenFor(env, cfAccount);
    if (!token) {
      return json({
        error: cfAccount
          ? `未找到 Cloudflare 账号「${cfAccount}」的令牌`
          : '未配置 CF_API_TOKEN，无法读取 Cloudflare 域名列表',
      }, 501);
    }
    target = 'https://api.cloudflare.com/client/v4/zones?per_page=50&page=1';
    headerMap = { Authorization: `Bearer ${token}` };
    listPath = 'result';
    map = { name: 'name', ...map };
    sourceLabel = `Cloudflare Zones API（${label || '默认'}）`;
    cfAccount = label;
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
    response = await safeFetch(target, { method, headers: headerMap, body: payload }, 15000, selfOrigin);
  } catch (err) {
    const message = String(err?.message || err);
    if (message.includes('不允许访问') || message.includes('代理接口本身')) {
      return json({ error: message }, 400);
    }
    let host = target;
    try { host = new URL(target).host; } catch { /* 保留原始串 */ }
    return json({
      error: `接口请求失败（${host}）：${reasonText(err)}`,
      detail: '常见原因：域名拼写错误或尚未解析、目标站点只允许特定 IP 访问、缺少鉴权头、响应超过 15 秒。可先用浏览器或 curl 直接请求该地址，能拿到 JSON 再回来配置。',
    }, 502);
  }
  const read = await readTextCapped(response, IMPORT_MAX_RESPONSE);
  const text = read.text;
  if (read.truncated) {
    return json({ error: `接口返回内容超过 ${Math.round(IMPORT_MAX_RESPONSE / 1048576)} MB，请用分页参数缩小范围后再拉取` }, 502);
  }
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
  if (cfAccount) for (const item of items) item.cf_account = cfAccount;
  const existingCount = await markExisting(items, env);
  return json({
    ok: true,
    source,
    source_label: sourceLabel,
    cf_account: cfAccount,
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

// 覆盖式导入的 upsert：同名域名用最新数据覆盖，空值字段保留旧值
const IMPORT_UPSERT_SQL = `
  INSERT INTO domains (name, term, status, dns_provider, registrar, registrar_url,
    expires_at, cert_expires_at, ips, tags, note, auto_renew,
    registered_at, rdap_status, last_synced_at, dns_records, cf_account,
    registrar_account, registrar_password, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
    cf_account = CASE WHEN excluded.cf_account = '' THEN cf_account ELSE excluded.cf_account END,
    registrar_account = CASE WHEN excluded.registrar_account = '' THEN registrar_account ELSE excluded.registrar_account END,
    registrar_password = CASE WHEN excluded.registrar_password = '' THEN registrar_password ELSE excluded.registrar_password END,
    last_synced_at = COALESCE(excluded.last_synced_at, last_synced_at),
    auto_renew = MAX(auto_renew, excluded.auto_renew),
    updated_at = excluded.updated_at
`;
// 每批提交多少条语句：db.batch() 整体只算 1 次查询，分批只是为了控制单次请求体大小
const IMPORT_BATCH_SIZE = 50;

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
  const planned = [];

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
    // 已存在则用最新数据覆盖（证书日 / 注册日 / IP / 解析记录 / 备注为空时保留旧值）
    planned.push({
      name: data.name,
      existed: Boolean(before),
      statement: env.DB.prepare(IMPORT_UPSERT_SQL).bind(
        data.name, data.term, data.status, data.dns_provider, data.registrar, data.registrar_url,
        data.expires_at, data.cert_expires_at, JSON.stringify(data.ips), JSON.stringify(data.tags),
        data.note, data.auto_renew ? 1 : 0, data.registered_at || null, data.rdap_status,
        data.last_synced_at || null, JSON.stringify(data.dns_records), data.cf_account,
        data.registrar_account, data.registrar_password, now, now
      ),
    });
  }

  // 逐条 run() 会让一次导入打满 D1「每次 Worker 调用 50 次查询」的上限（Free 版），
  // 49 条以上就会报 Too many API requests；db.batch() 无论含多少条语句都只算 1 次查询
  for (let index = 0; index < planned.length; index += IMPORT_BATCH_SIZE) {
    const chunk = planned.slice(index, index + IMPORT_BATCH_SIZE);
    try {
      await env.DB.batch(chunk.map((item) => item.statement));
      for (const item of chunk) {
        if (item.existed) updated++;
        else inserted++;
      }
    } catch (err) {
      // 整批失败时退回逐条执行，定位到底是哪几条出的问题
      for (const item of chunk) {
        try {
          await item.statement.run();
          if (item.existed) updated++;
          else inserted++;
        } catch (single) {
          failed.push({ name: item.name, reason: String(single?.message || single).slice(0, 160) });
        }
      }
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

  // 最近使用时间按分钟节流：每次请求都写会白白吃掉 D1 每天 10 万次的写入配额
  try {
    const last = String(auth.row.last_used_at || '');
    const lastMs = last ? Date.parse(`${last.replace(' ', 'T')}Z`) : 0;
    if (!(lastMs > Date.now() - 60_000)) {
      await env.DB.prepare('UPDATE api_tokens SET last_used_at = ? WHERE id = ?')
        .bind(nowText(), auth.row.id).run();
    }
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

// 单个域名直接走主键 / 唯一索引，不该为了查一行把整张表捞进内存
async function loadDomainRow(env, name) {
  const row = await env.DB.prepare('SELECT * FROM domains WHERE name = ?').bind(name).first();
  return row ? decorate(normalizeRow(row)) : null;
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
    record_count: row.record_count ?? (row.dns_records || []).length,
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
  const row = await loadDomainRow(env, name);
  if (!row) return json({ error: '域名不存在', code: 'DOMAIN_NOT_FOUND' }, 404);
  return json({ ok: true, data: publicDomain(row) });
}

async function apiDomainDns(host, url, env) {
  const name = cleanDomain(host);
  const row = await loadDomainRow(env, name);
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
  const owner = await findRow(env, domain);
  const { token } = cfTokenFor(env, owner?.cf_account);
  if (!token) {
    return json({
      error: owner?.cf_account
        ? `未找到 Cloudflare 账号「${owner.cf_account}」的令牌`
        : '写入解析需要配置 CF_API_TOKEN（DNS 编辑权限）',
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
    zone = await findCloudflareZone(domain, token);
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
    const result = await cloudflareRequest(token, `/zones/${zone.id}/dns_records`, {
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
  const owner = await findRow(env, domain);
  const { token } = cfTokenFor(env, owner?.cf_account);
  if (!token) {
    return json({
      error: owner?.cf_account
        ? `未找到 Cloudflare 账号「${owner.cf_account}」的令牌`
        : '删除解析需要配置 CF_API_TOKEN（DNS 编辑权限）',
      code: 'WRITE_NOT_CONFIGURED',
    }, 501);
  }

  const fqdn = !sub || sub === '@' ? domain : `${sub}.${domain}`;
  let zone;
  try {
    zone = await findCloudflareZone(domain, token);
  } catch (err) {
    return json({ error: `Cloudflare 查询失败：${reasonText(err)}`, code: 'PROVIDER_ERROR' }, 502);
  }
  if (!zone) return json({ error: `域名 ${domain} 不在当前 Cloudflare 账户中`, code: 'ZONE_NOT_FOUND' }, 409);

  try {
    const list = await cloudflareRequest(
      token,
      `/zones/${zone.id}/dns_records?per_page=100&name=${encodeURIComponent(fqdn)}`
    );
    const matches = (list.result || []).filter((record) => {
      if (type && String(record.type).toUpperCase() !== type) return false;
      if (target && String(record.content) !== target) return false;
      return true;
    });
    if (!matches.length) return json({ error: '没有匹配的解析记录', code: 'RECORD_NOT_FOUND' }, 404);

    for (const record of matches) {
      await cloudflareRequest(token, `/zones/${zone.id}/dns_records/${record.id}`, { method: 'DELETE' });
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
    const { token } = cfTokenFor(env, row.cf_account);
    if (!token) return;
    const dns = await fetchCloudflareDns(domain, token);
    if (!dns.configured) return;
    await env.DB.prepare('UPDATE domains SET dns_records = ?, ips = ?, last_synced_at = ?, updated_at = ? WHERE id = ?')
      .bind(JSON.stringify(dns.records || []), JSON.stringify(dns.ips || []), new Date().toISOString(), nowText(), row.id)
      .run();
  } catch {
    // 缓存刷新失败不影响写入结果
  }
}

// CSV 公式注入：Excel / WPS 会把 = + - @ 开头的单元格当公式执行，导出时统一补一个单引号
function csvCell(value) {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function toCsv(rows) {
  return '\uFEFF' + rows.map((cols) => cols.map(csvCell).join(',')).join('\r\n');
}

function csvResponse(filename, rows) {
  return new Response(toCsv(rows), {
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
const MAX_REDIRECTS = 5;
const BLOCKED_HOSTS = new Set([
  'localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]',
  'metadata.google.internal', 'metadata.tencentyun.com', '169.254.169.254',
]);

function isPrivateIpv4(host) {
  if (host === '0.0.0.0' || /^127\./.test(host)) return '本机回环';
  if (/^10\./.test(host) || /^192\.168\./.test(host)) return '内网地址段';
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return '内网地址段';
  if (/^169\.254\./.test(host)) return '内网地址段 / 云元数据';
  return '';
}

// 把 IPv6 字面量展开成 8 组 16 位数字；解析不了返回 null
function expandIpv6(host) {
  const text = host.replace(/^\[|\]$/g, '');
  if (!text.includes(':')) return null;
  // 末尾可能带 IPv4 写法（::ffff:127.0.0.1），先折成两组十六进制
  const v4 = text.match(/^(.*:)(\d{1,3}(?:\.\d{1,3}){3})$/);
  let body = text;
  if (v4) {
    const octets = v4[2].split('.').map(Number);
    if (octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
    body = `${v4[1]}${((octets[0] << 8) | octets[1]).toString(16)}:${((octets[2] << 8) | octets[3]).toString(16)}`;
  }
  const [head, tail = ''] = body.split('::');
  const headParts = head ? head.split(':') : [];
  const tailParts = tail ? tail.split(':') : [];
  const fill = 8 - headParts.length - tailParts.length;
  if (body.includes('::') ? fill < 0 : fill !== 0) return null;
  const groups = [...headParts, ...Array(Math.max(0, fill)).fill('0'), ...tailParts];
  if (groups.length !== 8) return null;
  const nums = groups.map((g) => (/^[0-9a-f]{1,4}$/i.test(g) ? parseInt(g, 16) : NaN));
  return nums.some(Number.isNaN) ? null : nums;
}

// IPv6 里的 ::ffff:a.b.c.d 是 IPv4 映射地址，::1 是回环，fc00::/7 与 fe80::/10 是内网。
// 只按 IPv4 字面量做黑名单的话，http://[::ffff:127.0.0.1]/ 能直接读到本机服务。
function privateIpv6Reason(host) {
  const groups = expandIpv6(host);
  if (!groups) return '';
  if (groups.every((g) => g === 0)) return '本机回环';
  if (groups.slice(0, 7).every((g) => g === 0) && groups[7] === 1) return '本机回环';
  if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff) {
    const v4 = `${groups[6] >> 8}.${groups[6] & 255}.${groups[7] >> 8}.${groups[7] & 255}`;
    return isPrivateIpv4(v4);
  }
  // 只放行全球单播（2000::/3）：未指定 / 环回 / ULA / 链路本地 / 组播 / NAT64 一律拦掉
  if ((groups[0] & 0xe000) !== 0x2000) return '内网地址段';
  return '';
}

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
  const v4 = isPrivateIpv4(host);
  if (v4) return `该地址不允许访问（${v4}）`;
  const v6 = privateIpv6Reason(host);
  if (v6) return `该地址不允许访问（${v6}）`;
  return '';
}

// 逐跳校验重定向：redirect: 'follow' 只校验首跳，公网地址 302 到内网就能绕过整道 SSRF 防护
async function safeFetch(target, init, timeoutMs, selfOrigin = '') {
  let url = target;
  let options = { ...init, redirect: 'manual' };
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const reason = blockedTargetReason(url, selfOrigin);
    if (reason) throw new Error(reason);
    const response = await timedFetch(url, options, timeoutMs);
    if (response.status < 300 || response.status >= 400) return response;
    const location = response.headers.get('location');
    if (!location) return response;
    if (hop === MAX_REDIRECTS) throw new Error('重定向次数过多');
    url = new URL(location, url).toString();
    // 307 / 308 保留方法与请求体，其余按浏览器惯例降级成 GET
    if (response.status !== 307 && response.status !== 308) {
      options = { ...options, method: 'GET', body: undefined };
    }
  }
  throw new Error('重定向次数过多');
}

// 带上限的读取：代理与导入接口原先都是 await response.text()，目标返回大包会直接撑爆内存
async function readTextCapped(response, maxChars) {
  if (!response.body) return { text: '', truncated: false };
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let truncated = false;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const piece = decoder.decode(value, { stream: true });
      if (text.length + piece.length > maxChars) {
        text += piece.slice(0, Math.max(0, maxChars - text.length));
        truncated = true;
        break;
      }
      text += piece;
    }
    text += decoder.decode();
  } finally {
    try { await reader.cancel(); } catch { /* 已读完或已取消，忽略 */ }
  }
  return { text, truncated };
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

  const init = { method, headers };
  // 部分站点（如 rdap.org）会拒绝空 UA 的请求，这里补一个默认值
  if (!Object.keys(headers).some((key) => key.toLowerCase() === 'user-agent')) {
    headers['User-Agent'] = 'DomainPilot/1.0';
  }
  if (!['GET', 'HEAD'].includes(method) && body.body) init.body = String(body.body);

  const started = Date.now();
  let response;
  try {
    response = await safeFetch(target, init, PROXY_TIMEOUT_MS, new URL(request.url).origin);
  } catch (err) {
    const message = String(err?.message || err);
    // 跳转途中撞上内网地址时也按「地址不允许」返回，而不是笼统的 502
    if (message.includes('不允许访问') || message.includes('代理接口本身')) {
      return json({ error: message }, 400);
    }
    return json({
      error: `请求失败：${reasonText(err)}`,
      detail: '目标站点可能拒绝连接、证书错误或超时（15 秒）',
    }, 502);
  }
  const duration = Date.now() - started;

  let text = '';
  let truncated = false;
  try {
    const read = await readTextCapped(response, PROXY_MAX_BODY);
    text = read.text;
    truncated = read.truncated;
  } catch {
    text = '';
  }
  const contentType = response.headers.get('content-type') || '';
  // 不回显目标站点的 set-cookie，避免把别人的会话凭据带进调试面板
  const responseHeaders = Object.fromEntries(
    [...response.headers].filter(([key]) => key.toLowerCase() !== 'set-cookie')
  );
  return json({
    ok: response.ok,
    status: response.status,
    status_text: response.statusText,
    duration_ms: duration,
    size: text.length,
    truncated,
    content_type: contentType,
    headers: responseHeaders,
    body: text,
  });
}

/* -------------------------------- 工具函数 -------------------------------- */

async function readJson(request) {
  try { return await request.json(); } catch { return null; }
}

function normalizeRow(row) {
  const dns_records = parseRecords(row.dns_records);
  // 注册商账号 / 密码是备忘凭据：列表、详情、导出、开发者 API 一律不带，
  // 只有 /api/domains/:id/credentials 这一个接口在已登录时单条返回
  const { registrar_account, registrar_password, ...rest } = row;
  return {
    ...rest,
    ips: parseList(row.ips),
    tags: parseList(row.tags),
    auto_renew: Boolean(row.auto_renew),
    cert_expires_at: row.cert_expires_at || '',
    registrar_url: row.registrar_url || '',
    note: row.note || '',
    registered_at: row.registered_at || '',
    rdap_status: row.rdap_status || '',
    last_synced_at: row.last_synced_at || '',
    cf_account: row.cf_account || '',
    health: parseHealth(row.health),
    health_checked_at: row.health_checked_at || '',
    dns_records,
    record_count: dns_records.length,
  };
}

// 列表页用的轻量版：解析记录只带条数（由 SQL 的 json_array_length 算好），不做 JSON.parse
function normalizeRowLite(row) {
  const { registrar_account, registrar_password, ...rest } = row;
  return {
    ...rest,
    ips: parseList(row.ips),
    tags: parseList(row.tags),
    auto_renew: Boolean(row.auto_renew),
    cert_expires_at: row.cert_expires_at || '',
    registrar_url: row.registrar_url || '',
    note: row.note || '',
    registered_at: row.registered_at || '',
    rdap_status: row.rdap_status || '',
    last_synced_at: row.last_synced_at || '',
    cf_account: row.cf_account || '',
    health: parseHealth(row.health),
    health_checked_at: row.health_checked_at || '',
    dns_records: [],
    record_count: Number(row.record_count || 0),
  };
}

// 健康检测结果：库里存 JSON 文本，读出来时统一成对象（没有就返回 null）
function parseHealth(value) {
  if (!value) return null;
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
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

function decorate(row, offsetMinutes = 0) {
  return {
    ...row,
    permanent: isPermanent(row),
    days_left: isPermanent(row) ? null : daysLeft(row.expires_at, offsetMinutes),
    cert_days_left: row.cert_expires_at ? daysLeft(row.cert_expires_at, offsetMinutes) : null,
  };
}

function daysLeft(dateStr, offsetMinutes = 0) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`).getTime();
  if (Number.isNaN(target)) return null;
  // offsetMinutes 是客户端时区偏移（东八区 = 480）：「今天」按用户本地日历算，
  // 否则 UTC 与本地日期跨日时，倒计时会和页面上显示的日期差一天
  const shifted = new Date(Date.now() + offsetMinutes * 60000);
  const today = new Date(`${shifted.toISOString().slice(0, 10)}T00:00:00Z`).getTime();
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

// 字段长度上限：原先完全不限制，一个 2 万字符的 term 就能把整行撑大
const FIELD_LIMITS = {
  term: 40,
  status: 20,
  dns_provider: 40,
  registrar: 80,
  registrar_url: 200,
  note: 500,
  cf_account: 40,
  registrar_account: 120,
  registrar_password: 200,
};

function validate(input) {
  const data = {};
  data.name = String(input.name || '').trim().toLowerCase();
  if (!data.name) return { error: '域名不能为空' };
  if (data.name.length > 253) return { error: '域名过长（上限 253 个字符）' };
  if (!/^(\*\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(data.name)) {
    return { error: '域名格式不正确，例如 example.com' };
  }
  for (const field of ['term', 'status', 'dns_provider', 'registrar', 'registrar_url', 'note', 'cf_account',
    'registrar_account', 'registrar_password']) {
    data[field] = String(input[field] ?? '').trim().slice(0, FIELD_LIMITS[field]);
  }
  data.term = data.term || '一年期';
  data.status = data.status || '使用中';
  data.dns_provider = data.dns_provider || 'Cloudflare';
  data.registrar = data.registrar || '—';
  const wantsPermanent = Boolean(input.never_expires) || PERMANENT_TERMS.has(data.term);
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
  let path;
  try {
    path = decodeURIComponent(url.pathname);
  } catch {
    return new Response('Bad Request', { status: 400 });
  }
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
