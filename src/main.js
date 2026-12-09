import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildWorld, ILHA } from './world.js';
import { Vehicle, loadModel, normalize } from './vehicle.js';
import { Guide } from './guide.js';
import { PAINEIS, page2d } from './ui.js';
import { DISTRITOS, VEICULOS, FATOS_ESFERAS } from './content.js';

const $ = id => document.getElementById(id);
const KEY = 'jc-portfolio-v1';

// ---------- Estado salvo ----------
const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
const state = {
  vehicle: saved.vehicle || 'h2',
  found: saved.found || [],
  best: saved.best || null,
  available: { h2: true, akira: true, dragao: true, goku: true, f1: false },
  get orbs() { return this.found.length; },
};
const save = () => localStorage.setItem(KEY, JSON.stringify({ vehicle: state.vehicle, found: state.found, best: state.best }));

// ---------- Cena ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.5, 900);
camera.position.set(-30, 60, 40);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
const world = buildWorld(scene);
const vehicle = new Vehicle(scene, world.colliders);

// ---------- Esferas ----------
const ORB_POS = [[-80, -20], [20, -50], [75, -15], [-20, 60], [40, 88], [-95, 70], [100, -75]];
const orbGeo = new THREE.SphereGeometry(1.1, 24, 16);
const orbs = ORB_POS.map(([x, z], i) => {
  const g = new THREE.Group(); g.position.set(x, 2.2, z);
  const m = new THREE.Mesh(orbGeo, new THREE.MeshStandardMaterial({ color: 0xffa21a, emissive: 0xff8a00, emissiveIntensity: 1.6, roughness: 0.2, metalness: 0.1 }));
  g.add(m);
  const halo = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.9, 32), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = -2.1; g.add(halo);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 30, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.18, depthWrite: false }));
  beam.position.y = 15; g.add(beam);
  g.visible = !state.found.includes(i);
  scene.add(g);
  return g;
});
function renderOrbHud() {
  $('hud-orbs').innerHTML = ORB_POS.map((_, i) => `<span class="${state.found.includes(i) ? 'on' : ''}"></span>`).join('') + `<em>${state.orbs}/7</em>`;
}

// ---------- Dragão no céu ----------
let skyDragon = null;
async function summonDragon(showWish) {
  if (!skyDragon) {
    const m = normalize(await loadModel('models/dragao.glb'), 'dragao');
    m.scale.multiplyScalar(2.6);
    skyDragon = new THREE.Group(); skyDragon.add(m); scene.add(skyDragon);
    const l = new THREE.PointLight(0x5bd48a, 400, 160, 1.4); l.position.y = 10; skyDragon.add(l);
  }
  if (showWish) { $('wish').hidden = false; scene.fog.color.set(0x07140d); scene.background.set(0x07140d); }
}

// ---------- Rótulos dos distritos ----------
const labels = DISTRITOS.map(d => {
  const el = document.createElement('button');
  el.className = 'dlabel'; el.style.setProperty('--c', d.cor); el.dataset.open = d.id;
  el.innerHTML = `<div class="box"><small>${d.num} · ${d.nome.toUpperCase()}</small><b>${d.aba}</b><span>${d.sub}</span></div><div class="stem"></div>`;
  $('labels').appendChild(el);
  const a = world.anchors[d.id];
  return { el, p: new THREE.Vector3(a.x, a.y + 4, a.z) };
});
$('nav').innerHTML = DISTRITOS.map(d => `<button data-open="${d.id}">${d.aba.split(' ')[0].toUpperCase()}</button>`).join('');

