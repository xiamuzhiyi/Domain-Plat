-- Domain Pilot · D1 数据库结构
-- 部署时执行：npx wrangler d1 execute domain-pilot-db --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS domains (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  name             TEXT    NOT NULL UNIQUE,
  term             TEXT    NOT NULL DEFAULT '一年期',
  status           TEXT    NOT NULL DEFAULT '使用中',
  dns_provider     TEXT    NOT NULL DEFAULT 'Cloudflare',
  registrar        TEXT    NOT NULL DEFAULT 'NIC.ICA',
  registrar_url    TEXT    NOT NULL DEFAULT '',
  expires_at       TEXT    NOT NULL,
  cert_expires_at  TEXT,
  ips              TEXT    NOT NULL DEFAULT '[]',
  tags             TEXT    NOT NULL DEFAULT '[]',
  note             TEXT    NOT NULL DEFAULT '',
  auto_renew       INTEGER NOT NULL DEFAULT 0,
  renewed_at       TEXT,
  registered_at    TEXT,
  rdap_status      TEXT    NOT NULL DEFAULT '',
  last_synced_at   TEXT,
  dns_records      TEXT    NOT NULL DEFAULT '[]',
  health           TEXT    NOT NULL DEFAULT '{}',
  health_checked_at TEXT,
  cf_account       TEXT    NOT NULL DEFAULT '',
  registrar_account  TEXT  NOT NULL DEFAULT '',
  registrar_password TEXT  NOT NULL DEFAULT '',
  created_at       TEXT    NOT NULL,
  updated_at       TEXT    NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_domains_expires_at ON domains(expires_at);
CREATE INDEX IF NOT EXISTS idx_domains_status     ON domains(status);

-- 界面个性化设置：头像、背景图、主题色
CREATE TABLE IF NOT EXISTS app_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 开发者 API 令牌：只存 SHA-256 摘要，明文仅在生成时返回一次
CREATE TABLE IF NOT EXISTS api_tokens (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT    NOT NULL DEFAULT '默认令牌',
  prefix       TEXT    NOT NULL,
  token_hash   TEXT    NOT NULL UNIQUE,
  scopes       TEXT    NOT NULL DEFAULT '["read"]',
  created_at   TEXT    NOT NULL,
  last_used_at TEXT,
  revoked_at   TEXT
);

CREATE INDEX IF NOT EXISTS idx_api_tokens_hash ON api_tokens(token_hash);

-- 每个令牌每分钟的调用计数（60 次/分钟配额）
CREATE TABLE IF NOT EXISTS api_usage (
  token_id     INTEGER PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count        INTEGER NOT NULL DEFAULT 0
);

-- 登录失败计数：同一来源 10 分钟内最多 10 次，挡住密码暴力枚举
CREATE TABLE IF NOT EXISTS login_attempts (
  key          TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count        INTEGER NOT NULL DEFAULT 0
);

-- 示例数据：首次部署后可在界面中删除，或执行 DELETE FROM domains;
INSERT OR IGNORE INTO domains
  (id, name, term, status, dns_provider, registrar, registrar_url, expires_at, cert_expires_at, ips, tags, note, auto_renew, renewed_at, created_at, updated_at)
VALUES
  (1, 'nvpusa.pua', '一年期', '使用中', 'Cloudflare', 'NIC.ICA', 'https://nic.ica', '2027-11-15', '2027-02-15', '["104.21.5.13","172.67.216.99"]', '["主力"]', '截图示例域名', 1, '2026-10-12', '2026-01-12 09:20:00', '2026-10-12 14:08:00'),
  (2, 'api.geoff.dev', '两年期', '使用中', 'Cloudflare', 'Cloudflare Registrar', 'https://dash.cloudflare.com', '2028-03-05', '2027-05-20', '["104.21.18.44"]', '["API"]', '接口服务主域', 1, NULL, '2026-03-05 11:00:00', '2026-03-05 11:00:00'),
  (3, 'proxy-top.site', '一年期', '待续期', 'Cloudflare', 'NIC.ICA', 'https://nic.ica', '2027-01-10', '2026-12-28', '["172.67.216.99"]', '["备用"]', '证书即将到期', 0, NULL, '2026-01-10 10:30:00', '2026-01-10 10:30:00'),
  (4, 'lab-work.xyz', '三年期', '使用中', 'DNSPod', '腾讯云', 'https://console.cloud.tencent.com/domain', '2029-06-20', '2027-09-01', '["119.29.29.29"]', '["测试"]', '', 0, NULL, '2026-06-20 16:45:00', '2026-06-20 16:45:00'),
  (5, 'old-test.top', '一年期', '已停用', '其他', '阿里云', 'https://wanwang.aliyun.com', '2026-10-01', '2026-09-15', '[]', '[]', '已停止解析', 0, NULL, '2025-10-01 08:00:00', '2026-09-01 08:00:00');
