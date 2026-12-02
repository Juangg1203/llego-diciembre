// ==========================================================
//  muneco.js — "Chispita", el duende navideño 3D.
//  Corre alrededor del árbol y, al tocarlo, hace animaciones:
//  bailar, saltar, saludar, reír, tropezarse, celebrar y lanzar regalos.
// ==========================================================
import * as THREE from 'three';

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...extra });

export class Muneco {
  constructor(escena, callbacks = {}, cfg = {}) {
    this.cb = callbacks; this.cx = cfg.cx || 0; this.k = 1;
    this.grupo = new THREE.Group();     // posición en el mundo
    this.cuerpo = new THREE.Group();    // para inclinaciones/saltos
    this.grupo.add(this.cuerpo);
    this.radio = 3.35; this.angulo = cfg.angulo !== undefined ? cfg.angulo : Math.PI * 0.5; this.velocidad = 0.55;
    this.accion = 'correr'; this.tAccion = 0; this.durAccion = 0;
    this.proximaAuto = 6;
    this.construir();
    if (cfg.ropa) this.pintar(cfg.ropa, cfg.extra);
    this.grupo.scale.setScalar(0.95);
    escena.add(this.grupo);
  }

  construir() {
    const rojo = std(0xd62839), verde = std(0x1b7f3b), piel = std(0xffd1ad), blanco = std(0xffffff, { roughness: 0.9 }),
      negro = std(0x222222), oro = std(0xffc845, { metalness: 0.8, roughness: 0.25 });
    this.mRojo = rojo; this.mVerde = verde;
    const c = this.cuerpo;
    const add = (geo, mat, x, y, z, padre = c) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.userData.muneco = true; padre.add(m); return m; };

