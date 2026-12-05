/**
 * Formato de números, superficies y moneda según el idioma.
 * Se fuerza la agrupación de miles también en números de 4 cifras
 * («1.180 m²»), que es como aparecen en CONTENIDO.md.
 */
import type { Idioma } from '@/i18n/rutas';

const intl = { es: 'es-ES', en: 'en-GB' } as const;

/** 1180 -> «1.180» (es) / «1,180» (en) */
export function formatoNumero(n: number, idioma: Idioma, decimales = 0): string {
  return new Intl.NumberFormat(intl[idioma], {
    maximumFractionDigits: decimales,
    minimumFractionDigits: 0,
    useGrouping: 'always',
  } as Intl.NumberFormatOptions).format(n);
}

/** 1180 -> «1.180 m²» */
export function formatoSuperficie(m2: number, idioma: Idioma): string {
  return `${formatoNumero(m2, idioma)} m²`; // espacio de no separación
}

/** 146000 -> «146.000 €» (es) / «€146,000» (en). Sin decimales. */
export function formatoMoneda(n: number, idioma: Idioma): string {
  const texto = formatoNumero(Math.round(n), idioma);
  return idioma === 'es' ? `${texto} €` : `€${texto}`; // espacio de no separación
}
