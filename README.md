# Domain Pilot · 域名管理平台

按截图中的深色域名卡片风格扩展而成的完整管理平台，前端和 API 都跑在 **Cloudflare Workers**，数据存放在 **Cloudflare D1**。无需服务器，免费额度即可使用。

## 功能

- **自动导入**：RDAP 读取注册商、注册/到期日期、域名状态与 NS；解析记录可选 Cloudflare / 腾讯云 DNSPod / 阿里云 DNS 官方 API，其他域名自动回退公共 DNS-over-HTTPS；先预览再写入
- **覆盖式去重导入**：同名域名不再跳过，用手里的最新数据覆盖旧记录（证书日、注册日、IP、解析记录、备注为空时保留旧值，标签取并集）；同一批里重复出现的域名只入库最后一条，预览里直接标出「新增 / 已存在·更新」
- **永久有效**：新增/编辑的「注册期限」下拉可直接选「永久有效」或「99年期」；也可勾选「永久有效」复选框（两者联动）。导入时平台的 `never_expires` 或 2099 哨兵日期也会自动识别；列表显示「永久有效 / 永久」，不参与到期倒计时
- **解析同步**：导入完成后可自动分批拉取 DNS 记录（每批 4 个域名），工具栏「同步解析」可手动补齐（按住 Alt 点击 = 全部重拉），避免一次性请求超时；查询失败的域名会在本轮中止并提示，不会反复重试
- **概览**：全部 / 正常 / 临到期 / 已到期四张卡片可直接点击筛选；即将到期清单列出 **180 天内到期的全部域名**（按剩余天数升序）；DNS 服务商分布
- **域名管理**：搜索、状态/DNS/到期筛选、排序；状态灯、编号、期限、DNS、注册商、解析 IP、到期日、证书有效期。列表只回解析记录条数，明细点开时按需单查
- **操作**：新增、编辑、删除、一键续期、已有域名一键同步注册信息；解析记录明细查看
- **注册商凭据备忘**：编辑域名时可记下注册商账号与密码（明文保存，仅登录后在编辑弹窗可见，带显示/隐藏与复制按钮）。这两项**不会**出现在列表、CSV / JSON 导出和开发者 API 里
- **证书监控**：按证书到期时间排序并高亮风险
- **Cloudflare 多账号**：`CF_API_TOKENS` 里配多个账号令牌，导入时选账号，域名会记下账号名；之后同步解析、证书检测、写入解析都自动用对应账号的令牌。没配多账号时行为与以前完全一致（用 `CF_API_TOKEN`）
- **健康检测**：一键检测 HTTP 连通性、DNS 解析与 SSL 证书（颁发者 / 覆盖域名 / 生效与到期 / 指纹）；证书优先读 Cloudflare 边缘证书，账号外的域名自动回退第三方检测接口。检测到的到期日会回填到「证书到期日」，证书监控页直接复用；域名行与证书页都有「检测」按钮，证书页另有「全部检测」
- **数据导出**：CSV 下载、JSON 复制
- **个性化**：头像、背景图、5 种主题色，图片浏览器端压缩后保存到 D1
- **开发者 API**：生成 `dp_live_…` 令牌（只显示一次、只存 SHA-256 摘要），用 `Authorization: Bearer` 调用 `/api/v1/*` 读写域名与解析记录，每令牌每分钟 60 次配额
- **接口调试**：服务端代理任意 `http/https` 地址，可选预设（DoH / RDAP / ipinfo / Cloudflare / 本平台 API），查看状态码、耗时、响应头与原始返回，内网与云元数据地址被拦截
- **安全**：密码登录（同一来源 10 分钟内最多 10 次失败尝试）、HMAC 签名 Cookie（HttpOnly + Secure + SameSite）、同源校验、请求体上限、SSRF 逐跳校验、输入校验与字段长度上限

