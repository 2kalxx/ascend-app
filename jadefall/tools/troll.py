"""Joins the troll with its cloth, coloured from one dark spot of its own skin picture, and adds a walk and a two-handed smash: troll.py <troll.blend> <out.blend>
Then: animal.py <out.blend> med troll_baseTexBaked.png .6 0 troll ArmatureAction=idle:5 walk=run:8 smash=attack:7"""
import bpy, sys, math, numpy as np
from mathutils import Matrix, Vector
bpy.ops.wm.open_mainfile(filepath=sys.argv[1], use_scripts=False); D = bpy.data.objects; m = D['med']; im = bpy.data.images['troll_baseTexBaked.png']; w, h = im.size; p = np.array(im.pixels[:]).reshape(h // 16, 16, w // 16, 16, 4)[..., :3].sum(4); q = np.where(p.min((1, 3)) > .3, p.mean((1, 3)), 9); assert q.min() < 1.6, q.min(); y, x = np.unravel_index(q.argmin(), q.shape); at = ((x + .5) * 16 / w, (y + .5) * 16 / h)
for n in ('cloth', 'cloth.001'):
    o = D[n]; o.data.uv_layers.active.name = m.data.uv_layers.active.name; [setattr(d, 'uv', at) for d in o.data.uv_layers.active.data]
for o in bpy.data.objects: o.hide_viewport = False; o.hide_set(False); o.select_set(o.name in ('med', 'cloth', 'cloth.001'))
bpy.context.view_layer.objects.active = m; bpy.ops.object.join(); im.pack()
arm = D['Armature']; P = arm.pose.bones; stand = bpy.data.actions['ArmatureAction']; stand.use_fake_user = True; arm.animation_data_create(); arm.animation_data.action = stand; arm.animation_data.action_slot = stand.slots[0]; bpy.context.scene.frame_set(1); base = {b.name: b.matrix_basis.copy() for b in P}
def turn(name, a, axis='X'):  # on top of the standing pose, around an axis of the world
    b = P[name]; R = b.bone.matrix_local.to_3x3(); b.matrix_basis = (R.inverted() @ Matrix.Rotation(a, 3, axis) @ R).to_4x4() @ b.matrix_basis
def move(name, *v): b = P[name]; b.location = b.location + b.bone.matrix_local.to_3x3().inverted() @ Vector(v)
def clip(name, n, pose):
    act = bpy.data.actions.new(name); act.use_fake_user = True; arm.animation_data.action = act
    for k in range(n + 1):
        for b in P: b.rotation_mode = 'QUATERNION'; b.matrix_basis = base[b.name].copy()
        pose(k / n)
        for b in P: b.keyframe_insert('rotation_quaternion', frame=k + 1); b.keyframe_insert('location', frame=k + 1)
def walk(p):
    w = 2 * math.pi
    for d, q in (('L', p), ('R', (p + .5) % 1)):
        on = q < .6; u = q / .6 if on else (q - .6) / .4; move('foot_main.' + d, 0, (-.42 + .84 * u) if on else .42 * math.cos(math.pi * u), 0 if on else .3 * math.sin(math.pi * u))
        c = math.cos(w * q); turn('arm.' + d, .55 * c); turn('forearm.' + d, -.25 - .2 * c)
    move('Bone.004', .09 * math.sin(w * p + .3), 0, -.07 + .05 * math.cos(2 * w * p + 2)); turn('Bone.001', .16); turn('Bone.001', .16 * math.cos(w * p), 'Z'); turn('Bone.002', .07 * math.sin(w * p), 'Y'); turn('Bone.003', -.14)
def smash(p):
    f = lambda *y: float(np.interp(p, (0, .32, .5, .68, 1), y)); a = f(0, -2.5, -.75, -.7, 0)
    for d, k in (('L', 1), ('R', -1)): turn('arm.' + d, a); turn('arm.' + d, k * f(0, .25, .45, .45, 0), 'Z'); turn('forearm.' + d, f(0, -.7, -.1, -.1, 0))
    turn('Bone.001', f(0, -.22, .5, .55, 0)); turn('Bone.002', f(0, -.16, .3, .32, 0)); turn('Bone.003', f(0, .1, -.4, -.42, 0)); move('Bone.004', 0, f(0, .1, -.22, -.22, 0), f(0, .02, -.2, -.22, 0))
clip('walk', 8, walk); clip('smash', 12, smash); arm.animation_data.action = stand
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[2]); print('joined', len(m.data.vertices), q[y, x])
