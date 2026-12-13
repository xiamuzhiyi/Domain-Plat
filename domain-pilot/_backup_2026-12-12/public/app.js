/* Domain Pilot · 前端交互 */
(() => {
  'use strict';

  const state = {
    items: [],
    stats: {},
    q: '',
    status: '',
    dns: '',
    sort: 'expires_asc',
    expiry: 'all',
    view: 'overview',
    settings: { avatar: '', background: '', accent: '#4ade80' },
    tokens: [],
    tokensLoaded: false,
    proxyHeaders: [{ key: 'Accept', value: 'application/json' }],
  };

  const ACCENTS = {
    '#4ade80': '#16a34a',
    '#60a5fa': '#2563eb',
    '#a78bfa': '#7c3aed',
    '#fb923c': '#ea580c',
    '#f472b6': '#db2777',
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const STATUS_PILL = {
    '使用中': 'pill-green',
    '待续期': 'pill-amber',
    '已停用': 'pill-gray',
  };

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function safeUrl(url) {
    try {
      const parsed = new URL(url);
      return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : '#';
    } catch {
      return '#';
    }
  }

  function daysBadge(days) {
    if (days === null || days === undefined) return '<span class="date-sub">未记录</span>';
    const cls = days < 0 ? 'bad' : days <= 30 ? 'warn' : 'good';
    // 2099 这类「长期」日期换算出来是两万多天，直接显示天数没有意义
    const text = days > 3650 ? '长期' : days < 0 ? `已过期 ${Math.abs(days)} 天` : days === 0 ? '今天到期' : `剩 ${days} 天`;
    return `<span class="days ${cls}">${text}</span>`;
  }

  async function api(path, options = {}) {
    const response = await fetch(path, {
      credentials: 'same-origin',
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    });
    if (response.status === 401) {
      showLogin();
      throw new Error('请先登录');
    }
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error(`服务返回异常（${response.status}）`);
    }
    if (!response.ok) throw new Error(data.error || `请求失败（${response.status}）`);
    return data;
  }

  /* ------------------------------ 视图切换 ------------------------------ */

  function switchView(view) {
    state.view = view;
    $$('.view').forEach((el) => el.classList.toggle('active', el.id === `view-${view}`));
    $$('.nav-item[data-view]').forEach((el) => el.classList.toggle('active', el.dataset.view === view));
    const names = {
      overview: '概览', domains: '域名管理', certs: '证书监控', export: '数据导出',
      devapi: '开发者 API', apitest: '接口调试',
    };
    $('#crumb').textContent = names[view] || view;
    $('#sidebar').classList.remove('open');
    if (view === 'devapi') {
      renderCurlSample();
      if (!state.tokensLoaded) loadTokens().catch((err) => toast(err.message, true));
    }
    if (view === 'apitest' && !$('#proxy-headers').childElementCount) renderHeaderRows();
  }

  function setExpiryFilter(value, fromCard = false) {
    state.expiry = value;
    const select = $('#expiry-filter');
    if (select) select.value = value;
    if (fromCard) {
      state.q = '';
      state.status = '';
      state.dns = '';
      $('#search-input').value = '';
      $('#dns-filter').value = '';
      $$('.tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.status === ''));
    }
    renderStats();
    renderDomains();
    if (fromCard) switchView('domains');
  }

  /* ------------------------------ 数据渲染 ------------------------------ */

  function getFiltered() {
    const q = state.q.trim().toLowerCase();
    return state.items.filter((item) => {
      if (state.status && item.status !== state.status) return false;
      if (state.dns && item.dns_provider !== state.dns) return false;
      if (state.expiry === 'normal' && !(item.days_left == null || item.days_left > 30)) return false;
      if (state.expiry === 'soon' && !(item.days_left >= 0 && item.days_left <= 30)) return false;
      if (state.expiry === 'expired' && !(item.days_left < 0)) return false;
      if (!q) return true;
      return [item.name, item.registrar, item.dns_provider, ...item.ips, ...item.tags, item.note]
        .join(' ').toLowerCase().includes(q);
    }).sort((a, b) => {
      if (state.sort === 'expires_desc') return b.expires_at.localeCompare(a.expires_at);
      if (state.sort === 'cert_asc') return (a.cert_expires_at || '9999').localeCompare(b.cert_expires_at || '9999');
      if (state.sort === 'name') return a.name.localeCompare(b.name);
      return a.expires_at.localeCompare(b.expires_at);
    });
  }

  function render() {
    renderStats();
    renderDomains();
    renderCerts();
    updateDnsFilter();
  }

  function renderStats() {
    const s = state.stats;
    const cards = [
      { key: 'all', title: '全部', value: s.total || 0, sub: '点击查看所有域名', color: 'var(--blue)', icon: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>' },
      { key: 'normal', title: '正常', value: s.normal || 0, sub: '剩余 30 天以上', color: 'var(--green)', icon: '<path d="m5 12 4 4L19 6"/>' },
      { key: 'soon', title: '临到期', value: s.soon || 0, sub: '30 天内到期', color: 'var(--amber)', icon: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5m0 3h.01"/>' },
      { key: 'expired', title: '已到期', value: s.expired || 0, sub: '需要立即处理', color: 'var(--red)', icon: '<circle cx="12" cy="12" r="9"/><path d="m8 8 8 8m0-8-8 8"/>' },
    ];
    $('#stats-grid').innerHTML = cards.map((c) => `
      <div class="stat-card ${state.expiry === c.key ? 'active' : ''}" data-expiry="${c.key}" style="--accent:${c.color}" title="点击筛选${c.title}域名">
        <div class="stat-top"><span>${c.title}</span><svg viewBox="0 0 24 24">${c.icon}</svg></div>
        <div class="stat-value">${c.value}<small>个</small></div>
        <div class="stat-sub">${c.sub}</div>
      </div>`).join('');

    const upcoming = state.items
      .filter((i) => i.days_left >= 0)
      .sort((a, b) => a.days_left - b.days_left)
      .slice(0, 5);
    $('#upcoming-list').innerHTML = upcoming.length
      ? upcoming.map((i) => `
          <div class="compact-item">
            <span class="status-dot ${i.days_left <= 30 ? 'warn' : ''}" style="margin-top:0"></span>
            <span class="name">${esc(i.name)}</span>
            ${daysBadge(i.days_left)}
            <span class="date">${esc(i.expires_at)}</span>
          </div>`).join('')
      : '<div class="empty">暂无即将到期的域名</div>';

    const entries = Object.entries(state.stats.dnsMap || {}).sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...entries.map(([, n]) => n));
    $('#dns-chart').innerHTML = entries.length
      ? entries.slice(0, 6).map(([name, count]) => `
          <div class="dns-row">
            <span>${esc(name)}</span>
            <div class="dns-bar"><span style="width:${Math.round((count / max) * 100)}%"></span></div>
            <span class="num">${count}</span>
          </div>`).join('')
      : '<div class="empty">暂无数据</div>';

    $('#today-label').textContent = new Date().toLocaleDateString('zh-CN', {
      year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
    });
  }

  function renderDomains() {
    const items = getFiltered();
    $('#list-count').textContent = `${items.length} 个域名`;
    const list = $('#domain-list');
    if (!items.length) {
      list.innerHTML = `<div class="empty"><strong>没有匹配的域名</strong>试试调整筛选条件，或新增一个域名。</div>`;
      return;
    }
    list.innerHTML = items.map((item, index) => {
      const dotClass = item.status === '已停用' ? 'off' : item.status === '待续期' ? 'warn' : '';
      // 只展示前两条解析，其余折叠成「等 N 个」，避免长 IP 列表撑破列宽（完整列表在 title 里）
      const ipText = item.ips.length
        ? `${item.ips.slice(0, 2).join('、')}${item.ips.length > 2 ? ` 等 ${item.ips.length} 个` : ''}`
        : '未记录解析';
      const ipTitle = item.ips.length ? item.ips.join('、') : '未记录解析';
      const recordCount = item.dns_records?.length || 0;
      const recordHint = recordCount ? ` · <span class="records-hint" data-act="records" data-id="${item.id}" title="点击查看全部解析记录">${recordCount} 条记录</span>` : '';
      const registrarLink = item.registrar_url && item.registrar_url !== '#'
        ? `<a class="registrar" href="${esc(safeUrl(item.registrar_url))}" target="_blank" rel="noopener">${esc(item.registrar)}<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg></a>`
        : `<span class="registrar">${esc(item.registrar)}</span>`;
      return `
        <div class="domain-row">
          <div class="domain-main">
            <span class="status-dot ${dotClass}"></span>
            <span class="row-index">#${index + 1}</span>
            <div class="domain-info">
              <div class="domain-name">
                <strong>${esc(item.name)}</strong>
                <span class="pill pill-gray">${esc(item.term)}</span>
                <span class="pill ${STATUS_PILL[item.status] || 'pill-gray'}">${esc(item.status)}</span>
              </div>
              <div class="domain-sub" title="${esc(ipTitle)}"><span class="label">域名解析：</span>${esc(ipText)}${recordHint}</div>
            </div>
          </div>
          <div class="provider">
            <span class="dns"><span class="dns-icon">${esc((item.dns_provider || '?').slice(0, 1).toUpperCase())}</span>${esc(item.dns_provider)}</span>
            ${registrarLink}
          </div>
          <div class="date-cell">
            <span class="date-main">${item.permanent ? '永久有效' : esc(item.expires_at)}</span>
            <span class="date-sub">${item.permanent ? '<span class="days good">永久</span>' : daysBadge(item.days_left)}</span>
          </div>
          <div class="date-cell cert-cell">
            <span class="date-main">${item.cert_expires_at ? esc(item.cert_expires_at) : '—'}</span>
            <span class="date-sub"><span class="label">证书</span>${daysBadge(item.cert_days_left)}</span>
          </div>
          <div class="row-actions">
            <button class="action-btn renew" data-act="renew" data-id="${item.id}">已续期</button>
            <button class="action-btn" data-act="edit" data-id="${item.id}">编辑</button>
            <button class="action-btn delete" data-act="delete" data-id="${item.id}">删除</button>
          </div>
        </div>`;
    }).join('');
  }

  function renderCerts() {
    const items = state.items
      .filter((i) => i.cert_expires_at)
      .sort((a, b) => (a.cert_days_left ?? 99999) - (b.cert_days_left ?? 99999));
    const container = $('#cert-list');
    if (!items.length) {
      container.innerHTML = '<div class="list-shell"><div class="empty"><strong>暂无证书记录</strong>在域名编辑页填写证书有效期后即可监控。</div></div>';
      return;
    }
    container.innerHTML = items.map((i) => {
      const days = i.cert_days_left ?? 0;
      const color = days < 0 ? 'var(--red)' : days <= 30 ? 'var(--red)' : days <= 60 ? 'var(--amber)' : 'var(--green)';
      const width = Math.max(2, Math.min(100, Math.round((days / 365) * 100)));
      return `
        <div class="cert-card">
          <div>
            <div class="cert-name">${esc(i.name)}</div>
            <div class="cert-date"> expires · ${esc(i.cert_expires_at)}</div>
          </div>
          <div>
            <div class="cert-track"><span style="width:${width}%;background:${color}"></span></div>
            <div class="cert-meta"><span>证书有效期进度</span><span>${days < 0 ? '已过期' : `剩余 ${days} 天`}</span></div>
          </div>
          <div class="cert-right">${daysBadge(days)}</div>
        </div>`;
    }).join('');
  }

  function updateDnsFilter() {
    const current = state.dns;
    const providers = [...new Set(state.items.map((i) => i.dns_provider))].sort();
    $('#dns-filter').innerHTML = '<option value="">全部 DNS</option>' + providers
      .map((p) => `<option value="${esc(p)}" ${p === current ? 'selected' : ''}>${esc(p)}</option>`).join('');
  }

  /* ------------------------------ 弹窗交互 ------------------------------ */

  function closeModal() {
    $('#modal-root').innerHTML = '';
  }

  function openModal(html) {
    $('#modal-root').innerHTML = `<div class="overlay" data-overlay>${html}</div>`;
    const overlay = $('#modal-root .overlay');
    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) closeModal(); });
    $$('.close-x').forEach((btn) => btn.addEventListener('click', closeModal));
  }

  function openEditor(id) {
    const item = state.items.find((i) => i.id === id);
    const v = (key) => esc(item?.[key] ?? '');
    const term = item?.term || '一年期';
    const status = item?.status || '使用中';
    const termOptions = ['一年期', '两年期', '三年期', '五年期', '十年期'];
    if (!termOptions.includes(term)) termOptions.push(term); // 兼容导入的「九十九年期」等非常规期限
    const option = (value) => `<option value="${value}" ${value === term ? 'selected' : ''}>${value}</option>`;
    const statusOption = (value) => `<option value="${value}" ${value === status ? 'selected' : ''}>${value}</option>`;
    let fetched = null;
    openModal(`
      <div class="modal">
        <div class="modal-head">
          <h3>${item ? `编辑 · ${esc(item.name)}` : '新增域名'}</h3>
          <button class="close-x" aria-label="关闭">×</button>
        </div>
        <form id="domain-form">
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-item">
                <div class="label-row">
                  <label for="f-name">域名 *</label>
                  <button type="button" class="mini-btn" id="fetch-remote">拉取注册信息</button>
                </div>
                <input id="f-name" class="input" name="name" value="${v('name')}" placeholder="example.com" required>
              </div>
              <div class="form-item">
                <label for="f-term">注册期限</label>
                <select id="f-term" class="select-input" name="term">${termOptions.map(option).join('')}</select>
              </div>
              <div class="form-item">
                <label for="f-status">状态</label>
                <select id="f-status" class="select-input" name="status">${['使用中', '待续期', '已停用'].map(statusOption).join('')}</select>
              </div>
              <div class="form-item">
                <label for="f-dns">DNS 服务商</label>
                <input id="f-dns" class="input" name="dns_provider" value="${v('dns_provider') || 'Cloudflare'}" placeholder="Cloudflare">
              </div>
              <div class="form-item">
                <label for="f-registrar">注册商</label>
                <input id="f-registrar" class="input" name="registrar" value="${v('registrar')}" placeholder="NIC.ICA">
              </div>
              <div class="form-item">
                <label for="f-registrar-url">注册商管理链接</label>
                <input id="f-registrar-url" class="input" name="registrar_url" value="${v('registrar_url')}" placeholder="https://…">
              </div>
              <div class="form-item">
                <label for="f-expires">域名到期日</label>
                <input id="f-expires" class="input" type="date" name="expires_at" value="${item?.permanent ? '' : v('expires_at')}" ${item?.permanent ? '' : 'required'}>
                <label class="toggle-row"><input id="f-permanent" type="checkbox" name="never_expires" ${item?.permanent ? 'checked' : ''}> 永久有效（不参与到期倒计时）</label>
              </div>
              <div class="form-item">
                <label for="f-cert">证书到期日</label>
                <input id="f-cert" class="input" type="date" name="cert_expires_at" value="${v('cert_expires_at')}">
              </div>
              <div class="form-item">
                <label for="f-registered">注册日期（RDAP）</label>
                <input id="f-registered" class="input" type="date" name="registered_at" value="${v('registered_at')}">
              </div>
              <div class="form-item full">
                <label for="f-ips">解析 IP（逗号、空格或换行分隔）</label>
                <textarea id="f-ips" class="textarea" name="ips" placeholder="104.21.5.13, 172.67.216.99">${(item?.ips || []).join(', ')}</textarea>
              </div>
              <div class="form-item full">
                <label for="f-tags">标签（逗号分隔）</label>
                <input id="f-tags" class="input" name="tags" value="${(item?.tags || []).join(', ')}" placeholder="主力, API">
              </div>
              <div class="form-item full">
                <label for="f-note">备注</label>
                <textarea id="f-note" class="textarea" name="note" placeholder="可选">${v('note')}</textarea>
              </div>
              <div class="form-item full">
                <label class="toggle-row"><input type="checkbox" name="auto_renew" ${item?.auto_renew ? 'checked' : ''}> 标记为自动续期</label>
              </div>
            </div>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn btn-ghost" data-close>取消</button>
            <button type="submit" class="btn btn-primary">${item ? '保存修改' : '创建域名'}</button>
          </div>
        </form>
      </div>`);
    $('[data-close]').addEventListener('click', closeModal);

    const permanentBox = $('#f-permanent');
    const syncPermanent = () => {
      const on = permanentBox.checked;
      const expiresInput = $('#f-expires');
      expiresInput.disabled = on;
      expiresInput.required = !on;
      if (on) expiresInput.value = '';
    };
    permanentBox.addEventListener('change', syncPermanent);
    syncPermanent();

    $('#fetch-remote').addEventListener('click', async () => {
      const domain = $('#f-name').value.trim();
      if (!domain) return toast('请先填写域名', true);
      const button = $('#fetch-remote');
      button.textContent = '查询中…';
      button.disabled = true;
      try {
        const result = await api('/api/import/lookup', { method: 'POST', body: JSON.stringify({ domain }) });
        const s = result.suggestion;
        fetched = s;
        if (s.registrar) $('#f-registrar').value = s.registrar;
        if (s.registrar_url) $('#f-registrar-url').value = s.registrar_url;
        if (s.expires_at) $('#f-expires').value = s.expires_at;
        if (s.registered_at) $('#f-registered').value = s.registered_at;
        if (s.ips?.length) $('#f-ips').value = s.ips.join(', ');
        toast(`已拉取 ${s.dns_records?.length || 0} 条解析记录，保存后生效`);
      } catch (err) {
        toast(err.message, true);
      } finally {
        button.textContent = '拉取注册信息';
        button.disabled = false;
      }
    });

    $('#domain-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(e.target);
      const payload = Object.fromEntries(form.entries());
      payload.auto_renew = form.has('auto_renew');
      payload.never_expires = form.has('never_expires');
      if (fetched) {
        payload.dns_records = fetched.dns_records || [];
        payload.rdap_status = fetched.rdap_status || '';
        payload.last_synced_at = fetched.last_synced_at || '';
      }
      try {
        if (item) await api(`/api/domains/${item.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
        else await api('/api/domains', { method: 'POST', body: JSON.stringify(payload) });
        closeModal();
        toast(item ? '域名信息已更新' : '域名已添加');
        await load();
      } catch (err) {
        toast(err.message, true);
      }
    });
  }

  function recordsTable(records) {
    if (!records?.length) return '<div class="source-note">暂无解析记录。可在导入弹窗选择腾讯云 DNSPod / 阿里云 DNS API，或使用公共 DNS-over-HTTPS。</div>';
    return `
      <table class="records-table">
        <thead><tr><th>类型</th><th>名称</th><th>内容</th><th>TTL</th></tr></thead>
        <tbody>${records.map((r) => `
          <tr><td class="type">${esc(r.type)}</td><td>${esc(r.name)}</td><td>${esc(r.content)}</td><td>${esc(r.ttl || '自动')}</td></tr>
        `).join('')}</tbody>
      </table>`;
  }

  function daysUntil(dateStr) {
    if (!dateStr) return null;
    const target = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`).getTime();
    if (Number.isNaN(target)) return null;
    const today = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z').getTime();
    return Math.round((target - today) / 86400000);
  }

  function openImportModal() {
    let draft = null;
    let importDraft = null;
    let currentMode = 'single';
    const importTag = { json: 'JSON 导入', api: 'API 导入' };

    openModal(`
      <div class="modal">
        <div class="modal-head">
          <h3>导入域名</h3>
          <button class="close-x" aria-label="关闭">×</button>
        </div>
        <div class="modal-body">
          <div id="import-mode-tabs" class="tabs import-tabs">
            <button class="tab active" data-import-mode="single">单个域名（RDAP）</button>
            <button class="tab" data-import-mode="json">JSON 清单</button>
            <button class="tab" data-import-mode="api">注册商 API</button>
          </div>

          <!-- 模式一：单个域名 -->
          <div data-mode-panel="single">
            <p class="import-intro">
              输入域名后，系统通过 <b>RDAP</b> 读取注册商、注册日期、到期日期与域名状态；
              解析记录可选 Cloudflare / 腾讯云 DNSPod / 阿里云 DNS 官方 API，或公共 DNS-over-HTTPS。查询结果先预览，确认后才写入。
            </p>
            <div class="form-item" style="margin-bottom:12px">
              <label for="import-provider">解析数据源</label>
              <select id="import-provider" class="select-input">
                <option value="auto">自动选择（推荐）</option>
                <option value="cloudflare">Cloudflare API</option>
                <option value="dnspod">腾讯云 DNSPod API</option>
                <option value="aliyun">阿里云 DNS API</option>
                <option value="doh">公共 DNS-over-HTTPS</option>
              </select>
              <div class="form-hint">自动模式按 Cloudflare → DNSPod → 阿里云 → 公共 DNS 的顺序尝试，未配置的凭证会自动跳过。</div>
            </div>
            <div class="import-search">
              <input id="import-domain" class="input" placeholder="例如 example.com" autocomplete="off">
              <button id="import-query" class="btn btn-primary">查询</button>
            </div>
            <div id="import-progress" class="import-progress hidden"><span class="spinner"></span> 正在查询注册信息与解析记录…</div>
            <div id="import-result"></div>
          </div>

          <!-- 模式二：JSON 清单 -->
          <div data-mode-panel="json" class="hidden">
            <p class="import-intro">
              粘贴 JSON 或选择备份文件。既支持本平台导出的数组（<code>name / expires_at / registrar</code>），
              也支持 <code>domain / registrationDate / expirationDate / system / renewalPeriod</code> 这类备份格式，导入前先预览。
            </p>
            <div class="import-file-row">
              <label class="btn btn-ghost">选择 JSON 文件<input id="import-file" type="file" accept=".json,application/json" hidden></label>
              <span id="import-file-name" class="form-hint">未选择文件</span>
            </div>
            <textarea id="import-json" class="textarea code-input" spellcheck="false" placeholder='[{"domain":"example.com","registrationDate":"2026-06-01","expirationDate":"2027-06-01","system":"Cloudflare","renewalPeriod":"1 year"}]'></textarea>
            <div class="import-actions">
              <button id="import-json-parse" class="btn btn-primary">解析并预览</button>
              <span class="form-hint">单次最多 500 条，同名域名会跳过、不覆盖已有数据。</span>
            </div>
          </div>

          <!-- 模式三：注册商 API -->
          <div data-mode-panel="api" class="hidden">
            <p class="import-intro">
              直接调用注册商 / DNS 服务商的开放接口，把域名清单拉进来。填地址与鉴权头，
              用「列表路径」定位返回里的数组，用字段映射对上域名与日期；取不到到期日的行可以在这里手动补。
            </p>
            <div class="form-grid">
              <div class="form-item">
                <label for="api-source">接口来源</label>
                <select id="api-source" class="select-input">
                  <option value="custom">自定义接口（任意网站）</option>
                  <option value="cloudflare">Cloudflare Zones API</option>
                </select>
                <div class="form-hint">Cloudflare 走已配置的 CF_API_TOKEN，地址与请求头会自动忽略。</div>
              </div>
              <div class="form-item">
                <label for="api-method">请求方法</label>
                <select id="api-method" class="select-input"><option>GET</option><option>POST</option></select>
              </div>
              <div class="form-item full">
                <label for="api-url">接口地址</label>
                <input id="api-url" class="input" placeholder="https://api.example.com/v1/domains" autocomplete="off">
              </div>
              <div class="form-item full">
                <label for="api-headers">请求头（每行 Key: Value）</label>
                <textarea id="api-headers" class="textarea code-input" spellcheck="false" placeholder="Authorization: Bearer xxxxxx"></textarea>
              </div>
              <div class="form-item full">
                <label for="api-body">请求体（POST / PUT 时使用）</label>
                <textarea id="api-body" class="textarea code-input" spellcheck="false" placeholder='{"page":1,"size":50}'></textarea>
              </div>
              <div class="form-item">
                <label for="api-list-path">列表路径</label>
                <input id="api-list-path" class="input" placeholder="result / data / data.list">
              </div>
              <div class="form-item">
                <label for="api-map-name">域名字段</label>
                <input id="api-map-name" class="input" placeholder="name / DomainName">
              </div>
              <div class="form-item">
                <label for="api-map-expires">到期日字段</label>
                <input id="api-map-expires" class="input" placeholder="expirationDate">
              </div>
              <div class="form-item">
                <label for="api-map-registered">注册日字段</label>
                <input id="api-map-registered" class="input" placeholder="registrationDate">
              </div>
              <div class="form-item">
                <label for="api-map-registrar">注册商字段</label>
                <input id="api-map-registrar" class="input" placeholder="registrar / system">
              </div>
              <div class="form-item">
                <label for="api-map-dns">DNS 服务商字段</label>
                <input id="api-map-dns" class="input" placeholder="dns_provider">
              </div>
            </div>
            <div class="import-actions">
              <button id="api-fetch" class="btn btn-primary">拉取并预览</button>
              <button id="api-self" class="btn btn-ghost" type="button">填入本平台 API 示例</button>
            </div>
          </div>

          <label class="toggle-row import-sync-row"><input id="import-sync" type="checkbox" checked> 导入完成后自动拉取解析记录（分批执行，可随时取消）</label>
          <div id="import-preview"></div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost" data-close>取消</button>
          <button id="import-save" class="btn btn-primary hidden">保存为域名</button>
          <button id="import-apply" class="btn btn-primary hidden">导入</button>
        </div>
      </div>`);
    $('[data-close]').addEventListener('click', closeModal);

    /* ---- 模式切换 ---- */
    const setMode = (mode) => {
      currentMode = mode;
      $$('#import-mode-tabs .tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.importMode === mode));
      $$('[data-mode-panel]').forEach((panel) => panel.classList.toggle('hidden', panel.dataset.modePanel !== mode));
      const matches = Boolean(importDraft && importDraft.mode === mode);
      $('#import-preview').innerHTML = '';
      if (matches) {
        renderImportPreview(importDraft.payload, importDraft.label);
        scrollToPreview();
      }
      $('#import-save').classList.toggle('hidden', mode !== 'single' || !draft);
      $('#import-apply').classList.toggle('hidden', mode === 'single' || !matches);
    };
    $('#import-mode-tabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.tab');
      if (tab) setMode(tab.dataset.importMode);
    });

    /* ---- 模式一：RDAP ---- */
    const runLookup = async () => {
      const domain = $('#import-domain').value.trim();
      if (!domain) return toast('请输入域名', true);
      draft = null;
      $('#import-save').classList.add('hidden');
      $('#import-result').innerHTML = '';
      $('#import-progress').classList.remove('hidden');
      try {
        const result = await api('/api/import/lookup', {
          method: 'POST',
          body: JSON.stringify({ domain, provider: $('#import-provider').value }),
        });
        draft = result.suggestion;
        const reg = result.registration;
        const dns = result.dns;
        const s = result.suggestion;
        const sourceLabels = {
          'Cloudflare API': 'CLOUDFLARE',
          'DNSPod API': 'DNSPOD',
          '阿里云 DNS API': 'ALIYUN',
          'DNS-over-HTTPS': 'PUBLIC DNS',
        };
        const sourceLabel = sourceLabels[dns.source] || 'DNS';
        const row = (k, v) => v ? `<div class="kv-row"><span class="k">${k}</span><span class="v">${esc(v)}</span></div>` : '';
        $('#import-result').innerHTML = `
          <div class="import-grid">
            <div class="result-card">
              <h4>注册信息 <span class="tag">RDAP</span></h4>
              ${reg.error ? `<div class="error-note">${esc(reg.error)}</div>` : `
                ${row('注册商', reg.registrar)}
                ${row('注册日期', reg.registration)}
                ${row('到期日期', reg.expiration)}
                ${row('域名状态', (reg.status || []).slice(0, 3).join('、'))}
                ${row('NS 服务器', (reg.nameservers || []).slice(0, 3).join('、'))}
              `}
            </div>
            <div class="result-card">
              <h4>解析记录 <span class="tag">${esc(sourceLabel)}</span></h4>
              ${dns.error ? `<div class="error-note">${esc(dns.error)}</div>` : ''}
              ${dns.note ? `<div class="source-note">${esc(dns.note)}</div>` : ''}
              ${recordsTable(dns.records)}
            </div>
          </div>
          <div class="preview-strip">
            <span class="preview-title">将写入</span>
            <span class="preview-item">${esc(s.name)}</span>
            <span class="preview-item">${esc(s.registrar || '注册商待补')}</span>
            <span class="preview-item">${s.dns_records.length} 条记录</span>
            <label class="preview-item">到期日
              <input id="import-expires" type="date" value="${esc(s.expires_at)}">
            </label>
          </div>
          ${s.expires_at ? '' : '<div class="error-note">RDAP 未返回到期日期，请手动填写后再保存。</div>'}
        `;
        $('#import-save').classList.remove('hidden');
      } catch (err) {
        $('#import-result').innerHTML = `<div class="error-note">${esc(err.message)}</div>`;
        toast(err.message, true);
      } finally {
        $('#import-progress').classList.add('hidden');
      }
    };

    $('#import-query').addEventListener('click', runLookup);
    $('#import-domain').addEventListener('keydown', (e) => { if (e.key === 'Enter') runLookup(); });

    $('#import-save').addEventListener('click', async () => {
      if (!draft) return;
      const expires = $('#import-expires')?.value;
      if (!expires) return toast('请填写域名到期日期', true);
      const payload = { ...draft, expires_at: expires };
      const existing = state.items.find((i) => i.name === draft.name);
      try {
        if (existing) {
          await api(`/api/domains/${existing.id}`, { method: 'PATCH', body: JSON.stringify(payload) });
        } else {
          await api('/api/domains', { method: 'POST', body: JSON.stringify(payload) });
        }
        toast(existing ? '已更新域名信息' : '域名已导入');
        closeModal();
        await load();
      } catch (err) {
        toast(err.message, true);
      }
    });

    /* ---- 模式二：JSON ---- */
    $('#import-file').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        toast('文件超过 2 MB，请分批导入', true);
        return;
      }
      try {
        $('#import-json').value = await file.text();
        $('#import-file-name').textContent = `${file.name} · ${(file.size / 1024).toFixed(1)} KB`;
        toast('文件已读取，点「解析并预览」');
      } catch (err) {
        toast(`读取失败：${err.message}`, true);
      }
    });

    const parseJsonImport = async () => {
      const text = $('#import-json').value.trim();
      if (!text) return toast('请粘贴 JSON 或选择文件', true);
      $('#import-preview').innerHTML = '<div class="import-progress"><span class="spinner"></span> 正在解析…</div>';
      try {
        const result = await api('/api/import/json', { method: 'POST', body: JSON.stringify({ text }) });
        importDraft = { mode: 'json', tag: importTag.json, label: 'JSON 清单', payload: result };
        renderImportPreview(result, 'JSON 清单');
        scrollToPreview();
        $('#import-apply').classList.remove('hidden');
      } catch (err) {
        importDraft = null;
        $('#import-preview').innerHTML = `<div class="error-note">${esc(err.message)}</div>`;
        $('#import-apply').classList.add('hidden');
      }
    };
    $('#import-json-parse').addEventListener('click', parseJsonImport);

    /* ---- 模式三：注册商 API ---- */
    $('#api-source').addEventListener('change', (e) => {
      const isCf = e.target.value === 'cloudflare';
      ['#api-url', '#api-headers', '#api-list-path', '#api-map-name'].forEach((sel) => {
        const el = $(sel);
        el.disabled = isCf;
        el.closest('.form-item').classList.toggle('is-disabled', isCf);
      });
    });

    $('#api-self').addEventListener('click', () => {
      $('#api-source').value = 'custom';
      $('#api-method').value = 'GET';
      $('#api-url').value = '/api/v1/domains';
      $('#api-headers').value = 'Authorization: Bearer <你的开发者令牌>';
      $('#api-list-path').value = 'data';
      $('#api-map-name').value = 'name';
      $('#api-map-expires').value = 'expires_at';
      $('#api-map-registered').value = 'registered_at';
      $('#api-map-registrar').value = 'registrar';
      $('#api-map-dns').value = 'dns_provider';
      toast('已填入示例，把令牌替换成真实值即可');
    });

    $('#api-fetch').addEventListener('click', async () => {
      const source = $('#api-source').value;
      if (source === 'custom' && !$('#api-url').value.trim()) return toast('请填写接口地址', true);
      $('#import-preview').innerHTML = '<div class="import-progress"><span class="spinner"></span> 正在请求接口…</div>';
      try {
        const result = await api('/api/import/api', {
          method: 'POST',
          body: JSON.stringify({
            source,
            url: $('#api-url').value.trim(),
            method: $('#api-method').value,
            headers: $('#api-headers').value,
            body: $('#api-body').value,
            list_path: $('#api-list-path').value.trim(),
            map: {
              name: $('#api-map-name').value.trim(),
              expires_at: $('#api-map-expires').value.trim(),
              registered_at: $('#api-map-registered').value.trim(),
              registrar: $('#api-map-registrar').value.trim(),
              dns_provider: $('#api-map-dns').value.trim(),
            },
          }),
        });
        importDraft = { mode: 'api', tag: importTag.api, label: result.source_label || '接口', payload: result };
        renderImportPreview(result, result.source_label || '接口');
        scrollToPreview();
        $('#import-apply').classList.remove('hidden');
      } catch (err) {
        importDraft = null;
        $('#import-preview').innerHTML = `<div class="error-note">${esc(err.message)}</div>`;
        $('#import-apply').classList.add('hidden');
      }
    });

    /* ---- 共用预览与导入 ---- */
    // 拉取完成后把预览滚进视野，避免结果落在折叠线以下
    function scrollToPreview() {
      setTimeout(() => $('#import-preview').scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
    }

    function renderImportPreview(payload, label) {
      const items = payload.items || [];
      if (!items.length) {
        $('#import-preview').innerHTML = `<div class="error-note">${label} 里没有可导入的有效域名。</div>`;
        $('#import-apply').classList.add('hidden');
        return;
      }
      const stats = payload.stats || {};
      const existingCount = items.filter((item) => item.exists).length;
      const freshCount = items.length - existingCount;
      const rows = items.map((item, index) => {
        const days = daysUntil(item.expires_at);
        const dateCell = item.permanent
          ? '<input type="text" class="import-date import-permanent" value="永久有效" disabled>'
          : `<input type="date" class="import-date ${item.expires_at ? '' : 'missing'}" data-import-date="${index}" value="${esc(item.expires_at)}">`;
        const remainCell = item.permanent
          ? '<span class="days good">永久</span>'
          : item.expires_at ? daysBadge(days) : '<span class="days bad">待补日期</span>';
        return `
          <tr>
            <td><input type="checkbox" data-import-check="${index}" checked></td>
            <td><strong>${esc(item.name)}</strong>${item.exists ? '<span class="pill pill-gray import-flag">已存在·更新</span>' : ''}</td>
            <td>${esc(item.term)}</td>
            <td>${dateCell}</td>
            <td>${remainCell}</td>
            <td>${esc(item.registrar)}</td>
            <td>${esc(item.dns_provider)}</td>
          </tr>`;
      }).join('');
      const invalid = (payload.invalid || []).map((row) => `第 ${row.index} 条${row.name ? `（${esc(row.name)}）` : ''}：${esc(row.reason)}`).join('；');
      $('#import-preview').innerHTML = `
        <div class="preview-summary">
          <span class="preview-title">${esc(label)}</span>
          <span class="chip">识别 ${payload.total || items.length} 条</span>
          <span class="chip good">可导入 ${items.length}</span>
          ${freshCount ? `<span class="chip">新增 ${freshCount}</span>` : ''}
          ${existingCount ? `<span class="chip warn">更新 ${existingCount}</span>` : ''}
          ${stats.missing ? `<span class="chip warn">缺到期日 ${stats.missing}</span>` : ''}
          ${stats.soon ? `<span class="chip warn">30 天内到期 ${stats.soon}</span>` : ''}
          ${payload.invalid_count ? `<span class="chip bad">格式无效 ${payload.invalid_count}</span>` : ''}
        </div>
        ${payload.note ? `<div class="source-note">${esc(payload.note)}</div>` : ''}
        ${payload.invalid_count ? `<div class="source-note">已跳过：${invalid}${payload.invalid_count > (payload.invalid || []).length ? ' …' : ''}</div>` : ''}
        <div class="preview-table-wrap">
          <table class="preview-table">
            <thead><tr><th></th><th>域名</th><th>期限</th><th>到期日</th><th>剩余</th><th>注册商</th><th>DNS</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <div class="form-hint">取消勾选可跳过某一行；到期日可以直接在表格里改，缺日期的行必须补齐才能导入。同名域名会用手里的最新数据覆盖旧记录。</div>`;
      $('#import-apply').textContent = `导入 ${items.length} 条`;
      $('#import-apply').classList.remove('hidden');
    }

    $('#import-preview').addEventListener('change', (e) => {
      if (!importDraft) return;
      const dateIndex = e.target.dataset.importDate;
      if (dateIndex !== undefined) {
        const index = Number(dateIndex);
        importDraft.payload.items[index].expires_at = e.target.value;
        e.target.classList.toggle('missing', !e.target.value);
        const cell = e.target.closest('tr').children[4];
        cell.innerHTML = e.target.value ? daysBadge(daysUntil(e.target.value)) : '<span class="days bad">待补日期</span>';
      }
    });

    $('#import-apply').addEventListener('click', async () => {
      if (!importDraft) return;
      const checks = $$('#import-preview [data-import-check]');
      const chosen = importDraft.payload.items.filter((_, index) => {
        const box = checks.find((item) => Number(item.dataset.importCheck) === index);
        return box ? box.checked : false;
      });
      if (!chosen.length) return toast('请至少勾选一条', true);
      const missing = chosen.filter((item) => !item.expires_at);
      if (missing.length) {
        return toast(`有 ${missing.length} 条缺少到期日，请补齐或取消勾选`, true);
      }
      const button = $('#import-apply');
      button.disabled = true;
      button.textContent = '导入中…';
      try {
        const result = await api('/api/import/json', {
          method: 'POST',
          body: JSON.stringify({ apply: true, items: chosen, tag: importDraft.tag }),
        });
        const failed = result.failed_count ? `，失败 ${result.failed_count} 条` : '';
        const wantSync = $('#import-sync') ? $('#import-sync').checked : false;
        toast(`导入完成：新增 ${result.inserted} 条，更新 ${result.updated} 条${failed}`);
        closeModal();
        await load();
        if (wantSync) await syncAll({ mode: 'pending' });
      } catch (err) {
        toast(err.message, true);
        button.disabled = false;
        button.textContent = '导入';
      }
    });
  }

  function openRecords(id) {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;
    openModal(`
      <div class="modal small">
        <div class="modal-head">
          <h3>${esc(item.name)} · 解析记录</h3>
          <button class="close-x" aria-label="关闭">×</button>
        </div>
        <div class="modal-body">
          ${recordsTable(item.dns_records)}
          ${item.last_synced_at ? `<div class="source-note">最近同步：${esc(item.last_synced_at)}</div>` : ''}
        </div>
        <div class="modal-foot"><button class="btn btn-ghost" data-close>关闭</button></div>
      </div>`);
    $('[data-close]').addEventListener('click', closeModal);
  }

  async function loadSettings() {
    const data = await api('/api/settings');
    state.settings = data;
    applySettings();
  }

  function applySettings() {
    const s = state.settings;
    const root = document.documentElement;
    root.style.setProperty('--green', s.accent || '#4ade80');
    root.style.setProperty('--green-2', ACCENTS[s.accent] || '#16a34a');
    root.style.setProperty('--green-dim', hexToRgba(s.accent || '#4ade80', .12));

    const avatar = $('#avatar-preview');
    if (s.avatar) {
      avatar.style.backgroundImage = `url("${s.avatar}")`;
      avatar.textContent = '';
    } else {
      avatar.style.backgroundImage = '';
      avatar.textContent = '管';
    }
    const backdrop = $('#user-backdrop');
    if (s.background) {
      backdrop.style.backgroundImage = `url("${s.background}")`;
      backdrop.classList.add('has-image');
    } else {
      backdrop.style.backgroundImage = '';
      backdrop.classList.remove('has-image');
    }
  }

  function hexToRgba(hex, alpha) {
    const value = hex.replace('#', '');
    const num = parseInt(value, 16);
    return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
  }

  function readImage(file, maxSize, quality, allowPng = true) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('图片读取失败'));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error('图片解析失败'));
        image.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
          const width = Math.max(1, Math.round(image.width * scale));
          const height = Math.max(1, Math.round(image.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(image, 0, 0, width, height);
          const keepPng = allowPng && file.type === 'image/png';
          resolve(canvas.toDataURL(keepPng ? 'image/png' : 'image/jpeg', quality));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // D1 单值上限约 2 MB：PNG 壁纸常常超限，自动降级为 JPEG 再试一次
  async function pickImage(file, maxSize, quality) {
    let url = await readImage(file, maxSize, quality);
    if (url.length > 1_800_000) {
      url = await readImage(file, Math.round(maxSize * 0.8), 0.78, false);
    }
    if (url.length > 2_000_000) throw new Error('图片仍然过大，请换一张尺寸更小的图片');
    return url;
  }

  function paintSettingPreview(selector, url, placeholder) {
    const box = $(selector);
    if (url) {
      box.style.backgroundImage = `url("${url}")`;
      box.textContent = '';
    } else {
      box.style.backgroundImage = '';
      box.textContent = placeholder;
    }
  }

  function openSettings() {
    const draft = { ...state.settings };
    openModal(`
      <div class="modal">
        <div class="modal-head">
          <h3>个性化设置</h3>
          <button class="close-x" aria-label="关闭">×</button>
        </div>
        <div class="modal-body">
          <p class="import-intro">图片会在浏览器里压缩后再保存，头像最长边 320px、背景最长边 1600px，单张上限约 1.5 MB。设置保存在 D1，换设备登录也会同步。</p>
          <div class="settings-grid">
            <div class="setting-card">
              <h4>用户头像</h4>
              <p>显示在左下角管理员信息处</p>
              <div id="avatar-box" class="setting-preview avatar-preview"></div>
              <div class="setting-actions">
                <label class="btn btn-ghost">选择图片<input id="avatar-file" type="file" accept="image/png,image/jpeg,image/webp" hidden></label>
                <button id="avatar-clear" class="btn btn-danger">移除</button>
              </div>
            </div>
            <div class="setting-card">
              <h4>背景图片</h4>
              <p>作为整站背景，自动叠加暗色遮罩保证可读性</p>
              <div id="background-box" class="setting-preview"></div>
              <div class="setting-actions">
                <label class="btn btn-ghost">选择图片<input id="background-file" type="file" accept="image/png,image/jpeg,image/webp" hidden></label>
                <button id="background-clear" class="btn btn-danger">移除</button>
              </div>
            </div>
          </div>
          <div class="setting-card" style="margin-top:14px">
            <h4>主题色</h4>
            <p>影响主按钮、状态灯和强调色</p>
            <div id="swatches" class="swatches">
              ${Object.keys(ACCENTS).map((color) => `
                <button class="swatch ${color === draft.accent ? 'active' : ''}" data-color="${color}" style="background:${color}" title="${color}"></button>
              `).join('')}
            </div>
          </div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost" data-close>取消</button>
          <button id="settings-save" class="btn btn-primary">保存设置</button>
        </div>
      </div>`);

    $('[data-close]').addEventListener('click', closeModal);
    paintSettingPreview('#avatar-box', draft.avatar, '当前未设置头像');
    paintSettingPreview('#background-box', draft.background, '当前未设置背景图');

    $('#avatar-file').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        draft.avatar = await pickImage(file, 320, .88);
        paintSettingPreview('#avatar-box', draft.avatar, '');
      } catch (err) { toast(err.message, true); }
    });
    $('#background-file').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        draft.background = await pickImage(file, 1600, .82);
        paintSettingPreview('#background-box', draft.background, '');
      } catch (err) { toast(err.message, true); }
    });
    $('#avatar-clear').addEventListener('click', () => {
      draft.avatar = '';
      paintSettingPreview('#avatar-box', '', '当前未设置头像');
    });
    $('#background-clear').addEventListener('click', () => {
      draft.background = '';
      paintSettingPreview('#background-box', '', '当前未设置背景图');
    });
    $('#swatches').addEventListener('click', (e) => {
      const button = e.target.closest('[data-color]');
      if (!button) return;
      draft.accent = button.dataset.color;
      $$('.swatch').forEach((item) => item.classList.toggle('active', item === button));
    });
    $('#settings-save').addEventListener('click', async () => {
      try {
        const result = await api('/api/settings', { method: 'POST', body: JSON.stringify(draft) });
        state.settings = result.settings;
        applySettings();
        closeModal();
        toast('个性化设置已保存');
      } catch (err) {
        toast(err.message, true);
      }
    });
  }

  function openConfirm(id) {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;
    openModal(`
      <div class="modal small">
        <div class="modal-head"><h3>删除域名</h3><button class="close-x" aria-label="关闭">×</button></div>
        <div class="modal-body">
          <p class="confirm-text">确认删除 <strong>${esc(item.name)}</strong> 吗？该操作不可撤销，域名的到期日、证书和备注都会一并移除。</p>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost" data-close>取消</button>
          <button class="btn btn-danger" id="confirm-delete">确认删除</button>
        </div>
      </div>`);
    $('[data-close]').addEventListener('click', closeModal);
    $('#confirm-delete').addEventListener('click', async () => {
      try {
        await api(`/api/domains/${id}`, { method: 'DELETE' });
        closeModal();
        toast('域名已删除');
        await load();
      } catch (err) {
        toast(err.message, true);
      }
    });
  }

  async function renew(id) {
    const item = state.items.find((i) => i.id === id);
    try {
      const result = await api(`/api/domains/${id}/renew`, { method: 'POST' });
      toast(`${item.name} 已续期至 ${result.expires_at}`);
      await load();
    } catch (err) {
      toast(err.message, true);
    }
  }

  /* ------------------------------ 开发者 API ------------------------------ */

  async function loadTokens() {
    const data = await api('/api/tokens');
    state.tokens = data.tokens || [];
    state.tokensLoaded = true;
    renderTokens();
  }

  function renderTokens() {
    const list = $('#token-list');
    const active = state.tokens.filter((t) => t.active);
    $('#token-count').textContent = `${active.length} 个令牌`;
    $('#token-status').textContent = active.length
      ? `已启用 ${active.length} 个令牌 · 每令牌每分钟最多 60 次请求`
      : '当前未创建 API 令牌';

    if (!state.tokens.length) {
      list.innerHTML = `<div class="token-empty">还没有令牌。生成后以 <code>dp_live_</code> 开头，<b>只显示一次</b>，请立即保存到密码管理器。</div>`;
      return;
    }
    list.innerHTML = state.tokens.map((t) => `
      <div class="token-row ${t.active ? '' : 'revoked'}">
        <div class="token-main">
          <div class="token-title">
            <strong>${esc(t.name)}</strong>
            <span class="pill ${t.active ? 'pill-green' : 'pill-red'}">${t.active ? '生效中' : '已撤销'}</span>
            <span class="pill ${t.can_write ? 'pill-purple' : 'pill-gray'}">${t.can_write ? '读写' : '只读'}</span>
          </div>
          <code class="token-value">${esc(t.prefix)}••••••••••••</code>
          <div class="token-meta">
            <span>创建于 ${esc(t.created_at)}</span>
            <span>最近使用 ${t.last_used_at ? esc(t.last_used_at) : '从未使用'}</span>
          </div>
        </div>
        <div class="token-actions">
          ${t.active ? `<button class="action-btn delete" data-token-revoke="${t.id}" data-token-name="${esc(t.name)}">撤销</button>` : ''}
        </div>
      </div>`).join('');
  }

  function openTokenCreate() {
    openModal(`
      <div class="modal small">
        <div class="modal-head">
          <h3>生成 API 令牌</h3>
          <button class="close-x" aria-label="关闭">×</button>
        </div>
        <form id="token-form">
          <div class="modal-body">
            <div class="form-item">
              <label for="token-name">令牌名称</label>
              <input id="token-name" class="input" value="默认令牌" maxlength="40" placeholder="例如 监控脚本">
              <div class="form-hint">只用于在列表里区分用途，不影响权限。</div>
            </div>
            <div class="form-item" style="margin-top:14px">
              <label for="token-scope">权限范围</label>
              <select id="token-scope" class="select-input">
                <option value="read">只读 · 查看域名与解析记录</option>
                <option value="write">读写 · 允许写入 / 删除解析记录</option>
              </select>
              <div class="form-hint">读写令牌可改动 Cloudflare 上的真实解析，请谨慎分发。</div>
            </div>
            <div class="warn-strip compact">
              <svg viewBox="0 0 24 24"><path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5m0 3h.01"/></svg>
              <span>生成后令牌只显示一次，关闭窗口后无法再次查看。</span>
            </div>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn btn-ghost" data-close>取消</button>
            <button type="submit" class="btn btn-primary">生成令牌</button>
          </div>
        </form>
      </div>`);
    $('[data-close]').addEventListener('click', closeModal);
    $('#token-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const submit = e.target.querySelector('[type="submit"]');
      submit.disabled = true;
      submit.textContent = '生成中…';
      try {
        const result = await api('/api/tokens', {
          method: 'POST',
          body: JSON.stringify({ name: $('#token-name').value.trim(), scope: $('#token-scope').value }),
        });
        state.tokens.unshift(result.info);
        state.tokensLoaded = true;
        renderTokens();
        openTokenReveal(result.token, result.info);
      } catch (err) {
        toast(err.message, true);
        submit.disabled = false;
        submit.textContent = '生成令牌';
      }
    });
  }

  function openTokenReveal(token, info) {
    openModal(`
      <div class="modal small">
        <div class="modal-head">
          <h3>令牌已生成</h3>
          <button class="close-x" aria-label="关闭">×</button>
        </div>
        <div class="modal-body">
          <p class="import-intro">这是 <b>${esc(info.name)}</b> 的令牌。复制后请立即保存，关闭窗口后将无法再看到明文。</p>
          <div class="token-reveal">
            <code id="token-plain">${esc(token)}</code>
            <button id="token-copy" class="mini-btn" type="button">复制</button>
          </div>
          <div class="warn-strip compact">
            <svg viewBox="0 0 24 24"><path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5m0 3h.01"/></svg>
            <span>令牌只显示一次，请立即保存好。使用方式：<code>Authorization: Bearer &lt;令牌&gt;</code></span>
          </div>
        </div>
        <div class="modal-foot">
          <button class="btn btn-primary" data-close>我已保存</button>
        </div>
      </div>`);
    $('[data-close]').addEventListener('click', closeModal);
    $('#token-copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(token);
        toast('令牌已复制');
      } catch {
        toast('复制失败，请手动选中复制', true);
      }
    });
  }

  function openTokenRevoke(id, name) {
    openModal(`
      <div class="modal small">
        <div class="modal-head"><h3>撤销令牌</h3><button class="close-x" aria-label="关闭">×</button></div>
        <div class="modal-body">
          <p class="confirm-text">撤销 <strong>${esc(name)}</strong> 后，使用该令牌的脚本会立即收到 401。此操作不可恢复。</p>
        </div>
        <div class="modal-foot">
          <button class="btn btn-ghost" data-close>取消</button>
          <button class="btn btn-danger" id="token-revoke-confirm">撤销令牌</button>
        </div>
      </div>`);
    $('[data-close]').addEventListener('click', closeModal);
    $('#token-revoke-confirm').addEventListener('click', async () => {
      try {
        await api(`/api/tokens/${id}`, { method: 'DELETE' });
        closeModal();
        toast('令牌已撤销');
        await loadTokens();
      } catch (err) {
        toast(err.message, true);
      }
    });
  }

  function renderCurlSample() {
    const origin = location.origin;
    const TOKEN = '<你的令牌>';
    const sample = [
      '# 1. 列出全部域名（默认 JSON）',
      `curl -H "Authorization: Bearer ${TOKEN}" ${origin}/api/v1/domains`,
      '',
      '# 2. 只看 30 天内到期的域名',
      `curl -H "Authorization: Bearer ${TOKEN}" "${origin}/api/v1/domains?expiry=soon"`,
      '',
      '# 3. 查询某个域名的解析记录（live=1 实时回源）',
      `curl -H "Authorization: Bearer ${TOKEN}" "${origin}/api/v1/domains/example.com/dns?live=1"`,
      '',
      '# 4. 导出全部解析记录为 CSV',
      `curl -H "Authorization: Bearer ${TOKEN}" "${origin}/api/v1/records?format=csv" -o records.csv`,
      '',
      '# 5. 写入一条 A 记录（需要读写令牌 + Cloudflare 托管）',
      `curl -X POST -H "Authorization: Bearer ${TOKEN}" -H "Content-Type: application/json" \\`,
      `     -d '{"domain":"example.com","subdomain":"abc","type":"A","target":"203.0.113.10"}' \\`,
      `     ${origin}/api/v1/records`,
      '',
      '# 6. 查看当前令牌配额',
      `curl -H "Authorization: Bearer ${TOKEN}" ${origin}/api/v1/usage`,
    ].join('\n');
    $('#curl-sample').textContent = sample;
  }

  /* ------------------------------ 接口调试 ------------------------------ */

  const PRESETS = {
    rdap: {
      method: 'GET', url: 'https://rdap.org/domain/example.com',
      headers: [{ key: 'Accept', value: 'application/rdap+json' }],
    },
    doh: {
      method: 'GET', url: 'https://doh.pub/dns-query?name=example.com&type=A',
      headers: [{ key: 'Accept', value: 'application/dns-json' }],
    },
    ipinfo: {
      method: 'GET', url: 'https://ipinfo.io/8.8.8.8/json', headers: [],
    },
    'cf-verify': {
      method: 'GET', url: 'https://api.cloudflare.com/client/v4/user/tokens/verify',
      headers: [{ key: 'Authorization', value: 'Bearer <CF_API_TOKEN>' }],
    },
    self: {
      method: 'GET', url: '/api/v1/domains',
      headers: [{ key: 'Authorization', value: 'Bearer <开发者令牌>' }],
    },
  };

  function renderHeaderRows() {
    $('#proxy-headers').innerHTML = state.proxyHeaders.map((row, index) => `
      <div class="header-row">
        <input class="input" data-hkey="${index}" value="${esc(row.key)}" placeholder="Header 名称" autocomplete="off">
        <input class="input" data-hval="${index}" value="${esc(row.value)}" placeholder="值" autocomplete="off">
        <button class="icon-btn tiny" data-hdel="${index}" type="button" title="删除这一行">×</button>
      </div>`).join('') || '<div class="header-empty">没有请求头，点「+ 添加」补一条。</div>';
  }

  function applyPreset(id) {
    const preset = PRESETS[id];
    if (!preset) return;
    $('#proxy-method').value = preset.method;
    $('#proxy-url').value = preset.url;
    state.proxyHeaders = preset.headers.map((row) => ({ ...row }));
    renderHeaderRows();
  }

  function formatSize(bytes) {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  }

  function prettyBody(result) {
    const body = result.body || '';
    const looksJson = /json/i.test(result.content_type || '') || /^\s*[[{]/.test(body);
    if (!looksJson) return body || '（空响应体）';
    try {
      return JSON.stringify(JSON.parse(body), null, 2);
    } catch {
      return body;
    }
  }

  function renderProxyResult(result) {
    const box = $('#proxy-result');
    box.classList.remove('hidden');
    const ok = result.status >= 200 && result.status < 300;
    const statusClass = ok ? 'ok' : result.status < 500 ? 'warn' : 'bad';
    const headerRows = Object.entries(result.headers || {})
      .map(([key, value]) => `<div class="kv-row"><span class="k">${esc(key)}</span><span class="v">${esc(value)}</span></div>`)
      .join('');
    box.innerHTML = `
      <div class="panel-head">
        <div class="resp-meta">
          <span class="status-badge ${statusClass}">${result.status} ${esc(result.status_text || '')}</span>
          <span class="pill pill-gray">${result.duration_ms} ms</span>
          <span class="pill pill-gray">${formatSize(result.size)}</span>
          ${result.truncated ? '<span class="pill pill-amber">已截断</span>' : ''}
          <span class="resp-type">${esc(result.content_type || 'unknown')}</span>
        </div>
        <button id="proxy-copy" class="link-btn">复制响应</button>
      </div>
      <div class="tabs resp-tabs">
        <button class="tab active" data-resp-tab="body">响应体</button>
        <button class="tab" data-resp-tab="headers">响应头</button>
      </div>
      <pre class="code-block resp-body"><code>${esc(prettyBody(result))}</code></pre>
      <div class="resp-headers hidden">${headerRows || '<div class="header-empty">没有响应头</div>'}</div>`;

    box.querySelectorAll('[data-resp-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        box.querySelectorAll('[data-resp-tab]').forEach((item) => item.classList.toggle('active', item === tab));
        const showHeaders = tab.dataset.respTab === 'headers';
        box.querySelector('.resp-body').classList.toggle('hidden', showHeaders);
        box.querySelector('.resp-headers').classList.toggle('hidden', !showHeaders);
      });
    });
    $('#proxy-copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(prettyBody(result));
        toast('响应内容已复制');
      } catch {
        toast('复制失败，请手动选中复制', true);
      }
    });
  }

  async function sendProxyRequest() {
    const raw = $('#proxy-url').value.trim();
    if (!raw) return toast('请填写目标地址', true);
    const url = raw.startsWith('/') ? location.origin + raw : raw;
    const button = $('#proxy-send');
    button.disabled = true;
    button.textContent = '请求中…';
    try {
      const result = await api('/api/proxy', {
        method: 'POST',
        body: JSON.stringify({
          method: $('#proxy-method').value,
          url,
          headers: state.proxyHeaders.filter((row) => row.key.trim()),
          body: $('#proxy-body').value,
        }),
      });
      renderProxyResult(result);
    } catch (err) {
      const box = $('#proxy-result');
      box.classList.remove('hidden');
      box.innerHTML = `<div class="panel-head"><h3>请求未完成</h3></div><div class="error-note">${esc(err.message)}</div>`;
    } finally {
      button.disabled = false;
      button.textContent = '发送';
    }
  }

  function toast(message, isError = false) {
    const el = document.createElement('div');
    el.className = `toast ${isError ? 'error' : ''}`;
    el.textContent = message;
    $('#toast-root').appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(12px)';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  /* ------------------------------ 生命周期 ------------------------------ */

  async function load() {
    const data = await api('/api/domains');
    state.items = data.items;
    state.stats = data.stats;
    render();
  }

  // 分批拉解析：每轮 4 个域名，跑完自动续下一批，避免单请求超时
  async function syncAll({ mode = 'pending', button = null } = {}) {
    const label = button ? button.innerHTML : '';
    let cursor = 0;
    let updated = 0;
    let failedCount = 0;
    let rounds = 0;
    try {
      while (rounds < 60) {
        rounds++;
        const result = await api('/api/sync/batch', {
          method: 'POST',
          body: JSON.stringify({ mode, limit: 4, cursor }),
        });
        updated += result.updated || 0;
        failedCount += result.failed_count || 0;
        cursor = result.next_cursor || cursor;
        if (button) button.textContent = `同步中 ${updated}…`;
        toast(`解析同步：已更新 ${updated} 个${result.remaining ? `，剩余 ${result.remaining}` : ''}`);
        if (result.done) break;
      }
    } catch (err) {
      toast(`解析同步中断：${err.message}`, true);
    } finally {
      if (button) button.innerHTML = label;
    }
    await load();
    const summary = updated === 0 && failedCount === 0 && mode === 'pending'
      ? '解析记录已是最新，没有待同步的域名（按住 Alt 点击可全部重拉）'
      : `解析同步完成：更新 ${updated} 个${failedCount ? `，失败 ${failedCount} 个` : ''}`;
    toast(summary);
    return { updated, failedCount };
  }

  function showLogin() {
    $('#app').classList.add('hidden');
    $('#login-screen').classList.remove('hidden');
  }

  function showApp() {
    $('#login-screen').classList.add('hidden');
    $('#app').classList.remove('hidden');
  }

  async function init() {
    bindEvents();
    try {
      const session = await api('/api/session');
      if (session.authenticated) {
        showApp();
        await Promise.all([load(), loadSettings().catch(() => {})]);
      } else {
        showLogin();
      }
    } catch {
      showLogin();
    }
  }

  function bindEvents() {
    $('#login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const error = $('#login-error');
      error.textContent = '';
      try {
        await api('/api/login', {
          method: 'POST',
          body: JSON.stringify({ password: $('#login-password').value }),
        });
        $('#login-password').value = '';
        showApp();
        // 登录后必须同时拉取个性化设置，否则头像 / 背景 / 主题色会停在默认值
        await Promise.all([load(), loadSettings().catch(() => {})]);
      } catch (err) {
        error.textContent = err.message;
      }
    });

    $('#logout-btn').addEventListener('click', async () => {
      try { await api('/api/logout', { method: 'POST' }); } catch { /* 忽略 */ }
      showLogin();
    });

    $$('[data-view]').forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.view)));
    $('#menu-btn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

    $('#search-input').addEventListener('input', (e) => {
      state.q = e.target.value;
      renderDomains();
    });
    $('#stats-grid').addEventListener('click', (e) => {
      const card = e.target.closest('[data-expiry]');
      if (card) setExpiryFilter(card.dataset.expiry, true);
    });
    $('#expiry-filter').addEventListener('change', (e) => setExpiryFilter(e.target.value));
    $('#status-tabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.tab');
      if (!tab) return;
      $$('.tab').forEach((t) => t.classList.toggle('active', t === tab));
      state.status = tab.dataset.status;
      renderDomains();
    });
    $('#dns-filter').addEventListener('change', (e) => {
      state.dns = e.target.value;
      renderDomains();
    });
    $('#sort-select').addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderDomains();
    });
    $('#refresh-btn').addEventListener('click', async () => {
      try { await load(); toast('数据已刷新'); } catch (err) { toast(err.message, true); }
    });
    $('#sync-btn').addEventListener('click', async (e) => {
      const button = e.currentTarget;
      button.disabled = true;
      try {
        await syncAll({ mode: e.altKey ? 'all' : 'pending', button });
      } finally {
        button.disabled = false;
      }
    });
    $('#add-btn').addEventListener('click', () => openEditor(null));
    $('#import-btn').addEventListener('click', openImportModal);
    $('#profile-btn').addEventListener('click', openSettings);

    $('#token-create').addEventListener('click', openTokenCreate);
    $('#token-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-token-revoke]');
      if (btn) openTokenRevoke(Number(btn.dataset.tokenRevoke), btn.dataset.tokenName || '');
    });
    $('#curl-copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText($('#curl-sample').textContent);
        toast('调用示例已复制');
      } catch {
        toast('复制失败，请手动选中复制', true);
      }
    });

    $('#proxy-send').addEventListener('click', sendProxyRequest);
    $('#proxy-preset').addEventListener('change', (e) => {
      applyPreset(e.target.value);
      e.target.value = '';
    });
    $('#proxy-add-header').addEventListener('click', () => {
      state.proxyHeaders.push({ key: '', value: '' });
      renderHeaderRows();
    });
    $('#proxy-headers').addEventListener('input', (e) => {
      const keyIndex = e.target.dataset.hkey;
      const valueIndex = e.target.dataset.hval;
      if (keyIndex !== undefined) state.proxyHeaders[Number(keyIndex)].key = e.target.value;
      if (valueIndex !== undefined) state.proxyHeaders[Number(valueIndex)].value = e.target.value;
    });
    $('#proxy-headers').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-hdel]');
      if (!btn) return;
      state.proxyHeaders.splice(Number(btn.dataset.hdel), 1);
      if (!state.proxyHeaders.length) state.proxyHeaders.push({ key: '', value: '' });
      renderHeaderRows();
    });
    $('#proxy-url').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); sendProxyRequest(); }
    });
    $('#proxy-body').addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') sendProxyRequest();
    });

    $('#domain-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const id = Number(btn.dataset.id);
      if (btn.dataset.act === 'edit') openEditor(id);
      if (btn.dataset.act === 'delete') openConfirm(id);
      if (btn.dataset.act === 'records') openRecords(id);
      if (btn.dataset.act === 'renew') renew(id);
    });

    $('#export-json-btn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(JSON.stringify(state.items, null, 2));
        toast('JSON 已复制到剪贴板');
      } catch {
        toast('复制失败，请使用 CSV 导出', true);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        e.preventDefault();
        $('#search-input').focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 860 && $('#sidebar').classList.contains('open')
        && !e.target.closest('#sidebar') && !e.target.closest('#menu-btn')) {
        $('#sidebar').classList.remove('open');
      }
    });
  }

  init();
})();
