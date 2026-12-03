const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1000,height:700}});
await p.route('**/three.min.js',r=>r.fulfill({path:'node_modules/three/build/three.min.js',contentType:'application/javascript'}));
await p.route('**/GLTFLoader.js',r=>r.fulfill({path:'node_modules/three/examples/js/loaders/GLTFLoader.js',contentType:'application/javascript'}));
await p.route('https://fonts.**',r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]); await p.waitForFunction(()=>window.THREE&&THREE.GLTFLoader,null,{timeout:30000});
await p.click('#startBtn'); await p.waitForSelector('#game:not([hidden])',{timeout:90000}); await p.waitForTimeout(2000);
const E=(f,a)=>p.evaluate(f,a); const W=ms=>p.waitForTimeout(ms);
const tasks=await E(()=>Object.keys(__escuela.I).filter(k=>__escuela.I[k].kind==='task').map(k=>k+':'+__escuela.I[k].task)); console.log('tasks this game:',tasks.join(' '));
let CUR='';
const open=async(task)=>{ CUR='zz_'+task; await E(([t,id])=>{ __escuela.I[id]={kind:'task',task:t,title:'Prueba',intro:'',q:'Prueba',reward:'ok',note:''}; __escuela.openItem(id); },[task,CUR]); await W(400); };
const solved=()=>E((id)=>!!__escuela.S.solved[id],CUR);
const closeM=()=>E(()=>{ const m=document.getElementById('modal'); if(!m.hidden) document.getElementById('mClose').click(); });
// deslizar: BFS
await open('deslizar'); await p.screenshot({path:'salida/pz_deslizar.png'});
const st=await E(()=>[...document.querySelectorAll('.slide button')].map(b=>+b.textContent||0));
const goal='1,2,3,4,5,6,7,8,0'; const nb=i=>{const r=Math.floor(i/3),c=i%3,o=[];if(r>0)o.push(i-3);if(r<2)o.push(i+3);if(c>0)o.push(i-1);if(c<2)o.push(i+1);return o;};
let q=[[st,[]]], seen=new Set([st.join()]), path=null; while(q.length){ const [s,pa]=q.shift(); if(s.join()===goal){path=pa;break;} const e=s.indexOf(0); for(const j of nb(e)){ const n=s.slice(); n[e]=n[j]; n[j]=0; const k=n.join(); if(!seen.has(k)){ seen.add(k); q.push([n,pa.concat([s[j]])]); } } }
console.log('deslizar moves needed',path.length);
for(const v of path){ await E((v)=>{ [...document.querySelectorAll('.slide button')].find(b=>b.textContent===String(v)).click(); },v); }
await W(900); console.log('deslizar solved',await solved()); await closeM(); await W(300);
// memoria
await open('memoria'); await p.screenshot({path:'salida/pz_memoria.png'});
const known={}; for(let i=0;i<12;i++){ await E((i)=>document.querySelectorAll('.mem button')[i]?.click(),i); const t=await E((i)=>document.querySelectorAll('.mem button')[i]?.textContent,i); await E((i)=>{},i); (known[t]=known[t]||[]).push(i); if(i%2===1) await W(900); }
for(const t in known){ const [a,c]=known[t]; const ok=await E((a)=>(document.querySelectorAll('.mem button')[a]||{classList:{contains:()=>true}}).classList.contains('ok'),a); if(!ok){ await E((a)=>document.querySelectorAll('.mem button')[a]?.click(),a); await E((c)=>document.querySelectorAll('.mem button')[c]?.click(),c); await W(150);} }
await W(900); console.log('memoria solved',await solved()); await closeM(); await W(300);
// luces
await open('luces'); await p.screenshot({path:'salida/pz_luces.png'});
const lon=await E(()=>[...document.querySelectorAll('.lights button')].map(b=>b.classList.contains('on')?1:0));
let sol=null; for(let m=0;m<512&&!sol;m++){ const a=lon.slice(); for(let i=0;i<9;i++) if(m>>i&1){ const r=Math.floor(i/3),c=i%3; [[r,c],[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([y,x])=>{ if(y>=0&&y<3&&x>=0&&x<3) a[y*3+x]^=1; }); } if(a.every(v=>v)) sol=m; }
for(let i=0;i<9;i++) if(sol>>i&1) await E((i)=>document.querySelectorAll('.lights button')[i].click(),i);
await W(900); console.log('luces solved',await solved()); await closeM(); await W(300);
// balanza
await open('balanza'); await p.screenshot({path:'salida/pz_balanza.png'});
const tg=await E(()=>+document.querySelector('.bal .pl.l').textContent.match(/\d+/)[0]); const ws=[1,2,3,5,8]; let bm=0; for(let m=1;m<32;m++){ let t=0; for(let i=0;i<5;i++) if(m>>i&1) t+=ws[i]; if(t===tg){bm=m;break;} }
for(let i=0;i<5;i++) if(bm>>i&1) await E((i)=>document.querySelectorAll('.wts button')[i].click(),i);
await W(900); console.log('balanza',tg,'solved',await solved()); await closeM(); await W(300);
// sudoku
await open('sudoku'); await p.screenshot({path:'salida/pz_sudoku.png'});
const g=await E(()=>[...document.querySelectorAll('.sudo button')].map(b=>+b.textContent||0));
const ok=(a,i,v)=>{const r=Math.floor(i/4),c=i%4; for(let k=0;k<4;k++){ if(a[r*4+k]===v||a[k*4+c]===v) return false;} const br=Math.floor(r/2)*2,bc=Math.floor(c/2)*2; for(let y=br;y<br+2;y++)for(let x=bc;x<bc+2;x++) if(a[y*4+x]===v) return false; return true;};
const sv=a=>{const i=a.indexOf(0); if(i<0) return a; for(let v=1;v<=4;v++){ if(ok(a,i,v)){ a[i]=v; const r=sv(a); if(r) return r; a[i]=0; } } return null;}; const full=sv(g.slice());
for(let i=0;i<16;i++) if(!g[i]) for(let k=0;k<full[i];k++) await E((i)=>document.querySelectorAll('.sudo button')[i].click(),i);
await W(900); console.log('sudoku solved',await solved()); await closeM(); await W(300);
// laberinto: DFS through the buttons
await open('laberinto'); await p.screenshot({path:'salida/pz_laberinto.png'});
const btn={U:1,L:3,D:4,R:5}, inv={U:'D',D:'U',L:'R',R:'L'}, dxy={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]}; const vis=new Set(['0,0']); let done=false;
const mv=async(d)=>{ await E((i)=>document.querySelectorAll('.mzpad button')[i].click(),btn[d]); return E(()=>document.querySelector('.taskInfo').textContent); };
async function dfs(x,y){ if(x===5&&y===5){done=true;return;} for(const d of ['R','D','L','U']){ if(done) return; const nx=x+dxy[d][0], ny=y+dxy[d][1]; if(nx<0||ny<0||nx>5||ny>5||vis.has(nx+','+ny)) continue; const m=await mv(d); if(m.indexOf('pared')>=0) continue; vis.add(nx+','+ny); await dfs(nx,ny); if(done) return; await mv(inv[d]); } }
await dfs(0,0); await W(900); console.log('laberinto solved',await solved());
console.log('errs',errs); await b.close();})();
