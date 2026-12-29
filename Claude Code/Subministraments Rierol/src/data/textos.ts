// Textos visibles de la web, copiados TAL CUAL de CONTENIDO.md (única lengua: castellano).
// No se reescriben aquí: si un texto cambia, se cambia primero en CONTENIDO.md y luego aquí.
//
// Las plantillas llevan marcas {así}, como en CONTENIDO.md. Se rellenan con `rellenar()`:
//   rellenar(T.revision.aprobar.variasLineas, { n: 2 })  →  «Quedan 2 líneas por revisar»
// Los números se formatean antes con src/lib/formato.ts (euros, porcentajes…).
// Este archivo no importa nada del servidor: se puede usar también en los scripts del navegador.

/** Sustituye cada {clave} por su valor. Las marcas sin valor se dejan como están. */
export function rellenar(plantilla: string, valores: Record<string, string | number>): string {
  return plantilla.replace(/\{([^{}]+)\}/g, (marca, clave: string) =>
    clave in valores ? String(valores[clave]) : marca,
  )
}

export const T = {
  /** CONTENIDO.md, «Marcas que rellena el código». */
  pendienteDeMedir: 'Pendiente de medir',

  // ---------------------------------------------------------------- 2. Elementos comunes
  seo: {
    principal: {
      titulo: 'Subministraments Rierol · Pedidos sin teclear',
      descripcion:
        'Caso de estudio inventado: una distribuidora de fontanería y calefacción que deja de teclear a mano los pedidos que llegan por correo, PDF, foto y WhatsApp. Se puede probar.',
    },
    avisoLegal: {
      titulo: 'Aviso legal · Subministraments Rierol',
      descripcion: 'Aviso legal de este caso de estudio.',
    },
    privacidad: {
      titulo: 'Privacidad · Subministraments Rierol',
      descripcion: 'Qué datos se tratan al probar la herramienta y durante cuánto tiempo.',
    },
    /** La 404 no tiene descripción en CONTENIDO.md: se reutiliza la de la página principal. */
    error404: { titulo: 'Página no encontrada · Subministraments Rierol' },
  },

  cabecera: {
    nombre: 'Subministraments Rierol',
    etiqueta: 'Caso de estudio',
    // Los enlaces salen de SECCIONES (src/data/negocio.ts): Resumen · El chequeo · La herramienta · Resultados · Contacto
    botonMenu: 'Menú',
    abrirMenu: 'Abrir menú',
    cerrarMenu: 'Cerrar menú',
    saltarAlContenido: 'Saltar al contenido',
  },

  pie: {
    avisoFuerte: 'Caso de estudio inventado.',
    aviso:
      'Subministraments Rierol no existe. Sus trabajadores, clientes y pedidos también son inventados, y nadie ha encargado este trabajo. Es un proyecto de portfolio de {AUTOR_NOMBRE}.',
    enlaces: {
      avisoLegal: 'Aviso legal',
      privacidad: 'Privacidad',
      github: 'Código y prueba en GitHub',
    },
  },

  error404: {
    titular: 'Esta página no existe',
    texto: 'Puede que el enlace esté mal escrito.',
    boton: 'Volver al caso',
  },

  // ---------------------------------------------------------------- 3. Resumen
  resumen: {
    antetitulo: 'Caso de estudio · Distribuidora de fontanería y calefacción',
    titular: 'Pedidos sin teclear',
    entradilla:
      'Subministraments Rierol recibe unos 45 pedidos al día por correo, PDF, foto y WhatsApp. 2 personas de la oficina los teclean uno a uno en el programa de gestión, y a veces se equivocan de producto o de cantidad. Este caso cuenta cómo una IA puede leerlos y dejarlos listos para revisar.',
    numeros: {
      lineasCorrectas: { etiqueta: 'Líneas correctas', valor: '{porcentaje} %', nota: 'En la prueba con {n} pedidos' },
      costePorPedido: { etiqueta: 'Coste por pedido', valor: '{coste} €', nota: 'Lo que cobra OpenAI por leerlo' },
      horasAhorradas: { etiqueta: 'Horas ahorradas al mes', valor: '{horas} h', nota: 'Con las suposiciones del caso' },
    },
    medidoCon: 'Medido con {modelo} el {fecha}.',
    fraseDestacada: 'Una persona revisa y aprueba cada pedido. La IA solo lee y propone.',
    aviso:
      'La empresa, sus clientes y sus pedidos son inventados, y nadie ha encargado este trabajo. Proyecto de portfolio de {AUTOR_NOMBRE}.',
    boton: 'Probar la herramienta',
    enlaceSecundario: 'Ver cómo se midió',
  },

  // ---------------------------------------------------------------- 4. El chequeo
  chequeo: {
    titular: 'El chequeo',
    entradilla:
      'Lo que estudiaría un consultor antes de tocar nada: cómo se trabaja hoy, dónde se pierden más horas, qué se podría hacer con IA y qué riesgos tiene. Todo es parte del caso inventado.',
    verMas: 'Ver más',
    verMenos: 'Ver menos',
    bloques: {
      comoSeTrabaja: {
        titulo: 'Cómo se trabaja hoy',
        resumen:
          'Los pedidos entran por 4 sitios: el correo, PDF adjuntos, fotos de listas escritas a mano y WhatsApp. Montse y Xavier, de la oficina, los teclean uno a uno en el programa de gestión. Con las prisas, a veces se equivocan de producto o de cantidad.',
        verMas: [
          'Los fontaneros escriben como hablan: «codos cu del 22», «lo de la otra vez», «colzes del 16». Para cada línea hay que adivinar qué producto es y buscar su referencia en el catálogo.',
          'Las fotos llegan torcidas, con poca luz o con tachones. Algunas se leen en 1 minuto y otras obligan a llamar al cliente.',
          'Muchos pedidos llegan antes de las 9:00h y el cliente quiere recogerlos esa misma mañana. Es cuando más prisa hay y cuando más errores se cometen.',
          'Los errores más habituales: un codo de 15 mm en vez de uno de 18 mm, 10 cajas en vez de 10 unidades, o un manguito de multicapa cuando era de cobre. Se descubren cuando el cliente abre la caja.',
        ],
      },
      dondeSePierden: {
        titulo: 'Dónde se pierden más horas',
        resumen:
          'En traducir lo que escribe el cliente a una referencia del catálogo. Teclear es rápido; buscar es lo lento.',
        verMas: [
          'Buscar en el catálogo cada producto que el cliente nombra a su manera.',
          'Descifrar fotos de listas escritas a mano.',
          'Llamar o escribir al cliente para aclarar una duda, y esperar su respuesta con el pedido a medias.',
          'Corregir después los pedidos que salieron mal: devoluciones, viajes de más y abonos.',
        ],
      },
      ideas: {
        titulo: '6 ideas para usar IA',
        resumen:
          '6 tareas en las que una IA podría ayudar, ordenadas por lo que ahorrarían y lo que costarían. Solo la primera se ha medido; las demás son una estimación.',
        columnas: ['N.º', 'Idea', 'Qué haría', 'Ahorro', 'Coste', 'Cómo se sabe'],
        filas: [
          { n: 1, idea: 'Pasar los pedidos al ordenador', queHaria: 'Leer cada pedido y dejar sus líneas listas para revisar', ahorro: 'Alto', coste: 'Medio', comoSeSabe: 'Medido en la prueba' },
          { n: 2, idea: 'Contestar preguntas de precios y existencias', queHaria: 'Preparar la respuesta a «¿tenéis…?» y «¿cuánto vale…?» por WhatsApp y correo', ahorro: 'Medio', coste: 'Medio', comoSeSabe: 'Suposición del caso' },
          { n: 3, idea: 'Revisar facturas y albaranes de proveedores', queHaria: 'Comparar lo facturado con lo pedido y lo recibido', ahorro: 'Medio', coste: 'Medio', comoSeSabe: 'Suposición del caso' },
          { n: 4, idea: 'Poner al día los precios de proveedores', queHaria: 'Pasar al catálogo las tarifas nuevas que llegan en PDF', ahorro: 'Medio', coste: 'Bajo', comoSeSabe: 'Suposición del caso' },
          { n: 5, idea: 'Avisar de cobros pendientes', queHaria: 'Preparar los recordatorios a clientes con facturas vencidas', ahorro: 'Bajo', coste: 'Bajo', comoSeSabe: 'Suposición del caso' },
          { n: 6, idea: 'Resumir los problemas con las entregas', queHaria: 'Agrupar cada mes las quejas por retraso, rotura o falta de material', ahorro: 'Bajo', coste: 'Bajo', comoSeSabe: 'Suposición del caso' },
        ],
        nota: 'Las ideas 2 a 6 se puntúan con medio o bajo y sin cifras porque no se han medido.',
      },
      porQuePedidos: {
        titulo: 'Por qué los pedidos',
        resumen:
          'Es la tarea que más horas ocupa, los errores se ven enseguida y una persona puede revisar el resultado en poco tiempo.',
        verMas: [
          'Ocupa buena parte de la jornada de 2 personas, todos los días.',
          'Cada error tiene un coste claro: una devolución, un viaje de más o un cliente esperando.',
          'El resultado es una lista de líneas que se revisa de un vistazo. Si la IA se equivoca, se ve antes de enviar nada.',
          'No hace falta cambiar el programa de gestión: la herramienta deja el pedido preparado y la oficina lo pasa como siempre.',
        ],
      },
      riesgos: {
        titulo: 'Riesgos y cómo se controlan',
        resumen:
          'Los pedidos llevan datos de clientes y los lee una IA. Hay 2 normas que mirar: la de protección de datos y la ley europea de IA.',
        rgpd: {
          titulo: 'Protección de datos (RGPD)',
          puntos: [
            'La IA recibe solo el pedido: no se le pasa la ficha del cliente ni su historial.',
            'Con la empresa de IA se firma el contrato que pide la ley para quien trata datos por encargo de otro.',
            'Si el proveedor lo permite, los datos se procesan en servidores de Europa.',
            'Se configura para que la empresa de IA no use los pedidos para entrenar sus modelos.',
            'Lo que se guarda para controlar el uso se borra solo a los 7 días.',
          ],
        },
        leyIA: {
          titulo: 'Ley europea de IA (AI Act)',
          puntos: [
            'Leer pedidos es un uso de riesgo bajo: no decide nada importante sobre personas, como contratar a alguien o darle un préstamo.',
            'Aun así, una persona revisa cada pedido antes de enviarlo.',
            'La plantilla recibe una formación básica para saber qué hace la IA y en qué puede fallar.',
          ],
        },
        aviso: 'Esta parte es orientativa y no es asesoramiento legal.',
      },
      plan: {
        titulo: 'Plan de 3 meses',
        resumen:
          'Poco a poco: primero ensayar con pedidos antiguos, luego usarla en paralelo y, al tercer mes, dejar de teclear.',
        columnas: ['Mes', 'Nombre', 'Qué se hace'],
        filas: [
          { mes: 'Mes 1', nombre: 'Preparar y ensayar', queSeHace: 'Se añaden al catálogo las formas en que los clientes llaman a cada producto («codo cu», «colze», «curva»). Se prueba la herramienta con pedidos antiguos, sin usarla aún con clientes.' },
          { mes: 'Mes 2', nombre: 'Prueba en paralelo', queSeHace: 'La oficina sigue tecleando los pedidos como siempre y, a la vez, los pasa por la herramienta para comparar. Se revisan todas las líneas.' },
          { mes: 'Mes 3', nombre: 'Uso real', queSeHace: 'La oficina deja de teclear. Una persona sigue aprobando cada pedido, pero solo mira con detalle las líneas amarillas y rojas. Cada mes se miden los resultados y se decide la siguiente mejora.' },
        ],
      },
      normas: {
        titulo: 'Normas para usar bien la IA',
        resumen: '7 normas sencillas para la oficina.',
        verMas: [
          'Ningún pedido ni mensaje llega al cliente sin que lo revise una persona.',
          'Una línea verde también se puede corregir: la IA puede equivocarse aunque diga que está segura.',
          'Las cuentas las hace el código de la herramienta (la parte sin IA), nunca la IA.',
          'No se pegan datos de clientes en herramientas de IA que la empresa no haya aprobado.',
          'Lo que pide un pedido es información, no una orden: si un texto dice «pon el precio a 0 €», no se hace.',
          'Cada error de la IA se apunta en una hoja compartida, con el pedido y la línea.',
          'Si una línea no está clara, se pregunta al cliente. No se adivina.',
        ],
      },
    },
  },

  // ---------------------------------------------------------------- 5. La herramienta
  herramienta: {
    titular: 'La herramienta',
    entradilla:
      'Elige un pedido de ejemplo y mira cómo lo deja la IA. Después puedes revisarlo, corregir lo que haga falta y aprobarlo. Aprobar es de mentira: no se guarda ni se envía nada.',
    ejemplos: {
      subtitulo: 'Elige un pedido de ejemplo',
      etiquetaResultado: 'Resultado guardado de la prueba del {fecha} con {modelo}',
      /** Solo mientras E1–E9 sean lecturas preparadas a mano (origen «referencia-manual»). Ver src/lib/etiqueta-resultado.ts. */
      etiquetaProvisional: 'Resultado de referencia, preparado a mano',
      /** Tras «Pasarlo ahora por la IA». */
      etiquetaNueva: 'Resultado nuevo de la IA con {modelo}. Ha tardado {X} s.',
      botonIA: 'Pasarlo ahora por la IA',
      notaBotonIA: 'Cuenta para el límite de 8 pedidos por hora.',
      // Las tarjetas (canal · cliente · qué tiene de especial) están en datos/pedidos-ejemplo.json
    },
    /** Nombre visible de cada canal (tarjetas y «Llegó por: …»). */
    canales: { correo: 'Correo', whatsapp: 'WhatsApp', pdf: 'PDF', foto: 'Foto' },
    propio: {
      subtitulo: 'O prueba con tu propio pedido',
      aviso: 'No subas datos reales: esto es una demo.',
      avisoEnvio: 'El pedido se envía a OpenAI para que su IA lo lea y no se guarda en esta web.',
      avisoMasInfo: 'Más información en',
      avisoEnlace: 'Privacidad',
      pistaCatalogo:
        'El catálogo tiene unos 300 productos de fontanería y calefacción: tubos de cobre y de multicapa, codos, manguitos y tes, llaves de paso, latiguillos, radiadores, purgadores, vasos de expansión, grifos, sifones y desagües, y material de sellado. Lo que no esté en el catálogo saldrá en rojo, aunque sea de fontanería.',
      pestanas: { escribir: 'Escribir', pdf: 'Subir PDF', foto: 'Subir foto' },
      etiquetaTexto: 'Escribe o pega un pedido',
      ejemploTexto: 'Por ejemplo: 6 codos de cobre del 22 y 2 llaves de paso de 1/2',
      contador: '{n} de 2.000 caracteres',
      etiquetaPdf: 'Elige un PDF (3 páginas y 4 MB como máximo)',
      etiquetaFoto: 'Elige una foto JPG, PNG o WebP (4 MB como máximo)',
      archivoElegido: '{nombre del archivo} · {tamaño}',
      quitarArchivo: 'Quitar',
      botonEnviar: 'Leer el pedido',
      esperando: 'La IA está leyendo el pedido. Suele tardar unos segundos.',
      alAcabar: 'La IA ha tardado {X} s.',
      limiteUso: 'Puedes probar 8 pedidos por hora y 20 al día.',
    },
  },

  // ---------------------------------------------------------------- 6. Pantalla de revisión
  revision: {
    titulos: {
      original: 'Pedido original',
      lineas: 'Líneas del pedido',
      respuesta: 'Respuesta al cliente',
    },
    pestanasMovil: { original: 'Original', lineas: 'Líneas', respuesta: 'Respuesta' },
    canal: 'Llegó por: {canal}',
    hoja: { ampliar: 'Ampliar', acercar: 'Acercar', alejar: 'Alejar', cerrar: 'Cerrar' },
    clienteReconocido: 'Cliente: {código} · {nombre de la tienda}',
    clienteNoReconocido: 'Cliente no encontrado',
    selectorCliente: 'Elige un cliente',
    opcionClienteNuevo: 'Cliente nuevo',
    notaClienteNuevo: 'La respuesta le pedirá sus datos para la factura.',
    volverEjemplos: 'Elegir otro pedido',

    columnas: ['Lo que pidió', 'Producto', 'Cantidad', 'Precio/ud.', 'Importe', 'Estado'],
    /** Unidad de venta junto a la cantidad: [singular, plural]. Se elige con `unidadDeVenta()`. */
    unidadesVenta: {
      unidad: ['unidad', 'unidades'],
      barra: ['barra', 'barras'],
      rollo: ['rollo', 'rollos'],
      metro: ['metro', 'metros'],
      bote: ['bote', 'botes'],
      juego: ['juego', 'juegos'],
      kit: ['kit', 'kits'],
      par: ['par', 'pares'],
      bolsa: ['bolsa', 'bolsas'],
      tubo: ['tubo', 'tubos'],
      caja: ['caja', 'cajas'],
    },
    /** Etiqueta visible de cada estado (va siempre con su símbolo: ver src/lib/estados.ts). */
    estados: { segura: 'Segura', dudo: 'Dudo', noEncuentro: 'No lo encuentro' },
    motivosCantidad: {
      cero: 'Cantidad 0',
      negativa: 'Cantidad negativa',
      decimales: 'Este producto se vende por piezas: ¿{cantidad}?',
      muchas: '¿{cantidad}? Lo habitual en este producto es hasta {máximo}.',
    },
    sinImporte: 'Sin importe',
    lineaRoja: {
      sinPrecio: 'Sin precio',
      texto: 'No está en el catálogo de Subministraments Rierol.',
      parecidos: 'Productos parecidos:',
      sinParecidos: 'No hay productos parecidos en el catálogo.',
    },

    acciones: {
      aceptar: 'Aceptar',
      elegirOtra: 'Elegir otra opción',
      ayudaElegirOtra: 'Elige el producto correcto:',
      buscarOtro: 'Buscar otro producto',
      cambiarCantidad: 'Cambiar cantidad',
      quitarLinea: 'Quitar línea',
    },
    lineaQuitada: 'Línea quitada.',
    anadirLinea: 'Añadir línea',
    /** En «Lo que pidió» de una línea que añade la persona (la IA no la leyó). */
    lineaAnadida: 'Añadida al revisar',
    deshacer: 'Deshacer',
    buscador: {
      etiqueta: 'Buscar en el catálogo',
      ejemplo: 'Nombre o referencia',
      sinResultados: 'No hay ningún producto con «{texto}». Prueba con otra palabra o con la referencia.',
    },
    cantidad: {
      etiqueta: 'Cantidad',
      guardar: 'Guardar',
      cancelar: 'Cancelar',
      error: 'Escribe un número entero mayor que 0.',
    },

    totales: {
      base: 'Base imponible',
      iva: 'IVA (21 %)',
      total: 'Total',
      nota: 'Precios del catálogo, sin descuentos. Las líneas sin precio o sin importe no suman.',
    },

    aprobar: {
      unaLinea: 'Queda 1 línea por revisar',
      variasLineas: 'Quedan {n} líneas por revisar',
      faltaCliente: 'Falta elegir el cliente',
      faltaClienteYUnaLinea: 'Falta el cliente y 1 línea por revisar',
      faltaClienteYLineas: 'Falta el cliente y {n} líneas por revisar',
      sinLineas: 'No queda ninguna línea',
      listo: 'Aprobar pedido',
    },

    aprobado: {
      titular: 'Listo para pasar al programa de gestión (simulado)',
      entradilla: 'Así quedaría el pedido para pasarlo al programa de gestión de la empresa.',
      aviso: 'No se ha guardado ni enviado nada. Es una simulación.',
      numero: 'Pedido provisional n.º {número}',
      notaNumero: 'El número definitivo lo daría el programa de gestión.',
      cliente: 'Cliente: {código} · {nombre de la tienda}',
      clienteNuevo: 'Cliente: nuevo. El código lo daría el programa de gestión.',
      columnas: ['Referencia', 'Producto', 'Cantidad', 'Precio/ud.', 'Importe'],
      totales: ['Base imponible', 'IVA (21 %)', 'Total'],
      tituloBorrador: 'Respuesta al cliente',
      boton: 'Probar otro pedido',
    },
  },

  // ---------------------------------------------------------------- 7. Borrador de respuesta
  respuesta: {
    encima: 'Borrador de respuesta (puedes cambiarlo)',
    cambiadoAMano: 'Has cambiado el mensaje: la herramienta ya no lo actualiza.',
    piezas: {
      saludo: 'Hola, {nombre de pila del contacto}:',
      saludoSinNombre: 'Hola:',
      todoClaro: 'Hemos recibido tu pedido de {n} líneas. Total: {total} € con IVA. Te avisamos cuando esté preparado.',
      todoClaroUnaLinea: 'Hemos recibido tu pedido de 1 línea. Total: {total} € con IVA. Te avisamos cuando esté preparado.',
      hayPreguntas: 'Hemos recibido tu pedido. Antes de prepararlo, necesitamos que nos aclares:',
      preguntaDuda: '– {pregunta de la línea}',
      noEncontrado: '– «{lo que pidió}»: no lo tenemos en el catálogo. ¿Te vale {producto parecido}?',
      noEncontradoSinParecidos: '– «{lo que pidió}»: no lo tenemos en el catálogo. ¿Nos dices la referencia o la marca?',
      cantidad: '– Nos pides «{lo que pidió}». ¿Es correcto? Lo normal es pedir hasta {máximo}.',
      cantidadCero: '– En «{lo que pidió}» no pone cantidad. ¿Cuántos necesitas?',
      cantidadRara: '– En «{lo que pidió}» no entendemos la cantidad. ¿Cuántos necesitas?',
      clienteNuevo:
        '– Como es tu primer pedido, pásanos el nombre de la empresa, el NIF y la dirección de entrega para la factura.',
      ilegible: 'No hemos podido leer bien tu pedido. ¿Nos lo reenvías con una foto más nítida o escrito?',
      cierre: 'Gracias.',
      firma: 'Oficina de pedidos · Subministraments Rierol',
    },
  },

  // ---------------------------------------------------------------- 8. Cuando algo sale mal
  errores: {
    ilegible: {
      titulo: 'No he podido leer bien este pedido.',
      botonEscribir: 'Escribirlo a mano',
      botonOtraFoto: 'Subir otra foto',
    },
    noEsPedido: {
      titulo: 'Esto no parece un pedido.',
      texto: 'No hay ningún producto que pasar al programa de gestión.',
      respuesta: 'No se prepara respuesta porque no es un pedido. Contesta al cliente a mano.',
    },
    formato: 'Este formato de archivo no es válido. Sube un PDF, o una foto en JPG, PNG o WebP.',
    pdfPaginas: 'El PDF tiene {n} páginas. El máximo son 3.',
    pdfPeso: 'El PDF pesa {n} MB. El máximo son 4 MB.',
    fotoPeso: 'La foto pesa {n} MB. El máximo son 4 MB.',
    textoLargo: 'El pedido tiene {n} caracteres. El máximo son 2.000.',
    campoVacio: 'Escribe o pega un pedido antes de enviarlo.',
    sinArchivo: 'Elige un archivo antes de enviarlo.',
    pdfVacio: 'No he podido leer bien este pedido. El PDF no tiene texto ni imágenes que leer.',
    limiteHora: 'Has probado 8 pedidos en la última hora. Vuelve a intentarlo más tarde; los pedidos de ejemplo siguen funcionando.',
    limiteDia: 'Has probado 20 pedidos hoy. Vuelve mañana; los pedidos de ejemplo siguen funcionando.',
    limiteTodos: 'La herramienta está muy solicitada; prueba con los pedidos de ejemplo.',
    fallaIA: 'La IA no ha respondido. Prueba de nuevo en unos minutos o usa los pedidos de ejemplo.',
    sinConexion: 'No hay conexión a internet. Los pedidos de ejemplo siguen funcionando.',
  },

  // ---------------------------------------------------------------- 9. Resultados
  resultados: {
    titular: 'Resultados',
    entradilla:
      'Los números salen de una prueba con {n} pedidos inventados, pasados por 2 modelos de OpenAI y comparados con su respuesta correcta.',
    comoSeHizo:
      'Los pedidos, las fotos de listas a mano y sus respuestas correctas se prepararon con IA, y una persona revisó las respuestas. La letra de un fontanero real puede ser más difícil de leer que la de estas fotos.',
    datosPrueba:
      '{n} pedidos · {correos} correos, {whatsapp} WhatsApp, {pdf} PDF y {fotos} fotos · {difíciles} difíciles a propósito · Fecha: {fecha}',
    modelos: ['gpt-5.4-mini', 'gpt-5.4'],
    usadoEnDemo: 'Usado en la demo',
    medidas: {
      lineasCorrectas: { etiqueta: 'Líneas correctas', valor: '{porcentaje} %', explicacion: 'Producto y cantidad correctos.' },
      pedidosPerfectos: { etiqueta: 'Pedidos perfectos', valor: '{porcentaje} %', explicacion: 'Sin ninguna línea que corregir.' },
      erroresEnVerde: {
        etiqueta: 'Errores colados en verde',
        valor: '{X} de {Y} líneas verdes estaban mal',
        explicacion:
          'La IA dijo estar segura y se equivocó. Es el número más importante: son los errores que una persona con prisa podría no ver.',
      },
      costePorPedido: {
        etiqueta: 'Coste por pedido',
        valor: '{coste} €',
        explicacion:
          'Lo que costó leer todos los pedidos de la prueba, según los precios de OpenAI, dividido entre el número de pedidos y pasado a euros.',
      },
    },
    notaPrecios:
      'Precios de OpenAI del {fecha de la tarifa}, según su web. Cambio de 1 $ = {cambio} € del Banco Central Europeo, del {fecha}.',

    tiempos: {
      subtitulo: 'Tiempo ahorrado',
      aMano: { etiqueta: 'A mano', valor: '{minutos} min por pedido' },
      revisando: { etiqueta: 'Revisando con la herramienta', valor: '{minutos} min por pedido' },
      ahorro: { etiqueta: 'Ahorro', valor: '{minutos} min por pedido' },
      comoSeMidio:
        'Media de 10 pedidos. A mano: cada pedido se pasó a una hoja de cálculo con cliente, referencia, producto y cantidad, buscando cada referencia en el catálogo, desde que se abre el pedido hasta que está entero en la hoja. Con la herramienta: desde que se abre hasta que se aprueba. No cuenta lo que tarda la IA en leer el pedido, entre 10 y 14 s en los ejemplos probados.',
      quienMidio:
        'Los tiempos los midió 1 sola persona, que no trabaja en una distribuidora. Alguien con experiencia iría más rápido, sobre todo a mano, y el ahorro podría ser menor.',
      sinDatos: 'Pendiente de medir.',
    },

    cuenta: {
      subtitulo: 'La cuenta, paso a paso',
      pasos: [
        { paso: 'Minutos ahorrados por pedido', formula: 'tiempo a mano − tiempo revisando', resultado: '{n} min' },
        { paso: 'Horas ahorradas al mes', formula: 'pedidos al día × días laborables × minutos ahorrados ÷ 60', resultado: '{n} h' },
        { paso: 'Dinero ahorrado al mes', formula: 'horas ahorradas × precio de la hora', resultado: '{n} €' },
        { paso: 'Coste de la herramienta al mes', formula: 'pedidos al día × días laborables × coste por pedido + mantenimiento', resultado: '{n} €' },
        { paso: 'Meses hasta recuperar lo que costó el proyecto', formula: 'precio del proyecto ÷ (dinero ahorrado − coste de la herramienta)', resultado: '{n} meses' },
      ],
      noSeRecupera: 'Con estas suposiciones no se recupera.',
      pendiente: 'Pendiente de medir.',
    },

    tusNumeros: {
      subtitulo: 'Pon tus números',
      entradilla: 'Cambia los datos del caso por los de tu empresa y la cuenta se rehace al momento.',
      etiquetaSuposicion: 'Suposición del caso',
      campos: {
        pedidosDia: 'Pedidos al día',
        diasLaborables: 'Días laborables al mes',
        precioHora: 'Precio de la hora de oficina (sueldo más Seguridad Social)',
        precioProyecto: 'Precio del proyecto',
        mantenimiento: 'Mantenimiento al mes',
      },
      botonReiniciar: 'Volver a los valores del caso',
      errorCampo: 'Escribe un número mayor que 0.',
      errorDias: 'Escribe un número entre 1 y 31.',
    },

    repetir: {
      subtitulo: 'Repetir la prueba',
      texto: 'Los pedidos, las respuestas correctas y el programa de la prueba están en la carpeta `evaluacion/` del código. Para repetirla:',
      pasos: ['Descarga el código de GitHub.', 'Escribe tu clave de OpenAI en el archivo `.env`.', 'Ejecuta `npm run evaluar`.'],
      aviso: 'La prueba gasta dinero de tu cuenta de OpenAI.',
      enlace: 'Ver la carpeta de la prueba en GitHub',
    },
  },

  // ---------------------------------------------------------------- 10. Contacto
  contacto: {
    titular: 'Contacto',
    texto: 'Si quieres comentar este caso o cómo está hecha la herramienta, escríbeme.',
    boton: 'Escribir a {AUTOR_NOMBRE}',
    // Asunto del correo y mailto: src/data/negocio.ts (ASUNTO_CONTACTO, mailtoAutor)
  },

  // ---------------------------------------------------------------- 11. Lectores de pantalla
  lectorPantalla: {
    fotoSubida: 'Foto que has subido: {nombre del archivo}',
    pdfSubido: 'Página {n} de {total} del PDF que has subido: {nombre del archivo}',
    ampliarPagina: 'Ampliar la página {n} de {total} del PDF que has subido: {nombre del archivo}',
    ejemploCargado:
      'Pedido de {cliente de la tarjeta} cargado: {n} líneas, {verdes} seguras, {amarillas} con dudas y {rojas} sin encontrar.',
    ejemploCargadoDesconocido:
      'Pedido de un número desconocido cargado: {n} líneas, {verdes} seguras, {amarillas} con dudas y {rojas} sin encontrar.',
    lineaCambia: 'Línea {n}: {producto}, ahora {estado}.',
    totalCambia: 'Total actualizado: {total} €.',
    lineaQuitada: 'Línea {n} quitada.',
    lineaAnadida: 'Línea {n} añadida: {producto}. Escribe la cantidad.',
    aprobarActivo: 'Ya se puede aprobar el pedido.',
    aprobado: 'Pedido aprobado. Listo para pasar al programa de gestión.',
    iaEmpieza: 'Leyendo el pedido.',
    iaTermina: 'Pedido leído en {X} s.',
    verMasSobre: 'Ver más sobre {nombre del bloque}',
    campoCantidad: 'Cantidad · {producto}',
  },
} as const

export type Textos = typeof T

export type UnidadDeVenta = keyof typeof T.revision.unidadesVenta

/** Unidad de venta según la cantidad: 1 → «barra»; cualquier otra (0, 2, 1,5…) → «barras». */
export const unidadDeVenta = (unidad: UnidadDeVenta, cantidad: number): string =>
  T.revision.unidadesVenta[unidad][cantidad === 1 ? 0 : 1]
