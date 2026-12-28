"""Shared by everyone: joining to three meshes, export, and poses that all skeletons understand."""
S_=lambda t,k=1,o=0.: sin(tau*(t*k+o)); SD=((1,'L'),(-1,'R'))
def slim(name,mat):
    """Body, head, face: three meshes, one material."""
    col=bpy.data.collections['COL_'+name]; parts=[o for o in col.objects if o.type=='MESH' and not o.name.endswith(('_Head','_Face'))]
    for o in col.objects:
        if o.type=='MESH': o.data.materials.clear(); o.data.materials.append(mat)
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.join(); bpy.context.view_layer.objects.active.name=f'SM_{name}_Body'
def finish(name,mat):
    slim(name,mat); print(name,'tris',sum(tris(o) for o in bpy.data.collections['COL_'+name].objects if o.type=='MESH'))
    if os.environ.get('EXPORT'): exec(open(ROOT+'/blender/export_characters.py').read(),globals()); export_char(name)
def legs(p,up,low,foot=0,out=3,**k):
    for s,n in SD: p[f'leg_upper_{n}']=(up,s*-out,0); p[f'leg_lower_{n}']=(low,0,0); p[f'foot_{n}']=(foot,0,0)
    return p
def seat(p,hip,at=.30,up=-95,low=45): # hips `at` above the actor's origin; feet reach down to it
    o=p.get('@hips',(0,0,0)); p['@hips']=(o[0],o[1],o[2]-(hip-at)); return legs(p,up,low,10,4)
def ground(p,hip,at=.12,up=-86,low=8): return seat(p,hip,at,up,low)
def skirted(f):
    def g(t):
        p=f(t); a=[p.get(f'leg_upper_{q}',(0,0,0))[0] for q in 'LR']; p['skirt_F']=(min(a+[0])-2,0,0); p['skirt_B']=((max(a+[0]) if max(a)>0 else max(a)*.55)+2,0,0); return p
    return g
def arm(p,n,up,low,hand=(0,0,0)): p[f'arm_upper_{n}']=up; p[f'arm_lower_{n}']=low; p[f'hand_{n}']=hand
