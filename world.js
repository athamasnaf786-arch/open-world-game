import * as THREE from "three";
export const CITIES={billionaire:{x:-55,z:0,name:"Billionaire City"},horror:{x:55,z:-47,name:"Horror City"},workers:{x:55,z:48,name:"Workers City"}};
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
function box(scene,x,y,z,sx,sy,sz,color,opts={}){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function cylinder(scene,x,y,z,r,h,color){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),mat(color));m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
function road(scene,points,width=5,color=0x343b43){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],.12,p[1])));const pts=curve.getPoints(100);for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],d=b.clone().sub(a),m=box(scene,(a.x+b.x)/2,.13,(a.z+b.z)/2,width,.12,d.length(),color);m.rotation.y=Math.atan2(d.x,d.z)}}
function building(scene,x,z,h,color=0x6e8797,w=4,d=4){const structure=box(scene,x,h/2,z,w,h,d,color);structure.userData.solid=true;box(scene,x,h+.12,z,w+.3,.24,d+.3,0x263d4f);for(let y=2;y<h-1;y+=3)for(let dx=-w/2+1;dx<w/2;dx+=1.5)box(scene,x+dx,y,z-d/2-.06,.65,1,.08,0x9fe6ff)}
function tree(scene,x,z,scale=1){cylinder(scene,x,1*scale,z,.28*scale,2*scale,0x69452a);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.3*scale,1),mat(0x247a42));crown.position.set(x,2.5*scale,z);crown.castShadow=true;scene.add(crown)}
function label(scene,text,x,z,color="#ffffff"){const c=document.createElement("canvas");c.width=512;c.height=96;const ctx=c.getContext("2d");ctx.fillStyle="#071b2ccc";ctx.fillRect(0,0,512,96);ctx.strokeStyle=color;ctx.lineWidth=6;ctx.strokeRect(3,3,506,90);ctx.fillStyle=color;ctx.font="bold 42px Arial";ctx.textAlign="center";ctx.fillText(text,256,63);const tex=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));s.position.set(x,12,z);s.scale.set(17,3.2,1);scene.add(s)}
export function buildWorld(scene){
 scene.background=new THREE.Color(0x83c8e9);scene.fog=new THREE.Fog(0x9bcde0,150,330);
 const water=new THREE.Mesh(new THREE.PlaneGeometry(500,500,80,80),new THREE.MeshStandardMaterial({color:0x0875a7,roughness:.35,metalness:.12}));water.rotation.x=-Math.PI/2;water.position.y=-1.3;scene.add(water);
 const islands=[{x:-55,z:0,w:94,d:112,color:0x69a84d},{x:55,z:-47,w:88,d:72,color:0x545957},{x:55,z:48,w:88,d:88,color:0x789c55}];
 for(const i of islands){const land=new THREE.Mesh(new THREE.BoxGeometry(i.w,.5,i.d),mat(i.color));land.position.set(i.x,-.15,i.z);land.receiveShadow=true;scene.add(land);const shore=new THREE.Mesh(new THREE.BoxGeometry(i.w+1,.3,i.d+1),mat(0x746b55));shore.position.set(i.x,-.2,i.z);scene.add(shore)}
 // Three road bridges, visually distinct from the single rail bridge.
 const bridges=[];
 const bridge=(x,z,len=26)=>{box(scene,x,.04,z,len,.3,7,0x9a9b91);bridges.push({x,z,length:len,width:7,top:.19});for(let k=-len/2;k<=len/2;k+=3){box(scene,x+k,.78,z-3.5,.35,1,.35,0xddd0a9);box(scene,x+k,.78,z+3.5,.35,1,.35,0xddd0a9)}};
 bridge(1.5,-40,23);bridge(1.5,-20,23);bridge(1.5,35,23);
 // Road networks on each island.
 road(scene,[[-95,-30],[-90,-48],[-65,-52],[-35,-50],[-18,-30],[-15,20],[-28,50],[-60,55],[-88,40],[-95,-30]],5);
 road(scene,[[-85,0],[-65,0],[-50,-15],[-35,-5],[-25,25],[-45,40],[-70,35],[-85,0]],4);
 road(scene,[[12,-75],[30,-80],[70,-80],[95,-55],[98,-30],[75,-12],[30,-15],[12,-35],[12,-75]],5);
 road(scene,[[12,20],[20,8],[45,5],[80,8],[100,30],[98,65],[75,83],[35,82],[12,65],[12,20]],5);
 // Continuous railway: left station, rail bridge, workers loop and return link. One track only.
 const railPts=[[-45,43],[-25,45],[-8,45],[0,45],[15,45],[25,25],[48,15],[80,17],[93,35],[92,65],[70,76],[38,72],[20,58],[0,45],[-8,45],[-25,45],[-45,43]];
 const railCurve=new THREE.CatmullRomCurve3(railPts.map(p=>new THREE.Vector3(p[0],.55,p[1])),true,"catmullrom",.15);
 const railLine=new THREE.Mesh(new THREE.TubeGeometry(railCurve,240,.16,8,true),mat(0x514d49));scene.add(railLine);
 for(let t=0;t<1;t+=.0125){const p=railCurve.getPointAt(t);const sleeper=box(scene,p.x,.42,p.z,2.1,.16,.42,0x76543a);const tangent=railCurve.getTangentAt(t);sleeper.rotation.y=Math.atan2(tangent.x,tangent.z)}
 // Landmarks, districts and city labels.
 label(scene,"BILLIONAIRE CITY",-55,-4,"#ffdb35");label(scene,"HORROR CITY",55,-48,"#dc8aff");label(scene,"WORKERS CITY",55,48,"#ffdf32");
 for(let x=-76;x<=-34;x+=7)for(let z=-25;z<=12;z+=9)building(scene,x,z,12+Math.random()*22,0x547e9c,4,4);
 building(scene,-55,8,15,0xe4c58c,18,13);building(scene,-55,-13,42,0x4b8db4,8,8);
 // airport terminals and runway.
 box(scene,-81,0,-35,25,.5,13,0x687984);box(scene,-81,.1,-47,35,.3,7,0x33383e);
 box(scene,35,.05,-70,32,.4,9,0x42474c);box(scene,35,0,-58,20,.4,8,0x78818a);
 // Resort and hills.
 for(let i=0;i<22;i++){tree(scene,-90+Math.random()*25,-52+Math.random()*18,.7+Math.random()*.5);tree(scene,-88+Math.random()*20,40+Math.random()*15,.7)}
 const hill=new THREE.Mesh(new THREE.ConeGeometry(14,19,8),mat(0x548a43));hill.position.set(-38,8,-45);scene.add(hill);label(scene,"GREEN HILL",-38,-45,"#a7ff83");
 // Horror district ruins and signature tower.
 for(let i=0;i<34;i++){const x=20+Math.random()*68,z=-77+Math.random()*57;building(scene,x,z,3+Math.random()*9,0x44484a,3+Math.random()*3,3+Math.random()*3)}
 building(scene,57, -48,42,0x171b22,8,8);for(let y=6;y<43;y+=7)box(scene,57,y,-43,8,.35,.25,0xb91f2d);
 const darkHill=new THREE.Mesh(new THREE.ConeGeometry(13,18,9),mat(0x313c36));darkHill.position.set(82,8,-72);scene.add(darkHill);label(scene,"DARK HILL",82,-72,"#aaff68");
 // Workers city industrial landmarks, harbor and mine.
 building(scene,53,48,15,0xd1b17c,17,12);label(scene,"ATHAM PALACE",53,48,"#ffe46b");
 for(let i=0;i<9;i++)building(scene,25+(i%3)*10,24+Math.floor(i/3)*8,9+Math.random()*10,0x6b777e,5,5);
 for(let x=72;x<=88;x+=10){cylinder(scene,x,4,25,4,8,0xc9c5ad);cylinder(scene,x,9,25,3.5,1,0x777d7b)}
 for(let i=0;i<8;i++){const x=88+Math.random()*8,z=48+Math.random()*17;box(scene,x,.5,z,2,1,2,0x9b743b)}
 // Fuel stations, bus depots, shops, rail stations in every city.
 const service=(x,z)=>{box(scene,x,.6,z,9,1.2,6,0xe4e4db);box(scene,x,2,z,5,2,3,0xc83b36);box(scene,x,3.1,z,5,.3,3,0xffffff);for(let n=-2;n<=2;n+=4){box(scene,x+n,1.6,z+5,.7,2,.7,0xf5e7bd)}};
 service(-83,4);service(20,-27);service(23,68);
 const station=(x,z)=>{box(scene,x,.7,z,13,1.4,7,0x6c8191);box(scene,x,2,z,13,.4,7,0x253b52);for(let q=-4;q<=4;q+=4)box(scene,x+q,1.6,z-3,.2,1.8,.2,0xffffff)};
 station(-45,43);station(87,-22);station(45,72);
 // bridges receive simple railings.
 
 // Streetlights.
 for(const p of [[-85,-10],[-30,20],[20,-38],[85,-30],[25,45],[90,65]]){cylinder(scene,p[0],2,p[1],.12,4,0x333b43);box(scene,p[0],4,p[1],1,.15,.4,0xffedaa)}
 return {railCurve,islands,bridges,solids:scene.children.filter(o=>o.userData?.solid)};
}
export function makeCar(scene,x,z,color=0x2f9ad1,style="sedan"){
 const group=new THREE.Group();
 const specs={sedan:[2.4,.8,4.3,1.8,.8,2],sport:[2.35,.55,4.7,1.75,.55,1.8],suv:[2.55,1.05,4.5,1.9,.85,2.2],limousine:[2.5,.85,6.2,1.9,.8,3.2],truck:[2.65,1.05,5.4,2.05,.95,2.3],van:[2.5,1.15,4.8,2.05,1,2.4]};
 const q=specs[style]||specs.sedan;const body=new THREE.Mesh(new THREE.BoxGeometry(q[0],q[1],q[2]),mat(color,.45));body.position.y=1;body.castShadow=true;group.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(q[3],q[4],q[5]),mat(0x9bd7e8,.3));cabin.position.set(0,1.55,-.2);group.add(cabin);
 const nose=new THREE.Mesh(new THREE.BoxGeometry(q[0]*.58,.16,.18),mat(0xf5e9a8,.35));nose.position.set(0,1.08,-q[2]/2-.02);group.add(nose);
 const wheels=[];for(const sx of [-1.2,1.2])for(const sz of [-q[2]*.31,q[2]*.31]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.35,16),mat(0x17191d));w.rotation.z=Math.PI/2;w.position.set(sx,.72,sz);w.castShadow=true;group.add(w);wheels.push(w)}
 group.position.set(x,0,z);scene.add(group);return {group,wheels};
}

