// ==========================================================
//  regalitos.js — Colección de pequeños regalos navideños.
//  30 mensajes para Alejita repartidos en regalos sorpresa,
//  sobrecitos, adornos escondidos y frasquitos de sonrisas.
//  Cada uno se abre como una tarjeta que se desenrolla.
// ==========================================================
import { estado, guardar } from './estado.js';
import { PRUEBA } from './fecha.js';
import { REGALITOS } from './regalitos_datos.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const msg = n => REGALITOS.find(r => r.n === n);

// Reparto de los 30 mensajes (el 30 queda para el último regalo)
const GRUPOS = {
  regalos: [1, 3, 4, 5, 6, 7, 10, 16, 20, 23],
  sobres: [11, 12, 13, 15, 22, 26, 27, 28, 29],
  adornos: [8, 9, 14, 19, 21],
  sonrisas: [2, 17, 18, 24, 25]
};
const ULTIMO = 30;

// Estilos: mismos colores (rosa, dorado, rojo, blanco), cada uno con su detalle
const CAJAS = [
  { c1: '#ff7eb6', c2: '#ffffff', d: '🌻', p: 'liso' }, { c1: '#d62839', c2: '#ffd166', d: '🌹', p: 'puntos' }, { c1: '#ffffff', c2: '#ff7eb6', d: '🍓', p: 'rayas' },
  { c1: '#ffd6e8', c2: '#d62839', d: '🕯️', p: 'corazones' }, { c1: '#ffd166', c2: '#d62839', d: '🍯', p: 'liso' }, { c1: '#e8478f', c2: '#ffe7a8', d: '💗', p: 'rayas' },
  { c1: '#fff0f5', c2: '#e8478f', d: '🌸', p: 'puntos' }, { c1: '#b3122e', c2: '#ffffff', d: '⭐', p: 'corazones' }, { c1: '#ffb3d1', c2: '#ffd166', d: '🎀', p: 'liso' }, { c1: '#f6e3c4', c2: '#d6336c', d: '🧸', p: 'puntos' }
];
const SOBRES = [
  { c: '#fff0f5', s: '#d62839', d: '🌹' }, { c: '#ffd6e8', s: '#ffd166', d: '🌻' }, { c: '#ffffff', s: '#e8478f', d: '🍓' }, { c: '#f6e3c4', s: '#d62839', d: '💗' },
  { c: '#ffe0ec', s: '#b3122e', d: '🕯️' }, { c: '#fff7e0', s: '#e8478f', d: '🍯' }, { c: '#fde2e4', s: '#d4a017', d: '⭐' }, { c: '#ffffff', s: '#d62839', d: '🌸' }, { c: '#ffd9e6', s: '#d4a017', d: '❤️' }
];
const BOLAS = [
  { c: '#ff7eb6', d: '🌻' }, { c: '#d62839', d: '🌹' }, { c: '#ffd166', d: '🕯️' }, { c: '#fff0f5', d: '🍓' }, { c: '#f6c453', d: '🍯' }
];

function celda(clase, estilo, n, contenido, extra = '') {
  const hecho = estado().regalitos.includes(n);
  return `<button class="rg-celda ${clase} ${hecho ? 'abierto' : ''}" data-n="${n}" style="${estilo}" aria-label="Regalito ${n}">${contenido}${hecho ? '<b class="rg-ok">✓</b>' : ''}${extra}</button>`;
}

