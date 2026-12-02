// ==========================================================
//  album.js — Álbum de recuerdos: fotos con marcos navideños,
//  un mensaje para cada recuerdo y modo presentación.
//  Las fotos se guardan en el celular (IndexedDB).
// ==========================================================
import { archivos, reducirFoto } from './estado.js';
import * as nube from './nube.js';
import { abrirConexion } from './conexion.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MARCOS = ['rosa', 'rojo', 'rosa2', 'verde', 'oro', 'plata'];
const ADORNOS = ['🎄', '❄️', '⭐', '🎁', '🔔', '🌻'];

export function abrirAlbum(cont, c) {
  const raiz = document.createElement('div'); raiz.className = 'album'; cont.appendChild(raiz);
  raiz.innerHTML = `
    <div class="album-cab"><h2>📷 Álbum de recuerdos</h2><p>Cada foto puede guardar un mensaje. <span id="albEstado">Todo queda guardado en este celular.</span></p>
      <div class="fila"><label class="btn-oro">➕ Agregar fotos<input type="file" accept="image/*" multiple hidden></label>
      <button class="btn-sec" id="albPresentar">▶️ Presentación</button></div>
      <div class="fila"><button class="btn-sec" id="albCompartir">👥 Compartir con otra persona</button></div></div>
    <div class="album-grilla" id="albGrilla"></div>`;
  const grilla = raiz.querySelector('#albGrilla');
  let fotos = [], urls = [];
  const limpiarUrls = () => { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
  const url = b => { const u = URL.createObjectURL(b); urls.push(u); return u; };

  async function pintar() {
    limpiarUrls();
    fotos = await archivos.listar('fotos');
    if (!fotos.length) { grilla.innerHTML = '<p class="album-vacio">Todavía no hay recuerdos.<br>Toca <b>➕ Agregar fotos</b> para empezar 🎄</p>'; return; }
    grilla.innerHTML = '';
    fotos.forEach((f, i) => {
      const fig = document.createElement('figure');
      fig.className = 'polaroid ' + MARCOS[i % MARCOS.length];
      fig.style.setProperty('--giro', ((i * 37) % 9 - 4) + 'deg');
      fig.style.animationDelay = (i * 0.06) + 's';
      fig.innerHTML = `<span class="adorno">${ADORNOS[i % ADORNOS.length]}</span><img src="${url(f.blob)}" alt="Recuerdo"><figcaption>${f.mensaje ? esc(f.mensaje) : '<i>Toca para escribir un recuerdo</i>'}</figcaption>`;
      fig.onclick = () => ver(i);
      grilla.appendChild(fig);
    });
  }

  function ver(i) {
    const f = fotos[i]; if (!f) return;
    const v = document.createElement('div'); v.className = 'album-ver'; raiz.appendChild(v);
    v.innerHTML = `<div class="marco-grande ${MARCOS[i % MARCOS.length]}"><img src="${url(f.blob)}" alt="Recuerdo">
        <p class="msj">${f.mensaje ? esc(f.mensaje) : '<i>Sin mensaje todavía</i>'}</p></div>
      <textarea class="oculto" maxlength="200" placeholder="Escribe aquí el recuerdo de esta foto…">${esc(f.mensaje || '')}</textarea>
      <div class="fila">
        <button class="btn-sec" data-a="ant">◀</button>
        <button class="btn-oro" data-a="editar">✏️ Mensaje</button>
        <button class="btn-sec" data-a="borrar">🗑️</button>
        <button class="btn-sec" data-a="sig">▶</button>
        <button class="btn-sec" data-a="cerrar">✕</button>
      </div>`;
    const ta = v.querySelector('textarea');
    v.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === 'cerrar') { v.remove(); pintar(); }
      if (a === 'ant') { v.remove(); ver((i - 1 + fotos.length) % fotos.length); }
      if (a === 'sig') { v.remove(); ver((i + 1) % fotos.length); }
      if (a === 'editar') {
        if (ta.classList.contains('oculto')) { ta.classList.remove('oculto'); ta.focus(); b.textContent = '💾 Guardar'; return; }
        f.mensaje = ta.value.trim(); f.mod = Date.now();
        await archivos.actualizar('fotos', f); nube.editar(f).catch(() => {});
        v.querySelector('.msj').innerHTML = f.mensaje ? esc(f.mensaje) : '<i>Sin mensaje todavía</i>';
        ta.classList.add('oculto'); b.textContent = '✏️ Mensaje'; c.avisar('Recuerdo guardado 💛');
      }
      if (a === 'borrar') {
        if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = '¿Borrar?'; setTimeout(() => { b.textContent = '🗑️'; delete b.dataset.seguro; }, 2500); return; }
        await archivos.borrar('fotos', f.id); if (f.nube) nube.borrar(f.nube).catch(() => {}); v.remove(); pintar(); c.avisar('Foto quitada');
      }
    });
  }

  raiz.querySelector('input[type=file]').onchange = async e => {
    const lista = [...e.target.files]; if (!lista.length) return;
    c.avisar('Guardando fotos…');
    let ok = 0;
    for (const f of lista) { try { await archivos.agregar('fotos', { blob: await reducirFoto(f), fecha: Date.now(), mensaje: '' }); ok++; } catch (err) { /* foto dañada */ } }
    e.target.value = ''; await pintar(); sincronizar();
    c.avisar(ok ? `¡${ok} ${ok === 1 ? 'foto guardada' : 'fotos guardadas'}! 📷` : 'No se pudo leer esa foto');
    c.efectos.magia();
  };

  let pres = null;
  raiz.querySelector('#albPresentar').onclick = () => {
    if (!fotos.length) { c.avisar('Primero agrega algunas fotos 📷'); return; }
    const p = document.createElement('div'); p.className = 'album-pres'; raiz.appendChild(p);
    p.innerHTML = '<div class="copos"></div><img><p></p><button class="cerrar" aria-label="Cerrar">✕</button>';
    const cop = p.querySelector('.copos');
    for (let i = 0; i < 40; i++) { const s = document.createElement('i'); s.textContent = '❄'; s.style.left = Math.random() * 100 + '%'; s.style.animationDelay = (Math.random() * 8) + 's'; s.style.fontSize = (8 + Math.random() * 14) + 'px'; cop.appendChild(s); }
    let k = 0;
    const mostrar = () => {
      const f = fotos[k % fotos.length], img = p.querySelector('img');
      img.classList.remove('kb'); void img.offsetWidth; img.src = url(f.blob); img.classList.add('kb');
      p.querySelector('p').textContent = f.mensaje || ''; k++;
    };
    mostrar(); pres = setInterval(mostrar, 5000);
    const musica = c.musica('velitas');
    p.querySelector('.cerrar').onclick = () => { clearInterval(pres); pres = null; musica.detener(); p.remove(); };
    p._musica = musica;
  };

  // ----- Compartir con otra persona -----
  const estado = raiz.querySelector('#albEstado'), btnComp = raiz.querySelector('#albCompartir');
  const pintarEstado = (t) => {
    estado.textContent = nube.conectado() ? (t || '👥 Álbum compartido: lo que agregues le llega a la otra persona.') : 'Todo queda guardado en este celular.';
    btnComp.textContent = nube.conectado() ? '👥 Álbum compartido ✓' : '👥 Compartir con otra persona';
  };
  async function sincronizar(avisar) {
    if (!nube.conectado()) return;
    try {
      if (await nube.sincronizar()) { if (!raiz.querySelector('.album-ver, .album-pres')) await pintar(); if (avisar) c.avisar('Álbum al día 💛'); }
      pintarEstado();
    } catch (err) { pintarEstado('⚠️ Sin conexión: se actualizará cuando vuelva internet.'); }
  }
  btnComp.onclick = () => abrirConexion(() => { pintarEstado(); }, c.avisar);

  pintar(); pintarEstado(); sincronizar(false);
  const reloj = setInterval(() => sincronizar(false), 10000);
  return () => { clearInterval(reloj); if (pres) clearInterval(pres); const p = raiz.querySelector('.album-pres'); if (p && p._musica) p._musica.detener(); limpiarUrls(); };
}
