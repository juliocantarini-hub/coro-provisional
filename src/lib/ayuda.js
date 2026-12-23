// ─────────────────────────────────────────────────────────────────────────────
// CENTRO DE AYUDA
//
// Todos los textos de la Ayuda están acá. Se pueden editar libremente.
//
// Cada capítulo tiene:
//   id        → identificador (no cambiarlo: lo usan los botones "?")
//   rutas     → pantallas desde las que el botón "?" abre este capítulo
//   ir        → (opcional) a dónde lleva el botón "Ir a …" al final
//   bloques   → el contenido, en orden. Cada bloque puede ser:
//                 'Un párrafo de texto'
//                 { sub: 'Un subtítulo' }
//                 { lista: ['un punto', 'otro punto'] }
//                 { pasos: ['primero esto', 'después esto'] }     (numerados)
//                 { nota: 'Un consejo destacado' }
//   En cualquier texto, **así** se ve en negrita.
// ─────────────────────────────────────────────────────────────────────────────

export const CAPITULOS_CANTANTE = [
  {
    id: 'primeros-pasos', emoji: '👋', color: '#E1F5EE', titulo: 'Primeros pasos',
    resumen: 'Cómo entrar, cómo se usa el menú y qué hay en cada parte.',
    rutas: [],
    bloques: [
      'Esta es la app de tu coro: el repertorio con sus partituras y audios, los ensayos, los avisos y un lugar para entrenar la voz, todo junto.',
      'Funciona en el **celular**, la **tablet** y la **compu**: entrás con el mismo correo y contraseña, y ves lo mismo en todos lados. Se puede usar desde el navegador o instalarla (ver "Instalar la app").',
      { sub: 'Entrar por primera vez' },
      { pasos: [
        'En la pantalla de ingreso tocá **"Solicitá acceso"** y completá tus datos (nombre, voz, teléfono, fecha de nacimiento y correo).',
        'Me llega tu pedido y te apruebo. Hasta entonces vas a ver un aviso de "pendiente de aprobación".',
        'Una vez aprobado, entrás con tu correo y tu contraseña.',
      ] },
      { sub: 'El menú' },
      'En la computadora el menú está siempre a la izquierda. En el celular se abre con el botón **☰** de arriba a la izquierda. Está ordenado en dos grupos: **Mi coro** (repertorio, entrenamiento, calendario, avisos, encuestas y textos) y **Yo** (tu asistencia, tus compañeros y tu perfil).',
      { nota: 'Cuando tengas una duda, entrá a **Ayuda** en el menú: ahí está esta guía.' },
    ],
  },
  {
    id: 'inicio', emoji: '🏠', color: '#E1F5EE', titulo: 'Inicio',
    resumen: 'El resumen de todo: lo próximo, lo nuevo y lo que tenés pendiente.',
    rutas: ['/'], ir: '/',
    bloques: [
      'Es lo primero que ves al entrar. Reúne lo más importante del momento:',
      { lista: [
        '**Próximo evento:** el ensayo o concierto más cercano, con fecha, hora y lugar.',
        '**¿Venís?** Si hay un ensayo o evento en las próximas 48 horas, podés confirmar si vas sin salir de Inicio.',
        '**Cuadritos de resumen:** obras del repertorio, avisos sin leer y eventos próximos. Tocalos para ir directo.',
        '**Encuesta o cuestionario pendiente**, si hay alguno para responder.',
        '**Mis pagos:** el estado de tu cuota del mes y las colectas, si el coro las usa.',
      ] },
      'De vez en cuando aparece un mensajito arriba: un saludo de cumpleaños, el recordatorio del ensayo de hoy o un "te extrañamos" si hace mucho que no entrás. Se va solo a los pocos segundos.',
    ],
  },
  {
    id: 'repertorio', emoji: '🎵', color: '#E1F5EE', titulo: 'Repertorio',
    resumen: 'Las obras del coro con su partitura, los audios de tu voz y tu avance.',
    rutas: ['/repertorio'], ir: '/repertorio',
    bloques: [
      'Acá están todas las obras que publiqué. Podés filtrarlas: **Todas**, **Próximo ensayo**, **En estudio** y **Repertorio activo**.',
      { sub: 'Dentro de una obra' },
      { lista: [
        '**Partitura en PDF**, con botones para abrirla, descargarla o imprimirla.',
        '**Audios:** el general y el de cada cuerda. El de tu voz está marcado con ★.',
        '**Mis notas** con indicaciones para estudiarla.',
      ] },
      { sub: 'Tu avance' },
      'En cada obra marcás cómo vas: **Pendiente**, **En progreso** o **Estudiada ✓**. En la lista vas a ver "◐ En progreso" o "✓ Estudiada" al lado de cada título.',
      { sub: 'Tu dedicación al estudio' },
      'Arriba aparece un porcentaje que mide tu hábito de estudio: cuántas obras abriste y con qué frecuencia. No mide si la obra está aprendida.',
      { nota: 'Cuando se suma una obra nueva el porcentaje baja un poco, porque hay material que todavía no abriste. Es normal: vuelve a subir a medida que la estudiás.' },
      { nota: 'Partituras y audios están en Google Drive: no ocupan lugar en tu celular, pero necesitás conexión para verlos.' },
    ],
  },
  {
    id: 'entrenamiento', emoji: '🎙️', color: '#FBF3DF', titulo: 'Entrenamiento',
    resumen: 'Técnica vocal, afinación, ritmo y lectura de partitura, a tu ritmo.',
    rutas: ['/entrenamiento'], ir: '/entrenamiento',
    bloques: [
      'Un lugar para practicar entre ensayo y ensayo. Tiene cuatro tarjetas, y arriba te muestra con cuántos ejercicios entrenaste hoy.',
      { sub: '🎙️ Técnica vocal' },
      'Ejercicios de respiración, resonancia, agilidad, rango, afinación y vocalización. Cada uno suena con piano y un teclado te muestra las notas. Lo frenás cuando quieras con **Stop**. El botón **"Buscá tu nota"** abre un piano con el rango cómodo de tu cuerda.',
      { sub: '🎯 Practicá tu afinación' },
      'Elegís una obra y ves la partitura con **tu voz resaltada en verde**. Podés escucharla en piano, bajar la velocidad y usar el **medidor de afinación**: cantás y te muestra si estás afinado, alto o bajo.',
      'Con **"Grabarme y ver informe"** elegís un fragmento (de qué compás a qué compás), escuchás tu primera nota, viene una cuenta de clics y cantás. Al terminar recibís un informe de **afinación** y **ritmo**, con lo que conviene pulir y, si querés, consejos de práctica.',
      { nota: 'Tu grabación nunca se guarda ni sale del celular: se analiza y se descarta.' },
      { sub: '🥁 Ritmo' },
      'Ejercicios de lectura rítmica que avanzan de a poco: escuchás el ritmo, lo ves escrito y lo marcás tocando el botón. Cada nivel se abre al aprobar 3 ejercicios con 80% o más.',
      { sub: '🎼 Entendé la partitura' },
      'Ocho lecciones cortas para orientarte en la partitura: dónde está tu voz, los signos de repetición, el compás, las figuras, las claves, las notas y los intervalos. Todas están abiertas; al final de cada una pasás a la siguiente.',
    ],
  },
  {
    id: 'calendario', emoji: '📅', color: '#E6F1FB', titulo: 'Calendario',
    resumen: 'Ensayos, conciertos y cumpleaños. Confirmá si vas.',
    rutas: ['/calendario'], ir: '/calendario',
    bloques: [
      'Muestra todos los eventos publicados del coro. Tenés dos vistas: **Lista** (lo que viene, en orden) y **Mes** (el calendario, con los cumpleaños de los integrantes).',
      { sub: 'Dentro de un evento' },
      'Ves fecha, hora, lugar, las obras que vamos a trabajar y mis indicaciones.',
      { sub: 'Confirmar asistencia' },
      'Marcá **Asistiré ✓**, **No podré ir** o **Aún no sé**. A mí me sirve muchísimo para organizar el ensayo. También podés confirmarlo desde Inicio cuando el evento está cerca.',
      { nota: 'El día anterior te llega un recordatorio al celular. Si marcaste "No podré ir", no te llega.' },
    ],
  },
  {
    id: 'avisos', emoji: '🔔', color: '#FAECE7', titulo: 'Avisos',
    resumen: 'Mis comunicados, con obras, eventos y encuestas.',
    rutas: ['/avisos'], ir: '/avisos',
    bloques: [
      'Acá llegan los comunicados del coro. Los que no leíste tienen un punto de color y la campanita de arriba muestra cuántos son.',
      { lista: [
        'Tocá un aviso para abrirlo: queda marcado como leído.',
        'Si el aviso menciona obras o eventos, aparecen botones para ir directo a cada uno.',
        'Si tiene una **encuesta**, votás ahí mismo. Si tiene un **cuestionario**, tocá **"📝 Responder cuestionario"**.',
        'Con el botón de **WhatsApp** lo compartís con el texto ya armado.',
        '**"Marcar todos como leídos"** limpia la lista de una vez.',
      ] },
    ],
  },
  {
    id: 'encuestas', emoji: '📊', color: '#F3EFF8', titulo: 'Encuestas & Q',
    resumen: 'Votaciones rápidas y cuestionarios de varias preguntas.',
    rutas: ['/encuestas'], ir: '/encuestas',
    bloques: [
      'Tiene dos pestañas. El número rojo en el menú te avisa si tenés algo pendiente.',
      { sub: '📊 Encuestas' },
      'Preguntas rápidas con opciones, por ejemplo para elegir una fecha. Votás y ves los resultados.',
      { sub: '📝 Cuestionarios' },
      'Varias preguntas juntas, como el balance de fin de año: escalas del 1 al 5, opciones, obras del repertorio o respuestas escritas.',
      { lista: [
        'Podés **guardar y terminar después**: tus respuestas quedan guardadas.',
        'Cuando está completo, tocá **Enviar**.',
        'Tus respuestas las vemos solo vos y yo; el resto del coro no.',
      ] },
    ],
  },
  {
    id: 'textos', emoji: '📖', color: '#F3EFF8', titulo: 'Textos',
    resumen: 'Letras, traducciones y pronunciación de las obras.',
    rutas: ['/blog'], ir: '/blog',
    bloques: [
      'Acá publico los textos de las obras: la letra original, la traducción y la guía de pronunciación. Algunos traen un PDF que se ve en la misma pantalla.',
      'Los textos **destacados** aparecen arriba de todo.',
    ],
  },
  {
    id: 'asistencia', emoji: '✅', color: '#E1F5EE', titulo: 'Mi asistencia',
    resumen: 'Tu historial de presentes, ausentes y justificados.',
    rutas: ['/asistencia'], ir: '/asistencia',
    bloques: [
      'Muestra la asistencia que tomo en cada ensayo: **Presente**, **Ausente** o **Justificado**, y un gráfico con tu porcentaje de cada mes.',
      { nota: 'Es distinta de la confirmación previa ("Asistiré"): esta es la lista que tomo en el ensayo. Solo yo la puedo cambiar.' },
    ],
  },
  {
    id: 'companeros', emoji: '👥', color: '#E6F1FB', titulo: 'Mis compañeros',
    resumen: 'Los integrantes del coro, sus cuerdas y sus cumpleaños.',
    rutas: ['/companeros'], ir: '/companeros',
    bloques: [
      'La lista de integrantes activos con su cuerda, teléfono y cumpleaños. Podés filtrar por cuerda.',
      'Arriba ves cuántos están **en línea** en este momento (con un punto verde). Y si alguien cumple años hoy, aparece una franja para saludarlo.',
    ],
  },
  {
    id: 'perfil', emoji: '👤', color: '#F1EFE8', titulo: 'Mi perfil',
    resumen: 'Tus datos, el tamaño de la letra y las notificaciones.',
    rutas: ['/perfil'], ir: '/perfil',
    bloques: [
      { lista: [
        '**Tus datos:** nombre, cuerda, teléfono, fecha de nacimiento y correo.',
        '**Tamaño de letra:** normal, mediana o grande, si te cuesta leer.',
        '**Notificaciones:** desde acá las activás en cada celular o compu que uses.',
        '**Tu resumen de la temporada**, cuando lo publico.',
        '**Cambiar contraseña.**',
      ] },
    ],
  },
  {
    id: 'notificaciones', emoji: '📲', color: '#FAECE7', titulo: 'Notificaciones',
    resumen: 'Qué te avisa la app al celular y cómo activarlas.',
    rutas: [],
    bloques: [
      'La app te avisa cuando hay un aviso, una obra, un evento, un texto o un ejercicio nuevo, y te recuerda los ensayos el día anterior. Al tocar la notificación se abre la pantalla que corresponde.',
      { sub: 'Activarlas' },
      { pasos: [
        'Entrá a **Mi perfil** desde el celular (o la compu) donde las querés recibir.',
        'Tocá **"Activar notificaciones"** y aceptá cuando el teléfono te pregunte.',
        'Hacelo en cada aparato que uses: se activan por separado.',
      ] },
      { nota: 'Para que lleguen con la app cerrada conviene instalarla (ver "Instalar la app"). Si no te llegan, mirá "Problemas frecuentes".' },
    ],
  },
  {
    id: 'instalar', emoji: '📱', color: '#E1F5EE', titulo: 'Instalar la app',
    resumen: 'Tenerla como un ícono más en tu celular o en tu compu, sin tiendas.',
    rutas: [],
    bloques: [
      'La app se instala desde el navegador, sin pasar por Google Play ni App Store, y queda como un ícono más. No es obligatorio: también la podés usar directamente desde el navegador, entrando al link del coro.',
      { sub: 'En Android (Chrome)' },
      { pasos: [
        'Abrí el link de la app del coro en **Chrome**.',
        'Tocá los tres puntos **⋮** arriba a la derecha.',
        'Elegí **"Instalar app"** o **"Agregar a pantalla de inicio"** y confirmá.',
      ] },
      { nota: 'Si aparece un aviso de Google Play Protect, tocá "Instalar de todas formas": es normal en apps que no están en la tienda.' },
      { sub: 'En iPhone (Safari)' },
      { pasos: [
        'Abrí el link de la app del coro en **Safari** (en iPhone tiene que ser Safari).',
        'Tocá el botón de compartir **□↑** abajo.',
        'Elegí **"Agregar a pantalla de inicio"** y tocá **Agregar**.',
        'Abrí siempre la app desde ese ícono: en iPhone las notificaciones solo funcionan así.',
      ] },
      { sub: 'En la compu (Chrome o Edge)' },
      { pasos: [
        'Abrí el link de la app del coro en **Chrome** o **Edge**.',
        'En la barra de direcciones, a la derecha, tocá el ícono de **instalar** (una pantallita con una flecha o un ➕). Si no aparece, abrí el menú **⋮** (o **⋯** en Edge) y buscá **"Instalar"** o **"Aplicaciones → Instalar este sitio como una aplicación"**.',
        'Confirmá. La app se abre en su propia ventana y queda en el escritorio o en el menú de inicio, como un programa más.',
      ] },
      { nota: 'Para recibir las notificaciones también en la compu, entrá a **Mi perfil** desde ahí y tocá **"Activar notificaciones"**: cada aparato se activa por separado.' },
    ],
  },
  {
    id: 'temporada', emoji: '🏆', color: '#FBF3DF', titulo: 'Resumen de la temporada',
    resumen: 'Cómo fue tu año en el coro, en una tarjeta.',
    rutas: ['/temporada'],
    bloques: [
      'Al terminar el año publico un resumen para cada integrante: asistencia, conciertos, obras, tu dedicación al estudio y un mensaje personal. Cuando está listo aparece en Inicio, y siempre lo podés volver a ver desde **Mi perfil**.',
    ],
  },
  {
    id: 'receso', emoji: '☀️', color: '#FBF3DF', titulo: 'Receso',
    resumen: 'Qué pasa con la app en las vacaciones del coro.',
    rutas: [],
    bloques: [
      'Durante el receso la app muestra menos secciones: siempre **Inicio**, **Entrenamiento** (si lo dejo abierto) y **Mi perfil**. En Inicio vas a ver una tarjeta con mi mensaje y cuántos días faltan para volver.',
      { sub: '🎯 Desafío del receso' },
      'Si lo activo, la meta es entrenar una cantidad de días antes de la vuelta. Cuenta cada día que completás al menos un ejercicio de Entrenamiento. Tu avance se ve en Inicio y en Entrenamiento.',
    ],
  },
]