> 图文文档（浏览器直接打开）：
> - `DEPLOY-MANUAL.html` —— **完整部署手册**（推荐先看）：准备、纯面板单文件部署、命令行部署、数据库升级、密钥一览、验证清单、升级流程、运维要点、排错与回滚
> - `DEV-API-GUIDE.html` —— **开发者 API 接入指南**：令牌生命周期、端点参考、curl 示例、接口调试器用法、限流与安全说明
> - `DASHBOARD-DEPLOY.html` —— **纯 Cloudflare 面板部署路线**：Workers 和 Pages → 创建应用程序 → Hello World 起步，全程浏览器点鼠标，含面板界面示意图与纯面板收尾方案
> - `DEPLOY-TUTORIAL.html` —— **Cloudflare Workers 图文部署教程**：12 章从零到上线，含真实命令输出、终端截图、界面标注、报错速查表
> - `DEPLOYMENT-GUIDE.html` —— 功能与运维手册：架构、自动导入、凭证获取、到期筛选、个性化、排错

## 本地预览

```bash
cd domain-pilot
npm run dev
# 打开 http://localhost:8787，密码 admin
node smoke-test.mjs   # 另开终端运行 67 项 API 冒烟测试（含历史 bug 的回归用例）
```

本地模式用 Node 内置 SQLite 模拟 D1，直接复用 `worker.js` 的全部 API 逻辑，因此本地验证与线上行为一致。`npm run dev` 带 `--dns-result-order=ipv4first`，解决部分 Windows 环境下 RDAP 请求走 IPv6 超时的问题。`dev-server.mjs` 仅用于开发，不参与部署。

## 批量导入域名

界面里就能完成，顶部「自动导入」弹窗有三个页签：

| 方式 | 适合场景 | 说明 |
| --- | --- | --- |
| 单个域名（RDAP） | 零散新增 | 输入域名 → 查询 → 核对预览 → 保存，可同时拉解析记录 |
| JSON 清单 | 已有备份或导出文件 | 选文件 / 粘贴 JSON → 解析预览 → 勾选导入；支持本平台数组与备份格式 |
| 注册商 API | 服务商有开放接口 | 填地址、鉴权头、列表路径与字段映射 → 拉取预览 → 导入 |

导入预览会显示「识别 N 条 / 可导入 M / 30 天内到期 / 格式无效」，每行可取消勾选、到期日可直接在表格里改；缺到期日的行必须补齐才能导入。单次上限 500 条；同名域名会用手里的最新数据覆盖旧记录（预览里标「已存在·更新」），同批重复只留最后一条，`/api/import/json` 与 `/api/import/api` 就是这两个页签的后端。

**接第三方面口前，先在外面自测一遍**（省得在界面里反复试）：

```bash
curl -i -H "Authorization: Bearer <你的令牌>" "https://api.example.com/v1/domains?page=1&size=50"
```

拿到 JSON 再回界面填：`code:0` + `data.list` 这种 → 列表路径填 `data.list`；顶层直接是数组 → 列表路径留空。**GET 不会发送请求体**，分页/筛选参数必须写进地址（填了请求体会在预览顶部提示已忽略）；该接口要 POST 就把请求方法改成 POST、参数放请求体。域名 / 到期日字段支持 `data.domain` 这种嵌套写法，也支持 `name / DomainName` 用 `/` 写多个候选。

也可以走命令行脚本（适合一次性灌大批数据，并生成可给线上 D1 执行的 SQL）：

```bash
# 本地预览库 + 生成 import-domains.sql
node import-domains.mjs "C:/Users/xgf/Desktop/domain_list_backup_2026-12-12.json"

# 只生成 SQL，不写本地
node import-domains.mjs backup.json --only-sql

# 只解析检查，不写任何文件（也不覆盖已有的 import-domains.sql）
node import-domains.mjs backup.json --dry-run
```

脚本与界面共用同一套归一化规则：

