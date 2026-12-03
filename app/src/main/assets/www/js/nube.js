// ==========================================================
//  nube.js — Álbum compartido entre dos celulares.
//  Usa Firebase (Firestore) por su API REST: sin librerías extra.
//  Las fotos se reducen y se guardan en
//    albumes/<huella del código>/fotos/<id>
//  Solo quien conoce el código puede llegar a esa ruta.
// ==========================================================
import { archivos, reducirFoto } from './estado.js';

const CFG = { apiKey: 'AIzaSyCbPXxsqkbRhn8-PLnGay-QcSQtEvmIfJA', proyecto: 'llego-diciembre' };
const BASE = `https://firestore.googleapis.com/v1/projects/${CFG.proyecto}/databases/(default)/documents`;
const LS = 'llego_album_codigo';

let token = null, expira = 0, huella = null, ocupado = false;

export const codigoGuardado = () => { try { return localStorage.getItem(LS) || ''; } catch (e) { return ''; } };
export const conectado = () => !!codigoGuardado();
export function desconectar() { try { localStorage.removeItem(LS); } catch (e) { /* nada */ } huella = null; }

const limpiar = t => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim();
async function sha(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export async function conectar(codigo) {
  const c = limpiar(codigo);
  if (c.length < 8) throw new Error('El código debe tener al menos 8 letras (mejor una frase de 3 o 4 palabras).');
  await sesion(true);
  try { localStorage.setItem(LS, c); } catch (e) { /* nada */ }
  huella = null;
}

async function sesion(forzar) {
  if (!forzar && token && Date.now() < expira) return token;
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${CFG.apiKey}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true })
  });
  if (!r.ok) throw new Error('No se pudo abrir la sesión (' + r.status + '). Revisa que el acceso anónimo esté activado en Firebase.');
  const d = await r.json();
  token = d.idToken; expira = Date.now() + (parseInt(d.expiresIn || '3600', 10) - 120) * 1000;
  return token;
}
async function api(ruta, op = {}) {
  let r;
  for (let i = 0; i < 2; i++) {
    const t = await sesion(i > 0);
    r = await fetch(BASE + ruta, { ...op, headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' } });
    if (r.status !== 401 && r.status !== 403) break;
  }
  if (!r.ok && r.status !== 404) throw new Error('Error de la nube (' + r.status + ')');
  return r;
}
async function carpeta(col = 'fotos') {
  if (!huella) huella = await sha('PRUEBA-llego-diciembre|' + codigoGuardado());
  return `/albumes/${huella}/${col}`;
}

const S = v => (v && v.stringValue) || '';
const N = v => (v && parseInt(v.integerValue, 10)) || 0;

function aBase64(blob) {
  return new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = mal; r.readAsDataURL(blob); });
}
async function base64ABlob(b64) { const r = await fetch('data:image/jpeg;base64,' + b64); return r.blob(); }
/** Foto lista para subir: máx. 900 px, y por debajo de ~700 KB. */
async function paraSubir(blob) {
  let q = [900, 760, 600];
  for (const px of q) { const b = await reducirFoto(blob, px); if (b.size < 520000) return b; }
  return reducirFoto(blob, 480);
}

async function subir(f) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const foto = await aBase64(await paraSubir(f.blob));
  const mod = Date.now();
  const cuerpo = { fields: { foto: { stringValue: foto }, mensaje: { stringValue: f.mensaje || '' }, fecha: { integerValue: String(f.fecha || mod) }, mod: { integerValue: String(mod) } } };
  await api(`${await carpeta()}?documentId=${id}`, { method: 'POST', body: JSON.stringify(cuerpo) });
  f.nube = id; f.mod = mod;
  await archivos.actualizar('fotos', f);
}

export async function editar(f) {
  if (!conectado() || !f.nube) return;
  const cuerpo = { fields: { mensaje: { stringValue: f.mensaje || '' }, mod: { integerValue: String(f.mod || Date.now()) } } };
  await api(`${await carpeta()}/${f.nube}?updateMask.fieldPaths=mensaje&updateMask.fieldPaths=mod`, { method: 'PATCH', body: JSON.stringify(cuerpo) });
}
export async function borrar(idNube) {
  if (!conectado() || !idNube) return;
  await api(`${await carpeta()}/${idNube}`, { method: 'DELETE' });
}

/** Pone al día este celular con la nube. Devuelve true si algo cambió en pantalla. */
export async function sincronizar() {
  if (!conectado() || ocupado) return false;
  ocupado = true;
  let cambio = false;
  try {
    const dir = await carpeta();
    const remotos = new Map(); let pag = '';
    do {
      const r = await api(`${dir}?pageSize=300&mask.fieldPaths=mensaje&mask.fieldPaths=fecha&mask.fieldPaths=mod` + (pag ? `&pageToken=${pag}` : ''));
      const d = r.status === 404 ? {} : await r.json();
      (d.documents || []).forEach(doc => { const f = doc.fields || {}; remotos.set(doc.name.split('/').pop(), { mensaje: S(f.mensaje), fecha: N(f.fecha), mod: N(f.mod) }); });
      pag = d.nextPageToken || '';
    } while (pag);

    const locales = await archivos.listar('fotos');
    const conocidos = new Set();
    for (const f of locales) {
      if (f.nube) {
        conocidos.add(f.nube);
        const rm = remotos.get(f.nube);
        if (!rm) { await archivos.borrar('fotos', f.id); cambio = true; }
        else if (rm.mod > (f.mod || 0)) { f.mensaje = rm.mensaje; f.mod = rm.mod; await archivos.actualizar('fotos', f); cambio = true; }
        else if ((f.mod || 0) > rm.mod) { await editar(f); }
      } else { await subir(f); conocidos.add(f.nube); }
    }
    for (const [id, rm] of remotos) {
      if (conocidos.has(id)) continue;
      const r = await api(`${dir}/${id}?mask.fieldPaths=foto`);
      if (!r.ok) continue;
      const d = await r.json();
      await archivos.agregar('fotos', { blob: await base64ABlob(S(d.fields && d.fields.foto)), fecha: rm.fecha, mensaje: rm.mensaje, nube: id, mod: rm.mod });
      cambio = true;
    }
  } finally { ocupado = false; }
  return cambio;
}

