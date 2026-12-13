/**
 * API 冒烟测试（需先启动 node dev-server.mjs）
 * 运行：node smoke-test.mjs
 */
const BASE = process.env.BASE_URL || 'http://localhost:8787';
const PASSWORD = process.env.ADMIN_PASSWORD || 'admin';
let cookie = '';
let passed = 0;
let failed = 0;

async function request(path, { method = 'GET', body, origin } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  if (origin) headers.Origin = origin;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  });
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: res.status, data, headers: res.headers };
}

function check(name, condition, detail = '') {
  if (condition) {
    passed++;
    console.log(`  PASS  ${name}`);
  } else {
    failed++;
    console.log(`  FAIL  ${name} ${detail}`);
  }
}

console.log(`Domain Pilot API 冒烟测试 → ${BASE}`);
check('健康检查', (await request('/api/health')).data.ok === true);
check('未登录访问被拦截', (await request('/api/domains')).status === 401);
const wrongLogin = await request('/api/login', { method: 'POST', body: { password: 'wrong-password' } });
check('错误密码被拒绝', wrongLogin.status === 401,
  wrongLogin.status === 429
    ? '当前来源已被登录限流锁定（多半是上一轮测试的限流用例所致），重启 dev-server 后重试'
    : `status=${wrongLogin.status}`);
check('正确密码登录成功', (await request('/api/login', { method: 'POST', body: { password: PASSWORD } })).data.ok === true);

const list = await request('/api/domains');
const items = list.data.items || [];
const BASE_TOTAL = list.data.total;
const bucket = (i) => (i.days_left === null || i.days_left > 30 ? 'normal' : i.days_left >= 0 ? 'soon' : 'expired');
const count = (fn) => items.filter(fn).length;

check('域名列表可读取', list.data.total === items.length && items.length > 0, `实际 ${list.data.total}`);
check('统计数据与列表一致', list.data.stats.total === items.length
  && list.data.stats.normal === count((i) => bucket(i) === 'normal')
  && list.data.stats.soon === count((i) => bucket(i) === 'soon')
  && list.data.stats.expired === count((i) => bucket(i) === 'expired'), JSON.stringify(list.data.stats));
check('搜索过滤', (await request(`/api/domains?q=${encodeURIComponent(items[0].name)}`)).data.total >= 1);
const someStatus = items[0].status;
check('状态过滤', (await request(`/api/domains?status=${encodeURIComponent(someStatus)}`)).data.total === count((i) => i.status === someStatus));
const someDns = items[0].dns_provider || 'Cloudflare';
check('DNS 过滤', (await request(`/api/domains?dns=${encodeURIComponent(someDns)}`)).data.total === count((i) => i.dns_provider === someDns));
check('到期筛选-正常', (await request('/api/domains?expiry=normal')).data.total === count((i) => bucket(i) === 'normal'));
check('到期筛选-临到期', (await request('/api/domains?expiry=soon')).data.total === count((i) => bucket(i) === 'soon'));
check('到期筛选-已到期', (await request('/api/domains?expiry=expired')).data.total === count((i) => bucket(i) === 'expired'));
check('到期筛选与统计口径一致', await (async () => {
  const s = (await request('/api/domains')).data.stats;
  const parts = [];
  for (const key of ['normal', 'soon', 'expired']) parts.push((await request(`/api/domains?expiry=${key}`)).data.total);
  return parts[0] === s.normal && parts[1] === s.soon && parts[2] === s.expired;
})());
check('到期筛选可与 DNS 组合', (await request(`/api/domains?expiry=soon&dns=${encodeURIComponent(someDns)}`)).data.total === count((i) => bucket(i) === 'soon' && i.dns_provider === someDns));
check('CSRF 跨站来源被拦截', (await request('/api/domains', { method: 'POST', origin: 'http://evil.example', body: { name: 'x.com' } })).status === 403);
check('非法域名被拒绝', (await request('/api/domains', { method: 'POST', body: { name: 'not a domain', expires_at: '2027-01-01' } })).status === 400);

