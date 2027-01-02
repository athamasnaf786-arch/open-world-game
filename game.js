const $=id=>document.getElementById(id),V=THREE.Vector3,rnd=(a,b)=>a+Math.random()*(b-a),clamp=THREE.MathUtils.clamp;
let save={cash:0,own:[0],car:0,races:0,ctrl:'wheel',mv:.3,sv:.7};
try{Object.assign(save,JSON.parse(localStorage.getItem('ashgp')))}catch(e){}
const store=()=>{try{localStorage.setItem('ashgp',JSON.stringify(save))}catch(e){}};

// ---------- scene ----------
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.toneMapping=THREE.ACESFilmicToneMapping;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,2,.5,1500);
S.background=new THREE.Color(0x79b8f0);S.fog=new THREE.Fog(0xbfdcf5,150,700);
const env=new THREE.Scene();env.background=new THREE.Color(0x9cc8f0);
env.add(new THREE.Mesh(new THREE.BoxGeometry(20,1,20),new THREE.MeshBasicMaterial({color:0xffffff})));env.children[0].position.y=9;
S.environment=new THREE.PMREMGenerator(R).fromScene(env).texture;
S.add(new THREE.HemisphereLight(0xcfe8ff,0x405030,.6));
const sun=new THREE.DirectionalLight(0xfff1d0,1.6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,far:200});S.add(sun,sun.target);
const mat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o));
function canvasTex(size,draw){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)}
const ground=new THREE.Mesh(new THREE.PlaneGeometry(2000,2000),mat(0x3f8a38));ground.rotation.x=-Math.PI/2;ground.position.y=-.1;ground.receiveShadow=true;S.add(ground);

