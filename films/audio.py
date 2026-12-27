"""Soundtrack for the films, synthesised from scratch: groove, keys, and a sound for every cue on screen.
usage: audio.py info.json out.wav"""
import json, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000
info = json.load(open(sys.argv[1])); D = info['dur']; N = int(SR * D); rng = np.random.default_rng(7)
BPM = 120; B = 60 / BPM
dry, wet, sfx, sfxw = (np.zeros((N + SR * 4, 2)) for _ in range(4))
T = lambda d: np.arange(int(SR * d)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, k, f, o=2: sosfilt(butter(o, f, k, fs=SR, output='sos'), x, axis=0)
noise = lambda d: rng.standard_normal(int(SR * d))
fade = lambda x, a=.002, r=.01: x * np.minimum(1, np.arange(len(x)) / (a * SR)) * np.minimum(1, np.arange(len(x))[::-1] / (r * SR))
def put(bus, t, x, g=1., pan=0.):
    i = int(t * SR)
    if i < 0 or i >= len(bus): return
    if x.ndim == 1: a = (pan + 1) * np.pi / 4; x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
    n = min(len(x), len(bus) - i); bus[i:i + n] += x[:n] * g
def sweep(x, f0, f1, q=1.4, shape=None):
    """Band-pass whose centre moves from f0 to f1 (state-variable filter)."""
    n = len(x); k = np.linspace(0, 1, n) if shape is None else shape; f = f0 * (f1 / f0) ** k; g = np.tan(np.pi * np.minimum(f, 18000) / SR); r = 1 / q; lo = ba = 0.; out = np.empty(n); gl = g.tolist(); xl = x.tolist()
    for i in range(n):
        G = gl[i]; h = (xl[i] - (r + G) * ba - lo) / (1 + G * (G + r)); bp = G * h + ba; ba = G * h + bp; lp = G * bp + lo; lo = G * bp + lp; out[i] = bp
    return out
# ---------- instruments ----------
def kick():
    t = T(.34); f = 47 + 95 * np.exp(-t * 38) + 240 * np.exp(-t * 260); return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) * 1.7) * .9
def clap():
    t = T(.22); n = filt(noise(.22), 'band', [900, 6500]); e = sum(np.where(t >= d, np.exp(-(t - d) * (160 if i < 2 else 22)), 0) for i, d in enumerate((0, .011, .023))); return n * e * .5
def hat(op=False): d = .2 if op else .05; return filt(noise(d), 'high', 7800) * np.exp(-T(d) * (18 if op else 85)) * .32
def bass(m, d):
    t = T(d); p = 2 * np.pi * hz(m) * t; x = np.sin(p) + .42 * np.sin(2 * p) * np.exp(-t * 7) + .22 * np.sin(3 * p) * np.exp(-t * 14); return fade(np.tanh(x * 1.3) * np.exp(-t * 1.6), .004, .04) * .55
def ep(m, d, v=1.):
    """Electric piano: two-operator FM plus a tine, gently detuned left and right."""
    t = T(d); f = hz(m); o = []
    for c in (-.0016, .0016):
        w = 2 * np.pi * f * (1 + c) * t; o.append((np.sin(w + 1.5 * v * np.exp(-t * 4.5) * np.sin(w)) + .16 * v * np.sin(14 * w) * np.exp(-t * 26)) * np.exp(-t * 2.1))
    return np.stack([fade(q, .002, .06) for q in o], 1) * .2 * v
