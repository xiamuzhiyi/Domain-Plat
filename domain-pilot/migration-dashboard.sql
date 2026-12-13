-- Domain Pilot · D1 控制台专用「补表」脚本（无需 wrangler）
-- 用法：Cloudflare 控制台 → Workers 和 Pages → D1 → domain-pilot-db → Console
--       把本文件内容整段粘贴进去 → 点「执行 / Execute」
-- 全部使用 IF NOT EXISTS，可重复执行，不会动已有数据。

-- 1) 域名主表（已存在则跳过）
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

-- 2) 个性化设置：头像 / 背景图 / 主题色
CREATE TABLE IF NOT EXISTS app_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 3) 开发者 API 令牌（只存 SHA-256 摘要）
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

-- 4) 令牌每分钟调用计数（60 次/分钟配额）
CREATE TABLE IF NOT EXISTS api_usage (
  token_id     INTEGER PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count        INTEGER NOT NULL DEFAULT 0
);

-- 5) 登录失败计数（同一来源 10 分钟内最多 10 次）
CREATE TABLE IF NOT EXISTS login_attempts (
  key          TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count        INTEGER NOT NULL DEFAULT 0
);

-- 执行完成后用下面这条核对（应看到 domains / app_settings / api_tokens / api_usage / login_attempts 五张表）
-- SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;
