// ==========================================================
//  eventos.js — Experiencias de las fechas especiales:
//   7 dic  Noche de Velitas      18 dic  Celebración del grado
//   19 dic Carta para tu futuro  24 dic  El regalo físico del Monito
//   31 dic Despedida del año (cuenta regresiva y fuegos)
//  Cada función recibe (contenedor, contexto) y devuelve una
//  función de limpieza.
//  contexto: { nombre, N, efectos, musica, avisar, tempo, guardar,
//              abrirOtro, est, ahora, inicio }
// ==========================================================
import { crear3D, THREE, mat, brillo, chispas, nevada, confeti3d, letrero, capa, texPunto } from './mini3d.js';
import { Fuegos, Confeti, crearCielo } from './particulas.js';
import { Muneco } from './muneco.js';
import { TXT_VELITAS, TXT_GRADO, TXT_FUTURO, TXT_REGALO, TXT_DESPEDIDA, UVAS_2027, CUPONES } from './textos.js';
import { faltaPara } from './fecha.js';
import { crearRamo, crearOso, crearGlobo, crearBandera, crearRosa } from './figuras.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const parrafos = s => esc(s).split(/\n+/).filter(Boolean).map(p => `<p>${p}</p>`).join('');
const espera = ms => new Promise(r => setTimeout(r, ms));
const facil = x => 1 - Math.pow(1 - x, 3);

/** Casita colonial (paredes blancas, techo de teja, ventanas que brillan). */
function casita(ancho = 2.4, alto = 1.8, colorPared = 0xf3ead8, colorPuerta = 0x2f6b3a) {
  const g = new THREE.Group();
  const pared = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, 1.6), mat(colorPared, { r: 0.9 }));
  pared.position.y = alto / 2; g.add(pared);
  const forma = new THREE.Shape(); forma.moveTo(-ancho / 2 - 0.15, 0); forma.lineTo(ancho / 2 + 0.15, 0); forma.lineTo(0, 0.75); forma.closePath();
  const techo = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 1.9, bevelEnabled: false }), mat(0xa8452a, { r: 0.8 }));
  techo.position.set(0, alto, -0.95);
  g.add(techo);
  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.02, 0.3, 1.62), mat(0x2f6b3a, { r: 0.8 }));
  zocalo.position.y = 0.15; g.add(zocalo);
  const puerta = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.95, 0.05), mat(colorPuerta, { r: 0.7 }));
  puerta.position.set(0, 0.48, 0.81); g.add(puerta);
  const ventanas = [];
  [-ancho * 0.3, ancho * 0.3].forEach(x => {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.05), mat(0x221a10, { e: 0xffb347, ei: 0.2 }));
    v.position.set(x, alto * 0.58, 0.81); g.add(v); ventanas.push(v);
    const reja = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.14), mat(0x2f6b3a)); reja.position.set(x, alto * 0.58 - 0.3, 0.85); g.add(reja);
    for (let k = 0; k < 4; k++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat([0xff7eb6, 0xd62839, 0xff9ccb, 0xff5fa0][k], { e: 0xff4f9a, ei: 0.15 })); fl.position.set(x - 0.18 + k * 0.12, alto * 0.58 - 0.21, 0.87); g.add(fl); }
    const marco = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.03), mat(0xfaf3e2)); marco.position.set(x, alto * 0.58, 0.8); g.add(marco);
  });
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), mat(0xb5683f, { r: 0.9 })); chim.position.set(ancho * 0.28, alto + 0.55, -0.2); g.add(chim);
  const arco = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 0.06), mat(0xfaf3e2)); arco.position.set(0, 1.0, 0.82); g.add(arco);
  g.userData.ventanas = ventanas;
  return g;
}

/** Faroles de papel colgados en una cuerda entre dos puntos. */
function cuerdaFaroles(a, b, n, colores) {
  const g = new THREE.Group(), faroles = [];
  const puntos = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20; const p = new THREE.Vector3().lerpVectors(a, b, t); p.y -= Math.sin(t * Math.PI) * 0.6; puntos.push(p); }
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(puntos), new THREE.LineBasicMaterial({ color: 0x3a2a1a })));
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1), p = new THREE.Vector3().lerpVectors(a, b, t); p.y -= Math.sin(t * Math.PI) * 0.6;
    const col = colores[i % colores.length];
    const f = new THREE.Group(); f.position.copy(p);
    const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 12), mat(col, { r: 0.8, e: col, ei: 0.15, o: 0.95 }));
    cuerpo.position.y = -0.32; f.add(cuerpo);
    [-0.1, -0.54].forEach(y => { const tapa = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 12), mat(0x2a1a0a)); tapa.position.y = y; f.add(tapa); });
    const halo = brillo(col, 1.1, 0.0); halo.position.y = -0.32; f.add(halo);
    f.userData = { cuerpo, halo, fase: Math.random() * 6 };
    g.add(f); faroles.push(f);
  }
  return { g, faroles };
}

