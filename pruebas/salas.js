const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1000,height:620}});
await p.route('**/three.min.js',r=>r.fulfill({path:'node_modules/three/build/three.min.js',contentType:'application/javascript'}));
await p.route('**/GLTFLoader.js',r=>r.fulfill({path:'node_modules/three/examples/js/loaders/GLTFLoader.js',contentType:'application/javascript'}));
await p.route('https://fonts.**',r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
await p.goto('file://'+process.argv[2]); await p.waitForFunction(()=>window.THREE&&THREE.GLTFLoader,null,{timeout:30000});
await p.click('#startBtn'); await p.waitForSelector('#game:not([hidden])',{timeout:60000}); await p.waitForTimeout(2500);
const E=(f,a)=>p.evaluate(f,a); const st=async(l)=>{ const s=await E(()=>__escuela.st()); console.log(l, JSON.stringify({rs:s.rs,lives:s.lives,ZC:s.ZC,enc:s.enc,zv:s.zv,spray:s.spray,cleared:s.cleared,zone:s.zone}), '| msg:', (await p.textContent('#msg')).slice(0,70)); };
const wrong=async(id)=>{ await E((id)=>{ const it=__escuela.I[id]; __escuela.openItem(id); if(it.kind==='task'){ it.kind='opts'; it.opts=['a','b']; it.answer='a'; } let w=it.kind==='opts'?it.opts.find(o=>o!==it.answer):'999999'; __escuela.submit(w); },id); };
await E(()=>__escuela.tp(6,6.5,0));
await wrong('pizarra'); console.log('fb1', await p.textContent('#mFb')); await E(()=>document.getElementById('mClose').click()); await p.waitForTimeout(1500); await st('err1'); await p.screenshot({path:'salida/n1.png'});
await wrong('mapa'); console.log('fb2', await p.textContent('#mFb')); await E(()=>document.getElementById('mClose').click()); await p.waitForTimeout(1500); await st('err2');
await wrong('cuaderno'); await p.waitForTimeout(5000); await st('err3'); await p.waitForFunction(()=>__escuela.S.lives<5&&!__escuela.busy,null,{timeout:90000}); await st('after attack');
for(const id of ['pizarra','mapa','cuaderno']){ await E((id)=>{ const it=__escuela.I[id]; __escuela.openItem(id); __escuela.submit(it.kind==='task'?'__ok__':(it.kind==='opts'?it.answer:it.answer[0])); },id); await E(()=>document.getElementById('mClose').click()); await p.waitForTimeout(300); }
await p.waitForTimeout(1500); await st('done'); await E(()=>__escuela.openItem('spray')); await st('picked');
await E(()=>__escuela.tp(6,1.0,-Math.PI/2)); await p.waitForTimeout(2500); await st('encounter'); await p.screenshot({path:'salida/n2.png'});
await E(()=>{ const s=__escuela.st(), S=__escuela.S; S.yaw=Math.atan2(-(+s.zp[0]-S.px),-(+s.zp[1]-S.pz)); S.pitch=0; }); await p.waitForTimeout(800); await p.keyboard.press('f'); await p.waitForTimeout(3000); await st('sprayed');
// bib: leave without spray
await E(()=>{ const S=__escuela.S; S.solved.d_bib=true; __escuela.tp(15,-1,Math.PI); }); await p.waitForTimeout(1500); await E(()=>__escuela.tp(15,-4.5,Math.PI)); await p.waitForTimeout(2500); await st('in bib');
await wrong('libroV'); await E(()=>document.getElementById('mClose').click()); await p.waitForTimeout(800); await st('bib err1 (door open)');
await E(()=>__escuela.tp(15,-1.0,PI=0)); await p.waitForTimeout(6000); await st('left without spray');
await p.waitForFunction(()=>__escuela.S.lives<4&&!__escuela.busy,null,{timeout:90000}); await st('after ambush');
console.log('errs',errs); await b.close();})();
