#!/usr/bin/env python3
"""Turns raw screenshots into the board's pictures: shots.py <folder with n_*.png and r_*.png>. Needs Pillow."""
import sys, pathlib; from PIL import Image
S = pathlib.Path(sys.argv[1]); O = pathlib.Path(__file__).resolve().parent.parent / 'mockups/partes/shots'
PICK = {'antes-y-despues': 0, 'cita': 1, 'dolor': 1, 'implante': 3, 'primera-visita': 1, 'doctores': 0, 'caso': 0}
for f in S.glob('n_*.png'):
    n = f.stem[2:]; m = n.endswith('-m'); b = n[:-2] if m else n; i = Image.open(f).convert('RGB').resize((780, 1688) if m else (1440, 900), 3)
    i.save(O / (f'home{"-m" * m}.webp' if b == 'home' else f'{b}-now{"-m" * m}.webp'), quality=80, method=6)
for n in ('menu', 'tratamientos', 'antes-y-despues', 'caso', 'implante', 'doctores', 'primera-visita', 'dolor', 'cita', 'pie'):
    f = S / f'r_{n}_{PICK.get(n, 0)}.png'
    if f.exists(): Image.open(f).convert('RGB').resize((1200, 750), 3).save(O / f'{n}.webp', quality=80, method=6)
