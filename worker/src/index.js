// liaswine.com/w/<code> (and /beta/w/…, and the first /wine/<id> links): a page with the shared
// wine and its Open Graph tags, so WhatsApp, iMessage or X show the wine before anyone opens it
// (#45, ADR-043 of the app). With the app installed the link opens the app and never gets here.
// /og/… is the 1200×630 image of that preview. Everything else of liaswine.com is GitHub Pages.

import { ImageResponse } from 'workers-og';
import { cardMarkup } from './card.js';
import { imagePath, parseWinePath } from './links.js';
// Static cuts of the site's Fraunces Soft (Satori can't read variable fonts), made with
// `fonttools varLib.instancer`: see the README.
import regular from '../fonts/FrauncesSoft-Regular-opsz36.ttf';
import medium from '../fonts/FrauncesSoft-Medium-opsz72.ttf';

const FONTS = [
  { name: 'Fraunces', data: regular, weight: 400, style: 'normal' },
  { name: 'Fraunces', data: medium, weight: 500, style: 'normal' },
];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const link = parseWinePath(url.pathname);
    if (!link) return Response.redirect(`${env.SITE}/`, 302);

    const wine = await sharedWine(link, env);
    if (!wine) {
      return link.image ? fetch(`${env.SITE}/apple-touch-icon.png`) : Response.redirect(`${env.SITE}/`, 302);
    }
    return link.image ? image(request, wine, ctx) : page(url, wine, env);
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

const escape = (text) =>
  String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function page(url, wine, env) {
  const canonical = `${env.SITE}${url.pathname.replace(/\/+$/, '')}`;
  const imageURL = `${env.SITE}${imagePath(url.pathname)}`;
  const place = [wine.region_name, wine.designation].filter(Boolean).join(' · ');
  const description = [wine.producer_name, place].filter(Boolean).join(' — ');
  const title = `${wine.name} · Lias`;
  const html = `<!doctype html>
<html lang="es" data-title-es="${escape(title)}" data-title-en="${escape(title)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${escape(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Lias">
  <meta property="og:url" content="${escape(canonical)}">
  <meta property="og:title" content="${escape(wine.name)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:image" content="${escape(imageURL)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escape(`${wine.name}, ${wine.producer_name}`)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#031a1c">
  <link rel="icon" href="/favicon.ico" sizes="32x32 48x48">
  <link rel="icon" href="/favicon.png" type="image/png" sizes="64x64">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="stylesheet" href="/styles.css">
  <script src="/site.js"></script>
  <style>
    .wine main { flex: 1; display: grid; place-content: center; gap: 1.5rem; padding: var(--gutter); text-align: center; }
    .wine__card { width: min(100%, 40rem); height: auto; border-radius: 1rem; border: 1px solid var(--rule); }
    .wine__name { margin: 0; font: 500 clamp(1.75rem, 5vw, 2.5rem)/1.15 var(--serif); }
  </style>
</head>
<body class="wine">
  <main>
    <img class="wine__card" src="${escape(imageURL)}" width="1200" height="630" alt="">
    <h1 class="wine__name">${escape(wine.name)}</h1>
    <p class="tagline">
      <span>${escape(description)}</span>
      <span data-l="es">Ábrelo en la app de Lias en tu iPhone. <a href="/">¿Qué es Lias?</a></span>
      <span data-l="en" lang="en">Open it in the Lias app on your iPhone. <a href="/">What is Lias?</a></span>
    </p>
  </main>
  <footer class="foot">
    <nav class="foot__links" aria-label="Lias">
      <a href="mailto:support@liaswine.com">Support</a>
      <a href="/privacy/"><span data-l="es">Privacidad</span><span data-l="en" lang="en">Privacy</span></a>
    </nav>
    <div class="lang" role="group" aria-label="Idioma / Language">
      <button type="button" data-set-lang="es" aria-pressed="false">ES</button>
      <button type="button" data-set-lang="en" aria-pressed="false" lang="en">EN</button>
    </div>
    <p class="foot__copy">© 2026 Lias</p>
  </footer>
</body>
</html>`;
  return new Response(html, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' },
  });
}

/** The preview image, drawn once and kept in the edge cache for a day. */
async function image(request, wine, ctx) {
  const cache = caches.default;
  const cached = await cache.match(request);
  if (cached) return cached;
  const rendered = new ImageResponse(cardMarkup(wine), {
    width: 1200,
    height: 630,
    fonts: FONTS,
  });
  const response = new Response(await rendered.arrayBuffer(), {
    headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' },
  });
  ctx.waitUntil(cache.put(request, response.clone()));
  return response;
}
