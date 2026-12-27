"""Sculpts the 3D dental models as signed-distance fields and exports compact meshes.

Usage: python make_geometry.py <font.ttf> <out_dir>      (needs numpy, scikit-image, scipy, pillow)
Each model becomes an ES module exporting base64 int16 positions, int8 normals and uint32 indices.
"""
import sys, base64
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
from PIL import Image, ImageDraw, ImageFont

FONT, OUT = sys.argv[1], sys.argv[2]

def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)

def ellipsoid(x, y, z, c, r):
    q = np.sqrt(((x-c[0])/r[0])**2 + ((y-c[1])/r[1])**2 + ((z-c[2])/r[2])**2)
    return (q - 1) * min(r)

def loft(x, y, z, ys, xs, zs, n, k=.06):
    """Superellipse column whose half-widths follow a profile along y."""
    hx, hz = np.interp(y, ys, xs), np.interp(y, ys, zs)
    q = (np.abs(x/hx)**n + np.abs(z/hz)**n) ** (1/n)
    side = (q - 1) * np.minimum(hx, hz)
    return smax(side, smax(y - ys[-1], ys[0] - y, k), k)

def smooth(ys, vs, m=60):
    t = np.linspace(ys[0], ys[-1], m)
    from scipy.interpolate import PchipInterpolator
    return t, PchipInterpolator(ys, vs)(t)

def prof(ys, xs, zs):
    t, a = smooth(ys, xs); _, b = smooth(ys, zs); return t, a, b

def root(x, y, z, a, b, bend, r0, r1, flat=1.25):
    t = np.clip((y - a[1]) / (b[1] - a[1]), 0, 1)
    cx = a[0] + (b[0]-a[0])*t + bend*np.sin(np.pi*t); cz = a[2] + (b[2]-a[2])*t
    r = r0 + (r1-r0)*t**1.15
    r = r * np.sqrt(np.clip(1 - (np.clip(t-.80, 0, 1)/.20)**2, 0, 1))        # rounded apex
    d = np.sqrt((x-cx)**2 + ((z-cz)/flat)**2) - r
    return smax(d, smax(y - a[1], b[1] - y, .12), .1)

def molar_crown(x, y, z, cusp=1.0):
    d = loft(x, y, z, *prof([-.05,.2,.55,.85,1.12],[.80,.96,1.04,.98,.80],[.72,.86,.92,.86,.68]), 2.9, .22)
    for sx, sz, h, r in ((-.46,.42,1.0,.46),(.44,.42,.97,.45),(-.45,-.42,1.04,.47),(.45,-.42,1.0,.44)):
        d = smin(d, ellipsoid(x, y, z, (sx, h, sz), (r, r*.92*cusp, r)), .13)
    d = smax(d, -ellipsoid(x, y, z, (0,1.52,0), (.44,.46,.40)), .16)
    for f in (np.sqrt((z*1.0)**2 + (y-1.30)**2) - .13, np.sqrt((x*1.0+.05*np.sin(4*z))**2 + (y-1.32)**2) - .13):
        d = smax(d, -f, .15)
    # buccal groove
    d = smax(d, -(np.sqrt(x**2 + (np.abs(z)-1.02)**2) - .10 + np.clip(.45-y,0,1)*.5), .16)
    return d

def molar_roots(x, y, z, top=.15):
    a = root(x, y, z, (-.40, top, 0), (-.66,-2.05,0), -.10, .50, .13, 1.45)
    b = root(x, y, z, ( .40, top, 0), ( .60,-1.95,0),  .13, .48, .12, 1.40)
    return smin(a, b, .30)

def grid(b, step):
    ax = [np.arange(lo, hi + step, step) for lo, hi in b]
    return np.meshgrid(*ax, indexing='ij', sparse=False), [a[0] for a in ax]

def export(name, d, org, step):
    d = gaussian_filter(d, .6)
    v, f, _, _ = marching_cubes(d, 0)
    g = np.stack(np.gradient(d), 0)
    n = np.stack([map_coordinates(g[i], v.T, order=1) for i in range(3)], 1)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    p = v * step + np.array(org)
    a, b, c = p[f[:,0]], p[f[:,1]], p[f[:,2]]           # outward winding
    if (np.einsum('ij,ij->i', np.cross(b-a, c-a), n[f[:,0]])).mean() < 0: f = f[:, ::-1]
    s = np.abs(p).max()
    e = lambda q, t: base64.b64encode(q.astype(t).tobytes()).decode()
    open(f'{OUT}/{name}.js', 'w').write(
        f'export default {{s:{s:.5f},p:"{e(np.round(p/s*32767),"<i2")}",n:"{e(np.round(n*127),"i1")}",i:"{e(f, "<u4" if len(p)>65535 else "<u2")}",w:{1 if len(p)>65535 else 0}}};\n')
    print(name, len(p), 'verts', len(f), 'tris')

S = .042
(x,y,z), o = grid(((-1.35,1.35),(-2.35,1.75),(-1.25,1.25)), S)
crown, roots = molar_crown(x,y,z), molar_roots(x,y,z)
export('molar', smin(crown, roots, .16), o, S)

