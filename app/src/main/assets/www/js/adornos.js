// ==========================================================
//  adornos.js — Figuritas que se cuelgan en los árboles.
//  Cada una se dibuja con su punto de colgar en (0,0,0) y mide
//  unos 0.5 de alto.
// ==========================================================
import * as THREE from 'three';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.5, metalness: o.m ?? 0, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1, envMapIntensity: 0.8 });
const marcar = g => { g.traverse(m => { m.userData.adorno = true; }); return g; };

function muneco() {
  const g = new THREE.Group(), b = M(0xffffff, { r: 0.8 });
  [[0.15, -0.38], [0.11, -0.16], [0.075, 0.02]].forEach(([r, y]) => { const e = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), b); e.position.y = y; g.add(e); });
  const n = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.09, 6), M(0xff7a1a)); n.rotation.x = Math.PI / 2; n.position.set(0, 0.02, 0.08); g.add(n);
  const gorro = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.1, 10), M(0xff7eb6)); gorro.position.y = 0.12; g.add(gorro);
  const bu = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 6, 12), M(0xd62839)); bu.rotation.x = Math.PI / 2; bu.position.y = -0.09; g.add(bu);
  g.position.y = 0.0; return g;
}
function corazon() {
  const f = new THREE.Shape(); f.moveTo(0, -0.5); f.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.35); f.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5);
  const h = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), M(0xff4f9a, { e: 0xff2a7a, ei: 0.45, r: 0.35, m: 0.2 }));
  h.scale.setScalar(0.26); h.position.set(0, -0.12, -0.02);
  const g = new THREE.Group(); g.add(h); return g;
}
function estrella() {
  const f = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.1 : 0.24; i ? f.lineTo(Math.cos(a) * r, Math.sin(a) * r) : f.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const e = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false }), M(0xffd34d, { m: 0.8, r: 0.25, e: 0xffb000, ei: 0.5 }));
  e.position.set(0, -0.2, -0.025);
  const g = new THREE.Group(); g.add(e); return g;
}
function girasol() {
  const g = new THREE.Group();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), M(0xffc400, { e: 0xffa000, ei: 0.4 })); p.scale.set(0.55, 1.5, 0.3); p.position.set(Math.cos(a) * 0.13, -0.2 + Math.sin(a) * 0.13, 0); p.rotation.z = a - Math.PI / 2; g.add(p); }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), M(0x4a2a0a)); c.scale.z = 0.5; c.position.y = -0.2; g.add(c);
  return g;
}
function baston() {
  const g = new THREE.Group();
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#d62839';
  for (let i = -64; i < 128; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 8, 0); x.lineTo(i + 72, 64); x.lineTo(i + 64, 64); x.fill(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 1); t.colorSpace = THREE.SRGBColorSpace;
  const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(0.12, 0, 0), new THREE.Vector3(0.08, 0.09, 0), new THREE.Vector3(0, 0.12, 0), new THREE.Vector3(-0.07, 0.08, 0), new THREE.Vector3(-0.08, 0, 0), new THREE.Vector3(-0.08, -0.15, 0), new THREE.Vector3(-0.08, -0.3, 0)]);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curva, 30, 0.028, 8, false), new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 }));
  m.position.set(0.0, -0.05, 0); g.add(m); return g;
}
function fresa() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 12), M(0xe0203a, { r: 0.35 })); b.rotation.x = Math.PI; b.position.y = -0.17; b.scale.z = 0.9; g.add(b);
  const t = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), M(0xe0203a, { r: 0.35 })); t.position.y = -0.1; t.scale.set(1, 0.8, 0.9); g.add(t);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.012, 4, 4), M(0xffe9a0)); const a = i * 1.05; s.position.set(Math.sin(a) * 0.09, -0.08 - (i % 3) * 0.06, Math.cos(a) * 0.075); g.add(s); }
  for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 4), M(0x2e9a45)); h.position.set(Math.sin(i * 1.26) * 0.05, 0.0, Math.cos(i * 1.26) * 0.05); h.rotation.set(Math.cos(i * 1.26) * 1.2, 0, -Math.sin(i * 1.26) * 1.2); g.add(h); }
  return g;
}
function arandano() {
  const g = new THREE.Group();
  [[0, -0.12, 0], [-0.08, -0.22, 0.02], [0.08, -0.22, -0.02]].forEach(([x, y, z]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), M(0x3b4cc0, { r: 0.3, e: 0x1a2a90, ei: 0.3 })); b.position.set(x, y, z); g.add(b);
    const c = new THREE.Mesh(new THREE.CircleGeometry(0.02, 5), M(0x1a2060)); c.position.set(x, y + 0.02, z + 0.068); g.add(c);
  });
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), M(0x2e9a45)); h.scale.set(1.5, 0.3, 0.8); h.position.set(0.06, -0.02, 0); g.add(h);
  return g;
}
function campana() {
  const g = new THREE.Group();
  const pts = [[0, 0.12], [0.04, 0.11], [0.08, 0.06], [0.11, -0.04], [0.14, -0.12], [0.15, -0.14], [0, -0.14]].map(([x, y]) => new THREE.Vector2(x, y));
  const c = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), M(0xffd166, { m: 0.9, r: 0.25 })); c.position.y = -0.18; g.add(c);
  const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M(0xb8860b, { m: 0.9 })); l.position.y = -0.34; g.add(l);
  const lazo = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 10), M(0xd62839)); lazo.position.y = -0.04; g.add(lazo);
  return g;
}
function osito() {
  const g = new THREE.Group(), p = M(0xb9793c, { r: 0.9 }), c = M(0xe8c08a, { r: 0.9 });
  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), p); cuerpo.position.y = -0.3; cuerpo.scale.y = 1.15; g.add(cuerpo);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), p); cab.position.y = -0.14; g.add(cab);
  [-1, 1].forEach(s => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), p); o.position.set(s * 0.07, -0.07, 0); g.add(o); const e = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 4), M(0x111111)); e.position.set(s * 0.03, -0.13, 0.08); g.add(e); const br = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), p); br.position.set(s * 0.11, -0.27, 0.02); g.add(br); });
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), c); h.position.set(0, -0.15, 0.075); h.scale.z = 0.7; g.add(h);
  const la = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), M(0xff7eb6)); la.rotation.x = Math.PI / 2; la.position.y = -0.22; g.add(la);
  return g;
}

export const ADORNOS = {
  muneco: { emoji: '⛄', nombre: 'Muñeco de nieve', hacer: muneco },
  corazon: { emoji: '💖', nombre: 'Corazón', hacer: corazon },
  estrella: { emoji: '⭐', nombre: 'Estrella', hacer: estrella },
  girasol: { emoji: '🌻', nombre: 'Girasol', hacer: girasol },
  baston: { emoji: '🍭', nombre: 'Bastón de caramelo', hacer: baston },
  fresa: { emoji: '🍓', nombre: 'Fresa', hacer: fresa },
  arandano: { emoji: '🫐', nombre: 'Arándanos', hacer: arandano },
  campana: { emoji: '🔔', nombre: 'Campana', hacer: campana },
  osito: { emoji: '🧸', nombre: 'Osito', hacer: osito }
};

/** Crea el adorno ya escalado y con su hilito. */
export function crearAdorno(tipo, escala = 1) {
  const def = ADORNOS[tipo]; if (!def) return null;
  const g = new THREE.Group(), f = def.hacer();
  g.add(f);
  const hilo = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 3), M(0xffd166, { m: 1 })); hilo.position.y = 0.04; g.add(hilo);
  g.scale.setScalar(escala * 1.8);
  return marcar(g);
}
