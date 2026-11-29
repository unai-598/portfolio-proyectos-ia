// Textos de interfaz de valoraciones y reseñas, centralizados por idioma.
// (Viven aquí y no en src/i18n/es.ts para no depender del diccionario general; el idioma activo viene de useIdioma.)
import type { Ajuste } from '../data/resenas'

export interface TextosResenas {
  titulo: string
  notaFicticia: string
  notaMuestra: string
  valoraciones: (n: number) => string
  enlaceResumen: (n: number | string) => string
  enlaceAria: (media: string, n: number) => string
  mediaDe5: string
  filtrar: string
  todas: string
  estrellasN: (n: number) => string
  filtroAria: (n: number, pct: number) => string
  ordenar: string
  ordenes: { recientes: string; mejores: string; peores: string; utiles: string }
  verificada: string
  talla: (t: string) => string
  ajustes: Record<Exclude<Ajuste, ''>, string>
  util: (n: number) => string
  utilAria: (n: number, marcado: boolean) => string
  verMas: string
  mostrando: (a: number, b: number) => string
  vacio: string
  quitarFiltro: string
  resenadoEl: string
  estrellasDe: (n: number) => string
}

export const TEXTOS: Record<'es' | 'en', TextosResenas> = {
  es: {
    titulo: 'Opiniones de clientes',
    notaFicticia: 'Reseñas ficticias de demostración.',
    notaMuestra: 'El desglose recoge todas las valoraciones; debajo se muestra una selección de las que incluyen comentario.',
    valoraciones: (n) => `${n} valoraciones`,
    enlaceResumen: (n) => `(${n} valoraciones)`,
    enlaceAria: (m, n) => `${m} de 5 estrellas, ${n} valoraciones. Ver las reseñas`,
    mediaDe5: 'de 5',
    filtrar: 'Filtrar por estrellas',
    todas: 'Todas',
    estrellasN: (n) => (n === 1 ? '1 estrella' : `${n} estrellas`),
    filtroAria: (n, p) => `Mostrar solo reseñas de ${n === 1 ? '1 estrella' : `${n} estrellas`} (${p} % de las valoraciones)`,
    ordenar: 'Ordenar por',
    ordenes: { recientes: 'Más recientes', mejores: 'Mejor valoradas', peores: 'Peor valoradas', utiles: 'Más útiles' },
    verificada: 'Compra verificada',
    talla: (t) => `Talla comprada: ${t}`,
    ajustes: { f: 'Talla fiel', g: 'Queda grande', p: 'Queda pequeño' },
    util: (n) => `Útil (${n})`,
    utilAria: (n, m) => (m ? `Quitar la marca de útil (${n} personas la han encontrado útil)` : `Marcar la reseña como útil (${n} personas la han encontrado útil)`),
    verMas: 'Ver más reseñas',
    mostrando: (a, b) => `Mostrando ${a} de ${b} reseñas con comentario`,
    vacio: 'No hay reseñas con comentario para este filtro.',
    quitarFiltro: 'Ver todas las reseñas',
    resenadoEl: 'Reseña del',
    estrellasDe: (n) => `${n} de 5 estrellas`,
  },
  en: {
    titulo: 'Customer reviews',
    notaFicticia: 'Fictitious demo reviews.',
    notaMuestra: 'The breakdown covers every rating; below is a selection of those that include a written comment.',
    valoraciones: (n) => `${n} ratings`,
    enlaceResumen: (n) => `(${n} ratings)`,
    enlaceAria: (m, n) => `${m} out of 5 stars, ${n} ratings. See the reviews`,
    mediaDe5: 'out of 5',
    filtrar: 'Filter by stars',
    todas: 'All',
    estrellasN: (n) => (n === 1 ? '1 star' : `${n} stars`),
    filtroAria: (n, p) => `Show only ${n === 1 ? '1-star' : `${n}-star`} reviews (${p} % of ratings)`,
    ordenar: 'Sort by',
    ordenes: { recientes: 'Most recent', mejores: 'Highest rated', peores: 'Lowest rated', utiles: 'Most helpful' },
    verificada: 'Verified purchase',
    talla: (t) => `Size bought: ${t}`,
    ajustes: { f: 'True to size', g: 'Runs large', p: 'Runs small' },
    util: (n) => `Helpful (${n})`,
    utilAria: (n, m) => (m ? `Remove helpful mark (${n} people found this helpful)` : `Mark this review as helpful (${n} people found it helpful)`),
    verMas: 'See more reviews',
    mostrando: (a, b) => `Showing ${a} of ${b} reviews with comments`,
    vacio: 'There are no reviews with comments for this filter.',
    quitarFiltro: 'Show all reviews',
    resenadoEl: 'Reviewed on',
    estrellasDe: (n) => `${n} out of 5 stars`,
  },
}
