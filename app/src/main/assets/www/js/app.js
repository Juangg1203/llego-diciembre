// ==========================================================
//  app.js — Une todo: escena 3D, fechas, momentos especiales,
//  emisora, correo, minijuegos, álbum y experiencias extra.
// ==========================================================
import { Escena } from './escena.js';
import { estadoTemporada, cuentaRegresiva, fijarFechaSimulada, hayFechaSimulada, msDesdeBogota, partesBogota, ahoraMs,
  MOMENTOS, inicioMomento, momentoAbierto, esHoy, faltaPara, esNocheDeVelitas } from './fecha.js';
import { estado, guardar, temporada, modoPrueba, marcarEscondido, restaurarPersonal, archivos, marcarMomento } from './estado.js';
import { MENSAJES_BOLAS, REGALOS, ESCONDIDOS, TOTAL_ESCONDIDOS, FRASES_MUNECO, CREDITOS, conNombre,
  TXT_NAVIDAD, TXT_ENERO, CUPONES, CARINO, DESEOS_NAVIDAD } from './textos.js';
import { reproductor, efectos, desbloquearAudio, CATEGORIAS, musicaEspecial } from './sonido.js';
import { abrirEsfera, abrirChimenea, abrirLuces, abrirCampanas } from './extras.js';
import { abrirVelitas, abrirGrado, abrirFuturo, abrirRegaloFisico, abrirDespedida } from './eventos.js';
import { abrirCiudad } from './ciudad.js';
import { abrirPozo } from './pozo.js';
import { abrirAlbum } from './album.js';
import { abrirRegalitos } from './regalitos.js';
import * as nube from './nube.js';
import { abrirConexion } from './conexion.js';
import { abrirDecorador, cerrarDecorador, decorando, alToque as alToqueDeco, cfgGuardada } from './decorar.js';
import { JUEGOS, abrirJuego, lineaMarcador, competencia, cuponesGanados } from './juegos.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const P = () => estado().personal;
const N = t => conNombre(t, P().nombre);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const parrafos = s => esc(s).split(/\n+/).filter(Boolean).map(p => `<p>${p}</p>`).join('');

let escena = null;
let iniciado = false;           // ¿ya tocó "Comenzar la fiesta"?
let est = estadoTemporada();
let secuenciaEnCurso = false;
let pausado = false;            // la escena principal no se dibuja mientras hay una experiencia abierta

// ======================= ESCENA 3D =======================
function crearEscena() {
  try {
    escena = new Escena($('#lienzo'), {
      calidad: estado().calidad,
      alBoom: (lejos) => efectos.boom(Math.max(1, lejos)),
      alDecir: (accion, cual) => {
        globoDe = cual === 2 ? 2 : 1;
        const lista = FRASES_MUNECO[accion]; if (!lista) return;
        decir(N(lista[(Math.random() * lista.length) | 0]));
        if (accion === 'reir') efectos.campana(1500, 0.15);
        if (accion === 'saltar' || accion === 'celebrar') efectos.pop();
        if (accion === 'lanzar') setTimeout(() => efectos.silbido(), 600);
      }
    });
  } catch (e) {
    console.error(e);
    avisar('Tu celular no pudo mostrar el 3D. El resto de la app funciona normal.');
  }
}

// Globito de diálogo sobre el muñeco
let globoHasta = 0, globoDe = 1;
function decir(texto) { const g = $('#globo'); g.textContent = texto; g.classList.add('ver'); globoHasta = performance.now() + 1900; }
function moverGlobo() {
  const g = $('#globo');
  if (performance.now() > globoHasta) { g.classList.remove('ver'); return; }
  if (!escena) return;
  const p = escena.aPantalla((globoDe === 2 ? escena.muneco2 : escena.muneco).posCabeza());
  const m = g.offsetWidth / 2 + 6; g.style.left = Math.max(m, Math.min(window.innerWidth - m, p.x)) + 'px'; g.style.top = Math.max(70, p.y) + 'px';
}

// ======================= BUCLE PRINCIPAL =======================
let anterior = performance.now(), saltar = false, proximaFugaz = 8, proximoFuego = 5, proximoTrineo = 25;
function diaEspecial() { return est.fase === 'enero' && est.partes.dia === 1 || [24, 25, 31].includes(est.diaDic); }
function bucle(ahora) {
  requestAnimationFrame(bucle);
  if (!escena || pausado) { anterior = ahora; return; }
  // modo ahorro: 30 cuadros por segundo
  if (estado().calidad === 'ahorro') { saltar = !saltar; if (saltar) return; }
  const dt = Math.min(0.05, (ahora - anterior) / 1000); anterior = ahora;
  const t = ahora / 1000;
  proximaFugaz -= dt;
  if (proximaFugaz <= 0) { escena.fugaces.lanzar(); proximaFugaz = 10 + Math.random() * 15; }
  if (escena.fiesta && iniciado && !secuenciaEnCurso) {
    proximoFuego -= dt;
    if (proximoFuego <= 0) { escena.fuegos.lanzar(); proximoFuego = 4 + Math.random() * 6; }
  }
  // Papá Noel pasa de vez en cuando (más seguido en los días especiales)
  if (iniciado && !secuenciaEnCurso && est.fase !== 'antes') {
    proximoTrineo -= dt;
    if (proximoTrineo <= 0) { if (escena.lanzarTrineo()) efectos.cascabeles(); proximoTrineo = diaEspecial() ? 50 + Math.random() * 30 : 150 + Math.random() * 90; }
  }
  escena.actualizar(dt, t);
  escena.render();
  moverGlobo();
}