export function abrirRegalitos(cont, c) {
  const raiz = document.createElement('div'); raiz.className = 'regalitos'; cont.appendChild(raiz);

  function ultimoLibre() { if (PRUEBA) return true; const ab = estado().regalitos; return GRUPOS.regalos.concat(GRUPOS.sobres, GRUPOS.adornos, GRUPOS.sonrisas).every(n => ab.includes(n)); }

  function pintar() {
    const ab = estado().regalitos, libre = ultimoLibre();
    raiz.innerHTML = `
      <div class="rg-cab"><h2>🎀 Regalitos de Navidad</h2>
        <p>Cada regalito guarda un mensaje para ti. Ábrelos con calma, uno por uno.</p>
        <div class="rg-barra"><i style="width:${ab.length / 30 * 100}%"></i></div><small>${ab.length} de 30 abiertos</small></div>
      <h3>🎁 Regalos sorpresa</h3>
      <div class="rg-fila">${GRUPOS.regalos.map((n, i) => { const e = CAJAS[i]; return celda(`rg-caja p-${e.p}`, `--c1:${e.c1};--c2:${e.c2}`, n, `<span class="tapa"></span><span class="lazo"></span><em>${e.d}</em>`); }).join('')}</div>
      <h3>💌 Sobrecitos</h3>
      <div class="rg-fila">${GRUPOS.sobres.map((n, i) => { const e = SOBRES[i]; return celda('rg-sobre', `--c1:${e.c};--c2:${e.s}`, n, `<span class="solapa"></span><em>${e.d}</em>`); }).join('')}
        ${celda('rg-sobre ultimo' + (libre ? '' : ' bloqueado'), '--c1:#fff7e0;--c2:#d4a017', ULTIMO, `<span class="solapa"></span><em>${libre ? '🌟' : '🔒'}</em>`, '<small class="rg-ult">El último</small>')}</div>
      <h3>🎄 Escondidos entre los adornos</h3>
      <div class="rg-rama"><div class="rg-fila">${GRUPOS.adornos.map((n, i) => { const e = BOLAS[i]; return celda('rg-adorno', `--c1:${e.c}`, n, `<span class="gancho"></span><em>${e.d}</em>`); }).join('')}</div></div>
      <h3>😊 Ábrelo cuando necesites una sonrisa</h3>
      <div class="rg-fila">${GRUPOS.sonrisas.map((n, i) => celda('rg-frasco', `--c1:${['#ffd6e8', '#fff0c8', '#ffe0ec', '#ffefd6', '#fde2e4'][i]}`, n, `<span class="tapa"></span><em>${['😊', '🌻', '💗', '🍓', '✨'][i]}</em><small>sonrisa</small>`)).join('')}</div>
      <p class="rg-pie">${libre ? 'Ya abriste todos… falta el último 🌟' : 'El último regalito se abre cuando hayas abierto todos los demás.'}</p>`;
    raiz.querySelectorAll('.rg-celda').forEach(b => b.onclick = () => tocar(+b.dataset.n, b));
  }

  function tocar(n, el) {
    if (n === ULTIMO && el.classList.contains('bloqueado')) { c.efectos.pop(); c.avisar('Primero abre todos los demás regalitos 🎁'); return; }
    el.classList.add('sacude'); c.efectos.pop();
    setTimeout(() => abrirTarjeta(n), 380);
  }

  function abrirTarjeta(n) {
    const r = msg(n); if (!r) return;
    const primera = !estado().regalitos.includes(n);
    const v = document.createElement('div'); v.className = 'rg-abrir'; raiz.appendChild(v);
    v.innerHTML = `<div class="rg-rollo"><div class="rg-papel">
        <i class="r1">🌻</i><i class="r2">🌹</i><i class="r3">🕯️</i><i class="r4">🍓</i>
        <div class="rg-num">${String(r.n).padStart(2, '0')}</div>
        <h3>${esc(r.t)}</h3><div class="rg-nav">🎄 Navidad</div>
        <p>${esc(r.m)}</p>
        <div class="rg-det">💗 · 🍯 · 💗</div></div>
        <span class="cinta"></span></div>
      <button class="btn-oro">Cerrar</button>`;
    c.efectos.campana(784 + (n % 7) * 60, 0.3); setTimeout(() => c.efectos.magia(), 500);
    requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add('desenrolla')));
    v.querySelector('button').onclick = () => {
      v.remove();
      if (primera) { estado().regalitos.push(n); guardar(); pintar(); if (n === ULTIMO) lluvia(); else if (estado().regalitos.length === 29) c.avisar('🌟 ¡Se abrió el último regalito!'); }
    };
  }
  function lluvia() {
    c.efectos.fanfarria();
    const d = document.createElement('div'); d.className = 'corazones'; raiz.appendChild(d);
    for (let i = 0; i < 30; i++) { const h = document.createElement('i'); h.textContent = ['❤️', '🌻', '💗', '✨', '🍓'][i % 5]; h.style.left = Math.random() * 100 + '%'; h.style.animationDelay = (Math.random() * 3) + 's'; d.appendChild(h); }
    setTimeout(() => d.remove(), 9000);
  }
  pintar();
  return () => { raiz.remove(); };
}
