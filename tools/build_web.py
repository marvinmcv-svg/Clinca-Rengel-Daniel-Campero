"""Builds web/ (Spanish) and web/en/ (English) from tools/content.py and the page layouts below.

    python3 tools/build_web.py                     writes web/
    python3 tools/build_web.py --preview DIR       writes a copy whose links name index.html, for viewers without folder URLs
"""
import json, os, re, struct, sys
from urllib.parse import quote
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import content

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'web')
SITE = 'https://clinica-rengel.marvinmcv.workers.dev/'  # change when the clinic has its own domain
WA_NUM = '59176616930'
MAP = 'https://www.google.com/maps/search/?api=1&amp;query=Cl%C3%ADnica%20Rengel%20Ballivi%C3%A1n%20763%20Santa%20Cruz%20de%20la%20Sierra&amp;query_place_id=ChIJGcuv4HHo8ZMRZY3HJUHasc0'
WA_ICON = re.search(r"wa: '(<svg.*?</svg>)'", open(ROOT + '/js/site.js', encoding='utf8').read())[1]
PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
EN = False
def T(es, en): return en if EN else es
plain = lambda s: re.sub('<.*?>', '', s)

def size(n):
    b = open(f'{ROOT}/img/{n}.webp', 'rb').read(64); k = b[12:16]
    if k == b'VP8 ': return struct.unpack('<HH', b[26:30])
    if k == b'VP8L': v = struct.unpack('<I', b[21:25])[0]; return (v & 0x3fff) + 1, (v >> 14 & 0x3fff) + 1
    return int.from_bytes(b[24:27], 'little') + 1, int.from_bytes(b[27:30], 'little') + 1
def img(n, alt, style='', eager=False, sizes='(max-width:800px) 94vw, 50vw', cls=''):
    w, h = size(n); s = ''
    if os.path.exists(f'{ROOT}/img/{n}-s.webp'): s = f' srcset="@img/{n}-s.webp {size(n + "-s")[0]}w, @img/{n}.webp {w}w" sizes="{sizes}"'
    return f'<img src="@img/{n}.webp"{s} alt="{alt}" width="{w}" height="{h}"' + (f' class="{cls}"' if cls else '') + (f' style="{style}"' if style else '') + (' fetchpriority="high"' if eager else ' loading="lazy"') + '>'
def wa(label): return f'<a class="wa" href="https://wa.me/{WA_NUM}?text={quote(T("Hola, quisiera agendar una consulta dental en la Clínica Rengel.", "Hello, I would like to book a dental appointment at Clínica Rengel."))}" target="_blank" rel="noopener">{WA_ICON}<span>{label}</span></a>'
def ba(n, alt, w, h): return f'<div class="ba" style="aspect-ratio:{w}/{h}">{img(n + "-antes", alt + T(", antes", ", before"), sizes="100vw")}{img(n + "-despues", alt + T(", después", ", after"), sizes="100vw", cls="b")}<i></i><em>{T("Antes", "Before")}</em><em>{T("Después", "After")}</em><input type="range" min="0" max="100" value="50" aria-label="{T("Comparar antes y después", "Compare before and after")}: {alt}"></div>'
def vid(n, label, w, h): return f'<div class="vid"><video src="@video/{n}.mp4" poster="@img/v-{n}.webp" width="{w}" height="{h}" muted loop playsinline preload="none" aria-label="{label}"></video><button type="button" class="pp" aria-label="{T("Reproducir video", "Play video")}"></button></div>'
def film(n, label, w=864, h=1080, tall=False):
    """A motion film with play and sound buttons. English pages use the English cut when it exists."""
    d = 'video/films/en/' if EN and os.path.exists(f'{ROOT}/video/films/en/{n}.mp4') else 'video/films/'
    return f'<div class="vid film-v" data-film><video data-src="@{d}{n}.mp4"' + (f' data-tall="@{d}{n}-vertical.mp4"' if tall else '') + f' poster="@{d}{n}.webp" width="{w}" height="{h}" muted loop playsinline preload="none" aria-label="{label}"></video><button type="button" class="pp" aria-label="{T("Reproducir video", "Play video")}"></button><button type="button" class="snd" aria-pressed="false"><i aria-hidden="true"></i><span>{T("Activar sonido", "Sound on")}</span></button></div>'
def book(t='evaluacion', m=''): return f'~contacto/?t={t}' + (f'&amp;m={quote(m)}' if m else '')
def acc(items): return '<div class="faq">' + ''.join(f'<details><summary>{q}{PLUS}</summary><p>{a}</p></details>' for q, a in items) + '</div>'
def h(tag, s, extra=''): return f'<{tag} data-split{extra}>{s}</{tag}>'

def nav_items(): return [('tratamientos/', T('Tratamientos', 'Treatments')), ('casos/', T('Casos', 'Cases')), ('equipo/', T('Equipo', 'Team')), ('primera-visita/', T('Primera visita', 'First visit')), ('contacto/', T('Contacto', 'Contact'))]

