// An architect's model of the clinic's street, built from simple solids. Illustrative, not to scale.
import { THREE, geo } from './stage.js';
import M from '../geo/molarcrown.js';
export function city(scene) {
  const mat = (c, r = .85, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, envMapIntensity: .75, ...o });
  const C = { white: mat('#f6f7f7'), base: mat('#e7ecef'), road: mat('#b9c6d1'), walk: mat('#eef1f2'), grey: mat('#d3dce3'), blue: mat('#1257c9', .5), glass: mat('#7fb1dc', .12, { metalness: .25, envMapIntensity: 1.5 }), green: mat('#4f9d6b'), leaf: mat('#6db481'), trunk: mat('#a68a6d'), brick: mat('#c1714f'), dark: mat('#2c3e50', .5), warm: mat('#fff3d9', .8, { emissive: '#ffd99a', emissiveIntensity: .35 }), teal: mat('#35b5c4', .4), red: mat('#e2503f', .5), yellow: mat('#f3b93b', .5), skin: mat('#c98f6b') };
  const root = new THREE.Group(); scene.add(root);
  const add = (g, m, x, y, z, p = root) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, m, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, p);
  const cyl = (a, b, h, m, x, y, z, p, n = 20) => add(new THREE.CylinderGeometry(a, b, h, n), m, x, y + h / 2, z, p);
  const inst = (g, m, L) => { const o = new THREE.InstancedMesh(g, m, L.length), t = new THREE.Matrix4(); L.forEach(([x, y, z, r = 0], i) => o.setMatrixAt(i, t.makeRotationY(r).setPosition(x, y, z))); o.castShadow = o.receiveShadow = true; root.add(o); return o; };
  // Plinth, streets and pavements
  box(30, 1.1, 26, C.white, 0, -1.5, 0); box(30, .1, 26, C.base, 0, -.4, 0); box(30, .06, 4.4, C.road, 0, -.33, 9); box(4.2, .061, 26, C.road, 9.6, -.33, 0);
  for (const [w, d, x, z] of [[22.4, 17, -3.8, -2.4], [3.2, 17, 13.4, -2.4], [22.4, 1.7, -3.8, 12.1], [3.2, 1.7, 13.4, 12.1]]) box(w, .22, d, C.walk, x, -.33, z);
  for (let x = -14; x < 7; x += 1.7) box(.85, .012, .1, C.white, x, -.268, 9); for (let z = -12; z < 6; z += 1.7) box(.1, .012, .85, C.white, 9.6, -.268, z);
  for (let i = 0; i < 6; i++) { box(.34, .014, 1.5, C.white, 8 + i * .64, -.268, 6.9); }
  // The clinic: eight storeys, second floor cut open
  const H = 1.62, X = -.6, W = 9.2, D = 7.4, Z = .4, f = Z + D / 2, clinic = new THREE.Group(); root.add(clinic);
  const wins = [], bars = [];
  for (let i = 0; i < 8; i++) {
    const y = -.11 + i * H; box(W + .3, .16, D + .3, C.white, X, y + H - .16, Z, clinic);
    if (i === 0 || i === 2) continue; box(W, H - .16, D, i > 6 ? C.grey : C.white, X, y, Z, clinic);
    for (let k = 0; k < 7; k++) { wins.push([X - W / 2 + .85 + k * 1.25, y + .76, f + .01]); bars.push([X - W / 2 + .85 + k * 1.25, y + .3, f + .06]); } for (let k = 0; k < 5; k++) wins.push([X + W / 2 + .01, y + .76, Z - D / 2 + .95 + k * 1.38, Math.PI / 2]);
  }
  inst(new THREE.BoxGeometry(.86, .92, .05), C.glass, wins); inst(new THREE.BoxGeometry(1, .06, .14), C.white, bars);
  box(1.5, 6 * H, .3, C.blue, X + W / 2 - .55, -.11 + 3 * H - .1, f + .06, clinic).scale.y = .82;
  // Ground floor: glass doors, canopy, sign
  box(W, H - .16, D - 1.2, C.white, X, -.11, Z - .6, clinic); for (const x of [-4.3, -2.3, 2.3, 4.3]) box(.28, H - .1, .28, C.white, X + x, -.11, f - .2, clinic);
  box(2.9, 1.24, .06, C.glass, X, -.11, f - 1.15, clinic); box(.05, 1.24, .1, C.white, X, -.11, f - 1.12, clinic); for (const s of [-1, 1]) { box(1.5, .86, .06, C.glass, X + s * 3.1, .15, f - 1.15, clinic); }
  box(5.2, .14, 1.7, C.blue, X, H - .34, f + .5, clinic);
  const sign = document.createElement('canvas'); sign.width = 1024; sign.height = 160; const g = sign.getContext('2d'), tx = new THREE.CanvasTexture(sign); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const paint = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#1257c9'; g.font = '800 104px outfit, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CLÍNICA RENGEL', 512, 86); tx.needsUpdate = true; }; paint(); document.fonts.load('800 104px outfit').then(paint);
  const pl = add(new THREE.BoxGeometry(5.2, .81, .1), [C.white, C.white, C.white, C.white, new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), C.white], X, H + .2, f + 1.32, clinic); pl.castShadow = true;
  // Second floor: consulting room 210
  const y2 = -.11 + 2 * H, room = new THREE.Group(); room.position.set(X, y2, 0); clinic.add(room);
  box(W, .05, D, mat('#dbe8ef', .5), 0, 0, Z, room); box(W, H - .16, .14, C.white, 0, 0, Z - D / 2 + .1, room); for (const s of [-1, 1]) box(.14, H - .16, D, C.white, s * (W / 2 - .07), 0, Z, room);
  box(6.6, H - .16, .12, mat('#2a8fae', .7), 0, 0, 1.15, room); for (const s of [-3.3, 3.3]) box(.12, H - .16, 2.8, C.white, s, 0, 2.5, room);
  box(1.05, .5, .55, C.white, 2.5, .05, 1.6, room); box(1.1, .05, .6, C.blue, 2.5, .55, 1.6, room); box(1.7, .36, .3, C.white, 2.1, .92, 1.36, room); // cabinets
  const scr = box(.86, .5, .05, C.dark, -2.35, .72, 1.3, room); scr.rotation.y = .3; const sc = box(.78, .42, .02, mat('#9fe4ff', .4, { emissive: '#6fd3ff', emissiveIntensity: .6 }), -2.34, .76, 1.335, room); sc.rotation.y = .3; box(1, .06, .5, C.white, -2.35, .5, 1.5, room); box(.9, .5, .06, C.white, -2.35, 0, 1.4, room);
  const chair = new THREE.Group(); chair.position.set(-.2, .05, 2.35); chair.rotation.y = -.12; room.add(chair); cyl(.34, .4, .08, C.grey, 0, 0, 0, chair); cyl(.1, .13, .3, C.grey, 0, .06, 0, chair);
  const pad = (w, h, d, x, y, z, r) => { const o = add(new THREE.CapsuleGeometry(d / 2, w - d, 6, 14), C.teal, x, y, z, chair); o.rotation.set(0, 0, Math.PI / 2 + r); o.scale.set(h / d, 1, 1); return o; };
  pad(.86, .15, .48, .02, .42, 0, 0); pad(.92, .15, .46, .72, .62, 0, .42); pad(.3, .15, .28, 1.24, .87, 0, .42); pad(.76, .13, .36, -.66, .34, 0, .2);
  cyl(.03, .03, .95, C.white, .5, .35, -.52, chair); const arm = cyl(.022, .022, .8, C.white, .5, 1.2, -.18, chair); arm.position.y = 1.26; arm.rotation.x = Math.PI / 2; const lamp = add(new THREE.SphereGeometry(.17, 24, 12, 0, 6.3, 0, 1.4), C.white, .62, 1.16, .16, chair); lamp.rotation.x = 0; const bulb = add(new THREE.CircleGeometry(.14, 24), mat('#fff', .5, { emissive: '#fff4d0', emissiveIntensity: 2 }), .62, 1.18, .16, chair); bulb.rotation.x = Math.PI / 2; bulb.castShadow = false;
  box(.42, .04, .3, C.white, -.1, .66, -.62, chair); cyl(.025, .025, .6, C.white, -.1, .05, -.62, chair);
  const tooth = add(geo(M), mat('#fbfaf6', .25), 2.5, .72, 1.6, room); tooth.scale.setScalar(.17);
  const person = (c, x, y, z, p = root, s = 1, cap) => { const q = new THREE.Group(); q.position.set(x, y, z); q.scale.setScalar(s); p.add(q); add(new THREE.CapsuleGeometry(.105, .3, 6, 14), c, 0, .5, 0, q); for (const k of [-.05, .05]) cyl(.05, .042, .34, cap ? c : C.dark, k, 0, 0, q, 10); add(new THREE.SphereGeometry(.088, 18, 14), C.skin, 0, .85, 0, q); add(new THREE.SphereGeometry(.094, 18, 10, 0, 6.3, 0, 1.35), cap || C.dark, 0, .868, -.008, q); return q; };
  const doc = person(C.white, .62, .05, 1.72, room, 1.14, C.blue); doc.rotation.y = -.5; person(C.blue, -1.25, .05, 1.8, room, 1.08, C.dark).rotation.y = -1;
  const glow = new THREE.PointLight('#fff0d2', 5, 6, 1.6); glow.position.set(X, y2 + 1.15, 3.1); root.add(glow);
  for (const s of [-1, 1]) box(.2, H - .16, .2, C.white, X + s * (W / 2 - .1), y2, f - .1, clinic);
  // Rooftop
  box(2.2, .8, 2, C.white, X - 2, 8 * H - .11, Z - 1, clinic); cyl(.55, .55, .9, C.blue, X + 2.2, 8 * H - .11, Z - 1.4, clinic, 28);
  // Neighbours
  const nb = (w, h, d, x, z, m = C.white) => { box(w, h, d, m, x, -.11, z); box(w + .16, .12, d + .16, C.white, x, h - .11, z); const L = []; for (let y = .7; y < h - .5; y += 1.25) for (let k = -w / 2 + .6; k < w / 2 - .3; k += 1.05) L.push([x + k, y, z + d / 2 + .01]); if (L.length) inst(new THREE.BoxGeometry(.5, .62, .05), C.grey, L); };
  nb(4.4, 5, 5.6, -8.4, 1.1); nb(3, 3.2, 5, -13, 1.4, C.grey); nb(5, 3.6, 3.4, -9.6, -7); nb(4, 5.4, 3.4, -4.2, -8); nb(3.6, 2.6, 3.6, .8, -8.2, C.grey); nb(2.4, 4.4, 5, 13.5, .6); nb(2.4, 2.8, 4, 13.5, -5.6, C.grey); nb(2.4, 6.2, 3, 13.5, -10, C.white);
  // A brick church, a nod to the city's cathedral
  const ch = new THREE.Group(); ch.position.set(4.9, -.11, -8.2); root.add(ch); box(2.6, 2.6, 3, C.brick, 0, 0, -.4, ch); for (const s of [-1.35, 1.35]) { box(1, 4.2, 1, C.brick, s, 0, 1, ch); box(1.16, .14, 1.16, C.white, s, 4.2, 1, ch); box(.76, 1.1, .76, C.brick, s, 4.34, 1, ch); add(new THREE.SphereGeometry(.46, 24, 12, 0, 6.3, 0, 1.57), C.brick, s, 5.44, 1, ch); box(.05, .4, .05, C.white, s, 5.86, 1, ch); } const pd = add(new THREE.CylinderGeometry(.01, 1.2, .7, 4), C.brick, 0, 2.95, .8, ch); pd.scale.z = .3; pd.rotation.y = Math.PI / 4;
  // Palms, trees, cars, lamps, people
  const palm = (x, z, h) => { const q = new THREE.Group(); q.position.set(x, -.11, z); root.add(q); cyl(.07, .12, h, C.trunk, 0, 0, 0, q, 10); for (let i = 0; i < 9; i++) { const l = add(new THREE.ConeGeometry(.17, 1.35, 5), C.green, 0, 0, 0, q), a = i / 9 * 6.283; l.scale.z = .22; l.position.set(Math.cos(a) * .55, h + .02 - (i % 2) * .1, Math.sin(a) * .55); l.rotation.set(0, -a, 0); l.rotateZ(-Math.PI / 2 - .42 - (i % 2) * .22); } };
  palm(-6.1, 5.3, 2.9); palm(5.6, 5.2, 3.3); palm(-11, 5.4, 2.5); palm(7, .4, 2.7); palm(7, -4.6, 3.1); palm(12.3, 5.4, 2.6);
  const tree = (x, z, s) => { cyl(.07 * s, .09 * s, .8 * s, C.trunk, x, -.11, z, root, 8); add(new THREE.IcosahedronGeometry(.62 * s, 2), C.leaf, x, 1.05 * s, z); add(new THREE.IcosahedronGeometry(.44 * s, 2), C.green, x + .35 * s, .8 * s, z + .1); };
  tree(-8.4, 5.4, 1); tree(-13.6, 5.3, .9); tree(-3, 12.2, 1); tree(-10.5, 12.2, 1.1); tree(13, 12, .9); tree(3.6, 12.3, .95);
  const car = (m, x, z, r) => { const q = new THREE.Group(); q.position.set(x, -.27, z); q.rotation.y = r; root.add(q); const b = add(new THREE.CapsuleGeometry(.36, 1.05, 6, 16), m, 0, .34, 0, q); b.rotation.z = Math.PI / 2; b.scale.set(.62, 1, 1.05); const c = add(new THREE.CapsuleGeometry(.3, .42, 6, 16), C.glass, -.05, .58, 0, q); c.rotation.z = Math.PI / 2; c.scale.set(.7, 1, .95); for (const a of [-.5, .5]) for (const s of [-.33, .33]) { const w = cyl(.15, .15, .1, C.dark, a, .08, s, q); w.position.y = .15; w.rotation.x = Math.PI / 2; } return q; };
  const cars = [car(C.white, -9, 8, 0), car(C.yellow, 2, 10, Math.PI), car(C.red, 9, -8, Math.PI / 2)]; car(C.blue, -4.5, 7.55, 0).position.z = 7.4;
  const walk = [[C.red, -6, 5.9, 1, .3], [C.yellow, 3, 6.1, -1, .26], [C.green, 1, 12.1, 1, .22], [C.blue, -12, 12, 1, .3]].map(([c, x, z, d, v]) => { const p = person(c, x, -.11, z, root, 1.05); p.rotation.y = d * Math.PI / 2; return { p, x, d, v }; }); person(C.teal, .3, -.11, 4.9, root, 1.12).rotation.y = .4;
  const sun = new THREE.DirectionalLight('#fff3e0', 2.5); sun.position.set(20, 30, 22); sun.target.position.set(0, 2, 0); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -23, right: 23, top: 21, bottom: -21, near: 4, far: 80 }); sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.shadow.radius = 4; scene.add(sun, sun.target);
  return { root, tick(t) { cars[0].position.x = -14 + (t * 1.1 + 5) % 28; cars[1].position.x = 14 - (t * .9 + 12) % 28; cars[2].position.z = 12 - (t * .8 + 18) % 24; for (const w of walk) { w.p.position.x = -14 + (w.x + 14 + t * w.v * w.d + 280) % 20; w.p.position.y = -.11 + Math.abs(Math.sin(t * 6 + w.x)) * .03; } } };
}