export const CAPITULOS_DIRECCION = [
  {
    id: 'd-panel', emoji: '🎛️', color: '#E1F5EE', titulo: 'El panel y la vista Cantante',
    resumen: 'Cómo moverte entre Admin y Cantante, y qué muestra el Dashboard.',
    rutas: ['/admin'], ir: '/admin',
    bloques: [
      'Arriba del menú está el selector **Cantante / Admin**. En Cantante ves la app exactamente como la ve el coro, sin usar otra cuenta. Al iniciar sesión entrás directo a Admin.',
      { sub: 'Dashboard' },
      { lista: [
        'Arriba: cantantes activos, obras publicadas, eventos próximos y asistencias pendientes.',
        '**Acciones rápidas** para crear obras, eventos, avisos y textos.',
        'Al final: la **encuesta activa**, la **asistencia del mes**, el **resumen financiero** y el acceso a **Estado de la app** (receso y mantenimiento).',
      ] },
    ],
  },
  {
    id: 'd-obras', emoji: '🎵', color: '#E1F5EE', titulo: 'Obras',
    resumen: 'Cargar partituras y audios, y publicarlos.',
    rutas: ['/admin/obras'], ir: '/admin/obras',
    bloques: [
      { sub: 'Crear una obra' },
      { pasos: [
        'Tocá **"Nueva obra"** y completá título y compositor.',
        'Elegí el estado: En estudio, Repertorio activo, Próximo ensayo o Archivado.',
        'Pegá el link de Google Drive de la partitura y de cada audio (general y por cuerda). La app saca sola lo que necesita del link.',
        'Sumá notas para los cantantes, si querés.',
        'Publicala con el interruptor. La primera vez que se publica, al coro le llega una notificación.',
      ] },
      { nota: 'Los archivos de Drive tienen que estar compartidos como "Cualquier persona con el enlace puede ver".' },
      { nota: 'Si el coro tiene cuerdas además de Soprano, Contralto, Tenor y Bajo (Mezzo, Barítono, Soprano I y II…), también se pueden cargar sus audios.' },
    ],
  },
  {
    id: 'd-eventos', emoji: '📅', color: '#E6F1FB', titulo: 'Eventos y ensayo semanal',
    resumen: 'Ensayos, conciertos, confirmaciones y el ensayo de todas las semanas.',
    rutas: ['/admin/eventos'], ir: '/admin/eventos',
    bloques: [
      'Cada evento tiene título, tipo (Ensayo, Concierto, Reunión u Otro), fecha y hora, lugar, las obras que se van a trabajar y notas para los cantantes. Al publicarlo llega una notificación, y el día anterior sale un recordatorio a quienes no avisaron que faltan.',
      'En el detalle de cada evento ves cuántos confirmaron, cuántos no van y cuántos no respondieron.',
      { sub: 'Ensayo de todas las semanas' },
      'En Eventos se configura el ensayo fijo (día, hora y lugar). La app crea sola el próximo ensayo una semana antes, sin mandar aviso de "Nuevo evento". También podés programar cambios: otro horario por un tiempo o meses sin ensayo.',
      { nota: 'Si un ensayo automático cae en feriado, borralo: no se vuelve a crear.' },
    ],
  },
  {
    id: 'd-asistencia', emoji: '✅', color: '#E1F5EE', titulo: 'Asistencia',
    resumen: 'Tomar lista en el ensayo.',
    rutas: ['/admin/asistencia'], ir: '/admin/asistencia',
    bloques: [
      { pasos: [
        'Creá una lista con la fecha y una descripción. Aparecen todos los cantantes activos.',
        'Marcá a cada uno: **✓ Presente**, **✕ Ausente** u **○ Justificado**. Los que todavía no marcaste se ven sin marca.',
        'Para cambiar el título, tocá el lápiz ✎ al lado.',
      ] },
      'Con esto se arma "Mi asistencia" de cada cantante y la asistencia del mes del Dashboard. Al empezar el año, **"Resetear año"** borra las listas del ciclo anterior.',
    ],
  },
  {
    id: 'd-avisos', emoji: '🔔', color: '#FAECE7', titulo: 'Avisos',
    resumen: 'Comunicar novedades, con encuesta o cuestionario.',
    rutas: ['/admin/avisos'], ir: '/admin/avisos',
    bloques: [
      { lista: [
        '**Tipo:** General, Nuevo material, Cambio de horario, Evento, Urgente o Encuesta.',
        '**Obras y eventos relacionados:** el cantante ve botones para ir a cada uno.',
        '**Encuesta:** agregá la pregunta y las opciones dentro del mismo aviso.',
        '**Cuestionario:** elegí uno abierto y el cantante ve el botón "📝 Responder cuestionario". La notificación lo lleva directo a responderlo.',
      ] },
      'Al publicarlo por primera vez sale la notificación. La columna **Lecturas** muestra cuántos lo leyeron, y cada aviso se comparte por WhatsApp con un botón.',
    ],
  },
  {
    id: 'd-encuestas', emoji: '📊', color: '#F3EFF8', titulo: 'Encuestas y cuestionarios',
    resumen: 'Votaciones rápidas y cuestionarios con resultados por persona.',
    rutas: ['/admin/encuestas'], ir: '/admin/encuestas',
    bloques: [
      { sub: '📊 Encuestas' },
      'Se crean desde un aviso de tipo Encuesta. Acá ves los resultados en vivo, y también en el Dashboard.',
      { sub: '📝 Cuestionarios' },
      { pasos: [
        'Tocá **"Nuevo cuestionario"**, o empezá desde la plantilla **"Balance de fin de año"**.',
        'Armá las preguntas: texto libre, escala del 1 al 5 (con las palabras que quieras), una opción, varias opciones, Sí/No u obras del repertorio (elegís cuáles aparecen).',
        'Con **"🧪 Probar en mi perfil"** lo respondés vos primero, como un cantante, para ver cómo queda.',
        'Cuando está listo, **"📨 Enviar ahora"**: se abre para el coro y les llega una notificación que abre el cuestionario.',
      ] },
      'En los resultados ves el **resumen por pregunta** y la **vista por persona**. Se puede imprimir, guardar en PDF y descargar en CSV. Los cuestionarios no son anónimos, pero cada cantante solo ve sus propias respuestas.',
      { nota: 'Si armás tu propia versión del Balance, guardala con "Guardar como mi plantilla del Balance" y la próxima vez empieza así.' },
    ],
  },
  {
    id: 'd-textos', emoji: '📖', color: '#F3EFF8', titulo: 'Textos',
    resumen: 'Letras, traducciones y pronunciación de las obras.',
    rutas: ['/admin/blog'], ir: '/admin/blog',
    bloques: [
      'Cada texto tiene título, un resumen corto, el contenido y, si querés, un PDF de Drive. Marcalo como **Destacado** para que aparezca arriba. Al publicarlo, al coro le llega una notificación.',
      { nota: 'Esta sección es solo para los textos de las obras: letra, traducción y pronunciación.' },
    ],
  },
  {
    id: 'd-estudio', emoji: '📘', color: '#E1F5EE', titulo: 'Estudio',
    resumen: 'Quién estudia el repertorio y con qué frecuencia.',
    rutas: ['/admin/estudio'], ir: '/admin/estudio',
    bloques: [
      'La app anota cada vez que un cantante abre una obra. Con eso calcula su **dedicación**: el promedio entre **cobertura** (cuántas obras distintas abrió) y **frecuencia** (cuántas veces, hasta un máximo).',
      { lista: [
        '**Verde (70% o más):** dedicación alta.',
        '**Rojo (40 a 69%):** puede mejorar.',
        '**Gris (menos de 40%):** casi no abrió el material.',
      ] },
      { nota: 'No mide si la obra está aprendida, sino el hábito de estudio.' },
    ],
  },
  {
    id: 'd-entrenamiento', emoji: '🎙️', color: '#FBF3DF', titulo: 'Entrenamiento',
    resumen: 'Informes de cada cantante, ejercicios y partituras para afinar.',
    rutas: ['/admin/entrenamiento', '/admin/partituras', '/admin/informes-afinacion', '/admin/ritmo', '/admin/vocalizacion', '/admin/teoria', '/admin/auditiva', '/admin/ritmo-dictado'], ir: '/admin/entrenamiento',
    bloques: [
      'Está organizado en pestañas:',
      { lista: [
        '**Informes:** qué practica cada cantante. Técnica vocal (ejercicios y veces), afinación (resumen de cada informe, nunca el audio), ritmo (nivel alcanzado, con opción de desbloquear o reiniciar) y Entendé la partitura (lecciones completas).',
        '**Ejercicios:** el catálogo de técnica vocal del coro.',
        '**Afinación:** las partituras para "Practicá tu afinación", en formato **MusicXML** (se exporta desde MuseScore, Finale o Sibelius).',
      ] },
      { nota: 'Los porcentajes de afinación que ves vos son más exigentes que los del cantante, para tener una medida más precisa sin desanimarlo.' },
    ],
  },
  {
    id: 'd-estadistica', emoji: '📈', color: '#E6F1FB', titulo: 'Estadística y notificaciones',
    resumen: 'Cómo usa la app cada integrante y qué notificaciones salieron.',
    rutas: ['/admin/estadistica', '/admin/notificaciones'], ir: '/admin/estadistica',
    bloques: [
      'Muestra cuántas veces entró cada uno, su última actividad y qué secciones, obras, eventos y avisos abre. Se puede ordenar, descargar en CSV y reiniciar (escribiendo BORRAR).',
      { sub: '🔔 Notificaciones enviadas' },
      'Cada notificación que mandó la app: a cuántas personas y aparatos, cuántas fallaron y quiénes la abrieron. En el detalle ves cada persona y cada aparato (iPhone, Android, compu), y quiénes no tienen las notificaciones activadas.',
      { nota: '"Enviada" quiere decir que Google o Apple la recibieron. Si el celular la muestra depende de sus permisos y del ahorro de batería. "La abrió" es seguro.' },
      { sub: '🏆 Reporte de fin de temporada' },
      'También desde Estadística. Ver el capítulo "Reporte de temporada".',
    ],
  },
  {
    id: 'd-cantantes', emoji: '👥', color: '#E6F1FB', titulo: 'Cantantes',
    resumen: 'Aprobar, dar de alta, cambiar datos y contraseñas.',
    rutas: ['/admin/usuarios', '/admin/cantantes'], ir: '/admin/usuarios',
    bloques: [
      { lista: [
        '**Aprobar:** quien se registra aparece como "Pendiente". Cambiale el estado a **Activo** para que pueda entrar.',
        '**Agregar cantante:** lo das de alta vos, sin que tenga que registrarse.',
        '**Inactivo:** para quien dejó el coro; ya no puede entrar.',
        '**Contraseña:** genera una contraseña temporal si alguien no puede entrar.',
        '**Editar:** datos, cuerda, rol y **cuota personalizada** (por ejemplo, un descuento familiar).',
        '**Imprimir** la lista eligiendo qué datos incluir.',
      ] },
      'La campanita 🔔/🔕 al lado de cada nombre indica si tiene las notificaciones activadas, y el punto verde, si está en línea.',
    ],
  },
  {
    id: 'd-pagos', emoji: '💰', color: '#E1F5EE', titulo: 'Pagos y colectas',
    resumen: 'Cuotas mensuales y colectas puntuales.',
    rutas: ['/admin/pagos'], ir: '/admin/pagos',
    bloques: [
      { lista: [
        '**Cuotas mensuales:** se cargan por tramos (de qué mes a qué mes, con su monto). Si la cuota aumenta, cargás un tramo nuevo sin tocar los anteriores.',
        '**Colectas:** con nombre libre (viaje, café, alquiler…) y monto opcional.',
      ] },
      'Dentro de cada una marcás a cada cantante como **Pagó**, **Pendiente** o **Exento**, con una nota si hace falta. Se puede editar, borrar e imprimir.',
      { nota: 'Cada cantante ve solo su estado, en Inicio. Si después del día 15 la cuota sigue pendiente, se le resalta como alerta.' },
    ],
  },
  {
    id: 'd-temporada', emoji: '🏆', color: '#FBF3DF', titulo: 'Reporte de temporada',
    resumen: 'El resumen del año para cada cantante y para el coro.',
    rutas: ['/admin/temporada'], ir: '/admin/temporada',
    bloques: [
      { pasos: [
        'Desde Estadística, tocá **"Reporte de fin de temporada"** y generalo para el período.',
        'Revisá el borrador de cada cantante y sumale un mensaje personal si querés.',
        'Publicalos de a uno o todos juntos con **"Publicar los borradores"**.',
      ] },
      'También tenés el reporte general del coro: asistencia por cuerda y por mes, conciertos, repertorio y uso de la app. **"Reiniciar temporada"** borra todos los reportes para empezar de nuevo.',
    ],
  },
  {
    id: 'd-estado', emoji: '☀️', color: '#FBF3DF', titulo: 'Receso y mantenimiento',
    resumen: 'Achicar la app en vacaciones o cerrarla un rato.',
    rutas: ['/admin/estado-app'], ir: '/admin/estado-app',
    bloques: [
      'Al final del Dashboard está **Estado de la app**, con tres opciones:',
      { lista: [
        '**Normal:** todo como siempre.',
        '**Receso:** los cantantes ven solo Inicio, Mi perfil y lo que elijas (por ejemplo Entrenamiento y Repertorio). Inicio muestra una tarjeta con tu mensaje y la cuenta regresiva hasta la vuelta. Si ponés fecha de regreso, ese día la app vuelve sola a Normal. Opcional: el **desafío** de entrenar N días, con el avance de cada uno.',
        '**Mantenimiento:** los cantantes ven solo un cartel con tu mensaje.',
      ] },
      { nota: 'Al pasar a receso se ocultan los ensayos automáticos ya creados y no se crean nuevos, así no llegan recordatorios. Vos seguís viendo toda la app.' },
    ],
  },
]

