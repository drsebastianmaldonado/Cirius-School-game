import sys,struct,json,io
from PIL import Image
src,out=sys.argv[1],sys.argv[2]
V=[];T=[];N=[];groups={};cur=None
for ln in open(src+'/source/door.obj'):
    p=ln.split()
    if not p: continue
    if p[0]=='v': V.append([float(x)/100 for x in p[1:4]])
    elif p[0]=='vt': T.append([float(p[1]),1-float(p[2])])
    elif p[0]=='vn': N.append([float(x) for x in p[1:4]])
    elif p[0]=='usemtl': cur=p[1]; groups.setdefault(cur,[])
    elif p[0]=='f':
        idx=[tuple(int(a) if a else 0 for a in (q.split('/')+['',''])[:3]) for q in p[1:]]
        for i in range(1,len(idx)-1): groups[cur].append((idx[0],idx[i],idx[i+1]))
bins=bytearray(); views=[]; acc=[]
def addview(b,target=None):
    while len(bins)%4: bins.append(0)
    off=len(bins); bins.extend(b); v={'buffer':0,'byteOffset':off,'byteLength':len(b)}
    if target: v['target']=target
    views.append(v); return len(views)-1
def part(t):
    vs=[V[k[0]-1] for k in t]
    if any(abs(v[0])>=1.70 or v[1]>=3.40 for v in vs): return 'frame'
    return 'left' if sum(v[0] for v in vs)<0 else 'right'
PG={}
for name,tris in groups.items():
    for t in tris: PG.setdefault((part(t),name),[]).append(t)
meshes={}
for (pn,name),tris in sorted(PG.items()):
    m={};pos=[];uv=[];nr=[];ind=[]
    for t in tris:
        for k in t:
            if k not in m:
                m[k]=len(pos); pos.append(V[k[0]-1]); uv.append(T[k[1]-1] if k[1] else [0,0]); nr.append(N[k[2]-1] if k[2] else [0,0,1])
            ind.append(m[k])
    mn=[min(p[i] for p in pos) for i in range(3)]; mx=[max(p[i] for p in pos) for i in range(3)]
    a=len(acc); acc.append({'bufferView':addview(b''.join(struct.pack('<3f',*p) for p in pos),34962),'componentType':5126,'count':len(pos),'type':'VEC3','min':mn,'max':mx})
    acc.append({'bufferView':addview(b''.join(struct.pack('<3f',*p) for p in nr),34962),'componentType':5126,'count':len(nr),'type':'VEC3'})
    acc.append({'bufferView':addview(b''.join(struct.pack('<2f',*p) for p in uv),34962),'componentType':5126,'count':len(uv),'type':'VEC2'})
    acc.append({'bufferView':addview(struct.pack('<%dH'%len(ind),*ind),34963),'componentType':5123,'count':len(ind),'type':'SCALAR'})
    meshes.setdefault(pn,[]).append({'attributes':{'POSITION':a,'NORMAL':a+1,'TEXCOORD_0':a+2},'indices':a+3,'material':0 if 'door' in name else 1})
    print(pn,name,len(pos),len(ind)//3)
def img(im,fmt,q=85):
    b=io.BytesIO(); im.save(b,fmt,quality=q) if fmt=='JPEG' else im.save(b,fmt,optimize=True); return b.getvalue()
tx=src+'/textures/door_'
col=Image.open(tx+'door_1_BaseColor.png').convert('RGB').resize((1024,1024),Image.LANCZOS)
nor=Image.open(tx+'door_1_Normal.png').convert('RGB').resize((512,512),Image.LANCZOS)
r=Image.open(tx+'door_1_Roughness.png').convert('L').resize((512,512)); mt=Image.open(tx+'door_1_Metallic.png').convert('L').resize((512,512))
mr=Image.merge('RGB',(Image.new('L',(512,512),0),r,mt))
gl=Image.open(tx+'glass_1_BaseColor.png').convert('RGBA').resize((256,256),Image.LANCZOS)
images=[]
for data,mime in [(img(col,'JPEG'),'image/jpeg'),(img(nor,'JPEG',90),'image/jpeg'),(img(mr,'JPEG'),'image/jpeg'),(img(gl,'PNG'),'image/png')]:
    images.append({'bufferView':addview(data),'mimeType':mime})
print('glass alpha range',gl.getchannel('A').getextrema())
g={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':list(range(len(meshes)))}],'nodes':[{'mesh':i,'name':n} for i,n in enumerate(meshes)],'meshes':[{'primitives':meshes[n],'name':n} for n in meshes],
 'materials':[{'name':'door','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicRoughnessTexture':{'index':2}},'normalTexture':{'index':1}},
   {'name':'glass','pbrMetallicRoughness':{'baseColorTexture':{'index':3},'metallicFactor':0,'roughnessFactor':.1,'baseColorFactor':[.35,.4,.45,.55]},'alphaMode':'BLEND','doubleSided':True}],
 'textures':[{'source':i} for i in range(4)],'images':images,'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(bins)}]}
while len(bins)%4: bins.append(0)
g['buffers'][0]['byteLength']=len(bins)
j=json.dumps(g).encode();
while len(j)%4: j+=b' '
o=struct.pack('<III',0x46546C67,2,12+8+len(j)+8+len(bins))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bins),0x004E4942)+bins
open(out,'wb').write(o); print('size',len(o))
