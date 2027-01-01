"""Paints the face: a picture that is projected from the front. x -.09....09, z 0....24 (chin = 0), metres."""
import numpy as np, random, glob, math
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H, S = 2048, 2731, 2; K = W * S / .18
def px(p): return ((p[0] + .09) * K, (.24 - p[1]) * K)
def curve(P, n=60):
    P = np.array(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for k in range(1, len(Q) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = Q[k - 1:k + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o + [P[-1]])
# the eye opening of her left eye (x, z): half open, outer corner a little higher
EYE_UP = [(.0176, .0950), (.0218, .0989), (.0290, .1019), (.0372, .1023), (.0440, .1001), (.0482, .0978)]
EYE_LOW = [(.0176, .0950), (.0215, .0926), (.0280, .0908), (.0355, .0909), (.0430, .0938), (.0482, .0978)]
def rim(n=64): f = lambda P: (lambda C: C[np.linspace(0, len(C) - 1, n).astype(int)])(curve(P)); return f(EYE_UP), f(EYE_LOW)
def grow(P, d): P = np.array(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; return P + np.c_[-T[:, 1], T[:, 0]] * d
def eyeball(path, n=1024, size=.040):
    """White with fine veins, iris with fibres, pupil. The picture is .040 m wide, the iris sits in the middle."""
    g = np.random.default_rng(5); y, x = np.mgrid[0:n, 0:n]; x = (x + .5) / n * size - size / 2; y = size / 2 - (y + .5) / n * size; d = np.hypot(x, y); a = np.arctan2(y, x); mix = lambda A, B, t: A + (np.array(B, float) - A) * np.clip(t, 0, 1)[..., None]
    im = np.ones((n, n, 3)) * (228, 220, 219); im = mix(im, (205, 150, 145), (d - .0085) / .016)
    I = .00645; f = np.interp((a + math.pi) / math.tau * 720, np.arange(721), np.r_[(q := np.convolve(g.random(720), [.25, .5, .25], 'same')), q[0]]); f2 = np.interp((a + math.pi) / math.tau * 200, np.arange(201), np.r_[(q := g.random(200)), q[0]]); t = d / I
    ir = np.ones((n, n, 3)) * (92, 136, 164); ir = mix(ir, (188, 214, 224), (f - .35) * 1.5 * np.clip(1.25 - t, 0, 1)); ir = mix(ir, (46, 72, 98), (f2 - .55) * 1.4); ir = mix(ir, (196, 160, 104), np.exp(-((t - .43) / .09) ** 2) * (.35 + .5 * f)); ir = mix(ir, (20, 30, 44), (t - .74) / .24); ir = mix(ir, (6, 6, 9), (.40 + .015 * f - t) / .03)
    im = mix(im, (0, 0, 0), 0 * d) + (ir - im) * np.clip((I - d) / .0005 + .5, 0, 1)[..., None]; v = Image.fromarray(im.clip(0, 255).astype('uint8')); D = ImageDraw.Draw(v, 'RGBA'); R = random.Random(9)
    for k in range(34):
        b = R.uniform(0, math.tau); q = R.uniform(.013, .017); L = []
        while q > .0088 + R.random() * .002: L.append(((q * math.cos(b) / size + .5) * n, (.5 - q * math.sin(b) / size) * n)); q -= .0005; b += R.uniform(-.05, .05)
        if len(L) > 1: D.line(L, fill=(190, 70, 70, 70), width=2)
    v.filter(ImageFilter.GaussianBlur(.8)).save(path); return path
FONT = next(iter(glob.glob('/usr/share/fonts/**/*CJK*Bold*', recursive=True) + glob.glob('/usr/share/fonts/**/*CJK*', recursive=True) + glob.glob('/usr/share/fonts/**/ipa*.ttf', recursive=True) + glob.glob('/usr/share/fonts/**/wqy*', recursive=True)), None); assert FONT, 'a Japanese font is needed for the tattoos'
def ink_text(im, text, at, size, color, a=.8, deg=0, scale=None, blur=.00016):
    k = scale or K; f = ImageFont.truetype(FONT, int(size * k)); w = int(size * k * (len(text) + .6)); m = Image.new('L', (w, int(size * k * 1.6)), 0); ImageDraw.Draw(m).text((size * k * .3, size * k * .1), text, font=f, fill=int(255 * a)); m = m.rotate(deg, expand=True, resample=Image.BICUBIC).filter(ImageFilter.GaussianBlur(blur * k))
    p = px(at) if scale is None else at; im.paste(Image.new('RGB', m.size, color), (int(p[0]), int(p[1])), m)
def neck(path, w=2048, h=1536, skin='#f3d3c8'):
    """Neck and chest tattoo: waves in blue and red, open towards the chest, with her name in the middle."""
    im = Image.new('RGB', (w, h), skin); t = Image.new('RGB', (w, h), skin); d = ImageDraw.Draw(t); r = 74
    for row in range(-1, h // (r // 2) + 3):
        for c in range(-1, w // (2 * r) + 2):
            x, y = c * 2 * r + (row % 2) * r, row * r // 2; hot = (row * 7 + c * 3) % 5 < 2
            for q, col in ((r, '#28406e'), (r - 9, '#c8433f' if hot else skin), (r * .62, '#28406e'), (r * .62 - 8, '#e7806f' if hot else '#8fa6c8'), (r * .28, '#28406e')): d.ellipse([x - q, y - q, x + q, y + q], fill=col)
    m = Image.new('L', (w, h), 0); g = ImageDraw.Draw(m); g.polygon([(0, 330), (w * .30, 250), (w * .5, 330), (w * .70, 250), (w, 330), (w, 700), (w * .66, 760), (w * .5, 930), (w * .34, 760), (0, 700)], fill=215); m = m.filter(ImageFilter.GaussianBlur(7)); im.paste(t, (0, 0), m)
    ink_text(im, '善狐', (w * .5 - 205, 985), 170, '#a3243a', .8, 0, 1, 2); im.save(path); return path
LIP_UP = [(-.0184, .0404), (-.0130, .0446), (-.0080, .0476), (-.0038, .0496), (0, .0482), (.0038, .0496), (.0080, .0476), (.0130, .0446), (.0184, .0404)]
LIP_MID = [(-.0184, .0404), (-.0100, .0406), (-.0040, .0400), (0, .0397), (.0040, .0400), (.0100, .0406), (.0184, .0404)]
LIP_LOW = [(-.0184, .0404), (-.0135, .0343), (-.0070, .0306), (0, .0296), (.0070, .0306), (.0135, .0343), (.0184, .0404)]
def mouth(): return np.vstack([curve(LIP_UP, 12), curve(LIP_LOW, 12)[::-1][1:-1]])
def creases(rnd):   # short lines that fan out from the middle of the mouth
    for up in (1, 0):
        for k in range(64): x = -.0165 + .033 * (k + rnd.random() * .8) / 64; top = np.interp(x, *zip(*(LIP_UP if up else LIP_LOW))); mid = np.interp(x, *zip(*LIP_MID)); a, b = (rnd.uniform(0, .2), rnd.uniform(.55, .95)); f = lambda t: (x * (1 + .10 * t), mid + (top - mid) * t); yield f(a), f((a + b) / 2), f(b)
def lip_lines(path):
    im = Image.new('L', (W, H), 128); d = ImageDraw.Draw(im); k = W / .18; q = lambda p: ((p[0] + .09) * k, (.24 - p[1]) * k)
    for P in creases(random.Random(11)): d.line([q(p) for p in P], fill=30, width=2)
    im.filter(ImageFilter.GaussianBlur(1.3)).save(path); return path
def make(path, skin='#f3d3c8', iris=('#33485e', '#7fa3bd', '#cfe4ee')):
    im = Image.new('RGB', (W * S, H * S), skin); size = im.size
    def layer(draw, color, blur=0, a=1.):
        m = Image.new('L', size, 0); draw(ImageDraw.Draw(m)); m = m.filter(ImageFilter.GaussianBlur(blur * K)) if blur else m; m = m.point(lambda v: int(v * a)); im.paste(Image.new('RGB', size, color), (0, 0), m)
    def oval(c, rx, ry): return lambda d: d.ellipse([*px((c[0] - rx, c[1] + ry)), *px((c[0] + rx, c[1] - ry))], fill=255)
    def poly(P): return lambda d: d.polygon([px(p) for p in P], fill=255)
    def brush(P, w): # w: thickness along the line
        C = curve(P); t = np.linspace(0, 1, len(C)); r = np.interp(t, np.linspace(0, 1, len(w)), w) / 2; T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; N = np.c_[-T[:, 1], T[:, 0]]; return poly(np.vstack([C + N * r[:, None], (C - N * r[:, None])[::-1]]))
    for s in (1, -1):
        m = lambda P: [((.0318 + (x - .0318) * .86) * s, .0985 + (z - .0985) * .74) for x, z in P]   # calmer, smaller, grown-up eyes
        layer(oval((.042 * s, .074), .017, .010), '#e8736c', .007, .5); layer(oval((.033 * s, .101), .021, .012), '#c86a70', .004, .42)                                   # blush
        up, lo = ([(x * s, z) for x, z in P] for P in rim()); e = lambda d, P, a=0, b=64: [(x * s, z) for x, z in grow(P, d)[a:b:7]]
        layer(poly(np.vstack([np.array(up), np.array([(x * s, z) for x, z in grow(rim()[0], .0052)])[::-1]])), '#a8505a', .0016, .5)                    # shadow on the lid
        layer(brush(e(.0052, rim()[0], 24), [0, .0030, .0036, .0010]), '#c22a44', .0013, .6)                                          # red of a shrine fox at the outer corner
        layer(brush(e(.0046, rim()[0], 4, 62), [0, .0008, .0010, .0008, 0]), '#8a4a4c', .0003, .8)                                      # crease
        layer(brush([up[0], *e(.0003, rim()[0], 7, 60), up[-1], (.0528 * s, .1006)], [.0004, .0010, .0014, .0018, .0020, .0016, 0]), '#170c10', .0001)   # liner with a wing
        layer(brush(e(-.0004, rim()[1], 26), [0, .0008, .0012]), '#7a3034', .0004, .75); layer(poly(up + lo[::-1]), '#b8626a', .0003)          # wet pink inside of the lids
        layer(brush(m([(.0130, .1255), (.0250, .1310), (.0385, .1310), (.0520, .1235)]), [.0016, .0034, .0026, 0]), '#b08f8c', .0011, .38)      # brow
        layer(brush(m([(.0025, .0625), (.0050, .0632)]), [.0006, .0010]), '#d98a7c', .0002)
    for s in (1, -1): layer(oval((.0052 * s, .0592), .0024, .0012), '#4a1c1c', .0004, .9); layer(brush([(.0128 * s, .0680), (.0146 * s, .0640), (.0118 * s, .0597)], [0, .0012, 0]), '#c88478', .0007, .6)   # nostrils
    rnd = random.Random(3)
    for k in range(230):                                                                                        # freckles over nose and cheeks
        x = rnd.gauss(0, .027); z = rnd.gauss(.0785, .0085) - abs(x) * .10; e = rnd.uniform(.00022, .00062)
        if abs(x) < .062: layer_dot = ImageDraw.Draw(im); a, b = px((x, z)); q = e * K; layer_dot.ellipse([a - q, b - q * .8, a + q, b + q * .8], fill=rnd.choice(['#d99a86', '#cf8a74', '#c27c68']))
    layer(brush([(-.0012, .0790), (.0010, .0700), (.0002, .0655)], [0, .0009, .0004]), '#eaa898', .0004, .8)
    layer(poly(mouth()), '#c9565c', .0005, .95); layer(poly(np.vstack([curve(LIP_MID), curve(LIP_LOW)[::-1]])), '#d8696c', .0008, .8)
    for P in creases(random.Random(11)): layer_line = ImageDraw.Draw(im, 'RGBA'); layer_line.line([px(p) for p in P], fill=(150, 40, 52, 46), width=5)
    layer(brush([(-.0178, .0404), *LIP_MID[1:-1], (.0178, .0404)], [.0002, .0007, .0009, .0007, .0009, .0007, .0002]), '#5c1a26', .0003, .9); layer(oval((0, .0350), .0080, .0024), '#ee9a96', .0018, .45); layer(oval((0, .0245), .0095, .0022), '#c78e84', .0020, .45)
    ink_text(im, '善狐', (-.0530, .0800), .0095, '#7d2236', .80, 0); ink_text(im, '狐火', (.0080, .1560), .0125, '#a3243a', .75, -8)   # her own tattoos: good fox, fox fire
    im = im.resize((W, H), Image.LANCZOS); im.save(path); return path
