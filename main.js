import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import {buildWorld,makeCar,makeBike,CITIES} from "./world.js";
const $=id=>document.getElementById(id);
let scene,camera,renderer,world,playerBody,playerCollider,playerMesh,car=null,carBody=null,carCollider=null,vehicleType="car";
let playerFace=null,parachute=null,parachuteTime=0,peopleMeshes=[],qard=null,police=null,rain=null,projectiles=[],crowdMeshes=[];
let keys={},clock=new THREE.Clock(),elapsed=0,weatherTimer=0,night=0,health=100,fuel=100,money=500,wantedUntil=0,missions=0,unlocked=[],activeVehicle={name:"Starter Blue",color:0x2d9bd0,style:"sedan"},people=24,toastTimer=0,crowdAdded=false;
let audioCtx=null,masterGain=null,engineOsc=null,engineGain=null,train=null,railCurve,quality="Medium",lastCarSpeed=0,damage=0;
const outfitColors={blue:0x168dcc,red:0xd84242,green:0x26945a,gold:0xd6a52b};
function say(s){$("toast").textContent=s;$("toast").classList.add("show");toastTimer=2.8}
function updateHUD(){$("money").textContent=money;$("health").textContent=Math.max(0,Math.round(health));$("fuel").textContent=Math.round(fuel);$("wanted").textContent=Date.now()<wantedUntil?"★ ★ ★":"";
}
function initAudio(){if(audioCtx)return;audioCtx=new (window.AudioContext||window.webkitAudioContext)();masterGain=audioCtx.createGain();masterGain.gain.value=+$("volume").value;masterGain.connect(audioCtx.destination)}
function tone(freq=180,duration=.15,type="sine",vol=.08){if(!audioCtx)return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(masterGain);o.start();o.stop(audioCtx.currentTime+duration)}
function startEngine(){if(!audioCtx||engineOsc)return;engineOsc=audioCtx.createOscillator();engineGain=audioCtx.createGain();engineOsc.type="sawtooth";engineOsc.frequency.value=55;engineGain.gain.value=.025;engineOsc.connect(engineGain);engineGain.connect(masterGain);engineOsc.start()}
function stopEngine(){if(engineOsc){engineOsc.stop();engineOsc=null;engineGain=null}}
function makePlayer(){
 const g=new THREE.Group(),body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.95,4,8),new THREE.MeshStandardMaterial({color:outfitColors.blue}));
 body.position.y=1.2;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),new THREE.MeshStandardMaterial({color:0xf0c39b}));head.position.y=2.05;g.add(head);
 playerFace=new THREE.Group();playerFace.position.set(0,2.08,-.315);
 const eyeMat=new THREE.MeshBasicMaterial({color:0x17202b});
 for(const x of [-.105,.105]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),eyeMat);eye.position.set(x,.035,0);playerFace.add(eye)}
 const mouth=new THREE.Mesh(new THREE.BoxGeometry(.12,.018,.018),new THREE.MeshBasicMaterial({color:0x8b3333}));mouth.position.set(0,-.07,0);playerFace.add(mouth);g.add(playerFace);
 scene.add(g);return g;
}
function setFace(style){
 if(!playerFace)return;
 const mouth=playerFace.children[2];
 if(style==="cool"){playerFace.children[0].scale.y=.55;playerFace.children[1].scale.y=.55;mouth.scale.x=.75}
 else if(style==="brave"){playerFace.children[0].scale.y=1.25;playerFace.children[1].scale.y=1.25;mouth.scale.x=1.35}
 else{playerFace.children[0].scale.y=1;playerFace.children[1].scale.y=1;mouth.scale.x=1}
}
function makeParachute(){
 const g=new THREE.Group();
 const canopy=new THREE.Mesh(new THREE.SphereGeometry(2.1,24,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xf04444,side:THREE.DoubleSide,roughness:.7}));
 canopy.scale.y=.62;canopy.position.y=4.5;g.add(canopy);
 const trim=new THREE.Mesh(new THREE.TorusGeometry(1.9,.08,6,32,Math.PI),new THREE.MeshStandardMaterial({color:0xf4e9d8}));trim.position.y=4.48;trim.rotation.x=Math.PI;g.add(trim);
 for(const x of [-1.5,-.5,.5,1.5]){const pts=[new THREE.Vector3(x*.9,4.35,0),new THREE.Vector3(x*.22,1.9,0)];const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xffffff}));g.add(line)}
 scene.add(g);return g;
}
function makePeople(){
 const list=[];for(let i=0;i<16;i++){const g=new THREE.Group();const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.55,3,6),new THREE.MeshStandardMaterial({color:[0x2d8ac4,0xe0a33b,0x3b9b68,0xb85b68][i%4]}));torso.position.y=.9;g.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.18,8,8),new THREE.MeshStandardMaterial({color:0xe4b995}));head.position.y=1.42;g.add(head);g.position.set(-80+(i%4)*8,0,-5+Math.floor(i/4)*5);scene.add(g);list.push({g,baseX:g.position.x,baseZ:g.position.z,phase:i*.7})}return list;
}

