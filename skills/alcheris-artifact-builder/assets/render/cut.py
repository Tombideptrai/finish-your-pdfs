"""Cuts the parts out of the pictures.  python cut.py <outdir from render.mjs> <artdir> [--quality 88] [--no-shadow truck,carton]
Needs Pillow and numpy. Writes base.webp (the scene without the parts), parts.webp (one see-through sheet), parts.json and check.png.
On the sheet: o_<part> is the thing, s_<part> is the shadow it throws. States with the same outline share one shadow; a state with another outline gets its own, s_<part>.<state>.
Leave the shadow out (--no-shadow) for anything that moves over different surfaces, and draw a soft one live."""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
src, art = sys.argv[1], sys.argv[2]; q = int(sys.argv[sys.argv.index('--quality') + 1]) if '--quality' in sys.argv else 88
os.makedirs(art, exist_ok=True); info = json.load(open(f'{src}/scene.json'))
load = lambda p: np.asarray(Image.open(f'{src}/{p}.jpg').convert('RGB')).astype(np.float32) / 255
# undo the renderer's contrast curve and screen gamma, so a mask says how much of a pixel the part covers
x = np.linspace(0, 1, 4096); srgb = np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055); curve = srgb + (srgb ** 2 * (3 - 2 * srgb) - srgb) * .42
mask = lambda n: np.clip((np.interp(load('m_' + n).mean(2), curve, x) - .012) / .97, 0, 1)
soft = lambda a, r: np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
base = load('base'); bits = {}; bare = sys.argv[sys.argv.index('--no-shadow') + 1].split(',') if '--no-shadow' in sys.argv else []
def add(name, rgb, a):
    ys, xs = np.where(a > .02)
    if not len(xs): return print('nothing visible:', name)
    b = (max(0, xs.min() - 1), max(0, ys.min() - 1), xs.max() + 2, ys.max() + 2)
    bits[name] = (Image.fromarray((np.dstack([np.clip(rgb, 0, 1), a])[b[1]:b[3], b[0]:b[2]] * 255 + .5).astype(np.uint8)), int(b[0]), int(b[1]))
still = np.zeros(base.shape[:2], np.float32)
for n in info['fixed']: m = mask(n); still = np.maximum(still, m); add('o_' + n, base, m)
seen = {}
for n in info['parts']:
    f, m, one = load('f_' + n), mask(n), n.split('.')[0]
    edge = max(m[0].max(), m[-1].max(), m[:, 0].max(), m[:, -1].max())
    if edge > .5: print('CUT OFF by the edge of the picture:', n)
    same = one in seen and np.minimum(m, seen[one]).sum() / np.maximum(m, seen[one]).sum() > .97
    if one not in bare and not same:
        key = 's_' + (n if one in seen else one); seen.setdefault(one, m); near = soft((soft((m > .02) * 1., 60) > .004) * 1., 6)
        dark = np.clip(1 - f.mean(2) / np.maximum(base.mean(2), .02), 0, .8) * near; dark = soft(np.where(dark < .015, 0, dark), 1)
        add(key, np.zeros_like(f), np.where(m > .5, 0, dark) * (1 - still))
    add('o_' + n, f, m)
xx = yy = row = 0; at = {}; P = 3; SW = max([1600] + [b[0].width for b in bits.values()])
for n in sorted(bits, key=lambda n: -bits[n][0].height):
    im, bx, by = bits[n]
    if xx + im.width > SW: xx, yy, row = 0, yy + row + P, 0
    at[n] = [xx, yy, im.width, im.height, bx, by]; row = max(row, im.height); xx += im.width + P
sheet = Image.new('RGBA', (SW, max(1, yy + row)), (0, 0, 0, 0))
for n, r in at.items(): sheet.paste(bits[n][0], (r[0], r[1]))
sheet.save(f'{art}/parts.webp', quality=q, method=6, alpha_quality=92); Image.open(f'{src}/base.jpg').save(f'{art}/base.webp', quality=q, method=6)
json.dump({'view': info['view'], 'bits': at}, open(f'{art}/parts.json', 'w'), separators=(',', ':'))
c = Image.open(f'{src}/base.jpg').convert('RGBA')
first = [n for i, n in enumerate(info['parts']) if n.split('.')[0] not in [m.split('.')[0] for m in info['parts'][:i]]]
for n in first:
    for k in ('s_' + n.split('.')[0], 'o_' + n):
        if k in bits: c.alpha_composite(bits[k][0], bits[k][1:])
c.convert('RGB').save(f'{art}/check.png'); print({f: f'{os.path.getsize(os.path.join(art, f)) // 1024} KB' for f in ('base.webp', 'parts.webp', 'parts.json')}, 'parts:', sorted(at))