def ld(path, title, desc, extra):
    clinic = {"@type": "Dentist", "@id": SITE + "#clinica", "name": "Clínica Rengel, Odontología", "url": SITE, "image": SITE + "img/og.jpg", "telephone": "+591 76616930",
      "address": {"@type": "PostalAddress", "streetAddress": "Calle Ballivián 763, 2.º piso, consultorio 210", "addressLocality": "Santa Cruz de la Sierra", "addressCountry": "BO"}, "hasMap": MAP.replace('&amp;', '&'),
      "sameAs": ["https://www.instagram.com/dr.danielcampero/", "https://www.facebook.com/DrDanielCamperoB/"],
      "employee": [{"@type": "Person", "name": "Dr. Daniel Campero", "jobTitle": T("Rehabilitación oral y estética dental", "Oral rehabilitation and cosmetic dentistry")}, {"@type": "Person", "name": "Dr. Orlando Ossa", "jobTitle": T("Especialista en implantología oral", "Oral implantology specialist")}]}
    return json.dumps({"@context": "https://schema.org", "@graph": [clinic] + extra}, ensure_ascii=False).replace('</', '<\\/')

def page(path, title, desc, body, script=None, now=None, extra=()):
    here = path.replace('index.html', ''); nav = ''.join(f'<a href="~{u}"{" aria-current=page" if u == now else ""}>{t}</a>' for u, t in nav_items()); lost = path == '404.html'
    alt = '' if lost else f'<link rel="canonical" href="{SITE}{"en/" if EN else ""}{here}"><link rel="alternate" hreflang="es" href="{SITE}{here}"><link rel="alternate" hreflang="en" href="{SITE}en/{here}"><link rel="alternate" hreflang="x-default" href="{SITE}{here}">'
    tog = '' if lost else f'<a class="lang" href="@{"" if EN else "en/"}{here}" hreflang="{"es" if EN else "en"}" lang="{"es" if EN else "en"}" aria-label="{"Ver en español" if EN else "View in English"}"><span{"" if EN else " class=on"}>ES</span><span{" class=on" if EN else ""}>EN</span></a>'
    return f'''<!DOCTYPE html>
<html lang="{'en' if EN else 'es'}"><head><meta charset="utf-8"><title>{title}</title>
<meta name="description" content="{desc}">
<meta name="claude:search" content="{desc}">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f1f1ee">
{alt}<meta property="og:type" content="website"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{SITE}img/og.jpg"><meta property="og:locale" content="{'en_US' if EN else 'es_BO'}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="@img/rengel.webp" type="image/webp"><link rel="preload" href="@fonts/albert-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="@css/site.css">
<script type="importmap">{{"imports":{{"three":"@js/vendor/three.module.min.js"}}}}</script>
<script type="application/ld+json">{ld(path, title, desc, list(extra))}</script></head><body>
<a class="skip" href="#main">{T('Ir al contenido', 'Skip to content')}</a>
<header class="top"><a class="brand" href="~"><img src="@img/rengel.webp" alt="" width="42" height="42"><span><b>Clínica Rengel</b><span>{T('Odontología', 'Dentistry')}</span></span></a>
<nav aria-label="{T('Principal', 'Main')}">{nav}</nav>{tog}<a class="cta" href="~contacto/">{T('Agendar', 'Book')}</a><button class="menu-b" type="button" aria-expanded="false" aria-label="{T('Abrir menú', 'Open menu')}"><i></i><i></i></button></header>
<main id="main">
{body}
</main>
<footer><p class="big">{T('Porque cada sonrisa merece una segunda oportunidad.', 'Because every smile deserves a second chance.')}</p><div class="cols"><p>{T('Calle Ballivián 763, entre el primer anillo y la calle Oruro', 'Calle Ballivián 763, between the first ring road and Calle Oruro')}<br>Clínica Rengel, {T('2.º piso, consultorio 210', '2nd floor, office 210')}<br>Santa Cruz de la Sierra</p>
<ul><li><a href="{MAP}" target="_blank" rel="noopener">{T('Abrir en Google Maps', 'Open in Google Maps')}</a></li><li><a href="https://wa.me/{WA_NUM}" target="_blank" rel="noopener">WhatsApp 766 16930</a></li><li><a href="https://www.instagram.com/dr.danielcampero/" target="_blank" rel="noopener">Instagram</a></li><li><a href="https://www.facebook.com/DrDanielCamperoB/" target="_blank" rel="noopener">Facebook</a></li></ul>
<ul>{''.join(f'<li><a href="~{u}">{t}</a></li>' for u, t in nav_items())}</ul></div></footer>
<script src="@js/vendor/gsap.min.js"></script><script src="@js/vendor/ScrollTrigger.min.js"></script><script src="@js/vendor/SplitText.min.js"></script><script src="@js/vendor/DrawSVGPlugin.min.js"></script><script src="@js/vendor/lenis.min.js"></script>
<script type="module" src="@js/motion.js"></script>{f'<script type="module" src="@js/{script}"></script>' if script else ''}
</body></html>
'''