- 平台名归一化：`spaceship` → Spaceship、`https://nic.gv.uy/` → nic.gv.uy，并补上官网链接
- 期限换算：`renewalPeriod: 10 + renewalUnit: year` → `十年期`，`renewalPeriod: 6 + renewalUnit: month` → `一年期`，非标准值保留为 `99年期` 这类原样文本
- 状态推断：到期日早于今天 → 已到期，30 天内 → 待续期，否则使用中；注册日期写入 `registered_at`
- `never_expires` / 2099 哨兵日期 → 长期 + 哨兵日期，与界面一致
- DNS 服务商标记为 `待确认`（导入数据里没有这项，可事后用「自动导入」补齐）
- 备注写入注册账号，标签统一打 `备份导入`，方便一次筛出全部导入项

导入到线上 D1 用生成的 SQL 文件：

```bash
wrangler d1 execute domain-pilot-db --remote --file=./import-domains.sql
```

SQL 里全部是 `INSERT OR IGNORE`，同名域名已存在时跳过、不覆盖，可以重复执行。**不含 `BEGIN` / `COMMIT`**——D1 自己管理事务，事务控制语句会被直接拒绝。执行前可用 SQLite 本地验一遍：先 `schema.sql` 再 `import-domains.sql`，行数应为 5 + 导入条数。

## 部署到 Cloudflare

```bash
# 1. 安装并登录 Wrangler
npm install -g wrangler
wrangler login

# 2. 创建 D1 数据库，把返回的 database_id 填进 wrangler.toml
wrangler d1 create domain-pilot-db

# 3. 初始化表结构与示例数据
wrangler d1 execute domain-pilot-db --remote --file=./schema.sql

# 4. 设置密钥（SESSION_SECRET 用随机串：openssl rand -hex 32）
wrangler secret put ADMIN_PASSWORD
wrangler secret put SESSION_SECRET
# 可选：解析记录数据源，按需配置其中一组即可
wrangler secret put CF_API_TOKEN              # Cloudflare 托管域名（= 「默认」账号）
wrangler secret put CF_API_TOKENS             # 多账号：{"账号A":"令牌A","账号B":"令牌B"} 或每行一条 账号名=令牌
wrangler secret put DNSPOD_SECRET_ID          # 腾讯云 DNSPod
wrangler secret put DNSPOD_SECRET_KEY
wrangler secret put ALIYUN_ACCESS_KEY_ID      # 阿里云云解析 DNS
wrangler secret put ALIYUN_ACCESS_KEY_SECRET
# 可选：健康检测的证书兜底数据源（不配就用默认的第三方接口，匿名额度很低）
wrangler secret put SSL_CHECK_API             # 自建 / 付费证书检测接口地址
wrangler secret put SSL_CHECK_API_KEY         # 该接口的 Bearer 令牌

# 5. 部署
wrangler deploy
```

**不想装命令行？纯 Cloudflare 面板也能部署。**

面板里用 Workers 和 Pages → 创建应用程序 → Hello World 起步，变量、D1、绑定都在界面里配。唯一麻烦是面板不能上传 `public/` 目录，所以用单文件版绕：

```bash
node build-single.mjs
# 产物 single-file-worker.js（约 240 KB），全选复制，粘贴到面板的 Edit code 里 Deploy
```

完整步骤（含面板界面示意图、D1 控制台建表 SQL、变量配置、两条收尾路径对比）见 `DASHBOARD-DEPLOY.html`。

**已有数据库升级**（旧版本只有基础字段时执行）：

```bash
wrangler d1 execute domain-pilot-db --remote --file=./migration-002-import.sql
wrangler d1 execute domain-pilot-db --remote --file=./migration-003-settings.sql
wrangler d1 execute domain-pilot-db --remote --file=./migration-004-api.sql
wrangler d1 execute domain-pilot-db --remote --file=./migration-005-login.sql
wrangler d1 execute domain-pilot-db --remote --file=./migration-006-health.sql
wrangler d1 execute domain-pilot-db --remote --file=./migration-007-cf-account.sql
wrangler d1 execute domain-pilot-db --remote --file=./migration-008-registrar-credentials.sql
```