    // Piernas (pivote en la cadera)
    this.piernas = [-0.11, 0.11].map(x => {
      const p = new THREE.Group(); p.position.set(x, 0.46, 0); c.add(p);
      add(new THREE.CylinderGeometry(0.065, 0.06, 0.34, 10), verde, 0, -0.17, 0, p);
      const bota = add(new THREE.SphereGeometry(0.09, 12, 10), negro, 0, -0.36, 0.04, p); bota.scale.set(1, 0.7, 1.5);
      return p;
    });
    // Cuerpo
    add(new THREE.CapsuleGeometry(0.24, 0.26, 6, 16), rojo, 0, 0.74, 0);
    add(new THREE.CylinderGeometry(0.255, 0.255, 0.07, 20), negro, 0, 0.6, 0);
    add(new THREE.BoxGeometry(0.1, 0.08, 0.04), oro, 0, 0.6, 0.25);
    [0.72, 0.84].forEach(y => add(new THREE.SphereGeometry(0.03, 8, 8), blanco, 0, y, 0.245));
    add(new THREE.TorusGeometry(0.17, 0.05, 8, 20), blanco, 0, 0.99, 0).rotation.x = Math.PI / 2;
    // Brazos (pivote en el hombro)
    this.brazos = [-1, 1].map(s => {
      const b = new THREE.Group(); b.position.set(0.29 * s, 0.92, 0); c.add(b);
      add(new THREE.CapsuleGeometry(0.055, 0.24, 4, 8), rojo, 0, -0.16, 0, b);
      add(new THREE.SphereGeometry(0.075, 10, 10), verde, 0, -0.35, 0, b);
      b.rotation.z = 0.25 * s;
      return b;
    });
    // Cabeza
    this.cabeza = new THREE.Group(); this.cabeza.position.set(0, 1.2, 0); c.add(this.cabeza);
    const h = this.cabeza;
    add(new THREE.SphereGeometry(0.24, 20, 16), piel, 0, 0, 0, h);
    [-1, 1].forEach(s => {
      add(new THREE.SphereGeometry(0.032, 10, 10), negro, 0.085 * s, 0.04, 0.215, h);
      add(new THREE.SphereGeometry(0.012, 6, 6), blanco, 0.09 * s, 0.05, 0.245, h);
      const mej = add(new THREE.SphereGeometry(0.045, 10, 10), std(0xff8fa3), 0.14 * s, -0.04, 0.18, h); mej.scale.z = 0.4;
      const oreja = add(new THREE.ConeGeometry(0.06, 0.2, 8), piel, 0.25 * s, 0.03, 0, h); oreja.rotation.z = -1.35 * s;
    });
    add(new THREE.SphereGeometry(0.04, 10, 10), std(0xff9c7a), 0, -0.02, 0.24, h);
    this.sonrisa = add(new THREE.TorusGeometry(0.07, 0.014, 6, 16, Math.PI), negro, 0, -0.07, 0.215, h);
    this.sonrisa.rotation.z = Math.PI;
    this.boca = add(new THREE.SphereGeometry(0.06, 12, 10), std(0x7a1020), 0, -0.09, 0.2, h);
    this.boca.scale.set(1, 0.8, 0.4); this.boca.visible = false;
    // Gorro
    this.gorro = new THREE.Group(); this.gorro.position.set(0, 0.16, 0); h.add(this.gorro);
    add(new THREE.TorusGeometry(0.21, 0.05, 8, 24), blanco, 0, 0, 0, this.gorro).rotation.x = Math.PI / 2;
    const cono = add(new THREE.ConeGeometry(0.21, 0.5, 18), verde, 0, 0.25, 0, this.gorro);
    cono.rotation.z = -0.25; cono.position.x = 0.05;
    this.pompon = add(new THREE.SphereGeometry(0.06, 10, 10), blanco, 0.17, 0.46, 0, this.gorro);
    // Sombra falsa
    const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.02; this.grupo.add(sombra); this.sombra = sombra;
  }

  /** Cambia los colores de la ropa (cuerpo) y del gorro/piernas. */
  pintar(ropa, extra) { if (ropa) this.mRojo.color.set(ropa); if (extra) this.mVerde.color.set(extra); }

  // ¿El rayo tocó al muñeco?
  esMio(obj) { return !!(obj && obj.userData && obj.userData.muneco); }

  hacer(accion) {
    if (this.accion !== 'correr' && this.tAccion < this.durAccion * 0.7) return; // dejarlo terminar
    const dur = { bailar: 3.4, saltar: 1.5, saludar: 2.2, reir: 2.2, tropezar: 2.8, celebrar: 2.8, lanzar: 2.0 }[accion] || 2;
    this.accion = accion; this.tAccion = 0; this.durAccion = dur; this._lanzado = false; this._confeti = false;
    this.cb.decir && this.cb.decir(accion);
  }

  accionAleatoria() {
    const op = ['bailar', 'saltar', 'saludar', 'reir', 'tropezar', 'celebrar', 'lanzar'];
    this.hacer(op[(Math.random() * op.length) | 0]);
  }

  // Posición de la cabeza en el mundo (para el globito de diálogo)
  posCabeza(v = new THREE.Vector3()) { return this.cabeza.getWorldPosition(v).add(new THREE.Vector3(0, 0.55, 0)); }

  _reposo() {
    this.cuerpo.position.set(0, 0, 0); this.cuerpo.rotation.set(0, 0, 0);
    this.piernas.forEach(p => p.rotation.set(0, 0, 0));
    this.brazos.forEach((b, i) => b.rotation.set(0, 0, 0.25 * (i ? 1 : -1)));
    this.cabeza.rotation.set(0, 0, 0); this.boca.visible = false; this.sonrisa.visible = true;
  }

  actualizar(dt, t, fiesta = false) {
    this.tAccion += dt;
    const a = this.accion, k = this.tAccion, B = this.brazos, P = this.piernas;
    this._reposo();

    // Al terminar la acción vuelve a correr
    if (a !== 'correr' && k >= this.durAccion) { this.accion = 'correr'; }

    // Acciones automáticas de vez en cuando (más seguido si es Nochebuena)
    this.proximaAuto -= dt;
    if (this.accion === 'correr' && this.proximaAuto <= 0 && this.grupo.position.z > 1) {
      this.proximaAuto = fiesta ? 4 + Math.random() * 3 : 9 + Math.random() * 8;
      if (fiesta) this.hacer(Math.random() < 0.6 ? 'bailar' : 'celebrar'); else this.accionAleatoria();
    }

    const mirarCamara = () => { this.grupo.rotation.y = 0; };
    const corre = this.accion === 'correr' || (this.accion === 'tropezar' && k < 0.55);

    if (corre) {
      this.angulo += this.velocidad * dt;
      const s = Math.sin(t * 11);
      P[0].rotation.x = s * 0.8; P[1].rotation.x = -s * 0.8;
      B[0].rotation.x = -s * 0.9; B[1].rotation.x = s * 0.9;
      this.cuerpo.position.y = Math.abs(Math.cos(t * 11)) * 0.07;
      this.cuerpo.rotation.x = 0.12;
      this.grupo.rotation.y = -this.angulo; // mirar hacia donde corre
    }
    this.grupo.position.set(this.cx + Math.cos(this.angulo) * 2.75 * this.k, 0, Math.sin(this.angulo) * 3.5 * this.k);

    switch (this.accion) {
      case 'bailar': {
        mirarCamara();
        this.cuerpo.position.x = Math.sin(k * 7) * 0.08;
        this.cuerpo.rotation.z = Math.sin(k * 7) * 0.18;
        this.cuerpo.position.y = Math.abs(Math.sin(k * 7)) * 0.08;
        B[0].rotation.z = -2.3 + Math.sin(k * 7) * 0.5; B[1].rotation.z = 2.3 + Math.sin(k * 7 + 1) * 0.5;
        P[0].rotation.z = Math.max(0, Math.sin(k * 7)) * 0.4; P[1].rotation.z = Math.min(0, Math.sin(k * 7)) * 0.4;
        this.cabeza.rotation.z = Math.sin(k * 7) * 0.2;
        if (k > 1.6 && k < 2.4) this.cuerpo.rotation.y = (k - 1.6) / 0.8 * Math.PI * 2; // vueltica
        this.boca.visible = true; this.sonrisa.visible = false;
        break;
      }
      case 'saltar': {
        mirarCamara();
        const f = (k % 0.75) / 0.75;
        this.cuerpo.position.y = Math.sin(f * Math.PI) * 0.6;
        B[0].rotation.z = -2.6; B[1].rotation.z = 2.6;
        P[0].rotation.x = -0.4 * Math.sin(f * Math.PI); P[1].rotation.x = 0.4 * Math.sin(f * Math.PI);
        break;
      }
      case 'saludar': {
        mirarCamara();
        B[1].rotation.z = 2.6 + Math.sin(k * 12) * 0.35;
        this.cabeza.rotation.z = Math.sin(k * 3) * 0.12;
        break;
      }
      case 'reir': {
        mirarCamara();
        this.cuerpo.position.x = Math.sin(k * 40) * 0.025;
        this.cuerpo.rotation.x = -0.15;
        this.cabeza.rotation.x = -0.3 + Math.sin(k * 20) * 0.08;
        B[0].rotation.z = -0.6; B[1].rotation.z = 0.6; B[0].rotation.x = -0.8; B[1].rotation.x = -0.8;
        this.boca.visible = true; this.sonrisa.visible = false;
        break;
      }
      case 'tropezar': {
        if (k >= 0.55) {
          const caida = Math.min(1, (k - 0.55) / 0.35);
          const levanta = k > 1.9 ? Math.min(1, (k - 1.9) / 0.6) : 0;
          this.cuerpo.rotation.x = 1.35 * caida * (1 - levanta);
          this.cuerpo.position.y = 0.25 * caida * (1 - levanta);
          this.cuerpo.position.z = 0.35 * caida * (1 - levanta);
          B[0].rotation.x = B[1].rotation.x = -2.4 * caida * (1 - levanta);
          P[0].rotation.x = 0.5 * caida * (1 - levanta);
          this.boca.visible = caida > 0.5 && levanta < 0.5; this.sonrisa.visible = !this.boca.visible;
        }
        break;
      }
      case 'celebrar': {
        mirarCamara();
        const f = (k % 0.7) / 0.7;
        this.cuerpo.position.y = Math.sin(f * Math.PI) * 0.45;
        B[0].rotation.z = -2.8 + Math.sin(k * 14) * 0.2; B[1].rotation.z = 2.8 - Math.sin(k * 14) * 0.2;
        this.boca.visible = true; this.sonrisa.visible = false;
        if (!this._confeti && k > 0.3) { this._confeti = true; this.cb.confeti && this.cb.confeti(this.posCabeza()); }
        break;
      }
      case 'lanzar': {
        mirarCamara();
        const f = Math.min(1, k / 0.8);
        B[1].rotation.x = f < 0.6 ? 0.9 * (f / 0.6) : 0.9 - 4.0 * ((f - 0.6) / 0.4);
        if (!this._lanzado && k > 0.75) { this._lanzado = true; this.cb.lanzar && this.cb.lanzar(this.posCabeza()); }
        break;
      }
    }
    this.pompon.position.y = 0.46 + Math.sin(t * 6) * 0.02;
    this.sombra.scale.setScalar(1 - Math.min(0.5, this.cuerpo.position.y));
  }
}