export const PROBLEMAS = [
  {
    pregunta: 'No me llegan las notificaciones al celular',
    respuesta: [
      { pasos: [
        'Entrá a **Mi perfil** desde ese celular y tocá **"Activar notificaciones"**. Si ya estaban activas, desactivalas y volvé a activarlas.',
        '**Android:** Ajustes → Aplicaciones → Chrome (o el ícono de la app) → Notificaciones: activadas. En **Batería**, elegí "Sin restricciones".',
        '**iPhone:** la app tiene que estar agregada a la pantalla de inicio y abrirse desde ese ícono. Revisá en Ajustes → Notificaciones que esté permitida.',
        'Fijate que no esté activado **No molestar**.',
      ] },
    ],
  },
  {
    pregunta: 'Las notificaciones me llegan tarde',
    respuesta: [ 'Suele ser el **ahorro de batería**: el celular las guarda para más tarde. Poné Chrome (o la app) en "Sin restricciones" en los ajustes de batería.' ],
  },
  {
    pregunta: 'Me olvidé la contraseña',
    respuesta: [ 'En la pantalla de ingreso tocá **"¿Olvidaste tu contraseña?"** y seguí el mail que te llega. Si no te llega, avisame y te genero una contraseña temporal.' ],
  },
  {
    pregunta: 'Me registré pero dice "pendiente de aprobación"',
    respuesta: [ 'Tengo que aprobar tu pedido. Cuando lo haga, vas a poder entrar con tu correo y contraseña.' ],
  },
  {
    pregunta: 'La partitura o el audio no cargan',
    respuesta: [ 'Necesitan conexión, porque están en Google Drive. Probá con otra red o esperá unos segundos. Si a todos les pasa con la misma obra, avisame: puede ser que el archivo no esté compartido.' ],
  },
  {
    pregunta: 'No veo lo último que se agregó a la app',
    respuesta: [ 'Cerrá la app del todo y volvé a abrirla: así toma la versión nueva. En la compu, recargá la página.' ],
  },
  {
    pregunta: 'Solo veo Inicio y algunas secciones',
    respuesta: [ 'El coro está en **receso**: durante las vacaciones la app muestra menos secciones. Cuando termine vuelve todo. Ver el capítulo "Receso".' ],
  },
  {
    pregunta: '¿Se guarda mi voz cuando me grabo?',
    respuesta: [ 'No. La grabación de "Grabarme y ver informe" se analiza en tu celular y se descarta. Yo solo recibo los números del informe.' ],
  },
  {
    pregunta: 'Cambié de celular',
    respuesta: [ 'Entrá con tu correo y contraseña en el celular nuevo, instalá la app y activá las notificaciones desde Mi perfil. Tu progreso queda guardado.' ],
  },
  {
    pregunta: '¿Cómo cambio el tamaño de la letra?',
    respuesta: [ 'En **Mi perfil** elegí normal, mediana o grande.' ],
  },
]

