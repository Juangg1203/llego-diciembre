// ==========================================================
//  sonido.js — Música y efectos de sonido.
//  - Canciones en archivo (carpeta music/) y las que se agregan
//    desde el celular.
//  - Villancicos de dominio público "tocados" por la app con un
//    sonido de cajita musical (no necesitan archivos).
//  - Efectos: campanas, cascabeles, fuegos artificiales, etc.
// ==========================================================
import { estado, guardar, archivos } from './estado.js';

let ctx = null, master = null, sfxGain = null;

export function desbloquearAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = estado().musica.volumen;
    master.connect(ctx.destination);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.55;
    sfxGain.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// ---------------------- notas ----------------------
const NOTAS = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function freq(n) {
  const m = /^([A-G]#?)(\d)$/.exec(n);
  const midi = (parseInt(m[2]) + 1) * 12 + NOTAS[m[1]];
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Voz de cajita musical / celesta
function nota(destino, f, t, dur = 1.4, vol = 0.22) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(destino);
  [[1, 1], [2, 0.32], [3, 0.12], [4.2, 0.06]].forEach(([k, a]) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * k;
    const ga = ctx.createGain(); ga.gain.value = a;
    o.connect(ga); ga.connect(g); o.start(t); o.stop(t + dur + 0.05);
  });
}
// Acompañamiento suave
function pad(destino, f, t, dur, vol = 0.05) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.15);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  g.connect(destino);
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
  o.connect(g); o.start(t); o.stop(t + dur + 0.05);
}

