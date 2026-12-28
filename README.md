# Clínica Rengel, odontología

- `web/`: el sitio completo en español, y en inglés dentro de `web/en/`: inicio, 10 tratamientos, 7 casos, equipo, primera visita y contacto.
- `films/`: los videos animados de la marca y de los servicios, hechos en código, con su música. `films/v2/` es la tanda actual y `films/antes/` la primera.
- `site/`: los seis conceptos de la primera ronda. El sitio nace del concepto 1.
- `mockups/`: diez portadas nuevas y su galería, publicadas aparte en https://clinica-rengel-mockups.marvinmcv.workers.dev. Se arman con `python3 tools/build_mockups.py` y se publican con `npx wrangler deploy` desde `mockups/`.
- `mockups/partes/`: diez partes del sitio rediseñadas y un tablero que las une. Se arman junto con las portadas, y quedan en `/partes/` la próxima vez que se publique `mockups/` en Cloudflare. Las imágenes del tablero salen de `tools/shots.py`.

## Ver y editar

```bash
python3 -m http.server 8080 --directory web
```

Los textos en los dos idiomas están en `tools/content.py` (tratamientos, casos, preguntas, primera visita) y las páginas en `tools/build_web.py`. Cada texto se escribe `T('español', 'english')`. No edites los HTML de `web/` a mano. Después de editar:

```bash
python3 tools/build_web.py
```

- Teléfono, dirección, tratamientos del formulario y respuestas de la recepción: `web/js/site.js`. El teléfono y la dirección también están en `tools/build_web.py`.
- Para sumar a un doctor: agrega su foto en `web/img/` y su sección en la parte `team` de `tools/build_web.py`.
- Para sumar un caso: sus fotos en `web/img/` y una entrada en `cases` de `tools/content.py`. La página se crea sola.
- Animación con el scroll: `web/js/motion.js`.
- Estilos: `web/css/site.css`. Escenas 3D: `web/js/tooth.js` y `web/js/implant.js`. Modelos: `tools/make_geometry.py`.

## Videos

La tanda que usa el sitio está en `films/v2/` y su guion en `films/v2/MOTION.md`. Primero se dibuja el 3D de cada cuadro y después se pone el texto encima, así que cambiar un texto no obliga a repetir el 3D. Necesita Node con Playwright, ffmpeg y Python con numpy y scipy (y scikit-image solo para volver a esculpir las piezas con `sculpt.py`).

Todos los videos animados, en los dos idiomas (tarda unas dos horas; si se corta, se retoma donde quedó):

```bash
films/v2/all.sh carpeta-de-trabajo
```

Los dos videos grabados en el consultorio, recortados de nuevo a partir de los originales de `films/antes/`:

```bash
node films/v2/clips.mjs films/antes carpeta-de-trabajo
```

```bash
node films/v2/render.mjs film "clips&s=como-llegar" carpeta-de-trabajo como-llegar.mp4
```

Copias livianas y portadas para el sitio (una vez para español y otra para la carpeta `en`):

```bash
films/web.sh carpeta-de-trabajo/out web/video/films
```

La primera tanda se conserva en `films/antes/`, y su código en `films/marca.js` y `films/servicios.js`. El video que compara las dos tandas:

```bash
node films/v2/comparar.mjs carpeta-de-trabajo/out carpeta-temporal comparacion.mp4
```

## Publicar en Cloudflare

`wrangler.jsonc` ya apunta a `web/`. `worker.js` solo sirve los videos por partes, como los pide el iPhone.

```bash
npx wrangler deploy
```

## Recepción virtual

Responde con un guion escrito a partir de datos publicados por la clínica. Para conectar un modelo de IA más adelante, reemplaza la última respuesta de `reply` en `web/js/site.js` por una llamada a una función de servidor que guarde la clave. La clave nunca va en el navegador.
