// ==========================================================
//  figuras.js — Figuras 3D para el grado y las velitas:
//  oso de peluche graduado, ramo de rosas, globo terráqueo
//  (Negocios Internacionales) y bandera de Colombia.
// ==========================================================
import { THREE, mat } from './mini3d.js';

const esf = (r, color, op = {}) => new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(color, { r: op.r ?? 1, ...op }));

/** Una rosa: capas de pétalos como copitas. Mide ~0.3 de ancho. */
export function crearRosa(color = 0xff7eb6, escala = 1) {
  const g = new THREE.Group();
  const c = new THREE.Color(color);
  for (let k = 0; k < 4; k++) {
    const col = c.clone().offsetHSL(0, 0, (k - 1.5) * -0.035);
    const copa = new THREE.Mesh(
      new THREE.SphereGeometry(0.055 + k * 0.034, 14, 8, 0, Math.PI * 2, 0, Math.PI * (0.62 - k * 0.04)),
      mat(col, { r: 0.55, doble: true, e: col, ei: 0.08 }));
    copa.scale.y = 0.85; copa.position.y = k * 0.012; copa.rotation.y = k * 0.9; copa.rotation.x = Math.PI; copa.rotation.x = Math.PI;
    copa.position.y = 0.09 - k * 0.012;
    g.add(copa);
  }
  const boton = esf(0.045, c.clone().offsetHSL(0, 0, -0.08), { e: c, ei: 0.1 }); boton.position.y = 0.06; g.add(boton);
  const caliz = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.07, 8), mat(0x2f7d32, { r: 0.7 })); caliz.position.y = -0.02; caliz.rotation.x = Math.PI; g.add(caliz);
  g.scale.setScalar(escala);
  return g;
}

/** Ramo de rosas envuelto en papel con moño. De pie, de ~1.5 de alto. */
export function crearRamo(escala = 1) {
  const g = new THREE.Group();
  // papel (cono abierto) y papel rosado interior
  const papel = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.09, 1.0, 20, 1, true), mat(0xf6e3d0, { r: 0.8, doble: true }));
  papel.position.y = 0.5; g.add(papel);
  const forro = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.085, 0.99, 20, 1, true), mat(0xffb3d1, { r: 0.8, doble: true }));
  forro.position.y = 0.5; g.add(forro);
  const borde = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.012, 6, 28), mat(0xffd166, { m: 0.9, r: 0.3 })); borde.rotation.x = Math.PI / 2; borde.position.y = 1.0; g.add(borde);
  // rosas en cúpula
  const cols = [0xff7eb6, 0xd62839, 0xffa3c8, 0xff5fa0, 0xffc2da, 0xe63977, 0xff8fbf];
  const pos = [[0, 1.42, 0], [0.26, 1.3, 0.05], [-0.26, 1.3, -0.04], [0.05, 1.28, 0.28], [-0.06, 1.3, -0.28],
    [0.42, 1.12, 0.1], [-0.42, 1.12, -0.1], [0.22, 1.12, 0.38], [-0.24, 1.14, 0.36], [0.2, 1.12, -0.38], [-0.2, 1.12, -0.38], [0.45, 1.08, -0.22], [-0.45, 1.08, 0.2]];
  pos.forEach((p, i) => {
    const r = crearRosa(cols[i % cols.length], 1.05 - Math.min(0.2, i * 0.012));
    r.position.set(...p); r.rotation.set(Math.atan2(p[2], 1.6) * 0.8, i, -Math.atan2(p[0], 1.6) * 0.8);
    g.add(r);
  });
  // hojitas y florecitas blancas
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2, rr = 0.5 + (i % 3) * 0.06;
    const hoja = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0x2f8f3a, { r: 0.8 })); hoja.scale.set(1.4, 0.3, 0.7);
    hoja.position.set(Math.cos(a) * rr, 1.02 + (i % 2) * 0.06, Math.sin(a) * rr); hoja.rotation.y = -a; hoja.rotation.z = 0.5; g.add(hoja);
    const flor = esf(0.03, 0xffffff, { e: 0xffffff, ei: 0.2 }); flor.position.set(Math.cos(a + 0.2) * (rr + 0.04), 1.16 + (i % 4) * 0.05, Math.sin(a + 0.2) * (rr + 0.04)); g.add(flor);
  }
  // moño
  const cinta = mat(0xff4f9a, { r: 0.4, e: 0xff4f9a, ei: 0.12 });
  const nudo = esf(0.07, 0xff4f9a, { r: 0.4 }); nudo.position.set(0, 0.28, 0.12); g.add(nudo);
  [-1, 1].forEach(s => {
    const lazo = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 4), cinta); lazo.rotation.z = s * Math.PI / 2; lazo.position.set(s * 0.2, 0.28, 0.12); g.add(lazo);
    const cola = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.01), cinta); cola.position.set(s * 0.07, 0.08, 0.13); cola.rotation.z = s * 0.25; g.add(cola);
  });
  g.scale.setScalar(escala);
  return g;
}

