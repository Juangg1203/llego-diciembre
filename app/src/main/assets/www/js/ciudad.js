// ==========================================================
//  ciudad.js — Pequeña ciudad navideña 3D: casas iluminadas,
//  chimeneas con humo, tiendas, faroles, pinos, regalos,
//  caminos, nieve y personas caminando. Todo se puede tocar.
// ==========================================================
import { crear3D, THREE, mat, brillo, chispas, nevada, letrero, capa } from './mini3d.js';
import { crearCielo } from './particulas.js';
import { CIUDAD } from './textos.js';

const al = lista => lista[(Math.random() * lista.length) | 0];

function techoNevado(ancho, fondo, alto, color) {
  const g = new THREE.Group();
  const forma = new THREE.Shape(); forma.moveTo(-ancho / 2 - 0.2, 0); forma.lineTo(ancho / 2 + 0.2, 0); forma.lineTo(0, alto); forma.closePath();
  const geo = new THREE.ExtrudeGeometry(forma, { depth: fondo + 0.3, bevelEnabled: false });
  const t = new THREE.Mesh(geo, mat(color, { r: 0.8 })); t.position.z = -(fondo + 0.3) / 2; g.add(t);
  const nieve = new THREE.Mesh(geo, mat(0xf4f8ff, { r: 1 })); nieve.scale.set(1.02, 0.35, 1.01); nieve.position.set(0, alto * 0.66, -(fondo + 0.32) / 2); g.add(nieve);
  return g;
}

function casa(i) {
  const colores = [0xd94f4f, 0xf78fb3, 0xe8c46a, 0x6fbf73, 0xf2efe6, 0xff8ec7, 0x4f7fd9];
  const ancho = 2 + (i % 3) * 0.5, alto = 1.8 + (i % 2) * 0.9, fondo = 2;
  const g = new THREE.Group(); g.userData.toque = 'casa';
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, fondo), mat(colores[i % colores.length], { r: 0.85 }));
  cuerpo.position.y = alto / 2; g.add(cuerpo);
  const techo = techoNevado(ancho, fondo, 1.1, [0x6b2a1a, 0x2d3a4a, 0x7a3b20][i % 3]); techo.position.y = alto; g.add(techo);
  const puerta = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.95, 0.06), mat(0x5a2e12)); puerta.position.set(0, 0.48, fondo / 2 + 0.01); g.add(puerta);
  const corona = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 16), mat(0x1b7f3b)); corona.position.set(0, 0.75, fondo / 2 + 0.06); g.add(corona);
  const ventanas = [];
  const filas = alto > 2.2 ? [0.55, 0.82] : [0.6];
  filas.forEach(fy => [-ancho * 0.28, ancho * 0.28].forEach(x => {
    if (fy < 0.7 && Math.abs(x) < 0.4) return;
    const v = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshStandardMaterial({ color: 0x2a1a08, emissive: 0xffb347, emissiveIntensity: Math.random() < 0.8 ? 1.3 : 0.1 }));
    v.position.set(x, alto * fy, fondo / 2 + 0.01); g.add(v); ventanas.push(v);
  }));
  // chimenea
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.8, 0.35), mat(0x8a3a2a, { r: 0.9 })); chim.position.set(ancho * 0.25, alto + 0.7, -0.3); g.add(chim);
  g.userData.ventanas = ventanas; g.userData.humo = new THREE.Vector3(ancho * 0.25, alto + 1.15, -0.3);
  return g;
}

function tienda(nombre, colorToldo) {
  const g = new THREE.Group(); g.userData.toque = 'tienda'; g.userData.nombre = nombre;
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(3, 2.2, 2), mat(0xf2e8d8, { r: 0.85 })); cuerpo.position.y = 1.1; g.add(cuerpo);
  const vitrina = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1), new THREE.MeshStandardMaterial({ color: 0x302010, emissive: 0xffd28a, emissiveIntensity: 1.2 }));
  vitrina.position.set(0, 0.9, 1.01); g.add(vitrina);
  // toldo a rayas
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 16; const gg = cv.getContext('2d');
  for (let x = 0; x < 128; x += 16) { gg.fillStyle = (x / 16) % 2 ? '#ffffff' : colorToldo; gg.fillRect(x, 0, 16, 16); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const toldo = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.8), new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.8 }));
  toldo.position.set(0, 1.75, 1.3); toldo.rotation.x = -0.9; g.add(toldo);
  const techo = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 2.2), mat(0xf4f8ff, { r: 1 })); techo.position.y = 2.3; g.add(techo);
  const cartel = letrero(nombre, { w: 512, h: 96, fondo: '#3b2410', color: '#ffd166', fuente: 'bold 54px Georgia', ancho: 2.6 });
  cartel.position.set(0, 2.05, 1.02); g.add(cartel);
  g.userData.vitrina = vitrina;
  return g;
}

