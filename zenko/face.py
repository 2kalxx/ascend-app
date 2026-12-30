"""Paints the face: a picture that is projected from the front. x -.09....09, z 0....24 (chin = 0), metres."""
import numpy as np, random, glob
from PIL import Image, ImageDraw, ImageFilter, ImageFont
W, H, S = 2048, 2731, 2; K = W * S / .18
def px(p): return ((p[0] + .09) * K, (.24 - p[1]) * K)
def curve(P, n=60):
    P = np.array(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for k in range(1, len(Q) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = Q[k - 1:k + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o + [P[-1]])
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
        up, lo = m([(.0150, .0945), (.0205, .1035), (.0300, .1085), (.0405, .1075), (.0490, .1005)]), m([(.0150, .0945), (.0220, .0895), (.0325, .0878), (.0430, .0915), (.0490, .1005)])
        layer(brush(m([(.034, .1135), (.044, .1120), (.0525, .1060), (.0555, .1045)]), [0, .0030, .0036, 0]), '#c22a44', .0012, .55)   # red eye shadow of a shrine fox
        eye = np.vstack([curve(up), curve(lo)[::-1]]); layer(poly(eye), '#e9e2e4')
        em = Image.new('L', size, 0); poly(eye)(ImageDraw.Draw(em)); keep = im.copy(); c = (.0322 * s, .0983)
        layer(oval(c, .0066, .0070), '#17222e'); layer(oval(c, .0060, .0064), iris[0]); layer(oval((c[0], c[1] - .0010), .0050, .0050), iris[1], .0010); layer(oval((c[0], c[1] - .0030), .0036, .0022), iris[2], .0009)
        layer(oval((c[0], c[1]), .0026, .0027), '#06070a', .0002); layer(brush(m([(.0150, .1000), (.0215, .1075), (.0310, .1115), (.0410, .1100), (.0490, .1040)]), [.004] * 5), '#5a3540', .0010, .6)
        layer(oval((c[0] - .0018, c[1] + .0024), .0013, .0014), '#ffffff'); layer(oval((c[0] + .0022, c[1] - .0020), .0006, .0006), '#ffd8d8'); im.paste(keep, (0, 0), em.point(lambda v: 255 - v))
        layer(brush(m([(.0142, .0940), (.0203, .1040), (.0300, .1093), (.0408, .1083), (.0492, .1015), (.0545, .1050)]), [.0004, .0012, .0017, .0020, .0018, 0]), '#1d1014')         # upper lashes with a wing
        for a, b in (((.0455, .1050), (.0520, .1090)), ((.0480, .1030), (.0545, .1068))): layer(brush(m([a, ((a[0] + b[0]) / 2, a[1] + .0014), b]), [.0009, .0006, 0]), '#1d1014')
        layer(brush(m([(.0290, .0874), (.0380, .0888), (.0465, .0950)]), [0, .0009, .0015]), '#6b2d30'); layer(brush(m([(.0190, .1085), (.0295, .1143), (.0415, .1135), (.0490, .1085)]), [0, .0009, .0009, 0]), '#a8625f', .0003, .7)
        layer(brush(m([(.0130, .1255), (.0250, .1310), (.0385, .1310), (.0520, .1235)]), [.0016, .0034, .0026, 0]), '#b08f8c', .0010, .55)      # brow
        layer(brush(m([(.0025, .0625), (.0050, .0632)]), [.0006, .0010]), '#d98a7c', .0002)
    for s in (1, -1): layer(oval((.0056 * s, .0600), .0021, .0011), '#5a2424', .0004, .85); layer(brush([(.0088 * s, .0665), (.0102 * s, .0630), (.0084 * s, .0600)], [0, .0010, 0]), '#c88478', .0006, .7)   # nostrils
    rnd = random.Random(3)
    for k in range(230):                                                                                        # freckles over nose and cheeks
        x = rnd.gauss(0, .027); z = rnd.gauss(.0785, .0085) - abs(x) * .10; e = rnd.uniform(.00022, .00062)
        if abs(x) < .062: layer_dot = ImageDraw.Draw(im); a, b = px((x, z)); q = e * K; layer_dot.ellipse([a - q, b - q * .8, a + q, b + q * .8], fill=rnd.choice(['#d99a86', '#cf8a74', '#c27c68']))
    layer(brush([(-.0012, .0790), (.0010, .0700), (.0002, .0655)], [0, .0009, .0004]), '#eaa898', .0004, .8)
    lip = '#c9545a'
    layer(poly(np.vstack([curve([(-.0190, .0405), (-.0105, .0462), (-.0040, .0492), (0, .0478), (.0040, .0492), (.0105, .0462), (.0190, .0405)]), curve([(.0190, .0405), (.0090, .0408), (0, .0402), (-.0090, .0408), (-.0190, .0405)])])), lip, .0007, .95)
    layer(poly(np.vstack([curve([(-.0185, .0403), (-.0090, .0405), (0, .0398), (.0090, .0405), (.0185, .0403)]), curve([(.0185, .0403), (.0105, .0335), (0, .0302), (-.0105, .0335), (-.0185, .0403)])])), '#d4646a', .0008, .95)
    layer(brush([(-.0200, .0408), (-.0090, .0406), (0, .0399), (.0090, .0406), (.0200, .0408)], [.0004, .0011, .0009, .0011, .0004]), '#5c1a26', .0002); layer(oval((0, .0355), .0085, .0026), '#ef9a98', .0016, .6); layer(oval((0, .0245), .0095, .0022), '#c78e84', .0020, .45)
    ink_text(im, '善狐', (-.0530, .0800), .0095, '#7d2236', .80, 0); ink_text(im, '狐火', (.0080, .1560), .0125, '#a3243a', .75, -8)   # her own tattoos: good fox, fox fire
    im = im.resize((W, H), Image.LANCZOS); im.save(path); return path
