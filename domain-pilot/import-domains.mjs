/**
 * 把域名备份 JSON 导入 Domain Pilot。
 *
 * 用法：
 *   node import-domains.mjs <备份文件.json> [选项]
 *
 * 选项：
 *   --base=http://localhost:8787   本地/线上服务地址（默认本地）
 *   --password=admin               登录密码（默认读环境变量 DOMAIN_PILOT_PASSWORD，再默认 admin）
 *   --sql=import-domains.sql       同时生成可给 D1 执行的 SQL 文件（默认生成）
 *   --only-sql                     只生成 SQL，不请求 API
 *   --dry-run                      只解析，不写入
 *
 * 示例：
 *   node import-domains.mjs "C:/Users/xgf/Desktop/domain_list_backup_2026-12-12.json"
 *   node import-domains.mjs backup.json --only-sql --sql=import-domains.sql
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
if (!file) {
  console.error('请提供备份 JSON 路径');
  process.exit(1);
}
const flag = (name, fallback = '') => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const has = (name) => args.includes(`--${name}`);

const BASE = flag('base', 'http://localhost:8787').replace(/\/$/, '');
const PASSWORD = flag('password', process.env.DOMAIN_PILOT_PASSWORD || 'admin');
const SQL_OUT = flag('sql', path.join(HERE, 'import-domains.sql'));
const ONLY_SQL = has('only-sql');
const DRY = has('dry-run');

/* ------------------------------ 平台信息映射 ------------------------------ */

// system 字段里既有平台名，也有带空格的网址；统一整理成「平台名 + 官网」
// 这张表必须和 worker.js 的 PLATFORM_ALIASES 保持一致，否则同一份备份走命令行和走界面结果不同
const PLATFORM = {
  spaceship: ['Spaceship', 'https://www.spaceship.com/'],
  'dpdns.org': ['DPDNS', 'https://dash.domain.digitalplat.org/'],
  'indevs.in': ['Indevs', 'https://domain.stackryze.com/login'],
  'ae.kg': ['AE.KG', 'https://registry.kevsrv.me/dashboard'],
  'eu.cc': ['EU.cc', 'https://www.gname.com/'],
  'dnsneko.com': ['DNSNeko', 'https://www.dnsneko.com'],
  dnsneko: ['DNSNeko', 'https://www.dnsneko.com'],
  dnshe: ['DNSHE', 'https://www.dnshe.com'],
  hapdns: ['HapDNS', 'https://hapdns.com/'],
  digitalplat: ['DigitalPlat', 'https://dashboard.digitalplat.org/'],
  namecheap: ['Namecheap', 'https://www.namecheap.com/'],
  godaddy: ['GoDaddy', 'https://www.godaddy.com/'],
  cloudflare: ['Cloudflare', 'https://dash.cloudflare.com/'],
  'nic.ica': ['NIC.ICA', 'https://nic.ica'],
};

function normalizePlatform(system, systemURL) {
  const raw = String(system || '').trim();
  const url = String(systemURL || '').trim();
  if (PLATFORM[raw.toLowerCase()]) {
    const [name, fallbackUrl] = PLATFORM[raw.toLowerCase()];
    return { registrar: name, url: url || fallbackUrl };
  }
  if (/^https?:\/\//i.test(raw)) {
    try {
      const host = new URL(raw).hostname.replace(/^www\./, '');
      return { registrar: host, url: url || raw };
    } catch {
      return { registrar: raw, url };
    }
  }
  if (!raw) return { registrar: '—', url };
  // dpdns.org 这类「裸域名平台名」
  return { registrar: raw.replace(/^www\./, ''), url: url || (/\./.test(raw) ? `https://${raw}` : '') };
}

/* --------------------------------- 归一化 --------------------------------- */

const CN = { 1: '一年期', 2: '两年期', 3: '三年期', 5: '五年期', 10: '十年期' };

// 「永久有效」与界面一致：存哨兵日期 + 长期
const PERMANENT_DATE = '2099-12-31';
const PERMANENT_TERM = '长期';

function termLabel(period, unit) {
  const n = Number(period) || 1;
  const years = String(unit || 'year').toLowerCase().startsWith('month')
    ? Math.max(1, Math.round(n / 12))
    : Math.max(1, Math.round(n));
  return CN[years] || `${years}年期`;
}

const today = new Date().toISOString().slice(0, 10);

function isNeverExpires(row) {
  return ['never_expires', 'neverExpires', 'permanent', 'is_permanent', 'no_expiry'].some((key) => {
    const value = row[key];
    return value === 1 || value === true || value === '1' || value === 'true';
  });
}

// 与 worker.js 的 importStatus 保持同一口径（之前这里只有「已到期 / 使用中」，少了「待续期」）
function statusOf(expires) {
  const target = new Date(`${expires}T00:00:00Z`).getTime();
  const now = new Date(`${today}T00:00:00Z`).getTime();
  const days = Math.round((target - now) / 86400000);
  if (days < 0) return '已到期';
  if (days <= 30) return '待续期';
  return '使用中';
}

function normalize(row) {
  const name = String(row.domain || row.name || '').trim().toLowerCase();
  const permanent = isNeverExpires(row);
  const expires = permanent ? PERMANENT_DATE : String(row.expirationDate || row.expires_at || '').slice(0, 10);
  const registered = String(row.registrationDate || row.registered_at || '').slice(0, 10);
  const { registrar, url } = normalizePlatform(row.system, row.systemURL);
  const account = String(row.registerAccount || '').trim();

  return {
    name,
    term: permanent ? PERMANENT_TERM : termLabel(row.renewalPeriod, row.renewalUnit),
    status: statusOf(expires),
    dns_provider: '待确认',
    registrar,
    registrar_url: url,
    expires_at: expires,
    cert_expires_at: '',
    ips: [],
    tags: ['备份导入'],
    note: [account ? `账号 ${account}` : '', String(row.groups || '').trim()].filter(Boolean).join(' · '),
    auto_renew: 0,
    registered_at: registered,
  };
}