const created = await request('/api/domains', {
  method: 'POST',
  body: {
    name: 'smoke-test.dev', term: '一年期', status: '待续期', dns_provider: 'Cloudflare',
    registrar: '测试注册商', registrar_url: 'https://example.com', expires_at: '2027-12-12',
    cert_expires_at: '2027-06-01', ips: ['1.2.3.4', '5.6.7.8'], tags: ['自动化'], note: '冒烟测试创建',
  },
});
check('新增域名成功', created.status === 201, JSON.stringify(created.data));
const id = created.data.item?.id;
check('新增后解析 IP 正确', created.data.item?.ips?.length === 2);
check('重复域名被拒绝', (await request('/api/domains', { method: 'POST', body: { name: 'smoke-test.dev', expires_at: '2027-01-01' } })).status === 409);

const patched = await request(`/api/domains/${id}`, {
  method: 'PATCH', body: { note: '已更新备注', status: '使用中' },
});
check('编辑域名成功', patched.data.item?.note === '已更新备注' && patched.data.item?.status === '使用中');

const renewed = await request(`/api/domains/${id}/renew`, { method: 'POST' });
check('续期按一年顺延', renewed.data.expires_at === '2028-12-12', JSON.stringify(renewed.data));
check('续期后状态恢复使用中', (await request('/api/domains')).data.items.find((i) => i.id === id)?.status === '使用中');

const csv = await request('/api/export');
check('CSV 导出包含新域名', typeof csv.data === 'string' && csv.data.includes('smoke-test.dev'));
check('删除域名成功', (await request(`/api/domains/${id}`, { method: 'DELETE' })).data.ok === true);

