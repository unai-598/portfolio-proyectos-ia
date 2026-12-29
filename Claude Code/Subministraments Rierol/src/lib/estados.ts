// Los 3 estados de una línea (PRD, apartado 5; CONTENIDO.md, 6.2). Siempre texto + símbolo + color.
// Sirve en el servidor (componente <Estado>) y en el navegador (htmlEstado) para pintar las líneas.
// Estilos: .estado y .estado--{clase} en src/styles/global.css; fondo de fila: .linea--dudo / .linea--no-encuentro.
import { T } from '@/data/textos'

export type Estado = 'segura' | 'dudo' | 'noEncuentro'

/** Símbolos SVG (sin iconos de relleno): visto, interrogación y aspa. Van con aria-hidden; el texto da el estado. */
const SIMBOLOS: Record<Estado, string> = {
  segura: '<path d="M3.5 8.5l3 3 6-7" />',
  dudo: '<path d="M5.8 6.1a2.3 2.3 0 1 1 3.4 2c-.8.5-1.2 1-1.2 1.9v.3" /><circle cx="8" cy="12.6" r=".6" fill="currentColor" stroke="none" />',
  noEncuentro: '<path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />',
}

export const ESTADOS: Record<Estado, { etiqueta: string; clase: string }> = {
  segura: { etiqueta: T.revision.estados.segura, clase: 'segura' },
  dudo: { etiqueta: T.revision.estados.dudo, clase: 'dudo' },
  noEncuentro: { etiqueta: T.revision.estados.noEncuentro, clase: 'no-encuentro' },
}

/** SVG del símbolo de un estado (aria-hidden). */
export const svgEstado = (estado: Estado) =>
  `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SIMBOLOS[estado]}</svg>`

/** Pastilla completa en HTML, para scripts del navegador: `celda.innerHTML = htmlEstado('dudo')`. */
export const htmlEstado = (estado: Estado) =>
  `<span class="estado estado--${ESTADOS[estado].clase}">${svgEstado(estado)}<span>${ESTADOS[estado].etiqueta}</span></span>`

/** Clase de fondo para la fila o tarjeta de la línea ('' en las verdes, que van en blanco). */
export const claseLinea = (estado: Estado) => (estado === 'segura' ? '' : `linea--${ESTADOS[estado].clase}`)
