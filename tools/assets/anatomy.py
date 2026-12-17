def obj(path):
 v=[];uv=[];faces={};group='body'
 for line in open(path):
  l=line.split()
  if not l:continue
  if l[0]=='v':v.append(list(map(float,l[1:4])))
  if l[0]=='vt':uv.append(tuple(map(float,l[1:3])))
  if l[0]=='g':group=l[1]
  if l[0]=='f':faces.setdefault(group,[]).append([tuple(int(j)-1 for j in i.split('/')[:2]) for i in l[1:]])
 return v,uv,faces
def model(sex):
 v,uv,f=obj('base.obj')
 for t,w in [('asian',.25),('caucasian',.75)]:
  for line in open(t+'-'+sex+'-young.target'):
   if not line[0].isdigit():continue
   i,*ds=line.split()
   for j,d in enumerate(ds):v[int(i)][j]+=float(d)*w
 return v,uv,f
if __name__=='__main__':
 v,uv,f=model('male')
 for g,fs in f.items():
  if g!='body' and ('finger' in g or 'toe' in g or not g.startswith('joint-l-')):continue
  vv=[v[i] for face in fs for i,_ in face]
  print(g,[(round(min(a),2),round(max(a),2)) for a in zip(*vv)])