// =========================================================
//  7 DE DICIEMBRE — NOCHE DE VELITAS
// =========================================================
export function abrirVelitas(cont, c) {
  const m = crear3D(cont, { fondo: 0x070b22, niebla: [0x070b22, 16, 42], dist: 18.5, el: 1.0, objetivo: [0, -1.6, 0.8], autoGiro: 0.025, exposicion: 0.95, distMin: 8, distMax: 28, elMax: 1.35 });
  const { escena } = m;
  const cielo = crearCielo(escena);
  const hemi = new THREE.HemisphereLight(0x5a6ab8, 0x2a1408, 0.3); escena.add(hemi);
  const calida = new THREE.PointLight(0xff9a3c, 1, 26, 1.4); calida.position.set(0, 2.5, 0.5); escena.add(calida);

  // plaza de ladrillo
  const cp = document.createElement('canvas'); cp.width = cp.height = 256; const g2 = cp.getContext('2d');
  for (let y = 0; y < 256; y += 32) for (let x = -((y / 32) % 2) * 32; x < 256; x += 64) { g2.fillStyle = `hsl(${12 + Math.random() * 8},38%,${22 + Math.random() * 8}%)`; g2.fillRect(x + 2, y + 2, 60, 28); }
  const tx = new THREE.CanvasTexture(cp); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(8, 8); tx.colorSpace = THREE.SRGBColorSpace;
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(24, 48), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 }));
  suelo.rotation.x = -Math.PI / 2; escena.add(suelo);

  // casitas coloniales alrededor
  const casas = [];
  [[-7, -6, 0.5], [-2.6, -8, 0.15], [2.6, -8, -0.15], [7, -6, -0.5], [-9, 0.5, 1.2], [9, 0.5, -1.2]].forEach(([x, z, r], i) => {
    const k = casita(2.6 + (i % 2) * 0.6, 1.8 + (i % 3) * 0.3, [0xf3ead8, 0xf6d8a8, 0xd8ecf3][i % 3], [0x2f6b3a, 0x1e4fa0, 0x8a1c1c][i % 3]);
    k.position.set(x, 0, z); k.lookAt(0, 0, 0); escena.add(k); casas.push(k);
  });

  // faroles colgados en tres cuerdas
  const COL = [0xff3b3b, 0xffd166, 0x3bd16f, 0x4cc9ff, 0xff70d0, 0xff8c2a];
  const faroles = [];
  // faroles altos y a los lados, para que nunca tapen las velitas
  [[[-7, 7.2, -5], [7, 7.2, -5]], [[-8, 6.6, -4], [-8, 6.6, 5]], [[8, 6.6, -4], [8, 6.6, 5]]].forEach(([a, b]) => {
    const r = cuerdaFaroles(new THREE.Vector3(...a), new THREE.Vector3(...b), 9, COL);
    escena.add(r.g); faroles.push(...r.faroles);
    [a, b].forEach(p => { const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, p[1], 8), mat(0x3a2a1a)); poste.position.set(p[0], p[1] / 2, p[2]); escena.add(poste); });
  });

  // 24 velitas formando un corazón, cada una en su vasito de vidrio
  const N = 24, velas = [];
  const coloresCera = [0xfff6e0, 0xffd6dc, 0xd6ecff, 0xfff0b0, 0xe0ffd8];
  const ESC = 0.27;
  const corazon = t => [16 * Math.pow(Math.sin(t), 3) * ESC, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * ESC + 0.6];
  // contorno de puntitos dorados que dibuja el corazón en el suelo
  const pts = [];
  for (let i = 0; i < 110; i++) { const [x, z] = corazon(i / 110 * Math.PI * 2); pts.push(x, 0.03, z); }
  const geoPts = new THREE.BufferGeometry(); geoPts.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const contorno = new THREE.Points(geoPts, new THREE.PointsMaterial({ color: 0xffc66b, size: 0.16, transparent: true, opacity: 0.3, depthWrite: false, map: texPunto(), blending: THREE.AdditiveBlending }));
  escena.add(contorno);
  for (let i = 0; i < N; i++) {
    const [x, z] = corazon((i / N) * Math.PI * 2);
    const v = new THREE.Group(); v.position.set(x, 0, z);
    const plato = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 16), mat(0xc9a14a, { m: 0.8, r: 0.3 })); plato.position.y = 0.02; v.add(plato);
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.4, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xffd0e0, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.35, emissive: 0xff9a3c, emissiveIntensity: 0, side: THREE.DoubleSide }));
    copa.position.y = 0.24; v.add(copa);
    const cera = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.34, 12), mat(coloresCera[i % coloresCera.length], { r: 0.6, e: 0xffa040, ei: 0 }));
    cera.position.y = 0.21; v.add(cera);
    const mecha = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 4), mat(0x222222)); mecha.position.y = 0.41; v.add(mecha);
    const llama = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 10), new THREE.MeshBasicMaterial({ color: 0xffd27a })); llama.position.y = 0.5; llama.scale.setScalar(0.001); v.add(llama);
    const halo = brillo(0xff9a3c, 0.9, 0); halo.position.y = 0.5; v.add(halo);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.4; v.add(hit);
    v.scale.setScalar(1.5);
    v.userData = { toque: 'vela', i, cera, llama, halo, copa, encendida: false, aparece: 0 };
    escena.add(v); m.tocable(v); velas.push(v);
  }
  // en el centro del corazón: un ramo de rosas en un florero y un osito graduado
  const florero = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.75, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xffd0e0, roughness: 0.15, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
  florero.position.set(0, 0.38, 0.5); escena.add(florero);
  const ramo = crearRamo(1.15); ramo.position.set(0, 0.35, 0.5); escena.add(ramo);
  const osito = crearOso(0.62); osito.position.set(1.35, 0, 1.25); osito.rotation.y = -0.5; escena.add(osito);
  const ch = chispas(escena, 500, 0xffc070, 0.1);
  const brillos = chispas(escena, 300, 0xfff2b0, 0.07);
  const conf = confeti3d(escena, 260);
  const fuegos = new Fuegos(escena, l => c.efectos.boom(Math.max(1, l)));

  const guardadas = c.tempo.momentos.velitas;
  const ui = capa(cont, 'ev-ui', `
    <div class="exp-titulo">🕯️ Noche de Velitas</div>
    <div class="ev-contador" id="velContador"></div>
    <div class="ev-tarjeta" id="velMsg"><p>${esc(TXT_VELITAS.mensaje)}</p><button class="btn-oro" id="velEmpezar">Encender mis velitas</button></div>
    <div class="exp-pie">Toca el corazón de velitas para encenderlas · gira con el dedo</div>`);
  const contador = ui.querySelector('#velContador');
  const tarjeta = ui.querySelector('#velMsg');
  ui.querySelector('#velEmpezar').onclick = () => tarjeta.classList.add('escondida');

  let encendidas = 0, completo = false;
  function progreso() {
    const p = encendidas / N;
    contador.textContent = `${encendidas} / ${N} velitas · ${encendidas === N ? '¡todas encendidas!' : 'cada una es un deseo'}`;
    calida.intensity = 1 + 24 * p; hemi.intensity = 0.3 + 0.45 * p;
    m.renderer.toneMappingExposure = 0.9 + 0.35 * p;
    contorno.material.opacity = 0.3 + 0.6 * p;
    faroles.forEach((f, i) => { const on = i / faroles.length < p + 0.08; f.userData.cuerpo.material.emissiveIntensity = on ? 1.4 : 0.15; f.userData.halo.material.opacity = on ? 0.7 : 0; });
    casas.forEach((k, i) => k.userData.ventanas.forEach(v => v.material.emissiveIntensity = i / casas.length < p ? 1.6 : 0.2));
  }
  function encender(v, conSonido = true, guardar = true) {
    if (v.userData.encendida) return false;
    v.userData.encendida = true; v.userData.aparece = 0.001; encendidas++;
    if (guardar && !guardadas.includes(v.userData.i)) { guardadas.push(v.userData.i); c.guardar(); }
    if (conSonido) {
      c.efectos.campana(620 + v.userData.i * 28, 0.22);
      const p = v.position.clone(); p.y = 0.5; ch.emitir(p, 26, 1.2, 1.5);
      const d = TXT_VELITAS.deseos[v.userData.i % TXT_VELITAS.deseos.length];
      flotante(`✨ ${d}`, m.aPantalla(p));
    }
    progreso();
    if (encendidas === N && !completo) { completo = true; if (conSonido) celebrar(); }
    return true;
  }
  function flotante(txt, pos) {
    const d = document.createElement('div'); d.className = 'ev-flotante'; d.textContent = txt;
    d.style.left = Math.max(80, Math.min(window.innerWidth - 80, pos.x)) + 'px'; d.style.top = pos.y + 'px';
    ui.appendChild(d); setTimeout(() => d.remove(), 2600);
  }
  async function celebrar() {
    c.efectos.fanfarria();
    for (let i = 0; i < 8; i++) setTimeout(() => fuegos.lanzar((Math.random() - 0.5) * 14, -7 - Math.random() * 5), i * 380);
    conf.lluvia(220, 14, 8);
    await espera(1400);
    tarjeta.innerHTML = `<div class="emoji">🕯️💛</div><p>${esc(TXT_VELITAS.mensaje)}</p><button class="btn-oro" id="velOk">Seguir mirando</button>`;
    tarjeta.classList.remove('escondida');
    tarjeta.querySelector('#velOk').onclick = () => tarjeta.classList.add('escondida');
  }
  // restaurar las que ya estaban encendidas
  guardadas.forEach(i => velas[i] && encender(velas[i], false, false));
  progreso();
  if (encendidas === N) completo = true;

  m.alTocar((obj, punto) => {
    if (!tarjeta.classList.contains('escondida')) return;
    let v = obj && obj.userData.toque === 'vela' ? obj : null;
    if ((!v || v.userData.encendida) && punto) {   // la más cercana sin encender
      let mejor = 1e9; v = null;
      velas.forEach(x => { if (!x.userData.encendida) { const d = x.position.distanceTo(punto); if (d < mejor && d < 2.2) { mejor = d; v = x; } } });
    }
    if (v) encender(v);
  });

  const musica = c.musica('velitas');
  m.cadaCuadro((dt, t) => {
    velas.forEach(v => {
      const u = v.userData; if (!u.encendida) return;
      if (u.aparece < 1) u.aparece = Math.min(1, u.aparece + dt * 2.5);
      const f = facil(u.aparece) * (0.85 + 0.15 * Math.sin(t * 14 + u.i * 3) + 0.05 * Math.sin(t * 31 + u.i));
      u.llama.scale.set(f, f * (1 + 0.15 * Math.sin(t * 9 + u.i)), f); u.llama.rotation.z = Math.sin(t * 7 + u.i) * 0.08;
      u.halo.material.opacity = 0.75 * f; u.halo.scale.setScalar(0.55 + 0.1 * Math.sin(t * 11 + u.i));
      u.cera.material.emissiveIntensity = 0.25 * f; u.copa.material.emissiveIntensity = 0.5 * f;
      if (Math.random() < dt * 1.2) { const p = v.position.clone(); p.y = 0.55; brillos.emitir(p, 1, 0.15, 2); }
    });
    faroles.forEach(f => { f.rotation.z = Math.sin(t * 1.3 + f.userData.fase) * 0.06; });
    ramo.rotation.z = Math.sin(t * 0.9) * 0.02; osito.userData.cabeza.rotation.z = Math.sin(t * 1.4) * 0.06;
    ch.actualizar(dt, -0.4); brillos.actualizar(dt, 0.15); conf.actualizar(dt, t); fuegos.actualizar(dt);
    cielo && cielo.rotation && (cielo.rotation.y += dt * 0.004);
  });
  return () => { musica.detener(); m.limpiar(); };
}

