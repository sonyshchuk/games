exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/grandparents-road/blender/lib.py').read())
def export_char(name):
    c=bpy.data.collections['COL_'+name]
    for col in bpy.data.collections:
        for o in col.objects: o.hide_set(False); o.hide_render=False
    # the exporter takes every action that fits a rig, so park the other characters' clips
    keep=[a for a in bpy.data.actions if a.name.startswith(f'AN_{name}_')]; other=[(a,a.name) for a in bpy.data.actions if a not in keep]
    arm=bpy.data.objects['ARM_'+name]
    if arm.animation_data:
        for t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t)
        for a in keep:
            t=arm.animation_data.nla_tracks.new(); t.name=a.name; s=t.strips.new(a.name,0,a); 
            if hasattr(s,'action_slot') and a.slots: s.action_slot=a.slots[0]
    bpy.ops.object.select_all(action='DESELECT')
    for o in c.objects: o.select_set(True)
    bpy.context.view_layer.objects.active=arm; p=f'{ROOT}/blender/export/{name.lower()}.glb'
    bpy.ops.export_scene.gltf(filepath=p,export_format='GLB',use_selection=True,export_yup=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_morph=True,export_morph_normal=False,export_morph_animation=False,export_skins=True,export_influence_nb=4,export_vertex_color=globals().get('VC','NONE'),export_optimize_animation_size=True,export_optimize_animation_keep_anim_armature=True,export_image_format='AUTO')
    for t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t)
    finish_clips(arm); print(name,os.path.getsize(p)//1024,'KB',len(keep),'clips')
