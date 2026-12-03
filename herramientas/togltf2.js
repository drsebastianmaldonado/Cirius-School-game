const {chromium}=require('playwright'); const path=require('path'); const fs=require('fs'); const S=process.argv[2], IN=process.argv[3], RES=process.argv[4], OUT=process.argv[5], MAPSZ=+process.argv[6]||1024;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,200)); });
await p.route('http://local/**',r=>{ const f=r.request().url().replace('http://local/',''); const fp=path.join(S,decodeURIComponent(f)); if(fs.existsSync(fp)) r.fulfill({path:fp}); else r.fulfill({status:404,body:''}); });
await p.goto('http://local/conv/blank.html');
for(const f of ['three/package/build/three.min.js','three/package/examples/js/libs/fflate.min.js','three/package/examples/js/loaders/FBXLoader.js','three/package/examples/js/exporters/GLTFExporter.js']) await p.addScriptTag({url:'http://local/'+f});
const out=await p.evaluate(async(A)=>{
  const o=await new Promise((ok,ko)=>new THREE.FBXLoader().setResourcePath(A.res).load(A.inp,ok,undefined,ko));
  const info=[]; const wait=img=>new Promise(r=>{ if(!img||img.complete!==false) r(); else { img.onload=r; img.onerror=r; } });
  const SHC=new Map(); function shrink(t,size){ if(!t||!t.image) return null; const ck=t.image; if(SHC.has(ck)&&SHC.get(ck).sz===size) return SHC.get(ck).tex; const res=shrink0(t,size); SHC.set(ck,{sz:size,tex:res}); return res; }
  function shrink0(t,size){ if(!t||!t.image) return null; const c=document.createElement('canvas'), w=t.image.width||1024, h=t.image.height||1024, k=Math.min(1,size/Math.max(w,h)); c.width=Math.round(w*k); c.height=Math.round(h*k); c.getContext('2d').drawImage(t.image,0,0,c.width,c.height); const n=new THREE.CanvasTexture(c); n.format=THREE.RGBFormat; n.flipY=t.flipY; n.wrapS=t.wrapS; n.wrapT=t.wrapT; return n; }
  const meshes=[]; o.traverse(c=>{ if(c.isMesh) meshes.push(c); });
  for(const m of meshes){ const mats=[].concat(m.material); for(const mm of mats){ for(const k of ['map','normalMap','specularMap','bumpMap','emissiveMap']) if(mm[k]){ for(let t=0;t<100&&!(mm[k].image&&(mm[k].image.complete!==false)&&mm[k].image.width);t++) await new Promise(r=>setTimeout(r,100)); } } }
  for(const m of meshes){ const mats=[].concat(m.material).map(mm=>{ info.push(mm.name+' map:'+(mm.map&&mm.map.image?mm.map.image.width+'x'+mm.map.image.height:'-')+' normal:'+(mm.normalMap&&mm.normalMap.image?mm.normalMap.image.width:'-')+' spec:'+(mm.specularMap&&mm.specularMap.image?mm.specularMap.image.width:'-'));
      return new THREE.MeshStandardMaterial({name:mm.name,map:shrink(mm.map,A.mapsz),normalMap:shrink(mm.normalMap,512),roughness:.85,metalness:0,skinning:!!m.isSkinnedMesh,transparent:!!mm.transparent,alphaTest:mm.alphaTest||0,side:mm.side}); });
    m.material=Array.isArray(m.material)?mats:mats[0]; info.push('verts '+m.geometry.attributes.position.count); }
  o.animations=[];
  const glb=await new Promise(r=>new THREE.GLTFExporter().parse(o,r,{binary:true,embedImages:true,onlyVisible:false,maxTextureSize:1024}));
  const u=new Uint8Array(glb); let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return {info, b64:btoa(s)}; },{inp:'http://local/'+IN,res:'http://local/'+RES,mapsz:MAPSZ});
fs.writeFileSync(path.join(S,OUT),Buffer.from(out.b64,'base64')); console.log(out.info.join('\n')); console.log('errs',errs); await b.close(); })();
