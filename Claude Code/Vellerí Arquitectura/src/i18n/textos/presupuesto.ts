/**
 * Textos de la página Presupuesto (CONTENIDO.md §8 y §8.1), en ES y EN.
 * Las claves de las opciones coinciden con los identificadores de src/lib/presupuesto.ts.
 */
import type { Idioma } from '@/i18n/rutas';
import type { Acabados, Estado, Extra, Inicio, Inmueble, Tipo, Ubicacion } from '@/lib/presupuesto';

/** Pasos del asistente, en orden. «estado» se omite en obra nueva. */
export const PASOS = ['tipo', 'inmueble', 'ubicacion', 'm2', 'estado', 'acabados', 'estancias', 'extras', 'inicio'] as const;
export type Paso = (typeof PASOS)[number];

/** Pasos con campo de comentario libre (preguntas 1, 2, 3, 5, 6, 8 y 9). */
export const PASOS_CON_COMENTARIO: readonly Paso[] = ['tipo', 'inmueble', 'ubicacion', 'estado', 'acabados', 'extras', 'inicio'];
export const COMENTARIO_MAX = 300;

export interface TextosPresupuesto {
  titularAccesible: string;
  entradilla: string;
  asistente: string;
  progreso: string;
  progresoResumen: string;
  atras: string;
  siguiente: string;
  calcular: string;
  editar: string;
  errorOpcion: string;
  errorM2: string;
  preguntas: {
    tipo: string;
    inmueble: string;
    ubicacion: string;
    m2: string;
    estado: string;
    acabados: string;
    estancias: string;
    extras: string;
    inicio: string;
  };
  opciones: {
    tipo: Record<Tipo, string>;
    inmueble: Record<Inmueble, string>;
    ubicacion: Record<Ubicacion, string>;
    estado: Record<Estado, string>;
    acabados: Record<Acabados, string>;
    extras: Record<Extra | 'ninguno', string>;
    inicio: Record<Inicio, string>;
  };
  ejemplosAcabados: Record<Acabados, string>;
  m2Unidad: string;
  m2Ayuda: string;
  estancias: { cocina: string; banos: string; distribucion: string; si: string; no: string };
  extrasAyuda: string;
  comentario: { etiqueta: string; ayuda: string; contador: string; tuComentario: string };
  resumen: { titulo: string; entradilla: string };
  resultado: {
    etiqueta: string;
    titulo: string;
    ivaIncluido: string;
    desglose: string;
    conceptos: { obra: string; partidas: string; licencias: string; honorarios: string; iva: string };
    plazo: string;
    semanas: string;
    aviso: string;
    hablar: string;
    recalcular: string;
    copiar: string;
    copiado: string;
    copiarError: string;
    imprimir: string;
    tusRespuestas: string;
    encabezadoImpresion: string;
  };
  /** Inicio del mensaje de Contacto (CONTENIDO §7). */
  mensaje: {
    plantilla: string;
    tipo: Record<Tipo, string>;
    inmueble: Record<Inmueble, string>;
    ubicacion: Record<Ubicacion, string>;
    comentarios: string;
  };
  faq: { titulo: string; preguntas: Array<{ pregunta: string; respuesta: string }> };
}

