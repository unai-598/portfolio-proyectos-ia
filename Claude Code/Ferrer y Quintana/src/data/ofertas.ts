import type { Producto } from './products'

export type TipoOferta = 'flash' | 'temporada'

export interface Oferta {
  /** Porcentaje de descuento sobre el precio original (entero). */
  descuento: number
  tipo: TipoOferta
}

/**
 * Descuentos por id de producto. Fuente única de verdad: listado, ficha, cesta y
 * pedido calculan el precio con `precioEfectivo`, así que nunca se desajustan.
 * Datos ficticios de demostración.
 */
export const OFERTAS: Record<string, Oferta> = {
  // Oferta flash (se renueva cada día a medianoche, hora de Madrid)
  'americana-cruzada-marino': { descuento: 20, tipo: 'flash' },
  'jersey-cable-crudo': { descuento: 25, tipo: 'flash' },
  'mocasin-penny': { descuento: 20, tipo: 'flash' },
  'camisa-lino-arena': { descuento: 30, tipo: 'flash' },
  'bufanda-lana': { descuento: 25, tipo: 'flash' },
  // Descuentos de temporada (sin contador)
  'polo-pique-verde': { descuento: 15, tipo: 'temporada' },
  'camiseta-algodon-pima': { descuento: 15, tipo: 'temporada' },
  'camisa-vichy-marino': { descuento: 15, tipo: 'temporada' },
  'chaleco-lana': { descuento: 20, tipo: 'temporada' },
  'cardigan-lana-verde': { descuento: 25, tipo: 'temporada' },
  'jersey-trenzado-mujer': { descuento: 20, tipo: 'temporada' },
  'jersey-cashmere-mujer': { descuento: 35, tipo: 'temporada' },
  'blazer-marino-mujer': { descuento: 15, tipo: 'temporada' },
  'pantalon-pinzas-lana': { descuento: 15, tipo: 'temporada' },
  'bota-ante-arena': { descuento: 30, tipo: 'temporada' },
  'bailarina-piel': { descuento: 20, tipo: 'temporada' },
  'corbata-seda-rayas': { descuento: 20, tipo: 'temporada' },
}

export const ofertaDe = (id: string): Oferta | undefined => OFERTAS[id]

/** Precio final en euros, redondeado al céntimo. */
export function precioEfectivo(p: Pick<Producto, 'id' | 'precio'>): number {
  const o = OFERTAS[p.id]
  return o ? Math.round(p.precio * (100 - o.descuento)) / 100 : p.precio
}

export const tieneOferta = (p: Pick<Producto, 'id'>) => p.id in OFERTAS
