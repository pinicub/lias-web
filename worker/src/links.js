// What a wine link points to (#45, ADR-043 of the app). Kept apart from the worker so
// `node --test` can check it without Cloudflare.

const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/**
 * Reads `/w/<code>`, `/wine/<uuid>` and their `/beta/…` versions, and the image of each one
 * under `/og/…` with `.png` at the end.
 * @returns {{ beta: boolean, ref: string, image: boolean } | null} `ref` is what
 *   `shared_wine(p_ref)` takes: a 7 character code or a wine id.
 */
export function parseWinePath(pathname) {
  let parts = pathname.split('/').filter(Boolean);
  const image = parts[0] === 'og';
  if (image) {
    parts = parts.slice(1);
    const last = parts.at(-1) ?? '';
    if (!last.endsWith('.png')) return null;
    parts[parts.length - 1] = last.slice(0, -4);
  }
  const beta = parts[0] === 'beta';
  if (beta) parts = parts.slice(1);
  if (parts.length !== 2) return null;
  const [kind, value] = parts;
  if (kind === 'w' && /^[0-9A-Za-z]{7}$/.test(value)) return { beta, ref: value, image };
  if (kind === 'w' && /^[0-9A-Za-z]{22}$/.test(value)) {
    const id = uuidFromCode(value);
    return id ? { beta, ref: id, image } : null;
  }
  if (kind === 'wine' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
    return { beta, ref: value.toLowerCase(), image };
  }
  return null;
}

/** The id of a 22 character link (the wine's id in base 62, as the app made them at first). */
export function uuidFromCode(code) {
  let number = 0n;
  for (const character of code) {
    const digit = ALPHABET.indexOf(character);
    if (digit < 0) return null;
    number = number * 62n + BigInt(digit);
  }
  if (number >= 1n << 128n) return null;
  const hex = number.toString(16).padStart(32, '0');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** The page's path for a link, and its image's: `/beta/w/aB3x9Kq` → `/og/beta/w/aB3x9Kq.png`. */
export function imagePath(pathname) {
  const clean = pathname.replace(/\/+$/, '');
  return `/og${clean}.png`;
}
