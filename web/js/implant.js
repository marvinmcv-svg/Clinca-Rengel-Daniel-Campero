// Treatments: an implant, its abutment and its crown, drawn in code. They close together as the page scrolls.
import { calm } from './site.js';
import './motion.js';
import { THREE, stage, geo, ceramic, metal, view } from './stage.js';
import C from './geo/crown.js';
const canvas = document.querySelector('.intro canvas');
const st = stage(canvas, { fov: 26, z: 13, exposure: 1.02, ambient: '#6d7074' });
if (st) {
  const lathe = p => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 96);
  // Core tapers towards the tip; the thread is a real helix swept around it.
  const radius = y => .5 - .2 * Math.pow(Math.max(0, -y - .5) / 1.7, 1.6);
  const core = [[0, -2.25], [.12, -2.24], [.22, -2.16]]; for (let y = -2.1; y <= -.12; y += .06) core.push([radius(y), y]);
  core.push([.54, -.1], [.56, -.04], [.56, .1], [.52, .13], [.3, .13], [.3, .02], [0, .02]);
  const TURNS = 9, SEG = 72, pos = [], idx = [], N = TURNS * SEG;
  for (let i = 0; i <= N; i++) {
    const k = i / N, a = k * TURNS * Math.PI * 2, y = -2.02 + k * 1.82, r = radius(y), d = .13 * Math.min(1, k * 9, (1 - k) * 9), h = .085, c = Math.cos(a), s = Math.sin(a);
    for (const [rr, yy] of [[r - .02, y - h], [r + d, y - .018], [r + d, y + .018], [r - .02, y + h * .55]]) pos.push(rr * c, yy, rr * s);
    if (i < N) for (let j = 0; j < 3; j++) { const p = i * 4 + j, q = p + 4; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  }
  const helix = new THREE.BufferGeometry(); helix.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); helix.setIndex(idx); 
  const thread = helix.toNonIndexed(); thread.computeVertexNormals();
  const ti = metal({ color: '#a9aeb6', roughness: .34, side: THREE.DoubleSide }), screw = new THREE.Group(); screw.add(new THREE.Mesh(lathe(core), ti), new THREE.Mesh(thread, ti));
  const post = new THREE.Mesh(lathe([[0, -.32], [.27, -.32], [.29, .02], [.44, .12], [.6, .34], [.61, .42], [.5, .47], [.4, 1.02], [.36, 1.07], [.17, 1.07], [.17, .9], [0, .9]]), metal({ color: '#c9a86a', roughness: .3 }));
  const crown = new THREE.Mesh(geo(C), ceramic());
  const rig = new THREE.Group(), tilt = new THREE.Group(); tilt.add(screw, post, crown); rig.add(tilt); st.scene.add(rig);
  const S = { open: 1, ry: 0, y: 0 };
  st.frame = t => {
    const v = view(st), s = Math.min(v.h / 6.6, v.w / 3.1); rig.scale.setScalar(s); rig.position.y = -.12 * s;
    screw.position.y = -.35 - S.open * .55; post.position.y = -.35 + S.open * .3; crown.position.y = .25 + S.open * 1.15;
    screw.rotation.y = S.open * -5; tilt.rotation.set(.2 - st.eased.y * .12, .4 + S.ry + st.eased.x * .35 + Math.sin(t * .5) * .07, -.17);
  };
  st.start();
  if (!calm) {
    gsap.from(S, { open: 2.6, ry: -1.4, duration: 1.8, ease: 'expo.out' });
    gsap.to(S, { open: 0, ry: 1.1, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.intro', start: 'top top', end: '75% top', scrub: .7 } });
  }
}
