-- 升级已有数据库以支持「健康检测」（HTTP / DNS / SSL 证书）
-- 执行：wrangler d1 execute domain-pilot-db --remote --file=./migration-006-health.sql
-- 全新部署不需要执行本文件，schema.sql 已包含这两个字段。
-- health 存最近一次检测结果（JSON），health_checked_at 是检测时间。

ALTER TABLE domains ADD COLUMN health            TEXT NOT NULL DEFAULT '{}';
ALTER TABLE domains ADD COLUMN health_checked_at TEXT;
