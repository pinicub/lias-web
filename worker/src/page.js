// The page of a shared wine link. Chats read its Open Graph tags (the wine's name and producer,
// with the same image for every wine); people never see the wine here: they go to the home.

const escape = (text) =>
  String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** The HTML for `wine` (a row of `shared_wine`) at `pathname`. */
export function previewPage(pathname, wine, site) {
  const link = `${site}${pathname.replace(/\/+$/, '')}`;
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Lias</title>
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Lias">
  <meta property="og:url" content="${escape(link)}">
  <meta property="og:title" content="${escape(wine.name)}">
  <meta property="og:description" content="${escape(wine.producer_name)}">
  <meta property="og:image" content="${escape(site)}/preview.png?v=2">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Lias">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#031a1c">
  <style>html { background: #031a1c; } a { color: #f3e7c4; }</style>
  <script>
    // Not a 302: chats would follow it and preview the home. iMessage names itself like these bots.
    if (!/facebookexternalhit|twitterbot/i.test(navigator.userAgent)) location.replace('/');
  </script>
</head>
<body>
  <noscript><a href="/">Lias</a></noscript>
</body>
</html>`;
}
