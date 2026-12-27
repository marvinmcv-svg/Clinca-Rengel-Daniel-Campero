// Brand film, 16 s. 16:9 by default, 9:16 with v=1.
import { THREE, C, EN, tr, P, seg, keys, lerp, clamp, ez, rnd, mix, at, rr, text, letters, width, smile, cursor, ticks, bands, strip, sprite, WA, load, world, shoot, still, rings, logo, holo, ceramic, canvas2 } from './engine.js';
export default async function (V) {
  const W = V ? 1080 : 1920, H = V ? 1920 : 1080, G = await load('molar', 'incisor', 'lateral', 'canine', 'premolar', 'molarcrown', 'crown', 'post', 'root');
  /* sliced tooth */
  const hero = world('holo', { fov: 20 }), slices = rings(G.molar, 40, k => holo({ iridescenceThicknessRange: [0, 230 + 330 * k] }), .037), tilt = new THREE.Group(); tilt.add(slices); slices.position.y = .3; hero.rig.add(tilt);
  const spin = (t, ph = 0) => { tilt.rotation.set(.3 + Math.sin(t * .9 + ph) * .1, t * .85 + ph, -.16); for (const m of slices.children) { const w = Math.sin(t * 2.1 - m.userData.y * 2.2 + ph); m.rotation.y = w * .42; m.scale.set(1 + w * .06, 1, 1 + w * .06); } };
  /* solid tooth for the small pieces */
  const solid = world('soft', { fov: 20 }), sm = new THREE.Mesh(G.molar, ceramic()); sm.position.y = .3; const sg = new THREE.Group(); sg.add(sm); solid.rig.add(sg);
  const mini = i => sprite('mini' + i, 260, 260, (g, w) => { sg.rotation.set(rnd(i) * 1.2 - .4, rnd(i + 9) * 6, rnd(i + 20) * 5); shoot(g, solid, w / 2, w / 2, w, w, { span: 4.6 }); });
  for (let i = 0; i < 6; i++) mini(i);
  /* treatment cards */
  const CW = 470, CH = 680, names = [tr('Estética', 'Aesthetics'), tr('Implantes', 'Implants'), tr('Rehabilitación', 'Restoration')], cols = [[C.blue, '#0b3cc0', '#8fb4ff'], [C.coral, '#e24a45', '#ffc0b8'], ['#12b8b0', '#0a8f95', '#a8fff0']], on = '#fff';
  const card = i => sprite('card' + i, CW + 160, CH + 180, g => {
    g.translate(80, 70); g.save(); g.shadowColor = 'rgba(10,24,80,.34)'; g.shadowBlur = 56; g.shadowOffsetY = 30; rr(g, 0, 0, CW, CH, 38, cols[i][0]); g.restore();
    g.save(); g.beginPath(); g.roundRect(0, 0, CW, CH, 38); g.clip(); const q = g.createLinearGradient(0, 0, CW, CH); q.addColorStop(0, cols[i][0]); q.addColorStop(1, cols[i][1]); g.fillStyle = q; g.fillRect(0, 0, CW, CH);
    g.strokeStyle = cols[i][2]; g.lineWidth = 1.3; for (let k = 0; k < 30; k++) { g.globalAlpha = .34 - k * .009; g.beginPath(); for (let a = 0; a <= 6.3; a += .05) { const r = 120 + k * 17, d = r * (1 + .1 * Math.cos(a * 4 + .8) + .05 * Math.cos(a * 2)); g.lineTo(CW / 2 + Math.cos(a) * d, 322 + Math.sin(a) * d * 1.08); } g.closePath(); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = '#fbfbf8'; g.fillRect(0, CH - 142, CW, 142); g.restore();
    text(g, names[i], 32, 82, names[i].length > 11 ? 56 : 66, { c: on, track: -.045 }); text(g, 'Clínica Rengel', 34, 116, 22, { w: 500, c: on, track: -.01 });
    text(g, tr('Tu cita', 'Your visit'), 32, CH - 84, 24, { w: 500, c: '#5b6478', track: -.01 }); text(g, tr('Jueves, mañana', 'Thursday, a.m.'), 32, CH - 42, 38, { c: C.ink }); g.fillStyle = cols[i][0]; g.beginPath(); g.arc(CW - 62, CH - 71, 30, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(CW - 75, CH - 70); g.lineTo(CW - 66, CH - 60); g.lineTo(CW - 48, CH - 81); g.stroke();
  });
  const drawCard = (g, i, x, y, o, tooth) => at(g, x, y, o, () => { g.drawImage(card(i), -CW / 2 - 80, -CH / 2 - 70); if (tooth) g.drawImage(tooth, -270, 322 - CH / 2 - 270, 540, 540); });
  const toothImg = t => still('hero', hero, t < 1.25 ? 1500 : 760, t < 1.25 ? 1500 : 760, { span: 4.7 }, () => spin(t)), side = (i, t) => still('side' + i, hero, 420, 420, { span: 4.7 }, () => spin(t, i * 2.1));
  /* booking panel */
  const PW = V ? 900 : 1180, PH = V ? 1290 : 640, days = tr(['Lun', 'Mar', 'Mié', 'Jue', 'Vie'], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const cx = V ? 60 : 480, cw = V ? PW - 120 : PW - cx - 56, top = V ? 560 : 0, chip = (i, n, y, h) => { const gap = 12, w = (cw - gap * (n - 1)) / n; return [cx + i * (w + gap), y, w, h]; };
  const DY = top + 258, TY = top + 400, BY = top + 508, K = { day: 5.25, turn: 5.75, go: 6.5 };
  function panel(g, t, a) {
    g.save(); g.globalAlpha *= a; g.drawImage(sprite('panel' + V, PW + 200, PH + 220, q => { q.shadowColor = 'rgba(10,24,80,.2)'; q.shadowBlur = 80; q.shadowOffsetY = 36; rr(q, 100, 90, PW, PH, 46, '#fff'); }), -100, -90);
    text(g, 'Clínica Rengel', cx, top + 74, 28, { c: C.blue, track: -.02 }); text(g, tr('Estética dental', 'Dental aesthetics'), cx, top + 142, 62); text(g, tr('Con el Dr. Daniel Campero', 'With Dr. Daniel Campero'), cx, top + 186, 28, { w: 500, c: '#5b6478', track: -.01 }); text(g, tr('Día', 'Day'), cx, DY - 18, 24, { w: 600, c: '#5b6478', track: 0 }); text(g, tr('Turno', 'Time'), cx, TY - 18, 24, { w: 600, c: '#5b6478', track: 0 });
    const opt = (r, s, k) => { const [x, y, w, h] = r, q = Math.max(0, k); rr(g, x, y, w, h, h / 2, '#eef0f4'); if (q > 0) { g.save(); g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.clip(); g.fillStyle = C.ink; g.beginPath(); g.arc(x + w / 2, y + h / 2, w * .62 * q, 0, 7); g.fill(); g.restore(); } text(g, s, x + w / 2, y + h / 2 + 10, 30, { w: 600, al: 'center', c: q > .5 ? '#fff' : C.ink, track: -.01 }); };
    days.forEach((d, i) => opt(chip(i, 5, DY, 70), d, i === 3 ? P(t, K.day, K.day + .3) : 0)); [tr('Mañana', 'Morning'), tr('Tarde', 'Afternoon')].forEach((d, i) => opt(chip(i, 2, TY, 70), d, i ? 0 : P(t, K.turn, K.turn + .3)));
    const pr = P(t, K.go - .06, K.go, 'soft') - P(t, K.go + .03, K.go + .2, 'soft'), glow = P(t, K.turn + .1, K.turn + .5); at(g, cx + cw / 2, BY + 48, { s: 1 - pr * .05 + glow * .012 }, () => { rr(g, -cw / 2, -48, cw, 96, 48, mix('#9fcbb4', C.green, glow)); const s = tr('Agendar por WhatsApp', 'Book on WhatsApp'), w = width(g, s, 36, 700, -.02); g.save(); g.translate(-w / 2 - 34, -25); g.scale(2.1, 2.1); g.fillStyle = '#fff'; g.fill(WA); g.restore(); text(g, s, -w / 2 + 30, 13, 36, { c: '#fff', track: -.02 }); });
    g.restore();
  }
  const cen = r => [r[0] + r[2] / 2, r[1] + r[3] / 2], cday = cen(chip(3, 5, DY, 70)), ctur = cen(chip(0, 2, TY, 70)), cgo = [cx + cw * .62, BY + 48];
  /* 32 teeth set on an oval */
  const mouth = world('soft', { fov: 16 }), A = V ? 2.35 : 4.15, B = V ? 3.55 : 2.2, order = ['incisor', 'lateral', 'canine', 'premolar', 'premolar', 'molarcrown', 'molarcrown', 'molarcrown'], wide = [.62, .5, .54, .56, .56, .8, .8, .74], nat = [1.04, .82, .88, .92, .92, 1.38, 1.38, 1.38], teeth = [];
  { const pt = u => [A * Math.sin(u), B * Math.cos(u)]; let per = 0; for (let u = 0; u < Math.PI / 2; u += .002) { const a = pt(u), b = pt(u + .002); per += Math.hypot(a[0] - b[0], a[1] - b[1]); } const f = per / (wide.reduce((a, b) => a + b, 0) + .12); let u = 0; const step = d => { let l = 0; while (l < d) { const a = pt(u); u += .001; const b = pt(u); l += Math.hypot(a[0] - b[0], a[1] - b[1]); } };
    order.forEach((n, i) => { step(wide[i] * f / 2); const [x, y] = pt(u), nx = x / A / A, ny = y / B / B, an = Math.atan2(nx, ny); for (const lo of [0, 1]) for (const s of [1, -1]) { const m = new THREE.Mesh(G[n], ceramic({ color: '#fff' })), h = new THREE.Group(); m.rotation.x = Math.PI / 2 - .62; m.rotation.order = 'ZXY'; h.add(m); const dir = lo ? Math.PI - an * s : -an * s; h.position.set(x * s, lo ? -y : y, 0); h.rotation.z = dir + 0; m.rotation.y = 0; h.scale.setScalar(wide[i] / nat[i] * f * 1.02); mouth.rig.add(h); teeth.push({ h, m, i, lo, s, k: i * 4 + lo * 2 + (s < 0) }); } step(wide[i] * f / 2); }); }
  teeth.sort((a, b) => a.k - b.k); const ghost = new THREE.Color('#2347b5'), pearl = new THREE.Color('#fbf8f0'), flash = new THREE.Color(C.aqua), T0 = 8.75, T1 = 11.05, lit = i => T0 + (T1 - T0) * Math.pow(i / 31, .72);
  const count = t => teeth.filter((_, i) => i === 0 || t > lit(i)).length;
  const dots = []; for (let r = 0; r < 3; r++) { const n = V ? 84 + r * 12 : 92 + r * 12; for (let i = 0; i < n; i++) { const u = (i + (r % 2) / 2) / n * 6.2832, d = 1 + .2 * (r + 1) + .06; dots.push([Math.sin(u) * (A + .55 + r * .34), Math.cos(u) * (B + .55 + r * .34), Math.min(u, 6.2832 - u, Math.abs(Math.PI - u)) / (Math.PI / 2), r]); } }
  /* paper slips */
  const slipCols = [[C.blue, '#fff', '#7ea6ff'], [C.aqua, C.ink, '#c6fff6'], [C.coral, '#fff', '#ffc4bd'], [C.green, '#fff', '#8fe0b7']];
  const slip = i => sprite('slip' + i, 440, 150, g => { const [b, f] = slipCols[i]; g.fillStyle = b; g.beginPath(); g.roundRect(0, 0, 440, 150, 14); g.fill(); g.globalCompositeOperation = 'destination-out'; for (const y of [0, 150]) { g.beginPath(); g.arc(320, y, 14, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; text(g, tr('Tu cita', 'Your visit'), 26, 70, tr(62, 54), { c: f, w: 800 }); text(g, 'Clínica Rengel', 28, 116, 28, { c: f, w: 500, track: -.01 }); g.strokeStyle = f; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(352, 78); g.lineTo(372, 98); g.lineTo(408, 54); g.stroke(); });
  const bits = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283 + rnd(i) * .5; return { i, a, d: .62 + rnd(i + 50) * .55, r: rnd(i + 80) * 6.28, v: rnd(i + 90) * 2 - 1, s: .55 + rnd(i + 33) * .5, tooth: i % 4 === 3 }; });
  const TX = V ? 80 : 118, S1 = tr(V ? 226 : 186, V ? 236 : 214), L1 = tr('Vuelve a', 'Smile'), L2 = tr('sonreír.', 'again.'), TY1 = V ? 420 : 500;
  const FX = V ? 560 : 1430, FY = V ? 1240 : 545, FS = V ? 1.32 : 1.08;

  function draw(g, t) {
    /* 0 - 4.6 cards */
    if (t < 7.02) {
      g.fillStyle = C.ivory; g.fillRect(0, 0, W, H);
      const o = P(t, .5, 1.75, 'io'), b = Math.sin(t * 1.6) * 8, go = P(t, 4, 4.62, 'io'), zoom = lerp(1, V ? 1.03 : 1.1, seg(t, 4.6, 6.6));
      if (t < 4.7) { const push = -P(t, 4, 4.45, 'cin') * W * .75; g.save(); g.translate(push, 0); letters(g, L1, TX, TY1, S1, t, .95); letters(g, L2, TX, TY1 + S1 * .9, S1, t, 1.25); smile(g, TX + 6, TY1 + S1 * 1.02, width(g, L2, S1) * .92, P(t, 2.05, 2.5, 'io')); g.restore(); }
      const pcx = W / 2, pcy = H / 2, ps = V ? .78 : .74, px = V ? 0 : -PW / 2 + 246, py = V ? -PH / 2 + 290 : 0;
      if (t > 4.35) at(g, pcx, pcy, { s: zoom * lerp(.94, 1, P(t, 4.45, 4.95)), a: seg(t, 4.42, 4.7) }, () => at(g, -PW / 2, -PH / 2, {}, () => panel(g, t, 1)));
      if (t > 1 && t < 4.6) for (const [i, d] of [[1, -1], [2, 1]]) { const f = P(t, 1.25 + (d > 0) * .1, 2.1, 'spring') * (1 - P(t, 4, 4.35, 'io')); if (f !== 0) drawCard(g, i, FX + d * (V ? 215 : 190) * f * FS, FY + 46 * f + b * .6, { s: .9 * FS, r: d * .27 * f - .08 }, side(i, t)); }
      const mx = keys(t, [[0, W * .5], [.5, W * .5], [1.75, FX], [4, FX], [4.62, pcx + px * zoom]]), my = keys(t, [[0, H * .5], [.5, H * .5], [1.75, FY], [4, FY], [4.62, pcy + py * zoom]]);
      const s0 = lerp((V ? 4.2 : 3.9) - t * .35, FS, o), fx = t > 4.62 ? pcx + px * zoom : mx, fy = t > 4.62 ? pcy + py * zoom : my;
      drawCard(g, 0, fx, fy + b * o * (1 - go), { s: lerp(s0, ps * zoom, go), r: lerp(lerp(-.44 + t * .05, -.08 + Math.sin(t * .8) * .018, o), 0, go) }, toothImg(t));
      if (t > 4.75) { const wx = q => pcx + (q[0] - PW / 2) * zoom, wy = q => pcy + (q[1] - PH / 2) * zoom, hit = k => P(t, k - .07, k, 'soft') - P(t, k + .02, k + .18, 'soft');
        const X = keys(t, [[4.75, W * .98], [5.2, wx(cday)], [5.35, wx(cday)], [5.7, wx(ctur)], [5.9, wx(ctur)], [6.38, wx(cgo)]]), Y = keys(t, [[4.75, H * .95], [5.2, wy(cday)], [5.35, wy(cday)], [5.7, wy(ctur)], [5.9, wy(ctur)], [6.38, wy(cgo)]]);
        ticks(g, wx(cday), wy(cday), t, K.day, C.ink, 70); ticks(g, wx(ctur), wy(ctur), t, K.turn, C.ink, 90); if (t < 6.72) cursor(g, X, Y, 1.25, hit(K.day) + hit(K.turn) + hit(K.go));
        const f = seg(t, 6.54, 7.02); if (f > 0) { const R = Math.hypot(W, H); [['#d6f4e4', 1.35], ['#7fd6a8', 1.12], [C.green, .92]].forEach(([c, q]) => { g.fillStyle = c; g.beginPath(); g.arc(lerp(wx(cgo), W / 2, f), lerp(wy(cgo), H / 2, f), ez.cin(f) * R * q + f * 60 * q, 0, 7); g.fill(); }); } }
      return;
    }
    /* 7 - 8.7 confirmed */
    const inArch = P(t, 8.28, 9.15, 'io');
    if (t < 11.9) {
      g.fillStyle = mix(C.green, C.navy, seg(t, 8.25, 8.7)); g.fillRect(0, 0, W, H);
      const cy = V ? H * .43 : H * .43;
      if (t > 8.2) {
        const q = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .6); q.addColorStop(0, 'rgba(38,86,220,.62)'); q.addColorStop(1, 'rgba(8,18,52,0)'); g.globalAlpha = seg(t, 8.3, 8.9); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
        // Camera: starts pressed against the first tooth, then falls back to show the whole mouth.
        const span0 = V ? 11.4 : 6.9, z = Math.pow(lerp(Math.log(5.2) , 0, inArch) ? Math.E : 1, lerp(Math.log(5.2), 0, inArch)), out = P(t, 11.3, 11.9, 'cin'), rot = lerp(.9, 0, P(t, 8.28, 9.6, 'io')) + (t - 9.6) * .012 * seg(t, 9.6, 10), t0 = teeth[0].h.position, fx = t0.x * (1 - inArch), fy = t0.y * (1 - inArch), px = H / span0, S = z * (1 + out * .5);
        g.save(); g.globalAlpha = seg(t, 8.25, 8.55); g.translate(W / 2, H / 2); g.rotate(rot); g.scale(S, S); g.translate(-fx * px, fy * px);
        for (const [x, y, u, r] of dots) { const k = P(t, lit(clamp(u * 27, 0, 31)) + .1 + r * .07, lit(clamp(u * 27, 0, 31)) + .45 + r * .07, 'cub'); g.fillStyle = mix('#24408f', [C.aqua, '#7fb0ff', '#4f7df0'][r], k); g.beginPath(); g.arc(x * px, -y * px, (.055 + .02 * Math.sin(k * Math.PI)) * px, 0, 7); g.fill(); }
        g.restore();
        teeth.forEach((o, i) => { const k = i ? P(t, lit(i), lit(i) + .3) : 1, f = i ? P(t, lit(i), lit(i) + .06, 'soft') * (1 - seg(t, lit(i) + .06, lit(i) + .5)) : 0; o.m.material.color.copy(ghost).lerp(pearl, k); o.m.material.emissive.copy(flash).multiplyScalar(f * .75); o.m.position.z = Math.sin(k * Math.PI) * .32 - (1 - k) * .1; o.m.material.envMapIntensity = lerp(.3, .66, k); });
        mouth.rig.rotation.z = -rot; mouth.rig.scale.setScalar(S); const c = Math.cos(-rot), s = Math.sin(-rot), X = -fx * S, Y = -fy * S; mouth.rig.position.set(X * c - Y * s, X * s + Y * c, 0);
        g.globalAlpha = seg(t, 8.3, 8.6); shoot(g, mouth, W / 2, H / 2, W, H, { span: span0 }); g.globalAlpha = 1;
        const na = seg(t, 8.95, 9.25) * (1 - seg(t, 11.3, 11.5)), n = count(t), last = lit(Math.max(1, n - 1)), kick = n > 1 ? 1 - seg(t, last, last + .14) : 0;
        at(g, W / 2, H / 2, { r: rot, s: lerp(1.5, 1, P(t, 8.95, 9.6)) * (1 + out * .5), a: na }, () => { text(g, String(n).padStart(2, '0'), 0, V ? 60 : 44, V ? 330 : 250, { c: '#fff', al: 'center', track: -.05 }); text(g, tr('razones para sonreír', 'reasons to smile'), 0, V ? 140 : 108, V ? 50 : 42, { w: 500, c: '#c9d8ff', al: 'center', track: -.015 }); });
      }
      if (t < 8.75) { const p = P(t, 7, 7.55, 'spring'), go = P(t, 8.28, 8.7, 'io'), y = lerp(cy, H / 2, go);
        at(g, W / 2, y, { s: p * lerp(1, .5, go), r: (1 - p) * -.8 + go * .7, a: 1 - seg(t, 8.45, 8.72) }, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 170, 0, 7); g.fill(); const k = P(t, 7.18, 7.45, 'io'); g.strokeStyle = C.green; g.lineWidth = 36; g.lineCap = g.lineJoin = 'round'; g.setLineDash([260, 400]); g.lineDashOffset = 260 * (1 - k); if (k > 0) { g.beginPath(); g.moveTo(-74, 6); g.lineTo(-20, 60); g.lineTo(82, -56); g.stroke(); } });
        letters(g, tr('Cita solicitada', 'Request sent'), W / 2, cy + (V ? 360 : 330), V ? 120 : 112, t, 7.3, { c: '#fff', al: 'center', gap: .025, out: 7.95 }); }
      const k = seg(t, 11.42, 11.9); if (k > 0) { const e = ez.cin(k) * .9 + k * .1; [[C.sky, 1.5], [C.aqua, 1.26], [C.ivory, 1]].forEach(([c, q]) => { g.fillStyle = c; g.beginPath(); g.ellipse(W / 2, H / 2, e * W * (V ? 1.5 : .86) * q, e * H * (V ? .86 : 1.5) * q, 0, 0, 7); g.fill(); }); g.beginPath(); g.ellipse(W / 2, H / 2, e * W * (V ? 1.5 : .86), e * H * (V ? .86 : 1.5), 0, 0, 7); g.save(); g.clip(); burst(g, t); word(g, t); g.restore(); }
      return;
    }
    /* 11.9 - 16 smile and sign-off */
    g.fillStyle = C.ivory; g.fillRect(0, 0, W, H); burst(g, t); word(g, t);
    const e0 = 13.95; bands(g, W, H, P(t, e0, e0 + .62, 'io'), [C.coral, C.aqua, C.sky, C.blue]);
    const n = V ? ['Clínica', 'Rengel'] : ['Clínica Rengel'], s = V ? 236 : 214; n.forEach((q, i) => letters(g, q, W / 2, H * .5 + (V ? i * s * .92 - 60 : -6), s, t, e0 + .42 + i * .2, { c: '#fff', al: 'center', gap: .03 }));
    const a = P(t, e0 + 1, e0 + 1.5), lg = P(t, e0 + .5, e0 + 1.1, 'spring'); if (lg) at(g, W / 2, H * .5 - (V ? 420 : 300), { s: lg, r: (1 - lg) * -.6 }, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.fill(); g.drawImage(logo, -80, -80, 160, 160); }); text(g, tr('Agenda al 766 16930', 'Book at 766 16930'), W / 2, H * .5 + (V ? s * 1.15 : 120) + (1 - a) * 40, V ? 62 : 58, { w: 500, c: C.mint, al: 'center', track: -.02, a });
  }
  function word(g, t) { const s = V ? 270 : 300, w = tr('Sonríe.', 'Smile.'), out = P(t, 13.95, 14.5, 'cin'); letters(g, w, W / 2, H * .54 - out * 140, s, t, 11.72, { al: 'center', gap: .055 }); const q = width(g, w, s) * .74; smile(g, W / 2 - q / 2, H * .54 + s * .2 - out * 140, q, P(t, 12.4, 12.85, 'io'), { th: .026 }); }
  function burst(g, t) { const k = ez.out(seg(t, 11.55, 13.4)), d = t - 11.55; if (d < 0) return; for (const b of bits) { const x = W / 2 + Math.cos(b.a) * W * (V ? .62 : .47) * b.d * k, y = H / 2 + Math.sin(b.a) * H * (V ? .47 : .56) * b.d * k + d * d * 9, r = b.r + b.v * (k * 2.4 + d * .28), s = b.s * Math.min(1, k * 3) * (V ? .95 : 1);
      if (b.tooth) at(g, x, y, { s: s * .95, r }, () => g.drawImage(mini(b.i % 6), -130, -130)); else strip(g, slip(b.i % 4), slipCols[b.i % 4][2], x, y, 330 * s, 112 * s, r, b.r + d * 1.7 + k * 5, .95); }
    for (let i = 0; i < 70; i++) { const a = rnd(i + 200) * 6.28, q = .3 + rnd(i + 300) * .9; at(g, W / 2 + Math.cos(a) * W * .55 * q * k, H / 2 + Math.sin(a) * H * .6 * q * k + d * d * 12, { r: a + d * (rnd(i) * 6 - 3), sy: Math.cos(d * 5 + i) }, () => { g.fillStyle = [C.blue, C.aqua, C.coral, C.ink][i % 4]; g.fillRect(-9, -3, 8 + rnd(i) * 12, 6); }); } }
  const cues = [[0, 'pad'], [.55, 'whoosh', .9], [.95, 'pops', L1.length], [1.25, 'pops', L2.length], [2.05, 'draw'], [4, 'whoosh', .7], [4.5, 'slide'], [K.day, 'click'], [K.turn, 'click'], [K.go, 'press'], [6.54, 'riser', .46], [7, 'boom'], [7.18, 'ding'], [8.28, 'whoosh', .9], ...Array.from({ length: 31 }, (_, i) => [lit(i + 1), 'tick', i]), [11.4, 'riser', .45], [11.86, 'boom'], [11.72, 'pops', 7], [12.4, 'draw'], [11.9, 'paper'], [13.95, 'whoosh', .6], [14.37, 'pops', 13], [15, 'chord']];
  return { W, H, dur: 16, draw, cues, music: { prog: 'marca', gaps: [[6.5, 7], [8, 8.5], [11.4, 11.88]], end: 15 } };
}
