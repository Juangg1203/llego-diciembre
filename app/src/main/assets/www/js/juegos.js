// ==========================================================
//  juegos.js — Cuatro minijuegos navideños (canvas 2D):
//   atrapa   Atrapa regalos       carrera  Carrera del muñeco
//   nieve    Guerra de nieve      bolas    Combina las bolas
//  Guarda el mejor puntaje de cada uno y da estrellas de premio.
// ==========================================================
import { estado, guardar } from './estado.js';
import * as nube from './nube.js';
import { PRUEBA } from './fecha.js';
import { TOTAL_ESCONDIDOS, CUPONES } from './textos.js';

export const JUEGOS = [
  { id: 'atrapa', emoji: '🎁', nombre: 'Atrapa regalos', ayuda: 'Mueve el trineo con el dedo y atrapa los regalos. Las estrellas valen 5. ¡Cuidado con el carbón!', metas: [25, 55, 90] },
  { id: 'carrera', emoji: '🏃', nombre: 'Carrera del muñeco', ayuda: 'Toca la pantalla para saltar (puedes saltar dos veces). Esquiva los obstáculos y recoge estrellas.', metas: [60, 140, 260] },
  { id: 'nieve', emoji: '❄️', nombre: 'Guerra de nieve', ayuda: 'Toca a los muñecos de nieve y a los duendes para lanzarles una bola de nieve. ¡No le pegues a Papá Noel!', metas: [18, 32, 50] },
  { id: 'bolas', emoji: '🔴', nombre: 'Combina las bolas', ayuda: 'Desliza una bola hacia su vecina para cambiarlas. Junta 3 o más del mismo color. Tienes solo 20 movimientos.', metas: [1000, 2000, 3200] }
];

/** Estrellas (0 a 3) que lleva Alejita en un juego. */
export function estrellasDe(id) {
  const j = JUEGOS.find(x => x.id === id), r = estado().juegos[id] || 0;
  return j ? j.metas.filter(m => r >= m).length : 0;
}
/** Qué cupones ya ganó: [pedir lo que quiera, una salida, desayunito con flores]. */
export function cuponesGanados() {
  if (PRUEBA) return [true, true, true];
  const e = JUEGOS.map(j => estrellasDe(j.id));
  return [e.some(x => x >= 3), e.every(x => x >= 2), estado().escondidos.length >= TOTAL_ESCONDIDOS];
}

/** Mejor puntaje de cada persona en un juego (compartido entre los dos celulares). */
export function marcadoresJuego(id) {
  const r = { alejita: 0, monito: 0 };
  nube.todos('marcadores').forEach(d => { if (d.datos && d.datos.juego === id && r[d.autor] !== undefined) r[d.autor] = Math.max(r[d.autor], d.datos.puntos || 0); });
  const yo = nube.yo(); if (yo && r[yo] !== undefined) r[yo] = Math.max(r[yo], estado().juegos[id] || 0);
  return r;
}
export function lineaMarcador(id) {
  const m = marcadoresJuego(id), lider = m.alejita === m.monito ? '' : m.alejita > m.monito ? 'alejita' : 'monito';
  return `<span class="${lider === 'alejita' ? 'lider' : ''}">🌸 ${m.alejita}</span> · <span class="${lider === 'monito' ? 'lider' : ''}">🐵 ${m.monito}</span>`;
}
/** Resumen de la competencia: quién va ganando en más juegos. */
export function competencia() {
  let a = 0, mo = 0;
  JUEGOS.forEach(j => { const m = marcadoresJuego(j.id); if (m.alejita > m.monito) a++; else if (m.monito > m.alejita) mo++; });
  return { alejita: a, monito: mo };
}

const COLORES = ['#e63946', '#ffd166', '#2a9d8f', '#4cc9ff', '#c77dff', '#f4f6fb'];

