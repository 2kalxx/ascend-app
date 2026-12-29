"""Converts still models into one small pack: solid.py <out.js> name|file|texture or -|height|triangles|objects(,) or *|turn degrees ..."""
import bpy, sys, json, base64, io, pathlib, math
import numpy as np
from PIL import Image
out = {}
for spec in sys.argv[2:]:
    name, f, tx, H, tri, obs, turn = spec.split('|'); H, tri = float(H), int(tri)
    if f.endswith('.blend'): bpy.ops.wm.open_mainfile(filepath=f, use_scripts=False)
    else: bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f)
    O = [o for o in bpy.data.objects if o.type == 'MESH' and (obs == '*' or o.name in obs.split(','))]; assert O, name; dg = bpy.context.evaluated_depsgraph_get(); tot = sum(len(p.vertices) - 2 for o in O for p in o.evaluated_get(dg).data.polygons) # smoothing counts too
    if tot > tri:
        for o in O: m = o.modifiers.new('less', 'DECIMATE'); m.ratio = tri / tot
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P, N, U, C, I, n0 = [], [], [], [], [], 0
    for o in O:
        ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); M = np.array(o.matrix_world); L = np.array([l for t in me.loop_triangles for l in t.loops]); V = np.array([v for t in me.loop_triangles for v in t.vertices]); mt = np.array([t.material_index for t in me.loop_triangles]).repeat(3)
        co = (np.c_[np.array([v.co[:] for v in me.vertices]), np.ones(len(me.vertices))] @ M.T)[:, :3]; no = np.array([c.vector[:] for c in me.corner_normals])[L] @ np.linalg.inv(M[:3, :3]); no /= np.maximum(np.linalg.norm(no, axis=1, keepdims=True), 1e-9); uv = np.array([d.uv[:] for d in me.uv_layers.active.data])[L] if me.uv_layers else np.zeros((len(L), 2)); col = np.ones((max(1, len(o.material_slots)), 3))
        for k, s in enumerate(o.material_slots):
            if tx == '-' and s.material: b = s.material.node_tree and next((x for x in s.material.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None); col[k] = (b.inputs['Base Color'].default_value if b else s.material.diffuse_color)[:3]
        key = np.unique(np.c_[V, (uv * 4096).round(), (no * 6).round(), mt], axis=0, return_index=True, return_inverse=True); p = key[1]; P.append(co[V[p]]); N.append(no[p]); U.append(uv[p]); C.append(col[np.minimum(mt[p], len(col) - 1)]); I.append(key[2].reshape(-1) + n0); n0 += len(p); ev.to_mesh_clear()
    P, N, U, C, I = map(np.concatenate, (P, N, U, C, I)); a = math.radians(float(turn)); R = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]]); q = lambda v: (lambda w: np.c_[w[:, 0], w[:, 2], -w[:, 1]])(v @ R.T); P, N = q(P), q(N); lo, hi = P.min(0), P.max(0); P = (P - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) * (H / (hi[1] - lo[1])); S = np.abs(P).max(); enc = lambda x: base64.b64encode(x.tobytes()).decode(); assert len(P) < 65536
    d = dict(s=round(float(S), 5), p=enc((P / S * 32767).round().astype('<i2')), n=enc((N * 127).round().astype('i1')), i=enc(I.astype('<u2')))
    if tx == '-': d['c'] = enc((np.clip(C, 0, 1) * 255).round().astype('u1'))
    else: im = Image.open(tx).convert('RGB').resize((512, 512), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=80); d['tex'] = base64.b64encode(b.getvalue()).decode(); U[:, 1] = 1 - U[:, 1]; d['us'] = [float(np.floor(U.min())), float(np.ceil(U.max() - np.floor(U.min())))]; d['u'] = enc(((U - d['us'][0]) / d['us'][1] * 65535).round().clip(0, 65535).astype('<u2'))
    out[name] = d; print('SOLID', name, len(P), 'points', len(I) // 3, 'tri', (P.max(0) - P.min(0)).round(2), len(json.dumps(d)) >> 10, 'KB', d.get('us'))
pathlib.Path(sys.argv[1]).write_text('var SOLID=Object.assign(window.SOLID||{},' + json.dumps(out) + ');\n')
