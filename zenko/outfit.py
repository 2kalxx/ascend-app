"""Fabric study on a dress form: satin, pleats, lace, leather, frayed cuts, chain. Everything from scratch.
First, side by side: python3 outfit.py <out> 0 blouse & python3 outfit.py <out> 0 skirt & wait   (cloth simulation, saved in <out>)
Then: python3 outfit.py <out> <samples> <views: full,top,skirt,lace>   (SCALE=50 renders smaller)"""
import sys, os, math, random, bpy, numpy as np
from mathutils import Vector as V3, noise
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageDraw, ImageFilter
from parts import *
OUT, N, VIEWS = sys.argv[1], int(sys.argv[2]), sys.argv[3].split(','); os.makedirs(OUT, exist_ok=True); R = random.Random(7); TAU = math.tau
bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene

# ---------- dress form: height, half width, front, back
FORM = [(.86, .168, .108, .122), (.94, .166, .106, .122), (1.00, .142, .094, .102), (1.065, .118, .086, .082), (1.12, .124, .094, .082), (1.19, .137, .112, .087), (1.25, .146, .119, .092), (1.31, .155, .104, .095), (1.37, .164, .082, .092), (1.405, .156, .070, .082), (1.430, .118, .060, .070), (1.448, .070, .052, .058), (1.462, .053, .050, .052), (1.54, .049, .046, .048)]
def body(a, z, off=0):
    w, f, b = (lerp_table([(q[0], q[i]) for q in FORM], z) for i in (1, 2, 3)); return V3((math.sin(a) * (w + off), -math.cos(a) * ((f if math.cos(a) > 0 else b) + off), z))
rows = lambda z0, z1, n: [z0 + (z1 - z0) * k / (n - 1) for k in range(n)]
LINEN = paint('linen', '#8d8781', .85, bump=.35, bscale=2600, sheen=.3); form = mesh('form', *loft([[body(j / 96 * TAU, z) for j in range(96)] for z in rows(.86, 1.54, 90)], caps=True), LINEN)
LEG = [(.03, .072, .030), (.10, .072, .033), (.20, .074, .044), (.33, .077, .057), (.44, .079, .051), (.50, .080, .055), (.62, .084, .068), (.78, .088, .082), (.90, .088, .086)]
def leg(s, a, z, off=0): c, r = (lerp_table([(q[0], q[i]) for q in LEG], z) for i in (1, 2)); back = .010 * math.sin(math.pi * min(1, max(0, (z - .10) / .40))); return V3((s * c + math.sin(a) * (r + off), back - math.cos(a) * (r + off) * 1.04, z))

