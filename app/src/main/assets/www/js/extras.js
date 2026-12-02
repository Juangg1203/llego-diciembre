// ==========================================================
//  extras.js — Experiencias de la sección "Más":
//  esfera de nieve, chimenea, luces interactivas y campanas.
//  Cada función recibe el contenedor y devuelve una función
//  para limpiar (detener animaciones) al cerrar.
// ==========================================================
import { efectos } from './sonido.js';

function lienzo(cont) {
  const c = document.createElement('canvas'); cont.appendChild(c);
  const ajustar = () => { const d = Math.min(2, window.devicePixelRatio || 1); c.width = cont.clientWidth * d; c.height = cont.clientHeight * d; };
  ajustar(); window.addEventListener('resize', ajustar);
  return { c, g: c.getContext('2d'), quitar: () => window.removeEventListener('resize', ajustar) };
}
function texto(cont, clase, html) { const d = document.createElement('div'); d.className = clase; d.innerHTML = html; cont.appendChild(d); return d; }

// ---------------------------------------------------------
//  ESFERA DE NIEVE: tócala o agita el celular
// ---------------------------------------------------------
export function abrirEsfera(cont, { nombre, alEscondido }) {
  texto(cont, 'exp-titulo', '🔮 Esfera de nieve');
  texto(cont, 'exp-pie', 'Toca la esfera o agita el celular');
  const { c, g, quitar } = lienzo(cont);
  const N = 260; const copos = [];
  for (let i = 0; i < N; i++) copos.push({ a: Math.random() * 6.28, r: Math.random(), y: Math.random(), vx: 0, vy: 0, s: 1 + Math.random() * 2, quieto: Math.random() < 0.7 });
  let agitar = 0, vivo = true, t0 = performance.now();

  const geo = () => { const W = c.width, H = c.height, R = Math.min(W * 0.42, H * 0.3); return { W, H, R, cx: W / 2, cy: H * 0.46 }; };
  const sacudir = (fuerza = 1) => {
    agitar = Math.min(2.5, agitar + fuerza);
    copos.forEach(p => { p.quieto = false; p.vx += (Math.random() - 0.5) * 6 * fuerza; p.vy -= Math.random() * 7 * fuerza; });
    efectos.cascabeles();
  };
  c.addEventListener('pointerdown', e => {
    const { R, cx, cy } = geo(); const d = Math.min(2, window.devicePixelRatio || 1);
    const x = e.offsetX * d, y = e.offsetY * d;
    // casita escondida
    if (Math.abs(x - (cx + R * 0.32)) < R * 0.16 && Math.abs(y - (cy + R * 0.48)) < R * 0.16) { alEscondido('esfera'); }
    sacudir(1);
  });
  let ultimo = 0;
  const movimiento = e => {
    const a = e.accelerationIncludingGravity; if (!a) return;
    const m = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0);
    if (m > 28 && performance.now() - ultimo > 300) { ultimo = performance.now(); sacudir(0.8); }
  };
  window.addEventListener('devicemotion', movimiento);

  const dibujar = (ahora) => {
    if (!vivo) return;
    const dt = Math.min(0.05, (ahora - t0) / 1000); t0 = ahora;
    const { W, H, R, cx, cy } = geo();
    g.clearRect(0, 0, W, H);
    // base
    const bx = cx, by = cy + R * 0.92;
    const gb = g.createLinearGradient(0, by, 0, by + R * 0.5); gb.addColorStop(0, '#8b4a20'); gb.addColorStop(1, '#4a230c');
    g.fillStyle = gb; g.beginPath(); g.moveTo(bx - R * 0.85, by); g.lineTo(bx + R * 0.85, by); g.lineTo(bx + R * 1.0, by + R * 0.42); g.lineTo(bx - R * 1.0, by + R * 0.42); g.closePath(); g.fill();
    g.fillStyle = '#ffd166'; g.fillRect(bx - R * 0.95, by + R * 0.16, R * 1.9, R * 0.06);
    g.font = `bold ${R * 0.11}px Georgia`; g.textAlign = 'center'; g.fillStyle = '#fff3c4';
    g.fillText('Feliz Navidad, ' + nombre, bx, by + R * 0.36);
    // interior
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    const fondo = g.createRadialGradient(cx, cy - R * 0.3, R * 0.1, cx, cy, R); fondo.addColorStop(0, '#3150b8'); fondo.addColorStop(1, '#0d1a4f');
    g.fillStyle = fondo; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    // suelo nevado
    g.fillStyle = '#f2f7ff'; g.beginPath(); g.ellipse(cx, cy + R * 0.75, R * 1.1, R * 0.35, 0, 0, 7); g.fill();
    // arbolito
    const ax = cx - R * 0.25, ay = cy + R * 0.55;
    g.fillStyle = '#5b3a1e'; g.fillRect(ax - R * 0.04, ay, R * 0.08, R * 0.12);
    for (let i = 0; i < 3; i++) { g.fillStyle = ['#1b7f3b', '#1f8f43', '#24a14c'][i]; g.beginPath(); const w = R * (0.32 - i * 0.08), y0 = ay - i * R * 0.17; g.moveTo(ax - w, y0); g.lineTo(ax + w, y0); g.lineTo(ax, y0 - R * 0.28); g.fill(); }
    const tt = ahora / 1000;
    ['#ff3b5c', '#ffd166', '#4cc9ff', '#fff'].forEach((col, i) => { g.fillStyle = col; g.globalAlpha = 0.6 + 0.4 * Math.sin(tt * 3 + i); g.beginPath(); g.arc(ax + Math.cos(i * 2) * R * 0.15, ay - R * (0.1 + i * 0.1), R * 0.025, 0, 7); g.fill(); });
    g.globalAlpha = 1; g.fillStyle = '#ffd700'; g.beginPath(); g.arc(ax, ay - R * 0.62, R * 0.04, 0, 7); g.fill();
    // casita
    const hx = cx + R * 0.32, hy = cy + R * 0.48;
    g.fillStyle = '#c1121f'; g.fillRect(hx - R * 0.15, hy - R * 0.12, R * 0.3, R * 0.2);
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(hx - R * 0.2, hy - R * 0.1); g.lineTo(hx + R * 0.2, hy - R * 0.1); g.lineTo(hx, hy - R * 0.3); g.fill();
    g.fillStyle = '#ffd166'; g.fillRect(hx - R * 0.08, hy - R * 0.05, R * 0.06, R * 0.06); g.fillRect(hx + R * 0.03, hy - R * 0.02, R * 0.05, R * 0.1);
    // nieve
    agitar = Math.max(0, agitar - dt * 0.6);
    copos.forEach(p => {
      if (!p.quieto) {
        p.vy += 0.9 * dt; p.vx *= 0.98; p.vy *= 0.985;
        p.a += p.vx * dt * 0.3; p.y += p.vy * dt * 0.08;
        if (p.y > 1) { p.y = 1; p.vy = 0; if (agitar < 0.1 && Math.random() < 0.02) p.quieto = true; }
        if (p.y < 0) { p.y = 0; p.vy = Math.abs(p.vy); }
      }
      const rr = Math.sqrt(p.r) * R * 0.95;
      const x = cx + Math.cos(p.a) * rr * 0.9;
      const y = cy - R * 0.85 + p.y * R * 1.6 + Math.sin(tt + p.a) * 2;
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x, y, p.s * (R / 220), 0, 7); g.fill();
    });
    g.restore();
    // vidrio
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = R * 0.02; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    const brillo = g.createRadialGradient(cx - R * 0.4, cy - R * 0.5, 0, cx - R * 0.4, cy - R * 0.5, R * 0.6);
    brillo.addColorStop(0, 'rgba(255,255,255,.45)'); brillo.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = brillo; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    requestAnimationFrame(dibujar);
  };
  requestAnimationFrame(dibujar);
  setTimeout(() => sacudir(1.2), 300);
  return () => { vivo = false; quitar(); window.removeEventListener('devicemotion', movimiento); };
}

