// ==========================================================
//  mini3d.js — Pequeño "motor" para las experiencias 3D a
//  pantalla completa (velitas, grado, regalo, ciudad, pozo...).
//  Crea renderizador, cámara orbital (arrastrar para girar,
//  pellizcar o rueda para acercar), bucle y limpieza.
// ==========================================================
import * as THREE from 'three';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { estado } from './estado.js';

export { THREE };

export function crear3D(cont, op = {}) {
  const ahorro = estado().calidad === 'ahorro';
  const canvas = document.createElement('canvas');
  canvas.className = 'lienzo3d';
  cont.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !ahorro, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = op.exposicion || 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  if (op.sombras && !ahorro) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }

  const escena = new THREE.Scene();
  if (op.fondo !== undefined) escena.background = new THREE.Color(op.fondo);
  if (op.niebla) escena.fog = new THREE.Fog(op.niebla[0], op.niebla[1], op.niebla[2]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camara = new THREE.PerspectiveCamera(op.fov || 50, 1, 0.1, 300);
  const objetivo = new THREE.Vector3(...(op.objetivo || [0, 1, 0]));
  // cámara orbital
  const orb = {
    az: op.az ?? 0, el: op.el ?? 0.35, dist: op.dist ?? 10,
    azObj: op.az ?? 0, elObj: op.el ?? 0.35, distObj: op.dist ?? 10,
    elMin: op.elMin ?? 0.05, elMax: op.elMax ?? 1.2, distMin: op.distMin ?? 4, distMax: op.distMax ?? 22,
    auto: op.autoGiro ?? 0.05, libre: op.orbita !== false
  };

  function ajustar() {
    const w = cont.clientWidth || window.innerWidth, h = cont.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ahorro ? 1 : 1.6));
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    // en pantallas angostas (celular vertical) alejar un poco
    camara.fov = (op.fov || 50) * (w / h < 0.7 ? 1.25 : 1);
    camara.updateProjectionMatrix();
  }
  ajustar();
  window.addEventListener('resize', ajustar);

  // ---- toques: tocar (con raycast), arrastrar (girar) y pellizcar (zoom) ----
  const ray = new THREE.Raycaster();
  const punteros = new Map();
  let inicio = null, distPellizco = 0, ultimoToque = 0;
  const tocables = [];
  const alTocar = [];
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture?.(e.pointerId);
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 1) inicio = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (punteros.size === 2) { const [a, b] = [...punteros.values()]; distPellizco = Math.hypot(a.x - b.x, a.y - b.y); inicio = null; }
  });
  canvas.addEventListener('pointermove', e => {
    const p = punteros.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (punteros.size === 2) {
      const [a, b] = [...punteros.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (distPellizco > 0) orb.distObj = THREE.MathUtils.clamp(orb.distObj * distPellizco / d, orb.distMin, orb.distMax);
      distPellizco = d; return;
    }
    if (!orb.libre) return;
    if (inicio && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 10) inicio.mov = true;
    if (inicio && inicio.mov) {
      orb.azObj -= dx * 0.008;
      orb.elObj = THREE.MathUtils.clamp(orb.elObj + dy * 0.005, orb.elMin, orb.elMax);
      ultimoToque = performance.now();
    }
  });
  const soltar = e => {
    const fue = inicio; punteros.delete(e.pointerId);
    if (punteros.size < 2) distPellizco = 0;
    if (!fue || fue.mov || performance.now() - fue.t > 700) { inicio = null; return; }
    inicio = null;
    const r = canvas.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v, camara);
    const hits = ray.intersectObjects(tocables, true);
    let obj = null, punto = null;
    for (const h of hits) {
      let o = h.object; while (o && !o.userData.toque && o.parent) o = o.parent;
      if (o && o.userData.toque) { obj = o; punto = h.point; break; }
    }
    // punto en el suelo (y=0) aunque no se toque nada
    if (!punto) { const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); punto = new THREE.Vector3(); if (!ray.ray.intersectPlane(pl, punto)) punto = null; }
    alTocar.forEach(f => f(obj, punto, e));
  };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', e => { punteros.delete(e.pointerId); inicio = null; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); orb.distObj = THREE.MathUtils.clamp(orb.distObj * (e.deltaY > 0 ? 1.1 : 0.9), orb.distMin, orb.distMax); }, { passive: false });

  // ---- bucle ----
  let vivo = true, t0 = performance.now(), t = 0;
  const cada = [];
  const pasar = (ahora) => {
    if (!vivo) return;
    requestAnimationFrame(pasar);
    const dt = Math.min(0.05, (ahora - t0) / 1000); t0 = ahora; t += dt;
    if (performance.now() - ultimoToque > 2500) orb.azObj += orb.auto * dt;
    orb.az += (orb.azObj - orb.az) * Math.min(1, dt * 6);
    orb.el += (orb.elObj - orb.el) * Math.min(1, dt * 6);
    orb.dist += (orb.distObj - orb.dist) * Math.min(1, dt * 6);
    const ce = Math.cos(orb.el);
    camara.position.set(objetivo.x + Math.sin(orb.az) * ce * orb.dist, objetivo.y + Math.sin(orb.el) * orb.dist, objetivo.z + Math.cos(orb.az) * ce * orb.dist);
    camara.lookAt(objetivo);
    for (const f of cada) f(dt, t);
    renderer.render(escena, camara);
  };
  requestAnimationFrame(pasar);

  const limpiezas = [];
  return {
    THREE, escena, camara, renderer, canvas, objetivo, orb, ahorro,
    cadaCuadro: f => cada.push(f),
    tocable: o => { tocables.push(o); return o; },
    quitarTocable: o => { const i = tocables.indexOf(o); if (i >= 0) tocables.splice(i, 1); },
    alTocar: f => alTocar.push(f),
    alLimpiar: f => limpiezas.push(f),
    aPantalla(v) {
      const p = v.clone().project(camara), r = canvas.getBoundingClientRect();
      return { x: (p.x + 1) / 2 * r.width + r.left, y: (1 - p.y) / 2 * r.height + r.top };
    },
    limpiar() {
      vivo = false;
      window.removeEventListener('resize', ajustar);
      limpiezas.forEach(f => { try { f(); } catch (e) {} });
      escena.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
      });
      pmrem.dispose(); renderer.dispose();
      try { renderer.forceContextLoss(); } catch (e) {}
    }
  };
}

