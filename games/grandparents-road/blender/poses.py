"""Contact sheet of every clip of one character: poses.py -- <script> <Char> <out.png> [size m]"""
import sys,bpy,numpy as np
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]; bpy.ops.wm.read_factory_settings(use_empty=True); exec(open(a[0]).read(),{}); ch=a[1]; R=float(a[3]) if len(a)>3 else 1.1; sc=bpy.context.scene
for o in bpy.data.objects:
    if o.type=='MESH': o.hide_render=not o.name.startswith(f'SM_{ch}_')
arm=bpy.data.objects['ARM_'+ch]; cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.type='ORTHO'; cam.data.ortho_scale=R*2.1
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(.75,.85,.95,1); b.inputs[1].default_value=.55
s=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); s.data.energy=1.9; s.rotation_euler=(.8,.25,-.5); sc.collection.objects.link(s)
for e in('BLENDER_EEVEE','BLENDER_EEVEE_NEXT'):
    try: sc.render.engine=e; break
    except TypeError: pass
sc.view_settings.view_transform='Standard'; sc.render.resolution_x=sc.render.resolution_y=230; ims=[]; names=[]
for A in sorted([x for x in bpy.data.actions if x.name.startswith(f'AN_{ch}_')],key=lambda x:x.name):
    arm.animation_data.action=A
    if A.slots: arm.animation_data.action_slot=A.slots[0]
    f0,f1=A.frame_range; names.append(A.name.split('_')[-1])
    for k,d in((.22,(.55,-1,.25)),(.5,(1,-.12,.08))):
        sc.frame_set(int(f0+(f1-f0)*k)); d=Vector(d).normalized(); t=Vector((0,0,R*.86)); cam.location=t+d*8; cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=a[2]+f'.{len(ims)}.png'; bpy.ops.render.render(write_still=True); i=bpy.data.images.load(sc.render.filepath); ims.append(np.array(i.pixels[:],np.float32).reshape(230,230,4))
n=8; 
while len(ims)%n: ims.append(np.ones_like(ims[0]))
rows=[np.concatenate(ims[i:i+n],1) for i in range(0,len(ims),n)][::-1]; W=np.concatenate(rows,0); o=bpy.data.images.new('x',W.shape[1],W.shape[0]); o.pixels.foreach_set(W.ravel()); o.filepath_raw=a[2]; o.file_format='PNG'; o.save(); print('CLIPS',names)
