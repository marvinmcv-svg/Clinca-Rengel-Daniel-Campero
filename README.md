# Clínica Rengel, odontología

- `web/`: el sitio completo (inicio, tratamientos, casos, equipo, contacto).
- `site/`: los seis conceptos de la primera ronda. El sitio nace del concepto 1.

## Ver y editar

```bash
python3 -m http.server 8080 --directory web
```

Los textos y las páginas están en `tools/build_web.py`. Después de editar:

```bash
python3 tools/build_web.py
```

- Teléfono, dirección y tratamientos del formulario: `web/js/site.js`. El teléfono y la dirección también están en `tools/build_web.py`.
- Para sumar a un doctor: agrega su foto en `web/img/`, su sección en `TEAM` y su tarjeta en `HOME`.
- Estilos: `web/css/site.css`. Escenas 3D: `web/js/tooth.js` y `web/js/implant.js`. Modelos: `tools/make_geometry.py`.

## Publicar en Cloudflare

`wrangler.jsonc` ya apunta a `web/`.

```bash
npx wrangler deploy
```

## Recepción virtual

Responde con un guion escrito a partir de datos publicados por la clínica. Para conectar un modelo de IA más adelante, reemplaza la última respuesta de `reply` en `web/js/site.js` por una llamada a una función de servidor que guarde la clave. La clave nunca va en el navegador.