check('非法域名查询被拒绝', (await request('/api/import/lookup', { method: 'POST', body: { domain: 'not a domain' } })).status === 400);
const lookup = await request('/api/import/lookup', { method: 'POST', body: { domain: 'example.com' } });
if (lookup.status === 200 && !lookup.data.registration.error) {
  check('RDAP 注册信息读取成功', Boolean(lookup.data.registration.registrar && lookup.data.registration.expiration));
  check('建议字段包含注册日期与到期日', Boolean(lookup.data.suggestion.registered_at && lookup.data.suggestion.expires_at));
  check('非 CF 域名也能读取公开解析记录', Boolean(lookup.data.dns?.records?.length) && ['DNS-over-HTTPS', 'Cloudflare API', 'DNSPod API', '阿里云 DNS API'].includes(lookup.data.dns?.source), JSON.stringify(lookup.data.dns?.note));
  const dohOnly = await request('/api/import/lookup', { method: 'POST', body: { domain: 'example.com', provider: 'doh' } });
  check('可指定公共 DNS 数据源', dohOnly.data.dns?.source === 'DNS-over-HTTPS');
  const dnspod = await request('/api/import/lookup', { method: 'POST', body: { domain: 'example.com', provider: 'dnspod' } });
  // RDAP 超时会让整个查询变成 502，提示语此时在顶层 error 里，两种都要认
  check('未配置 DNSPod 凭证时给出明确提示',
    String(dnspod.data.dns?.error || dnspod.data.error || '').includes('DNSPOD_SECRET_ID'),
    `status=${dnspod.status} ${JSON.stringify(dnspod.data).slice(0, 240)}`);
  const imported = await request('/api/domains', { method: 'POST', body: lookup.data.suggestion });
  check('导入结果可直接保存', imported.status === 201 && imported.data.item?.registered_at === '1995-08-14', JSON.stringify(imported.data));
  const importId = imported.data.item?.id;
  const synced = await request(`/api/domains/${importId}/sync`, { method: 'POST' });
  check('已有域名同步成功', synced.data.ok === true && Boolean(synced.data.item?.last_synced_at));
  await request(`/api/domains/${importId}`, { method: 'DELETE' });
} else {
  console.log('  SKIP  外部 RDAP 网络不可用，跳过导入测试');
}
const settings = await request('/api/settings');
check('设置接口返回默认主题色', settings.data.accent === '#4ade80');
const tinyPng = 'data:image/png;base64,iVBORw0KGgo=';
const savedSettings = await request('/api/settings', { method: 'POST', body: { avatar: tinyPng, accent: '#60a5fa' } });
check('头像与主题色保存成功', savedSettings.data.settings?.avatar === tinyPng && savedSettings.data.settings?.accent === '#60a5fa');
check('非法图片格式被拒绝', (await request('/api/settings', { method: 'POST', body: { avatar: 'javascript:alert(1)' } })).status === 400);
const resetSettings = await request('/api/settings', { method: 'POST', body: { avatar: '', background: '', accent: '#4ade80' } });
check('设置可重置', resetSettings.data.settings?.avatar === '' && resetSettings.data.settings?.accent === '#4ade80');
/* ---------------------- 批量导入：JSON / 注册商 API ---------------------- */
const jsonText = JSON.stringify([
  { domain: 'smoke-batch-1.dev', registrationDate: '2025-01-01', expirationDate: '2028-01-01', system: 'spaceship', systemURL: 'https://www.spaceship.com/', registerAccount: 'qa@example.com', renewalPeriod: 3, renewalUnit: 'year' },
  { domain: 'smoke-batch-2.dev', registrationDate: '2024-01-01', expirationDate: '2033-01-01', system: 'https://nic.gv.uy/   ', renewalPeriod: 9, renewalUnit: 'year' },
  { domain: 'not a domain', expirationDate: '2027-01-01' },
  { domain: 'smoke-no-date.dev' },
]);
const preview = await request('/api/import/json', { method: 'POST', body: { text: jsonText } });
check('JSON 导入预览识别有效条目', preview.status === 200 && preview.data.valid === 3 && preview.data.invalid_count === 1, JSON.stringify(preview.data.invalid));
check('JSON 导入归一化注册商与期限', preview.data.items[0]?.registrar === 'Spaceship' && preview.data.items[0]?.term === '三年期', JSON.stringify(preview.data.items[0]));
check('JSON 导入把 URL 形式的平台转成主机名', preview.data.items[1]?.registrar === 'nic.gv.uy', preview.data.items[1]?.registrar);
check('缺到期日的条目保留为待补', preview.data.items.find((i) => i.name === 'smoke-no-date.dev')?.expires_at === '');

const importable = preview.data.items.filter((i) => i.expires_at);
check('预览标出已存在的域名', importable.every((i) => typeof i.exists === 'boolean'), JSON.stringify(preview.data.existing_count));
const applied = await request('/api/import/json', { method: 'POST', body: { apply: true, items: importable, tag: '冒烟测试' } });
check('JSON 导入写入成功', applied.data.inserted === 2 && applied.data.updated === 0, JSON.stringify(applied.data));

// 同名再导一次：应走「覆盖最新」，而不是跳过
const updatedImport = importable.map((item) => ({ ...item, expires_at: '2029-12-31', term: '三年期' }));
const appliedAgain = await request('/api/import/json', { method: 'POST', body: { apply: true, items: updatedImport, tag: '冒烟测试' } });
check('重复导入覆盖旧记录', appliedAgain.data.inserted === 0 && appliedAgain.data.updated === 2, JSON.stringify(appliedAgain.data));
const batchRow = (await request('/api/domains?q=smoke-batch-1.dev')).data.items[0];
check('覆盖后到期日与标签都是最新的', batchRow?.expires_at === '2029-12-31' && batchRow?.tags.includes('冒烟测试') && batchRow?.registered_at === '2025-01-01', JSON.stringify(batchRow?.expires_at));

