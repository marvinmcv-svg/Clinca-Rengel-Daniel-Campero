// Clinic facts, WhatsApp booking, receptionist, before/after and films. Loaded by every page. Scroll animation lives in motion.js.
export const EN = document.documentElement.lang === 'en';
/** Picks the text for the language of the page. */
export const L = (es, en) => EN ? en : es;
export const CLINIC = {
  phone: '59176616930', phoneText: '766 16930',
  address: 'Calle Ballivián 763, Clínica Rengel, 2.º piso, consultorio 210',
  map: 'https://www.google.com/maps/search/?api=1&query=Cl%C3%ADnica%20Rengel%20Ballivi%C3%A1n%20763%20Santa%20Cruz%20de%20la%20Sierra&query_place_id=ChIJGcuv4HHo8ZMRZY3HJUHasc0',
};
export const TREATMENTS = [
  ['carillas', L('Carillas', 'Veneers')], ['corona', L('Corona o perno', 'Crown or post')], ['puente', L('Puente', 'Bridge')], ['implante', L('Implante', 'Implant')], ['blanqueamiento', L('Blanqueamiento', 'Whitening')],
  ['dolor', L('Dolor o pieza rota', 'Pain or broken tooth')], ['evaluacion', L('No sé, quiero una evaluación', 'Not sure, I want an assessment')],
];
const PHRASE_ES = { carillas: 'carillas', corona: 'una corona o perno', puente: 'un puente', blanqueamiento: 'un blanqueamiento', implante: 'una consulta por implante', dolor: 'que me revisen un dolor o una pieza rota', evaluacion: 'una evaluación' };
const PHRASE = EN ? { carillas: 'veneers', corona: 'a crown or post', puente: 'a bridge', blanqueamiento: 'whitening', implante: 'an implant consultation', dolor: 'a check for pain or a broken tooth', evaluacion: 'an assessment' } : PHRASE_ES;
const TURN = { 'mañana': L('mañana', 'morning'), tarde: L('tarde', 'afternoon') };
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.200-1.200l-.3-.2-3 .8.800-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.25-.13-1.460-.72-1.690-.8-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.960-.15.170-.29.190-.54.070-1.460-.73-2.420-1.300-3.380-2.950-.26-.44.26-.41.730-1.360.08-.16.04-.3-.02-.43-.06-.12-.56-1.340-.76-1.840-.2-.48-.4-.41-.56-.42h-.47c-.17 0-.43.060-.66.310-.23.240-.86.850-.86 2.070s.89 2.400 1.010 2.560c.13.170 1.750 2.670 4.240 3.740 1.580.68 2.190.74 2.980.62.480-.07 1.460-.6 1.670-1.170.2-.58.2-1.070.14-1.180-.06-.1-.22-.16-.47-.29Z"/></svg>',
chat: `<svg class="rx" viewBox="0 0 64 64" aria-hidden="true"><circle class="rx-bg" cx="32" cy="32" r="32"/><path class="rx-band" d="M12.500 29C12.500 6.500 51.500 6.500 51.500 29"/><path class="rx-tooth" d="M32 18.500c-4.600-3.300-13.600-3.600-15 5.400-.95 6.200 1.700 9.300 3 15.300 1.100 5.200 1.900 12.300 5.400 12.300 3.700 0 2.300-9.300 6.600-9.300s2.900 9.300 6.600 9.300c3.500 0 4.300-7.100 5.400-12.300 1.300-6 3.950-9.100 3-15.300-1.400-9-10.400-8.700-15-5.400Z"/><g class="rx-eyes"><ellipse cx="26.300" cy="27.500" rx="2.100" ry="2.700"/><ellipse cx="37.700" cy="27.500" rx="2.100" ry="2.700"/></g><path class="rx-mouth" d="M26.500 33.300c2.600 4 8.400 4 11 0"/><rect class="rx-pad" x="8.600" y="25" width="6.600" height="12.500" rx="3.300"/><rect class="rx-pad" x="48.800" y="25" width="6.600" height="12.500" rx="3.300"/><path class="rx-mic" d="M52 37c0 5-3.600 7.600-8 7.900"/><circle class="rx-dot" cx="43" cy="45" r="2.300"/></svg>`,
  sound: svg('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>'), mute: svg('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500Z"/></svg>', pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>', x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), send: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'), drag: svg('<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>'),
};
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (calm) document.documentElement.classList.add('flat');
export const waLink = text => `https://wa.me/${CLINIC.phone}?text=${encodeURIComponent(text)}`;
const cap = s => s[0].toUpperCase() + s.slice(1);
export function nextDays(n = 6) {
  const out = [], d = new Date();
  while (out.length < n) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue;
    const say = (l, o) => d.toLocaleDateString(l, o), es = `${say('es', { weekday: 'long' })} ${say('es', { day: 'numeric', month: 'long' })}`, lc = L('es', 'en-US');
    const w = say(lc, { weekday: 'long' }), m = say(lc, { day: 'numeric', month: 'long' });
    out.push({ w: cap(w), short: say(lc, { day: 'numeric', month: 'short' }), full: L(es, `${w}, ${m}`), es });
  }
  return out;
}
const inSpanish = day => nextDays(12).find(d => d.full.toLowerCase() === String(day).toLowerCase())?.es || day;
/** The WhatsApp message. English visitors get theirs in English, with one line in Spanish for the front desk. */
export const compose = s => EN
  ? `Hello, I'm ${s.name || '…'}. I would like to book ${PHRASE[s.t] || 'an appointment'}${s.extra ? ` (${s.extra})` : ''}.\n${s.day}, in the ${TURN[s.turn] || s.turn}, works for me. Do you have availability?\n\n(Cita para ${PHRASE_ES[s.t] || 'una consulta'}: ${inSpanish(s.day)}, por la ${s.turn}. Escribo en inglés.)`
  : `Hola, soy ${s.name || '…'}. Quisiera agendar ${PHRASE[s.t] || 'una consulta'}${s.extra ? ` (${s.extra})` : ''}.\nMe queda bien el ${s.day}, por la ${s.turn}. ¿Tiene disponibilidad?`;