// Recorrido de bienvenida (la primera vez que entra alguien nuevo)
export const RECORRIDO_CANTANTE = [
  { emoji: '🎶', titulo: '¡Bienvenida/o, {nombre}!', texto: 'Esta es la app de {coro}. Te muestro en un minuto lo que vas a encontrar.' },
  { emoji: '🎵', titulo: 'Repertorio', texto: 'Las obras del coro con su partitura y el audio de tu voz (marcado con ★). Marcá cómo vas con cada una.' },
  { emoji: '🎙️', titulo: 'Entrenamiento', texto: 'Ejercicios de técnica vocal, afinación con informe, ritmo y lecciones para entender la partitura.' },
  { emoji: '📅', titulo: 'Calendario y avisos', texto: 'Los ensayos y conciertos, con un toque para confirmar si vas. Y mis avisos, siempre a mano.' },
  { emoji: '🔔', titulo: 'Activá las notificaciones', texto: 'Desde Mi perfil, para enterarte de lo nuevo sin abrir la app. Y si tenés alguna duda, entrá a Ayuda en el menú.' },
]
export const RECORRIDO_DIRECCION = [
  { emoji: '🎛️', titulo: '¡Hola, {nombre}!', texto: 'Este es el panel de {coro}. Desde acá cargás el contenido y seguís al coro.' },
  { emoji: '➕', titulo: 'Cargá el contenido', texto: 'Obras con sus audios, eventos, avisos (con encuestas o cuestionarios) y textos. Al publicar, al coro le llega una notificación.' },
  { emoji: '📈', titulo: 'Seguí al coro', texto: 'Asistencia, estudio, entrenamiento, estadística de uso y notificaciones enviadas, cada uno con su pantalla.' },
  { emoji: '👀', titulo: 'Mirá lo que ven ellos', texto: 'Con el selector Cantante / Admin ves la app como la ve el coro. Y en Ayuda, en el menú, tenés la guía de cada pantalla.' },
]

