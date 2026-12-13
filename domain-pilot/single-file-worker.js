/**
 * Domain Pilot · 单文件版（自动生成，请勿手改）
 * 生成时间：2026-12-13T00:44:17.727Z
 * 来源：worker.js + public/{index.html,styles.css,app.js}
 * 用途：在 Cloudflare 面板 Quick Edit 里直接粘贴部署，不需要 Assets 绑定。
 * 重新生成：node build-single.mjs
 */

const INLINE_ASSETS = {
  "/index.html": { type: "text/html; charset=utf-8", body: "<!doctype html>\n<html lang=\"zh-CN\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n  <meta name=\"theme-color\" content=\"#0b0e14\">\n  <title>Domain Pilot · 域名管理平台</title>\n  <link rel=\"stylesheet\" href=\"/styles.css\">\n  <link rel=\"icon\" href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%234ade80'/%3E%3Cpath d='M9 23V9h7a4 4 0 0 1 0 8H9m6 0 7 6' fill='none' stroke='%230b0e14' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E\">\n</head>\n<body>\n  <div id=\"user-backdrop\" class=\"user-backdrop\"></div>\n\n  <!-- 登录 -->\n  <div id=\"login-screen\" class=\"login-screen\">\n    <div class=\"login-card\">\n      <div class=\"login-logo\">DP</div>\n      <h1>Domain Pilot</h1>\n      <p class=\"muted\">域名管理平台 · 请输入管理员密码</p>\n      <form id=\"login-form\">\n        <label class=\"field-label\" for=\"login-password\">管理员密码</label>\n        <input id=\"login-password\" class=\"input\" type=\"password\" autocomplete=\"current-password\" placeholder=\"输入访问密码\" required autofocus>\n        <p id=\"login-error\" class=\"form-error\"></p>\n        <button class=\"btn btn-primary btn-block\" type=\"submit\">进入控制台</button>\n      </form>\n      <p class=\"login-foot\">数据保存在 Cloudflare D1 · 会话有效期 7 天</p>\n    </div>\n  </div>\n\n  <!-- 主应用 -->\n  <div id=\"app\" class=\"app hidden\">\n    <aside id=\"sidebar\" class=\"sidebar\">\n      <div class=\"brand\">\n        <div class=\"brand-mark\">DP</div>\n        <div>\n          <div class=\"brand-name\">Domain Pilot</div>\n          <div class=\"brand-sub\">域名管理平台</div>\n        </div>\n      </div>\n\n      <nav class=\"nav\">\n        <div class=\"nav-label\">工作台</div>\n        <button class=\"nav-item active\" data-view=\"overview\">\n          <svg viewBox=\"0 0 24 24\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/></svg>\n          <span>概览</span>\n        </button>\n        <button class=\"nav-item\" data-view=\"domains\">\n          <svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18\"/></svg>\n          <span>域名管理</span>\n        </button>\n        <button class=\"nav-item\" data-view=\"certs\">\n          <svg viewBox=\"0 0 24 24\"><path d=\"M12 3 4.5 6v5.5c0 4.6 3.1 8.4 7.5 9.5 4.4-1.1 7.5-4.9 7.5-9.5V6L12 3Z\"/><path d=\"m9 12 2 2 4-4\"/></svg>\n          <span>证书监控</span>\n        </button>\n        <div class=\"nav-label\">系统</div>\n        <button class=\"nav-item\" data-view=\"export\">\n          <svg viewBox=\"0 0 24 24\"><path d=\"M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2\"/></svg>\n          <span>数据导出</span>\n        </button>\n        <div class=\"nav-label\">开发者</div>\n        <button class=\"nav-item\" data-view=\"devapi\">\n          <svg viewBox=\"0 0 24 24\"><path d=\"m8 9-4 3 4 3M16 9l4 3-4 3M13.5 6l-3 12\"/></svg>\n          <span>开发者 API</span>\n        </button>\n        <button class=\"nav-item\" data-view=\"apitest\">\n          <svg viewBox=\"0 0 24 24\"><path d=\"M4 12h4l2-6 3 12 2-6h5\"/></svg>\n          <span>接口调试</span>\n        </button>\n      </nav>\n\n      <div class=\"sidebar-bottom\">\n        <button id=\"profile-btn\" class=\"profile-chip\" title=\"更换头像与背景\">\n          <span id=\"avatar-preview\" class=\"avatar\">管</span>\n          <span class=\"profile-meta\"><strong>管理员</strong><small>头像 / 背景 / 主题色</small></span>\n          <svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21h-4v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3v-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3.1V3h4v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1H21v4h-.1a1.7 1.7 0 0 0-1.5 1Z\"/></svg>\n        </button>\n        <div class=\"status-line\"><span class=\"pulse-dot\"></span> Cloudflare D1 已连接</div>\n        <button id=\"logout-btn\" class=\"nav-item subtle\">\n          <svg viewBox=\"0 0 24 24\"><path d=\"M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M14 16l4-4-4-4m4 4H9\"/></svg>\n          <span>退出登录</span>\n        </button>\n      </div>\n    </aside>\n\n    <main class=\"main\">\n      <header class=\"topbar\">\n        <div class=\"topbar-left\">\n          <button id=\"menu-btn\" class=\"icon-btn menu-btn\" aria-label=\"切换菜单\">\n            <svg viewBox=\"0 0 24 24\"><path d=\"M4 7h16M4 12h16M4 17h16\"/></svg>\n          </button>\n          <div class=\"breadcrumb\">控制台 <span>/</span> <strong id=\"crumb\">概览</strong></div>\n        </div>\n        <div class=\"topbar-right\">\n          <div class=\"search-box\">\n            <svg viewBox=\"0 0 24 24\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m16 16 4 4\"/></svg>\n            <input id=\"search-input\" type=\"search\" placeholder=\"搜索域名、IP、注册商…\" autocomplete=\"off\">\n            <kbd>/</kbd>\n          </div>\n          <button id=\"refresh-btn\" class=\"icon-btn\" title=\"刷新数据\">\n            <svg viewBox=\"0 0 24 24\"><path d=\"M20 11a8 8 0 1 0-2.3 6.1M20 5v6h-6\"/></svg>\n          </button>\n          <button id=\"sync-btn\" class=\"btn btn-ghost\" title=\"为缺少解析记录的域名拉取 DNS（按住 Alt 点击 = 全部重拉）\">\n            <svg viewBox=\"0 0 24 24\"><path d=\"M4 7h16M4 12h10M4 17h7\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/><path d=\"m21 19 2 2\"/></svg>\n            同步解析\n          </button>\n          <button id=\"import-btn\" class=\"btn btn-ghost\">\n            <svg viewBox=\"0 0 24 24\"><path d=\"M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2\"/></svg>\n            自动导入\n          </button>\n          <button id=\"add-btn\" class=\"btn btn-primary\">\n            <svg viewBox=\"0 0 24 24\"><path d=\"M12 5v14M5 12h14\"/></svg>\n            新增域名\n          </button>\n        </div>\n      </header>\n\n      <div class=\"content\">\n        <!-- 概览 -->\n        <section id=\"view-overview\" class=\"view active\">\n          <div class=\"page-head\">\n            <div>\n              <h2>资产概览</h2>\n              <p class=\"muted\">一眼掌握域名到期与证书健康状况</p>\n            </div>\n            <div id=\"today-label\" class=\"today-label\"></div>\n          </div>\n          <div id=\"stats-grid\" class=\"stats-grid\"></div>\n          <div class=\"panel-grid\">\n            <div class=\"panel\">\n              <div class=\"panel-head\"><h3>即将到期 <span id=\"upcoming-count\" class=\"muted\"></span></h3><button class=\"link-btn\" data-view=\"domains\">查看全部 →</button></div>\n              <div id=\"upcoming-list\" class=\"compact-list\"></div>\n            </div>\n            <div class=\"panel\">\n              <div class=\"panel-head\"><h3>DNS 服务商分布</h3></div>\n              <div id=\"dns-chart\" class=\"dns-chart\"></div>\n            </div>\n          </div>\n          <div class=\"panel tip-panel\">\n            <div class=\"tip-icon\">⌘</div>\n            <div>\n              <h3>快捷操作</h3>\n              <p class=\"muted\">按 <kbd>/</kbd> 快速搜索域名；点击「已续期」可按期限自动顺延到期日；支持 CSV 一键备份。</p>\n            </div>\n          </div>\n        </section>\n\n        <!-- 域名管理 -->\n        <section id=\"view-domains\" class=\"view\">\n          <div class=\"page-head\">\n            <div>\n              <h2>域名管理</h2>\n              <p class=\"muted\">集中管理域名期限、解析、注册商与证书信息</p>\n            </div>\n            <div id=\"list-count\" class=\"count-badge\">0 个域名</div>\n          </div>\n          <div class=\"toolbar\">\n            <div id=\"status-tabs\" class=\"tabs\">\n              <button class=\"tab active\" data-status=\"\">全部</button>\n              <button class=\"tab\" data-status=\"使用中\">使用中</button>\n              <button class=\"tab\" data-status=\"待续期\">待续期</button>\n              <button class=\"tab\" data-status=\"已停用\">已停用</button>\n            </div>\n            <div class=\"toolbar-right\">\n              <select id=\"expiry-filter\" class=\"select\" aria-label=\"到期状态筛选\">\n                <option value=\"all\">全部到期状态</option>\n                <option value=\"normal\">正常</option>\n                <option value=\"soon\">临到期</option>\n                <option value=\"expired\">已到期</option>\n              </select>\n              <select id=\"dns-filter\" class=\"select\" aria-label=\"DNS 服务商筛选\"><option value=\"\">全部 DNS</option></select>\n              <select id=\"sort-select\" class=\"select\" aria-label=\"排序方式\">\n                <option value=\"expires_asc\">到期时间 ↑</option>\n                <option value=\"expires_desc\">到期时间 ↓</option>\n                <option value=\"cert_asc\">证书到期 ↑</option>\n                <option value=\"name\">域名 A-Z</option>\n              </select>\n            </div>\n          </div>\n          <div class=\"list-shell\">\n            <div class=\"list-header\">\n              <span>域名</span><span>服务商</span><span>域名到期</span><span class=\"cert-col\">证书有效期</span><span>操作</span>\n            </div>\n            <div id=\"domain-list\"></div>\n          </div>\n        </section>\n\n        <!-- 证书监控 -->\n        <section id=\"view-certs\" class=\"view\">\n          <div class=\"page-head\">\n            <div>\n              <h2>证书监控</h2>\n              <p class=\"muted\">按到期时间排序，优先处理高风险证书 · 检测会自动回填证书到期日</p>\n            </div>\n            <button class=\"btn btn-ghost\" id=\"health-all-btn\">全部检测</button>\n          </div>\n          <div id=\"cert-list\" class=\"cert-list\"></div>\n        </section>\n\n        <!-- 数据导出 -->\n        <section id=\"view-export\" class=\"view\">\n          <div class=\"page-head\">\n            <div>\n              <h2>数据导出</h2>\n              <p class=\"muted\">把域名资产备份到本地或在其他系统继续使用</p>\n            </div>\n          </div>\n          <div class=\"panel export-panel\">\n            <div class=\"export-icon\">\n              <svg viewBox=\"0 0 24 24\"><path d=\"M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2\"/></svg>\n            </div>\n            <h3>导出全部域名</h3>\n            <p class=\"muted\">包含域名、期限、状态、DNS、解析 IP、到期日和证书信息。</p>\n            <div class=\"export-actions\">\n              <a class=\"btn btn-primary\" href=\"/api/export\" download>下载 CSV</a>\n              <button id=\"export-json-btn\" class=\"btn btn-ghost\">复制 JSON</button>\n            </div>\n          </div>\n        </section>\n\n        <!-- 开发者 API -->\n        <section id=\"view-devapi\" class=\"view\">\n          <div class=\"page-head\">\n            <div>\n              <h2>开发者 API</h2>\n              <p class=\"muted\">用令牌调用域名与解析数据，可接入脚本、监控面板或第三方系统</p>\n            </div>\n            <div id=\"token-count\" class=\"count-badge\">0 个令牌</div>\n          </div>\n\n          <div class=\"panel token-panel\">\n            <div class=\"panel-head\">\n              <div>\n                <h3>API 令牌</h3>\n                <p id=\"token-status\" class=\"panel-sub\">当前未创建 API 令牌</p>\n              </div>\n              <button id=\"token-create\" class=\"btn btn-primary\">\n                <svg viewBox=\"0 0 24 24\"><path d=\"M12 5v14M5 12h14\"/></svg>\n                生成 API 令牌\n              </button>\n            </div>\n            <div id=\"token-list\" class=\"token-list\"></div>\n            <div class=\"warn-strip\">\n              <svg viewBox=\"0 0 24 24\"><path d=\"M12 3 2.5 20h19L12 3Z\"/><path d=\"M12 9v5m0 3h.01\"/></svg>\n              <span>令牌只显示一次，请立即保存好。服务端仅保留 SHA-256 摘要，无法还原明文；一旦泄漏请马上撤销并重新生成。</span>\n            </div>\n          </div>\n\n          <div class=\"panel\">\n            <div class=\"panel-head\">\n              <div>\n                <h3>可用端点</h3>\n                <p class=\"panel-sub\">所有请求都需要 <code>Authorization: Bearer &lt;令牌&gt;</code></p>\n              </div>\n              <span class=\"pill pill-amber\">每令牌 60 次 / 分钟</span>\n            </div>\n            <div class=\"endpoint-wrap\">\n              <table class=\"endpoint-table\">\n                <thead>\n                  <tr><th>权限</th><th>端点</th><th>说明</th></tr>\n                </thead>\n                <tbody>\n                  <tr>\n                    <td><span class=\"pill pill-green\">读取</span></td>\n                    <td><span class=\"method get\">GET</span><code>/api/v1/domains</code></td>\n                    <td>域名清单，支持 <code>q</code> <code>status</code> <code>expiry</code> <code>limit</code> <code>format=csv</code></td>\n                  </tr>\n                  <tr>\n                    <td><span class=\"pill pill-green\">读取</span></td>\n                    <td><span class=\"method get\">GET</span><code>/api/v1/domains/{host}</code></td>\n                    <td>单个域名的期限、注册商、证书与解析数量</td>\n                  </tr>\n                  <tr>\n                    <td><span class=\"pill pill-green\">读取</span></td>\n                    <td><span class=\"method get\">GET</span><code>/api/v1/domains/{host}/dns</code></td>\n                    <td>解析记录；加 <code>?live=1</code> 实时回源服务商并刷新缓存</td>\n                  </tr>\n                  <tr>\n                    <td><span class=\"pill pill-green\">读取</span></td>\n                    <td><span class=\"method get\">GET</span><code>/api/v1/records</code></td>\n                    <td>导出全部解析记录，可按 <code>domain</code> / <code>type</code> 过滤</td>\n                  </tr>\n                  <tr>\n                    <td><span class=\"pill pill-purple\">写入</span></td>\n                    <td><span class=\"method post\">POST</span><code>/api/v1/records</code></td>\n                    <td>新建解析记录，需写入权限 + Cloudflare 托管域名</td>\n                  </tr>\n                  <tr>\n                    <td><span class=\"pill pill-purple\">写入</span></td>\n                    <td><span class=\"method del\">DELETE</span><code>/api/v1/records</code></td>\n                    <td>删除解析记录，需写入权限 + Cloudflare 托管域名</td>\n                  </tr>\n                  <tr>\n                    <td><span class=\"pill pill-green\">读取</span></td>\n                    <td><span class=\"method get\">GET</span><code>/api/v1/usage</code></td>\n                    <td>查看当前令牌的配额与最近使用时间</td>\n                  </tr>\n                </tbody>\n              </table>\n            </div>\n          </div>\n\n          <div class=\"panel\">\n            <div class=\"panel-head\">\n              <h3>调用示例</h3>\n              <button id=\"curl-copy\" class=\"link-btn\">复制全部</button>\n            </div>\n            <pre class=\"code-block\"><code id=\"curl-sample\"></code></pre>\n          </div>\n        </section>\n\n        <!-- 接口调试 -->\n        <section id=\"view-apitest\" class=\"view\">\n          <div class=\"page-head\">\n            <div>\n              <h2>接口调试</h2>\n              <p class=\"muted\">向任意网站 API 发请求，查看状态码、耗时、响应头与原始返回</p>\n            </div>\n            <span class=\"count-badge\">服务端代理 · 15s 超时</span>\n          </div>\n\n          <div class=\"panel tester-panel\">\n            <div class=\"tester-bar\">\n              <select id=\"proxy-method\" class=\"select tester-method\">\n                <option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option>\n                <option>DELETE</option><option>HEAD</option>\n              </select>\n              <input id=\"proxy-url\" class=\"input\" placeholder=\"https://api.example.com/v1/status\" autocomplete=\"off\">\n              <button id=\"proxy-send\" class=\"btn btn-primary\">发送</button>\n            </div>\n            <div class=\"tester-row\">\n              <select id=\"proxy-preset\" class=\"select\">\n                <option value=\"\">选择预设请求…</option>\n                <option value=\"doh\">公共 DNS（DoH）· A 记录</option>\n                <option value=\"rdap\">RDAP · 域名注册信息</option>\n                <option value=\"ipinfo\">IP 归属地 · ipinfo.io</option>\n                <option value=\"cf-verify\">Cloudflare · 令牌校验</option>\n                <option value=\"self\">本平台开发者 API</option>\n              </select>\n              <span class=\"form-hint\">预设只填入地址与请求头，令牌等敏感值仍需自行补全</span>\n            </div>\n            <div class=\"tester-block\">\n              <div class=\"tester-block-head\">\n                <span>请求头</span>\n                <button id=\"proxy-add-header\" class=\"mini-btn\" type=\"button\">+ 添加</button>\n              </div>\n              <div id=\"proxy-headers\" class=\"header-rows\"></div>\n            </div>\n            <div class=\"tester-block\">\n              <div class=\"tester-block-head\"><span>请求体</span><span class=\"form-hint\">GET / HEAD 时会忽略</span></div>\n              <textarea id=\"proxy-body\" class=\"textarea code-input\" spellcheck=\"false\" placeholder='{\"key\": \"value\"}'></textarea>\n            </div>\n          </div>\n\n          <div id=\"proxy-result\" class=\"panel result-panel hidden\"></div>\n        </section>\n      </div>\n    </main>\n  </div>\n\n  <div id=\"modal-root\"></div>\n  <div id=\"toast-root\" class=\"toast-root\"></div>\n  <script src=\"/app.js\"></script>\n</body>\n</html>\n" },
  "/styles.css": { type: "text/css; charset=utf-8", body: "/* Domain Pilot · 深色管理控制台 */\r\n:root {\r\n  --bg: #0a0d13;\r\n  --bg-soft: #0e121a;\r\n  --panel: #121722;\r\n  --panel-2: #171d29;\r\n  --panel-3: #1c2331;\r\n  --border: #232b3a;\r\n  --border-soft: #1b2230;\r\n  --text: #edf1f7;\r\n  --text-2: #b8c2d2;\r\n  --muted: #7e8a9d;\r\n  --green: #4ade80;\r\n  --green-2: #16a34a;\r\n  --green-dim: rgba(74, 222, 128, .12);\r\n  --purple: #a78bfa;\r\n  --purple-dim: rgba(167, 139, 250, .12);\r\n  --blue: #60a5fa;\r\n  --blue-dim: rgba(96, 165, 250, .12);\r\n  --amber: #fbbf24;\r\n  --amber-dim: rgba(251, 191, 36, .12);\r\n  --red: #fb7185;\r\n  --red-dim: rgba(251, 113, 133, .12);\r\n  --cyan: #22d3ee;\n  --cyan-dim: rgba(34,211,238,.12);\r\n  --radius: 14px;\r\n  --shadow: 0 18px 44px rgba(0, 0, 0, .32);\r\n}\r\n\r\n* { box-sizing: border-box; }\r\nhtml, body { margin: 0; padding: 0; }\r\nbody {\r\n  background:\r\n    radial-gradient(900px 460px at 78% -10%, rgba(74, 222, 128, .07), transparent 65%),\r\n    radial-gradient(760px 420px at 8% 0%, rgba(96, 165, 250, .06), transparent 60%),\r\n    var(--bg);\r\n  color: var(--text);\r\n  font-family: Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\r\n  font-size: 15px;\r\n  line-height: 1.5;\r\n  min-height: 100vh;\r\n  -webkit-font-smoothing: antialiased;\r\n}\r\nbutton, input, select, textarea { font: inherit; }\r\nbutton { cursor: pointer; }\r\nsvg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex: none; }\r\n.hidden { display: none !important; }\r\n.muted { color: var(--muted); }\r\nkbd {\r\n  display: inline-flex; align-items: center; justify-content: center;\r\n  min-width: 20px; height: 20px; padding: 0 5px;\r\n  border: 1px solid var(--border); border-bottom-width: 2px; border-radius: 5px;\r\n  background: var(--panel-2); color: var(--text-2); font-size: 12.5px; font-family: inherit;\r\n}\r\n\r\n/* ---------- 登录 ---------- */\r\n.login-screen {\r\n  min-height: 100vh; display: grid; place-items: center; padding: 24px;\r\n  background: radial-gradient(600px 380px at 50% 20%, rgba(74,222,128,.1), transparent 70%);\r\n}\r\n.login-card {\r\n  width: min(420px, 100%); padding: 38px; border-radius: 22px;\r\n  background: linear-gradient(160deg, rgba(23,29,41,.96), rgba(16,21,30,.96));\r\n  border: 1px solid var(--border); box-shadow: var(--shadow); text-align: center;\r\n}\r\n.login-logo {\r\n  width: 54px; height: 54px; margin: 0 auto 18px;\r\n  display: grid; place-items: center; border-radius: 16px;\r\n  background: linear-gradient(145deg, var(--green), var(--green-2));\r\n  color: #06210f; font-weight: 800; font-size: 19px; letter-spacing: -.5px;\r\n  box-shadow: 0 10px 30px rgba(74,222,128,.25);\r\n}\r\n.login-card h1 { margin: 0 0 4px; font-size: 24px; letter-spacing: -.4px; }\r\n.login-card > p.muted { margin: 0 0 28px; font-size: 14px; }\r\n.login-card form { text-align: left; }\r\n.field-label { display: block; margin-bottom: 8px; color: var(--text-2); font-size: 13px; font-weight: 600; }\r\n.login-foot { margin: 22px 0 0; font-size: 12.5px; color: #5f6b7d; text-align: center; }\r\n\r\n/* ---------- 布局 ---------- */\r\n.app { display: grid; grid-template-columns: 244px minmax(0, 1fr); min-height: 100vh; }\r\n.sidebar {\r\n  position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column;\r\n  padding: 22px 14px 18px; border-right: 1px solid var(--border-soft);\r\n  background: linear-gradient(180deg, rgba(18,23,34,.9), rgba(10,13,19,.9));\r\n  backdrop-filter: blur(18px); z-index: 20;\r\n}\r\n.brand { display: flex; align-items: center; gap: 11px; padding: 0 10px 26px; }\r\n.brand-mark {\r\n  width: 34px; height: 34px; display: grid; place-items: center; border-radius: 10px;\r\n  background: linear-gradient(145deg, var(--green), var(--green-2)); color: #06210f;\r\n  font-weight: 800; font-size: 13px; letter-spacing: -.4px;\r\n}\r\n.brand-name { font-weight: 700; font-size: 16px; letter-spacing: -.2px; }\r\n.brand-sub { color: var(--muted); font-size: 12.5px; margin-top: 1px; }\r\n.nav { display: flex; flex-direction: column; gap: 3px; flex: 1; }\r\n.nav-label { padding: 16px 12px 7px; color: #5d687a; font-size: 11.5px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase; }\r\n.nav-item {\r\n  display: flex; align-items: center; gap: 11px; width: 100%; padding: 10px 12px;\r\n  border: 0; border-radius: 9px; background: transparent; color: var(--text-2);\r\n  font-size: 14px; text-align: left; transition: .16s ease;\r\n}\r\n.nav-item svg { width: 17px; height: 17px; opacity: .8; }\r\n.nav-item:hover { background: var(--panel-2); color: var(--text); }\r\n.nav-item.active { background: var(--green-dim); color: var(--green); font-weight: 600; }\r\n.nav-item.active svg { opacity: 1; }\r\n.nav-item.subtle { color: var(--muted); }\r\n.sidebar-bottom { border-top: 1px solid var(--border-soft); padding-top: 12px; }\r\n.status-line { display: flex; align-items: center; gap: 8px; padding: 8px 12px; color: var(--muted); font-size: 12.5px; }\r\n.pulse-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--green); box-shadow: 0 0 0 4px var(--green-dim); animation: pulse 2.4s infinite; }\r\n@keyframes pulse { 50% { box-shadow: 0 0 0 7px rgba(74,222,128,0); } }\r\n\r\n.main { min-width: 0; }\r\n.topbar {\r\n  position: sticky; top: 0; z-index: 15; height: 68px; display: flex; align-items: center;\r\n  justify-content: space-between; gap: 16px; padding: 0 28px;\r\n  border-bottom: 1px solid var(--border-soft); background: rgba(10,13,19,.86); backdrop-filter: blur(18px);\r\n}\r\n.topbar-left, .topbar-right { display: flex; align-items: center; gap: 12px; }\r\n.breadcrumb { color: var(--muted); font-size: 14px; }\r\n.breadcrumb span { margin: 0 8px; color: #4a5464; }\r\n.breadcrumb strong { color: var(--text); font-weight: 600; }\r\n.search-box {\r\n  display: flex; align-items: center; gap: 8px; width: min(300px, 30vw); height: 36px;\r\n  padding: 0 10px; border: 1px solid var(--border); border-radius: 9px; background: var(--panel);\r\n  transition: border-color .15s;\r\n}\r\n.search-box:focus-within { border-color: rgba(74,222,128,.5); }\r\n.search-box svg { width: 15px; height: 15px; color: var(--muted); }\r\n.search-box input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; color: var(--text); font-size: 13px; }\r\n.search-box input::placeholder { color: #626d7e; }\r\n.icon-btn {\r\n  width: 36px; height: 36px; display: grid; place-items: center;\r\n  border: 1px solid var(--border); border-radius: 9px; background: var(--panel); color: var(--text-2);\r\n  transition: .15s;\r\n}\r\n.icon-btn:hover { color: var(--text); border-color: #354055; background: var(--panel-2); }\r\n.icon-btn svg { width: 16px; height: 16px; }\r\n.menu-btn { display: none; }\r\n\r\n.btn {\r\n  display: inline-flex; align-items: center; justify-content: center; gap: 7px;\r\n  height: 36px; padding: 0 14px; border: 1px solid transparent; border-radius: 9px;\r\n  font-size: 13px; font-weight: 600; text-decoration: none; transition: .15s;\r\n  white-space: nowrap;\r\n}\r\n.btn svg { width: 15px; height: 15px; }\r\n.btn-primary { background: linear-gradient(145deg, var(--green), var(--green-2)); color: #06210f; box-shadow: 0 4px 16px var(--green-dim); }\r\n.btn-primary:hover { filter: brightness(1.08); transform: translateY(-1px); }\r\n.btn-ghost { background: var(--panel); border-color: var(--border); color: var(--text-2); }\r\n.btn-ghost:hover { color: var(--text); border-color: #3a4559; }\r\n.btn-danger { background: var(--red-dim); border-color: rgba(251,113,133,.32); color: var(--red); }\r\n.btn-danger:hover { background: rgba(251,113,133,.2); }\r\n.btn-block { width: 100%; height: 42px; margin-top: 18px; }\r\n\r\n.content { padding: 28px; max-width: 1600px; margin: 0 auto; }\r\n.view { display: none; animation: fade .24s ease; }\r\n.view.active { display: block; }\r\n@keyframes fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }\r\n\r\n.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 22px; }\r\n.page-head h2 { margin: 0 0 4px; font-size: 22px; letter-spacing: -.5px; }\r\n.page-head p { margin: 0; font-size: 13px; }\r\n.today-label { color: var(--muted); font-size: 13px; padding-bottom: 4px; }\r\n.count-badge { padding: 6px 12px; border: 1px solid var(--border); border-radius: 20px; background: var(--panel); color: var(--text-2); font-size: 12.5px; }\r\n\r\n/* ---------- 概览 ---------- */\r\n.stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 14px; margin-bottom: 18px; }\r\n.stat-card {\r\n  position: relative; overflow: hidden; padding: 18px 20px; border: 1px solid var(--border);\r\n  border-radius: var(--radius); background: linear-gradient(155deg, var(--panel-2), var(--panel));\r\n}\r\n.stat-card { cursor: pointer; user-select: none; }\r\n.stat-card:hover { border-color: #354055; transform: translateY(-2px); transition: .16s ease; }\r\n.stat-card.active { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent), 0 10px 28px rgba(0,0,0,.2); }\r\n.stat-card::before { content: ''; position: absolute; inset: 0 0 auto; height: 2px; background: var(--accent); opacity: .85; }\r\n.stat-card::after {\r\n  content: ''; position: absolute; right: -34px; top: -34px; width: 110px; height: 110px;\r\n  border-radius: 50%; background: var(--accent); opacity: .07;\r\n}\r\n.stat-top { display: flex; align-items: center; justify-content: space-between; color: var(--muted); font-size: 13px; }\r\n.stat-top svg { width: 17px; height: 17px; color: var(--accent); }\r\n.stat-value { margin-top: 12px; font-size: 30px; font-weight: 700; letter-spacing: -1px; line-height: 1; }\r\n.stat-value small { margin-left: 6px; font-size: 13px; font-weight: 500; color: var(--muted); letter-spacing: 0; }\r\n.stat-sub { margin-top: 8px; font-size: 12.5px; color: var(--muted); }\r\n.panel-grid { display: grid; grid-template-columns: 1.3fr 1fr; gap: 14px; }\r\n.panel { border: 1px solid var(--border); border-radius: var(--radius); background: var(--panel); padding: 18px 20px; }\r\n.panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }\r\n.panel-head h3 { margin: 0; font-size: 15px; font-weight: 650; }\r\n.link-btn { border: 0; background: transparent; color: var(--green); font-size: 12.5px; }\r\n.link-btn:hover { text-decoration: underline; }\r\n.compact-list { display: flex; flex-direction: column; }\r\n.compact-item { display: flex; align-items: center; gap: 10px; padding: 11px 0; border-top: 1px solid var(--border-soft); font-size: 13px; }\r\n.compact-item:first-child { border-top: 0; }\r\n.compact-item .name { flex: 1; font-weight: 600; }\r\n.compact-item .date { color: var(--muted); font-variant-numeric: tabular-nums; }\r\n.dns-chart { display: flex; flex-direction: column; gap: 13px; padding-top: 4px; }\r\n.dns-row { display: grid; grid-template-columns: 96px 1fr 28px; align-items: center; gap: 10px; font-size: 13px; }\r\n.dns-bar { height: 7px; border-radius: 5px; background: var(--panel-3); overflow: hidden; }\r\n.dns-bar span { display: block; height: 100%; border-radius: 5px; background: linear-gradient(90deg, var(--blue), var(--cyan)); }\r\n.dns-row .num { color: var(--muted); text-align: right; font-variant-numeric: tabular-nums; }\r\n.tip-panel { display: flex; gap: 14px; align-items: center; margin-top: 14px; }\r\n.tip-panel h3 { margin: 0 0 3px; font-size: 14px; }\r\n.tip-panel p { margin: 0; font-size: 13px; }\r\n.tip-icon { width: 36px; height: 36px; flex: none; display: grid; place-items: center; border-radius: 10px; background: var(--purple-dim); color: var(--purple); font-size: 18px; }\r\n\r\n/* ---------- 列表 ---------- */\r\n.toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }\r\n.tabs { display: flex; gap: 4px; padding: 4px; border: 1px solid var(--border); border-radius: 10px; background: var(--panel); }\r\n.tab { padding: 6px 13px; border: 0; border-radius: 7px; background: transparent; color: var(--muted); font-size: 13px; transition: .15s; }\r\n.tab:hover { color: var(--text); }\r\n.tab.active { background: var(--panel-3); color: var(--text); font-weight: 600; box-shadow: 0 2px 8px rgba(0,0,0,.25); }\r\n.toolbar-right { display: flex; gap: 8px; }\r\n.select {\r\n  height: 34px; padding: 0 30px 0 11px; border: 1px solid var(--border); border-radius: 9px;\r\n  background: var(--panel) url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237e8a9d' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\") no-repeat right 10px center;\r\n  color: var(--text-2); font-size: 13px; outline: 0; appearance: none;\r\n}\r\n.select:focus { border-color: rgba(74,222,128,.5); }\r\n\r\n.list-shell { border: 1px solid var(--border); border-radius: var(--radius); background: var(--panel); overflow: hidden; }\r\n/* 表头与数据行必须共用同一组轨道：前四列按比例、末列固定宽度，\r\n   否则表头「操作」两字很窄、行内三个按钮很宽，两套 grid 各自计算会导致整列错位。 */\r\n.list-header, .domain-row {\r\n  display: grid;\r\n  grid-template-columns: minmax(0, 1fr) 164px 148px 170px 218px;\r\n  align-items: center; gap: 14px; padding: 0 20px;\r\n}\r\n.list-header > *, .domain-row > * { min-width: 0; }\r\n.list-header { height: 40px; background: rgba(255,255,255,.018); border-bottom: 1px solid var(--border); color: #6c7789; font-size: 11.5px; font-weight: 700; letter-spacing: .8px; text-transform: uppercase; }\r\n.domain-row { min-height: 82px; padding-top: 13px; padding-bottom: 13px; border-bottom: 1px solid var(--border-soft); transition: background .15s; }\r\n.domain-row:last-child { border-bottom: 0; }\r\n.domain-row:hover { background: rgba(255,255,255,.022); }\r\n.domain-main { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }\r\n.status-dot { width: 8px; height: 8px; margin-top: 7px; border-radius: 50%; flex: none; background: var(--green); box-shadow: 0 0 0 3px var(--green-dim); }\r\n.status-dot.warn { background: var(--amber); box-shadow: 0 0 0 3px var(--amber-dim); }\r\n.status-dot.off { background: #64748b; box-shadow: 0 0 0 3px rgba(100,116,139,.15); }\r\n.row-index { margin-top: 5px; color: #586476; font-size: 12.5px; font-variant-numeric: tabular-nums; min-width: 20px; }\r\n.domain-info { min-width: 0; }\r\n.domain-name { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\r\n.domain-name strong { font-size: 15px; font-weight: 650; letter-spacing: -.1px; word-break: break-all; }\r\n.pill { display: inline-flex; align-items: center; height: 20px; padding: 0 8px; border-radius: 6px; font-size: 11.5px; font-weight: 600; white-space: nowrap; }\r\n.pill-gray { background: var(--panel-3); color: var(--text-2); }\r\n.pill-green { background: var(--green-dim); color: var(--green); }\r\n.pill-amber { background: var(--amber-dim); color: var(--amber); }\r\n.pill-red { background: var(--red-dim); color: var(--red); }\r\n.pill-purple { background: var(--purple-dim); color: var(--purple); }\r\n.domain-sub { margin-top: 5px; color: var(--muted); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.domain-sub .label { color: #667184; }\r\n.provider { display: flex; flex-direction: column; gap: 5px; font-size: 13px; min-width: 0; }\r\n.provider .dns { display: flex; align-items: center; gap: 6px; color: var(--text-2); overflow: hidden; white-space: nowrap; }\r\n.dns-icon { width: 17px; height: 17px; display: grid; place-items: center; border-radius: 5px; background: var(--blue-dim); color: var(--blue); font-size: 11px; font-weight: 700; flex: none; }\r\n.registrar { color: var(--muted); font-size: 12.5px; text-decoration: none; display: inline-flex; align-items: center; gap: 4px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.registrar:hover { color: var(--green); }\r\n.registrar svg { width: 11px; height: 11px; }\r\n.date-cell { display: flex; flex-direction: column; gap: 5px; }\r\n.date-main { font-size: 13px; font-variant-numeric: tabular-nums; color: var(--text); }\r\n.date-sub { display: flex; align-items: center; gap: 6px; color: var(--muted); font-size: 12.5px; }\r\n.days { font-size: 11.5px; font-weight: 700; padding: 1px 7px; border-radius: 10px; }\r\n.days.good { background: var(--green-dim); color: var(--green); }\r\n.days.warn { background: var(--amber-dim); color: var(--amber); }\r\n.days.bad { background: var(--red-dim); color: var(--red); }\r\n.row-actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }\r\n.action-btn {\r\n  height: 30px; padding: 0 10px; border: 1px solid var(--border); border-radius: 7px;\r\n  background: transparent; color: var(--text-2); font-size: 12.5px; white-space: nowrap; transition: .15s;\r\n}\r\n.action-btn:hover { border-color: #3a4559; color: var(--text); background: var(--panel-2); }\r\n.action-btn.renew:hover { border-color: rgba(74,222,128,.45); color: var(--green); background: var(--green-dim); }\r\n.action-btn.delete { color: var(--red); border-color: transparent; }\r\n.action-btn.delete:hover { border-color: rgba(251,113,133,.35); background: var(--red-dim); color: var(--red); }\r\n.empty { padding: 54px 20px; text-align: center; color: var(--muted); font-size: 14px; }\r\n.empty strong { display: block; color: var(--text); font-size: 16px; margin-bottom: 6px; }\r\n\r\n/* ---------- 证书 ---------- */\r\n.cert-list { display: flex; flex-direction: column; gap: 10px; }\r\n.cert-card {\r\n  display: grid; grid-template-columns: minmax(180px,1fr) minmax(220px,1.1fr) 100px;\r\n  align-items: center; gap: 18px; padding: 16px 18px;\r\n  border: 1px solid var(--border); border-radius: 12px; background: var(--panel);\r\n}\r\n.cert-name { display: flex; align-items: center; gap: 8px; font-weight: 650; font-size: 14px; min-width: 0; }\r\n.cert-name-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.cert-name .pill { flex: none; }\r\n.cert-date { margin-top: 4px; color: var(--muted); font-size: 12.5px; font-variant-numeric: tabular-nums; }\r\n.cert-track { height: 7px; border-radius: 6px; background: var(--panel-3); overflow: hidden; }\r\n.cert-track span { display: block; height: 100%; border-radius: 6px; }\r\n.cert-meta { display: flex; justify-content: space-between; margin-top: 6px; color: var(--muted); font-size: 11.5px; }\r\n.cert-right { text-align: right; }\r\n\r\n/* ---------- 导出 ---------- */\r\n.export-panel { max-width: 620px; text-align: center; padding: 46px 32px; }\r\n.export-icon { width: 52px; height: 52px; margin: 0 auto 16px; display: grid; place-items: center; border-radius: 15px; background: var(--green-dim); color: var(--green); }\r\n.export-icon svg { width: 24px; height: 24px; }\r\n.export-panel h3 { margin: 0 0 8px; font-size: 17px; }\r\n.export-panel p { margin: 0 auto 22px; font-size: 13px; max-width: 380px; }\r\n.export-actions { display: flex; justify-content: center; gap: 10px; }\r\n\r\n/* ---------- 弹窗 / 提示 ---------- */\r\n.overlay { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; padding: 20px; background: rgba(4,7,12,.72); backdrop-filter: blur(6px); animation: fade .16s ease; }\r\n.modal { width: min(720px, 100%); max-height: min(88vh, 900px); overflow: auto; border: 1px solid var(--border); border-radius: 18px; background: var(--panel); box-shadow: var(--shadow); }\r\n.modal.small { width: min(420px, 100%); }\r\n.modal-head { position: sticky; top: 0; z-index: 2; display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid var(--border); background: var(--panel); }\r\n.modal-head h3 { margin: 0; font-size: 16px; }\r\n.modal-body { padding: 22px 24px; }\r\n.modal-foot { position: sticky; bottom: 0; z-index: 2; display: flex; justify-content: flex-end; gap: 9px; padding: 16px 24px; border-top: 1px solid var(--border); background: rgba(18,23,34,.96); backdrop-filter: blur(10px); }\r\n.close-x { width: 28px; height: 28px; display: grid; place-items: center; border: 0; border-radius: 7px; background: transparent; color: var(--muted); font-size: 18px; }\r\n.close-x:hover { background: var(--panel-2); color: var(--text); }\r\n.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }\r\n.form-item.full { grid-column: 1 / -1; }\r\n.form-item label { display: block; margin-bottom: 7px; color: var(--text-2); font-size: 12.5px; font-weight: 600; }\r\n.input, .textarea, .select-input {\r\n  width: 100%; min-height: 38px; padding: 9px 11px; border: 1px solid var(--border); border-radius: 9px;\r\n  background: var(--bg-soft); color: var(--text); font-size: 13px; outline: 0; transition: border-color .15s;\r\n}\r\n.textarea { min-height: 68px; resize: vertical; line-height: 1.6; }\r\n.input:focus, .textarea:focus, .select-input:focus { border-color: rgba(74,222,128,.55); }\r\n.input::placeholder, .textarea::placeholder { color: #5a6577; }\r\n.form-hint { margin-top: 5px; color: #626d7e; font-size: 11.5px; }\r\n.toggle-row { display: flex; align-items: center; gap: 9px; padding-top: 20px; color: var(--text-2); font-size: 13px; }\r\n.toggle-row input { accent-color: var(--green); width: 15px; height: 15px; }\r\n.confirm-text { color: var(--text-2); font-size: 14px; line-height: 1.7; }\r\n.confirm-text strong { color: var(--text); }\r\n.toast-root { position: fixed; right: 22px; bottom: 22px; z-index: 90; display: flex; flex-direction: column; gap: 9px; }\r\n.toast {\r\n  min-width: 240px; max-width: 380px; padding: 12px 15px; border: 1px solid var(--border);\r\n  border-left: 3px solid var(--green); border-radius: 10px; background: var(--panel-2);\r\n  box-shadow: var(--shadow); font-size: 13px; animation: slide .22s ease;\r\n}\r\n.toast.error { border-left-color: var(--red); }\r\n@keyframes slide { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: none; } }\r\n\r\n/* ---------- 个性化 ---------- */\r\n.user-backdrop {\r\n  position: fixed; inset: 0; z-index: -1; pointer-events: none;\r\n  background-size: cover; background-position: center; background-repeat: no-repeat;\r\n  opacity: 0; transition: opacity .4s ease;\r\n}\r\n.user-backdrop::after {\r\n  content: ''; position: absolute; inset: 0;\r\n  background: linear-gradient(180deg, rgba(10,13,19,.82), rgba(10,13,19,.94));\r\n}\r\n.user-backdrop.has-image { opacity: .55; }\r\n.profile-chip {\r\n  display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 10px;\r\n  border: 1px solid transparent; border-radius: 10px; background: transparent;\r\n  color: var(--text); text-align: left; transition: .15s;\r\n}\r\n.profile-chip:hover { background: var(--panel-2); border-color: var(--border); }\r\n.avatar {\r\n  width: 32px; height: 32px; flex: none; display: grid; place-items: center;\r\n  border-radius: 10px; background: linear-gradient(145deg, var(--green), var(--green-2));\r\n  color: #06210f; font-size: 13px; font-weight: 800; overflow: hidden;\r\n  background-size: cover; background-position: center;\r\n}\r\n.profile-meta { display: flex; flex-direction: column; flex: 1; min-width: 0; }\r\n.profile-meta strong { font-size: 13px; font-weight: 650; }\r\n.profile-meta small { color: var(--muted); font-size: 11.5px; white-space: nowrap; }\r\n.profile-chip svg { width: 15px; height: 15px; color: var(--muted); }\r\n.settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }\r\n.setting-card { padding: 15px; border: 1px solid var(--border); border-radius: 11px; background: var(--bg-soft); }\r\n.setting-card h4 { margin: 0 0 4px; font-size: 13px; }\r\n.setting-card p { margin: 0 0 12px; color: var(--muted); font-size: 12px; }\r\n.setting-preview {\r\n  height: 96px; display: grid; place-items: center; margin-bottom: 10px;\r\n  border: 1px dashed var(--border); border-radius: 9px; background: var(--panel-2);\r\n  background-size: cover; background-position: center; color: var(--muted); font-size: 12.5px; overflow: hidden;\r\n}\r\n.setting-preview.avatar-preview { height: 76px; }\r\n.setting-preview.avatar-preview .avatar { width: 58px; height: 58px; border-radius: 16px; font-size: 18px; }\r\n.setting-actions { display: flex; gap: 7px; flex-wrap: wrap; }\r\n.setting-actions .btn { height: 30px; padding: 0 10px; font-size: 12px; }\r\n.swatches { display: flex; gap: 9px; }\r\n.swatch {\r\n  width: 30px; height: 30px; border-radius: 9px; border: 2px solid transparent;\r\n  cursor: pointer; box-shadow: 0 0 0 1px rgba(255,255,255,.12);\r\n}\r\n.swatch.active { border-color: var(--text); transform: scale(1.08); }\r\n\r\n/* ---------- 自动导入 ---------- */\r\n.import-intro { margin: 0 0 16px; color: var(--text-2); font-size: 13px; line-height: 1.7; }\r\n.import-intro b { color: var(--green); font-weight: 600; }\r\n.import-search { display: flex; gap: 9px; margin-bottom: 16px; }\r\n.import-search .input { flex: 1; min-height: 42px; font-size: 14px; }\r\n.import-progress { display: flex; align-items: center; gap: 10px; padding: 16px; border: 1px dashed var(--border); border-radius: 10px; color: var(--text-2); font-size: 13px; }\r\n.spinner { width: 15px; height: 15px; border: 2px solid var(--border); border-top-color: var(--green); border-radius: 50%; animation: spin .7s linear infinite; }\r\n@keyframes spin { to { transform: rotate(360deg); } }\r\n.import-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }\r\n.result-card { padding: 14px 16px; border: 1px solid var(--border); border-radius: 11px; background: var(--bg-soft); }\r\n.result-card h4 { display: flex; align-items: center; gap: 7px; margin: 0 0 11px; font-size: 13px; font-weight: 650; }\r\n.result-card h4 .tag { padding: 2px 7px; border-radius: 5px; background: var(--green-dim); color: var(--green); font-size: 11px; font-weight: 700; letter-spacing: .5px; }\r\n.kv-row { display: flex; justify-content: space-between; gap: 12px; padding: 5px 0; border-bottom: 1px solid var(--border-soft); font-size: 12.5px; }\r\n.kv-row:last-child { border-bottom: 0; }\r\n.kv-row .k { color: var(--muted); flex: none; }\r\n.kv-row .v { color: var(--text); text-align: right; word-break: break-all; }\r\n.source-note { margin-top: 9px; padding: 8px 10px; border-radius: 7px; background: var(--amber-dim); color: var(--amber); font-size: 11.5px; line-height: 1.5; }\r\n.error-note { margin-top: 9px; padding: 8px 10px; border-radius: 7px; background: var(--red-dim); color: var(--red); font-size: 11.5px; line-height: 1.5; }\r\n.records-table { width: 100%; border-collapse: collapse; font-size: 11.5px; margin-top: 8px; }\r\n.records-table th { text-align: left; color: var(--muted); font-weight: 600; padding: 5px 4px; border-bottom: 1px solid var(--border); }\r\n.records-table td { padding: 6px 4px; border-bottom: 1px solid var(--border-soft); color: var(--text-2); word-break: break-all; }\r\n.records-table .type { color: var(--blue); font-weight: 700; }\r\n.preview-strip { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 13px 15px; border: 1px solid rgba(74,222,128,.25); border-radius: 10px; background: var(--green-dim); }\r\n.preview-strip .preview-title { color: var(--green); font-size: 12.5px; font-weight: 700; }\r\n.preview-strip .preview-item { color: var(--text-2); font-size: 12.5px; }\r\n.preview-strip input { height: 30px; width: 128px; padding: 0 8px; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-soft); color: var(--text); font-size: 12.5px; }\r\n.label-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }\r\n.mini-btn { padding: 3px 7px; border: 1px solid rgba(96,165,250,.3); border-radius: 6px; background: var(--blue-dim); color: var(--blue); font-size: 11.5px; font-weight: 600; }\r\n.mini-btn:hover { filter: brightness(1.15); }\r\n.records-hint { cursor: pointer; text-decoration: underline dotted; text-underline-offset: 3px; }\r\n.records-hint:hover { color: var(--blue); }\r\n\r\n/* ---------- 批量导入（JSON / 注册商 API） ---------- */\r\n.import-tabs { width: fit-content; margin-bottom: 16px; }\r\n.import-tabs .tab { padding: 6px 12px; }\r\n.import-file-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }\r\n.import-file-row .btn { height: 32px; font-size: 12.5px; }\r\n.import-actions { display: flex; align-items: center; gap: 10px; margin-top: 12px; flex-wrap: wrap; }\r\n.import-actions .btn { height: 34px; }\r\n.import-actions .form-hint { margin: 0; }\r\n#import-json { min-height: 150px; }\r\n.preview-summary { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 16px 0 10px; }\r\n.preview-summary .preview-title { color: var(--green); font-size: 12.5px; font-weight: 700; }\r\n.chip { padding: 2px 9px; border-radius: 20px; background: var(--panel-3); color: var(--text-2); font-size: 11.5px; font-weight: 600; }\r\n.chip.good { background: var(--green-dim); color: var(--green); }\r\n.chip.warn { background: var(--amber-dim); color: var(--amber); }\r\n.chip.bad { background: var(--red-dim); color: var(--red); }\r\n.preview-table-wrap { max-height: 320px; overflow: auto; border: 1px solid var(--border); border-radius: 10px; }\r\n.preview-table { width: 100%; border-collapse: collapse; font-size: 12.5px; min-width: 560px; }\r\n.preview-table th {\r\n  position: sticky; top: 0; z-index: 1; background: var(--panel-2); text-align: left;\r\n  padding: 8px 10px; color: var(--muted); font-size: 11.5px; font-weight: 700; letter-spacing: .5px;\r\n  border-bottom: 1px solid var(--border);\r\n}\r\n.preview-table td { padding: 7px 10px; border-bottom: 1px solid var(--border-soft); color: var(--text-2); }\r\n.preview-table td strong { color: var(--text); font-size: 13px; }\r\n.preview-table tr:last-child td { border-bottom: 0; }\r\n.preview-table td:first-child { width: 34px; }\r\n.preview-table input[type=\"checkbox\"] { accent-color: var(--green); width: 14px; height: 14px; }\r\n.import-date {\r\n  width: 126px; padding: 4px 6px; border: 1px solid var(--border); border-radius: 6px;\r\n  background: var(--bg-soft); color: var(--text); font-size: 12.5px; outline: 0;\r\n}\r\n.import-date:focus { border-color: rgba(74,222,128,.55); }\r\n.import-date.missing { border-color: rgba(251,113,133,.55); background: var(--red-dim); }\r\n.import-date.import-permanent { color: var(--green); border-color: rgba(74,222,128,.35); background: var(--green-dim); text-align: center; }\r\n.import-flag { margin-left: 6px; font-size: 11.5px; padding: 1px 6px; }\r\n.import-sync-row { padding-top: 0; margin: 14px 0 4px; }\r\n.preview-table .days { white-space: nowrap; }\r\n.form-item.is-disabled label { color: #59647a; }\r\n.form-item.is-disabled .input, .form-item.is-disabled .textarea { opacity: .45; }\r\n\r\n/* ---------- 开发者 API / 接口调试 ---------- */\r\n.panel-sub { margin: 3px 0 0; color: var(--muted); font-size: 12.5px; }\r\n.panel-sub code, .endpoint-table code, .token-empty code, .warn-strip code {\r\n  padding: 1px 5px; border-radius: 4px; background: var(--panel-3); color: var(--text-2);\r\n  font-family: \"JetBrains Mono\", \"SF Mono\", Consolas, monospace; font-size: 12px;\r\n}\r\n.token-panel { margin-bottom: 14px; }\r\n.token-list { display: flex; flex-direction: column; }\r\n.token-empty { padding: 20px 0 4px; color: var(--muted); font-size: 13px; }\r\n.token-empty b { color: var(--text-2); }\r\n.token-row { display: flex; align-items: center; gap: 14px; padding: 13px 0; border-top: 1px solid var(--border-soft); }\r\n.token-row:first-child { border-top: 0; }\r\n.token-row.revoked { opacity: .55; }\r\n.token-main { flex: 1; min-width: 0; }\r\n.token-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\r\n.token-title strong { font-size: 14px; font-weight: 650; }\r\n.token-value {\r\n  display: inline-block; margin-top: 6px; color: var(--text-2); letter-spacing: .4px;\r\n  font-family: \"JetBrains Mono\", \"SF Mono\", Consolas, monospace; font-size: 12.5px;\r\n  overflow-wrap: anywhere;\r\n}\r\n.token-meta { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 6px; color: var(--muted); font-size: 12px; }\r\n.token-actions { flex: none; }\r\n.warn-strip {\r\n  display: flex; align-items: flex-start; gap: 10px; margin-top: 14px; padding: 11px 13px;\r\n  border: 1px solid rgba(251,191,36,.28); border-radius: 10px;\r\n  background: var(--amber-dim); color: #f0d28a; font-size: 12.5px; line-height: 1.65;\r\n}\r\n.warn-strip svg { width: 15px; height: 15px; color: var(--amber); flex: none; margin-top: 1px; }\r\n.warn-strip.compact { margin-top: 16px; }\r\n.code-block {\r\n  margin: 0; padding: 14px 16px; border: 1px solid var(--border); border-radius: 11px;\r\n  background: var(--bg-soft); overflow: auto; max-height: 420px;\r\n}\r\n.code-block code {\r\n  font-family: \"JetBrains Mono\", \"SF Mono\", Consolas, monospace;\r\n  font-size: 12.5px; line-height: 1.75; color: var(--text-2); white-space: pre;\r\n}\r\n.token-reveal {\r\n  display: flex; align-items: center; gap: 10px; padding: 12px 14px;\r\n  border: 1px solid rgba(74,222,128,.3); border-radius: 10px; background: var(--green-dim);\r\n}\r\n.token-reveal code {\r\n  flex: 1; min-width: 0; color: var(--green); word-break: break-all;\r\n  font-family: \"JetBrains Mono\", \"SF Mono\", Consolas, monospace; font-size: 13px;\r\n}\r\n.endpoint-wrap { overflow-x: auto; margin-top: 4px; }\r\n.endpoint-table { width: 100%; min-width: 620px; border-collapse: collapse; font-size: 13px; }\r\n.endpoint-table th {\r\n  padding: 0 10px 8px; text-align: left; color: #6c7789;\r\n  font-size: 11.5px; font-weight: 700; letter-spacing: .7px; text-transform: uppercase;\r\n}\r\n.endpoint-table td { padding: 9px 10px; border-top: 1px solid var(--border-soft); color: var(--text-2); }\r\n.endpoint-table tr:hover td { background: rgba(255,255,255,.02); }\r\n.endpoint-table td:first-child { width: 62px; }\r\n.endpoint-table td:nth-child(2) { white-space: nowrap; }\r\n.method {\r\n  display: inline-block; margin-right: 8px; padding: 1px 6px; border-radius: 5px;\r\n  font-size: 11px; font-weight: 700; letter-spacing: .4px;\r\n}\r\n.method.get { background: var(--blue-dim); color: var(--blue); }\r\n.method.post { background: var(--purple-dim); color: var(--purple); }\r\n.method.del { background: var(--red-dim); color: var(--red); }\r\n\r\n.tester-panel { margin-bottom: 14px; }\r\n.tester-bar { display: flex; gap: 9px; }\r\n.tester-method { width: 108px; flex: none; }\r\n.tester-bar .input {\r\n  flex: 1; min-width: 0; font-family: \"JetBrains Mono\", \"SF Mono\", Consolas, monospace; font-size: 13px;\r\n}\r\n.tester-row { display: flex; align-items: center; gap: 10px; margin-top: 10px; flex-wrap: wrap; }\r\n.tester-row .select { max-width: 260px; }\r\n.tester-block { margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border-soft); }\r\n.tester-block-head {\r\n  display: flex; align-items: center; justify-content: space-between; gap: 10px;\r\n  margin-bottom: 9px; color: var(--text-2); font-size: 12.5px; font-weight: 600;\r\n}\r\n.header-rows { display: flex; flex-direction: column; gap: 7px; }\r\n.header-row { display: grid; grid-template-columns: minmax(110px,.7fr) minmax(0,1.6fr) 32px; gap: 8px; align-items: center; }\r\n.header-row .input { min-height: 34px; height: 34px; font-family: \"JetBrains Mono\", \"SF Mono\", Consolas, monospace; font-size: 13px; }\r\n.header-empty { padding: 4px 0; color: var(--muted); font-size: 12.5px; }\r\n.icon-btn.tiny { width: 32px; height: 32px; font-size: 16px; font-weight: 500; }\r\n.code-input {\r\n  min-height: 96px; font-family: \"JetBrains Mono\", \"SF Mono\", Consolas, monospace;\r\n  font-size: 13px; line-height: 1.7;\r\n}\r\n.result-panel { border-color: rgba(74,222,128,.18); }\r\n.resp-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\r\n.status-badge {\r\n  padding: 3px 9px; border-radius: 7px; font-size: 12.5px; font-weight: 700;\r\n  font-family: \"JetBrains Mono\", \"SF Mono\", Consolas, monospace;\r\n}\r\n.status-badge.ok { background: var(--green-dim); color: var(--green); }\r\n.status-badge.warn { background: var(--amber-dim); color: var(--amber); }\r\n.status-badge.bad { background: var(--red-dim); color: var(--red); }\r\n.resp-type { color: var(--muted); font-size: 12px; overflow-wrap: anywhere; }\r\n.resp-tabs { width: fit-content; margin: 12px 0 10px; }\r\n.resp-body { max-height: 460px; }\r\n.resp-headers { display: flex; flex-direction: column; }\r\n\r\n/* ---------- 响应式 ---------- */\r\n@media (max-width: 1240px) {\r\n  .stats-grid { grid-template-columns: repeat(2, 1fr); }\r\n  .panel-grid { grid-template-columns: 1fr; }\r\n  /* 中等宽度放弃「证书有效期」列，把空间让给域名列；证书仍可在「证书监控」页查看 */\r\n  .list-header, .domain-row { grid-template-columns: minmax(0, 1fr) 118px 112px 204px; gap: 10px; padding-left: 14px; padding-right: 14px; }\r\n  .cert-col, .cert-cell { display: none; }\r\n  .action-btn { padding: 0 8px; }\r\n}\r\n/* 再窄一档：列表改成卡片式，服务商 / 到期 / 证书排成一行，不再被固定列宽挤压 */\r\n@media (max-width: 1000px) {\r\n  .list-header { display: none; }\r\n  .domain-row { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; padding: 16px; }\r\n  .domain-main, .row-actions { grid-column: 1 / -1; }\r\n  .row-actions { justify-content: flex-start; }\r\n  .cert-cell { display: flex; }\r\n}\r\n\r\n@media (max-width: 860px) {\r\n  .app { grid-template-columns: 1fr; }\r\n  .sidebar { position: fixed; left: 0; top: 0; width: 244px; transform: translateX(-100%); transition: transform .22s ease; }\r\n  .sidebar.open { transform: none; }\r\n  .menu-btn { display: grid; }\r\n  .search-box { width: 190px; }\r\n  .content { padding: 20px 16px; }\r\n  .cert-card { grid-template-columns: 1fr; gap: 12px; }\r\n  .cert-right { text-align: left; }\r\n}\r\n@media (max-width: 560px) {\r\n  .topbar { padding: 0 14px; }\r\n  .breadcrumb { display: none; }\r\n  .search-box { width: 42px; padding: 0 10px; }\r\n  .search-box input, .search-box kbd { display: none; }\r\n  .stats-grid { grid-template-columns: 1fr 1fr; gap: 10px; }\r\n  .stat-value { font-size: 25px; }\r\n  .form-grid { grid-template-columns: 1fr; }\r\n  .form-item.full { grid-column: auto; }\r\n  .toolbar-right { width: 100%; }\r\n  .select { flex: 1; }\r\n  .import-grid, .settings-grid { grid-template-columns: 1fr; }\r\n  .import-search { flex-direction: column; }\r\n  .domain-row { grid-template-columns: 1fr 1fr; }\r\n  .cert-cell { grid-column: 1 / -1; }\r\n}\r\n\r\n@media (max-width: 720px) {\r\n  .token-row { flex-direction: column; align-items: flex-start; gap: 9px; }\r\n  .tester-bar { flex-wrap: wrap; }\r\n  .tester-method { width: 96px; }\r\n  .tester-bar .input { order: 3; flex: 1 0 100%; }\r\n  .header-row { grid-template-columns: 1fr 32px; }\r\n  .header-row [data-hdel] { grid-row: 1 / span 2; grid-column: 2; height: 100%; }\r\n  .endpoint-table { min-width: 540px; }\r\n}\r\n\n/* ---------- 健康检测 ---------- */\n.health-domain { margin-bottom: 14px; color: var(--muted); font-size: 13px; }\n.health-domain code { padding: 2px 7px; border-radius: 6px; background: var(--panel-3); color: var(--text); font-family: inherit; font-size: 13px; }\n.health-overall {\n  display: flex; align-items: center; justify-content: space-between; gap: 12px;\n  padding: 14px 16px; margin-bottom: 12px;\n  border: 1px solid var(--border); border-radius: 12px; background: var(--panel-2);\n}\n.health-overall-title { font-weight: 650; font-size: 14px; }\n.health-overall-sub { margin-top: 2px; color: var(--muted); font-size: 12.5px; }\n.health-list { display: flex; flex-direction: column; gap: 8px; }\n.health-row {\n  display: flex; align-items: center; gap: 12px; padding: 12px 14px;\n  border: 1px solid var(--border); border-radius: 12px; background: var(--panel-2);\n}\n.health-row svg { width: 20px; height: 20px; color: var(--muted); }\n.health-text { flex: 1; min-width: 0; }\n.health-title { font-size: 14px; font-weight: 600; }\n.health-sub { margin-top: 2px; color: var(--muted); font-size: 12.5px; word-break: break-all; }\n.health-detail { margin-top: 12px; padding: 12px 14px; border: 1px solid var(--border); border-radius: 12px; background: var(--panel-2); }\n.health-detail h4 { margin: 0 0 8px; font-size: 13px; color: var(--text-2); }\n.health-stamp { margin-top: 10px; color: var(--muted); font-size: 11.5px; text-align: right; }\n.health-pill { cursor: pointer; }\n/* 每张卡片是独立 grid，用 fr 会在各卡片里算出不同列宽，跨卡片就错位了：首列定宽、进度条吃掉剩余 */\r\n.cert-card { grid-template-columns: 240px minmax(160px, 1fr) 110px 76px; }\n.cert-actions { display: flex; justify-content: flex-end; }\r\n.health-result { margin-top: 3px; color: var(--text-2); font-size: 12.5px; word-break: break-all; }\r\n/* 注册商账号 / 密码备忘：输入框 + 显示 / 复制按钮排成一行 */\n.input-row { display: flex; align-items: center; gap: 6px; }\n.input-row .input { flex: 1; min-width: 0; }\r\n\n/* ============ 设计优化：间距 / 层次 / 交互（不改配色，只调字号、间距、形状与动效） ============ */\n\n/* ---------- 侧边导航：激活项做成圆角块 + 左侧指示条，分组间距拉开 ---------- */\n.app { grid-template-columns: 256px minmax(0, 1fr); }\n.sidebar { padding: 24px 16px 18px; }\n.brand { gap: 12px; padding: 0 12px 28px; }\n.brand-mark { width: 38px; height: 38px; border-radius: 11px; font-size: 13px; }\n.brand-name { font-size: 17px; }\n.brand-sub { font-size: 12px; margin-top: 2px; }\n.nav { gap: 4px; }\n.nav-label { padding: 22px 14px 8px; letter-spacing: 1.2px; }\n.nav-item {\n  position: relative; gap: 12px; padding: 11px 14px; border-radius: 10px;\n  font-size: 15px; transition: background .16s ease, color .16s ease, transform .12s ease;\n}\n.nav-item svg { width: 19px; height: 19px; }\n.nav-item.active { font-weight: 650; }\n.nav-item.active::before {\n  content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%);\n  width: 3px; height: 58%; border-radius: 0 3px 3px 0; background: var(--green);\n}\n.nav-item:active { transform: scale(.985); }\n.sidebar-bottom { padding-top: 14px; }\n.status-line { padding: 10px 14px; }\n\n/* ---------- 列表：行更松、按钮统一、列宽适配放大后的字号 ---------- */\n.list-header, .domain-row { grid-template-columns: minmax(0, 1fr) 172px 156px 178px 244px; }\n.list-header { height: 42px; }\n.domain-row { min-height: 88px; padding-top: 15px; padding-bottom: 15px; }\n.pill { height: 22px; padding: 0 9px; }\n.days { padding: 2px 8px; }\n.action-btn { height: 32px; padding: 0 11px; }\n.row-actions { gap: 7px; }\n.cert-card { grid-template-columns: 252px minmax(160px, 1fr) 118px 86px; padding: 18px 20px; }\n.cert-actions .action-btn { width: 100%; }\n\n/* ---------- 弹窗：关闭按钮热区放大、打开有轻微入场动效 ---------- */\n.close-x { width: 34px; height: 34px; border-radius: 9px; font-size: 20px; }\n.modal { animation: modalIn .18s ease both; }\n@keyframes modalIn { from { opacity: 0; transform: translateY(8px) scale(.985); } to { opacity: 1; transform: none; } }\n.form-item label { margin-bottom: 8px; }\n.form-hint { margin-top: 6px; line-height: 1.55; }\n.form-section {\n  grid-column: 1 / -1; margin: 4px 0 -4px; padding-bottom: 7px;\n  border-bottom: 1px solid var(--border-soft); color: var(--muted);\n  font-size: 12px; font-weight: 700; letter-spacing: 1px;\n}\n.form-section:first-child { margin-top: 0; }\n\n/* ---------- 交互反馈：键盘焦点环、按压、禁用态 ---------- */\nbutton:focus-visible, a:focus-visible, .tab:focus-visible, .nav-item:focus-visible, [tabindex]:focus-visible {\n  outline: 2px solid var(--green); outline-offset: 2px;\n}\n.btn:active, .action-btn:active, .mini-btn:active, .tab:active, .icon-btn:active, .link-btn:active { transform: translateY(1px); }\n.btn:disabled, .action-btn:disabled, .mini-btn:disabled, .icon-btn:disabled {\n  opacity: .55; cursor: not-allowed; transform: none; filter: none;\n}\n\n/* ---------- 系统开启「减少动态效果」时关掉动画 ---------- */\n@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after {\n    animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important;\n  }\n}\r\n\n/* ============ 响应式重新声明（上面的优化块在文件末尾，需把窄屏规则再放一遍） ============ */\n@media (max-width: 1240px) {\n  .list-header, .domain-row { grid-template-columns: minmax(0, 1fr) 118px 112px 224px; gap: 10px; padding-left: 14px; padding-right: 14px; }\n  .action-btn { padding: 0 8px; }\n}\n@media (max-width: 1000px) {\n  .domain-row { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; padding: 16px; }\n  .domain-main, .row-actions { grid-column: 1 / -1; }\n  .row-actions { justify-content: flex-start; }\n}\n@media (max-width: 860px) {\n  .app { grid-template-columns: 1fr; }\n  .cert-card { grid-template-columns: 1fr; gap: 12px; }\n  .cert-right { text-align: left; }\n  .cert-actions .action-btn { width: auto; }\n}\n@media (max-width: 560px) {\n  .domain-row { grid-template-columns: 1fr 1fr; }\n}\r\n\n/* ---------- 标签行：标签与右侧小按钮同基线，下方再留出与输入框的间距 ---------- */\n.label-row { margin-bottom: 8px; }\n.label-row label { margin-bottom: 0; }\n\n/* ---------- 窄屏列宽再放宽一点，放大后的字号才不会被挤 ---------- */\n@media (max-width: 1240px) {\n  .list-header, .domain-row { grid-template-columns: minmax(0, 1fr) 126px 130px 228px; }\n}\r\n\n/* ============ 分组标题主题色 + 期限分色 + 背景图铺满全屏 ============ */\n\n/* ---------- 侧边分组标题：用主题色并放大，层级更醒目 ---------- */\n.nav-label { color: var(--green); font-size: 12.5px; font-weight: 700; letter-spacing: 1.4px; opacity: .9; }\n\n/* ---------- 期限标签配色（短 → 冷色，长 → 暖色，永久有效沿用绿色） ---------- */\n.pill-blue { background: var(--blue-dim); color: var(--blue); }\n.pill-cyan { background: var(--cyan-dim); color: var(--cyan); }\n\n/* ---------- 背景图铺满整个视口：侧边栏与顶栏改成半透明磨砂，不再用不透明底色盖住图片 ---------- */\n.user-backdrop.has-image { opacity: 1; }\n.user-backdrop.has-image::after { background: linear-gradient(180deg, rgba(10,13,19,.5), rgba(10,13,19,.74)); }\nbody.has-backdrop .sidebar {\n  background: linear-gradient(180deg, rgba(10,13,19,.42), rgba(10,13,19,.6));\n  backdrop-filter: blur(22px) saturate(1.15);\n}\nbody.has-backdrop .topbar {\n  background: rgba(10,13,19,.46);\n  backdrop-filter: blur(22px) saturate(1.15);\n}\nbody.has-backdrop .sidebar-bottom { border-top-color: rgba(255,255,255,.08); }\r\n" },
  "/app.js": { type: "text/javascript; charset=utf-8", body: "/* Domain Pilot · 前端交互 */\r\n(() => {\r\n  'use strict';\r\n\r\n  const state = {\r\n    items: [],\r\n    stats: {},\r\n    q: '',\r\n    status: '',\r\n    dns: '',\r\n    sort: 'expires_asc',\r\n    expiry: 'all',\r\n    view: 'overview',\r\n    settings: { avatar: '', background: '', accent: '#4ade80' },\r\n    tokens: [],\r\n    tokensLoaded: false,\r\n    cfAccounts: [],\r\n    cfDefault: '',\r\n    proxyHeaders: [{ key: 'Accept', value: 'application/json' }],\r\n  };\r\n\r\n  const ACCENTS = {\r\n    '#4ade80': '#16a34a',\r\n    '#60a5fa': '#2563eb',\r\n    '#a78bfa': '#7c3aed',\r\n    '#fb923c': '#ea580c',\r\n    '#f472b6': '#db2777',\r\n  };\r\n\r\n  const $ = (sel) => document.querySelector(sel);\r\n  const $$ = (sel) => Array.from(document.querySelectorAll(sel));\r\n\r\n  const STATUS_PILL = {\r\n    '使用中': 'pill-green',\r\n    '待续期': 'pill-amber',\r\n    '已停用': 'pill-gray',\r\n  };\r\n\r\n  // 期限下拉里的「永久有效」在接口侧存成「长期」，与后端 PERMANENT_TERM 一致\r\n  const PERMANENT_TERM = '长期';\r\n  const PERMANENT_TERMS = new Set([PERMANENT_TERM, '永久有效']);\r\n  // 概览页「即将到期」的口径：180 天内到期的域名全部列出\r\n  const UPCOMING_DAYS = 180;\r\n\r\n  // 与服务端 expiryBucket 完全同口径：永久有效（days_left 为 null）归到「正常」。\r\n  // 之前直接写 `days_left >= 0 && days_left <= 30`，null 会被当成 0，永久域名就混进了「临到期」\r\n  function expiryBucketOf(item) {\r\n    if (item.days_left === null || item.days_left === undefined) return 'normal';\r\n    if (item.days_left < 0) return 'expired';\r\n    if (item.days_left <= 30) return 'soon';\r\n    return 'normal';\r\n  }\r\n\r\n  function esc(value) {\r\n    return String(value ?? '').replace(/[&<>\"']/g, (c) => ({\r\n      '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;',\r\n    }[c]));\r\n  }\r\n\r\n  function safeUrl(url) {\r\n    try {\r\n      const parsed = new URL(url);\r\n      return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : '#';\r\n    } catch {\r\n      return '#';\r\n    }\r\n  }\r\n\r\n  function daysBadge(days) {\r\n    if (days === null || days === undefined) return '<span class=\"date-sub\">未记录</span>';\r\n    const cls = days < 0 ? 'bad' : days <= 30 ? 'warn' : 'good';\r\n    // 2099 这类「长期」日期换算出来是两万多天，直接显示天数没有意义\r\n    const text = days > 3650 ? '长期' : days < 0 ? `已过期 ${Math.abs(days)} 天` : days === 0 ? '今天到期' : `剩 ${days} 天`;\r\n    return `<span class=\"days ${cls}\">${text}</span>`;\r\n  }\r\n\r\n  /* ------------------------------ 健康检测 ------------------------------ */\r\n\r\n  const HEALTH_OVERALL = {\r\n    ok: ['pill-green', '可用'],\r\n    warn: ['pill-amber', '需关注'],\r\n    bad: ['pill-red', '不可用'],\r\n    unknown: ['pill-gray', '未知'],\r\n  };\r\n  const HEALTH_STATE_PILL = {\r\n    online: 'pill-green', offline: 'pill-red',\r\n    ok: 'pill-green', empty: 'pill-amber', failed: 'pill-red',\r\n    valid: 'pill-green', expired: 'pill-red', none: 'pill-red', unknown: 'pill-gray',\r\n  };\r\n\r\n  // 列表 / 证书页共用的总体健康小标签，点一下看详情\r\n  function healthPill(item) {\r\n    if (!item.health) return '';\r\n    const [cls, text] = HEALTH_OVERALL[item.health.overall] || HEALTH_OVERALL.unknown;\r\n    return `<span class=\"pill ${cls} health-pill\" data-act=\"check\" data-id=\"${item.id}\" title=\"点击查看健康详情\">${text}</span>`;\r\n  }\r\n\r\n  function statePill(state) {\r\n    return `<span class=\"pill ${HEALTH_STATE_PILL[state] || 'pill-gray'}\">${esc(state || 'unknown')}</span>`;\r\n  }\r\n\r\n  function daysFromDate(date) {\r\n    const time = Date.parse(`${date}T00:00:00Z`);\r\n    return Number.isNaN(time) ? null : Math.ceil((time - Date.now()) / 86400000);\r\n  }\r\n\r\n  // Cloudflare 账号下拉：库里记的账号名可能已从 CF_API_TOKENS 里删掉，也要能显示出来\r\n  function cfAccountOptions(selected = '') {\r\n    const known = state.cfAccounts.map((item) => item.label);\r\n    const labels = [...known];\r\n    if (selected && !labels.includes(selected)) labels.unshift(selected);\r\n    if (!labels.length) return '<option value=\"\">未配置任何 Cloudflare 账号</option>';\r\n    // 已经有「默认」账号时，「不指定」和它指向同一个令牌，只留「默认」，不给两个等价选项\r\n    const hasDefault = known.includes('默认');\r\n    const effective = selected || (hasDefault ? '默认' : '');\r\n    const options = [];\r\n    if (!hasDefault) {\r\n      options.push(`<option value=\"\" ${effective ? '' : 'selected'}>不指定（用默认账号）</option>`);\r\n    }\r\n    for (const label of labels) {\r\n      const missing = !known.includes(label);\r\n      options.push(`<option value=\"${esc(label)}\" ${label === effective ? 'selected' : ''}>${esc(label)}${missing ? '（令牌未配置）' : ''}</option>`);\r\n    }\r\n    return options.join('');\r\n  }\r\n\r\n  async function loadCfAccounts() {\r\n    try {\r\n      const data = await api('/api/cf-accounts');\r\n      state.cfAccounts = data.accounts || [];\r\n      state.cfDefault = data.default || '';\r\n    } catch {\r\n      // 没配令牌不影响其它功能，下拉里给「未配置」即可\r\n      state.cfAccounts = [];\r\n      state.cfDefault = '';\r\n    }\r\n  }\r\n\r\n  function stampOf(iso) {\r\n    const date = new Date(iso);\r\n    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('zh-CN', { hour12: false });\r\n  }\r\n\r\n  // 期限按长短分色：短 → 冷色，长 → 暖色，永久有效沿用「正常」的绿色\r\n  const TERM_PILL = {\r\n    '一年期': 'pill-blue',\r\n    '两年期': 'pill-cyan',\r\n    '三年期': 'pill-green',\r\n    '五年期': 'pill-purple',\r\n    '十年期': 'pill-amber',\r\n    '99年期': 'pill-red',\r\n    '长期': 'pill-green',\r\n    '永久有效': 'pill-green',\r\n  };\r\n  const termPill = (term) => `<span class=\"pill ${TERM_PILL[term] || 'pill-gray'}\">${esc(term)}</span>`;\r\n\r\n  async function api(path, options = {}) {\r\n    const response = await fetch(path, {\r\n      credentials: 'same-origin',\r\n      ...options,\r\n      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },\r\n    });\r\n    if (response.status === 401) {\r\n      showLogin();\r\n      throw new Error('请先登录');\r\n    }\r\n    let data;\r\n    try {\r\n      data = await response.json();\r\n    } catch {\r\n      throw new Error(`服务返回异常（${response.status}）`);\r\n    }\r\n    if (!response.ok) throw new Error(data.error || `请求失败（${response.status}）`);\r\n    return data;\r\n  }\r\n\r\n  /* ------------------------------ 视图切换 ------------------------------ */\r\n\r\n  function switchView(view) {\r\n    state.view = view;\r\n    $$('.view').forEach((el) => el.classList.toggle('active', el.id === `view-${view}`));\r\n    $$('.nav-item[data-view]').forEach((el) => el.classList.toggle('active', el.dataset.view === view));\r\n    const names = {\r\n      overview: '概览', domains: '域名管理', certs: '证书监控', export: '数据导出',\r\n      devapi: '开发者 API', apitest: '接口调试',\r\n    };\r\n    $('#crumb').textContent = names[view] || view;\r\n    $('#sidebar').classList.remove('open');\r\n    if (view === 'devapi') {\r\n      renderCurlSample();\r\n      if (!state.tokensLoaded) loadTokens().catch((err) => toast(err.message, true));\r\n    }\r\n    if (view === 'apitest' && !$('#proxy-headers').childElementCount) renderHeaderRows();\r\n  }\r\n\r\n  function setExpiryFilter(value, fromCard = false) {\r\n    state.expiry = value;\r\n    const select = $('#expiry-filter');\r\n    if (select) select.value = value;\r\n    if (fromCard) {\r\n      state.q = '';\r\n      state.status = '';\r\n      state.dns = '';\r\n      $('#search-input').value = '';\r\n      $('#dns-filter').value = '';\r\n      $$('.tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.status === ''));\r\n    }\r\n    renderStats();\r\n    renderDomains();\r\n    if (fromCard) switchView('domains');\r\n  }\r\n\r\n  /* ------------------------------ 数据渲染 ------------------------------ */\r\n\r\n  function getFiltered() {\r\n    const q = state.q.trim().toLowerCase();\r\n    return state.items.filter((item) => {\r\n      if (state.status && item.status !== state.status) return false;\r\n      if (state.dns && item.dns_provider !== state.dns) return false;\r\n      if (state.expiry !== 'all' && expiryBucketOf(item) !== state.expiry) return false;\r\n      if (!q) return true;\r\n      return [item.name, item.registrar, item.dns_provider, ...item.ips, ...item.tags, item.note]\r\n        .join(' ').toLowerCase().includes(q);\r\n    }).sort((a, b) => {\r\n      if (state.sort === 'expires_desc') return b.expires_at.localeCompare(a.expires_at);\r\n      if (state.sort === 'cert_asc') return (a.cert_expires_at || '9999').localeCompare(b.cert_expires_at || '9999');\r\n      if (state.sort === 'name') return a.name.localeCompare(b.name);\r\n      return a.expires_at.localeCompare(b.expires_at);\r\n    });\r\n  }\r\n\r\n  function render() {\r\n    renderStats();\r\n    renderDomains();\r\n    renderCerts();\r\n    updateDnsFilter();\r\n  }\r\n\r\n  function renderStats() {\r\n    const s = state.stats;\r\n    const cards = [\r\n      { key: 'all', title: '全部', value: s.total || 0, sub: '点击查看所有域名', color: 'var(--blue)', icon: '<path d=\"M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01\"/>' },\r\n      { key: 'normal', title: '正常', value: s.normal || 0, sub: '剩余 30 天以上', color: 'var(--green)', icon: '<path d=\"m5 12 4 4L19 6\"/>' },\r\n      { key: 'soon', title: '临到期', value: s.soon || 0, sub: '30 天内到期', color: 'var(--amber)', icon: '<path d=\"M12 3 2.5 20h19L12 3Z\"/><path d=\"M12 9v5m0 3h.01\"/>' },\r\n      { key: 'expired', title: '已到期', value: s.expired || 0, sub: '需要立即处理', color: 'var(--red)', icon: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m8 8 8 8m0-8-8 8\"/>' },\r\n    ];\r\n    $('#stats-grid').innerHTML = cards.map((c) => `\r\n      <div class=\"stat-card ${state.expiry === c.key ? 'active' : ''}\" data-expiry=\"${c.key}\" style=\"--accent:${c.color}\" title=\"点击筛选${c.title}域名\">\r\n        <div class=\"stat-top\"><span>${c.title}</span><svg viewBox=\"0 0 24 24\">${c.icon}</svg></div>\r\n        <div class=\"stat-value\">${c.value}<small>个</small></div>\r\n        <div class=\"stat-sub\">${c.sub}</div>\r\n      </div>`).join('');\r\n\r\n    // 180 天内到期的域名全部列出（不再只取前 5 个），按剩余天数从少到多\r\n    const upcoming = state.items\r\n      .filter((i) => i.days_left !== null && i.days_left !== undefined && i.days_left >= 0 && i.days_left <= UPCOMING_DAYS)\r\n      .sort((a, b) => a.days_left - b.days_left);\r\n    $('#upcoming-count').textContent = upcoming.length ? `${UPCOMING_DAYS} 天内 ${upcoming.length} 个` : '';\r\n    $('#upcoming-list').innerHTML = upcoming.length\r\n      ? upcoming.map((i) => `\r\n          <div class=\"compact-item\">\r\n            <span class=\"status-dot ${i.days_left <= 30 ? 'warn' : ''}\" style=\"margin-top:0\"></span>\r\n            <span class=\"name\">${esc(i.name)}</span>\r\n            ${daysBadge(i.days_left)}\r\n            <span class=\"date\">${esc(i.expires_at)}</span>\r\n          </div>`).join('')\r\n      : `<div class=\"empty\">${UPCOMING_DAYS} 天内没有到期的域名</div>`;\r\n\r\n    const entries = Object.entries(state.stats.dnsMap || {}).sort((a, b) => b[1] - a[1]);\r\n    const max = Math.max(1, ...entries.map(([, n]) => n));\r\n    $('#dns-chart').innerHTML = entries.length\r\n      ? entries.slice(0, 6).map(([name, count]) => `\r\n          <div class=\"dns-row\">\r\n            <span>${esc(name)}</span>\r\n            <div class=\"dns-bar\"><span style=\"width:${Math.round((count / max) * 100)}%\"></span></div>\r\n            <span class=\"num\">${count}</span>\r\n          </div>`).join('')\r\n      : '<div class=\"empty\">暂无数据</div>';\r\n\r\n    $('#today-label').textContent = new Date().toLocaleDateString('zh-CN', {\r\n      year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',\r\n    });\r\n  }\r\n\r\n  function renderDomains() {\r\n    const items = getFiltered();\r\n    $('#list-count').textContent = `${items.length} 个域名`;\r\n    const list = $('#domain-list');\r\n    if (!items.length) {\r\n      list.innerHTML = `<div class=\"empty\"><strong>没有匹配的域名</strong>试试调整筛选条件，或新增一个域名。</div>`;\r\n      return;\r\n    }\r\n    list.innerHTML = items.map((item, index) => {\r\n      const dotClass = item.status === '已停用' ? 'off' : item.status === '待续期' ? 'warn' : '';\r\n      // 只展示前两条解析，其余折叠成「等 N 个」，避免长 IP 列表撑破列宽（完整列表在 title 里）\r\n      const ipText = item.ips.length\r\n        ? `${item.ips.slice(0, 2).join('、')}${item.ips.length > 2 ? ` 等 ${item.ips.length} 个` : ''}`\r\n        : '未记录解析';\r\n      const ipTitle = item.ips.length ? item.ips.join('、') : '未记录解析';\r\n      const recordCount = item.record_count ?? item.dns_records?.length ?? 0;\r\n      const recordHint = recordCount ? ` · <span class=\"records-hint\" data-act=\"records\" data-id=\"${item.id}\" title=\"点击查看全部解析记录\">${recordCount} 条记录</span>` : '';\r\n      const registrarLink = item.registrar_url && item.registrar_url !== '#'\r\n        ? `<a class=\"registrar\" href=\"${esc(safeUrl(item.registrar_url))}\" target=\"_blank\" rel=\"noopener\">${esc(item.registrar)}<svg viewBox=\"0 0 24 24\"><path d=\"M7 17 17 7M8 7h9v9\"/></svg></a>`\r\n        : `<span class=\"registrar\">${esc(item.registrar)}</span>`;\r\n      return `\r\n        <div class=\"domain-row\">\r\n          <div class=\"domain-main\">\r\n            <span class=\"status-dot ${dotClass}\"></span>\r\n            <span class=\"row-index\">#${index + 1}</span>\r\n            <div class=\"domain-info\">\r\n              <div class=\"domain-name\">\r\n                <strong>${esc(item.name)}</strong>\r\n                <span class=\"pill ${STATUS_PILL[item.status] || 'pill-gray'}\">${esc(item.status)}</span>\r\n                ${termPill(item.term)}\r\n                ${item.cf_account ? `<span class=\"pill pill-purple\" title=\"Cloudflare 账号\">CF · ${esc(item.cf_account)}</span>` : ''}\r\n              </div>\r\n              <div class=\"domain-sub\" title=\"${esc(ipTitle)}\"><span class=\"label\">域名解析：</span>${esc(ipText)}${recordHint}</div>\r\n            </div>\r\n          </div>\r\n          <div class=\"provider\">\r\n            <span class=\"dns\"><span class=\"dns-icon\">${esc((item.dns_provider || '?').slice(0, 1).toUpperCase())}</span>${esc(item.dns_provider)}</span>\r\n            ${registrarLink}\r\n          </div>\r\n          <div class=\"date-cell\">\r\n            <span class=\"date-main\">${item.permanent ? '永久有效' : esc(item.expires_at)}</span>\r\n            <span class=\"date-sub\">${item.permanent ? '<span class=\"days good\">永久</span>' : daysBadge(item.days_left)}</span>\r\n          </div>\r\n          <div class=\"date-cell cert-cell\">\r\n            <span class=\"date-main\">${item.cert_expires_at ? esc(item.cert_expires_at) : '—'}</span>\r\n            <span class=\"date-sub\"><span class=\"label\">证书</span>${daysBadge(item.cert_days_left)}${healthPill(item)}</span>\r\n          </div>\r\n          <div class=\"row-actions\">\r\n            <button class=\"action-btn\" data-act=\"check\" data-id=\"${item.id}\" title=\"检测 HTTP / DNS / 证书\">检测</button>\r\n            <button class=\"action-btn renew\" data-act=\"renew\" data-id=\"${item.id}\">已续期</button>\r\n            <button class=\"action-btn\" data-act=\"edit\" data-id=\"${item.id}\">编辑</button>\r\n            <button class=\"action-btn delete\" data-act=\"delete\" data-id=\"${item.id}\">删除</button>\r\n          </div>\r\n        </div>`;\r\n    }).join('');\r\n  }\r\n\r\n  function renderCerts() {\r\n    const items = state.items\r\n      .filter((i) => i.cert_expires_at)\r\n      .sort((a, b) => (a.cert_days_left ?? 99999) - (b.cert_days_left ?? 99999));\r\n    const container = $('#cert-list');\r\n    if (!items.length) {\r\n      container.innerHTML = '<div class=\"list-shell\"><div class=\"empty\"><strong>暂无证书记录</strong>在域名编辑页填写证书有效期，或点右上角「全部检测」自动获取。</div></div>';\r\n      return;\r\n    }\r\n    container.innerHTML = items.map((i) => {\r\n      const days = i.cert_days_left ?? 0;\r\n      const color = days < 0 ? 'var(--red)' : days <= 30 ? 'var(--red)' : days <= 60 ? 'var(--amber)' : 'var(--green)';\r\n      const width = Math.max(2, Math.min(100, Math.round((days / 365) * 100)));\r\n      return `\r\n        <div class=\"cert-card\">\r\n          <div>\r\n            <div class=\"cert-name\"><span class=\"cert-name-text\">${esc(i.name)}</span>${healthPill(i)}</div>\r\n            <div class=\"cert-date\"> expires · ${esc(i.cert_expires_at)}</div>\r\n          </div>\r\n          <div>\r\n            <div class=\"cert-track\"><span style=\"width:${width}%;background:${color}\"></span></div>\r\n            <div class=\"cert-meta\"><span>证书有效期进度</span><span>${days < 0 ? '已过期' : `剩余 ${days} 天`}</span></div>\r\n          </div>\r\n          <div class=\"cert-right\">${daysBadge(days)}</div>\r\n          <div class=\"cert-actions\"><button class=\"action-btn\" data-act=\"check\" data-id=\"${i.id}\">检测</button></div>\r\n        </div>`;\r\n    }).join('');\r\n  }\r\n\r\n  function updateDnsFilter() {\r\n    const current = state.dns;\r\n    const providers = [...new Set(state.items.map((i) => i.dns_provider))].sort();\r\n    $('#dns-filter').innerHTML = '<option value=\"\">全部 DNS</option>' + providers\r\n      .map((p) => `<option value=\"${esc(p)}\" ${p === current ? 'selected' : ''}>${esc(p)}</option>`).join('');\r\n  }\r\n\r\n  /* ------------------------------ 弹窗交互 ------------------------------ */\r\n\r\n  function closeModal() {\r\n    $('#modal-root').innerHTML = '';\r\n  }\r\n\r\n  function openModal(html) {\r\n    $('#modal-root').innerHTML = `<div class=\"overlay\" data-overlay>${html}</div>`;\r\n    const overlay = $('#modal-root .overlay');\r\n    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) closeModal(); });\r\n    $$('.close-x').forEach((btn) => btn.addEventListener('click', closeModal));\r\n  }\r\n\r\n  async function openEditor(id) {\r\n    // 账号下拉要等 /api/cf-accounts 回来才有内容，失败也继续（显示「未配置」）\r\n    await loadCfAccounts();\r\n    const item = state.items.find((i) => i.id === id);\r\n    const v = (key) => esc(item?.[key] ?? '');\r\n    // 永久有效的域名在期限下拉里直接显示「永久有效」，与列表页的展示保持一致\r\n    const isPermanent = Boolean(item?.permanent);\r\n    const term = isPermanent ? PERMANENT_TERM : (item?.term || '一年期');\r\n    const status = item?.status || '使用中';\r\n    const termOptions = ['一年期', '两年期', '三年期', '五年期', '十年期', '99年期'];\r\n    if (!termOptions.includes(term) && !PERMANENT_TERMS.has(term)) termOptions.push(term); // 兼容导入的非常规期限\r\n    // value 来自库里存的 term，必须转义，否则一个 `\"><img onerror=...>` 的期限就是存储型 XSS\r\n    const option = (value) => `<option value=\"${esc(value)}\" ${value === term ? 'selected' : ''}>${esc(value)}</option>`;\r\n    const permanentOption = `<option value=\"${PERMANENT_TERM}\" ${isPermanent ? 'selected' : ''}>永久有效</option>`;\r\n    const statusOption = (value) => `<option value=\"${esc(value)}\" ${value === status ? 'selected' : ''}>${esc(value)}</option>`;\r\n    let fetched = null;\r\n    openModal(`\r\n      <div class=\"modal\">\r\n        <div class=\"modal-head\">\r\n          <h3>${item ? `编辑 · ${esc(item.name)}` : '新增域名'}</h3>\r\n          <button class=\"close-x\" aria-label=\"关闭\">×</button>\r\n        </div>\r\n        <form id=\"domain-form\">\r\n          <div class=\"modal-body\">\r\n            <div class=\"form-grid\">\r\n              <div class=\"form-section\">基础信息</div>\r\n              <div class=\"form-item\">\r\n                <div class=\"label-row\">\r\n                  <label for=\"f-name\">域名 *</label>\r\n                  <button type=\"button\" class=\"mini-btn\" id=\"fetch-remote\">拉取注册信息</button>\r\n                </div>\r\n                <input id=\"f-name\" class=\"input\" name=\"name\" value=\"${v('name')}\" placeholder=\"example.com\" required>\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"f-term\">注册期限</label>\r\n                <select id=\"f-term\" class=\"select-input\" name=\"term\">${termOptions.map(option).join('')}${permanentOption}</select>\r\n                <div id=\"f-term-hint\" class=\"form-hint\"></div>\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"f-status\">状态</label>\r\n                <select id=\"f-status\" class=\"select-input\" name=\"status\">${['使用中', '待续期', '已停用'].map(statusOption).join('')}</select>\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"f-expires\">域名到期日</label>\r\n                <input id=\"f-expires\" class=\"input\" type=\"date\" name=\"expires_at\" value=\"${item?.permanent ? '' : v('expires_at')}\" ${item?.permanent ? '' : 'required'}>\r\n                <label class=\"toggle-row\"><input id=\"f-permanent\" type=\"checkbox\" name=\"never_expires\" ${item?.permanent ? 'checked' : ''}> 永久有效（不参与到期倒计时）</label>\r\n              </div>\r\n\r\n              <div class=\"form-section\">注册商与解析</div>\r\n              <div class=\"form-item\">\r\n                <label for=\"f-registrar\">注册商</label>\r\n                <input id=\"f-registrar\" class=\"input\" name=\"registrar\" value=\"${v('registrar')}\" placeholder=\"NIC.ICA\">\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"f-registrar-url\">注册商管理链接</label>\r\n                <input id=\"f-registrar-url\" class=\"input\" name=\"registrar_url\" value=\"${v('registrar_url')}\" placeholder=\"https://…\">\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"f-registrar-account\">注册商账号</label>\r\n                <input id=\"f-registrar-account\" class=\"input\" name=\"registrar_account\" value=\"\" autocomplete=\"off\" placeholder=\"备忘用，如邮箱 / 用户名\">\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"f-registrar-password\">注册商密码</label>\r\n                <div class=\"input-row\">\r\n                  <input id=\"f-registrar-password\" class=\"input\" type=\"password\" name=\"registrar_password\" value=\"\" autocomplete=\"new-password\" placeholder=\"备忘用\">\r\n                  <button type=\"button\" class=\"mini-btn\" id=\"f-pwd-toggle\">显示</button>\r\n                  <button type=\"button\" class=\"mini-btn\" id=\"f-pwd-copy\">复制</button>\r\n                </div>\r\n                <div class=\"form-hint\">明文保存，只有登录后在这里可见；列表、导出与开发者 API 都不会带这两项。</div>\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"f-dns\">DNS 服务商</label>\r\n                <input id=\"f-dns\" class=\"input\" name=\"dns_provider\" value=\"${v('dns_provider') || 'Cloudflare'}\" placeholder=\"Cloudflare\">\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"f-cf-account\">Cloudflare 账号</label>\r\n                <select id=\"f-cf-account\" class=\"select-input\" name=\"cf_account\">${cfAccountOptions(item?.cf_account || '')}</select>\r\n                <div class=\"form-hint\">同步解析、证书检测与写入解析都用这个账号的令牌。</div>\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"f-cert\">证书到期日</label>\r\n                <input id=\"f-cert\" class=\"input\" type=\"date\" name=\"cert_expires_at\" value=\"${v('cert_expires_at')}\">\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"f-registered\">注册日期（RDAP）</label>\r\n                <input id=\"f-registered\" class=\"input\" type=\"date\" name=\"registered_at\" value=\"${v('registered_at')}\">\r\n              </div>\r\n\r\n              <div class=\"form-section\">解析与备注</div>\r\n              <div class=\"form-item full\">\r\n                <label for=\"f-ips\">解析 IP（逗号、空格或换行分隔）</label>\r\n                <textarea id=\"f-ips\" class=\"textarea\" name=\"ips\" placeholder=\"104.21.5.13, 172.67.216.99\">${(item?.ips || []).join(', ')}</textarea>\r\n              </div>\r\n              <div class=\"form-item full\">\r\n                <label for=\"f-tags\">标签（逗号分隔）</label>\r\n                <input id=\"f-tags\" class=\"input\" name=\"tags\" value=\"${(item?.tags || []).join(', ')}\" placeholder=\"主力, API\">\r\n              </div>\r\n              <div class=\"form-item full\">\r\n                <label for=\"f-note\">备注</label>\r\n                <textarea id=\"f-note\" class=\"textarea\" name=\"note\" placeholder=\"可选\">${v('note')}</textarea>\r\n              </div>\r\n              <div class=\"form-item full\">\r\n                <label class=\"toggle-row\"><input type=\"checkbox\" name=\"auto_renew\" ${item?.auto_renew ? 'checked' : ''}> 标记为自动续期</label>\r\n              </div>\r\n            </div>\r\n          </div>\r\n          <div class=\"modal-foot\">\r\n            <button type=\"button\" class=\"btn btn-ghost\" data-close>取消</button>\r\n            <button type=\"submit\" class=\"btn btn-primary\">${item ? '保存修改' : '创建域名'}</button>\r\n          </div>\r\n        </form>\r\n      </div>`);\r\n    $('[data-close]').addEventListener('click', closeModal);\r\n\r\n    // 注册商账号 / 密码是凭据备忘，列表接口不带，编辑时单独取一次\r\n    if (item) {\r\n      api(`/api/domains/${item.id}/credentials`).then((data) => {\r\n        const account = $('#f-registrar-account');\r\n        const password = $('#f-registrar-password');\r\n        // 请求回来之前用户可能已经自己填了，别覆盖\r\n        if (account && !account.value) account.value = data.registrar_account || '';\r\n        if (password && !password.value) password.value = data.registrar_password || '';\r\n      }).catch(() => {});\r\n    }\r\n    $('#f-pwd-toggle').addEventListener('click', () => {\r\n      const input = $('#f-registrar-password');\r\n      const hidden = input.type === 'password';\r\n      input.type = hidden ? 'text' : 'password';\r\n      $('#f-pwd-toggle').textContent = hidden ? '隐藏' : '显示';\r\n    });\r\n    $('#f-pwd-copy').addEventListener('click', async () => {\r\n      const value = $('#f-registrar-password').value;\r\n      if (!value) return toast('密码为空', true);\r\n      try {\r\n        await navigator.clipboard.writeText(value);\r\n        toast('密码已复制');\r\n      } catch {\r\n        toast('复制失败，请点「显示」后手动选中复制', true);\r\n      }\r\n    });\r\n\r\n    // 「永久有效」下拉项与勾选框是同一个状态的两处入口，改哪边另一边都要跟上\r\n    const permanentBox = $('#f-permanent');\r\n    const termSelect = $('#f-term');\r\n    const expiresInput = $('#f-expires');\r\n    const termHint = $('#f-term-hint');\r\n    const syncPermanent = (on) => {\r\n      permanentBox.checked = on;\r\n      expiresInput.disabled = on;\r\n      expiresInput.required = !on;\r\n      if (on) expiresInput.value = '';\r\n      termHint.textContent = on\r\n        ? '永久有效：不参与到期倒计时，到期日按哨兵日期存库。'\r\n        : termSelect.value === '99年期'\r\n          ? '99 年期：续期时按 99 年顺延。到期日若晚于 2099 年，列表会按「永久有效」显示、不参与倒计时。'\r\n          : '';\r\n    };\r\n    permanentBox.addEventListener('change', () => syncPermanent(permanentBox.checked));\r\n    termSelect.addEventListener('change', () => syncPermanent(PERMANENT_TERMS.has(termSelect.value)));\r\n    syncPermanent(isPermanent);\r\n\r\n    $('#fetch-remote').addEventListener('click', async () => {\r\n      const domain = $('#f-name').value.trim();\r\n      if (!domain) return toast('请先填写域名', true);\r\n      const button = $('#fetch-remote');\r\n      button.textContent = '查询中…';\r\n      button.disabled = true;\r\n      try {\r\n        const result = await api('/api/import/lookup', { method: 'POST', body: JSON.stringify({ domain }) });\r\n        const s = result.suggestion;\r\n        fetched = s;\r\n        if (s.registrar) $('#f-registrar').value = s.registrar;\r\n        if (s.registrar_url) $('#f-registrar-url').value = s.registrar_url;\r\n        if (s.expires_at) $('#f-expires').value = s.expires_at;\r\n        if (s.registered_at) $('#f-registered').value = s.registered_at;\r\n        if (s.ips?.length) $('#f-ips').value = s.ips.join(', ');\r\n        toast(`已拉取 ${s.dns_records?.length || 0} 条解析记录，保存后生效`);\r\n      } catch (err) {\r\n        toast(err.message, true);\r\n      } finally {\r\n        button.textContent = '拉取注册信息';\r\n        button.disabled = false;\r\n      }\r\n    });\r\n\r\n    $('#domain-form').addEventListener('submit', async (e) => {\r\n      e.preventDefault();\r\n      const form = new FormData(e.target);\r\n      const payload = Object.fromEntries(form.entries());\r\n      payload.auto_renew = form.has('auto_renew');\r\n      payload.never_expires = form.has('never_expires');\r\n      if (fetched) {\r\n        payload.dns_records = fetched.dns_records || [];\r\n        payload.rdap_status = fetched.rdap_status || '';\r\n        payload.last_synced_at = fetched.last_synced_at || '';\r\n      }\r\n      try {\r\n        if (item) await api(`/api/domains/${item.id}`, { method: 'PATCH', body: JSON.stringify(payload) });\r\n        else await api('/api/domains', { method: 'POST', body: JSON.stringify(payload) });\r\n        closeModal();\r\n        toast(item ? '域名信息已更新' : '域名已添加');\r\n        await load();\r\n      } catch (err) {\r\n        toast(err.message, true);\r\n      }\r\n    });\r\n  }\r\n\r\n  function recordsTable(records) {\r\n    if (!records?.length) return '<div class=\"source-note\">暂无解析记录。可在导入弹窗选择腾讯云 DNSPod / 阿里云 DNS API，或使用公共 DNS-over-HTTPS。</div>';\r\n    return `\r\n      <table class=\"records-table\">\r\n        <thead><tr><th>类型</th><th>名称</th><th>内容</th><th>TTL</th></tr></thead>\r\n        <tbody>${records.map((r) => `\r\n          <tr><td class=\"type\">${esc(r.type)}</td><td>${esc(r.name)}</td><td>${esc(r.content)}</td><td>${esc(r.ttl || '自动')}</td></tr>\r\n        `).join('')}</tbody>\r\n      </table>`;\r\n  }\r\n\r\n  function daysUntil(dateStr) {\r\n    if (!dateStr) return null;\r\n    const target = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`).getTime();\r\n    if (Number.isNaN(target)) return null;\r\n    const today = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z').getTime();\r\n    return Math.round((target - today) / 86400000);\r\n  }\r\n\r\n  async function openImportModal() {\r\n    await loadCfAccounts();\r\n    let draft = null;\r\n    let importDraft = null;\r\n    let currentMode = 'single';\r\n    const importTag = { json: 'JSON 导入', api: 'API 导入' };\r\n\r\n    openModal(`\r\n      <div class=\"modal\">\r\n        <div class=\"modal-head\">\r\n          <h3>导入域名</h3>\r\n          <button class=\"close-x\" aria-label=\"关闭\">×</button>\r\n        </div>\r\n        <div class=\"modal-body\">\r\n          <div id=\"import-mode-tabs\" class=\"tabs import-tabs\">\r\n            <button class=\"tab active\" data-import-mode=\"single\">单个域名（RDAP）</button>\r\n            <button class=\"tab\" data-import-mode=\"json\">JSON 清单</button>\r\n            <button class=\"tab\" data-import-mode=\"api\">注册商 API</button>\r\n          </div>\r\n\r\n          <!-- 模式一：单个域名 -->\r\n          <div data-mode-panel=\"single\">\r\n            <p class=\"import-intro\">\r\n              输入域名后，系统通过 <b>RDAP</b> 读取注册商、注册日期、到期日期与域名状态；\r\n              解析记录可选 Cloudflare / 腾讯云 DNSPod / 阿里云 DNS 官方 API，或公共 DNS-over-HTTPS。查询结果先预览，确认后才写入。\r\n            </p>\r\n            <div class=\"form-item\" style=\"margin-bottom:12px\">\r\n              <label for=\"import-provider\">解析数据源</label>\r\n              <select id=\"import-provider\" class=\"select-input\">\r\n                <option value=\"auto\">自动选择（推荐）</option>\r\n                <option value=\"cloudflare\">Cloudflare API</option>\r\n                <option value=\"dnspod\">腾讯云 DNSPod API</option>\r\n                <option value=\"aliyun\">阿里云 DNS API</option>\r\n                <option value=\"doh\">公共 DNS-over-HTTPS</option>\r\n              </select>\r\n              <div class=\"form-hint\">自动模式按 Cloudflare → DNSPod → 阿里云 → 公共 DNS 的顺序尝试，未配置的凭证会自动跳过。</div>\r\n            </div>\r\n            <div class=\"import-search\">\r\n              <input id=\"import-domain\" class=\"input\" placeholder=\"例如 example.com\" autocomplete=\"off\">\r\n              <button id=\"import-query\" class=\"btn btn-primary\">查询</button>\r\n            </div>\r\n            <div id=\"import-progress\" class=\"import-progress hidden\"><span class=\"spinner\"></span> 正在查询注册信息与解析记录…</div>\r\n            <div id=\"import-result\"></div>\r\n          </div>\r\n\r\n          <!-- 模式二：JSON 清单 -->\r\n          <div data-mode-panel=\"json\" class=\"hidden\">\r\n            <p class=\"import-intro\">\r\n              粘贴 JSON 或选择备份文件。既支持本平台导出的数组（<code>name / expires_at / registrar</code>），\r\n              也支持 <code>domain / registrationDate / expirationDate / system / renewalPeriod</code> 这类备份格式，导入前先预览。\r\n            </p>\r\n            <div class=\"import-file-row\">\r\n              <label class=\"btn btn-ghost\">选择 JSON 文件<input id=\"import-file\" type=\"file\" accept=\".json,application/json\" hidden></label>\r\n              <span id=\"import-file-name\" class=\"form-hint\">未选择文件</span>\r\n            </div>\r\n            <textarea id=\"import-json\" class=\"textarea code-input\" spellcheck=\"false\" placeholder='[{\"domain\":\"example.com\",\"registrationDate\":\"2026-06-01\",\"expirationDate\":\"2027-06-01\",\"system\":\"Cloudflare\",\"renewalPeriod\":\"1 year\"}]'></textarea>\r\n            <div class=\"import-actions\">\r\n              <button id=\"import-json-parse\" class=\"btn btn-primary\">解析并预览</button>\r\n              <span class=\"form-hint\">单次最多 500 条，同名域名会用最新数据覆盖旧记录。</span>\r\n            </div>\r\n          </div>\r\n\r\n          <!-- 模式三：注册商 API -->\r\n          <div data-mode-panel=\"api\" class=\"hidden\">\r\n            <p class=\"import-intro\">\r\n              直接调用注册商 / DNS 服务商的开放接口，把域名清单拉进来。填地址与鉴权头，\r\n              用「列表路径」定位返回里的数组，用字段映射对上域名与日期；取不到到期日的行可以在这里手动补。\r\n            </p>\r\n            <div class=\"form-grid\">\r\n              <div class=\"form-item\">\r\n                <label for=\"api-source\">接口来源</label>\r\n                <select id=\"api-source\" class=\"select-input\">\r\n                  <option value=\"custom\">自定义接口（任意网站）</option>\r\n                  <option value=\"cloudflare\">Cloudflare Zones API</option>\r\n                </select>\r\n                <div class=\"form-hint\">Cloudflare 走所选账号的令牌，地址与请求头会自动忽略。</div>\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"api-account\">Cloudflare 账号</label>\r\n                <select id=\"api-account\" class=\"select-input\">${cfAccountOptions(state.cfDefault)}</select>\r\n                <div class=\"form-hint\">导入的域名会记下这个账号，之后同步解析与证书检测都用它的令牌。</div>\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"api-method\">请求方法</label>\r\n                <select id=\"api-method\" class=\"select-input\"><option>GET</option><option>POST</option></select>\r\n              </div>\r\n              <div class=\"form-item full\">\r\n                <label for=\"api-url\">接口地址</label>\r\n                <input id=\"api-url\" class=\"input\" placeholder=\"https://api.example.com/v1/domains\" autocomplete=\"off\">\r\n              </div>\r\n              <div class=\"form-item full\">\r\n                <label for=\"api-headers\">请求头（每行 Key: Value）</label>\r\n                <textarea id=\"api-headers\" class=\"textarea code-input\" spellcheck=\"false\" placeholder=\"Authorization: Bearer xxxxxx\"></textarea>\r\n              </div>\r\n              <div class=\"form-item full\">\r\n                <label for=\"api-body\">请求体（POST / PUT 时使用）</label>\r\n                <textarea id=\"api-body\" class=\"textarea code-input\" spellcheck=\"false\" placeholder='{\"page\":1,\"size\":50}'></textarea>\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"api-list-path\">列表路径</label>\r\n                <input id=\"api-list-path\" class=\"input\" placeholder=\"result / data / data.list\">\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"api-map-name\">域名字段</label>\r\n                <input id=\"api-map-name\" class=\"input\" placeholder=\"name / DomainName\">\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"api-map-expires\">到期日字段</label>\r\n                <input id=\"api-map-expires\" class=\"input\" placeholder=\"expirationDate\">\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"api-map-registered\">注册日字段</label>\r\n                <input id=\"api-map-registered\" class=\"input\" placeholder=\"registrationDate\">\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"api-map-registrar\">注册商字段</label>\r\n                <input id=\"api-map-registrar\" class=\"input\" placeholder=\"registrar / system\">\r\n              </div>\r\n              <div class=\"form-item\">\r\n                <label for=\"api-map-dns\">DNS 服务商字段</label>\r\n                <input id=\"api-map-dns\" class=\"input\" placeholder=\"dns_provider\">\r\n              </div>\r\n            </div>\r\n            <div class=\"import-actions\">\r\n              <button id=\"api-fetch\" class=\"btn btn-primary\">拉取并预览</button>\r\n              <button id=\"api-self\" class=\"btn btn-ghost\" type=\"button\">填入本平台 API 示例</button>\r\n            </div>\r\n          </div>\r\n\r\n          <label class=\"toggle-row import-sync-row\"><input id=\"import-sync\" type=\"checkbox\" checked> 导入完成后自动拉取解析记录（分批执行，可随时取消）</label>\r\n          <div id=\"import-preview\"></div>\r\n        </div>\r\n        <div class=\"modal-foot\">\r\n          <button class=\"btn btn-ghost\" data-close>取消</button>\r\n          <button id=\"import-save\" class=\"btn btn-primary hidden\">保存为域名</button>\r\n          <button id=\"import-apply\" class=\"btn btn-primary hidden\">导入</button>\r\n        </div>\r\n      </div>`);\r\n    $('[data-close]').addEventListener('click', closeModal);\r\n\r\n    /* ---- 模式切换 ---- */\r\n    const setMode = (mode) => {\r\n      currentMode = mode;\r\n      $$('#import-mode-tabs .tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.importMode === mode));\r\n      $$('[data-mode-panel]').forEach((panel) => panel.classList.toggle('hidden', panel.dataset.modePanel !== mode));\r\n      const matches = Boolean(importDraft && importDraft.mode === mode);\r\n      $('#import-preview').innerHTML = '';\r\n      if (matches) {\r\n        renderImportPreview(importDraft.payload, importDraft.label);\r\n        scrollToPreview();\r\n      }\r\n      $('#import-save').classList.toggle('hidden', mode !== 'single' || !draft);\r\n      $('#import-apply').classList.toggle('hidden', mode === 'single' || !matches);\r\n    };\r\n    $('#import-mode-tabs').addEventListener('click', (e) => {\r\n      const tab = e.target.closest('.tab');\r\n      if (tab) setMode(tab.dataset.importMode);\r\n    });\r\n\r\n    /* ---- 模式一：RDAP ---- */\r\n    const runLookup = async () => {\r\n      const domain = $('#import-domain').value.trim();\r\n      if (!domain) return toast('请输入域名', true);\r\n      draft = null;\r\n      $('#import-save').classList.add('hidden');\r\n      $('#import-result').innerHTML = '';\r\n      $('#import-progress').classList.remove('hidden');\r\n      try {\r\n        const result = await api('/api/import/lookup', {\r\n          method: 'POST',\r\n          body: JSON.stringify({ domain, provider: $('#import-provider').value }),\r\n        });\r\n        draft = result.suggestion;\r\n        const reg = result.registration;\r\n        const dns = result.dns;\r\n        const s = result.suggestion;\r\n        const sourceLabels = {\r\n          'Cloudflare API': 'CLOUDFLARE',\r\n          'DNSPod API': 'DNSPOD',\r\n          '阿里云 DNS API': 'ALIYUN',\r\n          'DNS-over-HTTPS': 'PUBLIC DNS',\r\n        };\r\n        const sourceLabel = sourceLabels[dns.source] || 'DNS';\r\n        const row = (k, v) => v ? `<div class=\"kv-row\"><span class=\"k\">${k}</span><span class=\"v\">${esc(v)}</span></div>` : '';\r\n        $('#import-result').innerHTML = `\r\n          <div class=\"import-grid\">\r\n            <div class=\"result-card\">\r\n              <h4>注册信息 <span class=\"tag\">RDAP</span></h4>\r\n              ${reg.error ? `<div class=\"error-note\">${esc(reg.error)}</div>` : `\r\n                ${row('注册商', reg.registrar)}\r\n                ${row('注册日期', reg.registration)}\r\n                ${row('到期日期', reg.expiration)}\r\n                ${row('域名状态', (reg.status || []).slice(0, 3).join('、'))}\r\n                ${row('NS 服务器', (reg.nameservers || []).slice(0, 3).join('、'))}\r\n              `}\r\n            </div>\r\n            <div class=\"result-card\">\r\n              <h4>解析记录 <span class=\"tag\">${esc(sourceLabel)}</span></h4>\r\n              ${dns.error ? `<div class=\"error-note\">${esc(dns.error)}</div>` : ''}\r\n              ${dns.note ? `<div class=\"source-note\">${esc(dns.note)}</div>` : ''}\r\n              ${recordsTable(dns.records)}\r\n            </div>\r\n          </div>\r\n          <div class=\"preview-strip\">\r\n            <span class=\"preview-title\">将写入</span>\r\n            <span class=\"preview-item\">${esc(s.name)}</span>\r\n            <span class=\"preview-item\">${esc(s.registrar || '注册商待补')}</span>\r\n            <span class=\"preview-item\">${s.dns_records.length} 条记录</span>\r\n            <label class=\"preview-item\">到期日\r\n              <input id=\"import-expires\" type=\"date\" value=\"${esc(s.expires_at)}\">\r\n            </label>\r\n          </div>\r\n          ${s.expires_at ? '' : '<div class=\"error-note\">RDAP 未返回到期日期，请手动填写后再保存。</div>'}\r\n        `;\r\n        $('#import-save').classList.remove('hidden');\r\n      } catch (err) {\r\n        $('#import-result').innerHTML = `<div class=\"error-note\">${esc(err.message)}</div>`;\r\n        toast(err.message, true);\r\n      } finally {\r\n        $('#import-progress').classList.add('hidden');\r\n      }\r\n    };\r\n\r\n    $('#import-query').addEventListener('click', runLookup);\r\n    $('#import-domain').addEventListener('keydown', (e) => { if (e.key === 'Enter') runLookup(); });\r\n\r\n    $('#import-save').addEventListener('click', async () => {\r\n      if (!draft) return;\r\n      const expires = $('#import-expires')?.value;\r\n      if (!expires) return toast('请填写域名到期日期', true);\r\n      const payload = { ...draft, expires_at: expires };\r\n      const existing = state.items.find((i) => i.name === draft.name);\r\n      try {\r\n        if (existing) {\r\n          await api(`/api/domains/${existing.id}`, { method: 'PATCH', body: JSON.stringify(payload) });\r\n        } else {\r\n          await api('/api/domains', { method: 'POST', body: JSON.stringify(payload) });\r\n        }\r\n        toast(existing ? '已更新域名信息' : '域名已导入');\r\n        closeModal();\r\n        await load();\r\n      } catch (err) {\r\n        toast(err.message, true);\r\n      }\r\n    });\r\n\r\n    /* ---- 模式二：JSON ---- */\r\n    $('#import-file').addEventListener('change', async (e) => {\r\n      const file = e.target.files?.[0];\r\n      if (!file) return;\r\n      if (file.size > 2 * 1024 * 1024) {\r\n        toast('文件超过 2 MB，请分批导入', true);\r\n        return;\r\n      }\r\n      try {\r\n        $('#import-json').value = await file.text();\r\n        $('#import-file-name').textContent = `${file.name} · ${(file.size / 1024).toFixed(1)} KB`;\r\n        toast('文件已读取，点「解析并预览」');\r\n      } catch (err) {\r\n        toast(`读取失败：${err.message}`, true);\r\n      }\r\n    });\r\n\r\n    const parseJsonImport = async () => {\r\n      const text = $('#import-json').value.trim();\r\n      if (!text) return toast('请粘贴 JSON 或选择文件', true);\r\n      $('#import-preview').innerHTML = '<div class=\"import-progress\"><span class=\"spinner\"></span> 正在解析…</div>';\r\n      try {\r\n        const result = await api('/api/import/json', { method: 'POST', body: JSON.stringify({ text }) });\r\n        importDraft = { mode: 'json', tag: importTag.json, label: 'JSON 清单', payload: result };\r\n        renderImportPreview(result, 'JSON 清单');\r\n        scrollToPreview();\r\n        $('#import-apply').classList.remove('hidden');\r\n      } catch (err) {\r\n        importDraft = null;\r\n        $('#import-preview').innerHTML = `<div class=\"error-note\">${esc(err.message)}</div>`;\r\n        $('#import-apply').classList.add('hidden');\r\n      }\r\n    };\r\n    $('#import-json-parse').addEventListener('click', parseJsonImport);\r\n\r\n    /* ---- 模式三：注册商 API ---- */\r\n    $('#api-source').addEventListener('change', (e) => {\r\n      const isCf = e.target.value === 'cloudflare';\r\n      ['#api-url', '#api-headers', '#api-list-path', '#api-map-name'].forEach((sel) => {\r\n        const el = $(sel);\r\n        el.disabled = isCf;\r\n        el.closest('.form-item').classList.toggle('is-disabled', isCf);\r\n      });\r\n    });\r\n\r\n    $('#api-self').addEventListener('click', () => {\r\n      $('#api-source').value = 'custom';\r\n      $('#api-method').value = 'GET';\r\n      $('#api-url').value = '/api/v1/domains';\r\n      $('#api-headers').value = 'Authorization: Bearer <你的开发者令牌>';\r\n      $('#api-list-path').value = 'data';\r\n      $('#api-map-name').value = 'name';\r\n      $('#api-map-expires').value = 'expires_at';\r\n      $('#api-map-registered').value = 'registered_at';\r\n      $('#api-map-registrar').value = 'registrar';\r\n      $('#api-map-dns').value = 'dns_provider';\r\n      toast('已填入示例，把令牌替换成真实值即可');\r\n    });\r\n\r\n    $('#api-fetch').addEventListener('click', async () => {\r\n      const source = $('#api-source').value;\r\n      if (source === 'custom' && !$('#api-url').value.trim()) return toast('请填写接口地址', true);\r\n      $('#import-preview').innerHTML = '<div class=\"import-progress\"><span class=\"spinner\"></span> 正在请求接口…</div>';\r\n      try {\r\n        const result = await api('/api/import/api', {\r\n          method: 'POST',\r\n          body: JSON.stringify({\r\n            source,\r\n            account: $('#api-account').value,\r\n            url: $('#api-url').value.trim(),\r\n            method: $('#api-method').value,\r\n            headers: $('#api-headers').value,\r\n            body: $('#api-body').value,\r\n            list_path: $('#api-list-path').value.trim(),\r\n            map: {\r\n              name: $('#api-map-name').value.trim(),\r\n              expires_at: $('#api-map-expires').value.trim(),\r\n              registered_at: $('#api-map-registered').value.trim(),\r\n              registrar: $('#api-map-registrar').value.trim(),\r\n              dns_provider: $('#api-map-dns').value.trim(),\r\n            },\r\n          }),\r\n        });\r\n        importDraft = { mode: 'api', tag: importTag.api, label: result.source_label || '接口', payload: result };\r\n        renderImportPreview(result, result.source_label || '接口');\r\n        scrollToPreview();\r\n        $('#import-apply').classList.remove('hidden');\r\n      } catch (err) {\r\n        importDraft = null;\r\n        $('#import-preview').innerHTML = `<div class=\"error-note\">${esc(err.message)}</div>`;\r\n        $('#import-apply').classList.add('hidden');\r\n      }\r\n    });\r\n\r\n    /* ---- 共用预览与导入 ---- */\r\n    // 拉取完成后把预览滚进视野，避免结果落在折叠线以下\r\n    function scrollToPreview() {\r\n      setTimeout(() => $('#import-preview').scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);\r\n    }\r\n\r\n    function renderImportPreview(payload, label) {\r\n      const items = payload.items || [];\r\n      if (!items.length) {\r\n        $('#import-preview').innerHTML = `<div class=\"error-note\">${label} 里没有可导入的有效域名。</div>`;\r\n        $('#import-apply').classList.add('hidden');\r\n        return;\r\n      }\r\n      const stats = payload.stats || {};\r\n      const existingCount = items.filter((item) => item.exists).length;\r\n      const freshCount = items.length - existingCount;\r\n      const rows = items.map((item, index) => {\r\n        const days = daysUntil(item.expires_at);\r\n        const dateCell = item.permanent\r\n          ? '<input type=\"text\" class=\"import-date import-permanent\" value=\"永久有效\" disabled>'\r\n          : `<input type=\"date\" class=\"import-date ${item.expires_at ? '' : 'missing'}\" data-import-date=\"${index}\" value=\"${esc(item.expires_at)}\">`;\r\n        const remainCell = item.permanent\r\n          ? '<span class=\"days good\">永久</span>'\r\n          : item.expires_at ? daysBadge(days) : '<span class=\"days bad\">待补日期</span>';\r\n        return `\r\n          <tr>\r\n            <td><input type=\"checkbox\" data-import-check=\"${index}\" checked></td>\r\n            <td><strong>${esc(item.name)}</strong>${item.exists ? '<span class=\"pill pill-gray import-flag\">已存在·更新</span>' : ''}</td>\r\n            <td>${termPill(item.term)}</td>\r\n            <td>${dateCell}</td>\r\n            <td>${remainCell}</td>\r\n            <td>${esc(item.registrar)}</td>\r\n            <td>${esc(item.dns_provider)}</td>\r\n          </tr>`;\r\n      }).join('');\r\n      const invalid = (payload.invalid || []).map((row) => `第 ${row.index} 条${row.name ? `（${esc(row.name)}）` : ''}：${esc(row.reason)}`).join('；');\r\n      $('#import-preview').innerHTML = `\r\n        <div class=\"preview-summary\">\r\n          <span class=\"preview-title\">${esc(label)}</span>\r\n          <span class=\"chip\">识别 ${payload.total || items.length} 条</span>\r\n          <span class=\"chip good\">可导入 ${items.length}</span>\r\n          ${freshCount ? `<span class=\"chip\">新增 ${freshCount}</span>` : ''}\r\n          ${existingCount ? `<span class=\"chip warn\">更新 ${existingCount}</span>` : ''}\r\n          ${stats.missing ? `<span class=\"chip warn\">缺到期日 ${stats.missing}</span>` : ''}\r\n          ${stats.soon ? `<span class=\"chip warn\">30 天内到期 ${stats.soon}</span>` : ''}\r\n          ${payload.invalid_count ? `<span class=\"chip bad\">格式无效 ${payload.invalid_count}</span>` : ''}\r\n        </div>\r\n        ${payload.note ? `<div class=\"source-note\">${esc(payload.note)}</div>` : ''}\r\n        ${payload.invalid_count ? `<div class=\"source-note\">已跳过：${invalid}${payload.invalid_count > (payload.invalid || []).length ? ' …' : ''}</div>` : ''}\r\n        <div class=\"preview-table-wrap\">\r\n          <table class=\"preview-table\">\r\n            <thead><tr><th></th><th>域名</th><th>期限</th><th>到期日</th><th>剩余</th><th>注册商</th><th>DNS</th></tr></thead>\r\n            <tbody>${rows}</tbody>\r\n          </table>\r\n        </div>\r\n        <div class=\"form-hint\">取消勾选可跳过某一行；到期日可以直接在表格里改，缺日期的行必须补齐才能导入。同名域名会用手里的最新数据覆盖旧记录。</div>`;\r\n      $('#import-apply').textContent = `导入 ${items.length} 条`;\r\n      $('#import-apply').classList.remove('hidden');\r\n    }\r\n\r\n    $('#import-preview').addEventListener('change', (e) => {\r\n      if (!importDraft) return;\r\n      const dateIndex = e.target.dataset.importDate;\r\n      if (dateIndex !== undefined) {\r\n        const index = Number(dateIndex);\r\n        importDraft.payload.items[index].expires_at = e.target.value;\r\n        e.target.classList.toggle('missing', !e.target.value);\r\n        const cell = e.target.closest('tr').children[4];\r\n        cell.innerHTML = e.target.value ? daysBadge(daysUntil(e.target.value)) : '<span class=\"days bad\">待补日期</span>';\r\n      }\r\n    });\r\n\r\n    $('#import-apply').addEventListener('click', async () => {\r\n      if (!importDraft) return;\r\n      const checks = $$('#import-preview [data-import-check]');\r\n      const chosen = importDraft.payload.items.filter((_, index) => {\r\n        const box = checks.find((item) => Number(item.dataset.importCheck) === index);\r\n        return box ? box.checked : false;\r\n      });\r\n      if (!chosen.length) return toast('请至少勾选一条', true);\r\n      const missing = chosen.filter((item) => !item.expires_at);\r\n      if (missing.length) {\r\n        return toast(`有 ${missing.length} 条缺少到期日，请补齐或取消勾选`, true);\r\n      }\r\n      const button = $('#import-apply');\r\n      button.disabled = true;\r\n      button.textContent = '导入中…';\r\n      try {\r\n        const result = await api('/api/import/json', {\r\n          method: 'POST',\r\n          body: JSON.stringify({ apply: true, items: chosen, tag: importDraft.tag }),\r\n        });\r\n        const failed = result.failed_count ? `，失败 ${result.failed_count} 条` : '';\r\n        const wantSync = $('#import-sync') ? $('#import-sync').checked : false;\r\n        toast(`导入完成：新增 ${result.inserted} 条，更新 ${result.updated} 条${failed}`);\r\n        closeModal();\r\n        await load();\r\n        if (wantSync) await syncAll({ mode: 'pending' });\r\n      } catch (err) {\r\n        toast(err.message, true);\r\n        button.disabled = false;\r\n        button.textContent = '导入';\r\n      }\r\n    });\r\n  }\r\n\r\n  async function openRecords(id) {\r\n    const item = state.items.find((i) => i.id === id);\r\n    if (!item) return;\r\n    // 列表接口不再整包带解析记录，这里按需单查\r\n    const shell = (body) => `\r\n      <div class=\"modal small\">\r\n        <div class=\"modal-head\">\r\n          <h3>${esc(item.name)} · 解析记录</h3>\r\n          <button class=\"close-x\" aria-label=\"关闭\">×</button>\r\n        </div>\r\n        <div class=\"modal-body\">${body}</div>\r\n        <div class=\"modal-foot\"><button class=\"btn btn-ghost\" data-close>关闭</button></div>\r\n      </div>`;\r\n    const show = (body) => {\r\n      openModal(shell(body));\r\n      $('[data-close]').addEventListener('click', closeModal);\r\n    };\n    show('<div class=\"import-progress\"><span class=\"spinner\"></span> 正在读取解析记录…</div>');\r\n    try {\r\n      const data = await api(`/api/domains/${id}/records`);\r\n      const note = data.last_synced_at ? `<div class=\"source-note\">最近同步：${esc(data.last_synced_at)}</div>` : '';\r\n      show(recordsTable(data.records) + note);\r\n    } catch (err) {\r\n      closeModal();\r\n      toast(err.message, true);\r\n    }\r\n  }\r\n\r\n  async function loadSettings() {\r\n    const data = await api('/api/settings');\r\n    state.settings = data;\r\n    applySettings();\r\n  }\r\n\r\n  function applySettings() {\r\n    const s = state.settings;\r\n    const root = document.documentElement;\r\n    root.style.setProperty('--green', s.accent || '#4ade80');\r\n    root.style.setProperty('--green-2', ACCENTS[s.accent] || '#16a34a');\r\n    root.style.setProperty('--green-dim', hexToRgba(s.accent || '#4ade80', .12));\r\n\r\n    const avatar = $('#avatar-preview');\r\n    if (s.avatar) {\r\n      avatar.style.backgroundImage = `url(\"${s.avatar}\")`;\r\n      avatar.textContent = '';\r\n    } else {\r\n      avatar.style.backgroundImage = '';\r\n      avatar.textContent = '管';\r\n    }\r\n    const backdrop = $('#user-backdrop');\r\n    if (s.background) {\r\n      backdrop.style.backgroundImage = `url(\"${s.background}\")`;\r\n      backdrop.classList.add('has-image');\r\n      // 背景图要铺满整个视口（含侧边导航），侧边栏与顶栏随之改成半透明磨砂\r\n      document.body.classList.add('has-backdrop');\r\n    } else {\r\n      backdrop.style.backgroundImage = '';\r\n      backdrop.classList.remove('has-image');\r\n      document.body.classList.remove('has-backdrop');\r\n    }\r\n  }\r\n\r\n  function hexToRgba(hex, alpha) {\r\n    const value = hex.replace('#', '');\r\n    const num = parseInt(value, 16);\r\n    return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;\r\n  }\r\n\r\n  function readImage(file, maxSize, quality, allowPng = true) {\r\n    return new Promise((resolve, reject) => {\r\n      const reader = new FileReader();\r\n      reader.onerror = () => reject(new Error('图片读取失败'));\r\n      reader.onload = () => {\r\n        const image = new Image();\r\n        image.onerror = () => reject(new Error('图片解析失败'));\r\n        image.onload = () => {\r\n          const scale = Math.min(1, maxSize / Math.max(image.width, image.height));\r\n          const width = Math.max(1, Math.round(image.width * scale));\r\n          const height = Math.max(1, Math.round(image.height * scale));\r\n          const canvas = document.createElement('canvas');\r\n          canvas.width = width;\r\n          canvas.height = height;\r\n          canvas.getContext('2d').drawImage(image, 0, 0, width, height);\r\n          const keepPng = allowPng && file.type === 'image/png';\r\n          resolve(canvas.toDataURL(keepPng ? 'image/png' : 'image/jpeg', quality));\r\n        };\r\n        image.src = reader.result;\r\n      };\r\n      reader.readAsDataURL(file);\r\n    });\r\n  }\r\n\r\n  // D1 单值上限约 2 MB：PNG 壁纸常常超限，自动降级为 JPEG 再试一次\r\n  async function pickImage(file, maxSize, quality) {\r\n    let url = await readImage(file, maxSize, quality);\r\n    if (url.length > 1_800_000) {\r\n      url = await readImage(file, Math.round(maxSize * 0.8), 0.78, false);\r\n    }\r\n    if (url.length > 2_000_000) throw new Error('图片仍然过大，请换一张尺寸更小的图片');\r\n    return url;\r\n  }\r\n\r\n  function paintSettingPreview(selector, url, placeholder) {\r\n    const box = $(selector);\r\n    if (url) {\r\n      box.style.backgroundImage = `url(\"${url}\")`;\r\n      box.textContent = '';\r\n    } else {\r\n      box.style.backgroundImage = '';\r\n      box.textContent = placeholder;\r\n    }\r\n  }\r\n\r\n  function openSettings() {\r\n    const draft = { ...state.settings };\r\n    openModal(`\r\n      <div class=\"modal\">\r\n        <div class=\"modal-head\">\r\n          <h3>个性化设置</h3>\r\n          <button class=\"close-x\" aria-label=\"关闭\">×</button>\r\n        </div>\r\n        <div class=\"modal-body\">\r\n          <p class=\"import-intro\">图片会在浏览器里压缩后再保存，头像最长边 320px、背景最长边 1600px，单张上限约 1.5 MB。设置保存在 D1，换设备登录也会同步。</p>\r\n          <div class=\"settings-grid\">\r\n            <div class=\"setting-card\">\r\n              <h4>用户头像</h4>\r\n              <p>显示在左下角管理员信息处</p>\r\n              <div id=\"avatar-box\" class=\"setting-preview avatar-preview\"></div>\r\n              <div class=\"setting-actions\">\r\n                <label class=\"btn btn-ghost\">选择图片<input id=\"avatar-file\" type=\"file\" accept=\"image/png,image/jpeg,image/webp\" hidden></label>\r\n                <button id=\"avatar-clear\" class=\"btn btn-danger\">移除</button>\r\n              </div>\r\n            </div>\r\n            <div class=\"setting-card\">\r\n              <h4>背景图片</h4>\r\n              <p>作为整站背景，自动叠加暗色遮罩保证可读性</p>\r\n              <div id=\"background-box\" class=\"setting-preview\"></div>\r\n              <div class=\"setting-actions\">\r\n                <label class=\"btn btn-ghost\">选择图片<input id=\"background-file\" type=\"file\" accept=\"image/png,image/jpeg,image/webp\" hidden></label>\r\n                <button id=\"background-clear\" class=\"btn btn-danger\">移除</button>\r\n              </div>\r\n            </div>\r\n          </div>\r\n          <div class=\"setting-card\" style=\"margin-top:14px\">\r\n            <h4>主题色</h4>\r\n            <p>影响主按钮、状态灯和强调色</p>\r\n            <div id=\"swatches\" class=\"swatches\">\r\n              ${Object.keys(ACCENTS).map((color) => `\r\n                <button class=\"swatch ${color === draft.accent ? 'active' : ''}\" data-color=\"${color}\" style=\"background:${color}\" title=\"${color}\"></button>\r\n              `).join('')}\r\n            </div>\r\n          </div>\r\n        </div>\r\n        <div class=\"modal-foot\">\r\n          <button class=\"btn btn-ghost\" data-close>取消</button>\r\n          <button id=\"settings-save\" class=\"btn btn-primary\">保存设置</button>\r\n        </div>\r\n      </div>`);\r\n\r\n    $('[data-close]').addEventListener('click', closeModal);\r\n    paintSettingPreview('#avatar-box', draft.avatar, '当前未设置头像');\r\n    paintSettingPreview('#background-box', draft.background, '当前未设置背景图');\r\n\r\n    $('#avatar-file').addEventListener('change', async (e) => {\r\n      const file = e.target.files?.[0];\r\n      if (!file) return;\r\n      try {\r\n        draft.avatar = await pickImage(file, 320, .88);\r\n        paintSettingPreview('#avatar-box', draft.avatar, '');\r\n      } catch (err) { toast(err.message, true); }\r\n    });\r\n    $('#background-file').addEventListener('change', async (e) => {\r\n      const file = e.target.files?.[0];\r\n      if (!file) return;\r\n      try {\r\n        draft.background = await pickImage(file, 1600, .82);\r\n        paintSettingPreview('#background-box', draft.background, '');\r\n      } catch (err) { toast(err.message, true); }\r\n    });\r\n    $('#avatar-clear').addEventListener('click', () => {\r\n      draft.avatar = '';\r\n      paintSettingPreview('#avatar-box', '', '当前未设置头像');\r\n    });\r\n    $('#background-clear').addEventListener('click', () => {\r\n      draft.background = '';\r\n      paintSettingPreview('#background-box', '', '当前未设置背景图');\r\n    });\r\n    $('#swatches').addEventListener('click', (e) => {\r\n      const button = e.target.closest('[data-color]');\r\n      if (!button) return;\r\n      draft.accent = button.dataset.color;\r\n      $$('.swatch').forEach((item) => item.classList.toggle('active', item === button));\r\n    });\r\n    $('#settings-save').addEventListener('click', async () => {\r\n      try {\r\n        const result = await api('/api/settings', { method: 'POST', body: JSON.stringify(draft) });\r\n        state.settings = result.settings;\r\n        applySettings();\r\n        closeModal();\r\n        toast('个性化设置已保存');\r\n      } catch (err) {\r\n        toast(err.message, true);\r\n      }\r\n    });\r\n  }\r\n\r\n  function openConfirm(id) {\r\n    const item = state.items.find((i) => i.id === id);\r\n    if (!item) return;\r\n    openModal(`\r\n      <div class=\"modal small\">\r\n        <div class=\"modal-head\"><h3>删除域名</h3><button class=\"close-x\" aria-label=\"关闭\">×</button></div>\r\n        <div class=\"modal-body\">\r\n          <p class=\"confirm-text\">确认删除 <strong>${esc(item.name)}</strong> 吗？该操作不可撤销，域名的到期日、证书和备注都会一并移除。</p>\r\n        </div>\r\n        <div class=\"modal-foot\">\r\n          <button class=\"btn btn-ghost\" data-close>取消</button>\r\n          <button class=\"btn btn-danger\" id=\"confirm-delete\">确认删除</button>\r\n        </div>\r\n      </div>`);\r\n    $('[data-close]').addEventListener('click', closeModal);\r\n    $('#confirm-delete').addEventListener('click', async () => {\r\n      try {\r\n        await api(`/api/domains/${id}`, { method: 'DELETE' });\r\n        closeModal();\r\n        toast('域名已删除');\r\n        await load();\r\n      } catch (err) {\r\n        toast(err.message, true);\r\n      }\r\n    });\r\n  }\r\n\r\n  async function renew(id) {\r\n    const item = state.items.find((i) => i.id === id);\r\n    try {\r\n      const result = await api(`/api/domains/${id}/renew`, { method: 'POST' });\r\n      toast(`${item.name} 已续期至 ${result.expires_at}`);\r\n      await load();\r\n    } catch (err) {\r\n      toast(err.message, true);\r\n    }\r\n  }\r\n\r\n  /* ------------------------------ 开发者 API ------------------------------ */\r\n\r\n  async function loadTokens() {\r\n    const data = await api('/api/tokens');\r\n    state.tokens = data.tokens || [];\r\n    state.tokensLoaded = true;\r\n    renderTokens();\r\n  }\r\n\r\n  function renderTokens() {\r\n    const list = $('#token-list');\r\n    const active = state.tokens.filter((t) => t.active);\r\n    $('#token-count').textContent = `${active.length} 个令牌`;\r\n    $('#token-status').textContent = active.length\r\n      ? `已启用 ${active.length} 个令牌 · 每令牌每分钟最多 60 次请求`\r\n      : '当前未创建 API 令牌';\r\n\r\n    if (!state.tokens.length) {\r\n      list.innerHTML = `<div class=\"token-empty\">还没有令牌。生成后以 <code>dp_live_</code> 开头，<b>只显示一次</b>，请立即保存到密码管理器。</div>`;\r\n      return;\r\n    }\r\n    list.innerHTML = state.tokens.map((t) => `\r\n      <div class=\"token-row ${t.active ? '' : 'revoked'}\">\r\n        <div class=\"token-main\">\r\n          <div class=\"token-title\">\r\n            <strong>${esc(t.name)}</strong>\r\n            <span class=\"pill ${t.active ? 'pill-green' : 'pill-red'}\">${t.active ? '生效中' : '已撤销'}</span>\r\n            <span class=\"pill ${t.can_write ? 'pill-purple' : 'pill-gray'}\">${t.can_write ? '读写' : '只读'}</span>\r\n          </div>\r\n          <code class=\"token-value\">${esc(t.prefix)}••••••••••••</code>\r\n          <div class=\"token-meta\">\r\n            <span>创建于 ${esc(t.created_at)}</span>\r\n            <span>最近使用 ${t.last_used_at ? esc(t.last_used_at) : '从未使用'}</span>\r\n          </div>\r\n        </div>\r\n        <div class=\"token-actions\">\r\n          ${t.active ? `<button class=\"action-btn delete\" data-token-revoke=\"${t.id}\" data-token-name=\"${esc(t.name)}\">撤销</button>` : ''}\r\n        </div>\r\n      </div>`).join('');\r\n  }\r\n\r\n  function openTokenCreate() {\r\n    openModal(`\r\n      <div class=\"modal small\">\r\n        <div class=\"modal-head\">\r\n          <h3>生成 API 令牌</h3>\r\n          <button class=\"close-x\" aria-label=\"关闭\">×</button>\r\n        </div>\r\n        <form id=\"token-form\">\r\n          <div class=\"modal-body\">\r\n            <div class=\"form-item\">\r\n              <label for=\"token-name\">令牌名称</label>\r\n              <input id=\"token-name\" class=\"input\" value=\"默认令牌\" maxlength=\"40\" placeholder=\"例如 监控脚本\">\r\n              <div class=\"form-hint\">只用于在列表里区分用途，不影响权限。</div>\r\n            </div>\r\n            <div class=\"form-item\" style=\"margin-top:14px\">\r\n              <label for=\"token-scope\">权限范围</label>\r\n              <select id=\"token-scope\" class=\"select-input\">\r\n                <option value=\"read\">只读 · 查看域名与解析记录</option>\r\n                <option value=\"write\">读写 · 允许写入 / 删除解析记录</option>\r\n              </select>\r\n              <div class=\"form-hint\">读写令牌可改动 Cloudflare 上的真实解析，请谨慎分发。</div>\r\n            </div>\r\n            <div class=\"warn-strip compact\">\r\n              <svg viewBox=\"0 0 24 24\"><path d=\"M12 3 2.5 20h19L12 3Z\"/><path d=\"M12 9v5m0 3h.01\"/></svg>\r\n              <span>生成后令牌只显示一次，关闭窗口后无法再次查看。</span>\r\n            </div>\r\n          </div>\r\n          <div class=\"modal-foot\">\r\n            <button type=\"button\" class=\"btn btn-ghost\" data-close>取消</button>\r\n            <button type=\"submit\" class=\"btn btn-primary\">生成令牌</button>\r\n          </div>\r\n        </form>\r\n      </div>`);\r\n    $('[data-close]').addEventListener('click', closeModal);\r\n    $('#token-form').addEventListener('submit', async (e) => {\r\n      e.preventDefault();\r\n      const submit = e.target.querySelector('[type=\"submit\"]');\r\n      submit.disabled = true;\r\n      submit.textContent = '生成中…';\r\n      try {\r\n        const result = await api('/api/tokens', {\r\n          method: 'POST',\r\n          body: JSON.stringify({ name: $('#token-name').value.trim(), scope: $('#token-scope').value }),\r\n        });\r\n        state.tokens.unshift(result.info);\r\n        state.tokensLoaded = true;\r\n        renderTokens();\r\n        openTokenReveal(result.token, result.info);\r\n      } catch (err) {\r\n        toast(err.message, true);\r\n        submit.disabled = false;\r\n        submit.textContent = '生成令牌';\r\n      }\r\n    });\r\n  }\r\n\r\n  function openTokenReveal(token, info) {\r\n    openModal(`\r\n      <div class=\"modal small\">\r\n        <div class=\"modal-head\">\r\n          <h3>令牌已生成</h3>\r\n          <button class=\"close-x\" aria-label=\"关闭\">×</button>\r\n        </div>\r\n        <div class=\"modal-body\">\r\n          <p class=\"import-intro\">这是 <b>${esc(info.name)}</b> 的令牌。复制后请立即保存，关闭窗口后将无法再看到明文。</p>\r\n          <div class=\"token-reveal\">\r\n            <code id=\"token-plain\">${esc(token)}</code>\r\n            <button id=\"token-copy\" class=\"mini-btn\" type=\"button\">复制</button>\r\n          </div>\r\n          <div class=\"warn-strip compact\">\r\n            <svg viewBox=\"0 0 24 24\"><path d=\"M12 3 2.5 20h19L12 3Z\"/><path d=\"M12 9v5m0 3h.01\"/></svg>\r\n            <span>令牌只显示一次，请立即保存好。使用方式：<code>Authorization: Bearer &lt;令牌&gt;</code></span>\r\n          </div>\r\n        </div>\r\n        <div class=\"modal-foot\">\r\n          <button class=\"btn btn-primary\" data-close>我已保存</button>\r\n        </div>\r\n      </div>`);\r\n    $('[data-close]').addEventListener('click', closeModal);\r\n    $('#token-copy').addEventListener('click', async () => {\r\n      try {\r\n        await navigator.clipboard.writeText(token);\r\n        toast('令牌已复制');\r\n      } catch {\r\n        toast('复制失败，请手动选中复制', true);\r\n      }\r\n    });\r\n  }\r\n\r\n  function openTokenRevoke(id, name) {\r\n    openModal(`\r\n      <div class=\"modal small\">\r\n        <div class=\"modal-head\"><h3>撤销令牌</h3><button class=\"close-x\" aria-label=\"关闭\">×</button></div>\r\n        <div class=\"modal-body\">\r\n          <p class=\"confirm-text\">撤销 <strong>${esc(name)}</strong> 后，使用该令牌的脚本会立即收到 401。此操作不可恢复。</p>\r\n        </div>\r\n        <div class=\"modal-foot\">\r\n          <button class=\"btn btn-ghost\" data-close>取消</button>\r\n          <button class=\"btn btn-danger\" id=\"token-revoke-confirm\">撤销令牌</button>\r\n        </div>\r\n      </div>`);\r\n    $('[data-close]').addEventListener('click', closeModal);\r\n    $('#token-revoke-confirm').addEventListener('click', async () => {\r\n      try {\r\n        await api(`/api/tokens/${id}`, { method: 'DELETE' });\r\n        closeModal();\r\n        toast('令牌已撤销');\r\n        await loadTokens();\r\n      } catch (err) {\r\n        toast(err.message, true);\r\n      }\r\n    });\r\n  }\r\n\r\n  function renderCurlSample() {\r\n    const origin = location.origin;\r\n    const TOKEN = '<你的令牌>';\r\n    const sample = [\r\n      '# 1. 列出全部域名（默认 JSON）',\r\n      `curl -H \"Authorization: Bearer ${TOKEN}\" ${origin}/api/v1/domains`,\r\n      '',\r\n      '# 2. 只看 30 天内到期的域名',\r\n      `curl -H \"Authorization: Bearer ${TOKEN}\" \"${origin}/api/v1/domains?expiry=soon\"`,\r\n      '',\r\n      '# 3. 查询某个域名的解析记录（live=1 实时回源）',\r\n      `curl -H \"Authorization: Bearer ${TOKEN}\" \"${origin}/api/v1/domains/example.com/dns?live=1\"`,\r\n      '',\r\n      '# 4. 导出全部解析记录为 CSV',\r\n      `curl -H \"Authorization: Bearer ${TOKEN}\" \"${origin}/api/v1/records?format=csv\" -o records.csv`,\r\n      '',\r\n      '# 5. 写入一条 A 记录（需要读写令牌 + Cloudflare 托管）',\r\n      `curl -X POST -H \"Authorization: Bearer ${TOKEN}\" -H \"Content-Type: application/json\" \\\\`,\r\n      `     -d '{\"domain\":\"example.com\",\"subdomain\":\"abc\",\"type\":\"A\",\"target\":\"203.0.113.10\"}' \\\\`,\r\n      `     ${origin}/api/v1/records`,\r\n      '',\r\n      '# 6. 查看当前令牌配额',\r\n      `curl -H \"Authorization: Bearer ${TOKEN}\" ${origin}/api/v1/usage`,\r\n    ].join('\\n');\r\n    $('#curl-sample').textContent = sample;\r\n  }\r\n\r\n  /* ------------------------------ 接口调试 ------------------------------ */\r\n\r\n  const PRESETS = {\r\n    rdap: {\r\n      method: 'GET', url: 'https://rdap.org/domain/example.com',\r\n      headers: [{ key: 'Accept', value: 'application/rdap+json' }],\r\n    },\r\n    doh: {\r\n      method: 'GET', url: 'https://doh.pub/dns-query?name=example.com&type=A',\r\n      headers: [{ key: 'Accept', value: 'application/dns-json' }],\r\n    },\r\n    ipinfo: {\r\n      method: 'GET', url: 'https://ipinfo.io/8.8.8.8/json', headers: [],\r\n    },\r\n    'cf-verify': {\r\n      method: 'GET', url: 'https://api.cloudflare.com/client/v4/user/tokens/verify',\r\n      headers: [{ key: 'Authorization', value: 'Bearer <CF_API_TOKEN>' }],\r\n    },\r\n    self: {\r\n      method: 'GET', url: '/api/v1/domains',\r\n      headers: [{ key: 'Authorization', value: 'Bearer <开发者令牌>' }],\r\n    },\r\n  };\r\n\r\n  function renderHeaderRows() {\r\n    $('#proxy-headers').innerHTML = state.proxyHeaders.map((row, index) => `\r\n      <div class=\"header-row\">\r\n        <input class=\"input\" data-hkey=\"${index}\" value=\"${esc(row.key)}\" placeholder=\"Header 名称\" autocomplete=\"off\">\r\n        <input class=\"input\" data-hval=\"${index}\" value=\"${esc(row.value)}\" placeholder=\"值\" autocomplete=\"off\">\r\n        <button class=\"icon-btn tiny\" data-hdel=\"${index}\" type=\"button\" title=\"删除这一行\">×</button>\r\n      </div>`).join('') || '<div class=\"header-empty\">没有请求头，点「+ 添加」补一条。</div>';\r\n  }\r\n\r\n  function applyPreset(id) {\r\n    const preset = PRESETS[id];\r\n    if (!preset) return;\r\n    $('#proxy-method').value = preset.method;\r\n    $('#proxy-url').value = preset.url;\r\n    state.proxyHeaders = preset.headers.map((row) => ({ ...row }));\r\n    renderHeaderRows();\r\n  }\r\n\r\n  function formatSize(bytes) {\r\n    if (!bytes && bytes !== 0) return '—';\r\n    if (bytes < 1024) return `${bytes} B`;\r\n    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;\r\n    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;\r\n  }\r\n\r\n  function prettyBody(result) {\r\n    const body = result.body || '';\r\n    const looksJson = /json/i.test(result.content_type || '') || /^\\s*[[{]/.test(body);\r\n    if (!looksJson) return body || '（空响应体）';\r\n    try {\r\n      return JSON.stringify(JSON.parse(body), null, 2);\r\n    } catch {\r\n      return body;\r\n    }\r\n  }\r\n\r\n  function renderProxyResult(result) {\r\n    const box = $('#proxy-result');\r\n    box.classList.remove('hidden');\r\n    const ok = result.status >= 200 && result.status < 300;\r\n    const statusClass = ok ? 'ok' : result.status < 500 ? 'warn' : 'bad';\r\n    const headerRows = Object.entries(result.headers || {})\r\n      .map(([key, value]) => `<div class=\"kv-row\"><span class=\"k\">${esc(key)}</span><span class=\"v\">${esc(value)}</span></div>`)\r\n      .join('');\r\n    box.innerHTML = `\r\n      <div class=\"panel-head\">\r\n        <div class=\"resp-meta\">\r\n          <span class=\"status-badge ${statusClass}\">${result.status} ${esc(result.status_text || '')}</span>\r\n          <span class=\"pill pill-gray\">${result.duration_ms} ms</span>\r\n          <span class=\"pill pill-gray\">${formatSize(result.size)}</span>\r\n          ${result.truncated ? '<span class=\"pill pill-amber\">已截断</span>' : ''}\r\n          <span class=\"resp-type\">${esc(result.content_type || 'unknown')}</span>\r\n        </div>\r\n        <button id=\"proxy-copy\" class=\"link-btn\">复制响应</button>\r\n      </div>\r\n      <div class=\"tabs resp-tabs\">\r\n        <button class=\"tab active\" data-resp-tab=\"body\">响应体</button>\r\n        <button class=\"tab\" data-resp-tab=\"headers\">响应头</button>\r\n      </div>\r\n      <pre class=\"code-block resp-body\"><code>${esc(prettyBody(result))}</code></pre>\r\n      <div class=\"resp-headers hidden\">${headerRows || '<div class=\"header-empty\">没有响应头</div>'}</div>`;\r\n\r\n    box.querySelectorAll('[data-resp-tab]').forEach((tab) => {\r\n      tab.addEventListener('click', () => {\r\n        box.querySelectorAll('[data-resp-tab]').forEach((item) => item.classList.toggle('active', item === tab));\r\n        const showHeaders = tab.dataset.respTab === 'headers';\r\n        box.querySelector('.resp-body').classList.toggle('hidden', showHeaders);\r\n        box.querySelector('.resp-headers').classList.toggle('hidden', !showHeaders);\r\n      });\r\n    });\r\n    $('#proxy-copy').addEventListener('click', async () => {\r\n      try {\r\n        await navigator.clipboard.writeText(prettyBody(result));\r\n        toast('响应内容已复制');\r\n      } catch {\r\n        toast('复制失败，请手动选中复制', true);\r\n      }\r\n    });\r\n  }\r\n\r\n  async function sendProxyRequest() {\r\n    const raw = $('#proxy-url').value.trim();\r\n    if (!raw) return toast('请填写目标地址', true);\r\n    const url = raw.startsWith('/') ? location.origin + raw : raw;\r\n    const button = $('#proxy-send');\r\n    button.disabled = true;\r\n    button.textContent = '请求中…';\r\n    try {\r\n      const result = await api('/api/proxy', {\r\n        method: 'POST',\r\n        body: JSON.stringify({\r\n          method: $('#proxy-method').value,\r\n          url,\r\n          headers: state.proxyHeaders.filter((row) => row.key.trim()),\r\n          body: $('#proxy-body').value,\r\n        }),\r\n      });\r\n      renderProxyResult(result);\r\n    } catch (err) {\r\n      const box = $('#proxy-result');\r\n      box.classList.remove('hidden');\r\n      box.innerHTML = `<div class=\"panel-head\"><h3>请求未完成</h3></div><div class=\"error-note\">${esc(err.message)}</div>`;\r\n    } finally {\r\n      button.disabled = false;\r\n      button.textContent = '发送';\r\n    }\r\n  }\r\n\r\n  function toast(message, isError = false) {\r\n    const el = document.createElement('div');\r\n    el.className = `toast ${isError ? 'error' : ''}`;\r\n    el.textContent = message;\r\n    $('#toast-root').appendChild(el);\r\n    setTimeout(() => {\r\n      el.style.opacity = '0';\r\n      el.style.transform = 'translateX(12px)';\r\n      setTimeout(() => el.remove(), 220);\r\n    }, 3200);\r\n  }\r\n\r\n  /* ------------------------------ 健康检测 ------------------------------ */\r\n\r\n  // 单个域名检测：结果直接回写列表，证书到期日由后端一并回填\r\n  async function runHealth(id, button) {\r\n    const label = button ? button.textContent : '';\r\n    if (button) {\r\n      button.disabled = true;\r\n      button.textContent = '检测中…';\r\n    }\r\n    try {\r\n      const result = await api(`/api/domains/${id}/check`, { method: 'POST' });\r\n      const index = state.items.findIndex((i) => i.id === id);\r\n      if (index >= 0 && result.item) state.items[index] = withLocalDays(result.item);\r\n      render();\r\n      return result;\r\n    } finally {\r\n      if (button) {\r\n        button.disabled = false;\r\n        button.textContent = label;\r\n      }\r\n    }\r\n  }\r\n\r\n  function openHealth(id, { auto = false } = {}) {\r\n    const item = state.items.find((i) => i.id === id);\r\n    if (!item) return;\r\n    const health = item.health || null;\r\n    const [overallCls, overallText] = HEALTH_OVERALL[health?.overall] || HEALTH_OVERALL.unknown;\r\n    const http = health?.http || {};\r\n    const dns = health?.dns || {};\r\n    const ssl = health?.ssl || {};\r\n    const sslDays = ssl.valid_to ? daysFromDate(ssl.valid_to) : null;\r\n    const rows = [\r\n      {\r\n        icon: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18\"/>',\r\n        title: 'HTTP 状态',\r\n        sub: '网站的 HTTP 连接状态',\r\n        detail: http.state === 'online'\r\n          ? `${String(http.scheme || '').toUpperCase()} ${http.status} · ${http.ms}ms`\r\n          : http.state === 'offline' ? (http.error || '连接失败') : '尚未检测',\r\n        state: http.state || 'unknown',\r\n      },\r\n      {\r\n        icon: '<rect x=\"3\" y=\"4\" width=\"18\" height=\"6\" rx=\"2\"/><rect x=\"3\" y=\"14\" width=\"18\" height=\"6\" rx=\"2\"/><path d=\"M7 7h.01M7 17h.01\"/>',\r\n        title: 'DNS 状态',\r\n        sub: '域名解析状态',\r\n        detail: dns.state === 'ok'\r\n          ? `${dns.ips?.length || 0} 个 IP · ${dns.ns?.length || 0} 个 NS（${dns.endpoint || ''}）`\r\n          : dns.state === 'empty' ? '未查询到任何解析记录' : (dns.error || '尚未检测'),\r\n        state: dns.state || 'unknown',\r\n      },\r\n      {\r\n        icon: '<rect x=\"5\" y=\"11\" width=\"14\" height=\"9\" rx=\"2\"/><path d=\"M8 11V8a4 4 0 0 1 8 0v3\"/>',\r\n        title: 'SSL 证书状态',\r\n        sub: 'SSL/TLS 证书有效性',\r\n        detail: ssl.state === 'valid'\r\n          ? `${ssl.issuer || ssl.agency || '未知颁发者'} · 到期 ${ssl.valid_to}`\r\n          : (ssl.error || '尚未检测'),\r\n        state: ssl.state || 'unknown',\r\n      },\r\n    ];\r\n    // 没值的字段直接不展示，避免一屏「—」\r\n    const kv = [\r\n      ['颁发者', ssl.issuer || ssl.agency],\r\n      ['主体', ssl.subject],\r\n      ['覆盖域名', (ssl.domains || []).join('、')],\r\n      ['生效日期', ssl.valid_from],\r\n      ['到期日期', ssl.valid_to],\r\n      ['剩余天数', sslDays === null ? '' : sslDays < 0 ? `已过期 ${Math.abs(sslDays)} 天` : `${sslDays} 天`],\r\n      ['签名算法', ssl.signature],\r\n      ['指纹', ssl.fingerprint],\r\n      ['数据来源', ssl.source === 'cloudflare' ? 'Cloudflare 边缘证书' : ssl.source === 'third-party' ? '第三方证书检测接口' : ''],\r\n    ].filter(([, value]) => value)\r\n      .map(([key, value]) => `<div class=\"kv-row\"><span class=\"k\">${key}</span><span class=\"v\">${esc(String(value))}</span></div>`)\r\n      .join('');\r\n    const backfilled = ssl.valid_to && item.cert_expires_at === ssl.valid_to;\r\n\r\n    openModal(`\r\n      <div class=\"modal\">\r\n        <div class=\"modal-head\">\r\n          <h3>健康详情</h3>\r\n          <button class=\"close-x\" aria-label=\"关闭\">×</button>\r\n        </div>\r\n        <div class=\"modal-body\">\r\n          <div class=\"health-domain\">域名：<code>${esc(item.name)}</code></div>\r\n          <div class=\"health-overall\">\r\n            <div>\r\n              <div class=\"health-overall-title\">总体健康状态</div>\r\n              <div class=\"health-overall-sub\">${health ? '域名的综合健康评估' : '尚未检测，点下方按钮开始'}</div>\r\n            </div>\r\n            <span class=\"pill ${overallCls}\">${overallText}</span>\r\n          </div>\r\n          <div class=\"health-list\">\r\n            ${rows.map((row) => `\r\n              <div class=\"health-row\">\r\n                <svg viewBox=\"0 0 24 24\">${row.icon}</svg>\r\n                <div class=\"health-text\">\r\n                  <div class=\"health-title\">${row.title}</div>\r\n                  <div class=\"health-sub\">${row.sub}</div>\r\n                  <div class=\"health-result\">${esc(row.detail)}</div>\r\n                </div>\r\n                ${statePill(row.state)}\r\n              </div>`).join('')}\r\n          </div>\r\n          ${kv ? `<div class=\"health-detail\"><h4>证书详情</h4>${kv}</div>` : ''}\r\n          ${backfilled ? `<div class=\"source-note\">证书到期日已回填为 ${esc(ssl.valid_to)}，证书监控页同步更新。</div>` : ''}\r\n          ${ssl.source === 'third-party' ? '<div class=\"source-note\">证书信息来自第三方检测接口；匿名调用有每日次数限制，批量检测建议配置 SSL_CHECK_API_KEY。</div>' : ''}\r\n          <div class=\"health-stamp\">${health ? `检测时间：${esc(stampOf(health.checked_at))}` : ''}</div>\r\n        </div>\r\n        <div class=\"modal-foot\">\r\n          <button type=\"button\" class=\"btn btn-ghost\" data-close>关闭</button>\r\n          <button type=\"button\" class=\"btn btn-primary\" id=\"health-recheck\">${health ? '重新检测' : '开始检测'}</button>\r\n        </div>\r\n      </div>`);\r\n\r\n    $('[data-close]').addEventListener('click', closeModal);\r\n    const recheck = $('#health-recheck');\r\n    const run = async () => {\r\n      recheck.disabled = true;\r\n      recheck.textContent = '检测中…';\r\n      try {\r\n        await runHealth(id);\r\n        closeModal();\r\n        openHealth(id);\r\n        const [, text] = HEALTH_OVERALL[state.items.find((i) => i.id === id)?.health?.overall] || HEALTH_OVERALL.unknown;\r\n        toast(`健康检测完成：${text}`);\r\n      } catch (err) {\r\n        toast(err.message, true);\r\n        recheck.disabled = false;\r\n        recheck.textContent = '重新检测';\r\n      }\r\n    };\r\n    recheck.addEventListener('click', run);\r\n    if (auto || !health) run();\r\n  }\r\n\r\n  // 批量检测：每批 3 个域名，服务端按 id 游标翻页，前端循环直到 done\r\n  async function checkAllHealth(button) {\r\n    const label = button.textContent;\r\n    let cursor = 0;\r\n    let checked = 0;\r\n    let rounds = 0;\r\n    const failedNames = new Set();\r\n    try {\r\n      while (rounds < 400) {\r\n        rounds++;\r\n        const result = await api('/api/health/batch', {\r\n          method: 'POST',\r\n          body: JSON.stringify({ limit: 3, cursor }),\r\n        });\r\n        checked += result.checked || 0;\r\n        for (const item of result.failed || []) failedNames.add(item.name);\r\n        cursor = result.next_cursor || cursor;\r\n        button.textContent = `检测中 ${checked}…`;\r\n        if (result.done) break;\r\n      }\r\n    } catch (err) {\r\n      toast(`健康检测中断：${err.message}`, true);\r\n    } finally {\r\n      button.textContent = label;\r\n      button.disabled = false;\r\n    }\r\n    await load();\r\n    toast(`健康检测完成：${checked} 个域名${failedNames.size ? `，失败 ${failedNames.size} 个` : ''}`, failedNames.size > 0);\r\n  }\r\n\r\n  /* ------------------------------ 生命周期 ------------------------------ */\r\n\r\n  // 倒计时按本地日历算（服务端按 UTC 算，跨时区会差一天），单条响应合并进列表时用得到\r\n  function withLocalDays(item) {\r\n    if (!item) return item;\r\n    const days = (date) => {\r\n      if (!date) return null;\r\n      const target = Date.parse(`${String(date).slice(0, 10)}T00:00:00Z`);\r\n      if (Number.isNaN(target)) return null;\r\n      const now = new Date();\r\n      return Math.round((target - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);\r\n    };\r\n    return {\r\n      ...item,\r\n      days_left: item.permanent ? null : days(item.expires_at),\r\n      cert_days_left: item.cert_expires_at ? days(item.cert_expires_at) : null,\r\n    };\r\n  }\r\n\r\n  async function load() {\r\n    // tz 让服务端按本地日历算「今天」，统计卡片与列表倒计时口径一致\r\n    const tz = -new Date().getTimezoneOffset();\r\n    const data = await api(`/api/domains?tz=${tz}`);\r\n    state.items = data.items;\r\n    state.stats = data.stats;\r\n    render();\r\n  }\r\n\r\n  // 分批拉解析：每轮 4 个域名，跑完自动续下一批，避免单请求超时\r\n  async function syncAll({ mode = 'pending', button = null } = {}) {\r\n    const label = button ? button.innerHTML : '';\r\n    let cursor = 0;\r\n    let updated = 0;\r\n    let rounds = 0;\r\n    let stalled = false;\r\n    // 按域名去重：失败的行下一轮还会被再捞一次，不去重会把失败数翻倍\r\n    const failedNames = new Set();\r\n    try {\r\n      while (rounds < 60) {\r\n        rounds++;\r\n        const result = await api('/api/sync/batch', {\r\n          method: 'POST',\r\n          body: JSON.stringify({ mode, limit: 4, cursor }),\r\n        });\r\n        updated += result.updated || 0;\r\n        for (const item of result.failed || []) failedNames.add(item.name);\r\n        cursor = result.next_cursor || cursor;\r\n        if (button) button.textContent = `同步中 ${updated}…`;\r\n        // 服务端在「本轮毫无进展」时会返回 done + stalled，避免失败的域名被反复重试\r\n        if (result.done) {\r\n          stalled = Boolean(result.stalled);\r\n          break;\r\n        }\r\n      }\r\n    } catch (err) {\r\n      toast(`解析同步中断：${err.message}`, true);\r\n    } finally {\r\n      if (button) button.innerHTML = label;\r\n    }\r\n    await load();\r\n    const failedCount = failedNames.size;\r\n    let summary;\r\n    if (stalled) {\r\n      const sample = [...failedNames].slice(0, 3).join('、');\r\n      summary = `解析同步中止：${failedCount} 个域名查询失败${sample ? `（${sample}${failedCount > 3 ? ' 等' : ''}）` : ''}，已跳过`;\r\n    } else if (updated === 0 && failedCount === 0 && mode === 'pending') {\r\n      summary = '解析记录已是最新，没有待同步的域名（按住 Alt 点击可全部重拉）';\r\n    } else {\r\n      summary = `解析同步完成：更新 ${updated} 个${failedCount ? `，失败 ${failedCount} 个` : ''}`;\r\n    }\r\n    toast(summary, stalled);\r\n    return { updated, failedCount };\r\n  }\r\n\r\n  function showLogin() {\r\n    $('#app').classList.add('hidden');\r\n    $('#login-screen').classList.remove('hidden');\r\n  }\r\n\r\n  function showApp() {\r\n    $('#login-screen').classList.add('hidden');\r\n    $('#app').classList.remove('hidden');\r\n  }\r\n\r\n  async function init() {\r\n    bindEvents();\r\n    try {\r\n      const session = await api('/api/session');\r\n      if (session.authenticated) {\r\n        showApp();\r\n        await Promise.all([load(), loadSettings().catch(() => {}), loadCfAccounts()]);\r\n      } else {\r\n        showLogin();\r\n      }\r\n    } catch {\r\n      showLogin();\r\n    }\r\n  }\r\n\r\n  function bindEvents() {\r\n    $('#login-form').addEventListener('submit', async (e) => {\r\n      e.preventDefault();\r\n      const error = $('#login-error');\r\n      error.textContent = '';\r\n      try {\r\n        await api('/api/login', {\r\n          method: 'POST',\r\n          body: JSON.stringify({ password: $('#login-password').value }),\r\n        });\r\n        $('#login-password').value = '';\r\n        showApp();\r\n        // 登录后必须同时拉取个性化设置，否则头像 / 背景 / 主题色会停在默认值\r\n        await Promise.all([load(), loadSettings().catch(() => {}), loadCfAccounts()]);\r\n      } catch (err) {\r\n        error.textContent = err.message;\r\n      }\r\n    });\r\n\r\n    $('#logout-btn').addEventListener('click', async () => {\r\n      try { await api('/api/logout', { method: 'POST' }); } catch { /* 忽略 */ }\r\n      showLogin();\r\n    });\r\n\r\n    $$('[data-view]').forEach((btn) => btn.addEventListener('click', () => switchView(btn.dataset.view)));\r\n    $('#menu-btn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));\r\n\r\n    // 搜索防抖：域名多了以后每敲一个字符都重建整张列表会明显卡顿\r\n    let searchTimer = 0;\r\n    $('#search-input').addEventListener('input', (e) => {\r\n      state.q = e.target.value;\r\n      clearTimeout(searchTimer);\r\n      searchTimer = setTimeout(renderDomains, 160);\r\n    });\r\n    $('#stats-grid').addEventListener('click', (e) => {\r\n      const card = e.target.closest('[data-expiry]');\r\n      if (card) setExpiryFilter(card.dataset.expiry, true);\r\n    });\r\n    $('#expiry-filter').addEventListener('change', (e) => setExpiryFilter(e.target.value));\r\n    $('#status-tabs').addEventListener('click', (e) => {\r\n      const tab = e.target.closest('.tab');\r\n      if (!tab) return;\r\n      $$('.tab').forEach((t) => t.classList.toggle('active', t === tab));\r\n      state.status = tab.dataset.status;\r\n      renderDomains();\r\n    });\r\n    $('#dns-filter').addEventListener('change', (e) => {\r\n      state.dns = e.target.value;\r\n      renderDomains();\r\n    });\r\n    $('#sort-select').addEventListener('change', (e) => {\r\n      state.sort = e.target.value;\r\n      renderDomains();\r\n    });\r\n    $('#refresh-btn').addEventListener('click', async () => {\r\n      try { await load(); toast('数据已刷新'); } catch (err) { toast(err.message, true); }\r\n    });\r\n    $('#sync-btn').addEventListener('click', async (e) => {\r\n      const button = e.currentTarget;\r\n      button.disabled = true;\r\n      try {\r\n        await syncAll({ mode: e.altKey ? 'all' : 'pending', button });\r\n      } finally {\r\n        button.disabled = false;\r\n      }\r\n    });\r\n    $('#add-btn').addEventListener('click', () => openEditor(null));\r\n    $('#import-btn').addEventListener('click', openImportModal);\r\n    $('#profile-btn').addEventListener('click', openSettings);\r\n\r\n    $('#token-create').addEventListener('click', openTokenCreate);\r\n    $('#token-list').addEventListener('click', (e) => {\r\n      const btn = e.target.closest('[data-token-revoke]');\r\n      if (btn) openTokenRevoke(Number(btn.dataset.tokenRevoke), btn.dataset.tokenName || '');\r\n    });\r\n    $('#curl-copy').addEventListener('click', async () => {\r\n      try {\r\n        await navigator.clipboard.writeText($('#curl-sample').textContent);\r\n        toast('调用示例已复制');\r\n      } catch {\r\n        toast('复制失败，请手动选中复制', true);\r\n      }\r\n    });\r\n\r\n    $('#proxy-send').addEventListener('click', sendProxyRequest);\r\n    $('#proxy-preset').addEventListener('change', (e) => {\r\n      applyPreset(e.target.value);\r\n      e.target.value = '';\r\n    });\r\n    $('#proxy-add-header').addEventListener('click', () => {\r\n      state.proxyHeaders.push({ key: '', value: '' });\r\n      renderHeaderRows();\r\n    });\r\n    $('#proxy-headers').addEventListener('input', (e) => {\r\n      const keyIndex = e.target.dataset.hkey;\r\n      const valueIndex = e.target.dataset.hval;\r\n      if (keyIndex !== undefined) state.proxyHeaders[Number(keyIndex)].key = e.target.value;\r\n      if (valueIndex !== undefined) state.proxyHeaders[Number(valueIndex)].value = e.target.value;\r\n    });\r\n    $('#proxy-headers').addEventListener('click', (e) => {\r\n      const btn = e.target.closest('[data-hdel]');\r\n      if (!btn) return;\r\n      state.proxyHeaders.splice(Number(btn.dataset.hdel), 1);\r\n      if (!state.proxyHeaders.length) state.proxyHeaders.push({ key: '', value: '' });\r\n      renderHeaderRows();\r\n    });\r\n    $('#proxy-url').addEventListener('keydown', (e) => {\r\n      if (e.key === 'Enter') { e.preventDefault(); sendProxyRequest(); }\r\n    });\r\n    $('#proxy-body').addEventListener('keydown', (e) => {\r\n      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') sendProxyRequest();\r\n    });\r\n\r\n    $('#domain-list').addEventListener('click', (e) => {\r\n      const btn = e.target.closest('[data-act]');\r\n      if (!btn) return;\r\n      const id = Number(btn.dataset.id);\r\n      if (btn.dataset.act === 'edit') openEditor(id);\r\n      if (btn.dataset.act === 'delete') openConfirm(id);\r\n      if (btn.dataset.act === 'records') openRecords(id);\r\n      if (btn.dataset.act === 'renew') renew(id);\r\n      // 小标签点开看缓存结果，按钮点开立刻检测\r\n      if (btn.dataset.act === 'check') openHealth(id, { auto: btn.tagName === 'BUTTON' });\r\n    });\r\n\r\n    $('#cert-list').addEventListener('click', (e) => {\r\n      const btn = e.target.closest('[data-act]');\r\n      if (btn && btn.dataset.act === 'check') openHealth(Number(btn.dataset.id), { auto: btn.tagName === 'BUTTON' });\r\n    });\r\n\r\n    $('#health-all-btn').addEventListener('click', async (e) => {\r\n      const button = e.currentTarget;\r\n      button.disabled = true;\r\n      await checkAllHealth(button);\r\n    });\r\n\r\n    $('#export-json-btn').addEventListener('click', async () => {\r\n      try {\r\n        // 列表接口默认不带解析记录，备份要完整数据所以显式要一次\r\n        const data = await api('/api/domains?records=1');\r\n        await navigator.clipboard.writeText(JSON.stringify(data.items, null, 2));\r\n        toast('JSON 已复制到剪贴板');\r\n      } catch {\r\n        toast('复制失败，请使用 CSV 导出', true);\r\n      }\r\n    });\r\n\r\n    document.addEventListener('keydown', (e) => {\r\n      if (e.key === 'Escape') closeModal();\r\n      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {\r\n        e.preventDefault();\r\n        $('#search-input').focus();\r\n      }\r\n    });\r\n\r\n    document.addEventListener('click', (e) => {\r\n      if (window.innerWidth <= 860 && $('#sidebar').classList.contains('open')\r\n        && !e.target.closest('#sidebar') && !e.target.closest('#menu-btn')) {\r\n        $('#sidebar').classList.remove('open');\r\n      }\r\n    });\r\n  }\r\n\r\n  init();\r\n})();\r\n" },
};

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
  let path = decodeURIComponent(url.pathname);
  if (!path.includes('.') || path.endsWith('/')) path = path.replace(/\/+$/, '') + '/index.html';
  const file = INLINE_ASSETS[path] || INLINE_ASSETS['/index.html'];
  return new Response(file.body, {
    status: 200,
    headers: { 'Content-Type': file.type, 'Cache-Control': 'no-cache' },
  });
}
