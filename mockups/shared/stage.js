// Three.js stage for the 3D scenes: studio lighting, model loading, sizing, and pausing when off-screen.
import * as THREE from 'three';
import { calm } from './core.js';
export { THREE };
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export function geo(m) {
  const g = new THREE.BufferGeometry(), p = new Int16Array(bytes(m.p).buffer), f = new Float32Array(p.length);
  for (let i = 0; i < p.length; i++) f[i] = p[i] / 32767 * m.s;
  g.setAttribute('position', new THREE.BufferAttribute(f, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(m.n).buffer), 3, true));
  const b = bytes(m.i).buffer; g.setIndex(new THREE.BufferAttribute(m.w ? new Uint32Array(b) : new Uint16Array(b), 1));
  g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
/** Bakes a photo-studio of softboxes into an environment map. boxes: [x,y,z,w,h,intensity,color] */
export function studio(renderer, boxes, ambient = '#43474b') {
  const s = new THREE.Scene(); s.background = new THREE.Color(ambient);
  for (const [x, y, z, w, h, k, c = '#fff'] of boxes) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .035).texture; g.dispose(); return t;
}
export const SOFT = [[0, 6, 1, 7, 4, 7], [-6, 1.5, 3, 2.2, 7, 5], [6, 0, 2, 1.4, 6, 4], [0, -5, 2, 8, 3, .7], [3, 3, 6, 1.6, 1.6, 6]];
export function stage(canvas, { fov = 30, z = 9, boxes = SOFT, ambient, exposure = 1, maxDpr = 1.8, shadows = false } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch { document.documentElement.classList.add('no-gl', 'flat'); return null; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure; renderer.shadowMap.enabled = shadows; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, .1, 160); camera.position.z = z;
  if (boxes) scene.environment = studio(renderer, boxes, ambient);
  const st = { renderer, scene, camera, w: 1, h: 1, aspect: 1, frame: null, onsize: null, pointer: new THREE.Vector2(), eased: new THREE.Vector2(), visible: true, t: 0 };
  const size = () => { const r = canvas.parentElement.getBoundingClientRect(); st.w = r.width || 1; st.h = r.height || 1; st.aspect = st.w / st.h; renderer.setPixelRatio(Math.min(devicePixelRatio, maxDpr)); renderer.setSize(st.w, st.h, false); camera.aspect = st.aspect; camera.updateProjectionMatrix(); st.onsize?.(st); st.dirty = true; };
  const ro = new ResizeObserver(size); ro.observe(canvas.parentElement);
  new IntersectionObserver(e => { st.visible = e[0].isIntersecting; }, { rootMargin: '80px' }).observe(canvas);
  addEventListener('pointermove', e => { st.pointer.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); }, { passive: true });
  // On a slow graphics chip: fewer pixels first, then draw only while the visitor scrolls or moves.
  let last = 0, cost = 0, n = 0, busy = performance.now() + 2600, lazy = calm; const wake = () => { busy = performance.now() + 1500; };
  for (const e of ['scroll', 'pointermove', 'resize', 'touchmove']) addEventListener(e, wake, { passive: true });
  const loop = now => { requestAnimationFrame(loop); if (!st.visible || document.hidden) { last = now; return; } if (lazy && now > busy) { last = now; return; } const gap = now - last; if (gap < 1000) { cost += gap; if (++n === 24) { if (cost / n > 30) { if (maxDpr > 1) { maxDpr = 1; size(); } else lazy = true; } cost = n = 0; } } const dt = Math.min(.05, (now - last) / 1000); last = now; if (!calm) { st.t += dt; st.eased.lerp(st.pointer, 1 - Math.exp(-dt * 4)); } st.frame?.(st.t, dt, st); if (st.draw) st.draw(st); else renderer.render(scene, camera); };
  st.start = () => { size(); st.onsize?.(st); requestAnimationFrame(loop); canvas.classList.add('ready'); };
  return st;
}
export const ceramic = (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#f4f1ea', roughness: .24, clearcoat: 1, clearcoatRoughness: .08, sheen: .35, sheenRoughness: .5, sheenColor: new THREE.Color('#fff'), envMapIntensity: .62, ...o });
export const metal = (o = {}) => new THREE.MeshStandardMaterial({ color: '#b8bcc2', metalness: 1, roughness: .28, envMapIntensity: 1.1, ...o });
/** World-space size of the view at depth z=0, for responsive placement. */
export const view = st => { const h = 2 * Math.tan(st.camera.fov * Math.PI / 360) * st.camera.position.z; return { h, w: h * st.aspect }; };
/** Lays teeth around a parabola-like dental arch. Returns [{type,x,z,ry,s}] from the midline outwards on both sides. */
export function arch(lower = false) {
  const k = lower ? .92 : 1, W = lower ? [.40, .43, .46, .50, .52, .74, .74] : [.56, .46, .50, .50, .50, .70, .68];
  const type = ['incisor', 'lateral', 'canine', 'premolar', 'premolar', 'molarcrown', 'molarcrown'];
  const natural = [1.04, .82, .88, .92, .92, 1.38, 1.38], out = [];
  const a = 2.05 * k, b = 3.3 * k, pt = u => [a * Math.sin(u), b * (Math.cos(u) - 1)];
  let u = 0; const step = d => { let l = 0, p = pt(u); while (l < d) { u += .004; const q = pt(u); l += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } };
  for (let i = 0; i < 7; i++) { step(W[i] / 2); const [x, z] = pt(u), ang = Math.atan2(a * Math.cos(u), b * Math.sin(u)); const s = W[i] / natural[i] * 1.24;
    for (const side of [1, -1]) out.push({ type: type[i], x: x * side, z, ry: (Math.PI / 2 - ang) * side, s, i, side }); step(W[i] / 2); }
  return out;
}
