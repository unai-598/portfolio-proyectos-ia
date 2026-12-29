// Formato de números visibles (CONTENIDO.md: «Importes con coma decimal y punto de miles: 1.234,56 €»).
// Se hace a mano porque Intl 'es-ES' no pone punto de miles en números de 4 cifras (1234,56).
// Funciona igual en el servidor y en el navegador.

/** 1234.5 → «1.234,50». `decimales` por defecto 2. */
export function numero(valor: number, decimales = 2): string {
  const signo = valor < 0 ? '-' : ''
  const [entera, frac] = Math.abs(valor).toFixed(decimales).split('.')
  const conMiles = entera!.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return signo + conMiles + (frac ? `,${frac}` : '')
}

/** 1234.5 → «1.234,50» (sin el símbolo: las plantillas ya llevan « €»). */
export const euros = (valor: number, decimales = 2) => numero(valor, decimales)

/** 1234.5 → «1.234,50 €». */
export const eurosConSimbolo = (valor: number, decimales = 2) => `${numero(valor, decimales)} €`

/** 0.9234 → «92,3» (para «{porcentaje} %»). Recibe una fracción entre 0 y 1. */
export const porcentaje = (fraccion: number, decimales = 1) => numero(fraccion * 100, decimales)

/** Entero sin decimales con punto de miles: 2000 → «2.000». */
export const entero = (valor: number) => numero(Math.round(valor), 0)

/** Redondeo a 2 decimales para importes (cantidad × precio, IVA…). */
export const redondear2 = (valor: number) => Math.round((valor + Number.EPSILON) * 100) / 100

/** Fecha ISO (2026-12-20) → «20-12-2026», como se escriben las fechas en CONTENIDO.md. */
export function fecha(iso: string): string {
  const [a, m, d] = iso.slice(0, 10).split('-')
  return `${d}-${m}-${a}`
}

/** Bytes → MB con 1 decimal: 6291456 → «6,0». */
export const megas = (bytes: number) => numero(bytes / (1024 * 1024), 1)
