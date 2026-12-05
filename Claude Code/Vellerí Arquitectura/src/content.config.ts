/**
 * Content collections: proyectos y equipo (CONTENIDO.md §5 y §6).
 *
 * Cada entrada es un JSON con los datos comunes a los dos idiomas y dos
 * objetos `es` y `en` con los textos traducidos. No las leas a mano:
 * usa los helpers de src/lib/datos.ts, que devuelven los datos ya
 * «aplanados» en el idioma pedido.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categorias, departamentos, nombresFormatos } from './lib/constantes';

const textoBilingue = z.object({ es: z.string(), en: z.string() });


const imagen = z.object({
  /** Ruta relativa a public/media, p. ej. «proyectos/finca-camprovell/00-portada.webp» */
  archivo: z.string(),
  formato: z.enum(nombresFormatos),
  alt: textoBilingue,
  /** Pie de foto (solo galería de fichas completas) */
  pie: textoBilingue.optional(),
});

const colaborador = z.object({ nombre: z.string(), rol: z.string() });

const textosProyecto = z.object({
  // Ficha técnica
  cliente: z.string(),
  intervencion: z.string(),
  estado: z.string(),
  presupuestoObra: z.string(),
  duracion: z.string(),
  colaboradores: z.array(colaborador).default([]),
  // Textos
  /** Texto de la home (solo el proyecto destacado) */
  resumenDestacado: z.string().optional(),
  introduccion: z.string().optional(), // ficha completa
  reto: z.string().optional(), // ficha completa
  solucion: z.string().optional(), // ficha completa
  texto: z.string().optional(), // ficha corta (reto + solución)
  materiales: z.array(z.string()),
  sostenibilidad: z.string().optional(),
  cita: z.object({ texto: z.string(), autor: z.string() }).optional(),
  reconocimientos: z.array(z.string()).default([]),
  antesDespues: z.object({ antes: z.string(), despues: z.string() }).optional(),
});

const proyectos = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/proyectos' }),
  schema: z
    .object({
      slug: z.string(),
      orden: z.number().int(), // orden de la tabla de CONTENIDO §5
      nombre: z.string(),
      destacado: z.boolean().default(false),
      ficha: z.enum(['completa', 'corta']),
      categorias: z.array(z.enum(categorias)).min(1),
      ubicacion: z.string(),
      anio: z.number().int(),
      superficie: z.number(), // m²
      coordenadas: z.object({ lat: z.number(), lon: z.number(), lugar: z.string() }),
      equipo: z.array(z.string()),
      fotografia: z.string(),
      imagenes: z.object({
        portada: imagen,
        galeria: z.array(imagen),
        plano: imagen.optional(),
        antes: imagen.optional(),
        despues: imagen.optional(),
      }),
      /** Slugs de 2-3 proyectos relacionados (misma categoría y, si faltan, los más recientes) */
      relacionados: z.array(z.string()).min(2).max(3),
      es: textosProyecto,
      en: textosProyecto,
    })
    .superRefine((p, ctx) => {
      if (p.ficha === 'completa') {
        for (const idioma of ['es', 'en'] as const) {
          for (const campo of ['introduccion', 'reto', 'solucion', 'sostenibilidad', 'cita'] as const) {
            if (!p[idioma][campo]) ctx.addIssue({ code: 'custom', message: `Falta ${idioma}.${campo} en ficha completa` });
          }
        }
        if (!p.imagenes.plano) ctx.addIssue({ code: 'custom', message: 'Falta el plano en ficha completa' });
      } else {
        for (const idioma of ['es', 'en'] as const) {
          if (!p[idioma].texto) ctx.addIssue({ code: 'custom', message: `Falta ${idioma}.texto en ficha corta` });
        }
      }
      if (Boolean(p.imagenes.antes) !== Boolean(p.imagenes.despues)) {
        ctx.addIssue({ code: 'custom', message: 'Antes y después deben ir juntos' });
      }
      if (p.relacionados.includes(p.slug)) {
        ctx.addIssue({ code: 'custom', message: 'Un proyecto no puede estar relacionado consigo mismo' });
      }
    }),
});

const textosPersona = z.object({
  /** Cargo completo, p. ej. «Socia fundadora · Directora de proyectos» */
  cargo: z.string(),
  /** Cargo corto para los retratos de la home, p. ej. «Socia fundadora» */
  cargoCorto: z.string(),
  descripcion: z.string(),
});

const equipo = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/equipo' }),
  schema: z.object({
    slug: z.string(),
    orden: z.number().int(),
    nombre: z.string(),
    departamento: z.enum(departamentos),
    retrato: imagen,
    /** Slugs de los proyectos en los que ha trabajado (según las fichas técnicas) */
    proyectos: z.array(z.string()).default([]),
    es: textosPersona,
    en: textosPersona,
  }),
});

export const collections = { proyectos, equipo };
