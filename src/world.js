import * as THREE from 'three';
import { DISTRITOS } from './content.js';

export const ILHA = 110; // metade do lado da ilha
const RED = 0xff3b30, AMB = 0xffb020;

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.1, ...extra });
const glow = (color, intensity = 2.2) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: intensity });

function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// Textura de janelas acesas para os prédios
function windowTexture(color, cols, rows, density = 0.6, seed = 1) {
  const c = document.createElement('canvas'); c.width = cols * 16; c.height = rows * 24;
  const g = c.getContext('2d');
  g.fillStyle = '#121630'; g.fillRect(0, 0, c.width, c.height);
  let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    g.fillStyle = rnd() < density ? color : '#1B2042';
    g.fillRect(x * 16 + 4, y * 24 + 6, 8, 12);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function tower(w, h, d, color, seed) {
  const tex = windowTexture(color, Math.round(w / 1.5), Math.round(h / 1.6), 0.55, seed);
  const side = new THREE.MeshStandardMaterial({ color: 0x1a2046, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.2, map: tex, roughness: 0.6 });
  const top = mat(0x232b5e);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, top, side, side]);
  m.castShadow = true; m.position.y = h / 2;
  return m;
}

function textSprite(text, { color = '#EDEFF7', bg = 'rgba(9,11,22,0.85)', border = '#FFB020', size = 64, pad = 22 } = {}) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  g.font = `700 ${size}px "Chakra Petch", sans-serif`;
  const w = Math.ceil(g.measureText(text).width) + pad * 2, h = size + pad * 1.6;
  c.width = w; c.height = h;
  g.font = `700 ${size}px "Chakra Petch", sans-serif`;
  g.fillStyle = bg; g.strokeStyle = border; g.lineWidth = 4;
  g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 14); g.fill(); g.stroke();
  g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, pad, h / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t }));
  s.scale.set(w / 34, h / 34, 1);
  return s;
}