// ---------------------- villancicos (dominio público) ----------------------
// Formato: [nota, duración en tiempos]
const NOCHE_DE_PAZ = {
  bpm: 92,
  mel: [['G4',1.5],['A4',.5],['G4',1],['E4',3],['G4',1.5],['A4',.5],['G4',1],['E4',3],
        ['D5',2],['D5',1],['B4',3],['C5',2],['C5',1],['G4',3],
        ['A4',2],['A4',1],['C5',1.5],['B4',.5],['A4',1],['G4',1.5],['A4',.5],['G4',1],['E4',3],
        ['A4',2],['A4',1],['C5',1.5],['B4',.5],['A4',1],['G4',1.5],['A4',.5],['G4',1],['E4',3],
        ['D5',2],['D5',1],['F5',1.5],['D5',.5],['B4',1],['C5',3],['E5',3],
        ['C5',1],['G4',1],['E4',1],['G4',1.5],['F4',.5],['D4',1],['C4',6]],
  bajos: ['C3','C3','C3','C3','G2','G2','C3','C3','F2','F2','C3','C3','F2','F2','C3','C3','G2','G2','C3','C3','C3','G2','C3','C3'],
  compas: 3
};
const JINGLE_BELLS = {
  bpm: 132,
  mel: [['E5',1],['E5',1],['E5',2],['E5',1],['E5',1],['E5',2],['E5',1],['G5',1],['C5',1.5],['D5',.5],['E5',4],
        ['F5',1],['F5',1],['F5',1.5],['F5',.5],['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5],
        ['E5',1],['D5',1],['D5',1],['E5',1],['D5',2],['G5',2],
        ['E5',1],['E5',1],['E5',2],['E5',1],['E5',1],['E5',2],['E5',1],['G5',1],['C5',1.5],['D5',.5],['E5',4],
        ['F5',1],['F5',1],['F5',1],['F5',1],['F5',1],['E5',1],['E5',1],['E5',.5],['E5',.5],
        ['G5',1],['G5',1],['F5',1],['D5',1],['C5',4]],
  bajos: ['C3','C3','C3','C3','F2','C3','G2','G2','C3','C3','C3','C3','F2','C3','G2','C3'],
  compas: 4
};

function crearSecuencia(cancion) {
  // Devuelve un objeto con iniciar/detener que agenda las notas en el tiempo
  let detenido = true, timer = null, gan = null;
  const spb = 60 / cancion.bpm;
  const total = cancion.mel.reduce((a, n) => a + n[1], 0);
  return {
    duracion: total * spb,
    iniciar(alTerminar) {
      desbloquearAudio(); detenido = false;
      gan = ctx.createGain(); gan.gain.value = 1; gan.connect(master);
      let t = ctx.currentTime + 0.15;
      const t0 = t;
      cancion.mel.forEach(([n, d]) => { nota(gan, freq(n), t, Math.max(1.0, d * spb * 1.6)); t += d * spb; });
      cancion.bajos.forEach((b, i) => {
        const tb = t0 + i * cancion.compas * spb;
        if (tb < t) { pad(gan, freq(b), tb, cancion.compas * spb * 0.95); pad(gan, freq(b) * 1.5, tb, cancion.compas * spb * 0.95, 0.03); }
      });
      timer = setTimeout(() => { if (!detenido) alTerminar && alTerminar(); }, (t - ctx.currentTime + 1.2) * 1000);
    },
    detener() {
      detenido = true; clearTimeout(timer);
      if (gan) { try { gan.gain.setTargetAtTime(0, ctx.currentTime, 0.08); } catch (e) {} const g = gan; setTimeout(() => g.disconnect(), 600); gan = null; }
    }
  };
}

// Campanitas suaves (composición original de la app, pentatónica y aleatoria)
function crearCampanitas() {
  let detenido = true, intervalo = null, gan = null, fin = null;
  const escala = ['C5','D5','E5','G5','A5','C6','D6','E6'];
  return {
    duracion: 90,
    iniciar(alTerminar) {
      desbloquearAudio(); detenido = false;
      gan = ctx.createGain(); gan.gain.value = 1; gan.connect(master);
      let paso = 0;
      intervalo = setInterval(() => {
        if (detenido) return;
        const t = ctx.currentTime + 0.05;
        if (paso % 8 === 0) { pad(gan, freq(['C3','A2','F2','G2'][(paso / 8) % 4 | 0]), t, 3.6, 0.045); }
        if (Math.random() < 0.8) nota(gan, freq(escala[(Math.random() * escala.length) | 0]), t, 2.2, 0.15);
        paso++;
      }, 450);
      fin = setTimeout(() => { if (!detenido) alTerminar && alTerminar(); }, 90000);
    },
    detener() {
      detenido = true; clearInterval(intervalo); clearTimeout(fin);
      if (gan) { try { gan.gain.setTargetAtTime(0, ctx.currentTime, 0.1); } catch (e) {} const g = gan; setTimeout(() => g.disconnect(), 800); gan = null; }
    }
  };
}


// ---------------------- ritmos originales de la app ----------------------
// Pequeña "banda" sintetizada: tambora, guacharaca, bajo y melodía.
// Las melodías son composiciones originales de la app.
function golpeTambora(dest, t, vol = 0.5) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.32);
}
let _ruidoBuf = null;
function guacharaca(dest, t, vol = 0.12, dur = 0.06) {
  if (!_ruidoBuf) { _ruidoBuf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate); const d = _ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(); s.buffer = _ruidoBuf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 5200; f.Q.value = 0.9;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.2); s.stop(t + dur + 0.02);
}
function bajo(dest, f, t, dur, vol = 0.22) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}
function gaita(dest, f, t, dur, vol = 0.12) {      // flauta con vibrato
  const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
  o.type = 'sine'; o.frequency.value = f; lfo.frequency.value = 5.5; lg.gain.value = f * 0.012;
  lfo.connect(lg); lg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.04); g.gain.setValueAtTime(vol, t + dur * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
}
function acordeon(dest, f, t, dur, vol = 0.07) {   // dos sierras desafinadas con filtro
  const g = ctx.createGain(), fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 2200;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.03); g.gain.setValueAtTime(vol, t + dur * 0.85); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  [-6, 6].forEach(c => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; o.connect(fl); o.start(t); o.stop(t + dur + 0.05); });
  fl.connect(g); g.connect(dest);
}
const VOCES = { gaita, acordeon, celesta: (d, f, t, dur) => nota(d, f, t, Math.max(0.8, dur * 1.5), 0.2) };