# exploded restoration: prepared root / cast post-and-core / ceramic crown
core = loft(x, y, z, *prof([-.1,.12,.5,.78],[.66,.64,.55,.42],[.58,.56,.47,.34]), 2.6, .12)
pins = np.minimum(*[np.maximum(np.sqrt((x-sx*(.42 - y*.07))**2+z**2) - (.115+.03*np.clip(y+1.2,0,1.2)), np.maximum(y-.2, -1.25-y)) for sx in (-1,1)])
neck = loft(x, y, z, *prof([-.5,-.2,.0],[.86,.83,.80],[.70,.72,.71]), 2.9, .08)
stump = smin(np.maximum(roots, y-.0), neck, .14)
stump = smax(stump, y - .0, .05)
# cut channels only where the root is thick enough, so they never break through the wall
stump = smax(stump, -smax(pins - .035, .02 - np.maximum(y+.42, -roots-.10), .04), .03)
export('root', stump, o, S)
fine=.032
(X,Y,Z), O = grid(((-.85,.85),(-1.4,.95),(-.75,.75)), fine)
core = loft(X, Y, Z, *prof([.02,.2,.5,.78],[.64,.62,.55,.42],[.56,.54,.47,.34]), 2.6, .10)
pins = np.minimum(*[smax(np.sqrt((X-sx*(.42 - Y*.07))**2+Z**2) - (.105+.03*np.clip(Y+1.2,0,1.2)), smax(Y-.2, -1.25-Y,.05),.05) for sx in (-1,1)])
export('post', smin(core, pins, .06), O, fine)
(X,Y,Z), O = grid(((-1.25,1.25),(-.2,1.7),(-1.15,1.15)), .034)
shell = smax(molar_crown(X,Y,Z), .02 - Y, .04)
cav = loft(X, Y, Z, *prof([-.4,.2,.5,.84],[.70,.67,.60,.46],[.62,.59,.52,.38]), 2.6, .12)
export('crown', smax(shell, -cav, .03), O, .034)

# arch teeth: crown only, y = 0 at the gum, facial side = +z
def incisor(x,y,z,w):
    t=(y/1.15)
    hx=np.interp(t,*smooth([-.35,0,.35,.75,1],[w*.66,w*.76,w*.93,w,w*.97])); hz=np.interp(t,*smooth([-.35,0,.3,.7,1],[.36,.40,.36,.20,.085]))
    zc=-.10*t+.05*np.sin(np.pi*np.clip(t,0,1))
    q=(np.abs(x/hx)**2.7+np.abs((z-zc)/hz)**2.2)**(1/2.45)
    edge = y-1.15+.05*(x/w)**4+.012*np.cos(x/w*9)
    d=smax((q-1)*np.minimum(hx,hz), smax(edge,-.35-y,.05),.07)
    return d+.010*np.cos(x/w*6.3)*np.clip(t,0,1)*(z>zc)
def canine(x,y,z):
    t=y/1.2
    hx=np.interp(t,*smooth([-.3,0,.4,.72,1],[.31,.36,.44,.40,.13])); hz=np.interp(t,*smooth([-.3,0,.35,.75,1],[.40,.44,.42,.27,.10]))
    q=(np.abs(x/hx)**2.3+np.abs((z+.06*t)/hz)**2.1)**(1/2.2)
    return smax((q-1)*np.minimum(hx,hz), smax(y-1.2,-.3-y,.1),.09)
def premolar(x,y,z):
    d=loft(x,y,z,*prof([-.3,0,.4,.72,.95],[.34,.38,.46,.44,.33],[.44,.50,.58,.55,.42]),2.5,.16)
    d=smin(d,ellipsoid(x,y,z,(0,.84,.27),(.30,.30,.28)),.10); d=smin(d,ellipsoid(x,y,z,(0,.78,-.27),(.28,.28,.26)),.10)
    return smax(d,-(np.sqrt((z+.02)**2+(y-1.10)**2)-.13),.12)
st=.04
b=((-.75,.75),(-.5,1.4),(-.75,.75))
(X,Y,Z),O=grid(b,st)
export('incisor',incisor(X,Y,Z,.52),O,st); export('lateral',incisor(X,Y*1.07,Z*1.05,.41),O,st)
export('canine',canine(X,Y,Z),O,st); export('premolar',premolar(X,Y,Z),O,st)
(X,Y,Z),O=grid(((-.9,.9),(-.5,1.3),(-.9,.9)),.045)
k=.66; m=smin(molar_crown(X/k,Y/k,Z/k,.9)*k, loft(X,Y,Z,*prof([-.32,0,.2],[.50,.53,.58],[.44,.48,.54]),2.7,.1),.08)
export('molarcrown',m,O,.045)

# inflated lettering
def puffy(name, text, size=108, step=.0306, R=19):
    f=ImageFont.truetype(FONT,size*3); b=f.getbbox(text); pad=24
    im=Image.new('L',(b[2]-b[0]+pad*6,b[3]-b[1]+pad*6)); ImageDraw.Draw(im).text((pad*3-b[0],pad*3-b[1]),text,255,font=f)
    im=im.resize((im.width//3,im.height//3),Image.LANCZOS); a=np.array(im)/255.
    big=np.array(im.resize((im.width*2,im.height*2),Image.BICUBIC))/255.>.5
    dist=(distance_transform_edt(big)-distance_transform_edt(~big))/2; dist=gaussian_filter(dist,1.6)[::2,::2]
    dist=dist+1.2                                           # swell the outline so letters read as inflated
    t=np.clip(dist/R,0,1); h=R*np.sqrt(1-(1-t)**2)*.86
    h=gaussian_filter(h,1.2)
    zz=np.arange(-R,R+1)[None,None,:]
    d=np.abs(zz)-h[:,:,None]; d=np.where(dist[:,:,None]<=0, np.sqrt(np.minimum(dist,0)[:,:,None]**2+zz**2), d)
    d=np.clip(d,-6,6); d=gaussian_filter(d,1.3)
    d=d[::-1].transpose(1,0,2)[::2,::2,::2]
    export(name,d,(-d.shape[0]*step, -d.shape[1]*step, -d.shape[2]*step),step*2)
puffy('sonrie','Sonríe'); puffy('fuerte','fuerte')
