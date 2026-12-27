"""Builds the static pages in web/ from the shared header, footer and page bodies below.

    python3 tools/build_web.py                     writes web/*.html
    python3 tools/build_web.py --preview DIR       writes a copy whose links name index.html, for viewers without folder URLs
"""
import json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'web')
WA_NUM = '59176616930'
MAP = 'https://www.google.com/maps/search/?api=1&amp;query=Cl%C3%ADnica%20Rengel%20Ballivi%C3%A1n%20763%20Santa%20Cruz%20de%20la%20Sierra&amp;query_place_id=ChIJGcuv4HHo8ZMRZY3HJUHasc0'
WA_ICON = re.search(r"wa: '(<svg.*?</svg>)'", open(ROOT + '/js/site.js', encoding='utf8').read())[1]
PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'

def wa(label): return f'<a class="wa" href="https://wa.me/{WA_NUM}?text=Hola%2C%20quisiera%20agendar%20una%20consulta%20dental%20en%20la%20Cl%C3%ADnica%20Rengel." target="_blank" rel="noopener">{WA_ICON}<span>{label}</span></a>'
def img(n, alt, w, h, style='', eager=False): return f'<img src="@img/{n}.webp" alt="{alt}" width="{w}" height="{h}"' + (f' style="{style}"' if style else '') + ('' if eager else ' loading="lazy"') + '>'
def ba(n, alt, w=1200, h=528): return f'<div class="ba" style="aspect-ratio:{w}/{h}">{img(n + "-antes", alt + ", antes", w, h)}<img class="b" src="@img/{n}-despues.webp" alt="{alt}, después" width="{w}" height="{h}" loading="lazy"><i></i><em>Antes</em><em>Después</em><input type="range" min="0" max="100" value="50" aria-label="Comparar antes y después: {alt}"></div>'
def vid(n, label, w, h): return f'<div class="vid"><video src="@video/{n}.mp4" poster="@img/v-{n}.webp" width="{w}" height="{h}" muted loop playsinline preload="none" aria-label="{label}"></video><button type="button" aria-label="Reproducir video"></button></div>'
def book(t='evaluacion', m=''):
    from urllib.parse import quote
    return f'@contacto/?t={t}' + (f'&amp;m={quote(m)}' if m else '')

NAV = [('tratamientos/', 'Tratamientos'), ('casos/', 'Casos'), ('equipo/', 'Equipo'), ('contacto/', 'Contacto')]
LD = json.dumps({"@context": "https://schema.org", "@type": "Dentist", "name": "Clínica Rengel, Odontología", "telephone": "+591 76616930",
  "address": {"@type": "PostalAddress", "streetAddress": "Calle Ballivián 763, 2.º piso, consultorio 210", "addressLocality": "Santa Cruz de la Sierra", "addressCountry": "BO"},
  "sameAs": ["https://www.instagram.com/dr.danielcampero/", "https://www.facebook.com/DrDanielCamperoB/"],
  "employee": [{"@type": "Person", "name": "Dr. Daniel Campero", "jobTitle": "Rehabilitación oral y estética dental"}, {"@type": "Person", "name": "Dr. Orlando Ossa", "jobTitle": "Especialista en implantología oral"}]}, ensure_ascii=False)

def page(path, title, desc, body, script=None, now=None):
    nav = ''.join(f'<a href="@{h}"{" aria-current=page" if h == now else ""}>{t}</a>' for h, t in NAV)
    return f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>{title}</title>