function bola(g, x, y, r, color, brilloExtra = 0) {
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25 + brilloExtra * 0.1, color); gr.addColorStop(1, sombra(color));
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = '#d4a017'; g.fillRect(x - r * 0.25, y - r * 1.12, r * 0.5, r * 0.25);
  g.strokeStyle = '#d4a017'; g.lineWidth = Math.max(1, r * 0.08); g.beginPath(); g.arc(x, y - r * 1.22, r * 0.14, 0, 7); g.stroke();
}
function sombra(hex) {
  const n = parseInt(hex.slice(1), 16); const r = (n >> 16) * 0.45, gg = ((n >> 8) & 255) * 0.45, b = (n & 255) * 0.45;
  return `rgb(${r | 0},${gg | 0},${b | 0})`;
}
function regalo(g, x, y, s, color) {
  g.fillStyle = color; g.fillRect(x - s / 2, y - s / 2, s, s);
  g.fillStyle = '#ffd166'; g.fillRect(x - s * 0.08, y - s / 2, s * 0.16, s); g.fillRect(x - s / 2, y - s * 0.08, s, s * 0.16);
  g.beginPath(); g.ellipse(x - s * 0.15, y - s * 0.58, s * 0.16, s * 0.1, -0.5, 0, 7); g.ellipse(x + s * 0.15, y - s * 0.58, s * 0.16, s * 0.1, 0.5, 0, 7); g.fill();
}
function estrella(g, x, y, r, color = '#ffd700') {
  g.fillStyle = color; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill();
}
function munequito(g, x, y, s, t, salto = false) {   // el duende Chispita en 2D
  const pierna = salto ? 0.4 : Math.sin(t * 18) * 0.5;
  g.strokeStyle = '#1b7f3b'; g.lineWidth = s * 0.14; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - s * 0.1, y - s * 0.35); g.lineTo(x - s * 0.1 + Math.sin(pierna) * s * 0.3, y); g.stroke();
  g.beginPath(); g.moveTo(x + s * 0.1, y - s * 0.35); g.lineTo(x + s * 0.1 - Math.sin(pierna) * s * 0.3, y); g.stroke();
  g.fillStyle = '#d62839'; g.beginPath(); g.ellipse(x, y - s * 0.55, s * 0.28, s * 0.32, 0, 0, 7); g.fill();
  g.fillStyle = '#ffd166'; g.fillRect(x - s * 0.28, y - s * 0.5, s * 0.56, s * 0.07);
  g.fillStyle = '#f6c9a0'; g.beginPath(); g.arc(x, y - s * 1.0, s * 0.22, 0, 7); g.fill();
  g.fillStyle = '#1b7f3b'; g.beginPath(); g.moveTo(x - s * 0.24, y - s * 1.08); g.lineTo(x + s * 0.26, y - s * 1.1); g.lineTo(x + s * 0.45, y - s * 1.5); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 0.45, y - s * 1.5, s * 0.07, 0, 7); g.fill();
  g.fillStyle = '#222'; g.beginPath(); g.arc(x + s * 0.08, y - s * 1.02, s * 0.035, 0, 7); g.fill();
}
function munecoNieve(g, x, y, s, color = '#fff') {
  g.fillStyle = color; g.beginPath(); g.arc(x, y - s * 0.3, s * 0.32, 0, 7); g.arc(x, y - s * 0.78, s * 0.22, 0, 7); g.fill();
  g.fillStyle = '#222'; g.beginPath(); g.arc(x - s * 0.07, y - s * 0.82, s * 0.03, 0, 7); g.arc(x + s * 0.07, y - s * 0.82, s * 0.03, 0, 7); g.fill();
  g.fillStyle = '#ff8c2a'; g.beginPath(); g.moveTo(x, y - s * 0.77); g.lineTo(x + s * 0.18, y - s * 0.74); g.lineTo(x, y - s * 0.72); g.fill();
  g.fillStyle = '#222'; g.fillRect(x - s * 0.17, y - s * 1.02, s * 0.34, s * 0.05); g.fillRect(x - s * 0.11, y - s * 1.2, s * 0.22, s * 0.2);
  g.fillStyle = '#d62839'; g.fillRect(x - s * 0.2, y - s * 0.6, s * 0.4, s * 0.06);
}
function papaNoel(g, x, y, s) {
  g.fillStyle = '#d62839'; g.beginPath(); g.ellipse(x, y - s * 0.4, s * 0.34, s * 0.4, 0, 0, 7); g.fill();
  g.fillStyle = '#222'; g.fillRect(x - s * 0.34, y - s * 0.42, s * 0.68, s * 0.08);
  g.fillStyle = '#f6c9a0'; g.beginPath(); g.arc(x, y - s * 0.9, s * 0.2, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y - s * 0.78, s * 0.22, s * 0.16, 0, 0, Math.PI); g.fill();
  g.fillStyle = '#d62839'; g.beginPath(); g.moveTo(x - s * 0.22, y - s * 1.0); g.lineTo(x + s * 0.22, y - s * 1.0); g.lineTo(x + s * 0.3, y - s * 1.35); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.fillRect(x - s * 0.24, y - s * 1.05, s * 0.48, s * 0.08); g.beginPath(); g.arc(x + s * 0.3, y - s * 1.35, s * 0.06, 0, 7); g.fill();
}

