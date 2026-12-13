-- 升级已有数据库以支持「注册信息 / 解析记录」自动导入
-- 执行：wrangler d1 execute domain-pilot-db --remote --file=./migration-002-import.sql
-- 全新部署不需要执行本文件，schema.sql 已包含这些字段。

ALTER TABLE domains ADD COLUMN registered_at  TEXT;
ALTER TABLE domains ADD COLUMN rdap_status    TEXT NOT NULL DEFAULT '';
ALTER TABLE domains ADD COLUMN last_synced_at TEXT;
ALTER TABLE domains ADD COLUMN dns_records    TEXT NOT NULL DEFAULT '[]';
