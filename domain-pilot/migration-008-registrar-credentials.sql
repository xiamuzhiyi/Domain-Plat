-- 升级已有数据库以支持「注册商账号 / 密码」备忘
-- 执行：wrangler d1 execute domain-pilot-db --remote --file=./migration-008-registrar-credentials.sql
-- 全新部署不需要执行本文件，schema.sql 已包含这两个字段。
-- 注意：这里是明文存储的备忘信息，只在管理台（已登录）可见；
--       列表接口、开发者 API、CSV / JSON 导出都不会返回这两列。

ALTER TABLE domains ADD COLUMN registrar_account  TEXT NOT NULL DEFAULT '';
ALTER TABLE domains ADD COLUMN registrar_password TEXT NOT NULL DEFAULT '';
