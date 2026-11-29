import { productos, type Producto } from '../data/products'
import { ofertaDe, precioEfectivo } from '../data/ofertas'

export type MotivoRecomendacion = 'superior' | 'combina'

export interface Recomendacion {
  producto: Producto
  motivo: MotivoRecomendacion
  /** Con este producto la cesta alcanzaría el envío gratuito (solo si faltaban menos de 60 €). */
  ayudaEnvio: boolean
}

export const MAX_RECOMENDACIONES = 4
const AYUDA_ENVIO_MAX_FALTANTE = 60
const RANGO_MIN = 1
const RANGO_MAX = 1.6

/** Reglas de maridaje: categoría de la cesta -> categorías que la complementan. */
const MARIDAJE: Record<string, string[]> = {
  'polos-camisetas': ['pantalones', 'punto-jerseis', 'calzado'],
  camisas: ['accesorios', 'trajes-americanas', 'punto-jerseis', 'pantalones'],
  'trajes-americanas': ['camisas', 'accesorios', 'calzado'],
  'punto-jerseis': ['camisas', 'pantalones', 'accesorios'],
  pantalones: ['accesorios', 'camisas', 'calzado'],
  calzado: ['accesorios', 'pantalones'],
  accesorios: ['camisas', 'polos-camisetas'],
}

/** Afinidades concretas por producto (más finas que la categoría). */
const AFINIDAD_ID: Record<string, string[]> = {
  camisas: ['corbata-seda-rayas', 'cinturon-piel-marron', 'chaleco-lana'],
  'trajes-americanas': ['chaleco-lana', 'camisa-popelin-blanca', 'corbata-seda-rayas', 'panuelo-seda-bolsillo', 'camisa-popelin-mujer'],
  calzado: ['cinturon-piel-marron', 'calcetines-algodon', 'bufanda-lana'],
  pantalones: ['cinturon-piel-marron'],
  'polos-camisetas': ['chino-arena', 'cinturon-piel-marron'],
  'punto-jerseis': ['camisa-oxford-celeste', 'camisa-popelin-mujer'],
}

const hayStock = (p: Producto) => p.tallas.some((t) => t.disponible)

interface Puntuado extends Recomendacion { puntos: number }

/**
 * Recomendaciones deterministas para el checkout. Excluye lo que ya hay en la cesta y lo agotado,
 * respeta el género de lo que se lleva y devuelve como máximo 4, con un reparto sano entre
 * "versión superior" (misma categoría, 1 a 1,6 veces el precio) y "combina con su pedido".
 */
export function recomendar(enCesta: Producto[], subtotal: number, umbralEnvio: number): Recomendacion[] {
  if (enCesta.length === 0) return []
  const ids = new Set(enCesta.map((p) => p.id))
  const generos = new Set(enCesta.map((p) => p.genero))
  const faltante = Math.max(0, umbralEnvio - subtotal)
  const buscaEnvio = faltante > 0 && faltante < AYUDA_ENVIO_MAX_FALTANTE

  const lista: Puntuado[] = []
  for (const p of productos) {
    if (ids.has(p.id) || !hayStock(p) || !generos.has(p.genero)) continue
    // Mismo género que la prenda de referencia con la que se relaciona.
    const mismosGenero = enCesta.filter((c) => c.genero === p.genero)

    // Versión superior: misma categoría y género, de 1 a 1,6 veces el precio de lo que lleva.
    const base = mismosGenero.filter((c) => c.categoria === p.categoria && precioEfectivo(p) > precioEfectivo(c) * RANGO_MIN && precioEfectivo(p) <= precioEfectivo(c) * RANGO_MAX)
    // Complemento: la categoría de lo que lleva marida con la de este producto.
    const marida = mismosGenero.filter((c) => MARIDAJE[c.categoria]?.includes(p.categoria) && !(c.categoria === p.categoria))
    const afin = mismosGenero.some((c) => AFINIDAD_ID[c.categoria]?.includes(p.id))

    let motivo: MotivoRecomendacion | null = null
    let puntos = 0
    if (base.length) { motivo = 'superior'; puntos += 4 }
    if (marida.length) {
      puntos += 3
      if (afin) puntos += 2.5
      if (!motivo) motivo = 'combina'
    }
    if (!motivo) continue
    // Precio razonable frente a la cesta: un complemento no debe superar con holgura el valor de la prenda principal.
    const maxCesta = Math.max(...mismosGenero.map((c) => precioEfectivo(c)))
    if (motivo === 'combina' && precioEfectivo(p) > maxCesta * 1.6) continue
    if (ofertaDe(p.id)) puntos += 1.5
    const ayuda = buscaEnvio && precioEfectivo(p) >= faltante
    if (ayuda) puntos += 3
    // Preferir precios cercanos al de la cesta (más natural) con un ligero desempate.
    puntos += 0.5 - Math.min(0.5, Math.abs(Math.log(precioEfectivo(p) / maxCesta)) / 6)
    lista.push({ producto: p, motivo, ayudaEnvio: ayuda, puntos })
  }

  lista.sort((a, b) => b.puntos - a.puntos || a.producto.id.localeCompare(b.producto.id))

  // Selección voraz con diversidad: máx. 2 por categoría y 2 "versión superior".
  const elegidos: Puntuado[] = []
  const porCategoria: Record<string, number> = {}
  let superiores = 0
  for (const r of lista) {
    if (elegidos.length >= MAX_RECOMENDACIONES) break
    if ((porCategoria[r.producto.categoria] ?? 0) >= 2) continue
    if (r.motivo === 'superior' && superiores >= 2) continue
    elegidos.push(r)
    porCategoria[r.producto.categoria] = (porCategoria[r.producto.categoria] ?? 0) + 1
    if (r.motivo === 'superior') superiores++
  }
  // Si quedan huecos por los topes, se completan sin ellos (siguen siendo válidos).
  for (const r of lista) {
    if (elegidos.length >= MAX_RECOMENDACIONES) break
    if (!elegidos.includes(r)) elegidos.push(r)
  }
  return elegidos.map(({ producto, motivo, ayudaEnvio }) => ({ producto, motivo, ayudaEnvio }))
}