// =========================================================
//  18 DE DICIEMBRE — ¡LO LOGRASTE! (grado)
// =========================================================
function girasol(alto = 1.2) {
  const g = new THREE.Group();
  const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, alto, 6), mat(0x2f7d32)); tallo.position.y = alto / 2; g.add(tallo);
  const hoja = new THREE.Mesh(new THREE.CircleGeometry(0.16, 8), mat(0x3a9d3f, { doble: true })); hoja.scale.set(1, 0.5, 1); hoja.position.set(0.12, alto * 0.45, 0); hoja.rotation.set(-0.5, 0, -0.6); g.add(hoja);
  const cabeza = new THREE.Group(); cabeza.position.y = alto; cabeza.rotation.x = -0.35; g.add(cabeza);
  const centro = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 18), mat(0x5a3410, { r: 1 })); centro.rotation.x = Math.PI / 2; cabeza.add(centro);
  const petalo = new THREE.CircleGeometry(0.1, 8), pm = mat(0xffc300, { r: 0.6, doble: true, e: 0x553300, ei: 0.3 });
  for (let i = 0; i < 16; i++) { const p = new THREE.Mesh(petalo, pm); const a = i / 16 * Math.PI * 2; p.scale.set(0.55, 1.4, 1); p.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0); p.rotation.z = a - Math.PI / 2; cabeza.add(p); }
  g.userData.cabeza = cabeza;
  return g;
}

function rosaTallo(alto = 1.2) {
  const g = new THREE.Group();
  const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, alto, 6), mat(0x2f7d32)); tallo.position.y = alto / 2; g.add(tallo);
  const hoja = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(0x3a9d3f, { doble: true })); hoja.scale.set(1.5, 0.25, 0.7); hoja.position.set(0.14, alto * 0.45, 0); hoja.rotation.z = 0.5; g.add(hoja);
  const cabeza = new THREE.Group(); cabeza.position.y = alto + 0.05; g.add(cabeza);
  const r = crearRosa([0xff7eb6, 0xd62839, 0xff9ccb][Math.floor(Math.random() * 3)], 1.5); cabeza.add(r);
  g.userData.cabeza = cabeza;
  return g;
}

