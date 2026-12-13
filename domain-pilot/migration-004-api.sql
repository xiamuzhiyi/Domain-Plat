-- 升级已有数据库以支持开发者 API：令牌表 + 每分钟配额计数
-- 执行：wrangler d1 execute domain-pilot-db --remote --file=./migration-004-api.sql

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
