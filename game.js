import * as Cesium from "https://cesium.com/downloads/cesiumjs/releases/1.127/Build/Cesium/Cesium.js";

const CITY = { lon: -52.8816, lat: -0.9348, height: 650 };
const $ = (id) => document.getElementById(id);
const viewer = new Cesium.Viewer("cesiumContainer", {
  animation:false, timeline:false, baseLayerPicker:false, geocoder:false,
  homeButton:false, sceneModePicker:false, navigationHelpButton:false,
  fullscreenButton:false, infoBox:false, selectionIndicator:false,
  shouldAnimate:true
});
viewer.scene.globe.depthTestAgainstTerrain = true;
viewer.scene.screenSpaceCameraController.enableCollisionDetection = false;
viewer.camera.setView({destination:Cesium.Cartesian3.fromDegrees(CITY.lon,CITY.lat,CITY.height),orientation:{heading:0,pitch:Cesium.Math.toRadians(-48),roll:0}});

let player, car, driving=false, heading=0, speed=0, keys={}, last=performance.now(), googleTiles=false;
const position = {lon:CITY.lon,lat:CITY.lat};
const playerModel = () => viewer.entities.add({position:Cesium.Cartesian3.fromDegrees(position.lon,position.lat,2), ellipsoid:{radii:new Cesium.Cartesian3(1.0,1.0,2.1),material:Cesium.Color.fromCssColorString("#28d17c"),outline:true,outlineColor:Cesium.Color.WHITE}});
function makeCar(){return viewer.entities.add({position:Cesium.Cartesian3.fromDegrees(position.lon+0.00008,position.lat,1.2),box:{dimensions:new Cesium.Cartesian3(4.2,2,1.5),material:Cesium.Color.fromCssColorString("#e6a23c"),outline:true,outlineColor:Cesium.Color.BLACK}})}
function say(message){$("notice").textContent=message;$("notice").classList.add("show");setTimeout(()=>$("notice").classList.remove("show"),3000)}
async function start(key){
  $("setup").classList.add("hidden");
  if(key){
    try{
      const tiles=await Cesium.createGooglePhotorealistic3DTileset({key});
      viewer.scene.primitives.add(tiles);googleTiles=true;
      say("Cenário 3D do Google carregado.");
    }catch(error){console.error(error);say("Não foi possível carregar o 3D do Google. Confira a chave e a Maps Tiles API.");}
  } else say("Mapa base aberto. Adicione uma chave para habilitar o 3D fotorealista.");
  player=playerModel();car=makeCar();
  viewer.camera.lookAt(Cesium.Cartesian3.fromDegrees(position.lon,position.lat,0),new Cesium.HeadingPitchRange(heading,Cesium.Math.toRadians(-32),95));
  $("status").textContent=googleTiles?"Exploração · Google 3D":"Exploração · mapa base";
}
$("startBtn").addEventListener("click",()=>start($("apiKey").value.trim()));
$("skipBtn").addEventListener("click",()=>start(""));
function updateEntity(entity,lon,lat,height){entity.position=Cesium.Cartesian3.fromDegrees(lon,lat,height)}
function tick(now){
  const dt=Math.min((now-last)/1000,0.05);last=now;
  const forward=keys.w||keys.arrowup, back=keys.s||keys.arrowdown, left=keys.a||keys.arrowleft, right=keys.d||keys.arrowright;
  const max=driving?22:(keys.shift?5:2.8), accel=driving?12:5;
  if(forward)speed=Math.min(max,speed+accel*dt);else if(back)speed=Math.max(-max*.45,speed-accel*dt);else speed*=Math.pow(.08,dt);
  if(left)heading-=dt*(driving?1.25:1.8);if(right)heading+=dt*(driving?1.25:1.8);
  const meters=speed*dt, latRad=Cesium.Math.toRadians(position.lat);
  position.lat+=Math.cos(heading)*meters/111320;
  position.lon+=Math.sin(heading)*meters/(111320*Math.max(.2,Math.cos(latRad)));
  if(player)updateEntity(driving?car:player,position.lon,position.lat,driving?1.2:2);
  if(player&&car){const other=driving?player:car;updateEntity(other,position.lon+0.00012,position.lat-0.00008,driving?2:1.2);}
  if(player){viewer.camera.lookAt(Cesium.Cartesian3.fromDegrees(position.lon,position.lat,0),new Cesium.HeadingPitchRange(heading,Cesium.Math.toRadians(-32),driving?75:48));}
  $("speed").textContent=Math.round(Math.abs(speed)*3.6);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
window.addEventListener("keydown",e=>{const k=e.key.toLowerCase();keys[k]=true;if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();if(k==="v"&&player){driving=!driving;speed=0;$("status").textContent=driving?"Modo condução · veículo":"Modo exploração · a pé";$("vehicleBtn").textContent=driving?"SAIR DO VEÍCULO":"ENTRAR NO VEÍCULO";}if(k==="r"){position.lon=CITY.lon;position.lat=CITY.lat;heading=0;speed=0;}});
window.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
$("vehicleBtn").addEventListener("click",()=>{if(!player)return;driving=!driving;speed=0;$("status").textContent=driving?"Modo condução · veículo":"Modo exploração · a pé";$("vehicleBtn").textContent=driving?"SAIR DO VEÍCULO":"ENTRAR NO VEÍCULO";});
document.querySelectorAll("[data-key]").forEach(button=>{const k=button.dataset.key;button.addEventListener("pointerdown",e=>{e.preventDefault();keys[k]=true;button.setPointerCapture(e.pointerId)});for(const event of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(event,()=>keys[k]=false);});