def crumbs(*items): return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + ('en/' if EN else '') + u} for i, (n, u) in enumerate(items)]}
def faq_ld(items): return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": plain(q), "acceptedAnswer": {"@type": "Answer", "text": plain(a)}} for q, a in items]}
def video_ld(n, name, desc): return {"@type": "VideoObject", "name": name, "description": desc, "thumbnailUrl": f'{SITE}video/films/{n}.webp', "contentUrl": f'{SITE}video/films/{n}.mp4', "uploadDate": "2026-12-27"}

def closing(t='evaluacion', m='', title=None):
    return f'<section class="end" id="cita">{h("h2", title or T("¿Empezamos <b>por una evaluación?</b>", "Shall we start <b>with an assessment?</b>"))}<div data-booking="sentence" data-t="{t}" data-m="{m}"></div></section>'
def doctor_band(full=False):
    """Dr. Campero cut out in front of his own name."""
    tag = 'h1' if full else 'h2'
    return f'''<section class="dc" id="campero"><canvas class="lines" aria-hidden="true"></canvas><{tag} class="dc-name"><span>Daniel</span> <span>Campero</span></{tag}>{img('daniel-recorte', T('Dr. Daniel Campero, de brazos cruzados, con su uniforme del consultorio', 'Dr. Daniel Campero, arms crossed, in his clinic uniform'), eager=full, cls='dc-img', sizes='(max-width:800px) 90vw, 46vw')}
<div class="dc-t"><p class="role">{T('Rehabilitación oral y estética dental', 'Oral rehabilitation and cosmetic dentistry')}</p><p>{T('Trabaja coronas, pernos, carillas y puentes. Documenta sus casos en foto y video para que veas el proceso, no solo el final.', 'He works on crowns, posts, veneers and bridges. He documents his cases in photos and video so you can see the process, not just the ending.')}</p>''' + (f'<a class="cta light" href="{book()}">{T("Agendar con el Dr. Campero", "Book with Dr. Campero")}</a>' if full else f'<a class="cta light" href="~equipo/">{T("Conocer al equipo", "Meet the team")}</a>') + '</div></section>'

