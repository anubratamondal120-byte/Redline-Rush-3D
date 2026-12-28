(() => {
const $ = id => document.getElementById(id);
if (!window.THREE) { $('menu').innerHTML = '<p>The 3D library did not load. Check your internet connection and reload.</p>'; return; }

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87c8ff);
scene.fog = new THREE.Fog(0x87c8ff, 60, 230);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, .1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
$('game').appendChild(renderer.domElement);
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 85 : 65;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize); resize();

const hemi = new THREE.HemisphereLight(0xffffff, 0x446633, .8);
const sun = new THREE.DirectionalLight(0xfff0d0, .9);
sun.position.set(15, 30, 10); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -40 });
scene.add(hemi, sun);

const mat = (color, metal = .1, rough = .7) => new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: rough });
function mesh(geo, material, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// Road texture
const c = document.createElement('canvas'); c.width = c.height = 512;
const g = c.getContext('2d');
g.fillStyle = '#35383e'; g.fillRect(0, 0, 512, 512);
for (let i = 0; i < 5000; i++) { g.fillStyle = Math.random() < .5 ? '#2d3036' : '#42454c'; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); }
g.fillStyle = '#fff'; g.fillRect(14, 0, 9, 512); g.fillRect(489, 0, 9, 512);
for (const x of [133, 373]) g.fillRect(x - 4, 0, 8, 256);
g.fillStyle = '#ffd23f'; g.fillRect(247, 0, 6, 512); g.fillRect(259, 0, 6, 512);
const roadTex = new THREE.CanvasTexture(c);
roadTex.wrapS = roadTex.wrapT = THREE.RepeatWrapping;
roadTex.repeat.set(1, 25); roadTex.anisotropy = 8;
function ground(w, material, x, y) {
  const m = mesh(new THREE.PlaneGeometry(w, 500), material, x, y, -220);
  m.rotation.x = -Math.PI / 2; m.castShadow = false; m.receiveShadow = true;
}
ground(14, new THREE.MeshStandardMaterial({ map: roadTex }), 0, 0);
ground(300, mat(0x3f8f46, 0, 1), 0, -.05);

// Scrolling scenery
const scenery = [];
for (let i = 0; i < 100; i++) for (const s of [-1, 1]) {
  const kerb = mesh(box(.7, .2, 2.5), mat(i % 2 ? 0xffffff : 0xe8332a), s * 7.35, .1, -i * 2.5 + 20);
  scenery.push(kerb);
}
const trunk = new THREE.CylinderGeometry(.3, .4, 2, 6), leaf = new THREE.ConeGeometry(1.8, 4.5, 7);
const brown = mat(0x6b4226), greens = [mat(0x1f6b35), mat(0x2f8a3c)], steel = mat(0x99a3ad, .8, .3);
const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff2a8 });
for (let i = 0; i < 25; i++) for (const s of [-1, 1]) {
  const t = new THREE.Group();
  mesh(trunk, brown, 0, 1, 0, t); mesh(leaf, greens[i % 2], 0, 4, 0, t);
  t.position.set(s * (12 + Math.random() * 14), 0, -i * 10 + 20);
  scene.add(t); scenery.push(t);
  if (i % 3 === 0) {
    const p = new THREE.Group();
    mesh(box(.18, 6, .18), steel, 0, 3, 0, p);
    mesh(box(1.6, .15, .3), steel, -s * .7, 6, 0, p);
    mesh(box(.6, .15, .4), lampMat, -s * 1.3, 5.85, 0, p);
    p.position.set(s * 8.6, 0, -i * 10 + 20); scene.add(p); scenery.push(p);
  }
}

// Sports car (front faces -z)
function profile(points, width, material, parent) {
  const shape = new THREE.Shape(points.map(p => new THREE.Vector2(p[0], p[1])));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2 });
  geo.translate(0, 0, -width / 2); geo.rotateY(Math.PI / 2);
  return mesh(geo, material, 0, 0, 0, parent);
}
const glass = mat(0x0b1a2e, .9, .1), black = mat(0x111111, .2, .8), chrome = mat(0xdddddd, 1, .2);
const tyre = new THREE.CylinderGeometry(.5, .5, .42, 18), hub = new THREE.CylinderGeometry(.27, .27, .45, 8);
function makeCar(color) {
  const car = new THREE.Group(), paint = mat(color, .6, .25);
  profile([[-2.1,.35],[2.15,.35],[2.25,.65],[1,.95],[-1.5,1.05],[-2.1,1]], 1.9, paint, car);
  profile([[-1.3,1],[.8,.95],[.1,1.52],[-.7,1.52]], 1.5, glass, car);
  mesh(box(1.4, .08, .8), paint, 0, 1.6, .3, car);
  mesh(box(2, .1, .45), paint, 0, 1.4, 1.95, car);
  for (const x of [-.7, .7]) {
    mesh(box(.1, .35, .15), black, x, 1.2, 1.95, car);
    mesh(box(.45, .14, .1), new THREE.MeshBasicMaterial({ color: 0xffffdd }), x, .65, -2.27, car);
    mesh(box(.5, .14, .1), new THREE.MeshBasicMaterial({ color: 0xff2020 }), x, .8, 2.2, car);
  }
  car.wheels = [];
  for (const x of [-1, 1]) for (const z of [-1.4, 1.35]) {
    const w = new THREE.Group();
    mesh(tyre, black, 0, 0, 0, w).rotation.z = Math.PI / 2;
    mesh(hub, chrome, 0, 0, 0, w).rotation.z = Math.PI / 2;
    w.position.set(x, .5, z); car.add(w); car.wheels.push(w);
  }
  scene.add(car); return car;
}
const player = makeCar(0xe8332a);