function crearRitmo(c) {
  let detenido = true, intervalo = null, gan = null, fin = null;
  const corchea = 60 / c.bpm / 2;               // duración de una corchea
  const totalMel = c.mel.reduce((a, n) => a + n[1], 0);
  return {
    duracion: c.duracion || 100,
    iniciar(alTerminar) {
      desbloquearAudio(); detenido = false;
      gan = ctx.createGain(); gan.gain.value = 0.9; gan.connect(master);
      let paso = 0, proximo = ctx.currentTime + 0.1, iMel = 0, pasoMel = 0;
      intervalo = setInterval(() => {
        while (!detenido && proximo < ctx.currentTime + 0.25) {
          const enCompas = paso % 8, compas = Math.floor(paso / 8);
          if (c.tambora[enCompas] === 'x') golpeTambora(gan, proximo, 0.45);
          if (c.tambora[enCompas] === 'o') golpeTambora(gan, proximo, 0.22);
          if (c.guacharaca[enCompas] === 'x') guacharaca(gan, proximo, 0.13);
          if (c.guacharaca[enCompas] === '-') guacharaca(gan, proximo, 0.08, 0.12);
          const b = c.bajos[compas % c.bajos.length];
          if (c.patronBajo[enCompas] !== '.') bajo(gan, freq(b) * (c.patronBajo[enCompas] === '5' ? 1.5 : 1), proximo, corchea * 1.8);
          // melodía
          {
            if (pasoMel === 0) {
              const [n, d] = c.mel[iMel % c.mel.length];
              if (n !== '-') VOCES[c.voz](gan, freq(n), proximo, d * corchea * 0.95);
              pasoMel = d; iMel++;
            }
            pasoMel--;
          }
          paso++; proximo += corchea;
        }
      }, 60);
      fin = setTimeout(() => { if (!detenido) alTerminar && alTerminar(); }, (c.duracion || 100) * 1000);
    },
    detener() {
      detenido = true; clearInterval(intervalo); clearTimeout(fin);
      if (gan) { try { gan.gain.setTargetAtTime(0, ctx.currentTime, 0.08); } catch (e) {} const g = gan; setTimeout(() => g.disconnect(), 700); gan = null; }
    }
  };
}

// Duraciones en corcheas. '-' = silencio.
const CUMBIA_ARBOLITO = {
  bpm: 96, voz: 'gaita', duracion: 110,
  tambora:    'x..ox..o', guacharaca: 'x-xxx-xx', patronBajo: 'x...5...',
  bajos: ['A2', 'A2', 'G2', 'G2', 'F2', 'F2', 'E2', 'E2'],
  mel: [['A4',2],['C5',1],['E5',1],['D5',2],['C5',2], ['B4',1],['C5',1],['D5',2],['E5',4],
        ['G4',2],['B4',1],['D5',1],['C5',2],['B4',2], ['A4',1],['B4',1],['C5',2],['B4',4],
        ['F4',2],['A4',1],['C5',1],['E5',2],['D5',2], ['C5',1],['D5',1],['E5',2],['A5',4],
        ['G5',2],['F5',1],['E5',1],['D5',2],['B4',2], ['E5',2],['D5',1],['B4',1],['A4',4]]
};
const PARRANDA_MONITO = {
  bpm: 124, voz: 'acordeon', duracion: 100,
  tambora:    'x...x...', guacharaca: 'x.x-x.x-', patronBajo: 'x.5.x.5.',
  bajos: ['D3', 'D3', 'A2', 'A2', 'G2', 'A2', 'D3', 'D3'],
  mel: [['F#5',1],['F#5',1],['E5',1],['D5',1],['E5',2],['F#5',2], ['A5',2],['G5',1],['F#5',1],['E5',4],
        ['E5',1],['E5',1],['D5',1],['C#5',1],['D5',2],['E5',2], ['G5',2],['F#5',1],['E5',1],['D5',4],
        ['F#5',1],['G5',1],['A5',2],['B5',1],['A5',1],['G5',2], ['F#5',1],['E5',1],['D5',2],['E5',4],
        ['A4',1],['B4',1],['C#5',1],['D5',1],['E5',2],['C#5',2], ['D5',4],['-',4]]
};
const FIESTA_GRADO = {
  bpm: 132, voz: 'celesta', duracion: 95,
  tambora:    'x...x.o.', guacharaca: '..x...x.', patronBajo: 'x..5x..5',
  bajos: ['C3', 'C3', 'F2', 'G2', 'A2', 'F2', 'G2', 'C3'],
  mel: [['C5',1],['E5',1],['G5',2],['E5',1],['G5',1],['C6',2], ['C6',2],['B5',1],['A5',1],['G5',4],
        ['A5',1],['G5',1],['F5',2],['A5',2],['C6',2], ['B5',2],['G5',2],['D5',2],['G5',2],
        ['A5',1],['G5',1],['E5',2],['C5',2],['E5',2], ['F5',2],['A5',2],['C6',2],['A5',2],
        ['G5',1],['A5',1],['G5',1],['F5',1],['E5',2],['D5',2], ['C5',4],['-',4]]
};

