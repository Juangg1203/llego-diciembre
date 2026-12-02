// ==========================================================
//  arboles.js — Opciones para decorar los dos árboles.
//  Cada persona decora el suyo: colores, tamaño, luces,
//  figuritas colgadas y la ropa de su muñequita.
// ==========================================================
export const FOLLAJES = [
  { n: 'Verde', c: 0x0e5a2a }, { n: 'Esmeralda', c: 0x0a7a5a, a: 0x2fbf8f }, { n: 'Rosado', c: 0xd9669f, a: 0xff9ccb },
  { n: 'Nevado', c: 0xdfe8f5, a: 0xffffff }, { n: 'Azul', c: 0x2a5fb0, a: 0x5b8fe0 }, { n: 'Morado', c: 0x6a3fb5, a: 0x9a6fe0 }, { n: 'Dorado', c: 0xc9a227, a: 0xffd966 }
];
export const LUCES = [
  { n: 'Multicolor', e: '🌈', c: [0xff3355, 0x33ff77, 0xffd23f, 0x3fa9ff, 0xffffff, 0xff8ad8, 0xff5fb5, 0xffb3d9] },
  { n: 'Cálidas', e: '🕯️', c: [0xffd23f, 0xffb347, 0xfff0b0, 0xffa43a] },
  { n: 'Rosadas', e: '🌸', c: [0xff5fb5, 0xff8ad8, 0xffb3d9, 0xffffff, 0xff3d94] },
  { n: 'Azules', e: '❄️', c: [0x3fa9ff, 0xffffff, 0x8fd3ff, 0x6a8cff] },
  { n: 'Rojas', e: '❤️', c: [0xff3355, 0xff6b81, 0xffd23f, 0xffffff] },
  { n: 'Sin luces', e: '🌑', c: [0x000000], off: true }
];
export const GUIRNALDAS = [0xffcf4a, 0xe5e8f0, 0xff7eb6, 0xd62839, 0xffffff, 0x5ec8ff];
export const MATERAS = [0xb3122e, 0xff7eb6, 0xffcf4a, 0x2a5fb0, 0x1b7f3b, 0x6a3fb5];
export const ROPAS = ['#ff7eb6', '#d62839', '#3a86ff', '#9b5de5', '#1b7f3b', '#ffd166', '#ffffff', '#ff9f43'];
export const TAMANOS = [{ n: 'Chiquito', v: 0.8 }, { n: 'Pequeño', v: 0.9 }, { n: 'Normal', v: 1 }, { n: 'Grande', v: 1.15 }, { n: 'Gigante', v: 1.3 }];

export const ARBOL_DEF = {
  alejita: { verde: 0, tam: 2, luces: 0, guirnalda: 0, matera: 0, adornos: [], muneca: { ropa: '#ff7eb6', extra: '#1b7f3b' } },
  monito: { verde: 0, tam: 2, luces: 5, guirnalda: 0, matera: 4, adornos: [], muneca: { ropa: '#3a86ff', extra: '#ffd166' } }
};
export const MAX_ADORNOS = 60;
export const X2 = 7.6;   // dónde está el árbol del Monito
