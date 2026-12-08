// Sveltia CMS / Decap GitHub OAuth proxy, Cloudflare Worker.
// Env secrets (set with `wrangler secret put`): GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET
// No secrets in this file.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (url.pathname === '/auth') {
      const redirect = `https://github.com/login/oauth/authorize?client_id=${env.GITHUB_CLIENT_ID}&scope=repo,user&redirect_uri=${encodeURIComponent(url.origin + '/callback')}`;
      return Response.redirect(redirect, 302);
    }
    if (url.pathname === '/callback') {
      const code = url.searchParams.get('code');
      const res = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code }),
      });
      const data = await res.json();
      const html = `<!doctype html><html><body><script>
        const msg = 'authorization:github:success:' + JSON.stringify({ token: ${JSON.stringify(data.access_token || '')}, provider: 'github' });
        window.opener && window.opener.postMessage(msg, '*');
        window.close();
      </script><p>Authorised — you can close this window.</p></body></html>`;
      return new Response(html, { headers: { 'Content-Type': 'text/html', ...cors } });
    }
    return new Response('Material Amounts CMS auth worker. Use /auth to sign in.', { headers: cors });
  },
};
