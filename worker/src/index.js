// liaswine.com/w/<code> (and /beta/w/…, and the first /wine/<id> links): with the app installed the
// link opens the app and never gets here. Without it, people go to the home, and WhatsApp, iMessage
// or X preview the wine's name and producer (#45, ADR-043 and ADR-060 of the app). Everything else
// of liaswine.com is GitHub Pages.

import { parseWinePath } from './links.js';
import { previewPage } from './page.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const link = parseWinePath(pathname);
    const wine = link && (await sharedWine(link, env));
    if (!wine) return Response.redirect(`${env.SITE}/`, 302);
    return new Response(previewPage(pathname, wine, env.SITE), {
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' },
    });
  },
};

/** The row of `shared_wine(p_ref)` in prod, or in dev for `/beta/…`; `null` if there is none. */
async function sharedWine({ beta, ref }, env) {
  const base = beta ? env.SUPABASE_DEV_URL : env.SUPABASE_PROD_URL;
  const key = beta ? env.SUPABASE_DEV_ANON_KEY : env.SUPABASE_PROD_ANON_KEY;
  const response = await fetch(`${base}/rest/v1/rpc/shared_wine`, {
    method: 'POST',
    headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ p_ref: ref }),
    // A name rarely changes: an hour at the edge spares the database.
    cf: { cacheTtl: 3600, cacheEverything: true },
  });
  if (!response.ok) return null;
  const rows = await response.json();
  return rows[0] ?? null;
}
