/**
 * Textos de la home (CONTENIDO §2 y §3), en español y en inglés.
 * Los textos compartidos (navegación, categorías, filtros...) están en src/i18n/ui.ts.
 */
import type { Idioma } from '../rutas';

interface Servicio {
  nombre: string;
  descripcion: string;
}

interface Fase {
  nombre: string;
  descripcion: string;
}

interface TextosInicio {
  titular: { izquierda: string; centro: string; textoAccesible: string };
  proyectos: { titulo: string; textoFinal: string };
  destacado: { etiqueta: string; datosTitulo: string };
  servicios: { etiqueta: string; lista: Servicio[] };
  equipo: {
    titulo: string;
    texto: string;
    cifras: { valor: number | string; etiqueta: string }[];
    retratosTitulo: string;
    enlace: string;
  };
  proceso: { etiqueta: string; frase: string; fasesTitulo: string; fases: Fase[] };
  cta: { etiqueta: string };
}

export const textosInicio: Record<Idioma, TextosInicio> = {
  es: {
    titular: {
      izquierda: 'Vellerí · Estudio de arquitectura',
      centro: 'Proyectamos viviendas, fincas y edificios pensados para durar.',
      textoAccesible: 'Arquitectura',
    },
    proyectos: {
      titulo: 'Proyectos',
      textoFinal:
        'Una selección de obras construidas en los últimos veinte años. Cada una empezó con una conversación y terminó con alguien viviendo dentro.',
    },
    destacado: {
      etiqueta: 'Obras destacadas',
      datosTitulo: 'Ficha técnica',
    },
    servicios: {
      etiqueta: 'Nuestros servicios',
      lista: [
        { nombre: 'Arquitectura', descripcion: 'Obra nueva y vivienda unifamiliar, desde el primer boceto hasta la licencia.' },
        { nombre: 'Rehabilitación', descripcion: 'Fincas antiguas, fachadas y reformas integrales sin perder lo que vale la pena.' },
        { nombre: 'Interiorismo', descripcion: 'Materiales, luz y mobiliario a medida.' },
        {
          nombre: 'Dirección de obra',
          descripcion: 'Estamos en obra cada semana. Así es como lo que se dibuja acaba siendo lo que se construye.',
        },
      ],
    },
    equipo: {
      titulo: 'Un equipo pequeño. Veinte años de obra.',
      texto:
        'Somos cuatro. Seguimos trabajando en el mismo taller del Poblenou donde empezamos, y cada proyecto pasa por las manos de los socios.',
      cifras: [
        { valor: '20+', etiqueta: 'años' },
        { valor: '180+', etiqueta: 'proyectos' },
        { valor: 95000, etiqueta: 'm² construidos' },
        { valor: '5', etiqueta: 'premios y menciones' },
      ],
      retratosTitulo: 'El equipo',
      enlace: 'Conoce al equipo',
    },
    proceso: {
      etiqueta: 'Proceso',
      frase:
        'Escuchamos primero y dibujamos después. Cada decisión tiene un motivo: la luz, el presupuesto, cómo vas a vivir en la casa dentro de diez años.',
      fasesTitulo: 'Fases',
      fases: [
        { nombre: 'Encargo', descripcion: 'Visitamos el lugar, escuchamos y fijamos presupuesto y plazos.' },
        { nombre: 'Anteproyecto', descripcion: 'Primeras ideas, maquetas y una estimación de coste.' },
        { nombre: 'Proyecto', descripcion: 'Planos de detalle, licencias y elección de constructora.' },
        { nombre: 'Obra', descripcion: 'Dirección semanal, control de costes y decisiones in situ.' },
        { nombre: 'Entrega', descripcion: 'Repaso final, documentación y visita al año.' },
      ],
    },
    cta: { etiqueta: 'Presupuesto' },
  },

  en: {
    titular: {
      izquierda: 'Vellerí · Architecture studio',
      centro: 'We design homes and buildings, old and new, that are made to last.',
      textoAccesible: 'Architecture',
    },
    proyectos: {
      titulo: 'Projects',
      textoFinal:
        'A selection of buildings completed over the last twenty years. Each one started with a conversation and ended with someone living inside.',
    },
    destacado: {
      etiqueta: 'Featured work',
      datosTitulo: 'Project data',
    },
    servicios: {
      etiqueta: 'What we do',
      lista: [
        { nombre: 'Architecture', descripcion: 'New builds and single-family houses, from the first sketch to the building permit.' },
        { nombre: 'Restoration', descripcion: 'Old buildings, facades and full refurbishments that keep what is worth keeping.' },
        { nombre: 'Interiors', descripcion: 'Materials, light and made-to-measure furniture.' },
        {
          nombre: 'Site management',
          descripcion: 'We are on site every week. That is how what we draw ends up being what gets built.',
        },
      ],
    },
    equipo: {
      titulo: 'A small team. Twenty years on site.',
      texto:
        'There are four of us. We still work in the same Poblenou workshop where we started, and every project goes through the partners’ hands.',
      cifras: [
        { valor: '20+', etiqueta: 'years' },
        { valor: '180+', etiqueta: 'projects' },
        { valor: 95000, etiqueta: 'm² built' },
        { valor: '5', etiqueta: 'awards and mentions' },
      ],
      retratosTitulo: 'The team',
      enlace: 'Meet the team',
    },
    proceso: {
      etiqueta: 'Process',
      frase:
        'We listen first and draw later. Every decision has a reason: the light, the budget, how you will be living in the house ten years from now.',
      fasesTitulo: 'Stages',
      fases: [
        { nombre: 'Brief', descripcion: 'We visit the site, listen, and agree on the budget and timescale.' },
        { nombre: 'Outline design', descripcion: 'First ideas, models and a cost estimate.' },
        { nombre: 'Detailed design', descripcion: 'Detailed drawings, permits and choosing a contractor.' },
        { nombre: 'Construction', descripcion: 'Weekly site supervision, cost control and decisions on the spot.' },
        { nombre: 'Handover', descripcion: 'Final walkthrough, documentation and a return visit after a year.' },
      ],
    },
    cta: { etiqueta: 'Estimate' },
  },
};
