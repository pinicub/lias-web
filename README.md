# lias-web

Sitio público de Lias en [liaswine.com](https://liaswine.com/): la home y la política de privacidad. HTML, CSS y JS estáticos, sin build ni dependencias; GitHub Pages sirve la rama `main` tal cual.

| Archivo | Qué es |
|---|---|
| `index.html` | Home con el logo animado |
| `privacy/index.html` | Política de privacidad (ES y EN, `data-l` marca cada idioma). La app enlaza a `/privacy/`: no cambies la URL |
| `404.html` | Página de error de Pages. Los enlaces de un vino (`/w/<código>`, `/beta/w/<código>` y los primeros `/wine/<id>`, #45) abren la app; sin ella, llevan a la home |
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
