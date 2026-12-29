"""Builds every asset into one file, side by side: Blender -b --factory-startup --python blender/save_blend.py"""
import bpy, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); os.environ.pop('EXPORT', None)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
s = bpy.context.scene; s.unit_settings.system = 'METRIC'; s.unit_settings.scale_length = 1
for part in ('mom', 'dad', 'solomiia', 'pigs', 'elders', 'animals', 'car', 'world', 'things', 'stops', 'home', 'lviv'):
    before = set(bpy.data.collections.keys()); p = os.path.join(HERE, part + '.py')
    exec(compile(open(p).read(), p, 'exec'), {'__name__': 'part', '__file__': p}); print('PART', part, sorted(set(bpy.data.collections.keys()) - before))
x = 0.
for c in sorted(s.collection.children, key=lambda c: c.name):   # one row of characters, then the sets of props
    roots = [o for o in c.objects if o.parent is None]
    if not roots: continue
    if any(o.type == 'ARMATURE' for o in roots):
        for o in roots: o.location.x += x
        x += 2.4
    else:
        for i, o in enumerate(roots):
            if o.name.replace('SM_', '').startswith('car_'): o.location.y += 20; continue   # the car stays in one piece
            o.location = ((i % 8) * 14, 20 + 14 * (i // 8) + 80 * ['COL_Car', 'COL_World', 'COL_Things', 'COL_Stops', 'COL_Home', 'COL_Lviv'].index(c.name) if c.name in ('COL_Car', 'COL_World', 'COL_Things', 'COL_Stops', 'COL_Home', 'COL_Lviv') else 500, 0)
print('COLLECTIONS', [(c.name, len(c.objects)) for c in s.collection.children])
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'road-trip.blend'), compress=True)
