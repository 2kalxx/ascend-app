"""Joins the troll with its cloth, coloured from one dark spot of its own skin picture: troll.py <troll.blend> <out.blend>"""
import bpy, sys, numpy as np
bpy.ops.wm.open_mainfile(filepath=sys.argv[1], use_scripts=False); D = bpy.data.objects; m = D['med']; im = bpy.data.images['troll_baseTexBaked.png']; w, h = im.size; p = np.array(im.pixels[:]).reshape(h, w, 4)[::16, ::16, :3].sum(2); q = np.where((p > .25) & (p < .75), p, 9); y, x = np.unravel_index(q.argmin(), q.shape); at = ((x + .5) * 16 / w, (y + .5) * 16 / h)
for n in ('cloth', 'cloth.001'):
    o = D[n]; o.data.uv_layers.active.name = m.data.uv_layers.active.name; [setattr(d, 'uv', at) for d in o.data.uv_layers.active.data]
for o in bpy.data.objects: o.hide_viewport = False; o.hide_set(False); o.select_set(o.name in ('med', 'cloth', 'cloth.001'))
bpy.context.view_layer.objects.active = m; bpy.ops.object.join(); im.pack(); bpy.ops.wm.save_as_mainfile(filepath=sys.argv[2]); print('joined', len(m.data.vertices), p[y, x])