// ======================= FECHAS Y PROGRESO =======================
function aplicarFecha(primeraVez = false) {
  const nuevo = estadoTemporada();
  const t = temporada(nuevo.temporada);
  const bolasAntes = primeraVez ? t.bolasVistas : est.bolas;
  const cambioTemporada = nuevo.temporada !== est.temporada;
  est = nuevo;

  if (escena) {
    // Las bolas que no se habían visto aparecen con animación (sin duplicados: el número sale de la fecha)
    const desde = Math.min(bolasAntes, est.bolas);
    escena.ponerBolas(est.bolas, (primeraVez || cambioTemporada) ? Math.min(t.bolasVistas, est.bolas) : desde,
      () => { efectos.campana(1100 + Math.random() * 600, 0.25); });
    escena.ponerBolas2(est.bolas, (primeraVez || cambioTemporada) ? Math.min(t.bolasVistas, est.bolas) : desde);
    if (!primeraVez && est.bolas > bolasAntes) avisar(`¡Apareció una bolita nueva! Ya van ${est.bolas} 🎄`);
    escena.ponerVelitas(esNocheDeVelitas(est));
  }
  if (est.bolas > t.bolasVistas) { t.bolasVistas = est.bolas; guardar(); }

  // Estrella
  if (escena) {
    if (est.estrella) {
      escena.fiesta = true;
      if (t.estrellaVista) { if (!escena.estrellaEncendida && !secuenciaEnCurso) escena.encenderEstrellaYa(); }
      else if (iniciado && !secuenciaEnCurso) lanzarSecuenciaEstrella();
    } else {
      escena.fiesta = false;
      escena.grupoEstrella.visible = false; escena.estrellaEncendida = false;
    }
  }
  $('#btnCarta').classList.toggle('oculto', !(est.estrella && iniciado && t.estrellaVista));
  actualizarChips();
  pintarInsignia();
}

function actualizarChips() {
  const cr = cuentaRegresiva();
  let dia;
  if (est.fase === 'diciembre') dia = `${est.diaDic} de diciembre · ${est.bolas} ${est.bolas === 1 ? 'bolita' : 'bolitas'}`;
  else if (est.fase === 'enero') dia = 'Temporada navideña · árbol completo';
  else dia = 'El árbol espera a diciembre';
  if (esNocheDeVelitas(est)) dia = '🕯️ Noche de Velitas';
  $('#chipDia').textContent = (hayFechaSimulada() ? '🧪 ' : '📅 ') + dia;
  $('#chipCuenta').textContent = cr.terminado ? cr.titulo : `⏳ ${cr.dias}d ${cr.horas}h ${cr.minutos}m ${cr.segundos}s`;
  const ci = $('#cuentaIntro');
  if (cr.terminado) ci.innerHTML = `<div class="tit">${cr.titulo}</div>`;
  else ci.innerHTML = `<div class="tit">${cr.titulo}</div>` + [['dias', 'días'], ['horas', 'horas'], ['minutos', 'min'], ['segundos', 'seg']]
    .map(([k, l]) => `<div><b>${cr[k]}</b><small>${l}</small></div>`).join('');
  ci.style.flexWrap = 'wrap';
}

// Cada segundo: cuenta regresiva, cambio de día y anuncios de momentos especiales
setInterval(() => {
  const nuevo = estadoTemporada();
  if (nuevo.bolas !== est.bolas || nuevo.estrella !== est.estrella || nuevo.temporada !== est.temporada || nuevo.diaDic !== est.diaDic ||
      nuevo.partes.mes !== est.partes.mes || esNocheDeVelitas(nuevo) !== esNocheDeVelitas(est)) aplicarFecha();
  else { est = nuevo; actualizarChips(); }
  revisarAnuncios();
}, 1000);

// ======================= MOMENTOS ESPECIALES =======================
const tempo = () => temporada(est.temporada);
function disponible(id) {
  if (!MOMENTOS.some(m => m.id === id)) return true;   // ciudad, pozo, álbum: siempre abiertos
  if (id === 'futuro' && momentoAbierto('grado', est)) return true;   // el botón del grado la abre desde el 18
  return momentoAbierto(id, est);
}
function noVistos() { return MOMENTOS.filter(m => disponible(m.id) && !tempo().momentos.vistos.includes(m.id)).length; }
function pintarInsignia() { const n = noVistos(), b = $('#insigniaCorreo'); b.textContent = n; b.classList.toggle('oculto', !n); }

/** El día del momento, se anuncia una sola vez con una invitación. */
function revisarAnuncios() {
  if (!iniciado || secuenciaEnCurso || pausado || $('#modal').classList.contains('abierto') || $('#cajaRegalo').classList.contains('abierto')) return;
  for (const m of MOMENTOS) {
    if (!esHoy(m.id, est) || tempo().momentos.anunciados.includes(m.id)) continue;
    if (m.id === 'regalo' && !tempo().estrellaVista) continue;   // el 24 primero va la estrella
    if (m.id === 'futuro' && tempo().momentos.vistos.includes('futuro')) { marcarMomento(est.temporada, 'anunciados', m.id); continue; }
    marcarMomento(est.temporada, 'anunciados', m.id);
    const textos = {
      velitas: '¡Hoy es la Noche de Velitas! Ven a encender tus velitas y pedir tus deseos.',
      grado: '¡Hoy es un día muy especial! Hay una celebración esperándote.',
      futuro: 'Llegó una carta para tu futuro. Ábrela con calma.',
      regalo: 'La caja del Monito ya se puede abrir. 🎁',
      navidad: '¡Feliz Navidad! Hoy el arbolito está completo.',
      despedida: 'Último día del año: cuenta regresiva, fuegos y las 12 uvas.',
      enero: '¡Feliz Año Nuevo! Te llegó una carta.'
    };
    efectos.cascabeles();
    abrirModal(`<div class="emoji">${m.emoji}</div><h2>${esc(m.titulo)}</h2><p>${esc(textos[m.id])}</p>
      <div class="botones"><button class="btn-oro" id="mEntrar">¡Entrar!</button><button class="btn-sec" id="mLuego">Más tarde (queda en el Correo)</button></div>`, 'feliz');
    $('#mEntrar').onclick = () => { cerrarModal(); abrirMomento(m.id); };
    $('#mLuego').onclick = cerrarModal;
    return;
  }
}

function contextoEvento(id) {
  return {
    nombre: P().nombre, N, efectos, avisar, tempo: tempo(), guardar, est,
    ahora: ahoraMs, inicio: x => inicioMomento(x, est.temporada),
    desbloqueado: disponible(id),
    musica: tipo => musicaConPausa(tipo),
    abrirOtro: otro => { cerrarExp(); setTimeout(() => abrirMomento(otro), 80); },
    marcar: () => { marcarMomento(est.temporada, 'vistos', id); pintarInsignia(); },
    cerrar: () => cerrarExp()
  };
}
/** Música de una experiencia: pausa la emisora y la retoma al salir. */
function musicaConPausa(tipo) {
  const estabaSonando = reproductor.sonando;
  if (estabaSonando) reproductor.pausar();
  const m = musicaEspecial(tipo);
  return { detener() { m.detener(); if (estabaSonando) reproductor.reproducir(); } };
}