// ---------------------- reproductor (Emisora de Diciembre) ----------------------
const PISTAS_BASE = [
  { id: 'suave2', titulo: 'Invierno suavecito', artista: 'Wintery Loop · dominio público', cat: 'instrumental', tipo: 'archivo', src: 'music/suave2.ogg', repetir: 3 },
  { id: 'suave1', titulo: 'Jingle Bells (versión calma)', artista: 'Kevin MacLeod · incompetech.com', cat: 'instrumental', tipo: 'archivo', src: 'music/suave1.ogg' },
  { id: 'traicionera', titulo: 'Traicionera', artista: 'Pastor López', cat: 'pastor', tipo: 'archivo', src: 'music/traicionera.ogg' },
  { id: 'hijoausente', titulo: 'El hijo ausente', artista: 'Pastor López', cat: 'pastor', tipo: 'archivo', src: 'music/hijo_ausente.ogg' },
  { id: 'cumbiaarbolito', titulo: 'Cumbia del arbolito', artista: 'Banda de la app (original)', cat: 'cumbia', tipo: 'synth', crear: () => crearRitmo(CUMBIA_ARBOLITO) },
  { id: 'parrandamonito', titulo: 'La parranda del Monito', artista: 'Banda de la app (original)', cat: 'parrandera', tipo: 'synth', crear: () => crearRitmo(PARRANDA_MONITO) },
  { id: 'noche', titulo: 'Noche de paz', artista: 'Cajita musical de la app', cat: 'navidena', tipo: 'synth', crear: () => crearSecuencia(NOCHE_DE_PAZ) },
  { id: 'jingle', titulo: 'Jingle Bells', artista: 'Campanitas de la app', cat: 'navidena', tipo: 'synth', crear: () => crearSecuencia(JINGLE_BELLS) },
  { id: 'campanitas', titulo: 'Campanitas del arbolito', artista: 'Composición de la app', cat: 'instrumental', tipo: 'synth', crear: crearCampanitas }
];
export const CATEGORIAS = [
  { id: 'todas', nombre: 'Todas', emoji: '📻' },
  { id: 'pastor', nombre: 'Pastor López', emoji: '🎺' },
  { id: 'cumbia', nombre: 'Cumbia', emoji: '🪘' },
  { id: 'parrandera', nombre: 'Parrandera', emoji: '🪗' },
  { id: 'navidena', nombre: 'Navideña', emoji: '🎄' },
  { id: 'instrumental', nombre: 'Instrumental', emoji: '🎻' }
];

/** Música de fondo para una experiencia especial (no cambia la emisora). */
export function musicaEspecial(tipo) {
  const c = { alegre: () => crearRitmo(FIESTA_GRADO), velitas: crearCampanitas, cumbia: () => crearRitmo(CUMBIA_ARBOLITO), parranda: () => crearRitmo(PARRANDA_MONITO) }[tipo];
  if (!c || !desbloquearAudio()) return { detener() {} };
  const s = c(); let vivo = true;
  const otra = () => { if (vivo) s.iniciar(otra); };
  s.iniciar(otra);
  return { detener() { vivo = false; s.detener(); } };
}

const audio = new Audio();
audio.preload = 'auto';

export const reproductor = {
  pistas: [...PISTAS_BASE],
  indice: 0,
  sonando: false,
  _synth: null,
  _vueltas: 0,
  alCambiar: () => {},

  async cargarPropias() {
    const propias = await archivos.listar('canciones');
    this.pistas = [...PISTAS_BASE, ...propias.map(c => ({
      id: 'propia-' + c.id, dbId: c.id, titulo: c.nombre.replace(/\.[^.]+$/, ''), artista: 'Agregada desde el celular',
      cat: c.cat || estado().catCanciones[c.id] || 'todas', tipo: 'archivo', src: URL.createObjectURL(c.blob), propia: true
    }))];
    const u = estado().musica.ultimaId ? this.pistas.findIndex(p => p.id === estado().musica.ultimaId) : -1;
    this.indice = u >= 0 ? u : 0;
    this.alCambiar();
  },

  actual() { return this.pistas[this.indice]; },

  _parar() {
    audio.pause();
    if (this._synth) { this._synth.detener(); this._synth = null; }
  },

  reproducir(i = this.indice) {
    desbloquearAudio();
    this._parar();
    this.indice = (i + this.pistas.length) % this.pistas.length;
    this._vueltas = 0;
    const p = this.actual();
    estado().musica.ultima = this.indice; estado().musica.ultimaId = p.id; guardar();
    if (p.tipo === 'archivo') {
      audio.src = p.src;
      audio.volume = estado().musica.volumen;
      audio.play().catch(() => {});
    } else {
      this._synth = p.crear();
      this._synth.iniciar(() => this.siguiente());
    }
    this.sonando = true;
    this.alCambiar();
  },

  pausar() { this._parar(); this.sonando = false; this.alCambiar(); },
  alternar() { this.sonando ? this.pausar() : this.reproducir(); },
  siguiente() { this.reproducir(this.indice + 1); },
  anterior() { this.reproducir(this.indice - 1); },

  volumen(v) {
    estado().musica.volumen = v; guardar();
    audio.volume = v;
    if (master) master.gain.value = v;
  },

  // Baja la música un momento (para la animación de la estrella)
  bajar(nivel = 0.25, ms = 9000) {
    const v = estado().musica.volumen;
    audio.volume = v * nivel; if (master) master.gain.value = v * nivel;
    setTimeout(() => { audio.volume = estado().musica.volumen; if (master) master.gain.value = estado().musica.volumen; }, ms);
  }
};