export function abrirGrado(cont, c) {
  const m = crear3D(cont, { fondo: 0x1c0f2c, niebla: [0x1c0f2c, 16, 40], dist: 12, el: 0.3, objetivo: [0, 1.7, 0], autoGiro: 0.05, exposicion: 1.05, distMin: 6, distMax: 18 });
  const { escena } = m;
  escena.add(new THREE.HemisphereLight(0xffe3c0, 0x2a1030, 0.7));
  const foco = new THREE.SpotLight(0xffe2a8, 70, 22, 0.55, 0.5, 1.2); foco.position.set(0, 10, 4); foco.target.position.set(0, 1.5, 0); escena.add(foco, foco.target);
  const calida = new THREE.PointLight(0xffa74a, 12, 14, 1.5); calida.position.set(-3, 3, 3); escena.add(calida);
  const rosa = new THREE.PointLight(0xff70a6, 10, 14, 1.5); rosa.position.set(3, 3, 2); escena.add(rosa);

  const suelo = new THREE.Mesh(new THREE.CircleGeometry(24, 48), mat(0x2c1838, { r: 0.6, m: 0.2 })); suelo.rotation.x = -Math.PI / 2; escena.add(suelo);
  const tarima = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.3, 0.35, 48), mat(0x7a1730, { r: 0.5 })); tarima.position.y = 0.175; escena.add(tarima);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.06, 8, 64), mat(0xffd166, { m: 1, r: 0.25 })); aro.rotation.x = Math.PI / 2; aro.position.y = 0.36; escena.add(aro);
  const oroM = mat(0xffd166, { m: 1, r: 0.25 });

  // el oso graduado (toca el oso para lanzar su birrete)
  const oso = crearOso(1.3); oso.position.set(-0.35, 0.35, 0.1); oso.rotation.y = 0.3; oso.userData.toque = 'oso'; escena.add(oso); m.tocable(oso);
  const cab = oso.userData.cabeza, birr = oso.userData.birrete, base = oso.userData.baseBirrete;
  const haloOso = brillo(0xffd27a, 4.5, 0.28); haloOso.position.set(-0.35, 2.3, 0.1); escena.add(haloOso);

  // el ramo de rosas
  const ramo = crearRamo(1.05); ramo.position.set(1.45, 0.35, 1.0); ramo.rotation.y = -0.5; ramo.userData.toque = 'ramo'; escena.add(ramo); m.tocable(ramo);
  const haloRamo = brillo(0xff7eb6, 3.2, 0.25); haloRamo.position.set(1.45, 1.5, 1.0); escena.add(haloRamo);

  // globo terráqueo y bandera: Negocios Internacionales
  const globo = crearGlobo(1.15); globo.position.set(-2.25, 0.35, -0.5); globo.userData.toque = 'globo'; escena.add(globo); m.tocable(globo);
  const bandera = crearBandera(1); bandera.position.set(2.35, 0.35, -0.8); bandera.userData.toque = 'bandera'; escena.add(bandera); m.tocable(bandera);

  // diploma enrollado, apoyado en la tarima
  const diploma = new THREE.Group(); diploma.userData.toque = 'diploma';
  const rollo = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.2, 20), mat(0xfff6dc, { r: 0.8 })); rollo.rotation.z = Math.PI / 2; diploma.add(rollo);
  const cinta = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), mat(0xff4f9a, { r: 0.5 })); cinta.rotation.y = Math.PI / 2; diploma.add(cinta);
  const sello = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 16), oroM); sello.rotation.x = Math.PI / 2; sello.position.set(0.3, -0.05, 0.19); diploma.add(sello);
  diploma.position.set(-0.7, 0.55, 1.7); diploma.rotation.y = -0.35; escena.add(diploma); m.tocable(diploma);

  // letreros
  const titulo = letrero('¡LO LOGRASTE!', { w: 1024, h: 200, color: '#ffd166', sombra: '#ff9a00', fuente: 'bold 110px Georgia', ancho: 4.4 });
  titulo.position.set(0, 5.5, -1.5); escena.add(titulo);
  const sub = letrero('Negocios Internacionales 🌎', { w: 1024, h: 130, color: '#ffc8e0', sombra: '#ff4f9a', fuente: 'bold 62px Georgia', ancho: 4.4 });
  sub.position.set(0, 4.75, -1.5); escena.add(sub);

  // girasoles y rosas alrededor
  const flores = [];
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, r = 3.9 + (i % 2) * 0.5;
    const f = i % 3 === 1 ? rosaTallo(1.0 + (i % 3) * 0.2) : girasol(1.0 + (i % 3) * 0.25);
    f.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    f.lookAt(0, 0, 0); f.rotateY(Math.PI); f.rotateY(Math.PI); f.userData.toque = 'flor'; f.userData.fase = i;
    escena.add(f); m.tocable(f); flores.push(f);
  }
  // guirnalda de luces cálidas detrás
  const luces = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, x = -6 + 12 * t, y = 4.4 - Math.sin(t * Math.PI) * 1.2;
    const b = brillo([0xffd166, 0xffffff, 0xff8ad8][i % 3], 0.5, 0.9); b.position.set(x, y, -3.2); escena.add(b); luces.push(b);
  }
  const conf = confeti3d(escena, 380, [0xffd166, 0xfff1b8, 0xff7eb6, 0xffffff, 0xffc0d9]);
  const petalos = confeti3d(escena, 120, [0xff7eb6, 0xd62839, 0xffa3c8, 0xff5fa0]);
  const ch = chispas(escena, 300, 0xffe08a, 0.12);
  const musica = c.musica('alegre');
  setTimeout(() => { conf.lluvia(260, 12, 9); c.efectos.fanfarria(); }, 400);

  const ui = capa(cont, 'ev-ui', `
    <div class="ev-tarjeta grado" id="gradoMsg">
      <h2>${esc(TXT_GRADO.titulo)}</h2>${parrafos(c.N(TXT_GRADO.mensaje))}
      <button class="btn-oro" id="gradoVer">VER MI MENSAJE ESPECIAL</button>
      <button class="btn-sec" id="gradoCelebrar">🎉 Seguir celebrando</button>
    </div>
    <div class="exp-pie">Toca el osito, las rosas, el globo, el diploma o las flores</div>
    <div class="exp-botones"><button id="gradoTarjeta">💛 Mi mensaje</button><button id="gradoConfeti">🎊 Confeti</button></div>`);
  const tarjeta = ui.querySelector('#gradoMsg');
  ui.querySelector('#gradoVer').onclick = () => c.abrirOtro('futuro');
  ui.querySelector('#gradoCelebrar').onclick = () => { tarjeta.classList.add('escondida'); conf.lluvia(200, 12, 9); c.efectos.pop(); };
  ui.querySelector('#gradoTarjeta').onclick = () => tarjeta.classList.remove('escondida');
  ui.querySelector('#gradoConfeti').onclick = () => { conf.lanzar({ x: 0, y: 3, z: 0 }, 160, 5); c.efectos.pop(); };

  function flotante(txt, mundo) {
    const pos = m.aPantalla(mundo);
    const d = document.createElement('div'); d.className = 'ev-flotante'; d.textContent = txt;
    d.style.left = Math.max(90, Math.min(window.innerWidth - 90, pos.x)) + 'px'; d.style.top = pos.y + 'px';
    ui.appendChild(d); setTimeout(() => d.remove(), 2600);
  }
  let lanzando = 0, giroGlobo = 0;
  m.alTocar(obj => {
    if (!obj) return;
    const tipo = obj.userData.toque;
    if (tipo === 'oso' && lanzando <= 0) {
      lanzando = 1.6; c.efectos.silbido(); flotante('🎓 ¡Felicitaciones, profesional!', new THREE.Vector3(-0.35, 3.2, 0.1));
      setTimeout(() => { conf.lanzar({ x: 0, y: 6, z: 0 }, 140, 4); c.efectos.pop(); }, 700);
    }
    if (tipo === 'ramo') { c.efectos.campana(784, 0.3); petalos.lluvia(90, 5, 6); flotante('🌹 Un ramo de rosas para ti', new THREE.Vector3(1.45, 2.2, 1.0)); }
    if (tipo === 'globo') { giroGlobo = 2.2; c.efectos.magia(); flotante('🌎 El mundo es tuyo', new THREE.Vector3(-2.25, 2.4, -0.5)); }
    if (tipo === 'bandera') { c.efectos.campana(660, 0.3); flotante('🇨🇴 De Colombia para el mundo', new THREE.Vector3(2.35, 2.9, -0.8)); }
    if (tipo === 'diploma') verDiploma();
    if (tipo === 'flor') { const p = obj.userData.cabeza.getWorldPosition(new THREE.Vector3()); ch.emitir(p, 30, 1.5, 1.2); c.efectos.campana(900 + obj.userData.fase * 40, 0.25); obj.userData.giro = 1; }
  });
  function verDiploma() {
    c.efectos.magia();
    const d = capa(ui, 'diploma-capa', `<div class="diploma"><div class="dip-borde">
      <div class="dip-esc">🎓</div><h3>DIPLOMA</h3><p class="dip-sub">al esfuerzo, la valentía y la constancia</p>
      <p>otorgado con muchísimo orgullo a</p><p class="dip-nombre">${esc(c.nombre)}</p>
      <p class="dip-sub">Profesional en Negocios Internacionales 🌎</p>
      <p>por demostrar que los sueños se alcanzan paso a paso, incluso cuando el camino se pone difícil. El mundo entero es tu oficina, y siempre habrá un ramo de rosas esperándote. 🌹</p>
      <div class="dip-firmas"><span>El Monito<br><small>Fan número uno</small></span><span>18 de diciembre<br><small>Día del logro</small></span></div>
      </div></div><button class="btn-oro">Cerrar diploma</button>`);
    d.querySelector('button').onclick = () => d.remove();
  }

  m.cadaCuadro((dt, t) => {
    if (lanzando > 0) {
      lanzando -= dt; const x = 1 - lanzando / 1.6;
      birr.position.y = base.y + Math.sin(x * Math.PI) * 2.6; birr.rotation.y += dt * 14; birr.rotation.x = Math.sin(x * Math.PI * 2) * 0.6;
    } else { birr.position.y = base.y; birr.rotation.y *= 0.9; birr.rotation.x *= 0.9; }
    cab.rotation.z = Math.sin(t * 1.3) * 0.05; cab.rotation.y = Math.sin(t * 0.7) * 0.12;
    oso.userData.borla.rotation.z = Math.sin(t * 3) * 0.25;
    haloOso.material.opacity = 0.25 + Math.sin(t * 2) * 0.07;
    ramo.rotation.z = Math.sin(t * 1.1) * 0.025; haloRamo.material.opacity = 0.22 + Math.sin(t * 2.4) * 0.07;
    giroGlobo = Math.max(0, giroGlobo - dt);
    globo.userData.bola.rotation.y += dt * (0.35 + giroGlobo * 6);
    bandera.userData.ondear(t);
    diploma.position.y = 0.55 + Math.sin(t * 2 + 1) * 0.02;
    flores.forEach(f => { const u = f.userData; u.cabeza.rotation.z = Math.sin(t * 1.2 + u.fase) * 0.12; if (u.giro > 0) { u.giro -= dt; u.cabeza.rotation.z += (1 - u.giro) * 6.28; } });
    luces.forEach((b, i) => { b.material.opacity = 0.55 + 0.45 * Math.sin(t * 3 + i * 0.7); });
    if (Math.random() < dt * 0.25) conf.lluvia(40, 12, 9);
    conf.actualizar(dt, t); petalos.actualizar(dt, t); ch.actualizar(dt, -0.8);
  });
  return () => { musica.detener(); m.limpiar(); };
}

