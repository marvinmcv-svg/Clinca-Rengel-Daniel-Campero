#!/usr/bin/env python3
"""Assembles the ten home page designs into mockups/dist, ready to serve or deploy.
Each design lives in mockups/p/<slug>.html: a first line 'title | description | theme colour | fonts', then its style, markup and script."""
import re, shutil, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; M = R / 'mockups'; D = M / 'dist'
if D.exists(): shutil.rmtree(D)
D.mkdir()
for a, b in [(M / 'shared', 'shared'), (M / 'fonts', 'fonts'), (R / 'web/js/vendor', 'vendor'), (R / 'site/assets/geo', 'geo'), (R / 'web/img', 'img')]:
    shutil.copytree(a, D / b)
(D / 'films').mkdir()
for f in (R / 'web/video/films').glob('*.*'): shutil.copy(f, D / 'films')
for n in ('salvar-un-diente', 'como-llegar'): shutil.copy(R / f'web/video/{n}.mp4', D / 'films'); shutil.copy(R / f'web/img/v-{n}.webp', D / f'films/{n}.webp')
if (M / 'thumbs').exists(): shutil.copytree(M / 'thumbs', D / 'thumbs')
FACE = lambda n: f'@font-face{{font-family:"{n}";src:url(../fonts/{n}.woff2) format("woff2");font-weight:100 900;font-stretch:50% 150%;font-display:swap}}'
TOP = lambda links, cta: '<header class="top"><a class="brand" href="#inicio"><img src="../img/rengel.webp" alt=""><span><b>Clínica Rengel</b><span>Odontología</span></span></a><nav aria-label="Principal">' + ''.join(f'<a href="#{h}">{t}</a>' for h, t in links) + f'</nav><a class="cta" href="#cita">{cta}</a></header>'
FOOT = '<footer class="ft" id="lugar"><p><b>Calle Ballivián 763, primer anillo</b>Clínica Rengel, 2.º piso, consultorio 210<br>Santa Cruz de la Sierra, Bolivia</p><p><a data-map>Abrir en Google Maps</a><br><a href="https://wa.me/59176616930" target="_blank" rel="noopener">WhatsApp 766 16930</a></p><p><a href="https://www.instagram.com/dr.danielcampero/" target="_blank" rel="noopener">Instagram</a><br><a href="https://www.facebook.com/DrDanielCamperoB/" target="_blank" rel="noopener">Facebook</a></p></footer>'
for f in M.glob('p/*.html'):
    head, body = f.read_text().split('\n', 1); title, desc, theme, fonts = [x.strip() for x in head.split('|')]; n = f.stem.split('-')[0]
    style, rest = body.split('</style>', 1); style = style.split('<style>', 1)[1]
    rest = re.sub(r'\{\{top:(.*?)\|(.*?)\}\}', lambda m: TOP([p.split('=') for p in m[1].split(',')], m[2]), rest).replace('{{foot}}', FOOT)
    markup, script = rest.split('<script type="module">', 1)
    html = f'''<!DOCTYPE html>
<html lang="es" data-n="{n}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{title} | Clínica Rengel</title><meta name="description" content="{desc}"><meta name="robots" content="noindex"><meta name="theme-color" content="{theme}"><link rel="icon" href="../img/rengel.webp">
<style>html,body{{background:{theme}}}{"".join(FACE(x) for x in fonts.split())}</style><link rel="stylesheet" href="../shared/core.css"><style>{style}</style>
<script type="importmap">{{"imports":{{"three":"../vendor/three.module.min.js"}}}}</script></head><body><a class="skip" href="#cita">Ir a agendar</a>{markup}
<script src="../vendor/gsap.min.js"></script><script src="../vendor/ScrollTrigger.min.js"></script><script src="../vendor/SplitText.min.js"></script><script src="../vendor/lenis.min.js"></script><script type="module">{script}</body></html>'''
    (D / f.stem).mkdir(); (D / f.stem / 'index.html').write_text(html)
if (M / 'index.html').exists(): shutil.copy(M / 'index.html', D)
# Ten improved parts of the live site: mockups/partes/p/<slug>.html (first line is the title), tied together by the board in mockups/partes/index.html.
Q = D / 'partes'; Q.mkdir(); shutil.copy(R / 'web/fonts/albert-sans.woff2', D / 'fonts'); shutil.copy(M / 'partes/index.html', Q); shutil.copytree(M / 'partes/shots', Q / 'shots')
for f in (M / 'partes/p').glob('*.html'):
    title, body = f.read_text().split('\n', 1); style, rest = body.split('</style>', 1); style = style.split('<style>', 1)[1]; markup, script = rest.split('<script type="module">', 1)
    (Q / f.stem).mkdir(); (Q / f.stem / 'index.html').write_text(f'''<!DOCTYPE html>
<html lang="es" data-s="{f.stem}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{title} | Clínica Rengel</title><meta name="robots" content="noindex"><link rel="icon" href="../../img/rengel.webp">
<style>@font-face{{font-family:albert;src:url(../../fonts/albert-sans.woff2) format("woff2");font-weight:100 900;font-display:swap}}</style><link rel="stylesheet" href="../../shared/core.css"><link rel="stylesheet" href="../../shared/parte.css"><style>{style}</style>
<script type="importmap">{{"imports":{{"three":"../../vendor/three.module.min.js"}}}}</script></head><body>{markup}
<script src="../../vendor/gsap.min.js"></script><script type="module">{script}<script type="module" src="../../shared/parte.js"></script></body></html>''')
(D / '_headers').write_text('/*\n  X-Robots-Tag: noindex\n  X-Content-Type-Options: nosniff\n')
print('built', len(list(D.glob('[0-9]*'))), 'designs')
