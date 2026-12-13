/**
 * 把主项目打包成「单文件 Worker」，用于纯 Cloudflare 面板部署（Dashboard 的 Quick Edit 直接粘贴）。
 *
 * 面板里创建 Worker 后没法上传 public/ 目录，所以这里把 index.html / styles.css / app.js
 * 内联成字符串塞进同一个文件，运行时由 Worker 自己返回，等价于 Assets 绑定的效果。
 *
 * 用法：
 *   node build-single.mjs
 *   产物：single-file-worker.js（放项目根目录，方便一起提交；dist/ 被 .gitignore 忽略）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(HERE, p), 'utf8');

const worker = read('worker.js');
const files = [
  ['/index.html', 'public/index.html', 'text/html; charset=utf-8'],
  ['/styles.css', 'public/styles.css', 'text/css; charset=utf-8'],
  ['/app.js', 'public/app.js', 'text/javascript; charset=utf-8'],
];

/* 1. 生成内联资源表（JSON 字符串，天然安全，不怕反引号和 ${}） */
const table = files
  .map(([route, file, type]) => {
    const body = JSON.stringify(read(file));
    return `  ${JSON.stringify(route)}: { type: ${JSON.stringify(type)}, body: ${body} },`;
  })
  .join('\n');

/* 2. 用内联版替换 serveAsset，去掉对 env.ASSETS 的依赖 */
const start = worker.indexOf('async function serveAsset(');
if (start < 0) throw new Error('没找到 serveAsset，worker.js 结构可能变了');

let depth = 0;
let end = -1;
for (let i = worker.indexOf('{', start); i < worker.length; i += 1) {
  if (worker[i] === '{') depth += 1;
  else if (worker[i] === '}') {
    depth -= 1;
    if (depth === 0) { end = i + 1; break; }
  }
}
if (end < 0) throw new Error('serveAsset 花括号不匹配');

const inlineServe = `async function serveAsset(request, env, url) {
  let path = decodeURIComponent(url.pathname);
  if (!path.includes('.') || path.endsWith('/')) path = path.replace(/\\/+$/, '') + '/index.html';
  const file = INLINE_ASSETS[path] || INLINE_ASSETS['/index.html'];
  return new Response(file.body, {
    status: 200,
    headers: { 'Content-Type': file.type, 'Cache-Control': 'no-cache' },
  });
}`;

const replaced = worker.slice(0, start) + inlineServe + worker.slice(end);

/* 3. 拼装：把资源表放在文件最前面，其余原样保留 */
const header = `/**
 * Domain Pilot · 单文件版（自动生成，请勿手改）
 * 生成时间：${new Date().toISOString()}
 * 来源：worker.js + public/{index.html,styles.css,app.js}
 * 用途：在 Cloudflare 面板 Quick Edit 里直接粘贴部署，不需要 Assets 绑定。
 * 重新生成：node build-single.mjs
 */

const INLINE_ASSETS = {
${table}
};

`;

const outFile = path.join(HERE, 'single-file-worker.js');
fs.writeFileSync(outFile, header + replaced, 'utf8');

/* 4. 自检：确认没有残留 ASSETS 依赖 */
const leftovers = (header + replaced).match(/env\.ASSETS/g);
const kb = (Buffer.byteLength(header + replaced) / 1024).toFixed(1);

console.log(`已生成：${outFile}`);
console.log(`体积：${kb} KiB（含 3 个内联资源）`);
console.log(leftovers ? `⚠️ 仍有 ${leftovers.length} 处 env.ASSETS 引用，请检查` : '✅ 已完全脱离 ASSETS 绑定');