// 同批重复同名：只保留最后一条
const dupBatch = await request('/api/import/json', {
  method: 'POST',
  body: { apply: true, tag: '去重测试', items: [
    { name: 'smoke-dup.dev', expires_at: '2027-01-01', term: '一年期' },
    { name: 'smoke-dup.dev', expires_at: '2030-01-01', term: '四年期' },
  ] },
});
const dupRow = (await request('/api/domains?q=smoke-dup.dev')).data.items[0];
check('同批重复域名只入库一条', dupBatch.data.total === 1 && dupBatch.data.inserted === 1 && dupRow?.expires_at === '2030-01-01', JSON.stringify(dupBatch.data));

// 永久有效
const permanentImport = await request('/api/import/json', {
  method: 'POST',
  body: { apply: true, tag: '永久测试', items: [
    { name: 'smoke-forever.dev', expires_at: '', term: '长期', never_expires: true },
  ] },
});
const foreverRow = (await request('/api/domains?q=smoke-forever.dev')).data.items[0];
check('永久有效可导入并标记', permanentImport.data.inserted === 1 && foreverRow?.permanent === true && foreverRow?.expires_at === '2099-12-31', JSON.stringify(foreverRow && { p: foreverRow.permanent, e: foreverRow.expires_at, t: foreverRow.term }));

const syncBatch = await request('/api/sync/batch', { method: 'POST', body: { limit: 1, mode: 'pending' } });
check('批量同步解析接口可用', syncBatch.status === 200 && syncBatch.data.ok === true && typeof syncBatch.data.done === 'boolean', JSON.stringify(syncBatch.data).slice(0, 200));

if (dupRow) await request(`/api/domains/${dupRow.id}`, { method: 'DELETE' });
if (foreverRow) await request(`/api/domains/${foreverRow.id}`, { method: 'DELETE' });

check('非 JSON 内容被拒绝', (await request('/api/import/json', { method: 'POST', body: { text: 'hello' } })).status === 400);
check('没有域名数组时提示明确', (await request('/api/import/json', { method: 'POST', body: { text: '{"foo":1}' } })).status === 400);
check('API 导入拦截内网地址', (await request('/api/import/api', { method: 'POST', body: { source: 'custom', url: 'http://169.254.169.254/latest' } })).status === 400);
const apiImport = await request('/api/import/api', { method: 'POST', body: { source: 'custom', url: '/api/health', method: 'GET', headers: '', list_path: '' } });
check('API 导入在没有数组时给出路径提示', apiImport.status === 400 && String(apiImport.data.error).includes('域名数组'), JSON.stringify(apiImport.data));

if (batchRow) await request(`/api/domains/${batchRow.id}`, { method: 'DELETE' });
const secondRow = (await request('/api/domains?q=smoke-batch-2.dev')).data.items[0];
if (secondRow) await request(`/api/domains/${secondRow.id}`, { method: 'DELETE' });

/* ---------------------- 回归测试：历史 bug ---------------------- */

// 永久有效的域名不能混进「临到期 / 已到期」筛选（null 会被当成 0）
{
  const perm = await request('/api/domains', { method: 'POST', body: { name: 'reg-perm.dev', term: '永久有效' } });
  const permId = perm.data.item?.id;
  const soon = await request('/api/domains?expiry=soon');
  const expired = await request('/api/domains?expiry=expired');
  const normal = await request('/api/domains?expiry=normal');
  check('永久有效域名不计入临到期/已到期',
    !soon.data.items.some((i) => i.name === 'reg-perm.dev')
    && !expired.data.items.some((i) => i.name === 'reg-perm.dev')
    && normal.data.items.some((i) => i.name === 'reg-perm.dev'),
    JSON.stringify({ soon: soon.data.total, expired: expired.data.total, normal: normal.data.total }));
  check('永久有效存成哨兵日期', perm.data.item?.permanent === true
    && perm.data.item?.expires_at === '2099-12-31' && perm.data.item?.term === '长期');
  if (permId) await request(`/api/domains/${permId}`, { method: 'DELETE' });
}