// Lightweight code-built motorcycle used by the player and city traffic.
export function makeBike(scene,x,z,color=0xe34b35){
 const g=new THREE.Group(),paint=mat(color,.38),rubber=mat(0x17191d),metal=mat(0x9ba8ae,.3);
 const wheelGeo=new THREE.TorusGeometry(.43,.105,8,18);
 const wheels=[];for(const zz of [-.88,.88]){const w=new THREE.Mesh(wheelGeo,rubber);w.rotation.y=Math.PI/2;w.position.set(0,.52,zz);g.add(w);wheels.push(w)}
 const frame=new THREE.Mesh(new THREE.BoxGeometry(.28,.28,1.35),metal);frame.position.set(0,.83,0);g.add(frame);
 const tank=new THREE.Mesh(new THREE.SphereGeometry(.42,12,8),paint);tank.scale.set(.8,.65,1.15);tank.position.set(0,1.15,-.12);g.add(tank);
 const seat=new THREE.Mesh(new THREE.BoxGeometry(.55,.16,.62),rubber);seat.position.set(0,1.28,.52);g.add(seat);
 const fork=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.9,8),metal);fork.position.set(0,.9,-.72);fork.rotation.x=-.2;g.add(fork);
 const handle=new THREE.Mesh(new THREE.BoxGeometry(1,.07,.08),metal);handle.position.set(0,1.55,-.78);g.add(handle);
 const rider=new THREE.Group(),torso=new THREE.Mesh(new THREE.CapsuleGeometry(.23,.52,3,6),mat(0x263e72));torso.position.y=1.75;rider.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),mat(0xd9ad8c));head.position.set(0,2.16,.05);rider.add(head);g.add(rider);
 g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(g);return {group:g,wheels};
}
