// ==========================================================
//  textos.js — TODOS los mensajes de la app.
//  Aquí puedes cambiar cualquier texto. {nombre} se reemplaza
//  automáticamente por el nombre guardado en "Un regalo para ti".
// ==========================================================

// ---------- Mensajes personalizables (valores por defecto) ----------
// (Se pueden cambiar también desde la app: sección "Para ti" → Editar)
export const PERSONAL_POR_DEFECTO = {
  nombre: 'Alejita',
  firma: 'el Monito',
  bienvenida:
    '¡Bienvenida a tu diciembre, {nombre}! Este arbolito es tuyo: cada día de diciembre se va a llenar de una bolita nueva, ' +
    'hasta que la noche del 24 se encienda la estrella. Ábrelo cuando quieras, que aquí siempre hay algo bonito esperándote.',
  dedicatoria:
    'Para ti, {nombre}, que haces que cualquier día se sienta como diciembre. ' +
    'Ojalá esta temporada te llene de risas, de abrazos, de natilla con buñuelos y de todo lo bonito que mereces.',
  carta:
    'Querida {nombre}:\n\n' +
    'Sé que este año ha sido bastante difícil para ti y que has tenido que enfrentar muchas cosas que quizás no han sido nada fáciles. ' +
    'Por eso quería escribirte esto, no solo por Navidad, sino porque quiero que recuerdes lo especial que eres y que, a pesar de todas las dificultades ' +
    'que puedas estar pasando, sigues luchando por tus sueños y por todas esas cosas que quieres lograr.\n\n' +
    'Sé que a veces puede ser complicado y que quizás hay días en los que todo parece un poquito más difícil, pero quiero que nunca dejes de creer en ti. ' +
    'Poco a poco vas a ir logrando muchas de esas cosas que tanto deseas, y aunque no todo suceda de la manera que esperas o tan rápido como quisieras, ' +
    'estoy seguro de que vas a salir adelante. No te rindas con todo eso que quieres para tu vida, porque sé que puedes lograrlo.\n\n' +
    'También quiero darte las gracias por este poquito de tiempo en el que he podido conocerte. La verdad, has sido una muy buena amiga ' +
    'y me alegra haber podido compartir contigo, escucharte y conocer un poquito más de ti. Espero que podamos seguir compartiendo muchos momentos, ' +
    'que sigas contando conmigo cuando necesites hablar, desahogarte o simplemente distraerte un rato. A veces no sé qué decir, jajaja, ' +
    'pero al menos intentaré escucharte.\n\n' +
    'Espero de corazón que esta Navidad te traiga mucha tranquilidad, alegría y momentos bonitos, y que el próximo año venga con muchas cositas buenas ' +
    'para ti, con nuevas oportunidades, sueños cumplidos y razones para sonreír. Te mereces que también te pasen cosas bonitas.\n\n' +
    'Y bueno, no podía terminar esta carta sin desearte que comas buñuelos hasta engordar jajajajaja. No sé dónde estarás cuando leas esto, ' +
    'pero espero que te estés comiendo uno, o varios, porque tampoco hay que desperdiciar la Navidad. 😂\n\n' +
    '¡Feliz Navidad, {nombre}! ❤️',
  firmaCarta: 'Tu amigo, el Monito jajaja.'
};