function addVisibleCrowd(count){
 const bodyGeo=new THREE.CapsuleGeometry(.22,.55,3,6),headGeo=new THREE.SphereGeometry(.18,8,8);
 const bodyMat=new THREE.MeshStandardMaterial({vertexColors:true}),headMat=new THREE.MeshStandardMaterial({color:0xe4b995});
 const bodies=new THREE.InstancedMesh(bodyGeo,bodyMat,count),heads=new THREE.InstancedMesh(headGeo,headMat,count);
 const dummy=new THREE.Object3D(),islands=[{x:-55,z:0,w:82,d:96},{x:55,z:-47,w:72,d:58},{x:55,z:48,w:72,d:62}];
 for(let i=0;i<count;i++){const island=islands[i%3],x=island.x+(Math.random()-.5)*island.w,z=island.z+(Math.random()-.5)*island.d;dummy.position.set(x,.9,z);dummy.rotation.y=Math.random()*Math.PI*2;dummy.updateMatrix();bodies.setMatrixAt(i,dummy.matrix);bodies.setColorAt(i,new THREE.Color([0x2d8ac4,0xe0a33b,0x3b9b68,0xb85b68,0x8b6ac4][i%5]));dummy.position.set(x,1.42,z);dummy.updateMatrix();heads.setMatrixAt(i,dummy.matrix)}
 bodies.instanceMatrix.needsUpdate=true;heads.instanceMatrix.needsUpdate=true;bodies.computeBoundingSphere();heads.computeBoundingSphere();scene.add(bodies,heads);crowdMeshes.push(bodies,heads);people+=count;
}

