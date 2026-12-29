// Lecturas guardadas de los pedidos de ejemplo E1–E9, para que la demo funcione al momento y sin IA.
// Son respuestas reales de la prueba (datos/lecturas-ejemplo.json), con su fecha y su modelo.
// Se cambian con `npm run guardar-ejemplos -- {modelo}` después de repetir la prueba.
//
// Uso:
//   import { lecturaGuardada } from '@/data/lecturas-ejemplo'
//   const revision = crearRevision(lecturaGuardada('E2'), CATALOGO, CLIENTES)
import datos from '../../datos/lecturas-ejemplo.json'
import { etiquetaResultado } from '../lib/etiqueta-resultado.ts'
import { validarRespuestaIA, type RespuestaIA } from '../lib/reglas/index.ts'
import type { IdPedidoEjemplo } from './pedidos-ejemplo'

const validadas = Object.fromEntries(
  Object.entries(datos.pedidos).map(([id, lectura]) => {
    const v = validarRespuestaIA(lectura)
    // Si una lectura guardada no cumple el formato, la web no se prepara (falla el build).
    if (!v.ok) throw new Error(`Lectura guardada de ${id} no válida: ${v.errores.join('; ')}`)
    return [id, v.valor]
  }),
) as Record<IdPedidoEjemplo, RespuestaIA>

export const LECTURAS_GUARDADAS = {
  origen: datos.origen,
  fecha: datos.fecha as string | null,
  modelo: datos.modelo as string | null,
} as const

export const lecturaGuardada = (id: IdPedidoEjemplo): RespuestaIA => validadas[id]

/** Etiqueta visible de los ejemplos: provisional si son de referencia manual; si no, la de la prueba. */
export const ETIQUETA_RESULTADO = etiquetaResultado(LECTURAS_GUARDADAS)