// ---------- Un mensaje por cada bola (1 al 25) ----------
export const MENSAJES_BOLAS = [
  '¡Llegó diciembre, {nombre}! Esta es la primera bolita. Que empiece la fiesta.',
  'Dos bolitas ya: una por tu sonrisa y otra por los arándanos que tanto te gustan. 🫐',
  'Que este mes te sobren los abrazos y te falten las preocupaciones.',
  'Dicen que diciembre huele a natilla y buñuelo. Yo digo que huele a ti.',
  'Hoy el arbolito brilla un poquito más, igual que tú cada día.',
  'Que la alegría de diciembre se te quede pegada todo el año.',
  '¡Noche de velitas! Que cada luz que se prenda hoy sea un deseo cumplido para ti.',
  'Gracias por existir y por hacer que todo se sienta más bonito.',
  'Esta bolita guarda un abrazo de esos largos. Tómalo cuando lo necesites.',
  'Diez días de diciembre y diez razones para sonreír. La primera eres tú.',
  'Eres tan dulce como un pankeke con arándanos. 🥞🫐',
  'Hoy te deseo un día tranquilo, con un buen pankeke, mucha fruta y buena música. 🥞🍓',
  'Que nunca te falte alguien que te recuerde lo valiosa que eres.',
  'Esta bolita es amarilla como Winnie Pooh: dulce, tierna y buena amiga. 🍯',
  'Mitad de diciembre y el arbolito ya se ve precioso. Como tú.',
  '¡Arrancan las novenas! Que en cada una haya buñuelos, villancicos y mucha risa.',
  'Así como te gusta el arándano, quiero que te gusten los días en que hablas conmigo. 🫐',
  'Que el niño Dios te traiga todo lo que pediste… y un poquito más.',
  'Cada luz de este árbol se prendió pensando en ti.',
  'Veinte bolitas. Veinte motivos para decirte gracias.',
  'Que tus sueños de este año se cumplan uno por uno, como estas bolitas.',
  'Ya casi, ya casi… la estrella está a punto de aparecer.',
  'Mañana es Nochebuena. Esta noche el árbol respira emocionado.',
  '¡Nochebuena! La estrella se encendió para ti. ¡Feliz Navidad, {nombre}!',
  '¡Feliz Navidad! El árbol está completo y tú lo hiciste brillar todo el mes.'
];

// ---------- Regalos diarios del calendario de adviento (1 al 24) ----------
export const REGALOS = [
  { titulo: 'Bienvenida a diciembre', mensaje: 'Hoy empieza la cuenta regresiva más bonita del año, y empieza contigo.', frase: 'Las cosas bonitas empiezan con un "llegó diciembre".' },
  { titulo: 'Un cupón de abrazo', mensaje: 'Este regalo vale por un abrazo apretado. No tiene fecha de vencimiento.', frase: 'Un abrazo dice lo que a veces no caben las palabras.' },
  { titulo: 'Playlist de diciembre', mensaje: 'Pon tu canción favorita y bailala como si nadie te viera. Ve a la Emisora y dale play.', frase: 'Diciembre sin música no es diciembre.' },
  { titulo: 'Receta de felicidad', mensaje: 'Un pankeke con arándanos, una taza de chocolate, una cobija, una buena serie y cero afanes.', frase: 'La felicidad también se cocina a fuego lento.' },
  { titulo: 'Un deseo', mensaje: 'Cierra los ojos y pide un deseo. Este arbolito lo guarda en secreto.', frase: 'Los deseos dichos con el corazón siempre encuentran camino.' },
  { titulo: 'Recuerdo bonito', mensaje: 'Hoy piensa en un momento que te hizo reír muchísimo este año. Guárdalo aquí.', frase: 'Los mejores recuerdos son los que nos hacen sonreír solos.' },
  { titulo: 'Noche de velitas', mensaje: '¡Hoy se prenden las velitas! Prende una por ti y pide algo grande.', frase: 'Una velita encendida es una esperanza que no se apaga.' },
  { titulo: 'Día de la Inmaculada', mensaje: 'Que hoy tu casa se llene de luces, faroles y gente bonita.', frase: 'Donde hay luz, hay hogar.' },
  { titulo: 'Para un día gris', mensaje: 'Si algún día te sientes triste, abre este regalo otra vez: aquí hay alguien que cree en ti.', frase: 'Hasta el cielo más nublado guarda un arcoíris.' },
  { titulo: 'Diez de diez', mensaje: 'Calificación de hoy: 10/10 en ser maravillosa, como Winnie Pooh con su miel. 🍯', frase: 'No cambies nunca tu manera de brillar.' },
  { titulo: 'Aguinaldo: pajita en boca', mensaje: 'Juego de aguinaldo: si hoy alguien te pregunta algo, contesta con pajita en boca. ¿Aguantas?', frase: 'Diciembre es para jugar como cuando éramos niños.' },
  { titulo: 'Una pausa', mensaje: 'Regálate cinco minutos de silencio, respira profundo y mira las luces del árbol.', frase: 'Descansar también es avanzar.' },
  { titulo: 'Tres razones', mensaje: 'Eres valiente, eres dulce y eres única. Esas son tres, pero hay muchas más.', frase: 'Quien te conoce, te quiere.' },
  { titulo: 'Un girasol', mensaje: 'Hoy te regalo un girasol imaginario para que siempre mires hacia la luz.', frase: 'Sé como el girasol: busca el sol aunque el día esté nublado.' },
  { titulo: 'Mitad del camino', mensaje: '¡Llevamos 15 días! El árbol ya está lleno de colores. Mira cuántas bolitas tienes.', frase: 'Paso a paso también se llega lejos.' },
  { titulo: 'Primera novena', mensaje: 'Hoy arrancan las novenas. Que no falte la natilla, el buñuelo ni el "ven, ven, ven".', frase: 'Las tradiciones son abrazos que nos dejaron los abuelos.' },
  { titulo: 'Aguinaldo: dar y no recibir', mensaje: 'Juego de hoy: dale algo a alguien sin que se dé cuenta. Si lo recibe, ¡gana él!', frase: 'Dar alegra el doble.' },
  { titulo: 'Un mensaje del futuro', mensaje: 'Tu yo del próximo año te manda decir: "gracias por no rendirte".', frase: 'Lo mejor está por venir.' },
  { titulo: 'Mimos', mensaje: 'Este regalo incluye: un cumplido sincero, una sonrisa, un pankeke imaginario con arándanos y un "qué linda eres".', frase: 'Las palabras bonitas también abrigan.' },
  { titulo: 'Cuenta de estrellas', mensaje: 'Hoy mira al cielo y cuenta tres estrellas. Una es tuya, otra es mía y la tercera es para un sueño.', frase: 'Hay estrellas que solo brillan cuando alguien las mira.' },
  { titulo: 'Baile parrandero', mensaje: 'Hoy toca bailar aunque sea un pasito en la cocina. Prohibido quedarse quieta.', frase: 'El que baila en diciembre espanta las penas de enero.' },
  { titulo: 'Casi, casi', mensaje: 'Faltan dos días. El arbolito ya tiene casi todas sus bolitas y se le nota la emoción.', frase: 'La espera también es parte del regalo.' },
  { titulo: 'Víspera', mensaje: 'Mañana es Nochebuena. Prepara el corazón para la estrella.', frase: 'Las noches mágicas se esperan con ilusión.' },
  { titulo: '¡Nochebuena!', mensaje: 'Hoy es el gran día. Abre tu carta especial: fue escrita solo para ti.', frase: 'Feliz Navidad. Que la estrella de hoy te acompañe todo el año.', especial: true }
];

