import * as THREE from 'three';
import { GUIA, DISTRITOS, PROJETOS, PERFIL } from './content.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Rota pelas ruas em cruz (x=0 e z=0) para a moto não atravessar prédios.
function roadPoint([x, z]) { return Math.abs(x) < Math.abs(z) ? [0, z] : [x, 0]; }
export function route(from, to) {
  const a = roadPoint(from), b = roadPoint(to);
  const pts = [a];
  const sameAxis = (a[0] === 0 && b[0] === 0) || (a[1] === 0 && b[1] === 0);
  if (!sameAxis) pts.push([0, 0]);
  pts.push(b, to);
  return pts;
}

export class Guide {
  constructor(app) {
    this.app = app; this.on = false; this.i = 0; this.sub = 0; this.arrived = false;
    this.steps = GUIA.flatMap((g, gi) => g.projetos
      ? g.projetos.map((pid, k) => ({ ...g, gi, proj: PROJETOS.find(p => p.id === pid), pit: PROJETOS.findIndex(p => p.id === pid), first: k === 0 }))
      : [{ ...g, gi, first: true }]);
    $('guide-steps').innerHTML = GUIA.map((g, i) => `<div data-i="${i}"><i></i><span>${String(i + 1).padStart(2, '0')} ${esc(g.titulo.toUpperCase())}</span></div>`).join('');
  }

  start() {
    this.on = true; this.i = 0;
    $('guide').hidden = false;
    this.app.setGuideMode(true);
    this.go(0);
  }
  stop() {
    this.on = false; $('guide').hidden = true; $('guide-card').hidden = true;
    this.app.vehicle.stop(); this.app.setGuideMode(false);
  }
  next() { if (this.i < this.steps.length - 1) this.go(this.i + 1); else this.finish(); }
  prev() { if (this.i > 0) this.go(this.i - 1); }

  go(i) {
    this.i = i; const s = this.steps[i];
    const d = DISTRITOS.find(x => x.id === s.distrito);
    this.arrived = false;
    $('guide-card').hidden = true;
    $('guide-caption').textContent = s.first ? s.fala : `Box P${s.pit + 1}: ${s.proj.titulo}.`;
    [...$('guide-steps').children].forEach((el, k) => { el.className = k < s.gi ? 'done' : k === s.gi ? 'now' : ''; });
    const v = this.app.vehicle;
    const here = [v.pos.x, v.pos.z];
    const near = Math.hypot(here[0] - d.porta[0], here[1] - d.porta[1]) < 8;
    if (near) { this.arrive(); return; }
    const pts = route(here, d.porta);
    const drive = k => {
      if (!this.on || this.i !== i) return;
      if (k >= pts.length) { this.arrive(); return; }
      v.goTo(pts[k][0], pts[k][1], () => drive(k + 1), k === pts.length - 1 ? 2.5 : 5);
    };
    drive(0);
  }

  arrive() {
    const s = this.steps[this.i];
    this.arrived = true;
    const anchors = this.app.world.anchors;
    this.anchor = s.proj ? anchors.boxPits[s.pit] : anchors[s.distrito];
    this.app.focusOn(this.anchor);
    const last = this.i === this.steps.length - 1;
    const nav = `<div class="nav-row"><button class="btn ghost" data-act="guia-prev" ${this.i === 0 ? 'disabled' : ''}>← ANTERIOR</button>
      ${s.proj ? '' : `<button class="btn ghost" data-open="${s.distrito}">VER TUDO</button>`}
      <button class="btn amb" data-act="guia-next">${last ? 'TERMINAR' : 'PRÓXIMA →'}</button></div>`;
    let html;
    if (s.proj) {
      const p = s.proj;
      html = `<div class="head-row"><span class="tag amb">PROJETO ${s.pit + 1} DE 3</span><span class="mono">BOX P${s.pit + 1}</span></div>
        <h2>${esc(p.titulo)}</h2>
        <div class="sec"><small>O DESAFIO</small><p>${esc(p.desafio)}</p></div>
        <div class="sec"><small>COMO FIZ</small><p>${esc(p.como)}</p></div>
        <div class="sec"><small>RESULTADO</small><p>${esc(p.resultado)}</p></div>
        <div class="chips">${p.tags.map(t => `<span class="chip">${esc(t)}</span>`).join('')}</div>
        ${p.url ? `<a class="btn ghost" href="${p.url}" target="_blank" rel="noopener">VER NO GITHUB</a>` : ''}`;
    } else {
      html = `<div class="head-row"><span class="tag amb">PARADA ${s.gi + 1} DE ${GUIA.length}</span></div>
        <h2>${esc(s.titulo)}</h2><p>${esc(s.texto)}</p>
        ${last ? `<div class="row"><a class="btn red" href="${PERFIL.cv}" download>BAIXAR CV</a><a class="btn ghost" href="${PERFIL.linkedin}" target="_blank" rel="noopener">LINKEDIN</a><a class="btn ghost" href="${PERFIL.github}" target="_blank" rel="noopener">GITHUB</a></div>` : ''}`;
    }
    const card = $('guide-card');
    card.innerHTML = html + nav; card.hidden = false;
  }

  finish() {
    this.stop();
    this.app.toast('FIM DO TOUR', 'Agora a cidade é sua: pilote livremente ou baixe o currículo no topo.');
  }

  // Linha pontilhada do card até o ponto 3D
  update(camera) {
    const line = $('gp-line'), dot = $('gp-dot');
    const card = $('guide-card');
    if (!this.on || !this.arrived || card.hidden || !this.anchor) { line.style.display = dot.style.display = 'none'; return; }
    const p = this.anchor.clone().project(camera);
    if (p.z > 1) { line.style.display = dot.style.display = 'none'; return; }
    const x = (p.x + 1) / 2 * innerWidth, y = (1 - p.y) / 2 * innerHeight;
    const r = card.getBoundingClientRect();
    const cx = x < r.left ? r.left : x > r.right ? r.right : r.left, cy = Math.min(Math.max(y, r.top + 20), r.bottom - 20);
    line.style.display = dot.style.display = '';
    line.setAttribute('x1', cx); line.setAttribute('y1', cy); line.setAttribute('x2', x); line.setAttribute('y2', y);
    dot.setAttribute('cx', x); dot.setAttribute('cy', y);
  }
}