<meta name="description" content="{desc}">
<meta name="claude:search" content="{desc}">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f1f1ee">
<link rel="icon" href="@img/rengel.webp" type="image/webp"><link rel="preload" href="@fonts/albert-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="@css/site.css">
<script type="importmap">{{"imports":{{"three":"{'@js/vendor/three.module.min.js'}"}}}}</script>
<script type="application/ld+json">{LD}</script></head><body>
<a class="skip" href="#main">Ir al contenido</a><div class="bar-bg"></div>
<header class="top"><a class="brand" href="@"><img src="@img/rengel.webp" alt="" width="42" height="42"><span><b>Clínica Rengel</b><span>Odontología</span></span></a>
<nav aria-label="Principal">{nav}</nav><a class="cta" href="@contacto/">Agendar</a><button class="menu-b" type="button" aria-expanded="false" aria-label="Abrir menú"><i></i><i></i></button></header>
<main id="main">
{body}
</main>
<footer><p class="big">Porque cada sonrisa merece una segunda oportunidad.</p><div class="cols"><p>Calle Ballivián 763, entre el primer anillo y la calle Oruro<br>Clínica Rengel, 2.º piso, consultorio 210<br>Santa Cruz de la Sierra</p>
<ul><li><a href="{MAP}" target="_blank" rel="noopener">Abrir en Google Maps</a></li><li><a href="https://wa.me/{WA_NUM}" target="_blank" rel="noopener">WhatsApp 766 16930</a></li><li><a href="https://www.instagram.com/dr.danielcampero/" target="_blank" rel="noopener">Instagram</a></li><li><a href="https://www.facebook.com/DrDanielCamperoB/" target="_blank" rel="noopener">Facebook</a></li></ul>
<ul>{''.join(f'<li><a href="@{h}">{t}</a></li>' for h, t in NAV)}</ul></div></footer>
<script src="@js/vendor/gsap.min.js"></script><script src="@js/vendor/ScrollTrigger.min.js"></script><script src="@js/vendor/lenis.min.js"></script>
<script type="module" src="@js/site.js"></script>{f'<script type="module" src="@js/{script}"></script>' if script else ''}
</body></html>
'''

def row(h, slug, p, n, alt): return f'<li><h3><a href="@tratamientos/#{slug}">{h}</a></h3><p>{p}</p><div class="im">{img(n, alt, 600, 400)}</div></li>'
HOME = f'''<section class="story"><div class="pin"><div class="gl"><canvas role="img" aria-label="Modelo 3D de un diente restaurado: raíz, perno y corona"></canvas></div>
<span class="tag">Corona</span><span class="tag">Perno</span><span class="tag">Raíz</span>
<div class="t h"><h1>Cada sonrisa merece una <b>segunda oportunidad</b></h1></div>
<div class="t lead"><p>Odontología en la Clínica Rengel. Reconstruimos, reponemos y cuidamos tus dientes, en Santa Cruz de la Sierra.</p>{wa('Agendar por WhatsApp')}</div>
<div class="t st r"><h2>Primero, <b>salvar la raíz</b></h2><p>La endodoncia limpia el diente por dentro. Si la raíz se puede conservar, la pieza también.</p></div>
<div class="t st l"><h2>Segundo, <b>el perno</b></h2><p>Un soporte hecho a la medida de tu diente devuelve la estructura que se había perdido.</p></div>
<div class="t st r"><h2>Finalmente, <b>coronamos</b></h2><p>Una corona de cerámica protege todo. Se ve como un diente porque está hecha para parecer el tuyo.</p></div>
</div></section>
<section class="sec"><h2 data-in>Reparar, reponer, <b>embellecer</b></h2><ul class="list">
{row('Perno y corona', 'corona', 'Para dientes muy desgastados o rotos que todavía tienen una buena raíz.', 'lab-corona', 'Corona sobre modelo de yeso')}
{row('Carillas', 'carillas', 'Láminas de cerámica que corrigen forma y color en los dientes que más se ven.', 'lab-carillas', 'Dos carillas sobre modelo de yeso')}
{row('Puentes', 'puentes', 'Metal cerámica para recuperar una pieza ausente: estética y resistencia de la mano.', 'lab-puente', 'Puente de cuatro piezas')}
{row('Implantes', 'implantes', 'Una raíz nueva para sostener el diente que perdiste.', 'implante', 'Implante, pilar y corona')}
{row('Blanqueamiento', 'blanqueamiento', 'Para recuperar un tono más claro y parejo, sin perder lo natural.', 'lab-brillo', 'Dientes de cerámica con brillo natural')}</ul>
<a class="more" href="@tratamientos/">Ver todos los tratamientos</a></section>
<section class="sec case"><div class="hd"><h2 data-in>Casos reales, <b>sin filtros</b></h2><p>Pacientes de la clínica. Desliza para ver el cambio.</p></div>
{ba('sonrisa', 'Rehabilitación de la sonrisa con carillas', 1200, 676)}<div class="hd" style="padding-block:28px 70px"><a class="more" href="@casos/" style="margin:0">Ver todos los casos</a></div></section>
<section class="sec film" style="border:0"><div><h2 data-in>Mira cómo se <b>salva un diente</b></h2><p>El Dr. Campero filma su propio trabajo. Primero la endodoncia, después el perno. Así de cerca.</p></div>{vid('salvar-un-diente', 'Video del procedimiento: endodoncia y perno', 480, 852)}</section>
<section class="sec" style="padding-top:0"><h2 data-in>Te atienden <b>ellos</b></h2><div class="duo">
<a href="@equipo/#campero"><div class="im">{img('doctor', 'Retrato del Dr. Daniel Campero en el consultorio', 1002, 1002, 'aspect-ratio:1.25;object-position:50% 45%')}</div><h3>Dr. Daniel <b>Campero</b></h3><p>Rehabilitación oral y estética dental</p></a>
<a href="@equipo/#ossa"><div class="im">{img('dr-ossa', 'El Dr. Orlando Ossa saluda en la puerta del consultorio', 880, 960, 'aspect-ratio:.92')}</div><h3>Dr. Orlando <b>Ossa</b></h3><p>Especialista en implantología oral</p></a></div></section>
<section class="end" id="cita"><h2 class="sr">Agendar una cita</h2><div data-booking="sentence"></div></section>'''

def tx(slug, h, ps, im='', t='evaluacion', m='', cta='Agendar una evaluación'):
    return f'<section class="tx{"" if im else " solo"}" id="{slug}"><h2 data-in>{h}</h2><div>{"".join(f"<p>{p}</p>" for p in ps)}<a class="cta" href="{book(t, m)}">{cta}</a></div>{im}</section>'
TX = [
 ('corona', 'Perno y corona', tx('corona', 'Perno y <b>corona</b>', ['Cuando a un diente le queda poca estructura, el perno le da soporte y la corona lo cubre y lo protege.', 'Es la forma de conservar una pieza muy desgastada o rota que todavía tiene una buena raíz.'], img('lab-corona', 'Corona de cerámica sobre un modelo de yeso', 800, 600), 'corona', cta='Agendar por corona')),
 ('carillas', 'Carillas', tx('carillas', '<b>Carillas</b>', ['Láminas de cerámica que cubren la cara visible del diente para corregir forma y color.', 'Se trabajan con materiales como el disilicato de litio, que imita la translucidez de un diente. También hay carillas de resina.'], img('lab-carillas', 'Dos carillas de cerámica sobre un modelo de yeso', 800, 600), 'carillas', cta='Agendar por carillas')),
 ('puentes', 'Puentes', tx('puentes', '<b>Puentes</b>', ['Reemplazan una pieza ausente apoyándose en los dientes vecinos. Van fijos: no se quitan.', 'En metal cerámica combinan la resistencia que pide una muela con el aspecto de un diente.'], img('lab-puente', 'Puente de metal cerámica de cuatro piezas', 800, 600), 'puente', cta='Agendar por puente')),
 ('implantes', 'Implantes', tx('implantes', '<b>Implantes</b>', ['El implante reemplaza la raíz de un diente perdido. Sobre él va un pilar y, al final, la corona.', 'De implantología se ocupa el Dr. Orlando Ossa. La evaluación define si es la opción indicada para ti.'], img('implante', 'Modelo 3D de un implante: tornillo, pilar y corona', 1200, 900), 'implante', cta='Agendar por implante')),
 ('blanqueamiento', 'Blanqueamiento', tx('blanqueamiento', '<b>Blanqueamiento</b>', ['Aclara el tono natural de tus dientes. Antes se confirma que dientes y encías estén sanos.', 'No cambia el color de coronas ni carillas que ya tengas, por eso conviene planificarlo primero.'], img('lab-brillo', 'Dientes de cerámica con brillo natural', 800, 600), 'blanqueamiento', cta='Agendar por blanqueamiento')),
 ('diseno', 'Diseño de sonrisa', tx('diseno', 'Diseño digital <b>de sonrisa</b>', ['Forma, tamaño y color se planifican antes de tocar un diente. Así decides sobre algo que puedes ver.'], '', m='diseño digital de sonrisa')),
 ('endodoncia', 'Endodoncia', tx('endodoncia', '<b>Endodoncia</b>', ['Limpia el interior del diente cuando la caries o un golpe llegaron al nervio. El objetivo es quedarte con tu propia pieza.', 'En el video se ve completo: primero la endodoncia, después el perno.'], '<div style="max-width:300px">' + vid('salvar-un-diente', 'Video del procedimiento: endodoncia y perno', 480, 852).replace('class="vid"', 'class="vid" style="border-radius:26px"') + '</div>', m='endodoncia')),
 ('periodoncia', 'Encías', tx('periodoncia', 'Encías y <b>periodoncia</b>', ['Trata la encía, el hueso y todo lo que sostiene al diente. Si te sangran al cepillarte, conviene revisarlas pronto.'], '', m='encías')),
 ('cirugia', 'Cirugía bucal', tx('cirugia', 'Cirugía <b>bucal</b>', ['Incluye la extracción de terceros molares, las muelas del juicio. Primero se revisa la posición de la pieza y se te explica el procedimiento.'], '', m='cirugía bucal')),
 ('ninos', 'Para niños', tx('ninos', 'Odontología <b>para niños</b>', ['La odontopediatría cuida los dientes de leche y acompaña el recambio. También es una buena forma de que la primera visita no sea por dolor.'], '', m='odontopediatría', cta='Agendar para mi hijo o hija')),
]
FAQ = [('¿Cuánto cuesta un tratamiento?', 'Depende de tu caso, por eso el costo se define en la evaluación. Escríbenos y la agendamos.'),
 ('¿Cuál es el horario de atención?', 'Se atiende con cita. Propón el día y el turno que te quedan bien, y el consultorio te confirma la hora por WhatsApp.'),
 ('¿Y si tengo dolor hoy?', 'Escríbenos por WhatsApp y cuéntanos qué pasa. Si tienes hinchazón con fiebre, o te cuesta respirar o tragar, ve a emergencias ahora.'),
 ('No sé qué tratamiento necesito. ¿Qué elijo?', 'Una evaluación. Como dice el Dr. Campero, “cada paciente tiene un diagnóstico distinto, por ello cada uno recibe su tratamiento adecuado”.')]
faq = '<div class="faq">' + ''.join(f'<details><summary>{q}{PLUS}</summary><p>{a}</p></details>' for q, a in FAQ) + '</div>'
TREAT = f'''<section class="intro"><div><h1>Un diente perdido <b>también vuelve</b></h1><p>Desde una carilla hasta un implante completo. Elige lo que te interesa o pide una evaluación si no estás seguro.</p><a class="cta" href="{book()}" style="margin-top:28px;min-height:52px">Agendar una evaluación</a></div><div class="gl"><canvas role="img" aria-label="Modelo 3D de un implante dental: tornillo, pilar y corona"></canvas></div></section>
<div class="guide"><aside><nav aria-label="Tratamientos">{''.join(f'<a href="#{s}">{t}</a>' for s, t, _ in TX)}</nav></aside><div>{''.join(b for *_, b in TX)}</div></div>
<section class="end"><h2 data-in>Antes de <b>escribirnos</b></h2>{faq}</section>'''

LAB = [('lab-molar', 'Corona de un molar'), ('lab-puente2', 'Puente de cuatro piezas'), ('lab-arcada', 'Puente sobre el modelo'), ('lab-carillas', 'Carillas en dientes centrales'), ('lab-brillo', 'Textura y brillo'), ('lab-puente', 'Puente de metal cerámica'), ('lab-corona', 'Corona y perno')]
def case(n, h, p, w=1200, hh=528): return f'<figure>{ba(n, re.sub("<.*?>", "", h), w, hh)}<figcaption><h2>{h}</h2><p>{p}</p></figcaption></figure>'
CASES = f'''<section class="short"><h1>Casos reales, <b>sin filtros</b></h1><p>Son pacientes de la clínica. Desliza sobre cada imagen y compara. Cada boca es distinta, así que tu resultado también lo será.</p></section>
<section class="cs dark">
{case('sonrisa', 'Volver a <b>sonreír</b>', 'Carillas en los dientes que más se ven, para recuperar forma y un color parejo.', 1200, 676)}
{case('caso2', 'Dos coronas <b>centrales</b>', 'Los dientes preparados y, después, las coronas ya colocadas junto a sus vecinos.')}
{case('caso1', 'Que no se <b>note</b>', 'Coronas de cerámica en los dientes de adelante, con el brillo y la forma de un diente natural.')}
<figure class="sq">{ba('caso3', 'Puente en la zona de las muelas', 900, 900)}<figcaption><h2>Masticar <b>de los dos lados</b></h2><p>Un puente de metal cerámica ocupa el lugar de la pieza ausente y completa la línea de la mordida.</p></figcaption></figure>
<div class="lab"><h2 data-in>Antes de la boca, <b>el modelo</b></h2><ul tabindex="0" aria-label="Galería de piezas" data-lenis-prevent-touch>{''.join(f'<li>{img(n, a, 700, 700)}<p>{a}</p></li>' for n, a in LAB)}</ul></div></section>
<section class="end"><h2 data-in>El próximo caso puede ser <b>el tuyo</b></h2>{wa('Agendar por WhatsApp')}</section>'''

TEAM = f'''<section class="short"><h1>Primero entender, <b>después tratar</b></h1><p>Un equipo que se reparte el trabajo según lo que tu boca necesita: reconstruir, reponer o embellecer.</p></section>
<section class="who" id="campero"><div class="pic">{img('doctor', 'Retrato del Dr. Daniel Campero en el consultorio', 1002, 1002, 'aspect-ratio:1.12;object-position:50% 45%', True)}</div><div><h2>Dr. Daniel <b>Campero</b></h2><p class="role">Rehabilitación oral y estética dental</p><p>Trabaja carillas, coronas, pernos y puentes, y documenta sus casos en foto y video para que veas el proceso, no solo el final.</p><a class="more" href="https://www.instagram.com/dr.danielcampero/" target="_blank" rel="noopener">Ver su trabajo en Instagram</a></div></section>
<section class="who rev" id="ossa"><div class="pic">{img('dr-ossa', 'El Dr. Orlando Ossa saluda en la puerta del consultorio', 880, 960, 'aspect-ratio:1.12;object-position:50% 38%')}</div><div><h2>Dr. Orlando <b>Ossa</b></h2><p class="role">Especialista en implantología oral</p><p>Se ocupa de los implantes: la raíz nueva que sostiene al diente que falta. También es quien te guía en el video para llegar al consultorio.</p><a class="more" href="https://www.instagram.com/dr.orlandoossapalenque/" target="_blank" rel="noopener">Ver su trabajo en Instagram</a></div></section>
<section class="quote"><p>“La mejor parte de los tratamientos, lograr ver el cambio y la felicidad del paciente.”</p><cite>Dr. Daniel Campero</cite></section>
<section class="who" style="padding-top:clamp(80px,11vw,170px);align-items:center"><div class="pic">{img('doctor-guante', 'El Dr. Campero sostiene un modelo transparente de un molar', 1350, 735, 'aspect-ratio:1.12;object-position:44% 50%')}</div><div><h2>Tu caso, <b>explicado</b></h2><p>En la evaluación se revisa tu boca, se te cuenta qué opciones hay y se define el costo. Con eso decides.</p><a class="cta" href="{book()}" style="margin-top:26px;min-height:52px">Agendar una evaluación</a></div></section>'''

WAY = [('ruta-esquina', 'Esquina con el letrero de la calle Ballivián', 'Busca la calle Ballivián, entre el primer anillo y la calle Oruro.'), ('ruta-fachada', 'Fachada del Centro de Especialidades Médicas', 'En el 763 verás el Centro de Especialidades Médicas de la Clínica Rengel.'), ('ruta-entrada', 'Entrada de la Clínica Rengel', 'Entra y toma el ascensor hasta el segundo piso.'), ('ruta-puerta', 'Puerta del consultorio 210', 'Es la puerta 210. Ahí te esperamos.')]
CONTACT = f'''<section class="cita"><div><h1>Pide tu cita <b>en tres pasos</b></h1><p>Elige, y tu mensaje de WhatsApp queda escrito. Solo tienes que enviarlo.</p>
<dl class="facts"><div><dt>WhatsApp</dt><dd><a href="https://wa.me/{WA_NUM}" target="_blank" rel="noopener">766 16930</a></dd></div><div><dt>Horario</dt><dd>Con cita. El consultorio te confirma la hora.</dd></div><div><dt>Dirección</dt><dd>Calle Ballivián 763, 2.º piso, consultorio 210</dd></div></dl></div>
<div class="panel"><h2 class="sr">Formulario de cita</h2><div data-booking="steps"></div></div></section>
<section class="way" id="llegar"><h2 data-in>De la calle <b>al consultorio</b></h2><div class="in2">{vid('como-llegar', 'Recorrido desde la calle hasta el consultorio, con el Dr. Orlando Ossa', 480, 854)}<div><ol>{''.join(f'<li>{img(n, a, 480, 600)}<p>{p}</p></li>' for n, a, p in WAY)}</ol><a class="more" href="{MAP}" target="_blank" rel="noopener">Abrir en Google Maps</a></div></div></section>'''

PAGES = [
 ('index.html', 'Clínica Rengel, Odontología en Santa Cruz de la Sierra', 'Coronas, carillas, puentes, implantes y odontología integral en la Clínica Rengel, Santa Cruz de la Sierra. Agenda tu cita por WhatsApp.', HOME, 'tooth.js', None),
 ('tratamientos/index.html', 'Tratamientos dentales | Clínica Rengel', 'Perno y corona, carillas, puentes, implantes, blanqueamiento, endodoncia, periodoncia, cirugía bucal y odontopediatría en Santa Cruz de la Sierra.', TREAT, 'implant.js', 'tratamientos/'),
 ('casos/index.html', 'Casos reales: antes y después | Clínica Rengel', 'Casos reales de carillas, coronas y puentes de la Clínica Rengel. Desliza y compara el antes y el después.', CASES, None, 'casos/'),
 ('equipo/index.html', 'Equipo: Dr. Campero y Dr. Ossa | Clínica Rengel', 'Dr. Daniel Campero, rehabilitación oral y estética dental, y Dr. Orlando Ossa, especialista en implantología oral, en Santa Cruz de la Sierra.', TEAM, None, 'equipo/'),
 ('contacto/index.html', 'Agenda tu cita | Clínica Rengel, Santa Cruz', 'Pide tu cita dental por WhatsApp en tres pasos. Calle Ballivián 763, 2.º piso, consultorio 210, Santa Cruz de la Sierra.', CONTACT, None, 'contacto/'),
 ('404.html', 'Página no encontrada | Clínica Rengel', 'Esta página no existe.', '<section class="oops"><h1>Aquí falta <b>una pieza</b></h1><p style="margin:22px 0 28px;font-size:19px">La página que buscas no existe o cambió de lugar.</p><p><a class="cta" href="@">Volver al inicio</a></p></section>', None, None),
]
def build(out, preview=False):
    for path, title, desc, body, script, now in PAGES:
        up = '/' if path == '404.html' and not preview else '../' * path.count('/') or './'
        s = page(path, title, desc, body, script, now)
        if preview:
            s = re.sub(r'href="@((?:[a-z]+/)?)(?=["?#])', r'href="@\1index.html', s)
        s = re.sub(r'(?<=["\'])@(?=[a-z"\'?#])', up, s)
        f = os.path.join(out, path); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf8').write(s)
    print('built', len(PAGES), 'pages in', out)
if __name__ == '__main__':
    build(sys.argv[2], True) if sys.argv[1:2] == ['--preview'] else build(ROOT)