// ---------- Mensajes de los regalos escondidos ----------
export const ESCONDIDOS = {
  escena: '¡Encontraste un regalito escondido detrás del árbol! Premio: una sonrisa garantizada hoy.',
  esfera: '¡Dentro de la casita de la esfera había un secreto! Aquí siempre es Navidad para ti.',
  chimenea: '¡En la media de la chimenea había un dulce imaginario! Sabor a cariño.',
  luces: '¡Encontraste el bombillo mágico! Tienes un deseo extra este diciembre.',
  emisora: '¡Sintonizaste la frecuencia secreta! 24.12 FM: la emisora de los que se quieren.'
};
export const CUPONES = [
  { emoji: '🎁', titulo: 'Cupón: te debo lo que tú quieras pedir', como: '⭐⭐⭐ en cualquier minijuego', texto: 'Este cupón vale por lo que tú quieras pedir. Tú eliges, el Monito cumple.' },
  { emoji: '🌆', titulo: 'Cupón: una salida a donde tú quieras', como: '⭐⭐ en los 4 minijuegos', texto: 'Este cupón vale por una salida a donde tú quieras. Tú escoges el lugar.' },
  { emoji: '💐', titulo: 'Cupón: un desayunito con flores', como: 'Encuentra los 5 regalos escondidos', texto: 'Este cupón vale por un desayunito con flores. Con mucho cariño, el Monito.' }
];
export const TOTAL_ESCONDIDOS = Object.keys(ESCONDIDOS).length;

// ---------- Frases del muñeco ----------
export const FRASES_MUNECO = {
  saludar: ['¡Hola, {nombre}!', '¡Holaaa!', '¡Llegó diciembre!'],
  reir: ['¡Jajaja!', '¡Jijiji!', '¡Qué risa!'],
  tropezar: ['¡Uy!', '¡Ay, mi pie!', '¡Se me fue!'],
  celebrar: ['¡Fiesta!', '¡Wiii!', '¡Feliz Navidad!'],
  lanzar: ['¡Un regalo para ti!', '¡Atrápalo!'],
  bailar: ['¡A bailar parranda!', '¡Ese pasito!'],
  saltar: ['¡Hop!', '¡Boing!']
};

