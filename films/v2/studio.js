// The 3D studio for the second batch. Each picture is the average of many quick renders, and every one of them moves
// the lens, the lamp, the sky, the pixel grid and the clock a little: that gives soft shadows, lens blur, contact shade
// and motion blur together. The result has a transparent background, so type can sit behind the teeth and catch their shadow.
import * as THREE from 'three';
import { geo, metal as _m } from '../engine.js';
export { THREE };
export const V3 = (...a) => new THREE.Vector3(...a);
export const load2 = async (...n) => Object.fromEntries(await Promise.all(n.map(async k => { const own = /encia|hueso/.test(k); return [k.replace('-', '_'), geo((await import(own ? `./geo/${k}.js` : `/site/assets/geo/${k}.js`)).default)]; })));
let R; const S = +(new URLSearchParams(location.search).get('sm') || 1024);
export function renderer(W, H) {
  R = new THREE.WebGLRenderer({ alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.localClippingEnabled = true; R.setClearColor(0, 0); R.getContext().getExtension('EXT_float_blend'); return R;
}
/** boxes: [x,y,z,w,h,power,colour] seen from the middle */
function env(boxes, amb, blur = .02) { const s = new THREE.Scene(); s.background = new THREE.Color(amb); for (const [x, y, z, w, h, p, c = '#fff'] of boxes) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(p), side: 2, toneMapped: false })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); } const g = new THREE.PMREMGenerator(R), t = g.fromScene(s, blur).texture; g.dispose(); return t; }
/** A set: one big soft lamp, a sky for contact shade, a coloured rim and reflections. `tint` is the colour of the room. */
export function set3({ tint = '#8fa6d8', rim = '#9fc0ff', key = 2.6, sky = 1.5, envI = .55, keyFrom = [-4, 8, 7], keySize = 3.2, range = 8 } = {}) {
  const s = new THREE.Scene(), rig = new THREE.Group(); s.add(rig);
  s.environment = env([[-3, 7, 4, 6, 3.4, 7], [-8, 1, 3, 1.6, 8, 5], [7, 2, 5, 1, 7, 6], [0, -6, 2, 9, 3, 1.1, tint], [5, 3, -6, 6, 5, 4, rim], [1.5, 1, 9, .7, 5, 3]], new THREE.Color(tint).multiplyScalar(.35)); s.environmentIntensity = envI;
  const metal = env([[-3, 7, 4, 7, 4, 5], [-8, 1, 3, 2, 9, 5], [7, 2, 5, 1.4, 8, 6], [0, -6, 2, 9, 3, .5], [2, 1, 9, 1.2, 6, 4], [-2.5, 0, 9, .8, 7, 2.5]], '#3a3f48', .03);
  const lamp = (c, i) => { const l = new THREE.DirectionalLight(c, i); l.castShadow = true; l.shadow.mapSize.set(S, S); Object.assign(l.shadow.camera, { left: -range, right: range, top: range, bottom: -range, near: 1, far: 40 }); l.shadow.bias = -.0006; l.shadow.normalBias = .03; l.shadow.radius = 5; s.add(l, l.target); return l; };
  const k = lamp('#fff6ea', key), d = lamp('#e4edff', sky); d.shadow.radius = 16; const r = new THREE.DirectionalLight(rim, 1.6); r.position.set(6, 5, -8); s.add(r);
  return { s, metal, rig, k, d, r, keyFrom: V3(...keyFrom), keySize, aim: V3(), mats: [] };
}
/** A floor or wall that only shows the shadow that falls on it. */
export function catcher(st, { y = null, z = null, c = '#050b22', o = .5, size = 60 } = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ color: c, opacity: o, transparent: true, depthWrite: false })); if (y !== null) { m.rotation.x = -Math.PI / 2; m.position.y = y; } if (z !== null) m.position.z = z; m.receiveShadow = true; st.s.add(m); return m; }
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
let RT, ACC, quad, qcam, add, fin;
const init = (W, H) => {
  RT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 0 }); ACC = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false }); qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  add = new THREE.ShaderMaterial({ uniforms: { t: { value: RT.texture } }, vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D t;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(min(c.rgb,vec3(14.)),c.a);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false });
  // Khronos neutral tone curve: whites stay white and brand colours keep their hue.
  fin = new THREE.ShaderMaterial({ uniforms: { t: { value: ACC.texture }, k: { value: 1 }, e: { value: 1 } }, vertexShader: vs, blending: THREE.NoBlending, depthTest: false, depthWrite: false, fragmentShader: `varying vec2 u;uniform sampler2D t;uniform float k,e;
    vec3 neu(vec3 c){float s=.76,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float q=1.-s;float n=1.-q*q/(p+q-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
    vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
    void main(){vec4 c=texture2D(t,u)*k;float a=clamp(c.a,0.,1.);vec3 q=a>0.0001?c.rgb/a*e:vec3(0.);q=srgb(clamp(neu(q),0.,1.));gl_FragColor=vec4(q*a,a);}` });
  quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), add);
};
/** Renders the film's plate around time t. film.pose(t) moves everything and returns {st, cam:{pos,look,fov,lens,roll}, exp}. */
export function shot(film, t, { n = 16, shutter = .5, fps = 60 } = {}) {
  const { W, H } = film; if (!RT) init(W, H); const cam = shot.cam ??= new THREE.PerspectiveCamera(30, W / H, .3, 90); let ex = 1;
  R.setRenderTarget(ACC); R.setClearColor(0, 0); R.clear(); R.autoClear = true;
  for (let i = 0; i < n; i++) {
    const p = film.pose(t + (i + .5) / n * shutter / fps), { st, cam: c } = p; ex = p.exp ?? 1;
    const h = b => halton(i + 1, b), a1 = h(2) * 6.2832, r1 = Math.sqrt(h(3)), a2 = h(5) * 6.2832, r2 = Math.sqrt(h(7)), a3 = (i * .618034 % 1) * 6.2832, r3 = Math.sqrt((i + .5) / n);
    cam.fov = c.fov ?? 26; cam.position.copy(c.pos); cam.up.set(Math.sin(c.roll || 0), Math.cos(c.roll || 0), 0); cam.lookAt(c.look); cam.updateMatrixWorld();
    const f = c.focus || c.look, e = cam.matrixWorld.elements, L = c.lens ?? .05, dx = Math.cos(a1) * r1 * L, dy = Math.sin(a1) * r1 * L, dist = cam.position.distanceTo(c.look), fd = V3().subVectors(f, cam.position).dot(V3(-e[8], -e[9], -e[10])) || dist;
    cam.position.add(V3(e[0], e[1], e[2]).multiplyScalar(dx)).add(V3(e[4], e[5], e[6]).multiplyScalar(dy)); cam.updateMatrixWorld();
    // Off-axis shift keeps the plane of focus still while the lens moves.
    const vh = 2 * Math.tan(cam.fov * Math.PI / 360) * fd / H; cam.aspect = W / H; cam.setViewOffset(W, H, -dx / vh + h(11) - .5, dy / vh + h(13) - .5, W, H);
    const k = st.keyFrom.clone(), sx = V3(0, 1, 0).cross(k).normalize(), sy = k.clone().cross(sx).normalize(); st.k.position.copy(st.aim).add(k.multiplyScalar(1.6)).add(sx.multiplyScalar(Math.cos(a2) * r2 * st.keySize)).add(sy.multiplyScalar(Math.sin(a2) * r2 * st.keySize)); st.k.target.position.copy(st.aim);
    st.d.position.copy(st.aim).add(V3(Math.cos(a3) * r3, Math.sqrt(1 - r3 * r3 * .96), Math.sin(a3) * r3 * .9 + .25).multiplyScalar(17)); st.d.target.position.copy(st.aim);
    R.setRenderTarget(RT); R.setClearColor(0, 0); R.clear(); R.render(st.s, cam); R.setRenderTarget(ACC); R.autoClear = false; quad.material = add; R.render(quad, qcam); R.autoClear = true;
  }
  fin.uniforms.k.value = 1 / n; fin.uniforms.e.value = ex; quad.material = fin; R.setRenderTarget(null); R.clear(); R.render(quad, qcam); shot.last = cam; return R.domElement;
}
/** Where a 3D point lands on screen at time t. */
export function project(film, t, v) { const { cam: c } = film.pose(t), m = project.c ??= new THREE.PerspectiveCamera(); m.fov = c.fov ?? 26; m.aspect = film.W / film.H; m.near = .3; m.far = 90; m.updateProjectionMatrix(); m.position.copy(c.pos); m.up.set(Math.sin(c.roll || 0), Math.cos(c.roll || 0), 0); m.lookAt(c.look); m.updateMatrixWorld(); const q = v.clone().project(m); return [(q.x + 1) / 2 * film.W, (1 - q.y) / 2 * film.H]; }