// ---------------- utilidades compartidas ----------------
export const mat = (color, op = {}) => new THREE.MeshStandardMaterial({ color, roughness: op.r ?? 0.5, metalness: op.m ?? 0, emissive: op.e ?? 0x000000, emissiveIntensity: op.ei ?? 1, transparent: op.o !== undefined, opacity: op.o ?? 1, side: op.doble ? THREE.DoubleSide : THREE.FrontSide });

/** Textura de punto suave (para chispas y brillos). */
let _punto = null;
export function texPunto() {
  if (_punto) return _punto;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  _punto = new THREE.CanvasTexture(c); return _punto;
}

/** Brillo (sprite aditivo). */
export function brillo(color, tam = 1, opac = 0.9) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPunto(), color, transparent: true, opacity: opac, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(tam); return s;
}

/** Sistema simple de chispas que suben/caen. */
export function chispas(escena, max = 400, color = 0xffd27a, tam = 0.12) {
  const pos = new Float32Array(max * 3), vel = new Float32Array(max * 3), vida = new Float32Array(max);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ map: texPunto(), color, size: tam, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const pts = new THREE.Points(geo, m); pts.frustumCulled = false; escena.add(pts);
  for (let i = 0; i < max; i++) pos[i * 3 + 1] = -999;
  let k = 0;
  return {
    puntos: pts,
    emitir(p, n = 20, fuerza = 1.5, arriba = 1) {
      for (let j = 0; j < n; j++) {
        const i = k++ % max;
        pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
        vel[i * 3] = (Math.random() - 0.5) * fuerza; vel[i * 3 + 1] = Math.random() * fuerza * arriba; vel[i * 3 + 2] = (Math.random() - 0.5) * fuerza;
        vida[i] = 1 + Math.random();
      }
    },
    actualizar(dt, gravedad = -0.6) {
      for (let i = 0; i < max; i++) {
        if (vida[i] <= 0) continue;
        vida[i] -= dt;
        if (vida[i] <= 0) { pos[i * 3 + 1] = -999; continue; }
        vel[i * 3 + 1] += gravedad * dt;
        pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}

/** Nieve que cae suavemente en un área. */
export function nevada(escena, n = 600, area = 30, alto = 16) {
  const pos = new Float32Array(n * 3), vel = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * area; pos[i * 3 + 1] = Math.random() * alto; pos[i * 3 + 2] = (Math.random() - 0.5) * area; vel[i] = 0.4 + Math.random() * 0.8; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: texPunto(), color: 0xffffff, size: 0.18, transparent: true, opacity: 0.9, depthWrite: false }));
  escena.add(pts);
  return {
    puntos: pts,
    actualizar(dt, t) {
      for (let i = 0; i < n; i++) {
        pos[i * 3 + 1] -= vel[i] * dt; pos[i * 3] += Math.sin(t + i) * 0.003;
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = alto;
      }
      geo.attributes.position.needsUpdate = true;
    }
  };
}