// ---------- Créditos ----------
export const CREDITOS = [
  '"Jingle Bells (Calm)" — Kevin MacLeod (incompetech.com). Licencia Creative Commons: By Attribution 4.0.',
  '"Wintery Loop" — publicada en OpenGameArt.org, dominio público (CC0).',
  'Villancicos tradicionales de dominio público, interpretados por la app.',
  'Ritmos "Cumbia del arbolito", "Parranda del Monito" y "Fiesta de grado": composiciones originales de la app.',
  '"Traicionera" y "El hijo ausente" (Pastor López): archivos suministrados por el usuario para uso personal.',
  'Gráficos 3D con three.js (licencia MIT).'
];

export function conNombre(texto, nombre) {
  return String(texto || '').replaceAll('{nombre}', nombre || '');
}

// Carta de ejemplo de la versión anterior (para reemplazarla automáticamente si quedó guardada)
export const CARTA_ANTERIOR =
    'Querida {nombre}:\n\n' +
    'Llegó la Nochebuena y con ella el momento que este arbolito estuvo esperando todo el mes. ' +
    'Cada bolita que apareció fue un pedacito de cariño guardado para ti, y hoy, por fin, la estrella se encendió.\n\n' +
    'Gracias por tu sonrisa, por tu paciencia, por las conversaciones largas y por las risas que salen sin avisar. ' +
    'Gracias por hacer que las cosas sencillas se sientan especiales.\n\n' +
    'Deseo que esta Navidad te abrace fuerte, que el año que viene te trate con ternura y que nunca te falten motivos para brillar, ' +
    'igualito a esa estrella.\n\n' +
    '¡Feliz Navidad!';

// =========================================================
//  TEXTOS DE LOS MOMENTOS ESPECIALES
// =========================================================
export const QUIEN = 'el Monito';   // quien firma las sorpresas

export const TXT_VELITAS = {
  mensaje: 'Que cada velita que enciendas represente un deseo, una ilusión y una razón para seguir sonriendo. ' +
    'Que nunca te falten motivos para brillar, ni esperanza para alcanzar todo aquello que sueñas. Que el mundo de los negocios internacionales te abra todas sus puertas ' +
    'y que nunca te falten rosas. 🌹 ¡Feliz Noche de Velitas!',
  deseos: [
    'Por las muchas frutas 🍓', 'Por el Winnie Pooh de nuestra amistad 🍯', 'Por el calendario del ventarrón 📅',
    'Por nuestra amistad, que dure mucho 🤝', 'Mucha salud en tu próximo año 💛', 'Que te pasen cosas bonitas siempre ✨',
    'Por el viaje a Corea 🇰🇷',
    'Por los arándanos de cada mañana 🫐', 'Por tus rizos, que siempre se vean hermosos 🌀', 'Por un pankeke con mucha miel 🥞',
    'Por los k-dramas que nos faltan por ver 📺', 'Por tus girasoles, que nunca se marchiten 🌻', 'Por tu sonrisa, que alegra cualquier día 😊',
    'Para que no te presiones por nada y todo fluya 🍃', 'Por tu carrera en Negocios Internacionales: que el mundo sea tu oficina 🌎', 'Por las ganas de seguir, aunque cueste 💪',
    'Por la buena amiga que eres 🫶', 'Por mucho buñuelo y natilla esta Navidad 🍩', 'Por días tranquilos y noches de descanso 🌙',
    'Por las conversaciones que nos hacen reír 💬', 'Por el ramo de rosas que te espera 🌹', 'Por tus sueños, que se vayan cumpliendo uno a uno 🌠',
    'Por tus rosas favoritas: que siempre te regalen flores 🌹', 'Por que seas la mujer más feliz este año 💖'
  ]
};

export const TXT_GRADO = {
  titulo: '¡LO LOGRASTE! 🎓',
  mensaje: 'Hoy celebramos mucho más que un grado. Celebramos todo el esfuerzo, la dedicación, los sacrificios y cada momento ' +
    'en el que decidiste continuar, incluso cuando las cosas no eran fáciles.\n\n' +
    'Ahora eres toda una profesional en Negocios Internacionales: el mundo entero es tu oficina. 🌎\n\n' +
    '¡Este logro es tuyo y tienes muchísimas razones para sentirte orgullosa!\n\n' +
    'Y como sé que te encantan las rosas, el Monito te tiene un ramo de rosas 🌹 para celebrar contigo.'
};

