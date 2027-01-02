// 40 cars: each has its own colour, wings, nose, fins and stats
const NAMES=['Falcon','Viper','Comet','Titan','Raptor','Blaze','Storm','Nova','Ghost','Apex'];
const CARS=Array.from({length:40},(_,i)=>({name:NAMES[i%10]+' '+['S','R','GT','X'][i/10|0],
hue:(i*47)%360,price:i*400,top:72+i*.5,acc:20+i*.35,grip:1.5+i*.012,
wing:2+(i%5)*.2,high:.9+(i%4)*.15,nose:1.4+(i%6)*.15,fins:i%3,stripe:(i*83+180)%360}));

function makeCar(s,boss){
 const g=new THREE.Group(),col=(h,l)=>new THREE.Color().setHSL(h/360,.85,l);
 const paint=new THREE.MeshPhysicalMaterial({color:boss?0x050510:col(s.hue,.45),metalness:.6,roughness:.25,clearcoat:1});
 const trim=new THREE.MeshStandardMaterial({color:boss?0x0088ff:col(s.stripe,.55),emissive:boss?0x0055ff:0,metalness:.5,roughness:.3});
 const carbon=new THREE.MeshStandardMaterial({color:0x15161a,roughness:.55,metalness:.4});
 const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
 const box=(w,h,d,m,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 box(1,.35,2.6,paint,0,.5,0);                       // body
 const n=add(new THREE.CylinderGeometry(.12,.4,s.nose,12),paint,0,.5,1.3+s.nose/2);n.rotation.x=Math.PI/2;
 box(s.wing,.06,.45,trim,0,.28,1.3+s.nose);         // front wing
 box(s.wing*.85,.08,.5,paint,0,s.high+.3,-1.6);     // rear wing
 for(const x of[-1,1]){box(.05,.45,.6,carbon,x*s.wing*.42,s.high+.2,-1.6);box(.4,.3,1.3,paint,x*.68,.45,-.2);
  box(.06,.08,1.2,trim,x*.9,.62,-.2)}
 for(let i=0;i<s.fins;i++)box(.05,.35,.6,trim,(i-.5*(s.fins-1))*.3,.95,-.9);
 box(.16,.02,2.5,trim,0,.69,0);
 const head=add(new THREE.SphereGeometry(.23,14,10),trim,0,.95,.05);head.scale.y=.9;
 const halo=add(new THREE.TorusGeometry(.38,.05,8,20,Math.PI),carbon,0,.8,.35);halo.scale.y=1.1;
 for(const z of[-.5,-.8])box(.5,.25,.2,carbon,0,.8,z); // engine
 add(new THREE.CylinderGeometry(.1,.1,.4,10),carbon,0,.55,-1.45).rotation.x=Math.PI/2;
 g.wheels=[];
 for(const x of[-1,1])for(const z of[-1.15,1.45]){
  const w=new THREE.Group();w.position.set(x*1.05,.42,z);g.add(w);g.wheels.push(w);
  const part=(geo,m)=>{const o=new THREE.Mesh(geo,m);o.rotation.z=Math.PI/2;o.castShadow=true;w.add(o)};
  part(new THREE.CylinderGeometry(.42,.42,.42,20),new THREE.MeshStandardMaterial({color:0x0a0a0a,roughness:.95}));
  part(new THREE.CylinderGeometry(.24,.24,.44,8),trim);
  box(.6,.05,.08,carbon,x*.7,.5,z);                // suspension
 }
 return g;
}