/** Confeti 3D (cuadritos de colores que caen girando). */
export function confeti3d(escena, n = 300, colores = [0xffd166, 0xffffff, 0xd62839, 0x1b7f3b, 0x4cc9ff]) {
  const geo = new THREE.PlaneGeometry(0.12, 0.07);
  const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const im = new THREE.InstancedMesh(geo, m, n); im.frustumCulled = false; escena.add(im);
  const p = [], d = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { p.push({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, r: Math.random() * 6, vr: 2 + Math.random() * 6, v: 0 }); im.setColorAt(i, c.set(colores[i % colores.length])); }
  let k = 0;
  const api = {
    lanzar(o = { x: 0, y: 4, z: 0 }, cant = 120, fuerza = 4) {
      for (let j = 0; j < cant; j++) {
        const q = p[k++ % n]; q.x = o.x; q.y = o.y; q.z = o.z;
        const a = Math.random() * Math.PI * 2, f = fuerza * (0.4 + Math.random() * 0.6);
        q.vx = Math.cos(a) * f; q.vz = Math.sin(a) * f; q.vy = fuerza * (0.6 + Math.random()); q.v = 5;
      }
    },
    lluvia(cant = 150, area = 12, alto = 9) {
      for (let j = 0; j < cant; j++) {
        const q = p[k++ % n]; q.x = (Math.random() - 0.5) * area; q.y = alto + Math.random() * 4; q.z = (Math.random() - 0.5) * area;
        q.vx = 0; q.vy = -0.5; q.vz = 0; q.v = 9;
      }
    },
    actualizar(dt, t) {
      for (let i = 0; i < n; i++) {
        const q = p[i];
        if (q.v > 0) {
          q.v -= dt; q.vy = Math.max(-1.6, q.vy - 6 * dt); q.vx *= 0.98; q.vz *= 0.98;
          q.x += (q.vx + Math.sin(t * 3 + i) * 0.3) * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += q.vr * dt;
          if (q.y < 0.02) { q.y = 0.02; q.vy = 0; q.vx = 0; q.vz = 0; }
        } else q.y = -99;
        d.position.set(q.x, q.y, q.z); d.rotation.set(q.r, q.r * 0.7, q.r * 0.3); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
    }
  };
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  return api;
}

/** Texto en un plano (para letreros, diploma...). */
export function letrero(texto, op = {}) {
  const W = op.w || 512, H = op.h || 128;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (op.fondo) { g.fillStyle = op.fondo; g.fillRect(0, 0, W, H); }
  g.fillStyle = op.color || '#fff'; g.font = op.fuente || `bold ${H * 0.5}px Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (op.sombra) { g.shadowColor = op.sombra; g.shadowBlur = 12; }
  g.fillText(texto, W / 2, H / 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(op.ancho || 4, (op.ancho || 4) * H / W), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  return m;
}

/** Overlay HTML encima de la experiencia. */
export function capa(cont, clase, html) {
  const d = document.createElement('div'); d.className = clase; d.innerHTML = html; cont.appendChild(d); return d;
}
