// Type, backgrounds and the sign-off shared by the second batch.
import { C, tr, P, seg, lerp, clamp, ez, mix, at, text, font, width, smile, canvas2, logo, WA } from '../engine.js';
/** A line that climbs out from behind its own edge, letter by letter, and leaves the same way. */
export function line(g, s, x, y, size, t, t0, { w = 700, c = '#fff', al = 'left', track = -.045, gap = .02, d = .7, out = 1e9, a = 1 } = {}) {
  if (t < t0 || t > out + .5) return; g.save(); font(g, size, w, track); g.globalAlpha *= a; const full = g.measureText(s).width; if (al === 'center') x -= full / 2; if (al === 'right') x -= full;
  g.beginPath(); g.rect(x - size * .2, y - size * .98, full + size * .4, size * 1.24); g.clip(); g.fillStyle = c; const ch = [...s];
  ch.forEach((q, i) => { const p = P(t, t0 + i * gap, t0 + i * gap + d), o = P(t, out + i * .012, out + i * .012 + .32, 'cin'); g.fillText(q, x + g.measureText(ch.slice(0, i).join('')).width, y + (1 - p) * size * 1.25 - o * size * 1.3); });
  g.restore();
}
export const fit = (g, s, max, size, w = 700) => { while (width(g, s, size, w, -.045) > max) size -= 2; return size; };
/** Two-line headline: light first line, bold second line. */
export function head(g, a, b, t, t0, { x = 78, y = 222, size = 178, c = '#fff', out = 1e9, max = 930 } = {}) { const s = Math.min(fit(g, a, max, size, 300), fit(g, b, max, size)); line(g, a, x, y, s, t, t0, { w: 300, c, out }); line(g, b, x, y + s * .93, s, t, t0 + .14, { c, out: out + .05 }); return s; }
/** Lit studio backdrop: light falls from the upper left, corners fall away. */
export function room(g, W, H, [hi, lo], { x = .36, y = .34 } = {}) { const q = g.createRadialGradient(W * x, H * y, 0, W * x, H * y, Math.hypot(W, H) * .8); q.addColorStop(0, hi); q.addColorStop(1, lo); g.fillStyle = q; g.fillRect(0, 0, W, H); }
export const blend = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
export const BLUE = ['#2f6dff', '#0a37ad'];
let gc; /** Soft light that spills from the bright parts of the picture. */
export function glow(g, img, W, H, a = .18, r = 9) { if (a <= 0) return; gc ??= canvas2(216, 270); const k = gc.getContext('2d'); if (gc.f !== img) { gc.width = W / 5 | 0; gc.height = H / 5 | 0; k.filter = `blur(${r}px)`; k.drawImage(img, 0, 0, gc.width, gc.height); gc.f = img; } g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.drawImage(gc, 0, 0, W, H); g.restore(); }
/** Closing: treatment, then how to book. The model stays on screen. */
export function signoff(g, W, H, t, t0, title) {
  if (t < t0) return; const s = fit(g, title, W - 156, 172); line(g, 'Clínica Rengel', 78, 146, 64, t, t0 + .1, { w: 300, gap: .012, track: -.03 }); line(g, title, 78, 146 + s * 1.0, s, t, t0 + .2, { gap: .014 });
  const y = H - 92, a = P(t, t0 + .45, t0 + 1.1), n = '766 16930', l = tr('Agenda al', 'Book at'); at(g, 0, (1 - a) * 60, { a }, () => { const w1 = width(g, l, 62, 300, -.03), x = 78; g.save(); g.translate(x - 4, y - 53); g.scale(2.7, 2.7); g.fillStyle = '#fff'; g.fill(WA); g.restore(); text(g, l, x + 80, y, 62, { w: 300, c: '#fff', track: -.03 }); text(g, n, x + 80 + w1 + 16, y, 62, { w: 700, c: '#fff', track: -.03 }); g.fillStyle = '#fff'; g.beginPath(); g.arc(W - 142, y - 22, 66, 0, 7); g.fill(); g.drawImage(logo, W - 142 - 63, y - 22 - 63, 126, 126); });
}
