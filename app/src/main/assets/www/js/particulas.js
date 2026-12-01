// ==========================================================
//  particulas.js — Nieve, estrellas del cielo, estrellas fugaces,
//  fuegos artificiales, explosiones doradas y confeti.
// ==========================================================
import * as THREE from 'three';

function texturaPunto() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.85)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const TEX_PUNTO = texturaPunto();

// ---------------------- Nieve ----------------------
export class Nieve {
  constructor(escena, cantidad = 900) {
    this.n = cantidad;
    const pos = new Float32Array(cantidad * 3);
    this.vel = new Float32Array(cantidad);
    this.fase = new Float32Array(cantidad);
    for (let i = 0; i < cantidad; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18; pos[i * 3 + 1] = Math.random() * 13; pos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 1;
      this.vel[i] = 0.35 + Math.random() * 0.6; this.fase[i] = Math.random() * 6.28;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.mat = new THREE.PointsMaterial({ size: 0.09, map: TEX_PUNTO, transparent: true, depthWrite: false, color: 0xdfe8ff, opacity: 0.75 });
    this.puntos = new THREE.Points(geo, this.mat);
    escena.add(this.puntos);
    this.intensidad = 1;
  }
  actualizar(dt, t) {
    const p = this.puntos.geometry.attributes.position.array;
    for (let i = 0; i < this.n; i++) {
      p[i * 3 + 1] -= this.vel[i] * dt * this.intensidad;
      p[i * 3] += Math.sin(t * 0.8 + this.fase[i]) * dt * 0.25;
      if (p[i * 3 + 1] < 0) { p[i * 3 + 1] = 12 + Math.random(); p[i * 3] = (Math.random() - 0.5) * 18; }
    }
    this.puntos.geometry.attributes.position.needsUpdate = true;
  }
}

// ---------------------- Cielo ----------------------
export function crearCielo(escena) {
  // Degradado de fondo
  const geo = new THREE.SphereGeometry(80, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { arriba: { value: new THREE.Color(0x050a24) }, medio: { value: new THREE.Color(0x14205a) }, abajo: { value: new THREE.Color(0x3a2a6b) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec3 arriba; uniform vec3 medio; uniform vec3 abajo; varying vec3 vP; void main(){ float h=vP.y; vec3 c = h>0.0 ? mix(medio, arriba, smoothstep(0.0,0.6,h)) : mix(medio, abajo, smoothstep(0.0,-0.3,h)); gl_FragColor=vec4(c,1.0);}'
  });
  escena.add(new THREE.Mesh(geo, mat));

  // Estrellas del cielo
  const n = 700, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = Math.random() * Math.PI * 2, ph = Math.acos(Math.random() * 0.95);
    const r = 70;
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th); pos[i * 3 + 1] = r * Math.cos(ph) * 0.9 + 2; pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    const c = new THREE.Color().setHSL(0.12 + Math.random() * 0.5, 0.5, 0.75 + Math.random() * 0.25);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const g2 = new THREE.BufferGeometry();
  g2.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g2.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const estrellas = new THREE.Points(g2, new THREE.PointsMaterial({ size: 0.55, map: TEX_PUNTO, vertexColors: true, transparent: true, depthWrite: false }));
  escena.add(estrellas);
  return estrellas;
}

// ---------------------- Estrellas fugaces ----------------------
export class Fugaces {
  constructor(escena) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 8;
    const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 256, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.85, 'rgba(200,230,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 8);
    this.tex = new THREE.CanvasTexture(c);
    this.escena = escena; this.activas = [];
  }
  lanzar() {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 0.08),
      new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    const x = -20 + Math.random() * 20, y = 14 + Math.random() * 8;
    m.position.set(x, y, -30); m.rotation.z = -0.35 - Math.random() * 0.3;
    this.escena.add(m);
    this.activas.push({ m, v: 34 + Math.random() * 12, vida: 1.1 });
  }
  actualizar(dt) {
    for (let i = this.activas.length - 1; i >= 0; i--) {
      const a = this.activas[i]; a.vida -= dt;
      a.m.position.x += Math.cos(a.m.rotation.z) * a.v * dt; a.m.position.y += Math.sin(a.m.rotation.z) * a.v * dt;
      a.m.material.opacity = Math.max(0, Math.min(1, a.vida * 2));
      if (a.vida <= 0) { this.escena.remove(a.m); a.m.geometry.dispose(); a.m.material.dispose(); this.activas.splice(i, 1); }
    }
  }
}

// ---------------------- Fuegos artificiales y explosiones ----------------------
const PALETAS = [
  [0xff3b3b, 0xffd166], [0x3bff7a, 0xffffff], [0x4cc9ff, 0xffffff], [0xffd700, 0xfff1a8],
  [0xff5ec4, 0xffd166], [0xc77dff, 0x4cc9ff], [0xff3b3b, 0x3bff7a]
];