// renewalUnit 不能被忽略（6 个月曾被算成 6 年期）
{
  const p = await request('/api/import/json', {
    method: 'POST',
    body: { text: JSON.stringify([{ domain: 'reg-month.dev', registrationDate: '2026-01-01', expirationDate: '2026-07-01', renewalPeriod: 6, renewalUnit: 'month' }]) },
  });
  check('renewalUnit 按月折算', p.data.items?.[0]?.term === '一年期', JSON.stringify(p.data.items?.[0]?.term));
}

// never_expires 与真实到期日并存时，预览和入库必须一致
{
  const p = await request('/api/import/json', {
    method: 'POST',
    body: { text: JSON.stringify([{ domain: 'reg-never.dev', never_expires: true, expirationDate: '2027-05-05', registrationDate: '2026-05-05' }]) },
  });
  const item = p.data.items?.[0];
  await request('/api/import/json', { method: 'POST', body: { apply: true, items: [item], tag: '回归' } });
  const row = (await request('/api/domains?q=reg-never.dev')).data.items?.[0];
  check('never_expires 预览与入库一致',
    item?.permanent === true && row?.permanent === true && row?.days_left === null,
    JSON.stringify({ preview: item?.permanent, saved: row?.permanent, days_left: row?.days_left }));
  if (row) await request(`/api/domains/${row.id}`, { method: 'DELETE' });
}

// 列表不再整包带解析记录，记录数由 SQL 算好；明细按需单查
{
  const records = Array.from({ length: 20 }, (_, i) => ({ type: 'A', name: `h${i}.reg.dev`, content: `203.0.113.${i}`, ttl: 300 }));
  const created = await request('/api/domains', { method: 'POST', body: { name: 'reg-records.dev', expires_at: '2027-01-01', dns_records: records } });
  const id = created.data.item?.id;
  const list = await request('/api/domains');
  const row = list.data.items.find((i) => i.name === 'reg-records.dev');
  const detail = await request(`/api/domains/${id}/records`);
  check('列表只带记录数', row?.record_count === 20 && row?.dns_records?.length === 0,
    JSON.stringify(row && { record_count: row.record_count, records: row.dns_records?.length }));
  check('解析记录可按需单查', detail.status === 200 && detail.data.records?.length === 20);
  const full = await request('/api/domains?records=1');
  check('?records=1 仍可取全量', full.data.items.find((i) => i.name === 'reg-records.dev')?.dns_records?.length === 20);
  if (id) await request(`/api/domains/${id}`, { method: 'DELETE' });
}

// 排序参数不能取到原型链上的东西
check('非法 sort 参数不报 500', (await request('/api/domains?sort=__proto__')).status === 200);

// 字段长度要有上限
{
  const big = 'x'.repeat(5000);
  const c = await request('/api/domains', { method: 'POST', body: { name: 'reg-len.dev', expires_at: '2027-01-01', term: big, note: big, registrar: big } });
  check('字段长度被截断',
    c.data.item?.term?.length === 40 && c.data.item?.note?.length === 500 && c.data.item?.registrar?.length === 80,
    JSON.stringify({ term: c.data.item?.term?.length, note: c.data.item?.note?.length }));
  if (c.data.item?.id) await request(`/api/domains/${c.data.item.id}`, { method: 'DELETE' });
}

// CSV 公式注入
{
  const c = await request('/api/domains', { method: 'POST', body: { name: 'reg-csv.dev', expires_at: '2027-01-01', note: '=1+1' } });
  const csv = await request('/api/export');
  check('CSV 公式被转义', typeof csv.data === 'string' && csv.data.includes("'=1+1"), String(csv.data).slice(-80));
  if (c.data.item?.id) await request(`/api/domains/${c.data.item.id}`, { method: 'DELETE' });
}

// SSRF：IPv6 映射地址必须和 IPv4 一样被拦
for (const url of ['http://[::ffff:127.0.0.1]/', 'http://[::ffff:169.254.169.254]/', 'http://[::ffff:192.168.1.1]/', 'http://[64:ff9b::7f00:1]/']) {
  const r = await request('/api/proxy', { method: 'POST', body: { method: 'GET', url, headers: [] } });
  check(`SSRF 拦截 ${url}`, r.status === 400, `status=${r.status} ${JSON.stringify(r.data).slice(0, 120)}`);
}