export const waButton = (text, label = L('Escribir por WhatsApp', 'Write on WhatsApp'), cls = '') => `<a class="wa ${cls}" href="${waLink(text)}" target="_blank" rel="noopener">${ICON.wa}<span>${label}</span></a>`;

let uid = 0;
/** WhatsApp booking. mode 'steps' = guided funnel, 'sentence' = fill-in-the-blank. Returns { set } so pages can prefill it. */
export function booking(root, { mode = 'steps', cta = L('Enviar por WhatsApp', 'Send on WhatsApp') } = {}) {
  const id = `bk${++uid}`, days = nextDays(), s = { t: '', day: '', turn: '', name: '', extra: '' };
  root.classList.add('bk');
  const note = `<p class="note">${L('Tu mensaje se abre en WhatsApp listo para enviar. El consultorio te confirma el horario.', 'Your message opens in WhatsApp, ready to send. The practice confirms the time.')}</p>`;
  if (mode === 'sentence') {
    Object.assign(s, { t: 'evaluacion', day: days[0].full, turn: 'mañana' });
    const sel = (k, l, o) => `<label class="sr" for="${id}${k}">${l}</label><select id="${id}${k}" data-k="${k}">${o.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
    const name = `<label class="sr" for="${id}name">${L('Tu nombre', 'Your name')}</label><input id="${id}name" data-k="name" placeholder="${L('tu nombre', 'your name')}" autocomplete="given-name" maxlength="60">`;
    const t = sel('t', L('Tratamiento', 'Treatment'), TREATMENTS.map(([v]) => [v, PHRASE[v]])), d = sel('day', L('Día', 'Day'), days.map(d => [d.full, d.full])), u = sel('turn', L('Turno', 'Time of day'), Object.entries(TURN));
    root.innerHTML = `<form novalidate><p class="say">${L(`Hola, soy ${name} y quiero agendar ${t} el ${d} por la ${u}.`, `Hello, I'm ${name} and I would like to book ${t} on ${d} in the ${u}.`)}</p>
      <p class="err" role="alert"></p><div class="nav"><a class="wa" href="#" target="_blank" rel="noopener">${ICON.wa}<span>${cta}</span></a></div>${note}</form>`;
    root.querySelector('[data-k=t]').value = s.t;
    const a = root.querySelector('.wa'), err = root.querySelector('.err');
    const sync = () => { a.href = waLink(compose(s)); };
    root.addEventListener('input', e => { const k = e.target.dataset.k; if (k) { s[k] = e.target.value.trim(); err.textContent = ''; sync(); } });
    root.querySelector('form').addEventListener('submit', e => { e.preventDefault(); a.click(); });
    a.addEventListener('click', e => { if (!s.name) { e.preventDefault(); err.textContent = L('Falta tu nombre. Escríbelo para que el mensaje salga completo.', 'Your name is missing. Add it so the message is complete.'); root.querySelector('input').focus(); } });
    sync();
    return { set(p) { Object.assign(s, p); for (const k in p) { const f = root.querySelector(`[data-k=${k}]`); if (f) f.value = p[k]; } sync(); } };
  }
  const radios = (k, o) => `<div class="opts">${o.map(([v, t, x]) => `<label><input type="radio" name="${id}${k}" data-k="${k}" value="${v}"><span>${t}${x ? `<small>${x}</small>` : ''}</span></label>`).join('')}</div>`;
  root.innerHTML = `<form novalidate><div class="bar" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="step"><fieldset><legend>${L('¿Qué necesitas?', 'What do you need?')}</legend>${radios('t', TREATMENTS)}</fieldset></div>
    <div class="step" hidden><fieldset><legend>${L('¿Qué día te queda mejor?', 'Which day suits you best?')}</legend>${radios('day', days.map(d => [d.full, d.w, d.short]))}</fieldset><fieldset><legend>${L('¿En qué turno?', 'What time of day?')}</legend>${radios('turn', Object.entries(TURN).map(([k, v]) => [k, cap(v)]))}</fieldset></div>
    <div class="step" hidden><div><label class="t" for="${id}n">${L('¿Cómo te llamas?', 'What is your name?')}</label><input class="in" id="${id}n" data-k="name" autocomplete="name" placeholder="${L('Nombre y apellido', 'First and last name')}" maxlength="60"></div><div class="msg" aria-live="polite"></div></div>
    <p class="err" role="alert"></p>
    <div class="nav"><button type="submit" class="go">${L('Continuar', 'Continue')}</button><a class="wa" href="#" target="_blank" rel="noopener" hidden>${ICON.wa}<span>${cta}</span></a><button type="button" class="back" hidden>${L('Volver', 'Back')}</button></div>${note}</form>`;
  const $ = q => root.querySelector(q), steps = [...root.querySelectorAll('.step')], bars = [...root.querySelectorAll('.bar i')];
  const wa = $('.wa'), go = $('.go'), back = $('.back'), err = $('.err'); let at = 0;
  const need = [() => s.t ? '' : L('Elige una opción para continuar.', 'Choose an option to continue.'), () => !s.day ? L('Elige un día.', 'Choose a day.') : !s.turn ? L('Elige mañana o tarde.', 'Choose morning or afternoon.') : '', () => s.name ? '' : L('Escribe tu nombre para completar el mensaje.', 'Write your name to complete the message.')];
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
export function receptionist() {
  const hello = L('Hola, soy la recepcionista virtual de odontología en la Clínica Rengel. ¿En qué te ayudo?', 'Hello, I am the virtual receptionist for dentistry at Clínica Rengel. How can I help?');
  const dock = document.createElement('div'); dock.className = 'dock';
  dock.innerHTML = `<button type="button" aria-haspopup="dialog" aria-label="${L('Abrir la recepcionista virtual', 'Open the virtual receptionist')}">${ICON.chat}<span>${L('Recepción', 'Reception')}</span></button>`;
  const el = document.createElement('section'); el.className = 'chat'; el.inert = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', L('Recepcionista virtual', 'Virtual receptionist')); el.dataset.lenisPrevent = '';
  el.innerHTML = `<header>${ICON.chat}<p><b>${L('Recepción virtual', 'Virtual reception')}</b>${L('Respuestas automáticas', 'Automatic replies')}</p><button type="button" aria-label="${L('Cerrar chat', 'Close chat')}">${ICON.x}</button></header>
    <div class="log" role="log" aria-live="polite"></div><div class="chips"></div>
    <form><label class="sr" for="chat-in">${L('Escribe tu pregunta', 'Write your question')}</label><input id="chat-in" placeholder="${L('Escribe tu pregunta', 'Write your question')}" autocomplete="off" maxlength="300"><button aria-label="${L('Enviar', 'Send')}">${ICON.send}</button></form>
    <p class="fine">${L('Orienta y agenda. No da diagnósticos ni confirma horarios.', 'Guides and books. It does not diagnose or confirm times.')}</p>`;
  document.body.append(dock, el);
  const log = el.querySelector('.log'), chips = el.querySelector('.chips'), form = el.querySelector('form'), input = el.querySelector('input'), opener = dock.firstElementChild;
  const BOOK = L('Agendar una cita', 'Book a visit'), TX = L('Tratamientos', 'Treatments'), WHERE = L('¿Dónde están?', 'Where are you?'), PAIN = L('Tengo dolor', 'I am in pain'), WHO = L('¿Quién atiende?', 'Who are the doctors?'), PAINBOOK = L('Agendar por dolor', 'Book for pain'), AGAIN = L('Empezar de nuevo', 'Start again');
  const MENU = [BOOK, TX, WHERE, PAIN], days = nextDays(4);
  let flow = null, started = false;
  const add = (t, me) => { const p = document.createElement('p'); if (me) p.className = 'me'; p.textContent = t; log.append(p); log.scrollTop = log.scrollHeight; };
  const setChips = a => { chips.replaceChildren(...a.map(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => say(t); return b; })); };
  const bot = (t, c = [], link) => {
    setChips([]); const d = document.createElement('p'); d.className = 'dots'; d.innerHTML = '<i></i><i></i><i></i>'; log.append(d); log.scrollTop = log.scrollHeight; el.classList.add('talk');
    setTimeout(() => { el.classList.remove('talk'); d.remove(); add(t); if (link) { log.insertAdjacentHTML('beforeend', waButton(link, L('Enviar por WhatsApp', 'Send on WhatsApp'))); } setChips(c); log.scrollTop = log.scrollHeight; }, 520);
  };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const DAY = L('¿Qué día te queda mejor?', 'Which day suits you best?'), dayChips = days.map(d => cap(d.full));
  const start = t => { flow = { step: t ? 'day' : 't', t, name: '', extra: '' }; t ? bot(L('Con gusto. ', 'Of course. ') + DAY, dayChips) : bot(L('Con gusto. ¿Qué necesitas?', 'Of course. What do you need?'), TREATMENTS.map(t => t[1])); };
  // [words in either language, answer, chips]
  const KNOW = [
    [/dolor|duele|hincha|sangr|golpe|romp|rota|roto|quebr|urgen|emergen|\bpain|hurt|ache|swell|swollen|bleed|broke|crack|chipped/, L('Lamento que estés así. No puedo diagnosticarte por chat, pero sí conseguirte una revisión. Si hay hinchazón con fiebre, o te cuesta respirar o tragar, ve a emergencias ahora.', 'I am sorry you are feeling this way. I cannot diagnose you by chat, but I can get you a check-up. If there is swelling with fever, or trouble breathing or swallowing, go to an emergency room now.'), [PAINBOOK, WHERE]],
    [/nin[oa]|\bhij[oa]s?\b|pelad|bebe|\bchild|\bkids?\b|\bson\b|daughter|\bbaby/, L('También hay odontopediatría. Cuéntame qué día le queda bien y lo coordinamos.', 'There is children’s dentistry too. Tell me which day works and we will arrange it.'), [BOOK]],
    [/precio|cuesta|costo|cuanto|\bvale|cotiz|price|\bcost|how much|quote/, L('El costo depende de tu caso, por eso el doctor lo define al evaluarte. Puedo ayudarte a pedir esa evaluación.', 'The cost depends on your case, so the doctor sets it at your assessment. I can help you ask for one.'), [BOOK, TX]],
    [/primera (vez|visita|consulta)|que llev|first (visit|time|appointment)|what.*bring/, L('En la primera visita te escuchan, te revisan y te explican opciones y costos antes de empezar. Lleva tu documento, radiografías que tengas y la lista de tus medicamentos.', 'At the first visit they listen, examine you and explain options and costs before starting. Bring your ID, any X-rays you have and a list of your medicines.'), [BOOK, WHERE]],
    [/agend|cita|reserv|turno|consulta|empezar|\bbook|appointment|schedule|start again/, start],
    [/donde|direcc|ubic|llegar|mapa|where|address|direction|\bmap\b|get there/, L('Estamos en la Calle Ballivián 763, entre el primer anillo y la calle Oruro, dentro de la Clínica Rengel. Sube al 2.º piso, consultorio 210.', 'We are at Calle Ballivián 763, between the first ring road and Calle Oruro, inside Clínica Rengel. Go up to the 2nd floor, office 210.'), [BOOK, TX]],
    [/\bhora|abier|atienden|sabado|domingo|cierran|\bhours?\b|\bopen\b|saturday|sunday|\bclose/, L('Atendemos con cita. Dime el día que prefieres y el consultorio te confirma el horario por WhatsApp.', 'Visits are by appointment. Tell me the day you prefer and the practice will confirm the time on WhatsApp.'), [BOOK]],
    [/carilla|veneer/, L('Las carillas son láminas de cerámica que cubren la cara visible del diente para corregir forma y color. El doctor evalúa si son para ti.', 'Veneers are thin ceramic layers that cover the visible face of the tooth to correct shape and colour. The doctor assesses whether they suit you.'), [BOOK, TX]],
    [/endodon|conducto|nervio|root canal/, L('La endodoncia limpia y sella el diente por dentro cuando la caries o un golpe llegaron al nervio. Así se puede conservar la pieza. Se hace con anestesia local.', 'Root canal treatment cleans and seals the inside of a tooth when decay or a blow has reached the nerve, so the tooth can be kept. It is done under local anaesthetic.'), [BOOK, TX]],
    [/perno|corona|funda|crown|\bpost\b/, L('Cuando a un diente le queda poca estructura, el perno le da soporte y la corona lo protege. Así se puede conservar la pieza.', 'When little of a tooth is left, the post supports it and the crown protects it. That way the tooth can be kept.'), [BOOK, TX]],
    [/implant/, L('El implante reemplaza la raíz de un diente perdido. De implantología se ocupa el Dr. Orlando Ossa. Primero hace falta una evaluación.', 'An implant replaces the root of a lost tooth. Dr. Orlando Ossa takes care of implants. An assessment comes first.'), [BOOK, WHO]],
    [/juicio|cirug|extra|sacar|wisdom|surger|remov|pull/, L('Sí, se hacen cirugías bucales, como la extracción de terceros molares. Primero hace falta una revisión.', 'Yes, oral surgery is done here, including wisdom tooth removal. A check-up comes first.'), [BOOK, TX]],
    [/encia|periodon|mal aliento|\bgums?\b|bad breath/, L('Eso lo ve periodoncia: encía, hueso y todo lo que sostiene al diente. Conviene revisarlo pronto.', 'That is periodontics: gum, bone and everything that holds the tooth. It is best checked soon.'), [BOOK]],
    [/doctor|quien|especialista|equipo|\bwho\b|specialist|team/, L('El Dr. Daniel Campero se dedica a la rehabilitación oral y la estética dental, y el Dr. Orlando Ossa es especialista en implantología.', 'Dr. Daniel Campero works in oral rehabilitation and cosmetic dentistry, and Dr. Orlando Ossa is an implantology specialist.'), [BOOK, TX]],
    [/puente|falta|bridge|missing/, L('Un puente reemplaza una pieza ausente apoyándose en los dientes vecinos. El doctor trabaja puentes de metal cerámica.', 'A bridge replaces a missing tooth, resting on its neighbours. The doctor works with metal-ceramic bridges.'), [BOOK, TX]],
    [/blanque|amarill|mancha|whiten|yellow|stain/, L('El blanqueamiento aclara el tono natural del diente. Primero el doctor revisa que tus dientes y encías estén sanos.', 'Whitening lightens the natural tone of your teeth. First the doctor checks that your teeth and gums are healthy.'), [BOOK, TX]],
    [/tratam|servic|hacen|ofrec|treatment|service|offer|do you do/, L('Odontología integral, rehabilitación oral, estética, endodoncia, periodoncia, cirugía bucal, implantes y odontopediatría. ¿Sobre cuál quieres saber?', 'General dentistry, oral rehabilitation, cosmetic work, root canals, gum care, oral surgery, implants and children’s dentistry. Which one would you like to know about?'), EN ? ['Veneers', 'Post and crown', 'Implants', 'Whitening'] : ['Carillas', 'Perno y corona', 'Implantes', 'Blanqueamiento']],
    [/hola|buen[ao]s|\bhi\b|hello|\bhey\b|good (morning|afternoon|evening)/, L('¡Hola! ¿Te ayudo a agendar o tienes una consulta?', 'Hello! Shall I help you book, or do you have a question?'), MENU],
    [/gracias|thank/, L('A ti. Aquí estoy si necesitas algo más.', 'You are welcome. I am here if you need anything else.'), MENU],
  ];
  function reply(raw) {
    const q = norm(raw);
    if (/cancelar|salir|otra cosa|cancel|\bexit\b|something else/.test(q) && flow) { flow = null; return bot(L('Sin problema. ¿Te ayudo con algo más?', 'No problem. Can I help with anything else?'), MENU); }
    if (/respirar|tragar|desmay|mucha sangre|no para de sangrar|breathing|breathe|swallow|faint|bleeding a lot|won.?t stop bleeding/.test(q)) { flow = null; return bot(L('Eso necesita atención inmediata. Ve a emergencias ahora. En Google Maps, Clínica Rengel (Calle Ballivián 763) figura abierta las 24 horas.', 'That needs immediate attention. Go to an emergency room now. Google Maps lists Clínica Rengel (Calle Ballivián 763) as open 24 hours.'), MENU); }
    if (flow) {
      const f = flow;
      if (f.step === 't') { const m = TREATMENTS.find(t => norm(t[1]) === q) || TREATMENTS.find(t => q.includes(t[0].slice(0, 6)) || q.includes(norm(t[1]).slice(0, 6))); f.t = m ? m[0] : 'evaluacion'; if (!m) f.extra = raw.slice(0, 80); f.step = 'day'; return bot(DAY, dayChips); }
      if (f.step === 'day') { f.day = L(raw.toLowerCase(), raw); f.step = 'turn'; return bot(L('¿Por la mañana o por la tarde?', 'Morning or afternoon?'), Object.values(TURN).map(cap)); }
      if (f.step === 'turn') { f.turn = /tarde|after|\bpm\b/.test(q) ? 'tarde' : 'mañana'; f.step = 'name'; return bot(L('Perfecto. ¿A nombre de quién?', 'Perfect. What name should I use?')); }
      f.name = raw.slice(0, 60); flow = null; const first = f.name.split(' ')[0]; return bot(L(`Listo, ${first}. Este es tu mensaje. Al enviarlo, el consultorio te confirma el horario.`, `Done, ${first}. This is your message. Once you send it, the practice confirms the time.`), [AGAIN, WHERE], compose(f));
    }
    const k = KNOW.find(([re]) => re.test(q));
    if (k) return typeof k[1] === 'function' ? k[1]() : bot(k[1], k[2]);
    return bot(L('Prefiero no inventarte una respuesta. Puedo pasar tu pregunta al consultorio por WhatsApp.', 'I would rather not make up an answer. I can pass your question to the practice on WhatsApp.'), MENU, L('Hola, tengo una consulta: ', 'Hello, I have a question: ') + raw);
  }
  function say(t) { t = t.trim(); if (!t) return; add(t, true); if (t === PAINBOOK) return start('dolor'); reply(t); }
  const open = on => { el.inert = !on; opener.setAttribute('aria-expanded', on); dock.style.visibility = on ? 'hidden' : ''; if (on) { if (!started) { started = true; add(hello); setChips(MENU); } if (matchMedia('(min-width:561px)').matches) input.focus(); else el.querySelector('header button').focus(); } else opener.focus(); };
  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; say(v); });
  opener.onclick = () => open(true); el.querySelector('header button').onclick = () => open(false);
  el.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  // the eyes follow the pointer
  if (!calm && matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { for (const g of document.querySelectorAll('.rx-eyes')) { const b = g.closest('svg').getBoundingClientRect(); if (!b.width) continue; const x = e.clientX - b.x - b.width / 2, y = e.clientY - b.y - b.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 160) * 2.3; g.style.transform = `translate(${x / d * k}px,${y / d * k}px)`; } }, { passive: true });
  document.querySelectorAll('[data-chat]').forEach(b => b.addEventListener('click', () => open(true)));
  return { open };
}

export function beforeAfter() {
  document.querySelectorAll('.ba').forEach(el => {
    const r = el.querySelector('input'); el.querySelector('i').innerHTML = ICON.drag;
    const set = v => el.style.setProperty('--p', v + '%'); r.addEventListener('input', () => set(r.value)); set(r.value);
  });
}
/** Loops that play only while on screen, always with a pause button. Films also have sound, which only the visitor can turn on. */
function videos() {
  const all = [...document.querySelectorAll('.vid')].map(el => {
    const v = el.querySelector('video'), b = el.querySelector('.pp'), snd = el.querySelector('.snd'); let held = calm;
    if (v.dataset.tall && matchMedia('(max-width:640px)').matches) { v.dataset.src = v.dataset.tall; v.poster = v.dataset.tall.replace('.mp4', '.webp'); v.width = 1080; v.height = 1920; el.classList.add('tall'); }
    const load = () => { if (!v.src && v.dataset.src) v.src = v.dataset.src; };
    const play = () => { load(); v.play().catch(() => {}); };
    const draw = () => { b.innerHTML = v.paused ? ICON.play : ICON.pause; b.setAttribute('aria-label', v.paused ? L('Reproducir video', 'Play video') : L('Pausar video', 'Pause video')); };
    const sound = on => { v.muted = !on; if (!snd) return; snd.setAttribute('aria-pressed', on); snd.querySelector('i').innerHTML = on ? ICON.sound : ICON.mute; snd.querySelector('span').textContent = on ? L('Quitar sonido', 'Sound off') : L('Activar sonido', 'Sound on'); };
    b.onclick = () => { held = !v.paused; v.paused ? play() : v.pause(); }; v.onplay = v.onpause = draw; draw(); sound(false);
    if (snd) snd.onclick = () => { const on = v.muted; all.forEach(o => o.sound(false)); if (on) { load(); v.currentTime = 0; held = false; } sound(on); if (on) play(); };
    new IntersectionObserver(e => { if (e[0].isIntersecting) { if (!held) play(); } else { v.pause(); if (!v.muted) sound(false); } }, { threshold: .25 }).observe(v);
    return { sound };
  });
}
function menu() {
  const b = document.querySelector('.menu-b'), n = document.querySelector('.top nav'); if (!b) return;
  const set = on => { b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? L('Cerrar menú', 'Close menu') : L('Abrir menú', 'Open menu')); document.documentElement.classList.toggle('menu-on', on); };
  b.onclick = () => set(b.getAttribute('aria-expanded') !== 'true');
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('menu-on')) { set(false); b.focus(); } });
  n.addEventListener('click', e => e.target.closest('a') && set(false));
  matchMedia('(min-width:901px)').addEventListener('change', () => set(false));
}
menu(); videos(); beforeAfter(); receptionist();
// The language switch keeps the visitor's place and choices.
document.querySelector('.lang')?.addEventListener('click', e => { e.currentTarget.search = location.search; e.currentTarget.hash = location.hash; });
const slot = document.querySelector('[data-booking]');
if (slot) {
  const form = booking(slot, { mode: slot.dataset.booking }), q = new URLSearchParams(location.search), t = q.get('t') || slot.dataset.t;
  if (TREATMENTS.some(([k]) => k === t)) form.set({ t, extra: (q.get('m') || slot.dataset.m || '').slice(0, 60) });
}