const es: TextosPresupuesto = {
  titularAccesible: 'Presupuesto',
  entradilla:
    'Responde unas preguntas y te damos una cifra orientativa en dos minutos. No sustituye a una visita, pero ayuda a empezar con los pies en el suelo.',
  asistente: 'Calculadora de presupuesto',
  progreso: 'Pregunta {n} de {total}',
  progresoResumen: 'Resumen',
  atras: 'Atrás',
  siguiente: 'Siguiente',
  calcular: 'Calcular',
  editar: 'Editar',
  errorOpcion: 'Elige una opción para continuar',
  errorM2: 'Introduce una superficie entre 20 y 2.000 m²',
  preguntas: {
    tipo: '¿Qué quieres hacer?',
    inmueble: '¿Qué tipo de inmueble es?',
    ubicacion: '¿Dónde está?',
    m2: '¿Cuántos m² tiene?',
    estado: '¿En qué estado está ahora?',
    acabados: '¿Qué nivel de acabados buscas?',
    estancias: '¿Qué estancias se intervienen?',
    extras: '¿Algún extra?',
    inicio: '¿Cuándo te gustaría empezar?',
  },
  opciones: {
    tipo: {
      'obra-nueva': 'Obra nueva',
      'reforma-integral': 'Reforma integral',
      'reforma-parcial': 'Reforma parcial',
      'rehabilitacion-fachada': 'Rehabilitación de fachada',
      interiorismo: 'Interiorismo',
      'local-comercial': 'Local comercial',
    },
    inmueble: { piso: 'Piso', atico: 'Ático', casa: 'Casa', local: 'Local', edificio: 'Edificio entero' },
    ubicacion: {
      barcelona: 'Barcelona ciudad',
      'area-metropolitana': 'Área metropolitana',
      'resto-catalunya': 'Resto de Catalunya',
    },
    estado: { bien: 'Bien conservado', actualizacion: 'Necesita actualización', deteriorado: 'Muy deteriorado' },
    acabados: { estandar: 'Estándar', medio: 'Medio', alto: 'Alto', lujo: 'Lujo' },
    extras: {
      aerotermia: 'Aerotermia y mejora energética',
      domotica: 'Domótica',
      piscina: 'Piscina',
      ascensor: 'Ascensor',
      terraza: 'Terraza o cubierta transitable',
      ninguno: 'Ninguno',
    },
    inicio: {
      pronto: 'Lo antes posible',
      '3-6-meses': 'En 3-6 meses',
      '6-12-meses': 'En 6-12 meses',
      'no-lo-se': 'Aún no lo sé',
    },
  },
  ejemplosAcabados: {
    estandar: 'Materiales de catálogo, buena relación calidad-precio.',
    medio: 'Cerámica y madera de calidad, carpintería con rotura de puente térmico.',
    alto: 'Materiales naturales, mobiliario a medida.',
    lujo: 'Piedra natural, diseño a medida en cada estancia.',
  },
  m2Unidad: 'm²',
  m2Ayuda: 'Entre 20 y 2.000 m²',
  estancias: { cocina: 'Cocina', banos: 'Nº de baños', distribucion: 'Cambiar la distribución', si: 'Sí', no: 'No' },
  extrasAyuda: 'Puedes elegir varios.',
  comentario: {
    etiqueta: '¿Ninguna opción encaja? Cuéntanos qué tienes en mente (opcional)',
    ayuda: 'Escribe aquí si quieres decirnos algo en particular',
    contador: '{n} / {max}',
    tuComentario: 'Tu comentario',
  },
  resumen: { titulo: 'Resumen', entradilla: 'Revisa tus respuestas antes de calcular.' },
  resultado: {
    etiqueta: 'Presupuesto orientativo',
    titulo: 'Tu presupuesto orientativo',
    ivaIncluido: '(IVA incluido)',
    desglose: 'Desglose',
    conceptos: {
      obra: 'Obra',
      partidas: 'Partidas extra',
      licencias: 'Licencias y tasas',
      honorarios: 'Honorarios del estudio',
      iva: 'IVA',
    },
    plazo: 'Plazo de obra estimado',
    semanas: '{x}-{y} semanas',
    aviso:
      'Presupuesto orientativo de demostración. No es una oferta ni un compromiso: el precio real depende de una visita y del proyecto.',
    hablar: 'Hablar con el estudio',
    recalcular: 'Recalcular',
    copiar: 'Copiar enlace',
    copiado: 'Enlace copiado',
    copiarError: 'No se ha podido copiar. Copia la dirección de la barra del navegador.',
    imprimir: 'Imprimir / Guardar PDF',
    tusRespuestas: 'Tus respuestas',
    encabezadoImpresion: 'Vellerí Arquitectura · Presupuesto orientativo',
  },
  mensaje: {
    plantilla: 'He calculado un presupuesto orientativo de {rango} para {tipo} en {inmueble} de {m2} {ubicacion}.',
    tipo: {
      'obra-nueva': 'una obra nueva',
      'reforma-integral': 'una reforma integral',
      'reforma-parcial': 'una reforma parcial',
      'rehabilitacion-fachada': 'una rehabilitación de fachada',
      interiorismo: 'un proyecto de interiorismo',
      'local-comercial': 'un local comercial',
    },
    inmueble: { piso: 'un piso', atico: 'un ático', casa: 'una casa', local: 'un local', edificio: 'un edificio entero' },
    ubicacion: {
      barcelona: 'en Barcelona ciudad',
      'area-metropolitana': 'en el área metropolitana',
      'resto-catalunya': 'en el resto de Catalunya',
    },
    comentarios: 'Comentarios',
  },
  faq: {
    titulo: 'Preguntas frecuentes',
    preguntas: [
      {
        pregunta: '¿Cuánto cobra un arquitecto?',
        respuesta:
          'Depende del tipo de obra y de lo que incluya el encargo. Nosotros trabajamos con un porcentaje del coste de la obra, normalmente entre el 10 y el 12 %, que incluye proyecto, licencias y dirección de obra. Te lo concretamos por escrito antes de empezar.',
      },
      {
        pregunta: '¿Cuánto tarda una licencia de obras en Barcelona?',
        respuesta:
          'Una reforma interior sin cambios estructurales suele resolverse en pocas semanas. Una obra mayor o una obra nueva puede tardar varios meses. Contamos ese plazo desde el primer día para que no te pille por sorpresa.',
      },
      {
        pregunta: '¿Qué incluye la dirección de obra?',
        respuesta:
          'Visitas semanales, revisión de cada partida, control de costes y decisiones en obra con la constructora. Es la parte que asegura que lo construido se parezca a lo dibujado.',
      },
      {
        pregunta: '¿Puedo seguir viviendo en casa durante la reforma?',
        respuesta:
          'En reformas parciales, a veces sí, organizando la obra por zonas. En una reforma integral lo normal es salir unos meses. En rehabilitaciones de fincas trabajamos por fases para que cada vecino salga el menor tiempo posible.',
      },
      {
        pregunta: '¿Buscáis vosotros la constructora?',
        respuesta:
          'Te ayudamos a pedir varias ofertas comparables y a elegir. La contratas tú, y nosotros controlamos que cumpla lo pactado.',
      },
      {
        pregunta: '¿El presupuesto de esta web es real?',
        respuesta:
          'No. Es una estimación orientativa de demostración para tener una primera idea. El precio real sale de una visita y del proyecto.',
      },
    ],
  },
};

