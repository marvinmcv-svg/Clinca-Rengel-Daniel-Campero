// Six treatment films, second batch. 4:5, 8 s. ?f=servicios&s=estetica
import { C, tr, P, seg, keys, lerp, clamp, ez, mix, at, text, width, smile, ticks } from '../engine.js';
import * as S from './studio.js'; import { line, head, fit, room, blend, BLUE, glow, signoff } from './type.js';
const { THREE, V3, mesh, group } = S, W = 1080, H = 1350, END = 6.1;
const TITLES = { estetica: tr('Estética dental', 'Cosmetic dentistry'), rehabilitacion: tr('Rehabilitación oral', 'Oral restoration'), implantes: tr('Implantes', 'Implants'), endodoncia: tr('Endodoncia', 'Root canal'), periodoncia: tr('Periodoncia', 'Gum care'), cirugia: tr('Cirugía bucal', 'Oral surgery') };
/** Camera on a rail: keys of [time, [x,y,z], [look x,y,z], fov, lens]. Moves are slow in and slow out, and never fully stop. */
const rail = k => t => { const v = i => V3(...[0, 1, 2].map(a => keys(t, k.map(q => [q[0], q[i][a], q[5] || 'io'])))); const n = V3(Math.sin(t * .9) * .10, Math.sin(t * .7 + 1) * .06, 0); return { pos: v(1).add(n), look: v(2), fov: keys(t, k.map(q => [q[0], q[3], q[5] || 'io'])), lens: keys(t, k.map(q => [q[0], q[4], q[5] || 'io'])) }; };
const lathe = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 72);
function screw() {
  const rad = y => .5 - .2 * Math.pow(Math.max(0, -y - .5) / 1.7, 1.6), core = [[0, -2.25], [.12, -2.24], [.22, -2.16]]; for (let y = -2.1; y <= -.12; y += .06) core.push([rad(y), y]); core.push([.54, -.1], [.56, -.04], [.56, .1], [.52, .13], [.3, .13], [.3, .02], [0, .02]);
  const N = 648, pos = [], idx = []; for (let i = 0; i <= N; i++) { const k = i / N, a = k * 9 * 6.28318, y = -2.02 + k * 1.82, r = rad(y), d = .13 * Math.min(1, k * 9, (1 - k) * 9), h = .085; for (const [q, v] of [[r - .02, y - h], [r + d, y - .018], [r + d, y + .018], [r - .02, y + h * .55]]) pos.push(q * Math.cos(a), v, q * Math.sin(a)); if (i < N) for (let j = 0; j < 3; j++) { const p = i * 4 + j, q = p + 4; idx.push(p, p + 1, q, p + 1, q + 1, q); } }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); const ti = S.titanium({ side: 2 }); return group(mesh(lathe(core), ti), mesh(g, ti));
}
const post = () => mesh(lathe([[0, -.32], [.27, -.32], [.29, .02], [.44, .12], [.6, .34], [.61, .42], [.5, .47], [.4, 1.02], [.36, 1.07], [.17, 1.07], [.17, .9], [0, .9]]), S.gold({ side: 2 }));

