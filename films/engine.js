// Film engine: every frame is a pure function of time, drawn on a 2D canvas with a WebGL layer,
// and accumulated from many sub-frames so fast moves get real motion blur.
import * as THREE from 'three';
export { THREE };
const Q = new URLSearchParams(location.search);
export const EN = Q.get('l') === 'en', tr = (es, en) => EN ? en : es;
export const C = { ivory: '#f3f2ee', ink: '#0e1626', blue: '#1556e8', deep: '#0d3fb8', navy: '#081234', aqua: '#4fe0d2', mint: '#b9f5e6', coral: '#ff6b5e', pink: '#ff9d94', sky: '#a9c6ff', green: '#17a35b' };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a));
export const ez = {
  out: x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x), in: x => x <= 0 ? 0 : Math.pow(2, 10 * x - 10), io: x => x < .5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2,
  soft: x => x * x * (3 - 2 * x), cub: x => 1 - (1 - x) ** 3, cin: x => x ** 3,
  spring: x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.2 * x) * Math.cos(x * 9.5) * (1 - x),
};
/** Eased progress of t between a and b. */
export const P = (t, a, b, e = 'out') => ez[e](seg(t, a, b));
/** Value through keyframes [[time, value, ease?], ...]. */
export const keys = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], P(t, k[i - 1][0], k[i][0], k[i][2] || 'io')); return k.at(-1)[1]; };
export const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };

/* ---------- 2D ---------- */
export const canvas2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** Draws once and remembers it. */
const sprites = {}; export const sprite = (k, w, h, f) => sprites[k] ??= (() => { const c = canvas2(w, h); f(c.getContext('2d'), w, h); return c; })();
export const at = (g, x, y, { s = 1, sx = 1, sy = 1, r = 0, a = 1 } = {}, f) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s * sx, s * sy); g.globalAlpha *= clamp(a); f(g); g.restore(); };
export const rr = (g, x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } };
export const font = (g, size, w = 700, track = -.035) => { g.font = `${w} ${size}px "Albert Sans"`; g.letterSpacing = `${size * track}px`; g.textBaseline = 'alphabetic'; };
export const text = (g, s, x, y, size, { w = 700, c = C.ink, al = 'left', track, a = 1 } = {}) => { g.save(); font(g, size, w, track); g.textAlign = al; g.fillStyle = c; g.globalAlpha *= clamp(a); g.fillText(s, x, y); g.restore(); };
/** Letters that rise one by one with a springy settle. Optional exit time. */
export function letters(g, s, x, y, size, t, t0, { w = 700, c = C.ink, al = 'left', gap = .045, d = .75, out = 1e9, track = -.04, rise = .9, rot = .3 } = {}) {
  if (t < t0 || t > out + .6) return;
  g.save(); font(g, size, w, track); const full = g.measureText(s).width; if (al === 'center') x -= full / 2; if (al === 'right') x -= full;
  const ch = [...s];
  ch.forEach((q, i) => {
    if (q === ' ') return; const k = seg(t, t0 + i * gap, t0 + i * gap + d); if (!k) return;
    const p = ez.spring(k), o = P(t, out + i * .018, out + i * .018 + .3, 'cin'), cx = x + g.measureText(ch.slice(0, i).join('')).width, cw = g.measureText(q).width;
    at(g, cx + cw / 2, y - size * .33 + (1 - p) * size * rise - o * size * 1.1, { r: (1 - p) * rot - o * .15, s: lerp(.72, 1, Math.min(1, p)), a: Math.min(1, k * 3.2) * (1 - o) }, () => { g.fillStyle = c; g.fillText(q, -cw / 2, size * .33); });
  });
  g.restore();
}
/** Width of a string in the display face. */
export const width = (g, s, size, w = 700, track = -.04) => { g.save(); font(g, size, w, track); const v = g.measureText(s).width; g.restore(); return v; };
/** Brush stroke shaped like a smile, drawn from left to right with a tapering width. */
export function smile(g, x, y, w, k, { c = C.blue, depth = .13, th = .022, flick = true } = {}) {
  if (k <= 0) return; g.save(); g.fillStyle = c;
  const N = 90, pt = u => [x + u * w, y + Math.sin(u * Math.PI) ** .85 * w * depth - u * w * .02], n = Math.max(2, Math.ceil(N * Math.min(1, k))), up = [], dn = [];
  for (let i = 0; i <= n; i++) { const u = Math.min(i / N, k), a = pt(Math.max(0, u - .004)), b = pt(Math.min(1, u + .004)), q = pt(u), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = w * th * (.25 + Math.sin(Math.min(1, u * 1.08) * Math.PI) ** .6 * .75); up.push([q[0] + nx * h, q[1] + ny * h]); dn.unshift([q[0] - nx * h, q[1] - ny * h]); }
  g.beginPath(); [...up, ...dn].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); g.restore();
}
export function cursor(g, x, y, s = 1, press = 0) {
  at(g, x, y, { s: s * (1 - press * .16), r: -.05 }, () => {
    g.shadowColor = 'rgba(8,18,52,.35)'; g.shadowBlur = 14; g.shadowOffsetY = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 50); g.lineTo(12.5, 39); g.lineTo(21, 58); g.lineTo(30, 54); g.lineTo(21.5, 35.5); g.lineTo(38, 34.5); g.closePath();
    g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.shadowColor = 'transparent'; g.fillStyle = C.ink; g.fill();
  });
}
/** Short lines that spring from a click. */
export function ticks(g, x, y, t, t0, c = C.blue, r = 46) { const k = seg(t, t0, t0 + .38); if (!k || k >= 1) return; const a = ez.cub(k); g.save(); g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = Math.min(12, r * .11) * (1 - k) + 1; for (let i = 0; i < 9; i++) { const q = i / 9 * 6.283 + .3; g.beginPath(); g.moveTo(x + Math.cos(q) * r * (.45 + a * .75), y + Math.sin(q) * r * (.45 + a * .75)); g.lineTo(x + Math.cos(q) * r * (.6 + a), y + Math.sin(q) * r * (.6 + a)); g.stroke(); } g.restore(); }
/** Diagonal colour bands that sweep up and leave the last colour behind. */
export function bands(g, W, H, k, cols) { if (k <= 0) return; g.save(); const L = Math.hypot(W, H) * 1.25; g.translate(W / 2, H / 2); g.rotate(-.27); cols.forEach((c, i) => { const q = clamp(k * 1.32 - i * .1); if (q <= 0) return; g.fillStyle = c; const y = lerp(L * .62, -L * .62, q); g.fillRect(-L, y, L * 2, L * 1.6); }); g.restore(); }
/** A strip of printed paper that curls as it flies. */
export function strip(g, img, back, x, y, w, h, r, ph, amp = 1) {
  const n = 18, cw = w / n; g.save(); g.translate(x, y); g.rotate(r); let px = 0; const col = []; for (let i = 0; i < n; i++) { const a = Math.sin(ph + i / n * 3.1) * amp, dx = Math.cos(a) * cw, dy = Math.sin(a) * cw * .75; col.push([px, a, dx, dy]); px += dx; } g.translate(-px / 2, 0); let py = 0;
  for (const [cx, a, dx, dy] of col) { const i = col.findIndex(q => q[0] === cx); g.save(); g.transform(dx / cw, dy / cw, -.05 * Math.sin(a), 1, cx, py); if (dx > 0) g.drawImage(img, i / n * img.width, 0, img.width / n, img.height, 0, -h / 2, cw + .8, h); else { g.fillStyle = back; g.fillRect(0, -h / 2, cw + .8, h); }
    const sh = Math.sin(a); g.fillStyle = sh > 0 ? `rgba(6,14,44,${sh * .34})` : `rgba(255,255,255,${-sh * .38})`; g.fillRect(0, -h / 2, cw + .8, h); g.restore(); py += dy; }
  g.restore();
}
const LOGO = new Image(); LOGO.src = '/web/img/rengel.webp'; export const logo = canvas2(320, 320);
await LOGO.decode(); { const q = logo.getContext('2d'); q.beginPath(); q.arc(160, 160, 157, 0, 7); q.clip(); q.drawImage(LOGO, 0, 0, 320, 320); }
export const WA = new Path2D('M12.04 2a9.9 9.9 0 0 0-8.5 14.94L2 22l5.2-1.5A9.95 9.95 0 1 0 12.04 2Zm0 1.8a8.13 8.13 0 1 1-4.2 15.1l-.3-.18-3.02.87.9-2.93-.2-.31A8.12 8.12 0 0 1 12.04 3.8Zm-3.4 4.1c-.17 0-.44.06-.67.32-.23.25-.88.86-.88 2.1s.9 2.44 1.03 2.6c.13.18 1.75 2.8 4.33 3.82 2.14.84 2.58.67 3.04.63.47-.04 1.5-.61 1.71-1.2.21-.6.21-1.1.15-1.21-.07-.1-.24-.17-.5-.3-.25-.12-1.5-.74-1.74-.82-.23-.09-.4-.13-.57.12-.17.26-.65.83-.8 1-.15.17-.3.19-.55.06-.26-.12-1.08-.4-2.06-1.27a7.7 7.7 0 0 1-1.42-1.77c-.15-.26-.02-.4.11-.52.12-.12.26-.3.39-.45.13-.15.17-.26.25-.43.09-.17.05-.32-.02-.45-.06-.13-.57-1.38-.78-1.89-.2-.5-.41-.42-.57-.43h-.48Z');
/** Closing card used by every film. */
export function endcard(g, W, H, t, t0, title, bg = C.blue) {
  bands(g, W, H, P(t, t0, t0 + .62, 'io'), [C.coral, C.aqua, C.sky, bg]); const v = H > W, s = v ? 112 : 176;
  let sz = s; while (width(g, title, sz) > W * .86) sz -= 4;
  letters(g, title, W / 2, H * .5, sz, t, t0 + .42, { c: '#fff', al: 'center', gap: .032 });
  const w = Math.min(W * .5, width(g, title, sz) * .62); smile(g, W / 2 - w / 2, H * .5 + sz * .3, w, P(t, t0 + .95, t0 + 1.35, 'io'), { c: C.aqua, depth: .1 });
  const lg = P(t, t0 + .5, t0 + 1.1, 'spring'); if (v && lg) at(g, W / 2, H * .5 - 260, { s: lg, r: (1 - lg) * -.6 }, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.fill(); g.drawImage(logo, -74, -74, 148, 148); });
}

