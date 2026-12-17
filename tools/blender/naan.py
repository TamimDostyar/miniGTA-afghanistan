import bpy,math
from math import sin,cos,pi
scene=bpy.data.scenes.new('Kabul Bakery')
mesh=bpy.data.meshes.new('Scored naan')
verts=[]
faces=[]
for i in range(41):
    a=pi*(i+.01)/40.02
    for j in range(64):
        b=2*pi*j/64
        x=sin(a)*cos(b)
        y=sin(a)*sin(b)
        z=.027*cos(a)
        if z>0:z+=.004*cos(x*29)*sin(a)+.002*sin(y*38+x*6)
        verts.append((.125*x*(1+.025*cos(y*17)),.29*y,z))
        if i:
            k=i*64+j
            l=i*64+(j+1)%64
            faces.append((k-64,k,l,l-64))
faces.extend([tuple(range(64)),tuple(reversed(range(2560,2624)))])
mesh.from_pydata(verts,[],faces)
mesh.validate()
mesh.update()
uv=mesh.uv_layers.new()
for l in mesh.loops:
    x,y,z=verts[l.vertex_index]
    uv.data[l.index].uv=(.5+x*3.8,.5+y*1.7)
for p in mesh.polygons:p.use_smooth=True
obj=bpy.data.objects.new('Naan',mesh)
scene.collection.objects.link(obj)
with bpy.context.temp_override(scene=scene,view_layer=scene.view_layers[0]):
    bpy.ops.export_scene.gltf(filepath=root+'/public/models/naan.glb',use_active_scene=True,export_cameras=False)
result=dict(vertices=len(mesh.vertices),scene=scene.name)