**已部署过的话，`migration-005-login.sql` 一定要补**——它建的是登录失败计数表，缺了只是登录限流不生效（Worker 会在日志里打提醒），不会影响登录。

**`migration-006-health.sql` 也要补**——它给 `domains` 加 `health` / `health_checked_at` 两列，缺了健康检测会在保存结果时报错（列表与其它功能不受影响）。

**多账号还要补 `migration-007-cf-account.sql`**——它加 `cf_account` 列，缺了带账号名的导入与编辑会报错。

**凭据备忘还要补 `migration-008-registrar-credentials.sql`**——它加 `registrar_account` / `registrar_password` 两列。

**不装命令行，怎么补表结构？** 用面板里的 D1 Console，把 `migration-dashboard.sql` 整段粘进去执行即可（全部是 `CREATE ... IF NOT EXISTS`，可重复执行、不动已有数据）：

1. Cloudflare 控制台 → 左侧 **Workers 和 Pages** → **D1** → 点数据库 `domain-pilot-db`
2. 顶部切到 **Console**（有的界面叫「控制台 / 执行 SQL」）
3. 粘贴 `migration-dashboard.sql` 全文 → **Execute / 执行**
4. 核对：`SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;` 应出现 `domains`、`app_settings`、`api_tokens`、`api_usage`、`login_attempts`

建表只管数据库，不会更新代码；代码改动仍需重新粘贴 `single-file-worker.js` 并保存部署。

**旧库还要补两列**：`migration-dashboard.sql` 全是 `CREATE TABLE IF NOT EXISTS`，对已经存在的 `domains` 表不会加列。如果你的库是在「健康检测」之前建的，粘贴完上面的脚本后，在同一个 Console 里再执行这两行（提示 duplicate column 说明已经有了，忽略即可）：

```sql
ALTER TABLE domains ADD COLUMN health            TEXT NOT NULL DEFAULT '{}';
ALTER TABLE domains ADD COLUMN health_checked_at TEXT;
ALTER TABLE domains ADD COLUMN cf_account        TEXT NOT NULL DEFAULT '';
ALTER TABLE domains ADD COLUMN registrar_account  TEXT NOT NULL DEFAULT '';
ALTER TABLE domains ADD COLUMN registrar_password TEXT NOT NULL DEFAULT '';
```

部署完成后，Wrangler 会输出 `https://domain-pilot.<你的账号>.workers.dev`，打开后用 `ADMIN_PASSWORD` 登录即可。

如需绑定自有域名，在 Cloudflare Dashboard 里给该 Worker 添加自定义域，或把下面内容加入 `wrangler.toml`：

```toml
[[routes]]
pattern = "domain.example.com/*"
zone_name = "example.com"
```

## 自动导入说明

| 数据源 | 读取内容 | 是否需要密钥 |
| --- | --- | --- |
| RDAP（`rdap.org`） | 注册商、注册日期、到期日期、域名状态、NS 服务器 | 否 |
| Cloudflare DNS API | CF 托管域名的 A/AAAA/CNAME/MX/TXT 等记录、TTL、代理状态 | 是，`CF_API_TOKEN` |
| 腾讯云 DNSPod API | DNSPod 托管域名的全部解析记录、TTL、线路 | 是，`DNSPOD_SECRET_ID` + `DNSPOD_SECRET_KEY` |
| 阿里云云解析 API | 阿里云托管域名的全部解析记录、TTL、线路 | 是，`ALIYUN_ACCESS_KEY_ID` + `ALIYUN_ACCESS_KEY_SECRET` |
| 公共 DNS-over-HTTPS | 任意域名可公开查询的 A/AAAA/CNAME/MX/TXT/NS/CAA 记录 | 否，`doh.pub` / `dns.alidns.com` / `cloudflare-dns.com` 自动回退 |

导入弹窗里的「解析数据源」可选自动或指定某个平台：

