// ==========================================================
//  app.js — Une todo: escena 3D, fechas, regalos, emisora,
//  mensajes personalizados y experiencias extra.
// ==========================================================
import { Escena } from './escena.js';
import { estadoTemporada, regaloDesbloqueado, cuentaRegresiva, fijarFechaSimulada, hayFechaSimulada, msDesdeBogota, partesBogota, TOTAL_BOLAS } from './fecha.js';
import { estado, guardar, temporada, modoPrueba, marcarRegaloAbierto, marcarEscondido, restaurarPersonal, archivos, reducirFoto } from './estado.js';
import { MENSAJES_BOLAS, REGALOS, ESCONDIDOS, TOTAL_ESCONDIDOS, FRASES_MUNECO, CREDITOS, conNombre } from './textos.js';
import { reproductor, efectos, desbloquearAudio } from './sonido.js';
import { abrirEsfera, abrirChimenea, abrirLuces, abrirCampanas } from './extras.js';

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

// ======================= ESCENA 3D =======================
function crearEscena() {
  try {
    escena = new Escena($('#lienzo'), {
      calidad: estado().calidad,
      alBoom: (lejos) => efectos.boom(Math.max(1, lejos)),
      alDecir: (accion) => {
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
let globoHasta = 0;
function decir(texto) { const g = $('#globo'); g.textContent = texto; g.classList.add('ver'); globoHasta = performance.now() + 1900; }
function moverGlobo() {
  const g = $('#globo');
  if (performance.now() > globoHasta) { g.classList.remove('ver'); return; }
  if (!escena) return;
  const p = escena.aPantalla(escena.muneco.posCabeza());
  const m = g.offsetWidth / 2 + 6; g.style.left = Math.max(m, Math.min(window.innerWidth - m, p.x)) + 'px'; g.style.top = Math.max(70, p.y) + 'px';
}

// ======================= BUCLE PRINCIPAL =======================
let anterior = performance.now(), saltar = false, proximaFugaz = 8, proximoFuego = 5;
function bucle(ahora) {
  requestAnimationFrame(bucle);
  if (!escena) return;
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
    if (!primeraVez && est.bolas > bolasAntes) avisar(`¡Apareció una bolita nueva! Ya van ${est.bolas} 🎄`);
  }
  if (est.bolas > t.bolasVistas) { t.bolasVistas = est.bolas; guardar(); }
  if (est.fase !== 'diciembre' && est.fase !== 'enero') { /* antes de diciembre: árbol sin bolas */ }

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
  pintarAdviento();
}

function actualizarChips() {
  const cr = cuentaRegresiva();
  let dia;
  if (est.fase === 'diciembre') dia = `${est.diaDic} de diciembre · ${est.bolas} ${est.bolas === 1 ? 'bolita' : 'bolitas'}`;
  else if (est.fase === 'enero') dia = 'Temporada navideña · árbol completo';
  else dia = 'El árbol espera a diciembre';
  $('#chipDia').textContent = (hayFechaSimulada() ? '🧪 ' : '📅 ') + dia;
  $('#chipCuenta').textContent = cr.terminado ? cr.titulo : `⏳ ${cr.dias}d ${cr.horas}h ${cr.minutos}m ${cr.segundos}s`;
  const ci = $('#cuentaIntro');
  if (cr.terminado) ci.innerHTML = `<div class="tit">${cr.titulo}</div>`;
  else ci.innerHTML = `<div class="tit">${cr.titulo}</div>` + [['dias', 'días'], ['horas', 'horas'], ['minutos', 'min'], ['segundos', 'seg']]
    .map(([k, l]) => `<div><b>${cr[k]}</b><small>${l}</small></div>`).join('');
  ci.style.flexWrap = 'wrap';
}

// Cada segundo: cuenta regresiva y revisar si cambió el día (por ejemplo a la medianoche)
setInterval(() => {
  const nuevo = estadoTemporada();
  if (nuevo.bolas !== est.bolas || nuevo.estrella !== est.estrella || nuevo.temporada !== est.temporada || nuevo.diaDic !== est.diaDic) aplicarFecha();
  else actualizarChips();
}, 1000);

// ======================= LA ESTRELLA DEL 24 =======================
async function lanzarSecuenciaEstrella() {
  if (!escena || secuenciaEnCurso) return;
  secuenciaEnCurso = true;
  cerrarPaneles();
  const oscuro = $('#oscuro');
  reproductor.bajar(0.2, 11000);
  await escena.secuenciaEstrella(paso => {
    if (paso === 'oscurecer') { oscuro.style.opacity = 0.85; }
    if (paso === 'luces') { oscuro.style.opacity = 0.35; efectos.cascabeles(); }
    if (paso === 'estrella') { efectos.magia(); }
    if (paso === 'explosion') { oscuro.style.opacity = 0; efectos.fanfarria(); efectos.boom(1); escena.muneco.hacer('bailar'); }
  });
  temporada(est.temporada).estrellaVista = true; guardar();
  secuenciaEnCurso = false;
  escena.fiesta = true;
  $('#btnCarta').classList.remove('oculto');
  abrirModal(`<div class="emoji">⭐</div><h2>¡FELIZ NAVIDAD!</h2><p>${esc(N('{nombre}'))}, la estrella se encendió para ti.</p>
    <p>Esta noche el arbolito está completo de cariño.</p><div class="botones"><button class="btn-oro" id="mLeerCarta">💌 Leer mi carta especial</button></div>`, 'feliz');
  $('#mLeerCarta').onclick = () => mostrarCarta();
  escena.confeti.lluvia(220);
}

// ======================= TOQUES EN LA ESCENA =======================
function configurarToques() {
  const lienzo = $('#lienzo');
  let inicio = null, ultimoX = 0;
  lienzo.addEventListener('pointerdown', e => { inicio = { x: e.clientX, y: e.clientY, t: performance.now() }; ultimoX = e.clientX; });
  lienzo.addEventListener('pointermove', e => {
    if (!inicio || !escena) return;
    escena.girar(e.clientX - ultimoX); ultimoX = e.clientX;
  });
  lienzo.addEventListener('pointerup', e => {
    if (!inicio || !escena) return;
    const mov = Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y), dur = performance.now() - inicio.t;
    inicio = null;
    if (mov > 12 || dur > 600 || !iniciado) return;
    const r = escena.tocar(e.clientX, e.clientY);
    if (!r) return;
    if (r.tipo === 'muneco') { escena.muneco.accionAleatoria(); }
    else if (r.tipo === 'bola') {
      escena.sacudirBola(r.k); efectos.campana(900 + r.k * 30, 0.4);
      abrirModal(`<div class="emoji">🎄</div><h2>Bolita del ${r.k + 1} de diciembre</h2><p>${esc(N(MENSAJES_BOLAS[r.k]))}</p>`);
    }
    else if (r.tipo === 'estrella') {
      efectos.magia(); escena.fuegos.explotar(escena.grupoEstrella.position.clone(), [0xffd700, 0xffffff], 120, 3.5, 1, 0.14);
      decir(N('¡Feliz Navidad, {nombre}!'));
    }
    else if (r.tipo === 'regalo') { efectos.cascabeles(); abrirPanel('regalos'); }
    else if (r.tipo === 'escondido') encontrarEscondido(r.id);
  });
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
  if (nombre === 'parati') pintarParati();
  if (nombre === 'mas') pintarMas();
  if (nombre === 'regalos') pintarAdviento();
}
function cerrarPaneles() { abrirPanel('arbol'); }

// ======================= CALENDARIO DE ADVIENTO =======================
function pintarAdviento() {
  const cont = $('#adviento'); if (!cont) return;
  const abiertos = temporada(est.temporada).regalosAbiertos;
  cont.innerHTML = '';
  for (let n = 1; n <= 24; n++) {
    const d = document.createElement('button');
    const libre = regaloDesbloqueado(n, est), abierto = abiertos.includes(n);
    d.className = 'puerta ' + (n === 24 ? 'especial ' : '') + (!libre ? 'bloqueada' : abierto ? 'abierta' : 'lista');
    d.innerHTML = !libre ? `🔒<small>${n} dic</small>` : abierto ? `<span>${n}</span><small>✓ abierto</small>` : `<span>${n}</span>`;
    d.onclick = () => {
      if (!libre) { efectos.pop(); avisar(`Este regalo se abre el ${n} de diciembre 🔒`); return; }
      abrirRegalo(n);
    };
    cont.appendChild(d);
  }
}

async function abrirRegalo(n) {
  const r = REGALOS[n - 1];
  const modal = $('#cajaRegalo'), caja = $('#caja3d');
  caja.className = 'caja' + (r.especial ? ' especial' : '');
  modal.classList.remove('brillando'); modal.classList.add('abierto');
  modal.querySelector('.toca').style.visibility = 'visible';
  efectos.cascabeles();
  const abrir = async () => {
    modal.onclick = null; modal.querySelector('.toca').style.visibility = 'hidden';
    caja.classList.add('agitando'); efectos.pop();
    await espera(900);
    caja.classList.remove('agitando'); caja.classList.add('abierta'); modal.classList.add('brillando');
    efectos.magia(); if (escena) escena.confeti.lanzar(undefined, 60, 4);
    await espera(1300);
    modal.classList.remove('abierto');
    marcarRegaloAbierto(est.temporada, n); pintarAdviento();
    const fotos = await archivos.listar('fotos');
    let fotoHtml = '';
    if (fotos.length) { const f = fotos[(n - 1) % fotos.length]; fotoHtml = `<img class="foto" src="${URL.createObjectURL(f.blob)}" alt="Recuerdo">`; }
    abrirModal(`<div class="emoji">${r.especial ? '🌟' : '🎁'}</div><h2>${esc(N(r.titulo))}</h2>
      <p>${esc(N(r.mensaje))}</p>${fotoHtml}<p class="frase">“${esc(N(r.frase))}”</p>
      ${r.especial ? '<div class="botones"><button class="btn-oro" id="mCarta">💌 Abrir la carta especial</button></div>' : ''}`);
    if (r.especial) $('#mCarta').onclick = () => mostrarCarta();
  };
  modal.onclick = abrir;
}
const espera = ms => new Promise(r => setTimeout(r, ms));

// ======================= CARTA DEL 24 =======================
function mostrarCarta() {
  const libre = est.estrella;
  if (!libre) { abrirModal(`<div class="emoji">🔒</div><h2>Carta del 24</h2><p>Esta carta se abre el 24 de diciembre, cuando se encienda la estrella.</p>`); return; }
  efectos.campana(1046, 0.3);
  abrirModal(`<div class="carta">${parrafos(N(P().carta))}<p class="firma">Con cariño, ${esc(P().firma)}</p></div>`);
}

// ======================= MODAL Y AVISOS =======================
function abrirModal(html, clase = '') {
  const m = $('#modal'); $('#modalContenido').innerHTML = html;
  m.querySelector('.tarjeta').className = 'tarjeta ' + clase;
  m.classList.add('abierto');
}
function cerrarModal() { $('#modal').classList.remove('abierto'); }
let toastTimer = null;
function avisar(texto) { const t = $('#toast'); t.textContent = texto; t.className = 'ver'; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.className = '', 2800); }

// ======================= EMISORA =======================
function pintarEmisora() {
  const p = reproductor.actual();
  $('#tituloCancion').textContent = p ? p.titulo : '—';
  $('#artistaCancion').textContent = p ? p.artista : '';
  $('#btnPlay').textContent = reproductor.sonando ? '⏸' : '▶';
  $('#ecualizador').classList.toggle('on', reproductor.sonando);
  $('#volumen').value = estado().musica.volumen;
  const ul = $('#listaCanciones'); ul.innerHTML = '';
  reproductor.pistas.forEach((s, i) => {
    const li = document.createElement('li'); if (i === reproductor.indice) li.className = 'actual';
    li.innerHTML = `<span>${i === reproductor.indice && reproductor.sonando ? '🔊' : '🎵'}</span><div><b>${esc(s.titulo)}</b><small>${esc(s.artista)}</small></div>`;
    li.onclick = () => reproductor.reproducir(i);
    if (s.propia) {
      const q = document.createElement('button'); q.className = 'quitar'; q.textContent = '✕';
      q.onclick = async ev => { ev.stopPropagation(); if (reproductor.indice === i) reproductor.pausar(); await archivos.borrar('canciones', s.dbId); await reproductor.cargarPropias(); };
      li.appendChild(q);
    }
    ul.appendChild(li);
  });
}
function configurarEmisora() {
  reproductor.alCambiar = () => { if (panelAbierto === 'emisora') pintarEmisora(); };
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
    for (const f of lista) await archivos.agregar('canciones', { nombre: f.name, blob: f });
    e.target.value = '';
    await reproductor.cargarPropias();
    avisar(`Se agregaron ${lista.length} ${lista.length === 1 ? 'canción' : 'canciones'} 🎶`);
  };
}

// ======================= PARA TI =======================
function pintarNombre() { $$('.nombre').forEach(e => e.textContent = P().nombre); }
function pintarParati() {
  pintarNombre();
  $('#txtBienvenida').textContent = N(P().bienvenida);
  $('#txtDedicatoria').textContent = N(P().dedicatoria);
  $('#btnLeerCarta').textContent = est.estrella ? '💌 Leer la carta del 24 de diciembre' : '🔒 Carta del 24 (se abre en Nochebuena)';
  mostrarVistaParati('vista');
}
function mostrarVistaParati(v) {
  $('#vistaParati').classList.toggle('oculto', v !== 'vista');
  $('#formEditar').classList.toggle('oculto', v !== 'editar');
  $('#vistaFotos').classList.toggle('oculto', v !== 'fotos');
}
async function pintarGaleria() {
  const fotos = await archivos.listar('fotos');
  const g = $('#galeria'); g.innerHTML = fotos.length ? '' : '<p class="nota">Todavía no hay fotos.</p>';
  fotos.forEach(f => {
    const fig = document.createElement('figure');
    fig.innerHTML = `<img src="${URL.createObjectURL(f.blob)}" alt="Foto"><button aria-label="Quitar">✕</button>`;
    fig.querySelector('button').onclick = async () => { await archivos.borrar('fotos', f.id); pintarGaleria(); };
    g.appendChild(fig);
  });
}
function configurarParati() {
  const form = $('#formEditar');
  $('#btnEditar').onclick = () => {
    ['nombre', 'firma', 'bienvenida', 'dedicatoria', 'carta'].forEach(k => form.elements[k].value = P()[k]);
    mostrarVistaParati('editar');
  };
  $('#btnCancelarEdicion').onclick = () => mostrarVistaParati('vista');
  $('#btnRestaurar').onclick = () => { restaurarPersonal(); pintarParati(); avisar('Se restauraron los mensajes originales'); };
  form.onsubmit = e => {
    e.preventDefault();
    ['nombre', 'firma', 'bienvenida', 'dedicatoria', 'carta'].forEach(k => { const v = form.elements[k].value.trim(); if (v) P()[k] = v; });
    guardar(); pintarParati(); avisar('¡Mensajes guardados! 💌');
  };
  $('#btnLeerCarta').onclick = () => mostrarCarta();
  $('#btnFotos').onclick = () => { mostrarVistaParati('fotos'); pintarGaleria(); };
  $('#btnVolverFotos').onclick = () => mostrarVistaParati('vista');
  $('#inputFotos').onchange = async e => {
    const lista = [...e.target.files]; if (!lista.length) return;
    avisar('Guardando fotos…');
    for (const f of lista) { try { await archivos.agregar('fotos', { blob: await reducirFoto(f), fecha: Date.now() }); } catch (err) {} }
    e.target.value = ''; pintarGaleria(); avisar('¡Fotos guardadas! 📷');
  };
  $('#btnCarta').onclick = () => mostrarCarta();
}

// ======================= MÁS =======================
function pintarMas() {
  $('#contEscondidos').textContent = `${estado().escondidos.length}/${TOTAL_ESCONDIDOS}`;
  $('#txtCalidad').textContent = estado().calidad === 'alta' ? 'Alta' : 'Ahorro';
}
let limpiarExp = null;
function abrirExp(tipo) {
  const cont = $('#expContenido'); cont.innerHTML = '';
  $('#exp').classList.add('abierto');
  const op = { nombre: P().nombre, firma: P().firma, alEscondido: encontrarEscondido, avisar };
  limpiarExp = { esfera: abrirEsfera, chimenea: abrirChimenea, luces: abrirLuces, campanas: abrirCampanas }[tipo](cont, op);
}
function cerrarExp() { if (limpiarExp) limpiarExp(); limpiarExp = null; $('#exp').classList.remove('abierto'); $('#expContenido').innerHTML = ''; }

function configurarMas() {
  $$('[data-exp]').forEach(b => b.onclick = () => abrirExp(b.dataset.exp));
  $$('[data-accion]').forEach(b => b.onclick = () => {
    const a = b.dataset.accion;
    if (a === 'fuegos') { cerrarPaneles(); for (let i = 0; i < 6; i++) setTimeout(() => escena && escena.fuegos.lanzar(), i * 450); }
    if (a === 'fugaz') { cerrarPaneles(); if (escena) { escena.fugaces.lanzar(); setTimeout(() => escena.fugaces.lanzar(), 700); } efectos.magia(); setTimeout(() => avisar('¡Pide un deseo! 🌠'), 900); }
    if (a === 'confeti') { cerrarPaneles(); if (escena) { escena.confeti.lluvia(260); escena.muneco.hacer('celebrar'); } efectos.pop(); }
    if (a === 'nevada') { cerrarPaneles(); if (escena) { escena.nieve.intensidad = 3; setTimeout(() => escena.nieve.intensidad = 1, 8000); } efectos.cascabeles(); }
    if (a === 'escondidos') {
      const n = estado().escondidos.length;
      abrirModal(`<div class="emoji">🔎</div><h2>Regalos escondidos</h2><p>Has encontrado <b>${n} de ${TOTAL_ESCONDIDOS}</b>.</p>
        <p class="frase">Pistas: busca detrás del árbol (gíralo con el dedo), dentro de la esfera de nieve, en las medias de la chimenea, entre las luces y en la antena de la emisora.</p>`);
    }
    if (a === 'calidad') {
      estado().calidad = estado().calidad === 'alta' ? 'ahorro' : 'alta'; guardar();
      if (escena) escena.cambiarCalidad(estado().calidad);
      pintarMas(); avisar(estado().calidad === 'alta' ? 'Calidad alta ✨' : 'Modo ahorro de batería 🔋');
    }
    if (a === 'creditos') abrirModal(`<div class="emoji">📜</div><h2>Créditos</h2>${CREDITOS.map(c => `<p style="font-size:14px">${esc(c)}</p>`).join('')}<p class="frase">Hecho con cariño para ${esc(P().nombre)}.</p>`);
  });
}

function encontrarEscondido(id) {
  const nuevo = marcarEscondido(id);
  efectos.magia(); efectos.cascabeles();
  if (id === 'escena' && escena) escena.cajaEscondida.visible = false;
  abrirModal(`<div class="emoji">🎁</div><h2>${nuevo ? '¡Regalo escondido!' : 'Ya lo habías encontrado'}</h2><p>${esc(N(ESCONDIDOS[id]))}</p>
    <p class="frase">Llevas ${estado().escondidos.length} de ${TOTAL_ESCONDIDOS}</p>`);
  if (estado().escondidos.length === TOTAL_ESCONDIDOS && nuevo) setTimeout(() => avisar('¡Encontraste todos los regalos escondidos! 🏆'), 1500);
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
  abrirModal(`<h2>🧪 Modo de prueba</h2><p style="font-size:14px">Simula una fecha para revisar el árbol. No cambia nada guardado de verdad, salvo marcar la estrella como vista.</p>
    <div class="prueba">
      <button data-d="1">Día 1</button><button data-d="10">Día 10</button><button data-d="15">Día 15</button><button data-d="23">Día 23</button>
      <button data-d="24">Día 24</button><button data-d="25">Día 25</button><button data-d="31">Día 31</button>
      <button data-s="1">23 dic 23:59:50 (ver estrella)</button><button data-r="1">Volver a la fecha real</button>
    </div>`);
  $$('.prueba button').forEach(b => b.onclick = () => {
    if (b.dataset.r) { fijarFechaSimulada(null); modoPrueba(false); }
    else if (!hayFechaSimulada()) modoPrueba(true);
    if (b.dataset.r) { /* fecha real */ }
    else if (b.dataset.s) { temporada(anio).estrellaVista = false; fijarFechaSimulada(msDesdeBogota(anio, 12, 23, 23, 59, 50)); }
    else { fijarFechaSimulada(msDesdeBogota(anio, 12, parseInt(b.dataset.d), 20, 0, 0)); }
    cerrarModal();
    if (escena) { escena.grupoEstrella.visible = false; escena.estrellaEncendida = false; }
    aplicarFecha(true);
    avisar(hayFechaSimulada() ? `Probando: ${partesBogota().dia} de diciembre` : 'Fecha real');
  });
}

// ======================= BOTÓN ATRÁS DE ANDROID =======================
window.alAtras = function () {
  if ($('#exp').classList.contains('abierto')) { cerrarExp(); return true; }
  if ($('#cajaRegalo').classList.contains('abierto')) { $('#cajaRegalo').classList.remove('abierto'); return true; }
  if ($('#modal').classList.contains('abierto')) { cerrarModal(); return true; }
  if (panelAbierto) { cerrarPaneles(); return true; }
  return false;
};

// ======================= INICIO =======================
function tituloAnimado() {
  const palabras = [['¡LLEGÓ', ''], ['DICIEMBRE!', '']];
  const h = $('#tituloIntro'); h.innerHTML = '';
  const clases = ['', 'rojo', 'verde'];
  let i = 0;
  palabras.forEach(([p], k) => {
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
  $('#intro').classList.add('saliendo');
  setTimeout(() => $('#intro').classList.add('oculto'), 800);
  $('#hud').classList.remove('oculto'); $('#menu').classList.remove('oculto');
  if (escena) {
    escena.muneco.hacer('saludar');
    escena.confeti.lanzar(undefined, 120, 5);
  }
  aplicarFecha();
  const t = temporada(est.temporada);
  if (!t.bienvenidaVista) {
    t.bienvenidaVista = true; guardar();
    setTimeout(() => abrirModal(`<div class="emoji">🎄</div><h2>¡Hola, ${esc(P().nombre)}!</h2><p>${esc(N(P().bienvenida))}</p>`), 1400);
  }
}

async function iniciar() {
  tituloAnimado(); pintarNombre();
  crearEscena();
  configurarToques(); configurarEmisora(); configurarParati(); configurarMas(); configurarPrueba();
  $$('#menu button').forEach(b => b.onclick = () => { efectos.pop(); abrirPanel(b.dataset.panel); });
  $$('.panel .cerrar').forEach(b => b.onclick = () => cerrarPaneles());
  $('#modal .cerrar').onclick = cerrarModal;
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') cerrarModal(); });
  $('#exp > .cerrar').onclick = cerrarExp;
  $('#btnComenzar').onclick = comenzar;
  window.addEventListener('resize', () => escena && escena.ajustar());

  if (escena) {
    const t = temporada(est.temporada);
    if (estado().escondidos.includes('escena')) escena.cajaEscondida.visible = false;
    aplicarFecha(true);
    if (est.estrella && t.estrellaVista) escena.encenderEstrellaYa();
  } else { aplicarFecha(true); }
  await reproductor.cargarPropias();
  window.__appLista = true;
  requestAnimationFrame(bucle);
}

iniciar();
