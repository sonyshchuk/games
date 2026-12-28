"""Contact sheet of props: Blender -b --python kitsheet.py -- world.py out.png columns size [names,comma] [view]"""
import sys,bpy,math,numpy as np
from mathutils import Vector as Ve
a=sys.argv[sys.argv.index('--')+1:]; script,out,cols,size=a[0],a[1],int(a[2]),int(a[3]); only=a[4].split(',') if len(a)>4 and a[4] else None; view=a[5] if len(a)>5 else 'three'
bpy.ops.wm.read_factory_settings(use_empty=True); g={}; exec(open(script).read(),g); sc=bpy.context.scene
objs=[o for o in bpy.data.objects if o.type=='MESH' and (not only or any(o.name[3:]==n or (n.endswith('*') and o.name[3:].startswith(n[:-1])) for n in only))]
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=60; cam.data.clip_end=500
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,.95,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
s=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); s.data.energy=1.9; s.rotation_euler=(.8,.25,-.5); sc.collection.objects.link(s)
try: sc.render.engine='BLENDER_EEVEE'
except TypeError: sc.render.engine='BLENDER_EEVEE_NEXT'
sc.view_settings.view_transform='Standard'; sc.render.resolution_x=sc.render.resolution_y=size; ims=[]
for o in bpy.data.objects:
    if o.type=='MESH': o.hide_render=True; o.location=(0,0,0)
for o in objs:
    o.hide_render=False; bpy.context.view_layer.update(); b=[Ve(v.co) for v in o.data.vertices]; lo=Ve([min(p[i] for p in b) for i in range(3)]); hi=Ve([max(p[i] for p in b) for i in range(3)]); c=(lo+hi)/2; r=(hi-lo).length/2; d=Ve(dict(front=(0,-1,.12),back=(0,1,.15),side=(1,0,.1),three=(.6,-1,.42),top=(0,-.3,1))[view]).normalized(); cam.location=c+d*r*3.6; cam.data.clip_start=r*.05; cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=out+'.t.png'; bpy.ops.render.render(write_still=True); im=bpy.data.images.load(out+'.t.png'); ims.append(np.array(im.pixels[:],np.float32).reshape(size,size,4)); bpy.data.images.remove(im); o.hide_render=True
    print('PROP',len(ims),o.name[3:],[round(x,2) for x in lo],[round(x,2) for x in hi],sum(len(p.vertices)-2 for p in o.data.polygons))
while len(ims)%cols: ims.append(np.ones((size,size,4),np.float32))
W=np.concatenate([np.concatenate(ims[i:i+cols],1) for i in range(0,len(ims),cols)][::-1],0); x=bpy.data.images.new('s',W.shape[1],W.shape[0]); x.pixels.foreach_set(W.ravel()); x.filepath_raw=out; x.file_format='PNG'; x.save()
import os; os.remove(out+'.t.png')
