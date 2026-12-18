// Reglas de reserva de Can Olvenda para el calendario de la página Reservas.
// Se reutiliza EXACTAMENTE la misma lógica que el servidor del chat Caliu
// (supabase/functions/_shared/restaurante.ts): días de cierre, franjas, completas simuladas y plazo.
// No dupliques estas reglas: si cambian, se cambian en ese archivo y valen para los dos.

export {
  MIN_COMENSALES,
  MAX_COMENSALES,
  MESES_RESERVABLES,
  FRANJAS_COMIDA,
  FRANJAS_CENA,
  franjasDelDia,
  franjaCompleta,
  franjaPasada,
  validarReserva,
  type MotivoRechazo,
} from '../../supabase/functions/_shared/restaurante'

import { FRANJAS_COMIDA, MESES_RESERVABLES, franjaCompleta, franjaPasada, franjasDelDia } from '../../supabase/functions/_shared/restaurante'

/** Hoy en Barcelona, en AAAA-MM-DD (en el navegador del visitante). */
export function hoyBarcelona(ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(ahora)
}

/** Hora actual en Barcelona, en HH:MM. */
export function horaBarcelona(ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(ahora)
}

/** Último día reservable: el último del mes siguiente (AAAA-MM-DD). */
export function ultimoDiaReservable(hoy: string): string {
  const [a, m] = hoy.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1 + MESES_RESERVABLES, 0)).toISOString().slice(0, 10)
}

export type EstadoDia = 'pasado' | 'cerrado' | 'fuera' | 'completo' | 'disponible'

/**
 * Estado de un día del calendario. «completo» = abierto pero sin ninguna hora libre
 * (todas completas o, si es hoy, ya pasadas).
 */
export function estadoDia(fecha: string, hoy: string, ahora: Date = new Date()): EstadoDia {
  if (fecha < hoy) return 'pasado'
  if (fecha > ultimoDiaReservable(hoy)) return 'fuera'
  const franjas = franjasDelDia(fecha)
  if (!franjas.length) return 'cerrado'
  const horaActual = horaBarcelona(ahora)
  return franjas.every((h) => franjaCompleta(fecha, h) || franjaPasada(fecha, h, hoy, horaActual)) ? 'completo' : 'disponible'
}

export interface Franja {
  hora: string
  completa: boolean
}

/**
 * Horas de un día agrupadas en Comida y Cena (el domingo, solo comida; lunes y martes, vacío).
 * Si la fecha es hoy, las horas ya pasadas cuentan como no disponibles.
 */
export function horasDelDia(fecha: string, ahora: Date = new Date()): { comida: Franja[]; cena: Franja[] } {
  const hoy = hoyBarcelona(ahora)
  const horaActual = horaBarcelona(ahora)
  const comida: Franja[] = []
  const cena: Franja[] = []
  for (const hora of franjasDelDia(fecha)) {
    const f = { hora, completa: franjaPasada(fecha, hora, hoy, horaActual) || franjaCompleta(fecha, hora) }
    ;(FRANJAS_COMIDA.includes(hora) ? comida : cena).push(f)
  }
  return { comida, cena }
}
