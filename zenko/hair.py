"""Real single hairs as Blender hair curves. Guides are lines of points; every guide grows a bunch of fine hairs around it."""
import bpy, numpy as np
RN = np.random.default_rng(11)
def unit(a): return a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12)
def rgb(h): c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def smooth(G, times):   # rounds off kinks, roots and tips stay
    for _ in range(times): G[:, 1:-1] = G[:, 1:-1] * .5 + (G[:, :-2] + G[:, 2:]) * .25
    return G
def hairmat(name, rough=.28, coat=.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); h, a, o = N.new('ShaderNodeBsdfHairPrincipled'), N.new('ShaderNodeAttribute'), N.new('ShaderNodeOutputMaterial'); a.attribute_name = 'tone'; I = h.inputs
    I['Roughness'].default_value = rough; I['Radial Roughness'].default_value = .5; I['Coat'].default_value = coat; I['Random Roughness'].default_value = .3; L.new(a.outputs['Color'], I['Color']); L.new(h.outputs[0], o.inputs['Surface']); return m
def bunch(G, out, per, spread, tip=.35, frizz=.0008, stray=.03, short=.35):
    """G: guides (g, n, 3), out: direction away from the body (g, n, 3) or (g, 1, 3). Returns (g * per, n, 3)."""
    g, n, _ = G.shape; t = np.linspace(0, 1, n)[None, None, :, None]; d = unit(np.gradient(G, axis=1)); o = np.broadcast_to(out, G.shape); o = unit(o - d * (o * d).sum(-1, keepdims=True)); s = np.cross(d, o)
    a, b = RN.uniform(-1, 1, (g, per, 1, 1)), RN.uniform(0, 1, (g, per, 1, 1)); wide = np.where(RN.random((g, per, 1, 1)) < stray, 3.5, 0) * t ** 1.5; f = (1 - (1 - tip) * t ** 1.6) + wide; sp = np.broadcast_to(np.asarray(spread, float).reshape(-1, 1, 1, 1), (g, 1, 1, 1))
    ph, fr = RN.uniform(0, 6.28, (2, g, per, 1, 1)), RN.uniform(5, 16, (2, g, per, 1, 1)); H = G[:, None] + s[:, None] * (a * sp * f + frizz * t * np.sin(fr[0] * t + ph[0])) + o[:, None] * (b * sp * .7 * f + frizz * t * np.sin(fr[1] * t + ph[1]))
    cut = 1 - short * RN.random((g, per, 1)) ** 2; x = np.linspace(0, 1, n)[None, None] * cut * (n - 1); i = np.minimum(x.astype(int), n - 2); w = (x - i)[..., None]; H = np.take_along_axis(H, i[..., None], 2) * (1 - w) + np.take_along_axis(H, i[..., None] + 1, 2) * w
    return H.reshape(g * per, n, 3)
def grow(name, H, rad, root, end, mat, vary=.10):
    """H: hairs (h, n, 3), rad: thickness at the root in metres, root and end: colours (3,) or (h, 3)."""
    h, n, _ = H.shape; assert np.isfinite(H).all(), name; c = bpy.data.hair_curves.new(name); c.add_curves([n] * h); c.attributes['position'].data.foreach_set('vector', H.astype(np.float32).ravel()); t = np.linspace(0, 1, n)[None]
    r = np.broadcast_to(np.asarray(rad, float).reshape(-1, 1), (h, 1)) * RN.uniform(.7, 1.2, (h, 1)) * (1 - .85 * t ** 3); q = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); q.data.foreach_set('value', r.astype(np.float32).ravel())
    k = np.minimum(1, t * 2.2)[..., None]; A, B = (np.broadcast_to(np.asarray(x, float).reshape(-1, 1, 3), (h, 1, 3)) for x in (root, end)); C = np.clip((A * (1 - k) + B * k) * RN.uniform(1 - vary, 1 + vary, (h, 1, 1)), 0, .96); C = np.concatenate([C, np.ones((h, n, 1))], 2)
    c.attributes.new('tone', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', C.astype(np.float32).ravel()); c.materials.append(mat); o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); return o