def build_pages():
    TR, CS, FAQ, VS = content.treatments(T), content.cases(T), content.faq(T), content.visit(T); by = {t['slug']: t for t in TR}; home = T('Inicio', 'Home'); P = []
    row = lambda t: f'<li{f" data-peek={t["film"]}" if t["film"] else ""}><h3><a href="~tratamientos/{t["slug"]}/">{t["name"]}</a></h3><p>{t["short"]}</p><div class="im">{img(t["img"], "", sizes="180px")}</div></li>'
    # ---- home
    sel = [by[s] for s in ('perno-y-corona', 'carillas', 'implantes', 'puentes', 'endodoncia', 'periodoncia', 'cirugia-bucal')]
    c0, c1 = CS[0], CS[2]
    P.append(('index.html', T('Clínica Rengel, Odontología en Santa Cruz de la Sierra', 'Clínica Rengel, Dentistry in Santa Cruz de la Sierra'), T('Coronas, carillas, puentes, implantes y odontología integral en la Clínica Rengel, Santa Cruz de la Sierra. Agenda tu cita por WhatsApp.', 'Crowns, veneers, bridges, implants and general dentistry at Clínica Rengel, Santa Cruz de la Sierra, Bolivia. Book on WhatsApp.'), f'''<section class="story"><div class="pin"><div class="gl"><canvas role="img" aria-label="{T('Modelo 3D de un diente restaurado: raíz, perno y corona', '3D model of a restored tooth: root, post and crown')}"></canvas></div>
<span class="tag">{T('Corona', 'Crown')}</span><span class="tag">{T('Perno', 'Post')}</span><span class="tag">{T('Raíz', 'Root')}</span>
<div class="t h"><h1>{T('Cada sonrisa merece una <b>segunda oportunidad</b>', 'Every smile deserves a <b>second chance</b>')}</h1></div>
<div class="t lead"><p>{T('Odontología en la Clínica Rengel. Reconstruimos, reponemos y cuidamos tus dientes, en Santa Cruz de la Sierra.', 'Dentistry at Clínica Rengel. We rebuild, replace and care for your teeth, in Santa Cruz de la Sierra, Bolivia.')}</p>{wa(T('Agendar por WhatsApp', 'Book on WhatsApp'))}</div>
<div class="t st r"><h2>{T('Primero, <b>salvar la raíz</b>', 'First, <b>save the root</b>')}</h2><p>{T('La endodoncia limpia el diente por dentro. Si la raíz se puede conservar, la pieza también.', 'Root canal treatment cleans the inside of the tooth. If the root can be kept, so can the tooth.')}</p></div>
<div class="t st l"><h2>{T('Segundo, <b>el perno</b>', 'Second, <b>the post</b>')}</h2><p>{T('Un soporte hecho a la medida de tu diente devuelve la estructura que se había perdido.', 'A support made to fit your tooth brings back the structure that was lost.')}</p></div>
<div class="t st r"><h2>{T('Finalmente, <b>coronamos</b>', 'Finally, <b>the crown</b>')}</h2><p>{T('Una corona de cerámica protege todo. Se ve como un diente porque está hecha para parecer el tuyo.', 'A ceramic crown protects it all. It looks like a tooth because it is made to look like yours.')}</p></div>
</div></section>
<section class="reel"><div class="reel-pin">{film('marca', T('Video de la clínica: elegir tratamiento, agendar por WhatsApp y volver a sonreír', 'Clinic film: choosing a treatment, booking on WhatsApp and smiling again'), 1920, 1080, True)}</div></section>
<section class="sec">{h('h2', T('Reparar, reponer, <b>embellecer</b>', 'Repair, replace, <b>refine</b>'))}<ul class="list">{''.join(map(row, sel))}</ul><a class="more" href="~tratamientos/">{T('Ver todos los tratamientos', 'See all treatments')}</a></section>
<section class="sec case"><div class="hd">{h('h2', T('Casos reales, <b>sin filtros</b>', 'Real cases, <b>no filters</b>'))}<p>{T('Pacientes de la clínica. Desliza para ver el cambio.', 'Patients of the clinic. Slide to see the change.')}</p></div>{ba('sonrisa', plain(c0['name']), 1200, 676)}</section>
{gallery(c1, link=True)}
{doctor_band()}
<section class="sec visit"><div>{h('h2', T('Tu primera visita, <b>sin sorpresas</b>', 'Your first visit, <b>no surprises</b>'))}<a class="more" href="~primera-visita/">{T('Qué pasa en cada paso', 'What happens at each step')}</a></div><ol class="steps">{''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a, b in VS[:4])}</ol></section>
<section class="sec q" style="padding-top:0">{h('h2', T('Antes de <b>escribirnos</b>', 'Before you <b>write to us</b>'))}{acc(FAQ)}</section>
{closing(title=T('Tu mensaje, <b>ya escrito</b>', 'Your message, <b>already written</b>'))}''', 'tooth.js', None, [faq_ld(FAQ), video_ld('marca', 'Vuelve a sonreír', 'Clínica Rengel, Odontología')]))
    # ---- treatments index
    big = [by[s] for s in ('perno-y-corona', 'carillas', 'implantes', 'endodoncia', 'periodoncia', 'cirugia-bucal')]; rest = [t for t in TR if t not in big]
    P.append(('tratamientos/index.html', T('Tratamientos dentales | Clínica Rengel', 'Dental treatments | Clínica Rengel'), T('Perno y corona, carillas, puentes, implantes, blanqueamiento, endodoncia, periodoncia, cirugía bucal y odontología para niños en Santa Cruz de la Sierra.', 'Posts and crowns, veneers, bridges, implants, whitening, root canals, gum care, oral surgery and children’s dentistry in Santa Cruz de la Sierra, Bolivia.'), f'''<section class="intro"><div>{h('h1', T('Un diente perdido <b>también vuelve</b>', 'A lost tooth <b>can come back</b>'))}<p>{T('Desde una carilla hasta un implante completo. Elige lo que te interesa o pide una evaluación si no estás seguro.', 'From a single veneer to a complete implant. Choose what interests you, or ask for an assessment if you are not sure.')}</p><a class="cta" href="{book()}" style="margin-top:28px;min-height:52px">{T('Agendar una evaluación', 'Book an assessment')}</a></div><div class="gl"><canvas role="img" aria-label="{T('Modelo 3D de un implante dental: tornillo, pilar y corona', '3D model of a dental implant: screw, abutment and crown')}"></canvas></div></section>
<section class="stack">{''.join(f'<article class="sk"><div class="sk-in">{film(t["film"], T("Animación: ", "Animation: ") + t["name"])}<div class="sk-t"><h2>{t["name"]}</h2><p>{t["short"]}</p><ul class="chk">{"".join(f"<li>{w}</li>" for w in t["when"])}</ul><a class="cta" href="~tratamientos/{t["slug"]}/">{T("Ver el tratamiento", "See the treatment")}</a></div></div></article>' for t in big)}</section>
<section class="sec">{h('h2', T('También <b>hacemos</b>', 'We also <b>do</b>'))}<ul class="list">{''.join(row({**t, 'film': ''}) for t in rest)}</ul></section>
<section class="end">{h('h2', T('Antes de <b>escribirnos</b>', 'Before you <b>write to us</b>'))}{acc(FAQ)}</section>''', 'implant.js', 'tratamientos/', [crumbs((home, ''), (T('Tratamientos', 'Treatments'), 'tratamientos/'))]))
    # ---- each treatment
    for i, t in enumerate(TR):
        nx = TR[(i + 1) % len(TR)]; case = next((c for c in CS if c['slug'] == t['case']), None); n = plain(t['name'])
        media = film(t['film'], T('Animación: ', 'Animation: ') + n) if t['film'] else f'<div class="tx-im">{img(t["img"], n, eager=True)}</div>'
        extra = ''
        if t.get('clip'): extra = f'<section class="sec film" style="border:0;padding-top:0"><div>{h("h2", T("Así de <b>cerca</b>", "This <b>close</b>"))}<p>{T("El Dr. Campero filma su propio trabajo. En este video se ve completo: primero la endodoncia, después el perno.", "Dr. Campero films his own work. This video shows it all: first the root canal, then the post.")}</p></div>{vid(t["clip"], T("Video del procedimiento: endodoncia y perno", "Procedure video: root canal and post"), 480, 852)}</section>'
        if case: extra += gallery(case, link=True) if case['shots'] else ''
        P.append((f'tratamientos/{t["slug"]}/index.html', f'{n} | Clínica Rengel, Santa Cruz', plain(t['short'] + ' ' + t['what'][0])[:158].rsplit(' ', 1)[0].rstrip(',.') + '.', f'''<section class="thero"><div>{h('h1', t['h'])}<p>{t['short']}</p><a class="cta" href="{book(*t['book'])}">{T('Agendar por este tratamiento', 'Book for this treatment')}</a></div>{media}</section>
<section class="sec tw"><div>{h('h2', T('De qué <b>se trata</b>', 'What it <b>is</b>'))}{''.join(f'<p>{p}</p>' for p in t['what'])}</div><div>{h('h2', T('Cuándo <b>conviene</b>', 'When it <b>helps</b>'))}<ul class="chk">{''.join(f'<li>{w}</li>' for w in t['when'])}</ul></div></section>
<section class="sec pasos"><div class="ps-h">{h('h2', T('Paso <b>a paso</b>', 'Step <b>by step</b>'))}</div><ol class="steps big">{''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a, b in t['steps'])}</ol></section>
{extra}<section class="sec tw q"><div>{h('h2', T('Cómo <b>cuidarlo</b>', 'Looking <b>after it</b>'))}<p>{t['care']}</p><p class="fine">{T('Información general. Lo que corresponde a tu caso se define en la evaluación.', 'General information. What applies to your case is decided at the assessment.')}</p></div><div>{h('h2', T('Lo que <b>preguntan</b>', 'What people <b>ask</b>'))}{acc(t['faq'])}</div></section>
{closing(*t['book'])}
<a class="next" href="~tratamientos/{nx['slug']}/"><span>{T('Siguiente tratamiento', 'Next treatment')}</span><b>{nx['name']}</b>{ARROW}</a>''', None, 'tratamientos/', [crumbs((home, ''), (T('Tratamientos', 'Treatments'), 'tratamientos/'), (n, f'tratamientos/{t["slug"]}/')), faq_ld(t['faq'])] + ([video_ld(t['film'], n, t['short'])] if t['film'] else [])))
    # ---- cases
    def cfig(c):
        n = plain(c['name']); m = ba(c['ba'][0], n, *c['ba'][1:]) if c['ba'] else f'<a class="cover" href="~casos/{c["slug"]}/">{"".join(img(s, a, sizes="(max-width:640px) 50vw, 33vw") for s, a, _ in ([c["shots"][0], c["shots"][2], c["shots"][-2]] if len(c["shots"]) > 3 else c["shots"][:3]))}</a>'
        sq = c['ba'] and c['ba'][1] == c['ba'][2]
        go = f'<a class="more" href="~casos/{c["slug"]}/">{T("Ver el caso completo", "See the full case")}</a>'
        return f'<figure{" class=sq" if sq else ""}>{m}<figcaption><h2>{c["name"]}</h2><div><p>{c["sub"]}</p>{go}</div></figcaption></figure>'
    P.append(('casos/index.html', T('Casos reales: antes y después | Clínica Rengel', 'Real cases: before and after | Clínica Rengel'), T('Casos reales de carillas, coronas, pernos y puentes de la Clínica Rengel. Desliza, compara el antes y el después, y mira cada proceso foto por foto.', 'Real cases of veneers, crowns, posts and bridges at Clínica Rengel. Slide to compare before and after, and follow each process photo by photo.'), f'''<section class="short">{h('h1', T('Casos reales, <b>sin filtros</b>', 'Real cases, <b>no filters</b>'))}<p>{T('Son pacientes de la clínica. Desliza sobre cada imagen y compara, o entra al caso para ver el proceso foto por foto. Cada boca es distinta, así que tu resultado también lo será.', 'These are patients of the clinic. Slide over each image to compare, or open the case to follow the process photo by photo. Every mouth is different, so your result will be too.')}</p></section>
<section class="cs dark">{''.join(map(cfig, CS))}</section>
<section class="end">{h('h2', T('El próximo caso puede ser <b>el tuyo</b>', 'The next case could be <b>yours</b>'))}{wa(T('Agendar por WhatsApp', 'Book on WhatsApp'))}</section>''', None, 'casos/', [crumbs((home, ''), (T('Casos', 'Cases'), 'casos/'))]))
    for i, c in enumerate(CS):
        nx = CS[(i + 1) % len(CS)]; n = plain(c['name']); t = by[c['treat']]
        P.append((f'casos/{c["slug"]}/index.html', f'{n} | {T("Caso real", "Real case")}, Clínica Rengel', plain(c['sub']), f'''<section class="short">{h('h1', c['name'])}<p>{c['sub']}</p></section>
<div class="dark cs1">{ba(c['ba'][0], n, *c['ba'][1:]) if c['ba'] and c['ba'][1] != c['ba'][2] else ''}{gallery(c)}<section class="sec tw"><div>{h('h2', T('Qué <b>se hizo</b>', 'What <b>was done</b>'))}</div><div><p class="lg">{c['text']}</p><p><a class="more" href="~tratamientos/{t['slug']}/">{T('Sobre este tratamiento', 'About this treatment')}: {t['name']}</a></p></div></section></div>
{closing(*t['book'], title=T('¿Tu caso se <b>parece?</b>', 'Does this look <b>like yours?</b>'))}
<a class="next" href="~casos/{nx['slug']}/"><span>{T('Siguiente caso', 'Next case')}</span><b>{plain(nx['name'])}</b>{ARROW}</a>''', None, 'casos/', [crumbs((home, ''), (T('Casos', 'Cases'), 'casos/'), (n, f'casos/{c["slug"]}/'))]))
    # ---- team
    shots = [('daniel-paciente', T('Con una paciente, en la sala del consultorio', 'With a patient in the treatment room')), ('daniel-articulador', T('Con el modelo de una mordida', 'With the model of a bite')), ('daniel-radiografia', T('Explicando una radiografía', 'Explaining an X-ray')), ('daniel-consulta', T('Durante una consulta', 'During an appointment')), ('daniel-diseno', T('Planificando con una radiografía panorámica', 'Planning with a panoramic X-ray'))]
    does = [('perno-y-corona', 'carillas', 'puentes', 'diseno-de-sonrisa', 'blanqueamiento', 'endodoncia')]
    P.append(('equipo/index.html', T('Equipo: Dr. Campero y Dr. Ossa | Clínica Rengel', 'Team: Dr. Campero and Dr. Ossa | Clínica Rengel'), T('Dr. Daniel Campero, rehabilitación oral y estética dental, y Dr. Orlando Ossa, especialista en implantología oral, en Santa Cruz de la Sierra.', 'Dr. Daniel Campero, oral rehabilitation and cosmetic dentistry, and Dr. Orlando Ossa, oral implantology specialist, in Santa Cruz de la Sierra, Bolivia.'), f'''{doctor_band(True)}
<section class="say2"><p data-words>{T('“Cada paciente tiene un diagnóstico distinto, por ello cada uno recibe su tratamiento adecuado.”', '“Every patient has a different diagnosis, so each one receives the treatment that suits them.”')}</p><cite>Dr. Daniel Campero</cite></section>
<section class="hz" data-hz><div class="hz-in" tabindex="0" role="region" aria-label="{T('Fotos, desliza para ver más', 'Photos, swipe to see more')}"><div class="hz-t">{h('h2', T('En el <b>consultorio</b>', 'In the <b>practice</b>'))}<p>{T('Escuchar, mostrar y explicar antes de tocar un diente.', 'Listen, show and explain before touching a tooth.')}</p></div>{''.join(f'<figure><div class="fr">{img(a, b, sizes="(max-width:800px) 80vw, 40vw")}</div><figcaption>{b}</figcaption></figure>' for a, b in shots)}</div></section>
<section class="sec">{h('h2', T('En qué <b>trabaja</b>', 'What he <b>works on</b>'))}<ul class="list">{''.join(row(by[s]) for s in does[0])}</ul><a class="more" href="https://www.instagram.com/dr.danielcampero/" target="_blank" rel="noopener">{T('Ver su trabajo en Instagram', 'See his work on Instagram')}</a></section>
<section class="who" id="ossa"><div class="pic">{img('dr-ossa', T('El Dr. Orlando Ossa saluda en la puerta del consultorio', 'Dr. Orlando Ossa greeting at the practice door'), 'aspect-ratio:1.12;object-position:50% 38%')}</div><div>{h('h2', 'Orlando <b>Ossa</b>')}<p class="role">{T('Especialista en implantología oral', 'Oral implantology specialist')}</p><p>{T('Se ocupa de los implantes: la raíz nueva que sostiene al diente que falta. También es quien te guía en el video para llegar al consultorio.', 'He takes care of implants: the new root that holds the missing tooth. He is also your guide in the video that shows how to find us.')}</p><p><a class="more" href="~tratamientos/implantes/">{T('Cómo funciona un implante', 'How an implant works')}</a><br><a class="more" style="margin-top:4px" href="https://www.instagram.com/dr.orlandoossapalenque/" target="_blank" rel="noopener">{T('Ver su trabajo en Instagram', 'See his work on Instagram')}</a></p></div></section>
<section class="quote"><p data-words>{T('“La mejor parte de los tratamientos, lograr ver el cambio y la felicidad del paciente.”', '“The best part of treatment is getting to see the change, and how happy the patient is.”')}</p><cite>Dr. Daniel Campero</cite></section>
{closing(title=T('Cuéntales <b>qué necesitas</b>', 'Tell them <b>what you need</b>'))}''', None, 'equipo/', [crumbs((home, ''), (T('Equipo', 'Team'), 'equipo/'))]))
    # ---- first visit
    bring = [T('Tu documento de identidad', 'Your ID'), T('Radiografías o estudios que ya tengas', 'X-rays or studies you already have'), T('La lista de medicamentos que tomas', 'A list of the medicines you take'), T('Tus alergias y enfermedades, aunque parezcan no tener relación', 'Your allergies and conditions, even if they seem unrelated')]
    vfaq = FAQ[:3] + [(T('Me da miedo el dentista. ¿Qué hago?', 'I am afraid of the dentist. What can I do?'), T('Dilo al escribir o apenas llegues. Se puede ir más despacio, explicar cada paso y acordar una señal para parar.', 'Say so when you write or as soon as you arrive. Things can go slower, each step can be explained and you can agree a signal to stop.')), (T('Estoy embarazada. ¿Me puedo atender?', 'I am pregnant. Can I be treated?'), T('Avísanos antes. Muchas atenciones se pueden hacer y otras conviene programarlas. Lleva las indicaciones de tu ginecólogo.', 'Let us know beforehand. Many treatments can be done and others are better scheduled for later. Bring your obstetrician’s advice.'))]
    P.append(('primera-visita/index.html', T('Tu primera visita | Clínica Rengel', 'Your first visit | Clínica Rengel'), T('Qué pasa en tu primera consulta dental en la Clínica Rengel, qué llevar y cuándo ir a emergencias.', 'What happens at your first dental appointment at Clínica Rengel, what to bring and when to go to an emergency room.'), f'''<section class="short">{h('h1', T('Primero entender, <b>después tratar</b>', 'Understand first, <b>then treat</b>'))}<p>{T('Nadie te va a sentar y empezar a trabajar sin explicarte. Así es una primera consulta.', 'No one will sit you down and start working without explaining. This is what a first appointment looks like.')}</p></section>
<section class="path"><ol>{''.join(f'<li><h2>{a}</h2><p>{b}</p></li>' for a, b in VS)}</ol><div class="path-im">{img('daniel-articulador', T('El Dr. Campero muestra el modelo de una mordida', 'Dr. Campero showing the model of a bite'), eager=True)}</div></section>
<section class="sec tw"><div>{h('h2', T('Qué <b>llevar</b>', 'What <b>to bring</b>'))}<ul class="chk">{''.join(f'<li>{b}</li>' for b in bring)}</ul></div><div class="alert">{h('h2', T('Cuándo ir <b>a emergencias</b>', 'When to go to <b>emergency</b>'))}<ul class="chk">{''.join(f'<li>{x}</li>' for x in [T('Te cuesta respirar o tragar', 'You have trouble breathing or swallowing'), T('Hinchazón en la cara o el cuello con fiebre', 'Swelling in the face or neck with fever'), T('Un sangrado que no para después de presionar 20 minutos', 'Bleeding that does not stop after 20 minutes of pressure'), T('Un golpe fuerte con mareo, vómito o pérdida de conocimiento', 'A hard blow with dizziness, vomiting or loss of consciousness')])}</ul><p>{T('No esperes una respuesta por WhatsApp. Ve a emergencias ahora.', 'Do not wait for a reply on WhatsApp. Go to an emergency room now.')}</p></div></section>
<section class="sec q" style="padding-top:0">{h('h2', T('Dudas <b>comunes</b>', 'Common <b>questions</b>'))}{acc(vfaq)}</section>
{closing()}''', None, 'primera-visita/', [crumbs((home, ''), (T('Primera visita', 'First visit'), 'primera-visita/')), faq_ld(vfaq)]))
    # ---- contact
    way = [('ruta-esquina', T('Esquina con el letrero de la calle Ballivián', 'Corner with the Calle Ballivián sign'), T('Busca la calle Ballivián, entre el primer anillo y la calle Oruro.', 'Look for Calle Ballivián, between the first ring road and Calle Oruro.')), ('ruta-fachada', T('Fachada del Centro de Especialidades Médicas', 'Front of the medical specialities centre'), T('En el 763 verás el Centro de Especialidades Médicas de la Clínica Rengel.', 'At number 763 you will see the Clínica Rengel medical centre (Centro de Especialidades Médicas).')), ('ruta-entrada', T('Entrada de la Clínica Rengel', 'Clínica Rengel entrance'), T('Entra y toma el ascensor hasta el segundo piso.', 'Go in and take the lift to the second floor.')), ('ruta-puerta', T('Puerta del consultorio 210', 'Door of office 210'), T('Es la puerta 210. Ahí te esperamos.', 'It is door 210. We will be waiting for you.'))]
    P.append(('contacto/index.html', T('Agenda tu cita | Clínica Rengel, Santa Cruz', 'Book an appointment | Clínica Rengel, Santa Cruz'), T('Pide tu cita dental por WhatsApp en tres pasos. Calle Ballivián 763, 2.º piso, consultorio 210, Santa Cruz de la Sierra.', 'Book your dental appointment on WhatsApp in three steps. Calle Ballivián 763, 2nd floor, office 210, Santa Cruz de la Sierra, Bolivia.'), f'''<section class="cita"><div>{h('h1', T('Pide tu cita <b>en tres pasos</b>', 'Book your visit <b>in three steps</b>'))}<p>{T('Elige, y tu mensaje de WhatsApp queda escrito. Solo tienes que enviarlo.', 'Choose, and your WhatsApp message is written for you. All you do is send it.')}</p>
<dl class="facts"><div><dt>WhatsApp</dt><dd><a href="https://wa.me/{WA_NUM}" target="_blank" rel="noopener">766 16930</a></dd></div><div><dt>{T('Horario', 'Hours')}</dt><dd>{T('Con cita. El consultorio te confirma la hora.', 'By appointment. The practice confirms the time.')}</dd></div><div><dt>{T('Dirección', 'Address')}</dt><dd>{T('Calle Ballivián 763, 2.º piso, consultorio 210', 'Calle Ballivián 763, 2nd floor, office 210')}</dd></div></dl></div>
<div class="panel"><h2 class="sr">{T('Formulario de cita', 'Appointment form')}</h2><div data-booking="steps"></div></div></section>
<section class="way" id="llegar">{h('h2', T('De la calle <b>al consultorio</b>', 'From the street <b>to our door</b>'))}<div class="in2">{vid('como-llegar', T('Recorrido desde la calle hasta el consultorio, con el Dr. Orlando Ossa', 'Walk from the street to the practice with Dr. Orlando Ossa'), 480, 854)}<div><ol>{''.join(f'<li>{img(n, a, sizes="(max-width:640px) 46vw, 30vw")}<p>{p}</p></li>' for n, a, p in way)}</ol><a class="more" href="{MAP}" target="_blank" rel="noopener">{T('Abrir en Google Maps', 'Open in Google Maps')}</a></div></div></section>''', None, 'contacto/', [crumbs((home, ''), (T('Contacto', 'Contact'), 'contacto/'))]))
    if not EN: P.append(('404.html', 'Página no encontrada | Clínica Rengel', 'Esta página no existe.', '<section class="oops"><h1>Aquí falta <b>una pieza</b></h1><p style="margin:22px 0 28px;font-size:19px">La página que buscas no existe o cambió de lugar. <span lang="en">This page does not exist.</span></p><p><a class="cta" href="~">Volver al inicio</a></p></section>', None, None, []))
    return P