- **自动选择（默认）**：按 Cloudflare → DNSPod → 阿里云 → 公共 DoH 的顺序尝试，未配置凭证的平台自动跳过
- **指定平台**：只查询该平台，失败时直接报错，方便定位是凭证问题还是域名不在该账号下

三个平台的差异：Cloudflare 额外提供代理状态（橙云/灰云）与精确 TTL；DNSPod 与阿里云提供解析线路（如「默认」「电信」「境外」）；公共 DoH 只有公开记录，看不到线路、TTL 和分线路配置。

凭证建议最小权限：`CF_API_TOKEN` 仅 `Zone:Read` + `DNS:Read`；`DNSPOD_SECRET_KEY` 使用子账号密钥并只授予 `QcloudDNSPodReadOnlyAccess`；阿里云 RAM 子账号只授予 `AliyunDNSReadOnlyAccess`。三者都通过 Worker Secret 保存，前端不会接触。

## 开发者 API

给脚本、监控面板或第三方系统用的令牌鉴权接口，与控制台的登录会话完全分离。

**第一步：在「开发者 API」页生成令牌**

点「生成 API 令牌」→ 填名称、选「只读 / 读写」→ 生成后明文**只显示一次**（`dp_live_` 开头，30 个字符），关掉弹窗就只剩前缀可用于识别。服务端只保存 `SHA-256(令牌)`，泄漏后请在列表里点「撤销」，旧令牌立即失效（`401 TOKEN_REVOKED`）。

**第二步：带着令牌调用**

```bash
curl -H "Authorization: Bearer dp_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxx" \
     https://domain-pilot.<你的账号>.workers.dev/api/v1/domains
```

**端点与权限**

| 权限 | 端点 | 说明 |
| --- | --- | --- |
| 读取 | `GET /api/v1/domains` | 域名清单，支持 `q` / `status` / `expiry` / `limit`（默认 50，上限 200）/ `offset` / `format=csv` |
| 读取 | `GET /api/v1/domains/{host}` | 单个域名详情（期限、注册商、证书、记录数、到期分档） |
| 读取 | `GET /api/v1/domains/{host}/dns` | 缓存的解析记录；加 `?live=1` 实时回源服务商并刷新缓存 |
| 读取 | `GET /api/v1/records` | 展平全部解析记录，可按 `domain` / `type` 过滤，`format=csv` 直接导出 |
| 写入 | `POST /api/v1/records` | 新建解析记录，需读写令牌 + Cloudflare 托管域名（`CF_API_TOKEN` 需 `DNS:Edit`） |
| 写入 | `DELETE /api/v1/records` | 删除解析记录，至少指定 `subdomain` / `type` / `target` 之一 |
| 读取 | `GET /api/v1/usage` | 当前令牌的配额、剩余次数与最近使用时间 |

写入示例（控制台的「调用示例」区块也能一键复制）：

```bash
curl -X POST -H "Authorization: Bearer <令牌>" -H "Content-Type: application/json" \
     -d '{"domain":"example.com","subdomain":"abc","type":"A","target":"203.0.113.10"}' \
     https://domain-pilot.<你的账号>.workers.dev/api/v1/records
```

**配额与响应头**：每个令牌每分钟最多 60 次请求，计数落在 D1 的 `api_usage` 表（按分钟窗口）。每次响应都带 `X-RateLimit-Limit` / `X-RateLimit-Remaining` / `X-RateLimit-Reset`，超出后返回 `429` 与 `Retry-After`。

**写接口只对 Cloudflare 生效**：DNSPod / 阿里云的写入签名与权限模型不同，目前读接口三方都支持、写接口仅 Cloudflare。域名不在当前 CF 账号时返回 `409 ZONE_NOT_FOUND`，未配置 `CF_API_TOKEN` 时返回 `501 WRITE_NOT_CONFIGURED`，不会静默失败。

