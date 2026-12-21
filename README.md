# lias-web

Sitio público de Lias en [liaswine.com](https://liaswine.com/): la home y la política de privacidad. HTML, CSS y JS estáticos, sin build ni dependencias; GitHub Pages sirve la rama `main` tal cual.

| Archivo | Qué es |
|---|---|
| `index.html` | Home con el logo animado |
| `privacy/index.html` | Política de privacidad (ES y EN). La app enlaza a `/privacy/`: no cambies la URL |
| `styles.css` | Colores sacados del icono de la app y tipografía |
| `lees.js` | El logo: un shader WebGL con anillos en degradado que se remueven como en el *bâtonnage*. Con *Reduce Motion* se queda quieto |
| `fonts/` | Fraunces Soft, la misma de los títulos de la app (licencia SIL OFL en `Fraunces-OFL.txt`) |

## Actualizar la política

El texto fuente está en el repo de la app (`docs/legal/privacy-policy.md`). Si cambia, copia el texto dentro de `<main>` de `privacy/index.html` y actualiza la fecha.

## Probar en local

```bash
python3 -m http.server 8765
```

y abre http://localhost:8765.