def gallery(c, link=False):
    """The photos of a case, scrolled sideways while the page scrolls down."""
    if not c['shots']: return ''
    fig = ''.join(f'<figure class="{"wide" if w == 2 else ""}"><div class="fr">{img(n, a, sizes="(max-width:800px) 78vw, 44vw")}</div><figcaption>{a}</figcaption></figure>' for n, a, w in c['shots'])
    head = f'<h2>{c["name"]}</h2><p>{c["sub"]}</p><a class="more" href="~casos/{c["slug"]}/">{T("Ver el caso completo", "See the full case")}</a>' if link else f'<h2>{T("Foto <b>por foto</b>", "Photo <b>by photo</b>")}</h2><p>{T("El proceso, en orden.", "The process, in order.")}</p>'
    return f'<section class="hz dark" data-hz><div class="hz-in" tabindex="0" role="region" aria-label="{T('Fotos, desliza para ver más', 'Photos, swipe to see more')}"><div class="hz-t">{head}</div>{fig}</div></section>'

def build(out, preview=False):
    global EN
    urls = []; n = 0
    for EN in (False, True):
        for path, title, desc, body, script, now, extra in build_pages():
            full = ('en/' if EN else '') + path; up = '/' if path == '404.html' and not preview else '../' * full.count('/') or './'
            s = page(path, title, desc, body, script, now, extra).replace('"~', '"@' + ('en/' if EN else ''))
            if preview: s = re.sub(r'href="@((?:[a-z-]+/)*)(?=["?#])', r'href="@\1index.html', s)
            s = re.sub(r'(?<=["\', ])@(?=(?:css|js|img|fonts|video|en|tratamientos|casos|equipo|primera-visita|contacto)/|["?#]|index\.html)', up, s)
            f = os.path.join(out, full); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf8').write(s); n += 1
            if path != '404.html': urls.append(path.replace('index.html', ''))
    if not preview:
        u = sorted(set(urls)); link = lambda p: ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{SITE}{d}{p}"/>' for l, d in (('es', ''), ('en', 'en/')))
        open(out + '/sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + '\n'.join(f'<url><loc>{SITE}{d}{p}</loc>{link(p)}</url>' for p in u for d in ('', 'en/')) + '\n</urlset>\n')
        open(out + '/robots.txt', 'w').write(f'User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n')
    print('built', n, 'pages in', out)
if __name__ == '__main__':
    build(sys.argv[2], True) if sys.argv[1:2] == ['--preview'] else build(ROOT)