**「接口调试」页**是给第三方 API 用的通用调试器：选方法、填地址、加请求头、写请求体，由 Worker 代发请求（15 秒超时、响应最多 200 KB）并展示状态码、耗时、响应头与格式化后的返回。预设覆盖 DoH、RDAP、ipinfo、Cloudflare 令牌校验和本平台 `/api/v1/*`。出于 SSRF 防护，`localhost`、`127.0.0.0/8`、`10.x`、`172.16–31.x`、`192.168.x`、`169.254.x`（云元数据）、IPv6 回环 / 内网 / 链路本地 / 组播（含 `[::ffff:127.0.0.1]` 这类 IPv4 映射写法）与 `.internal/.local` 域名会被拒绝，本站自身地址除外；重定向逐跳重新校验，响应头里的 `set-cookie` 不会回显。

## 项目结构

| 文件 | 作用 |
| --- | --- |
| `worker.js` | Worker 入口：静态资源托管、全部 API、鉴权、RDAP / CF API / DoH 导入、设置 |
| `schema.sql` | D1 表结构与示例数据 |
| `migration-002-import.sql` | 注册信息字段升级脚本 |
| `migration-003-settings.sql` | 个性化设置表升级脚本 |
| `migration-004-api.sql` | 开发者 API 令牌与配额表升级脚本 |
| `migration-005-login.sql` | 登录失败限流表升级脚本（已部署过需补执行） |
| `migration-006-health.sql` | 健康检测字段升级脚本（`domains.health` / `health_checked_at`，已部署过需补执行） |
| `migration-007-cf-account.sql` | Cloudflare 多账号字段升级脚本（`domains.cf_account`，已部署过需补执行） |
| `migration-008-registrar-credentials.sql` | 注册商账号 / 密码备忘字段升级脚本（已部署过需补执行） |
| `migration-dashboard.sql` | 面板专用补表脚本：全量 `CREATE IF NOT EXISTS`，粘到 D1 Console 一次跑完 |
| `wrangler.toml` | Cloudflare 部署配置（D1 绑定与 Assets） |
| `public/index.html` / `styles.css` / `app.js` | 管理台页面、样式与交互 |
| `dev-server.mjs` | 本地预览服务器（模拟 D1） |
| `smoke-test.mjs` | API 冒烟测试 |
| `import-domains.mjs` | 从备份 JSON 批量导入域名，同时生成可给 D1 执行的 SQL |
| `import-domains.sql` | 上一步生成的导入脚本（INSERT OR IGNORE，幂等） |
| `examples/` | Hello World 冒烟测试 Worker（独立配置，不参与主项目部署） |
| `build-single.mjs` | 打包单文件版 Worker（内联 public/，给面板 Quick Edit 粘贴用） |
| `single-file-worker.js` | 单文件版产物，约 240 KB |
| `wrangler.single.toml` | 单文件版的本地验证配置 |
| `DEV-API-GUIDE.html` | 开发者 API 接入指南（令牌、端点、示例、调试器） |
| `DEPLOYMENT-GUIDE.html` | 图文部署手册（功能与运维视角） |
| `DEPLOY-TUTORIAL.html` | Cloudflare Workers 部署教程（从零到上线，逐步图文） |
| `DASHBOARD-DEPLOY.html` | 纯面板部署路线（Workers 和 Pages → 创建应用程序 → Hello World） |
| `guide-images/` | 手册使用的界面截图 |