# ---------- drawn pictures: lace, and masks with frayed cuts
def lace(path, n=2048):
    """Own flower lace, tiles sideways and upwards. White = thread, grey = net. Flowers first, then curled vines grow into every gap."""
    im = Image.new('L', (n, n), 0); d = ImageDraw.Draw(im); busy = np.zeros((128, 128), int); g = 32
    for k in range(-n, 2 * n, g): d.line([(k, 0), (k + n, n)], fill=165, width=4); d.line([(k, 0), (k - n, n)], fill=165, width=4)
    def tile(P, f):
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                Q = [(x + ox, y + oy) for x, y in P]
                if max(q[0] for q in Q) > -20 and min(q[0] for q in Q) < n + 20 and max(q[1] for q in Q) > -20 and min(q[1] for q in Q) < n + 20: f(Q)
    stroke = lambda P, w, f=255: tile(P, lambda Q: d.line(Q, fill=f, width=w, joint='curve')); fill = lambda P, f=205: tile(P, lambda Q: d.polygon(Q, fill=f)); cell = lambda x, y: (int(y // 16) % 128, int(x // 16) % 128)
    def dot(x, y, q): fill([(x + q * math.cos(a), y + q * math.sin(a)) for a in np.linspace(0, TAU, 16)], 255)
    def leaf(x, y, a, l, w=.34):
        c, s = math.cos(a), math.sin(a); at = lambda u, v: (x + u * c - v * s, y + u * s + v * c); h = lambda t: math.sin(math.pi * t ** .8) * l * w; T = np.linspace(0, 1, 22); P = [at(t * l, h(t)) for t in T] + [at(t * l, -h(t)) for t in T[::-1]]; fill(P, 150); stroke(P, 7); stroke([(x, y), at(l * .92, 0)], 6)
        for t in np.linspace(.15, .75, 6):
            for e in (1, -1): stroke([at(t * l, 0), at((t + .14) * l, h(t + .14) * .9 * e)], 3)
    def flower(x, y, r, a0, m=6):
        for k in range(m):
            a = a0 + k * TAU / m; pet = lambda t: (lambda q, rr: (x + math.cos(a + q) * rr, y + math.sin(a + q) * rr))((t - .5) * TAU / m * 1.22, r * (.14 + .86 * math.sin(math.pi * t) ** .40) * (1 + .04 * math.sin(t * 34))); P = [pet(t) for t in np.linspace(0, 1, 46)]; fill(P, 150); stroke(P, 10)
            for t in np.linspace(.16, .84, 8): q = pet(t); stroke([(x + (q[0] - x) * .2, y + (q[1] - y) * .2), (x + (q[0] - x) * .84, y + (q[1] - y) * .84)], 3)
        for k in range(16): a = k * TAU / 16; q = r * R.uniform(.24, .42); u, v = x + math.cos(a) * q, y + math.sin(a) * q; stroke([(x, y), (u, v)], 5); dot(u, v, 10)
        dot(x, y, r * .10); [busy.__setitem__(cell(x + q * math.cos(a), y + q * math.sin(a)), 1) for q in np.arange(0, r + 14, 9) for a in np.linspace(0, TAU, 90)]
    for x, y, q in ((380, 420, 250), (1370, 1010, 285), (520, 1500, 235), (1560, 250, 215), (1200, 1760, 180)): flower(x, y, q, q)
    def scroll(x, y, a, l, turn): return [(x, y)] + [(x := x + math.cos(a) * l / 70, y := y + math.sin(a) * l / 70) for k in range(70) if (a := a + turn * (.25 + 3.4 * (k / 70) ** 2.6) / 70) is not None]
    for l, tries in ((760, 1500), (520, 2500), (340, 4000), (200, 5000)):
        for _ in range(tries):
            P = scroll(R.uniform(0, n), R.uniform(0, n), R.uniform(0, TAU), l, R.choice((1, -1)) * R.uniform(3.6, 4.8)); side = [(px_ + math.sin(b) * e * l * .07, py - math.cos(b) * e * l * .07) for (px_, py), (qx, qy) in zip(P[::3], P[1::3]) for b in [math.atan2(qy - py, qx - px_)] for e in (-1, 0, 1)]; C = {cell(*q) for q in side}
            if sum(busy[c] for c in C) > .06 * len(C): continue
            for c in C: busy[c] = 1
            stroke(P, max(6, l // 58)); dot(*P[-1], max(8, l // 42)); turn = 1 if (P[-1][0] - P[40][0]) * (P[41][1] - P[40][1]) - (P[-1][1] - P[40][1]) * (P[41][0] - P[40][0]) < 0 else -1
            for k in range(6, 44, 12): b = math.atan2(P[k + 1][1] - P[k][1], P[k + 1][0] - P[k][0]); leaf(*P[k], b - turn * .9, l * .17); 
    im.filter(ImageFilter.GaussianBlur(.8)).save(path); return path
def cuts(path, size, C, seed):
    """Fabric mask: white cloth, black holes. C: (u, v, half length in px, half height in px, tilt). Loose threads stay across the hole."""
    w, h = size; im = Image.new('L', size, 255); d = ImageDraw.Draw(im); q = random.Random(seed)
    for u, v, L, Hh, tilt in C:
        cx, cy = u * w, (1 - v) * h; c, s = math.cos(tilt), math.sin(tilt); at = lambda x, y: (cx + x * c - y * s, cy + x * s + y * c); top, bot = [], []; j = [q.uniform(0, 9) for _ in range(4)]
        for t in np.linspace(-1, 1, 160): e = (1 - abs(t) ** 2.2) * Hh; n = lambda k: 1 + .16 * noise.noise((t * 5 + j[k], j[k], 0)) + .07 * noise.noise((t * 30, j[k], 3)); top.append((t * L, -e * n(0))); bot.append((t * L, e * n(1) * .85))
        d.polygon([at(*p) for p in top + bot[::-1]], fill=0)
        for k in range(int(L * .75)):                                                      # short fibres along both edges
            P, e = (top, 1) if k % 2 else (bot, -1); x, y = P[q.randrange(4, 156)]; l = min(abs(y) * 1.4, q.uniform(3, 17)); d.line([at(x, y - 3 * e), at(x + q.uniform(-4, 4), y + e * l * .6), at(x + q.uniform(-7, 7), y + e * l)], fill=255, width=q.choice((1, 1, 2)))
        for k in range(int(L / 9)): i = q.randrange(14, 146); b = min(155, max(4, i + q.randrange(-7, 8))); m = ((top[i][0] + bot[b][0]) / 2 + q.uniform(-6, 6), (top[i][1] + bot[b][1]) / 2); d.line([at(top[i][0], top[i][1] - 4), at(*m), at(bot[b][0], bot[b][1] + 4)], fill=255, width=q.choice((1, 2)), joint='curve')
    im.save(path); return path
def cloth(name, color, rough, weave, mask=None, uvscale=None, sheen=.25, aniso=0, stretch=(1, 1), alpha_gain=1, bump=.25):
    """Fabric: weave as fine bump in UV space, holes by a mask. uvscale: threads around and up."""
    m = paint(name, color, rough, sheen=sheen); N_, L = m.node_tree.nodes, m.node_tree.links; b = N_['Principled BSDF']; b.inputs['Anisotropic'].default_value = aniso; uv = N_.new('ShaderNodeTexCoord')
    def wave(axis, k): q = N_.new('ShaderNodeTexWave'); q.bands_direction = axis; q.inputs['Scale'].default_value = k; q.inputs['Distortion'].default_value = .6; q.inputs['Detail Scale'].default_value = 3; L.new(uv.outputs['UV'], q.inputs['Vector']); return q.outputs['Fac']
    if weave: mul = N_.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; L.new(wave('X', uvscale[0]), mul.inputs[0]); L.new(wave('Y', uvscale[1]), mul.inputs[1]); bp = N_.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .0002; L.new(mul.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    if mask: t = N_.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(mask); t.image.colorspace_settings.name = 'Non-Color'; mp = N_.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (*stretch, 1); L.new(uv.outputs['UV'], mp.inputs['Vector']); L.new(mp.outputs[0], t.inputs['Vector']); L.new(t.outputs[0], b.inputs['Alpha'])
    return m

# ---------- cloth simulation: pinned rows stay, the rest falls and wrinkles
def collide(o, t=.002): o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = t; o.collision.cloth_friction = 12; return o
def drape(o, pin, frames, grow=0, bend=.05, tension=15, mass=.25, gap=.003):
    """grow: how much bigger the cloth wants to be (this makes the wrinkles). pin: vertex -> 0..1."""
    g = o.vertex_groups.new(name='pin'); [g.add([v.index], w, 'REPLACE') for v in o.data.vertices if (w := pin(v.index)) > 0]
    m = o.modifiers.new('cloth', 'CLOTH'); s, c = m.settings, m.collision_settings; s.quality = 5; s.mass = mass; s.tension_stiffness = s.compression_stiffness = tension; s.shear_stiffness = 5; s.bending_stiffness = bend; s.air_damping = 2; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1; s.shrink_min = -grow; c.distance_min = gap; c.use_self_collision = True; c.self_distance_min = .002; c.collision_quality = 2; m.point_cache.frame_end = frames + 1
    for f in range(1, frames + 1): scene.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get(); n = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = n; n.shade_smooth(); return o
def tube_uv(o, m, k):  # m around, k rows
    uv = o.data.uv_layers.new(name='UVMap').data
    for p in o.data.polygons:
        J = [o.data.loops[l].vertex_index % m for l in p.loop_indices]; wrap = max(J) - min(J) > 2
        for l, j in zip(p.loop_indices, J): uv[l].uv = ((j + m if wrap and j < 2 else j) / m, o.data.loops[l].vertex_index // m / (k - 1))
def curl(o, m, k, C, size, px, h=.0045):  # the edges of a cut lift a little
    for v, nn in zip(o.data.vertices, [v.normal.copy() for v in o.data.vertices]):   # read all normals first: moving a point resets them
        u, w = v.index % m / m, v.index // m / (k - 1)
        for cu, cv, L, Hh, tilt in C:
            dx, dy = (u - cu) * size[0], (cv - w) * size[1]; x, y = dx * math.cos(tilt) + dy * math.sin(tilt), -dx * math.sin(tilt) + dy * math.cos(tilt); t = min(1, abs(x) / L); q = math.exp(-((abs(y) - Hh * (1 - t ** 2.2)) / px) ** 2) * (1 - t ** 4); v.co += nn * h * q
M1, K1, M2, K2 = 224, 112, 280, 60
CUT1 = [(.905, .235, 250, 82, .22), (.085, .20, 300, 96, -.16), (.935, .085, 170, 44, .05)]; CUT2 = [(.925, .34, 330, 92, .30), (.935, .17, 230, 60, .12), (.075, .16, 290, 84, -.25)]; SZ1, SZ2 = (8192, 4096), (8192, 3072)
Z1 = rows(1.055, 1.452, K1); blouse = mesh('blouse', *loft([[body(j / M1 * TAU, z, .006 + .010 * math.sin(math.pi * k / K1) ** .7) for j in range(M1)] for k, z in enumerate(Z1)]), cloth('satin', '#efe9e2', .24, True, cuts(OUT + '/cut1.png', SZ1, CUT1, 3), (620, 420), .10, .6, bump=.06)); tube_uv(blouse, M1, K1)
P = 20; assert M2 % P == 0
def pleat(j, k):  # sharp knife pleats, deeper towards the hem
    t = k / (K2 - 1); z = 1.070 - .455 * t; a = j / M2 * TAU; f = (j / M2 * P) % 1; r = f / .82 if f < .82 else (1 - f) / .18; base = body(a, max(z, .93), .010); grow_ = .012 + .115 * max(0, (1.0 - z) / .39) ** .9 if z < 1.0 else .012 * (1.07 - z) / .07; d = V3((math.sin(a), -math.cos(a), 0)); q = base + d * (grow_ + (.004 + .024 * t) * (r - .6)); return V3((q.x, q.y, z))
skirt = mesh('skirt', *loft([[pleat(j, k) for j in range(M2)] for k in range(K2 - 1, -1, -1)]), cloth('wool', '#09090c', .50, True, cuts(OUT + '/cut2.png', SZ2, CUT2, 5), (900, 380), .10, bump=.5)); tube_uv(skirt, M2, K2)
collide(form); legs = []
for s in (1, -1): legs.append(collide(mesh('leg', *loft([[leg(s, j / 64 * TAU, z) for j in range(64)] for z in rows(.03, .90, 80)], caps=True), LINEN)))
for o, run in ((blouse, lambda: drape(blouse, lambda i: 1 if i // M1 < 8 or i // M1 > K1 - 12 else 0, 24, grow=.040, bend=.12)), (skirt, lambda: drape(skirt, lambda i: 1 if i // M2 > K2 - 9 else 0, 12, grow=.002, bend=14, tension=40, mass=.22, gap=.004))):
    f = f'{OUT}/{o.name}.npy'
    if VIEWS == [o.name]: run(); np.save(f, np.array([v.co for v in o.data.vertices])); sys.exit()
    if VIEWS[0] in ('blouse', 'skirt'): continue
    o.data.vertices.foreach_set('co', np.load(f).astype('f4').ravel()); o.data.update()
curl(blouse, M1, K1, CUT1, SZ1, 16); curl(skirt, M2, K2, CUT2, SZ2, 20, .006)
BV = [v.co.copy() for v in blouse.data.vertices]; BN = [v.normal.copy() for v in blouse.data.vertices]; SV = [v.co.copy() for v in skirt.data.vertices]; SN = [v.normal.copy() for v in skirt.data.vertices]
for o in (blouse, skirt): soft(thick(o, .0009))
LT = lace(OUT + '/lace_map.png')
for s in (1, -1): o = mesh('tights', *loft([[leg(s, j / 128 * TAU, z, .0012) for j in range(128)] for z in rows(.03, .90, 120)]), cloth('lace', '#1a1018', .5, False, LT, stretch=(2, 4.2))); tube_uv(o, 128, 120)
o = mesh('lining', *loft([[SV[k * M2 + j] - SN[k * M2 + j] * .007 for j in range(M2)] for k in range(3, K2 - 8)]), cloth('lining lace', '#3a1c2c', .5, False, LT, stretch=(5, 2.4))); tube_uv(o, M2, K2 - 11)

# ---------- sewing: stitches, buttons, collar, ribbon, belt, chain
def on(V, Nn, m, k, u, off=.0004): i = k * m + int(u * m) % m; return V[i] + Nn[i] * off
def stitch(bag, V, Nn, m, path, off=.0009):  # path: (row, column) pairs; dashes 3 mm long with gaps
    C = [V[int(k) * m + int(j) % m] + Nn[int(k) * m + int(j) % m] * off for k, j in path]; run = 0
    for a, b in zip(C, C[1:]):
        l = (b - a).length; n = max(1, round(l / .0040))
        for q in range(n): bag.add(*tube([a.lerp(b, (q + .12) / n), a.lerp(b, (q + .72) / n)], .00026, 3, 5))
sw, sb = Bag(), Bag(); stitch(sb, SV, SN, M2, [(3, j) for j in range(M2 + 1)])
def side(c, k): return c + 4 * math.sin(math.pi * k / K1)
for d in (-5, 5): stitch(sw, BV, BN, M1, [(k, d) for k in range(3, K1 - 8)])
for c in (30, -30): stitch(sw, BV, BN, M1, [(k, side(c, k) if c > 0 else -side(-c, k)) for k in range(3, 80)])
sw.done('white thread', paint('white thread', '#d8d0c6', .7)); sb.done('black thread', paint('black thread', '#34343c', .6)); btn = Bag(); hole = Bag()
for k in range(9, K1 - 12, 15):
    i = k * M1; c, n = BV[i] + BN[i] * .0016, BN[i]; u = n.cross(V3((0, 0, 1))).normalized(); w = u.cross(n); disc = lambda r, h: [c + (u * math.cos(a) + w * math.sin(a)) * r + n * h for a in (q / 32 * TAU for q in range(32))]; btn.add(*loft([disc(.0050, -.001), disc(.0056, .0002), disc(.0052, .0014), disc(.0042, .0012), disc(.0036, .0006)], caps=True))
    for x, y in ((1, 1), (1, -1), (-1, 1), (-1, -1)): hole.add(*ball(c + (u * x + w * y) * .0011 + n * .0007, .00048, 8, 6))
btn.done('buttons', paint('pearl', '#f1e8e2', .18, coat=.8)); hole.done('button holes', paint('hole', '#4a413d', .8))
SAT = cloth('collar satin', '#efe9e2', .24, False, sheen=.10, aniso=.6); nk = [(a, V3((math.sin(a) * .058, -math.cos(a) * .056, 0))) for a in (math.radians(14 + 332 * k / 80) for k in range(81))]; col = []
for t in range(15): q = t / 14; col.append([p * (1 + (.06 * math.sin(q * math.pi) if q < .5 else .06 + .52 * (q - .5) ** 1.1)) + V3((0, 0, 1.446 + (.040 * q / .5 if q < .5 else .040 + .004 * math.sin((q - .5) * 6.28) - (.052 + .034 * max(0, math.cos(a)) ** 6) * (q - .5) * 2 + 0))) for a, p in nk])
soft(thick(mesh('collar', *loft(col, close=False), SAT), .0014), 2)
RIB = cloth('ribbon', '#0c0c10', .30, False, sheen=.2, aniso=.5); rb = Bag(); c0 = V3((0, -.064, 1.448))
def band(P, w, twist=0):  # flat ribbon along a path
    C = spline(P, 40); F = []
    for k, p in enumerate(C): d = (C[min(39, k + 1)] - C[max(0, k - 1)]).normalized(); s = d.cross(V3((0, -1, 0))).normalized(); s = Matrix.Rotation(twist * math.sin(k / 39 * math.pi), 3, d) @ s; ww = w * min(1, .45 + k / 14); F.append([p + s * ww * (q / 6 - .5) + V3((0, -.0022 * math.sin(q / 6 * math.pi), 0)) for q in range(7)])
    rb.add(*loft(F, close=False))
fr = lambda x, z, off=.012: (lambda h: h + V3((0, -off, 0)))(min((v for v in BV if abs(v.z - z) < .006 and v.y < 0), key=lambda v: abs(v.x - x)))
for s in (1, -1):
    band([c0, c0 + V3((s * .024, -.010, .014)), c0 + V3((s * .050, -.012, .004)), c0 + V3((s * .046, -.016, -.014)), c0 + V3((s * .020, -.012, -.008)), c0], .017, .5 * s); band([c0 + V3((0, -.004, 0)), fr(s * .012, 1.41), fr(s * .020, 1.36, .010), fr(s * .030, 1.30, .009)], .018, .7 * s)
thick(rb.done('ribbon', RIB), .0008); ST = paint('steel', '#c9ccd2', .20, metal=1); kn = Bag(); kn.add(*ball(c0 + V3((0, -.008, 0)), (.0085, .006, .0095), 20, 12)); kn.done('knot', RIB)
LEA = paint('leather', '#121214', .38, coat=.25, bump=.45, bscale=420); bz, bh = 1.050, .034; belt = lambda z, off: [body(j / 160 * TAU, z, off) for j in range(160)]; cr = [belt(bz, .016), belt(bz, .0235), belt(bz + .003, .0252), belt(bz + bh / 2, .0260), belt(bz + bh - .003, .0252), belt(bz + bh, .0235), belt(bz + bh, .010)]; mesh('belt', *loft(cr), LEA); bs = Bag()
for z in (bz + .0045, bz + bh - .0045): C = belt(z, .0260); [bs.add(*tube([a.lerp(b, .05), a.lerp(b, .6)], .00030, 3, 5)) for a, b in zip([p.lerp(q, f) for p, q in zip(C, C[1:] + C[:1]) for f in (0, .5)], [p.lerp(q, f) for p, q in zip(C, C[1:] + C[:1]) for f in (.5, 1)])]
bs.done('belt thread', paint('belt thread', '#4a4a50', .6)); me = Bag(); yb = body(0, bz + bh / 2, .0305).y; cz = bz + bh / 2; F = [V3((x * .021, yb, cz + z * .0215)) for x, z in ((-1, -.8), (-.8, -1), (.8, -1), (1, -.8), (1, .8), (.8, 1), (-.8, 1), (-1, .8), (-1, -.8))]; [me.add(*tube([a, b], .0024, 6, 10)) for a, b in zip(F, F[1:])]; me.add(*tube([V3((-.021, yb, cz)), V3((0, yb - .003, cz)), V3((.022, yb - .001, cz))], .0017, 10, 8)); [me.add(*ball(p, .0024, 12, 8)) for p in F]
def ring(c, d, up, a=.0052, b=.0034, r=.00085):  # one chain link
    d = d.normalized(); u = (up - d * up.dot(d)).normalized(); P = [c + d * math.cos(t) * a + u * math.sin(t) * b for t in (k / 18 * TAU for k in range(18))]; Rr = []
    for k, p in enumerate(P): t = (P[(k + 1) % 18] - P[k - 1]).normalized(); o = (p - c).normalized(); w = t.cross(o); Rr.append([p + (o * math.cos(q) + w * math.sin(q)) * r for q in (j / 8 * TAU for j in range(8))])
    me.add(*loft(Rr + Rr[:1]))
skb = BVHTree.FromPolygons(SV, loft([[0] * M2] * K2)[1])
def hang(a0, a1, z0, sag):  # chain that hangs under its own weight and rests on the skirt
    n = 60; C = []
    for k in range(n + 1): t = k / n; a = a0 + (a1 - a0) * t; z = z0 - sag * (1 - (2 * t - 1) ** 2); d = V3((math.sin(a), -math.cos(a), 0)); h = skb.ray_cast(V3((d.x * .6, d.y * .6, z)), -d); p = h[0] if h[0] else body(a, z, .02); r = max(p.dot(d), body(a, bz, .028).dot(d) if z > bz - .01 else 0); C.append(V3((0, 0, z)) + d * (r + .0045))
    C = spline(C, 200); L = 0; last = C[0]; k = 0
    for p, q in zip(C, C[1:]):
        L += (q - p).length
        if L > .0082: out = V3((q.x, q.y, 0)).normalized(); d = q - last; ring(q, d, out if k % 2 else out.cross(d)); last = q; k += 1; L = 0
hang(-1.25, -.55, bz + .002, .085); hang(-1.22, -.58, bz + .002, .125)
for a in (-1.24, -.56): p = body(a, bz + .002, .030); ring(p + V3((0, 0, .004)), V3((0, 0, 1)), V3((math.cos(a), math.sin(a), 0)), .011, .0075, .0014)
me.done('metal', ST); neck = Bag(); neck.add(*ball((0, 0, 1.545), (.050, .047, .012), 40, 12)); [neck.add(*ball((s * .072, 0, .028), (.036, .038, .028), 40, 12)) for s in (1, -1)]; neck.done('cap', paint('wood', '#3b2a20', .35, coat=.5))

# ---------- light, camera
floor = mesh('floor', [(-6, -6, .0), (6, -6, .0), (6, 1.2, .0), (-6, 1.2, .0), (-6, 1.9, .25), (6, 1.9, .25), (-6, 2.2, 4), (6, 2.2, 4)], [(0, 1, 2, 3), (3, 2, 5, 4), (4, 5, 7, 6)], paint('floor', '#5a5a5e', .8)); w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .52, .56, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .25
def light(loc, look, e, col, size): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.color = col; l.size = size; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = (V3(look) - V3(loc)).to_track_quat('-Z', 'Y').to_euler(); scene.collection.objects.link(o)
light((-1.7, -1.9, 2.3), (0, 0, 1.1), 62, (1, .95, .90), .7); light((2.1, -1.2, 1.5), (0, 0, 1), 16, (.80, .88, 1), 1.2); light((1.3, 1.3, 2.2), (0, 0, 1.1), 60, (.9, .94, 1), .5); light((-1.6, 1.0, 1.2), (0, 0, .7), 30, (1, .9, .85), .5)
CAM = {'full': ((-.30, -3.6, 1.05), (0, 0, .82), 75, 900, 1500), 'top': ((-.16, -2.2, 1.35), (0, 0, 1.24), 110, 1100, 1100), 'skirt': ((-.55, -2.1, 1.02), (-.02, 0, .86), 105, 1100, 1100), 'lace': ((-.30, -1.5, .62), (-.05, 0, .50), 105, 1000, 1000)}
scene.render.engine = 'CYCLES'; scene.cycles.samples = N; scene.cycles.use_denoising = True; scene.cycles.transparent_max_bounces = 16; scene.render.resolution_percentage = int(os.environ.get('SCALE', 100)); scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'
for v in VIEWS:
    loc, look, lens, x, y = CAM[v]; c = bpy.data.cameras.new(v); c.lens = lens; o = bpy.data.objects.new(v, c); o.location = loc; o.rotation_euler = (V3(look) - V3(loc)).to_track_quat('-Z', 'Y').to_euler(); scene.collection.objects.link(o); scene.camera = o; scene.render.resolution_x, scene.render.resolution_y = x, y; scene.render.filepath = f'{OUT}/{v}.png'; bpy.ops.render.render(write_still=True)
