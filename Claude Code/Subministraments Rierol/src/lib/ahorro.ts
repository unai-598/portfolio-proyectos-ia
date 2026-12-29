// La cuenta del ahorro, paso a paso (CONTENIDO.md 9.3, PRD apartado 5 «Resultados»).
// La usan la página (al prepararla) y la calculadora «Pon tus números» (en el navegador): misma cuenta en los 2 sitios.
// Sin dependencias del servidor.
import { T, rellenar } from '../data/textos.ts'
import { numero } from './formato.ts'
import type { Suposiciones } from './evaluacion.ts'

/** Lo medido: tiempos medios (min) de evaluacion/tiempos.json y coste por pedido (€) del modelo de la demo. */
export interface Medido {
  minutosAMano: number | null
  minutosRevisando: number | null
  costePorPedido: number | null
}

export interface Cuenta {
  minutosAhorrados: number | null
  horasMes: number | null
  dineroMes: number | null
  costeHerramientaMes: number | null
  /** Meses para recuperar el proyecto; 'no-se-recupera' si el ahorro no cubre el coste de la herramienta. */
  meses: number | 'no-se-recupera' | null
}

/** Tope de meses para recuperar el proyecto: más de 5 años cuenta como «no se recupera». */
export const MESES_MAXIMOS = 60

export function calcularCuenta(s: Suposiciones, m: Medido): Cuenta {
  const minutosAhorrados =
    m.minutosAMano === null || m.minutosRevisando === null ? null : m.minutosAMano - m.minutosRevisando
  const horasMes = minutosAhorrados === null ? null : (s.pedidosDia * s.diasLaborables * minutosAhorrados) / 60
  const dineroMes = horasMes === null ? null : horasMes * s.precioHora
  const costeHerramientaMes =
    m.costePorPedido === null ? null : s.pedidosDia * s.diasLaborables * m.costePorPedido + s.mantenimiento
  let meses: Cuenta['meses'] = null
  // Más de MESES_MAXIMOS para recuperarlo cuenta como «no se recupera» (decidido por el usuario, 23-12-2026).
  if (dineroMes !== null && costeHerramientaMes !== null) {
    const neto = dineroMes - costeHerramientaMes
    const n = neto <= 0 ? Infinity : s.precioProyecto / neto
    meses = n > MESES_MAXIMOS ? 'no-se-recupera' : n
  }
  return { minutosAhorrados, horasMes, dineroMes, costeHerramientaMes, meses }
}

/** Texto del resultado de cada uno de los 5 pasos, en orden. «Pendiente de medir.» donde falta un dato. */
export function textosCuenta(c: Cuenta): [string, string, string, string, string] {
  const P = T.resultados.cuenta
  const r = (i: number, valor: number | null, decimales: number) =>
    valor === null ? P.pendiente : rellenar(P.pasos[i]!.resultado, { n: numero(valor, decimales) })
  return [
    r(0, c.minutosAhorrados, 1),
    r(1, c.horasMes, 1),
    r(2, c.dineroMes, 2),
    r(3, c.costeHerramientaMes, 2),
    c.meses === 'no-se-recupera' ? P.noSeRecupera : r(4, c.meses, 1),
  ]
}

/** Coste por pedido con los decimales justos para que no salga «0,00 €» (son céntimos o menos). */
export function textoCostePedido(euros: number): string {
  return numero(euros, euros < 0.01 ? 4 : 3)
}

/** Número del caso para escribirlo en un campo: «4.800», «24,50» (leerNumero lo vuelve a leer igual). */
export const textoCampo = (valor: number) => numero(valor, Number.isInteger(valor) ? 0 : 2)

/** Lee un número escrito por el visitante: admite coma decimal y punto de miles («4.800», «24,5»). */
export function leerNumero(texto: string): number | null {
  const limpio = texto.trim().replace(/\s|€/g, '')
  if (!limpio) return null
  // «4.800» o «1.234,5» → miles con punto; «24.5» (un solo punto con 1 o 2 decimales) → decimal.
  const normal = /,/.test(limpio)
    ? limpio.replace(/\./g, '').replace(',', '.')
    : /^\d{1,3}(\.\d{3})+$/.test(limpio)
      ? limpio.replace(/\./g, '')
      : limpio
  if (!/^-?\d+(\.\d+)?$/.test(normal)) return null
  return Number(normal)
}