// ---------- Painel ----------
let openId = null;
function openPanel(id, scrollTo) {
  openId = id;
  $('panel-body').innerHTML = PAINEIS[id](state);
  $('panel').hidden = false;
  [...$('nav').children].forEach(b => b.classList.toggle('on', b.dataset.open === id));
  $('panel-body').scrollTop = 0;
  if (scrollTo) requestAnimationFrame(() => document.getElementById(scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  $('prompt').hidden = true;
}
function closePanel() { openId = null; $('panel').hidden = true; [...$('nav').children].forEach(b => b.classList.remove('on')); canvas.focus(); }

// Ir até um distrito (anda até a porta e abre)
function goDistrict(id, scrollTo) {
  if (guide.on) guide.stop();
  openPanel(id, scrollTo);
}

// ---------- Veículos ----------
async function selectVehicle(id, silent) {
  const def = VEICULOS.find(v => v.id === id);
  if (!def || state.orbs < def.esferas || !state.available[id]) return;
  await vehicle.setModel(def);
  state.vehicle = id; save();
  $('hud-veh-img').src = def.img; $('hud-veh-name').textContent = def.nome.replace('Kawasaki ', '');
  if (openId === 'garagem') { const st = $('panel-body').scrollTop; $('panel-body').innerHTML = PAINEIS.garagem(state); $('panel-body').scrollTop = st; }
  if (!silent) toast('VEÍCULO', `${def.nome} selecionado.`);
}

// ---------- Toast ----------
let toastT;
function toast(title, text, ms = 3800) {
  const t = $('toast'); t.innerHTML = `<b>${title}</b>${text}`; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
}

// ---------- Time attack ----------
const lap = { on: false, t0: 0, next: 0, marks: DISTRITOS.map(d => d.porta) };
function startLap() {
  if (guide.on) return;
  lap.on = true; lap.t0 = performance.now(); lap.next = 0; $('hud-lap').hidden = false;
  toast('TIME ATTACK', `Passe pelos 6 anéis na ordem, começando pela Garagem.${state.best ? ' Recorde: ' + fmt(state.best) : ''}`);
}
const fmt = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(Math.floor(ms % 1000)).padStart(3, '0')}`;

// ---------- Câmera ----------
let focus = null; // ponto que a câmera olha no modo guia
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), look = new THREE.Vector3();
const app = {
  vehicle, world, toast,
  focusOn(p) { focus = p; },
  setGuideMode(on) { focus = null; vehicle.ghost = on; document.body.classList.toggle('guiding', on); closePanel(); },
};
const guide = new Guide(app);

function updateCamera(dt) {
  const v = vehicle.pos, h = vehicle.heading;
  if (focus && !vehicle.target) {
    // enquadra veículo + ponto de interesse
    const mid = new THREE.Vector3().lerpVectors(v, focus, 0.5);
    const dir = new THREE.Vector3(v.x - focus.x, 0, v.z - focus.z).normalize();
    const dist = Math.max(42, v.distanceTo(focus) * 2) * cam.zoom;
    camPos.set(mid.x + dir.x * dist * 0.8 - dir.z * dist * 0.5, mid.y + dist * 0.55, mid.z + dir.z * dist * 0.8 + dir.x * dist * 0.5);
    look.copy(mid);
  } else {
    // câmera orbital: giro (yaw), inclinação (pitch) e zoom controlados pelo usuário
    if (!cam.dragging && Math.abs(vehicle.speed) > 6 && cam.follow) cam.yaw *= Math.pow(0.35, dt);
    const fly = vehicle.voa ? 1.35 : 1;
    const dist = 30 * fly * cam.zoom, a = h + Math.PI + cam.yaw;
    camPos.set(v.x + Math.sin(a) * Math.cos(cam.pitch) * dist, v.y + Math.sin(cam.pitch) * dist, v.z + Math.cos(a) * Math.cos(cam.pitch) * dist);
    const ahead = 8 * Math.min(cam.zoom, 1);
    look.set(v.x + Math.sin(h) * ahead, v.y + 2, v.z + Math.cos(h) * ahead);
  }
  const k = 1 - Math.pow(focus ? 0.12 : cam.dragging ? 0.000001 : 0.02, dt);
  camera.position.lerp(camPos, k);
  camLook.lerp(look, k);
  camera.lookAt(camLook);
}

// ---------- Controle da câmera: arrastar gira, roda/pinça/botões dão zoom ----------
const cam = { yaw: 0, pitch: 0.52, zoom: 1, dragging: false, follow: true };
const ZMIN = 0.35, ZMAX = 3;
function setZoom(z) { cam.zoom = THREE.MathUtils.clamp(z, ZMIN, ZMAX); }
function resetCam() { cam.yaw = 0; cam.pitch = 0.52; cam.zoom = 1; }
canvas.addEventListener('wheel', e => { e.preventDefault(); setZoom(cam.zoom * Math.exp(e.deltaY * 0.0012)); }, { passive: false });
const pointers = new Map(); let pinch0 = 0, zoom0 = 1;
canvas.addEventListener('pointerdown', e => {
  pointers.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId);
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = cam.zoom; }
});
canvas.addEventListener('pointermove', e => {
  const prev = pointers.get(e.pointerId); if (!prev) return;
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    setZoom(zoom0 * pinch0 / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])));
    cam.dragging = true; return;
  }
  if (!downAt || (!cam.dragging && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 8)) return;
  cam.dragging = true; canvas.style.cursor = 'grabbing';
  cam.yaw -= (e.clientX - prev[0]) * 0.008;
  cam.pitch = THREE.MathUtils.clamp(cam.pitch + (e.clientY - prev[1]) * 0.005, 0.08, 1.45);
});
const endPointer = e => { pointers.delete(e.pointerId); if (!pointers.size) setTimeout(() => { cam.dragging = false; canvas.style.cursor = ''; }, 0); };
canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);

// ---------- Entrada ----------
const input = { fwd: false, back: false, left: false, right: false, turbo: false };
const KEYMAP = { KeyW: 'fwd', ArrowUp: 'fwd', KeyS: 'back', ArrowDown: 'back', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'turbo', ShiftLeft: 'turbo' };
let hintHidden = false;
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  if (!$('page2d').hidden) return;
  if (guide.on) {
    if (e.code === 'ArrowRight') guide.next(); else if (e.code === 'ArrowLeft') guide.prev(); else if (e.code === 'Escape') guide.stop();
    if (KEYMAP[e.code]) e.preventDefault();
    return;
  }
  if (e.code === 'Escape') { if (!$('wish').hidden) $('wish').hidden = true; else closePanel(); return; }
  if (!$('panel').hidden) return;
  if (KEYMAP[e.code]) {
    input[KEYMAP[e.code]] = true; e.preventDefault();
    if (!hintHidden) { hintHidden = true; setTimeout(() => $('hint').style.opacity = 0, 2500); }
  }
  if ((e.code === 'KeyE' || e.code === 'Enter') && nearZone) openPanel(nearZone.id);
  if (e.code === 'KeyT') startLap();
  if (e.code === 'Equal' || e.code === 'NumpadAdd') setZoom(cam.zoom / 1.2);
  if (e.code === 'Minus' || e.code === 'NumpadSubtract') setZoom(cam.zoom * 1.2);
  if (e.code === 'KeyC') resetCam();
});
addEventListener('keyup', e => { if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false; });
addEventListener('blur', () => Object.keys(input).forEach(k => input[k] = false));

// clique/toque no chão: vai até lá
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let downAt = null;
canvas.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', e => {
  if (!downAt || cam.dragging || pointers.size || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 8 || guide.on) return;
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const p = new THREE.Vector3();
  if (ray.ray.intersectPlane(groundPlane, p) && Math.abs(p.x) < ILHA && Math.abs(p.z) < ILHA) {
    vehicle.goTo(p.x, p.z);
    marker.position.set(p.x, 0.15, p.z); marker.visible = true;
  }
});
const marker = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.6, 32), new THREE.MeshBasicMaterial({ color: 0xffb020, side: THREE.DoubleSide }));
marker.rotation.x = -Math.PI / 2; marker.visible = false; scene.add(marker);

// Cliques nos botões (delegação)
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act],[data-open],[data-veh]');
  if (!t) return;
  if (t.dataset.open) { e.preventDefault(); goDistrict(t.dataset.open, t.dataset.scroll); return; }
  if (t.dataset.veh) { selectVehicle(t.dataset.veh); return; }
  const a = t.dataset.act;
  if (a === 'home') { e.preventDefault(); closePanel(); }
  else if (a === 'fechar') closePanel();
  else if (a === 'zoom-in') setZoom(cam.zoom / 1.25);
  else if (a === 'zoom-out') setZoom(cam.zoom * 1.25);
  else if (a === 'cam-reset') resetCam();
  else if (a === 'guia') { hideIntro(); guide.start(); }
  else if (a === 'guia-sair') guide.stop();
  else if (a === 'guia-next') guide.next();
  else if (a === 'guia-prev') guide.prev();
  else if (a === 'explorar') hideIntro();
  else if (a === 'modo2d') show2d(true);
  else if (a === 'modo3d') show2d(false);
  else if (a === 'wish-fechar') { $('wish').hidden = true; selectVehicle('dragao'); }
});

function hideIntro() { $('intro').classList.add('out'); setTimeout(() => $('intro').hidden = true, 600); canvas.focus(); }
let running = true;
function show2d(on) {
  hideIntro(); if (guide.on) guide.stop();
  $('page2d').hidden = !on;
  if (on) { $('page2d').innerHTML = page2d(state); $('page2d').scrollTop = 0; }
  running = !on; if (running) requestAnimationFrame(loop);
  history.replaceState(null, '', on ? '#2d' : location.pathname);
}

// ---------- Minimapa ----------
const mm = $('minimap').getContext('2d');
function drawMinimap() {
  const W = 168, s = W / (ILHA * 2.1), cx = W / 2;
  const P = (x, z) => [cx + x * s, cx + z * s];
  mm.clearRect(0, 0, W, W);
  mm.fillStyle = '#10142A'; mm.fillRect(cx - ILHA * s, cx - ILHA * s, ILHA * 2 * s, ILHA * 2 * s);
  mm.fillStyle = '#232B5E'; mm.fillRect(cx - ILHA * s, cx - 7 * s, ILHA * 2 * s, 14 * s); mm.fillRect(cx - 7 * s, cx - ILHA * s, 14 * s, ILHA * 2 * s);
  DISTRITOS.forEach(d => { const [x, y] = P(...d.pos); mm.fillStyle = d.cor; mm.globalAlpha = .85; mm.fillRect(x - 5, y - 5, 10, 10); });
  mm.globalAlpha = 1;
  orbs.forEach(o => { if (!o.visible) return; const [x, y] = P(o.position.x, o.position.z); mm.fillStyle = '#FFB020'; mm.beginPath(); mm.arc(x, y, 2, 0, 7); mm.fill(); });
  if (lap.on) { const [x, y] = P(...lap.marks[lap.next]); mm.strokeStyle = '#fff'; mm.beginPath(); mm.arc(x, y, 6, 0, 7); mm.stroke(); }
  const [vx, vy] = P(vehicle.pos.x, vehicle.pos.z);
  mm.save(); mm.translate(vx, vy); mm.rotate(-vehicle.heading + Math.PI);
  mm.fillStyle = '#EDEFF7'; mm.beginPath(); mm.moveTo(0, -6); mm.lineTo(4, 4); mm.lineTo(-4, 4); mm.fill(); mm.restore();
}

// ---------- Laço principal ----------
let nearZone = null, last = performance.now(), mmT = 0;
const clock0 = performance.now();
function loop(now) {
  if (!running) return;
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  const t = (now - clock0) / 1000;
  const blocked = !$('panel').hidden;
  vehicle.update(dt, blocked ? {} : input, t);
  world.anim.forEach(f => f(t));
  if (marker.visible) { marker.scale.setScalar(1 + Math.sin(t * 8) * 0.1); if (!vehicle.target) marker.visible = false; }

  // esferas
  orbs.forEach((o, i) => {
    if (!o.visible) return;
    o.children[0].position.y = Math.sin(t * 2 + i) * 0.4;
    o.rotation.y = t;
    if (!guide.on && Math.hypot(vehicle.pos.x - o.position.x, vehicle.pos.z - o.position.z) < (vehicle.voa ? 6 : 3.6)) collectOrb(i);
  });
  if (skyDragon) {
    const a = t * 0.12;
    skyDragon.position.set(Math.cos(a) * 70, 70 + Math.sin(t * 0.7) * 4, Math.sin(a) * 70);
    skyDragon.rotation.y = -a;
  }

  // zonas de entrada
  if (!guide.on) {
    nearZone = world.zones.find(z => Math.hypot(vehicle.pos.x - z.porta[0], vehicle.pos.z - z.porta[1]) < 6) || null;
    const pr = $('prompt');
    if (nearZone && $('panel').hidden) {
      const txt = `E · ENTRAR: ${nearZone.aba.toUpperCase()}`;
      if (pr.hidden || pr.textContent !== txt) { pr.textContent = txt; pr.dataset.open = nearZone.id; pr.hidden = false; }
    } else if (!pr.hidden) pr.hidden = true;
  }

  // volta cronometrada
  if (lap.on) {
    const el = now - lap.t0; $('hud-lap-time').textContent = fmt(el);
    const m = lap.marks[lap.next];
    if (Math.hypot(vehicle.pos.x - m[0], vehicle.pos.z - m[1]) < 6) {
      lap.next++;
      if (lap.next >= lap.marks.length) {
        lap.on = false;
        const rec = !state.best || el < state.best; if (rec) { state.best = el; save(); }
        toast(rec ? 'NOVO RECORDE' : 'VOLTA COMPLETA', `Tempo: ${fmt(el)}${rec ? '' : ' · recorde ' + fmt(state.best)}`, 5000);
        setTimeout(() => $('hud-lap').hidden = true, 5000);
      } else toast('SETOR ' + lap.next, `Próximo: ${DISTRITOS[lap.next].nome}`, 1500);
    }
  }

  updateCamera(dt);

  // rótulos
  for (const l of labels) {
    const p = l.p.clone().project(camera);
    const vis = p.z < 1 && Math.abs(p.x) < 1.2 && Math.abs(p.y) < 1.2 && camera.position.distanceTo(l.p) < 230;
    l.el.style.display = vis ? '' : 'none';
    if (vis) l.el.style.transform = `translate(${(p.x + 1) / 2 * innerWidth}px, ${(1 - p.y) / 2 * innerHeight}px) translate(-50%,-100%)`;
  }
  guide.update(camera);
  $('hud-speed').textContent = String(Math.round(Math.abs(vehicle.speed) * 6)).padStart(3, '0');
  if ((mmT += dt) > 0.05) { mmT = 0; drawMinimap(); }
  renderer.render(scene, camera);
}

function collectOrb(i) {
  state.found.push(i); save(); orbs[i].visible = false; renderOrbHud();
  const n = state.orbs;
  toast(`ESFERA ${n}/7`, FATOS_ESFERAS[i]);
  if (n === 3) setTimeout(() => toast('VEÍCULO LIBERADO', 'A moto vermelha de Akira está na Garagem.', 5000), 4000);
  if (n === 7) setTimeout(() => summonDragon(true), 1500);
}

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
});

// ---------- Início ----------
async function boot() {
  const fill = $('load-fill'), txt = $('load-txt');
  const step = (p, s) => { fill.style.transform = `scaleX(${p / 100})`; txt.textContent = s; };
  step(15, 'Montando a cidade…');
  // O Ferrari só aparece se o arquivo existir
  try { const r = await fetch('models/f1.glb', { method: 'HEAD' }); state.available.f1 = r.ok && !(r.headers.get('content-type') || '').includes('html'); } catch {}
  if (!state.available[state.vehicle] || state.orbs < (VEICULOS.find(v => v.id === state.vehicle)?.esferas ?? 0)) state.vehicle = 'h2';
  step(40, 'Abastecendo o veículo…');
  await selectVehicle(state.vehicle, true);
  renderOrbHud();
  step(80, 'Acendendo as luzes…');
  camera.position.set(vehicle.pos.x - 20, 30, vehicle.pos.z - 40);
  camLook.copy(vehicle.pos);
  requestAnimationFrame(loop);
  if (state.orbs >= 7) summonDragon(false);
  step(100, 'Pronto.');
  $('intro-actions').hidden = false;
  txt.textContent = 'Dica: WASD ou setas para pilotar, ou clique no chão. T começa uma volta cronometrada.';
  // pré-carrega os outros modelos em segundo plano
  VEICULOS.forEach(v => { if (state.available[v.id]) loadModel(v.modelo).catch(() => {}); });
  if (location.hash === '#2d') show2d(true);
}
boot().catch(err => { console.error(err); $('load-txt').textContent = 'Não deu para carregar o 3D neste aparelho. Abrindo a versão 2D…'; setTimeout(() => show2d(true), 1500); });

// WebGL indisponível ou usuário prefere menos movimento: oferece o 2D
if (matchMedia('(prefers-reduced-motion: reduce)').matches) $('load-txt').textContent += ' (Prefere menos movimento? A versão 2D está logo abaixo.)';

if (import.meta.env.DEV) window.__dbg = { THREE, vehicle, camera, scene, world, state, guide, selectVehicle, cam };
