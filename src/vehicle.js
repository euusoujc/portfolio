import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { ILHA } from './world.js';

// Ajustes por modelo: rotY gira o modelo para a frente apontar para +z; len é o comprimento final.
const AJUSTE = {
  h2: { rotY: Math.PI / 2, len: 7 },
  akira: { rotY: Math.PI / 2, len: 8 },
  f1: { rotY: 0, len: 10 },
  dragao: { rotY: 0, len: 22, voa: 9 },
  goku: { rotY: 0, len: 6, voa: 3.5 },
};

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const cache = {};

export function loadModel(url, manager) {
  if (!cache[url]) {
    const l = manager ? new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder) : loader;
    cache[url] = l.loadAsync(url).then(g => { g.scene.userData.anims = g.animations; return g.scene; });
  }
  return cache[url];
}

export function normalize(model, id) {
  const a = AJUSTE[id] || { rotY: 0, len: 7 };
  const inner = skClone(model);
  (a.remover || []).forEach(n => inner.getObjectByName(n)?.removeFromParent());
  inner.rotation.y = a.rotY;
  const holder = new THREE.Group(); holder.add(inner);
  holder.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(holder);
  const size = box.getSize(new THREE.Vector3());
  const s = a.len / Math.max(size.z, size.x * 0.6);
  holder.scale.setScalar(s);
  holder.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(holder);
  const c = b2.getCenter(new THREE.Vector3());
  holder.position.set(-c.x, -b2.min.y, -c.z);
  const out = new THREE.Group(); out.add(holder);
  out.userData.inner = inner; out.userData.anims = model.userData.anims || [];
  inner.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; if (o.isSkinnedMesh) o.frustumCulled = false; } });
  return out;
}

