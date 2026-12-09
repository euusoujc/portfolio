import { PERFIL, EXPERIENCIA, DESTAQUES, FORMACAO, CERTIFICADOS, SKILLS, TREINO, EM_TREINO, PROJETOS, PAIXOES, VEICULOS } from './content.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const chips = (xs, cls = '') => `<div class="chips">${xs.map(x => `<span class="chip ${cls}">${esc(x)}</span>`).join('')}</div>`;
const cvBtn = (label = 'BAIXAR CURRÍCULO (PDF)') => `<a class="btn red" href="${PERFIL.cv}" download><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M6 11l6 6 6-6M4 21h16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>${label}</a>`;
const ext = (href, label) => `<a class="btn ghost" href="${href}" target="_blank" rel="noopener">${label}</a>`;

// Porcentagem do curso pelo tempo decorrido
function pctCurso([ai, mi], [af, mf]) {
  const now = new Date(); const t = now.getFullYear() + now.getMonth() / 12;
  const a = ai + (mi - 1) / 12, b = af + (mf - 1) / 12;
  return Math.max(0, Math.min(100, Math.round((t - a) / (b - a) * 100)));
}

export function garagem(state) {
  const veh = VEICULOS.map(v => {
    const locked = state.orbs < v.esferas;
    const missing = v.opcional && !state.available[v.id];
    const on = state.vehicle === v.id;
    return `<button class="veh-card ${on ? 'on' : ''} ${locked ? 'locked' : ''}" data-veh="${v.id}" ${missing ? 'disabled' : ''} aria-pressed="${on}">
      <img src="${v.img}" alt="${esc(v.nome)}" loading="lazy">
      <b>${esc(v.nome)}</b>
      <small>${missing ? 'EM BREVE · FALTA O ARQUIVO .GLB' : locked ? `BLOQUEADO · ${v.esferas} ESFERAS` : on ? 'SELECIONADO' : esc(v.tag)}</small>
    </button>`;
  }).join('');
  const cur = VEICULOS.find(v => v.id === state.vehicle);
  const stat = (l, v, c) => `<div class="stat"><span class="mono">${l}</span><div class="bar"><div style="width:${v}%;background:${c}"></div></div></div>`;
  return `
  <span class="p-kicker">DISTRITO 01 · GARAGEM</span>
  <div style="display:flex;gap:16px;align-items:center">
    <div class="photo-slot" style="background-image:url('img/foto.jpg')"><span>Sua foto</span></div>
    <h1 class="p-h1" id="panel-title">Oi, eu sou o Julio</h1>
  </div>
  <p class="p-lead">${esc(PERFIL.bio)}</p>
  <div class="grid2">${PERFIL.fatos.map(([k, v]) => `<div class="fact"><small>${k}</small><span>${esc(v)}</span></div>`).join('')}</div>
  <div class="card" style="gap:0"><span class="mono" style="color:var(--amb);letter-spacing:.12em;padding-bottom:6px">FICHA TÉCNICA DO PILOTO</span>
    ${PERFIL.ficha.map(([k, v]) => `<div class="spec"><span>${k}</span><span>${esc(v)}</span></div>`).join('')}</div>
  <div class="row">${cvBtn()}${ext(PERFIL.linkedin, 'LINKEDIN')}${ext(PERFIL.github, 'GITHUB')}</div>
  <span class="p-kicker" id="veiculos" style="margin-top:12px">ESCOLHA SEU VEÍCULO</span>
  <p class="p-lead" style="color:var(--mut);font-size:14px">O veículo escolhido roda pela cidade e no modo guia. Esferas encontradas liberam veículos secretos.</p>
  <div class="vehs">${veh}</div>
  <div class="card">
    <b style="font-family:var(--head);font-size:20px">${esc(cur.nome)}</b>
    <span style="font-size:14px;color:var(--mut)">${esc(cur.desc)}</span>
    ${stat('VELOCIDADE', cur.stats[0], '#FF3B30')}${stat('ACELERAÇÃO', cur.stats[1], '#FFB020')}${stat('CURVAS', cur.stats[2], '#EDEFF7')}
    <span class="credit">Modelo: “${esc(cur.credito[0])}”, por ${esc(cur.credito[1])} · <a href="${cur.credito[2]}" target="_blank" rel="noopener">Sketchfab</a> · ${cur.credito[3] || 'CC BY'}</span>
  </div>`;
}