function makeQard(){
 const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,.95,4,8),new THREE.MeshStandardMaterial({color:0x17131e}));body.position.y=1.2;g.add(body);
 const eyes=new THREE.Mesh(new THREE.BoxGeometry(.25,.08,.06),new THREE.MeshBasicMaterial({color:0xff263d}));eyes.position.set(0,2.05,-.48);g.add(eyes);
 g.position.set(57,0,-48);scene.add(g);return g;
}
function makePolice(){
 const c=makeCar(scene,-58,25,0x202c3e);const lamp=new THREE.Mesh(new THREE.BoxGeometry(1,.18,.35),new THREE.MeshBasicMaterial({color:0xff263d}));lamp.position.set(0,2.15,0);c.group.add(lamp);return c;
}
function makeRain(){
 const count=quality==="Low"?250:quality==="Medium"?700:1300;const geo=new THREE.BufferGeometry(),positions=new Float32Array(count*3);
 for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*180;positions[i*3+1]=Math.random()*55;positions[i*3+2]=(Math.random()-.5)*180}
 geo.setAttribute("position",new THREE.BufferAttribute(positions,3));
 const points=new THREE.Points(geo,new THREE.PointsMaterial({color:0xb8e5ff,size:.13,transparent:true,opacity:.75}));points.visible=false;scene.add(points);return points;
}
function makeTrain(){const g=new THREE.Group();const base=new THREE.Mesh(new THREE.BoxGeometry(3,1.2,7),new THREE.MeshStandardMaterial({color:0x1767b5,metalness:.3}));base.position.y=1;g.add(base);const roof=new THREE.Mesh(new THREE.BoxGeometry(2.7,.35,6.7),new THREE.MeshStandardMaterial({color:0xe5e9ec}));roof.position.y=1.75;g.add(roof);for(let i=0;i<5;i++){const win=new THREE.Mesh(new THREE.BoxGeometry(.08,.55,.8),new THREE.MeshStandardMaterial({color:0x8de5ff,metalness:.4,roughness:.2}));win.position.set(1.53,1.15,-2.5+i*1.2);g.add(win);const win2=win.clone();win2.position.x=-1.53;g.add(win2)}scene.add(g);return g}
function makeTraffic(){const colors=[0xe7d54a,0x55a8d8,0xe36d48,0xeeeeee,0x3eaa75],arr=[];
 const loops=[[[-95,-30],[-90,-48],[-65,-52],[-35,-50],[-18,-30],[-15,20],[-28,50],[-60,55],[-88,40]],[[12,-75],[30,-80],[70,-80],[95,-55],[98,-30],[75,-12],[30,-15],[12,-35]],[[12,20],[20,8],[45,5],[80,8],[100,30],[98,65],[75,83],[35,82],[12,65]]];
 loops.forEach((pts,n)=>{const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),true);for(let i=0;i<5;i++){const bike=(i===2||i===4);const c=bike?makeBike(scene,pts[0][0],pts[0][1],colors[(n+i)%5]):makeCar(scene,pts[0][0],pts[0][1],colors[(n+i)%5]);arr.push({obj:c,curve,phase:i/5,speed:6+n+(bike?2:0),bike})}});return arr}
let traffic=[];
function initGraphics(){scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,600);renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,quality==="High"?1.75:quality==="Medium"?1.35:1));renderer.shadowMap.enabled=quality!=="Low";renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;document.body.appendChild(renderer.domElement);
 const hemi=new THREE.HemisphereLight(0xbce8ff,0x4b4936,2);scene.add(hemi);const sun=new THREE.DirectionalLight(0xfff1d4,3);sun.position.set(-90,130,70);sun.castShadow=true;sun.shadow.mapSize.set(quality==="High"?2048:1024,quality==="High"?2048:1024);sun.shadow.camera.left=-150;sun.shadow.camera.right=150;sun.shadow.camera.top=150;sun.shadow.camera.bottom=-150;scene.add(sun);
 const worldData=buildWorld(scene);railCurve=worldData.railCurve;
 // Walkable island collision slabs and building collision volumes.
 for(const island of worldData.islands){const b=world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(island.x,-.15,island.z));world.createCollider(RAPIER.ColliderDesc.cuboid(island.w/2,.25,island.d/2),b)}
 // Every road bridge has its own fixed Rapier deck collider. The deck top is y=0.30.
 for(const bridge of worldData.bridges){const b=world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(bridge.x,.04,bridge.z));world.createCollider(RAPIER.ColliderDesc.cuboid(bridge.length/2,.15,bridge.width/2),b)}
 for(const mesh of worldData.solids){const b3=new THREE.Box3().setFromObject(mesh),center=b3.getCenter(new THREE.Vector3()),size=b3.getSize(new THREE.Vector3());const b=world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(center.x,center.y,center.z));world.createCollider(RAPIER.ColliderDesc.cuboid(Math.max(.5,size.x/2),Math.max(.5,size.y/2),Math.max(.5,size.z/2)),b)}
 playerMesh=makePlayer();train=makeTrain();traffic=makeTraffic();peopleMeshes=makePeople();qard=makeQard();police=makePolice();rain=makeRain();
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({color:0x0c5681,roughness:.5}));ground.rotation.x=-Math.PI/2;ground.position.y=-1.4;scene.add(ground);
 camera.position.set(-55,16,30);camera.lookAt(-55,0,0);return {sun,hemi};}