function pino(alto = 2.2) {
  const g = new THREE.Group(); g.userData.toque = 'arbol';
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.5, 8), mat(0x5a3418)); tronco.position.y = 0.25; g.add(tronco);
  const verde = mat(0x16603a, { r: 0.85 }), blanco = mat(0xf4f8ff, { r: 1 });
  for (let i = 0; i < 3; i++) {
    const r = (0.95 - i * 0.25) * alto / 2.2, h = alto * 0.45;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), verde); c.position.y = 0.5 + i * alto * 0.25 + h / 2; g.add(c);
    const n = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, h * 0.3, 10), blanco); n.position.y = c.position.y + h * 0.36; g.add(n);
  }
  const luces = [];
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4, y = 0.7 + (i / 10) * alto * 0.75, r = (1 - (y - 0.5) / (alto * 1.05)) * 0.9 * alto / 2.2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: [0xff3b3b, 0xffd166, 0x4cc9ff, 0x3bff7a][i % 4] }));
    b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(b); luces.push(b);
  }
  g.userData.luces = luces;
  return g;
}

function farol() {
  const g = new THREE.Group(); g.userData.toque = 'farol';
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.2, 8), mat(0x1c1c24, { m: 0.6, r: 0.4 })); poste.position.y = 1.1; g.add(poste);
  const caja = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), new THREE.MeshStandardMaterial({ color: 0x302010, emissive: 0xffc46a, emissiveIntensity: 1.6 })); caja.position.y = 2.35; g.add(caja);
  const sombrero = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 4), mat(0x1c1c24)); sombrero.position.y = 2.62; sombrero.rotation.y = Math.PI / 4; g.add(sombrero);
  const h = brillo(0xffc46a, 1.6, 0.55); h.position.y = 2.35; g.add(h);
  g.userData.halo = h; g.userData.caja = caja;
  return g;
}

function persona(i) {
  const g = new THREE.Group(); g.userData.toque = 'persona';
  const abrigo = [0xd62839, 0x1e5bd8, 0x1b7f3b, 0x7b2cbf, 0xe0a400, 0x264653][i % 6];
  const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.42, 4, 10), mat(abrigo, { r: 0.7 })); cuerpo.position.y = 0.55; g.add(cuerpo);
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), mat(0xf1c7a0, { r: 0.7 })); cabeza.position.y = 1.08; g.add(cabeza);
  const gorro = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.32, 12), mat(i % 2 ? 0xd62839 : 0xffffff)); gorro.position.y = 1.32; g.add(gorro);
  const pompon = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0xffffff)); pompon.position.y = 1.5; g.add(pompon);
  const bufanda = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.05, 6, 14), mat(i % 2 ? 0xffffff : 0xd62839)); bufanda.rotation.x = Math.PI / 2; bufanda.position.y = 0.92; g.add(bufanda);
  return g;
}

function regalito(color) {
  const g = new THREE.Group(); g.userData.toque = 'regalo';
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.45), mat(color, { r: 0.5 })); c.position.y = 0.2; g.add(c);
  const oro = mat(0xffd166, { m: 1, r: 0.3 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.42, 0.08), oro); a.position.y = 0.2; g.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.47), oro); b.position.y = 0.2; g.add(b);
  return g;
}