export class Vehicle {
  constructor(scene, colliders) {
    this.scene = scene; this.colliders = colliders;
    this.root = new THREE.Group(); scene.add(this.root);
    this.tilt = new THREE.Group(); this.root.add(this.tilt);
    this.pos = new THREE.Vector3(-58, 0, -30);
    this.heading = Math.PI; this.speed = 0; this.steerAmt = 0;
    this.target = null; this.voa = 0; this.id = null;
    // luz do farol e brilho traseiro
    this.head = new THREE.SpotLight(0xfff3d1, 80, 40, 0.5, 0.6, 1.4);
    this.head.position.set(0, 1.4, 2); this.head.target.position.set(0, 0, 14);
    this.root.add(this.head, this.head.target);
    // rastro de luz
    this.trailN = 46; this.trail = [];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(this.trailN * 2 * 3), 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(this.trailN * 2 * 3), 3));
    const idx = [];
    for (let i = 0; i < this.trailN - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    geo.setIndex(idx);
    this.trailMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.trailMesh = new THREE.Mesh(geo, this.trailMat); this.trailMesh.frustumCulled = false;
    scene.add(this.trailMesh);
    this.trailColor = new THREE.Color(0x4be36a);
  }

  async setModel(def) {
    const model = await loadModel(def.modelo);
    const m = normalize(model, def.id);
    this.tilt.clear(); this.tilt.add(m);
    // modelos com animação (ex.: dragão negro) tocam em loop
    this.mixer = null;
    if (m.userData.anims.length) {
      this.mixer = new THREE.AnimationMixer(m.userData.inner);
      m.userData.anims.forEach(c => this.mixer.clipAction(c).play());
    }
    this.id = def.id; this.voa = (AJUSTE[def.id] || {}).voa || 0;
    this.trailColor.set(def.trilha);
    this.trail = [];
  }

  goTo(x, z, onArrive, radius = 2.5) { this.target = { x, z, onArrive, radius }; }
  stop() { this.target = null; }

  update(dt, input, t) {
    if (this.mixer) this.mixer.update(dt);
    let throttle = 0, steer = 0;
    const manual = input.fwd || input.back || input.left || input.right;
    if (manual) this.target = null;
    if (this.target) {
      const dx = this.target.x - this.pos.x, dz = this.target.z - this.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < this.target.radius) {
        const cb = this.target.onArrive; this.target = null; this.speed *= 0.3; if (cb) cb();
      } else {
        let diff = Math.atan2(dx, dz) - this.heading;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        steer = THREE.MathUtils.clamp(diff * 2.2, -1, 1);
        throttle = Math.abs(diff) > 1.6 ? 0.25 : Math.min(1, dist / 16 + 0.25);
      }
    } else {
      throttle = (input.fwd ? 1 : 0) - (input.back ? 0.7 : 0);
      steer = (input.left ? 1 : 0) - (input.right ? 1 : 0);
    }
    const max = input.turbo ? 52 : 32;
    if (throttle !== 0) this.speed += throttle * 38 * dt;
    else this.speed *= Math.pow(0.18, dt);
    this.speed = THREE.MathUtils.clamp(this.speed, -12, max);
    if (!input.turbo && this.speed > 32) this.speed -= 30 * dt;
    const grip = THREE.MathUtils.clamp(Math.abs(this.speed) / 10, 0, 1) * Math.sign(this.speed || 1);
    this.steerAmt = THREE.MathUtils.lerp(this.steerAmt, steer, 1 - Math.pow(0.001, dt));
    this.heading += this.steerAmt * 2.4 * grip * dt;

    const nx = this.pos.x + Math.sin(this.heading) * this.speed * dt;
    const nz = this.pos.z + Math.cos(this.heading) * this.speed * dt;
    this.pos.x = nx; this.pos.z = nz;
    if (!this.voa && !this.ghost) this.collide();
    const lim = ILHA - 3;
    if (Math.abs(this.pos.x) > lim || Math.abs(this.pos.z) > lim) {
      this.pos.x = THREE.MathUtils.clamp(this.pos.x, -lim, lim); this.pos.z = THREE.MathUtils.clamp(this.pos.z, -lim, lim); this.speed *= 0.5;
    }
    this.pos.y = this.voa ? this.voa + Math.sin(t * 1.6) * 0.8 : 0;
    this.root.position.copy(this.pos);
    this.root.rotation.y = this.heading;
    const lean = this.id === 'f1' ? 0 : -this.steerAmt * THREE.MathUtils.clamp(this.speed / 32, -1, 1) * 0.42;
    this.tilt.rotation.z = THREE.MathUtils.lerp(this.tilt.rotation.z, lean, 1 - Math.pow(0.002, dt));
    this.updateTrail(input.turbo);
  }

  collide() {
    const r = 1.6;
    for (const [a, b, c, d] of this.colliders) {
      if (this.pos.x > a - r && this.pos.x < c + r && this.pos.z > b - r && this.pos.z < d + r) {
        const pl = this.pos.x - (a - r), pr = (c + r) - this.pos.x, pt = this.pos.z - (b - r), pb = (d + r) - this.pos.z;
        const m = Math.min(pl, pr, pt, pb);
        if (m === pl) this.pos.x = a - r; else if (m === pr) this.pos.x = c + r; else if (m === pt) this.pos.z = b - r; else this.pos.z = d + r;
        this.speed *= 0.35;
      }
    }
  }

  updateTrail(turbo) {
    const back = new THREE.Vector3(-Math.sin(this.heading) * 2.6, this.voa ? this.pos.y + 1 : 0.5, -Math.cos(this.heading) * 2.6).add(new THREE.Vector3(this.pos.x, 0, this.pos.z));
    if (Math.abs(this.speed) > 3) this.trail.unshift(back); else if (this.trail.length) this.trail.pop();
    if (this.trail.length > this.trailN) this.trail.length = this.trailN;
    const pos = this.trailMesh.geometry.attributes.position, col = this.trailMesh.geometry.attributes.color;
    const w = turbo ? 0.55 : 0.32;
    for (let i = 0; i < this.trailN; i++) {
      const p = this.trail[Math.min(i, this.trail.length - 1)] || back;
      const k = this.trail.length ? 1 - i / this.trailN : 0;
      pos.setXYZ(i * 2, p.x, p.y + w, p.z); pos.setXYZ(i * 2 + 1, p.x, p.y - w * 0.4, p.z);
      const c = this.trailColor.clone().multiplyScalar(k * k * (i < this.trail.length ? 1 : 0));
      col.setXYZ(i * 2, c.r, c.g, c.b); col.setXYZ(i * 2 + 1, c.r, c.g, c.b);
    }
    pos.needsUpdate = true; col.needsUpdate = true;
  }
}