## API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查（无需登录） |
| GET | `/api/session` | 查询登录状态 |
| POST | `/api/login` | 登录，设置会话 Cookie |
| POST | `/api/logout` | 退出登录 |
| GET | `/api/domains` | 域名列表（支持 `q/status/dns/expiry/sort`）与统计；默认只带解析记录条数，`?records=1` 才带完整记录；`?tz=480` 传时区偏移（分钟）让倒计时按本地日历算，不传按 UTC |
| GET | `/api/domains/:id/records` | 单个域名的解析记录明细（列表页点开时按需拉取） |
| GET | `/api/domains/:id/credentials` | 单个域名的注册商账号 / 密码备忘（仅登录后可用，其余接口一律不下发） |
| POST | `/api/domains` | 新增域名 |
| PATCH | `/api/domains/:id` | 编辑域名 |
| DELETE | `/api/domains/:id` | 删除域名 |
| POST | `/api/domains/:id/renew` | 续期 |
| POST | `/api/domains/:id/sync` | 同步注册信息与解析记录 |
| POST | `/api/domains/:id/check` | 单个域名健康检测（HTTP / DNS / 证书），结果存 `health`，检测到的证书到期日回填 `cert_expires_at` |
| POST | `/api/health/batch` | 批量健康检测，按 `cursor` 游标每批最多 3 个域名，返回 `checked/remaining/next_cursor/done` |
| POST | `/api/import/lookup` | 查询域名并生成导入预览（不写入），`provider` 可选 `auto/cloudflare/dnspod/aliyun/doh` |
| POST | `/api/import/json` | 解析 JSON 清单并预览；带 `apply:true` 时执行写入，返回新增 / 更新 / 失败数（同名覆盖） |
| POST | `/api/import/api` | 调注册商接口拉域名清单并预览，`source` 可选 `custom/cloudflare` |
| POST | `/api/sync/batch` | 分批拉取解析记录，`mode=pending`（默认，只补没同步过的）/ `all`（按 `cursor` 遍历全部），返回 `updated/remaining/done`；本轮毫无进展时返回 `stalled:true` + `done:true`，不会反复重试失败的域名 |
| GET | `/api/cf-accounts` | 已配置的 Cloudflare 账号名列表（只回账号名，不回令牌） |
| GET | `/api/settings` | 读取头像、背景图与主题色 |
| POST | `/api/settings` | 保存头像、背景图与主题色 |
| GET | `/api/export` | 导出 CSV |
| GET | `/api/tokens` | 令牌列表（只返回前缀与状态，需登录） |
| POST | `/api/tokens` | 生成令牌，明文仅在本次响应返回 |
| DELETE | `/api/tokens/:id` | 撤销令牌 |
| POST | `/api/proxy` | 任意网站 API 调试代理（需登录，SSRF 防护） |
| GET | `/api/v1/domains` | 开发者 API：域名清单（Bearer 令牌） |
| GET | `/api/v1/domains/:host` | 开发者 API：单个域名 |
| GET | `/api/v1/domains/:host/dns` | 开发者 API：解析记录，`live=1` 实时回源 |
| GET | `/api/v1/records` | 开发者 API：导出解析记录 |
| POST | `/api/v1/records` | 开发者 API：写入记录（需读写令牌） |
| DELETE | `/api/v1/records` | 开发者 API：删除记录（需读写令牌） |
| GET | `/api/v1/usage` | 开发者 API：令牌配额 |

## 说明

- `schema.sql` 内含 5 条示例数据（第一条即截图中的 `nvpusa.pua`）。清空示例数据：
  `wrangler d1 execute domain-pilot-db --remote --command="DELETE FROM domains;"`
