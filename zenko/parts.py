"""Small modelling kit: everything is made from numbers here, no downloaded models. Metres, she faces -Y, her left is +X."""
import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

def lerp_table(t, x):  # smooth curve through (x, value) pairs
    xs, ys = np.array(t, float).T; n = len(xs); m = np.gradient(ys, xs); k = int(np.clip(np.searchsorted(xs, x) - 1, 0, n - 2)); h = xs[k + 1] - xs[k]; u = np.clip((x - xs[k]) / h, 0, 1)
    d = np.diff(ys) / np.diff(xs); a, b = m[k], m[k + 1]
    if d[k] == 0: a = b = 0
    else: a, b = (0 if a * d[k] < 0 else math.copysign(min(abs(a), 3 * abs(d[k])), d[k]), 0 if b * d[k] < 0 else math.copysign(min(abs(b), 3 * abs(d[k])), d[k]))
    return float((2*u**3 - 3*u*u + 1) * ys[k] + (u**3 - 2*u*u + u) * h * a + (-2*u**3 + 3*u*u) * ys[k + 1] + (u**3 - u*u) * h * b)

def spline(P, n):  # Catmull-Rom through points, evenly spaced
    P = [Vector(p) for p in P]; Q = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; o = []
    for k in range(1, len(Q) - 2):
        for j in range(24):
            t = j / 24; a, b, c, d = Q[k - 1:k + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    o.append(P[-1]); L = [0]
    for a, b in zip(o, o[1:]): L.append(L[-1] + (b - a).length)
    r = []; k = 0
    for j in range(n):
        s = L[-1] * j / (n - 1)
        while k < len(L) - 2 and L[k + 1] < s: k += 1
        r.append(o[k].lerp(o[k + 1], (s - L[k]) / max(1e-9, L[k + 1] - L[k])))
    return r

def mesh(name, V, F, mat, smooth=True, col=None):
    m = bpy.data.meshes.new(name); m.from_pydata([tuple(v) for v in V], [], F); m.validate(); m.update(); o = bpy.data.objects.new(name, m); (col or bpy.context.scene.collection).objects.link(o)
    for x in mat if isinstance(mat, (list, tuple)) else [mat]: m.materials.append(x)
    if smooth: m.shade_smooth()
    return o

def loft(rings, close=True, caps=False):  # rings: equal-length lists of points
    n = len(rings[0]); V = [p for r in rings for p in r]; F = []
    for k in range(len(rings) - 1):
        for j in range(n if close else n - 1): a, b = k * n + j, k * n + (j + 1) % n; F.append((a, b, b + n, a + n))
    if caps: F += [tuple(range(n))[::-1], tuple(range(len(V) - n, len(V)))]
    return V, F

class Bag:  # collects many small pieces into one object
    def __init__(s): s.V, s.F = [], []
    def add(s, V, F): n = len(s.V); s.V += V; s.F += [tuple(i + n for i in f) for f in F]
    def done(s, name, mat): return mesh(name, s.V, s.F, mat)

def lock(P, w, th, out, n=22, root=.55, peak=.35, curl=0):  # a strand of hair or fur: flat lens, pointed tip. out(p) = direction away from the body
    C = spline(P, n); R = []
    for k, p in enumerate(C):
        t = k / (n - 1); d = (C[min(k + 1, n - 1)] - C[max(k - 1, 0)]).normalized(); o = out(p); o = (o - d * o.dot(d)).normalized(); s = d.cross(o)
        if curl: q = Matrix.Rotation(curl * t, 3, d); o, s = q @ o, q @ s
        f = (root + (1 - root) * math.sin(min(1, t / peak) * math.pi / 2)) if t < peak else max(.012, math.cos((t - peak) / (1 - peak) * math.pi / 2) ** .8); a, b = w * f / 2, th * f
        R.append([p + s * a, p + s * a * .55 + o * b * .75, p + o * b, p - s * a * .55 + o * b * .75, p - s * a, p - o * b * .35])
    return loft(R, caps=True)

def tube(P, r, n=40, m=12):  # r: number or function of t
    C = spline(P, n); R = []; u = Vector((0, 0, 1))
    for k, p in enumerate(C):
        d = (C[min(k + 1, n - 1)] - C[max(k - 1, 0)]).normalized(); u = (u - d * u.dot(d)); u = u.normalized() if u.length > .05 else d.orthogonal().normalized(); s = d.cross(u); q = r(k / (n - 1)) if callable(r) else r
        R.append([p + (u * math.cos(a) + s * math.sin(a)) * q for a in (j / m * math.tau for j in range(m))])
    return loft(R, caps=True)

def ball(c, r, m=24, n=14):
    r = r if hasattr(r, '__len__') else (r, r, r); c = Vector(c); return loft([[c + Vector((r[0] * math.sin(a) * math.cos(b), r[1] * math.sin(a) * math.sin(b), r[2] * math.cos(a))) for b in (j / m * math.tau for j in range(m))] for a in ((k + .02) / (n + .04) * math.pi for k in range(n + 1))], caps=True)

def melt(o, size, smooth=6):  # joins overlapping pieces into one skin
    bpy.context.view_layer.objects.active = o; m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = size; m.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = smooth; s.factor = .5
    dg = bpy.context.evaluated_depsgraph_get(); n = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = n; n.shade_smooth(); return o

def thick(o, t, off=-1): m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = t; m.offset = off; return o
def soft(o, l=1): m = o.modifiers.new('sub', 'SUBSURF'); m.levels = m.render_levels = l; return o
def tree(o): dg = bpy.context.evaluated_depsgraph_get(); return BVHTree.FromObject(o, dg)

def paint(name, color, rough=.6, glow=0, image=None, skin=0, coat=0, metal=0, sheen=0, bump=0, bscale=900):
    """Realistic material. skin: light that shines through, coat: wet gloss, bump: fine grain."""
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; I = b.inputs
    c = tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in (int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))) + (1,); m.diffuse_color = c; I['Base Color'].default_value = c; I['Roughness'].default_value = rough; I['Metallic'].default_value = metal
    if glow: I['Emission Color'].default_value = c; I['Emission Strength'].default_value = glow
    if skin: I['Subsurface Weight'].default_value = skin; I['Subsurface Radius'].default_value = (1, .32, .18); I['Subsurface Scale'].default_value = .006
    if coat: I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .13
    if sheen: I['Sheen Weight'].default_value = sheen
    if image: t = N.new('ShaderNodeTexImage'); t.image = image; t.extension = 'EXTEND'; L.new(t.outputs[0], I['Base Color'])
    if bump:
        g, t, x = N.new('ShaderNodeBump'), N.new('ShaderNodeTexNoise'), N.new('ShaderNodeTexCoord'); L.new(x.outputs['Object'], t.inputs['Vector']); t.inputs['Scale'].default_value = bscale; t.inputs['Detail'].default_value = 4; g.inputs['Strength'].default_value = bump; g.inputs['Distance'].default_value = .001; L.new(t.outputs[0], g.inputs['Height']); L.new(g.outputs[0], I['Normal'])
        if coat: L.new(g.outputs[0], I['Coat Normal'])
    return m
def flesh(m):   # pores and uneven gloss on top of a skin material
    N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; x, v, g, n, r = (N.new('ShaderNode' + k) for k in ('TexCoord', 'TexVoronoi', 'Bump', 'TexNoise', 'MapRange')); L.new(x.outputs['Object'], v.inputs['Vector']); L.new(x.outputs['Object'], n.inputs['Vector']); v.inputs['Scale'].default_value = 1250; n.inputs['Scale'].default_value = 130; n.inputs['Detail'].default_value = 5
    old = b.inputs['Normal'].links[0].from_socket; L.new(v.outputs['Distance'], g.inputs['Height']); L.new(old, g.inputs['Normal']); g.inputs['Strength'].default_value = .30; g.inputs['Distance'].default_value = .0003; L.new(g.outputs[0], b.inputs['Normal']); L.new(g.outputs[0], b.inputs['Coat Normal'])
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value, r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = .35, .65, .38, .58; L.new(n.outputs[0], r.inputs['Value']); L.new(r.outputs[0], b.inputs['Roughness']); b.inputs['Subsurface Scale'].default_value = .0045; return m
