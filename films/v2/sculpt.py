"""Sculpts the gum and jaw pieces for the second batch of films as signed-distance fields.
usage: python films/v2/sculpt.py      (needs numpy, scipy, scikit-image). Writes films/v2/geo/*.js"""
import base64, json, os, sys, types
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/geo'
src = open(HERE + '/../../tools/make_geometry.py').read(); K = types.ModuleType('k')  # only its shape functions, not its export run
exec('import numpy as np\n' + src[src.index('def smin'):src.index('def grid')], K.__dict__)
smin, smax = K.smin, K.smax

def grid(b, h):
    ax = [np.arange(lo, hi + h, h, dtype=np.float32) for lo, hi in b]; return np.meshgrid(*ax, indexing='ij'), [a[0] for a in ax]
def export(name, d, org, h, blur=.7):
    d = gaussian_filter(d, blur); v, f, _, _ = marching_cubes(d, 0); g = np.stack(np.gradient(d), 0); n = np.stack([map_coordinates(q, v.T, order=1) for q in g], 1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    p = v * h + np.array(org); a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]
    if np.einsum('ij,ij->i', np.cross(b - a, c - a), n[f[:, 0]]).mean() < 0: f = f[:, ::-1]
    s = np.abs(p).max(); e = lambda q, t: base64.b64encode(q.astype(t).tobytes()).decode(); w = len(p) > 65535
    open(f'{OUT}/{name}.js', 'w').write(f'export default {{s:{s:.5f},p:"{e(np.round(p / s * 32767), "<i2")}",n:"{e(np.round(n * 127), "i1")}",i:"{e(f, "<u4" if w else "<u2")}",w:{int(w)}}};\n'); print(name, len(p), len(f))

# ---------- upper arch: 14 teeth on an ellipse, gum with scalloped margin, papillae and root bulges ----------
A, B = 3.9, 4.3
kind = ['incisor', 'lateral', 'canine', 'premolar', 'premolar', 'molarcrown', 'molarcrown']; wid = [1.0, .8, .86, .82, .8, 1.05, 1.0]; nat = [1.04, .82, .88, .92, .92, 1.38, 1.38]
SX = [1.10, 1.12, 1.10, 1.08, 1.08, 1.03, 1.03]; SY = [1.2, 1.2, 1.16, 1.02, .98, .95, .92]; DY = [0, .06, 0, .05, .08, .1, .12]
u = np.linspace(0, 1.65, 9000); px, pz = A * np.sin(u), B * (np.cos(u) - 1); arc = np.concatenate([[0], np.cumsum(np.hypot(np.diff(px), np.diff(pz)))])
place, s = [], 0
for i, w in enumerate(wid):
    sc = s + w / 2; q = np.interp(sc, arc, u); x, z = A * np.sin(q), B * (np.cos(q) - 1); yaw = np.arctan2(A * np.cos(q), B * np.sin(q)); f = w / nat[i] * 1.02
    for sg in (1, -1): place.append(dict(k=kind[i], x=round(float(x * sg), 4), y=DY[i], z=round(float(z), 4), ry=round(float((np.pi / 2 - yaw) * sg), 4), s=[round(f * SX[i], 4), round(f * SY[i], 4), round(f * .94, 4)], i=i, side=sg))
    s += w
