// Host router for the Tiffin Developments Worker.
// tiffindevelopments.com: every request goes straight to the static files, exactly as before.
// tapbadge.ca: serves the Tap Badge pages (the /tap-badge/ folder) at the root of that domain.
// tapbadge.ca is the official address for Tap Badge: the page's canonical tag points there on both domains.
const TAP_HOSTS = new Set(['tapbadge.ca', 'www.tapbadge.ca']);
const TAP_ORIGIN = 'https://tapbadge.ca';
const MAIN_ORIGIN = 'https://www.tiffindevelopments.com';
const TAP_PAGES = new Set(['', '/welcome', '/door', '/terms']); // -> /tap-badge, /tap-badge/welcome, /tap-badge/door, /tap-badge/terms

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!TAP_HOSTS.has(url.hostname)) return env.ASSETS.fetch(request);
    try {
      return await tapBadge(request, env, url);
    } catch (err) {
      console.error(JSON.stringify({ msg: 'tapbadge router failed', err: String(err) }));
      return Response.redirect(MAIN_ORIGIN + '/tap-badge/', 302);
    }
  },
};

async function tapBadge(request, env, url) {
  const path = url.pathname;
  if (url.hostname !== 'tapbadge.ca') return Response.redirect(TAP_ORIGIN + path + url.search, 301);

  if (path === '/robots.txt') {
    return new Response('User-agent: *\nAllow: /\nSitemap: ' + TAP_ORIGIN + '/sitemap.xml\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  if (path === '/sitemap.xml') {
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>' + TAP_ORIGIN + '/</loc></url>\n</urlset>\n';
    return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
  }
  if (path.startsWith('/assets/')) return env.ASSETS.fetch(request);

  // The old address on this domain: tapbadge.ca/tap-badge/... -> tapbadge.ca/...
  if (path === '/tap-badge' || path.startsWith('/tap-badge/')) {
    return Response.redirect(TAP_ORIGIN + (path.slice('/tap-badge'.length) || '/') + url.search, 301);
  }

  const bare = path.replace(/\/+$/, '');
  if (TAP_PAGES.has(bare)) {
    if (!path.endsWith('/')) return Response.redirect(TAP_ORIGIN + bare + '/' + url.search, 301);
    const assetUrl = new URL('/tap-badge' + bare + '/', url);
    const res = await env.ASSETS.fetch(new Request(assetUrl, { method: request.method, headers: request.headers }));
    const type = res.headers.get('Content-Type') || '';
    if (!res.ok || !type.includes('text/html')) return res;
    const self = TAP_ORIGIN + bare + '/';
    return new HTMLRewriter()
      .on('link[rel="canonical"]', { element(el) { el.setAttribute('href', self); } })
      .on('meta[property="og:url"]', { element(el) { el.setAttribute('content', self); } })
      .transform(res);
  }

  // Anything else belongs to the main site.
  return Response.redirect(MAIN_ORIGIN + path + url.search, 302);
}