/** Oso de peluche de graduación: birrete, banda negra con flecos dorados y lazo. Sentado, ~2 de alto. */
export function crearOso(escala = 1) {
  const g = new THREE.Group();
  const pelo = 0x9a5a2c, claro = 0xf1dcc0;
  const cuerpo = esf(0.62, pelo); cuerpo.scale.set(1, 1.08, 0.9); cuerpo.position.y = 0.72; g.add(cuerpo);
  const panza = esf(0.4, claro); panza.scale.set(1, 1.05, 0.5); panza.position.set(0, 0.7, 0.4); g.add(panza);
  // patas de abajo (sentado)
  [-1, 1].forEach(s => {
    const pata = esf(0.27, pelo); pata.scale.set(1, 0.85, 1.3); pata.position.set(s * 0.38, 0.2, 0.42); g.add(pata);
    const planta = esf(0.17, claro); planta.scale.set(1, 0.9, 0.3); planta.position.set(s * 0.38, 0.22, 0.7); g.add(planta);
    // brazos
    const brazo = esf(0.2, pelo); brazo.scale.set(0.8, 1.45, 0.8); brazo.position.set(s * 0.68, 0.88, 0.14); brazo.rotation.z = s * -0.45; g.add(brazo);
  });
  // cabeza
  const cab = new THREE.Group(); cab.position.y = 1.62; g.add(cab);
  const craneo = esf(0.52, pelo); craneo.scale.set(1.05, 0.95, 0.95); cab.add(craneo);
  [-1, 1].forEach(s => {
    const oreja = esf(0.19, pelo); oreja.position.set(s * 0.4, 0.38, -0.02); cab.add(oreja);
    const dentro = esf(0.11, 0xe9a6a0); dentro.position.set(s * 0.4, 0.38, 0.1); dentro.scale.z = 0.5; cab.add(dentro);
    const ojo = esf(0.055, 0x120a06, { r: 0.2 }); ojo.position.set(s * 0.19, 0.08, 0.46); cab.add(ojo);
    const brillito = esf(0.016, 0xffffff, { r: 0.1, e: 0xffffff, ei: 1 }); brillito.position.set(s * 0.19 + 0.015, 0.1, 0.5); cab.add(brillito);
    const mejilla = esf(0.07, 0xff9fb8, { e: 0xff9fb8, ei: 0.15 }); mejilla.scale.set(1, 0.6, 0.3); mejilla.position.set(s * 0.33, -0.08, 0.4); cab.add(mejilla);
  });
  const hocico = esf(0.23, claro); hocico.scale.set(1.15, 0.85, 0.95); hocico.position.set(0, -0.12, 0.38); cab.add(hocico);
  const nariz = esf(0.07, 0x120a06, { r: 0.25 }); nariz.scale.set(1.3, 0.85, 0.9); nariz.position.set(0, -0.03, 0.6); cab.add(nariz);
  const boca = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 12, Math.PI), mat(0x120a06)); boca.position.set(0, -0.14, 0.58); boca.rotation.z = Math.PI; cab.add(boca);
  // banda negra con flecos dorados (cruzada en el pecho)
  const negro = mat(0x15151c, { r: 0.6 }), oro = mat(0xd9aa3a, { m: 0.8, r: 0.35 });
  [-1, 1].forEach(s => {
    const banda = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 0.05), negro); banda.position.set(s * 0.24, 0.8, 0.52); banda.rotation.z = s * -0.07; banda.rotation.x = -0.15; g.add(banda);
    for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.16, 0.012), oro); f.position.set(s * 0.24 + (i - 2.5) * 0.028 + s * 0.02, 0.17, 0.56); g.add(f); }
    const borde = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.018, 0.058), oro); borde.position.set(s * 0.24 + s * 0.02, 0.25, 0.53); g.add(borde);
  });
  // lazo claro en el cuello
  const lazoM = mat(0xf6dfc3, { r: 0.5 });
  const nudo = esf(0.06, 0xf6dfc3, { r: 0.5 }); nudo.position.set(0, 1.2, 0.5); g.add(nudo);
  [-1, 1].forEach(s => { const ala = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 4), lazoM); ala.rotation.z = s * Math.PI / 2; ala.position.set(s * 0.14, 1.2, 0.5); g.add(ala); });
  // birrete (se puede lanzar)
  const birrete = new THREE.Group(); birrete.position.set(0, 0.5, 0); birrete.rotation.z = 0.12; cab.add(birrete);
  const tabla = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.045, 0.95), negro); tabla.position.y = 0.07; birrete.add(tabla);
  const gorro = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.38, 0.22, 20), negro); gorro.position.y = -0.06; birrete.add(gorro);
  const boton = esf(0.04, 0xffd166, { m: 1, r: 0.25 }); boton.position.y = 0.11; birrete.add(boton);
  const cordon = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.46, 6), oro); cordon.rotation.z = Math.PI / 2; cordon.position.set(0.23, 0.095, 0); birrete.add(cordon);
  const borla = new THREE.Group(); borla.position.set(0.47, 0.09, 0); birrete.add(borla);
  const hilo = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.22, 6), oro); hilo.position.y = -0.11; borla.add(hilo);
  const pompon = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.2, 10), oro); pompon.position.y = -0.28; pompon.rotation.x = Math.PI; borla.add(pompon);
  g.userData = { cabeza: cab, birrete, borla, baseBirrete: birrete.position.clone() };
  g.scale.setScalar(escala);
  return g;
}