def bell(m, d=1.2, v=1.): t = T(d); w = 2 * np.pi * hz(m) * t; return fade((np.sin(w) * np.exp(-t * 4) + .45 * np.sin(2.76 * w) * np.exp(-t * 8) + .2 * np.sin(5.4 * w) * np.exp(-t * 15)), .001, .05) * .3 * v
def pluck(m, d=.3, v=1.): t = T(d); w = 2 * np.pi * hz(m) * t; return fade((np.sin(w) + .35 * np.sin(2 * w) * np.exp(-t * 20) + .12 * np.sin(4 * w) * np.exp(-t * 40)) * np.exp(-t * 17), .001, .02) * .34 * v
# ---------- music ----------
PROG = {  # root offsets and chords per bar (midi), style, scale for the melodic cues
 'marca': ([(41, [60, 64, 67, 69]), (43, [59, 62, 65, 69]), (40, [59, 62, 67, 71]), (45, [60, 64, 67, 71])], 'house'),
 'estetica': ([(46, [62, 65, 69, 72]), (43, [58, 62, 65, 69]), (48, [58, 64, 67, 70]), (41, [60, 64, 67, 69])], 'light'),
 'rehabilitacion': ([(45, [60, 64, 67, 71]), (41, [60, 64, 67, 69]), (48, [59, 64, 67, 71]), (43, [59, 62, 67, 69])], 'house'),
 'implantes': ([(38, [60, 62, 65, 69]), (43, [59, 62, 65, 69]), (36, [59, 64, 67, 71]), (41, [60, 64, 67, 69])], 'deep'),
 'endodoncia': ([(40, [59, 62, 66, 67]), (36, [59, 64, 66, 67]), (43, [59, 62, 66, 69]), (38, [57, 62, 66, 69])], 'half'),
 'periodoncia': ([(43, [59, 62, 66, 69]), (40, [59, 62, 66, 67]), (36, [59, 62, 64, 67]), (38, [60, 62, 66, 69])], 'light'),
 'cirugia': ([(36, [58, 63, 67, 70]), (44, [60, 63, 67, 72]), (39, [58, 62, 67, 70]), (46, [58, 62, 65, 68])], 'house'),
}
prog, style = PROG[info['music']['prog']]; gaps = info['music']['gaps']; END = info['music']['end']
quiet = lambda t: any(a - .01 <= t < b - .01 for a, b in gaps) or t >= END - .01
duck = np.ones(len(dry)); K = kick()
def dk(t):
    i = int(t * SR); e = 1 - .62 * np.exp(-T(.3) * 13); n = min(len(e), len(duck) - i)
    if n > 0: duck[i:i + n] = np.minimum(duck[i:i + n], e[:n])
drums = np.zeros_like(dry); swing = .018
for b16 in range(int(D / (B / 4))):
    t = b16 * B / 4 + (swing if b16 % 2 else 0); beat, sub = divmod(b16, 4)
    if quiet(t): continue
    four = style != 'half'
    if sub == 0 and (four or beat % 4 in (0,)): put(drums, t, K, .82); dk(t)
    if style == 'half' and b16 % 16 == 10: put(drums, t, K, .7); dk(t)
    if sub == 0 and ((four and beat % 2) or (not four and beat % 4 == 2)): put(drums, t, clap(), .42 if style != 'light' else .34); put(wet, t, clap(), .12)
    if sub == 2: put(drums, t, hat(style in ('house', 'deep')), .36, .18)
    if sub in (1, 3) or style == 'light': put(drums, t, hat(), .2 + .12 * rng.random(), -.25)
keys = np.zeros_like(dry); lowb = np.zeros_like(dry)
for bar in range(int(np.ceil(D / (4 * B)))):
    r, ch = prog[bar % 4]; t0 = bar * 4 * B
    if t0 >= END: break
    for p, d in {'house': [(0, .9), (1.5, .5), (3, .8)], 'light': [(0, 1.6), (2.5, 1.2)], 'deep': [(.5, .5), (2, .5), (3.25, .6)], 'half': [(0, 2.6), (2.75, 1.)]}[style]:
        t = t0 + p * B
        if t < END - .01 and not (quiet(t) and p): [put(keys, t + i * .006, ep(m, d * B + .5, .85 + .15 * rng.random()), 1.9, 0) for i, m in enumerate(ch)]
    for p, d, o in {'house': [(0, .7, 0), (.75, .3, 12), (1.5, .6, 0), (2.5, .4, 0), (3.25, .3, 12)], 'light': [(0, 1.3, 0), (2.5, 1., 0)], 'deep': [(0, .4, 0), (.75, .3, 0), (1.5, .3, 12), (2.25, .5, 0), (3.5, .3, 7)], 'half': [(0, 1.6, 0), (2.5, 1., 0)]}[style]:
        t = t0 + p * B
        if not quiet(t): put(lowb, t, bass(r, d * B + .06) if o == 0 else bass(r + o, d * B), .8)
    for i in range(8):  # sparkling top line from the chord tones
        t = t0 + (i * .5 + .25) * B
        if not quiet(t) and rng.random() < .62: put(keys, t, pluck(ch[(i * 3 + bar) % 4] + 12, .3, .5), 1.1, .5 * np.sin(i * 2.1)); put(wet, t, pluck(ch[(i * 3 + bar) % 4] + 12, .3, .5), .3)