// Audio
let ac, engineOsc, engineGain, musicGain, musicOn = true, step = 0;
function tone(freq, dur, type, vol, out) {
  const o = ac.createOscillator(), v = ac.createGain();
  o.type = type; o.frequency.value = freq;
  v.gain.setValueAtTime(vol, ac.currentTime);
  v.gain.exponentialRampToValueAtTime(.001, ac.currentTime + dur);
  o.connect(v).connect(out); o.start(); o.stop(ac.currentTime + dur);
}
function initAudio() {
  if (ac) { ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  musicGain = ac.createGain(); musicGain.connect(ac.destination);
  engineOsc = ac.createOscillator(); engineOsc.type = 'sawtooth';
  engineGain = ac.createGain(); engineGain.gain.value = 0;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
  engineOsc.connect(f).connect(engineGain).connect(ac.destination); engineOsc.start();
  const bass = [55, 55, 65.4, 55, 73.4, 73.4, 49, 49], lead = [440, 523, 659, 523, 587, 698, 494, 392];
  setInterval(() => {
    if (ac.state !== 'running' || !musicOn || state !== 'play') return;
    tone(bass[(step >> 2) % 8], .18, 'triangle', .22, musicGain);
    if (step % 2 === 0) tone(lead[(step >> 1) % 8], .15, 'square', .03, musicGain);
    if (step % 4 === 0) tone(110, .1, 'sine', .3, musicGain);
    step++;
  }, 160);
}

// Game state
const TOP = [0, 60, 100, 140, 190, 240], LANES = [-5.25, -1.75, 1.75, 5.25];
const keys = {};
let state = 'menu', enemies = [], speed = 0, gear = 1, engine = false, score = 0, level = 1, toastT = 0, best = 0;
try { best = +localStorage.getItem('redlineBest') || 0; } catch (e) {}
$('best').textContent = best;

function toast(text) { $('toast').textContent = text; toastT = 2; }
function sky() {
  const color = [0x87c8ff, 0xf5a067, 0x0b1533, 0x9aa7b5][Math.floor((level - 1) / 2) % 4];
  scene.background.setHex(color); scene.fog.color.setHex(color);
  hemi.intensity = color === 0x0b1533 ? .45 : .8;
  sun.intensity = color === 0x0b1533 ? .3 : .9;
}
function setEngine(on) {
  engine = on;
  $('engine').textContent = on ? 'Stop engine (Enter)' : 'Start engine (Enter)';
}
function start() {
  initAudio();
  enemies.forEach(e => scene.remove(e)); enemies = [];
  speed = score = 0; gear = level = 1; setEngine(false);
  player.position.set(1.75, 0, 0); player.rotation.set(0, 0, 0);
  $('menu').classList.add('hidden'); $('over').classList.add('hidden');
  $('pause').textContent = 'Pause';
  state = 'play'; sky(); toast('Start your engine');
}
function end(win) {
  state = 'over';
  const s = Math.floor(score);
  if (s > best) { best = s; try { localStorage.setItem('redlineBest', s); } catch (e) {} }
  $('best').textContent = best;
  $('overTitle').textContent = win ? 'You win' : 'Game over';
  $('result').textContent = `Score ${s}, level ${level}, best ${best}`;
  $('over').classList.remove('hidden');
  if (ac) { engineGain.gain.value = 0; if (!win) tone(70, .8, 'sawtooth', .5, ac.destination); }
}
function togglePause() {
  if (state !== 'play' && state !== 'pause') return;
  state = state === 'play' ? 'pause' : 'play';
  $('pause').textContent = state === 'pause' ? 'Resume' : 'Pause';
  toast(state === 'pause' ? 'Paused' : 'Go');
  if (engineGain) engineGain.gain.value = 0;
}
function action(a) {
  if (a === 'pause') return togglePause();
  if (a === 'music') {
    musicOn = !musicOn; $('music').textContent = musicOn ? 'Music on' : 'Music off'; return;
  }
  if (state !== 'play') return;
  if (a === 'engine') { setEngine(!engine); toast(engine ? 'Engine on' : 'Engine off'); }
  if (a === 'up') gear = Math.min(5, gear + 1);
  if (a === 'down') gear = Math.max(1, gear - 1);
}

// Input
const map = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', Space: 'brake' };
const once = { Enter: 'engine', KeyE: 'up', KeyQ: 'down', KeyP: 'pause', KeyM: 'music' };
addEventListener('keydown', e => {
  if (state === 'menu' || state === 'over') return;
  if (map[e.code]) { e.preventDefault(); keys[map[e.code]] = true; }
  if (once[e.code]) { e.preventDefault(); if (!e.repeat) action(once[e.code]); }
});
addEventListener('keyup', e => { if (map[e.code]) keys[map[e.code]] = false; });
for (const id of ['left', 'right', 'gas', 'brake']) {
  const b = $(id), set = v => { keys[id] = v; b.classList.toggle('on', v); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); set(true); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => set(false));
  b.addEventListener('contextmenu', e => e.preventDefault());
}
for (const id of ['engine', 'up', 'down', 'pause', 'music'])
  $(id).addEventListener('click', e => { action(id); e.currentTarget.blur(); });
