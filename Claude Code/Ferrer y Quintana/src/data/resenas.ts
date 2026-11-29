// Valoraciones y reseñas de producto.
// DATOS FICTICIOS DE DEMOSTRACIÓN: ni las personas ni las opiniones existen.
// - `DIST` define para cada producto cuántas valoraciones totales hay con 5, 4, 3, 2 y 1 estrellas.
//   El recuento total es la suma y la media se calcula SIEMPRE de esa distribución (nunca a mano).
// - Las reseñas con texto (src/data/resenasDatos/*) son solo una muestra de esas valoraciones.
import { RESENAS_POLOS } from './resenasDatos/polos'
import { RESENAS_CAMISAS } from './resenasDatos/camisas'
import { RESENAS_TRAJES } from './resenasDatos/trajes'
import { RESENAS_PUNTO } from './resenasDatos/punto'
import { RESENAS_PANTALONES } from './resenasDatos/pantalones'
import { RESENAS_CALZADO } from './resenasDatos/calzado'
import { RESENAS_ACCESORIOS } from './resenasDatos/accesorios'

export type Ajuste = 'f' | 'g' | 'p' | ''
/**
 * Reseña en bruto: [estrellas, nombre, ciudad, días desde HOY, talla comprada, ajuste (f fiel, g grande, p pequeño),
 * votos "útil" iniciales, título es, texto es, título en, texto en].
 */
export type ResenaBruta = [number, string, string, number, string, Ajuste, number, string, string, string, string]

export interface Resena {
  id: string
  estrellas: number
  nombre: string
  ciudad: string
  fecha: Date
  talla: string
  ajuste: Ajuste
  utiles: number
  es: { titulo: string; texto: string }
  en: { titulo: string; texto: string }
}

/** "Hoy" de la demostración: las fechas de reseñas son relativas a este día. */
export const HOY = new Date(2026, 10, 11, 12, 0, 0)

/** [5★, 4★, 3★, 2★, 1★] de todas las valoraciones del producto. */
export type Distribucion = [number, number, number, number, number]

export const DIST: Record<string, Distribucion> = {
  'polo-marinero-rayas': [132, 18, 9, 3, 2],
  'polo-pique-verde': [143, 52, 14, 5, 3],
  'polo-manga-larga': [41, 21, 7, 2, 1],
  'camiseta-algodon-pima': [206, 43, 17, 6, 4],
  'polo-rayas-mujer': [64, 25, 8, 3, 1],
  'polo-pique-mujer': [52, 24, 10, 3, 2],
  'camisa-oxford-celeste': [88, 29, 7, 3, 1],
  'camisa-popelin-blanca': [96, 34, 12, 4, 2],
  'camisa-lino-arena': [52, 27, 14, 8, 5],
  'camisa-vichy-marino': [47, 22, 6, 2, 1],
  'camisa-popelin-mujer': [61, 23, 8, 3, 1],
  'blusa-lino-mujer': [42, 20, 9, 5, 3],
  'americana-cruzada-marino': [53, 26, 8, 3, 2],
  'traje-principe-gales': [50, 5, 1, 1, 1],
  'americana-lana-camel': [67, 22, 6, 2, 1],
  'chaleco-lana': [29, 15, 5, 2, 1],
  'americana-mujer-pata-gallo': [41, 16, 5, 2, 1],
  'blazer-marino-mujer': [45, 21, 9, 4, 2],
  'jersey-pico-marino': [118, 41, 11, 4, 2],
  'jersey-cable-crudo': [78, 33, 13, 6, 3],
  'cardigan-lana-verde': [57, 24, 8, 3, 2],
  'jersey-cashmere-mujer': [101, 12, 6, 2, 1],
  'jersey-trenzado-mujer': [63, 26, 7, 3, 1],
  'chino-arena': [127, 49, 16, 6, 3],
  'bermuda-marino': [66, 30, 12, 7, 3],
  'pantalon-pinzas-lana': [46, 21, 7, 3, 1],
  'pantalon-pinzas-mujer': [44, 16, 4, 1, 1],
  'bermuda-mujer': [33, 17, 7, 3, 1],
  'mocasin-borlas-marron': [88, 14, 4, 1, 1],
  'mocasin-penny': [69, 29, 10, 4, 2],
  'nautico-cuero': [55, 26, 9, 4, 2],
  'bota-ante-arena': [61, 22, 6, 2, 2],
  'mocasin-mujer': [58, 23, 8, 3, 1],
  'bailarina-piel': [96, 30, 8, 4, 2],
  'corbata-seda-rayas': [60, 9, 4, 1, 0],
  'panuelo-seda-bolsillo': [31, 11, 4, 1, 0],
  'cinturon-piel-marron': [118, 23, 8, 3, 1],
  'calcetines-algodon': [140, 55, 28, 14, 10],
  'bufanda-lana': [82, 9, 1, 1, 1],
  'gafas-carey': [49, 21, 8, 3, 2],
}

export interface ResumenValoracion {
  total: number
  /** Media exacta de la distribución. */
  media: number
  /** Media redondeada a un decimal, la que se muestra. */
  mediaMostrada: number
  /** [5★, 4★, 3★, 2★, 1★] */
  dist: Distribucion
}

export function resumenDe(id: string): ResumenValoracion | null {
  const dist = DIST[id]
  if (!dist) return null
  const total = dist.reduce((a, b) => a + b, 0)
  const suma = dist.reduce((a, n, i) => a + n * (5 - i), 0)
  const media = suma / total
  return { total, media, mediaMostrada: Math.round(media * 10) / 10, dist }
}

const CIUDAD_EN: Record<string, string> = { Sevilla: 'Seville', Lisboa: 'Lisbon', 'París': 'Paris', Londres: 'London', 'Ciudad de México': 'Mexico City', 'Bruselas': 'Brussels' }
export const ciudadEn = (c: string) => CIUDAD_EN[c] ?? c

const TODAS: Record<string, ResenaBruta[]> = {
  ...RESENAS_POLOS, ...RESENAS_CAMISAS, ...RESENAS_TRAJES, ...RESENAS_PUNTO,
  ...RESENAS_PANTALONES, ...RESENAS_CALZADO, ...RESENAS_ACCESORIOS,
}

export const RESENAS_BRUTAS = TODAS

const cache = new Map<string, Resena[]>()

export function resenasDe(id: string): Resena[] {
  const hit = cache.get(id)
  if (hit) return hit
  const lista = (TODAS[id] ?? []).map((r, i): Resena => ({
    id: `${id}-${i + 1}`,
    estrellas: r[0], nombre: r[1], ciudad: r[2],
    fecha: new Date(HOY.getTime() - r[3] * 86400000),
    talla: r[4], ajuste: r[5], utiles: r[6],
    es: { titulo: r[7], texto: r[8] }, en: { titulo: r[9], texto: r[10] },
  }))
  cache.set(id, lista)
  return lista
}

/** "4,6 de 5 estrellas" / "4.6 out of 5 stars". */
export function textoEstrellas(valor: number, idioma: string, locale: string): string {
  const v = valor.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return idioma === 'en' ? `${v} out of 5 stars` : `${v} de 5 estrellas`
}
