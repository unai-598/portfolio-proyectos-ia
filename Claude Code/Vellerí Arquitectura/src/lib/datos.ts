/**
 * Acceso a las content collections ya traducidas a un idioma.
 *
 *   import { getProyectos, getProyecto, getEquipo } from '@/lib/datos';
 *   const proyectos = await getProyectos(idioma);   // ordenados como CONTENIDO §5
 *   const finca = await getProyecto('finca-camprovell', idioma);
 *   const equipo = await getEquipo(idioma);         // ordenados como CONTENIDO §6
 *
 * Cada imagen sale como { archivo, formato, alt, pie? } con alt y pie ya en el
 * idioma pedido: se pasa tal cual a <Imagen src={img.archivo} formato={img.formato} alt={img.alt} />.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Idioma } from '@/i18n/rutas';
import type { FormatoImagen } from './constantes';

type DatosProyecto = CollectionEntry<'proyectos'>['data'];
type DatosPersona = CollectionEntry<'equipo'>['data'];
type ImagenBruta = DatosProyecto['imagenes']['portada'];

export interface ImagenLocalizada {
  archivo: string;
  formato: FormatoImagen;
  alt: string;
  pie?: string;
}

export type Proyecto = Omit<DatosProyecto, 'es' | 'en' | 'imagenes'> &
  DatosProyecto['es'] & {
    idioma: Idioma;
    imagenes: {
      portada: ImagenLocalizada;
      galeria: ImagenLocalizada[];
      plano?: ImagenLocalizada;
      antes?: ImagenLocalizada;
      despues?: ImagenLocalizada;
    };
  };

export type Persona = Omit<DatosPersona, 'es' | 'en' | 'retrato'> &
  DatosPersona['es'] & {
    idioma: Idioma;
    retrato: ImagenLocalizada;
  };

function localizarImagen(img: ImagenBruta, idioma: Idioma): ImagenLocalizada;
function localizarImagen(img: ImagenBruta | undefined, idioma: Idioma): ImagenLocalizada | undefined;
function localizarImagen(img: ImagenBruta | undefined, idioma: Idioma): ImagenLocalizada | undefined {
  if (!img) return undefined;
  return {
    archivo: img.archivo,
    formato: img.formato,
    alt: img.alt[idioma],
    ...(img.pie ? { pie: img.pie[idioma] } : {}),
  };
}

function localizarProyecto(d: DatosProyecto, idioma: Idioma): Proyecto {
  const { es, en, imagenes, ...comunes } = d;
  return {
    ...comunes,
    ...(idioma === 'es' ? es : en),
    idioma,
    imagenes: {
      portada: localizarImagen(imagenes.portada, idioma),
      galeria: imagenes.galeria.map((i) => localizarImagen(i, idioma)),
      plano: localizarImagen(imagenes.plano, idioma),
      antes: localizarImagen(imagenes.antes, idioma),
      despues: localizarImagen(imagenes.despues, idioma),
    },
  };
}

/** Los 8 proyectos en el orden de CONTENIDO §5. */
export async function getProyectos(idioma: Idioma): Promise<Proyecto[]> {
  const entradas = await getCollection('proyectos');
  return entradas.map((e) => localizarProyecto(e.data, idioma)).sort((a, b) => a.orden - b.orden);
}

/** Un proyecto por slug, o undefined si no existe. */
export async function getProyecto(slug: string, idioma: Idioma): Promise<Proyecto | undefined> {
  return (await getProyectos(idioma)).find((p) => p.slug === slug);
}

/** Proyectos relacionados de una ficha (en el orden definido en los datos). */
export async function getRelacionados(slug: string, idioma: Idioma): Promise<Proyecto[]> {
  const todos = await getProyectos(idioma);
  const actual = todos.find((p) => p.slug === slug);
  if (!actual) return [];
  return actual.relacionados
    .map((s) => todos.find((p) => p.slug === s))
    .filter((p): p is Proyecto => Boolean(p));
}

/** Anterior y siguiente en el orden de CONTENIDO §5 (circular). */
export async function getVecinos(slug: string, idioma: Idioma): Promise<{ anterior: Proyecto; siguiente: Proyecto } | undefined> {
  const todos = await getProyectos(idioma);
  const i = todos.findIndex((p) => p.slug === slug);
  if (i === -1) return undefined;
  return {
    anterior: todos[(i - 1 + todos.length) % todos.length],
    siguiente: todos[(i + 1) % todos.length],
  };
}

function localizarPersona(d: DatosPersona, idioma: Idioma): Persona {
  const { es, en, retrato, ...comunes } = d;
  return {
    ...comunes,
    ...(idioma === 'es' ? es : en),
    idioma,
    retrato: localizarImagen(retrato, idioma),
  };
}

/** Las 4 personas del equipo en el orden de CONTENIDO §6. */
export async function getEquipo(idioma: Idioma): Promise<Persona[]> {
  const entradas = await getCollection('equipo');
  return entradas.map((e) => localizarPersona(e.data, idioma)).sort((a, b) => a.orden - b.orden);
}

/** Cuántos proyectos hay en cada categoría (para el filtro). */
export function contarPorCategoria(proyectos: Proyecto[]): Record<string, number> {
  const cuenta: Record<string, number> = {};
  for (const p of proyectos) for (const c of p.categorias) cuenta[c] = (cuenta[c] ?? 0) + 1;
  return cuenta;
}
