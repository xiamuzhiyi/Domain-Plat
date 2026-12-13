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
check('错误密码被拒绝', (await request('/api/login', { method: 'POST', body: { password: 'wrong-password' } })).status === 401);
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
  check('未配置 DNSPod 凭证时给出明确提示', String(dnspod.data.dns?.error || '').includes('DNSPOD_SECRET_ID'), `status=${dnspod.status} ${JSON.stringify(dnspod.data).slice(0, 240)}`);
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

check('删除后恢复原始条数', (await request('/api/domains')).data.total === BASE_TOTAL, `期望 ${BASE_TOTAL}`);

console.log(`\n结果：${passed} 项通过，${failed} 项失败`);
process.exit(failed ? 1 : 0);