- 会话有效期 7 天；修改 `ADMIN_PASSWORD` 或 `SESSION_SECRET` 后所有旧会话立即失效。
- 所有密钥只放在 Worker Secrets 中，不要提交到仓库。
- 「已续期」以当前到期日与今天中较晚者为基础，按期限字段加 1/2/3/5/10 年，并把状态改为「使用中」。
- 到期筛选口径：**正常** = 剩余 > 30 天；**临到期** = 剩余 0–30 天；**已到期** = 剩余 < 0 天。永久有效的域名（`days_left` 为空）归入「正常」，前后端用同一口径。
- **DNS 服务商的同步口径**：同步时先按 NS 猜（Cloudflare / DNSPod / 阿里云 / 华为云 / GoDaddy / Namesilo）或按数据源识别；认不出来时，如果原值是空的、「待确认」或「其他 DNS」，就**跟注册商保持一致**，注册商也没有才写「其他 DNS」。已经手动填了具体服务商的值不会被改写。
- 概览页「即将到期」列的是 **剩余 0–180 天** 的全部域名（已过期、永久有效、超过 180 天的不显示），标题右侧带条数。
- 头像和背景图在浏览器里压缩后以 Data URL 存进 D1，单张上限约 1.5 MB；主题色为预设值，避免对比度失控。
- 「注册期限」下拉里的 **永久有效** 与下方的复选框是同一个状态的两种入口；**99年期** 只是一个期限标签，续期时按 99 年顺延。注意到期日 ≥ 2099 的一律按「永久有效」显示、不参与倒计时，所以填了 2125 年的 99 年期域名也会显示成「永久有效」。
- 批量导入走 `db.batch()`，500 条也只占 16 次 D1 查询（Free 版每次 Worker 调用上限 50 次）；逐条写入的话 49 条就会超限。
- **健康检测的三项口径**：HTTP 先试 `https`（任何响应都算在线，含 4xx/5xx），连不上再退 `http`；DNS 走公共 DoH 查 A / AAAA / NS；证书优先用 `CF_API_TOKEN` 读 Cloudflare 边缘证书（需要 Zone → SSL and Certificates → Read 权限），域名不在该账号或没配 Token 时回退第三方接口。
- Workers 运行时拿不到对端证书（`cloudflare:sockets` 不提供 `getPeerCertificate()`），所以证书信息只能来自上述两个 API；Cloudflare 读到的到期日是**边缘证书**的，不一定等于源站证书。
- 第三方兜底接口匿名调用有每日次数限制（实测 30 次/天，超了返回 429），批量检测前建议配 `SSL_CHECK_API_KEY`；返回 429 时该项记为 `unknown`，不会影响 HTTP / DNS 两项。
- 检测结果按 `overall` 归类：**可用** = 三项都正常；**需关注** = 证书 30 天内到期；**不可用** = HTTP 连不上、DNS 查不到或证书无效/缺失；其余为**未知**。批量检测每批 3 个域名，是为了让每个域名的子请求数留在 Free 版 50 次上限以内。
- **Cloudflare 多账号怎么配**：`CF_API_TOKENS` 写成 `{"账号A":"令牌A","账号B":"令牌B"}`，或每行一条 `账号名=令牌`（也认 `账号名:令牌`；不带名字的裸令牌归到「默认」）。`CF_API_TOKEN` 始终是「默认」账号，旧部署不用动。
- 账号名会记在 `domains.cf_account`：导入（注册商 API → Cloudflare Zones API）时选账号，域名行显示紫色 `CF · 账号名`；同步解析、证书检测、写入 / 删除解析都按这个账号取令牌。账号名对不上时会明确报「未找到 Cloudflare 账号「X」的令牌」，不会偷偷用默认令牌。
- 单个账号最多拉 50 个 zone（Cloudflare Zones API 第 1 页）；要导更多就把接口来源选「自定义接口」，把地址改成 `.../zones?per_page=50&page=2` 并在请求头里带上对应账号的令牌，账号名仍选同一个即可。
- **注册商账号 / 密码是明文备忘**，没有加密（Worker 里没有可用的密钥管理，加密后你自己也读不回来）。它只存在 `domains` 表里，只有登录后打开编辑弹窗时通过 `/api/domains/:id/credentials` 单条读取；列表接口、CSV / JSON 导出、开发者 API `/api/v1/*` 都**不返回**这两列。要备份凭据请直接导出 D1。
- 单次 JSON 请求体上限 8 MB；`/api/proxy` 与 `/api/import/api` 逐跳校验重定向目标，IPv6 映射地址（`[::ffff:127.0.0.1]` 等）与内网 IPv4 一律拦截。
- 导出 CSV 会对 `=` `+` `-` `@` 开头的单元格补单引号，避免 Excel / WPS 当公式执行。
