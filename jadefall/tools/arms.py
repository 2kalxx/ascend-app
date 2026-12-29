"""Stands downloaded weapons upright, then hands them to solid.py: arms.py <out.js> name|file|texture|height|triangles|objects(,) or *|flip (u = upside down, x = other side, 2 = second UV map) ..."""
import bpy, sys, os, subprocess, tempfile, pathlib
import numpy as np
from mathutils import Matrix
tmp = tempfile.mkdtemp(); specs = []
for spec in sys.argv[2:]:
    name, f, tx, H, tri, obs, flip = spec.split('|'); e = f.rsplit('.', 1)[1].lower()
    if e == 'blend': bpy.ops.wm.open_mainfile(filepath=f, use_scripts=False)
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True); (bpy.ops.wm.obj_import if e == 'obj' else bpy.ops.import_scene.fbx)(filepath=f)
    O = [o for o in bpy.data.objects if o.type == 'MESH' and (obs == '*' or o.name in obs.split(','))]; assert O, name
    sc = bpy.data.scenes.new('arm'); new = []
    for o in O: # plain copies: no parents, no animation, only one UV map
        me = o.data.copy(); me.transform(o.matrix_world); me.materials.clear()
        while len(me.uv_layers) > 1: me.uv_layers.remove(me.uv_layers[0 if '2' in flip else -1])
        c = bpy.data.objects.new(name, me); sc.collection.objects.link(c); new.append(c)
    V = np.array([v.co[:] for c in new for v in c.data.vertices]); d = np.argsort(np.ptp(V, axis=0)) # thin, wide, long
    M = Matrix.Identity(4)
    for row, ax in ((0, d[1]), (1, d[0]), (2, d[2])): M[row] = [1. if k == ax else 0. for k in range(3)] + [0.]
    if 'u' in flip: M = Matrix.Diagonal((1, 1, -1, 1)) @ M
    if 'x' in flip: M = Matrix.Diagonal((-1, 1, 1, 1)) @ M
    if M.determinant() < 0: M = Matrix.Diagonal((1, -1, 1, 1)) @ M
    for c in new: c.data.transform(M)
    bpy.context.window.scene = sc; p = f'{tmp}/{name}.glb'; bpy.ops.export_scene.gltf(filepath=p, use_active_scene=True, export_materials='NONE'); specs.append('|'.join((name, p, tx, H, tri, '*', '0')))
subprocess.run([sys.executable, str(pathlib.Path(__file__).parent / 'solid.py'), sys.argv[1], *specs], check=True)
o = pathlib.Path(sys.argv[1]); o.write_text(o.read_text().replace('var SOLID=', 'var ARMSOLID=', 1))