export function torres() {
  const cards = EXPERIENCIA.map(e => `
    <div class="card ${e.aoVivo ? 'live' : ''}">
      <div class="head-row">${e.aoVivo ? '<span class="live-dot">AO VIVO</span>' : '<span class="mono">VOLTA CONCLUÍDA</span>'}<span class="mono">${e.periodo}</span></div>
      <div><h3>${esc(e.empresa)}</h3><span class="role">${esc(e.cargo)}</span></div>
      <ul>${e.itens.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      ${chips(e.stack)}
    </div>`).join('');
  return `
  <span class="p-kicker">DISTRITO 02 · PIT WALL</span>
  <h1 class="p-h1" id="panel-title">Experiência</h1>
  <p class="p-lead" style="color:var(--mut)">Cada torre é uma empresa. A vermelha, mais alta, é onde estou hoje.</p>
  ${cards}
  ${chips(DESTAQUES, 'hi')}
  <div class="row">${cvBtn()}</div>`;
}

export function treinoSVG() {
  const CW = 700, CH = 290, x0 = 40, x1 = 680, t0 = 2023, t1 = 2027.8;
  const X = t => x0 + (t - t0) / (t1 - t0) * (x1 - x0);
  const base = CH - 40, top = 40, n = TREINO.length;
  const pts = [[x0, base - 4], ...TREINO.map(([t], i) => [X(t), base - (base - top) * Math.pow((i + 1) / (n + 0.6), 1.2)])];
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || pts[i + 1];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  const now = new Date(); const tNow = now.getFullYear() + now.getMonth() / 12;
  const tx = X(Math.min(tNow, t1 - 0.3));
  const last = pts[pts.length - 1], fut = [X(2027.55), top - 2];
  const total = X(2026.93) - x0;
  let css = '', s = '';
  for (let yr = 2023; yr <= 2027; yr++) s += `<line x1="${X(yr)}" y1="${top - 20}" x2="${X(yr)}" y2="${base}" stroke="#1A1F38"/><text x="${X(yr)}" y="${base + 22}" text-anchor="middle" font-family="JetBrains Mono" font-size="11" fill="#6E7594">${yr}</text>`;
  s += `<line x1="${x0}" y1="${base}" x2="${x1}" y2="${base}" stroke="#232842"/>`;
  s += `<line x1="${tx}" y1="${top - 24}" x2="${tx}" y2="${base}" stroke="#FF3B30" stroke-dasharray="3 4"/><text x="${tx}" y="${base + 36}" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#FF3B30">HOJE</text>`;
  s += `<path d="M${last[0]} ${last[1]} Q ${(last[0] + fut[0]) / 2} ${fut[1] + 4} ${fut[0]} ${fut[1]}" fill="none" stroke="#FFB020" stroke-width="2" stroke-dasharray="3 6" opacity=".6"/>`;
  s += `<circle cx="${fut[0]}" cy="${fut[1]}" r="6" fill="none" stroke="#FFB020" stroke-width="2" opacity=".7"/><text x="${fut[0] - 10}" y="${fut[1] - 10}" text-anchor="end" font-family="Inter" font-size="11" fill="#A3AAC2">Formatura BCT · 2027</text>`;
  s += `<path d="${d}" fill="none" stroke="#FF3B30" stroke-width="8" opacity=".22" pathLength="1" class="draw"/><path d="${d}" fill="none" stroke="#FF3B30" stroke-width="3" stroke-linecap="round" pathLength="1" class="draw"/>`;
  TREINO.forEach(([t, lab, dt, side], i) => {
    let [px, py] = pts[i + 1];
    const pct = 72 * (px - x0) / total, a = Math.max(pct - 1, 0);
    css += `@keyframes m${i}{0%,${a.toFixed(1)}%{opacity:0;transform:scale(.3)}${(pct + 2).toFixed(1)}%{opacity:1;transform:scale(1.5)}${(pct + 5).toFixed(1)}%,93%{opacity:1;transform:scale(1)}98%,100%{opacity:0}} .m${i}{animation:m${i} 9s infinite}\n`;
    const big = side !== 0;
    s += `<circle cx="${px}" cy="${py}" r="${big ? 7 : 4.5}" fill="${big ? '#FFB020' : '#FFD27A'}" stroke="#07080F" stroke-width="2" class="ms m${i}"/>`;
    if (big) {
      const ly = side < 0 ? py - 16 : py + 26;
      const anchor = side === -2 ? 'end' : (side === 2 || px < 120) ? 'start' : px > 600 ? 'end' : 'middle';
      px = side === -2 ? px - 10 : side === 2 ? px + 10 : px;
      s += `<g class="ms m${i}"><text x="${px}" y="${ly}" text-anchor="${anchor}" font-family="Inter" font-size="12" font-weight="600" fill="#EDEFF7">${esc(lab)}</text><text x="${px}" y="${ly + 13}" text-anchor="${anchor}" font-family="JetBrains Mono" font-size="10" fill="#A3AAC2">${dt}</text></g>`;
    }
  });
  return `<style>${css}@media (prefers-reduced-motion: reduce){[class*=" m"]{animation:none!important;opacity:1}}</style><svg viewBox="0 0 ${CW} ${CH}" role="img" aria-label="Linha do tempo de aprendizado desde 2023, sempre subindo" style="width:100%;height:auto;display:block">${s}</svg>`;
}

