// Datos de evaluacion/ para Resumen y Resultados. Se leen al preparar la web (build), nunca en el navegador.
// Si un archivo no existe, su dato es null y la web enseña «Pendiente de medir» (nunca un número de relleno).
// Si existe pero está mal formado, el build falla con un mensaje claro (ver src/lib/evaluacion.ts).
//
// Uso:
//   import { EVALUACION } from '@/data/evaluacion'
//   EVALUACION.demo?.lineasCorrectas   // fracción 0–1 o null
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { calcularCuenta, type Medido } from '../lib/ahorro.ts'
import {
  datosPrueba,
  mediasTiempos,
  medidasModelo,
  validarResultados,
  validarSuposiciones,
  validarTarifas,
  validarTiempos,
} from '../lib/evaluacion.ts'

/**
 * Modelo elegido para la demo. Lo decide el usuario después de ver los resultados de la prueba
 * (PRD, apartado 3) y se anota también en PRD.md y CLAUDE.md. Mientras sea null, los 3 números del Resumen
 * que dependen del modelo dicen «Pendiente de medir» y ninguna columna lleva «Usado en la demo».
 */
export const MODELO_DEMO: string | null = 'gpt-5.4'

function leer<T>(archivo: string, validar: (v: unknown) => T): T | null {
  const ruta = join(process.cwd(), 'evaluacion', archivo)
  if (!existsSync(ruta)) return null
  let json: unknown
  try {
    json = JSON.parse(readFileSync(ruta, 'utf8'))
  } catch {
    throw new Error(`evaluacion/${archivo} no es un JSON válido.`)
  }
  return validar(json)
}

const tarifas = leer('tarifas.json', validarTarifas)
const suposiciones = leer('suposiciones.json', validarSuposiciones)
const resultados = leer('resultados.json', validarResultados)
const tiempos = leer('tiempos.json', validarTiempos)

if (!suposiciones) throw new Error('Falta evaluacion/suposiciones.json (suposiciones del caso).')

/** Los 2 modelos de la prueba, en el orden de CONTENIDO.md 9.1. */
const MODELOS = ['gpt-5.4-mini', 'gpt-5.4'] as const

const medidas = MODELOS.map((modelo) => {
  const bloque = resultados?.modelos.find((m) => m.modelo === modelo)
  return bloque && resultados ? medidasModelo(bloque, tarifas, resultados.cambio.usdEur) : null
})

const medias = tiempos ? mediasTiempos(tiempos) : null
const demo = MODELO_DEMO ? (medidas.find((m) => m?.modelo === MODELO_DEMO) ?? null) : null

const medido: Medido = {
  minutosAMano: medias?.aMano ?? null,
  minutosRevisando: medias?.revisando ?? null,
  costePorPedido: demo?.costePorPedido ?? null,
}

export const EVALUACION = {
  tarifas,
  suposiciones,
  /** Fecha ISO de la prueba y cambio $→€, o null si aún no se ha hecho. */
  prueba: resultados ? { fecha: resultados.fecha, cambio: resultados.cambio, datos: datosPrueba(resultados) } : null,
  /** Una entrada por modelo (MODELOS), null si ese modelo no está en resultados.json. */
  modelos: MODELOS.map((modelo, i) => ({ modelo, medidas: medidas[i] ?? null })),
  modeloDemo: MODELO_DEMO,
  /** Medidas del modelo de la demo (Resumen), o null. */
  demo,
  /** Medias de tiempo en minutos, o null sin evaluacion/tiempos.json. */
  tiempos: medias,
  /** Lo medido que usa la cuenta del ahorro (también lo recibe la calculadora del navegador). */
  medido,
  /** La cuenta con las suposiciones del caso (Resumen: horas ahorradas al mes). */
  cuentaDelCaso: calcularCuenta(suposiciones, medido),
} as const
