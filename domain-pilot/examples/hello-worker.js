/**
 * Hello World · 用来验证「部署成功」和「变量生效」的最小 Worker。
 *
 * 这个文件不参与主项目的部署，只是给你做冒烟测试：
 *   1. 先在 Cloudflare Dashboard 的 Settings → Variables and Secrets 里加：
 *        SITE_NAME   类型 Text    值 比如 "Geoff 的域名台"
 *        DEMO_SECRET 类型 Secret  值 随便一串
 *   2. 部署：wrangler deploy -c examples/wrangler.hello.toml
 *   3. 打开输出的 workers.dev 地址，页面会告诉你环境变量有没有读到。
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 用变量控制返回值：没配 SITE_NAME 时退回 World
    const siteName = env.SITE_NAME || 'World';

    // Secret 只回报「有没有配」，绝不把值打出来
    const secretState = env.DEMO_SECRET ? `已配置（长度 ${String(env.DEMO_SECRET).length}）` : '未配置';

    if (url.pathname === '/health') {
      return Response.json({ ok: true, siteName, secretState, time: new Date().toISOString() });
    }

    return new Response(
      `Hello ${siteName}!\n\n` +
        `SITE_NAME   = ${env.SITE_NAME || '(未设置)'}\n` +
        `DEMO_SECRET = ${secretState}\n\n` +
        `当前路径：${url.pathname}\n` +
        `访问 /health 可拿到 JSON 版本。\n`,
      { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
    );
  },
};
