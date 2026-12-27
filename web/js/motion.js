// Scroll choreography. Every page works without it: nothing here hides content unless the animation that reveals it is running.
import { calm } from './site.js';
gsap.registerPlugin(ScrollTrigger, SplitText); ScrollTrigger.config({ ignoreMobileResize: true });
const $$ = (q, r = document) => [...r.querySelectorAll(q)], fine = matchMedia('(pointer:fine)').matches;
export let lenis = null;
if (!calm) { lenis = new Lenis({ lerp: .11, wheelMultiplier: 1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
$$('a[href^="#"]:not(.wa)').forEach(a => a.addEventListener('click', e => { const t = document.querySelector(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis ? lenis.scrollTo(t.getBoundingClientRect().top + scrollY - 84, { force: true }) : t.scrollIntoView(); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }));

/** Headlines: letters rise out of their own line, once. */
function headlines() {
  $$('[data-split],.story h1').forEach(el => {
    const first = el.getBoundingClientRect().top < innerHeight;
    SplitText.create(el, { type: 'lines,words,chars', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: s => {
      if (el.dataset.done) return; const done = () => { el.dataset.done = 1; };
      return gsap.from(s.chars, { yPercent: 112, rotation: 7, transformOrigin: '0 100%', duration: 1.15, ease: 'expo.out', stagger: { amount: Math.min(.5, s.chars.length * .016) }, delay: first ? .08 : 0, onComplete: done, scrollTrigger: first ? null : { trigger: el, start: 'top 88%', once: true } });
    } });
  });
}
/** Quotes: words take their full colour as they are read. */
function words() {
  $$('[data-words]').forEach(el => SplitText.create(el, { type: 'words', aria: 'none', autoSplit: true, onSplit: s => gsap.from(s.words, { opacity: .5, stagger: .1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: true } }) }));
}
/** The clinic film opens from a rounded window to the full width of the screen. */
function reel() {
  const pin = document.querySelector('.reel-pin'); if (!pin) return;
  gsap.fromTo(pin.firstElementChild, { clipPath: 'inset(9% 17% 9% 17% round 44px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: pin, start: 'top 92%', end: 'top top', scrub: true } });
}
/** Photo strips: the page scrolls down, the photos travel sideways. On small screens they are swiped by hand. */
function strips() {
  gsap.matchMedia().add('(min-width:821px) and (min-height:560px)', () => {
    $$('[data-hz]').forEach(sec => {
      const inn = sec.firstElementChild, far = () => Math.max(0, inn.scrollWidth - innerWidth); sec.classList.add('on');
      const go = gsap.to(inn, { x: () => -far(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + far(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } });
      $$('figure img', sec).forEach(i => gsap.fromTo(i, { scale: 1.14, xPercent: -5 }, { scale: 1.14, xPercent: 5, ease: 'none', scrollTrigger: { trigger: i.closest('figure'), containerAnimation: go, start: 'left right', end: 'right left', scrub: true } }));
    });
    return () => $$('[data-hz]').forEach(s => s.classList.remove('on'));
  });
}
/** Treatment panels: each one slides over the last, which steps back. */
function stack() {
  gsap.matchMedia().add('(min-width:901px) and (min-height:600px)', () => {
    const c = $$('.sk'); c.slice(0, -1).forEach((el, i) => gsap.fromTo(el.firstElementChild, { scale: 1, filter: 'brightness(1)' }, { scale: .92, filter: 'brightness(.6)', ease: 'none', scrollTrigger: { trigger: c[i + 1], start: 'top bottom', end: 'top top', scrub: true } }));
  });
}
/** Steps: one line is drawn through them and each lights up as it is reached. */
function steps() {
  $$('.steps').forEach(ol => {
    const li = $$('li', ol), wide = () => matchMedia('(min-width:821px)').matches;
    ScrollTrigger.create({ trigger: ol, start: 'top 78%', end: () => wide() ? 'top 28%' : 'bottom 60%', scrub: true, onUpdate: s => { ol.style.setProperty('--p', s.progress); li.forEach((e, i) => e.classList.toggle('lit', s.progress >= i / li.length)); } });
    ol.classList.add('live');
  });
  const path = document.querySelector('.path ol');
  if (path) { const li = $$('li', path); path.classList.add('live'); ScrollTrigger.create({ trigger: path, start: 'top 60%', end: 'bottom 60%', onUpdate: s => path.style.setProperty('--p', s.progress) }); li.forEach(e => ScrollTrigger.create({ trigger: e, start: 'top 60%', onEnter: () => e.classList.add('lit'), onLeaveBack: () => e.classList.remove('lit') })); }
}
/** Dr. Campero: his name parts behind him while a field of lines breathes in the background. */
function doctor() {
  const sec = document.querySelector('.dc'); if (!sec) return;
  const [a, b] = $$('.dc-name span', sec), tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: sec.offsetTop < innerHeight ? 'top top' : 'top bottom', end: 'bottom top', scrub: true } });
  const lead = sec.offsetTop < innerHeight; tl.fromTo(a, { xPercent: lead ? 0 : 14 }, { xPercent: -14 }, 0).fromTo(b, { xPercent: lead ? 0 : -14 }, { xPercent: 14 }, 0).fromTo('.dc-img', { yPercent: lead ? 0 : 9 }, { yPercent: lead ? 6 : 0 }, 0);
  const cv = sec.querySelector('canvas'), c = cv.getContext('2d'); let on = false, w = 0, h = 0, mx = .5, t = 0;
  const size = () => { const d = Math.min(devicePixelRatio, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); draw(); };
  const draw = () => { c.clearRect(0, 0, w, h); c.lineWidth = 1.1; const N = w < 700 ? 16 : 26; for (let i = 0; i < N; i++) { const k = i / (N - 1); c.strokeStyle = `rgba(255,255,255,${.07 + .2 * Math.sin(k * Math.PI)})`; c.beginPath(); for (let x = 0; x <= w + 14; x += 14) { const u = x / w, d = Math.exp(-Math.pow((u - mx) * 3.2, 2)); const y = h * (.16 + k * .72) + Math.sin(u * 5 + t * .5 + k * 3) * h * .035 + d * Math.sin(k * Math.PI * 2 + t * .8) * h * .075; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } };
  new ResizeObserver(size).observe(cv); new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe(cv);
  let aim = .5; sec.addEventListener('pointermove', e => { aim = e.clientX / innerWidth; }, { passive: true });
  gsap.ticker.add((_, dt) => { if (!on || document.hidden) return; t += Math.min(50, dt) / 1000; mx += (aim - mx) * .05; draw(); });
}
/** Treatment list: its film follows the pointer. */
function peek() {
  const li = $$('[data-peek]'); if (!li.length || !fine || innerWidth < 1000) return;
  const base = document.querySelector('.film-v video')?.dataset.src?.replace(/[^/]+$/, ''); if (!base) return;
  const box = document.createElement('div'); box.className = 'peek'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<video muted loop playsinline></video>'; document.body.append(box);
  const v = box.firstChild, x = gsap.quickTo(box, 'x', { duration: .7, ease: 'power3' }), y = gsap.quickTo(box, 'y', { duration: .7, ease: 'power3' }), r = gsap.quickTo(box, 'rotation', { duration: .9, ease: 'power3' });
  li.forEach(e => {
    e.addEventListener('pointerenter', ev => { v.src = `${base}${e.dataset.peek}.mp4`; v.currentTime = 1; v.play().catch(() => {}); gsap.set(box, { x: ev.clientX + 40, y: ev.clientY - 160 }); gsap.to(box, { autoAlpha: 1, scale: 1, duration: .5, ease: 'expo.out', overwrite: 'auto' }); });
    e.addEventListener('pointerleave', () => gsap.to(box, { autoAlpha: 0, scale: .8, duration: .3, overwrite: 'auto', onComplete: () => v.pause() }));
    e.addEventListener('pointermove', ev => { x(ev.clientX + 40 + (ev.clientX > innerWidth * .68 ? -360 : 0)); y(ev.clientY - 160); r(gsap.utils.clamp(-9, 9, ev.movementX * .7)); }, { passive: true });
  });
}
/** Closing line: letters gain weight under the pointer, or as the page ends on touch screens. */
function closing() {
  const el = document.querySelector('footer .big'); if (!el) return;
  SplitText.create(el, { type: 'words,chars', onSplit: s => {
    if (!fine) { gsap.fromTo(s.chars, { fontWeight: 220 }, { fontWeight: 640, stagger: .02, ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'bottom 55%', scrub: true } }); return; }
    const set = s.chars.map(c => gsap.quickTo(c, 'fontWeight', { duration: .45, ease: 'power2' }));
    el.addEventListener('pointermove', e => s.chars.forEach((c, i) => { const b = c.getBoundingClientRect(), d = Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2); set[i](220 + 560 * Math.max(0, 1 - d / 190)); }), { passive: true });
    el.addEventListener('pointerleave', () => set.forEach(f => f(220)));
  } });
}
/** Photos and films settle into their frame as they arrive. */
function settle() {
  $$('.who .pic img,.way .vid,.film .vid,.path-im img,.tx-im img,.duo .im img').forEach(e => gsap.fromTo(e, { yPercent: 5, scale: 1.05 }, { yPercent: -3, scale: 1, ease: 'none', scrollTrigger: { trigger: e.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.ba').forEach(e => { const r = e.querySelector('input'), o = { v: 88 }; let held = false, tw; for (const n of ['pointerdown', 'keydown', 'input']) r.addEventListener(n, ev => { if (ev.isTrusted || !tw?.isActive()) { held = true; tw?.kill(); } }); ScrollTrigger.create({ trigger: e, start: 'top 62%', once: true, onEnter: () => { if (r.value === '50' && !held) tw = gsap.to(o, { v: 50, duration: 1.6, ease: 'expo.inOut', onUpdate: () => { r.value = o.v; r.dispatchEvent(new Event('input')); } }); } }); });
  $$('.next').forEach(e => gsap.from(e.querySelector('b'), { xPercent: -7, ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'bottom bottom', scrub: true } }));
}
if (!calm) document.fonts.ready.then(() => { headlines(); words(); reel(); stack(); strips(); steps(); doctor(); peek(); settle(); closing(); ScrollTrigger.sort(); ScrollTrigger.refresh(); });
else $$('.steps li,.path li').forEach(e => e.classList.add('lit'));
addEventListener('load', () => ScrollTrigger.refresh());
