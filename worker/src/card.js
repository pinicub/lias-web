// The 1200×630 image of a shared wine: its bottle in the colour of the wine, glowing like the
// logo, with the name, producer and region in Fraunces. No words in one language, so it
// works for everybody.

const BG = '#031a1c';
const CREAM = '#f3e7c4';
const CREAM_SOFT = 'rgba(243, 231, 196, 0.68)';
const LIME = '#a3d13f';

// Glass and capsule for each type of wine (public.wine_type).
const BOTTLES = {
  red: { glass: '#5b1224', shine: '#8a2a3d', capsule: '#2b0710' },
  white: { glass: '#d9c77a', shine: '#f1e3a6', capsule: '#8a7a3a' },
  rose: { glass: '#e88f8f', shine: '#f6b9b2', capsule: '#a8505a' },
  sparkling: { glass: '#c7b061', shine: '#eadb98', capsule: '#e9c46a' },
  dessert: { glass: '#c7832a', shine: '#e7aa55', capsule: '#7a4a12' },
  fortified: { glass: '#4a1912', shine: '#74342a', capsule: '#1f0906' },
};

/** The bottle as an SVG data URI (Satori draws images, not inline SVG). */
export function bottleImage(type) {
  const { glass, shine, capsule } = BOTTLES[type] ?? BOTTLES.red;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 400" width="240" height="800">
  <path d="M45 10 Q45 0 55 0 H65 Q75 0 75 10 V110 C75 150 110 150 110 190 V378 Q110 396 92 396 H28 Q10 396 10 378 V190 C10 150 45 150 45 110 Z" fill="${glass}"/>
  <path d="M43 6 Q43 0 52 0 H68 Q77 0 77 6 V70 H43 Z" fill="${capsule}"/>
  <rect x="20" y="226" width="80" height="104" rx="5" fill="${CREAM}"/>
  <rect x="32" y="252" width="56" height="4" rx="2" fill="${glass}" opacity="0.8"/>
  <rect x="40" y="266" width="40" height="3" rx="1.5" fill="${glass}" opacity="0.5"/>
  <rect x="20" y="176" width="7" height="190" rx="3.5" fill="${shine}" opacity="0.55"/>
</svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

const escape = (text) =>
  String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Smaller type for longer names, so most fit in three lines. */
function nameSize(name) {
  const length = [...(name ?? '')].length;
  if (length > 60) return 50;
  if (length > 38) return 60;
  if (length > 22) return 70;
  return 84;
}

/** The HTML Satori renders for `wine` (a row of `shared_wine`). */
export function cardMarkup(wine) {
  const place = [wine.region_name, wine.designation].filter(Boolean).join(' · ');
  return `<div style="display:flex;width:1200px;height:630px;background:${BG};font-family:Fraunces;color:${CREAM};">
  <div style="display:flex;position:relative;width:440px;height:630px;align-items:center;justify-content:center;">
    <div style="display:flex;position:absolute;left:20px;top:115px;width:400px;height:400px;border-radius:200px;
      background-image:radial-gradient(circle, rgba(242,166,58,0.55) 0%, rgba(163,209,63,0.35) 35%, rgba(11,91,80,0.45) 60%, rgba(3,26,28,0) 72%);"></div>
    <img src="${bottleImage(wine.type)}" width="150" height="500" style="position:relative;" />
  </div>
  <div style="display:flex;flex-direction:column;justify-content:space-between;width:690px;padding:72px 64px 64px 0;">
    <div style="display:flex;font-size:30px;font-weight:500;color:${LIME};letter-spacing:1px;">Lias</div>
    <div style="display:flex;flex-direction:column;">
      <div style="display:flex;font-size:${nameSize(wine.name)}px;font-weight:500;line-height:1.08;">${escape(wine.name)}</div>
      <div style="display:flex;margin-top:22px;font-size:36px;color:${CREAM_SOFT};">${escape(wine.producer_name)}</div>
      ${place ? `<div style="display:flex;margin-top:10px;font-size:28px;color:${CREAM_SOFT};">${escape(place)}</div>` : ''}
    </div>
    <div style="display:flex;font-size:24px;color:${CREAM_SOFT};">liaswine.com</div>
  </div>
</div>`;
}
