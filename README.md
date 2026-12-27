# lias-web

Sitio público de Lias en [liaswine.com](https://liaswine.com/): la home y la política de privacidad. HTML, CSS y JS estáticos, sin build ni dependencias; GitHub Pages sirve la rama `main` tal cual.

| Archivo | Qué es |
|---|---|
| `index.html` | Home con el logo animado |
| `privacy/index.html` | Política de privacidad (ES y EN, `data-l` marca cada idioma). La app enlaza a `/privacy/`: no cambies la URL |
| `404.html` | Página de error de Pages. Los enlaces de un vino (`/w/<código>`, `/beta/w/<código>` y los primeros `/wine/<id>`, #45) abren la app; sin ella los atiende el Worker (abajo), y esta página solo queda de respaldo si el Worker no está |
| `worker/` | Cloudflare Worker de los enlaces de un vino (ADR-043 y ADR-060 de la app) |
| `preview.png` | Imagen de 1200×630 de la vista previa de esos enlaces: las ondas del icono de la app y «Lias», igual para todos. Si cambia, sube el `?v=` en `worker/src/page.js`: los chats la guardan |
| `.well-known/apple-app-site-association` | Universal Links: `/w/*` (y `/wine/*`) abre la app de prod y `/beta/w/*` (y `/beta/wine/*`) Lias β. `.nojekyll` hace que Pages lo publique |
| `.well-known/assetlinks.json` | App Links de Android: deja que la app abra los enlaces de un vino en vez del navegador. Lleva cada paquete (`com.pinicub.wineapp` y `com.pinicub.wineapp.dev`, Lias β) con las huellas SHA-256 de los certificados que lo firman; qué rutas abre cada uno lo dice el manifiesto de la app (`/w/*` y `/wine/*` en prod, `/beta/…` en Lias β). La huella de *Play App Signing* sale de Play Console (*Integridad de la app*) |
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

## Enlaces de un vino compartido (`worker/`)

Un Cloudflare Worker responde en `liaswine.com/w/*`, `/wine/*`, `/beta/w/*` y `/beta/wine/*`. Todo lo demás sigue en GitHub Pages.

- Con la app instalada, el Universal Link abre la app y nunca llega aquí.
- Sin la app, el enlace lleva a la home. La web no enseña el vino.
- WhatsApp, iMessage o X leen las etiquetas Open Graph: el nombre del vino, la bodega y `preview.png`.
- Lee el vino con la RPC `shared_wine` de Supabase: prod para `/w/…` y dev para `/beta/…`. Si el vino no existe, redirige a la home.

```bash
cd worker
pnpm install
pnpm test                      # los enlaces y las etiquetas
pnpm dev                       # en local; .dev.vars con SUPABASE_*_URL y SUPABASE_*_ANON_KEY
pnpm wrangler login            # una vez
pnpm wrangler secret put SUPABASE_PROD_ANON_KEY
pnpm wrangler secret put SUPABASE_DEV_ANON_KEY
pnpm deploy
```

Para probar la vista previa: el [Sharing Debugger](https://developers.facebook.com/tools/debug/) o mandarte el enlace por WhatsApp.