function fondoNoche(g, W, H, t) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1236'); gr.addColorStop(1, '#27367a');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 50; i++) { const x = (i * 97.3) % W, y = (i * 53.7) % (H * 0.6); g.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t + i)); g.fillRect(x, y, 2, 2); }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------
export function abrirJuego(id, cont, c) {
  const info = JUEGOS.find(j => j.id === id);
  const canvas = document.createElement('canvas'); canvas.className = 'lienzo-juego'; cont.appendChild(canvas);
  const g = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const ajustar = () => { dpr = Math.min(2, window.devicePixelRatio || 1); W = cont.clientWidth; H = cont.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  ajustar(); window.addEventListener('resize', ajustar);

  const hud = document.createElement('div'); hud.className = 'juego-hud'; cont.appendChild(hud);
  const capaJ = document.createElement('div'); capaJ.className = 'juego-capa'; cont.appendChild(capaJ);
  const record = () => estado().juegos[id] || 0;

  let juego = null, vivo = true, t0 = performance.now(), jugando = false;
  function pantallaInicio() {
    jugando = false;
    capaJ.innerHTML = `<div class="ev-tarjeta"><div class="emoji">${info.emoji}</div><h2>${info.nombre}</h2><p>${info.ayuda}</p>
      <p class="frase">Tu récord: <b>${record()}</b> · ⭐ ${info.metas.join(' · ⭐⭐ ')} · ⭐⭐⭐</p>
      <p class="marcador">🏆 ${lineaMarcador(id)}</p>
      <button class="btn-oro grande">¡JUGAR!</button></div>`;
    capaJ.classList.remove('oculto');
    capaJ.querySelector('button').onclick = empezar;
  }
  function empezar() {
    capaJ.classList.add('oculto'); c.efectos.pop();
    juego = CREADORES[id]({ W: () => W, H: () => H, efectos: c.efectos, fin: terminar, hud: txt => hud.innerHTML = txt });
    jugando = true;
  }
  function terminar(puntos) {
    jugando = false;
    const antes = record(), nuevo = puntos > antes;
    const cuponesAntes = cuponesGanados();
    if (nuevo) { estado().juegos[id] = puntos; guardar(); }
    const cuponNuevo = cuponesGanados().findIndex((v, i) => v && !cuponesAntes[i]);
    if (nube.yo() && puntos > 0) { const mio = (marcadoresJuego(id)[nube.yo()] || 0); if (puntos >= mio) nube.guardarDoc('marcadores', `${id}-${nube.yo()}`, { juego: id, puntos }); }
    const est = info.metas.filter(m => puntos >= m).length;
    c.efectos[est >= 2 ? 'fanfarria' : 'magia']();
    capaJ.innerHTML = `<div class="ev-tarjeta"><div class="estrellas-premio">${[0, 1, 2].map(i => `<span class="${i < est ? 'si' : ''}" style="animation-delay:${i * 0.25}s">⭐</span>`).join('')}</div>
      <h2>${puntos} puntos</h2><p>${nuevo ? '🏆 ¡Nuevo récord!' : `Tu récord: ${antes}`}</p>
      <p class="marcador">🏆 ${lineaMarcador(id)}</p>
      <p class="frase">${['¡Buen intento! Otra vez y sale.', '¡Muy bien!', '¡Excelente!', '¡Eres una campeona navideña!'][est]}</p>
      ${cuponNuevo >= 0 ? `<p class="cupon-nuevo">🎟️ ¡Ganaste un cupón!<br><b>${CUPONES[cuponNuevo].titulo.replace('Cupón: ', '')}</b><br><small>Míralo en Correo → Mis cupones</small></p>` : ''}
      <button class="btn-oro grande" id="jOtra">Jugar otra vez</button><button class="btn-sec" id="jSalir">Volver</button></div>`;
    capaJ.classList.remove('oculto');
    if (est === 3) lluviaEmoji(cont);
    capaJ.querySelector('#jOtra').onclick = empezar;
    capaJ.querySelector('#jSalir').onclick = () => c.cerrar();
  }

  const entrada = tipo => e => { if (jugando && juego && juego[tipo]) { const r = canvas.getBoundingClientRect(); juego[tipo](e.clientX - r.left, e.clientY - r.top, e); } };
  canvas.addEventListener('pointerdown', entrada('abajo'));
  canvas.addEventListener('pointermove', entrada('mover'));
  canvas.addEventListener('pointerup', entrada('arriba'));

  const bucle = ahora => {
    if (!vivo) return; requestAnimationFrame(bucle);
    const dt = Math.min(0.04, (ahora - t0) / 1000); t0 = ahora;
    if (juego) { if (jugando) juego.actualizar(dt); juego.dibujar(g, ahora / 1000); }
    else { fondoNoche(g, W, H, ahora / 1000); }
  };
  requestAnimationFrame(bucle);
  pantallaInicio();
  return () => { vivo = false; window.removeEventListener('resize', ajustar); };
}

function lluviaEmoji(cont) {
  const d = document.createElement('div'); d.className = 'corazones'; cont.appendChild(d);
  for (let i = 0; i < 30; i++) { const h = document.createElement('i'); h.textContent = ['⭐', '🎉', '🎁', '✨'][i % 4]; h.style.left = Math.random() * 100 + '%'; h.style.animationDelay = (Math.random() * 3) + 's'; d.appendChild(h); }
  setTimeout(() => d.remove(), 9000);
}

// =========================================================
const CREADORES = {
  // ---------------- ATRAPA REGALOS ----------------
  atrapa({ W, H, efectos, fin, hud }) {
    let x = W() / 2, puntos = 0, vidas = 3, tiempo = 0, caen = [], prox = 0, fx = [];
    const pintarHud = () => hud(`🎁 <b>${puntos}</b> &nbsp; ${'❤️'.repeat(vidas)}${'🤍'.repeat(3 - vidas)}`);
    pintarHud();
    return {
      abajo(px) { x = px; }, mover(px, py, e) { if (e.buttons || e.pointerType === 'touch') x = px; },
      actualizar(dt) {
        tiempo += dt; prox -= dt;
        const vel = 200 + tiempo * 11;
        if (prox <= 0) {
          prox = Math.max(0.24, 0.75 - tiempo * 0.015);
          const r = Math.random(), pc = 0.16 + Math.min(0.2, tiempo * 0.004);
          caen.push({ x: 30 + Math.random() * (W() - 60), y: -30, v: vel * (0.8 + Math.random() * 0.7), tipo: r < pc ? 'carbon' : r < pc + 0.07 ? 'estrella' : 'regalo', color: COLORES[(Math.random() * 5) | 0], giro: Math.random() * 6 });
        }
        const by = H() - 90;
        for (let i = caen.length - 1; i >= 0; i--) {
          const o = caen[i]; o.y += o.v * dt; o.giro += dt * 2;
          if (o.y > by - 20 && o.y < by + 25 && Math.abs(o.x - x) < 46) {
            caen.splice(i, 1);
            if (o.tipo === 'carbon') { vidas--; efectos.boom(1); fx.push({ x: o.x, y: by, t: 0.8, txt: '-❤️' }); if (vidas <= 0) { fin(puntos); } }
            else { const p = o.tipo === 'estrella' ? 5 : 1; puntos += p; efectos.campana(800 + Math.random() * 600, 0.2); fx.push({ x: o.x, y: by - 30, t: 0.8, txt: '+' + p }); }
            pintarHud(); continue;
          }
          if (o.y > H() + 40) { caen.splice(i, 1); if (o.tipo === 'regalo') { /* se cayó, no pasa nada */ } }
        }
        fx.forEach(f => { f.t -= dt; f.y -= 40 * dt; }); fx = fx.filter(f => f.t > 0);
      },
      dibujar(g, t) {
        fondoNoche(g, W(), H(), t);
        g.fillStyle = '#e8eeff'; g.fillRect(0, H() - 50, W(), 50);
        caen.forEach(o => {
          g.save(); g.translate(o.x, o.y); g.rotate(Math.sin(o.giro) * 0.3);
          if (o.tipo === 'regalo') regalo(g, 0, 0, 34, o.color);
          else if (o.tipo === 'estrella') estrella(g, 0, 0, 20);
          else { g.fillStyle = '#222'; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.fillStyle = '#444'; g.beginPath(); g.arc(-5, -5, 5, 0, 7); g.fill(); }
          g.restore();
        });
        // trineo
        const by = H() - 90;
        g.fillStyle = '#d62839'; g.beginPath(); g.moveTo(x - 55, by - 10); g.lineTo(x + 50, by - 10); g.quadraticCurveTo(x + 62, by + 18, x + 40, by + 22); g.lineTo(x - 50, by + 22); g.closePath(); g.fill();
        g.fillStyle = '#ffd166'; g.fillRect(x - 55, by - 14, 105, 6);
        g.strokeStyle = '#ffd166'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 60, by + 32); g.lineTo(x + 50, by + 32); g.quadraticCurveTo(x + 70, by + 32, x + 66, by + 18); g.stroke();
        g.font = 'bold 22px Trebuchet MS'; g.textAlign = 'center';
        fx.forEach(f => { g.globalAlpha = f.t / 0.8; g.fillStyle = f.txt[0] === '+' ? '#ffd166' : '#ff6b6b'; g.fillText(f.txt, f.x, f.y); }); g.globalAlpha = 1;
      }
    };
  },

  // ---------------- CARRERA DEL MUÑECO ----------------
  carrera({ W, H, efectos, fin, hud }) {
    const suelo = () => H() - 110;
    let y = 0, vy = 0, saltos = 0, dist = 0, estrellas = 0, vel = 320, obst = [], items = [], prox = 1.2, proxE = 0.8, terminado = false, cielo = 0;
    const pintar = () => hud(`🏃 <b>${Math.floor(dist / 10)}</b> m &nbsp; ⭐ <b>${estrellas}</b>`);
    pintar();
    const px = () => Math.min(120, W() * 0.25);
    return {
      abajo() { if (saltos < 2) { vy = saltos ? 560 : 640; saltos++; efectos.pop(); } },
      actualizar(dt) {
        if (terminado) return;
        vel += dt * 14; dist += vel * dt; cielo += vel * dt * 0.1;
        vy -= 1700 * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; saltos = 0; }
        prox -= dt; proxE -= dt;
        if (prox <= 0) { prox = 0.7 + Math.random() * 0.9 - Math.min(0.35, dist / 15000); const tp = ['muneco', 'regalos', 'baston'][(Math.random() * 3) | 0]; obst.push({ x: W() + 40, tipo: tp }); if (Math.random() < 0.3 + Math.min(0.3, dist / 12000)) obst.push({ x: W() + 40 + 70 + Math.random() * 40, tipo: tp === 'muneco' ? 'baston' : 'muneco' }); }
        if (proxE <= 0) { proxE = 0.6 + Math.random() * 0.9; items.push({ x: W() + 40, y: 60 + Math.random() * 130 }); }
        const yJ = suelo() - y;
        obst.forEach(o => o.x -= vel * dt); items.forEach(o => o.x -= vel * dt);
        obst = obst.filter(o => o.x > -60); items = items.filter(o => o.x > -40 && !o.tomado);
        for (const o of obst) {
          const ancho = o.tipo === 'regalos' ? 44 : 30, alto = o.tipo === 'muneco' ? 58 : o.tipo === 'regalos' ? 40 : 52;
          if (Math.abs(o.x - px()) < ancho / 2 + 12 && yJ > suelo() - alto + 6) { terminado = true; efectos.boom(1); setTimeout(() => fin(Math.floor(dist / 10) + estrellas * 10), 500); return; }
        }
        for (const it of items) if (Math.abs(it.x - px()) < 30 && Math.abs((suelo() - it.y) - (yJ - 40)) < 40) { it.tomado = true; estrellas++; efectos.campana(1200 + Math.random() * 400, 0.2); }
        pintar();
      },
      dibujar(g, t) {
        fondoNoche(g, W(), H(), t);
        // montañas lejanas
        g.fillStyle = '#1d2a66';
        for (let i = -1; i < 6; i++) { const bx = i * 220 - (cielo % 220); g.beginPath(); g.moveTo(bx, suelo()); g.lineTo(bx + 110, suelo() - 140); g.lineTo(bx + 220, suelo()); g.fill(); }
        g.fillStyle = '#e8eeff'; g.fillRect(0, suelo(), W(), H() - suelo());
        g.fillStyle = '#c9d3f5'; for (let i = 0; i < 20; i++) { const bx = (i * 80 - dist * 1) % (W() + 80); g.fillRect((bx + W() + 80) % (W() + 80) - 40, suelo() + 10, 30, 4); }
        obst.forEach(o => {
          if (o.tipo === 'muneco') munecoNieve(g, o.x, suelo(), 70);
          else if (o.tipo === 'regalos') { regalo(g, o.x - 10, suelo() - 14, 28, '#2a9d8f'); regalo(g, o.x + 10, suelo() - 14, 26, '#e63946'); regalo(g, o.x, suelo() - 36, 22, '#c77dff'); }
          else { g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(o.x, suelo()); g.lineTo(o.x, suelo() - 40); g.arc(o.x + 9, suelo() - 40, 9, Math.PI, 0); g.stroke(); g.strokeStyle = '#e63946'; g.setLineDash([6, 6]); g.stroke(); g.setLineDash([]); }
        });
        items.forEach(it => estrella(g, it.x, suelo() - it.y, 14 + Math.sin(t * 6) * 2));
        munequito(g, px(), suelo() - y, 56, t, y > 0);
      }
    };
  },

  // ---------------- GUERRA DE NIEVE ----------------
  nieve({ W, H, efectos, fin, hud }) {
    let puntos = 0, tiempo = 40, objetivos = [], bolas = [], prox = 0.4, fx = [], terminado = false;
    const muros = () => { const n = 4, arr = []; for (let i = 0; i < n; i++) arr.push({ x: W() * (i + 0.5) / n, y: H() * 0.42 + (i % 2) * H() * 0.16 }); return arr; };
    const pintar = () => hud(`❄️ <b>${puntos}</b> &nbsp; ⏱️ <b>${Math.ceil(tiempo)}</b>s`);
    pintar();
    return {
      abajo(x, y) {
        bolas.push({ x0: W() / 2, y0: H() - 40, x1: x, y1: y, t: 0 });
        efectos.silbido && efectos.pop();
      },
      actualizar(dt) {
        if (terminado) return;
        tiempo -= dt; if (tiempo <= 0) { tiempo = 0; terminado = true; pintar(); setTimeout(() => fin(puntos), 400); return; }
        prox -= dt;
        const ms = muros();
        if (prox <= 0 && objetivos.length < 5) {
          prox = 0.4 + Math.random() * 0.5;
          const m = (Math.random() * ms.length) | 0;
          if (!objetivos.find(o => o.m === m)) {
            const r = Math.random();
            objetivos.push({ m, tipo: r < 0.28 ? 'noel' : r < 0.55 ? 'duende' : 'muneco', sube: 0, vida: r < 0.55 ? 0.85 : 1.25, golpe: 0, dx: (Math.random() - 0.5) * 60 });
          }
        }
        objetivos.forEach(o => { o.sube = Math.min(1, o.sube + dt * 5); o.vida -= dt; if (o.golpe > 0) o.golpe -= dt; });
        objetivos = objetivos.filter(o => o.vida > 0 || o.golpe > 0);
        for (let i = bolas.length - 1; i >= 0; i--) {
          const b = bolas[i]; b.t += dt * 3.2;
          if (b.t >= 1) {
            bolas.splice(i, 1);
            const hit = objetivos.find(o => o.golpe <= 0 && o.vida > 0 && Math.abs(ms[o.m].x + o.dx - b.x1) < 36 && b.y1 > ms[o.m].y - 95 && b.y1 < ms[o.m].y + 10);
            fx.push({ x: b.x1, y: b.y1, t: 0.5, txt: '' });
            if (hit) {
              hit.golpe = 0.5; hit.vida = 0;
              const p = hit.tipo === 'noel' ? -5 : hit.tipo === 'duende' ? 2 : 1;
              puntos = Math.max(0, puntos + p); fx.push({ x: b.x1, y: b.y1 - 40, t: 0.9, txt: (p > 0 ? '+' : '') + p });
              if (p > 0) efectos.campana(900, 0.25); else efectos.boom(1);
              pintar();
            }
          }
        }
        fx.forEach(f => f.t -= dt); fx = fx.filter(f => f.t > 0);
        pintar();
      },
      dibujar(g, t) {
        fondoNoche(g, W(), H(), t);
        const suelo = g.createLinearGradient(0, H() * 0.45, 0, H());
        suelo.addColorStop(0, '#5f74b8'); suelo.addColorStop(1, '#9fb0e0');
        g.fillStyle = suelo; g.fillRect(0, H() * 0.45, W(), H());
        const ms = muros();
        ms.forEach((m, k) => {
          objetivos.filter(o => o.m === k).forEach(o => {
            const y = m.y + 10 - o.sube * 70 + (o.golpe > 0 ? (0.5 - o.golpe) * 120 : 0), x = m.x + o.dx;
            g.save(); if (o.golpe > 0) { g.translate(x, y); g.rotate((0.5 - o.golpe) * 3); g.translate(-x, -y); }
            if (o.tipo === 'muneco') munecoNieve(g, x, y + 20, 90);
            else if (o.tipo === 'duende') munequito(g, x, y + 20, 62, t, true);
            else papaNoel(g, x, y + 20, 80);
            g.restore();
          });
          // muro de nieve
          g.fillStyle = '#f7f9ff'; g.beginPath(); g.ellipse(m.x, m.y + 12, 70, 30, 0, Math.PI, 0); g.fill();
          g.fillRect(m.x - 70, m.y + 12, 140, 26); g.fillStyle = '#d5def8'; g.fillRect(m.x - 70, m.y + 34, 140, 6);
        });
        bolas.forEach(b => {
          const x = b.x0 + (b.x1 - b.x0) * b.t, y = b.y0 + (b.y1 - b.y0) * b.t - Math.sin(b.t * Math.PI) * 80, r = 14 - b.t * 6;
          g.fillStyle = '#fff'; g.strokeStyle = '#b8c4ea'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
        });
        fx.forEach(f => {
          if (f.txt) { g.globalAlpha = f.t / 0.9; g.font = 'bold 26px Trebuchet MS'; g.textAlign = 'center'; g.fillStyle = f.txt[0] === '-' ? '#ff6b6b' : '#ffd166'; g.fillText(f.txt, f.x, f.y); }
          else { g.globalAlpha = f.t / 0.5; g.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { const a = i * 0.8; g.beginPath(); g.arc(f.x + Math.cos(a) * (0.5 - f.t) * 60, f.y + Math.sin(a) * (0.5 - f.t) * 60, 4, 0, 7); g.fill(); } }
          g.globalAlpha = 1;
        });
        // mano que lanza
        g.fillStyle = '#fff'; g.beginPath(); g.arc(W() / 2, H() - 30, 18, 0, 7); g.fill();
      }
    };
  },

  // ---------------- COMBINA LAS BOLAS ----------------
  bolas({ W, H, efectos, fin, hud }) {
    const N = 7, NC = 6;
    let grilla = [], movs = 20, puntos = 0, sel = null, ocupado = false, anims = [], terminado = false, combo = 0;
    const nuevo = () => (Math.random() * NC) | 0;
    for (let f = 0; f < N; f++) { grilla[f] = []; for (let c = 0; c < N; c++) { let v; do { v = nuevo(); } while ((c >= 2 && grilla[f][c - 1].v === v && grilla[f][c - 2].v === v) || (f >= 2 && grilla[f - 1][c].v === v && grilla[f - 2][c].v === v)); grilla[f][c] = { v, dy: 0, esc: 1 }; } }
    const geo = () => { const tam = Math.min(W() - 24, H() - 170) / N; return { tam, x0: (W() - tam * N) / 2, y0: Math.max(90, (H() - tam * N) / 2 + 20) }; };
    const pintar = () => hud(`🔴 <b>${puntos}</b> &nbsp; 👆 <b>${movs}</b> movimientos`);
    pintar();
    const celda = (x, y) => { const { tam, x0, y0 } = geo(); const c = Math.floor((x - x0) / tam), f = Math.floor((y - y0) / tam); return f >= 0 && f < N && c >= 0 && c < N ? { f, c } : null; };
    function buscar() {
      const marca = new Set();
      for (let f = 0; f < N; f++) for (let c = 0; c < N - 2; c++) { const v = grilla[f][c].v; if (v >= 0 && grilla[f][c + 1].v === v && grilla[f][c + 2].v === v) { let k = c; while (k < N && grilla[f][k].v === v) marca.add(f * N + k++); } }
      for (let c = 0; c < N; c++) for (let f = 0; f < N - 2; f++) { const v = grilla[f][c].v; if (v >= 0 && grilla[f + 1][c].v === v && grilla[f + 2][c].v === v) { let k = f; while (k < N && grilla[k][c].v === v) marca.add(k++ * N + c); } }
      return marca;
    }
    const espera = ms => new Promise(r => setTimeout(r, ms));
    async function resolver() {
      combo = 0;
      while (true) {
        const m = buscar(); if (!m.size) break;
        combo++;
        puntos += m.size * 10 * combo + (m.size > 3 ? (m.size - 3) * 30 : 0);
        efectos.campana(700 + combo * 150, 0.25); if (combo > 1) efectos.magia();
        m.forEach(k => grilla[(k / N) | 0][k % N].esc = 0.999);
        await espera(220);
        m.forEach(k => grilla[(k / N) | 0][k % N].v = -1);
        // gravedad
        for (let c = 0; c < N; c++) {
          let escribir = N - 1;
          for (let f = N - 1; f >= 0; f--) if (grilla[f][c].v >= 0) { const o = grilla[f][c]; if (escribir !== f) { grilla[escribir][c] = { v: o.v, dy: escribir - f, esc: 1 }; } else o.dy = 0; escribir--; }
          for (let f = escribir; f >= 0; f--) grilla[f][c] = { v: nuevo(), dy: escribir + 1, esc: 1 };
        }
        pintar();
        await espera(260);
      }
    }
    async function intercambiar(a, b) {
      ocupado = true;
      const t = grilla[a.f][a.c]; grilla[a.f][a.c] = grilla[b.f][b.c]; grilla[b.f][b.c] = t;
      if (!buscar().size) { await espera(180); const t2 = grilla[a.f][a.c]; grilla[a.f][a.c] = grilla[b.f][b.c]; grilla[b.f][b.c] = t2; efectos.pop(); ocupado = false; return; }
      movs--; pintar();
      await resolver();
      ocupado = false;
      if (movs <= 0 && !terminado) { terminado = true; setTimeout(() => fin(puntos), 500); }
    }
    let inicio = null;
    return {
      abajo(x, y) { if (ocupado || terminado) return; const k = celda(x, y); if (!k) return; if (sel && Math.abs(sel.f - k.f) + Math.abs(sel.c - k.c) === 1) { const s = sel; sel = null; intercambiar(s, k); return; } sel = k; inicio = { x, y }; },
      mover(x, y) {
        if (!inicio || !sel || ocupado) return;
        const dx = x - inicio.x, dy = y - inicio.y, { tam } = geo();
        if (Math.max(Math.abs(dx), Math.abs(dy)) < tam * 0.4) return;
        const k = Math.abs(dx) > Math.abs(dy) ? { f: sel.f, c: sel.c + Math.sign(dx) } : { f: sel.f + Math.sign(dy), c: sel.c };
        inicio = null;
        if (k.f >= 0 && k.f < N && k.c >= 0 && k.c < N) { const s = sel; sel = null; intercambiar(s, k); }
      },
      arriba() { inicio = null; },
      actualizar(dt) {
        for (let f = 0; f < N; f++) for (let c = 0; c < N; c++) { const o = grilla[f][c]; if (o.dy > 0) o.dy = Math.max(0, o.dy - dt * 9); if (o.esc < 1) o.esc = Math.max(0, o.esc - dt * 5); }
      },
      dibujar(g, t) {
        fondoNoche(g, W(), H(), t);
        const { tam, x0, y0 } = geo();
        g.fillStyle = 'rgba(255,255,255,.08)'; g.strokeStyle = 'rgba(255,209,102,.5)'; g.lineWidth = 2;
        g.beginPath(); g.roundRect ? g.roundRect(x0 - 8, y0 - 8, tam * N + 16, tam * N + 16, 16) : g.rect(x0 - 8, y0 - 8, tam * N + 16, tam * N + 16); g.fill(); g.stroke();
        for (let f = 0; f < N; f++) for (let c = 0; c < N; c++) {
          const o = grilla[f][c]; if (o.v < 0) continue;
          const x = x0 + c * tam + tam / 2, y = y0 + (f - o.dy) * tam + tam / 2 + 3;
          const s = sel && sel.f === f && sel.c === c ? 1.12 + Math.sin(t * 10) * 0.05 : 1;
          bola(g, x, y, tam * 0.36 * s * o.esc, COLORES[o.v], s > 1 ? 1 : 0);
        }
        if (combo > 1) { g.font = 'bold 28px Georgia'; g.textAlign = 'center'; g.fillStyle = '#ffd166'; g.fillText(`¡Combo x${combo}!`, W() / 2, y0 - 22); }
      }
    };
  }
};