export class Fuegos {
  constructor(escena, alBoom) {
    this.escena = escena; this.estallidos = []; this.cohetes = []; this.alBoom = alBoom || (() => {});
  }
  // Explosión radial de partículas
  explotar(pos, colores = PALETAS[(Math.random() * PALETAS.length) | 0], n = 140, rapidez = 4.5, gravedad = 2.2, tamano = 0.16) {
    const p = new Float32Array(n * 3), c = new Float32Array(n * 3), v = new Float32Array(n * 3);
    const col = colores.map(x => new THREE.Color(x));
    for (let i = 0; i < n; i++) {
      p[i * 3] = pos.x; p[i * 3 + 1] = pos.y; p[i * 3 + 2] = pos.z;
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      const s = rapidez * (0.6 + Math.random() * 0.4);
      v[i * 3] = s * Math.sin(ph) * Math.cos(th); v[i * 3 + 1] = s * Math.cos(ph); v[i * 3 + 2] = s * Math.sin(ph) * Math.sin(th);
      const k = col[i % col.length]; c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const mat = new THREE.PointsMaterial({ size: tamano, map: TEX_PUNTO, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const pts = new THREE.Points(geo, mat);
    this.escena.add(pts);
    this.estallidos.push({ pts, v, vida: 2.2, total: 2.2, gravedad });
  }
  // Cohete que sube y explota
  lanzar(x = (Math.random() - 0.5) * 12, z = -6 - Math.random() * 6) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffe9a8 }));
    m.position.set(x, 0, z); this.escena.add(m);
    this.cohetes.push({ m, vy: 11 + Math.random() * 3, altura: 9 + Math.random() * 4 });
  }
  actualizar(dt) {
    for (let i = this.cohetes.length - 1; i >= 0; i--) {
      const c = this.cohetes[i]; c.m.position.y += c.vy * dt; c.vy *= 0.985;
      if (c.m.position.y >= c.altura) {
        this.explotar(c.m.position.clone()); this.alBoom(Math.abs(c.m.position.z) / 6);
        this.escena.remove(c.m); c.m.geometry.dispose(); c.m.material.dispose(); this.cohetes.splice(i, 1);
      }
    }
    for (let i = this.estallidos.length - 1; i >= 0; i--) {
      const e = this.estallidos[i]; e.vida -= dt;
      const a = e.pts.geometry.attributes.position.array;
      for (let j = 0; j < a.length; j += 3) {
        e.v[j] *= 0.985; e.v[j + 1] = e.v[j + 1] * 0.985 - e.gravedad * dt; e.v[j + 2] *= 0.985;
        a[j] += e.v[j] * dt; a[j + 1] += e.v[j + 1] * dt; a[j + 2] += e.v[j + 2] * dt;
      }
      e.pts.geometry.attributes.position.needsUpdate = true;
      e.pts.material.opacity = Math.max(0, e.vida / e.total);
      if (e.vida <= 0) { this.escena.remove(e.pts); e.pts.geometry.dispose(); e.pts.material.dispose(); this.estallidos.splice(i, 1); }
    }
  }
}

// ---------------------- Confeti ----------------------
const COLORES_CONFETI = [0xe63946, 0x2a9d8f, 0xffd166, 0x4cc9ff, 0xffffff, 0xc0c0c0, 0x52b788, 0xff70a6];
export class Confeti {
  constructor(escena, max = 320) {
    this.max = max;
    this.malla = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.12),
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: 0xffffff }), max);
    this.malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.p = []; const c = new THREE.Color();
    for (let i = 0; i < max; i++) {
      this.p.push({ vivo: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), rot: new THREE.Euler(), vr: new THREE.Vector3(), vida: 0 });
      this.malla.setColorAt(i, c.set(COLORES_CONFETI[i % COLORES_CONFETI.length]));
    }
    this.malla.count = max; this.malla.frustumCulled = false;
    this.ocultos();
    escena.add(this.malla);
    this.aux = new THREE.Object3D();
  }
  ocultos() {
    const o = new THREE.Object3D(); o.scale.set(0, 0, 0); o.updateMatrix();
    for (let i = 0; i < this.max; i++) this.malla.setMatrixAt(i, o.matrix);
    this.malla.instanceMatrix.needsUpdate = true;
  }
  lanzar(origen = new THREE.Vector3(0, 6, 0), cantidad = 160, fuerza = 5) {
    let lanzados = 0;
    for (const q of this.p) {
      if (lanzados >= cantidad) break;
      if (q.vivo) continue;
      q.vivo = true; q.vida = 4 + Math.random() * 2;
      q.pos.copy(origen).add(new THREE.Vector3((Math.random() - .5) * .4, 0, (Math.random() - .5) * .4));
      q.vel.set((Math.random() - .5) * fuerza, Math.random() * fuerza * 0.9 + 1, (Math.random() - .5) * fuerza);
      q.vr.set(Math.random() * 8, Math.random() * 8, Math.random() * 8);
      lanzados++;
    }
  }
  // Lluvia de confeti desde arriba
  lluvia(cantidad = 200) {
    let n = 0;
    for (const q of this.p) {
      if (n >= cantidad) break; if (q.vivo) continue;
      q.vivo = true; q.vida = 6;
      q.pos.set((Math.random() - .5) * 12, 9 + Math.random() * 5, (Math.random() - .5) * 6);
      q.vel.set((Math.random() - .5), -1 - Math.random(), (Math.random() - .5));
      q.vr.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); n++;
    }
  }
  actualizar(dt) {
    let cambio = false;
    for (let i = 0; i < this.max; i++) {
      const q = this.p[i]; if (!q.vivo) continue;
      cambio = true; q.vida -= dt;
      q.vel.y -= 3.2 * dt; q.vel.multiplyScalar(0.97); if (q.vel.y < -1.6) q.vel.y = -1.6;
      q.pos.addScaledVector(q.vel, dt);
      q.rot.x += q.vr.x * dt; q.rot.y += q.vr.y * dt; q.rot.z += q.vr.z * dt;
      this.aux.position.copy(q.pos); this.aux.rotation.copy(q.rot);
      const s = q.vida < 0.5 ? Math.max(0, q.vida * 2) : 1; this.aux.scale.set(s, s, s);
      if (q.vida <= 0 || q.pos.y < 0.02) { q.vivo = false; this.aux.scale.set(0, 0, 0); }
      this.aux.updateMatrix(); this.malla.setMatrixAt(i, this.aux.matrix);
    }
    if (cambio) this.malla.instanceMatrix.needsUpdate = true;
  }
}
