// Etiqueta de los pedidos de ejemplo E1–E9 (CONTENIDO.md, apartado 5.1).
// Mientras las lecturas guardadas sean las preparadas a mano (origen «referencia-manual»), sale la
// etiqueta provisional. Cuando `npm run evaluar` guarde las de la prueba, sale la de la prueba con su
// fecha (dd-mm-aaaa) y su modelo. Sin dependencias del servidor: vale también en el navegador y en los tests.
import { T, rellenar } from '../data/textos.ts'
import { fecha as formatoFecha } from './formato.ts'

export interface OrigenLecturas {
  origen: string
  /** Fecha ISO (2026-12-20) de la prueba, o null si no hay. */
  fecha: string | null
  modelo: string | null
}

export function etiquetaResultado({ origen, fecha, modelo }: OrigenLecturas): string {
  const E = T.herramienta.ejemplos
  // Sin fecha o sin modelo tampoco se puede afirmar que sea un resultado de la prueba.
  if (origen === 'referencia-manual' || !fecha || !modelo) return E.etiquetaProvisional
  return rellenar(E.etiquetaResultado, { fecha: formatoFecha(fecha), modelo })
}