export function dojo() {
  const ufabc = FORMACAO.find(f => f.curso.includes('Dados'));
  const pctDados = pctCurso(ufabc.inicio, ufabc.fim);
  const floats = [['+ PySpark', 0], ['+ IFRS 9', 24], ['+ IA Generativa', 46], ['+ three.js', 72]].map(([t, l], k) => `<span class="up" style="left:${l}%;animation-delay:${k * 2.1}s">${t}</span>`).join('');
  return `
  <span class="p-kicker">DISTRITO 03 · DOJO</span>
  <h1 class="p-h1" id="panel-title">Cursos e aprendizado</h1>
  <div class="card" style="padding:8px 4px 4px"><div class="head-row" style="padding:6px 14px 0"><span class="mono" style="color:var(--red);letter-spacing:.14em">SALA DE TREINO · AO VIVO</span><span class="mono">treino todo dia, sem pular etapa</span></div>${treinoSVG()}</div>
  <div class="card">
    <div class="head-row"><span class="mono">NÍVEL ATUAL</span><b style="font-family:var(--head);font-size:18px">Estagiário · Risco de Crédito</b></div>
    <div style="position:relative;height:30px">${floats}</div>
    <div class="bar" style="height:12px;border-radius:6px"><div class="xp" style="background:var(--red);border-radius:6px;width:60%"></div></div>
  </div>
  <div class="card"><span class="mono">EM TREINO AGORA</span>
    ${EM_TREINO.map(([n, nota], i) => { const p = nota ? [0, 38, 24][i] : pctDados; return `<div style="display:flex;flex-direction:column;gap:6px"><div class="head-row"><b style="font-size:14px">${esc(n)}</b><span class="mono">${nota || p + '% DO CURSO'}</span></div><div class="bar"><div class="busy" style="width:${p}%"></div></div></div>`; }).join('')}
  </div>
  <div class="card"><span class="mono">FORMAÇÃO · UFABC</span>
    ${FORMACAO.map(f => { const p = pctCurso(f.inicio, f.fim); return `<div style="display:flex;flex-direction:column;gap:6px"><div class="head-row"><b style="font-size:15px">${esc(f.curso)}</b><span class="mono">${f.periodo}</span></div><span style="font-size:13px;color:var(--mut)">${esc(f.inst)} · ${p}% pelo tempo de curso</span><div class="bar"><div style="width:${p}%"></div></div></div>`; }).join('')}
  </div>
  <div class="grid2">${CERTIFICADOS.map(c => `<div class="belt"><i style="background:${c.cor}"></i><div><b>${esc(c.nome)}</b><span>${esc(c.sub)}</span></div></div>`).join('')}</div>
  ${SKILLS.map(([t, xs]) => `<div style="display:flex;flex-direction:column;gap:6px"><span class="mono">${t}</span>${chips(xs, 'w')}</div>`).join('')}`;
}