export const TXT_FUTURO = {
  carta: 'Quiero que sepas lo orgullosa que debes sentirte de ti misma, y lo orgulloso que también me siento yo de verte graduando. ' +
    'No sé qué día es, quizás el 18 o el 19, aún no estoy seguro. Pero ¿sabes de qué sí estoy seguro? De que mereces muchísimo ese título, ' +
    'de que, con lo que te conozco, has luchado mucho por obtenerlo, y de que esto apenas va a ser un pequeño paso para todo lo que vas a lograr. ' +
    'Confío mucho en ti y en tus capacidades: eres alguien muy inteligente, no lo dudes, casi una nerd jajaja.\n\n' +
    'Después de tanto esfuerzo, de tantas cosas que tuviste que aguantar, incluso a esa abuela que seguramente también puso su granito ' +
    'de arena para hacerte más fuerte, aunque te sacó más canas de las que ella tiene jajaja, es broma, hoy puedes mirar atrás y darte cuenta de todo lo que has conseguido.\n\n' +
    'Este grado no es solamente un diploma. Es la prueba de que cuando te propones algo y perseveras, eres capaz de alcanzar grandes cosas. ' +
    'Y tú elegiste Negocios Internacionales: un mundo entero de oportunidades, países, culturas y sueños por recorrer. 🌎\n\n' +
    'Espero de mucho corazón que puedas lograr muchas cosas. Como amigo, te lo deseo muchísimo, muchísimo. ' +
    'Quizás ese día no te escriba un mensajito, sino que lo leas por acá, para que sepas lo que realmente pienso y siento, ' +
    'porque lo estoy escribiendo en una madrugada pensando en ti. Ahora mismo solo sé que pienso en ti y que me preocupo por ti.\n\n' +
    'No te presiones por tener que decidir inmediatamente qué camino tomar. No tienes que tener toda tu vida resuelta ahora mismo. ' +
    'Date la oportunidad de explorar, equivocarte, aprender y descubrir qué es lo que verdaderamente te apasiona.\n\n' +
    'Espero que puedas dedicarte a algo que te apasione dentro del mundo de los negocios, y no a lo que los demás te recomienden. ' +
    'Escoge aquello que te nazca del corazón, que te haga ilusión y que te permita levantarte cada día con ganas de seguir creciendo.\n\n' +
    'Confía en tus capacidades, disfruta cada etapa y nunca pienses que vas tarde. Cada persona tiene su propio tiempo y su propia historia.\n\n' +
    'Ah, y como a ti te encantan las rosas, te tengo un ramo de rosas 🌹 para cuando nos veamos, para que tengas algo con qué acordarte de este día.\n\n' +
    '¡Felicitaciones por tu grado! Te mereces todo lo bueno que está por venir. ❤️',
  final: 'Y recuerda: lo mejor de tu historia todavía está por escribirse.'
};

export const TXT_REGALO = {
  antes1: 'Hay una sorpresa que todavía te espera...',
  antes2: 'Este regalo no se puede abrir antes del 24 de diciembre.',
  momento: '¡LLEGÓ EL MOMENTO! 🎁',
  mensaje: 'Este regalo es algo especial que el Monito preparó para ti.\n\nAhora sí, llegó el momento de descubrirlo.\n\n' +
    'Tu regalo de Navidad te lo voy a dar en persona. 🎁\n\nTe doy una pista: es verde 💚 y lo querías el año pasado.',
  boton: 'EL MONITO TIENE UNA SORPRESA PARA TI ❤️',
  final: '¡FELIZ NAVIDAD!',
  finalTexto: 'Espero que disfrutes mucho esta sorpresa. La preparé con mucho cariño para ti. Tu regalo de Navidad te lo voy a dar en persona. 🎁',
  pista: 'Te doy una pista: es verde 💚 y lo querías el año pasado.',
  firma: 'Con cariño, el Monito.'
};

export const TXT_NAVIDAD = {
  titulo: '¡FELIZ NAVIDAD, {nombre}! 🎄',
  mensaje: 'Hoy el arbolito está completo, la estrella brilla y diciembre llegó a su punto más bonito. ' +
    'Espero pasar más Navidades compartiendo contigo, como la buena amiga que eres. ' +
    'Mereces todo lo bonito que te pase, y que esta Navidad comas mucho buñuelo y natilla, jajaja. 🥣' +
    ' Gracias por dejar que este pedacito de Navidad fuera tuyo.'
};

