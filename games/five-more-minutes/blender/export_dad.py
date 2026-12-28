"""Exports Dad with everything except head and face joined into one mesh (fewer draw calls), then rebuilds him with separate parts for editing."""
exec(open('/Users/Sergiy.Onyshchuk/apps/game/games/five-more-minutes/blender/dad.py').read())
parts=[bpy.data.objects['SM_Dad_'+n] for n in('Overshirt','TShirt','Jeans','Sneakers','Hands','Hair','Beard')]
for c in bpy.data.collections:
    for o in c.objects: o.hide_set(False)
bpy.ops.object.select_all(action='DESELECT')
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.join(); bpy.context.view_layer.objects.active.name='SM_Dad_Body'
exec(open(ROOT+'/blender/export_characters.py').read()); export_char('Dad')
exec(open(ROOT+'/blender/dad.py').read())
