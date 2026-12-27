// Clinic facts, WhatsApp booking, receptionist, before/after, video and scroll. Loaded by every page.
export const CLINIC = {
  phone: '59176616930', phoneText: '766 16930',
  address: 'Calle Ballivián 763, Clínica Rengel, 2.º piso, consultorio 210',
  map: 'https://www.google.com/maps/search/?api=1&query=Cl%C3%ADnica%20Rengel%20Ballivi%C3%A1n%20763%20Santa%20Cruz%20de%20la%20Sierra&query_place_id=ChIJGcuv4HHo8ZMRZY3HJUHasc0',
};
export const TREATMENTS = [
  ['carillas', 'Carillas'], ['corona', 'Corona o perno'], ['puente', 'Puente'], ['implante', 'Implante'], ['blanqueamiento', 'Blanqueamiento'],
  ['dolor', 'Dolor o pieza rota'], ['evaluacion', 'No sé, quiero una evaluación'],
];
const PHRASE = { carillas: 'carillas', corona: 'una corona o perno', puente: 'un puente', blanqueamiento: 'un blanqueamiento', implante: 'una consulta por implante', dolor: 'que me revisen un dolor o una pieza rota', evaluacion: 'una evaluación' };
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.200-1.200l-.3-.2-3 .8.800-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.25-.13-1.460-.72-1.690-.8-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.960-.15.170-.29.190-.54.070-1.460-.73-2.420-1.300-3.380-2.950-.26-.44.26-.41.730-1.360.08-.16.04-.3-.02-.43-.06-.12-.56-1.340-.76-1.840-.2-.48-.4-.41-.56-.42h-.47c-.17 0-.43.060-.66.310-.23.240-.86.850-.86 2.070s.89 2.400 1.010 2.560c.13.170 1.750 2.670 4.240 3.740 1.580.68 2.190.74 2.980.62.480-.07 1.460-.6 1.670-1.170.2-.58.2-1.070.14-1.180-.06-.1-.22-.16-.47-.29Z"/></svg>',
  chat: svg('<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z"/><path d="M9 11.500h.01M13 11.500h.01M17 11.500h.01"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500Z"/></svg>', pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>', x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), send: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'), drag: svg('<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>'),
};
export const waLink = text => `https://wa.me/${CLINIC.phone}?text=${encodeURIComponent(text)}`;
const cap = s => s[0].toUpperCase() + s.slice(1);
export function nextDays(n = 6) {
  const out = [], d = new Date();
  while (out.length < n) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue;
    const w = d.toLocaleDateString('es', { weekday: 'long' }), m = d.toLocaleDateString('es', { day: 'numeric', month: 'long' });
    out.push({ w: cap(w), short: d.toLocaleDateString('es', { day: 'numeric', month: 'short' }), full: `${w} ${m}` });
  }
  return out;
}
export const compose = s => `Hola, soy ${s.name || '…'}. Quisiera agendar ${PHRASE[s.t] || 'una consulta'}${s.extra ? ` (${s.extra})` : ''}.\nMe queda bien el ${s.day}, por la ${s.turn}. ¿Tiene disponibilidad?`;
export const waButton = (text, label = 'Escribir por WhatsApp', cls = '') => `<a class="wa ${cls}" href="${waLink(text)}" target="_blank" rel="noopener">${ICON.wa}<span>${label}</span></a>`;

