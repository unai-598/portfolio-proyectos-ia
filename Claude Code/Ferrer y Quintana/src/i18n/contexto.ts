import { createContext } from 'react'
import type { Idioma } from './idiomas'
import type { Datos } from './datos'
import type { Diccionario } from './es'

/**
 * El contexto vive en su propio módulo, sin importar los diccionarios (solo tipos).
 * Así, en desarrollo, editar es.ts, en.ts o IdiomaContext.tsx no vuelve a crear el contexto
 * y el proveedor de main.tsx y los consumidores (Layout, páginas) siguen usando el mismo.
 * Si se recreara, la web quedaría en blanco con "useIdioma debe usarse dentro de IdiomaProvider".
 */
export interface Valor {
  idioma: Idioma
  setIdioma: (i: Idioma) => void
  t: Diccionario
  locale: string
  datos: Datos
  /** Importe en euros sin decimales (59 €). */
  euros: (n: number) => string
  /** Importe en euros con dos decimales. */
  euros2: (n: number) => string
  numero: (n: number, opciones?: Intl.NumberFormatOptions) => string
  fecha: (d: Date | string | number, opciones?: Intl.DateTimeFormatOptions) => string
}

export const Contexto = createContext<Valor | null>(null)