export const TXT_DESPEDIDA = {
  titulo: '¡Adiós, año viejo!',
  mensaje: 'Se va un año que te enseñó muchas cosas: algunas bonitas, otras difíciles, pero todas te hicieron más fuerte. ' +
    'Despídelo con gratitud, con una sonrisa y con las doce uvas listas. Lo que viene es nuevo y es tuyo.\n\n' +
    'Que esta noche estés rodeada de gente bonita, bailando hasta que se canse el Monito. 💃'
};

export const TXT_ENERO = {
  carta: 'Querida {nombre}:\n\n' +
    '¡Feliz Año Nuevo! Hoy empieza una página en blanco y tienes todo el derecho de llenarla con lo que te haga feliz, ' +
    'por ejemplo cortarte el pelo jajaja, aunque me gusta mucho como lo tienes. Espero que no quedes como Dora la exploradora.\n\n' +
    'Que este año te traiga nuevos comienzos, metas que se cumplen poquito a poco y sueños que dejan de ser sueños. ' +
    'Que tengas días tranquilos, conversaciones bonitas y la paciencia que a veces nos hace falta.\n\n' +
    'No olvides todo lo que lograste el año pasado. Llegaste hasta aquí con tu esfuerzo, y eso dice mucho de ti. ' +
    'Ahora te toca disfrutar el camino, equivocarte sin miedo y celebrar cada pasito.\n\n' +
    'Aquí sigo, por si necesitas hablar, desahogarte o reírte un rato.\n\n' +
    'Espero que este año no te presiones por nada y que todo fluya mucho. Que sea el mejor año, que logres muchas cositas ' +
    'y que seas la mujer más feliz.\n\n' +
    'Y espero que este año hagas muchas cosas más por contar, momentos inolvidables, para que me mandes audios de 20 minutos jajaja. ' +
    'Me gusta escucharlos, la verdad; es como un pódcast.\n\n' +
    'En fin, quiero que este año puedas seguir luchando contra eso cada día, y sé que te vas a mejorar: este año va a ser diferente. ' +
    'A pesar de la distancia, quiero apoyarte desde acá, mandándote mucha fuerza para superar todo esto, porque sé que día a día ' +
    'te esfuerzas por mejorar. Y quiero que sepas que, sean cuales sean las decisiones que tomes, tendrás un amigo al cual podrás ' +
    'contarle y en el que podrás apoyarte, sea lo que sea (menos cortarte el cabello, me gustan tus rizos 🌀).\n\n' +
    'El punto es que quiero que este año sea diferente a los demás, que empieces a disfrutar las pequeñas cosas que hay en lo que ' +
    'haces día a día. Te escribo esto desde el corazón, lo ando escribiendo yo jajaja. Te lo digo porque de verdad quiero que mejores, ' +
    'y haré lo posible por sacarte siempre una sonrisa, como por ejemplo con estas sorpresas, aunque quién sabe si las leas. ' +
    'Pero sé que las hice con cariño para ti.\n\n' +
    'Y sí, empalagan, la verdad, porque soy y no soy así: siento que tú sacas ese lado de mí, quizás porque, bueno, ya sabes por qué. ' +
    'Creo que no hace falta decirlo jajaja.\n\n' +
    'Quiero que este año hagas una lista de todo lo que quieras hacer y la cumplas, linda, porque mereces eso. Hay que cumplir las ' +
    'metas del año, como ir a acampar o cositas así, para que tengas en mente lo que quieres hacer y puedas cumplirlo todo y disfrutes mucho la vida.\n\n' +
    'Por cierto, casi se me olvida: este año debes comer más frutas que el anterior, eh. 🍓 Las frutas son ricas, ricas. ' +
    'El picante también, aunque a mí no me guste; sé que a ti te gusta mucho. 🌶️\n\n' +
    'En fin, espero que este año sea el mejor. ❤️\n\n' +
    '¡Que este año sea el tuyo! ✨',
  firma: 'Con cariño, el Monito.'
};

