// The bar under every part: previous, next, board, and the Now / Proposed switch.
import { PARTS, lang, setLang } from './partes.js';
const slug = document.documentElement.dataset.s, i = PARTS.findIndex(p => p[0] === slug), P = PARTS[i], n = PARTS.length;
const T = { en: ['Now', 'Proposed', 'Board', 'Previous part', 'Next part', 'Ver en español', 'ES'], es: ['Ahora', 'Propuesta', 'Tablero', 'Parte anterior', 'Parte siguiente', 'View in English', 'EN'] };
const ar = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const now = document.createElement('div'); now.className = 'now'; now.hidden = true;
now.innerHTML = `<picture><source media="(max-width:820px)" srcset="../shots/${slug}-now-m.webp"><img src="../shots/${slug}-now.webp" alt=""></picture>`;
const bar = document.createElement('nav'); bar.className = 'pb'; let showNow = false;
const draw = () => { const t = T[lang()], e = lang() === 'en'; bar.setAttribute('aria-label', t[2]); bar.lang = lang();
  bar.innerHTML = `<a href="../${PARTS[(i + n - 1) % n][0]}/" aria-label="${t[3]}">${ar('m15 5-7 7 7 7')}</a><a class="bd" href="../#${slug}">${t[2]}</a><a href="../${PARTS[(i + 1) % n][0]}/" aria-label="${t[4]}">${ar('m9 5 7 7-7 7')}</a><div class="sw" role="group"><button type="button" aria-pressed="${showNow}">${t[0]}</button><button type="button" aria-pressed="${!showNow}">${t[1]}</button></div><p>${showNow ? P[e ? 4 : 3] : P[e ? 6 : 5]}</p><button type="button" class="lg" aria-label="${t[5]}">${t[6]}</button>`;
  const [a, b] = bar.querySelectorAll('.sw button'); a.onclick = () => flip(true); b.onclick = () => flip(false); bar.querySelector('.lg').onclick = () => { setLang(e ? 'es' : 'en'); draw(); };
  now.querySelector('img').alt = `${P[e ? 2 : 1]}: ${t[0]}`; };
const flip = v => { showNow = v; now.hidden = !v; document.body.classList.toggle('isnow', v); draw(); bar.querySelectorAll('.sw button')[v ? 0 : 1].focus(); };
document.body.append(now, bar); draw();
