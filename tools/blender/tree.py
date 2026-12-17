import bpy,os
root=os.getcwd()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=root+'/tools/assets/island_tree_01/island_tree_01.gltf')
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=next(o for o in bpy.context.scene.objects if o.type=='MESH')
bpy.ops.mesh.separate(type='MATERIAL')
for o in list(bpy.context.scene.objects):
 if o.type!='MESH':continue
 bpy.context.view_layer.objects.active=o
 print(o.name,o.dimensions,len(o.data.polygons),flush=True)
 m=o.modifiers.new('Browser','DECIMATE')
 m.ratio=min(1,(16000 if len(o.data.polygons)>700000 else 6700)/len(o.data.polygons))
 bpy.ops.object.modifier_apply(modifier=m.name)
for im in bpy.data.images:
 if im.size[0]>512:im.scale(512,512)
bpy.ops.export_scene.gltf(filepath=root+'/public/models/tree.glb')
