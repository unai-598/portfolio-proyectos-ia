// Formatos visibles comunes. Reglas de CLAUDE.md: horas siempre con «h» y cantidades en cifras.
import { LOCALE, type Idioma } from '@/i18n/rutas'

/** Precio: ES y CA «24 €», EN «€24» (CONTENIDO.md, sección 5). */
export function formatoPrecio(euros: number, idioma: Idioma): string {
  return idioma === 'en' ? `€${euros}` : `${euros} €`
}

/** Hora «13:00» → «13:00h». */
export function formatoHora(hora: string): string {
  return `${hora}h`
}

/**
 * Fecha ISO (AAAA-MM-DD) como en el resumen de Reservas:
 * ES «sábado, 19 de diciembre de 2026» · CA «dissabte, 19 de desembre de 2026» · EN «Saturday, 19 December 2026».
 */
export function formatoFecha(fechaIso: string, idioma: Idioma): string {
  const fecha = new Date(`${fechaIso}T12:00:00Z`)
  return new Intl.DateTimeFormat(LOCALE[idioma].intl, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
    .format(fecha)
    .replace(/ del (\d{4})$/, " de $1") // CA: «de 2026», como en CONTENIDO.md
}

/** Nombre del mes con el año, para la cabecera del calendario («diciembre de 2026», «December 2026»). */
export function formatoMes(anio: number, mes0: number, idioma: Idioma): string {
  return new Intl.DateTimeFormat(LOCALE[idioma].intl, { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(anio, mes0, 1, 12)))
    .replace(/ del (\d{4})$/, " de $1")
}
