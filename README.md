# Clínica Rengel, odontología: seis conceptos de sitio web

Seis páginas de inicio funcionales para comparar y elegir una. Sitio estático, sin compilación.

```bash
python3 -m http.server 8080 --directory site
```

- `site/index.html`: comparador. Cada concepto vive en su carpeta numerada.
- `site/shared/core.js`: datos de la clínica, reserva por WhatsApp, recepción virtual, antes y después, video y scroll (GSAP, Lenis).
- `site/shared/stage.js`: escena de Three.js. Sin WebGL o con movimiento reducido, las páginas usan una versión estática.
- `tools/make_geometry.py`: genera los modelos 3D (dientes, perno, corona, letras).

La recepción virtual de los conceptos responde con un guion. En el sitio final se conecta a un modelo de IA en `reply`.
Antes de publicar, confirma por escrito el consentimiento de los pacientes que aparecen en fotos y videos.
