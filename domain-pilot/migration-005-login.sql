-- 升级已有数据库以支持登录失败限流（同一来源 10 分钟内最多 10 次）
-- 执行：wrangler d1 execute domain-pilot-db --remote --file=./migration-005-login.sql
-- 全新部署不需要执行本文件，schema.sql 已包含这张表。
-- 不执行也能登录，只是限流不生效（Worker 会在日志里打提醒）。

CREATE TABLE IF NOT EXISTS login_attempts (
  key          TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count        INTEGER NOT NULL DEFAULT 0
);
