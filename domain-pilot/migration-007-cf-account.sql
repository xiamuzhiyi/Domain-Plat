-- 升级已有数据库以支持「Cloudflare 多账号」
-- 执行：wrangler d1 execute domain-pilot-db --remote --file=./migration-007-cf-account.sql
-- 全新部署不需要执行本文件，schema.sql 已包含该字段。
-- cf_account 存的是 CF_API_TOKENS 里的账号名（留空 = 用默认 CF_API_TOKEN）。

ALTER TABLE domains ADD COLUMN cf_account TEXT NOT NULL DEFAULT '';
