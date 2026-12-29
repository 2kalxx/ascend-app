"""Bakes a rigged CC0 animal into a few still frames per movement. animal.py <file.blend> <mesh> <texture> <scale> <turn 0|1> <name> action=as:frames ..."""
import bpy, sys, json, base64, io, pathlib, math
import numpy as np
from PIL import Image
f, ob, tx, sc, turn, name, *acts = sys.argv[1:]; bpy.ops.wm.open_mainfile(filepath=f, use_scripts=False); o = bpy.data.objects[ob]; arm = next(m.object for m in o.modifiers if m.type == 'ARMATURE'); sc = float(sc); o.hide_viewport = False
if not arm.animation_data: arm.animation_data_create()
im = bpy.data.images[tx]; w, h = im.size; px = np.array(im.pixels[:]).reshape(h, w, 4)[::-1]; img = Image.fromarray((np.clip(px[..., :3], 0, 1) * 255).astype('u1')).resize((512, 512), Image.LANCZOS); b = io.BytesIO(); img.save(b, 'WEBP', quality=80)
clips, frames, base = {}, [], None
for a in acts:
    src, as_ = a.split('='); as_, n = as_.split(':'); n = int(n); act = bpy.data.actions[src]; arm.animation_data.action = act
    if hasattr(arm.animation_data, 'action_slot') and act.slots: arm.animation_data.action_slot = act.slots[0]
    s, e = act.frame_range; clips[as_] = [len(frames), n]
    for k in range(n):
        t = s + (e - s) * k / (n if as_ != 'attack' else n - 1); bpy.context.scene.frame_set(int(t), subframe=t % 1); ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = ev.to_mesh(); m.calc_loop_triangles(); M = np.array(o.matrix_world); L = np.array([l for q in m.loop_triangles for l in q.loops]); V = np.array([v for q in m.loop_triangles for v in q.vertices]); co = np.array([v.co[:] for v in m.vertices]); no = np.array([v.normal[:] for v in m.vertices]); co = (np.c_[co, np.ones(len(co))] @ M.T)[:, :3]; no = no @ M[:3, :3].T
        if base is None: uv = np.array([d.uv[:] for d in m.uv_layers.active.data])[L]; key = np.unique(np.c_[V, (uv * 4096).round()], axis=0, return_index=True, return_inverse=True); pick = key[1]; idx = key[2].reshape(-1); UV = uv[pick]; vi = V[pick]; base = 1
        q = lambda a: np.c_[a[:, 0], a[:, 2], -a[:, 1]] * ([-1, 1, -1] if int(turn) else [1, 1, 1]); frames.append((q(co)[vi] * sc, q(no)[vi])); ev.to_mesh_clear()
g = min(p[:, 1].min() for p, _ in frames[:clips['idle'][1]]); S = max(np.abs(p).max() for p, _ in frames) + abs(g); enc = lambda a: base64.b64encode(a.tobytes()).decode()
P = np.stack([(p - [0, g, 0]) / S * 32767 for p, _ in frames]).round().astype('<i2'); N = np.stack([n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9) * 127 for _, n in frames]).round().astype('i1'); UV[:, 1] = 1 - UV[:, 1]
js = f'PACK[{json.dumps(name)}]=' + json.dumps(dict(animal=1, s=round(float(S), 5), clips=clips, nv=len(vi), p=enc(P), n=enc(N), u=enc((np.clip(UV, 0, 1) * 65535).round().astype('<u2')), i=enc(idx.astype('<u2')), tex=base64.b64encode(b.getvalue()).decode())) + ';\n'
(pathlib.Path(__file__).parent.parent / f'web/pack/{name}.js').write_text(js); p0 = frames[0][0]; print(name, len(vi), 'points', len(idx) // 3, 'triangles', len(frames), 'frames', len(js) // 1024, 'KB; size', (p0.max(0) - p0.min(0)).round(2))
