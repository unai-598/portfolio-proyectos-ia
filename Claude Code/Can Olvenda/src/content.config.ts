// Datos compartidos que se repiten en varias páginas, con esquema.
// Los JSON de src/data/ se generaron a partir de las tablas de CONTENIDO.md, tal cual y en los 3 idiomas.
// Uso: `const platos = await getCollection('carta')` → `plato.data.nombre[lang]`.
import { defineCollection } from 'astro:content'
import { file } from 'astro/loaders'
import { z } from 'astro/zod'

/** Texto en los 3 idiomas. */
const t3 = z.object({ es: z.string().min(1), ca: z.string().min(1), en: z.string().min(1) })

const ID_CATEGORIAS = ['entrantes', 'arroces', 'pescados', 'carnes', 'postres', 'menus', 'vinos'] as const

const categorias = defineCollection({
  loader: file('src/data/categorias.json'),
  schema: z.object({
    /** Ancla de la categoría en la Carta (#entrantes…). */
    id: z.enum(ID_CATEGORIAS),
    orden: z.number().int(),
    nombre: t3,
    /** Nota bajo el título (Arroces, Menús degustación y Vinos). */
    nota: t3.optional(),
  }),
})

const carta = defineCollection({
  loader: file('src/data/carta.json'),
  schema: z.object({
    /** Slug de la ficha; coincide con el nombre de su foto. */
    id: z.string(),
    orden: z.number().int(),
    categoria: z.enum(ID_CATEGORIAS),
    /** Ruta dentro de public/media/ (para el componente <Imagen>). */
    foto: z.string(),
    nombre: t3,
    descripcionCorta: t3,
    descripcion: t3,
    /** Platos y menús. En los vinos se usa `zonaUva`. */
    ingredientes: t3.optional(),
    /** Solo vinos: «D.O. Penedès · Xarel·lo». */
    zonaUva: t3.optional(),
    /** Texto tal cual de CONTENIDO.md. Si `sinAlergenos`, mostrar el texto «No contiene ninguno de los 14 alérgenos principales». */
    alergenos: t3,
    sinAlergenos: z.boolean(),
    /** Solo menús degustación: «1. … · 2. …» (el de mercado empieza por «Esta semana:»). */
    pases: t3.optional(),
    maridaje: t3.optional(),
    /** Euros, IVA incluido. Mostrar con formatoPrecio(). */
    precio: z.number().int().positive(),
  }),
})

const alergenos = defineCollection({
  loader: file('src/data/alergenos.json', {
    parser: (texto) => (JSON.parse(texto) as { es: string }[]).map((a, i) => ({ id: String(i + 1), ...a })),
  }),
  schema: t3,
})

const equipo = defineCollection({
  loader: file('src/data/equipo.json'),
  schema: z.object({
    id: z.string(),
    orden: z.number().int(),
    nombre: z.string(),
    cargo: t3,
    biografia: t3,
    foto: z.string(),
  }),
})

const opiniones = defineCollection({
  loader: file('src/data/opiniones.json'),
  schema: z.object({
    id: z.string(),
    orden: z.number().int(),
    /** Nombre con la inicial del apellido. */
    autor: z.string(),
    /** Cita sin comillas: la página pone «» al pintarla. */
    cita: t3,
    /** «Comida de aniversario · octubre 2026». */
    ocasion: t3,
  }),
})

export const collections = { categorias, carta, alergenos, equipo, opiniones }
