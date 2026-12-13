/**
 * 本地开发服务器：用 Node 内置 SQLite 模拟 D1，复用 worker.js 的全部 API 逻辑。
 * 启动：node dev-server.mjs  →  http://localhost:8787
 * 默认密码：admin（可通过环境变量 ADMIN_PASSWORD 覆盖）
 */
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { handleRequest } from './worker.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 8787);

const db = new DatabaseSync(':memory:');
db.exec(await fs.readFile(path.join(ROOT, 'schema.sql'), 'utf8'));

function statement(sql, params) {
  const stmt = db.prepare(sql);
  return {
    all: () => ({ results: stmt.all(...params) }),
    run: () => {
      const info = stmt.run(...params);
      return { success: true, meta: { changes: Number(info.changes), last_row_id: Number(info.lastInsertRowid) } };
    },
    first: () => stmt.get(...params) || null,
  };
}

const env = {
  DB: {
    prepare(sql) {
      const direct = statement(sql, []);
      return {
        ...direct,
        bind: (...params) => statement(sql, params),
      };
    },
    // 对应 D1 的 db.batch()：整批算 1 次查询，本地用一个事务模拟（中途失败整体回滚）
    batch(statements) {
      db.exec('BEGIN');
      try {
        const results = statements.map((item) => item.run());
        db.exec('COMMIT');
        return results;
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    },
  },
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'admin',
  SESSION_SECRET: process.env.SESSION_SECRET || 'domain-pilot-local-dev-secret',
  CF_API_TOKEN: process.env.CF_API_TOKEN || '',
  CF_API_TOKENS: process.env.CF_API_TOKENS || '',
  SSL_CHECK_API: process.env.SSL_CHECK_API || '',
  SSL_CHECK_API_KEY: process.env.SSL_CHECK_API_KEY || '',
  DNSPOD_SECRET_ID: process.env.DNSPOD_SECRET_ID || '',
  DNSPOD_SECRET_KEY: process.env.DNSPOD_SECRET_KEY || '',
  ALIYUN_ACCESS_KEY_ID: process.env.ALIYUN_ACCESS_KEY_ID || '',
  ALIYUN_ACCESS_KEY_SECRET: process.env.ALIYUN_ACCESS_KEY_SECRET || '',
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
};

async function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === '/' || !path.extname(rel)) rel = '/index.html';
  const file = path.join(PUBLIC, path.normalize(rel).replace(/^([/\\])+/, ''));
  if (!file.startsWith(PUBLIC)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const body = await fs.readFile(file);
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(body);
  } catch {
    try {
      const body = await fs.readFile(path.join(PUBLIC, 'index.html'));
      res.writeHead(200, { 'Content-Type': MIME['.html'] });
      res.end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  if (!url.pathname.startsWith('/api/')) {
    return serveStatic(req, res, url.pathname);
  }

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const init = { method: req.method, headers: req.headers };
  if (chunks.length) init.body = Buffer.concat(chunks);
  const request = new Request(url.toString(), init);

  try {
    const response = await handleRequest(request, env);
    const headers = Object.fromEntries(response.headers);
    // 本地 http 环境去掉 Secure，方便浏览器保存会话 Cookie
    if (headers['set-cookie']) headers['set-cookie'] = headers['set-cookie'].replace(/;\s*Secure/i, '');
    res.writeHead(response.status, headers);
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (err) {
    console.error(err);
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: String(err?.message || err) }));
  }
});

server.listen(PORT, () => {
  console.log(`Domain Pilot 本地预览：http://localhost:${PORT}`);
  console.log(`默认登录密码：${env.ADMIN_PASSWORD}`);
});