/* ---------- materials ---------- */
/** Noise baked once into a tiling volume: r is smooth value noise (32 cells), g is distance to the nearest pore (16 cells). */
let vol; const noise3 = () => { if (vol) return vol; const N = 96, d = new Uint8Array(N ** 3 * 2), hs = (x, y, z, k) => { const q = Math.sin((x * 127.1 + y * 311.7 + z * 74.7) + k * 53.3) * 43758.5453; return q - Math.floor(q); }, w = (a, m) => ((a % m) + m) % m, V = new Float32Array(32 ** 3), P = new Float32Array(16 ** 3 * 3); for (let z = 0; z < 32; z++) for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) V[x + 32 * (y + 32 * z)] = hs(x, y, z, 1); for (let z = 0; z < 16; z++) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) for (let k = 0; k < 3; k++) P[(x + 16 * (y + 16 * z)) * 3 + k] = hs(x, y, z, k + 2);
  const s = f => f * f * (3 - 2 * f); for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o += 2) { const a = x / 3, b = y / 3, c = z / 3, i = a | 0, j = b | 0, k = c | 0, fx = s(a - i), fy = s(b - j), fz = s(c - k); let v = 0; for (let q = 0; q < 8; q++) { const X = q & 1, Y = q >> 1 & 1, Z = q >> 2; v += V[w(i + X, 32) + 32 * (w(j + Y, 32) + 32 * w(k + Z, 32))] * (X ? fx : 1 - fx) * (Y ? fy : 1 - fy) * (Z ? fz : 1 - fz); } d[o] = v * 255;
    const e = x / 6, f = y / 6, g = z / 6, l = e | 0, m = f | 0, n = g | 0; let D = 9; for (let Z = -1; Z < 2; Z++) for (let Y = -1; Y < 2; Y++) for (let X = -1; X < 2; X++) { const t = (w(l + X, 16) + 16 * (w(m + Y, 16) + 16 * w(n + Z, 16))) * 3, dx = l + X + P[t] - e, dy = m + Y + P[t + 1] - f, dz = n + Z + P[t + 2] - g; D = Math.min(D, dx * dx + dy * dy + dz * dz); } d[o + 1] = Math.min(255, Math.sqrt(D) / 1.2 * 255); }
  vol = new THREE.Data3DTexture(d, N, N, N); Object.assign(vol, { format: THREE.RGFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, unpackAlignment: 1, needsUpdate: true }); return vol; };
