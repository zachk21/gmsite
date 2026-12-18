
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Jungle Rush | ZKGames</title>
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#07150d;color:white;font-family:Arial,sans-serif}
canvas{display:block}
#hud{position:fixed;top:14px;left:14px;right:14px;display:flex;justify-content:space-between;z-index:5;pointer-events:none;gap:7px}
.stat{background:#07150de8;border:1px solid #ffffff40;border-radius:10px;padding:10px 14px;font-size:16px;font-weight:bold}
.stat span{color:#facc15}
#overlay{position:fixed;inset:0;z-index:10;display:flex;justify-content:center;align-items:center;background:#031009b5;padding:15px}
.panel{width:min(440px,100%);text-align:center;padding:30px 22px;border-radius:20px;background:linear-gradient(145deg,#102c1d,#07140e);border:2px solid #78b95b;box-shadow:0 0 45px #000a}
.panel h1{font-size:36px;margin:0 0 10px;color:#a3e635}
.panel p{color:#d1e7ce;line-height:1.6}
button{border:0;border-radius:10px;padding:14px 24px;font-weight:bold;font-size:16px;cursor:pointer;color:#10210d;background:linear-gradient(90deg,#a3e635,#4ade80);margin-top:12px}
button:hover{filter:brightness(1.15)}
#mobileControls{position:fixed;bottom:20px;left:0;right:0;display:flex;justify-content:space-between;padding:0 18px;z-index:6;pointer-events:none}
.controlGroup{display:flex;gap:9px}
.controlGroup button{pointer-events:auto;width:57px;height:55px;padding:0;font-size:23px;background:#102d20dd;border:2px solid #a3e635;color:white;margin:0;touch-action:none}
#help{position:fixed;bottom:10px;left:0;right:0;text-align:center;font-size:12px;text-shadow:0 2px 4px black;pointer-events:none}
.hidden{display:none!important}
@media(max-width:600px){
 .panel h1{font-size:29px}
 .stat{font-size:12px;padding:8px}
 .panel{padding:22px 16px}
 #help{display:none}
}
</style>
</head>
<body>

<div id="hud">
 <div class="stat">🏃 Score: <span id="score">0</span></div>
 <div class="stat">🪙 Coins: <span id="coins">0</span></div>
 <div class="stat">🏆 Best: <span id="best">0</span></div>
</div>

<div id="overlay">
 <div class="panel">
  <h1 id="panelTitle">JUNGLE RUSH</h1>
  <p id="panelText">Run through an endless 3D jungle! Dodge logs, rocks, and branches. Jump, slide, switch lanes, and collect coins!</p>
  <p>⬅️ ➡️ Switch lanes<br>⬆️ Jump<br>⬇️ Slide</p>
  <button id="startButton">START RUNNING</button>
 </div>
</div>

<div id="mobileControls">
 <div class="controlGroup">
  <button id="leftBtn">◀</button>
  <button id="rightBtn">▶</button>
 </div>
 <div class="controlGroup">
  <button id="jumpBtn">⬆</button>
  <button id="slideBtn">⬇</button>
 </div>
</div>

<div id="help">A / D or Arrow Keys = Move | SPACE = Jump | S or DOWN = Slide</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script>
(()=>{
"use strict";
const $=id=>document.getElementById(id);

if(!window.THREE){
 $("panelTitle").textContent="3D GAME ERROR";
 $("panelText").textContent="Three.js could not load. Check your internet connection and reload.";
 $("startButton").style.display="none";
 return;
}

// SCENE
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x87b89a);
scene.fog=new THREE.Fog(0x87b89a,35,115);

const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,180);
camera.position.set(0,5.3,10);
camera.lookAt(0,1,-6);

const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff8ff,0x30431b,1.8));

const sun=new THREE.DirectionalLight(0xffe7bb,2);
sun.position.set(-8,16,9);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

const material=(color,rough=.9)=>new THREE.MeshStandardMaterial({color,roughness:rough});
const grass=material(0x315c2d);
const road=material(0x88765a);
const edge=material(0x59432d);
const wood=material(0x684025);
const leaves=material(0x174d27);
const lightLeaves=material(0x4b8b32);
const stone=material(0x777b70);
const gold=new THREE.MeshStandardMaterial({
 color:0xffcf24,metalness:.65,roughness:.25,
 emissive:0x8a5700,emissiveIntensity:.35
});

function box(w,h,d,mat,x,y,z,parent=scene){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
 m.position.set(x,y,z);
 m.castShadow=true;
 m.receiveShadow=true;
 parent.add(m);
 return m;
}

// GROUND
box(150,.3,150,grass,0,-.35,-35);

const roadSections=[];
for(let i=0;i<5;i++){
 const g=new THREE.Group();
 g.position.z=-i*30;
 box(8,.3,30,road,0,-.12,0,g);
 box(.35,.3,30,edge,-4,-.04,0,g);
 box(.35,.3,30,edge,4,-.04,0,g);
 roadSections.push(g);
 scene.add(g);
}

// PLAYER
const player=new THREE.Group();
scene.add(player);
player.position.set(0,0,3);

const skin=material(0xc78c5a);
const shirt=material(0x1d73a3);
const pants=material(0x27364d);
const shoes=material(0x222222);

box(.65,.85,.4,shirt,0,1.15,0,player);

const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),skin);
head.position.y=1.85;
player.add(head);

const hair=new THREE.Mesh(
 new THREE.SphereGeometry(.28,16,8,0,Math.PI*2,0,Math.PI/2),
 material(0x302019)
);
hair.position.y=1.98;
player.add(hair);

const arms=[],legs=[];
for(const side of [-1,1]){
 arms.push(box(.19,.68,.2,shirt,side*.43,1.2,0,player));
 legs.push(box(.24,.65,.27,pants,side*.19,.38,0,player));
 box(.27,.14,.38,shoes,side*.19,.08,-.05,player);
}

// JUNGLE SCENERY
const scenery=[];

function createTree(x,z){
 const g=new THREE.Group();
 g.position.set(x,0,z);

 const trunk=new THREE.Mesh(
  new THREE.CylinderGeometry(.25,.38,4,8),wood
 );
 trunk.position.y=2;
 trunk.castShadow=true;
 g.add(trunk);

 for(let i=0;i<5;i++){
  const crown=new THREE.Mesh(
   new THREE.SphereGeometry(1.05-i*.09,9,7),
   i%2?leaves:lightLeaves
  );
  crown.position.set((Math.random()-.5)*.8,3+i*.4,(Math.random()-.5)*.6);
  crown.scale.set(1.25,.85,1.1);
  crown.castShadow=true;
  g.add(crown);
 }

 scene.add(g);
 scenery.push(g);
}

for(let i=0;i<65;i++){
 const side=Math.random()<.5?-1:1;
 createTree(side*(5+Math.random()*17),-Math.random()*145);
}

// VINES
function createVine(x,z){
 const g=new THREE.Group();
 g.position.set(x,0,z);

 const vine=new THREE.Mesh(
  new THREE.CylinderGeometry(.045,.045,4,7),leaves
 );
 vine.position.y=3;
 g.add(vine);

 const leaf=new THREE.Mesh(
  new THREE.SphereGeometry(.3,8,6),lightLeaves
 );
 leaf.position.y=1.3;
 leaf.scale.set(1.6,.5,.6);
 g.add(leaf);

 scene.add(g);
 scenery.push(g);
}

for(let i=0;i<18;i++){
 createVine((Math.random()<.5?-1:1)*(5+Math.random()*3),-Math.random()*130);
}

// ANCIENT RUINS
function createRuins(x,z){
 const g=new THREE.Group();
 g.position.set(x,0,z);

 for(let i=0;i<3;i++){
  box(.65,3.8,.7,stone,(i-1)*1.2,1.9,0,g);
 }

 box(4.3,.7,1,stone,0,4,0,g);
 scene.add(g);
 scenery.push(g);
}

createRuins(-9,-45);
createRuins(10,-105);

// OBSTACLES AND COINS
const objects=[];
const laneX=[-2.5,0,2.5];

function createObstacle(lane,z,type){
 const g=new THREE.Group();
 g.position.set(laneX[lane],0,z);

 if(type==="log"){
  const m=new THREE.Mesh(
   new THREE.CylinderGeometry(.48,.48,2.5,12),wood
  );
  m.rotation.z=Math.PI/2;
  m.position.y=.5;
  g.add(m);
 }

 if(type==="rock"){
  const m=new THREE.Mesh(
   new THREE.DodecahedronGeometry(.85,1),stone
  );
  m.position.y=.65;
  m.scale.set(1.1,.8,.9);
  g.add(m);
 }

 if(type==="branch"){
  const m=new THREE.Mesh(
   new THREE.CylinderGeometry(.18,.25,2.7,8),wood
  );
  m.rotation.z=Math.PI/2;
  m.position.y=1.65;
  g.add(m);

  const l=new THREE.Mesh(
   new THREE.SphereGeometry(.5,8,6),leaves
  );
  l.position.y=1.7;
  g.add(l);
 }

 scene.add(g);
 objects.push({mesh:g,lane,type,passed:false});
}

function createCoin(lane,z){
 const coin=new THREE.Mesh(
  new THREE.TorusGeometry(.32,.1,10,20),gold
 );
 coin.position.set(laneX[lane],1.2,z);
 coin.rotation.y=Math.PI/2;
 scene.add(coin);
 objects.push({mesh:coin,lane,type:"coin",passed:false});
}

// GAME STATE
let running=false;
let lane=1;
let score=0;
let runCoins=0;
let totalCoins=Number(localStorage.getItem("jungleCoins")||0);
let best=Number(localStorage.getItem("jungleBest")||0);
let speed=13;
let spawnTimer=0;
let jumpTimer=0;
let slideTimer=0;
let elapsed=0;
let lastTime=0;
let lastSafeLane=1;

$("best").textContent=best;
$("coins").textContent=totalCoins;

function updateHUD(){
 $("score").textContent=Math.floor(score);
 $("coins").textContent=totalCoins;
 $("best").textContent=best;
}

// START
function startGame(){
 for(const o of objects)scene.remove(o.mesh);
 objects.length=0;

 running=true;
 score=0;
 runCoins=0;
 speed=13;
 spawnTimer=0;
 jumpTimer=0;
 slideTimer=0;
 elapsed=0;
 lane=1;
 lastSafeLane=1;

 player.position.set(0,0,3);
 player.rotation.set(0,0,0);
 player.scale.set(1,1,1);

 $("overlay").classList.add("hidden");
 $("panelTitle").textContent="JUNGLE RUSH";
 $("startButton").textContent="START RUNNING";
 updateHUD();
}

// GAME OVER
function endGame(){
 if(!running)return;
 running=false;

 best=Math.max(best,Math.floor(score));
 localStorage.setItem("jungleBest",best);
 localStorage.setItem("jungleCoins",totalCoins);

 $("panelTitle").textContent="RUN OVER!";
 $("panelText").innerHTML=
  "Your score: <b>"+Math.floor(score)+"</b><br>"+
  "Coins collected: <b>"+runCoins+"</b><br>"+
  "Best score: <b>"+best+"</b><br><br>"+
  "The jungle is waiting. Try again!";

 $("startButton").textContent="RUN AGAIN";
 $("overlay").classList.remove("hidden");
 updateHUD();
}

// CONTROLS
function moveLeft(){
 if(running)lane=Math.max(0,lane-1);
}

function moveRight(){
 if(running)lane=Math.min(2,lane+1);
}

function jump(){
 if(running&&jumpTimer<=0&&slideTimer<=0)jumpTimer=.95;
}

function slide(){
 if(running&&slideTimer<=0&&jumpTimer<=0)slideTimer=.85;
}

document.addEventListener("keydown",e=>{
 if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"," "].includes(e.key))e.preventDefault();
 if(e.repeat)return;

 if(e.key==="ArrowLeft"||e.key.toLowerCase()==="a")moveLeft();
 if(e.key==="ArrowRight"||e.key.toLowerCase()==="d")moveRight();
 if(e.key==="ArrowUp"||e.key===" ")jump();
 if(e.key==="ArrowDown"||e.key.toLowerCase()==="s")slide();
});

$("leftBtn").addEventListener("pointerdown",moveLeft);
$("rightBtn").addEventListener("pointerdown",moveRight);
$("jumpBtn").addEventListener("pointerdown",jump);
$("slideBtn").addEventListener("pointerdown",slide);
$("startButton").addEventListener("click",startGame);

// OBSTACLE GENERATION
function spawnWave(){
 const choices=[];

 if(lastSafeLane>0)choices.push(lastSafeLane-1);
 if(lastSafeLane<2)choices.push(lastSafeLane+1);

 const safeLane=choices[Math.floor(Math.random()*choices.length)];
 const doubleSafe=Math.random()<.25;
 const blocked=[];

 for(let i=0;i<3;i++){
  if(i!==safeLane&&(!doubleSafe||Math.random()<.5)){
   blocked.push(i);
  }
 }

 const types=["log","rock","branch"];

 for(const l of blocked){
  const type=types[Math.floor(Math.random()*types.length)];
  createObstacle(l,-80,type);
 }

 lastSafeLane=safeLane;

 const coinLane=Math.random()<.7?safeLane:Math.floor(Math.random()*3);

 for(let i=0;i<5;i++){
  createCoin(coinLane,-58-i*2.3);
 }
}

// UPDATE
function update(delta){
 if(!running)return;

 elapsed+=delta;

 // SPEED INCREASES AS THE PLAYER PROGRESSES
 // Starts at 13 and gradually reaches 32.
 speed=Math.min(32,13+elapsed*.32);

 score+=delta*speed*1.8;

 // ROAD
 for(const tile of roadSections){
  tile.position.z+=speed*delta;
  if(tile.position.z>30)tile.position.z-=150;
 }

 // SCENERY
 for(const item of scenery){
  item.position.z+=speed*delta*.85;

  if(item.position.z>22){
   item.position.z-=140;

   if(Math.abs(item.position.x)>4){
    item.position.x=(item.position.x<0?-1:1)*(5+Math.random()*17);
   }
  }
 }

 // PLAYER LANE MOVEMENT
 const targetX=laneX[lane];
 player.position.x+=(targetX-player.position.x)*Math.min(1,delta*12);

 // JUMP
 if(jumpTimer>0){
  jumpTimer-=delta;
  const progress=1-Math.max(0,jumpTimer)/.95;
  player.position.y=Math.sin(progress*Math.PI)*2;
 }else{
  player.position.y=0;
 }

 // SLIDE
 if(slideTimer>0){
  slideTimer-=delta;
  player.scale.y=.48;
 }else{
  player.scale.y=1;
 }

 // RUNNING ANIMATION
 if(jumpTimer<=0&&slideTimer<=0){
  const swing=Math.sin(elapsed*13)*.55;
  legs[0].rotation.x=swing;
  legs[1].rotation.x=-swing;
  arms[0].rotation.x=-swing;
  arms[1].rotation.x=swing;
 }

 // CAMERA
 camera.position.x+=(player.position.x*.3-camera.position.x)*Math.min(1,delta*3);
 camera.lookAt(player.position.x*.18,1,-6);

 // SPAWNING
 spawnTimer+=delta;

 const spawnInterval=Math.max(1.15,1.8-(speed-13)*.025);

 if(spawnTimer>=spawnInterval){
  spawnTimer=0;
  spawnWave();
 }

 // OBJECTS
 for(let i=objects.length-1;i>=0;i--){
  const obj=objects[i];
  obj.mesh.position.z+=speed*delta;

  if(obj.type==="coin"){
   obj.mesh.rotation.z+=delta*4;
   obj.mesh.position.y=1.2+Math.sin(elapsed*5+i)*.12;

   if(!obj.passed&&
      Math.abs(obj.mesh.position.z-player.position.z)<1.3&&
      Math.abs(player.position.x-obj.mesh.position.x)<1.15){

    obj.passed=true;
    runCoins++;
    totalCoins++;
    score+=30;

    scene.remove(obj.mesh);
    objects.splice(i,1);
    updateHUD();
    continue;
   }
  }else{
   if(!obj.passed&&
      Math.abs(obj.mesh.position.z-player.position.z)<1.15&&
      Math.abs(player.position.x-laneX[obj.lane])<1.05){

    let avoided=false;

    if(obj.type==="log"||obj.type==="rock"){
     avoided=jumpTimer>.12;
    }

    if(obj.type==="branch"){
     avoided=slideTimer>.12;
    }

    if(!avoided){
     endGame();
     return;
    }

    obj.passed=true;
   }
  }

  if(obj.mesh.position.z>15){
   scene.remove(obj.mesh);
   objects.splice(i,1);
  }
 }

 updateHUD();
}

// ANIMATION LOOP
function animate(time){
 requestAnimationFrame(animate);

 const delta=Math.min((time-lastTime)/1000||0,.04);
 lastTime=time;

 if(running)update(delta);

 renderer.render(scene,camera);
}

requestAnimationFrame(animate);

// RESIZE
window.addEventListener("resize",()=>{
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
});

})();
</script>
</body>
</html>