let uid = 0;
/** WhatsApp booking. mode 'steps' = guided funnel, 'sentence' = fill-in-the-blank. Returns { set } so pages can prefill it. */
export function booking(root, { mode = 'steps', cta = 'Enviar por WhatsApp' } = {}) {
  const id = `bk${++uid}`, days = nextDays(), s = { t: '', day: '', turn: '', name: '', extra: '' };
  root.classList.add('bk');
  const note = '<p class="note">Tu mensaje se abre en WhatsApp listo para enviar. El consultorio te confirma el horario.</p>';
  if (mode === 'sentence') {
    Object.assign(s, { t: 'evaluacion', day: days[0].full, turn: 'mañana' });
    const sel = (k, l, o) => `<label class="sr" for="${id}${k}">${l}</label><select id="${id}${k}" data-k="${k}">${o.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
    root.innerHTML = `<form novalidate><p class="say">Hola, soy <label class="sr" for="${id}name">Tu nombre</label><input id="${id}name" data-k="name" placeholder="tu nombre" autocomplete="given-name" maxlength="60"> y quiero agendar ${sel('t', 'Tratamiento', TREATMENTS.map(([v]) => [v, PHRASE[v]]))} el ${sel('day', 'Día', days.map(d => [d.full, d.full]))} por la ${sel('turn', 'Turno', [['mañana', 'mañana'], ['tarde', 'tarde']])}.</p>
      <p class="err" role="alert"></p><div class="nav"><a class="wa" href="#" target="_blank" rel="noopener">${ICON.wa}<span>${cta}</span></a></div>${note}</form>`;
    root.querySelector('[data-k=t]').value = s.t;
    const a = root.querySelector('.wa'), err = root.querySelector('.err');
    const sync = () => { a.href = waLink(compose(s)); };
    root.addEventListener('input', e => { const k = e.target.dataset.k; if (k) { s[k] = e.target.value.trim(); err.textContent = ''; sync(); } });
    root.querySelector('form').addEventListener('submit', e => { e.preventDefault(); a.click(); });
    a.addEventListener('click', e => { if (!s.name) { e.preventDefault(); err.textContent = 'Falta tu nombre. Escríbelo para que el mensaje salga completo.'; root.querySelector('input').focus(); } });
    sync();
    return { set(p) { Object.assign(s, p); for (const k in p) { const f = root.querySelector(`[data-k=${k}]`); if (f) f.value = p[k]; } sync(); } };
  }
  const radios = (k, o) => `<div class="opts">${o.map(([v, t, x]) => `<label><input type="radio" name="${id}${k}" data-k="${k}" value="${v}"><span>${t}${x ? `<small>${x}</small>` : ''}</span></label>`).join('')}</div>`;
  root.innerHTML = `<form novalidate><div class="bar" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="step"><fieldset><legend>${'¿Qué necesitas?'}</legend>${radios('t', TREATMENTS)}</fieldset></div>
    <div class="step" hidden><fieldset><legend>¿Qué día te queda mejor?</legend>${radios('day', days.map(d => [d.full, d.w, d.short]))}</fieldset><fieldset><legend>¿En qué turno?</legend>${radios('turn', [['mañana', 'Mañana'], ['tarde', 'Tarde']])}</fieldset></div>
    <div class="step" hidden><div><label class="t" for="${id}n">¿Cómo te llamas?</label><input class="in" id="${id}n" data-k="name" autocomplete="name" placeholder="Nombre y apellido" maxlength="60"></div><div class="msg" aria-live="polite"></div></div>
    <p class="err" role="alert"></p>
    <div class="nav"><button type="submit" class="go">Continuar</button><a class="wa" href="#" target="_blank" rel="noopener" hidden>${ICON.wa}<span>${cta}</span></a><button type="button" class="back" hidden>Volver</button></div>${note}</form>`;
  const $ = q => root.querySelector(q), steps = [...root.querySelectorAll('.step')], bars = [...root.querySelectorAll('.bar i')];
  const wa = $('.wa'), go = $('.go'), back = $('.back'), err = $('.err'); let at = 0;
  const need = [() => s.t ? '' : 'Elige una opción para continuar.', () => !s.day ? 'Elige un día.' : !s.turn ? 'Elige mañana o tarde.' : '', () => s.name ? '' : 'Escribe tu nombre para completar el mensaje.'];
  const draw = focus => {
    steps.forEach((el, i) => el.hidden = i !== at); bars.forEach((b, i) => b.classList.toggle('on', i <= at));
    go.hidden = at === 2; go.style.display = at === 2 ? 'none' : ''; wa.style.display = at === 2 ? '' : 'none'; wa.hidden = at !== 2; back.hidden = !at;
    $('.msg').textContent = compose(s); wa.href = waLink(compose(s)); err.textContent = '';
    if (focus) steps[at].querySelector('input:checked,input')?.focus({ preventScroll: true });
  };
  const next = () => { const m = need[at](); if (m) { err.textContent = m; return; } if (at < 2) { at++; draw(true); } else wa.click(); };
  root.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; s[k] = e.target.value.trim(); err.textContent = ''; if (at === 2) { $('.msg').textContent = compose(s); wa.href = waLink(compose(s)); } });
  // a tap on a treatment advances by itself; keyboard users keep control with "Continuar"
  root.addEventListener('click', e => { if (e.detail && at === 0 && e.target.closest('.opts label') && e.target.tagName === 'INPUT') setTimeout(() => at === 0 && s.t && next(), 260); });
  $('form').addEventListener('submit', e => { e.preventDefault(); next(); });
  back.addEventListener('click', () => { at--; draw(true); });
  wa.addEventListener('click', e => { const m = need[2](); if (m) { e.preventDefault(); err.textContent = m; $('.in').focus(); } });
  draw();
  return { set(p) { Object.assign(s, p); for (const k in p) root.querySelectorAll(`input[type=radio][data-k=${k}]`).forEach(r => r.checked = r.value === p[k]); at = s.t ? 1 : 0; draw(); } };
}

/** Receptionist. Answers are scripted from facts the clinic has published. To connect an AI model later, send `raw` to it from the last line of `reply`, through a server function that holds the key. */
export function receptionist({ hello = 'Hola, soy la recepcionista virtual de odontología en la Clínica Rengel. ¿En qué te ayudo?' } = {}) {
  const dock = document.createElement('div'); dock.className = 'dock';
  dock.innerHTML = `<button type="button" aria-haspopup="dialog" aria-label="Abrir la recepcionista virtual">${ICON.chat}<span>Recepción</span></button>`;
  const el = document.createElement('section'); el.className = 'chat'; el.inert = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Recepcionista virtual'); el.dataset.lenisPrevent = '';
  el.innerHTML = `<header>${ICON.chat}<p><b>Recepción virtual</b>Respuestas automáticas</p><button type="button" aria-label="Cerrar chat">${ICON.x}</button></header>
    <div class="log" role="log" aria-live="polite"></div><div class="chips"></div>
    <form><label class="sr" for="chat-in">Escribe tu pregunta</label><input id="chat-in" placeholder="${'Escribe tu pregunta'}" autocomplete="off" maxlength="300"><button aria-label="Enviar">${ICON.send}</button></form>
    <p class="fine">Orienta y agenda. No da diagnósticos ni confirma horarios.</p>`;
  document.body.append(dock, el);
  const log = el.querySelector('.log'), chips = el.querySelector('.chips'), form = el.querySelector('form'), input = el.querySelector('input'), opener = dock.firstElementChild;
  const MENU = ['Agendar una cita', 'Tratamientos', '¿Dónde están?', 'Tengo dolor'], days = nextDays(4);
  let flow = null, started = false;
  const add = (t, me) => { const p = document.createElement('p'); if (me) p.className = 'me'; p.textContent = me ? t : t; log.append(p); log.scrollTop = log.scrollHeight; };
  const setChips = a => { chips.replaceChildren(...a.map(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => say(t); return b; })); };
  const bot = (t, c = [], link) => {
    setChips([]); const d = document.createElement('p'); d.className = 'dots'; d.innerHTML = '<i></i><i></i><i></i>'; log.append(d); log.scrollTop = log.scrollHeight;
    setTimeout(() => { d.remove(); add(t); if (link) { log.insertAdjacentHTML('beforeend', waButton(link, 'Enviar por WhatsApp')); } setChips(c); log.scrollTop = log.scrollHeight; }, 520);
  };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const start = t => { flow = { step: t ? 'day' : 't', t, name: '', extra: '' }; t ? bot('Con gusto. ¿Qué día te queda mejor?', days.map(d => cap(d.full))) : bot('Con gusto. ¿Qué necesitas?', TREATMENTS.map(t => t[1])); };
  function reply(raw) {
    const q = norm(raw);
    if (/cancelar|salir|otra cosa/.test(q) && flow) { flow = null; return bot('Sin problema. ¿Te ayudo con algo más?', MENU); }
    if (/respirar|tragar|desmay|mucha sangre|no para de sangrar/.test(q)) { flow = null; return bot('Eso necesita atención inmediata. Ve a emergencias ahora. En Google Maps, Clínica Rengel (Calle Ballivián 763) figura abierta las 24 horas.', MENU); }
    if (flow) {
      const f = flow;
      if (f.step === 't') { const m = TREATMENTS.find(t => norm(t[1]) === q) || TREATMENTS.find(t => q.includes(t[0].slice(0, 6))); f.t = m ? m[0] : 'evaluacion'; if (!m) f.extra = raw.slice(0, 80); f.step = 'day'; return bot('¿Qué día te queda mejor?', days.map(d => cap(d.full))); }
      if (f.step === 'day') { f.day = raw.toLowerCase(); f.step = 'turn'; return bot('¿Por la mañana o por la tarde?', ['Mañana', 'Tarde']); }
      if (f.step === 'turn') { f.turn = /tarde/.test(q) ? 'tarde' : 'mañana'; f.step = 'name'; return bot('Perfecto. ¿A nombre de quién?'); }
      f.name = raw.slice(0, 60); flow = null; return bot(`Listo, ${f.name.split(' ')[0]}. Este es tu mensaje. Al enviarlo, el consultorio te confirma el horario.`, ['Empezar de nuevo', '¿Dónde están?'], compose(f));
    }
    if (/dolor|duele|hincha|sangr|golpe|romp|rota|roto|quebr|urgen|emergen/.test(q)) return bot('Lamento que estés así. No puedo diagnosticarte por chat, pero sí conseguirte una revisión. Si hay hinchazón con fiebre, o te cuesta respirar o tragar, ve a emergencias ahora.', ['Agendar por dolor', '¿Dónde están?']);
    if (/nin[oa]|\bhij[oa]s?\b|pelad|bebe/.test(q)) return bot('También hay odontopediatría. Cuéntame qué día le queda bien y lo coordinamos.', ['Agendar una cita']);
    if (/precio|cuesta|costo|cuanto|vale|cotiz/.test(q)) return bot('El costo depende de tu caso, por eso el doctor lo define al evaluarte. Puedo ayudarte a pedir esa evaluación.', ['Agendar una cita', 'Tratamientos']);
    if (/agend|cita|reserv|turno|consulta|empezar/.test(q)) return start();
    if (/donde|direcc|ubic|llegar|mapa/.test(q)) return bot('Estamos en la Calle Ballivián 763, entre el primer anillo y la calle Oruro, dentro de la Clínica Rengel. Sube al 2.º piso, consultorio 210.', ['Agendar una cita', 'Tratamientos']);
    if (/hora|abier|atienden|sabado|domingo|cierran/.test(q)) return bot('Atendemos con cita. Dime el día que prefieres y el consultorio te confirma el horario por WhatsApp.', ['Agendar una cita']);
    if (/carilla/.test(q)) return bot('Las carillas son láminas de cerámica que cubren la cara visible del diente para corregir forma y color. El doctor evalúa si son para ti.', ['Agendar una cita', 'Tratamientos']);
    if (/perno|corona|funda/.test(q)) return bot('Cuando a un diente le queda poca estructura, el perno le da soporte y la corona lo protege. Así se puede conservar la pieza.', ['Agendar una cita', 'Tratamientos']);
    if (/implant/.test(q)) return bot('El implante reemplaza la raíz de un diente perdido. De implantología se ocupa el Dr. Orlando Ossa. Primero hace falta una evaluación.', ['Agendar una cita', '¿Quién atiende?']);
    if (/juicio|cirug|extra|sacar/.test(q)) return bot('Sí, se hacen cirugías bucales, como la extracción de terceros molares. Primero hace falta una revisión.', ['Agendar una cita', 'Tratamientos']);
    if (/encia|periodon/.test(q)) return bot('Eso lo ve periodoncia: encía, hueso y todo lo que sostiene al diente. Conviene revisarlo pronto.', ['Agendar una cita']);
    if (/doctor|quien|especialista|equipo/.test(q)) return bot('El Dr. Daniel Campero se dedica a la rehabilitación oral y la estética dental, y el Dr. Orlando Ossa es especialista en implantología.', ['Agendar una cita', 'Tratamientos']);
    if (/puente|falta/.test(q)) return bot('Un puente reemplaza una pieza ausente apoyándose en los dientes vecinos. El doctor trabaja puentes de metal cerámica.', ['Agendar una cita', 'Tratamientos']);
    if (/blanque|amarill|mancha/.test(q)) return bot('El blanqueamiento aclara el tono natural del diente. Primero el doctor revisa que tus dientes y encías estén sanos.', ['Agendar una cita', 'Tratamientos']);
    if (/tratam|servic|hacen|ofrec/.test(q)) return bot('Odontología integral, rehabilitación oral, estética, endodoncia, periodoncia, cirugía bucal, implantes y odontopediatría. ¿Sobre cuál quieres saber?', ['Carillas', 'Perno y corona', 'Implantes', 'Blanqueamiento']);
    if (/hola|buen[ao]s/.test(q)) return bot('¡Hola! ¿Te ayudo a agendar o tienes una consulta?', MENU);
    if (/gracias/.test(q)) return bot('A ti. Aquí estoy si necesitas algo más.', MENU);
    return bot('Prefiero no inventarte una respuesta. Puedo pasar tu pregunta al consultorio por WhatsApp.', MENU, `Hola, tengo una consulta: ${raw}`);
  }
  function say(t) { t = t.trim(); if (!t) return; add(t, true); if (t === 'Agendar por dolor') return start('dolor'); reply(t); }
  const open = on => { el.inert = !on; opener.setAttribute('aria-expanded', on); dock.style.visibility = on ? 'hidden' : ''; if (on) { if (!started) { started = true; add(hello); setChips(MENU); } if (matchMedia('(min-width:561px)').matches) input.focus(); else el.querySelector('header button').focus(); } else opener.focus(); };
  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; say(v); });
  opener.onclick = () => open(true); el.querySelector('header button').onclick = () => open(false);
  el.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  document.querySelectorAll('[data-chat]').forEach(b => b.addEventListener('click', () => open(true)));
  return { open };
}

export function beforeAfter() {
  document.querySelectorAll('.ba').forEach(el => {
    const r = el.querySelector('input'); el.querySelector('i').innerHTML = ICON.drag;
    const set = v => el.style.setProperty('--p', v + '%'); r.addEventListener('input', () => set(r.value)); set(r.value);
  });
}
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (calm) document.documentElement.classList.add('flat');
export function motion() {
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  let lenis = null;
  if (!calm) { lenis = new Lenis({ lerp: .11, wheelMultiplier: 1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  document.querySelectorAll('a[href^="#"]:not(.wa)').forEach(a => a.addEventListener('click', e => { const t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis ? lenis.scrollTo(t.getBoundingClientRect().top + scrollY - 84, { force: true }) : t.scrollIntoView(); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }));
  document.fonts?.ready.then(() => ScrollTrigger.refresh()); addEventListener('load', () => ScrollTrigger.refresh());
  return lenis;
}
/** Muted loops that play only while on screen, always with a pause button. */
function videos() {
  document.querySelectorAll('.vid').forEach(el => {
    const v = el.querySelector('video'), b = el.querySelector('button'); let held = calm;
    const draw = () => { b.innerHTML = v.paused ? ICON.play : ICON.pause; b.setAttribute('aria-label', v.paused ? 'Reproducir video' : 'Pausar video'); };
    b.onclick = () => { held = !v.paused; v.paused ? v.play().catch(() => {}) : v.pause(); }; v.onplay = v.onpause = draw; draw();
    new IntersectionObserver(e => { if (held) { if (!e[0].isIntersecting) v.pause(); return; } e[0].isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: .25 }).observe(v);
  });
}
function menu() {
  const b = document.querySelector('.menu-b'), n = document.querySelector('.top nav'); if (!b) return;
  const set = on => { b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Cerrar menú' : 'Abrir menú'); document.documentElement.classList.toggle('menu-on', on); };
  b.onclick = () => set(b.getAttribute('aria-expanded') !== 'true');
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('menu-on')) { set(false); b.focus(); } });
  n.addEventListener('click', e => e.target.closest('a') && set(false));
  matchMedia('(min-width:901px)').addEventListener('change', () => set(false));
}
/** A headline line lifts into place once, as its section arrives. */
function reveal() {
  if (calm) return;
  gsap.utils.toArray('[data-in]').forEach(e => gsap.from(e, { yPercent: 14, clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.out', clearProps: 'all', scrollTrigger: { trigger: e, start: 'top 92%', once: true } }));
}
function spy() {
  document.querySelectorAll('.guide aside a').forEach(a => ScrollTrigger.create({ trigger: a.hash, start: 'top 45%', end: 'bottom 45%', toggleClass: { targets: a, className: 'on' } }));
}
menu(); videos(); beforeAfter(); receptionist();
const slot = document.querySelector('[data-booking]');
if (slot) {
  const form = booking(slot, { mode: slot.dataset.booking }), q = new URLSearchParams(location.search), t = q.get('t');
  if (TREATMENTS.some(([k]) => k === t)) form.set({ t, extra: (q.get('m') || '').slice(0, 60) });
}
export const lenis = motion(); reveal(); spy();
