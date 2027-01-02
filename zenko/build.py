"""Builds the zenko woman from nothing. python3 build.py <output folder> [samples] [views]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *; import face, hair; import numpy as np
import time; T0 = time.time(); OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True); SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 64; R = random.Random(7); V3 = Vector
bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene

SKIN = flesh(paint('skin', '#f0c8b4', .47, skin=.7, coat=.14, bump=.10, bscale=700)); WHITE = paint('white cloth', '#ece9ee', .55, sheen=.4, bump=.25, bscale=1500); BLUE = paint('blue cloth', '#1f3f9e', .45, sheen=.3, bump=.2, bscale=1500); RED = paint('red cloth', '#b3121f', .42, sheen=.5, bump=.2, bscale=1500); DARKRED = paint('dark red', '#6e0a18', .4); GOLD = paint('gold', '#f0b23c', .22, metal=1); STEEL = paint('steel', '#d8dce4', .12, metal=1)
HAIRS = [paint('hair silver', '#d9d6e0', .36, sheen=.2), paint('hair pink', '#e3a9c0', .36, sheen=.2), paint('hair blue', '#7f9fdc', .36, sheen=.2)]; HAIR = HAIRS[0]; FUR = paint('fur', '#eeebf0', .7, sheen=.6); TIP = paint('fur tip', '#d8705a', .7, sheen=.6); PINK = paint('inner ear', '#e58f92', .55, skin=.3); STRAW = paint('straw', '#a97f42', .8); LASH = paint('lashes', '#0d0709', .4); FIRE = paint('fox fire', '#3f9dff', glow=5); CORE = paint('fox fire core', '#d8f2ff', glow=12)

# ---------- head: half width, front and back depth for every height over the chin
WID = [(0, .013), (.006, .0255), (.018, .0385), (.035, .0510), (.055, .0610), (.080, .0683), (.105, .0725), (.135, .0750), (.165, .0725), (.195, .0610), (.215, .0440), (.228, .0230), (.233, .0010)]
FRO = [(0, .062), (.006, .069), (.018, .0745), (.040, .0775), (.065, .0790), (.095, .0775), (.125, .0825), (.150, .0830), (.180, .0740), (.205, .0540), (.225, .0260), (.233, .0010)]
BAC = [(0, .000), (.018, .010), (.035, .030), (.055, .055), (.080, .078), (.110, .092), (.140, .097), (.170, .091), (.200, .069), (.220, .040), (.233, .0010)]
def skull(phi, z, off=0):  # phi 0 = front, + = her left
    w, d = lerp_table(WID, z), lerp_table(FRO if abs(phi) < math.pi / 2 else BAC, z); e = 2.35; c, s = math.cos(phi), math.sin(phi); r = (abs(c / d) ** e + abs(s / w) ** e) ** (-1 / e); q = V3((s * r, -c * r, z))
    return q + (V3((s, -c, 0)) + V3((0, 0, max(0, (z - .15) / .083) ** 2 * .9))).normalized() * off
def nose(p):
    if p.y > 0: return p
    g = lambda x, z, a, b: math.exp(-((p.x - x) / a) ** 2 - ((p.z - z) / b) ** 2); y = -.0088 * g(.0003, .0680, .0086, .0078) - .0056 * g(0, .086, .0072, .017) - .0018 * g(0, .1040, .0074, .011) + .0027 * g(.0001, .0548, .0025, .0052) + .0009 * g(-.036, .058, .017, .016) - .0006 * g(.030, .050, .012, .012)   # tip, bridge, groove over the lip
    for s in (1, -1): y += -.0042 * g(.0090 * s, .0640, .0046, .0048) + .0013 * g(.0150 * s, .0640, .0030, .0052) + (.0078 + .0006 * s) * g(.0052 * s, .0592, .0029, .0020) - .0013 * g(.0045 * s, .0545, .0017, .0050) - .0018 * g(.036 * s, .069, .015, .013)   # wings, their crease, nostrils, cheeks
    y += -.0046 * (g(.0046, .0452, .0064, .0032) + g(-.0046, .0452, .0064, .0032)) - .0020 * g(0, .0446, .0030, .0026) - .0050 * (g(.0050, .0350, .0070, .0040) + g(-.0050, .0350, .0070, .0040)) + .0034 * g(0, .0402, .0118, .0010) + .0014 * g(.0190, .0407, .0036, .0036) + .0009 * g(-.0190, .0402, .0036, .0036) + .0024 * g(0, .0265, .010, .0028) - .0026 * g(0, .012, .013, .009)   # lips, chin
    for s in (1, -1): y += .0062 * g(.031 * s, .1000, .0175, .0105) - .0050 * g(.0315 * s, .0980, .0125, .0062) - .0032 * g(.031 * s, .1210, .020, .006) + .0026 * g(.0155 * s, .0990, .0060, .0080) - .0008 * g(.0044 * s, .0535, .0016, .0042)  + .0022 * g(.046 * s, .050, .013, .014) + (lambda t, d: .0008 * math.exp(-(d / .0024) ** 2) * math.sin(math.pi * t) ** .7 if 0 < t < 1 else 0)((t_ := ((p.x * s - .0165) * .0095 + (p.z - .0615) * -.0215) / .0235 ** 2), (p.x * s - .0165 - .0095 * t_) * .915 + (p.z - .0615 + .0215 * t_) * .404) - .0030 * g(.043 * s, .078, .015, .012)   # sockets, lids, brows, cheekbones
    return p + V3((0, y, 0))
HM = Matrix.Translation((0, -.012, 1.432)) @ Matrix.Rotation(math.radians(-4), 4, 'Y') @ Matrix.Rotation(math.radians(7), 4, 'Z') @ Matrix.Rotation(math.radians(3), 4, 'X')
def onhead(o): o.matrix_world = HM; return o
n, m = 560, 620; turn = lambda j: (lambda u: math.pi * (.42 * u + .58 * u ** 3))(j / n * 2 - 1)   # finer in front, where the face is
zs = [.233 * (.5 - .5 * math.cos(math.pi * (k + .15) / (m - .7))) for k in range(m)]
HV, HF = loft([[nose(skull(turn(j), z)) for j in range(n)] for z in zs], caps=True); img = bpy.data.images.load(face.make(OUT + '/face.png')); img.pack()
up, lo = face.rim(); ring = np.vstack([up, lo[::-1][1:-1]]); T = np.roll(ring, -1, 0) - np.roll(ring, 1, 0); T /= np.linalg.norm(T, axis=1, keepdims=True); N = np.c_[-T[:, 1], T[:, 0]]; n = len(ring)
for _ in range(5): N = (np.roll(N, 1, 0) + N + np.roll(N, -1, 0)) / 3
N /= np.linalg.norm(N, axis=1, keepdims=True); face_tree = BVHTree.FromPolygons(HV, HF)
def onface(x, z, off=0): h = face_tree.ray_cast(V3((x, -1, z)), V3((0, 1, 0))); return (h[0] or V3((x * .93, -.012, z))) + V3((0, -off, 0)), h[1]
# the lids are part of the head: skin near the eye opening is pulled over the eyeball, so there is no seam
ER = V3((.0190, .0150, .0165)); EC = {s: V3((.0325 * s, onface(.0325 * s, .0980)[0].y + .0010 + ER.y, .0975)) for s in (1, -1)}
def ball_y(s, x, z): C = EC[s]; return C.y - ER.y * math.sqrt(max(0, 1 - ((x - C.x) / ER.x) ** 2 - ((z - C.z) / ER.z) ** 2))
def lid(s, x, z, d, k):  # d: distance from the opening, k: place on the rim, 0 to 63 is the upper lid
    f, b = onface(x, z)[0].y, ball_y(s, x, z) - .0011; a = min(1, d / .0092); a = a * a * (3 - 2 * a); y = (min(b, f) if b < f else b) * (1 - a) + f * a; C = EC[s]
    if k < 64: y += .0009 * math.exp(-((d - .0046) / .0007) ** 2) * max(0, math.sin(math.pi * k / 63)) ** .5          # crease of the upper lid
    return min(y, ball_y(s, x, z) - .0006) if ((x - C.x) / ER.x) ** 2 + ((z - C.z) / ER.z) ** 2 < 1 else y
closed = np.vstack([ring, ring[:1]]); par = np.linspace(0, n, n * 12, endpoint=False); fine = np.c_[np.interp(par, np.arange(n + 1), closed[:, 0]), np.interp(par, np.arange(n + 1), closed[:, 1])]; poly = [tuple(q) for q in closed]
def inside(x, z): return sum((a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0] for a, b in zip(poly, poly[1:])) % 2
cut = set()
for i, v in enumerate(HV):
    if v.y > 0 or abs(v.x) > .064 or not .074 < v.z < .120: continue
    s = 1 if v.x >= 0 else -1; q = np.hypot(fine[:, 0] - abs(v.x), fine[:, 1] - v.z); k = int(q.argmin()); d = float(q[k])
    if inside(abs(v.x), v.z): cut.add(i); x, z = fine[k][0] * s, fine[k][1]; HV[i] = V3((x, lid(s, x, z, 0, par[k]), z))   # faces on the edge end exactly on the rim
    elif d < .0095: HV[i] = V3((v.x, lid(s, v.x, v.z, d, par[k]), v.z))
CF = [f for f in HF if not all(i in cut for i in f)]; assert 1000 < len(HF) - len(CF) < 4000, len(HF) - len(CF)
head = onhead(mesh('head', HV, CF, FACE := flesh(paint('face', '#f0c8b4', .47, image=img, skin=.85, coat=.16, bump=.10, bscale=700))))
def faceuv(o):
    uv = o.data.uv_layers.new(name='UVMap').data
    for l in o.data.loops: p = o.data.vertices[l.vertex_index].co; uv[l.index].uv = ((p.x + .09) / .18, p.z / .24) if p.y < -.01 else (.02, .02)
faceuv(head)
FZ = np.array([tuple(HV[f[0]]) for f in hair.RN.choice(np.array([f[:3] for f in CF if len(f) == 4]), 60000)]); FZ = FZ[(FZ[:, 1] < -.01) & (FZ[:, 2] > .012) & (FZ[:, 2] < .165) & ~((np.abs(FZ[:, 0]) < .022) & (FZ[:, 2] > .026) & (FZ[:, 2] < .054)) & ~((np.abs(np.abs(FZ[:, 0]) - .033) < .021) & (np.abs(FZ[:, 2] - .098) < .012))]   # down on the skin, makes the outline soft
o_ = hair.unit(FZ * [1, 1, .3]); down = np.array([0, 0, -1.]) + o_ * .55 + hair.RN.normal(0, .25, FZ.shape); onhead(hair.grow('down', FZ[:, None] + down[:, None] * hair.RN.uniform(.0008, .0020, (len(FZ), 1, 1)) * np.linspace(0, 1, 4)[None, :, None], .000012, hair.rgb('#f2dcc8'), hair.rgb('#f8ece0'), hair.hairmat('down')))
# wet lips: the same picture under a thin clear layer, with the fine lines pressed in
LIPS = paint('lips', '#d4646a', .30, image=img, skin=.5, coat=.55); q = LIPS.node_tree.nodes['Principled BSDF'].inputs; q['Coat Roughness'].default_value = .16; lines = bpy.data.images.load(face.lip_lines(OUT + '/lips.png')); lines.pack(); lines.colorspace_settings.name = 'Non-Color'
t, g = (LIPS.node_tree.nodes.new(k) for k in ('ShaderNodeTexImage', 'ShaderNodeBump')); t.image = lines; g.inputs['Strength'].default_value = .55; g.inputs['Distance'].default_value = .0005; link = LIPS.node_tree.links.new; link(t.outputs[0], g.inputs['Height']); link(g.outputs[0], q['Normal']); link(g.outputs[0], q['Coat Normal']); head.data.materials.append(LIPS); mouth = [tuple(p) for p in face.mouth()]
def within(x, z, P): return sum((a[1] > z) != (b[1] > z) and x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0] for a, b in zip(P, P[1:] + P[:1])) % 2
for f in head.data.polygons:
    c = f.center
    if c.y < 0 and abs(c.x) < .02 and .028 < c.z < .052 and within(c.x, c.z, mouth): f.material_index = 1
for s in (1, -1): onhead(mesh('ear', *ball((.0725 * s, .012, .088), (.006, .013, .021)), SKIN))

# ---------- eyes: a wet ball, lids that wrap around it, lashes that grow from the edge
GAZE = HM.inverted() @ V3((-.24, -1.75, 1.60)); lash, wet, pink = Bag(), Bag(), Bag(); eye = bpy.data.images.load(face.eyeball(OUT + '/eye.png')); eye.pack(); EYE = paint('eye', '#e9e2e4', .25, image=eye, skin=.05, coat=1); EYE.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value = .015; EYE.node_tree.nodes['Principled BSDF'].inputs['Coat IOR'].default_value = 2.1
LID = FACE.copy(); LID.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .12   # thin skin with much light inside turns green
for s in (1, -1):
    C = EC[s]
    o = onhead(mesh('eyeball', *ball(C, ER, 96, 64), EYE)); g = (GAZE - C).normalized(); right = V3((0, 0, 1)).cross(g).normalized(); high = g.cross(right); g = (g + V3((0, -.75, 0))).normalized(); right = V3((0, 0, 1)).cross(g).normalized(); high = g.cross(right); mid = V3((g.x * ER.x, g.y * ER.y, g.z * ER.z)); uv = o.data.uv_layers.new(name='UVMap').data
    for l in o.data.loops: q = o.data.vertices[l.vertex_index].co - C; uv[l.index].uv = ((q - mid).dot(right) / .040 + .5, (q - mid).dot(high) / .040 + .5) if q.dot(g) > 0 else (.02, .02)
    rows = [[V3((x * s, ball_y(s, x * s, z) + .0030, z)) for x, z in ring - N * .0002], [V3((x * s, ball_y(s, x * s, z) - .0001, z)) for x, z in ring]]
    rows.append([V3((x * s, lid(s, x * s, z, 0, k), z)) for k, (x, z) in enumerate(ring)])   # the wet edge between eyeball and skin
    LV, LF = loft(rows); faceuv(onhead(mesh('lids', LV, LF if s < 0 else [f[::-1] for f in LF], LID)))
    edge = lambda P, d: [V3((x * s, ball_y(s, x * s, z) - d, z)) for x, z in P]; wet.add(*tube(edge(face.grow(lo, .0002)[6:60:6], .0002), .00034, 60, 8)); q = edge([(.0190, .0948)], -.0006)[0]; pink.add(*ball(q, (.0017, .0014, .0013), 16, 10))
    for P, cnt, l, high_ in ((up, 135, .0104, 1), (lo, 40, .0034, -1)):
        for k in range(cnt):
            t = (k + R.random() * .7) / cnt; t = .10 + .88 * t; x, z = P[int(t * 63)]; a = V3((x * s, ball_y(s, x * s, z) - .0010, z)); f = l * (.45 + .65 * math.sin(math.pi * min(1, t * .80 + .08))) * R.uniform(.75, 1.12); d = V3((s * (-.40 + 1.30 * t) + R.uniform(-.12, .12), 0, high_))
            lash.add(*tube([a, a + V3((d.x * f * .25, -f * .50, -f * .06 * high_)), a + V3((d.x * f * .55, -f * .82, d.z * f * .16)), a + V3((d.x * f * .82, -f * .92, d.z * f * .52))], lambda t, q=.00014 if high_ > 0 else .00008: q * (1 - t) + .00002, 8, 5))
onhead(wet.done('tear line', paint('tear', '#f0cfcb', .05, coat=1, skin=.3))); onhead(pink.done('eye corner', paint('eye corner', '#d98a88', .2, coat=1, skin=.3)))
onhead(lash.done('lashes', LASH)); brow = Bag(); RB = random.Random(21)   # own dice, so the hair stays as it was
for s in (1, -1):   # brows from single hairs: upright at the inner end, lying flat towards the temple
    C = face.curve([((.0318 + (x - .0318) * .86), .0985 + (z - .0985) * .74) for x, z in ((.0130, .1250), (.0250, .1306), (.0385, .1308), (.0530, .1228))], 24)
    for k in range(260):
        t = max(0, RB.random() ** .85 - .04 * RB.random()); x, z = C[int(t * (len(C) - 1))]; w = np.interp(t, [0, .2, .6, 1], [.0015, .0023, .0016, .0003]); z += RB.uniform(-1, 1) * w; a = math.radians(np.interp(t, [0, .25, .7, 1], [66, 36, 8, -24]) + RB.uniform(-14, 14) - (z - C[int(t * (len(C) - 1))][1]) / w * 12); l = RB.uniform(.0042, .0068) * (1 - .35 * t); q = [onface((x + math.cos(a) * l * f) * s, z + math.sin(a) * l * f, h)[0] for f, h in ((0, -.0002), (.5, .0007), (1, .0004))]
        brow.add(*tube(q, lambda t: .00013 * (1 - t) + .00003, 6, 4))
onhead(brow.done('brows', paint('brows', '#84706e', .55))); st = Bag()
for x, z, q in ((-.0092, .0645, .0011), (.0125, .0290, .0012), (-.0125, .0290, .0012), (.0520, .0840, .0011), (.0480, .0800, .0009), (-.0030, .1080, .0012), (.0030, .1080, .0012)): st.add(*ball(onface(x, z, q * .5)[0], q, 14, 9))   # studs
c = onface(0, .0592)[0]; st.add(*tube([c + V3((.0042 * math.sin(a), -.0006, -.0002 - .0042 * (1 - math.cos(a)))) for a in (math.radians(d) for d in range(-150, 151, 30))][::1], .00055, 40, 8)); onhead(st.done('piercings', STEEL))

# ---------- hair: parted in the middle, every strand runs over the skull and then falls
HC = V3((0, .004, .115))
def dome(d, off): h = face_tree.ray_cast(HC, d); return h[0] + d * off
def clear(p, off):  # keeps strands outside of neck, shoulders and chest
    z = p.z + 1.432
    if z > 1.415 or z < 1.02: return p
    w, f, b = (lerp_table([(q[0], q[i]) for q in BODY], z) + off for i in (1, 2, 3)); y = p.y - .012; g = math.hypot(p.x / w, y / (f if y < 0 else b)); return p if g >= 1 else V3((p.x / max(g, .05), y / max(g, .05) + .012, p.z))
BODY = [(1.02, .150, .118, .098), (1.08, .134, .110, .090), (1.14, .124, .108, .082), (1.20, .128, .119, .082), (1.26, .142, .128, .086), (1.31, .158, .118, .088), (1.345, .166, .098, .086), (1.375, .150, .080, .078), (1.395, .108, .066, .068), (1.410, .070, .056, .062), (1.425, .056, .050, .058)]
HN = 44; arr = lambda P, n=HN: np.array([tuple(p) for p in spline(P, n)])
def strand(s, u, off, length):  # u 0 = at the forehead, 1 = back of the head
    e = math.radians(41 + 119 * u + R.uniform(-3, 3)); a = V3((s * R.uniform(.002, .030), -math.cos(e), math.sin(e))).normalized(); phi = math.radians(56 + 122 * u ** .85); b = V3((s * math.sin(phi), -math.cos(phi), -.10)).normalized(); P = []
    for k in range(7): t = k / 6; d = a.lerp(b, t).normalized(); d = (d + V3((0, -.16 * math.sin(math.pi * t) * (1 - u) ** 2, .05 * math.sin(math.pi * t)))).normalized(); P.append(dome(d, .0015 + (off + .004 * math.sin(math.pi * t)) * min(1, t * 2.5)))
    q = P[-1]; o = V3((b.x, b.y, 0)).normalized(); side = V3((-o.y, o.x, 0)); amp, ph = R.uniform(.5, 1.1), 3 * u + R.uniform(-.5, .5)
    for k in range(1, 9):
        t = k / 8; z = q.z + (length - q.z) * t; wave = math.sin(t * 7.5 + ph) * .010 * amp * t ** .7
        P.append(clear(V3((q.x, q.y, z)) + o * (.010 * math.sin(t * 2.5) - .014 * t * (1 - u) + wave * .8) + side * wave + V3((s * (.006 * t - .008 * (1 - u) * t), .030 * t * u - .030 * t * max(0, .45 - u) / .45, 0)), .010 + off * .8))
    return arr(P)
def away(G):  # head: away from the skull, below it: away from the spine
    o = G.copy(); o[..., 1] -= .004; o[..., 2] = np.maximum(0, G[..., 2] - .11) * 1.2; return o
SCALP = paint('scalp', '#cfa698', .7)
cap = [[skull(j / 90 * math.tau - math.pi, z, .0008) for j in range(90)] for z in [.05 + .183 * (1 - (1 - k / 40) ** 1.5) for k in range(41)]]; cV, cF = loft(cap)
cF = [f for f in cF if not (lambda c: c.y < .020 and c.z < .190 - .060 * (abs(c.x) / .072) ** 2.2)(sum((cV[i] for i in f), V3()) / 4)]; onhead(mesh('hair cap', cV, cF, SCALP))
TONES = np.array([hair.rgb(c) for c in ('#f3f0f5', '#f26fae', '#4f83ee')]); ROOTS = np.array([hair.rgb(c) for c in ('#c4bfcc', '#d27fb0', '#6f90d8')]); HM_ = hair.hairmat('single hair'); pick = lambda n, p=(.76, .13, .11): hair.RN.choice(3, n, p=p)
def locks(name, G, per, spread, rad=.00009, p=(.76, .13, .11), o=None, c=None, **kw): c = np.repeat(pick(len(G), p) if c is None else c, per); return onhead(hair.grow(name, hair.bunch(G, away(G) if o is None else o, per, spread, **kw), rad, ROOTS[c], TONES[c], HM_))
def streak(s, u):   # coloured strands sit together as wide streaks, a few single ones in between
    x = u * 23 + s * 2.1; v = math.sin(x * 1.3) + .6 * math.sin(x * 3.1 + 1); return 1 if v > .95 else 2 if v < -1.02 else int(pick(1, (.94, .03, .03))[0])
G, CO, WH = [], [], []
for s in (1, -1):
    for cnt, off in ((330, .003), (270, .007), (190, .011)):
        for k in range(cnt): u = (k + R.random()) / cnt; G.append(strand(s, u, off + R.uniform(-.0015, .002), -.36 - .24 * u + R.uniform(-.12, .05))); CO.append(streak(s, u)); WH.append((s, u))
G = hair.smooth(np.array(G), 10); WH = np.array(WH); t = np.linspace(0, 1, HN); fall = np.clip((t - .28) / .5, 0, 1); fall = (fall * fall * (3 - 2 * fall))[:, None]; rn = np.random.default_rng(8)
for s in (1, -1):   # below the ears the hair gathers into locks, each with its own wave, width and length
    M = np.flatnonzero(WH[:, 0] == s); C = np.sort(rn.random(34)); near = np.abs(WH[M, 1][:, None] + rn.normal(0, .012, (len(M), 1)) - C[None]).argmin(1)
    for k in range(34):
        I = M[near == k]
        if not len(I): continue
        c = G[I].mean(0); o = hair.unit(c * [1, 1, 0]); side = np.stack([-o[:, 1], o[:, 0], 0 * t], 1); a, ph, w = rn.uniform(.011, .024), rn.uniform(0, 6.28), rn.uniform(8, 12); wave = side * (a * np.sin(w * t + ph))[:, None] + o * (a * .8 * (1 + np.sin(w * t + ph + 1.4)))[:, None]; p = rn.uniform(.45, .8); short = rn.uniform(0, .12)
        G[I] += ((c - G[I]) * [1, 1, 0] * p + wave + np.array([0, 0, short]) * t[:, None]) * fall
for g in G:
    for k in range(20, HN): g[k] = clear(V3(g[k]), .011)
fly = rn.choice(len(G), 60); locks('flyaways', hair.smooth(G[fly] + 0, 4), 4, .009, .00005, tip=1.6, frizz=.003)
locks('long hair', hair.smooth(G, 3), 34, hair.RN.uniform(.0025, .0055, len(G)), c=np.array(CO), tip=.22)
G = []
for s in (1, -1):
    for k in range(16):   # loose strands beside the face
        x0 = R.uniform(.036, .050); x1 = R.uniform(.058, .070); z1 = R.uniform(-.12, .02); P = [dome(V3((s * x0 * 4, -.62, .80)).normalized(), .006)] + [onface(s * (x0 + (x1 - x0) * t), .178 - (.178 - .035) * t, .006 + .006 * math.sin(3 * t))[0] for t in (.12, .4, .7, 1)]; P.append(P[-1] + V3((s * .006, -.004, z1 - .05))); G.append(arr([clear(p, .014) for p in P]))
front = np.array([[[0, -1, 0]]]); locks('side strands', hair.smooth(np.array(G), 6), 16, .0022, o=front)
G = []
for k in range(420):   # short fine hairs along the hairline
    x = R.uniform(-.062, .062); z = .174 - .052 * (abs(x) / .066) ** 2.2 + R.uniform(-.004, .014); a = onface(x, z, .0002)[0]; g = math.copysign(1, x); l = R.uniform(.5, 1.1); G.append(arr([a, a + V3((g * .004, -.0015, .0045)) * l, a + V3((g * .011, .001, .005)) * l, a + V3((g * .019, .006, -.001)) * l]))
locks('hairline', np.array(G), 7, .0022, .00005, o=front, stray=.2)
RF = random.Random(5); G = []
for k in range(120):   # a light fringe that leaves the middle of the forehead open
    s = RF.choice((1, -1)); u = RF.random(); x0 = .006 + .022 * u; x1 = .024 + .044 * u ** .8; z1 = .130 - .058 * u ** 1.5 + RF.uniform(-.008, .006)
    G.append(arr([dome(V3((s * x0, -.62, .74)).normalized(), .003)] + [onface(s * (x0 + (x1 - x0) * t ** 1.3), .176 - (.176 - z1) * t, .004 + .007 * math.sin(3 * t) * (1 - .4 * t))[0] for t in (.15, .4, .7, 1)]))
locks('fringe', hair.smooth(np.array(G), 4), 11, .0016, .00007, (.84, .08, .08), o=front, tip=.5)

# ---------- fox ears with fluff
for s in (1, -1):
    E = Matrix.Translation((.047 * s, .008, .206)) @ Matrix.Rotation(math.radians(20 * s), 4, 'Y') @ Matrix.Rotation(math.radians(-14 * s), 4, 'Z')
    def shell(scale, dy, hh): return loft([[E @ V3((scale * .036 * math.cos(a) * (1 - t) ** .72 * (1 + .25 * t), dy + scale * (.020 * math.sin(a) + (.012 if math.sin(a) < 0 else 0) * abs(math.sin(a))) * (1 - t) ** .8 + .010 * t * t, hh * t)) for a in (j / 28 * math.tau for j in range(28))] for t in (k / 16 for k in range(17))], caps=True)
    onhead(mesh('fox ear', *shell(1, 0, .105), FUR)); onhead(mesh('fox ear inside', *shell(.70, -.0125, .082), PINK))
    eV, _ = shell(1, 0, .105); W = hair.rgb('#f4f0f4'); rows = np.array([tuple(v) for v in eV]).reshape(17, 28, 3); up = np.array(E.to_3x3() @ V3((0, 0, 1))); mid = rows.mean(1, keepdims=True); rn = hair.RN; k, j, a, b = rn.integers(0, 16, 15000), rn.integers(0, 28, 15000), rn.random((15000, 1)), rn.random((15000, 1))
    q = (rows[k, j] * (1 - a) + rows[k, (j + 1) % 28] * a) * (1 - b) + (rows[k + 1, j] * (1 - a) + rows[k + 1, (j + 1) % 28] * a) * b; o = hair.unit(q - mid[k, 0]); ang = (j + a[:, 0]) / 28 * math.tau; inner = (np.sin(ang) < -.35) & (k < 13); q, o = q[~inner], o[~inner]; l = rn.uniform(.005, .010, (len(q), 1)); t = np.linspace(0, 1, 6)[None, :, None]
    onhead(hair.grow('ear fur', q[:, None] + (o * .45 + up * .9)[:, None] * l[:, None] * t - o[:, None] * l[:, None] * .15 * t ** 2, .00009, W * .9, W, HM_))
    L = []
    for _ in range(150): x = rn.uniform(-1, 1); h = rn.uniform(.6, 1.2); L.append(arr([E @ V3(p) for p in ((x * .024, -.014, -.004), (x * .026, -.024, .016 * h), (x * (.016 - .004 * h), -.026, (.046 - .014 * abs(x)) * h))], 14))
    onhead(hair.grow('ear fluff', hair.bunch(np.array(L), front, 14, .0022, frizz=.0012), .00008, W, W, HM_))

# ---------- neck and chest
NV, NF = loft([[V3((rx * math.sin(a), cy - ry * math.cos(a), z)) for a in (j / 40 * math.tau for j in range(40))] for z, rx, ry, cy in [(z, *(lerp_table([(q[0], q[i]) for q in ((1.25, .115, .085, 0), (1.31, .118, .082, 0), (1.35, .112, .070, .002), (1.385, .072, .054, .006), (1.405, .046, .044, .008), (1.43, .040, .040, .006), (1.455, .039, .040, .002), (1.48, .040, .042, 0))], z) for i in (1, 2, 3))) for z in (1.25 + .23 * k / 40 for k in range(41))]])
tat = bpy.data.images.load(face.neck(OUT + '/neck.png')); tat.pack(); neck = mesh('neck', NV, NF, paint('neck skin', '#f0c8b4', .46, image=tat, skin=.5, coat=.16, bump=.10)); uv = neck.data.uv_layers.new(name='UVMap').data
for poly in neck.data.polygons:
    for i, l in enumerate(poly.loop_indices): v = poly.vertices[i]; j = v % 40; j = 40 if j == 0 and any(poly.vertices[q] % 40 == 39 for q in range(len(poly.vertices))) else j; uv[l].uv = ((j / 40 + .5) % 1.0001, (neck.data.vertices[v].co.z - 1.25) / .23)

# ---------- white kosode: body
def torso(a, z, off=0): w, f, b = (lerp_table([(q[0], q[i]) for q in BODY], z) for i in (1, 2, 3)); d = f if math.cos(a) > 0 else b; return V3((math.sin(a) * (w + off), -math.cos(a) * (d + off), z))
def vee(z): return max(0, (z - 1.292) * .50 - .010 + max(0, z - 1.375) * .5)   # half opening of the collar
tz = [1.02 + .405 * k / 60 for k in range(61)]; TV, TF = loft([[torso(j / 120 * math.tau, z) + V3((0, .0016 * math.sin(z * 95 + 5 * math.sin(j / 120 * math.tau)), 0)) for j in range(120)] for z in tz]); cut = [v.y < 0 and abs(v.x) < vee(v.z) for v in TV]; TF = [f for f in TF if not all(cut[i] for i in f)]
for i, v in enumerate(TV):   # points inside the opening move onto its line, so the edge is clean
    if cut[i]: w_ = lerp_table([(q[0], q[1]) for q in BODY], v.z); TV[i] = torso(math.asin(min(1, vee(v.z) / w_)) * (1 if v.x >= 0 else -1), v.z)
top = thick(mesh('kosode', TV, TF, WHITE), .004); solid = BVHTree.FromPolygons(TV := [torso(j / 120 * math.tau, z) for z in tz for j in range(120)], loft([[0] * 120] * 61)[1])
def onbody(x, z, off): h = solid.ray_cast(V3((x, -1, z)), V3((0, 1, 0))); return (h[0] if h[0] else V3((x, -.05, z))) + V3((0, -off, 0))
def band(s, w, off, mat, name, shift=0):  # collar: from the back of the neck over the shoulder to the other side of the waist; the wearer's left side lies on top
    P = [V3((0, .066 + shift, 1.428)), V3((s * .040, .052 + shift, 1.428)), V3((s * (.066 + shift), .012, 1.420))]
    for z in (1.392, 1.36, 1.325, 1.29, 1.24, 1.19, 1.14): P.append(onbody(s * ((z - 1.292) * .50 + shift * .8), z, off))
    C = spline(P, 60); L = []
    for k, p in enumerate(C):
        d = (C[min(k + 1, 59)] - C[max(k - 1, 0)]).normalized(); o = V3((p.x * .6, p.y - .01, .35 if k < 22 else 0)).normalized(); t = d.cross(o).normalized() * s; q = p + t * w; 
        if k > 24: h = onbody(q.x, q.z, off); q = V3((q.x, h.y, q.z))
        L.append([p.lerp(q, i / 17) + o * .002 * math.sin(i / 17 * math.pi) for i in range(18)])
    V, F = loft(L, close=False); ob = mesh(name, V, F, [mat, WHITE])
    for k, f in enumerate(ob.data.polygons): f.material_index = int(k % 17 in (3, 6, 9))   # three white stripes
    return thick(ob, .0035, 0)
for s, off in ((-1, .0045), (1, .0100)): band(s, .034, off, BLUE, 'collar')

# ---------- sleeves: narrow at the shoulder, hanging deep at the wrist
ARM = {1: [(.108, .000, 1.372), (.165, .001, 1.335), (.205, .004, 1.255), (.232, -.004, 1.130), (.222, -.085, 1.030), (.206, -.128, .985)], -1: [(-.108, .000, 1.372), (-.165, -.002, 1.335), (-.212, -.010, 1.262), (-.236, -.045, 1.160), (-.232, -.150, 1.205), (-.226, -.212, 1.242)]}
for s, P in ARM.items():
    n = 46; C = spline(P, n); RR = []
    for k, p in enumerate(C):
        t = k / (n - 1); d = (C[min(k + 1, n - 1)] - C[max(k - 1, 0)]).normalized(); side = d.cross(V3((0, 0, 1))); side = side.normalized() if side.length > .25 else V3((0, -1, 0)); side = (side - d * side.dot(d)).normalized(); u = side.cross(d).normalized(); u = u if u.z > 0 else -u; r = .034 + .024 * min(1, t * 5) - .006 * t; hang = max(0, (t - .30) / .70) ** 1.3 * .30; ring = []
        for j in range(40):
            a = j / 40 * math.tau; c, q = math.cos(a), math.sin(a); v = p + side * (q * r * (1 if c > 0 else 1 - .45 * min(1, hang * 5) * -c)) + u * (c * r if c > 0 else c * r * .9)
            if c < 0: v += V3((0, 0, c * hang)) - d * (-c * hang * .10); v += side * (.006 * math.sin(c * 9 + t * 11) * min(1, hang * 6))
            ring.append(v)
        RR.append(ring)
    thick(mesh('sleeve', *loft(RR), WHITE), .004); rim = RR[-1]
    for off, w, mat in ((.0, .0045, RED),): mesh('sleeve cord', *loft([[q + (q - C[-1]).normalized() * w * math.cos(b) + (C[-1] - C[-2]).normalized() * w * math.sin(b) for q in rim] for b in (j / 8 * math.tau for j in range(9))]), mat)

# ---------- hands: finger bones as soft rods, melted together
def hand(M, s, curl, name):
    b = Bag(); at = lambda x, y, z: M @ V3((x * s, y, z))   # x to the thumb, y along the fingers, z back of the hand
    b.add(*tube([at(0, -.085, 0), at(0, -.03, 0), at(0, .004, 0)], lambda t: .0205 - .004 * t, 14))
    for x, l in ((.024, .058), (.0085, .064), (-.0075, .060), (-.0225, .049)): 
        k = [(.24, .010), (.5, .008), (1, .0066)]; b.add(*tube([at(x * .62, .000, 0), at(x * .9, .035, .001), at(x, .078, .001)], lambda t: .0118 - .001 * t, 12)); y, z, a = .078, .001, .15
        Q = [(x, y, z)]
        for f in (.42, .32, .26): a += curl * (.8 + .25 * abs(x) / .024); y += math.cos(a) * l * f; z -= math.sin(a) * l * f; Q.append((x * (1 + .10 * len(Q)), y, z))
        b.add(*tube([at(*q) for q in Q], lambda t: .0084 - .0030 * t, 22))
    b.add(*tube([at(.014, .012, -.002), at(.036, .040, -.010), at(.046, .064, -.013), at(.050, .083, -.014)], lambda t: .0118 - .0050 * t, 18)); return melt(b.done(name, SKIN), .0018, 5)
def frame(o, fwd, up): f = V3(fwd).normalized(); u = V3(up); u = (u - f * u.dot(f)).normalized(); x = f.cross(u); return Matrix.Translation(o) @ Matrix((x, f, u)).transposed().to_4x4()
hand(frame((.200, -.140, .955), (-.10, -.38, -.92), (.95, -.25, 0)), 1, .30, 'left hand'); hand(frame((-.226, -.245, 1.255), (.10, -.95, .22), (-.10, -.22, -.97)), -1, .24, 'right hand')

# ---------- red hakama with real pleats
def saw(x): x %= 1; return x / .82 if x < .82 else (1 - x) / .18
HZ = [1.150 - 1.075 * (k / 70) for k in range(71)]; rows = []
for z in HZ:
    t = (1.150 - z) / 1.075; w, f, b = .130 + .150 * t ** .8, .112 + .085 * t ** .85, .088 + .130 * t ** .8; row = []
    for j in range(480):
        a = j / 480 * math.tau; p = saw(a / math.tau * 26) * (.004 + .021 * t); g = .012 * t * t * math.sin(a * 3 + 1) + .008 * t * math.sin(a * 5 + 2.2); d = f if math.cos(a) > 0 else b; row.append(V3((math.sin(a) * (w + p + g) + .015 * t * t, -math.cos(a) * (d + p + g) + .02 * t * t, z + .010 * t * math.sin(a * 2 + .6))))
    rows.append(row)
thick(mesh('hakama', *loft(rows), RED), .003)
belt = lambda z, h, off, mat, nm: thick(mesh(nm, *loft([[torso(j / 96 * math.tau, zz, off + (.0015 if 0 < k < 3 else 0)) for j in range(96)] for k, zz in enumerate((z, z + h * .33, z + h * .66, z + h))]), mat), .004, 1)
belt(1.118, .044, .0065, RED, 'waist band'); belt(1.128, .010, .0125, DARKRED, 'waist cord'); bow = Bag(); c = onbody(0, 1.140, .020)
for s in (1, -1):
    bow.add(*lock([c, c + V3((s * .035, -.016, .020)), c + V3((s * .074, -.010, .010)), c + V3((s * .060, -.004, -.014)), c + V3((s * .010, -.004, -.004))], .030, .004, lambda p: V3((0, -.3, 1)), 30, .5, .5)); bow.add(*lock([c, c + V3((s * .022, -.012, -.07)), c + V3((s * .034, -.030, -.20)), c + V3((s * .046, -.046, -.33))], .030, .003, lambda p: V3((0, -1, 0)), 30, .55, .85))
bow.add(*ball(c + V3((0, -.010, 0)), (.014, .010, .015))); bow.done('bow', RED)

# ---------- feet: white tabi in straw sandals
for s in (1, -1):
    x = .062 * s; y0 = -.03 if s > 0 else .0; b = Bag(); b.add(*tube([(x, y0 + .055, .055), (x, y0 + .01, .050), (x + .004 * s, y0 - .07, .040), (x + .006 * s, y0 - .125, .036)], lambda t: .031 - .012 * t, 24)); b.add(*ball((x - .010 * s, y0 - .128, .036), (.014, .026, .013))); b.add(*ball((x + .014 * s, y0 - .118, .035), (.017, .026, .012))); b.add(*tube([(x, y0 + .045, .05), (x, y0 + .045, .20)], .034, 10)); melt(b.done('tabi', WHITE), .003, 4)
    sole = [[V3((x + (.040 - .006 * math.sin(a)) * math.cos(a) * g, y0 - .035 + .125 * math.sin(a) * g, z)) for a in (j / 40 * math.tau for j in range(40))] for z, g in ((0, .97), (.004, 1), (.020, 1), (.024, .97))]; mesh('sandal', *loft(sole, caps=True), STRAW); mesh('sandal strap', *tube([(x - .034, y0 - .02, .026), (x - .018, y0 - .075, .058), (x, y0 - .100, .056), (x + .018, y0 - .075, .058), (x + .034, y0 - .02, .026)], .0055), RED)

# ---------- tail: a core and hundreds of tufts
TP = [(.02, .10, 1.02), (.10, .22, .88), (.27, .30, .72), (.43, .27, .80), (.50, .22, 1.02), (.44, .20, 1.22), (.36, .20, 1.36)]; TC = spline(TP, 80); trad = lambda t: .022 + .100 * math.sin(math.pi * min(1, t * .98 + .02) ** .85) ** 1.15; mesh('tail', *tube(TP, lambda t: trad(t) * .9, 80, 28), FUR); TG, TO, TT, TR = [], [], [], []
for k in range(3000):
    t = .02 + .955 * (k + .5) / 3000; i = t * 78; q = TC[int(i)].lerp(TC[int(i) + 1], i % 1); d = (TC[int(i) + 1] - TC[int(i)]).normalized(); x = d.orthogonal().normalized(); a = k * 2.39996; o = x * math.cos(a) + d.cross(x) * math.sin(a); r = trad(t); l = R.uniform(.075, .150) * (.55 + 4 * r); 
    TG.append(arr([q + o * r * .72, q + o * (r + .004) + d * l * .40, q + o * (r + .012) + d * l * .75, q + o * (r + .004) + d * l * 1.12], 12)); TO.append([tuple(o)]); TT.append(t + .03 * math.sin(a * 3)); TR.append(.003 + .030 * r)
mix = np.clip((np.repeat(TT, 20) - .76) / .09, 0, 1)[:, None]; W, T = hair.rgb('#f4f0f4'), hair.rgb('#e0603f'); hair.grow('tail fur', hair.bunch(np.array(TG), np.array(TO), 20, TR, tip=.5, frizz=.003, stray=.06), .00020, (W * (1 - mix) + T * mix) * .85, W * (1 - mix) + T * mix, HM_)

# ---------- hair ornament and fox fire
orn = Bag(); c = skull(math.radians(66), .165, .028)
for k in range(5): a = k / 5 * math.tau; u = V3((-.25, math.cos(a), math.sin(a))); orn.add(*ball(c + V3((.004, math.cos(a) * .012, math.sin(a) * .012)), (.005, .0088, .0088), 16, 10))
onhead(orn.done('flower', RED)); g = Bag(); g.add(*ball(c + V3((.009, 0, 0)), .0048, 14, 9)); 
for k in (-1, 1): g.add(*ball(c + V3((.010, k * .010 - .002, -.074 - .010 * k)), .0088, 18, 12))
onhead(g.done('bells', GOLD)); r = Bag(); [r.add(*tube([c + V3((.004, k * .004, -.008)), c + V3((.012, k * .008, -.040)), c + V3((.010, k * .010 - .002, -.066 - .010 * k))], .0016, 12, 8)) for k in (-1, 1)]; onhead(r.done('cords', RED))
F = V3((-.224, -.375, 1.375)); flame = lambda s, h: loft([[F + V3((s * abs(math.sin(math.pi * t ** .62)) ** .9 * (1 - .25 * t) * math.cos(a) + .016 * math.sin(t * 5) * t, s * abs(math.sin(math.pi * t ** .62)) ** .9 * (1 - .25 * t) * math.sin(a), h * t - .035)) for a in (j / 24 * math.tau for j in range(24))] for t in ((k + .02) / 24 for k in range(25))], caps=True)
glowing = [mesh('fox fire', *flame(.034, .135), FIRE), mesh('fox fire core', *flame(.019, .085), CORE)]

# ---------- light, camera
model = [o for o in scene.objects if o.type == 'MESH' and o not in glowing]; tris = sum(len(p.vertices) - 2 for o in model for p in o.data.polygons)
bad = [o.name for o in model if not len(o.data.polygons) or not all(math.isfinite(c) for v in o.data.vertices for c in v.co)]; assert not bad, bad
top_z = max((o.matrix_world @ v.co).z for o in model if o.name == 'head' for v in o.data.vertices); assert 1.6 < top_z < 1.75, top_z
bpy.ops.wm.save_as_mainfile(filepath=OUT + '/zenko.blend', compress=True) if 'face' in sys.argv[-1] or len(sys.argv) < 4 else None; print('time model', round(time.time() - T0)); print('triangles', tris, 'height', round(top_z, 3))
def light(kind, loc, look, e, col, size=1): l = bpy.data.lights.new(kind, kind); l.energy = e; l.color = col; o = bpy.data.objects.new(kind, l); o.location = loc; o.rotation_euler = (V3(look) - V3(loc)).to_track_quat('-Z', 'Y').to_euler(); scene.collection.objects.link(o); setattr(l, 'size' if kind == 'AREA' else 'shadow_soft_size', size); return o
# night street: wet floor, a dark torii, neon tubes far behind, a camera flash in front
mesh('floor', *loft([[V3((x, y, 0)) for x in (-12, 12)] for y in (-8, 12)], close=False), paint('wet floor', '#0a0a12', .16, bump=.3, bscale=6)); tor = Bag()
for s in (1, -1): tor.add(*tube([(s * 1.25, 2.4, 0), (s * 1.16, 2.4, 2.35)], .085, 4, 28))
tor.add(*tube([(-1.6, 2.4, 1.98), (1.6, 2.4, 1.98)], .06, 4, 20)); tor.add(*loft([[V3((x, 2.4 + y, 2.40 + .12 * (x / 1.9) ** 2 + z)) for y, z in ((-.10, 0), (.10, 0), (.13, .12), (-.13, .12))] for x in (k / 12 * 1.9 for k in range(-12, 13))], caps=True)); tor.done('torii', paint('torii', '#8a0f16', .3, coat=.4))
NR, NB, NW = paint('neon red', '#ff2a20', glow=22), paint('neon blue', '#2f7bff', glow=20), paint('neon pink', '#ff5fa8', glow=14)
for P, mat in (([(-2.6, 5, 1.95), (-.75, 5, 1.80)], NR), ([(.9, 5.5, 1.62), (2.3, 5.5, 1.70)], NB), ([(-2.2, 6, .5), (-2.2, 6, 1.5)], NB), ([(2.7, 5, .3), (2.7, 5, 2.3)], NR), ([(-.9, 7, 2.9), (1.6, 7, 2.9)], NW)): mesh('neon', *tube(P, .035, 6, 12), mat)
light('AREA', (-2.2, 1.0, 1.9), (0, 0, 1.35), 48, (1, .12, .10), .7); light('AREA', (2.2, 1.0, 1.7), (0, 0, 1.3), 55, (.18, .38, 1), .7); light('AREA', (0, 1.6, 2.7), (0, 0, 1.5), 25, (.75, .8, 1), .6); light('POINT', F, (0, 0, 0), 1.2, (.25, .55, 1), .05)
w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.30, .42, .9, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .035
scene.render.engine = 'CYCLES'; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True; scene.cycles.max_bounces = 10; scene.cycles.transmission_bounces = 8; scene.cycles.diffuse_bounces = 4; scene.cycles.glossy_bounces = 5; scene.cycles_curves.shape = 'RIBBONS'; scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'; cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); scene.collection.objects.link(cam); scene.camera = cam; cam.data.dof.use_dof = True
from PIL import Image, ImageFilter, ImageChops
def glow(path):  # soft bloom like a night photo
    im = Image.open(path).convert('RGB'); hot = im.point(lambda v: max(0, v - 150) * 2); s = im.width / 1000; im = ImageChops.screen(im, hot.filter(ImageFilter.GaussianBlur(9 * s)).point(lambda v: int(v * .34))); im = ImageChops.screen(im, hot.filter(ImageFilter.GaussianBlur(38 * s)).point(lambda v: int(v * .26))); im.save(path)
VIEWS = {'mouth': ((-.22, -1.75, 1.52), (0, 0, 1.482), 380, 900, 900, 13), 'eyes': ((-.22, -1.75, 1.60), (0, 0, 1.533), 330, 1200, 600, 13), 'full': ((-.7, -5.2, 1.15), (.09, 0, .88), 82, 1000, 1500, 60), 'face': ((-.22, -1.75, 1.60), (0, 0, 1.525), 135, 1000, 1250, 13), 'back': ((2.4, 4.6, 1.5), (.12, .1, .86), 85, 800, 1200, 60), 'side': ((-4.6, -2.6, 1.3), (.05, 0, .86), 85, 800, 1200, 60)}
for name in (sys.argv[3].split(',') if len(sys.argv) > 3 else VIEWS):
    loc, look, lens, x, y, power = VIEWS[name]; cam.location = loc; cam.rotation_euler = (V3(look) - V3(loc)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens;  cam.data.dof.focus_distance = (V3(look) - V3(loc)).length - .08; cam.data.dof.aperture_fstop = 8 if name in ('eyes', 'mouth') else 5.6 if name == 'face' else 2.8; scene.render.resolution_x, scene.render.resolution_y = x, y; scene.render.resolution_percentage = int(os.environ.get('SCALE', 100))
    flash = light('AREA', V3(loc) + V3((.10, 0, .16)), look, power * .55, (1, .95, .90), .16); key = light('AREA', V3(look) + V3((.95, -1.15, .75)) * (1 if power < 20 else 2.2), look, power * (.95 if power < 20 else 1), (1, .90, .80), .45)
    for o in scene.objects:
        if o.name.startswith(('torii', 'neon')): o.hide_render = name in ('back', 'side')
    scene.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True); print('time', name, round(time.time() - T0)); glow(scene.render.filepath); bpy.data.objects.remove(flash); bpy.data.objects.remove(key)
