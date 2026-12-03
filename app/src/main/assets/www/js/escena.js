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
import { crearAdorno } from './adornos.js';
import { FOLLAJES, LUCES, GUIRNALDAS, MATERAS, TAMANOS, ARBOL_DEF, X2 } from './arboles.js';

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
  ['#0f9b8e', '#ffd166'], ['#c1121f', '#ffffff'], ['#f78fb3', '#ffffff'], ['#e76f51', '#fefae0'],
  ['#ff8ec7', '#ffd166'], ['#ffc2d9', '#d6336c'], ['#d6336c', '#ffe3ef']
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
    this.cam = { az: 0, el: 0, zoom: 1, azObj: 0, elObj: 0, zoomObj: 1, quieto: 0 };
    this.crearTrineo();
    this.crearVelitasDeco();
    this.crearSegundoArbol();

    this.nieve = new Nieve(this.escena, this.calidad === 'alta' ? 900 : 450);
    this.fugaces = new Fugaces(this.escena);
    this.fuegos = new Fuegos(this.escena, (lejos) => this.op.alBoom && this.op.alBoom(lejos));
    this.confeti = new Confeti(this.escena);
    this.muneco = new Muneco(this.escena, {
      decir: (a) => this.op.alDecir && this.op.alDecir(a, 1),
      confeti: (p) => this.confeti.lanzar(p, 60, 3),
      lanzar: (p) => this.lanzarRegaloMuneco(p)
    });
    this.muneco2 = new Muneco(this.escena, {
      decir: (a) => this.op.alDecir && this.op.alDecir(a, 2),
      confeti: (p) => this.confeti.lanzar(p, 60, 3),
      lanzar: (p) => this.lanzarRegaloMuneco(p)
    }, { cx: X2, angulo: Math.PI * 1.5 });
    this.regalosVolando = [];
    this.vx = 0; this.vxObj = 0; this.vz = 1; this.vzObj = 1; this.zoomAmbos = 2; this.vista = 'alejita'; this.giroPausa = false;
    this.cfgArbol = { alejita: null, monito: null };
    this.aplicarArbol('alejita', {}); this.aplicarArbol('monito', {});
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

  crearArbol() { this.partes1 = this.crearArbolEn(this.arbol, 42); }

  crearArbolEn(g, sem) {
    const r = azar(sem);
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
      g.add(piso);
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
    g.add(agujas);
    // Tronco y matera
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 12), new THREE.MeshStandardMaterial({ color: 0x5b3a1e, roughness: 0.9 }));
    tronco.position.y = 0.45; g.add(tronco);
    const matera = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.5, 20), new THREE.MeshStandardMaterial({ color: 0xb3122e, metalness: 0.3, roughness: 0.4 }));
    matera.position.y = 0.25; g.add(matera);
    const borde = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 24), new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.9, roughness: 0.2 }));
    borde.rotation.x = Math.PI / 2; borde.position.y = 0.5; g.add(borde);
    // Guirnalda en espiral
    const pts = [];
    for (let i = 0; i <= 220; i++) {
      const f = i / 220, y = Y0 + 0.35 + f * (PUNTA_Y - Y0 - 0.9), ang = f * Math.PI * 2 * 4.2;
      const rad = radioEn(y) * 0.86 + 0.06; pts.push(new THREE.Vector3(Math.cos(ang) * rad, y, Math.sin(ang) * rad));
    }
    const guirnalda = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.03, 6, false),
      new THREE.MeshStandardMaterial({ color: 0xffcf4a, metalness: 0.95, roughness: 0.2, emissive: 0x442200 }));
    g.add(guirnalda);
    return { follaje: mat, agujas, matera, borde, guirnalda: guirnalda.material, semilla: sem };
  }

  crearLuces() {
    const n = 150;
    this.nLuces = n;
    const geo = new THREE.SphereGeometry(0.05, 8, 6);
    const mat = new THREE.MeshBasicMaterial({ toneMapped: false });
    this.luces = new THREE.InstancedMesh(geo, mat, n);
    this.coloresLuces = [0xff3355, 0x33ff77, 0xffd23f, 0x3fa9ff, 0xffffff, 0xff8ad8, 0xff5fb5, 0xffb3d9].map(c => new THREE.Color(c));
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
      [-0.4, 1.9, 0.6, 0xffd166, 0xd62839], [1.6, 0.5, 0.42, 0x7b2cbf, 0xffd166], [-1.7, 0.4, 0.5, 0xb8c0cf, 0x1b7f3b], [1.2, -1.0, 0.4, 0xff5d8f, 0xffffff], [-0.9, -1.2, 0.36, 0xffa6c9, 0xd6336c]];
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
    const g = this.crearCaja(0.2, [0xd62839, 0xff8ec7, 0x1e5bd8, 0xffd166, 0xf78fb3][(Math.random() * 5) | 0], 0xffffff);
    g.position.copy(desde);
    this.escena.add(g);
    const destino = new THREE.Vector3((Math.random() - 0.5) * 3, 0.1, 4 + Math.random() * 1.5);
    this.regalosVolando.push({ g, desde: desde.clone(), destino, t: 0, vida: 3.2 });
  }



  // ---------------- el árbol del Monito ----------------
  crearSegundoArbol() {
    this.arbol2 = new THREE.Group(); this.arbol2.position.x = X2; this.escena.add(this.arbol2);
    this.partes2 = this.crearArbolEn(this.arbol2, 77);
    // luces (todas encendidas)
    this.nLuces2 = 150;
    this.luces2 = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), this.nLuces2);
    const o = new THREE.Object3D();
    for (let i = 0; i < this.nLuces2; i++) {
      const f = i / this.nLuces2, y = Y0 + 0.25 + f * (PUNTA_Y - Y0 - 0.7), ang = f * Math.PI * 2 * 6.3 + 0.4, rad = radioEn(y) * 0.9 + 0.08;
      o.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad); o.updateMatrix();
      this.luces2.setMatrixAt(i, o.matrix); this.luces2.setColorAt(i, new THREE.Color(0xffffff));
    }
    this.arbol2.add(this.luces2);
    this.luces2.visible = false;   // empieza sin luces: las pone quien lo decora
    this.coloresLuces2 = LUCES[5].c.map(c => new THREE.Color(c));
    this.orden2 = [...Array(this.nLuces2).keys()].sort((a, b) => azar(a + 303)() - azar(b + 303)());
    this.rango2 = new Array(this.nLuces2); this.orden2.forEach((idx, pos) => this.rango2[idx] = pos);
    this.fraccionMostrada2 = 0.12;
    this.crearBolas2();
    // estrella de la punta
    const e = new THREE.Mesh(this.estrella.geometry, new THREE.MeshStandardMaterial({ color: 0xffd34d, metalness: 0.85, roughness: 0.2, emissive: 0xffb000, emissiveIntensity: 2 }));
    e.position.y = PUNTA_Y + 0.3; e.visible = false; this.estrella2 = e; this.arbol2.add(e);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_PUNTO, color: 0xffd27a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    h.scale.set(3, 3, 1); h.position.copy(e.position); h.visible = false; this.halo2 = h; this.arbol2.add(h);
    this.luzCalida2 = new THREE.PointLight(0xffb366, 18, 12, 2); this.luzCalida2.position.set(X2, 3, 3); this.escena.add(this.luzCalida2);
    // suelo extra y regalos del Monito
    const sombra = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), new THREE.MeshBasicMaterial({ color: 0x223355, transparent: true, opacity: 0.35, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2; sombra.position.set(X2, 0.01, 0); this.escena.add(sombra);
    [[1.1, 1.5, 0.5, 0x3a86ff, 0xffd166], [-1.2, 1.3, 0.42, 0xffd166, 0x3a86ff], [0.1, 2.0, 0.36, 0xffffff, 0xd62839], [1.7, 0.4, 0.4, 0x1b7f3b, 0xffffff]].forEach(([x, z, sz, c1, c2], i) => {
      const g = this.crearCaja(sz, c1, c2); g.position.set(X2 + x, sz / 2, z); g.rotation.y = i * 0.7; g.traverse(m => m.userData.regalo = true); this.escena.add(g); this.regalos.push(g);
    });
    this.adornos = { alejita: new THREE.Group(), monito: new THREE.Group() };
    this.arbol.add(this.adornos.alejita); this.arbol2.add(this.adornos.monito);
  }

  /** Las bolas del árbol del Monito: aparecen una por día, igual que en el de Alejita. */
  crearBolas2() {
    const reparto = [6, 5, 5, 4, 3, 2], lugares = [];
    reparto.forEach((cant, piso) => {
      const desfase = piso * 0.7 + 0.35;
      for (let j = 0; j < cant; j++) {
        const ang = desfase + j / cant * Math.PI * 2, rad = pisoR(piso) * 0.97;
        lugares.push(new THREE.Vector3(Math.cos(ang) * rad, pisoY(piso) + 0.02, Math.sin(ang) * rad));
      }
    });
    const r = azar(4041); const perm = lugares.map((_, i) => i);
    for (let i = perm.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const geo = new THREE.SphereGeometry(0.2, 28, 18), tapaGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.07, 10);
    const tapaMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.9, roughness: 0.25 });
    this.bolas2 = [];
    for (let k = 0; k < TOTAL_BOLAS; k++) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: texturaBola((k + 11) % TOTAL_BOLAS), metalness: 0.5, roughness: 0.2, envMapIntensity: 1.4 })));
      const tapa = new THREE.Mesh(tapaGeo, tapaMat); tapa.position.y = 0.21; g.add(tapa);
      g.position.copy(lugares[perm[k]]).add(new THREE.Vector3(0, -0.12, 0)); g.userData.base = g.position.clone();
      g.scale.setScalar(k % 3 === 0 ? 1.15 : 1); g.visible = false;
      this.arbol2.add(g); this.bolas2.push(g);
    }
  }
  /** Coloca n bolas en el árbol del Monito (las nuevas caen con animación). */
  ponerBolas2(n, nuevasDesde = n) {
    if (!this.bolas2) return;
    n = Math.max(0, Math.min(TOTAL_BOLAS, n));
    this.bolas2.forEach((b, k) => { b.visible = k < n; b.position.copy(b.userData.base); b.scale.setScalar(k % 3 === 0 ? 1.15 : 1); });
    let retraso = 1.0;
    for (let k = Math.max(0, nuevasDesde); k < n; k++) {
      const b = this.bolas2[k]; const d = retraso; retraso += 0.45;
      b.scale.setScalar(0);
      this.animaciones.push({ t: -d, dur: 1.1, f: (x) => {
        const base = b.userData.base, e = x < 1 ? 1 - Math.pow(1 - x, 3) : 1;
        b.position.set(base.x, base.y + (1 - e) * 2.5, base.z);
        b.scale.setScalar((k % 3 === 0 ? 1.15 : 1) * Math.min(1, x * 2) * (x < 1 ? 1 + Math.sin(x * Math.PI) * 0.25 : 1));
      } });
    }
  }

  /** Pone el árbol de 'quien' ('alejita' | 'monito') como lo decoró esa persona. */
  aplicarArbol(quien, cfg) {
    if (!this.adornos) return;
    const c = { ...ARBOL_DEF[quien], ...(cfg || {}) }; c.muneca = { ...ARBOL_DEF[quien].muneca, ...((cfg && cfg.muneca) || {}) };
    this.cfgArbol[quien] = c;
    const esA = quien === 'alejita', g = esA ? this.arbol : this.arbol2, P = esA ? this.partes1 : this.partes2, dona = esA ? this.muneco : this.muneco2;
    const F = FOLLAJES[c.verde] || FOLLAJES[0], tam = (TAMANOS[c.tam] || TAMANOS[2]).v;
    P.follaje.color.setHex(F.c);
    // agujas
    const r = azar(P.semilla + 5), col = new THREE.Color(), n = P.agujas.count;
    for (let i = 0; i < n; i++) {
      if (!F.a) col.setHSL(0.36 + r() * 0.04, 0.7, 0.18 + r() * 0.12); else { col.setHex(F.a); col.offsetHSL(0, 0, (r() - 0.5) * 0.14 - 0.05); }
      P.agujas.setColorAt(i, col);
    }
    P.agujas.instanceColor.needsUpdate = true;
    P.guirnalda.color.setHex(GUIRNALDAS[c.guirnalda] ?? GUIRNALDAS[0]);
    P.matera.material.color.setHex(MATERAS[c.matera] ?? MATERAS[0]);
    g.scale.setScalar(tam);
    const pal = (LUCES[c.luces] || LUCES[0]).c.map(x => new THREE.Color(x));
    if (esA) { this.coloresLuces = pal; this.yEstrella = (PUNTA_Y + 0.3) * tam; this.grupoEstrella.scale.setScalar(tam); if (this.grupoEstrella.visible && this.estrellaEncendida) this.grupoEstrella.position.y = this.yEstrella; }
    else { this.coloresLuces2 = pal; this.luces2.visible = !(LUCES[c.luces] || LUCES[0]).off; }
    // figuritas
    const ag = this.adornos[quien];
    [...ag.children].forEach(o => { ag.remove(o); o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); });
    (c.adornos || []).forEach(a => {
      const o = crearAdorno(a.t); if (!o) return;
      o.position.set(a.x, a.y, a.z); o.rotation.y = Math.atan2(a.x, a.z); ag.add(o);
    });
    // muñequita
    dona.pintar(c.muneca.ropa, c.muneca.extra); dona.k = Math.max(1, tam);
  }

  /** Qué árbol se ve: 'alejita', 'monito' o 'ambos'. */
  verArbol(cual) {
    this.vista = cual;
    const tam = q => (TAMANOS[(this.cfgArbol[q] || ARBOL_DEF[q]).tam] || TAMANOS[2]).v;
    if (cual === 'alejita') { this.vxObj = 0; this.vzObj = Math.max(1, tam('alejita') * 0.95); }
    else if (cual === 'monito') { this.vxObj = X2; this.vzObj = Math.max(1, tam('monito') * 0.95); }
    else { this.vxObj = X2 / 2; this.vzObj = this.zoomAmbos; }
    this.cam.quieto = 0;
    try { window.dispatchEvent(new CustomEvent('vista-arbol', { detail: cual })); } catch (e) { /* nada */ }
  }

  /** Toque sobre un árbol al decorarlo: dice qué hacer (colgar aquí o quitar la figurita). */
  puntoEnArbol(quien, x, y) {
    const g = quien === 'alejita' ? this.arbol : this.arbol2;
    const v = new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(v, this.camara);
    const hits = this.raycaster.intersectObject(g, true);
    for (const h of hits) {
      let o = h.object, esAd = false;
      while (o) { if (o.userData && o.userData.adorno && o.parent === this.adornos[quien]) { esAd = true; break; } o = o.parent; }
      if (esAd) return { accion: 'quitar', indice: this.adornos[quien].children.indexOf(o) };
      if (h.object.userData.bola !== undefined || h.object === this.luces) continue;
      const l = g.worldToLocal(h.point.clone());
      if (l.y < 0.9 || l.y > PUNTA_Y - 0.3) return null;
      const k = 1.03; l.x *= k; l.z *= k;
      return { accion: 'poner', x: +l.x.toFixed(3), y: +l.y.toFixed(3), z: +l.z.toFixed(3) };
    }
    return null;
  }

  // ---------------- Papá Noel y su trineo ----------------
  crearTrineo() {
    const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.5, metalness: o.m ?? 0, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1 });
    const g = new THREE.Group(); const oro = M(0xffd166, { m: 1, r: 0.25 }), rojo = M(0xc1121f, { r: 0.4 });
    // trineo (perfil curvo extruido)
    const f = new THREE.Shape(); f.moveTo(-1, 0); f.lineTo(0.7, 0); f.quadraticCurveTo(1.15, 0.05, 1.1, 0.75); f.lineTo(0.85, 0.7); f.lineTo(0.75, 0.35); f.lineTo(-0.6, 0.35); f.lineTo(-0.75, 0.95); f.lineTo(-1.05, 0.95); f.closePath();
    const cuerpo = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.8, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }), rojo);
    cuerpo.position.set(0, 0.25, -0.4); g.add(cuerpo);
    [-0.42, 0.42].forEach(z => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 0.06), oro); p.position.set(0.05, 0.02, z); g.add(p);
      const punta = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 12, Math.PI), oro); punta.position.set(1.2, 0.24, z); punta.rotation.z = -Math.PI / 2; g.add(punta);
      [-0.6, 0.5].forEach(x => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.25, 0.05), oro); s.position.set(x, 0.14, z); g.add(s); });
    });
    // Papá Noel
    const noel = new THREE.Group(); noel.position.set(-0.2, 0.6, 0); g.add(noel);
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), rojo); torso.scale.set(1, 1.1, 1); torso.position.y = 0.25; noel.add(torso);
    const cint = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.05, 6, 20), M(0x222222)); cint.rotation.x = Math.PI / 2; cint.position.y = 0.15; noel.add(cint);
    const cara = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), M(0xf1c7a0, { r: 0.7 })); cara.position.y = 0.78; noel.add(cara);
    const barba = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), M(0xffffff, { r: 1 })); barba.scale.set(1, 1.1, 0.8); barba.position.set(0.08, 0.64, 0); noel.add(barba);
    const gorro = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 14), rojo); gorro.position.set(-0.05, 1.08, 0); gorro.rotation.z = 0.5; noel.add(gorro);
    const borde = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 6, 16), M(0xffffff, { r: 1 })); borde.rotation.x = Math.PI / 2; borde.position.y = 0.9; noel.add(borde);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M(0xffffff)); pom.position.set(-0.27, 1.25, 0); noel.add(pom);
    this.brazoNoel = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.35, 4, 8), rojo); this.brazoNoel.position.set(0.15, 0.55, 0.35); noel.add(this.brazoNoel);
    // costal con regalos
    const costal = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), M(0x7a4a24, { r: 0.9 })); costal.scale.set(1, 1.15, 1); costal.position.set(-0.75, 0.9, 0); g.add(costal);
    [[0xd62839, -0.65, 1.35, 0.1], [0x1b7f3b, -0.9, 1.3, -0.12], [0x1e5bd8, -0.75, 1.5, -0.02]].forEach(([c, x, y, z]) => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), M(c)); r.position.set(x, y, z); r.rotation.set(0.3, 0.5, 0.2); g.add(r); });
    // renos
    this.renos = [];
    const cafe = M(0x8a5a32, { r: 0.8 }), oscuro = M(0x4a2e18);
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Group(); r.position.set(2.0 + Math.floor(i / 2) * 1.25, 0.65, i % 2 ? 0.38 : -0.38); g.add(r);
      const cu = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.5, 4, 10), cafe); cu.rotation.z = Math.PI / 2; r.add(cu);
      const cue = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.35, 8), cafe); cue.position.set(0.38, 0.2, 0); cue.rotation.z = -0.7; r.add(cue);
      const cab = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), cafe); cab.scale.set(1.4, 1, 1); cab.position.set(0.55, 0.36, 0); r.add(cab);
      const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), i === 3 ? M(0xff2020, { e: 0xff0000, ei: 2.5 }) : oscuro); nariz.position.set(0.72, 0.34, 0); r.add(nariz);
      [-1, 1].forEach(sz => { const cu2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.3, 4), oscuro); cu2.position.set(0.5, 0.58, sz * 0.07); cu2.rotation.set(sz * 0.4, 0, -0.3); r.add(cu2); });
      const patas = [];
      [[-0.25, -0.1], [-0.25, 0.1], [0.25, -0.1], [0.25, 0.1]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 5), oscuro); p.geometry.translate(0, -0.21, 0); p.position.set(x, -0.05, z); r.add(p); patas.push(p); });
      r.userData.patas = patas; this.renos.push(r);
    }
    // riendas
    const riendas = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.1, 1.15, 0.2), new THREE.Vector3(2.6, 1.0, 0)]), new THREE.LineBasicMaterial({ color: 0xffd166 }));
    g.add(riendas);
    g.traverse(o => o.userData.trineo = true);
    g.scale.setScalar(0.75); g.visible = false;
    this.escena.add(g); this.trineo = g;
    // estela de estrellitas
    const n = 260; this.estela = { pos: new Float32Array(n * 3), vida: new Float32Array(n), k: 0, n };
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(this.estela.pos, 3));
    for (let i = 0; i < n; i++) this.estela.pos[i * 3 + 1] = -999;
    this.estela.pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: TEX_PUNTO, color: 0xffe9a8, size: 0.22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.estela.pts.frustumCulled = false; this.escena.add(this.estela.pts);
    this.vuelo = null;
  }
  lanzarTrineo() {
    if (this.vuelo) return false;
    const dir = Math.random() < 0.5 ? 1 : -1;
    this.vuelo = { t: 0, dur: 11, dir, y: 8.2 + Math.random() * 1.5, z: -7 - Math.random() * 4 };
    this.trineo.visible = true; this.trineo.rotation.y = dir > 0 ? 0 : Math.PI;
    return true;
  }
  actualizarTrineo(dt, t) {
    const e = this.estela;
    for (let i = 0; i < e.n; i++) { if (e.vida[i] > 0) { e.vida[i] -= dt; e.pos[i * 3 + 1] -= dt * 0.4; if (e.vida[i] <= 0) e.pos[i * 3 + 1] = -999; } }
    e.pts.geometry.attributes.position.needsUpdate = true;
    if (!this.vuelo) return;
    const v = this.vuelo; v.t += dt;
    const x = v.t / v.dur;
    if (x >= 1) { this.vuelo = null; this.trineo.visible = false; return; }
    const px = (x - 0.5) * 60 * v.dir;
    this.trineo.position.set(px, v.y + Math.sin(t * 2) * 0.35, v.z);
    this.trineo.rotation.z = Math.cos(t * 2) * 0.05 * v.dir;
    this.renos.forEach((r, i) => { r.position.y = 0.65 + Math.sin(t * 9 + i) * 0.08; r.userData.patas.forEach((p, j) => p.rotation.z = Math.sin(t * 12 + i + j * 1.6) * 0.6); });
    this.brazoNoel.rotation.x = Math.sin(t * 6) * 0.6 - 0.4;
    for (let j = 0; j < 3; j++) {
      const i = e.k++ % e.n; const atras = this.trineo.position.clone(); atras.x -= v.dir * (0.9 + Math.random() * 0.4);
      e.pos[i * 3] = atras.x; e.pos[i * 3 + 1] = atras.y + 0.2 + (Math.random() - 0.5) * 0.4; e.pos[i * 3 + 2] = atras.z + (Math.random() - 0.5) * 0.4; e.vida[i] = 1.2 + Math.random();
    }
  }

  // ---------------- Noche de Velitas (7 de diciembre) ----------------
  crearVelitasDeco() {
    const g = new THREE.Group(); g.visible = false; this.escena.add(g); this.velitasDeco = g;
    this.llamitas = [];
    const cera = new THREE.MeshStandardMaterial({ color: 0xfff4dc, roughness: 0.6, emissive: 0xffa040, emissiveIntensity: 0.25 });
    const llamaM = new THREE.MeshBasicMaterial({ color: 0xffd27a });
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * Math.PI * 2, r = 4.4;
      const v = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.3, 10), cera); v.position.set(Math.cos(a) * r, 0.15, Math.sin(a) * r); g.add(v);
      const ll = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 8), llamaM); ll.position.set(v.position.x, 0.38, v.position.z); g.add(ll);
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_PUNTO, color: 0xff9a3c, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
      h.scale.setScalar(0.55); h.position.copy(ll.position); g.add(h);
      this.llamitas.push({ ll, h, f: Math.random() * 6 });
    }
    const colores = [0xff3b3b, 0xffd166, 0xff8ec7, 0x4cc9ff, 0xff70d0, 0xf78fb3];
    this.farolesDeco = [];
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 + 0.3, r = 5.6, col = colores[i % colores.length];
      const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.3, 6), new THREE.MeshStandardMaterial({ color: 0x3a2a1a })); poste.position.set(Math.cos(a) * r, 0.65, Math.sin(a) * r); g.add(poste);
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.4, 12), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.3, roughness: 0.8 }));
      f.position.set(poste.position.x, 1.45, poste.position.z); g.add(f);
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_PUNTO, color: col, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
      h.scale.setScalar(1.3); h.position.copy(f.position); g.add(h);
      this.farolesDeco.push(f);
    }
  }
  ponerVelitas(si) { if (this.velitasDeco) this.velitasDeco.visible = !!si; }
  actualizarVelitas(dt, t) {
    if (!this.velitasDeco || !this.velitasDeco.visible) return;
    this.llamitas.forEach(l => { const s = 0.85 + 0.15 * Math.sin(t * 13 + l.f) + 0.06 * Math.sin(t * 29 + l.f); l.ll.scale.set(s, s * 1.1, s); l.h.material.opacity = 0.7 * s; });
    this.farolesDeco.forEach((f, i) => f.rotation.z = Math.sin(t * 1.2 + i) * 0.05);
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
    this.objetivo.set(this.vx || 0, asp < 0.8 ? 2.75 : 3.0, 0);
    const necesario = Math.max(4.7 / tanV, (X2 / 2 + 3.3) / (tanV * asp));
    this.zoomAmbos = Math.max(1.2, necesario / dist);
    this.camBase = { dist: Math.hypot(dist, 4.2 - this.objetivo.y), el: Math.atan2(4.2 - this.objetivo.y, dist) };
    this.colocarCamara();
    this.camara.updateProjectionMatrix();
  }
  // Cámara orbital alrededor del árbol (girar, inclinar y acercar)
  colocarCamara() {
    if (!this.camBase || !this.cam) return;
    const d = this.camBase.dist * this.cam.zoom * (this.vz || 1), el = this.camBase.el + this.cam.el, az = this.cam.az;
    this.camara.position.set(this.objetivo.x + Math.sin(az) * Math.cos(el) * d, this.objetivo.y + Math.sin(el) * d, this.objetivo.z + Math.cos(az) * Math.cos(el) * d);
    this.camara.lookAt(this.objetivo);
  }
  inclinar(dy) { this.cam.elObj = THREE.MathUtils.clamp(this.cam.elObj + dy * 0.004, -0.22, 0.85); this.cam.quieto = 0; }
  acercar(f) { this.cam.zoomObj = THREE.MathUtils.clamp(this.cam.zoomObj * f, 0.5, 1.7); this.cam.quieto = 0; }
  centrarCamara() { this.cam.azObj = Math.round(this.cam.az / (Math.PI * 2)) * Math.PI * 2; this.cam.elObj = 0; this.cam.zoomObj = 1; }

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
  girar(dx) { this.cam.azObj -= dx * 0.008; this.cam.quieto = 0; }

  tocar(x, y) {
    const v = new THREE.Vector2((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(v, this.camara);
    const objetos = [...this.muneco.grupo.children, ...this.muneco2.grupo.children, ...this.bolas.filter(b => b.visible), this.grupoEstrella, ...this.regalos];
    if (this.cajaEscondida.visible) objetos.push(this.cajaEscondida);
    if (this.trineo.visible) objetos.push(this.trineo);
    const hits = this.raycaster.intersectObjects(objetos, true);
    for (const h of hits) {
      let o = h.object;
      if (!o.visible) continue;
      if (this.muneco.esMio(o)) return { tipo: 'muneco', cual: 1 };
      if (this.muneco2.esMio(o)) return { tipo: 'muneco', cual: 2 };
      if (o.userData.bola !== undefined) return { tipo: 'bola', k: o.userData.bola, objeto: this.bolas[o.userData.bola] };
      if (o.userData.estrella && this.grupoEstrella.visible) return { tipo: 'estrella' };
      if (o.userData.escondido) return { tipo: 'escondido', id: o.userData.escondido };
      if (o.userData.regalo) return { tipo: 'regalo' };
      if (o.userData.trineo) return { tipo: 'trineo', pos: h.point };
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
    if (!this.giroPausa) this.giroObjetivo += dt * 0.06;
    this.giro += (this.giroObjetivo - this.giro) * Math.min(1, dt * 5);
    this.arbol.rotation.y = this.giro; this.arbol2.rotation.y = this.giro * 0.8 + 1.1;
    { const kv = Math.min(1, dt * 3); this.vx += (this.vxObj - this.vx) * kv; this.vz += (this.vzObj - this.vz) * kv; this.objetivo.x = this.vx; }
    // cámara suave; si no la tocan en un rato, vuelve sola a su sitio
    const k = Math.min(1, dt * 5), cm = this.cam;
    cm.quieto += dt; if (cm.quieto > 25) { cm.elObj *= 1 - dt * 0.5; cm.zoomObj += (1 - cm.zoomObj) * dt * 0.5; }
    cm.az += (cm.azObj - cm.az) * k; cm.el += (cm.elObj - cm.el) * k; cm.zoom += (cm.zoomObj - cm.zoom) * k;
    this.colocarCamara();
    this.actualizarTrineo(dt, t);
    this.actualizarVelitas(dt, t);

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
    // luces del árbol del Monito
    const meta2 = this.estrellaEncendida ? 1 : 0.12 + 0.88 * (this.bolasPuestas / TOTAL_BOLAS);
    if (this.fraccionMostrada2 < meta2) this.fraccionMostrada2 = Math.min(meta2, this.fraccionMostrada2 + dt * 0.25); else this.fraccionMostrada2 = meta2;
    const enc2 = Math.round(this.nLuces2 * this.fraccionMostrada2);
    for (let i = 0; i < this.nLuces2; i++) {
      if (this.rango2[i] < enc2) {
        const base = this.coloresLuces2[i % this.coloresLuces2.length];
        c.copy(base).multiplyScalar(1.4 + 1.2 * (0.5 + 0.5 * Math.sin(t * (2 + (i % 5)) + i * 1.7)));
      } else c.setRGB(0.08, 0.08, 0.08);
      this.luces2.setColorAt(i, c);
    }
    this.estrella2.visible = this.halo2.visible = !!this.estrellaEncendida;
    this.luces2.instanceColor.needsUpdate = true;
    this.luzCalida2.intensity = 5 + 13 * this.fraccionMostrada2 + Math.sin(t * 3 + 1) * 1.2;
    this.estrella2.rotation.y += dt * 0.8;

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
    this.muneco2.actualizar(dt, t, this.fiesta);
    this.nieve.actualizar(dt, t);
    this.fugaces.actualizar(dt);
    this.fuegos.actualizar(dt);
    this.confeti.actualizar(dt);
  }

  render() {
    if (this.composer) this.composer.render(); else this.renderer.render(this.escena, this.camara);
  }
}