// =========================================================
//  19 DE DICIEMBRE — CARTA PARA TU FUTURO (sobre animado)
// =========================================================
export function abrirFuturo(cont, c) {
  const ui = capa(cont, 'futuro', `
    <div class="estrellitas"></div>
    <div class="exp-titulo">💌 Una carta para tu futuro</div>
    <div class="sobre-escena" id="sobreEscena">
      <div class="sobre" id="sobre">
        <div class="sobre-atras"></div>
        <div class="carta-dentro"><span>Para ${esc(c.nombre)}</span></div>
        <div class="sobre-frente"></div>
        <div class="solapa"></div>
        <div class="sello">❤</div>
      </div>
      <p class="toca">Toca el sobre para abrirlo</p>
    </div>
    <div class="carta-futuro oculto" id="cartaFuturo">
      <div class="papel">
        <p class="saludo">Querida ${esc(c.nombre)}:</p>
        ${parrafos(c.N(TXT_FUTURO.carta))}
        <p class="firma">Con cariño,<br>el Monito</p>
        <p class="final">${esc(TXT_FUTURO.final)}</p>
      </div>
    </div>`);
  const est = ui.querySelector('.estrellitas');
  for (let i = 0; i < 40; i++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.top = Math.random() * 100 + '%'; s.style.animationDelay = (Math.random() * 4) + 's'; est.appendChild(s); }
  let abierto = false, timers = [];
  ui.querySelector('#sobreEscena').onclick = async () => {
    if (abierto) return; abierto = true;
    c.efectos.campana(988, 0.35);
    ui.querySelector('#sobre').classList.add('abierto');
    ui.querySelector('.toca').style.visibility = 'hidden';
    await espera(1700);
    c.efectos.magia();
    ui.querySelector('#sobreEscena').classList.add('oculto');
    const carta = ui.querySelector('#cartaFuturo'); carta.classList.remove('oculto');
    [...carta.querySelectorAll('p')].forEach((p, i) => { p.style.animationDelay = (0.3 + i * 0.45) + 's'; });
    c.marcar && c.marcar();
  };
  return () => timers.forEach(clearTimeout);
}

