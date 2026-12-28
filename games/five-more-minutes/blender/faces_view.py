"""Contact sheet: copies of a character's head parts, one per expression."""
def face_sheet(prefix,parts,keys,dx,z=0):
    c=collection('COL_Preview'); wipe('COL_Preview'); face=bpy.data.objects[f'SM_{prefix}_Face']; out=[]
    for i,k in enumerate(['Basis']+keys):
        for n in parts+['Face']:
            o=bpy.data.objects[f'SM_{prefix}_{n}']; d=o.copy(); d.data=o.data.copy(); d.modifiers.clear(); d.parent=None; c.objects.link(d); d.location=((i%4)*dx,20,-(i//4)*dx*1.15); out.append(d.name)
            for kb in (d.data.shape_keys.key_blocks if d.data.shape_keys else []): kb.value=1. if kb.name==k else 0.
    return out
def pose_sheet(arm,clips,view=(1,-1.4,.7),n=4,path='/private/tmp/claude-501/s/206645542520/scratchpad/poses.png',size=260,h=1.3,dist=3.):
    """Renders n frames of each clip into one contact sheet."""
    sc=bpy.context.scene; cd=bpy.data.cameras.new('tmp'); cam=bpy.data.objects.new('tmp',cd); sc.collection.objects.link(cam); cd.type='ORTHO'; cd.ortho_scale=h*1.25
    d=V(view).normalized(); cam.location=V((0,0,h*.48))+d*dist; cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); old=(sc.camera,sc.render.resolution_x,sc.render.resolution_y,sc.render.filepath); sc.camera=cam; sc.render.resolution_x=sc.render.resolution_y=size; rows=[]
    for c in clips:
        a=bpy.data.actions[c]; arm.animation_data.action=a
        if hasattr(arm.animation_data,'action_slot') and a.slots: arm.animation_data.action_slot=a.slots[0]
        row=[]
        for i in range(n):
            sc.frame_set(int(a.frame_end*i/n)); sc.render.filepath=path+'.t.png'; bpy.ops.render.render(write_still=True); im=bpy.data.images.load(path+'.t.png',check_existing=False); row.append(np.array(im.pixels[:],np.float32).reshape(size,size,4)); bpy.data.images.remove(im)
        rows.append(np.concatenate(row,1))
    k=np.concatenate(rows[::-1],0); im=bpy.data.images.new('sheet',k.shape[1],k.shape[0]); im.pixels.foreach_set(k.ravel()); im.filepath_raw=path; im.file_format='PNG'; im.save(); bpy.data.images.remove(im)
    sc.camera,sc.render.resolution_x,sc.render.resolution_y,sc.render.filepath=old; bpy.data.objects.remove(cam); finish_clips(arm); sc.frame_set(0)
def solo(col):
    for c in bpy.data.collections:
        if c.name.startswith('COL_'):
            for o in c.objects: o.hide_set(c.name!=col); o.hide_render=c.name!=col