// ─── Búsqueda y utilidades ───────────────────────────────────────────────────
export function textoPlano(bloque) {
  if (typeof bloque === 'string') return bloque
  if (bloque.sub) return bloque.sub
  if (bloque.nota) return bloque.nota
  return (bloque.lista || bloque.pasos || []).join(' ')
}

const normalizar = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\*\*/g, '')

export function buscar(consulta, capitulos) {
  const q = normalizar(consulta).trim()
  if (q.length < 2) return { capitulos: [], problemas: [] }
  const palabras = q.split(/\s+/)
  const coincide = (texto) => { const t = normalizar(texto); return palabras.every(p => t.includes(p)) }
  const fragmento = (textos) => {
    for (const t of textos) {
      const n = normalizar(t)
      const i = n.indexOf(palabras[0])
      if (i >= 0) {
        const limpio = t.replace(/\*\*/g, '')
        let desde = Math.max(0, i - 50)
        if (desde > 0) { const esp = limpio.indexOf(' ', desde); desde = esp >= 0 && esp < i ? esp + 1 : desde }
        let hasta = Math.min(limpio.length, i + 110)
        if (hasta < limpio.length) { const esp = limpio.lastIndexOf(' ', hasta); if (esp > i) hasta = esp }
        return (desde > 0 ? '…' : '') + limpio.slice(desde, hasta) + (hasta < limpio.length ? '…' : '')
      }
    }
    return ''
  }
  return {
    capitulos: capitulos
      .map(c => ({ c, textos: [c.titulo, c.resumen, ...c.bloques.map(textoPlano)] }))
      .filter(x => coincide(x.textos.join(' ')))
      .map(x => ({ ...x.c, fragmento: fragmento(x.textos.slice(2)) || x.c.resumen })),
    problemas: PROBLEMAS.filter(p => coincide(p.pregunta + ' ' + p.respuesta.map(textoPlano).join(' '))),
  }
}

// El capítulo que corresponde a una pantalla (para el botón "?")
export function capituloDeRuta(pathname, esDireccion) {
  const listas = pathname.startsWith('/admin') && esDireccion ? [CAPITULOS_DIRECCION] : [CAPITULOS_CANTANTE]
  let mejor = null
  for (const lista of listas) for (const c of lista) for (const r of c.rutas) {
    const ok = r === '/' || r === '/admin' ? pathname === r : (pathname === r || pathname.startsWith(r + '/'))
    if (ok && (!mejor || r.length > mejor.r.length)) mejor = { id: c.id, r }
  }
  return mejor?.id || null
}