// 健康检测：单个 + 批量。用 .invalid 域名，结果稳定，且不会消耗第三方证书接口的匿名配额
{
  const c = await request('/api/domains', {
    method: 'POST',
    body: { name: 'health-probe.invalid', expires_at: '2027-01-01', cert_expires_at: '2026-06-01' },
  });
  const id = c.data.item?.id;
  const r = await request(`/api/domains/${id}/check`, { method: 'POST' });
  const h = r.data.health || {};
  check('单个检测返回 HTTP / DNS / 证书三项', r.status === 200 && h.http?.state && h.dns?.state && h.ssl?.state,
    JSON.stringify({ http: h.http?.state, dns: h.dns?.state, ssl: h.ssl?.state }));
  check('不可达域名总体为 bad', h.overall === 'bad', `overall=${h.overall}`);
  check('检测结果已落库', r.data.item?.health?.checked_at === h.checked_at && Boolean(r.data.item?.health_checked_at));
  check('没检测到证书时不覆盖原到期日',
    r.data.cert_expires_at === '' && r.data.item?.cert_expires_at === '2026-06-01',
    JSON.stringify({ returned: r.data.cert_expires_at, saved: r.data.item?.cert_expires_at }));
  const listed = await request('/api/domains?q=health-probe.invalid');
  check('列表带出健康结果', listed.data.items[0]?.health?.overall === 'bad');
  check('检测不存在的域名返回 404', (await request('/api/domains/999999/check', { method: 'POST' })).status === 404);

  const batch = await request('/api/health/batch', { method: 'POST', body: { limit: 3, cursor: 0 } });
  check('批量检测按游标推进', batch.status === 200 && batch.data.processed > 0 && batch.data.next_cursor > 0,
    JSON.stringify({ processed: batch.data.processed, next: batch.data.next_cursor, done: batch.data.done }));
  const past = await request('/api/health/batch', { method: 'POST', body: { limit: 99, cursor: 999999 } });
  check('批量 limit 被夹到上限且游标到底即结束', past.status === 200 && past.data.processed === 0 && past.data.done === true,
    JSON.stringify(past.data));
  if (id) await request(`/api/domains/${id}`, { method: 'DELETE' });
}

