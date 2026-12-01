// ==========================================================
//  escena.js — La escena 3D: árbol, bolas, luces, estrella,
//  regalos, nieve, cielo, muñeco y efectos especiales.
// ==========================================================
import * as THREE from 'three';
import { EffectComposer } from '../lib/postprocessing/EffectComposer.js';
import { RenderPass } from '../lib/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../lib/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../lib/postprocessing/OutputPass.js';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { Nieve, crearCielo, Fugaces, Fuegos, Confeti, TEX_PUNTO } from './particulas.js';
import { Muneco } from './muneco.js';
import { TOTAL_BOLAS } from './fecha.js';

// ---------- Forma del árbol: 7 pisos de ramas ----------
const PISOS = 7, Y0 = 0.75, PASO = 0.68, ALTO_PISO = 1.55, R0 = 2.3;
const pisoY = i => Y0 + i * PASO;
const pisoR = i => R0 * (1 - i / 7.2);
const PUNTA_Y = pisoY(PISOS - 1) + ALTO_PISO;

/** Radio del árbol a una altura y (el piso más ancho que pasa por ahí). */
function radioEn(y) {
  let r = 0;
  for (let i = 0; i < PISOS; i++) {
    const yb = pisoY(i);
    if (y >= yb && y <= yb + ALTO_PISO) r = Math.max(r, pisoR(i) * (1 - (y - yb) / ALTO_PISO));
  }
  return r;
}

