"""Run in factory-startup background Blender from the project root."""
import bpy,sys,os,math,random
from math import sin, cos, pi, exp
from mathutils import Vector
root=os.getcwd()
os.chdir('tools/assets')
sys.path.insert(0,os.getcwd())
from anatomy import obj,model
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(182)
def mesh(name,V,F,U):
    data=bpy.data.meshes.new(name)
    data.from_pydata([(-x,d,z) for x,d,z in V],[],F)
    data.validate()
    data.update()
    layer=data.uv_layers.new()
    for l,uv in zip(layer.data,U):l.uv=uv
    for p in data.polygons:p.use_smooth=True
    ob=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(ob)
    return ob

def extract(name,vs,tex,faces,transform):
    V=[];F=[];U=[];idx={}
    for f in faces:
        pts=[transform(*vs[i]) for i,_ in f]
        if any(p is None for p in pts):continue
        face=[]
        for (i,j),p in zip(f,pts):
            if i not in idx:idx[i]=len(V);V.append(p)
            face.append(idx[i]);U.append(tex[j])
        F.append(face)
    print(name,len(V))
    mesh(name,V,F,U)
for female in [False,True]:
    v,uv,groups=model('female' if female else 'male')
    top=max(v[i][1] for face in groups['body'] for i,_ in face)
    pre='F' if female else 'M'
    def head(x,y,d):
        return x*.102,(d-(.42 if female else .54))*.102+.044,1.757+(y-top)*.102
    def body(x,y,d):
        if y>top-2.655 and abs(x)<1.14:return head(x,y,d)
        s=1 if x>0 else -1
        hand=Vector((4.17,1.45,1.58) if female else (4.8,2.4,2.01))
        arm=Vector((1.1,-1.2,1.34) if female else (1.3,-1.24,1.78))
        r=arm.rotation_difference(Vector((0,-1,.2))) @ (Vector((abs(x),y,d))-hand)
        if abs(x)>3.5 and r.y<.37 and y>0:return s*(.288+.099*r.x),.045+r.z*.099,.847+r.y*.099
    extract(pre+'Face',v,uv,groups['body'],body)
    def fit(name,label):
        vs,tex,faces=obj(name+'.obj')
        rows=open(name+'.mhclo').read().split('verts 0')[1].strip().splitlines()
        for k,row in enumerate(rows[:len(vs)]):
            a=list(map(float,row.split()))
            vs[k]=[sum(v[int(a[j])][c]*a[j+3] for j in range(3))+a[6+c] for c in range(3)]
        if label=='Shoes':
            bottom=min(y for x,y,d in vs)
            def transform(x,y,d):return (x*.1-.082*(1 if x>0 else -1),d*.1-.023,(y-bottom)*.1)
        else:transform=head
        if label=='Eyes':faces={k:[f for f in fs if f[0][0]%532>=256] for k,fs in faces.items()}
        extract(pre+label,vs,tex,sum(faces.values(),[]),transform)
    fit('high-poly','Eyes');fit('eyebrow001','Brows')
    if not female:fit('short01','Hair');fit('shoes01','Shoes')
    if not female:
        # Follow jaw and upper lip contours directly on the anatomical mesh.
        def beard(x,y,d):
            X,D,H=head(x,y,d)
            if H<1.513 or abs(X)>.078 or D<.039 or H>1.583+max(0,abs(X)-.042)*2.9:return
            if D<.083 and H<1.53:return
            if abs(X)<.032 and 1.548<H<1.566:return
            if abs(X)<.046 and H>1.578:return
            return X*1.105,D+.004+rng.random()*.003,H-max(0,1.56-H)*.09
        extract('Beard',v,uv,groups['body'],beard)
