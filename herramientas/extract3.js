const {chromium}=require('playwright'); const path=require('path'); const fs=require('fs'); const S=process.argv[2], FILE=process.argv[3], NAME=process.argv[4];
(async()=>{const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.route('http://local/**',r=>{ const f=decodeURIComponent(r.request().url().replace('http://local/','')); const fp=path.join(S,f); if(fs.existsSync(fp)) r.fulfill({path:fp}); else r.fulfill({status:404,body:''}); });
await p.goto('http://local/conv/blank.html');
for(const f of ['three/package/build/three.min.js','three/package/examples/js/libs/fflate.min.js','three/package/examples/js/loaders/FBXLoader.js']) await p.addScriptTag({url:'http://local/'+f});
const A=JSON.parse(fs.readFileSync(path.join(S,'conv/anim.json'),'utf8')); const bones=A.bones.map(b=>'mixamorig'+b[0]);
const out=await p.evaluate(async(arg)=>{ const o=await new Promise((ok,ko)=>new THREE.FBXLoader().load('http://local/'+arg.file,ok,undefined,ko)); const map={}; o.traverse(c=>{ if(c.isBone) map[c.name.replace(/^mixamorig:?/,'mixamorig')]=c; });
  const R=v=>Math.round(v*1000)/1000, R1=v=>Math.round(v*10)/10; const clip=o.animations[0], mixer=new THREE.AnimationMixer(o); mixer.clipAction(clip).play();
  const fps=20, frames=Math.floor(clip.duration*fps)+1, q=arg.bones.map(()=>[]), hy=[], hx=[], hz=[];
  for(let f=0;f<frames;f++){ mixer.setTime(f/fps); arg.bones.forEach((bn,i)=>{ const c=map[bn]; if(!c){ q[i].push(0,0,0,1); return; } q[i].push(R(c.quaternion.x),R(c.quaternion.y),R(c.quaternion.z),R(c.quaternion.w)); }); const h=map['mixamorigHips'].position; hy.push(R1(h.y)); hx.push(R1(h.x)); hz.push(R1(h.z)); }
  return {fps:fps,n:frames,q:q,hy:hy,hx0:hx[0],hz0:hz[0],dur:clip.duration,missing:arg.bones.filter(b=>!map[b])}; },{file:FILE,bones:bones});
console.log(NAME,'frames',out.n,'dur',out.dur.toFixed(2),'hy range',Math.min(...out.hy),Math.max(...out.hy),'hips xz',out.hx0,out.hz0,'missing',out.missing.join(','));
A.clips[NAME]={fps:out.fps,n:out.n,q:out.q,hy:out.hy,hr:+process.argv[5]};
fs.writeFileSync(path.join(S,'conv/anim.json'),JSON.stringify(A)); console.log('errs',errs); await b.close(); })();
