const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:900,height:560}});
await p.route('**/three.min.js',r=>r.fulfill({path:'node_modules/three/build/three.min.js',contentType:'application/javascript'}));
await p.route('**/GLTFLoader.js',r=>r.fulfill({path:'node_modules/three/examples/js/loaders/GLTFLoader.js',contentType:'application/javascript'}));
await p.route('https://fonts.**',r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+process.argv[2]); await p.waitForFunction(()=>window.THREE&&THREE.GLTFLoader,null,{timeout:30000});
await p.click('#startBtn'); await p.waitForSelector('#game:not([hidden])',{timeout:90000}); await p.waitForTimeout(2000);
const E=(f,a)=>p.evaluate(f,a); const W=ms=>p.waitForTimeout(ms);
const cols=(await E(()=>__escuela.cols())).concat(await E(()=>__escuela.fallCols()));
// grid BFS with player radius .3 (falling lockers counted as already fallen = worst case)
const r=.3, dx=.1; const free=(x,z)=>{ if(z<-2.5+r||z>2.5-r) return false; for(const c of cols){ const nx=Math.max(c[0],Math.min(x,c[1])), nz=Math.max(c[2],Math.min(z,c[3])); if((x-nx)**2+(z-nz)**2<r*r) return false; } return true; };
const NX=Math.round((220-104)/dx), NZ=Math.round(5/dx); const seen=new Uint8Array(NX*NZ); const q=[]; const z0i=Math.round(2.5/dx);
const start=[Math.round(.6/dx),z0i]; seen[start[0]*NZ+start[1]]=1; q.push(start); let reached=false;
while(q.length){ const [i,j]=q.shift(); const x=104+i*dx; if(x>=219.4){reached=true;break;} for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]){ const ni=i+a,nj=j+c; if(ni<0||nj<0||ni>=NX||nj>=NZ||seen[ni*NZ+nj]) continue; if(!free(104+ni*dx,-2.5+nj*dx)) continue; seen[ni*NZ+nj]=1; q.push([ni,nj]); } }
console.log('obstacles',cols.length,'path to exit exists (with all lockers fallen):',reached);
// photos
await E(()=>{ const S=__escuela.S; S.mode='suave'; __escuela.tp(106,0,-Math.PI/2); S.pitch=0; }); await W(300);
await E(()=>{ __escuela.S.px=106; }); 
await E(()=>{ document.querySelector('#chaseOver').hidden=true; });
await p.evaluate(()=>{ __escuela.tp(106,0,-Math.PI/2); }); await W(1500); await p.screenshot({path:'salida/final1.png'});
await p.evaluate(()=>{ __escuela.tp(140,.6,-Math.PI/2); }); await W(1500); await p.screenshot({path:'salida/final2.png'});
console.log('errs',errs); await b.close();})();