// =========================================================
//  24 DE DICIEMBRE — EL REGALO FÍSICO DEL MONITO
// =========================================================
function texturaPapel() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#c1121f'); gr.addColorStop(1, '#8e0c18');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#ffd166';
  for (let y = 16; y < 256; y += 42) for (let x = ((y / 42) % 2) * 21 + 10; x < 256; x += 42) {
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3 : 7; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
  return t;
}

export function abrirRegaloFisico(cont, c) {
  const m = crear3D(cont, { fondo: 0x12071a, niebla: [0x12071a, 12, 32], dist: 8.5, el: 0.32, objetivo: [0, 1.3, 0], autoGiro: 0.12, exposicion: 1.0, distMin: 5, distMax: 14 });
  const { escena } = m;
  escena.add(new THREE.HemisphereLight(0xffd9e8, 0x1a0820, 0.55));
  const foco = new THREE.SpotLight(0xfff0c8, 90, 18, 0.45, 0.6, 1.2); foco.position.set(0, 8, 2); foco.target.position.set(0, 1, 0); escena.add(foco, foco.target);
  const lateral = new THREE.PointLight(0xff5577, 10, 12, 1.6); lateral.position.set(-3, 2, 3); escena.add(lateral);
  const dorada = new THREE.PointLight(0xffc04a, 0, 10, 1.4); dorada.position.set(0, 2.6, 0); escena.add(dorada);

  const piso = new THREE.Mesh(new THREE.CircleGeometry(20, 48), mat(0x22102c, { r: 0.35, m: 0.5 })); piso.rotation.x = -Math.PI / 2; escena.add(piso);
  const anillo = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.2, 64), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
  anillo.rotation.x = -Math.PI / 2; anillo.position.y = 0.01; escena.add(anillo);

  // la caja
  const papel = new THREE.MeshStandardMaterial({ map: texturaPapel(), roughness: 0.45, metalness: 0.1 });
  const oro = mat(0xffd166, { m: 1, r: 0.22 });
  const caja = new THREE.Group(); caja.userData.toque = 'caja'; escena.add(caja); m.tocable(caja);
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 2.2), papel); cuerpo.position.y = 0.9; caja.add(cuerpo);
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(2.24, 1.82, 0.32), oro); c1.position.y = 0.9; caja.add(c1);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.82, 2.24), oro); c2.position.y = 0.9; caja.add(c2);
  const interior = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 2.0), new THREE.MeshBasicMaterial({ color: 0xffe9a8 })); interior.position.y = 1.79; interior.visible = false; caja.add(interior);
  const tapa = new THREE.Group(); tapa.position.y = 1.8; caja.add(tapa);
  const tapaM = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.4, 2.36), papel); tapaM.position.y = 0.2; tapa.add(tapaM);
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.34), oro); t1.position.y = 0.2; tapa.add(t1);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 2.4), oro); t2.position.y = 0.2; tapa.add(t2);
  // lazo
  const lazo = new THREE.Group(); lazo.position.y = 0.45; tapa.add(lazo);
  [-1, 1].forEach(s => {
    const o = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.1, 12, 32), oro);
    o.scale.set(1, 0.7, 0.6); o.position.set(s * 0.36, 0.22, 0); o.rotation.set(0, 0, s * 0.5); lazo.add(o);
    const cola = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.7), oro); cola.position.set(s * 0.22, 0.02, 0.4); cola.rotation.set(0.2, s * 0.5, 0); lazo.add(cola);
  });
  const nudo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), oro); nudo.position.y = 0.18; lazo.add(nudo);

  // haz de luz y partículas doradas
  const haz = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.9, 12, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  haz.position.y = 7.8; escena.add(haz);
  const NP = 160, orbitas = [];
  const pg = new THREE.BufferGeometry(), pp = new Float32Array(NP * 3); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  for (let i = 0; i < NP; i++) orbitas.push({ a: Math.random() * 6.28, r: 1.8 + Math.random() * 1.4, y: Math.random() * 3.5, v: 0.3 + Math.random() * 0.6 });
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: texPunto(), color: 0xffd27a, size: 0.12, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  escena.add(pts);
  const ch = chispas(escena, 600, 0xffe08a, 0.14);
  const conf = confeti3d(escena, 320, [0xffd166, 0xd62839, 0xffffff, 0xe0a400]);

  const M = c.tempo.momentos;
  const libre = c.desbloqueado;     // ¿ya es 24 de diciembre o después?
  const ui = capa(cont, 'ev-ui', `
    <div class="exp-titulo">🎁 El regalo del Monito</div>
    <div class="ev-contador grande" id="regCuenta"></div>
    <div class="ev-tarjeta" id="regMsg"></div>
    <div class="exp-pie" id="regPie"></div>`);
  const cuenta = ui.querySelector('#regCuenta'), tarjeta = ui.querySelector('#regMsg'), pie = ui.querySelector('#regPie');
  tarjeta.classList.add('escondida');

  let estado = 'cerrada';          // cerrada | lista | abriendo | abierta
  let sacudir = 0, anim = null, brilloExtra = 0;

  function mostrarMensaje() {
    tarjeta.innerHTML = `<h2>${esc(TXT_REGALO.momento)}</h2>${parrafos(TXT_REGALO.mensaje)}
      <button class="btn-oro grande" id="regBoton">${esc(TXT_REGALO.boton)}</button>
      <button class="btn-sec" id="regRepetir">🔁 Ver la animación otra vez</button>`;
    tarjeta.classList.remove('escondida');
    tarjeta.querySelector('#regBoton').onclick = () => pantallaFinal();
    tarjeta.querySelector('#regRepetir').onclick = () => { tarjeta.classList.add('escondida'); cerrarTapa(); estado = 'lista'; pie.textContent = 'Toca la caja para abrirla otra vez'; };
  }
  function pantallaFinal() {
    c.efectos.fanfarria();
    const f = capa(ui, 'regalo-final', `<div class="corazones"></div><div class="rf-caja">
      <h1>${esc(TXT_REGALO.final)}</h1><p>${esc(TXT_REGALO.finalTexto)}</p><div class="cupones">${CUPONES.map(k => `<div class="cupon"><i>${k.emoji}</i><div><b>${esc(k.titulo)}</b><small>${esc(k.texto)}</small></div></div>`).join('')}</div><p class="rf-firma">${esc(TXT_REGALO.firma)}</p>
      <button class="btn-sec">Volver</button></div>`);
    const cz = f.querySelector('.corazones');
    for (let i = 0; i < 26; i++) { const h = document.createElement('i'); h.textContent = ['❤️', '💛', '✨', '🎁'][i % 4]; h.style.left = Math.random() * 100 + '%'; h.style.animationDelay = (Math.random() * 5) + 's'; h.style.fontSize = (16 + Math.random() * 22) + 'px'; cz.appendChild(h); }
    f.querySelector('button').onclick = () => f.remove();
    conf.lluvia(200, 10, 8);
  }
  function cerrarTapa() { tapa.position.set(0, 1.8, 0); tapa.rotation.set(0, 0, 0); interior.visible = false; haz.material.opacity = 0; dorada.intensity = 0; brilloExtra = 0; }
  function dejarAbierta() {
    tapa.position.set(2.2, 0.2, -1.2); tapa.rotation.set(0.4, 0.6, 1.2);
    interior.visible = true; haz.material.opacity = 0.22; dorada.intensity = 18; brilloExtra = 1;
  }
  async function abrir() {
    estado = 'abriendo'; pie.textContent = '';
    c.efectos.cascabeles(); sacudir = 1.4;
    await espera(1400);
    c.efectos.magia(); c.efectos.boom(1);
    anim = { t: 0 };
    ch.emitir(new THREE.Vector3(0, 1.9, 0), 220, 4, 1.5);
    conf.lanzar({ x: 0, y: 2, z: 0 }, 200, 5);
    await espera(900);
    c.efectos.fanfarria();
    if (!M.regaloDesbloqueado) { M.regaloDesbloqueado = true; M.regaloFecha = Date.now(); c.guardar(); }
    await espera(1500);
    estado = 'abierta'; mostrarMensaje();
  }

  function pintarCuenta() {
    if (libre) { cuenta.textContent = M.regaloDesbloqueado ? '¡Desbloqueado! 💛' : '¡Ya es 24 de diciembre!'; return; }
    const f = faltaPara(c.inicio('regalo'), c.ahora());
    if (f.terminado) { location.reload(); return; }
    cuenta.innerHTML = `<b>${f.dias}</b>d <b>${f.horas}</b>h <b>${f.minutos}</b>m <b>${f.segundos}</b>s`;
  }
  pintarCuenta();
  const reloj = setInterval(pintarCuenta, 1000);

  if (!libre) {
    tarjeta.innerHTML = `<p class="misterio">${esc(TXT_REGALO.antes1)}</p><p>${esc(TXT_REGALO.antes2)}</p><button class="btn-sec" id="regOk">Mirar la caja</button>`;
    tarjeta.classList.remove('escondida');
    tarjeta.querySelector('#regOk').onclick = () => tarjeta.classList.add('escondida');
    pie.textContent = '🔒 Cerrada hasta el 24 de diciembre';
  } else if (M.regaloDesbloqueado) {
    estado = 'abierta'; dejarAbierta(); mostrarMensaje();
  } else {
    estado = 'lista'; pie.textContent = '✨ ¡Ya puedes abrirla! Toca la caja ✨';
    setTimeout(() => c.efectos.campana(1318, 0.4), 500);
  }

  m.alTocar(obj => {
    if (!obj || obj.userData.toque !== 'caja') return;
    if (estado === 'cerrada') {
      sacudir = 0.6; c.efectos.campana(523, 0.3);
      c.avisar('Todavía no… ¡paciencia! 🤫 Se abre el 24 de diciembre.');
    } else if (estado === 'lista') abrir();
    else if (estado === 'abierta' && tarjeta.classList.contains('escondida')) mostrarMensaje();
  });

  m.cadaCuadro((dt, t) => {
    // sacudida
    if (sacudir > 0) { sacudir -= dt; caja.rotation.z = Math.sin(t * 40) * 0.06 * Math.min(1, sacudir); caja.position.y = Math.abs(Math.sin(t * 20)) * 0.08 * Math.min(1, sacudir); }
    else { caja.rotation.z = 0; caja.position.y = 0; }
    // pulso de "lista para abrir"
    if (estado === 'lista') { const s = 1 + Math.sin(t * 4) * 0.02; caja.scale.setScalar(s); anillo.material.opacity = 0.5 + Math.sin(t * 4) * 0.4; }
    else { caja.scale.setScalar(1); anillo.material.opacity = 0.35; }
    // apertura
    if (anim) {
      anim.t += dt; const x = Math.min(1, anim.t / 1.3), e = facil(x);
      tapa.position.set(2.2 * e, 1.8 + Math.sin(x * Math.PI) * 2.6 - 1.6 * e, -1.2 * e);
      tapa.rotation.set(0.4 * e, 0.6 * e + x * 4, 1.2 * e);
      interior.visible = true; haz.material.opacity = 0.22 * e; dorada.intensity = 18 * e; brilloExtra = e;
      if (x >= 1) anim = null;
    }
    haz.rotation.y += dt * 0.3;
    // partículas en órbita
    const vel = 1 + brilloExtra * 1.5;
    orbitas.forEach((o, i) => {
      o.a += o.v * dt * vel; o.y += dt * 0.25 * vel; if (o.y > 4.5) o.y = 0;
      pp[i * 3] = Math.cos(o.a) * o.r; pp[i * 3 + 1] = o.y; pp[i * 3 + 2] = Math.sin(o.a) * o.r;
    });
    pg.attributes.position.needsUpdate = true;
    if (brilloExtra > 0 && Math.random() < dt * 20) ch.emitir(new THREE.Vector3((Math.random() - 0.5) * 1.6, 1.85, (Math.random() - 0.5) * 1.6), 2, 0.6, 3);
    ch.actualizar(dt, -0.3); conf.actualizar(dt, t);
  });
  return () => { clearInterval(reloj); m.limpiar(); };
}