export function buildWorld(scene) {
  const colliders = []; // caixas no plano xz: [minX, minZ, maxX, maxZ]
  const anim = [];      // funções chamadas a cada quadro
  const anchors = {};   // pontos 3D para o modo guia apontar
  const addCollider = (x, z, w, d, pad = 1.2) => colliders.push([x - w / 2 - pad, z - d / 2 - pad, x + w / 2 + pad, z + d / 2 + pad]);

  // Céu e luz
  scene.background = new THREE.Color(0x07080f);
  scene.fog = new THREE.Fog(0x07080f, 160, 420);
  scene.add(new THREE.HemisphereLight(0x5566cc, 0x0a0c18, 0.9));
  const moon = new THREE.DirectionalLight(0xaab4ff, 1.4);
  moon.position.set(-80, 140, 60); moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 10, far: 400 });
  scene.add(moon);

  // Estrelas
  const starGeo = new THREE.BufferGeometry(); const sp = [];
  for (let i = 0; i < 1500; i++) {
    const r = 380 + Math.random() * 60, th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.45;
    sp.push(r * Math.cos(th) * Math.sin(ph) * 1.0, r * Math.cos(ph) * 0.6 + 40, r * Math.sin(th) * Math.sin(ph));
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xc9d1ff, size: 1.4, sizeAttenuation: false, fog: false })));

  // Sol vermelho com faixas
  const sc = document.createElement('canvas'); sc.width = sc.height = 512; const sg = sc.getContext('2d');
  const grd = sg.createRadialGradient(256, 200, 20, 256, 256, 256); grd.addColorStop(0, '#FF6A3C'); grd.addColorStop(1, '#8E1414');
  sg.fillStyle = grd; sg.beginPath(); sg.arc(256, 256, 250, 0, Math.PI * 2); sg.fill();
  sg.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 8; i++) sg.fillRect(0, 300 + i * 26, 512, 4 + i * 2.2);
  const sunTex = new THREE.CanvasTexture(sc); sunTex.colorSpace = THREE.SRGBColorSpace;
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, fog: false, depthWrite: false }));
  sun.position.set(-260, 70, -300); sun.lookAt(0, 30, 0); scene.add(sun);

  // Ilha
  const ground = new THREE.Mesh(new THREE.BoxGeometry(ILHA * 2, 6, ILHA * 2), [mat(0x080a15), mat(0x080a15), mat(0x10142a), mat(0x10142a), mat(0x0a0d1c), mat(0x0a0d1c)]);
  ground.position.y = -3; ground.receiveShadow = true; scene.add(ground);
  const grid = new THREE.GridHelper(ILHA * 2, 22, 0x171c38, 0x171c38); grid.position.y = 0.02; scene.add(grid);
  const under = new THREE.Mesh(new THREE.CircleGeometry(170, 48), new THREE.MeshBasicMaterial({ color: 0x2b3a9c, transparent: true, opacity: 0.12, fog: false }));
  under.rotation.x = -Math.PI / 2; under.position.y = -14; scene.add(under);
  // borda neon
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(ILHA * 2, 0.1, ILHA * 2)), new THREE.LineBasicMaterial({ color: 0x2a3166 }));
  edge.position.y = 0.05; scene.add(edge);

  // Ruas em cruz
  const roadMat = mat(0x1b2148, { roughness: 0.9 });
  [[ILHA * 2, 14, 0, 0], [14, ILHA * 2, 0, 0]].forEach(([w, d]) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), roadMat); r.rotation.x = -Math.PI / 2; r.position.y = 0.04; r.receiveShadow = true; scene.add(r);
  });
  const dashMat = new THREE.MeshBasicMaterial({ color: 0x5a66b8 });
  for (let t = -ILHA + 4; t < ILHA; t += 8) {
    if (Math.abs(t) < 9) continue;
    const a = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.4), dashMat); a.rotation.x = -Math.PI / 2; a.position.set(t, 0.06, 0); scene.add(a);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 3.4), dashMat); b.rotation.x = -Math.PI / 2; b.position.set(0, 0.06, t); scene.add(b);
  }
  // postes de luz
  const poleGeo = new THREE.CylinderGeometry(0.15, 0.15, 6, 6), bulbGeo = new THREE.SphereGeometry(0.5, 8, 8);
  const poleMat = mat(0x39406a), bulbMat = glow(0xffd27a, 3);
  for (let t = -100; t <= 100; t += 20) {
    if (Math.abs(t) < 12) continue;
    for (const [x, z] of [[t, 9], [t, -9], [9, t], [-9, t]]) {
      const p = new THREE.Mesh(poleGeo, poleMat); p.position.set(x, 3, z); scene.add(p);
      const b = new THREE.Mesh(bulbGeo, bulbMat); b.position.set(x, 6.2, z); scene.add(b);
    }
  }

  const plat = (x, z, w, d, color = 0x151a36) => {
    const p = box(w, 0.6, d, mat(color), x, 0, z); p.castShadow = false; scene.add(p);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.6, d)), new THREE.LineBasicMaterial({ color: 0x262d58 }));
    e.position.set(x, 0.3, z); scene.add(e);
  };
  const D = Object.fromEntries(DISTRITOS.map(d => [d.id, d]));

  // 01 Garagem
  {
    const [x, z] = D.garagem.pos;
    plat(x, z, 34, 30);
    scene.add(box(22, 11, 16, mat(0x1d2448), x, 0.6, z - 2)); addCollider(x, z - 2, 22, 16);
    const door = box(14, 8, 0.4, glow(RED, 0.6), x, 0.6, z + 6.2); door.castShadow = false; scene.add(door);
    for (let i = 0; i < 6; i++) { const s = box(14, 0.2, 0.5, glow(0xff5a4e, 1.8), x, 1.4 + i * 1.3, z + 6.3); scene.add(s); }
    const strip = box(16, 0.4, 0.6, glow(RED, 4), x, 0.6, z + 6.6); scene.add(strip);
    const l = new THREE.PointLight(RED, 60, 40, 1.6); l.position.set(x, 6, z + 12); scene.add(l);
    anchors.garagem = new THREE.Vector3(x, 10, z + 6);
  }
  // 02 Torres
  {
    const [x, z] = D.torres.pos;
    plat(x, z, 40, 34);
    const porto = tower(12, 26, 12, '#FFB020', 3); porto.position.x = x - 10; porto.position.z = z + 4; porto.position.y += 0.6; scene.add(porto); addCollider(x - 10, z + 4, 12, 12);
    const bv = tower(15, 44, 15, '#FF3B30', 7); bv.position.x = x + 9; bv.position.z = z - 4; bv.position.y += 0.6; scene.add(bv); addCollider(x + 9, z - 4, 15, 15);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 10, 6), mat(0x8a93c4)); ant.position.set(x + 9, 50, z - 4); scene.add(ant);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 10), glow(RED, 5)); tip.position.set(x + 9, 55.5, z - 4); scene.add(tip);
    anim.push(t => { tip.material.emissiveIntensity = 2 + Math.sin(t * 4) * 2; });
    const sPorto = textSprite('PORTO', { border: '#FFB020' }); sPorto.position.set(x - 10, 30, z + 4); scene.add(sPorto);
    const sBv = textSprite('banco BV', { border: '#FF3B30' }); sBv.position.set(x + 9, 48, z - 4); scene.add(sBv);
    anchors.torres = new THREE.Vector3(x + 9, 30, z - 4);
  }
  // 03 Dojo
  {
    const [x, z] = D.dojo.pos;
    plat(x, z, 34, 34);
    const roof = mat(0xc92a22), wall = mat(0x1e2550);
    scene.add(box(16, 6, 16, wall, x, 0.6, z)); addCollider(x, z, 16, 16);
    scene.add(box(22, 1.2, 22, roof, x, 6.6, z));
    scene.add(box(11, 5, 11, wall, x, 7.8, z));
    scene.add(box(16, 1.1, 16, roof, x, 12.8, z));
    scene.add(box(6, 3.5, 6, wall, x, 13.9, z));
    scene.add(box(10, 1, 10, roof, x, 17.4, z));
    const lamp = box(14, 2.6, 0.3, glow(AMB, 1.6), x, 1.2, z - 8.2); scene.add(lamp);
    const l = new THREE.PointLight(AMB, 50, 40, 1.6); l.position.set(x, 5, z - 14); scene.add(l);
    anchors.dojo = new THREE.Vector3(x, 14, z);
  }
  // 04 Box: pista oval + garagens de pit
  {
    const [x, z] = D.box.pos;
    plat(x, z, 44, 44, 0x131834);
    const shape = new THREE.Shape(); const hole = new THREE.Path();
    shape.absellipse(0, 0, 18, 13, 0, Math.PI * 2); hole.absellipse(0, 0, 12, 7, 0, Math.PI * 2, true); shape.holes.push(hole);
    const track = new THREE.Mesh(new THREE.ShapeGeometry(shape, 64), mat(0x2a3270, { roughness: 0.95 }));
    track.rotation.x = -Math.PI / 2; track.position.set(x, 0.65, z - 4); track.receiveShadow = true; scene.add(track);
    const curbPts = new THREE.EllipseCurve(0, 0, 15, 10).getPoints(80).map(p => new THREE.Vector3(p.x, 0, p.y));
    const curb = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(curbPts), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 1.2, gapSize: 1.6 }));
    curb.computeLineDistances(); curb.position.set(x, 0.7, z - 4); scene.add(curb);
    anchors.boxPits = [];
    for (let i = 0; i < 5; i++) {
      const gx = x - 16 + i * 8;
      scene.add(box(7, 5, 6, mat(0x1e2550), gx, 0.6, z + 17));
      const lit = i < 3;
      const d = box(5.4, 3.6, 0.3, glow(lit ? AMB : 0x3a2a10, lit ? 1.4 : 0.5), gx, 0.6, z + 13.9); scene.add(d);
      const n = textSprite('P' + (i + 1), { size: 48, border: lit ? '#FFB020' : '#39406A' }); n.position.set(gx, 8.4, z + 17); n.scale.multiplyScalar(0.6); scene.add(n);
      anchors.boxPits.push(new THREE.Vector3(gx, 3, z + 14));
    }
    addCollider(x, z + 17, 40, 6);
    anchors.box = new THREE.Vector3(x, 6, z + 10);
  }
  // 05 Arcade
  {
    const [x, z] = D.arcade.pos;
    plat(x, z, 18, 18);
    scene.add(box(12, 9, 10, mat(0x1a2042), x, 0.6, z - 1)); addCollider(x, z - 1, 12, 10);
    const sign = box(10, 2.4, 0.3, glow(AMB, 2.6), x, 7, z + 4.2); scene.add(sign);
    const sTxt = textSprite('ARCADE', { color: '#07080F', bg: '#FFB020', border: '#FFB020', size: 56 }); sTxt.position.set(x, 11.5, z + 4.5); scene.add(sTxt);
    for (let i = 0; i < 4; i++) { const c = box(1.6, 3, 1.2, glow([RED, AMB, 0x5bd48a, 0xedeff7][i], 1.2), x - 4.5 + i * 3, 0.6, z + 5.4); scene.add(c); }
    anim.push(t => { sign.material.emissiveIntensity = 2.2 + (Math.sin(t * 9) > 0.92 ? -1.8 : 0); });
    anchors.arcade = new THREE.Vector3(x, 10, z);
  }
  // 06 Rádio
  {
    const [x, z] = D.radio.pos;
    plat(x, z, 12, 12);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.4, 40, 6), mat(0x8a93c4, { metalness: 0.6 })); mast.position.set(x, 20.6, z); scene.add(mast); addCollider(x, z, 4, 4);
    const light = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 12), glow(RED, 5)); light.position.set(x, 41.5, z); scene.add(light);
    const rings = [0, 1, 2].map(i => { const r = new THREE.Mesh(new THREE.TorusGeometry(2, 0.12, 6, 40), new THREE.MeshBasicMaterial({ color: RED, transparent: true })); r.position.copy(light.position); r.rotation.x = Math.PI / 2; scene.add(r); return r; });
    anim.push(t => {
      light.material.emissiveIntensity = Math.sin(t * 3) > 0 ? 5 : 0.6;
      rings.forEach((r, i) => { const k = ((t * 0.6 + i / 3) % 1); r.scale.setScalar(1 + k * 6); r.material.opacity = 1 - k; });
    });
    anchors.radio = new THREE.Vector3(x, 30, z);
  }

  // Prédios de enchimento para a cidade parecer viva
  const fill = [[-95, -15], [-80, -95], [-30, -95], [20, -95], [95, -95], [100, -40], [-100, 30], [-95, 95], [-20, 98], [20, 98], [96, 96], [100, 50], [-40, 20], [30, -24], [24, 22]];
  fill.forEach(([x, z], i) => {
    const h = 6 + ((i * 37) % 18), w = 8 + (i % 3) * 2;
    const t = tower(w, h, w, i % 2 ? '#FFB020' : '#7FA2FF', 11 + i); t.position.x = x; t.position.z = z; scene.add(t); addCollider(x, z, w, w);
  });

  // Rótulo e zona de entrada de cada distrito
  const zones = DISTRITOS.map(d => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 4.4, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(d.cor), transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(d.porta[0], 0.12, d.porta[1]); scene.add(ring);
    const pad = new THREE.Mesh(new THREE.CircleGeometry(3.4, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(d.cor), transparent: true, opacity: 0.12 }));
    pad.rotation.x = -Math.PI / 2; pad.position.set(d.porta[0], 0.1, d.porta[1]); scene.add(pad);
    anim.push(t => { ring.scale.setScalar(1 + Math.sin(t * 3) * 0.06); });
    return { ...d, ring };
  });

  return { colliders, anim, anchors, zones, textSprite };
}
