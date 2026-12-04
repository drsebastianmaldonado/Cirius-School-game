import sys,struct,json,io
from PIL import Image
# usage: objgen.py file.obj out.glb scale mtl=texture.jpg:size [mtl=...]
src,out,sc=sys.argv[1],sys.argv[2],float(sys.argv[3]); MT={}; DROPZ=None
for a in sys.argv[4:]:
    if a.startswith('dropz='): DROPZ=float(a[6:]); continue
    k,v=a.split('=',1); t,sz=v.rsplit(':',1); MT[k]=(t,int(sz))
V=[];T=[];N=[];groups={};cur=None;gname='m'
for ln in open(src,errors='ignore'):
    p=ln.split()
    if not p: continue
    if p[0]=='v': V.append([float(x)*sc for x in p[1:4]])
    elif p[0]=='vt': T.append([float(p[1]),1-float(p[2])])
    elif p[0]=='vn': N.append([float(x) for x in p[1:4]])
    elif p[0]=='g' and len(p)>1 and p[1]!='default': gname=p[1]
    elif p[0]=='usemtl': cur=(gname,p[1])
    elif p[0]=='f':
        idx=[tuple(int(a) if a else 0 for a in (q.split('/')+['',''])[:3]) for q in p[1:]]
        idx=[tuple(i if i>=0 else (len(V),len(T),len(N))[j]+1+i for j,i in enumerate(t)) for t in idx]
        for i in range(1,len(idx)-1):
            tr=(idx[0],idx[i],idx[i+1])
            if DROPZ is not None and sum(V[k[0]-1][2] for k in tr)/3<DROPZ: continue
            groups.setdefault(cur,[]).append(tr)
bins=bytearray(); views=[]; acc=[]
def addview(b,target=None):
    while len(bins)%4: bins.append(0)
    off=len(bins); bins.extend(b); v={'buffer':0,'byteOffset':off,'byteLength':len(b)}
    if target: v['target']=target
    views.append(v); return len(views)-1
mats=list(MT.keys()); nodes=[]; meshes=[]
for (gn,mn),tris in groups.items():
    m={};pos=[];uv=[];nr=[];ind=[]
    for t in tris:
        for k in t:
            if k not in m:
                m[k]=len(pos); pos.append(V[k[0]-1]); uv.append(T[k[1]-1] if k[1] else [0,0]); nr.append(N[k[2]-1] if k[2] else [0,1,0])
            ind.append(m[k])
    ct=5125 if len(pos)>65535 else 5123; fmt='I' if ct==5125 else 'H'
    a=len(acc)
    acc.append({'bufferView':addview(b''.join(struct.pack('<3f',*p) for p in pos),34962),'componentType':5126,'count':len(pos),'type':'VEC3','min':[min(p[i] for p in pos) for i in range(3)],'max':[max(p[i] for p in pos) for i in range(3)]})
    acc.append({'bufferView':addview(b''.join(struct.pack('<3f',*p) for p in nr),34962),'componentType':5126,'count':len(nr),'type':'VEC3'})
    acc.append({'bufferView':addview(b''.join(struct.pack('<2f',*p) for p in uv),34962),'componentType':5126,'count':len(uv),'type':'VEC2'})
    acc.append({'bufferView':addview(struct.pack('<%d%s'%(len(ind),fmt),*ind),34963),'componentType':ct,'count':len(ind),'type':'SCALAR'})
    meshes.append({'name':gn,'primitives':[{'attributes':{'POSITION':a,'NORMAL':a+1,'TEXCOORD_0':a+2},'indices':a+3,'material':mats.index(mn)}]}); nodes.append({'mesh':len(meshes)-1,'name':gn})
    print(gn,mn,len(pos),len(ind)//3)
images=[]
for k in mats:
    t,sz=MT[k]; im=Image.open(t).convert('RGB').resize((sz,sz),Image.LANCZOS); b=io.BytesIO(); im.save(b,'JPEG',quality=85); images.append({'bufferView':addview(b.getvalue()),'mimeType':'image/jpeg'})
g={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':meshes,
 'materials':[{'name':k,'pbrMetallicRoughness':{'baseColorTexture':{'index':i},'metallicFactor':0,'roughnessFactor':.7},'doubleSided':True} for i,k in enumerate(mats)],
 'textures':[{'source':i} for i in range(len(mats))],'images':images,'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':0}]}
while len(bins)%4: bins.append(0)
g['buffers'][0]['byteLength']=len(bins)
j=json.dumps(g).encode()
while len(j)%4: j+=b' '
open(out,'wb').write(struct.pack('<III',0x46546C67,2,12+8+len(j)+8+len(bins))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bins),0x004E4942)+bins); print('size',12+16+len(j)+len(bins))
