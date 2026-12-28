# Clínica Rengel, odontología

- `web/`: el sitio completo en español, y en inglés dentro de `web/en/`: inicio, 10 tratamientos, 7 casos, equipo, primera visita y contacto.
- `films/`: los videos animados de la marca y de los servicios, hechos en código, con su música.
- `site/`: los seis conceptos de la primera ronda. El sitio nace del concepto 1.
- `mockups/`: diez portadas nuevas y su galería, publicadas aparte en https://clinica-rengel-mockups.marvinmcv.workers.dev. Se arman con `python3 tools/build_mockups.py` y se publican con `npx wrangler deploy` desde `mockups/`.
- `mockups/partes/`: diez partes del sitio rediseñadas y un tablero que las une, publicadas en https://clinica-rengel-mockups.marvinmcv.workers.dev/partes/. Se arman y publican junto con las portadas. Las imágenes del tablero salen de `tools/shots.py`.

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

Se ven en el navegador abriendo `films/` desde un servidor local: `films/?f=marca`, `&v=1` para vertical, `films/?f=servicios&s=implantes`, y `&l=en` para inglés. Para exportar uno (necesita Node con Playwright, ffmpeg y Python con numpy y scipy):

```bash
node films/render.mjs "servicios&s=implantes" implantes.mp4
```

Copias livianas y portadas para el sitio:

```bash
films/web.sh carpeta-con-mp4 web/video/films
```

## Publicar en Cloudflare

`wrangler.jsonc` ya apunta a `web/`. `worker.js` solo sirve los videos por partes, como los pide el iPhone.

```bash
npx wrangler deploy
```

## Recepción virtual

Responde con un guion escrito a partir de datos publicados por la clínica. Para conectar un modelo de IA más adelante, reemplaza la última respuesta de `reply` en `web/js/site.js` por una llamada a una función de servidor que guarde la clave. La clave nunca va en el navegador.