/** Globo terráqueo dorado con Colombia marcada con un corazón. */
export function crearGlobo(escala = 1) {
  const g = new THREE.Group();
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a6fc0'); gr.addColorStop(1, '#17508f'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  const P = (lon, lat) => [(lon + 180) / 360 * W, (90 - lat) / 180 * H];
  const tierra = (pts, col = '#4aa05a') => { x.fillStyle = col; x.beginPath(); pts.forEach(([lo, la], i) => { const [a, b] = P(lo, la); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath(); x.fill(); };
  tierra([[-168, 66], [-140, 70], [-100, 72], [-80, 70], [-60, 55], [-55, 47], [-70, 42], [-80, 30], [-97, 25], [-90, 17], [-78, 8], [-90, 14], [-105, 20], [-118, 33], [-125, 48], [-150, 60]]);   // Norteamérica
  tierra([[-78, 9], [-60, 10], [-50, 0], [-35, -7], [-40, -22], [-58, -38], [-68, -54], [-74, -45], [-72, -20], [-80, -3]], '#3f9a58');   // Sudamérica
  tierra([[-10, 36], [-9, 52], [5, 60], [30, 70], [50, 66], [40, 48], [28, 40], [10, 40]]);   // Europa
  tierra([[-17, 15], [-10, 33], [10, 37], [32, 31], [43, 12], [51, 11], [40, -15], [30, -34], [18, -34], [10, -5], [-9, 5]], '#58b068');   // África
  tierra([[50, 66], [90, 76], [140, 72], [170, 65], [140, 45], [122, 30], [108, 20], [100, 5], [78, 8], [70, 24], [55, 25], [40, 40]], '#4aa05a');   // Asia
  tierra([[114, -22], [130, -12], [150, -20], [152, -36], [135, -35], [116, -34]], '#6cb46a');   // Australia
  x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1;
  for (let i = 0; i <= 12; i++) { x.beginPath(); x.moveTo(i * W / 12, 0); x.lineTo(i * W / 12, H); x.stroke(); x.beginPath(); x.moveTo(0, i * H / 12); x.lineTo(W, i * H / 12); x.stroke(); }
  const [cx, cy] = P(-74, 4.5);
  x.fillStyle = '#ffd166'; x.beginPath(); x.arc(cx, cy, 16, 0, 6.3); x.fill();
  x.fillStyle = '#ff2f7e'; x.font = 'bold 30px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('♥', cx, cy + 1);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 28), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.1 }));
  bola.rotation.z = -0.4; bola.rotation.y = 1.25; bola.position.y = 1.15; g.add(bola);
  const oro = mat(0xd9aa3a, { m: 0.9, r: 0.3 });
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.73, 0.03, 8, 48, Math.PI * 1.15), oro); aro.position.y = 1.15; aro.rotation.set(0, 0, Math.PI * 0.43); g.add(aro);
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.55, 12), oro); pie.position.y = 0.45; g.add(pie);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.12, 24), oro); base.position.y = 0.06; g.add(base);
  g.userData = { bola };
  g.scale.setScalar(escala);
  return g;
}

/** Bandera de Colombia en un asta; llama a g.userData.ondear(t) cada cuadro. */
export function crearBandera(escala = 1) {
  const g = new THREE.Group();
  const cv = document.createElement('canvas'); cv.width = 240; cv.height = 160; const x = cv.getContext('2d');
  x.fillStyle = '#fcd116'; x.fillRect(0, 0, 240, 80); x.fillStyle = '#003893'; x.fillRect(0, 80, 240, 40); x.fillStyle = '#ce1126'; x.fillRect(0, 120, 240, 40);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(1.2, 0.8, 16, 1);
  const tela = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide })); tela.position.set(0.6, 1.9, 0); g.add(tela);
  const asta = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 2.4, 8), mat(0xd9aa3a, { m: 0.9, r: 0.3 })); asta.position.y = 1.2; g.add(asta);
  const punta = esf(0.05, 0xffd166, { m: 1, r: 0.25 }); punta.position.y = 2.42; g.add(punta);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.1, 16), mat(0xd9aa3a, { m: 0.9, r: 0.3 })); base.position.y = 0.05; g.add(base);
  const orig = geo.attributes.position.array.slice();
  g.userData.ondear = t => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = (orig[i * 3] + 0.6) / 1.2; p.setZ(i, Math.sin(u * 6 - t * 4) * 0.07 * u); }
    p.needsUpdate = true;
  };
  g.scale.setScalar(escala);
  return g;
}