/* ---------- 3D ---------- */
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export function geo(m) { const g = new THREE.BufferGeometry(), p = new Int16Array(bytes(m.p).buffer), f = Float32Array.from(p, v => v / 32767 * m.s); g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(m.n).buffer), 3, true)); const b = bytes(m.i).buffer; g.setIndex(new THREE.BufferAttribute(m.w ? new Uint32Array(b) : new Uint16Array(b), 1)); return g; }
export const load = async (...n) => Object.fromEntries(await Promise.all(n.map(async k => [k, geo((await import(`/site/assets/geo/${k}.js`)).default)])));
let R, RW = 64, RH = 64; const fit = (w, h) => { if (RW >= w && RH >= h && RW * RH <= w * h * 1.6) return; RW = w; RH = h; R.setSize(w, h, false); };
export function gl() { if (R) return R; R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(RW, RH, false); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.localClippingEnabled = true; R.autoClear = false; R.setScissorTest(true); return R; }
/** boxes: [x,y,z,w,h,power,colour] */
export function studio(boxes, ambient, blur = .03) { const s = new THREE.Scene(); s.background = new THREE.Color(ambient); for (const [x, y, z, w, h, p, c = '#fff'] of boxes) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(p), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); } const g = new THREE.PMREMGenerator(gl()), t = g.fromScene(s, blur).texture; g.dispose(); return t; }
let envs; export const ENV = () => envs ??= {
  soft: studio([[0, 6, 1, 7, 4, 7], [-6, 1.5, 3, 2.2, 7, 5], [6, 0, 2, 1.4, 6, 4], [0, -5, 2, 8, 3, .8], [3, 3, 6, 1.6, 1.6, 6]], '#6d7074'),
  holo: studio([[0, 6, 2, 8, 2.4, 9], [-6, 1, 2, 1.6, 8, 8, '#66f0e2'], [6, 1, 1, 1.6, 8, 8, '#ff8f9f'], [2.2, 0, 7, 1.5, 7, 7], [0, 2.5, 7, 5, 1.2, 5, '#ffd9e6'], [-2.6, -1, 7, .5, 6, 5, '#7fa4ff'], [0, -6, 1, 8, 2.4, 6, '#3f6dff'], [0, 0, -7, 6, 6, 2, '#b48cff']], '#0b1230', .015),
};
export const world = (env, { fov = 24, z = 13 } = {}) => { const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .1, 80); s.environment = ENV()[env]; cam.position.z = z; const rig = new THREE.Group(); s.add(rig); return { s, cam, rig }; };
/** Renders a 3D world into a w x h picture and paints it with its centre at x,y. Units: `span` world units across the height. */
export function shoot(g, wd, x, y, w, h, { span = 4, keep } = {}) {
  const r = gl(); if (!keep && GRP >= 0 && LAST[0] === wd && LAST[1] === GRP) { w = LAST[2]; h = LAST[3]; g.drawImage(r.domElement, 0, RH - h, w, h, x - w / 2, y - h / 2, w, h); return; }
  w = Math.min(1920, Math.round(w)); h = Math.min(2400, Math.round(h)); wd.cam.aspect = w / h; wd.cam.position.z = span / 2 / Math.tan(wd.cam.fov * Math.PI / 360); wd.cam.updateProjectionMatrix();
  fit(w, h); r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h); r.setClearColor(0, 0); r.clear(); r.render(wd.s, wd.cam);
  LAST = keep ? [] : [wd, GRP, w, h];
  if (keep) { keep.width = w; keep.height = h; keep.getContext('2d').drawImage(r.domElement, 0, RH - h, w, h, 0, 0, w, h); return keep; }
  g.drawImage(r.domElement, 0, RH - h, w, h, x - w / 2, y - h / 2, w, h);
}
/** Same picture reused by all sub-frames of a frame: motion blur then comes from the 2D move. */
const kept = {}; export function still(id, wd, w, h, o, set) { const k = kept[id] ??= { c: canvas2(1, 1), f: -1 }; if (k.f !== FR) { set(); shoot(null, wd, 0, 0, w, h, { ...o, keep: k.c }); k.f = FR; } return k.c; }
let FR = -1, GRP = -1, LAST = []; const GLMAX = 9; // 3D is the slow part: at most this many 3D renders per frame, the 2D moves use every sub-frame.
export const ceramic = (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#f6f3ec', roughness: .22, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .66, ...o });
export const metal = (o = {}) => new THREE.MeshStandardMaterial({ color: '#b8bcc2', metalness: 1, roughness: .26, envMapIntensity: 1.15, ...o });
export const holo = (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#e9efff', metalness: 1, roughness: .16, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [260, 260], envMapIntensity: 1.25, ...o });
/** Cuts a solid into horizontal contour rings. Each ring is its own mesh, so the tooth can twist and breathe. */
export function rings(g, n, mat, rad = .034) {
  const p = g.attributes.position.array, ix = g.index.array; let lo = 1e9, hi = -1e9; for (let i = 1; i < p.length; i += 3) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
  const grp = new THREE.Group(), mats = [];
  for (let k = 0; k < n; k++) {
    const y = lerp(lo + .03, hi - .035, (k + .5) / n), sg = [];
    for (let i = 0; i < ix.length; i += 3) { const v = [ix[i], ix[i + 1], ix[i + 2]].map(j => [p[j * 3], p[j * 3 + 1] - y, p[j * 3 + 2]]), c = []; for (let e = 0; e < 3; e++) { const a = v[e], b = v[(e + 1) % 3]; if ((a[1] < 0) !== (b[1] < 0)) { const u = a[1] / (a[1] - b[1]); c.push([lerp(a[0], b[0], u), lerp(a[2], b[2], u)]); } } if (c.length === 2) sg.push(c); }
    const K = q => `${Math.round(q[0] * 700)},${Math.round(q[1] * 700)}`, m = new Map(); sg.forEach(s => s.forEach((q, e) => { const id = K(q); m.has(id) || m.set(id, []); m.get(id).push([s, e]); })); const used = new Set();
    for (const s0 of sg) { if (used.has(s0)) continue; used.add(s0); const lp = [s0[0], s0[1]]; for (;;) { const nx = (m.get(K(lp.at(-1))) || []).find(([s]) => !used.has(s)); if (!nx) break; used.add(nx[0]); lp.push(nx[0][1 - nx[1]]); }
      if (lp.length < 14) continue; let L = 0; const acc = [0]; for (let i = 1; i < lp.length; i++) acc.push(L += Math.hypot(lp[i][0] - lp[i - 1][0], lp[i][1] - lp[i - 1][1])); if (L < .45) continue;
      const M = 110; let pts = []; for (let i = 0, j = 1; i < M; i++) { const d = i / M * L; while (acc[j] < d) j++; const u = (d - acc[j - 1]) / (acc[j] - acc[j - 1] || 1); pts.push([lerp(lp[j - 1][0], lp[j][0], u), lerp(lp[j - 1][1], lp[j][1], u)]); }
      for (let q = 0; q < 3; q++) pts = pts.map((a, i) => { const b = pts[(i + M - 1) % M], c = pts[(i + 1) % M]; return [(a[0] * 2 + b[0] + c[0]) / 4, (a[1] * 2 + b[1] + c[1]) / 4]; });
      const ms = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], 0, q[1])), true), 120, rad, 9, true), typeof mat === 'function' ? (mats[k] ??= mat(k / n)) : mat); ms.position.y = y; ms.userData = { y, k: k / n }; grp.add(ms); }
  }
  return grp;
}