// ==========================================================
//  QUIÉN SOY — cada celular sabe si es de Alejita o del Monito
// ==========================================================
const LS_YO = 'llego_yo';
export const PERSONAS = {
  alejita: { id: 'alejita', nombre: 'Alejita', color: '#ff7eb6', emoji: '🌸' },
  monito: { id: 'monito', nombre: 'el Monito', color: '#5ec8ff', emoji: '🐵' }
};
export const yo = () => { try { return localStorage.getItem(LS_YO) || ''; } catch (e) { return ''; } };
export const fijarYo = id => { try { localStorage.setItem(LS_YO, id); } catch (e) { /* nada */ } };
export const persona = id => PERSONAS[id] || { id: '', nombre: 'Alguien', color: '#ffd27a', emoji: '✨' };
export const otro = () => (yo() === 'alejita' ? 'monito' : 'alejita');

// ==========================================================
//  COLECCIONES COMPARTIDAS (deseos, ciudad, árboles, récords…)
//  Cada documento se guarda aquí en el celular (para que todo
//  funcione sin internet) y se sincroniza con la nube.
//    albumes/<huella>/<colección>/<id>  →  { datos: "<json>", autor, mod }
// ==========================================================
const CK = 'llego_cache_';
const leerCache = col => { try { return JSON.parse(localStorage.getItem(CK + col) || '{}'); } catch (e) { return {}; } };
const escribirCache = (col, o) => { try { localStorage.setItem(CK + col, JSON.stringify(o)); } catch (e) { /* nada */ } };

/** Todos los documentos de una colección: [{id, datos, autor, mod}] */
export const todos = col => Object.entries(leerCache(col)).map(([id, v]) => ({ id, datos: v.datos, autor: v.autor || '', mod: v.mod || 0 }));
export const leer = (col, id) => { const v = leerCache(col)[id]; return v ? { id, datos: v.datos, autor: v.autor || '', mod: v.mod || 0 } : null; };

function avisarCambio(col) { try { window.dispatchEvent(new CustomEvent('nube-cambio', { detail: { col } })); } catch (e) { /* nada */ } }

/** Guarda (crea o reemplaza) un documento. Funciona sin internet y se sube en cuanto se pueda. */
export function guardarDoc(col, id, datos, autor = yo()) {
  const o = leerCache(col);
  o[id] = { datos, autor, mod: Date.now(), sucio: 1 };
  escribirCache(col, o);
  empujar(col, id).catch(() => { /* se reintenta al sincronizar */ });
}

async function empujar(col, id) {
  if (!conectado()) return;
  const v = leerCache(col)[id];
  if (!v) return;
  const cuerpo = { fields: { datos: { stringValue: JSON.stringify(v.datos) }, autor: { stringValue: v.autor || '' }, mod: { integerValue: String(v.mod || Date.now()) } } };
  await api(`${await carpeta(col)}/${id}`, { method: 'PATCH', body: JSON.stringify(cuerpo) });
  const o = leerCache(col);
  if (o[id] && o[id].mod === v.mod) { delete o[id].sucio; escribirCache(col, o); }
}

const ocupadas = new Set();
/** Pone al día una colección. Devuelve true si llegó algo nuevo de la otra persona. */
export async function sincronizarCol(col) {
  if (!conectado() || ocupadas.has(col)) return false;
  ocupadas.add(col);
  let cambio = false;
  try {
    const dir = await carpeta(col);
    const remotos = new Map(); let pag = '';
    do {
      const r = await api(`${dir}?pageSize=300` + (pag ? `&pageToken=${pag}` : ''));
      const d = r.status === 404 ? {} : await r.json();
      (d.documents || []).forEach(doc => {
        const f = doc.fields || {};
        let datos = null; try { datos = JSON.parse(S(f.datos)); } catch (e) { return; }
        remotos.set(doc.name.split('/').pop(), { datos, autor: S(f.autor), mod: N(f.mod) });
      });
      pag = d.nextPageToken || '';
    } while (pag);

    const o = leerCache(col);
    for (const [id, rm] of remotos) {
      const lo = o[id];
      if (!lo || (!lo.sucio && rm.mod > (lo.mod || 0))) { o[id] = { datos: rm.datos, autor: rm.autor, mod: rm.mod }; cambio = true; }
    }
    escribirCache(col, o);
    for (const [id, lo] of Object.entries(o)) {
      const rm = remotos.get(id);
      if (lo.sucio || !rm || (lo.mod || 0) > rm.mod) await empujar(col, id);
    }
  } finally { ocupadas.delete(col); }
  if (cambio) avisarCambio(col);
  return cambio;
}

export const COLECCIONES = ['deseos', 'ciudad', 'arboles', 'marcadores'];
export async function sincronizarTodo() {
  let cambio = false;
  for (const c of COLECCIONES) { try { if (await sincronizarCol(c)) cambio = true; } catch (e) { /* sin internet */ } }
  return cambio;
}