function isValid(row) {
  if (!/^(\*\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(row.name)) {
    return '域名格式不正确';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(row.expires_at)) return '到期日期缺失或格式错误';
  if (row.registered_at && !/^\d{4}-\d{2}-\d{2}$/.test(row.registered_at)) return '注册日期格式错误';
  return '';
}

/* --------------------------------- 读数据 --------------------------------- */

const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
const rows = (Array.isArray(raw) ? raw : raw.domains || raw.items || []).map(normalize);

const seen = new Set();
const valid = [];
const problems = [];
for (const row of rows) {
  const why = isValid(row);
  if (why) { problems.push(`${row.name || '(空)'} → ${why}`); continue; }
  if (seen.has(row.name)) { problems.push(`${row.name} → 文件内重复，已跳过`); continue; }
  seen.add(row.name);
  valid.push(row);
}

/* --------------------------------- 生成 SQL -------------------------------- */

const q = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const nowIso = new Date().toISOString();

const sqlLines = [
  '-- Domain Pilot · 从备份 JSON 导入域名',
  `-- 源文件：${path.basename(file)}`,
  `-- 生成时间：${nowIso}`,
  `-- 记录数：${valid.length}`,
  '-- 执行：wrangler d1 execute domain-pilot-db --remote --file=./import-domains.sql',
  '-- 说明：INSERT OR IGNORE，同名域名已存在时自动跳过，不会覆盖已有数据。',
  '-- 注意：D1 自己管理事务，SQL 里的 BEGIN / COMMIT 会被直接拒绝，所以这里不要写。',
  '',
];

for (const r of valid) {
  sqlLines.push(
    'INSERT OR IGNORE INTO domains (name, term, status, dns_provider, registrar, registrar_url, expires_at, cert_expires_at, ips, tags, note, auto_renew, registered_at, rdap_status, last_synced_at, dns_records, created_at, updated_at) VALUES (' +
      [
        q(r.name), q(r.term), q(r.status), q(r.dns_provider), q(r.registrar), q(r.registrar_url),
        q(r.expires_at), q(r.cert_expires_at || null), q(JSON.stringify(r.ips)), q(JSON.stringify(r.tags)),
        q(r.note), 0, q(r.registered_at || null), q(''), 'NULL', q('[]'), q(nowIso), q(nowIso),
      ].join(', ') +
    ');'
  );
}

sqlLines.push('');
const sqlText = sqlLines.join('\n');

/* -------------------------------- 写入 API -------------------------------- */

async function login() {
  const res = await fetch(`${BASE}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: PASSWORD }),
  });
  if (!res.ok) throw new Error(`登录失败（${res.status}），请确认密码与地址`);
  const cookie = res.headers.getSetCookie?.().map((c) => c.split(';')[0]).join('; ') || '';
  return cookie;
}

async function importViaApi() {
  const cookie = await login();
  const result = { created: [], skipped: [], failed: [] };

  for (const r of valid) {
    try {
      const res = await fetch(`${BASE}/api/domains`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookie },
        body: JSON.stringify(r),
      });
      if (res.status === 201) { result.created.push(r.name); continue; }
      const body = await res.json().catch(() => ({}));
      if (res.status === 409) { result.skipped.push(r.name); continue; }
      result.failed.push(`${r.name} → ${body.error || res.status}`);
    } catch (err) {
      result.failed.push(`${r.name} → ${err.message}`);
    }
  }
  return result;
}

/* --------------------------------- 输出报告 -------------------------------- */

console.log(`源文件：${file}`);
console.log(`解析 ${rows.length} 条，可用 ${valid.length} 条，异常 ${problems.length} 条`);

if (problems.length) {
  console.log('\n异常记录：');
  for (const p of problems) console.log('  - ' + p);
}

console.log('\n平台分布：');
const byRegistrar = {};
for (const r of valid) byRegistrar[r.registrar] = (byRegistrar[r.registrar] || 0) + 1;
for (const [k, v] of Object.entries(byRegistrar).sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${v}`);

// dry-run 必须真的「什么都不写」：写文件放在这道判断之后，
// 否则每次 --dry-run 都会静默覆盖掉仓库里的 import-domains.sql
if (DRY) {
  console.log('\n[dry-run] 只做解析检查，未写入任何文件');
  process.exit(0);
}

fs.writeFileSync(SQL_OUT, sqlText, 'utf8');
console.log(`\nSQL 已写入：${SQL_OUT}`);

if (ONLY_SQL) {
  console.log('[only-sql] 未请求 API');
  process.exit(0);
}

try {
  const result = await importViaApi();
  console.log(`\nAPI 导入完成：新增 ${result.created.length}，已存在 ${result.skipped.length}，失败 ${result.failed.length}`);
  if (result.skipped.length) console.log('  已存在：' + result.skipped.join(', '));
  if (result.failed.length) {
    console.log('  失败：');
    for (const f of result.failed) console.log('    - ' + f);
  }
} catch (err) {
  console.log(`\nAPI 导入跳过：${err.message}`);
  console.log('SQL 文件已生成，可直接给 D1 执行。');
}
