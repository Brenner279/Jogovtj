import * as maplibregl from "https://unpkg.com/maplibre-gl@6.23.1/dist/maplibre-gl.mjs";

const CITY = { lon: -52.8816, lat: -0.9348 };
const $ = (id) => document.getElementById(id);
const map = new maplibregl.Map({
  container: "map",
  style: "https://tiles.openfreemap.org/styles/liberty",
  center: [CITY.lon, CITY.lat],
  zoom: 16.2,
  pitch: 58,
  bearing: 0,
  antialias: true,
  attributionControl: false
});
map.addControl(new maplibregl.NavigationControl({showCompass:true,showZoom:true}), "top-right");
map.addControl(new maplibregl.AttributionControl({compact:true}), "bottom-left");

let playerMarker, carMarker, driving = false, heading = 0, speed = 0;
let keys = Object.create(null), last = performance.now(), ready = false;
const position = {lon:CITY.lon,lat:CITY.lat};

function markerElement(className, symbol) {
  const el = document.createElement("div");
  el.className = className;
  el.textContent = symbol;
  return el;
}
function say(message) {
  $("notice").textContent = message;
  $("notice").classList.add("show");
  clearTimeout(say.timer);
  say.timer = setTimeout(() => $("notice").classList.remove("show"), 2800);
}
function add3DBuildings() {
  if (map.getSource("ofm-buildings")) return;
  map.addSource("ofm-buildings", {
    type: "vector",
    url: "https://tiles.openfreemap.org/planet"
  });
  const layers = map.getStyle().layers || [];
  const labelLayer = layers.find(layer => layer.type === "symbol" && layer.layout && layer.layout["text-field"]);
  map.addLayer({
    id: "jari-3d-buildings",
    source: "ofm-buildings",
    "source-layer": "building",
    type: "fill-extrusion",
    minzoom: 14,
    filter: ["!=", ["get", "hide_3d"], true],
    paint: {
      "fill-extrusion-color": [
        "interpolate", ["linear"], ["coalesce", ["get", "render_height"], 5],
        0, "#c9c5b8", 25, "#a9b5ad", 80, "#849b91"
      ],
      "fill-extrusion-height": [
        "interpolate", ["linear"], ["zoom"], 14, 0,
        16, ["coalesce", ["get", "render_height"], 5]
      ],
      "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
      "fill-extrusion-opacity": 0.88
    }
  }, labelLayer ? labelLayer.id : undefined);
}
function updateMarker(marker, lon, lat) {
  if (marker) marker.setLngLat([lon,lat]);
}
function setMode() {
  $("status").textContent = driving ? "Modo condução · veículo" : "Modo exploração · a pé";
  $("vehicleBtn").textContent = driving ? "SAIR DO VEÍCULO" : "ENTRAR NO VEÍCULO";
}
function toggleVehicle() {
  if (!ready) return;
  driving = !driving;
  speed = 0;
  setMode();
}
map.on("load", () => {
  try { add3DBuildings(); } catch (error) { console.warn("Camada 3D indisponível:", error); }
  playerMarker = new maplibregl.Marker({element:markerElement("game-marker player-marker","●"),anchor:"center"})
    .setLngLat([position.lon,position.lat]).addTo(map);
  carMarker = new maplibregl.Marker({element:markerElement("game-marker car-marker","🚙"),anchor:"center"})
    .setLngLat([position.lon+0.00012,position.lat]).addTo(map);
  ready = true;
  $("loading").classList.add("hidden");
  $("status").textContent = "Exploração · OpenFreeMap";
  say("Mapa gratuito carregado. Use WASD ou os controles na tela.");
  map.easeTo({center:[position.lon,position.lat],zoom:17.2,pitch:62,duration:1200});
});

function tick(now) {
  const dt = Math.min((now-last)/1000,0.05);
  last = now;
  if (ready) {
    const forward = keys.w || keys.arrowup, back = keys.s || keys.arrowdown;
    const left = keys.a || keys.arrowleft, right = keys.d || keys.arrowright;
    const max = driving ? 18 : (keys.shift ? 4.5 : 2.5);
    const accel = driving ? 10 : 4.5;
    if (forward) speed = Math.min(max,speed+accel*dt);
    else if (back) speed = Math.max(-max*.4,speed-accel*dt);
    else speed *= Math.pow(.07,dt);
    if (left) heading -= dt*(driving ? 1.15 : 1.7);
    if (right) heading += dt*(driving ? 1.15 : 1.7);
    const meters = speed*dt;
    const latRad = position.lat*Math.PI/180;
    position.lat += Math.cos(heading)*meters/111320;
    position.lon += Math.sin(heading)*meters/(111320*Math.max(.2,Math.cos(latRad)));
    updateMarker(driving ? carMarker : playerMarker,position.lon,position.lat);
    updateMarker(driving ? playerMarker : carMarker,position.lon+0.00012,position.lat-0.00008);
    map.jumpTo({
      center:[position.lon,position.lat],
      bearing: -heading*180/Math.PI,
      pitch: driving ? 62 : 58,
      zoom: driving ? 17.7 : 17.2
    });
    $("speed").textContent = Math.round(Math.abs(speed)*3.6);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
window.addEventListener("keydown",event => {
  const key = event.key.toLowerCase();
  keys[key] = true;
  if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key)) event.preventDefault();
  if (key === "v") toggleVehicle();
  if (key === "r" && ready) {
    position.lon=CITY.lon; position.lat=CITY.lat; heading=0; speed=0;
    map.easeTo({center:[CITY.lon,CITY.lat],bearing:0,zoom:17.2,pitch:58,duration:600});
  }
});
window.addEventListener("keyup",event => { keys[event.key.toLowerCase()] = false; });
window.addEventListener("blur",() => { keys = Object.create(null); });
$("vehicleBtn").addEventListener("click",toggleVehicle);
document.querySelectorAll("[data-key]").forEach(button => {
  const key=button.dataset.key;
  button.addEventListener("pointerdown",event => {
    event.preventDefault(); keys[key]=true; button.setPointerCapture(event.pointerId);
  });
  for (const eventName of ["pointerup","pointercancel","lostpointercapture"]) {
    button.addEventListener(eventName,() => { keys[key]=false; });
  }
});
map.on("error",event => {
  if (!ready && event && event.error) {
    console.error(event.error);
    $("status").textContent = "Verifique a conexão do mapa";
  }
});