// ---------- track ----------
const curve=new THREE.CatmullRomCurve3([[0,0],[0,-180],[60,-260],[170,-240],[190,-140],[120,-80],[200,20],[190,130],[90,170],[20,110]].map(p=>new V(p[0],0,p[1])),true,'catmullrom',.5);
const LEN=curve.getLength(),W=9;
function at(d,x){const u=((d/LEN)%1+1)%1,p=curve.getPointAt(u),t=curve.getTangentAt(u),r=new V(-t.z,0,t.x);return{p:p.addScaledVector(r,x),t,r}}
const bend=d=>{const a=at(d,0),b=at(d+6,0);return b.t.sub(a.t).dot(a.r)/6};
function strip(x1,x2,y,m){const pos=[],uv=[],ix=[],N=500;for(let i=0;i<=N;i++){const d=i/N*LEN;for(const x of[x1,x2]){const p=at(d,x).p;pos.push(p.x,y,p.z);uv.push(x===x1?0:1,d/10)}if(i<N){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const o=new THREE.Mesh(g,m);m.side=THREE.DoubleSide;o.receiveShadow=true;S.add(o)}
const road=canvasTex(256,c=>{c.fillStyle='#3a3b40';c.fillRect(0,0,256,256);for(let i=0;i<5000;i++){c.fillStyle=Math.random()<.5?'#2c2d31':'#4b4c52';c.fillRect(rnd(0,256),rnd(0,256),2,2)}
 c.fillStyle='#17171999';c.fillRect(85,0,12,256);c.fillRect(160,0,12,256);c.fillStyle='#eee';c.fillRect(4,0,5,256);c.fillRect(247,0,5,256)});
road.wrapT=THREE.RepeatWrapping;
strip(-W,W,0,mat(0xffffff,{map:road,roughness:.7}));
const kerb=canvasTex(64,c=>{c.fillStyle='#d10';c.fillRect(0,0,64,32);c.fillStyle='#fff';c.fillRect(0,32,64,32)});kerb.wrapT=THREE.RepeatWrapping;
for(const s of[-1,1])strip(s*W,s*(W+1.4),.01,mat(0xffffff,{map:kerb}));

// instanced scenery: barriers, crowd, trees
const o3=new THREE.Object3D(),col=new THREE.Color();
function many(geo,n,place,m){const im=new THREE.InstancedMesh(geo,m||mat(0xffffff),n);for(let i=0;i<n;i++){o3.rotation.set(0,0,0);o3.scale.set(1,1,1);const c=place(i,o3);o3.updateMatrix();im.setMatrixAt(i,o3.matrix);im.setColorAt(i,col.set(c))}S.add(im);return im}
const put=(o,d,x,y)=>{const a=at(d,x);o.position.set(a.p.x,y,a.p.z);o.rotation.y=Math.atan2(a.t.x,a.t.z)};
many(new THREE.BoxGeometry(.5,1,4),600,(i,o)=>{put(o,(i>>1)/300*LEN,(i%2?1:-1)*(W+2.4),.5);return (i>>1)%2?0xdd2222:0xeeeeee});
// grandstands on the main straight, both sides
many(new THREE.BoxGeometry(1.6,1,8),160,(i,o)=>{const row=i%8,side=i>>3&1?1:-1;put(o,(i>>4)*8,side*(15+row*1.6),row*.5);return 0x8890a0});
const crowd=[0,1].map(()=>many(new THREE.CapsuleGeometry(.25,.5,2,6),1200,(i,o)=>{const row=i%8,side=Math.random()<.5?-1:1;put(o,rnd(-3,75),side*(15+row*1.6),row*.5+1);return col.setHSL(Math.random(),.8,.55).getHex()}));
many(new THREE.ConeGeometry(3,9,8),350,(i,o)=>{put(o,rnd(0,LEN),(i%2?1:-1)*rnd(28,70),4.5);return col.setHSL(.32,.6,rnd(.18,.32)).getHex()});
// pit garages, tower, boards, cameras
for(let i=0;i<8;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(8,5,9),mat(i%2?0x222a44:0xcccccc));put(m,110+i*10,-19,2.5);S.add(m)}
const tower=new THREE.Mesh(new THREE.CylinderGeometry(4,3,24,8),mat(0x9fd8ff,{metalness:.8,roughness:.15}));put(tower,95,-28,12);S.add(tower);
function board(text,bg,w){const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,64);x.fillStyle='#fff';x.font='bold 44px sans-serif';x.textAlign='center';x.fillText(text,256,48);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide}));S.add(m);return m}
for(let i=0;i<10;i++){const b=board(['ASH GRAND PRIX','TURBO FUEL','NOVA TYRES'][i%3],['#c00','#057','#a70'][i%3],16);put(b,120+i*LEN/11,W+4,2);b.rotation.y+=Math.PI/2}
const banner=board('🏁 ASH GRAND PRIX 🏁','#111',20);put(banner,6,0,8);
for(let i=0;i<24;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(1,.02,1),mat(i%2?0x111111:0xffffff));put(m,6+(i/12|0),-W+.75+(i%12)*1.5+0,.03);m.scale.x=1.5;if((i+(i/12|0))%2)m.material.color.set(0xffffff);else m.material.color.set(0x111111);S.add(m)}
const soft=canvasTex(64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,64,64)});
for(let i=0;i<40;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,fog:false,opacity:.7,depthWrite:false}));s.position.set(rnd(-600,700),rnd(120,220),rnd(-700,500));s.scale.set(rnd(80,200),rnd(30,60),1);S.add(s)}

// ---------- particles (pool) ----------
const pool=Array.from({length:150},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,depthWrite:false}));s.visible=false;S.add(s);return{s,life:0,v:new V()}});let pi=0;
function puff(p,color,size,life,glow){const q=pool[pi++%150];q.s.position.copy(p);q.s.material.color.set(color);q.s.material.blending=glow?THREE.AdditiveBlending:THREE.NormalBlending;q.s.scale.setScalar(size);q.s.visible=true;q.life=life;q.v.set(rnd(-2,2),rnd(0,2),rnd(-2,2))}

// ---------- sound ----------
let ac,eng,engGain,sfx,music,beat=0;
function audio(){if(ac)return ac.resume();try{ac=new(window.AudioContext||window.webkitAudioContext)();sfx=ac.createGain();music=ac.createGain();sfx.connect(ac.destination);music.connect(ac.destination);vol();
 eng=ac.createOscillator();eng.type='sawtooth';engGain=ac.createGain();engGain.gain.value=0;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=900;eng.connect(f).connect(engGain).connect(sfx);eng.start();
 setInterval(()=>tone([110,165,220,165,131,196,262,196][beat++%8],.18,'triangle',.12,music),250)}catch(e){}}