/* ---------- time ---------- */
/** Renders frame i of a film into cv, averaging between 2 and 28 sub-frames depending on how much moves. */
export function player(film, fps = 60, shutter = .62) {
  const { W, H } = film, cv = canvas2(W, H), g = cv.getContext('2d', { willReadFrequently: true }), N = W * H * 4, acc = new Uint32Array(N), out = new Uint8ClampedArray(N), noise = Uint8Array.from({ length: 65537 }, () => Math.random() * 256);
  const paint = t => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); film.draw(g, t, W, H); return g.getImageData(0, 0, W, H).data; };
  const one = t => { FR++; return paint(t); };
  const frame = (i, max = 28) => {
    FR++; const dt = shutter / fps, t = i / fps, a = paint(t); acc.set(a); if (max < 2) { out.set(a); return { px: out, n: 1 }; }
    const b = paint(t + dt); let d = 0, c = 0; for (let k = 0; k < N; k += 1012) { d += Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]); c += 2; } d /= c; const n = d < .02 ? 2 : Math.min(max, Math.round(4 + d * 3)); for (let k = 0; k < N; k++) acc[k] += b[k];
    for (let j = 1; j < n - 1; j++) { GRP = n > GLMAX + 2 ? Math.floor(j * GLMAX / n) : -1; const q = paint(t + dt * j / (n - 1)); for (let k = 0; k < N; k++) acc[k] += q[k]; }
    GRP = -1; LAST = []; const m = 1 / n; for (let k = 0, z = i * 7919 % 65537; k < N; k++) out[k] = acc[k] * m + noise[(k + z) % 65537] / 256 - .5; return { px: out, n };
  };
  return { cv, one, frame };
}
