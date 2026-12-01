// ==========================================================
//  fecha.js — Toda la lógica de fechas de la app.
//  Usa SIEMPRE la hora de Colombia (America/Bogota, UTC-5).
//  Colombia no tiene horario de verano, así que el desfase
//  de -5 horas es fijo y no depende de la configuración
//  del celular ni de internet.
// ==========================================================

export const ZONA = 'America/Bogota';
const DESFASE_MS = -5 * 60 * 60 * 1000; // UTC-5
export const TOTAL_BOLAS = 25;          // el 25 de diciembre el árbol queda completo
export const DIA_ESTRELLA = 24;         // la estrella se enciende el 24 a las 00:00

// Fecha simulada (solo para el modo de prueba). null = fecha real.
let simulada = null;      // { base: msUTC simulado, desde: Date.now() cuando se fijó }

export function fijarFechaSimulada(msUTC) {
  simulada = msUTC == null ? null : { base: msUTC, desde: Date.now() };
}
export function hayFechaSimulada() { return simulada !== null; }

/** Momento actual en milisegundos UTC (real o simulado, el simulado sigue corriendo). */
export function ahoraMs() {
  if (simulada) return simulada.base + (Date.now() - simulada.desde);
  return Date.now();
}

/** Descompone un instante en año/mes/día/hora... según la hora de Colombia. */
export function partesBogota(ms = ahoraMs()) {
  const d = new Date(ms + DESFASE_MS);
  return {
    anio: d.getUTCFullYear(), mes: d.getUTCMonth() + 1, dia: d.getUTCDate(),
    hora: d.getUTCHours(), min: d.getUTCMinutes(), seg: d.getUTCSeconds()
  };
}

/** Convierte una fecha/hora de Colombia a milisegundos UTC. */
export function msDesdeBogota(anio, mes, dia, hora = 0, min = 0, seg = 0) {
  return Date.UTC(anio, mes - 1, dia, hora, min, seg) - DESFASE_MS;
}

/**
 * Estado de la temporada navideña para un instante dado.
 *  - temporada: año de la Navidad que corresponde (el diciembre que cuenta)
 *  - fase: 'antes' (antes del 1 de dic) | 'diciembre' | 'enero' (1 al 6 de enero, hasta Reyes)
 *  - bolas: cuántas bolas debe tener el árbol (0..25)
 *  - estrella: true si la estrella ya debe estar encendida
 *  - diaDic: día de diciembre (1..31) o 0 si no estamos en diciembre
 */
export function estadoTemporada(ms = ahoraMs()) {
  const p = partesBogota(ms);
  let temporada, fase, bolas = 0, estrella = false, diaDic = 0;

  if (p.mes === 12) {
    temporada = p.anio; fase = 'diciembre'; diaDic = p.dia;
    bolas = Math.min(p.dia, TOTAL_BOLAS);
    estrella = p.dia >= DIA_ESTRELLA;
  } else if (p.mes === 1 && p.dia <= 6) {
    temporada = p.anio - 1; fase = 'enero';
    bolas = TOTAL_BOLAS; estrella = true;
  } else {
    temporada = p.anio; fase = 'antes';
  }
  return { temporada, fase, bolas, estrella, diaDic, partes: p };
}

/** ¿El regalo del día n (1..24) ya está desbloqueado? */
export function regaloDesbloqueado(n, est = estadoTemporada()) {
  if (est.fase === 'enero') return true;
  if (est.fase === 'diciembre') return est.diaDic >= n;
  return false;
}

/** Cuenta regresiva: a Nochebuena (25 dic 00:00) y luego a Año Nuevo. */
export function cuentaRegresiva(ms = ahoraMs()) {
  const est = estadoTemporada(ms);
  const navidad = msDesdeBogota(est.temporada, 12, 25, 0, 0, 0);
  const anioNuevo = msDesdeBogota(est.temporada + 1, 1, 1, 0, 0, 0);
  let objetivo, titulo;
  if (ms < navidad) { objetivo = navidad; titulo = 'Faltan para Navidad'; }
  else if (ms < anioNuevo) { objetivo = anioNuevo; titulo = 'Faltan para Año Nuevo'; }
  else { return { terminado: true, titulo: '¡Feliz Año Nuevo!' }; }

  let resto = Math.max(0, objetivo - ms);
  const dias = Math.floor(resto / 86400000); resto -= dias * 86400000;
  const horas = Math.floor(resto / 3600000); resto -= horas * 3600000;
  const minutos = Math.floor(resto / 60000); resto -= minutos * 60000;
  const segundos = Math.floor(resto / 1000);
  return { terminado: false, titulo, dias, horas, minutos, segundos };
}
