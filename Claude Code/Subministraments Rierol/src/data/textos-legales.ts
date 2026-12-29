// Textos de las páginas legales, copiados TAL CUAL de CONTENIDO.md, apartado 12 (12.1 y 12.2).
// Si un texto cambia, se cambia primero en CONTENIDO.md y luego aquí.
// Cada bloque es un párrafo (texto) o una lista (varios textos). Marcas: **negrita**, {AUTOR_NOMBRE} y {AUTOR_CORREO}.

export interface TextoLegal {
  secciones: { titulo: string; bloques: (string | string[])[] }[]
  actualizacion: string
}

export const AVISO_LEGAL: TextoLegal = {
  secciones: [
    {
      titulo: 'Quién está detrás de esta web',
      bloques: [
        'Subministraments Rierol es una distribuidora inventada. Esta web es un proyecto de portfolio de {AUTOR_NOMBRE}. No hay ninguna empresa detrás y no se vende ni se ofrece ningún producto. Para cualquier consulta: {AUTOR_CORREO}.',
      ],
    },
    {
      titulo: 'Qué es inventado',
      bloques: [
        'La empresa, sus trabajadores, sus clientes, sus pedidos, el catálogo y los precios son inventados, y nadie ha encargado este trabajo. Cualquier parecido con personas o negocios reales es casual.',
      ],
    },
    {
      titulo: 'Qué es real',
      bloques: [
        'La herramienta funciona de verdad: una IA de OpenAI lee los pedidos. También son reales los resultados de la prueba y los tiempos medidos, aunque se hicieron con pedidos inventados. Los datos marcados como «Suposición del caso» no están medidos.',
      ],
    },
    {
      titulo: 'Imágenes',
      bloques: [
        'Las fotos de listas escritas a mano se han hecho con IA. No son de personas ni de clientes reales.',
      ],
    },
    {
      titulo: 'Uso de la herramienta',
      bloques: [
        'La IA puede equivocarse. Esta web es una demostración: los productos y los precios son inventados y no se puede comprar nada. La cuenta del ahorro es orientativa: no la uses como único dato para decidir si pagas por una herramienta parecida en tu empresa.',
      ],
    },
    {
      titulo: 'Información sobre leyes',
      bloques: [
        'El chequeo habla de la ley de protección de datos y de la ley europea de IA. Lo que cuenta es orientativo y no es asesoramiento legal.',
      ],
    },
    {
      titulo: 'Enlaces a otras webs',
      bloques: [
        'Algunos enlaces llevan a GitHub, la web donde está publicado el código de este proyecto. GitHub es de otra empresa y tiene sus propias normas de uso y de privacidad.',
      ],
    },
  ],
  actualizacion: 'Última actualización: diciembre de 2026.',
}

export const PRIVACIDAD: TextoLegal = {
  secciones: [
    {
      titulo: 'En pocas palabras',
      bloques: [
        'Puedes ver toda la web y abrir los pedidos de ejemplo sin registrarte y sin dar tu nombre ni tu correo. Si pruebas con tu propio pedido, se envía a OpenAI para que su IA lo lea. Esta web no guarda el pedido. No subas datos reales.',
      ],
    },
    {
      titulo: 'Responsable de tus datos',
      bloques: [
        '{AUTOR_NOMBRE}, autor de este proyecto, decide qué datos se recogen en esta web y para qué se usan. Si tienes alguna duda sobre tus datos, escribe a {AUTOR_CORREO}.',
      ],
    },
    {
      titulo: 'Qué datos se tratan y para qué',
      bloques: [
        [
          '**El pedido que escribes o subes.** Se usa solo para leerlo y enseñarte el resultado. Pasa por un servidor de Supabase y de ahí a OpenAI.',
          '**Los pedidos de ejemplo.** Al abrirlos no se envía nada a la IA: ves un resultado ya guardado. Solo si pulsas «Pasarlo ahora por la IA» se envía ese pedido a OpenAI, por el mismo camino que uno tuyo. Es un pedido inventado y no lleva datos tuyos.',
          '**Tu dirección IP.** Es el número que identifica tu conexión en internet. Sirve para contar cuántos pedidos envías y aplicar el límite de 8 pedidos por hora y 20 pedidos al día. En nuestro registro no guardamos ese número, sino un código calculado a partir de él. Junto al código se apunta la fecha, si era un texto, un PDF o una foto, qué modelo de IA lo leyó, cuántos tokens gastó (la cantidad de texto que procesa la IA), cuánto costó y si la IA respondió o hubo un fallo. El contenido del pedido no se apunta.',
          '**Datos técnicos de la conexión.** Vercel, la empresa que aloja esta web, recoge la IP de quien la visita y, a partir de ella, su ciudad y su país. Si envías un pedido, los registros técnicos de Supabase también pueden incluir tu IP y qué navegador usas. Son datos que estos servicios registran al funcionar.',
          '**Tu correo, si escribes al autor.** Se usa para darte respuesta.',
        ],
      ],
    },
    {
      titulo: 'Por qué se pueden tratar',
      bloques: [
        [
          'El pedido, porque tú pides que la herramienta lo lea.',
          'La IP y los datos técnicos, por interés legítimo: evitar abusos, controlar el gasto y mantener la web segura.',
          'El correo, por interés legítimo en responder a quien escribe.',
        ],
      ],
    },
    {
      titulo: 'Cuánto tiempo se guardan',
      bloques: [
        [
          'El pedido: esta web no lo guarda. OpenAI puede guardarlo hasta 30 días para comprobar que nadie usa su IA para algo prohibido o dañino. Solo puede guardarlo más tiempo si la ley le obliga o si lo necesita para proteger sus servicios o a otras personas.',
          'El registro de uso: se borra solo a los 7 días.',
          'Los datos técnicos: el plazo de cada proveedor.',
          'Los correos: el tiempo necesario para atender la conversación.',
        ],
      ],
    },
    {
      titulo: 'Quién los recibe',
      bloques: [
        [
          '**OpenAI**, que lee el pedido. Según sus condiciones, no usa los pedidos que recibe desde esta web para entrenar sus modelos de IA, salvo que el autor de la web le dé permiso. En algunos casos sí puede usarlos para mejorar los sistemas con los que detecta usos prohibidos o dañinos.',
          '**Supabase**, que recibe el pedido y guarda el registro de uso.',
          '**Vercel**, que aloja la web.',
        ],
        'Estas empresas pueden tratar datos fuera de Europa, también en Estados Unidos. Para eso usan garantías previstas en la ley europea, como las cláusulas aprobadas por la Comisión Europea. El autor de esta web no vende tus datos ni los usa para publicidad.',
      ],
    },
    {
      titulo: 'Cookies',
      bloques: [
        'Esta web no usa cookies ni guarda nada en tu navegador. Tampoco tiene analítica ni publicidad. Por eso no ves ningún aviso de cookies.',
      ],
    },
    {
      titulo: 'Tus derechos',
      bloques: [
        'Puedes pedir ver, corregir o borrar tus datos, limitar su uso, oponerte a él o llevártelos a otro servicio. Escribe a {AUTOR_CORREO}. El pedido no se guarda. En el registro de uso no aparecen ni tu nombre ni tu IP, solo el código. Para buscar tus datos ahí, necesitamos que nos digas la IP desde la que enviaste el pedido y el día. Aun así, puede que no sea posible saber con seguridad cuáles son tuyos, porque varias personas pueden compartir la misma IP. Los datos del registro se borran a los 7 días. Si crees que no se han respetado tus derechos, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).',
      ],
    },
  ],
  actualizacion: 'Última actualización: diciembre de 2026.',
}