# Pattern rings in metres. Arc lengths supply UVs for warp/weft direction.
def pattern(name,rows,fold=.0,n=48,steps=3,shape=None,arc=pi,pleats=0):
    V=[];F=[];U=[]
    for j in range((len(rows)-1)*steps+1):
        k=min(j//steps,len(rows)-2);t=j/steps-k
        def cubic(v0,v1,v2,v3):return v1+.5*t*(v2-v0+t*(2*v0-5*v1+4*v2-v3+t*(3*(v1-v2)+v3-v0)))
        h,w,r,x,d=[cubic(*q) for q in zip(*(rows[max(0,min(k+i,len(rows)-1))] for i in [-1,0,1,2]))]
        for i in range(n+1):
            a=(2*i/n-1)*arc
            if name=='Waistcoat':
                slit=.026+max(0,h-1.26)*2.62
                a=slit+(2*pi-2*slit)*i/n
            wv=fold*(.54*sin(16*a+2.1*sin(h*7+a*3))+.33*cos(a*9+h*13)+.21*sin(29*a+h*13)+.38*cos(61*h+sin(a*4)*2))
            if pleats:wv+=.0085*sin(pleats*a+.28*sin(h*9))*min(1,max(0,(1.57-h)*9))
            pos=(x+sin(a)*(w+wv),d+cos(a)*(r+wv),h+fold*.72*sin(a*4+h*15))
            if shape:pos=shape(a,*pos)
            V.append(pos)
            if i and j:
                b=len(V)-1
                F.append((b-n-2,b-n-1,b,b-1))
                U.extend([((i-1)*.035,(j-1)*.035),(i*.035,(j-1)*.035),(i*.035,j*.035),((i-1)*.035,j*.035)])
    mesh(name,V,F,U)
def rings(name,rows,**kw):pattern(name,[(h,w,r,0,d) for h,w,r,d in rows],**kw)
for s in [-1,1]:
    pattern('Tunban',[(z,w,d,s*x,y) for z,w,d,x,y in [
    (.086,.072,.08,.11,.015),(.12,.089,.109,.108,0),(.137,.079,.108,.107,.003),(.166,.102,.113,.109,.004),(.24,.09,.097,.108,.001),(.41,.103,.106,.104,.002),(.47,.099,.116,.104,.015),(.56,.106,.126,.102,.016),(.75,.102,.119,.095,.001),(.96,.109,.125,.095,.002)]],.009,40)
    pattern('Sleeve',[(z,w,r,s*x,d) for z,w,r,x,d in [
    (.817,.046,.046,.288,.049),(.866,.048,.05,.288,.043),(.877,.061,.066,.286,.039),(.901,.056,.066,.284,.035),(.924,.065,.074,.284,.032),(1.04,.072,.079,.274,.002),(1.106,.063,.078,.268,-.014),(1.127,.079,.085,.265,-.019),(1.158,.068,.082,.262,-.02),(1.29,.074,.098,.231,-.01),(1.389,.081,.103,.207,0),(1.437,.059,.08,.193,0),(1.462,.004,.007,.168,0)]],.005,36)
rings('Perahan',[(.549,.273,.204,.004),(.559,.273,.204,.004),(.676,.261,.201,0),(.87,.232,.184,0),(1.04,.193,.146,.005),(1.21,.2,.144,.012),(1.327,.222,.138,.011),(1.419,.215,.106,.007),(1.461,.158,.084,.011),(1.483,.09,.085,.013),(1.52,.075,.078,.016)],fold=.011,n=64,steps=5)
rings('Collar',[(1.465,.085,.083,.02),(1.477,.084,.084,.02),(1.518,.076,.076,.021),(1.522,.075,.075,.021)],fold=.001)
rings('Waistcoat',[(.908,.248,.192,.005),(.919,.248,.192,.005),(1.121,.215,.164,.01),(1.251,.227,.163,.014),(1.36,.237,.149,.012),(1.427,.219,.127,.007),(1.474,.161,.098,.011),(1.49,.09,.087,.013)],fold=.004,n=64,steps=4,shape=lambda a,x,d,h:(x,d+.011*max(0,cos(a)),h+.01*cos(a*2)))
rings('Pakol',[(1.675,.092,.109,.048),(1.68,.107,.122,.048),(1.696,.112,.126,.048),(1.709,.106,.122,.048),(1.715,.093,.111,.048),(1.735,.107,.124,.046),(1.758,.107,.125,.043),(1.771,.095,.114,.043),(1.777,.042,.06,.036),(1.777,0,0,.036)],fold=.0027,shape=lambda a,x,d,h:(x,d,h+x*.092+d*.056))
for j in range(5):
    rings('Wrap',[(1.65+j*.022,.104-j*.002,.121-j*.003,.051),(1.667+j*.023,.122-j*.004,.137-j*.004,.05),(1.687+j*.023,.115-j*.004,.13-j*.004,.05),(1.7+j*.023,.00,.00,.05)],fold=.003,n=56,shape=lambda a,x,d,h:(x,d,h+.039+.019*sin(a+j*1.3)))
rings('Scarf',[(1.319,.23,.166,.011),(1.389,.218,.152,.017),(1.456,.137,.127,.034),(1.519,.107,.113,.05),(1.592,.091,.105,.051),(1.687,.088,.103,.049),(1.733,.074,.093,.047),(1.762,.052,.069,.046),(1.779,0,0,.047)],fold=.0048,n=72,steps=5,shape=lambda a,x,d,h:(x,d,h-.155*max(0,cos(a-.54))*min(1,max(0,(1.55-h)*7))+.025*sin(5*a+h*20)*max(0,1.6-h)))
rings('Veil',[(.081,.392,.286,.005),(.099,.39,.286,.005),(.511,.369,.269,.006),(.95,.338,.23,.008),(1.255,.307,.201,.011),(1.399,.268,.173,.016),(1.478,.192,.139,.038),(1.581,.109,.119,.053),(1.686,.099,.112,.053),(1.747,.081,.093,.051),(1.772,.045,.058,.049),(1.778,0,0,.046)],fold=.0039,n=192,steps=4,pleats=52,shape=lambda a,x,d,h:(x+.018*sin(3*a+5*h)*max(0,1.5-h),d+.015*cos(a*4+4*h)*max(0,1.5-h),h+.022*cos(a*3+h*4)*max(0,1.5-h)))
rings('Panel',[(1.599,.115,.128,.057),(1.612,.113,.127,.057),(1.666,.109,.126,.056),(1.676,.109,.126,.056)],arc=.595,n=32)
rings('Shawl',[(1.12,.349,.229,.016),(1.145,.348,.23,.018),(1.268,.319,.212,.015),(1.398,.276,.19,.015),(1.476,.199,.153,.036),(1.548,.124,.127,.049)],fold=.0045,n=136,steps=5,pleats=34,shape=lambda a,x,d,h:(x,d,h+.124*sin(2*a+.44)*max(0,1.52-h)*2.2))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=root+'/tools/blender/wardrobe.blend',compress=True)
bpy.ops.export_scene.gltf(filepath=root+'/public/models/wardrobe.glb',export_materials='NONE')
for ob in list(bpy.context.scene.objects):
    bpy.context.view_layer.objects.active=ob
    if ob.type=='MESH' and len(ob.data.polygons)>200:
        m=ob.modifiers.new('Distance','DECIMATE')
        m.ratio=.24
        bpy.ops.object.modifier_apply(modifier=m.name)
bpy.ops.export_scene.gltf(filepath=root+'/public/models/distance.glb',export_materials='NONE')
