import * as THREE from 'three';
import './style.css';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91a8b4);
scene.fog = new THREE.Fog(0x91a8b4, 28, 105);
const camera = new THREE.PerspectiveCamera(74, innerWidth/innerHeight, .1, 160);
camera.rotation.order = 'YXZ';
const renderer = new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = false;
document.querySelector('#game').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xddeeff,0x59604c,2.0));
const sun = new THREE.DirectionalLight(0xffe1b2,2.1); sun.position.set(-20,35,15); scene.add(sun);
const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x68715e), wallMat=mat(0x9a9586), darkMat=mat(0x444b50), crateMat=mat(0x80613d);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(150,150),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.06;scene.add(ground);
const grid=new THREE.GridHelper(100,50,0x53604d,0x78806d);grid.position.y=-.045;scene.add(grid);
function box(x,y,z,w,h,d,m=wallMat){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o}
const obstacles=[];
function obstacle(x,z,w,h,d,m=wallMat){const o=box(x,h/2,z,w,h,d,m);obstacles.push({x,z,w,d,h});return o}
// Entrenamiento urbano, patio central y construcciones bajas
obstacle(0,-18,38,5,1.2,darkMat);obstacle(-19,0,1.2,5,38,darkMat);obstacle(19,0,1.2,5,38,darkMat);obstacle(0,19,38,5,1.2,darkMat);
for(let i=0;i<5;i++){obstacle(-12+i*6,-11,4,3,3,wallMat);obstacle(-12+i*6,12,4,3,3,wallMat)}
obstacle(-10,-1,3,2.2,7,crateMat);obstacle(8,2,4,2.8,4,crateMat);obstacle(0,7,7,2.4,2,darkMat);obstacle(12,-9,3,2.2,6,crateMat);obstacle(-14,8,3,2.5,3,crateMat);
for(let i=0;i<8;i++){const x=-15+(i%4)*10,z=-28-Math.floor(i/4)*5;box(x,3,z,7,6,5,mat(0x777d7e));}
const targetMat=mat(0xc34d32);
const targets=[];
for(const [x,z] of [[-7,-8],[7,-12],[13,7],[-13,3],[3,15]]){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CylinderGeometry(.32,.38,1.25,8),targetMat);body.position.y=.9;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.27,8,6),mat(0xd9b28b));head.position.y=1.72;g.add(head);g.position.set(x,0,z);scene.add(g);targets.push({group:g,body,alive:true});}
const gun=new THREE.Group();camera.add(gun);scene.add(camera);
const gunBody=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.58),mat(0x24282b));gunBody.position.set(.28,-.24,-.48);gun.add(gunBody);
const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.35,8),mat(0x111315));barrel.rotation.x=Math.PI/2;barrel.position.set(.28,-.22,-.84);gun.add(barrel);
const sight=new THREE.Mesh(new THREE.BoxGeometry(.06,.04,.08),mat(0x090909));sight.position.set(.28,-.13,-.52);gun.add(sight);
const weapons=[{name:'PISTOLA',mag:12,reserve:48,rate:360,damage:55},{name:'RIFLE',mag:30,reserve:120,rate:115,damage:28},{name:'ESCOPETA',mag:6,reserve:36,rate:750,damage:22}];
let weaponIndex=0, ammo=weapons[0].mag, reserve=weapons[0].reserve, health=100, yaw=0,pitch=0,started=false,lastShot=0,reloading=false;
let pos=new THREE.Vector3(0,1.65,8), velocityY=0, crouched=false, grounded=true;
const keys={};let moveX=0,moveY=0,lookPointer=null,lastLookX=0,lastLookY=0,aiming=false;
const $=s=>document.querySelector(s);
function hud(){ $('#health').textContent=health;$('#weapon').textContent=weapons[weaponIndex].name;$('#ammo').textContent=ammo+' / '+reserve; }
function setMessage(t){$('#message').textContent=t;}
function chooseWeapon(i){weaponIndex=(i+3)%3;ammo=weapons[weaponIndex].mag;reserve=weapons[weaponIndex].reserve;gun.scale.setScalar(weaponIndex===1?1.12:weaponIndex===2?1.22:1);hud();}
function reload(){if(reloading||ammo===weapons[weaponIndex].mag||reserve<=0)return;reloading=true;setMessage('RECARGANDO...');setTimeout(()=>{const need=weapons[weaponIndex].mag-ammo;const take=Math.min(need,reserve);ammo+=take;reserve-=take;reloading=false;hud();setMessage('');},weaponIndex===2?1500:1100);}
function fire(){if(!started||reloading||performance.now()-lastShot<weapons[weaponIndex].rate)return;if(ammo<=0){setMessage('SIN MUNICIÓN · RECARGA');return;}lastShot=performance.now();ammo--;hud();gun.position.z=.06;setTimeout(()=>gun.position.z=0,65);
 const origin=camera.getWorldPosition(new THREE.Vector3());const dir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);const ray=new THREE.Raycaster(origin,dir,0,65);
 let hits=ray.intersectObjects(targets.filter(t=>t.alive).flatMap(t=>[t.body,...t.group.children.slice(1)]),false);
 if(weapons[weaponIndex].name==='ESCOPETA'){const spread=[];for(let i=0;i<7;i++){const d=dir.clone().add(new THREE.Vector3((Math.random()-.5)*.09,(Math.random()-.5)*.09,0)).normalize();spread.push(...new THREE.Raycaster(origin,d,0,45).intersectObjects(targets.filter(t=>t.alive).map(t=>t.body),false));}hits=spread.sort((a,b)=>a.distance-b.distance);}
 if(hits.length){const hit=hits[0].object;const t=targets.find(t=>t.alive&&(t.body===hit||t.group.children.includes(hit)));if(t){t.alive=false;scene.remove(t.group);setMessage('OBJETIVO ELIMINADO');setTimeout(()=>setMessage(''),700);}}
}
function start(){started=true;$('#start').style.display='none';setMessage('CAMPO DE ENTRENAMIENTO');setTimeout(()=>setMessage(''),1400);if(matchMedia('(pointer:fine)').matches)renderer.domElement.requestPointerLock?.();}
$('#start').addEventListener('click',start);
window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space')e.preventDefault();if(e.code==='Digit1')chooseWeapon(0);if(e.code==='Digit2')chooseWeapon(1);if(e.code==='Digit3')chooseWeapon(2);if(e.code==='KeyR')reload();if(e.code==='ControlLeft'||e.code==='ControlRight')crouched=true;if(e.code==='Space'&&grounded){velocityY=5.4;grounded=false;}});
window.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='ControlLeft'||e.code==='ControlRight')crouched=false;});
document.addEventListener('pointerlockchange',()=>{});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement&&started){yaw-=e.movementX*.0022;pitch-=e.movementY*.0022;pitch=THREE.MathUtils.clamp(pitch,-1.35,1.35);}});
renderer.domElement.addEventListener('click',()=>{if(started&&matchMedia('(pointer:fine)').matches&&document.pointerLockElement!==renderer.domElement)renderer.domElement.requestPointerLock?.();else if(started)fire();});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
function bindHold(selector,fn){const el=$(selector);el.addEventListener('pointerdown',e=>{e.preventDefault();fn(true);});el.addEventListener('pointerup',()=>fn(false));el.addEventListener('pointercancel',()=>fn(false));}
document.querySelectorAll('[data-action]').forEach(b=>{const a=b.dataset.action;if(a==='fire')bindHold('[data-action="fire"]',v=>{if(v)fire();});else b.addEventListener('pointerdown',e=>{e.preventDefault();if(a==='jump'&&grounded){velocityY=5.4;grounded=false;}if(a==='crouch')crouched=!crouched;if(a==='reload')reload();if(a==='weapon')chooseWeapon(weaponIndex+1);if(a==='aim'){aiming=!aiming;camera.fov=aiming?52:74;camera.updateProjectionMatrix();}});});
const stick=$('#stick'),knob=$('#stick-knob');let stickId=null,stickRect=null;
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stickRect=stick.getBoundingClientRect();stick.setPointerCapture(e.pointerId);updateStick(e);});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)updateStick(e);});
function updateStick(e){const cx=stickRect.left+stickRect.width/2,cy=stickRect.top+stickRect.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=42;if(len>max){dx=dx/len*max;dy=dy/len*max;}moveX=dx/max;moveY=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`;}
function endStick(){stickId=null;moveX=moveY=0;knob.style.transform='translate(0,0)';}
stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&started){lookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);}});
renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId===lookPointer){const dx=e.clientX-lastLookX,dy=e.clientY-lastLookY;lastLookX=e.clientX;lastLookY=e.clientY;yaw-=dx*.004;pitch=THREE.MathUtils.clamp(pitch-dy*.004,-1.35,1.35);}});
renderer.domElement.addEventListener('pointerup',e=>{if(e.pointerId===lookPointer)lookPointer=null;});
function blocked(x,z){return obstacles.some(o=>Math.abs(x-o.x)<o.w/2+.38&&Math.abs(z-o.z)<o.d/2+.38);}
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(started){const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0)-moveY;const strafe=(keys.KeyD?1:0)-(keys.KeyA?1:0)+moveX;const speed=(keys.ShiftLeft||keys.ShiftRight?7.2:4.3)*(crouched?.48:1);
 const f=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),r=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));const delta=f.multiplyScalar(forward).add(r.multiplyScalar(strafe));if(delta.length()>1)delta.normalize();delta.multiplyScalar(speed*dt);
 const nx=pos.x+delta.x,nz=pos.z+delta.z;if(!blocked(nx,pos.z))pos.x=nx;if(!blocked(pos.x,nz))pos.z=nz;
 velocityY-=14*dt;pos.y+=velocityY*dt;if(pos.y< (crouched?1.05:1.65)){pos.y=crouched?1.05:1.65;velocityY=0;grounded=true;}
 camera.position.copy(pos);camera.rotation.set(pitch,yaw,0);
 }
 renderer.render(scene,camera);
}
animate();hud();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));});
