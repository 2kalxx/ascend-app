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
EYE_UP = [(.0176, .0950), (.0216, .0990), (.0286, .1024), (.0368, .1030), (.0442, .1011), (.0490, .0988)]
EYE_LOW = [(.0176, .0950), (.0215, .0926), (.0280, .0908), (.0355, .0909), (.0434, .0941), (.0490, .0988)]
def rim(n=64): f = lambda P: (lambda C: C[np.linspace(0, len(C) - 1, n).astype(int)])(curve(P)); return f(EYE_UP), f(EYE_LOW)
def grow(P, d): P = np.array(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; return P + np.c_[-T[:, 1], T[:, 0]] * d
def eyeball(path, n=1024, size=.040):
    """White with fine veins, iris with fibres, pupil. The picture is .040 m wide, the iris sits in the middle."""
    g = np.random.default_rng(5); y, x = np.mgrid[0:n, 0:n]; x = (x + .5) / n * size - size / 2; y = size / 2 - (y + .5) / n * size; d = np.hypot(x, y); a = np.arctan2(y, x); mix = lambda A, B, t: A + (np.array(B, float) - A) * np.clip(t, 0, 1)[..., None]
    im = np.ones((n, n, 3)) * (200, 188, 185); im = mix(im, (205, 150, 145), (d - .0085) / .016)
    I = .0061; f = np.interp((a + math.pi) / math.tau * 720, np.arange(721), np.r_[(q := np.convolve(g.random(720), [.25, .5, .25], 'same')), q[0]]); f2 = np.interp((a + math.pi) / math.tau * 200, np.arange(201), np.r_[(q := g.random(200)), q[0]]); t = d / I
    ir = np.ones((n, n, 3)) * (54, 104, 138); ir = mix(ir, (178, 218, 232), (f - .35) * 1.5 * np.clip(1.25 - t, 0, 1)); ir = mix(ir, (30, 64, 104), (f2 - .55) * 1.4); ir = mix(ir, (222, 176, 118), np.exp(-((t - .43) / .09) ** 2) * (.35 + .5 * f)); ir = mix(ir, (12, 22, 44), (t - .78) / .20); ir = mix(ir, (6, 6, 9), (.40 + .015 * f - t) / .03)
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
def neck(path, w=2048, h=1536, skin='#f0c8b4'):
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
def mottle(im, seed=4):
    """Living skin is never one colour: soft patches of red, yellow and blue, stronger where blood is close to the surface."""
    g = np.random.default_rng(seed); w, h = im.size; z, x = np.mgrid[0:h, 0:w].astype(np.float32); x = x / w * .18 - .09; z = .24 - z / h * .24; a = np.asarray(im, np.float32).copy(); G = lambda u, v, p, q: np.exp(-((np.abs(x) - u) / p) ** 2 - ((z - v) / q) ** 2)
    def noise(n): m = Image.fromarray(g.normal(0, 1, (int(n * h / w), n)).astype(np.float32), 'F').resize((w, h), Image.BICUBIC); return np.asarray(m)
    red = .26 * G(0, .064, .012, .009) + .40 * G(.040, .071, .018, .013) + .18 * G(0, .016, .013, .008) + .22 * G(.014, .061, .006, .006) + .18 * G(.030, .112, .016, .006) + .022 * noise(24) + .020 * noise(90); blue = .10 * G(.027, .084, .013, .005) + .04 * G(.050, .035, .020, .016); light = .007 * noise(60) + .012 * noise(260) + .012 * noise(700)
    a *= 1 + light[..., None]; a += red[..., None] * np.array([4, -46, -44]) + blue[..., None] * np.array([-44, -30, -8]) + (.16 * G(0, .150, .05, .03))[..., None] * np.array([4, 0, -30]); return Image.fromarray(a.clip(0, 255).astype('uint8'))
def make(path, skin='#f0c8b4', iris=('#33485e', '#7fa3bd', '#cfe4ee')):
    im = Image.new('RGB', (W * S, H * S), skin); size = im.size
    def layer(draw, color, blur=0, a=1.):
        m = Image.new('L', size, 0); draw(ImageDraw.Draw(m)); m = m.filter(ImageFilter.GaussianBlur(blur * K)) if blur else m; m = m.point(lambda v: int(v * a)); im.paste(Image.new('RGB', size, color), (0, 0), m)
    def oval(c, rx, ry): return lambda d: d.ellipse([*px((c[0] - rx, c[1] + ry)), *px((c[0] + rx, c[1] - ry))], fill=255)
    def poly(P): return lambda d: d.polygon([px(p) for p in P], fill=255)
    def brush(P, w): # w: thickness along the line
        C = curve(P); t = np.linspace(0, 1, len(C)); r = np.interp(t, np.linspace(0, 1, len(w)), w) / 2; T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9; N = np.c_[-T[:, 1], T[:, 0]]; return poly(np.vstack([C + N * r[:, None], (C - N * r[:, None])[::-1]]))
    im = mottle(im.resize((W, H))).resize(size, Image.BICUBIC)
    for s in (1, -1):
        m = lambda P: [((.0318 + (x - .0318) * .86) * s, .0985 + (z - .0985) * .74) for x, z in P]   # calmer, smaller, grown-up eyes
        layer(oval((.042 * s, .074), .017, .010), '#e0766a', .007, .22); layer(oval((.033 * s, .101), .021, .012), '#c0706c', .004, .26)                                   # blush
        up, lo = ([(x * s, z) for x, z in P] for P in rim()); e = lambda d, P, a=0, b=64: [(x * s, z) for x, z in grow(P, d)[a:b:7]]
        layer(poly(np.vstack([np.array(up), np.array([(x * s, z) for x, z in grow(rim()[0], .0052)])[::-1]])), '#a85c62', .0022, .46)                    # shadow on the lid
        layer(brush(e(.0052, rim()[0], 24), [0, .0030, .0036, .0010]), '#b03044', .0014, .5)                                          # red of a shrine fox at the outer corner
        layer(brush(e(.0046, rim()[0], 4, 62), [0, .0008, .0010, .0008, 0]), '#8a4a4c', .0003, .8)                                      # crease
        layer(brush([up[0], *e(.0003, rim()[0], 7, 60), up[-1], (.0545 * s, .1026)], [.0002, .0005, .0008, .0011, .0014, .0011, 0]), '#24141a', .00022)   # liner with a wing
        layer(brush(e(-.0004, rim()[1], 26), [0, .0008, .0012]), '#7a3034', .0004, .75); layer(poly(up + lo[::-1]), '#b8626a', .0003)          # wet pink inside of the lids
        layer(brush(m([(.0130, .1255), (.0250, .1310), (.0385, .1310), (.0520, .1235)]), [.0008, .0028, .0024, 0]), '#b08f8c', .0014, .34)      # brow
    for s in (1, -1): layer(oval((.0055 * s, .0596), .0024, .0012), '#4c2019', .0006, .8); layer(brush([(.0128 * s, .0680), (.0146 * s, .0640), (.0118 * s, .0597)], [0, .0012, 0]), '#d09a88', .0010, .4)   # nostrils
    rnd = random.Random(3)
    for k in range(620):                                                                                        # freckles over nose and cheeks
        x = rnd.gauss(0, .027); z = rnd.gauss(.0785, .0085) - abs(x) * .10; e = rnd.uniform(.00012, .00030) * (1 + 1.1 * rnd.random() ** 5)
        if abs(x) < .062 and not (.0055 < abs(x) < .0150 and z < .082): layer_dot = ImageDraw.Draw(im, 'RGBA'); a, b = px((x, z)); q = e * K; layer_dot.ellipse([a - q, b - q * .8, a + q, b + q * .8], fill=(*rnd.choice([(176, 112, 84), (164, 98, 72), (188, 126, 98)]), rnd.randint(50, 150)))
    layer(brush([(-.0012, .0790), (.0010, .0700), (.0002, .0655)], [0, .0009, .0004]), '#eaa898', .0004, .8)
    layer(oval((.0001, .0548), .0017, .0044), '#c99a88', .0012, .22); layer(poly(mouth()), '#bd6660', .0019, .88); layer(poly(np.vstack([curve(LIP_MID), curve(LIP_LOW)[::-1]])), '#cc7a70', .0014, .7)
    for P in creases(random.Random(11)): layer_line = ImageDraw.Draw(im, 'RGBA'); layer_line.line([px(p) for p in P], fill=(140, 56, 58, 34), width=4)
    layer(brush([(-.0178, .0404), *LIP_MID[1:-1], (.0178, .0404)], [.0002, .0007, .0009, .0007, .0009, .0007, .0002]), '#6a2a2c', .0005, .8); layer(oval((0, .0350), .0080, .0024), '#dc9a8e', .0020, .35); layer(oval((0, .0245), .0095, .0022), '#b88874', .0024, .30)
    ink_text(im, '善狐', (-.0530, .0800), .0095, '#7d2236', .80, 0); ink_text(im, '狐火', (-.0095, .1470), .0095, '#a3243a', .75, 0)   # her own tattoos: good fox, fox fire
    im = im.resize((W, H), Image.LANCZOS); im.save(path); return path