let lights;
function initPhysics(){world=new RAPIER.World({x:0,y:-9.81,z:0});const floor=world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0,-2,0));world.createCollider(RAPIER.ColliderDesc.cuboid(180,1,180),floor);playerBody=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(-55,1.05,32).setLinearDamping(5).lockRotations());
 playerCollider=world.createCollider(RAPIER.ColliderDesc.capsule(.48,.42).setFriction(.9),playerBody)}
function spawnCar(spec=activeVehicle){vehicleType="car";if(carBody&&carBody.isEnabled()){const c=car.group.position;playerBody.setTranslation({x:c.x,y:1.2,z:c.z},true);playerBody.setLinvel({x:0,y:0,z:0},true);playerMesh.visible=true;stopEngine()}if(car){scene.remove(car.group);if(carBody)world.removeRigidBody(carBody)}
 const x=playerMesh.position.x+3,z=playerMesh.position.z;car=makeCar(scene,x,z,spec.color,spec.style);
 carBody=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x,.82,z).setRotation({x:0,y:0,z:0,w:1}).setLinearDamping(.18).setAngularDamping(1.6).enabledRotations(false,true,false));
 carCollider=world.createCollider(RAPIER.ColliderDesc.cuboid(1.2,.72,2.15).setFriction(1.25).setRestitution(.08),carBody);carBody.setEnabled(false)}