function abrirMomento(id) {
  const m = MOMENTOS.find(x => x.id === id);
  if (!disponible(id)) {
    const f = faltaPara(inicioMomento(id, est.temporada));
    abrirModal(`<div class="emoji">🔒</div><h2>${esc(m.titulo)}</h2><p>Esta sorpresa se abre el <b>${m.fecha}</b>.</p>
      <p class="frase">${est.fase === 'antes' ? 'Llega con la temporada navideña.' : `Faltan ${f.dias} días, ${f.horas} horas y ${f.minutos} minutos.`}</p>`);
    if (id === 'regalo') { $('#modalContenido').insertAdjacentHTML('beforeend', '<div class="botones"><button class="btn-oro" id="mMirarCaja">🎁 Mirar la caja</button></div>'); $('#mMirarCaja').onclick = () => { cerrarModal(); abrirExp('regalo'); }; }
    return;
  }
  marcarMomento(est.temporada, 'vistos', id); pintarInsignia();
  if (id === 'navidad') return celebrarNavidad();
  if (id === 'enero') return cartaEnero();
  abrirExp(id);
}

function celebrarNavidad() {
  cerrarPaneles();
  if (escena) {
    escena.confeti.lluvia(260); escena.muneco.hacer('celebrar');
    for (let i = 0; i < 8; i++) setTimeout(() => escena && escena.fuegos.lanzar(), i * 420);
    escena.lanzarTrineo();
  }
  efectos.fanfarria();
  setTimeout(() => {
    abrirModal(`<div class="emoji">🎄</div><h2>${esc(N(TXT_NAVIDAD.titulo))}</h2><p>${esc(N(TXT_NAVIDAD.mensaje))}</p>
      <div class="botones"><button class="btn-oro" id="mCarta24">💌 Volver a leer mi carta</button><button class="btn-sec" id="mRegalo24">🎁 El regalo del Monito</button></div>`, 'feliz');
    $('#mCarta24').onclick = () => mostrarCarta();
    $('#mRegalo24').onclick = () => { cerrarModal(); abrirMomento('regalo'); };
  }, 1600);
}
function cartaEnero() {
  efectos.campana(1046, 0.3); if (escena) { escena.confeti.lluvia(200); for (let i = 0; i < 5; i++) setTimeout(() => escena && escena.fuegos.lanzar(), i * 500); }
  abrirModal(`<div class="carta">${parrafos(N(TXT_ENERO.carta))}<p class="firma">${esc(TXT_ENERO.firma)}</p></div>`);
}

// ======================= LA ESTRELLA DEL 24 =======================
async function lanzarSecuenciaEstrella() {
  if (!escena || secuenciaEnCurso) return;
  secuenciaEnCurso = true;
  cerrarPaneles(); if ($('#exp').classList.contains('abierto')) cerrarExp();
  escena.centrarCamara();
  const oscuro = $('#oscuro');
  reproductor.bajar(0.2, 11000);
  await escena.secuenciaEstrella(paso => {
    if (paso === 'oscurecer') { oscuro.style.opacity = 0.85; }
    if (paso === 'luces') { oscuro.style.opacity = 0.35; efectos.cascabeles(); }
    if (paso === 'estrella') { efectos.magia(); }
    if (paso === 'explosion') { oscuro.style.opacity = 0; efectos.fanfarria(); efectos.boom(1); escena.muneco.hacer('bailar'); }
  });
  tempo().estrellaVista = true; guardar();
  secuenciaEnCurso = false;
  escena.fiesta = true;
  setTimeout(() => escena && escena.lanzarTrineo(), 2500);
  $('#btnCarta').classList.remove('oculto');
  marcarMomento(est.temporada, 'anunciados', 'regalo');
  abrirModal(`<div class="emoji">⭐</div><h2>¡FELIZ NAVIDAD!</h2><p>${esc(N('{nombre}'))}, la estrella se encendió para ti.</p>
    <p>Esta noche el arbolito está completo de cariño… y hay una caja que por fin se puede abrir.</p>
    <div class="botones"><button class="btn-oro" id="mLeerCarta">💌 Leer mi carta especial</button><button class="btn-oro" id="mAbrirRegalo">🎁 Abrir el regalo del Monito</button></div>`, 'feliz');
  $('#mLeerCarta').onclick = () => mostrarCarta();
  $('#mAbrirRegalo').onclick = () => { cerrarModal(); abrirMomento('regalo'); };
  escena.confeti.lluvia(220);
}

