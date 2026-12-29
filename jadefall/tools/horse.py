"""Gives the CC0 rigged horse a walk of its own and bakes it: horse.py <riggedHorse.blend>"""
import bpy, sys, json, base64, io, math, pathlib
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image
bpy.ops.wm.open_mainfile(filepath=sys.argv[1], use_scripts=False); D = bpy.data.objects; arm, body = D['Armature'], D['Plane']; arm.animation_data_clear(); arm.data.pose_position = 'POSE'
m = body.modifiers.new('less', 'DECIMATE'); m.ratio = .42; body.modifiers.move(len(body.modifiers) - 1, 0); hair = [(D['BezierCurve'], 'Bone.004', .5), (D['BezierCurve.005'], 'Bone.001', .6)]
for o, _, r in hair: q = o.modifiers.new('less', 'DECIMATE'); q.ratio = r
def pic(n, s): im = bpy.data.images[n]; w, h = im.size; a = np.array(im.pixels[:], 'f4').reshape(h, w, 4)[::-1]; return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1'), 'RGBA').resize((s, s), Image.LANCZOS), 'f4') / 255
b, hr = pic('HorseMain4k00.png', 512), pic('Hair12Main2k.png', 512); L = b[..., :3] @ [.3, .59, .11]; lo, hi = np.percentile(L, 4), np.percentile(L, 96); t = np.clip((L - lo) / (hi - lo), 0, 1); b[..., :3] = (.5 + .5 * t)[..., None] * [1, .985, .96]; b[..., 3] = 1; H = hr[..., :3] @ [.3, .59, .11]; H = np.clip(H / max(np.percentile(H[hr[..., 3] > .3], 95), .05), 0, 1); hr[..., :3] = (.62 + .38 * H)[..., None] * [1, .97, .9]; sheet = Image.fromarray((np.concatenate([b, hr], 1) * 255).astype('u1'), 'RGBA'); print('hair alpha', hr[..., 3].min(), hr[..., 3].mean()); buf = io.BytesIO(); sheet.save(buf, 'WEBP', quality=80)
def turn(name, a):  # around the left-right axis
    p = arm.pose.bones[name]; R = p.bone.matrix_local.to_3x3(); p.rotation_mode = 'QUATERNION'; p.rotation_quaternion = (R.inverted() @ Matrix.Rotation(a, 3, 'X') @ R).to_quaternion()
def pose(kind, p):
    run = kind == 'run'; C = lambda x: math.cos(2 * math.pi * x); S = lambda x: math.sin(2 * math.pi * x)
    for n, ph in (('L', 0), ('R', .14)): q = p + ph; turn(f'Bone_{n}', .55 * C(q) - .1 if run else 0); turn(f'Bone_{n}.001', .95 * max(0, S(q)) if run else 0); turn(f'Bone_{n}.002', .8 * max(0, S(q)) if run else 0)
    for n, ph in (('L', .5), ('R', .62)): q = p + ph; turn(f'Bone_{n}.003', .5 * C(q) if run else 0); turn(f'Bone_{n}.004', -.35 * max(0, S(q)) if run else 0); turn(f'Bone_{n}.005', .85 * max(0, S(q)) if run else 0)
    turn('Bone.001', .1 * S(p) + .12 if run else .03 * S(p)); turn('Bone.002', .05 * S(p + .2)); turn('Bone.003', -.35 if run else .02 * S(p)); turn('Bone.004', -.5 + .12 * S(p) if run else .05 * S(p)); return .28 * S(p + .1) if run else 0
clips, frames, base, rest = {}, [], [], None
for kind, n in (('rest', 1), ('idle', 5), ('run', 10)):
    clips[kind] = [len(frames), n]
    for k in range(n):
        up = pose(kind, k / n) if kind != 'rest' else [turn(b.name, 0) for b in arm.pose.bones] and 0; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P, N = [], []
        for j, (o, bone, _) in enumerate([(body, None, 0)] + hair):
            ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); M = np.array(o.matrix_world)
            co = np.c_[np.array([v.co[:] for v in me.vertices]), np.ones(len(me.vertices))] @ M.T; no = np.array([v.normal[:] for v in me.vertices]) @ M[:3, :3].T
            if bone:  # hair follows the skin next to it (best rigid fit)
                r = np.linalg.norm(rest[:, None] - co[::25, None, :3].transpose(1, 0, 2), axis=2).min(1) < 1.1; a, b2 = rest[r], now[r]; ca, cb = a.mean(0), b2.mean(0); U, _, Vt = np.linalg.svd((a - ca).T @ (b2 - cb)); R = (U @ np.diag([1, 1, np.sign(np.linalg.det(U @ Vt))]) @ Vt); co = (co[:, :3] - ca) @ R + cb; no = no @ R
            else:
                now = co[:, :3]
                if rest is None: rest = now
            if len(base) <= j: Lp = np.array([l for q in me.loop_triangles for l in q.loops]); V = np.array([v for q in me.loop_triangles for v in q.vertices]); uv = np.array([d.uv[:] for d in me.uv_layers.active.data])[Lp] % 1.00001; u, first, inv = np.unique(np.c_[V, (uv * 2048).round()], axis=0, return_index=True, return_inverse=True); base.append((V[first], uv[first] * [.5, 1] + [.5 * bool(bone), 0], inv.reshape(-1)))
            P.append(co[base[j][0], :3] + [0, 0, up]); N.append(no[base[j][0]]); ev.to_mesh_clear()
        q = lambda a: np.c_[a[:, 0], a[:, 2], -a[:, 1]]; frames.append((q(np.concatenate(P)) * .17, q(np.concatenate(N))))
UV = np.concatenate([b[1] for b in base]); off = np.cumsum([0] + [len(b[0]) for b in base]); idx = np.concatenate([b[2] + o for b, o in zip(base, off)]); frames = frames[1:]; clips.pop('rest'); [c.__setitem__(0, c[0] - 1) for c in clips.values()]; frames = [(p - [0, min(0, p[:, 1].min() - frames[0][0][:, 1].min()), 0], n) for p, n in frames]; g = frames[0][0][:, 1].min(); S = max(np.abs(p).max() for p, _ in frames) + abs(g); enc = lambda a: base64.b64encode(a.tobytes()).decode(); UV[:, 1] = 1 - UV[:, 1]
js = 'PACK["horse"]=' + json.dumps(dict(animal=1, cut=1, s=round(float(S), 5), clips=clips, nv=len(UV), p=enc(np.stack([(p - [0, g, 0]) / S * 32767 for p, _ in frames]).round().astype('<i2')), n=enc(np.stack([n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9) * 127 for _, n in frames]).round().astype('i1')), u=enc((np.clip(UV, 0, 1) * 65535).round().astype('<u2')), i=enc(idx.astype('<u2')), tex=base64.b64encode(buf.getvalue()).decode())) + ';\n'
(pathlib.Path(__file__).parent.parent / 'web/pack/horse.js').write_text(js); p = frames[0][0]; print('horse', len(UV), 'points', len(idx) // 3, 'triangles', len(js) >> 10, 'KB', (p.max(0) - p.min(0)).round(2), 'parts', [np.concatenate([[0], off])[1:].tolist()])