function spawnBike(){if(carBody&&carBody.isEnabled()){carBody.setEnabled(false);playerMesh.visible=true;stopEngine()}if(car){scene.remove(car.group);if(carBody)world.removeRigidBody(carBody)}vehicleType="bike";const x=playerMesh.position.x+2.5,z=playerMesh.position.z;car=makeBike(scene,x,z,0xe34b35);carBody=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x,.72,z).setLinearDamping(.22).setAngularDamping(1.8).enabledRotations(false,true,false));carCollider=world.createCollider(RAPIER.ColliderDesc.cuboid(.48,.62,1.15).setFriction(1.1).setRestitution(.08),carBody);carBody.setEnabled(false);say("Motorcycle ready. Press DRIVE to ride.")}
function enterExit(){if(!car)return;if(!carBody.isEnabled()&&playerMesh.position.distanceTo(car.group.position)>4.5){say("Go closer to the car");return}if(carBody.isEnabled()){carBody.setEnabled(false);playerMesh.visible=true;playerBody.setTranslation({x:car.group.position.x+3,y:1,z:car.group.position.z},true);stopEngine();say("You left the vehicle")}else{carBody.setEnabled(true);playerMesh.visible=false;startEngine();say(vehicleType==="bike"?"Riding mode: WASD to ride":"Driving mode: WASD to drive")}}
function setOutfit(v){playerMesh.children[0].material.color.setHex(outfitColors[v]||outfitColors.blue)}
function activateCheat(){
 const code=Number($("cheatInput").value.trim());
 if(code===5000){if(!crowdAdded){addVisibleCrowd(5000);crowdAdded=true}$("cheatResult").textContent="5,000 visible residents are now placed across the three city areas. Total: "+people;say("5,000 residents have arrived across the islands!");return}
 if(code>=1001&&code<=1010||code>=2001&&code<=2010){
  const index=(code%1000)-1,luxury=code<2000;
  const names=luxury?["Aurelia GT","Velora X","Monarch S","Falcon Royale","Obsidian V12","Celestia Limo","Vortex RS","Regalia SUV","Comet Elite","Titan Executive"]:["Townster","Roadfox","MiniHaul","Coastline","MetroVan","Trailbox","CityRunner","FarmMate","Workhorse","IslandCab"];
  const colors=luxury?[0xd7b34a,0x9a1828,0x182b4d,0xe9e9e9,0x151515,0x5a3d78,0x1d7b73,0x7b7f83,0xd36b25,0xeee1c5]:[0x2e9b65,0x3b82b8,0xe0b83d,0xc85a42,0xaaaeb4,0x4b6c4e,0x4d91a5,0x8a6b43,0x68717a,0xb5a78d];
  const styles=["sport","sedan","suv","sport","sedan","limousine","sport","suv","van","truck"];
  activeVehicle={name:names[index],color:colors[index],style:styles[index]};
  if(!unlocked.some(v=>v.name===activeVehicle.name))unlocked.push(activeVehicle);
  spawnCar(activeVehicle);$("cheatResult").textContent=activeVehicle.name+" selected and spawned. Press DRIVE to use it.";say(activeVehicle.name+" is ready in the garage!");return;
 }
 $("cheatResult").textContent="Unknown code. Try 1001–1010, 2001–2010 or 5000.";
}
const missionList=[{title:"Restore the power",hint:"Reach the Workers City power plant.",target:[80,25],reward:250},{title:"Stop the bank robbery",hint:"Find the bank in Billionaire City and stop the robber.",target:[-55,0],reward:350},{title:"Reach the dark tower",hint:"Travel to Horror City and face Qard.",target:[57,-48],reward:500}];
function startMission(){const m=missionList[missions%3];$("mission").textContent="Maggie: "+m.hint;$("missionBtn").textContent="★ "+m.title;say("Mission started: "+m.title)}
function checkMission(){if(health<=0){if(carBody&&carBody.isEnabled())enterExit();wantedUntil=0;police.group.position.set(-58,0,25);health=100;playerBody.setTranslation({x:-55,y:18,z:32},true);playerBody.setLinvel({x:0,y:-3,z:0},true);if(parachute)scene.remove(parachute);parachute=makeParachute();parachuteTime=4;say("You respawned with a parachute.")}const m=missionList[missions%3],p=playerMesh.position;if(Math.hypot(p.x-m.target[0],p.z-m.target[1])<9){money+=m.reward;missions++;$("mission").textContent="Maggie: Mission complete! Reward $"+m.reward;setTimeout(startMission,3000);updateHUD()}}
function robbery(){wantedUntil=Date.now()+120000;money+=100;health=Math.max(0,health-5);say("Bank robbery stopped! Police are searching for you.");tone(90,.5,"sawtooth",.12);updateHUD()}
function weatherEffect(dt){weatherTimer+=dt;if(weatherTimer>600){weatherTimer=0;say("A rain shower is moving across the islands");tone(95,.45,"sine",.06)}}
function updateWorld(dt){elapsed+=dt;night=(Math.sin(elapsed*.025)+1)/2;lights.sun.intensity=3-(night*2.25);lights.hemi.intensity=2-night*.9;scene.background.setRGB(.52-night*.28,.78-night*.48,.91-night*.4);scene.fog.color.copy(scene.background);
 // train follows the one continuous rail spline.
 const t=(elapsed*.012)%1,p=railCurve.getPointAt(t),tan=railCurve.getTangentAt(t);train.position.set(p.x,.6,p.z);train.rotation.y=Math.atan2(tan.x,tan.z);
 for(const v of traffic){const t=(v.phase+elapsed*v.speed/280)%1,q=v.curve.getPointAt(t),d=v.curve.getTangentAt(t);v.obj.group.position.set(q.x,0,q.z);v.obj.group.rotation.y=Math.atan2(-d.x,-d.z);if(v.obj.wheels)v.obj.wheels.forEach(w=>w.rotation.x+=dt*v.speed*2.2)}
 crowdMeshes.forEach(m=>{m.position.x=Math.sin(elapsed*.6)*1.2;m.position.z=Math.cos(elapsed*.45)*1.2});
 // Walking island residents.
 for(const person of peopleMeshes){person.g.position.x=person.baseX+Math.sin(elapsed*.55+person.phase)*2.2;person.g.position.z=person.baseZ+Math.cos(elapsed*.45+person.phase)*1.8;person.g.rotation.y=Math.sin(elapsed+person.phase)*.5}
 // Qard patrols the Horror City; his red eyes pulse.
 if(qard){qard.position.x=57+Math.sin(elapsed*.25)*7;qard.position.z=-48+Math.cos(elapsed*.25)*6}
 // Police vehicle pursues the player while wanted stars are active.
 if(police){const target=carBody&&carBody.isEnabled()?car.group.position:playerMesh.position;if(Date.now()<wantedUntil){const dx=target.x-police.group.position.x,dz=target.z-police.group.position.z;police.group.position.x+=Math.sign(dx)*dt*3;police.group.position.z+=Math.sign(dz)*dt*3;police.group.rotation.y=Math.atan2(-dx,-dz);if(Math.hypot(dx,dz)<4)health=Math.max(0,health-12*dt)}}
 // Rain drops are visible during each 10-minute weather cycle after the transition.
 if(rain){rain.visible=weatherTimer>480;const a=rain.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*24;if(y<0)y=48;a.setY(i,y)}a.needsUpdate=true}
 if(parachute){const p=playerBody.translation();parachute.position.set(p.x,p.y+0.3,p.z);parachuteTime-=dt;if(parachuteTime<=0){scene.remove(parachute);parachute=null;say("Landing complete. Welcome to the islands!")}}
 weatherEffect(dt)}
