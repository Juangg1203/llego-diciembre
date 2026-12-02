// ==========================================================
//  pozo.js — Pozo de los deseos: escribes un deseo, aparece una
//  estrella en el agua y viaja al cielo. Cada deseo guardado
//  queda como una estrella que se puede tocar para leerlo.
// ==========================================================
import { crear3D, THREE, mat, brillo, chispas, capa } from './mini3d.js';
import { crearCielo } from './particulas.js';
import { estado, guardar } from './estado.js';
import * as nube from './nube.js';
import { asegurarYo } from './conexion.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Lugar fijo en el cielo para el deseo número k (siempre el mismo). */
function lugarCielo(k) {
  const a = k * 2.399963, r = 3 + Math.sqrt(k) * 1.6;
  return new THREE.Vector3(Math.cos(a) * r, 9 + (k % 5) * 0.8 + Math.sin(k) * 0.6, Math.sin(a) * r - 3);
}

export function abrirPozo(cont, c) {
  const m = crear3D(cont, { fondo: 0x060a24, niebla: [0x060a24, 22, 60], dist: 10, el: 0.32, objetivo: [0, 2.6, 0], autoGiro: 0.03, exposicion: 1.0, distMin: 5, distMax: 18, elMin: -0.1 });
  const { escena } = m;
  crearCielo(escena);
  escena.add(new THREE.HemisphereLight(0x8fa4ff, 0x1a1430, 0.55));
  const luna = new THREE.DirectionalLight(0xc9d8ff, 0.8); luna.position.set(-5, 12, 6); escena.add(luna);
  const magia = new THREE.PointLight(0x7fd8ff, 10, 10, 1.6); magia.position.set(0, 1.4, 0); escena.add(magia);

  const suelo = new THREE.Mesh(new THREE.CircleGeometry(30, 48), mat(0x2b4a3a, { r: 1 })); suelo.rotation.x = -Math.PI / 2; escena.add(suelo);
  // pradera con florecitas brillantes
  for (let i = 0; i < 60; i++) { const b = brillo([0xfff2b0, 0xb0e0ff, 0xffc0e0][i % 3], 0.25, 0.8); const a = Math.random() * 6.28, d = 3 + Math.random() * 10; b.position.set(Math.cos(a) * d, 0.12, Math.sin(a) * d); escena.add(b); }

  // el pozo de piedra
  const piedra = new THREE.BoxGeometry(0.5, 0.32, 0.36), pm = mat(0x8a8f99, { r: 0.95 });
  const n = 22, filas = 3, im = new THREE.InstancedMesh(piedra, pm, n * filas), d = new THREE.Object3D(), col = new THREE.Color();
  for (let f = 0; f < filas; f++) for (let i = 0; i < n; i++) {
    const a = (i + (f % 2) * 0.5) / n * Math.PI * 2;
    d.position.set(Math.cos(a) * 1.4, 0.16 + f * 0.33, Math.sin(a) * 1.4); d.rotation.set(0, -a, 0); d.updateMatrix();
    im.setMatrixAt(f * n + i, d.matrix); im.setColorAt(f * n + i, col.setHSL(0.6, 0.06, 0.45 + Math.random() * 0.2));
  }
  escena.add(im);
  const agua = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40), new THREE.MeshStandardMaterial({ color: 0x0b3a6a, emissive: 0x2aa8ff, emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.3 }));
  agua.rotation.x = -Math.PI / 2; agua.position.y = 0.75; escena.add(agua);
  agua.userData.toque = 'agua'; m.tocable(agua);
  const madera = mat(0x6b3e1e, { r: 0.85 });
  [-1.35, 1.35].forEach(x => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.16), madera); p.position.set(x, 1.3, 0); escena.add(p); });
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.9, 10), madera); eje.rotation.z = Math.PI / 2; eje.position.y = 2.2; escena.add(eje);
  const forma = new THREE.Shape(); forma.moveTo(-1.8, 0); forma.lineTo(1.8, 0); forma.lineTo(0, 1); forma.closePath();
  const techo = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 1.6, bevelEnabled: false }), mat(0x8e2a2a, { r: 0.8 }));
  techo.position.set(0, 2.6, -0.8); escena.add(techo);
  const cubeta = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.3, 12), mat(0x8a5a2a)); cubeta.position.set(0.3, 1.5, 0); escena.add(cubeta);
  const cuerda = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.55, 4), mat(0xd8c8a0)); cuerda.position.set(0.3, 1.93, 0); escena.add(cuerda);
  // luciérnagas
  const luci = chispas(escena, 120, 0xd8ff8a, 0.1);
  const estela = chispas(escena, 700, 0xffe08a, 0.16);

  // ---- deseos de los dos: cada uno pone los suyos y se ven en los dos celulares ----
  const COL = 'deseos';
  // los deseos que ya había guardados solo en este celular pasan a la colección compartida
  const antiguos = estado().deseos || [];
  if (antiguos.length && !estado().deseosMigrados) {
    antiguos.forEach((d, i) => nube.guardarDoc(COL, `v-${d.fecha}-${i}`, { texto: d.texto, fecha: d.fecha }, nube.yo() || 'alejita'));
    estado().deseosMigrados = true; guardar();
  }
  const lista = () => nube.todos(COL).map(d => ({ id: d.id, texto: (d.datos && d.datos.texto) || '', fecha: (d.datos && d.datos.fecha) || d.mod, autor: d.autor })).sort((a, b) => a.fecha - b.fecha || (a.id < b.id ? -1 : 1));
  const colorAutor = a => nube.persona(a).color;

  const estrellas = [], porId = new Map();
  function crearEstrella(k, d, visible = true) {
    const s = brillo(new THREE.Color(colorAutor(d.autor)).getHex(), 0.9, 1); s.position.copy(lugarCielo(k)); s.visible = visible;
    s.userData = { toque: 'deseo', k, deseo: d, fase: Math.random() * 6 };
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); s.add(hit);
    escena.add(s); m.tocable(s); estrellas.push(s); porId.set(d.id, s); return s;
  }
  lista().forEach((d, k) => crearEstrella(k, d));

  const ui = capa(cont, 'ev-ui', `
    <div class="exp-titulo">🌟 Pozo de los deseos</div>
    <div class="ev-contador" id="pozoCont"></div>
    <form class="pozo-form" id="pozoForm">
      <textarea id="pozoTexto" maxlength="160" rows="2" placeholder="Escribe aquí tu deseo…"></textarea>
      <div class="fila"><button type="submit" class="btn-oro">✨ Lanzar mi deseo</button><button type="button" class="btn-sec" id="pozoLista">📜 Deseos de los dos</button></div>
    </form>
    <div class="exp-pie">Toca una estrella para leer su deseo · rosa: Alejita · azul: el Monito</div>`);
  const cont2 = ui.querySelector('#pozoCont');
  const pintarCont = () => {
    const l = lista(), a = l.filter(d => d.autor === 'alejita').length, mo = l.filter(d => d.autor === 'monito').length;
    cont2.innerHTML = l.length ? `${l.length} ${l.length === 1 ? 'deseo brilla' : 'deseos brillan'} · <span style="color:#ff9ccb">🌸 ${a}</span> · <span style="color:#7fd3ff">🐵 ${mo}</span>` : 'El cielo espera su primer deseo';
  };
  pintarCont();
  const vuelos = [];
  function lanzarVuelo(s, k) {
    s.scale.setScalar(0.01);
    const desde = new THREE.Vector3(0, 0.8, 0), hasta = lugarCielo(k);
    vuelos.push({ s, t: 0, desde, hasta });
    estela.emitir(desde, 60, 2, 1.2);
    c.efectos.magia(); setTimeout(() => c.efectos.campana(1568, 0.3), 1800);
  }
  asegurarYo(() => {});
  ui.querySelector('#pozoForm').onsubmit = e => {
    e.preventDefault();
    if (!nube.yo()) { asegurarYo(() => {}); return; }
    const ta = ui.querySelector('#pozoTexto'); const texto = ta.value.trim();
    if (!texto) { c.avisar('Escribe tu deseo primero ✍️'); ta.focus(); return; }
    ta.value = ''; ta.blur();
    const id = `${nube.yo()}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
    const fecha = Date.now();
    nube.guardarDoc(COL, id, { texto, fecha });
    const d = { id, texto, fecha, autor: nube.yo() };
    const k = lista().findIndex(x => x.id === id);
    lanzarVuelo(crearEstrella(k < 0 ? estrellas.length : k, d, true), k < 0 ? estrellas.length : k);
    pintarCont();
  };
  // deseos que llegan desde el otro celular
  const alCambiar = ev => {
    if (!ev.detail || ev.detail.col !== COL) return;
    lista().forEach((d, k) => { if (!porId.has(d.id)) { const s = crearEstrella(k, d, true); lanzarVuelo(s, k); c.avisar(`✨ ${nube.persona(d.autor).nombre} lanzó un deseo`); } });
    pintarCont();
  };
  window.addEventListener('nube-cambio', alCambiar);
  ui.querySelector('#pozoLista').onclick = () => {
    const l = lista().slice().reverse();
    const fila = d => `<li style="border-left:4px solid ${colorAutor(d.autor)};padding-left:8px">${esc(d.texto)}<small>${nube.persona(d.autor).emoji} ${esc(nube.persona(d.autor).nombre)} · ${new Date(d.fecha).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}</small></li>`;
    const w = capa(ui, 'pozo-lista', `<div class="ev-tarjeta"><h2>📜 Deseos de los dos</h2>${l.length ? '<ol>' + l.map(fila).join('') + '</ol>' : '<p>Todavía no hay deseos. ¡Escribe el primero!</p>'}<button class="btn-oro">Cerrar</button></div>`);
    w.querySelector('button').onclick = () => w.remove();
  };
  m.alTocar(obj => {
    if (!obj) return;
    if (obj.userData.toque === 'deseo') {
      c.efectos.campana(1318, 0.3); estela.emitir(obj.position, 30, 1.2, 1);
      const p = m.aPantalla(obj.position); const b = document.createElement('div'); b.className = 'ev-flotante grande'; b.textContent = '🌟 ' + obj.userData.deseo.texto + '  — ' + nube.persona(obj.userData.deseo.autor).nombre;
      b.style.left = Math.max(120, Math.min(window.innerWidth - 120, p.x)) + 'px'; b.style.top = Math.max(110, p.y + 40) + 'px';
      ui.appendChild(b); setTimeout(() => b.remove(), 3800);
    }
    if (obj.userData.toque === 'agua') { c.efectos.campana(880, 0.2); estela.emitir(new THREE.Vector3(0, 0.8, 0), 25, 1, 1); }
  });

  m.cadaCuadro((dt, t) => {
    agua.material.emissiveIntensity = 0.5 + Math.sin(t * 2) * 0.15;
    magia.intensity = 8 + Math.sin(t * 2.3) * 2;
    if (Math.random() < dt * 6) luci.emitir(new THREE.Vector3((Math.random() - 0.5) * 12, 0.3 + Math.random() * 2, (Math.random() - 0.5) * 12), 1, 0.3, 0.5);
    luci.actualizar(dt, 0.02); estela.actualizar(dt, -0.2);
    estrellas.forEach(s => { if (!vuelos.find(v => v.s === s)) s.material.opacity = 0.65 + 0.35 * Math.sin(t * 2 + s.userData.fase); });
    for (let i = vuelos.length - 1; i >= 0; i--) {
      const v = vuelos[i]; v.t += dt; const x = Math.min(1, v.t / 3.2);
      const e = x * x * (3 - 2 * x);
      const p = new THREE.Vector3().lerpVectors(v.desde, v.hasta, e);
      p.x += Math.sin(x * Math.PI * 4) * (1 - x) * 1.2; p.z += Math.cos(x * Math.PI * 4) * (1 - x) * 1.2;
      v.s.position.copy(p); v.s.scale.setScalar(0.3 + 1.4 * Math.sin(x * Math.PI) + 0.9 * x);
      estela.emitir(p, 3, 0.4, 0.3);
      if (x >= 1) { v.s.scale.setScalar(0.9); estela.emitir(p, 50, 1.5, 1); vuelos.splice(i, 1); }
    }
  });
  return () => { window.removeEventListener('nube-cambio', alCambiar); m.limpiar(); };
}
