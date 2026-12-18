// Atajos para leer los datos compartidos (content collections) ya ordenados.
import { getCollection, type CollectionEntry } from 'astro:content'

export type Plato = CollectionEntry<'carta'>['data']
export type Categoria = CollectionEntry<'categorias'>['data']
export type Persona = CollectionEntry<'equipo'>['data']
export type Opinion = CollectionEntry<'opiniones'>['data']
export type IdCategoria = Categoria['id']

const porOrden = <T extends { orden: number }>(a: T, b: T) => a.orden - b.orden

/** Las 7 categorías en el orden de la Carta. */
export async function categorias(): Promise<Categoria[]> {
  return (await getCollection('categorias')).map((e) => e.data).sort(porOrden)
}

/** Los 29 platos, menús y vinos en el orden de CONTENIDO.md. */
export async function platos(): Promise<Plato[]> {
  return (await getCollection('carta')).map((e) => e.data).sort(porOrden)
}

/** Un plato por su slug (por ejemplo, para el zigzag de Inicio). Lanza un error si no existe. */
export async function plato(id: string): Promise<Plato> {
  const p = (await platos()).find((x) => x.id === id)
  if (!p) throw new Error(`No existe el plato «${id}» en src/data/carta.json`)
  return p
}

/** Categorías con sus platos, en orden. */
export async function cartaPorCategorias(): Promise<(Categoria & { platos: Plato[] })[]> {
  const todos = await platos()
  return (await categorias()).map((c) => ({ ...c, platos: todos.filter((p) => p.categoria === c.id) }))
}

/** Las 5 personas del equipo, en orden. */
export async function equipo(): Promise<Persona[]> {
  return (await getCollection('equipo')).map((e) => e.data).sort(porOrden)
}

/** Las 3 opiniones de Inicio, en orden. */
export async function opiniones(): Promise<Opinion[]> {
  return (await getCollection('opiniones')).map((e) => e.data).sort(porOrden)
}
