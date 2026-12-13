-- 升级已有数据库以支持头像 / 背景图 / 主题色设置
-- 执行：wrangler d1 execute domain-pilot-db --remote --file=./migration-003-settings.sql

CREATE TABLE IF NOT EXISTS app_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
