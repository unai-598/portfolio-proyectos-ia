// Datos ficticios de Can Olvenda que necesita el servidor del chat (sacados de PRD.md).
// Las reglas de reserva deben coincidir con las del calendario de la página Reservas:
// el calendario usa esta misma lógica (src/lib/reservas.ts). Los demás datos del restaurante están en
// chat/index.ts y la carta en carta-caliu.json (generada desde CONTENIDO.md).

export const MIN_COMENSALES = 1
export const MAX_COMENSALES = 8
/** Meses que se pueden reservar: el mes en curso y el siguiente (como el calendario). */
export const MESES_RESERVABLES = 2

// 0 = domingo … 6 = sábado. Lunes y martes, cerrado.
const DIAS_CERRADO = new Set([1, 2])

function franjas(desde: string, hasta: string): string[] {
  const aMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5))
  const out: string[] = []
  for (let m = aMin(desde); m <= aMin(hasta); m += 30) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
  }
  return out
}
export const FRANJAS_COMIDA = franjas('13:00', '15:30')
export const FRANJAS_CENA = franjas('20:00', '22:30')

/** Franjas de un día (fecha ISO AAAA-MM-DD). Domingo, solo comida. Cerrado → lista vacía. */
export function franjasDelDia(fecha: string): string[] {
  const dia = new Date(`${fecha}T12:00:00Z`).getUTCDay()
  if (DIAS_CERRADO.has(dia)) return []
  return dia === 0 ? [...FRANJAS_COMIDA] : [...FRANJAS_COMIDA, ...FRANJAS_CENA]
}

/** Franja completa (dato simulado y estable: siempre la misma respuesta para la misma fecha y hora). */
export function franjaCompleta(fecha: string, hora: string): boolean {
  let h = 0
  for (const c of `${fecha}|${hora}`) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h % 4 === 0 // aprox. una de cada cuatro
}

export type MotivoRechazo =
  | 'fecha_invalida' | 'fecha_pasada' | 'fuera_de_plazo' | 'dia_cerrado'
  | 'hora_invalida' | 'hora_pasada' | 'franja_completa' | 'grupo_grande' | 'comensales_invalidos' | 'nombre_invalido'

/** Fecha real en AAAA-MM-DD (rechaza, por ejemplo, 2026-02-30, que Date.parse convierte en 2 de marzo). */
export function fechaValida(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false
  const d = new Date(`${fecha}T12:00:00Z`)
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === fecha
}

/** Una franja de hoy cuya hora ya ha llegado no se puede reservar. `horaActual` en HH:MM (hora de Barcelona). */
export const franjaPasada = (fecha: string, hora: string, hoy: string, horaActual?: string) =>
  fecha === hoy && horaActual !== undefined && hora <= horaActual

/** Valida una reserva simulada. `hoy` en AAAA-MM-DD y `horaActual` en HH:MM (hora de Barcelona). */
export function validarReserva(
  r: { fecha: string; hora: string; comensales: number; nombre: string },
  hoy: string,
  horaActual?: string,
): { ok: true } | { ok: false; motivo: MotivoRechazo; alternativas?: string[] } {
  if (!fechaValida(r.fecha)) return { ok: false, motivo: 'fecha_invalida' }
  if (r.fecha < hoy) return { ok: false, motivo: 'fecha_pasada' }
  const [a, m] = hoy.split('-').map(Number)
  const limite = new Date(Date.UTC(a, m - 1 + MESES_RESERVABLES, 0)).toISOString().slice(0, 10) // último día del mes siguiente
  if (r.fecha > limite) return { ok: false, motivo: 'fuera_de_plazo' }
  const disponibles = franjasDelDia(r.fecha)
  if (!disponibles.length) return { ok: false, motivo: 'dia_cerrado' }
  if (!Number.isInteger(r.comensales) || r.comensales < MIN_COMENSALES) return { ok: false, motivo: 'comensales_invalidos' }
  if (r.comensales > MAX_COMENSALES) return { ok: false, motivo: 'grupo_grande' }
  const libres = disponibles.filter((h) => !franjaCompleta(r.fecha, h) && !franjaPasada(r.fecha, h, hoy, horaActual))
  if (!disponibles.includes(r.hora)) return { ok: false, motivo: 'hora_invalida', alternativas: libres }
  if (franjaPasada(r.fecha, r.hora, hoy, horaActual)) return { ok: false, motivo: 'hora_pasada', alternativas: libres }
  if (franjaCompleta(r.fecha, r.hora)) return { ok: false, motivo: 'franja_completa', alternativas: libres }
  const nombre = r.nombre.trim()
  if (nombre.length < 2 || nombre.length > 80) return { ok: false, motivo: 'nombre_invalido' }
  return { ok: true }
}
