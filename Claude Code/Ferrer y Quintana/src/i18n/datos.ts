import type { Producto } from '../data/products'
import type { Tienda } from '../data/tiendas'
import {
  CATEGORIAS_EN, COLORES_EN, DESCRIPCION_DEFECTO_EN, DESCRIPCION_DEFECTO_ES, MATERIALES_EN, PRODUCTOS_EN, TALLAS_EN, TIENDAS_EN,
  type ProductoTraducido, type TiendaTraducida,
} from './datos.en'
import { CUIDADOS_EN, MATERIALES_DETALLE_EN, ORIGEN_EN, PARTES_EN } from './detalles.en'
import { DESCRIPCIONES_LARGAS } from '../data/descripcionesLargas'
import { DESCRIPCIONES_LARGAS_EN } from './descripcionesLargas.en'

export interface PaqueteDatos {
  productos: Record<string, ProductoTraducido>
  descripcionesLargas: Record<string, string>
  categorias: Record<string, string>
  colores: Record<string, string>
  materiales: Record<string, string>
  tallas: Record<string, string>
  tiendas: Record<string, TiendaTraducida>
  descripcionDefecto: string
  detalles: { partes: Record<string, string>; materiales: Record<string, string>; cuidados: Record<string, string>; origen: Record<string, string> }
}

export const PAQUETE_EN: PaqueteDatos = {
  productos: PRODUCTOS_EN, descripcionesLargas: DESCRIPCIONES_LARGAS_EN, categorias: CATEGORIAS_EN, colores: COLORES_EN, materiales: MATERIALES_EN,
  tallas: TALLAS_EN, tiendas: TIENDAS_EN, descripcionDefecto: DESCRIPCION_DEFECTO_EN,
  detalles: { partes: PARTES_EN, materiales: MATERIALES_DETALLE_EN, cuidados: CUIDADOS_EN, origen: ORIGEN_EN },
}

/** Lectores de datos de catálogo en el idioma activo. Lo que no tenga traducción cae al original. */
export interface Datos {
  nombre: (p: Pick<Producto, 'id' | 'nombre'>) => string
  descripcion: (p: Pick<Producto, 'id' | 'descripcion'>) => string
  /** Descripción larga de la ficha; si no existe, cae a la corta. */
  descripcionLarga: (p: Pick<Producto, 'id' | 'descripcion'>) => string
  material: (m: string) => string
  color: (c: string) => string
  categoria: (slug: string, original: string) => string
  talla: (t: string) => string
  /** Detalles de producto (composición, cuidados, origen). */
  parte: (s: string) => string
  materialDetalle: (s: string) => string
  cuidado: (s: string) => string
  origen: (s: string) => string
  tienda: (t: Tienda) => { nombre: string; horario: string; comoLlegar: string[] }
  /** Texto en el que busca el campo de búsqueda: original y traducido, para que valga en cualquier idioma. */
  busqueda: (p: Producto) => string
}

export function crearDatos(paquete: PaqueteDatos | null): Datos {
  const nombre: Datos['nombre'] = (p) => paquete?.productos[p.id]?.nombre ?? p.nombre
  const descripcion: Datos['descripcion'] = (p) => {
    if (!paquete) return p.descripcion
    const t = paquete.productos[p.id]?.descripcion
    if (t) return t
    return p.descripcion === DESCRIPCION_DEFECTO_ES ? paquete.descripcionDefecto : p.descripcion
  }
  const descripcionLarga: Datos['descripcionLarga'] = (p) =>
    (paquete ? paquete.descripcionesLargas[p.id] : DESCRIPCIONES_LARGAS[p.id]) ?? DESCRIPCIONES_LARGAS[p.id] ?? descripcion(p)
  const material = (m: string) => paquete?.materiales[m] ?? m
  return {
    nombre, descripcion, descripcionLarga, material,
    color: (c) => paquete?.colores[c] ?? c,
    categoria: (slug, original) => paquete?.categorias[slug] ?? original,
    talla: (t) => paquete?.tallas[t] ?? t,
    parte: (s) => paquete?.detalles.partes[s] ?? s,
    materialDetalle: (s) => paquete?.detalles.materiales[s] ?? s,
    cuidado: (s) => paquete?.detalles.cuidados[s] ?? s,
    origen: (s) => paquete?.detalles.origen[s] ?? s,
    tienda: (t) => ({ nombre: t.nombre, horario: t.horario, comoLlegar: t.comoLlegar, ...paquete?.tiendas[t.id] }),
    busqueda: (p) => `${p.nombre} ${p.material} ${p.descripcion} ${nombre(p)} ${material(p.material)} ${descripcion(p)}`,
  }
}