const en: TextosPresupuesto = {
  titularAccesible: 'Estimate',
  entradilla:
    'Answer a few questions and we will give you a rough figure in two minutes. It is no substitute for a site visit, but it gives you a realistic place to start.',
  asistente: 'Estimate calculator',
  progreso: 'Question {n} of {total}',
  progresoResumen: 'Summary',
  atras: 'Back',
  siguiente: 'Next',
  calcular: 'Calculate',
  editar: 'Edit',
  errorOpcion: 'Choose an option to continue',
  errorM2: 'Enter a floor area between 20 and 2,000 m²',
  preguntas: {
    tipo: 'What would you like to do?',
    inmueble: 'What type of property is it?',
    ubicacion: 'Where is it?',
    m2: 'How many m² is it?',
    estado: 'What condition is it in now?',
    acabados: 'What level of finishes are you after?',
    estancias: 'Which rooms are involved?',
    extras: 'Any extras?',
    inicio: 'When would you like to start?',
  },
  opciones: {
    tipo: {
      'obra-nueva': 'New build',
      'reforma-integral': 'Full renovation',
      'reforma-parcial': 'Partial renovation',
      'rehabilitacion-fachada': 'Facade restoration',
      interiorismo: 'Interior design',
      'local-comercial': 'Commercial premises',
    },
    inmueble: { piso: 'Flat', atico: 'Penthouse', casa: 'House', local: 'Commercial unit', edificio: 'Whole building' },
    ubicacion: {
      barcelona: 'Barcelona city',
      'area-metropolitana': 'Metropolitan area',
      'resto-catalunya': 'Rest of Catalonia',
    },
    estado: { bien: 'In good condition', actualizacion: 'Needs updating', deteriorado: 'In poor condition' },
    acabados: { estandar: 'Standard', medio: 'Mid-range', alto: 'High-end', lujo: 'Luxury' },
    extras: {
      aerotermia: 'Heat pump and energy upgrade',
      domotica: 'Home automation',
      piscina: 'Swimming pool',
      ascensor: 'Lift',
      terraza: 'Terrace or walkable roof',
      ninguno: 'None',
    },
    inicio: {
      pronto: 'As soon as possible',
      '3-6-meses': 'In 3-6 months',
      '6-12-meses': 'In 6-12 months',
      'no-lo-se': "I don't know yet",
    },
  },
  ejemplosAcabados: {
    estandar: 'Catalogue materials, good value for money.',
    medio: 'Quality ceramics and wood, thermally broken window frames.',
    alto: 'Natural materials, bespoke furniture.',
    lujo: 'Natural stone, bespoke design in every room.',
  },
  m2Unidad: 'm²',
  m2Ayuda: 'Between 20 and 2,000 m²',
  estancias: { cocina: 'Kitchen', banos: 'Number of bathrooms', distribucion: 'Change the layout', si: 'Yes', no: 'No' },
  extrasAyuda: 'You can choose more than one.',
  comentario: {
    etiqueta: 'None of these fit? Tell us what you have in mind (optional)',
    ayuda: "Write here if there's anything specific you'd like to tell us",
    contador: '{n} / {max}',
    tuComentario: 'Your note',
  },
  resumen: { titulo: 'Summary', entradilla: 'Check your answers before calculating.' },
  resultado: {
    etiqueta: 'Rough estimate',
    titulo: 'Your rough estimate',
    ivaIncluido: '(VAT included)',
    desglose: 'Breakdown',
    conceptos: {
      obra: 'Construction',
      partidas: 'Additional items',
      licencias: 'Permits and fees',
      honorarios: 'Studio fees',
      iva: 'VAT',
    },
    plazo: 'Estimated construction time',
    semanas: '{x}-{y} weeks',
    aviso:
      'Rough estimate for demonstration only. It is not a quote or a commitment: the real price depends on a site visit and on the project.',
    hablar: 'Talk to the studio',
    recalcular: 'Recalculate',
    copiar: 'Copy link',
    copiado: 'Link copied',
    copiarError: "The link couldn't be copied. Copy the address from your browser bar.",
    imprimir: 'Print / Save PDF',
    tusRespuestas: 'Your answers',
    encabezadoImpresion: 'Vellerí Arquitectura · Rough estimate',
  },
  mensaje: {
    plantilla: "I've calculated an approximate estimate of {rango} for {tipo} of {inmueble} measuring {m2} {ubicacion}.",
    tipo: {
      'obra-nueva': 'a new build',
      'reforma-integral': 'a full renovation',
      'reforma-parcial': 'a partial renovation',
      'rehabilitacion-fachada': 'a facade restoration',
      interiorismo: 'an interior design project',
      'local-comercial': 'a commercial fit-out',
    },
    inmueble: { piso: 'a flat', atico: 'a penthouse', casa: 'a house', local: 'a commercial unit', edificio: 'a whole building' },
    ubicacion: {
      barcelona: 'in Barcelona city',
      'area-metropolitana': 'in the metropolitan area',
      'resto-catalunya': 'in the rest of Catalonia',
    },
    comentarios: 'Comments',
  },
  faq: {
    titulo: 'Frequently asked questions',
    preguntas: [
      {
        pregunta: 'How much does an architect charge?',
        respuesta:
          'It depends on the type of project and on what the commission includes. We work with a percentage of the construction cost, usually between 10 and 12%, which covers the design, permits and site supervision. We put it in writing before we start.',
      },
      {
        pregunta: 'How long does a building permit take in Barcelona?',
        respuesta:
          'An interior renovation with no structural changes is usually sorted out in a few weeks. Major works or a new build can take several months. We count that time from day one so it does not catch you by surprise.',
      },
      {
        pregunta: 'What does site supervision include?',
        respuesta:
          'Weekly visits, a check of every item, cost control and on-site decisions with the builder. It is the part that makes sure what gets built looks like what was drawn.',
      },
      {
        pregunta: 'Can I keep living at home during the renovation?',
        respuesta:
          'With partial renovations, sometimes yes, by organising the work by zones. With a full renovation you will normally need to move out for a few months. When we restore residential buildings we work in phases so each neighbour is out for as short a time as possible.',
      },
      {
        pregunta: 'Do you find the builder?',
        respuesta:
          'We help you get several comparable quotes and choose one. You hire them, and we make sure they deliver what was agreed.',
      },
      {
        pregunta: 'Is the estimate on this website real?',
        respuesta:
          'No. It is a rough demo estimate to give you a first idea. The real price comes from a site visit and from the project.',
      },
    ],
  },
};

export const textosPresupuesto: Record<Idioma, TextosPresupuesto> = { es, en };

/** Sustituye {clave} por su valor. */
export function rellenar(plantilla: string, valores: Record<string, string | number>): string {
  return plantilla.replace(/\{(\w+)\}/g, (todo, clave: string) => (clave in valores ? String(valores[clave]) : todo));
}
