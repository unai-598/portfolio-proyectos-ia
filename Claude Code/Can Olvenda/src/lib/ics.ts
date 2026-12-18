// Archivo de calendario (.ics) de la reserva simulada de Caliu. Se crea en el navegador y no se envía nada.
// Hora local de Barcelona (TZID Europe/Madrid, con su zona horaria incluida) y 2 horas de duración (CONTENIDO.md, sección 9).

const ZONA = [
  'BEGIN:VTIMEZONE',
  'TZID:Europe/Madrid',
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0200',
  'TZNAME:CEST',
  'DTSTART:19700329T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0200',
  'TZOFFSETTO:+0100',
  'TZNAME:CET',
  'DTSTART:19701025T030000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'END:VTIMEZONE',
]

/** Escapa un texto para un campo de iCalendar (RFC 5545). */
const escapar = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Corta las líneas a 75 octetos como pide el estándar, sin partir letras con tilde. */
const plegar = (linea: string) => {
  const cod = new TextEncoder()
  const trozos: string[] = []
  let actual = ''
  let octetos = 0
  for (const c of linea) {
    const n = cod.encode(c).length
    if (octetos + n > (trozos.length ? 74 : 75)) {
      trozos.push(actual)
      actual = ''
      octetos = 0
    }
    actual += c
    octetos += n
  }
  trozos.push(actual)
  return trozos.join('\r\n ')
}

export interface EventoReserva {
  fecha: string // AAAA-MM-DD
  hora: string // HH:MM
  titulo: string
  lugar: string
  descripcion: string
}

export function crearIcs(e: EventoReserva): string {
  const inicio = `${e.fecha.replace(/-/g, '')}T${e.hora.replace(':', '')}00`
  const sello = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const uid = `${crypto.randomUUID()}@can-olvenda.demo`
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Can Olvenda//Caliu demo//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...ZONA,
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${sello}`,
    `DTSTART;TZID=Europe/Madrid:${inicio}`,
    'DURATION:PT2H',
    `SUMMARY:${escapar(e.titulo)}`,
    `LOCATION:${escapar(e.lugar)}`,
    `DESCRIPTION:${escapar(e.descripcion)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .map(plegar)
    .join('\r\n')
}

/** Descarga el archivo sin pasar por ningún servidor. */
export function descargarIcs(contenido: string, nombreArchivo: string): void {
  const url = URL.createObjectURL(new Blob([contenido], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = nombreArchivo
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