// =========================================================
//  31 DE DICIEMBRE — ADIÓS, AÑO VIEJO
// =========================================================
export function abrirDespedida(cont, c) {
  const m = crear3D(cont, { fondo: 0x050820, niebla: [0x050820, 20, 60], dist: 11, el: 0.3, objetivo: [0, 2, 0], autoGiro: 0.04, exposicion: 0.95, distMin: 6, distMax: 20 });
  const { escena } = m;
  crearCielo(escena);
  escena.add(new THREE.HemisphereLight(0x8fa4ff, 0x1a1430, 0.6));
  const luna = new THREE.DirectionalLight(0xc9d8ff, 0.9); luna.position.set(-6, 12, 8); escena.add(luna);
  const calida = new THREE.PointLight(0xffb366, 14, 14, 2); calida.position.set(0, 3, 3); escena.add(calida);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(30, 48), mat(0x8796c4, { r: 1 })); suelo.rotation.x = -Math.PI / 2; escena.add(suelo);
  const anioNuevo = c.est.temporada + 1;
  const cartel = letrero(String(anioNuevo), { w: 512, h: 220, color: '#ffd166', sombra: '#ffb000', fuente: 'bold 190px Georgia', ancho: 4 });
  cartel.position.set(0, 3.4, 0); escena.add(cartel);
  const halo = brillo(0xffd166, 6, 0.3); halo.position.set(0, 3.4, -0.1); escena.add(halo);
  const nieve = nevada(escena, m.ahorro ? 300 : 600, 30, 14);
  const fuegos = new Fuegos(escena, l => c.efectos.boom(Math.max(1, l)));
  const confeti = new Confeti(escena);
  const muneco = new Muneco(escena, { decir: () => {}, confeti: p => confeti.lanzar(p, 60, 3), lanzar: () => {} });
  muneco.hacer('bailar');
  const musica = c.musica('parranda');

  const objetivo = c.inicio('enero');
  const ui = capa(cont, 'ev-ui', `
    <div class="exp-titulo">🎆 ${esc(TXT_DESPEDIDA.titulo)}</div>
    <div class="ev-contador grande" id="anCuenta"></div>
    <div class="ev-tarjeta" id="anMsg"><p>${parrafos(TXT_DESPEDIDA.mensaje)}</p><button class="btn-oro" id="anOk">¡A celebrar!</button></div>
    <div class="uvas oculto" id="uvas"></div>
    <div class="exp-botones"><button id="anFuegos">🎆 Fuegos</button><button id="anUvas">🍇 12 uvas</button><button id="anBaile">💃 Bailar</button><button id="anMensaje">💌 Mensaje</button></div>`);
  const cuenta = ui.querySelector('#anCuenta'), tarjeta = ui.querySelector('#anMsg'), uvas = ui.querySelector('#uvas');
  ui.querySelector('#anOk').onclick = () => tarjeta.classList.add('escondida');
  ui.querySelector('#anMensaje').onclick = () => tarjeta.classList.remove('escondida');
  ui.querySelector('#anFuegos').onclick = () => { for (let i = 0; i < 6; i++) setTimeout(() => fuegos.lanzar(), i * 300); };
  ui.querySelector('#anBaile').onclick = () => { muneco.hacer(['bailar', 'celebrar', 'saltar', 'reir'][(Math.random() * 4) | 0]); c.efectos.pop(); };
  ui.querySelector('#anUvas').onclick = () => {
    uvas.classList.toggle('oculto'); if (uvas.childElementCount) return;
    uvas.innerHTML = '<p>Cómete las 12 uvas de Alejita, una por una 🍇</p><div class="racimo"></div><p class="deseo-uva"></p>';
    const r = uvas.querySelector('.racimo'); let comidas = 0;
    UVAS_2027.forEach((d, i) => {
      const b = document.createElement('button'); b.textContent = '🍇';
      b.onclick = () => {
        if (b.disabled) return; b.disabled = true; b.classList.add('comida'); comidas++;
        c.efectos.campana(700 + i * 50, 0.3);
        uvas.querySelector('.deseo-uva').innerHTML = `<b>🍇 Uva ${comidas}: ${esc(d.t)}</b><br>${esc(d.m)}`;
        if (comidas === 12) { c.efectos.fanfarria(); confeti.lluvia(200); setTimeout(() => uvas.querySelector('.deseo-uva').textContent = '¡Las 12 uvas! Que el 2027 te regale todo lo bonito que mereces 🥂', 9000); }
      };
      r.appendChild(b);
    });
  };

  let celebrado = false, proximo = 2;
  function pintar() {
    const f = faltaPara(objetivo, c.ahora());
    if (f.terminado) {
      cuenta.innerHTML = '¡FELIZ AÑO NUEVO! 🥂';
      if (!celebrado) {
        celebrado = true; c.efectos.fanfarria(); confeti.lluvia(260); muneco.hacer('celebrar');
        for (let i = 0; i < 16; i++) setTimeout(() => fuegos.lanzar(), i * 250);
        tarjeta.innerHTML = `<h2>¡FELIZ AÑO ${anioNuevo}!</h2><p>Que este año sea el tuyo, ${esc(c.nombre)}.</p><button class="btn-oro" id="anCarta">✨ Leer mi carta de Año Nuevo</button>`;
        tarjeta.classList.remove('escondida');
        tarjeta.querySelector('#anCarta').onclick = () => c.abrirOtro('enero');
      }
    } else cuenta.innerHTML = `Faltan <b>${String(f.horas + f.dias * 24).padStart(2, '0')}</b>:<b>${String(f.minutos).padStart(2, '0')}</b>:<b>${String(f.segundos).padStart(2, '0')}</b> para ${anioNuevo}`;
  }
  pintar();
  const reloj = setInterval(pintar, 1000);

  m.cadaCuadro((dt, t) => {
    proximo -= dt; if (proximo <= 0) { fuegos.lanzar(); proximo = celebrado ? 0.8 + Math.random() : 3 + Math.random() * 4; }
    cartel.position.y = 3.4 + Math.sin(t * 1.5) * 0.12; cartel.lookAt(m.camara.position.x, cartel.position.y, m.camara.position.z);
    halo.material.opacity = 0.25 + Math.sin(t * 2) * 0.08;
    muneco.actualizar(dt, t, true); nieve.actualizar(dt, t); fuegos.actualizar(dt); confeti.actualizar(dt);
  });
  return () => { clearInterval(reloj); musica.detener(); m.limpiar(); };
}