// ======================= TOQUES EN LA ESCENA =======================
// Un dedo: girar (horizontal) e inclinar (vertical). Dos dedos: acercar/alejar. Rueda del mouse: acercar.
function configurarToques() {
  const lienzo = $('#lienzo');
  const punteros = new Map();
  let inicio = null, distPellizco = 0;
  lienzo.addEventListener('pointerdown', e => {
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.size === 1) inicio = { x: e.clientX, y: e.clientY, t: performance.now() };
    else { inicio = null; const [a, b] = [...punteros.values()]; distPellizco = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  lienzo.addEventListener('pointermove', e => {
    const p = punteros.get(e.pointerId); if (!p || !escena) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (punteros.size >= 2) {
      const [a, b] = [...punteros.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (distPellizco > 0 && d > 0) escena.acercar(distPellizco / d);
      distPellizco = d; return;
    }
    escena.girar(dx); escena.inclinar(dy);
  });
  const soltar = e => {
    punteros.delete(e.pointerId); if (punteros.size < 2) distPellizco = 0;
    const fue = inicio; inicio = null;
    if (!fue || !escena || e.type === 'pointercancel') return;
    const mov = Math.hypot(e.clientX - fue.x, e.clientY - fue.y), dur = performance.now() - fue.t;
    if (mov > 12 || dur > 600 || !iniciado) return;
    if (decorando() && alToqueDeco(e.clientX, e.clientY)) return;
    const r = escena.tocar(e.clientX, e.clientY);
    if (!r) return;
    if (r.tipo === 'muneco') { (r.cual === 2 ? escena.muneco2 : escena.muneco).accionAleatoria(); }
    else if (r.tipo === 'bola') {
      escena.sacudirBola(r.k); efectos.campana(900 + r.k * 30, 0.4);
      abrirModal(`<div class="emoji">🎄</div><h2>Bolita del ${r.k + 1} de diciembre</h2><p>${esc(N(MENSAJES_BOLAS[r.k]))}</p>`);
    }
    else if (r.tipo === 'estrella') {
      efectos.magia(); escena.fuegos.explotar(escena.grupoEstrella.position.clone(), [0xffd700, 0xffffff], 120, 3.5, 1, 0.14);
      decir(N('¡Feliz Navidad, {nombre}!'));
    }
    else if (r.tipo === 'regalo') { abrirRegaloArbol(); }
    else if (r.tipo === 'escondido') encontrarEscondido(r.id);
    else if (r.tipo === 'trineo') {
      efectos.cascabeles(); efectos.campana(392, 0.4);
      escena.fuegos.explotar(r.pos, [0xffd700, 0xffffff, 0xd62839], 90, 2.5, 1.5, 0.14);
      avisar(N('¡Jo, jo, jo! ¡Feliz Navidad, {nombre}! 🎅'));
    }
  };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);
  lienzo.addEventListener('wheel', e => { e.preventDefault(); escena && escena.acercar(e.deltaY > 0 ? 1.08 : 0.92); }, { passive: false });
}

// ======================= PANELES =======================
let panelAbierto = null;
function abrirPanel(nombre) {
  $$('#menu button').forEach(b => b.classList.toggle('activo', b.dataset.panel === nombre));
  $$('.panel').forEach(p => p.classList.remove('abierto'));
  panelAbierto = null;
  if (nombre === 'arbol') return;
  const p = $('#panel-' + nombre); if (!p) return;
  p.classList.add('abierto'); panelAbierto = nombre;
  if (nombre === 'emisora') pintarEmisora();
  if (nombre === 'correo') pintarCorreo();
  if (nombre === 'juegos') pintarJuegos();
  if (nombre === 'mas') pintarMas();
}
function cerrarPaneles() { abrirPanel('arbol'); }

// ======================= REGALOS DEBAJO DEL ÁRBOL =======================
// Al tocar un regalo: se abre una caja 3D con una frase bonita y, si hay, una foto sorpresa.
let ultimaFrase = -1;
async function abrirRegaloArbol() {
  const modal = $('#cajaRegalo'), caja = $('#caja3d');
  if (modal.classList.contains('abierto')) return;
  caja.className = 'caja' + (est.estrella ? ' especial' : '');
  modal.classList.remove('brillando'); modal.classList.add('abierto');
  modal.querySelector('.toca').style.visibility = 'visible';
  efectos.cascabeles();
  modal.onclick = async () => {
    modal.onclick = null; modal.querySelector('.toca').style.visibility = 'hidden';
    caja.classList.add('agitando'); efectos.pop();
    await espera(900);
    caja.classList.remove('agitando'); caja.classList.add('abierta'); modal.classList.add('brillando');
    efectos.magia(); if (escena) escena.confeti.lanzar(undefined, 60, 4);
    await espera(1300);
    modal.classList.remove('abierto');
    // el regalito puede traer una frase bonita o uno de los mensajes de cariño
    const pool = REGALOS.length + CARINO.length;
    let i; do { i = (Math.random() * pool) | 0; } while (i === ultimaFrase && pool > 1);
    ultimaFrase = i;
    const esCarino = i >= REGALOS.length, car = esCarino ? CARINO[i - REGALOS.length] : null;
    const fotos = await archivos.listar('fotos');
    let fotoHtml = '';
    if (fotos.length) { const f = fotos[(Math.random() * fotos.length) | 0]; fotoHtml = `<img class="foto" src="${URL.createObjectURL(f.blob)}" alt="Recuerdo">${f.mensaje ? `<p class="frase">${esc(f.mensaje)}</p>` : ''}`; }
    abrirModal(`<div class="emoji">${esCarino ? '💛' : '🎁'}</div><h2>${esCarino ? esc(car.titulo) : '¡Un regalito para ti!'}</h2>${fotoHtml}<p class="frase">${esCarino ? esc(N(car.texto)) : '“' + esc(N(REGALOS[i].frase)) + '”'}</p>`);
  };
}
const espera = ms => new Promise(r => setTimeout(r, ms));

// ======================= CARTA DEL 24 =======================
function mostrarCarta() {
  if (!est.estrella) { abrirModal(`<div class="emoji">🔒</div><h2>Carta del 24</h2><p>Esta carta se abre el 24 de diciembre, cuando se encienda la estrella.</p>`); return; }
  efectos.campana(1046, 0.3);
  abrirModal(`<div class="carta">${parrafos(N(P().carta))}<p class="firma">Con cariño,<br>${esc(P().firmaCarta || P().firma)}</p></div>`);
}

// ======================= MODAL Y AVISOS =======================
function abrirModal(html, clase = '') {
  const m = $('#modal'); $('#modalContenido').innerHTML = html;
  m.querySelector('.tarjeta').className = 'tarjeta ' + clase;
  m.querySelector('.tarjeta').scrollTop = 0;
  m.classList.add('abierto');
}
function cerrarModal() { $('#modal').classList.remove('abierto'); }
let toastTimer = null;
function avisar(texto) { const t = $('#toast'); t.textContent = texto; t.className = 'ver'; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.className = '', 2800); }

// ======================= EMISORA =======================
let categoria = 'todas';
function pintarEmisora() {
  const p = reproductor.actual();
  $('#tituloCancion').textContent = p ? p.titulo : '—';
  $('#artistaCancion').textContent = p ? p.artista : '';
  $('#btnPlay').textContent = reproductor.sonando ? '⏸' : '▶';
  $('#ecualizador').classList.toggle('on', reproductor.sonando);
  $('#volumen').value = estado().musica.volumen;
  $('#catsEmisora').innerHTML = CATEGORIAS.map(c => `<button data-cat="${c.id}" class="${c.id === categoria ? 'activo' : ''}">${c.emoji} ${c.nombre}</button>`).join('');
  $$('#catsEmisora button').forEach(b => b.onclick = () => { categoria = b.dataset.cat; efectos.pop(); pintarEmisora(); });
  const nomCat = CATEGORIAS.find(c => c.id === categoria);
  $('#catAgregar').textContent = categoria === 'todas' ? '' : `(a ${nomCat.nombre})`;
  const ul = $('#listaCanciones'); ul.innerHTML = '';
  const visibles = reproductor.pistas.map((s, i) => [s, i]).filter(([s]) => categoria === 'todas' || s.cat === categoria);
  if (!visibles.length) ul.innerHTML = `<li class="vacia">Todavía no hay canciones aquí. Agrega las tuyas con el botón de abajo 🎶</li>`;
  visibles.forEach(([s, i]) => {
    const li = document.createElement('li'); if (i === reproductor.indice) li.className = 'actual';
    const cat = CATEGORIAS.find(c => c.id === s.cat);
    li.innerHTML = `<span>${i === reproductor.indice && reproductor.sonando ? '🔊' : (cat ? cat.emoji : '🎵')}</span><div><b>${esc(s.titulo)}</b><small>${esc(s.artista)}</small></div>`;
    li.onclick = () => { reproductor.reproducir(i); estado().musica.encendida = true; guardar(); pintarSonido(); };
    if (s.propia) {
      const q = document.createElement('button'); q.className = 'quitar'; q.textContent = '✕';
      q.onclick = async ev => { ev.stopPropagation(); if (reproductor.indice === i) reproductor.pausar(); await archivos.borrar('canciones', s.dbId); await reproductor.cargarPropias(); };
      li.appendChild(q);
    }
    ul.appendChild(li);
  });
}
function pintarSonido() { $('#btnSonido').textContent = reproductor.sonando ? '🔊' : '🔇'; }
function configurarEmisora() {
  reproductor.alCambiar = () => { if (panelAbierto === 'emisora') pintarEmisora(); pintarSonido(); };
  $('#btnPlay').onclick = () => { reproductor.alternar(); estado().musica.encendida = reproductor.sonando; guardar(); };
  $('#btnSiguiente').onclick = () => reproductor.siguiente();
  $('#btnAnterior').onclick = () => reproductor.anterior();
  $('#volumen').oninput = e => reproductor.volumen(parseFloat(e.target.value));
  $$('.efectos button').forEach(b => b.onclick = () => {
    const f = b.dataset.efecto;
    if (f === 'campana') efectos.campana(784, 0.6);
    if (f === 'cascabeles') efectos.cascabeles();
    if (f === 'campanitas') efectos.magia();
  });
  $('#antena').onclick = () => encontrarEscondido('emisora');
  $('#inputCanciones').onchange = async e => {
    const lista = [...e.target.files]; if (!lista.length) return;
    const cat = categoria === 'todas' ? 'todas' : categoria;
    for (const f of lista) await archivos.agregar('canciones', { nombre: f.name, blob: f, cat });
    e.target.value = '';
    await reproductor.cargarPropias();
    avisar(`Se agregaron ${lista.length} ${lista.length === 1 ? 'canción' : 'canciones'} 🎶`);
  };
  $('#btnSonido').onclick = () => { desbloquearAudio(); reproductor.alternar(); estado().musica.encendida = reproductor.sonando; guardar(); pintarSonido(); avisar(reproductor.sonando ? 'Música encendida 🎶' : 'Música apagada 🔇'); };
}

// ======================= CORREO DE NAVIDAD =======================
function pintarNombre() { $$('.nombre').forEach(e => e.textContent = P().nombre); }
function sobre(icono, titulo, sub, bloqueado, nuevo) {
  return `<button class="sobre-item ${bloqueado ? 'bloqueado' : ''} ${nuevo ? 'nuevo' : ''}"><i>${bloqueado ? '🔒' : icono}</i><div><b>${esc(titulo)}</b><small>${esc(sub)}</small></div></button>`;
}
function pintarCorreo() {
  pintarNombre();
  $('#txtBienvenida').textContent = N(P().bienvenida);
  $('#txtDedicatoria').textContent = N(P().dedicatoria);
  // El editor deja ver la carta del 24 antes de tiempo: solo el celular del Monito puede abrirlo.
  $('#btnEditar').parentElement.classList.toggle('oculto', nube.yo() !== 'monito');
  mostrarVistaCorreo('vista');
  const vistos = tempo().momentos.vistos;
  // momentos especiales
  const lm = $('#listaMomentos');
  lm.innerHTML = MOMENTOS.map(m => {
    const ok = disponible(m.id), nuevo = ok && !vistos.includes(m.id);
    return `<button class="momento ${ok ? '' : 'bloqueado'} ${nuevo ? 'nuevo' : ''} m-${m.id}" data-m="${m.id}"><i>${ok ? m.emoji : '🔒'}</i><b>${esc(m.titulo)}</b><small>${m.fecha}</small></button>`;
  }).join('');
  $$('#listaMomentos .momento').forEach(b => b.onclick = () => { efectos.pop(); abrirMomento(b.dataset.m); });
  // cartas
  const cartas = [
    { t: 'Carta del 24 de diciembre', s: 'De parte del Monito', ok: est.estrella, f: mostrarCarta },
    { t: 'Carta para tu futuro', s: '19 de diciembre', ok: disponible('futuro'), f: () => abrirMomento('futuro') },
    { t: 'Carta de Año Nuevo', s: '1 de enero', ok: disponible('enero'), f: () => abrirMomento('enero') }
  ];
  $('#listaCartas').innerHTML = cartas.map(c => sobre('💌', c.t, c.ok ? c.s : 'Se abre el ' + c.s.replace('De parte del Monito', '24 de diciembre'), !c.ok)).join('');
  $$('#listaCartas .sobre-item').forEach((b, i) => b.onclick = () => cartas[i].ok ? cartas[i].f() : abrirModal(`<div class="emoji">🔒</div><h2>${esc(cartas[i].t)}</h2><p>Todavía no se puede abrir. ¡Paciencia! 💛</p>`));
  // mensajes diarios (hasta hoy)
  const hasta = est.fase === 'enero' ? 24 : est.fase === 'diciembre' ? Math.min(est.diaDic, 24) : 0;
  const ld = $('#listaDiarios');
  if (!hasta) ld.innerHTML = '<p class="nota">El primer mensaje llega el 1 de diciembre.</p>';
  else {
    ld.innerHTML = Array.from({ length: hasta }, (_, k) => hasta - 1 - k).map(k => sobre('📅', REGALOS[k].titulo, `${k + 1} de diciembre`, false, k === hasta - 1 && est.fase === 'diciembre')).join('') +
      (hasta < 24 ? '<p class="nota">Mañana llega otro mensaje ✉️</p>' : '');
    $$('#listaDiarios .sobre-item').forEach(b => {
      const k = hasta - 1 - [...ld.querySelectorAll('.sobre-item')].indexOf(b);
      b.onclick = () => { efectos.campana(988, 0.25); abrirModal(`<div class="emoji">📅</div><h2>${esc(REGALOS[k].titulo)}</h2><p>${esc(N(REGALOS[k].mensaje))}</p><p class="frase">“${esc(N(REGALOS[k].frase))}”</p>`); };
    });
  }
  // cariño
  $('#listaCarino').innerHTML = CARINO.map(c => sobre('💛', c.titulo, 'Ábrelo cuando quieras', false)).join('');
  $$('#listaCarino .sobre-item').forEach((b, i) => b.onclick = () => { efectos.campana(880, 0.25); abrirModal(`<div class="emoji">💛</div><h2>${esc(CARINO[i].titulo)}</h2><p>${esc(N(CARINO[i].texto))}</p>`); });
  const gan = cuponesGanados();
  $('#bloqueCupones').classList.remove('oculto');
  $('#tituloCupones').textContent = `🎟️ Mis cupones (${gan.filter(Boolean).length} de ${CUPONES.length})`;
  $('#listaCupones').innerHTML = htmlCupones();
  $('#listaDeseos').innerHTML = DESEOS_NAVIDAD.map(d => `<li>🎄 ${esc(N(d))}</li>`).join('');
}
function mostrarVistaCorreo(v) {
  $('#vistaCorreo').classList.toggle('oculto', v !== 'vista');
  $('#formEditar').classList.toggle('oculto', v !== 'editar');
}
function configurarCorreo() {
  const form = $('#formEditar');
  $('#btnEditar').onclick = () => {
    ['nombre', 'firma', 'bienvenida', 'dedicatoria', 'carta'].forEach(k => form.elements[k].value = P()[k]);
    mostrarVistaCorreo('editar');
  };
  $('#btnCancelarEdicion').onclick = () => mostrarVistaCorreo('vista');
  $('#btnRestaurar').onclick = () => { restaurarPersonal(); pintarCorreo(); avisar('Se restauraron los mensajes originales'); };
  form.onsubmit = e => {
    e.preventDefault();
    ['nombre', 'firma', 'bienvenida', 'dedicatoria', 'carta'].forEach(k => { const v = form.elements[k].value.trim(); if (v) P()[k] = v; });
    guardar(); pintarCorreo(); avisar('¡Mensajes guardados! 💌');
  };
  $('#btnCarta').onclick = () => mostrarCarta();
}

// ======================= MINIJUEGOS =======================
function pintarJuegos() {
  const comp = competencia(), yo = nube.yo();
  const hayRival = nube.conectado() || comp.alejita + comp.monito > 0;
  $('#listaJuegos').innerHTML = (hayRival ? `<div class="competencia">🏆 Competencia: <span>🌸 Alejita ${comp.alejita}</span> · <span>🐵 Monito ${comp.monito}</span> <small>juegos ganando</small></div>` : '') + JUEGOS.map(j => {
    const r = estado().juegos[j.id] || 0, e = j.metas.filter(m => r >= m).length;
    return `<button data-juego="${j.id}"><i>${j.emoji}</i>${j.nombre}<small>${'⭐'.repeat(e)}${'☆'.repeat(3 - e)} · tu récord ${r}</small><small class="marc">${lineaMarcador(j.id)}</small></button>`;
  }).join('');
  $$('#listaJuegos button').forEach(b => b.onclick = () => abrirExp('juego:' + b.dataset.juego));
}

// ======================= MÁS =======================
function pintarMas() {
  $('#contEscondidos').textContent = `${estado().escondidos.length}/${TOTAL_ESCONDIDOS}`;
  $('#txtCalidad').textContent = estado().calidad === 'alta' ? 'Alta' : 'Ahorro';
  $('#txtRegalitos').textContent = `${estado().regalitos.length}/30`;
  $('#txtConexion').textContent = nube.conectado() ? '✓' : '';
}

// ======================= EXPERIENCIAS A PANTALLA COMPLETA =======================
let limpiarExp = null;
function abrirExp(tipo) {
  if (limpiarExp) cerrarExp();
  cerrarPaneles(); cerrarModal();
  const cont = $('#expContenido'); cont.innerHTML = '';
  $('#exp').className = 'exp abierto exp-' + tipo.replace(':', '-');
  pausado = true;
  const op = { nombre: P().nombre, firma: P().firma, alEscondido: encontrarEscondido, avisar };
  try {
    if (tipo.startsWith('juego:')) limpiarExp = abrirJuego(tipo.slice(6), cont, { efectos, avisar, cerrar: () => { cerrarExp(); abrirPanel('juegos'); } });
    else if (tipo === 'chimenea') { const mus = musicaConPausa('velitas'); const l = abrirChimenea(cont, op); limpiarExp = () => { l(); mus.detener(); }; }
    else if (['esfera', 'luces', 'campanas'].includes(tipo)) limpiarExp = { esfera: abrirEsfera, luces: abrirLuces, campanas: abrirCampanas }[tipo](cont, op);
    else if (tipo === 'ciudad') limpiarExp = abrirCiudad(cont, contextoEvento(tipo));
    else if (tipo === 'pozo') limpiarExp = abrirPozo(cont, contextoEvento(tipo));
    else if (tipo === 'album') limpiarExp = abrirAlbum(cont, contextoEvento(tipo));
    else if (tipo === 'regalitos') limpiarExp = abrirRegalitos(cont, contextoEvento(tipo));
    else {
      const f = { velitas: abrirVelitas, grado: abrirGrado, futuro: abrirFuturo, regalo: abrirRegaloFisico, despedida: abrirDespedida }[tipo];
      if (f) limpiarExp = f(cont, contextoEvento(tipo));
    }
  } catch (e) {
    console.error(e);
    cerrarExp(); avisar('No se pudo abrir esta experiencia en este celular.');
  }
}
function cerrarExp() {
  if (limpiarExp) { try { limpiarExp(); } catch (e) { console.error(e); } }
  limpiarExp = null; $('#exp').className = 'exp'; $('#expContenido').innerHTML = '';
  pausado = false; pintarInsignia();
}

function configurarMas() {
  $$('[data-exp]').forEach(b => b.onclick = () => abrirExp(b.dataset.exp));
  $$('[data-accion]').forEach(b => b.onclick = () => {
    const a = b.dataset.accion;
    if (a === 'trineo') { cerrarPaneles(); if (escena && escena.lanzarTrineo()) { efectos.cascabeles(); setTimeout(() => avisar('¡Mira el cielo! 🛷✨'), 600); } else avisar('Papá Noel ya va volando por el cielo 🛷'); }
    if (a === 'fuegos') { cerrarPaneles(); for (let i = 0; i < 6; i++) setTimeout(() => escena && escena.fuegos.lanzar(), i * 450); }
    if (a === 'fugaz') { cerrarPaneles(); if (escena) { escena.fugaces.lanzar(); setTimeout(() => escena.fugaces.lanzar(), 700); } efectos.magia(); setTimeout(() => avisar('¡Pide un deseo! 🌠'), 900); }
    if (a === 'confeti') { cerrarPaneles(); if (escena) { escena.confeti.lluvia(260); escena.muneco.hacer('celebrar'); } efectos.pop(); }
    if (a === 'nevada') { cerrarPaneles(); if (escena) { escena.nieve.intensidad = 3; setTimeout(() => escena.nieve.intensidad = 1, 8000); } efectos.cascabeles(); }
    if (a === 'escondidos') {
      const n = estado().escondidos.length;
      abrirModal(`<div class="emoji">🔎</div><h2>Regalos escondidos</h2><p>Has encontrado <b>${n} de ${TOTAL_ESCONDIDOS}</b>.</p>
        <p class="frase">Pistas: busca detrás del árbol (gíralo con el dedo), dentro de la esfera de nieve, en las medias de la chimenea, entre las luces y en la antena de la emisora.</p>`);
    }
    if (a === 'conexion') { abrirConexion(pintarMas, avisar); }
    if (a === 'decorar') { cerrarPaneles(); if (escena) abrirDecorador(escena, avisar, efectos); else avisar('Tu celular no pudo mostrar el 3D.'); }
    if (a === 'calidad') {
      estado().calidad = estado().calidad === 'alta' ? 'ahorro' : 'alta'; guardar();
      if (escena) escena.cambiarCalidad(estado().calidad);
      pintarMas(); avisar(estado().calidad === 'alta' ? 'Calidad alta ✨' : 'Modo ahorro de batería 🔋');
    }
  });
}

function htmlCupones() {
  const gan = cuponesGanados();
  return CUPONES.map((c, i) => gan[i]
    ? `<div class="cupon"><i>${c.emoji}</i><div><b>${esc(c.titulo)}</b><small>${esc(c.texto)}</small></div></div>`
    : `<div class="cupon bloqueado"><i>🔒</i><div><b>${esc(c.titulo)}</b><small>Se gana con: ${esc(c.como)}</small></div></div>`).join('');
}
function mostrarCupones(i) {
  const c = CUPONES[i];
  abrirModal(`<div class="emoji">🏆</div><h2>¡Encontraste los 5 regalos!</h2>
    <p>Ganaste un cupón del Monito:</p><div class="cupones"><div class="cupon"><i>${c.emoji}</i><div><b>${esc(c.titulo)}</b><small>${esc(c.texto)}</small></div></div></div>
    <p class="frase">Con cariño, el Monito.</p>`, 'feliz');
}
function encontrarEscondido(id) {
  const nuevo = marcarEscondido(id);
  efectos.magia(); efectos.cascabeles();
  if (id === 'escena' && escena) escena.cajaEscondida.visible = false;
  abrirModal(`<div class="emoji">🎁</div><h2>${nuevo ? '¡Regalo escondido!' : 'Ya lo habías encontrado'}</h2><p>${esc(N(ESCONDIDOS[id]))}</p>
    <p class="frase">Llevas ${estado().escondidos.length} de ${TOTAL_ESCONDIDOS}</p>`);
  if (estado().escondidos.length === TOTAL_ESCONDIDOS && nuevo) setTimeout(() => { efectos.fanfarria && efectos.fanfarria(); mostrarCupones(2); pintarCorreo(); }, 1800);
}

// ======================= MODO DE PRUEBA (oculto) =======================
// Toca 5 veces seguidas el título de arriba para abrirlo.
let toquesTitulo = 0, toqueTimer = null;
function configurarPrueba() {
  $('#tituloHud').addEventListener('click', () => {
    toquesTitulo++; clearTimeout(toqueTimer); toqueTimer = setTimeout(() => toquesTitulo = 0, 1500);
    if (toquesTitulo >= 5) { toquesTitulo = 0; abrirPrueba(); }
  });
}
function abrirPrueba() {
  const anio = est.temporada;
  abrirModal(`<h2>🧪 Modo de prueba</h2><p style="font-size:14px">Simula una fecha para revisar el árbol y las sorpresas. No cambia nada guardado de verdad.</p>
    <div class="prueba">
      <button data-d="1">1 dic</button><button data-d="7">7 dic (Velitas)</button><button data-d="10">10 dic</button><button data-d="18">18 dic (grado)</button>
      <button data-d="19">19 dic</button><button data-d="23">23 dic</button><button data-d="24">24 dic</button><button data-d="25">25 dic</button>
      <button data-d="31">31 dic</button><button data-ene="1">1 ene</button>
      <button data-s="1">23 dic 23:59:50 (ver estrella)</button><button data-n="1">31 dic 23:59:45 (Año Nuevo)</button>
      <button data-r="1">Volver a la fecha real</button>
    </div>`);
  $$('.prueba button').forEach(b => b.onclick = () => {
    if (b.dataset.r) { fijarFechaSimulada(null); modoPrueba(false); }
    else if (!hayFechaSimulada()) modoPrueba(true);
    if (b.dataset.r) { /* fecha real */ }
    else if (b.dataset.s) { temporada(anio).estrellaVista = false; fijarFechaSimulada(msDesdeBogota(anio, 12, 23, 23, 59, 50)); }
    else if (b.dataset.n) { fijarFechaSimulada(msDesdeBogota(anio, 12, 31, 23, 59, 45)); }
    else if (b.dataset.ene) { fijarFechaSimulada(msDesdeBogota(anio + 1, 1, 1, 10, 0, 0)); }
    else { fijarFechaSimulada(msDesdeBogota(anio, 12, parseInt(b.dataset.d), 20, 0, 0)); }
    cerrarModal();
    if (escena) { escena.grupoEstrella.visible = false; escena.estrellaEncendida = false; }
    aplicarFecha(true);
    const p = partesBogota();
    avisar(hayFechaSimulada() ? `Probando: ${p.dia}/${p.mes} ${String(p.hora).padStart(2, '0')}:${String(p.min).padStart(2, '0')}` : 'Fecha real');
    if (b.dataset.n) setTimeout(() => abrirMomento('despedida'), 400);
  });
}

// ======================= BOTÓN ATRÁS DE ANDROID =======================
window.alAtras = function () {
  if ($('#exp').classList.contains('abierto')) {
    const sub = $('#expContenido').querySelector('.album-ver, .album-pres, .diploma-capa, .regalo-final, .pozo-lista');
    if (sub) { const b = sub.querySelector('.cerrar, [data-a="cerrar"], button'); if (b) b.click(); else sub.remove(); return true; }
    cerrarExp(); return true;
  }
  if ($('#cajaRegalo').classList.contains('abierto')) { $('#cajaRegalo').classList.remove('abierto'); return true; }
  if ($('#modal').classList.contains('abierto')) { cerrarModal(); return true; }
  if (panelAbierto) { cerrarPaneles(); return true; }
  return false;
};

// ======================= INICIO =======================
function tituloAnimado() {
  const palabras = ['¡LLEGÓ', 'DICIEMBRE!'];
  const h = $('#tituloIntro'); h.innerHTML = '';
  const clases = ['', 'rojo', 'verde'];
  let i = 0;
  palabras.forEach((p, k) => {
    [...p].forEach(ch => { const s = document.createElement('span'); s.textContent = ch; s.className = clases[i % 3]; s.style.animationDelay = (i * 0.09) + 's'; h.appendChild(s); i++; });
    if (k === 0) { const br = document.createElement('span'); br.className = 'linea'; h.appendChild(br); }
  });
}

function comenzar() {
  if (iniciado) return;
  iniciado = true;
  desbloquearAudio();
  efectos.cascabeles();
  if (estado().musica.encendida) reproductor.reproducir(reproductor.indice);
  pintarSonido();
  $('#intro').classList.add('saliendo');
  setTimeout(() => $('#intro').classList.add('oculto'), 800);
  $('#hud').classList.remove('oculto'); $('#menu').classList.remove('oculto');
  if (escena) {
    escena.muneco.hacer('saludar');
    escena.confeti.lanzar(undefined, 120, 5);
  }
  aplicarFecha();
  const t = tempo();
  if (!t.bienvenidaVista) {
    t.bienvenidaVista = true; guardar();
    setTimeout(() => abrirModal(`<div class="emoji">🎄</div><h2>¡Hola, ${esc(P().nombre)}!</h2><p>${esc(N(P().bienvenida))}</p>
      <p class="frase">Gira el árbol con el dedo, pellizca para acercarte y mira el menú de abajo: emisora, correo, juegos y mucho más.</p>`), 1400);
  }
}

async function iniciar() {
  tituloAnimado(); pintarNombre();
  crearEscena();
  configurarToques(); configurarEmisora(); configurarCorreo(); configurarMas(); configurarPrueba();
  $$('#menu button').forEach(b => b.onclick = () => { efectos.pop(); abrirPanel(b.dataset.panel); });
  $$('.panel .cerrar').forEach(b => b.onclick = () => cerrarPaneles());
  $('#modal .cerrar').onclick = cerrarModal;
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') cerrarModal(); });
  $('#exp > .cerrar').onclick = cerrarExp;
  $('#btnComenzar').onclick = comenzar;
  $('#btnCentrar').onclick = () => { if (escena) { escena.centrarCamara(); efectos.pop(); } };
  window.addEventListener('resize', () => escena && escena.ajustar());

  if (escena) {
    const t = tempo();
    if (estado().escondidos.includes('escena')) escena.cajaEscondida.visible = false;
    aplicarFecha(true);
    if (est.estrella && t.estrellaVista) escena.encenderEstrellaYa();
  } else { aplicarFecha(true); }
  await reproductor.cargarPropias();
  window.__appLista = true;
  window.__dbg = { abrirExp, abrirMomento, cerrarExp, encontrarEscondido, escena, abrirDecorador: () => abrirDecorador(escena, avisar, efectos) };
  // los árboles de los dos
  const verArboles = () => { if (!escena) return; ['alejita', 'monito'].forEach(q => escena.aplicarArbol(q, cfgGuardada(q))); };
  verArboles();
  const vistaInicial = nube.yo() === 'monito' ? 'monito' : 'alejita';
  if (escena) escena.verArbol(vistaInicial);
  document.querySelectorAll('[data-vista]').forEach(x => x.classList.toggle('on', x.dataset.vista === vistaInicial));
  window.addEventListener('nube-cambio', ev => { if (ev.detail && ev.detail.col === 'marcadores') pintarJuegos(); });
  window.addEventListener('nube-cambio', ev => { if (ev.detail && ev.detail.col === 'arboles' && !decorando()) { verArboles(); avisar('🎄 Cambió un árbol'); } });
  document.querySelectorAll('[data-vista]').forEach(b => b.onclick = () => { if (!escena) return; escena.verArbol(b.dataset.vista); efectos.pop(); document.querySelectorAll('[data-vista]').forEach(x => x.classList.toggle('on', x === b)); });
  window.addEventListener('vista-arbol', ev => document.querySelectorAll('[data-vista]').forEach(x => x.classList.toggle('on', x.dataset.vista === ev.detail)));
  const bd = document.getElementById('btnDecorar');
  if (bd) bd.onclick = () => { efectos.pop(); if (escena) abrirDecorador(escena, avisar, efectos); else avisar('Tu celular no pudo mostrar el 3D.'); };
  // los dos celulares se ponen al día cada pocos segundos
  const ponerAlDia = () => { if (nube.conectado()) nube.sincronizarTodo().catch(() => {}); };
  setTimeout(ponerAlDia, 2500); setInterval(ponerAlDia, 8000);
  requestAnimationFrame(bucle);
}

iniciar();