// =========================================================
//  CORREO DE NAVIDAD
// =========================================================
export const CARINO = [
  { titulo: 'Por si hoy fue un día pesado', texto: 'Respira. Lo estás haciendo mejor de lo que crees, {nombre}. Mañana será otro día y aquí sigue el arbolito esperándote.' },
  { titulo: 'Un recordatorio', texto: 'Eres más fuerte de lo que te sientes, más capaz de lo que piensas y más querida de lo que imaginas.' },
  { titulo: 'Para cuando no puedas dormir', texto: 'Pon la chimenea, baja las luces y deja que el fuego te acompañe un ratico. Todo va a estar bien.' },
  { titulo: 'Un abrazo guardado', texto: 'Este mensaje no se gasta: cada vez que lo abras, cuenta como un abrazo nuevo.' },
  { titulo: 'Para tu antojo', texto: 'Hoy te mereces un pankeke con arándanos y toda la fruta que quieras. Come rico, {nombre}. 🥞🫐' },
  { titulo: 'Como Winnie Pooh', texto: 'Winnie Pooh decía que a veces las cosas más pequeñas ocupan más lugar en el corazón. Así eres tú para mí. 🍯' },
  { titulo: 'Sin razón', texto: 'Este mensaje no tiene ningún motivo especial. Solo quería que supieras que eres bonita persona.' }
];

export const DESEOS_NAVIDAD = [
  'Que en tu mesa nunca falten la natilla ni los buñuelos.',
  'Que diciembre te devuelva toda la alegría que regalas.',
  'Que los aguinaldos los ganes todos (menos uno, para que no te creas).',
  'Que cada novena tenga un villancico desafinado y muchas risas.',
  'Que el año que viene te sorprenda bonito.',
  'Que tengas paz, salud y muchas ganas de soñar.',
  'Que no te falten los arándanos, la fruta y un buen pankeke. 🫐🥞',
  'Que tu amistad con el Monito dure muchas Navidades, como Winnie Pooh y sus amigos. 🍯'
];

// =========================================================
//  CIUDAD NAVIDEÑA: sorpresas al tocar
// =========================================================
export const CIUDAD = {
  casa: ['¡Toc, toc! Adentro huele a natilla 🍮', 'En esta casa están rezando la novena 🙏', 'Aquí alguien está envolviendo regalos a escondidas 🎁', '¡Alguien grita "ven, ven, ven"! 🎶'],
  tienda: ['Panadería: ¡buñuelos calienticos! 🥯', 'Tienda de luces: todo a mitad de precio ✨', 'Juguetería: abierta hasta la medianoche 🧸'],
  arbol: ['¡Se encendieron las luces del arbolito! 🎄'],
  farol: ['El farol brilla más fuerte 🏮'],
  persona: ['¡Feliz Navidad, {nombre}! 👋', '¿Ya probaste los buñuelos? 😋', '¡Nos vemos en la novena!', '¡Qué frío tan rico!'],
  regalo: ['¡Encontraste un regalito en la calle! 🎁']
};

// ---------- Las 12 uvas de Alejita (31 de diciembre) ----------
export const UVAS_2027 = [
  { t: 'Por tus ojos', m: 'Que nunca pierdas ese brillo tan bonito que tienen tus ojos y que tanto me gusta contemplar.' },
  { t: 'Por tus rizos', m: 'Que nunca dejes de lucir esos rizos tan hermosos que te hacen inconfundible.' },
  { t: 'Por tu sonrisa', m: 'Que este año te sobren motivos para sonreír, porque me encanta verte feliz.' },
  { t: 'Por tu belleza', m: 'Que nunca olvides lo preciosa que eres, incluso en esos días en los que no lo notes.' },
  { t: 'Por tus sueños', m: 'Que todo ese esfuerzo y dedicación que pones en tus metas dé frutos maravillosos.' },
  { t: 'Por tu salud', m: 'Que este año esté lleno de bienestar, tranquilidad y mucha fortaleza para ti.' },
  { t: 'Por tu felicidad', m: 'Que la vida te sorprenda con momentos tan bonitos como los que mereces.' },
  { t: 'Por tus gustos', m: 'Que nunca te falten tus K-dramas, tus frutitas, tus flores y todas esas pequeñas cosas que te encantan.' },
  { t: 'Por tu corazón', m: 'Que siempre recibas el mismo cariño y dulzura que transmites a los demás.' },
  { t: 'Por tus logros', m: 'Que sigas demostrando lo capaz, inteligente y dedicada que eres.' },
  { t: 'Por nuestra amistad', m: 'Que sigamos compartiendo risas, conversaciones y momentos que se conviertan en recuerdos especiales.' },
  { t: 'Por ti, Alejita', m: 'Que el 2027 te regale todo lo bonito que mereces. Y ojalá me permita seguir conociendo esa personita tan especial que eres para mí. ❤️' }
];