export function abrirCiudad(cont, c) {
  const m = crear3D(cont, { fondo: 0x0b1236, niebla: [0x0b1236, 26, 70], dist: 24, el: 0.55, objetivo: [0, 0.5, 0], autoGiro: 0.03, exposicion: 0.95, distMin: 8, distMax: 36, elMax: 1.35 });
  const { escena } = m;
  crearCielo(escena);
  escena.add(new THREE.HemisphereLight(0x9fb2ff, 0x2a2440, 0.75));
  const luna = new THREE.DirectionalLight(0xc9d8ff, 0.9); luna.position.set(-10, 20, 10); escena.add(luna);
  const plazaLuz = new THREE.PointLight(0xffb366, 20, 16, 1.6); plazaLuz.position.set(0, 4, 0); escena.add(plazaLuz);

  const suelo = new THREE.Mesh(new THREE.CircleGeometry(40, 48), mat(0xdfe7ff, { r: 1 })); suelo.rotation.x = -Math.PI / 2; escena.add(suelo);
  const calle = mat(0x585d75, { r: 0.95 });
  const c1 = new THREE.Mesh(new THREE.PlaneGeometry(40, 2.6), calle); c1.rotation.x = -Math.PI / 2; c1.position.y = 0.01; escena.add(c1);
  const c2 = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 40), calle); c2.rotation.x = -Math.PI / 2; c2.position.y = 0.012; escena.add(c2);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(4, 40), mat(0xb9a58a, { r: 0.9 })); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.02; escena.add(plaza);

  // árbol grande de la plaza
  const grande = pino(5.5); grande.userData.grande = true; escena.add(grande); m.tocable(grande);
  const estrella = brillo(0xffd166, 1.6, 1); estrella.position.y = 5.6; grande.add(estrella);
  const pinos = [grande];

  // casas y tiendas en las cuatro manzanas
  const casas = [], tiendas = [];
  const lugares = [];
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sz]) => {
    lugares.push([sx * 5.5, sz * 3.4, sz > 0 ? Math.PI : 0], [sx * 9.5, sz * 3.4, sz > 0 ? Math.PI : 0], [sx * 3.4, sz * 8.5, sx > 0 ? -Math.PI / 2 : Math.PI / 2], [sx * 7, sz * 8, Math.atan2(-sx, -sz)]);
  });
  const nombresTiendas = ['Panadería', 'Juguetería', 'Luces y más'], toldos = ['#d62839', '#1b7f3b', '#1e5bd8'];
  lugares.forEach(([x, z, r], i) => {
    let o;
    if (i % 5 === 1 && tiendas.length < 3) { o = tienda(nombresTiendas[tiendas.length], toldos[tiendas.length]); tiendas.push(o); }
    else { o = casa(i); casas.push(o); }
    o.position.set(x, 0, z); o.rotation.y = r; escena.add(o); m.tocable(o);
  });
  // pinos y faroles
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2 + 0.2, d = 14 + (i % 3) * 3;
    const p = pino(1.8 + (i % 3) * 0.7); p.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); escena.add(p); m.tocable(p); pinos.push(p);
  }
  const faroles = [];
  [[2, 2], [-2, 2], [2, -2], [-2, -2], [8, 1.7], [-8, -1.7], [1.7, -9], [-1.7, 9]].forEach(([x, z]) => { const f = farol(); f.position.set(x, 0, z); escena.add(f); m.tocable(f); faroles.push(f); });

  // regalos escondidos por la ciudad
  const regalos = [];
  [[4, 5.5], [-6, 5.8], [11.5, -1], [-12, 1.5], [0.5, -12.5], [-4.5, -6]].forEach(([x, z], i) => {
    const g = regalito([0xd62839, 0x1e5bd8, 0x7b2cbf, 0x1b7f3b, 0xe0a400, 0xff70a6][i]); g.position.set(x, 0, z); g.rotation.y = i;
    escena.add(g); m.tocable(g); regalos.push(g);
  });

  // personas caminando por las calles
  const gente = [];
  for (let i = 0; i < 8; i++) {
    const p = persona(i); escena.add(p); m.tocable(p);
    const enX = i % 2 === 0;
    p.userData.mov = { enX, carril: (i % 4 < 2 ? 0.7 : -0.7), pos: (Math.random() - 0.5) * 30, vel: (0.8 + Math.random() * 0.6) * (i % 3 ? 1 : -1), salto: 0 };
    gente.push(p);
  }

  const humo = chispas(escena, 400, 0xc8ccd8, 0.35);
  const brillos = chispas(escena, 300, 0xffe08a, 0.15);
  const nieve = nevada(escena, m.ahorro ? 400 : 900, 44, 18);
  const musica = c.musica('velitas');

  let encontrados = 0;
  const ui = capa(cont, 'ev-ui', `
    <div class="exp-titulo">🏘️ Ciudad navideña</div>
    <div class="ev-contador" id="ciuCont">🎁 Regalos en la calle: 0 / ${regalos.length}</div>
    <div class="exp-pie">Toca casas, tiendas, árboles, faroles, regalos y personas</div>`);
  const contador = ui.querySelector('#ciuCont');
  function burbuja(txt, punto) {
    const p = m.aPantalla(punto); const d = document.createElement('div'); d.className = 'ev-flotante'; d.textContent = c.N(txt);
    d.style.left = Math.max(90, Math.min(window.innerWidth - 90, p.x)) + 'px'; d.style.top = Math.max(90, p.y) + 'px';
    ui.appendChild(d); setTimeout(() => d.remove(), 2600);
  }

  m.alTocar((obj, punto) => {
    if (!obj) return;
    const tipo = obj.userData.toque;
    const p = obj.getWorldPosition(new THREE.Vector3());
    if (tipo === 'casa') {
      obj.userData.ventanas.forEach(v => v.material.emissiveIntensity = v.material.emissiveIntensity > 0.5 ? 0.1 : 1.6);
      obj.userData.ventanas.forEach(v => { v.material.emissiveIntensity = 2.6; setTimeout(() => v.material.emissiveIntensity = 1.3, 700); });
      const h = obj.localToWorld(obj.userData.humo.clone()); humo.emitir(h, 30, 0.6, 2);
      c.efectos.campana(523, 0.25); burbuja(al(CIUDAD.casa), p.setY(3));
    }
    if (tipo === 'tienda') { obj.userData.vitrina.material.emissiveIntensity = 3; setTimeout(() => obj.userData.vitrina.material.emissiveIntensity = 1.2, 900); c.efectos.cascabeles(); burbuja(al(CIUDAD.tienda), p.setY(3)); }
    if (tipo === 'arbol') { obj.userData.parpadeo = 3; c.efectos.magia(); brillos.emitir(p.clone().setY(obj.userData.grande ? 5.5 : 2.2), 40, 1.5, 1.5); if (obj.userData.grande) burbuja(al(CIUDAD.arbol), p.setY(6)); }
    if (tipo === 'farol') { obj.userData.halo.scale.setScalar(3.2); obj.userData.caja.material.emissiveIntensity = 4; setTimeout(() => { obj.userData.halo.scale.setScalar(1.6); obj.userData.caja.material.emissiveIntensity = 1.6; }, 900); c.efectos.campana(1046, 0.2); }
    if (tipo === 'persona') { obj.userData.mov.salto = 0.6; c.efectos.pop(); burbuja(al(CIUDAD.persona), p.setY(2)); }
    if (tipo === 'regalo' && !obj.userData.abierto) {
      obj.userData.abierto = true; obj.userData.salto = 1; encontrados++;
      brillos.emitir(p.clone().setY(0.5), 60, 2, 1.6); c.efectos.magia();
      contador.textContent = `🎁 Regalos en la calle: ${encontrados} / ${regalos.length}`;
      if (encontrados === regalos.length) { c.efectos.fanfarria(); burbuja('¡Encontraste todos los regalos de la ciudad! 🏆', p.setY(2)); }
      else burbuja(al(CIUDAD.regalo), p.setY(1.5));
    }
  });

  m.cadaCuadro((dt, t) => {
    // humo de chimeneas
    if (Math.random() < dt * 8) { const k = casas[(Math.random() * casas.length) | 0]; humo.emitir(k.localToWorld(k.userData.humo.clone()), 1, 0.25, 1.2); }
    humo.actualizar(dt, 0.15); brillos.actualizar(dt, -0.6); nieve.actualizar(dt, t);
    // luces de los pinos
    pinos.forEach((p, i) => {
      const u = p.userData; if (u.parpadeo > 0) u.parpadeo -= dt;
      u.luces.forEach((b, k) => b.visible = u.parpadeo > 0 ? Math.sin(t * 18 + k) > 0 : Math.sin(t * 2 + k + i) > -0.6);
    });
    estrella.material.opacity = 0.8 + Math.sin(t * 3) * 0.2;
    // ventanas que titilan
    if (Math.random() < dt * 0.6) { const k = casas[(Math.random() * casas.length) | 0]; const v = k.userData.ventanas[(Math.random() * k.userData.ventanas.length) | 0]; if (v) v.material.emissiveIntensity = Math.random() < 0.85 ? 1.3 : 0.1; }
    // gente caminando
    gente.forEach(p => {
      const u = p.userData.mov; u.pos += u.vel * dt; if (u.pos > 17) u.pos = -17; if (u.pos < -17) u.pos = 17;
      if (u.enX) { p.position.set(u.pos, 0, u.carril); p.rotation.y = u.vel > 0 ? Math.PI / 2 : -Math.PI / 2; }
      else { p.position.set(u.carril, 0, u.pos); p.rotation.y = u.vel > 0 ? 0 : Math.PI; }
      let y = Math.abs(Math.sin(t * 8 + u.pos)) * 0.05;
      if (u.salto > 0) { u.salto -= dt; y += Math.sin((0.6 - u.salto) / 0.6 * Math.PI) * 0.6; }
      p.position.y = y;
    });
    // regalos que saltan al abrirse
    regalos.forEach(r => { if (r.userData.salto > 0) { r.userData.salto -= dt; r.position.y = Math.sin((1 - r.userData.salto) * Math.PI) * 1.2; r.rotation.y += dt * 10; if (r.userData.salto <= 0) r.scale.setScalar(0.6); } });
    faroles.forEach((f, i) => f.userData.halo.material.opacity = 0.5 + Math.sin(t * 2 + i) * 0.06);
  });
  return () => { musica.detener(); m.limpiar(); };
}
