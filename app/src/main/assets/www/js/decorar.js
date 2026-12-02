// ==========================================================
//  decorar.js — Hoja para decorar tu árbol: colores, tamaño,
//  luces, figuritas y la ropa de tu muñequita. Lo que haces
//  se guarda y le aparece también a la otra persona.
// ==========================================================
import * as nube from './nube.js';
import { asegurarYo } from './conexion.js';
import { FOLLAJES, LUCES, GUIRNALDAS, MATERAS, ROPAS, TAMANOS, ARBOL_DEF, MAX_ADORNOS } from './arboles.js';
import { ADORNOS } from './adornos.js';

const hex = n => '#' + n.toString(16).padStart(6, '0');
let hoja = null, cfg = null, quien = '', tipo = '', E = null, FX = null, AV = () => {};

export const decorando = () => !!hoja;

/** Cómo decoró su árbol esa persona (o el árbol básico si aún no lo toca). */
export function cfgGuardada(q) { const d = nube.leer('arboles', q); return d ? d.datos : {}; }

function guardar() { nube.guardarDoc('arboles', quien, cfg); E.aplicarArbol(quien, cfg); }

export function abrirDecorador(escena, avisar, efectos, alCerrar = () => {}) {
  if (hoja) return;
  E = escena; FX = efectos; AV = avisar;
  asegurarYo(() => {
    quien = nube.yo(); tipo = '';
    const g = cfgGuardada(quien), def = ARBOL_DEF[quien];
    cfg = { ...def, ...g, adornos: [...((g && g.adornos) || [])], muneca: { ...def.muneca, ...((g && g.muneca) || {}) } };
    escena.verArbol(quien); escena.giroPausa = true;
    hoja = document.createElement('div'); hoja.className = 'deco-hoja'; document.body.appendChild(hoja);
    hoja._cerrar = alCerrar;
    pintar();
  });
}
export function cerrarDecorador() {
  if (!hoja) return;
  const f = hoja._cerrar; hoja.remove(); hoja = null; if (E) E.giroPausa = false; tipo = '';
  f && f();
}

const sw = (lista, actual, attr, esHex) => lista.map((c, k) => `<button class="sw ${k === actual ? 'on' : ''}" ${attr}="${k}" style="background:${esHex ? c : hex(c)}"></button>`).join('');

function pintar() {
  const P = nube.persona(quien), y = hoja.querySelector('.deco-cuerpo');
  const scroll = y ? y.scrollTop : 0;
  hoja.innerHTML = `<div class="deco-cab"><b>🎄 Árbol ${quien === 'monito' ? 'del Monito' : 'de Alejita'} ${P.emoji}</b><button class="btn-oro" data-listo="1">✔ Listo</button></div>
  <div class="deco-cuerpo">
    <h4>🎨 Color del árbol</h4><div class="sws">${FOLLAJES.map((f, k) => `<button class="sw ${k === cfg.verde ? 'on' : ''}" data-v="${k}" title="${f.n}" style="background:${hex(f.a || f.c)}"></button>`).join('')}</div>
    <h4>📏 Tamaño</h4><div class="fila">${TAMANOS.map((t, k) => `<button class="${k === cfg.tam ? 'on' : ''}" data-t="${k}">${t.n}</button>`).join('')}</div>
    <h4>💡 Luces</h4><div class="fila">${LUCES.map((l, k) => `<button class="${k === cfg.luces ? 'on' : ''}" data-l="${k}">${l.e} ${l.n}</button>`).join('')}</div>
    <h4>✨ Guirnalda</h4><div class="sws">${sw(GUIRNALDAS, cfg.guirnalda, 'data-g')}</div>
    <h4>🪴 Maceta</h4><div class="sws">${sw(MATERAS, cfg.matera, 'data-m')}</div>
    <h4>🧸 Figuritas <small>(${cfg.adornos.length}/${MAX_ADORNOS})</small></h4>
    <div class="fila adornos">${Object.entries(ADORNOS).map(([k, a]) => `<button class="${k === tipo ? 'on' : ''}" data-a="${k}" title="${a.nombre}">${a.emoji}</button>`).join('')}</div>
    <p class="deco-pista">${tipo ? `Toca el árbol para colgar ${ADORNOS[tipo].emoji} ${ADORNOS[tipo].nombre}. Toca una figurita para quitarla.` : 'Elige una figurita y toca el árbol para colgarla.'}</p>
    <div class="fila"><button data-q="ultima">↶ Quitar la última</button><button data-q="todas">🧹 Quitar todas</button></div>
    <h4>🪆 Tu muñequita</h4>
    <p class="deco-pista">Ropa</p><div class="sws">${sw(ROPAS, ROPAS.indexOf(cfg.muneca.ropa), 'data-r', true)}</div>
    <p class="deco-pista">Gorro y botas</p><div class="sws">${sw(ROPAS, ROPAS.indexOf(cfg.muneca.extra), 'data-e', true)}</div>
  </div>`;
  hoja.querySelector('.deco-cuerpo').scrollTop = scroll;
  const on = (s, f) => hoja.querySelectorAll(s).forEach(b => b.onclick = () => { f(b); FX && FX.pop && FX.pop(); });
  on('[data-listo]', () => cerrarDecorador());
  on('[data-v]', b => { cfg.verde = +b.dataset.v; guardar(); pintar(); });
  on('[data-t]', b => { cfg.tam = +b.dataset.t; guardar(); E.verArbol(quien); pintar(); });
  on('[data-l]', b => { cfg.luces = +b.dataset.l; guardar(); pintar(); });
  on('[data-g]', b => { cfg.guirnalda = +b.dataset.g; guardar(); pintar(); });
  on('[data-m]', b => { cfg.matera = +b.dataset.m; guardar(); pintar(); });
  on('[data-a]', b => { tipo = tipo === b.dataset.a ? '' : b.dataset.a; pintar(); });
  on('[data-q]', b => { if (b.dataset.q === 'ultima') cfg.adornos.pop(); else cfg.adornos = []; guardar(); pintar(); });
  on('[data-r]', b => { cfg.muneca = { ...cfg.muneca, ropa: ROPAS[+b.dataset.r] }; guardar(); pintar(); });
  on('[data-e]', b => { cfg.muneca = { ...cfg.muneca, extra: ROPAS[+b.dataset.e] }; guardar(); pintar(); });
}

/** Toque en el árbol mientras se decora. Devuelve true si se encargó del toque. */
export function alToque(x, y) {
  if (!hoja) return false;
  const r = E.puntoEnArbol(quien, x, y);
  if (!r) return true;
  if (r.accion === 'quitar') { cfg.adornos.splice(r.indice, 1); guardar(); pintar(); FX.pop && FX.pop(); }
  else if (tipo) {
    if (cfg.adornos.length >= MAX_ADORNOS) { AV('Ya no caben más figuritas 🎄'); return true; }
    cfg.adornos.push({ t: tipo, x: r.x, y: r.y, z: r.z }); guardar(); pintar(); FX.campana && FX.campana(900 + (cfg.adornos.length % 8) * 80, 0.25);
  }
  return true;
}