// Cloudflare 多账号：账号列表、账号名落库、未知账号给出明确提示（不联网）
{
  const accounts = await request('/api/cf-accounts');
  const labels = (accounts.data.accounts || []).map((item) => item.label);
  check('账号列表只回账号名、不回令牌',
    accounts.status === 200 && labels.length > 0 && JSON.stringify(accounts.data).includes('token') === false,
    JSON.stringify(accounts.data));

  const c = await request('/api/domains', {
    method: 'POST',
    body: { name: 'cf-account-test.dev', expires_at: '2027-01-01', cf_account: '账号A' },
  });
  check('新增时可指定 Cloudflare 账号', c.data.item?.cf_account === '账号A', JSON.stringify(c.data.item?.cf_account));
  const id = c.data.item?.id;

  const patched = await request(`/api/domains/${id}`, { method: 'PATCH', body: { cf_account: '账号B' } });
  check('编辑可改 Cloudflare 账号', patched.data.item?.cf_account === '账号B', JSON.stringify(patched.data.item?.cf_account));

  // 编辑时前端不传 cf_account（老表单），原值必须保留
  const kept = await request(`/api/domains/${id}`, { method: 'PATCH', body: { note: '不传账号' } });
  check('不传账号时保留原账号', kept.data.item?.cf_account === '账号B' && kept.data.item?.note === '不传账号',
    JSON.stringify({ account: kept.data.item?.cf_account, note: kept.data.item?.note }));

  const listed = await request('/api/domains?q=cf-account-test.dev');
  check('列表带出账号名', listed.data.items[0]?.cf_account === '账号B');

  // 用不存在的账号导入：应直接报「未找到令牌」，而不是拿默认令牌去请求
  const missing = await request('/api/import/api', {
    method: 'POST',
    body: { source: 'cloudflare', account: '不存在的账号' },
  });
  check('未知账号导入给出明确提示', missing.status === 501 && String(missing.data.error || '').includes('不存在的账号'),
    JSON.stringify(missing.data).slice(0, 160));

  // JSON 导入也带账号；同名覆盖时账号跟着更新
  const imported = await request('/api/import/json', {
    method: 'POST',
    body: {
      apply: true,
      items: [{ name: 'cf-account-test.dev', expires_at: '2028-01-01', cf_account: '账号C' }],
      tag: '冒烟测试',
    },
  });
  const after = await request('/api/domains?q=cf-account-test.dev');
  check('JSON 导入可带账号并覆盖', imported.status === 200 && after.data.items[0]?.cf_account === '账号C',
    JSON.stringify({ status: imported.status, account: after.data.items[0]?.cf_account }));

  // 不带账号的导入不能把已有账号抹掉
  await request('/api/import/json', {
    method: 'POST',
    body: { apply: true, items: [{ name: 'cf-account-test.dev', expires_at: '2028-06-01' }], tag: '冒烟测试' },
  });
  const still = await request('/api/domains?q=cf-account-test.dev');
  check('不带账号的导入不清空已有账号', still.data.items[0]?.cf_account === '账号C',
    JSON.stringify(still.data.items[0]?.cf_account));

  if (id) await request(`/api/domains/${id}`, { method: 'DELETE' });
}

// 注册商账号 / 密码备忘：能存能改，且绝不能从列表 / 导出 / 开发者 API 泄露
{
  const c = await request('/api/domains', {
    method: 'POST',
    body: {
      name: 'cred-test.dev', expires_at: '2027-01-01',
      registrar_account: 'me@example.com', registrar_password: 'p@ss-w0rd',
    },
  });
  const id = c.data.item?.id;
  // 创建响应同样不回显这两项（凭据只在 /credentials 接口单条返回）
  check('创建响应不回显账号与密码',
    JSON.stringify(c.data).includes('me@example.com') === false && JSON.stringify(c.data).includes('p@ss-w0rd') === false,
    JSON.stringify(c.data).slice(0, 160));

  const creds = await request(`/api/domains/${id}/credentials`);
  check('凭据接口单条可读', creds.status === 200 && creds.data.registrar_account === 'me@example.com'
    && creds.data.registrar_password === 'p@ss-w0rd', JSON.stringify(creds.data));

  const list = await request('/api/domains?q=cred-test.dev');
  check('列表不带凭据', JSON.stringify(list.data).includes('p@ss-w0rd') === false
    && JSON.stringify(list.data).includes('me@example.com') === false);
  const full = await request('/api/domains?records=1');
  check('全量列表（JSON 备份）不带凭据', JSON.stringify(full.data).includes('p@ss-w0rd') === false);
  const csv = await request('/api/export');
  check('CSV 导出不带凭据', String(csv.data).includes('p@ss-w0rd') === false);

  const v1 = await request('/api/v1/domains');
  check('开发者 API 不带凭据', JSON.stringify(v1.data).includes('p@ss-w0rd') === false);

  // 普通编辑（不传这两个字段）不能把凭据清掉
  const kept = await request(`/api/domains/${id}`, { method: 'PATCH', body: { note: '改备注' } });
  const after = await request(`/api/domains/${id}/credentials`);
  check('普通编辑保留凭据', kept.status === 200 && after.data.registrar_password === 'p@ss-w0rd'
    && after.data.registrar_account === 'me@example.com', JSON.stringify(after.data));

  // 显式传空值才是清空
  await request(`/api/domains/${id}`, { method: 'PATCH', body: { registrar_password: '' } });
  const cleared = await request(`/api/domains/${id}/credentials`);
  check('显式清空密码生效、账号仍在', cleared.data.registrar_password === '' && cleared.data.registrar_account === 'me@example.com',
    JSON.stringify(cleared.data));

  // 导入不带凭据也不能覆盖掉已有的
  await request(`/api/domains/${id}`, { method: 'PATCH', body: { registrar_password: 'again-1' } });
  await request('/api/import/json', {
    method: 'POST',
    body: { apply: true, items: [{ name: 'cred-test.dev', expires_at: '2028-01-01' }], tag: '冒烟测试' },
  });
  const survived = await request(`/api/domains/${id}/credentials`);
  check('不带凭据的导入不覆盖已有凭据', survived.data.registrar_password === 'again-1', JSON.stringify(survived.data));

  if (id) await request(`/api/domains/${id}`, { method: 'DELETE' });
}

