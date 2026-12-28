"""Preview: Blender -b --python look.py -- <script.py> <out.png> <view,view..> [object name filter] [action:frame] . Views: front, back, side, three, top, rear3."""
import sys,bpy
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]; script,out,views=a[0],a[1],a[2].split(','); flt=a[3] if len(a)>3 else ''; act=a[4] if len(a)>4 else ''
bpy.ops.wm.read_factory_settings(use_empty=True); g={}; exec(open(script).read(),g)
sc=bpy.context.scene
for o in [o for o in bpy.data.objects if o.name=='SM_car_glass']:
    mt=bpy.data.materials.new('gl'); mt.use_nodes=True; mt.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.18; o.data.materials.clear(); o.data.materials.append(mt)
if bpy.data.objects.get('SM_car_wheel'):
    for x,y in((.8,-1.22),(-.8,-1.22),(.8,1.2),(-.8,1.2)): q=bpy.data.objects['SM_car_wheel'].copy(); q.name='car_body_w'; q.location=(x,y,.33); q.rotation_euler=(0,0,0 if x>0 else 3.1416); sc.collection.objects.link(q)
    bpy.data.objects['SM_car_steering'].location=(.4,-.6,.98); bpy.data.objects['SM_car_steering'].name='car_inside_s'
objs=[o for o in bpy.data.objects if o.type=='MESH' and any(f in o.name for f in flt.split('|'))]
for o in bpy.data.objects:
    if o.type=='MESH': o.hide_render=o not in objs
if flt.endswith('|SPREAD') or 'SPREAD' in flt:
    x=0; 
    for o in objs: pass
for act in (act.split(',') if act else []):
    n,f=act.split(':'); f=int(f); arm=next(o for o in bpy.data.objects if o.type=='ARMATURE' and o.name[4:]==n.split('_')[1]); A=bpy.data.actions[n]; arm.animation_data.action=A
    if A.slots: arm.animation_data.action_slot=A.slots[0]
    sc.frame_set(f)
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); lo=Vector((1e9,)*3); hi=-lo
for o in objs:
    e=o.evaluated_get(dg); me=e.to_mesh()
    for v in me.vertices:
        p=o.matrix_world@v.co; lo=Vector(map(min,lo,p)); hi=Vector(map(max,hi,p))
c=(lo+hi)/2; r=(hi-lo).length/2; print('BOX',[round(x,3) for x in lo],[round(x,3) for x in hi])
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=60; cam.data.clip_end=500
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,.95,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
s=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); s.data.energy=1.9; s.rotation_euler=(.8,.25,-.5); sc.collection.objects.link(s)
for e in('BLENDER_EEVEE','BLENDER_EEVEE_NEXT'):
    try: sc.render.engine=e; break
    except TypeError: pass
sc.view_settings.view_transform='Standard'; sc.render.resolution_x=sc.render.resolution_y=620
D=dict(front=(0,-1,.12),back=(0,1,.15),side=(1,0,.1),three=(.7,-1,.45),rear3=(.6,1,.5),top=(0,-.01,1),chase=(0,1,.42),face=(.25,-1,.05))
files=[]
for i,v in enumerate(views):
    d=Vector(D[v]).normalized(); cam.location=c+d*r*(3.1 if v!='face' else 1.4); 
    t=c if v!='face' else Vector((c.x,c.y,hi.z-r*.28)); cam.location+=t-c; cam.rotation_euler=(t-cam.location).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=out.replace('.png',f'_{i}.png'); bpy.ops.render.render(write_still=True); files.append(sc.render.filepath)
import numpy as np
ims=[]
for f in files: im=bpy.data.images.load(f); n=im.size[0]; ims.append(np.array(im.pixels[:],np.float32).reshape(n,n,4))
W=np.concatenate(ims,1); o=bpy.data.images.new('sheet',W.shape[1],W.shape[0]); o.pixels.foreach_set(W.ravel()); o.filepath_raw=out; o.file_format='PNG'; o.save()