for (const id of ['play', 'restart']) $(id).addEventListener('click', e => { e.currentTarget.blur(); start(); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; if (state === 'play') togglePause(); });

function spawn() {
  const car = makeCar([0x2563eb, 0xffd23f, 0x7c3aed, 0x14b8a6, 0xf1f5f9, 0xf97316][Math.random() * 6 | 0]);
  car.rotation.y = Math.PI;
  const lane = Math.random() * 4 | 0;
  car.position.set(LANES[lane], 0, -220);
  car.own = 4 + level * 1.2; // same for all cars in a level, so gaps stay open
  car.target = LANES[lane];
  car.switches = level >= 3 && Math.random() < level * .06;
  if (car.switches) car.next = LANES[lane === 0 ? 1 : lane === 3 ? 2 : lane + (Math.random() < .5 ? -1 : 1)];
  enemies.push(car);
}

function update(dt) {
  const top = TOP[gear];
  if (engine && keys.gas && speed < top) {
    const tooHigh = speed < TOP[gear - 1] * .6; // high gear at low speed pulls weakly
    speed = Math.min(top, speed + (tooHigh ? 8 : 55 - gear * 6) * dt);
  } else speed = Math.max(0, speed - (speed > top ? 40 : engine ? 8 : 20) * dt);
  if (keys.brake) speed = Math.max(0, speed - 110 * dt);

  const v = speed * .25, move = v * dt;
  const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const grip = Math.min(1, speed / 40);
  player.position.x = THREE.MathUtils.clamp(player.position.x + steer * 12 * grip * dt, -5.9, 5.9);
  player.rotation.y = -steer * .12 * grip;
  player.rotation.z = steer * .03 * grip;
  player.wheels.forEach(w => w.rotation.x -= move * 2);

  roadTex.offset.y = (roadTex.offset.y + move / 20) % 1;
  scenery.forEach(o => { o.position.z += move; if (o.position.z > 25) o.position.z -= 250; });

  const gap = Math.max(34, 74 - level * 4);
  const last = enemies[enemies.length - 1];
  if (speed > 20 && (!last || last.position.z > -220 + gap)) spawn();

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.position.z += (v + e.own) * dt;
    if (e.switches && e.position.z > -130) e.target = e.next;
    if (e.position.z < -40 || Math.abs(e.position.x - e.target) < 1)
      e.position.x += THREE.MathUtils.clamp(e.target - e.position.x, -3 * dt, 3 * dt);
    e.wheels.forEach(w => w.rotation.x -= (v + e.own) * dt * 2);
    if (Math.abs(e.position.x - player.position.x) < 2 && Math.abs(e.position.z) < 4.2) return end(false);
    if (e.position.z > 20) { scene.remove(e); enemies.splice(i, 1); score += 25; }
  }

  score += move * .5;
  const next = 1 + Math.floor(score / 600);
  if (next > 10) return end(true);
  if (next > level) {
    level = next; sky();
    toast(`Level ${level}: ${level === 3 ? 'drivers change lanes' : level === 5 ? 'night drive' : 'faster traffic'}`);
  }
  if (engineOsc) {
    engineOsc.frequency.value = 40 + (speed / top) * 90 + gear * 8;
    engineGain.gain.value = engine ? .08 : 0;
  }
}

let prev = performance.now();
function loop(now) {
  const dt = Math.min((now - prev) / 1000, .05); prev = now;
  if (state === 'play') update(dt);
  if (state !== 'pause' && toastT > 0 && (toastT -= dt) <= 0) $('toast').textContent = '';
  if (musicGain) musicGain.gain.value = musicOn && state === 'play' ? 1 : 0;
  $('score').textContent = Math.floor(score);
  $('level').textContent = level;
  $('speed').textContent = Math.round(speed);
  $('gear').textContent = gear;
  camera.position.set(player.position.x * .6, 5.2, 10);
  camera.lookAt(player.position.x * .8, 1, -10);
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();