// DNS 服务商没填时，同步后应跟注册商保持一致，而不是写成「其他 DNS」
// 用 iana.org：NS 是 icann/iana-servers，认不出服务商，但 RDAP 有注册商
{
  const one = await request('/api/domains', {
    method: 'POST',
    body: { name: 'iana.org', expires_at: '2027-01-01', dns_provider: '待确认', registrar: 'MyRegistrar' },
  });
  const synced = await request(`/api/domains/${one.data.item?.id}/sync`, { method: 'POST' });
  const item = synced.data.item || {};
  check('单个同步：认不出服务商时跟注册商走',
    item.dns_provider && item.dns_provider !== '其他 DNS' && item.dns_provider !== '待确认'
      && item.dns_provider === item.registrar,
    JSON.stringify({ dns_provider: item.dns_provider, registrar: item.registrar }));

  // 已经是「其他 DNS」的旧数据，下一次同步也应被纠正回注册商
  if (one.data.item?.id) {
    await request(`/api/domains/${one.data.item.id}`, { method: 'PATCH', body: { dns_provider: '其他 DNS' } });
    const again = await request(`/api/domains/${one.data.item.id}/sync`, { method: 'POST' });
    check('旧的「其他 DNS」会被纠正回注册商',
      again.data.item?.dns_provider === again.data.item?.registrar && again.data.item?.dns_provider !== '其他 DNS',
      JSON.stringify({ dns_provider: again.data.item?.dns_provider, registrar: again.data.item?.registrar }));
  }

  const two = await request('/api/domains', {
    method: 'POST',
    body: { name: 'example.net', expires_at: '2027-01-01', dns_provider: '待确认', registrar: 'MyRegistrar' },
  });
  const twoId = two.data.item?.id;
  await request('/api/sync/batch', { method: 'POST', body: { mode: 'all', cursor: twoId - 1, limit: 1 } });
  const after = (await request('/api/domains?q=example.net')).data.items[0];
  check('批量同步：DNS 服务商为空时跟注册商走', after?.dns_provider === 'MyRegistrar',
    JSON.stringify({ dns_provider: after?.dns_provider, registrar: after?.registrar }));

  if (one.data.item?.id) await request(`/api/domains/${one.data.item.id}`, { method: 'DELETE' });
  if (twoId) await request(`/api/domains/${twoId}`, { method: 'DELETE' });
}

check('删除后恢复原始条数', (await request('/api/domains')).data.total === BASE_TOTAL, `期望 ${BASE_TOTAL}`);

// 登录限流：必须放最后，会把当前来源锁 10 分钟，所以只对本地跑
if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE)) {
  let last = null;
  for (let i = 0; i < 12; i++) last = await request('/api/login', { method: 'POST', body: { password: `wrong-${i}` } });
  check('连续错误密码后被限流', last.status === 429, `status=${last.status}`);
} else {
  console.log('  SKIP  非本地地址，跳过登录限流测试（会把管理员自己锁 10 分钟）');
}

console.log(`\n结果：${passed} 项通过，${failed} 项失败`);
process.exit(failed ? 1 : 0);
