import bpy,os
for fruit in ['lime','pomegranate','apple']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    name='food_'+fruit+'_01'
    bpy.ops.import_scene.gltf(filepath=os.path.abspath('public/'+name+'/'+name+'.gltf'))
    for ob in list(bpy.context.scene.objects):
        if ob.type!='MESH':continue
        bpy.context.view_layer.objects.active=ob
        m=ob.modifiers.new('Fruit display','DECIMATE')
        m.ratio=min(1,950/len(ob.data.polygons))
        bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/models/'+fruit+'.glb'))