fr, fch = prog[0]
[put(keys, END + i * .018, ep(m, D - END + 1.5, 1.05), 1.7) for i, m in enumerate(fch + [fch[0] + 12])]; put(lowb, END, bass(fr, min(1.6, D - END + .4)), .9); put(drums, END, K, .85)
keys = filt(keys, 'high', 170); pad = filt(rng.standard_normal((len(dry), 2)), 'band', [350, 2600]) * .004
# ---------- one sound per cue ----------
penta = [m for o in (72, 84) for m in sorted({(c - 60) % 12 + o for c in fch})]
def whoosh(d, up=1):
    n = int(SR * d); k = np.linspace(0, 1, n); e = np.sin(np.pi * k ** .75) ** 2.2; x = sweep(noise(d)[:n], 280, 5200, 1.1, np.sin(np.pi * k ** .8) ** 1.3) + .5 * filt(noise(d)[:n], 'low', 380); p = np.linspace(-.7, .7, n); return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], 1) * e[:, None] * .23
def cue(t, k, a=0):
    if k == 'whoosh': d = a * 1.15; put(sfx, t - d * .12, whoosh(d), .95); put(sfxw, t, whoosh(d), .25)
    elif k == 'pops':
        for i in range(int(a)): put(sfx, t + .05 + i * .045, pluck(penta[(i * 2 + i // 3) % len(penta)], .16, 1), .34, np.interp(i, [0, max(1, a - 1)], [-.45, .45])); put(sfxw, t + .05 + i * .045, pluck(penta[i % len(penta)], .16, 1), .1)
    elif k == 'draw': x = sweep(noise(.36), 1500, 6800, 2.2) * np.sin(np.pi * np.linspace(0, 1, int(SR * .36))) ** 1.5; put(sfx, t, x, .26)
    elif k == 'click':
        for dt, g in ((0, 1), (.055, .6)): put(sfx, t + dt, fade(filt(noise(.014), 'band', [1800, 7000]), .0004, .01) * 1.1 + pluck(88, .014, 1.2), .9 * g)
    elif k == 'press': x = T(.09); put(sfx, t, np.sin(2 * np.pi * (180 - 700 * x) * x) * np.exp(-x * 45), .75); cue(t, 'click')
    elif k == 'riser': n = int(SR * a); q = np.linspace(0, 1, n); put(sfx, t, (sweep(noise(a)[:n], 300, 9000, 1.6) * .8 + .25 * np.sin(2 * np.pi * np.cumsum(180 * 5 ** q) / SR)) * q ** 2, .42)
    elif k == 'boom': x = T(1.1); s = np.tanh(np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-x * 16)) / SR) * 1.6) * np.exp(-x * 4.2); put(sfx, t, fade(s, .001, .1), .72); put(sfxw, t, filt(noise(.5), 'low', 3200) * np.exp(-T(.5) * 13), .28)
    elif k == 'ding':
        for i, m in enumerate((fch[0] + 24, fch[2] + 24)): put(sfx, t + i * .09, bell(m, 1.3), .62, -.2 + .4 * i); put(sfxw, t + i * .09, bell(m, 1.3), .5)
    elif k == 'tick': m = penta[0] + [0, 2, 4, 7, 9][int(a) % 5] + 12 * min(2, int(a) // 12) - 0; put(sfx, t, pluck(m, .11, 1), .32, .5 * np.sin(a)); put(sfxw, t, pluck(m, .11, 1), .12)
    elif k == 'slide': x = whoosh(.42); put(sfx, t, x, .4); put(sfx, t + .34, pluck(60, .1, 1), .35)
    elif k == 'clack':
        x = T(.16); s = sum(g * np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, g, d in ((1180, .6, 42), (2310, .5, 60), (3720, .3, 90), (240, .8, 34))); put(sfx, t, s + fade(filt(noise(.16), 'high', 3000), .0004) * np.exp(-x * 190) * .5, .62); put(sfxw, t, s, .22)
    elif k == 'ratchet': x = T(.07); put(sfx, t, (np.sin(2 * np.pi * (900 + a * 70) * x) * .5 + filt(noise(.07), 'band', [2200, 7500])) * np.exp(-x * 95), .5, .3 * (-1) ** int(a))
    elif k == 'heart':
        for dt, g in ((0, 1), (.15, .7)): x = T(.16); put(sfx, t + dt, np.sin(2 * np.pi * np.cumsum(44 + 40 * np.exp(-x * 40)) / SR) * np.exp(-x * 20), .75 * g)
    elif k == 'suck': n = int(SR * a); q = np.linspace(0, 1, n); put(sfx, t, sweep(noise(a)[:n], 3800, 500, 3.2) * np.sin(np.pi * q) ** .7 * (1 + .5 * np.sin(2 * np.pi * 23 * q * a)), .42)
    elif k == 'fill':
        n = int(SR * a); q = np.linspace(0, 1, n); put(sfx, t, sweep(noise(a)[:n], 350, 3000, 2.6) * np.sin(np.pi * q ** 1.2) ** .8, .3)
        for i in range(16): u = i / 15; put(sfx, t + u * a * .95, pluck(penta[i % len(penta)] - 12 + 12 * int(u * 2), .13, 1), .3, np.sin(i * 1.7) * .6); put(sfxw, t + u * a * .95, pluck(penta[i % len(penta)], .13, 1), .12)
    elif k == 'glide': n = int(SR * a); q = np.linspace(0, 1, n); put(sfx, t, sweep(noise(a)[:n], 700, 2600, 2) * np.sin(np.pi * q), .22)
    elif k == 'shimmer':
        for i in range(9): put(sfx, t + i * .055, bell(penta[(i * 2) % len(penta)] + 12, .8, .7), .26, np.sin(i * 2.4) * .7); put(sfxw, t + i * .055, bell(penta[(i * 2) % len(penta)] + 12, .8), .3)
    elif k == 'rattle': x = T(.06); put(sfx, t, (np.sin(2 * np.pi * (1500 + 260 * (a % 3)) * x) + .5 * np.sin(2 * np.pi * 2700 * x)) * np.exp(-x * 90), .3, .4 * (-1) ** int(a))
    elif k == 'thud': x = T(.2); put(sfx, t, np.sin(2 * np.pi * np.cumsum(70 + 80 * np.exp(-x * 40)) / SR) * np.exp(-x * 20), .7); cue(t, 'rattle', 1)
    elif k == 'pop': x = T(.13); put(sfx, t, np.sin(2 * np.pi * np.cumsum(260 + 5200 * x) / SR) * np.exp(-x * 26), .8); put(sfxw, t, np.sin(2 * np.pi * np.cumsum(260 + 5200 * x) / SR) * np.exp(-x * 26), .25)
    elif k == 'paper':
        for i in range(26): d = .02 + .03 * rng.random(); put(sfx, t + rng.random() ** 1.6 * 1.3, fade(filt(noise(d), 'band', [2500, 9000]), .003, d * .6), .16 * (1 - i / 40), rng.uniform(-.9, .9))
for c in info['cues']: cue(*c)
# ---------- space and mix ----------
x = T(1.5); ir = np.stack([filt(noise(1.5), 'band', [260, 7500]) * np.exp(-x * 5.2) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0)); rev = lambda s: np.stack([fftconvolve(s[:, c], ir[:, c])[:len(s)] for c in (0, 1)], 1)
d = duck[:, None]; mus = drums * .92 + lowb * .62 * d + (keys * .95 + pad) * (d * .55 + .45) + rev(keys * .16 + wet * .5) * d
out = (mus * .8 + sfx * .78 + rev(sfxw * .8) * .9)[:N]
out = filt(out, 'high', 26); out -= .32 * filt(out, 'high', 3800); out += .28 * filt(out, 'low', 60); out = np.tanh(out / np.percentile(np.abs(out), 99.7) * .82); out *= np.minimum(1, np.arange(N)[::-1] / (.22 * SR))[:, None]; out *= np.minimum(1, np.arange(N) / (.004 * SR))[:, None]
import wave
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out / np.abs(out).max() * .9, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
