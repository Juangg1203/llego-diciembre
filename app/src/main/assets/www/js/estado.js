// ==========================================================
//  estado.js — Guardado local (sin internet, sin cuentas).
//  - localStorage: progreso, mensajes personalizados, ajustes.
//  - IndexedDB: fotos y canciones que se agregan desde el celular.
// ==========================================================
import { PERSONAL_POR_DEFECTO, CARTA_ANTERIOR } from './textos.js';

const CLAVE = 'llego_diciembre_v1';

const BASE = () => ({
  personal: { ...PERSONAL_POR_DEFECTO },
  temporadas: {},          // por año: { bolasVistas, estrellaVista, regalosAbiertos: [] }
  escondidos: [],          // ids de regalos escondidos encontrados
  musica: { ultima: 0, volumen: 0.45, encendida: true },
  calidad: 'alta',         // 'alta' | 'ahorro'
  deseos: [],              // pozo de los deseos: { texto, fecha }
  regalitos: [],           // números de los regalitos de Navidad ya abiertos
  juegos: {},              // mejores puntajes: { atrapa, carrera, nieve, bolas }
  catCanciones: {}         // categoría de las canciones agregadas: { idCancion: 'cumbia' }
});

let datos = cargar();

function cargar() {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (!crudo) return BASE();
    const d = JSON.parse(crudo);
    const b = BASE();
    // Si quedó guardada la carta de ejemplo vieja, se usa la nueva.
    if (d.personal && d.personal.carta === CARTA_ANTERIOR) delete d.personal.carta;
    if (d.personal && d.personal.firma === 'Duban') d.personal.firma = 'el Monito';
    return {
      ...b, ...d,
      personal: { ...b.personal, ...(d.personal || {}) },
      musica: { ...b.musica, ...(d.musica || {}) },
      temporadas: d.temporadas || {},
      escondidos: Array.isArray(d.escondidos) ? d.escondidos : [],
      deseos: Array.isArray(d.deseos) ? d.deseos : [],
      regalitos: Array.isArray(d.regalitos) ? d.regalitos : [],
      juegos: d.juegos || {},
      catCanciones: d.catCanciones || {}
    };
  } catch (e) { return BASE(); }
}

export function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* sin espacio */ }
}

export function estado() { return datos; }

// En el modo de prueba se usa una copia en memoria: probar fechas NO cambia el progreso real.
let prueba = null;
export function modoPrueba(activo) { prueba = activo ? {} : null; }

export function temporada(anio) {
  const almacen = prueba || datos.temporadas;
  if (!almacen[anio]) {
    almacen[anio] = { bolasVistas: 0, estrellaVista: false, regalosAbiertos: [] };
  }
  const t = almacen[anio];
  // Momentos especiales: cuáles ya se anunciaron/vieron, velitas encendidas, regalo físico
  if (!t.momentos) t.momentos = { anunciados: [], vistos: [], velitas: [], regaloDesbloqueado: false, regaloFecha: 0 };
  return t;
}

export function marcarRegaloAbierto(anio, n) {
  const t = temporada(anio);
  if (!t.regalosAbiertos.includes(n)) { t.regalosAbiertos.push(n); guardar(); }
}

export function marcarEscondido(id) {
  if (!datos.escondidos.includes(id)) { datos.escondidos.push(id); guardar(); return true; }
  return false;
}

export function restaurarPersonal() {
  datos.personal = { ...PERSONAL_POR_DEFECTO };
  guardar();
}

// ------------------- IndexedDB (fotos / canciones) -------------------
const DB_NOMBRE = 'llego_diciembre_archivos';
let dbPromesa = null;

function abrirDB() {
  if (dbPromesa) return dbPromesa;
  dbPromesa = new Promise((ok, mal) => {
    const req = indexedDB.open(DB_NOMBRE, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('fotos')) db.createObjectStore('fotos', { keyPath: 'id', autoIncrement: true });
      if (!db.objectStoreNames.contains('canciones')) db.createObjectStore('canciones', { keyPath: 'id', autoIncrement: true });
    };
    req.onsuccess = () => ok(req.result);
    req.onerror = () => mal(req.error);
  });
  return dbPromesa;
}

async function tx(almacen, modo, fn) {
  const db = await abrirDB();
  return new Promise((ok, mal) => {
    const t = db.transaction(almacen, modo);
    const s = t.objectStore(almacen);
    const r = fn(s);
    t.oncomplete = () => ok(r && 'result' in r ? r.result : undefined);
    t.onerror = () => mal(t.error);
  });
}

export const archivos = {
  listar: (almacen) => tx(almacen, 'readonly', s => s.getAll()).catch(() => []),
  agregar: (almacen, obj) => tx(almacen, 'readwrite', s => s.add(obj)),
  borrar: (almacen, id) => tx(almacen, 'readwrite', s => s.delete(id)),
  actualizar: (almacen, obj) => tx(almacen, 'readwrite', s => s.put(obj))
};

/** Marca un momento especial como visto/anunciado (sin duplicados). */
export function marcarMomento(anio, lista, id) {
  const m = temporada(anio).momentos;
  if (!m[lista].includes(id)) { m[lista].push(id); guardar(); return true; }
  return false;
}

/** Reduce una foto a máximo 1280 px para no llenar la memoria del celular. */
export function reducirFoto(archivo, max = 1280) {
  return new Promise((ok, mal) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => b ? ok(b) : mal(new Error('foto')), 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('foto')); };
    img.src = url;
  });
}