export function box() {
  const cards = PROJETOS.map((p, i) => `
    <div class="proj ${p.destaque ? 'top3' : ''}" id="proj-${p.id}">
      <div class="stripe"><b>P${i + 1}</b><span class="mono">BOX 0${i + 1}</span></div>
      <div class="in"><h4>${esc(p.titulo)}</h4><p>${esc(p.desc)}</p>
        <div class="head-row" style="flex-wrap:wrap">${chips(p.tags)}${p.url ? `<a class="chip hi" href="${p.url}" target="_blank" rel="noopener">VER CÓDIGO</a>` : '<span class="chip">ESTUDO DE CASO</span>'}</div>
      </div>
    </div>`).join('');
  return `
  <span class="p-kicker">DISTRITO 04 · PIT LANE</span>
  <h1 class="p-h1" id="panel-title">Projetos</h1>
  <p class="p-lead" style="color:var(--mut)">Cada box guarda um projeto. Os boxes acesos (P1 a P3) são os destaques do grid de largada.</p>
  <img src="img/f1.webp" alt="Ferrari no box" style="width:100%;max-width:520px;align-self:center;filter:drop-shadow(0 14px 18px rgba(0,0,0,.7))">
  <div class="grid2">${cards}</div>
  <span class="credit">Ferrari: “2026 Ferrari SF-26”, por Dave Love · CC BY · Sketchfab</span>`;
}

export function arcade() {
  const cabs = PAIXOES.map(p => `
    <div class="cab" style="--c:${p.cor}">
      <div class="art">${p.img ? `<img src="${p.img}" alt="" class="${p.cover ? 'cover' : ''}" loading="lazy">` : '<div class="pix">▶ PRESS START</div>'}</div>
      <div class="in"><small>${p.kicker}</small><b>${esc(p.titulo)}</b><p>${esc(p.texto)}</p><div class="world"><em>No mundo: </em>${esc(p.mundo)}</div></div>
    </div>`).join('');
  return `
  <span class="p-kicker">DISTRITO 05 · ARCADE</span>
  <h1 class="p-h1" id="panel-title">Personalidade</h1>
  <p class="p-lead" style="color:var(--mut)">Cinco máquinas, uma para cada paixão. Cada uma liga uma mecânica no mundo inteiro.</p>
  <div class="grid2">${cabs}</div>`;
}

export function radio() {
  return `
  <span class="p-kicker">DISTRITO 06 · RÁDIO</span>
  <h1 class="p-h1" id="panel-title">Contato</h1>
  <p class="p-lead">Procurando alguém de dados que gosta de automatizar e não para de aprender? Manda um sinal.</p>
  <div class="row">${cvBtn()}${ext(PERFIL.linkedin, 'LINKEDIN')}${ext(PERFIL.github, 'GITHUB')}<a class="btn ghost" href="mailto:${PERFIL.email}">${PERFIL.email.toUpperCase()}</a></div>
  ${creditos()}`;
}

export function creditos() {
  return `<div class="card"><span class="mono" style="color:var(--amb)">CRÉDITOS DOS MODELOS 3D</span>
    <ul>${VEICULOS.map(v => `<li>“${esc(v.credito[0])}”, por ${esc(v.credito[1])} · <a href="${v.credito[2]}" target="_blank" rel="noopener">Sketchfab</a> · ${v.credito[3] || 'CC BY'}</li>`).join('')}</ul>
    <span class="credit">Os modelos foram otimizados (texturas reduzidas e compressão) para carregar mais rápido. Licença: Creative Commons Attribution (CC BY).</span></div>`;
}

export const PAINEIS = { garagem, torres, dojo, box, arcade, radio };

export function page2d(state) {
  const sec = (id, html) => `<section id="s2d-${id}">${html.replace(/id="panel-title"/g, '')}</section>`;
  return `<div class="bar2d"><a class="logo" href="#"><span class="logo-mark">JC</span><span class="logo-txt"><b>JULIO SALVINO</b><small>PORTFOLIO · VERSÃO 2D</small></span></a>
    <div class="row">${cvBtn('BAIXAR CV')}<button class="btn amb" data-act="modo3d">VOLTAR AO 3D</button></div></div>
    ${sec('garagem', garagem(state))}${sec('torres', torres())}${sec('dojo', dojo())}${sec('box', box())}${sec('arcade', arcade())}${sec('radio', radio())}`;
}