const F = {
  async estetica() {
    const SH = [['A4', '#d9b981', '#c49a5c'], ['A3', '#e3c899', '#d0a86c'], ['A2', '#ebd6ae', '#dab67c'], ['A1', '#f3e7cd', '#e6cc9c'], ['BL2', '#f9f3e6', '#efe0c2'], ['BL1', '#fffdf8', '#f8efdf']], picks = [[0, 0], [2.35, 2], [3.1, 3], [3.85, 5]];
    const st = S.set3({ tint: '#b9c8ee', rim: '#dbe6ff' }), A = await S.arch({ shade: { tip: '#e9eff8' } }); st.rig.add(A.rig); S.catcher(st, { z: -7.5, o: .2 });
    const tm = S.titanium(); S.shine(st, 1.5, tm); const G = await S.load2('incisor'), tabs = SH.map((s, i) => { const h = group(mesh(G.incisor, S.enamel({ c: s[1], neck: s[2], lo: -.3 }))), hold = mesh(lathe([[0, -.86], [.15, -.86], [.17, -.8], [.13, -.6], [.2, -.32], [.36, -.2], [.38, -.08], [.0, -.05]]), tm); h.children[0].scale.set(.86, .92, .8); h.add(hold); h.position.x = (i - 2.5) * 1.04; st.rig.add(h); return h; });
    const cam = rail([[0, [-4.6, -1.7, 7.2], [-1.9, -.35, -.4], 26, .16], [.5, [-3.6, -1.6, 7.6], [-1.3, -.35, -.2], 26, .16, 'soft'], [1.75, [-2.4, -.2, 21.6], [0, -.32, 0], 26, .12], [3.9, [-1.2, -.3, 21.2], [0, -.32, 0], 26, .12, 'soft'], [5, [3.4, -1.4, 17.4], [.1, .32, 0], 26, .12], [6.1, [4.1, -1.5, 16.8], [.15, .34, 0], 26, .12, 'soft'], [7.2, [2.2, -2.4, 22], [0, .25, -1], 26, .1], [8, [1.7, -2.5, 21.7], [0, .25, -1], 26, .1, 'soft']]);
    const pick = t => { let i = 0; while (i < 3 && t >= picks[i + 1][0]) i++; return i; };
    return {
      pose(t) {
        const i = pick(t), a = SH[picks[Math.max(0, i - 1)][1]], b = SH[picks[i][1]], u = A.mat.u; u.cA.value.set(a[1]); u.cN.value.set(a[2]); u.cB.value.set(b[1]); u.cNB.value.set(b[2]); const k = P(t, picks[i][0], picks[i][0] + .72, 'soft'); u.fx.value = i ? (k >= 1 ? 99 : lerp(-5, 5, k)) : 99; 
        tabs.forEach((h, j) => { const n = P(t, 1.6 + j * .05, 2.35 + j * .05), o = P(t, 4.45 + j * .03, 4.95 + j * .03, 'cin'), on = picks.map((p, q) => p[1] === j ? P(t, p[0] - .12, p[0] + .2, 'soft') * (1 - (q < 3 ? P(t, picks[q + 1][0] - .12, picks[q + 1][0] + .2, 'soft') : 0)) : 0).reduce((x, y) => x + y, 0) * n; h.position.y = -3.42 - (1 - n) * 3.4 - o * 4 + on * .48; h.position.z = 1.2 + on * .7; h.scale.setScalar(.92 + on * .16); h.rotation.set(-.12, (1 - n) * 1.6 + (j - 2.5) * -.05, 0); h.visible = n > 0 && o < 1; });
        return { st, cam: cam(t), exp: 1.08 };
      },
      bg: g => room(g, W, H, BLUE), glow: () => .12,
      over(g, t, W, H, film) {
        const s = head(g, tr('Elige', 'Pick'), tr('tu tono.', 'your shade.'), t, 1.22, { out: 4.0 }); head(g, tr('Hecho a', 'Made to'), tr('tu medida.', 'fit you.'), t, 4.35, { out: 5.85 });
        const a = P(t, 2.1, 2.5) * (1 - P(t, 4.4, 4.7, 'cin')); if (a > 0) SH.forEach((c, j) => { const p = S.project(film, t, V3((j - 2.5) * 1.04, -4.62, 1.2)), on = picks[pick(t)][1] === j; text(g, c[0], p[0], p[1] + 14, 40, { al: 'center', w: on ? 700 : 400, c: '#fff', a: a * (on ? 1 : .72), track: -.01 }); });
      },
      cues: [[.4, 'whoosh', 1.1], [1.22, 'pops', 5], [1.37, 'pops', 7], [1.65, 'slide'], ...picks.slice(1).flatMap(([a]) => [[a, 'click'], [a + .05, 'glide', .7]]), [4.0, 'shimmer'], [4.35, 'pops', 7], [4.5, 'pops', 9]],
    };
  },
  async rehabilitacion() {
    const G = await S.load2('root', 'post', 'crown'), st = S.set3({ tint: '#a9cfd0', rim: '#d5fffb', keyFrom: [-6, 7, 8] }), r = mesh(G.root, S.enamel({ rooty: 1, roughness: .42, clearcoat: .35 })), p = mesh(G.post, S.titanium()), c = mesh(G.crown, S.enamel({ lo: -.2, hi: 1.3 })), tl = group(r, p, c); st.rig.add(tl); r.material.u.cR.value.set('#f2e4c6'); S.shine(st, 1.1, p.material); S.catcher(st, { z: -2.1, o: .42 });
    const cam = rail([[0, [3.2, 6.6, 6.4], [.1, -.7, 0], 26, .12], [.5, [2.8, 5.9, 7.2], [.1, -.75, 0], 26, .12, 'soft'], [1.7, [0, 1.3, 15.2], [0, .45, 0], 26, .1], [3.7, [0, 1, 14.9], [0, .55, 0], 26, .1, 'soft'], [4.1, [0, .8, 14.3], [0, -.1, 0], 26, .1], [6.1, [0, .5, 13.6], [0, -.05, 0], 26, .1, 'soft'], [7.2, [0, .8, 15.4], [0, -.12, 0], 26, .1], [8, [0, .8, 15.2], [0, -.12, 0], 26, .1, 'soft']]);
    const words = [[tr('Raíz.', 'Root.'), .75, 1.78], [tr('Perno.', 'Post.'), 1.95, 2.78], [tr('Corona.', 'Crown.'), 2.95, 3.85]], TEAL = ['#17b5ae', '#056a73'];
    return {
      pose(t) {
        const hit = Math.exp(-Math.max(0, t - 4.05) * 7) * (t > 4.05), y = keys(t, [[1.9, -.7], [2.6, -1.1], [3, -1.1], [3.4, -1.6], [3.7, -1.6], [4.05, -.7], [8, -.62]]); r.position.y = y - .05 * Math.exp(-Math.max(0, t - 2.5) * 9) * (t > 2.5);
        p.visible = t > 1.85; p.position.y = y + keys(t, [[1.9, 6.5], [2.5, .85, 'out'], [3.5, .75, 'soft'], [4.0, 0, 'cin']]); c.visible = t > 2.85; c.position.y = y + keys(t, [[2.9, 7.5], [3.45, 1.75, 'out'], [3.68, 1.8, 'soft'], [4.05, 0, 'cin']]);
        tl.rotation.set(.12, .55 + t * .42 + P(t, 4.05, 6.4, 'soft') * 2.6, -.05); const q = cam(t); q.pos.y -= hit * .22 * Math.cos((t - 4.05) * 42); return { st, cam: q, exp: 1.04 };
      },
      bg: (g, t) => room(g, W, H, blend(TEAL, BLUE, P(t, 5.9, 6.7, 'soft'))), glow: () => .12,
      under(g, t) { words.forEach(([w, a, b]) => line(g, w, W / 2, 418, fit(g, w, 1010, 370), t, a, { al: 'center', out: b, gap: .03 })); },
      over(g, t) { head(g, tr('Completo', 'Whole'), tr('otra vez.', 'again.'), t, 4.2, { out: 5.85 }); },
      cues: [[.45, 'whoosh', 1.1], [.75, 'pops', 5], [1.95, 'whoosh', .5], [1.95, 'pops', 6], [2.5, 'clack'], [2.95, 'whoosh', .5], [2.95, 'pops', 7], [3.72, 'riser', .32], [4.05, 'boom'], [4.05, 'clack'], [4.2, 'pops', 8], [4.36, 'pops', 8]],
    };
  },
  async implantes() {
    const G = await S.load2('molar', 'crown', 'implante-encia', 'implante-hueso'), st = S.set3({ tint: '#4a66c4', rim: '#8fb2ff', key: 2.8 }), en = S.enamel({ rooty: 1 }), a = mesh(G.molar, en), b = mesh(G.molar, en), cr = mesh(G.crown, S.enamel({ hi: 1.3 })), sc = screw(), po = post(), jaw = group(a, b, mesh(G.implante_encia, S.gum({ bumpy: .5 })), mesh(G.implante_hueso, S.bone())); en.u.cR.value.set('#eed8ab');
    a.position.set(-2.45, 0, 0); b.position.set(2.45, 0, 0); a.rotation.y = .35; b.rotation.y = 2.8; sc.scale.set(1.02, .92, 1.02); S.shine(st, 1.15, sc.children[0].material); S.shine(st, 1.5, po.material); st.rig.add(jaw, sc, po, cr); const fl = S.catcher(st, { y: -3.25, o: .5 });
    const cam = rail([[0, [1.6, 3.2, 6.6], [0, 2.1, 0], 26, .12], [.5, [1.2, 3.0, 7.0], [0, 2.0, 0], 26, .12, 'soft'], [1.75, [-4.3, 2.4, 21.8], [0, .5, 0], 26, .12], [3.9, [-3.2, 2.7, 21.2], [0, .5, 0], 26, .12, 'soft'], [5.3, [5.6, 5.6, 17], [0, .55, 0], 26, .14], [6.1, [6.4, 5.8, 16.8], [0, .55, 0], 26, .14, 'soft'], [7.2, [3.6, 4.2, 21.6], [0, -.42, 0], 26, .1], [8, [3.1, 4.2, 21.3], [0, -.42, 0], 26, .1, 'soft']]);
    return {
      pose(t) {
        const o = P(t, .7, 1.75, 'io'), turn = P(t, 1.6, 2.9, 'soft'); jaw.position.y = -(1 - o) * 8; fl.position.y = -3.25 - (1 - o) * 8; sc.position.y = lerp(3.1, -.25, turn); sc.rotation.y = -turn * 25 - t * .5 * (1 - turn);
        po.visible = t > 2.85; po.position.y = keys(t, [[2.9, 7], [3.4, -.36, 'out']]); cr.visible = t > 3.3; cr.position.y = keys(t, [[3.35, 7.5], [3.72, 1.6, 'out'], [3.95, .0, 'cin']]); cr.rotation.y = .3; const q = cam(t), hit = Math.exp(-Math.max(0, t - 3.95) * 8) * (t > 3.95); q.pos.y -= hit * .22 * Math.cos((t - 3.95) * 42); return { st, cam: q, exp: 1.06 };
      },
      bg: (g, t) => room(g, W, H, blend(['#2348b8', '#050d2b'], BLUE, P(t, 5.9, 6.7, 'soft'))), glow: () => .14,
      under(g, t) { head(g, tr('Una raíz', 'A brand'), tr('nueva.', 'new root.'), t, 1.1, { out: 3.8 }); head(g, tr('Lista para', 'Ready to'), tr('morder.', 'bite.'), t, 4.15, { out: 5.85 }); },
      cues: [[.5, 'whoosh', 1.2], [1.1, 'pops', 7], [1.25, 'pops', 6], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [1.68 + i * .135, 'ratchet', i]), [2.95, 'whoosh', .4], [3.36, 'clack'], [3.5, 'whoosh', .4], [3.95, 'boom'], [3.95, 'clack'], [4.15, 'pops', 9], [4.3, 'pops', 7], [4.6, 'shimmer']],
    };
  },
  async endodoncia() {
    const G = await S.load2('molar'), st = S.set3({ tint: '#5a78c8', rim: '#a8c4ff', envI: .7, key: 1.6, sky: .7 });
    const glass = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { k: { value: 1 }, gl: { value: new THREE.Color('#ff3048') }, gk: { value: 1 } }, vertexShader: 'varying vec3 n,v,o;void main(){o=position;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: `varying vec3 n,v,o;uniform vec3 gl;uniform float k,gk;void main(){vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.),V=normalize(v);float f=1.-max(0.,dot(N,V));vec3 R=reflect(-V,N);float s=smoothstep(.86,.97,dot(R,normalize(vec3(-.55,.62,.55))))*1.5+smoothstep(.93,.985,dot(R,normalize(vec3(.75,.25,.6))))*.9+pow(max(0.,dot(R,normalize(vec3(.1,.95,.2)))),14.)*.5;float cr=smoothstep(-.3,.5,o.y);vec3 c=mix(vec3(.62,.74,1.),vec3(1.),pow(f,1.6));float inner=exp(-pow(length(vec2(abs(o.x)-.5*smoothstep(.4,-.8,o.y),o.z))*1.5,2.));c+=gl*inner*gk*.9;float a=.012+.03*cr+pow(f,2.6)*.85+s*.5+inner*gk*.05;gl_FragColor=vec4(c+s,clamp(a,0.,1.)*k);}` });
    const tube = (pts, r, end = .32, seg = 90) => { const cv = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(cv, seg, 1, 18), p = g.attributes.position; for (let i = 0; i <= seg; i++) { const c = cv.getPointAt(i / seg), q = lerp(r, r * end, (i / seg) ** .8); for (let j = 0; j <= 18; j++) { const n = i * 19 + j; p.setXYZ(n, c.x + (p.getX(n) - c.x) * q, c.y + (p.getY(n) - c.y) * q, c.z + (p.getZ(n) - c.z) * q); } } return g; };
    const cA = s => [V3(-.12 * s, .35, 0), V3(-.42 * s, -.1, 0), V3(-.62 * s, -.9, 0), V3(-.63 * s, -1.85, 0)], shapes = [tube(cA(1), .17), tube(cA(-1), .17), new THREE.SphereGeometry(.42, 40, 30).scale(1.25, .62, .9).translate(0, .28, 0)], pl = () => new THREE.Plane(V3(0, 1, 0), 9), M = (c, e, clip, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: .28, clearcoat: 1, clippingPlanes: clip, side: 2, ...o });
    const top = pl(), ftop = pl(), red = M('#c4001a', .55, [top], { clearcoat: .5, envMapIntensity: .5 }), fill = M('#19cdbb', .38, [ftop]), hollow = M('#9fc4ff', .2, [], { transparent: true, opacity: .13, depthWrite: false }), tl = new THREE.Group(); for (const s of shapes) for (const m of [red, fill, hollow]) { const q = mesh(s, m, m !== hollow); tl.add(q); } const tooth = mesh(G.molar, glass, false); tooth.renderOrder = 5; tl.add(tooth); st.rig.add(tl); tl.position.y = .3;
    /* files: thin twisted gold instruments that follow each canal */
    const files = [1, -1].map(s => { const lo = pl(), hi = pl(), cv = [V3(-.20 * s, 7, 0), V3(-.20 * s, 2.4, 0), V3(-.24 * s, 1, 0), ...cA(s).slice(1)], m = S.gold({ clippingPlanes: [lo, hi], roughness: .3, side: 2 }), b = tube(cv, .085, .4, 160); m.onBeforeCompile = q => { q.vertexShader = 'varying vec3 oP;varying vec2 tU;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\noP=position;tU=uv;'); q.fragmentShader = 'varying vec3 oP;varying vec2 tU;uniform float sp;\n' + q.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.45+.75*smoothstep(-.2,.7,sin(oP.y*46.+tU.y*12.566+sp));'); q.uniforms.sp = m.sp; }; m.sp = { value: 0 }; const f = mesh(b, m), knob = mesh(lathe([[0, 0], [.16, 0], [.24, .1], [.24, .72], [.2, .84], [0, .84]]), new THREE.MeshPhysicalMaterial({ color: '#ff5a4d', roughness: .35, clearcoat: .6 })); tl.add(f, knob); return { lo, hi, m, f, knob, s }; });
    const plug = mesh(lathe([[0, -.32], [.34, -.32], [.44, -.24], [.5, .0], [.52, .22], [.42, .3], [.2, .27], [0, .25]]).scale(1.1, 1, .92), S.enamel({ lo: -.8, hi: .5 })); tl.add(plug);
    const cam = rail([[0, [1.4, .6, 7.2], [.1, -.1, 0], 26, .10], [.6, [1.0, .5, 7.8], [.05, -.1, 0], 26, .10, 'soft'], [1.6, [0, .9, 13.4], [0, .62, 0], 26, .08], [4, [0, .8, 12.9], [0, .62, 0], 26, .08, 'soft'], [6.1, [0, .5, 12.3], [0, .6, 0], 26, .08, 'soft'], [7.2, [0, .8, 15], [0, .22, 0], 26, .08], [8, [0, .8, 14.8], [0, .22, 0], 26, .08, 'soft']]);
    const words = [[tr('Limpiar.', 'Clean.'), 1.15, 2.62], [tr('Sellar.', 'Seal.'), 2.85, 4.05], [tr('Conservar.', 'Keep it.'), 4.35, 5.85]], R0 = ['#5b1230', '#0a0b1c'], A0 = ['#0c7f86', '#051c2e'];
    return {
      pose(t) {
        const beat = Math.max(0, Math.sin(t * 12.566)) ** 5 * (t < 1.7), L = lerp(1.2, -2.4, P(t, 1.75, 2.62, 'soft')), Lf = lerp(-2.6, 1.2, P(t, 2.95, 4.1, 'soft')), oy = .3; tl.rotation.set(.08, Math.sin(t * .8) * .38 + lerp(-.6, 0, P(t, .4, 1.6, 'io')) + P(t, 6, 8, 'soft') * .7, 0);
        top.normal.set(0, -1, 0); top.constant = L + oy; ftop.normal.set(0, -1, 0); ftop.constant = Lf + oy; red.emissiveIntensity = .45 + beat * .8; const healthy = P(t, 2.7, 3.1, 'soft'); glass.uniforms.gl.value.set('#ff3048').lerp(new THREE.Color('#37ecd9'), healthy); glass.uniforms.gk.value = t < 2.7 ? (.5 + beat * .6) * (1 - P(t, 2, 2.7, 'soft')) : .55 * P(t, 3, 4.1, 'soft');
        files.forEach((f, i) => { const tip = keys(t, [[1.35, 5.4], [1.75, 1.2, 'out'], [2.45, -1.75, 'soft'], [2.62, -1.7], [2.95, 6.4, 'cin']]) + (i ? .12 : 0); f.lo.normal.set(0, 1, 0); f.lo.constant = -(tip + oy); f.hi.normal.set(0, -1, 0); f.hi.constant = tip + 3.4 + oy; f.m.sp.value = t * 60; f.f.visible = f.knob.visible = t > 1.35 && t < 2.96; f.knob.position.set(-.20 * f.s, tip + 3.3, 0); });
        plug.visible = t > 4; plug.position.y = keys(t, [[4.02, 6], [4.4, .84, 'out']]); return { st, cam: cam(t), exp: 1.1 };
      },
      bg(g, t) { const c = blend(blend(R0, A0, P(t, 2.6, 3.3, 'soft')), BLUE, P(t, 4.3, 5, 'soft')), beat = Math.max(0, Math.sin(t * 12.566)) ** 5 * (t < 1.7); room(g, W, H, [mix(c[0], '#a01638', beat * .5), c[1]], { x: .5, y: .56 }); },
      glow: t => lerp(.16, .12, P(t, 4.3, 5, 'soft')), over(g, t) { words.forEach(([w, a, b]) => line(g, w, W / 2, 330, fit(g, w, 960, 262), t, a, { al: 'center', out: b, gap: .025 })); },
      cues: [[.5, 'whoosh', 1.1], [0, 'heart'], [.5, 'heart'], [1, 'heart'], [1.15, 'pops', 8], [1.4, 'whoosh', .4], [1.75, 'suck', .9], [2.7, 'whoosh', .4], [2.85, 'pops', 7], [2.95, 'fill', 1.15], [4.4, 'clack'], [4.4, 'boom'], [4.35, 'pops', 10], [4.8, 'shimmer']],
    };
  },
  async periodoncia() {
    const st = S.set3({ tint: '#ffb9ae', rim: '#fff0ea', keyFrom: [5, 8, 7] }), A = await S.arch({ gumO: { c: '#f2a09b', sick: '#c4142f' } }); st.rig.add(A.rig); S.catcher(st, { z: -7.5, c: '#4a0c18', o: .2 }); const u = A.gum.u, base = A.teeth.map(q => q.h.rotation.clone());
    const cam = rail([[0, [4.4, -.2, 6.6], [1.7, .15, -.4], 26, .16], [.5, [3.6, -.3, 7.2], [1.2, .1, -.2], 26, .16, 'soft'], [1.75, [3.2, -1.6, 19.6], [0, .3, 0], 26, .12], [3.9, [-1.6, -1.6, 19], [0, .3, 0], 26, .12, 'soft'], [6.1, [-3.2, -1.5, 17.8], [-.1, .3, 0], 26, .12, 'soft'], [7.2, [-2, -2.4, 22], [0, .25, -1], 26, .1], [8, [-1.6, -2.5, 21.7], [0, .25, -1], 26, .1, 'soft']]);
    const b = tr('dientes firmes.', 'firm teeth.');
    return {
      pose(t) { const k = P(t, 2.45, 3.85, 'soft'), fx = k <= 0 ? -99 : k >= 1 ? 99 : lerp(-5.2, 5.2, k); u.fx.value = fx; u.sw.value = .075 + Math.sin(t * 6.283) * .012; A.teeth.forEach((q, i) => { const w = 1 - clamp((fx - q.x) / .7 + .5); q.h.rotation.z = base[i].z + Math.sin(t * 13 + i * 1.9) * .045 * w; q.h.rotation.x = Math.sin(t * 11 + i * 2.7) * .03 * w; }); return { st, cam: cam(t), exp: 1.06 }; },
      bg: (g, t) => room(g, W, H, blend(blend(['#ff9f92', '#d8424a'], ['#8ff0dd', '#1fa99b'], P(t, 2.6, 3.8, 'soft')), BLUE, P(t, 5.9, 6.7, 'soft'))), glow: () => .1,
      over(g, t) { const c = mix('#4a0815', '#04403b', P(t, 2.6, 3.8, 'soft')); head(g, tr('Encías', 'Healthy'), tr('sanas,', 'gums,'), t, 1.05, { c, out: 5.8 }); line(g, b, 78, 1228, fit(g, b, 924, 170), t, 3.95, { c, out: 5.8 }); },
      cues: [[.45, 'whoosh', 1.1], [1.05, 'pops', 6], [1.2, 'pops', 6], ...[0, 1, 2, 3, 4, 5].map(i => [1.45 + i * .17, 'rattle', i]), [2.45, 'fill', 1.4], [3.8, 'shimmer'], [3.95, 'pops', 14]],
    };
  },
  async cirugia() {
    const G = await S.load2('molar', 'juicio-encia', 'juicio-hueso'), st = S.set3({ tint: '#a9bff0', rim: '#ffffff' }), en = S.enamel({ rooty: 1 }), X = [-3.9, -1.75, .4], T = X.map((x, i) => { const m = mesh(G.molar, en); m.position.x = x; m.rotation.y = i * 1.9; return m; }), J = mesh(G.molar, S.enamel({ rooty: 1, c: '#f8ecd0', neck: '#e6c78e' })), jaw = group(...T, mesh(G.juicio_encia, S.gum({ bumpy: .5 })), mesh(G.juicio_hueso, S.bone())); en.u.cR.value.set('#eed8ab'); J.material.u.cR.value.set('#ecd09a'); J.rotation.order = 'ZYX'; st.rig.add(jaw, J); S.catcher(st, { y: -3.25, c: '#0c1f52', o: .42 });
    const cam = rail([[0, [6.4, 4.4, 8.4], [1.7, .35, 0], 26, .16], [.5, [5.6, 4.0, 8.8], [1.6, .3, 0], 26, .16, 'soft'], [1.75, [-.8, 3.2, 21.5], [.9, .62, 0], 26, .12], [2.9, [.2, 3, 21], [1, .62, 0], 26, .12, 'soft'], [3.85, [2.7, 9.4, 13.4], [2.72, 8.95, 0], 26, .08], [6.1, [2.7, 9.2, 12.6], [2.72, 8.95, 0], 26, .08, 'soft'], [7.2, [2.7, 9.2, 15.4], [2.72, 8.62, 0], 26, .08], [8, [2.7, 9.2, 15.2], [2.72, 8.62, 0], 26, .08, 'soft']]);
    return {
      pose(t) { const push = (t > 1.4 && t < 2.9) ? Math.max(0, Math.sin((t - 1.5) * 6.283)) ** 3 : 0, up = P(t, 2.95, 3.85, 'io'), f = Math.max(0, t - 3.1), sp = P(t, 3.1, 8, 'out'); T.forEach((m, i) => { m.position.x = X[i] - push * [.03, .07, .15][i]; m.rotation.z = push * [.008, .02, .045][i]; }); J.position.set(2.72 - push * .14, .02 + push * .05 + up * 8.4 + Math.sin(f * 1.6) * .12 * up, 0); J.rotation.set(up * .16, .4 + sp * 5.2 + f * .25, .62 + push * .05 - up * .74); st.aim.set(0, J.position.y * .9, 0); return { st, cam: cam(t), exp: 1.05 }; },
      bg: (g, t) => room(g, W, H, blend(['#f4f7ff', '#a9c0f2'], BLUE, P(t, 3.05, 3.7, 'soft'))), glow: () => .1,
      under(g, t) { const w = tr('Fuera.', 'Out.'); line(g, w, W / 2, 440, fit(g, w, 1010, 400), t, 3.6, { al: 'center', gap: .035, out: 5.85 }); },
      over(g, t) { head(g, tr('¿La muela', 'Wisdom'), tr('del juicio?', 'tooth?'), t, .95, { c: C.ink, out: 2.95 }); },
      cues: [[.4, 'whoosh', 1.1], [.95, 'pops', 9], [1.1, 'pops', 11], [1.7, 'thud'], [2.7, 'thud'], [2.75, 'riser', .5], [3.25, 'pop'], [3.3, 'whoosh', .7], [3.6, 'pops', 6], [3.85, 'boom'], [4.4, 'shimmer']],
    };
  },
};
export default async function () {
  const s = new URLSearchParams(location.search).get('s'), f = await F[s](), film = { W, H, PW: 864, PH: 1080, key: s, dur: 8, pose: f.pose, music: { prog: s, gaps: [], end: 7 }, cues: [...f.cues, [END - .1, 'whoosh', .7], [END + .2, 'pops', TITLES[s].length], [7, 'chord']] };
  film.draw = (g, t, W, H, img) => { f.bg(g, t); f.under?.(g, t, W, H, film); if (t < 9 && img) { g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, H); glow(g, img, W, H, f.glow(t)); } f.over?.(g, t, W, H, film); signoff(g, W, H, t, END, TITLES[s]); };
  return film;
}