// Generador pseudoaleatorio con semilla (siempre da los mismos resultados → sin duplicados)
function azar(semilla) { let s = semilla >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------- Diseños de las bolas ----------
const PARES = [
  ['#d62839', '#ffd166'], ['#1b7f3b', '#ffffff'], ['#1e5bd8', '#e6e9ef'], ['#e0a400', '#c1121f'],
  ['#f4f6fb', '#1e5bd8'], ['#b8bec9', '#d62839'], ['#7b2cbf', '#ffd166'], ['#ff5d8f', '#ffffff'],
  ['#0f9b8e', '#ffd166'], ['#c1121f', '#ffffff'], ['#264653', '#e9c46a'], ['#e76f51', '#fefae0']
];
const DISENOS = ['liso', 'rayas', 'puntos', 'zigzag', 'copos', 'estrellas', 'corazones', 'espiral', 'banda', 'girasol'];

function texturaBola(k) {
  const [a, b] = PARES[k % PARES.length];
  let diseno = DISENOS[(k * 7 + 3) % DISENOS.length];
  if (k === 13) diseno = 'girasol';
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const fondo = g.createLinearGradient(0, 0, 0, 256);
  fondo.addColorStop(0, a); fondo.addColorStop(1, a);
  g.fillStyle = fondo; g.fillRect(0, 0, 512, 256);
  g.fillStyle = b; g.strokeStyle = b;
  const estrella = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const ang = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); } g.closePath(); g.fill(); };
  const corazon = (x, y, r) => { g.beginPath(); g.moveTo(x, y + r * 0.7); g.bezierCurveTo(x - r * 1.3, y - r * 0.2, x - r * 0.5, y - r * 1.1, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.5, y - r * 1.1, x + r * 1.3, y - r * 0.2, x, y + r * 0.7); g.fill(); };
  switch (diseno) {
    case 'rayas': for (let y = 30; y < 256; y += 46) g.fillRect(0, y, 512, 16); break;
    case 'puntos': for (let y = 28; y < 256; y += 50) for (let x = (y / 50 % 2) * 32; x < 512; x += 64) { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); } break;
    case 'zigzag': g.lineWidth = 12; for (let y = 50; y < 256; y += 80) { g.beginPath(); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + ((x / 32) % 2 ? 22 : -22)); g.stroke(); } break;
    case 'copos': g.lineWidth = 4; for (let y = 50; y < 256; y += 80) for (let x = (y / 80 % 2) * 45 + 30; x < 512; x += 90) { for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * 22, y + Math.sin(an) * 22); g.stroke(); } } break;
    case 'estrellas': for (let y = 45; y < 256; y += 70) for (let x = (y / 70 % 2) * 40 + 25; x < 512; x += 80) estrella(x, y, 18); break;
    case 'corazones': for (let y = 50; y < 256; y += 75) for (let x = (y / 75 % 2) * 40 + 30; x < 512; x += 80) corazon(x, y, 16); break;
    case 'espiral': g.lineWidth = 18; for (let x = -256; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 256, 256); g.stroke(); } break;
    case 'banda': g.fillRect(0, 100, 512, 56); g.fillStyle = '#ffd700'; g.fillRect(0, 92, 512, 8); g.fillRect(0, 156, 512, 8); break;
    case 'girasol':
      g.fillStyle = '#1b7f3b'; g.fillRect(0, 0, 512, 256);
      for (let x = 64; x < 512; x += 128) { g.fillStyle = '#ffc300'; for (let i = 0; i < 12; i++) { g.save(); g.translate(x, 128); g.rotate(i * Math.PI / 6); g.beginPath(); g.ellipse(0, -32, 11, 26, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#6b3e14'; g.beginPath(); g.arc(x, 128, 20, 0, 7); g.fill(); }
      break;
    default: { const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, a); gr.addColorStop(0.5, b); gr.addColorStop(1, a); g.globalAlpha = 0.25; g.fillStyle = gr; g.fillRect(0, 0, 512, 256); g.globalAlpha = 1; }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export class Escena {
  constructor(canvas, opciones = {}) {
    this.op = opciones;
    this.calidad = opciones.calidad || 'alta';
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.85;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.escena = new THREE.Scene();
    this.escena.fog = new THREE.Fog(0x1a2560, 22, 70);
    this.camara = new THREE.PerspectiveCamera(48, 1, 0.1, 200);
    this.objetivo = new THREE.Vector3(0, 3.1, 0);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // Luces
    this.escena.add(new THREE.HemisphereLight(0x8fa4ff, 0x1a1430, 0.6));
    const luna = new THREE.DirectionalLight(0xc9d8ff, 1.1); luna.position.set(-6, 12, 8); this.escena.add(luna);
    this.luzCalida = new THREE.PointLight(0xffb366, 18, 12, 2); this.luzCalida.position.set(0, 3, 3); this.escena.add(this.luzCalida);

    this.cielo = crearCielo(this.escena);
    this.crearSuelo();
    this.arbol = new THREE.Group(); this.escena.add(this.arbol);
    this.giro = 0; this.giroObjetivo = 0;
    this.crearArbol();
    this.crearLuces();
    this.crearBolas();
    this.crearEstrella();
    this.crearRegalos();
    this.crearEscondido();

    this.nieve = new Nieve(this.escena, this.calidad === 'alta' ? 900 : 450);
    this.fugaces = new Fugaces(this.escena);
    this.fuegos = new Fuegos(this.escena, (lejos) => this.op.alBoom && this.op.alBoom(lejos));
    this.confeti = new Confeti(this.escena);
    this.muneco = new Muneco(this.escena, {
      decir: (a) => this.op.alDecir && this.op.alDecir(a),
      confeti: (p) => this.confeti.lanzar(p, 60, 3),
      lanzar: (p) => this.lanzarRegaloMuneco(p)
    });
    this.regalosVolando = [];
    this.fiesta = false;
    this.animaciones = [];   // animaciones por tiempo (aparición de bolas, estrella...)

    this.composer = null;
    this.configurarPost();
    this.raycaster = new THREE.Raycaster();
    this.ajustar();
  }

  // ---------------- construcción ----------------
  crearSuelo() {
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: 0x8796c4, roughness: 1, envMapIntensity: 0.15 }));
    suelo.rotation.x = -Math.PI / 2; this.escena.add(suelo);
    const sombra = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), new THREE.MeshBasicMaterial({ color: 0x223355, transparent: true, opacity: 0.35, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.01; this.escena.add(sombra);
    const r = azar(7), nieve = new THREE.MeshStandardMaterial({ color: 0x9aa8d4, roughness: 1, envMapIntensity: 0.15 });
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), nieve);
      const ang = r() * Math.PI * 2, d = 5 + r() * 9;
      m.position.set(Math.cos(ang) * d, -0.1, Math.sin(ang) * d - 3); m.scale.set(1 + r() * 2, 0.35 + r() * 0.3, 1 + r() * 1.5);
      this.escena.add(m);
    }
    // Pinos lejanos
    const pinoMat = new THREE.MeshStandardMaterial({ color: 0x0d3b2a, roughness: 0.9 });
    const nieveMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group(); const s = 0.8 + r() * 1.1;
      for (let j = 0; j < 3; j++) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(1.1 - j * 0.28, 1.4, 8), pinoMat); c.position.y = 0.9 + j * 0.7; g.add(c);
        const n = new THREE.Mesh(new THREE.ConeGeometry(0.45 - j * 0.1, 0.4, 8), nieveMat); n.position.y = 1.45 + j * 0.7; g.add(n);
      }
      const ang = Math.PI * (1.15 + r() * 0.7), d = 9 + r() * 8;
      g.position.set(Math.cos(ang) * d * 1.4, 0, Math.sin(ang) * d); g.scale.setScalar(s); this.escena.add(g);
    }
  }

  crearArbol() {
    const r = azar(42);
    const mat = new THREE.MeshStandardMaterial({ color: 0x0e5a2a, roughness: 0.8, flatShading: true, envMapIntensity: 0.25 });
    for (let i = 0; i < PISOS; i++) {
      const geo = new THREE.ConeGeometry(pisoR(i), ALTO_PISO, 30, 3);
      const p = geo.attributes.position;
      for (let v = 0; v < p.count; v++) {
        const x = p.getX(v), y = p.getY(v), z = p.getZ(v);
        const ang = Math.atan2(z, x);
        if (y < -ALTO_PISO / 2 + 0.01 && Math.hypot(x, z) > 0.01) {      // borde inferior: puntas de ramas
          const k = 1 + 0.13 * Math.sin(ang * 15);
          p.setXYZ(v, x * k, y - 0.08 * Math.max(0, Math.sin(ang * 15)), z * k);
        } else if (Math.hypot(x, z) > 0.01) {
          const k = 1 + (r() - 0.5) * 0.08; p.setX(v, x * k); p.setZ(v, z * k);
        }
      }
      geo.computeVertexNormals();
      const piso = new THREE.Mesh(geo, mat);
      piso.position.y = pisoY(i) + ALTO_PISO / 2;
      piso.rotation.y = i * 0.4;
      this.arbol.add(piso);
    }
    // Agujas (detalle de ramitas)
    const n = this.calidad === 'alta' ? 650 : 300;
    const agujas = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.28, 4), new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true, envMapIntensity: 0.25 }), n);
    const o = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const y = Y0 + 0.1 + r() * (PUNTA_Y - Y0 - 0.5), rad = radioEn(y), ang = r() * Math.PI * 2;
      o.position.set(Math.cos(ang) * rad * 0.97, y, Math.sin(ang) * rad * 0.97);
      o.lookAt(Math.cos(ang) * 10, y - 4, Math.sin(ang) * 10); o.rotateX(Math.PI / 2);
      o.updateMatrix(); agujas.setMatrixAt(i, o.matrix);
      agujas.setColorAt(i, col.setHSL(0.36 + r() * 0.04, 0.7, 0.18 + r() * 0.12));
    }
    this.arbol.add(agujas);
    // Tronco y matera
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 12), new THREE.MeshStandardMaterial({ color: 0x5b3a1e, roughness: 0.9 }));
    tronco.position.y = 0.45; this.arbol.add(tronco);
    const matera = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.5, 20), new THREE.MeshStandardMaterial({ color: 0xb3122e, metalness: 0.3, roughness: 0.4 }));
    matera.position.y = 0.25; this.arbol.add(matera);
    const borde = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 24), new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.9, roughness: 0.2 }));
    borde.rotation.x = Math.PI / 2; borde.position.y = 0.5; this.arbol.add(borde);
    // Guirnalda dorada en espiral
    const pts = [];
    for (let i = 0; i <= 220; i++) {
      const f = i / 220, y = Y0 + 0.35 + f * (PUNTA_Y - Y0 - 0.9), ang = f * Math.PI * 2 * 4.2;
      const rad = radioEn(y) * 0.86 + 0.06; pts.push(new THREE.Vector3(Math.cos(ang) * rad, y, Math.sin(ang) * rad));
    }
    const guirnalda = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.03, 6, false),
      new THREE.MeshStandardMaterial({ color: 0xffcf4a, metalness: 0.95, roughness: 0.2, emissive: 0x442200 }));
    this.arbol.add(guirnalda);
  }

  crearLuces() {
    const n = 150;
    this.nLuces = n;
    const geo = new THREE.SphereGeometry(0.05, 8, 6);
    const mat = new THREE.MeshBasicMaterial({ toneMapped: false });
    this.luces = new THREE.InstancedMesh(geo, mat, n);
    this.coloresLuces = [0xff3355, 0x33ff77, 0xffd23f, 0x3fa9ff, 0xffffff, 0xff8ad8].map(c => new THREE.Color(c));
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const f = i / n, y = Y0 + 0.25 + f * (PUNTA_Y - Y0 - 0.7), ang = f * Math.PI * 2 * 6.3 + 1.3;
      const rad = radioEn(y) * 0.9 + 0.08;
      o.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad); o.updateMatrix();
      this.luces.setMatrixAt(i, o.matrix); this.luces.setColorAt(i, new THREE.Color(0x222222));
    }
    this.arbol.add(this.luces);
    this.fraccionLuces = 0.15; this.fraccionMostrada = 0.15;
    this.orden = [...Array(n).keys()].sort((a, b) => azar(a + 99)() - azar(b + 99)());
    this.rango = new Array(n); this.orden.forEach((idx, pos) => this.rango[idx] = pos);
  }

  crearBolas() {
    // 25 lugares repartidos por los pisos, colgados del borde de cada piso
    const reparto = [6, 5, 5, 4, 3, 2];
    const lugares = [];
    reparto.forEach((cant, piso) => {
      const desfase = piso * 0.7;
      for (let j = 0; j < cant; j++) {
        const ang = desfase + j / cant * Math.PI * 2;
        const rad = pisoR(piso) * 0.97;
        lugares.push(new THREE.Vector3(Math.cos(ang) * rad, pisoY(piso) + 0.02, Math.sin(ang) * rad));
      }
    });
    // Orden fijo (con semilla) para que cada día aparezca en un lugar distinto del árbol
    const r = azar(2024); const perm = lugares.map((_, i) => i);
    for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const geo = new THREE.SphereGeometry(0.2, 28, 18);
    const tapaGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.07, 10);
    const tapaMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.9, roughness: 0.25 });
    this.bolas = [];
    for (let k = 0; k < TOTAL_BOLAS; k++) {
      const g = new THREE.Group();
      const esfera = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: texturaBola(k), metalness: 0.5, roughness: 0.2, envMapIntensity: 1.4 }));
      esfera.userData.bola = k; g.add(esfera);
      const tapa = new THREE.Mesh(tapaGeo, tapaMat); tapa.position.y = 0.21; tapa.userData.bola = k; g.add(tapa);
      const p = lugares[perm[k]];
      g.position.copy(p).add(new THREE.Vector3(0, -0.12, 0)); g.userData.base = g.position.clone();
      g.scale.setScalar(k % 3 === 0 ? 1.15 : 1);
      g.visible = false;
      this.arbol.add(g); this.bolas.push(g);
    }
    this.bolasPuestas = 0;
  }

  crearEstrella() {
    const forma = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const ang = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.2 : 0.46;
      const x = Math.cos(ang) * rr, y = Math.sin(ang) * rr;
      i ? forma.lineTo(x, y) : forma.moveTo(x, y);
    }
    const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 });
    geo.center();
    this.matEstrella = new THREE.MeshStandardMaterial({ color: 0xffd34d, metalness: 0.85, roughness: 0.2, emissive: 0xffb000, emissiveIntensity: 0 });
    this.estrella = new THREE.Mesh(geo, this.matEstrella);
    this.estrella.userData.estrella = true;
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_PUNTO, color: 0xffd27a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.halo.scale.set(3.2, 3.2, 1);
    this.grupoEstrella = new THREE.Group(); this.grupoEstrella.add(this.estrella); this.grupoEstrella.add(this.halo);
    this.yEstrella = PUNTA_Y + 0.3;
    this.grupoEstrella.position.set(0, this.yEstrella, 0);
    this.grupoEstrella.visible = false;
    this.luzEstrella = new THREE.PointLight(0xffd27a, 0, 10, 2); this.grupoEstrella.add(this.luzEstrella);
    this.escena.add(this.grupoEstrella);
    this.estrellaEncendida = false;
    // Puntica del árbol (se ve cuando la estrella aún no aparece)
    const punta = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 8), new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.9, roughness: 0.2 }));
    punta.position.y = PUNTA_Y + 0.05; this.arbol.add(punta);
  }

  crearRegalos() {
    const datos = [[0.9, 1.6, 0.55, 0xd62839, 0xffd166], [-1.1, 1.4, 0.45, 0x1e5bd8, 0xffffff], [0.2, 2.0, 0.38, 0x1b7f3b, 0xff3b5c],
      [-0.4, 1.9, 0.6, 0xffd166, 0xd62839], [1.6, 0.5, 0.42, 0x7b2cbf, 0xffd166], [-1.7, 0.4, 0.5, 0xb8c0cf, 0x1b7f3b], [1.2, -1.0, 0.4, 0xff5d8f, 0xffffff]];
    this.regalos = [];
    datos.forEach(([x, z, s, c1, c2], i) => {
      const g = this.crearCaja(s, c1, c2);
      g.position.set(x, s / 2, z); g.rotation.y = i * 0.6;
      g.traverse(m => m.userData.regalo = true);
      this.escena.add(g); this.regalos.push(g);
    });
  }

  crearCaja(s, c1, c2) {
    const g = new THREE.Group();
    const caja = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshStandardMaterial({ color: c1, roughness: 0.4, metalness: 0.1 }));
    g.add(caja);
    const cinta = new THREE.MeshStandardMaterial({ color: c2, roughness: 0.3, metalness: 0.4 });
    const a = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 1.02, s * 0.18), cinta); g.add(a);
    const b = new THREE.Mesh(new THREE.BoxGeometry(s * 0.18, s * 1.02, s * 1.02), cinta); g.add(b);
    [-1, 1].forEach(k => { const t = new THREE.Mesh(new THREE.TorusGeometry(s * 0.16, s * 0.05, 6, 14), cinta); t.position.set(k * s * 0.12, s * 0.56, 0); t.rotation.y = Math.PI / 2; t.rotation.x = k * 0.5; g.add(t); });
    return g;
  }

  crearEscondido() {
    const g = this.crearCaja(0.22, 0xffd700, 0xd62839);
    g.position.set(0.3, 0.12, -2.0); g.traverse(m => m.userData.escondido = 'escena');
    this.arbol.add(g); this.cajaEscondida = g;
  }

  lanzarRegaloMuneco(desde) {
    const g = this.crearCaja(0.2, [0xd62839, 0x1b7f3b, 0x1e5bd8, 0xffd166][(Math.random() * 4) | 0], 0xffffff);
    g.position.copy(desde);
    this.escena.add(g);
    const destino = new THREE.Vector3((Math.random() - 0.5) * 3, 0.1, 4 + Math.random() * 1.5);
    this.regalosVolando.push({ g, desde: desde.clone(), destino, t: 0, vida: 3.2 });
  }

  // ---------------- postproceso (brillo de las luces) ----------------
  configurarPost() {
    if (this.calidad !== 'alta') { this.composer = null; return; }
    try {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.escena, this.camara));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.45, 0.93);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    } catch (e) { this.composer = null; }
  }

  cambiarCalidad(c) { this.calidad = c; this.configurarPost(); this.ajustar(); }

  ajustar() {
    const w = window.innerWidth, h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, this.calidad === 'alta' ? 1.75 : 1);
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    if (this.composer) { this.composer.setPixelRatio(dpr); this.composer.setSize(w, h); }
    const asp = w / h; this.camara.aspect = asp;
    const tanV = Math.tan(THREE.MathUtils.degToRad(this.camara.fov / 2));
    const dist = Math.max(4.3 / tanV, 3.0 / (tanV * asp));
    this.camara.position.set(0, 4.2, dist);
    this.objetivo.set(0, asp < 0.8 ? 2.75 : 3.0, 0);
    this.camara.lookAt(this.objetivo);
    this.camara.updateProjectionMatrix();
  }

  // ---------------- estado del árbol ----------------
  /** Coloca n bolas. Las que van desde 'nuevasDesde' en adelante aparecen con animación. */
  ponerBolas(n, nuevasDesde = n, alAparecer) {
    n = Math.max(0, Math.min(TOTAL_BOLAS, n));
    this.bolas.forEach((b, k) => {
      b.visible = k < n;
      b.position.copy(b.userData.base); b.userData.escala = 1;
      b.scale.setScalar(k % 3 === 0 ? 1.15 : 1);
    });
    let retraso = 0.8;
    for (let k = Math.max(0, nuevasDesde); k < n; k++) {
      const b = this.bolas[k]; const d = retraso; retraso += 0.45;
      b.userData.escala = 0; b.scale.setScalar(0);
      this.animaciones.push({ t: -d, dur: 1.1, f: (x) => {
        const base = b.userData.base; const e = x < 1 ? 1 - Math.pow(1 - x, 3) : 1;
        b.position.set(base.x, base.y + (1 - e) * 2.5, base.z);
        const rebote = x < 1 ? 1 + Math.sin(x * Math.PI) * 0.25 : 1;
        b.scale.setScalar((k % 3 === 0 ? 1.15 : 1) * Math.min(1, x * 2) * rebote);
      }, fin: () => { if (alAparecer) alAparecer(k); } });
    }
    this.bolasPuestas = n;
    this.fraccionLuces = 0.12 + 0.88 * (n / TOTAL_BOLAS);
  }

  encenderEstrellaYa() {
    this.grupoEstrella.visible = true; this.grupoEstrella.position.y = this.yEstrella;
    this.matEstrella.emissiveIntensity = 2.2; this.halo.material.opacity = 0.9; this.luzEstrella.intensity = 14;
    this.estrellaEncendida = true; this.fraccionLuces = 1;
  }

  /** Gran secuencia del 24 de diciembre. Devuelve una promesa al terminar. */
  secuenciaEstrella(paso) {
    return new Promise(listo => {
      this.estrellaEncendida = false;
      this.grupoEstrella.visible = false;
      const fracAntes = this.fraccionLuces;
      // 1) oscurecer: luces del árbol apagadas
      paso('oscurecer');
      this.fraccionLuces = 0; this.fraccionMostrada = 0;
      // 2) se encienden las luces poco a poco
      this.animaciones.push({ t: -1.2, dur: 2.6, f: x => { this.fraccionLuces = Math.max(fracAntes, 1) * x; this.fraccionMostrada = this.fraccionLuces; }, fin: () => paso('luces') });
      // 3) la estrella baja desde arriba
      this.animaciones.push({ t: -3.4, dur: 2.2, f: x => {
        this.grupoEstrella.visible = true;
        const e = 1 - Math.pow(1 - x, 3);
        this.grupoEstrella.position.y = this.yEstrella + (1 - e) * 7;
        this.estrella.rotation.y = (1 - e) * Math.PI * 6;
      }, fin: () => paso('estrella') });
      // 4) se ilumina progresivamente
      this.animaciones.push({ t: -5.6, dur: 1.8, f: x => {
        this.matEstrella.emissiveIntensity = 2.6 * x; this.halo.material.opacity = 0.95 * x; this.luzEstrella.intensity = 16 * x;
        this.halo.scale.setScalar(3.2 + Math.sin(x * Math.PI) * 2.5);
      }, fin: () => {
        // 5) explosión dorada + 6) confeti y fuegos artificiales
        const p = new THREE.Vector3(0, this.yEstrella, 0);
        this.fuegos.explotar(p, [0xffd700, 0xfff1a8, 0xffb000], 260, 5.5, 1.2, 0.18);
        this.confeti.lanzar(p, 220, 6);
        paso('explosion');
        for (let i = 0; i < 8; i++) setTimeout(() => this.fuegos.lanzar(), 400 + i * 550);
        this.estrellaEncendida = true;
        setTimeout(listo, 1500);
      } });
    });
  }

  // ---------------- interacción ----------------
  girar(dx) { this.giroObjetivo += dx * 0.008; }

  tocar(x, y) {
    const v = new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(v, this.camara);
    const objetos = [...this.muneco.grupo.children, ...this.bolas.filter(b => b.visible), this.grupoEstrella, ...this.regalos];
    if (this.cajaEscondida.visible) objetos.push(this.cajaEscondida);
    const hits = this.raycaster.intersectObjects(objetos, true);
    for (const h of hits) {
      let o = h.object;
      if (!o.visible) continue;
      if (this.muneco.esMio(o)) return { tipo: 'muneco' };
      if (o.userData.bola !== undefined) return { tipo: 'bola', k: o.userData.bola, objeto: this.bolas[o.userData.bola] };
      if (o.userData.estrella && this.grupoEstrella.visible) return { tipo: 'estrella' };
      if (o.userData.escondido) return { tipo: 'escondido', id: o.userData.escondido };
      if (o.userData.regalo) return { tipo: 'regalo' };
    }
    return null;
  }

  sacudirBola(k) {
    const b = this.bolas[k]; const base = b.userData.base;
    this.animaciones.push({ t: 0, dur: 0.9, f: x => { b.rotation.z = Math.sin(x * Math.PI * 5) * 0.4 * (1 - x); b.position.y = base.y; } });
    const p = b.getWorldPosition(new THREE.Vector3());
    this.fuegos.explotar(p, [0xffffff, 0xffd700], 40, 1.6, 0.5, 0.09);
  }

  /** Coordenadas en pantalla de un punto 3D. */
  aPantalla(v) {
    const p = v.clone().project(this.camara);
    return { x: (p.x + 1) / 2 * window.innerWidth, y: (1 - p.y) / 2 * window.innerHeight, visible: p.z < 1 };
  }

  // ---------------- ciclo de animación ----------------
  actualizar(dt, t) {
    // animaciones programadas
    for (let i = this.animaciones.length - 1; i >= 0; i--) {
      const a = this.animaciones[i]; a.t += dt;
      if (a.t < 0) continue;
      const x = Math.min(1, a.t / a.dur); a.f(x);
      if (x >= 1) { this.animaciones.splice(i, 1); a.fin && a.fin(); }
    }
    // giro del árbol (suave + automático)
    this.giroObjetivo += dt * 0.06;
    this.giro += (this.giroObjetivo - this.giro) * Math.min(1, dt * 5);
    this.arbol.rotation.y = this.giro;

    // bolas balanceándose
    this.bolas.forEach((b, k) => { if (b.visible) b.rotation.y = t * 0.4 + k; });

    // luces que titilan
    if (this.fraccionMostrada < this.fraccionLuces) this.fraccionMostrada = Math.min(this.fraccionLuces, this.fraccionMostrada + dt * 0.25);
    if (this.fraccionMostrada > this.fraccionLuces) this.fraccionMostrada = this.fraccionLuces;
    const encendidas = Math.round(this.nLuces * this.fraccionMostrada);
    const c = new THREE.Color();
    for (let i = 0; i < this.nLuces; i++) {
      if (this.rango[i] < encendidas) {
        const base = this.coloresLuces[i % this.coloresLuces.length];
        const brillo = 1.4 + 1.2 * (0.5 + 0.5 * Math.sin(t * (2 + (i % 5)) + i * 1.7));
        c.copy(base).multiplyScalar(brillo);
      } else c.setRGB(0.08, 0.08, 0.08);
      this.luces.setColorAt(i, c);
    }
    this.luces.instanceColor.needsUpdate = true;
    this.luzCalida.intensity = 6 + 14 * this.fraccionMostrada + Math.sin(t * 3) * 1.2;

    // estrella
    if (this.estrellaEncendida) {
      this.estrella.rotation.y += dt * 0.8;
      this.halo.material.opacity = 0.75 + Math.sin(t * 2.5) * 0.2;
      this.halo.scale.setScalar(3.2 + Math.sin(t * 2.5) * 0.35);
    }

    // regalos que lanza el muñeco
    for (let i = this.regalosVolando.length - 1; i >= 0; i--) {
      const r = this.regalosVolando[i]; r.t += dt;
      const x = Math.min(1, r.t / 0.9);
      r.g.position.lerpVectors(r.desde, r.destino, x); r.g.position.y += Math.sin(x * Math.PI) * 1.6;
      r.g.rotation.x += dt * 6; r.g.rotation.z += dt * 4;
      if (x >= 1) { r.g.rotation.set(0, r.g.rotation.y, 0); }
      if (r.t > r.vida) { r.g.scale.multiplyScalar(0.85); }
      if (r.t > r.vida + 0.6) { this.escena.remove(r.g); this.regalosVolando.splice(i, 1); }
    }

    this.muneco.actualizar(dt, t, this.fiesta);
    this.nieve.actualizar(dt, t);
    this.fugaces.actualizar(dt);
    this.fuegos.actualizar(dt);
    this.confeti.actualizar(dt);
  }

  render() {
    if (this.composer) this.composer.render(); else this.renderer.render(this.escena, this.camara);
  }
}
