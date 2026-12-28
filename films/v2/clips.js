// The two real recordings, cut again. The picture comes from the original files (see clips.mjs); here goes the type.
// ?f=clips&s=como-llegar   ?f=clips&s=salvar-un-diente
import { C, tr, P, keys, lerp, clamp, at, text, width, WA, logo } from '../engine.js'; import { line, fit, room, BLUE } from './type.js';
const W = 1080, H = 1920;
/** src: [from, seconds, crop x, y, w, h] in the original recording. */
export const EDIT = {
  'como-llegar': { file: 'como-llegar', size: [1080, 1370], shots: [[.3, 2.6, 0, 0, 480, 608], [8.0, 2.35, 0, 0, 480, 608], [12.0, 1.7, 0, 0, 480, 608], [15.15, 1.75, 0, 0, 480, 608], [22.0, 1.7, 0, 0, 480, 608], [25.0, 1.8, 0, 0, 480, 608], [30.85, 1.35, 0, 0, 480, 608], [32.4, 1.9, 0, 0, 480, 608], [37.2, 2.6, 0, 0, 480, 608]] },
  'salvar-un-diente': { file: 'salvar-un-diente', size: [1080, 1200], shots: [[6, 3.6, 160, 352, 300, 333], [13.6, 3, 20, 236, 460, 511], [18.6, 2.8, 20, 236, 460, 511], [23.6, 3.3, 0, 128, 480, 533], [26.0, .9, 0, 128, 480, 533]] },
};
export default async function () {
  const s = new URLSearchParams(location.search).get('s'), E = EDIT[s], cut = [0]; E.shots.forEach(q => cut.push(+(cut.at(-1) + q[1]).toFixed(3))); const dur = cut.at(-1), way = s === 'como-llegar', [, FH] = E.size, FY = way ? 0 : H - FH;
  // [from, light line, bold line, small line]
  const T = way ? [[0, tr('De la calle', 'From the street'), tr('al consultorio.', 'to our door.')], [cut[1], tr('Calle Ballivián', 'Calle Ballivián'), '763.', tr('Entre el primer anillo y la calle Oruro', 'Between the first ring road and Calle Oruro')], [cut[2], tr('Centro de', 'Look for the'), tr('Especialidades.', 'medical centre.'), 'Clínica Rengel'], [cut[4], tr('Toma el', 'Take the'), tr('ascensor.', 'elevator.')], [cut[5], tr('Segundo', 'Second'), tr('piso.', 'floor.')], [cut[6], tr('Consultorio', 'Office'), '210.'], [cut[8], tr('Te', 'See you'), tr('esperamos.', 'soon.'), 'tel']]
    : [[0, tr('Así se salva', 'How a tooth'), tr('un diente.', 'is saved.')], [cut[1], tr('Primero,', 'First, a'), tr('endodoncia.', 'root canal.')], [cut[3], tr('Después,', 'Then, a'), tr('perno.', 'post.')], [cut[3] + 2.0, 'Clínica', 'Rengel', 'tel']];
  const stops = T.length - 1;
  const tel = (g, x, y, z, a) => at(g, 0, (1 - a) * 40, { a }, () => { const l = tr('Agenda al', 'Book at'), w = width(g, l, z, 300, -.03); g.save(); g.translate(x - 4, y - z * .86); g.scale(z / 23, z / 23); g.fillStyle = '#fff'; g.fill(WA); g.restore(); text(g, l, x + z * 1.3, y, z, { w: 300, c: '#fff', track: -.03 }); text(g, '766 16930', x + z * 1.3 + w + z * .26, y, z, { c: '#fff', track: -.03 }); });
  const draw = (g, t, W, H, img) => {
    room(g, W, H, BLUE, { x: .3, y: way ? .8 : .1 }); let i = 0; while (i < E.shots.length - 1 && t >= cut[i + 1]) i++; const k = (t - cut[i]) / E.shots[i][1];
    if (img) { g.save(); g.beginPath(); g.rect(0, FY, W, FH); g.clip(); const z = 1 + (way ? .035 : .09) * k + .05 * (1 - P(t, cut[i], cut[i] + .5)) * (i > 0); g.translate(W / 2, FY + FH / 2); g.scale(z, z); g.imageSmoothingQuality = 'high'; g.drawImage(img, -W / 2, -FH / 2, W, FH); g.restore(); }
    const y0 = way ? FH + 208 : 318, size = way ? 158 : 178; let n = 0; while (n < T.length - 1 && t >= T[n + 1][0]) n++;
    T.forEach(([a, l1, l2, sm], j) => { const out = j < T.length - 1 ? T[j + 1][0] - .22 : 1e9, z = Math.min(fit(g, l1, 924, size, 300), fit(g, l2, 924, size)), t0 = a + (j ? .06 : .15); line(g, l1, 78, y0, z, t, t0, { w: 300, d: .55, gap: .014, out }); line(g, l2, 78, y0 + z * .93, z, t, t0 + .08, { d: .55, gap: .014, out }); const y = way ? H - 72 : y0 + z * .93 + 116; if (sm === 'tel') tel(g, 78, y, 60, P(t, t0 + .3, t0 + .8)); else if (sm) line(g, sm, 78, y, 44, t, t0 + .2, { w: 400, d: .5, gap: .006, track: -.01, out }); });
    if (way) { // the route: one stop per step
      const y = FH + 44, x0 = 78, x1 = W - 78, X = j => lerp(x0 + 12, x1 - 12, j / stops), pr = T.reduce((v, q, j) => j ? lerp(v, X(j), P(t, q[0] - .1, q[0] + .5, 'io')) : X(0), X(0)); g.lineCap = 'round'; g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.moveTo(X(0), y); g.lineTo(X(stops), y); g.stroke(); g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(X(0), y); g.lineTo(pr, y); g.stroke();
      T.forEach((q, j) => { const on = pr >= X(j) - 2; g.fillStyle = on ? '#fff' : '#5b86f0'; g.beginPath(); g.arc(X(j), y, j === n ? 15 : 9, 0, 7); g.fill(); });
    }
    const la = P(t, T.at(-1)[0] + .3, T.at(-1)[0] + .8); if (la > 0) at(g, W - 150, way ? H - 92 : y0 + 60, { s: lerp(.8, 1, la), a: la }, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 74, 0, 7); g.fill(); g.drawImage(logo, -71, -71, 142, 142); });
  };
  const cues = [[.15, 'pops', 9], ...T.slice(1).flatMap(q => [[q[0], 'whoosh', .35], [q[0] + .06, 'click']]), [dur - 1.2, 'chord']];
  return { W, H, key: `clip-${s}`, dur, draw, sub: 6, cues, music: { prog: way ? 'estetica' : 'implantes', gaps: [], end: Math.floor((dur - 1) * 2) / 2 } };
}