const NOISE = `uniform highp sampler3D nT;float n3(vec3 x){return texture(nT,x/32.).r;}float cell(vec3 x){return texture(nT,x/16.).g*1.2;}
vec3 bump(vec3 n,vec3 vp,float h){vec3 a=dFdx(vp),b=dFdy(vp),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}`;
const patch = (m, uni, { head = '', color = '', normal = '', emis = '', vert = '' }) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, uni, { nT: { value: noise3() } }); s.vertexShader = 'varying vec3 oP,wP;\n' + (vert ? head : '') + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\noP=position;wP=(modelMatrix*vec4(position,1.)).xyz;${vert}`); s.fragmentShader = 'varying vec3 oP,wP;\n' + head + NOISE + '\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + color).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normal).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + emis); }; m.customProgramCacheKey = () => head + color + normal + emis + vert; m.u = uni; return m; };
const c3 = c => new THREE.Color(c);
/** Enamel: warmer near the gum, cooler and clearer at the biting edge, with a little light inside. `rooty` adds the yellower root below y=0. */
export const enamel = ({ c = '#fbf6ea', neck = '#f1dcb4', tip = '#eef2f6', lo = -.2, hi = 1.15, rooty = 0, glow = .10, ...o } = {}) => patch(new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .24, clearcoat: 1, clearcoatRoughness: .05, ior: 1.6, ...o }), { cA: { value: c3(c) }, cN: { value: c3(neck) }, cT: { value: c3(tip) }, cR: { value: c3('#e3c691') }, lh: { value: new THREE.Vector2(lo, hi) }, ry: { value: rooty }, gl: { value: glow }, fx: { value: -99 }, cB: { value: c3(c) }, cNB: { value: c3(neck) } }, {
  head: 'uniform vec3 cA,cN,cT,cR,cB,cNB;uniform vec2 lh;uniform float ry,gl,fx;\n',
  color: `float ek=clamp((oP.y-lh.x)/(lh.y-lh.x),0.,1.);float hk=smoothstep(-.3,.3,fx-wP.x);vec3 ca=mix(cA,cB,hk),cn=mix(cN,cNB,hk);vec3 ec=mix(cn,ca,smoothstep(0.,.42,ek));ec=mix(ec,ec*cT*1.04,smoothstep(.72,1.,ek)*.55);ec*=1.-.035*n3(oP*vec3(9.,2.2,9.));if(ry>.5){float rk=smoothstep(.12,-.12,oP.y+.05*n3(oP*3.));ec=mix(ec,cR*(1.-.10*n3(oP*vec3(5.,1.5,5.))),rk);}diffuseColor.rgb=ec;`,
  emis: 'totalEmissiveRadiance+=ec*gl*(.55+.45*ek)+vec3(1.,.98,.93)*exp(-pow((fx-wP.x)*3.2,2.))*.55*step(-90.,fx)*step(fx,90.);',
  normal: 'normal=bump(normal,-vViewPosition,.006*n3(oP*vec3(3.,11.,3.)));' });
/** Gum: wet, slightly stippled, red light in the thin parts. fx is a healing front that travels along x. */
export const gum = ({ c = '#ee8f8b', sick = '#c81f3a', deep = '#c4545c', bumpy = 1, sk = 0, ...o } = {}) => patch(new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .34, clearcoat: .8, clearcoatRoughness: .16, side: 2, ...o }), { gA: { value: c3(c) }, gB: { value: c3(sick) }, gD: { value: c3(deep) }, fx: { value: 99 }, sw: { value: 0 }, bp: { value: bumpy }, sk: { value: sk }, gT: { value: 9 } }, {
  head: 'uniform vec3 gA,gB,gD;uniform float fx,sw,bp,sk,gT;\n', vert: 'float hv=1.-smoothstep(-.45,.45,fx-wP.x);transformed+=normal*sw*hv*smoothstep(1.1,.0,position.y);',
  color: 'float hk=smoothstep(-.4,.4,fx-wP.x);vec3 gc=mix(gA,gD,(1.-smoothstep(-.6,.35,oP.y))*.32*(1.-sk));gc*=.96+.08*n3(oP*2.3);gc=mix(gB*(.9+.25*n3(oP*5.)),gc,hk);diffuseColor.rgb=gc;',
  emis: 'totalEmissiveRadiance+=gc*vec3(.16,.05,.05)+vec3(.35,1.,.9)*exp(-pow((fx-wP.x)*3.4,2.))*1.1*step(-90.,fx)*step(fx,90.);',
  normal: 'normal=bump(normal,-vViewPosition,bp*(.004*n3(oP*15.)+.010*n3(oP*5.)));' });
/** Spongy bone on the cut face, smooth on the outside. */
export const bone = (o = {}) => patch(new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .72, clearcoat: .12, clearcoatRoughness: .5, ...o }), { bC: { value: c3('#f4dfb8') }, bP: { value: c3('#b98a55') } }, {
  head: 'uniform vec3 bC,bP;\n', color: 'vec3 bq=oP*vec3(4.2,4.2,4.2);float cl=cell(bq+.5*n3(oP*3.));float cl2=cell(bq*2.1+9.);float pore=smoothstep(.42,.20,cl)*.9+smoothstep(.36,.18,cl2)*.45;pore*=smoothstep(-.98,-1.35,oP.y)*(1.-.5*smoothstep(-2.8,-3.1,oP.y));pore=clamp(pore,0.,1.);diffuseColor.rgb=mix(bC*(.95+.09*n3(oP*4.)),bP,pore*.72);',
  normal: 'normal=bump(normal,-vViewPosition,-.022*pore+.01*n3(oP*14.));' });
export const titanium = (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#c3c8d0', metalness: 1, roughness: .27, clearcoat: .3, clearcoatRoughness: .2, ...o });
export const gold = (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#e9b75f', metalness: 1, roughness: .22, ...o });
/** Gives a metal brighter reflections than the rest of the set. */
export const shine = (st, k, ...ms) => ms.forEach(m => { m.envMap = m.iridescence ? st.s.environment : st.metal; m.envMapIntensity = k; });
export const mesh = (g, m, shadow = true) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = shadow; return q; };
export const group = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };

/** Upper arch: 14 teeth in a sculpted gum. */
export async function arch({ shade = {}, gumO = {} } = {}) {
  const G = await load2('incisor', 'lateral', 'canine', 'premolar', 'molarcrown', 'encia'), place = await (await fetch('/films/v2/geo/arcada.json')).json(), mat = enamel(shade), g = gum(gumO), rig = new THREE.Group(), teeth = place.map(p => { const m = mesh(G[p.k], mat), h = group(m); m.rotation.z = Math.PI; m.scale.set(...p.s); h.position.set(p.x, p.y, p.z); h.rotation.y = p.ry; rig.add(h); return { h, ...p }; }); rig.add(mesh(G.encia, g)); return { rig, teeth, mat, gum: g };
}