function vol(){if(ac){sfx.gain.value=save.sv;music.gain.value=save.mv}}
function tone(f,t,type='square',v=.2,out=sfx){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);o.connect(g).connect(out);o.start();o.stop(ac.currentTime+t)}
function noise(t,freq,v){if(!ac)return;const b=ac.createBuffer(1,ac.sampleRate*t,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=b;f.type='bandpass';f.frequency.value=freq;const g=ac.createGain();g.gain.value=v;s.connect(f).connect(g).connect(sfx);s.start()}

// ---------- race ----------
const key={A:0,B:0,L:0,R:0};let wheel=0,race=null,P,ais=[],last=0,noiseT=0;
for(const k in key){const b=$(k),set=v=>e=>{e.preventDefault();key[k]=v};b.onpointerdown=set(1);b.onpointerup=b.onpointerleave=b.onpointercancel=set(0)}
const wh=$('wheel');const turn=e=>{const r=wh.getBoundingClientRect();wheel=clamp((e.clientX-r.left-r.width/2)/(r.width/2),-1,1);wh.style.transform=`rotate(${wheel*100}deg)`};
wh.onpointerdown=e=>{wh.setPointerCapture(e.pointerId);turn(e)};wh.onpointermove=e=>{if(wh.hasPointerCapture(e.pointerId))turn(e)};
wh.onpointerup=wh.onpointercancel=()=>{wheel=0;wh.style.transform=''};
function car(spec,d,x,boss){const m=makeCar(spec,boss);S.add(m);return{m,d,x,v:0,a:0,lane:x}}
function place(c){const a=at(c.d,c.x);c.m.position.copy(a.p);c.m.rotation.y=Math.atan2(a.t.x,a.t.z)-c.a}
function clear(){for(const c of[P,...ais])if(c)S.remove(c.m);P=null;ais=[]}
function start(){
 clear();audio();
 try{document.documentElement.requestFullscreen().then(()=>screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}
 const boss=(save.races+1)%5===0,me=CARS[save.car];
 P=car(me,boss?-8:-43,boss?-3:3);
 if(boss){ais=[car(CARS[39],-8,3,true)];ais[0].top=me.top*1.02}
 else for(let i=0;i<5;i++){const c=car(CARS[(save.car+i*7+3)%40],-8-i*7,i%2?3:-3);c.top=me.top*(.9+i*.02);c.skill=rnd(8,22);ais.push(c)}
 race={boss,t:-6,laps:boss?2:3,lights:0,done:false};
 $('menu').hidden=true;$('hud').hidden=false;$('wheel').hidden=save.ctrl!=='wheel';$('arrows').hidden=save.ctrl==='wheel';
}
function finish(){
 const pos=rank(),boss=race.boss;race.done=true;
 const win=boss?(pos===1?3000:0):([1200,700,350][pos-1]||0);save.cash+=win;save.races++;store();
 (pos===1?[523,659,784,1047]:[330,262,196]).forEach((f,i)=>setTimeout(()=>tone(f,.4),i*180));noise(2,700,.6);
 const done=race;setTimeout(()=>{if(race===done)menu((boss?(pos===1?'🔥 BOSS DEFEATED!':'💀 THE BOSS WINS'):`🏁 You finished P${pos}`)+` · +$${win}`)},3500);
}
const rank=()=>1+ais.filter(c=>c.d>P.d).length;
function menu(msg=''){race=null;clear();if(engGain)engGain.gain.value=0;$('hud').hidden=true;$('garage').hidden=true;$('menu').hidden=false;
 $('msg').textContent=msg;$('cash').textContent=`💰 $${save.cash} · ${CARS[save.car].name}`;
 $('start').textContent=(save.races+1)%5===0?'🔥 BOSS DUEL':'START RACE';$('ctrl').textContent='Controls: '+save.ctrl.toUpperCase()}

function update(dt){
 const me=CARS[save.car];race.t+=dt;const go=race.t>=0;
 const n=go?0:clamp(Math.floor(race.t+6),0,5);
 if(n>race.lights){race.lights=n;tone(440,.25)}
 $('lights').textContent=go?(race.t<1?'GO! 🟢':race.done?'🏁🏁🏁':''):'🔴'.repeat(n)+'⚫'.repeat(5-n);
 if(go&&race.lights){race.lights=0;tone(880,.6)}
 const steer=clamp(save.ctrl==='wheel'?wheel:key.R-key.L,-1,1),gas=go&&key.A&&!race.done;
 P.v=clamp(P.v+(gas?me.acc*(1-P.v/me.top*.7):-7)*dt-(key.B?45*dt:0),0,me.top);
 const k=bend(P.d),move=Math.min(1,P.v/15);
 P.a+=(steer*me.grip*move-k*P.v*.35)*dt;P.a*=Math.pow(steer?.5:.08,dt);P.a=clamp(P.a,-.5,.5);
 P.x+=Math.sin(P.a)*P.v*dt;P.d+=Math.cos(P.a)*P.v*dt;
 if(Math.abs(P.x)>W){if(P.v>25){puff(P.m.position,0x9a7a4a,3,.6);P.v*=1-.6*dt}
  if(Math.abs(P.x)>W+1){P.x=clamp(P.x,-W-1,W+1);P.a*=-.4;P.v*=.9;for(let i=0;i<4;i++)puff(P.m.position,0xffaa22,.6,.4,true);noise(.2,300,.6)}}
 if(P.v>20&&(key.B||Math.abs(k*P.v)>1)){puff(at(P.d-1.5,P.x).p.setY(.3),0xdddddd,1.5,.5);if((noiseT-=dt)<0){noise(.25,2200,.25);noiseT=.22}}
 for(const c of ais){
  if(go){let top=c.top*(1-Math.min(.25,Math.abs(bend(c.d+20))*(race.boss?6:c.skill)));
   if(race.boss&&race.t%10>8){if(!c.boost)noise(1,500,.8);c.boost=true;top*=1.1}else c.boost=false;
   c.v+=clamp(top-c.v,-40*dt,(c.boost?34:me.acc*.95)*dt);c.d+=c.v*dt;
   for(const o of[P,...ais])if(o!==c&&o.d-c.d>0&&o.d-c.d<14&&Math.abs(o.x-c.lane)<2.5)c.lane=o.x>0?o.x-4:o.x+4;
   c.x+=clamp(c.lane-c.x,-5*dt,5*dt)}
  const dd=c.d-P.d,dx=c.x-P.x;
  if(Math.abs(dd)<4&&Math.abs(dx)<2.2){P.x-=Math.sign(dx||1)*(2.2-Math.abs(dx))*.5;c.x+=Math.sign(dx||1)*.1;if(dd>0&&P.v>c.v){P.v=c.v*.9;noise(.15,400,.5);puff(P.m.position,0xffcc33,.8,.3,true)}}
  if(race.boss)puff(at(c.d-2,c.x).p.setY(.6),c.boost?0x66ddff:0x1155ff,c.boost?2:1,.25,true);
 }
 for(const c of[P,...ais]){place(c);for(const w of c.m.wheels)w.rotation.x+=c.v*dt*2.4}
 if(eng){const gear=Math.min(6,P.v/me.top*7|0);eng.frequency.value=60+gear*18+(P.v/me.top*7%1)*110;engGain.gain.value=race.done?0:gas?.16:.07}
 if(!race.done&&P.d>=race.laps*LEN)finish();
 if(!race)return;
 $('info').textContent=`P${rank()}/${ais.length+1} · ${Math.round(P.v*3.6)} km/h · LAP ${clamp(Math.floor(P.d/LEN)+1,1,race.laps)}/${race.laps} · ${Math.max(0,race.t).toFixed(1)}s · $${save.cash}${race.boss?' · 🔥 BOSS':''}`;
}
function loop(now){
 const dt=Math.min(.05,(now-last)/1000)||0;last=now;
 if(race)update(dt);
 const t=now/1000;crowd.forEach((c,i)=>c.position.y=Math.max(0,Math.sin(t*6+i*3))*.25);
 for(const q of pool)if(q.s.visible){q.life-=dt;q.s.position.addScaledVector(q.v,dt);if(q.life<=0)q.s.visible=false}
 let focus;
 if(P){focus=P.m.position;const a=at(P.d,P.x),back=at(P.d-9,P.x*.85).p.setY(3.6);
  cam.position.lerp(back,1-Math.pow(.0005,dt));if(cam.position.distanceTo(focus)>25)cam.position.copy(back);
  cam.lookAt(focus.x+a.t.x*7,1,focus.z+a.t.z*7);cam.fov=65+P.v*.2}
 else{focus=at(30,0).p;cam.position.set(focus.x+Math.sin(t*.2)*30,14,focus.z+Math.cos(t*.2)*30);cam.lookAt(focus);cam.fov=60}
 cam.updateProjectionMatrix();sun.position.set(focus.x+30,60,focus.z+20);sun.target.position.copy(focus);
 R.render(S,cam);requestAnimationFrame(loop);
}
function resize(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=resize;resize();

// ---------- garage ----------
let shots;
function photos(){if(shots)return shots;const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(260,150);
 const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(32,26/15,.1,100);s.add(new THREE.HemisphereLight(0xffffff,0x223355,1.3));const l=new THREE.DirectionalLight(0xffffff,1.2);l.position.set(3,5,4);s.add(l);
 c.position.set(6,3.6,7);c.lookAt(0,.5,.2);
 shots=CARS.map(k=>{const m=makeCar(k);s.add(m);r.render(s,c);s.remove(m);return r.domElement.toDataURL()});r.dispose();r.forceContextLoss();return shots}
let preview,pv;
function showPreview(i){if(!preview){preview=new THREE.WebGLRenderer({antialias:true,alpha:true});preview.setSize(300,170);$('sel').appendChild(preview.domElement);
  const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(32,30/17,.1,100);s.add(new THREE.HemisphereLight(0xffffff,0x223355,1.5));c.position.set(0,4,10);c.lookAt(0,.4,0);
  pv={s,m:null};const spin=()=>{if(!$('garage').hidden){pv.m.rotation.y+=.012;preview.render(s,c)}requestAnimationFrame(spin)};requestAnimationFrame(spin)}
 pv.s.remove(pv.m);pv.m=makeCar(CARS[i]);pv.s.add(pv.m)}
function garage(){$('menu').hidden=true;$('garage').hidden=false;$('gcash').textContent=`💰 $${save.cash}`;showPreview(save.car);
 const img=photos();$('list').innerHTML='';
 CARS.forEach((c,i)=>{const own=save.own.includes(i),b=document.createElement('button');if(i===save.car)b.className='on';
  b.innerHTML=`<img src="${img[i]}">${c.name}<br>⚡${Math.round(c.top*3.6)} 🚀${Math.round(c.acc)} 🛞${c.grip.toFixed(2)}<br>${i===save.car?'✅ SELECTED':own?'SELECT':'🔒 $'+c.price}`;
  b.onclick=()=>{showPreview(i);if(!own){if(save.cash<c.price||!confirm(`Buy ${c.name} for $${c.price}?`))return;save.cash-=c.price;save.own.push(i)}
   save.car=i;store();const y=$('garage').scrollTop;garage();$('garage').scrollTop=y};
  $('list').appendChild(b)})}
$('start').onclick=start;$('gBtn').onclick=()=>{audio();garage()};$('back').onclick=()=>menu();$('quit').onclick=()=>menu();
$('ctrl').onclick=()=>{save.ctrl=save.ctrl==='wheel'?'buttons':'wheel';store();menu()};
for(const [id,k] of[['mv','mv'],['sv','sv']]){$(id).value=save[k];$(id).oninput=e=>{save[k]=+e.target.value;vol();store()}}
menu();requestAnimationFrame(loop);
