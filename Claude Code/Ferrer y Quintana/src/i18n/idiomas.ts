import { es, type Diccionario } from './es'
import { en } from './en'
import { PAQUETE_EN, type PaqueteDatos } from './datos'

/**
 * Registro de idiomas. Para añadir uno:
 *  1. Crear `xx.ts` con `export const xx: Diccionario = {...}` (el compilador lista lo que falte).
 *  2. Opcional: añadir un paquete de datos de catálogo (ver datos.ts); si falta, se muestra el español.
 *  3. Añadir `'xx'` al tipo `Idioma` y una entrada a `IDIOMAS`.
 */
export type Idioma = 'es' | 'en'

export interface InfoIdioma {
  codigo: Idioma
  /** Rótulo corto del selector. */
  etiqueta: string
  /** Nombre del idioma en su propia lengua (se usa en aria-label y title). */
  nombre: string
  /** Locale BCP 47 para Intl (precios, fechas, números). */
  locale: string
  diccionario: Diccionario
  /** Traducciones de datos de catálogo y tiendas; null = usa los datos originales. */
  datos: PaqueteDatos | null
}

export const IDIOMAS: InfoIdioma[] = [
  { codigo: 'es', etiqueta: 'ES', nombre: 'Español', locale: 'es-ES', diccionario: es, datos: null },
  { codigo: 'en', etiqueta: 'EN', nombre: 'English', locale: 'en-GB', diccionario: en, datos: PAQUETE_EN },
]

export const IDIOMA_DEFECTO: Idioma = 'es'
export const infoDe = (c: Idioma) => IDIOMAS.find((i) => i.codigo === c) ?? IDIOMAS[0]
export const esIdioma = (v: unknown): v is Idioma => IDIOMAS.some((i) => i.codigo === v)
