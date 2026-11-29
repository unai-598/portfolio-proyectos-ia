import type { Producto } from '../data/products'
import { precioEfectivo } from '../data/ofertas'

// Los importes se formatean con useIdioma() (euros, euros2), según el idioma activo.

export const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

export type Orden = 'novedades' | 'precio-asc' | 'precio-desc'

export interface Filtros {
  texto: string
  precioMax: number
  tallas: string[]
  colores: string[]
  materiales: string[]
  soloDisponibles: boolean
  orden: Orden
}

export function filtrosIniciales(lista: Producto[]): Filtros {
  return {
    texto: '',
    precioMax: precioTope(lista),
    tallas: [],
    colores: [],
    materiales: [],
    soloDisponibles: false,
    orden: 'novedades',
  }
}

export const precioTope = (lista: Producto[]) => Math.ceil(Math.max(0, ...lista.map(precioEfectivo)) / 10) * 10

// Valores únicos conservando el orden natural (numérico si se puede).
export function tallasDe(lista: Producto[]): string[] {
  const set = new Set<string>()
  lista.forEach((p) => p.tallas.forEach((t) => set.add(t.talla)))
  return [...set].sort((a, b) => {
    const na = parseFloat(a)
    const nb = parseFloat(b)
    if (!isNaN(na) && !isNaN(nb)) return na - nb
    const orden = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
    return orden.indexOf(a) - orden.indexOf(b)
  })
}

export const coloresDe = (lista: Producto[]) => [...new Set(lista.flatMap((p) => p.colores.map((c) => c.nombre)))].sort((a, b) => a.localeCompare(b, 'es'))
export const materialesDe = (lista: Producto[]) => [...new Set(lista.map((p) => p.material))].sort((a, b) => a.localeCompare(b, 'es'))

/** `busqueda` devuelve el texto donde se busca (por defecto, el original en español). */
export function aplicarFiltros(lista: Producto[], f: Filtros, busqueda: (p: Producto) => string = (p) => `${p.nombre} ${p.material} ${p.descripcion}`): Producto[] {
  const q = normalizar(f.texto)
  const res = lista.filter((p) => {
    if (q && !normalizar(busqueda(p)).includes(q)) return false
    if (precioEfectivo(p) > f.precioMax) return false
    if (f.colores.length && !p.colores.some((c) => f.colores.includes(c.nombre))) return false
    if (f.materiales.length && !f.materiales.includes(p.material)) return false
    if (f.tallas.length) {
      // Filtrar por talla solo devuelve prendas que se pueden comprar en esa talla.
      const ok = p.tallas.some((t) => f.tallas.includes(t.talla) && t.disponible)
      if (!ok) return false
    } else if (f.soloDisponibles && !p.tallas.some((t) => t.disponible)) return false
    return true
  })
  if (f.orden === 'precio-asc') res.sort((a, b) => precioEfectivo(a) - precioEfectivo(b))
  else if (f.orden === 'precio-desc') res.sort((a, b) => precioEfectivo(b) - precioEfectivo(a))
  else res.sort((a, b) => Number(b.novedad) - Number(a.novedad))
  return res
}

export function hayFiltros(f: Filtros, lista: Producto[]) {
  return !!(f.texto || f.tallas.length || f.colores.length || f.materiales.length || f.soloDisponibles || f.precioMax < precioTope(lista))
}
