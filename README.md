# lias-web

Sitio público de Lias en [liaswine.com](https://liaswine.com/): la home y la política de privacidad. HTML, CSS y JS estáticos, sin build ni dependencias; GitHub Pages sirve la rama `main` tal cual.

| Archivo | Qué es |
|---|---|
| `index.html` | Home con el logo animado |
| `privacy/index.html` | Política de privacidad (ES y EN, `data-l` marca cada idioma). La app enlaza a `/privacy/`: no cambies la URL |
| `404.html` | Página de error de Pages. Los enlaces de un vino (`/w/<código>`, `/beta/w/<código>` y los primeros `/wine/<id>`, #45) abren la app; sin ella los atiende el Worker (abajo), y esta página solo queda de respaldo si el Worker no está |
| `worker/` | Cloudflare Worker de la vista previa de un vino compartido (ADR-043 de la app) |
| `.well-known/apple-app-site-association` | Universal Links: `/w/*` (y `/wine/*`) abre la app de prod y `/beta/w/*` (y `/beta/wine/*`) Lias β. `.nojekyll` hace que Pages lo publique |
| `styles.css` | Colores sacados del icono de la app y tipografía |
| `site.js` | Idioma: elige ES o EN (por `#es`/`#en`, la última elección o el navegador) y el selector del footer. Sin JavaScript se ven los dos |
| `lees.js` | El logo: un shader WebGL con anillos en degradado que se remueven como en el *bâtonnage*. Con *Reduce Motion* se queda quieto |
| `fonts/` | Fraunces Soft, la misma de los títulos de la app (licencia SIL OFL en `Fraunces-OFL.txt`) |

## Actualizar la política

El texto fuente está en el repo de la app (`docs/legal/privacy-policy.md`). Si cambia, copia el texto dentro de `<main>` de `privacy/index.html` y actualiza la fecha.

## Probar en local

```bash
python3 -m http.server 8765
```

y abre http://localhost:8765.

## Vista previa de un vino compartido (`worker/`)

Un Cloudflare Worker responde en `liaswine.com/w/*`, `/wine/*`, `/beta/w/*`, `/beta/wine/*` y `/og/*`. Todo lo demás sigue en GitHub Pages.

- `/w/aB3x9Kq` → una página con el vino y sus etiquetas Open Graph, para que WhatsApp, iMessage o X lo muestren. Con la app instalada, el Universal Link abre la app y nunca llega aquí.
- `/og/w/aB3x9Kq.png` → la imagen de 1200×630 de esa vista previa (`workers-og`), que queda un día en la caché.
- Lee el vino con la RPC `shared_wine` de Supabase: prod para `/w/…` y dev para `/beta/…`. Si el vino no existe, lleva a la home.
- `fonts/` lleva cortes estáticos de Fraunces Soft, porque Satori no lee las fuentes variables de la web:
  `python3 -m fontTools.varLib.instancer ../fonts/FrauncesSoft-Medium.ttf opsz=72 -o fonts/FrauncesSoft-Medium-opsz72.ttf`.

```bash
cd worker
pnpm install
pnpm test                      # cómo se leen los enlaces
pnpm dev                       # en local; .dev.vars con SUPABASE_*_URL y SUPABASE_*_ANON_KEY
pnpm wrangler login            # una vez
pnpm wrangler secret put SUPABASE_PROD_ANON_KEY
pnpm wrangler secret put SUPABASE_DEV_ANON_KEY
pnpm deploy
```

Para probar la vista previa: el [Sharing Debugger](https://developers.facebook.com/tools/debug/) o mandarte el enlace por WhatsApp.