// ---------------------------------------------------------
//  CHIMENEA animada con crepitar
// ---------------------------------------------------------
export function abrirChimenea(cont, { nombre, firma, alEscondido, avisar }) {
  texto(cont, 'exp-titulo', '🔥 La chimenea');
  texto(cont, 'exp-pie', 'Toca el fuego para avivarlo · toca las medias');
  const { c, g, quitar } = lienzo(cont);
  let vivo = true, aviva = 0; const chispas = [], llamas = [];
  const geo = () => { const W = c.width, H = c.height, A = Math.min(W * 0.9, H * 0.55); return { W, H, A, x0: (W - A) / 2, y0: H * 0.24 }; };
  c.addEventListener('pointerdown', e => {
    const d = Math.min(2, window.devicePixelRatio || 1), x = e.offsetX * d, y = e.offsetY * d;
    const { A, x0, y0 } = geo();
    const medias = [x0 + A * 0.2, x0 + A * 0.5, x0 + A * 0.8];
    const ym = y0 + A * 0.1;
    const i = medias.findIndex(mx => Math.abs(x - mx) < A * 0.08 && y > ym && y < ym + A * 0.28);
    if (i === 2) { alEscondido('chimenea'); return; }
    if (i >= 0) { efectos.campana(1200 + i * 200, 0.3); avisar(i === 0 ? `Media de ${nombre}: llena de cariño 💝` : `Media ${firma === "el Monito" ? "del Monito" : "de " + firma}: llena de buenos deseos ✨`); return; }
    aviva = 1.5; efectos.crepitar(); efectos.crepitar();
    for (let k = 0; k < 30; k++) chispas.push({ x: x0 + A * 0.5 + (Math.random() - 0.5) * A * 0.3, y: y0 + A * 0.85, vx: (Math.random() - 0.5) * 3, vy: -3 - Math.random() * 5, v: 1 });
  });
  const crep = setInterval(() => { if (Math.random() < 0.7) efectos.crepitar(); }, 280);

  const dibujar = () => {
    if (!vivo) return;
    const { W, H, A, x0, y0 } = geo();
    g.fillStyle = '#2a1410'; g.fillRect(0, 0, W, H);
    // pared de ladrillo
    const lh = A * 0.06, lw = A * 0.16;
    for (let y = 0; y < H; y += lh) for (let x = -((y / lh) % 2) * lw / 2; x < W; x += lw) {
      g.fillStyle = `hsl(${8 + ((x * 7 + y * 3) % 10)},45%,${24 + ((x + y) % 7)}%)`; g.fillRect(x + 2, y + 2, lw - 4, lh - 4);
    }
    // repisa
    g.fillStyle = '#5c2f14'; g.fillRect(x0 - A * 0.06, y0, A * 1.12, A * 0.07);
    g.fillStyle = '#3d1d0a'; g.fillRect(x0, y0 + A * 0.07, A, A * 0.9);
    g.fillStyle = '#120806'; g.fillRect(x0 + A * 0.14, y0 + A * 0.3, A * 0.72, A * 0.67);
    // fuego
    const fx = x0 + A * 0.5, fy = y0 + A * 0.92;
    aviva = Math.max(0, aviva - 0.02);
    for (let k = 0; k < 6 + aviva * 6; k++) llamas.push({ x: fx + (Math.random() - 0.5) * A * 0.42, y: fy, vy: -(1.5 + Math.random() * 2.5) * (1 + aviva * 0.6), r: A * (0.05 + Math.random() * 0.05), v: 1 });
    g.globalCompositeOperation = 'lighter';
    for (let i = llamas.length - 1; i >= 0; i--) {
      const l = llamas[i]; l.y += l.vy * (A / 300); l.x += (fx - l.x) * 0.02 + (Math.random() - 0.5) * 2; l.v -= 0.025; l.r *= 0.985;
      if (l.v <= 0) { llamas.splice(i, 1); continue; }
      const gr = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
      gr.addColorStop(0, `rgba(255,${200 + 55 * l.v | 0},120,${l.v})`); gr.addColorStop(0.5, `rgba(255,${90 + 80 * l.v | 0},20,${l.v * 0.6})`); gr.addColorStop(1, 'rgba(255,40,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(l.x, l.y, l.r, 0, 7); g.fill();
    }
    for (let i = chispas.length - 1; i >= 0; i--) {
      const s = chispas[i]; s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.v -= 0.015;
      if (s.v <= 0) { chispas.splice(i, 1); continue; }
      g.fillStyle = `rgba(255,220,120,${s.v})`; g.fillRect(s.x, s.y, 3, 3);
    }
    g.globalCompositeOperation = 'source-over';
    // leños
    g.fillStyle = '#4a2a14';
    g.save(); g.translate(fx, fy + A * 0.02); g.rotate(0.15); g.fillRect(-A * 0.22, -A * 0.025, A * 0.44, A * 0.05); g.rotate(-0.3); g.fillRect(-A * 0.22, -A * 0.025, A * 0.44, A * 0.05); g.restore();
    // brillo en la habitación
    const luz = g.createRadialGradient(fx, fy, 0, fx, fy, A * 1.2);
    luz.addColorStop(0, `rgba(255,140,40,${0.25 + Math.random() * 0.05 + aviva * 0.1})`); luz.addColorStop(1, 'rgba(255,140,40,0)');
    g.fillStyle = luz; g.fillRect(0, 0, W, H);
    // medias
    ['#d62839', '#1b7f3b', '#1e5bd8'].forEach((col, i) => {
      const mx = x0 + A * (0.2 + i * 0.3), my = y0 + A * 0.1;
      g.fillStyle = col; g.beginPath(); g.moveTo(mx - A * 0.05, my); g.lineTo(mx + A * 0.05, my); g.lineTo(mx + A * 0.05, my + A * 0.18);
      g.quadraticCurveTo(mx + A * 0.06, my + A * 0.26, mx - A * 0.02, my + A * 0.26); g.lineTo(mx - A * 0.1, my + A * 0.26);
      g.quadraticCurveTo(mx - A * 0.12, my + A * 0.2, mx - A * 0.05, my + A * 0.18); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.fillRect(mx - A * 0.06, my - A * 0.01, A * 0.12, A * 0.05);
      g.fillStyle = '#ffd166'; g.font = `bold ${A * 0.032}px Georgia`; g.textAlign = 'center';
      g.fillText(['💝', '✨', '🎁'][i], mx, my + A * 0.14);
    });
    // guirnalda en la repisa
    for (let i = 0; i <= 12; i++) { const gx = x0 + A * i / 12; g.fillStyle = ['#ff3b5c', '#ffd166', '#4cc9ff', '#3bff7a'][i % 4]; g.globalAlpha = 0.6 + 0.4 * Math.sin(performance.now() / 300 + i); g.beginPath(); g.arc(gx, y0 - A * 0.01 + Math.sin(i) * 3, A * 0.012, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    requestAnimationFrame(dibujar);
  };
  requestAnimationFrame(dibujar);
  return () => { vivo = false; quitar(); clearInterval(crep); };
}

// ---------------------------------------------------------
//  LUCES NAVIDEÑAS interactivas
// ---------------------------------------------------------
export function abrirLuces(cont, { alEscondido }) {
  texto(cont, 'exp-titulo', '💡 Luces navideñas');
  texto(cont, 'exp-pie', 'Toca los bombillos para prenderlos y apagarlos');
  const COLORES = ['#ff3b5c', '#3bff7a', '#ffd23f', '#3fa9ff', '#ff8ad8', '#ffffff'];
  const tendido = texto(cont, 'tendido', '');
  const bombillos = [];
  for (let fila = 0; fila < 4; fila++) {
    const cable = document.createElement('div'); cable.className = 'cable'; tendido.appendChild(cable);
    cable.innerHTML = '<svg viewBox="0 0 100 70" preserveAspectRatio="none"><path d="M0,10 Q25,45 50,12 T100,10" stroke="#1d3b1d" stroke-width="1.6" fill="none"/></svg>';
    const n = 7;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('div'); b.className = 'bombillo on';
      const x = (i + 0.5) / n; const y = 10 + Math.sin(x * Math.PI * 2 - 0.3) * -14 + 18;
      b.style.left = (x * 100) + '%'; b.style.top = y + 'px';
      const col = COLORES[(i + fila * 2) % COLORES.length]; b.style.background = col; b.style.color = col;
      b.dataset.especial = (fila === 2 && i === 5) ? '1' : '';
      b.addEventListener('pointerdown', () => {
        b.classList.toggle('on'); b.classList.toggle('off');
        efectos.campana(700 + (i + fila) * 90, 0.15);
        if (b.dataset.especial && b.classList.contains('on')) alEscondido('luces');
      });
      cable.appendChild(b); bombillos.push(b);
    }
  }
  const botones = texto(cont, 'exp-botones', '<button data-m="titilar" class="activo">Titilar</button><button data-m="ola">Ola</button><button data-m="arcoiris">Arcoíris</button><button data-m="todas">Todas</button><button data-m="apagar">Apagar</button>');
  let modo = 'titilar', t = 0;
  botones.addEventListener('click', e => {
    const m = e.target.dataset.m; if (!m) return; modo = m;
    botones.querySelectorAll('button').forEach(b => b.classList.toggle('activo', b.dataset.m === m));
    if (m === 'todas') bombillos.forEach(b => { b.classList.add('on'); b.classList.remove('off'); });
    if (m === 'apagar') bombillos.forEach(b => { b.classList.remove('on'); b.classList.add('off'); });
    efectos.pop();
  });
  const int = setInterval(() => {
    t++;
    if (modo === 'titilar') bombillos.forEach((b, i) => { b.style.opacity = (Math.sin(t * 0.7 + i * 2.1) > -0.3) ? 1 : 0.35; });
    else if (modo === 'ola') bombillos.forEach((b, i) => { b.style.opacity = (Math.sin(t * 0.6 - (i % 7) * 0.9) > 0) ? 1 : 0.25; });
    else if (modo === 'arcoiris') bombillos.forEach((b, i) => { const col = COLORES[(i + t) % COLORES.length]; b.style.background = col; b.style.color = col; b.style.opacity = 1; });
    else bombillos.forEach(b => { b.style.opacity = 1; });
  }, 220);
  return () => clearInterval(int);
}

// ---------------------------------------------------------
//  CAMPANAS
// ---------------------------------------------------------
export function abrirCampanas(cont) {
  texto(cont, 'exp-titulo', '🔔 Campanas de diciembre');
  texto(cont, 'exp-pie', 'Toca las campanas · arma tu propia melodía');
  const camp = texto(cont, 'campanario', '');
  const tonos = [523.25, 659.25, 783.99];
  const colores = [['#ffd166', '#e0a400'], ['#e6e9ef', '#a6adbb'], ['#ffd166', '#c98a00']];
  tonos.forEach((f, i) => {
    const d = document.createElement('div'); d.className = 'campana';
    d.innerHTML = `<svg viewBox="0 0 100 120"><defs><linearGradient id="gc${i}" x1="0" x2="1"><stop offset="0" stop-color="${colores[i][1]}"/><stop offset=".45" stop-color="${colores[i][0]}"/><stop offset="1" stop-color="${colores[i][1]}"/></linearGradient></defs>
      <path d="M44 4h12v10H44z" fill="#8a5a00"/><path d="M50 12c-22 0-30 20-30 44 0 18-8 28-14 34h88c-6-6-14-16-14-34 0-24-8-44-30-44z" fill="url(#gc${i})"/>
      <rect x="6" y="88" width="88" height="8" rx="4" fill="${colores[i][1]}"/><circle cx="50" cy="104" r="9" fill="#8a5a00"/>
      <path d="M30 40 q20 -12 40 0" stroke="#d62839" stroke-width="5" fill="none"/><circle cx="50" cy="34" r="5" fill="#1b7f3b"/></svg>`;
    d.addEventListener('pointerdown', () => { d.classList.remove('suena'); void d.offsetWidth; d.classList.add('suena'); efectos.campana(f, 0.6); });
    camp.appendChild(d);
  });
  const botones = texto(cont, 'exp-botones', '<button data-m="melodia">🎵 Tocar villancico</button><button data-m="cascabeles">🛷 Cascabeles</button>');
  let timers = [];
  botones.addEventListener('click', e => {
    const m = e.target.dataset.m;
    if (m === 'cascabeles') efectos.cascabeles();
    if (m === 'melodia') {
      timers.forEach(clearTimeout); timers = [];
      const seq = [2, 2, 2, -1, 2, 2, 2, -1, 2, 0, 1, 2]; // mi mi mi · mi mi mi · mi do re mi (aprox. con 3 campanas)
      const els = camp.querySelectorAll('.campana');
      seq.forEach((k, i) => timers.push(setTimeout(() => { if (k < 0) return; const d = els[k]; d.classList.remove('suena'); void d.offsetWidth; d.classList.add('suena'); efectos.campana(tonos[k], 0.5); }, i * 280)));
    }
  });
  return () => timers.forEach(clearTimeout);
}
