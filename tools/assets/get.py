from pathlib import Path
import json,subprocess,hashlib
catalog=json.load(open('ph.json'))
root=Path('../../public')
def fetch(url,path,md5=None):
 assert url.startswith('https://dl.polyhaven.org/')
 path.parent.mkdir(exist_ok=True,parents=True)
 if not path.exists():subprocess.run(['curl','--retry','2','-fsSL',url,'-o',str(path)],check=True)
 if md5:assert hashlib.md5(path.read_bytes()).hexdigest()==md5
for name in ['food_lime_01','food_pomegranate_01','island_tree_01','food_apple_01','wooden_crate_01','worn_asphalt','rough_plaster_03','concrete_floor_worn_02','cotton_jersey','kloofendal_43d_clear']:
 print(name,catalog[name]['authors'],flush=True)
 if catalog[name]['type']==2:
  data=json.load(open(name+'.json'))['gltf']['1k']['gltf']
  for f,d in {name+'.gltf':data,**data['include']}.items():
   assert '..' not in f and not f.startswith('/')
   fetch(d['url'],(Path('.') if name=='island_tree_01' else root)/name/f,d['md5'])
 elif catalog[name]['type']==0:
  fetch(f'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/{name}_1k.hdr',root/'day.hdr')
 else:
  for k in (['diff'] if name not in ('worn_asphalt','rough_plaster_03') else [])+['nor_gl','arm']:
   try:fetch(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{name}/{name}_{k}_1k.jpg',root/f'{name}_{k}.jpg')
   except subprocess.CalledProcessError:print('missing',name,k)