audio.addEventListener('ended', () => {
  const p = reproductor.actual();
  if (p.repetir && ++reproductor._vueltas < p.repetir) { audio.currentTime = 0; audio.play().catch(() => {}); }
  else reproductor.siguiente();
});
audio.addEventListener('error', () => { if (reproductor.sonando) setTimeout(() => reproductor.siguiente(), 400); });

// ---------------------- efectos ----------------------
function ruido(dur) {
  const b = ctx.createBuffer(1, Math.max(1, ctx.sampleRate * dur), ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = b; return s;
}

export const efectos = {
  campana(f = 880, vol = 0.5) {
    if (!desbloquearAudio()) return;
    const t = ctx.currentTime;
    [[1, 1, 3.5], [2.76, 0.45, 2], [5.4, 0.25, 1.2], [8.93, 0.12, 0.8], [0.5, 0.2, 3]].forEach(([k, a, d]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * k;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(a * vol, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + d + 0.1);
    });
  },
  cascabeles() {
    if (!desbloquearAudio()) return;
    for (let i = 0; i < 7; i++) {
      const t = ctx.currentTime + i * 0.07 + Math.random() * 0.03;
      const n = ruido(0.25); const hp = ctx.createBiquadFilter(); hp.type = 'bandpass';
      hp.frequency.value = 6000 + Math.random() * 3000; hp.Q.value = 6;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      n.connect(hp); hp.connect(g); g.connect(sfxGain); n.start(t);
    }
  },
  pop() {
    if (!desbloquearAudio()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1300, t + 0.08);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.2);
  },
  magia() {
    if (!desbloquearAudio()) return;
    ['C6','E6','G6','C7','E7'].forEach((n, i) => nota(sfxGain, freq(n), ctx.currentTime + i * 0.06, 1.2, 0.12));
  },
  boom(lejos = 1) {
    if (!desbloquearAudio()) return;
    const t = ctx.currentTime;
    const n = ruido(1.4); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600 / lejos;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7 / lejos, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
    n.connect(lp); lp.connect(g); g.connect(sfxGain); n.start(t);
    // chisporroteo
    const c = ruido(1); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 4000;
    const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.0001, t + 0.15); g2.gain.exponentialRampToValueAtTime(0.12, t + 0.3);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
    c.connect(hp); hp.connect(g2); g2.connect(sfxGain); c.start(t + 0.15);
  },
  silbido() {
    if (!desbloquearAudio()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(700, t); o.frequency.exponentialRampToValueAtTime(2400, t + 0.7);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
    o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + 0.8);
  },
  crepitar() {
    if (!desbloquearAudio()) return;
    const t = ctx.currentTime + Math.random() * 0.1;
    const n = ruido(0.05); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500 + Math.random() * 2500;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.25 * Math.random(), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    n.connect(bp); bp.connect(g); g.connect(sfxGain); n.start(t);
  },
  fanfarria() {
    if (!desbloquearAudio()) return;
    const t = ctx.currentTime;
    [['C5',0],['E5',.15],['G5',.3],['C6',.45],['G5',.75],['C6',.9],['E6',1.05],['G6',1.2],['C7',1.5]]
      .forEach(([n, d]) => nota(sfxGain, freq(n), t + d, 2.2, 0.2));
    ['C3','G3','C4','E4'].forEach(n => pad(sfxGain, freq(n), t + 1.5, 3, 0.07));
    setTimeout(() => this.cascabeles(), 1500);
  }
};