json.dump(place, open(f'{OUT}/arcada.json', 'w'))
h = .038; (X, Y, Z), org = grid([(-4.75, 4.75), (-.85, 1.75), (-5.3, .95)], h)
from scipy.spatial import cKDTree
xs, zs = np.abs(X[:, 0, :]), Z[:, 0, :]; dist, ix = cKDTree(np.c_[px, pz]).query(np.c_[xs.ravel(), zs.ravel()]); S = arc[ix].reshape(xs.shape); D = dist.reshape(xs.shape)
edges = np.concatenate([[0], np.cumsum(wid)]); mid = (edges[1:] + edges[:-1]) / 2; j = np.clip(np.searchsorted(edges, S, side='right') - 1, 0, 6); q = np.clip(np.abs(S - mid[j]) / (np.array(wid)[j] / 2), 0, 1.2); dy = np.array(DY)[j]
hi, lo = np.array([.10, .10, .16, .06, .04, .0, .0])[j] + dy, np.array([-.46, -.44, -.40, -.32, -.28, -.24, -.22])[j]
lo = lo * 0 + np.interp(S, edges, [-.50, -.48, -.42, -.36, -.30, -.26, -.24, -.2])
my = hi + (lo - hi) * np.clip(q, 0, 1) ** 2.3
thick = np.interp(S, mid, [.415, .40, .45, .50, .52, .60, .60]); r0 = thick - .13 * np.clip(q, 0, 1) ** 2
Y2 = Y; rise = np.clip((Y2 - my[:, None, :]) / .55, 0, 1); rad = r0[:, None, :] + .11 * rise * (2 - rise) + .05 * np.sin(np.clip(Y2, 0, 1.4) / 1.4 * np.pi)
g = D[:, None, :] - rad; g = smax(g, (my[:, None, :] - Y2) * .8, .09); g = smax(g, Y2 - 1.42, .16); g = smax(g, S[:, None, :] - (edges[-1] + .12), .3)
export('encia', g, org, h, .8)

# ---------- jaw blocks: spongy bone with a gum layer, cut open at the front ----------
def molar_at(X, Y, Z, x, y, rz, ry=0, grow=0.):
    a, b = X - x, Y - y; c, s_ = np.cos(-rz), np.sin(-rz); a, b = a * c - b * s_, a * s_ + b * c; c, s_ = np.cos(-ry), np.sin(-ry); a, zz = a * c + Z * s_, -a * s_ + Z * c
    return smin(K.molar_crown(a, b, zz), K.molar_roots(a, b, zz), .2) - grow
def block(name, x0, x1, teeth, gap, cut, h=.05):
    (X, Y, Z), org = grid([(x0 - .3, x1 + .3), (-3.5, 1.1), (-1.9, .9)], h); r = .34
    def slab(ylo, yhi, zf, zb, rr):  # rounded box
        q = [np.abs(X - (x0 + x1) / 2) - (x1 - x0) / 2 + rr, np.abs(Y - (ylo + yhi) / 2) - (yhi - ylo) / 2 + rr, np.abs(Z - (zf + zb) / 2) - (zf - zb) / 2 + rr]; return np.sqrt(sum(np.maximum(k, 0) ** 2 for k in q)) + np.minimum(np.maximum.reduce(q), 0) - rr
    near = np.min([np.abs(X - t) for t in teeth], 0); top = -.12 + .34 * np.clip(near / 1.05, 0, 1) ** 2 - gap(X)
    wav = .05 * np.sin(X * 2.3) + .04 * np.sin(X * 5.1 + 1) + .05 * np.sin(Z * 3)
    gum = smax(slab(-1.6, 1.0, .30, -1.45, .22), Y - top, .2); gum = smax(gum, -.92 + wav - Y, .04)
    bone = smax(slab(-3.2, 1.0, .20, -1.38, .22), Y + .86 - wav * 1.0, .05)
    c = cut(X, Y, Z); export(name + '-encia', smax(gum, -c, .07), org, h); export(name + '-hueso', smax(bone, -c, .06), org, h)
hole = lambda X, Y, Z: np.sqrt(X ** 2 + Z ** 2) - np.interp(Y, [-2.35, -2.2, -.5, .1, 1], [.0, .40, .585, .6, .66])
block('implante', -3.75, 3.75, (-2.45, 2.45), lambda X: .16 * np.exp(-(X / .75) ** 2), lambda X, Y, Z: smax(hole(X, Y, Z), -2.3 - Y, .06))
J = (2.72, .02, .62)
block('juicio', -5.0, 4.75, (-3.9, -1.75, .4, 3.2), lambda X: -.12 * np.exp(-((X - 3.9) / .7) ** 2), lambda X, Y, Z: smin(molar_at(X, Y, Z, *J, ry=.4, grow=.07), molar_at(X, Y, Z, J[0] - .1, J[1] + 1.1, J[2], ry=.4, grow=.03), .1), .055)
