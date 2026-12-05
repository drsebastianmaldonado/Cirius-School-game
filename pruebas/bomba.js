/* Prueba de la bomba (2 tareas del laboratorio), del spray trabado y de la salida bloqueada.
   Uso: en la carpeta del juego, `python3 -m http.server 8000` y, en pruebas/, `node bomba.js http://localhost:8000/index.html`
   (hace falta servirlo por http para que se bajen los modelos 3D). Las capturas se guardan en /tmp/claude-0/cs/pr: cambiá la ruta si hace falta. */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1000,height:700}});
await p.route('**/three.min.js',r=>r.fulfill({path:'node_modules/three/build/three.min.js',contentType:'application/javascript'}));
await p.route('**/GLTFLoader.js',r=>r.fulfill({path:'node_modules/three/examples/js/loaders/GLTFLoader.js',contentType:'application/javascript'}));
await p.route('https://fonts.**',r=>r.abort());
await p.addInitScript(()=>{ window.__nostory=true; });
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(process.argv[2]); await p.waitForFunction(()=>window.THREE&&THREE.GLTFLoader,null,{timeout:30000});
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForSelector('#game:not([hidden])',{timeout:90000}); await p.waitForTimeout(2500);
const E=(f,a)=>p.evaluate(f,a); const W=ms=>p.waitForTimeout(ms);
const ck=(n,v)=>console.log((v?'OK   ':'FALLA')+' '+n);
await E(()=>{ const S=__escuela.S; ['aula','bib','lab','enf','mus','com','gim','dir'].forEach(r=>S.cleared[r]=true); S.rs=null; S.huntCd=1e9; __escuela.tp(24,5,0); });
// 1) la caja de repuestos no se abre antes de la mesa de química
await E(()=>__escuela.openItem('armado')); await W(300);
ck('armado bloqueado sin química', await E(()=>!document.getElementById('modal').hidden && /química/.test(document.getElementById('mBody').textContent)));
await E(()=>document.getElementById('mClose').click()); await W(200);
// 2) frascos: resolver con BFS usando los clics
await E(()=>__escuela.openItem('quimica')); await W(300); await p.screenshot({path:'/tmp/claude-0/cs/pr/frascos0.png'});
const st=await E(()=>[...document.querySelectorAll('.jarB')].map(b=>[...b.children].map(i=>i.style.background)));
console.log('estado inicial',JSON.stringify(st));
const cols=[...new Set(st.flat())], enc=st.map(k=>k.map(c=>cols.indexOf(c)));
const CAP=4; const pour=(s,a,c)=>{ const A=s[a],B=s[c]; if(a===c||!A.length||B.length>=CAP) return null; const ns=s.map(x=>x.slice()); ns[c].push(ns[a].pop()); return ns; };
const done=s=>s.every(k=>k.every(c=>c===k[0])); const key=s=>s.map(k=>k.join('')).join('|');
let q=[[enc,[]]], seen=new Set([key(enc)]), path=null; while(q.length&&!path){ const [s,pa]=q.shift(); if(done(s)){path=pa;break;} for(let a=0;a<3;a++)for(let c=0;c<3;c++){ const ns=pour(s,a,c); if(ns&&!seen.has(key(ns))){ seen.add(key(ns)); q.push([ns,pa.concat([[a,c]])]); } } }
console.log('movimientos mínimos',path&&path.length); ck('tiene solución',!!path);
for(const [a,c] of path){ await E(([a,c])=>{ const j=document.querySelectorAll('.jarB'); j[a].click(); j[c].click(); },[a,c]); await W(80); }
await p.screenshot({path:'/tmp/claude-0/cs/pr/frascos1.png'}); await W(900);
ck('química resuelta', await E(()=>!!__escuela.S.solved.quimica)); await E(()=>document.getElementById('mClose').click()); await W(200);
// 3) armar: objetos en su lugar
await E(()=>__escuela.openItem('armado')); await W(300); await p.screenshot({path:'/tmp/claude-0/cs/pr/armar0.png'});
// un objeto en el lugar equivocado no cuenta
const objs=await E(()=>[...document.querySelectorAll('.bomb .obj')].map(o=>o.textContent));
const icons=['📦','🧪','🔌','🔋','⏱️','🔒'];
for(let k=0;k<6;k++){ const idx=objs.findIndex(t=>t.startsWith(icons[k])); await E(([i,k])=>{ document.querySelectorAll('.bomb .obj')[i].click(); document.querySelectorAll('.bomb .slot')[k].click(); },[idx,k]); await W(60); if(k===2) await p.screenshot({path:'/tmp/claude-0/cs/pr/armar1.png'}); }
await W(900); ck('armado resuelto', await E(()=>!!__escuela.S.solved.armado)); ck('bomba lista (flag)', await E(()=>!!__escuela.S.flags.bombaLista)); await p.screenshot({path:'/tmp/claude-0/cs/pr/armar2.png'});
await E(()=>document.getElementById('mClose').click()); await W(200);
// 4) spray trabado: al pisarlo se abre la tarea especial; al terminar se agarra
await E(()=>{ const S=__escuela.S; S.cleared.aula=false; S.huntCd=1e9; __escuela.tp(6,6.5,0); });
await W(600);
for(const id of ['pizarra','mapa','cuaderno']){ await E((id)=>{ const it=__escuela.I[id]; __escuela.openItem(id); __escuela.submit(it.kind==='task'?'__ok__':(it.kind==='opts'?it.answer:it.answer[0])); },id); await E(()=>document.getElementById('mClose').click()); await W(300); }
await W(1500); ck('apareció el spray', await E(()=>__escuela.S.sprayRoom==='aula'));
await E(()=>__escuela.tp(6,5.0,0)); await W(1500);
ck('el spray pide una tarea especial', await E(()=>!document.getElementById('modal').hidden && /spray/i.test(document.getElementById('mBody').textContent))); await p.screenshot({path:'/tmp/claude-0/cs/pr/spray0.png'});
ck('todavía no tiene el spray', await E(()=>!__escuela.S.hasSpray));
await E(()=>__escuela.submit('__ok__')); await W(700); await E(()=>document.getElementById('mClose').click()); await W(1500);
ck('ahora sí agarró el spray', await E(()=>!!__escuela.S.hasSpray));
// 5) la salida pide la bomba
await E(()=>{ const S=__escuela.S; S.hasSpray=false; S.solved.notaDir=true; S.solved.cajaluz=true; S.solved.quimica=false; S.solved.armado=false; __escuela.openItem('salida'); }); await W(300);
ck('la salida pide la bomba', await E(()=>!document.getElementById('modal').hidden && /BOMBA/.test(document.getElementById('mBody').textContent))); await p.screenshot({path:'/tmp/claude-0/cs/pr/salida0.png'});
console.log('errs',errs); await b.close();})();
