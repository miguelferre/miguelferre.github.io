# miguelferre.github.io

Portfolio de proyectos personales. Sitio estático con Astro, servido en https://miguelferre.github.io/. Bilingüe: español en la raíz, inglés bajo `/en/`.

## Estructura

- `src/data/proyectos.yaml`: los proyectos, con cada texto en `{ es, en }`. Es el único fichero que hay que tocar para añadir o cambiar uno.
- `src/i18n/ui.ts`: textos de la interfaz y de las páginas fijas en los dos idiomas, y las rutas de cada página por idioma.
- `src/components/vistas/`: las tres vistas (portada, ficha del revisor, ficha de exploración). Las páginas de `src/pages/` y `src/pages/en/` solo las envuelven con el idioma.
- `public/capturas/`: capturas de los proyectos live. Se regeneran con `npm run capturas` (Playwright con Brave).
- `public/figuras3d/<ave>/`: las once figuras (página, vídeo a 720 y 1200 px e imagen fija) en las nueve paletas. Se generan con Blender fuera de este repo y se copian aquí.
- `src/components/Pajaros.astro` y `src/data/pajaros.json`: los nueve pájaros escondidos. Al pulsar uno, la página, el relieve y las figuras pasan a sus colores.
- `src/relieve/` y `src/components/RelieveVivo.astro`: el relieve en movimiento de la portada y del pie (WebGL2, con imagen fija de respaldo).
- `public/compartir-es-1.jpg` y `compartir-en-1.jpg`: imagen de la tarjeta al compartir el enlace (1200 × 630), sacada de la portada con `python scripts/og_image.py`. Si cambia el dibujo, sube el número: las redes guardan la imagen por su dirección. `og-image.png` es la misma, para enlaces antiguos.
- `public/informes/`: informe de ejemplo del revisor (copia del `docs/demo` del repo `human-ai-governance`).
- `public/cv/`: CV en PDF (ES y EN), versión web sin teléfono. Se generan fuera de este repo (`cv/build_cv.py` con las variantes `web_es` y `web_en`) y se copian aquí.

## Desarrollo

```bash
npm install
npm run dev
```

El despliegue lo hace GitHub Actions en cada push a `main` (`.github/workflows/deploy.yml`).