function movePlayer(dt){const driving=carBody&&carBody.isEnabled();const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);
 if(driving){const vel=carBody.linvel(),rot=car.group.rotation.y;const speed=forward*(vehicleType==="bike"?14:18)*(keys.ShiftLeft?1.25:1);let vx=-Math.sin(rot)*speed, vz=-Math.cos(rot)*speed;if(keys.Space||fuel<=0){vx=0;vz=0}carBody.setLinvel({x:vx,y:vel.y,z:vz},true);const steer=-side*(Math.min(1,Math.abs(speed)/8)*1.45)*(forward||1);carBody.setAngvel({x:0,y:steer,z:0},true);world.step();const tr=carBody.translation();car.group.position.set(tr.x,tr.y-(vehicleType==="bike"?.72:.82)+Math.sin(elapsed*18)*Math.min(.035,Math.abs(speed)*.001),tr.z);const rq=carBody.rotation();car.group.rotation.y=Math.atan2(2*(rq.w*rq.y+rq.x*rq.z),1-2*(rq.y*rq.y+rq.z*rq.z));playerMesh.position.copy(car.group.position);car.wheels.forEach(w=>{w.rotation.x+=speed*dt*1.4});if(vehicleType==="bike")car.group.rotation.z=THREE.MathUtils.lerp(car.group.rotation.z,-side*.16,Math.min(1,dt*5));fuel=Math.max(0,fuel-dt*(Math.abs(speed)>.2?.08:0));if(engineOsc)engineOsc.frequency.setTargetAtTime(55+Math.abs(speed)*3,audioCtx.currentTime,.08);const real=Math.hypot(carBody.linvel().x,carBody.linvel().z);if(lastCarSpeed>10&&real<3&&speed&&!keys.Space&&fuel>0){tone(65,.25,"sawtooth",.16);damage=Math.min(100,damage+5);say("Crash! Vehicle damage "+damage+"%")}lastCarSpeed=real;if(fuel<=0)carBody.setLinvel({x:0,y:vel.y,z:0},true);
 }else{const speed=keys.ShiftLeft?8.5:5.2;const desiredX=side*speed,desiredZ=-forward*speed;const vel=playerBody.linvel();playerBody.setLinvel({x:desiredX,y:vel.y,z:desiredZ},true);if(keys.Space&&Math.abs(vel.y)<.15)playerBody.applyImpulse({x:0,y:4.2,z:0},true);world.step();const q=playerBody.translation();playerMesh.position.set(q.x,q.y-1.15,q.z);if(side||forward)playerMesh.rotation.y=Math.atan2(side,-forward)}
}
function cameraUpdate(dt){const target=carBody&&carBody.isEnabled()?car.group.position:playerMesh.position;const desired=new THREE.Vector3(target.x+14,target.y+12,target.z+18);camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(target.x,target.y+1,target.z)}
function drawMap(){const c=$("minimap"),ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle="#0875a7";ctx.fillRect(0,0,320,220);ctx.fillStyle="#69a84d";ctx.beginPath();ctx.ellipse(70,105,70,95,0,0,7);ctx.fill();ctx.fillStyle="#4b5050";ctx.beginPath();ctx.ellipse(245,48,68,48,0,0,7);ctx.fill();ctx.fillStyle="#789c55";ctx.beginPath();ctx.ellipse(245,165,68,50,0,0,7);ctx.fill();ctx.strokeStyle="#e6e0cc";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(70,105);ctx.lineTo(245,165);ctx.stroke();ctx.fillStyle="white";ctx.font="bold 11px Arial";ctx.fillText("BILLIONAIRE",25,105);ctx.fillText("HORROR",220,48);ctx.fillText("WORKERS",220,165);ctx.fillStyle="#ffed58";const x=(playerMesh.position.x+110)/220*320,y=(playerMesh.position.z+110)/220*220;ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if($("hud").classList.contains("hidden"))return;movePlayer(dt);updateWorld(dt);for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.orb.position.addScaledVector(p.dir,dt*24);p.life-=dt;if(p.life<=0){scene.remove(p.orb);projectiles.splice(i,1)}}cameraUpdate(dt);checkMission();extras(dt);updateHUD();if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").classList.remove("show")}renderer.render(scene,camera);if(!$("phonePanel").classList.contains("hidden"))drawMap()}
function pressKey(k,on){keys[k]=on}
window.addEventListener("keydown",e=>{if(["Space","ArrowUp","ArrowDown"].includes(e.code))e.preventDefault();pressKey(e.code,true);if(e.code==="KeyE")enterExit();if(e.code==="KeyH"){tone(440,.3,"square",.12);tone(330,.3,"square",.1)}if(e.code==="KeyF"){tone(720,.12,"sine",.1);const orb=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshBasicMaterial({color:0x62f4ff}));const dir=new THREE.Vector3(Math.sin(playerMesh.rotation.y),0,-Math.cos(playerMesh.rotation.y));orb.position.copy(playerMesh.position).add(new THREE.Vector3(0,1.5,0)).add(dir.clone().multiplyScalar(1.2));scene.add(orb);projectiles.push({orb,dir,life:1.2})}if(e.code==="KeyB")robbery()});
window.addEventListener("keyup",e=>pressKey(e.code,false));
document.querySelectorAll("[data-key]").forEach(b=>{const k=b.dataset.key;b.addEventListener("pointerdown",e=>{e.preventDefault();pressKey(k,true)});["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>pressKey(k,false)))});
$("startBtn").onclick=async()=>{if(!lights)return;initAudio();await audioCtx.resume();$("playerName").textContent=$("nameInput").value.trim()||"Player";$("startScreen").classList.add("hidden");$("hud").classList.remove("hidden");
 playerBody.setTranslation({x:-55,y:18,z:32},true);playerBody.setLinvel({x:0,y:-3.1,z:0},true);parachute=makeParachute();parachuteTime=4.5;
 say("Maggie: Your parachute is open. Welcome!");startMission()};
$("phoneBtn").onclick=()=>{$("phonePanel").classList.toggle("hidden");$("sidePanel").classList.add("hidden");drawMap()};
$("menuBtn").onclick=()=>{$("sidePanel").classList.toggle("hidden");$("phonePanel").classList.add("hidden")};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$ (b.dataset.close).classList.add("hidden"));
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{["map","settings","cheats"].forEach(t=>$("tab-"+t).classList.toggle("hidden",t!==b.dataset.tab))});
document.querySelectorAll("[data-open-phone]").forEach(b=>b.onclick=()=>{$("sidePanel").classList.add("hidden");$("phonePanel").classList.remove("hidden");document.querySelector(`[data-tab="${b.dataset.openPhone}"]`).click()});
$("cheatApply").onclick=activateCheat;$("quality").onchange=e=>{quality=e.target.value;renderer.setPixelRatio(Math.min(devicePixelRatio,quality==="High"?1.75:quality==="Medium"?1.35:1));renderer.shadowMap.enabled=quality!=="Low";say("Graphics set to "+quality)};
$("volume").oninput=e=>{if(masterGain)masterGain.gain.value=+e.target.value};
$("outfit").onchange=e=>setOutfit(e.target.value);$("face").onchange=e=>{setFace(e.target.value);say("Face style updated")};
$("enterCar").onclick=enterExit;$("bikeBtn").onclick=spawnBike;$("brakeBtn").onpointerdown=()=>pressKey("Space",true);["pointerup","pointerleave","pointercancel"].forEach(ev=>$("brakeBtn").addEventListener(ev,()=>pressKey("Space",false)));$("hornBtn").onclick=()=>{tone(vehicleType==="bike"?520:440,.25,"square",.13);tone(vehicleType==="bike"?390:350,.25,"square",.1)};
$("jobBtn").onclick=startJob;
$("garageBtn").onclick=()=>{spawnCar(activeVehicle);say(activeVehicle.name+" spawned. Press DRIVE to enter.")};$("missionBtn").onclick=startMission;
window.addEventListener("resize",()=>{if(!renderer)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
const stations=[[-83,4],[20,-27],[23,68]];
let safeSpot={x:-55,z:32},job=null,saveTimer=0;
function onLand(x,z){const rects=[[-102,-8,-56,56],[11,99,-83,-11],[11,99,4,92],[-10,13,-43.5,-36.5],[-10,13,-23.5,-16.5],[-10,13,31.5,38.5]];return rects.some(r=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3])}
function startJob(){const spots=[[-45,35],[80,-22],[45,66]];const p=playerMesh.position;job=spots.filter(s=>Math.hypot(p.x-s[0],p.z-s[1])>30)[0];const city=["Billionaire","Horror","Workers"][spots.indexOf(job)];$("mission").textContent="Delivery: go to "+city+" station";say("Job started. Pay: $150")}
function extras(dt){const driving=carBody&&carBody.isEnabled();const body=driving?carBody:playerBody,t=body.translation();
 if(onLand(t.x,t.z))safeSpot={x:t.x,z:t.z};else{body.setTranslation({x:safeSpot.x,y:t.y,z:safeSpot.z},true);body.setLinvel({x:0,y:0,z:0},true)}
 const p=driving?car.group.position:playerMesh.position;
 if(driving&&fuel<100&&stations.some(s=>Math.hypot(p.x-s[0],p.z-s[1])<9)){fuel=Math.min(100,fuel+25*dt);say("Filling fuel...")}
 if(job&&Math.hypot(p.x-job[0],p.z-job[1])<10){job=null;money+=150;say("Delivery done! +$150");startMission()}
 saveTimer+=dt;if(saveTimer>3){saveTimer=0;try{localStorage.setItem("islandSave",JSON.stringify({money,missions,name:$("playerName").textContent}))}catch(e){}}}
function loadSave(){try{const d=JSON.parse(localStorage.getItem("islandSave"));if(d){money=d.money;missions=d.missions;$("nameInput").value=d.name}}catch(e){}}
function addRobButton(){const b=document.createElement("button");b.className="menu-row";b.textContent="💰 Rob the bank";b.onclick=()=>{const p=playerMesh.position;if(Math.hypot(p.x+55,p.z)>18){say("Go near the Billionaire palace");return}wantedUntil=Date.now()+120000;money+=500;say("Police are coming! Run!");updateHUD()};$("sidePanel").appendChild(b)}
loadSave();addRobButton();
async function boot(){try{$("loading").classList.remove("hidden");await RAPIER.init();initPhysics();lights=initGraphics();playerMesh.position.set(-55,-.1,32);spawnCar();$("loading").classList.add("hidden");animate()}catch(err){console.error(err);$("loading").innerHTML="<h2>Unable to start Island Game</h2><p>Check internet access for the Three.js and Rapier libraries, then reload.</p><pre>"+String(err)+"</pre>"}}
boot();
