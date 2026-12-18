// Idiomas y rutas de la web (CONTENIDO.md, sección 2 «Rutas»).
// Las rutas están traducidas, así que el selector de idioma usa esta tabla
// para llevar a la MISMA página en el otro idioma.

export const IDIOMAS = ['es', 'ca', 'en'] as const
export type Idioma = (typeof IDIOMAS)[number]
export const IDIOMA_PRINCIPAL: Idioma = 'es'

/** Código para <html lang> y Open Graph. */
export const LOCALE: Record<Idioma, { html: string; og: string; intl: string }> = {
  es: { html: 'es', og: 'es_ES', intl: 'es-ES' },
  ca: { html: 'ca', og: 'ca_ES', intl: 'ca-ES' },
  en: { html: 'en', og: 'en_GB', intl: 'en-GB' },
}

export const PAGINAS = [
  'inicio',
  'nosotros',
  'carta',
  'equipo',
  'reservas',
  'contacto',
  'avisoLegal',
  'privacidad',
  'cookies',
] as const
export type Pagina = (typeof PAGINAS)[number]

export const RUTAS: Record<Pagina, Record<Idioma, string>> = {
  inicio: { es: '/', ca: '/ca/', en: '/en/' },
  nosotros: { es: '/nosotros/', ca: '/ca/nosaltres/', en: '/en/about/' },
  carta: { es: '/carta/', ca: '/ca/carta/', en: '/en/menu/' },
  equipo: { es: '/equipo/', ca: '/ca/equip/', en: '/en/team/' },
  reservas: { es: '/reservas/', ca: '/ca/reserves/', en: '/en/reservations/' },
  contacto: { es: '/contacto/', ca: '/ca/contacte/', en: '/en/contact/' },
  avisoLegal: { es: '/aviso-legal/', ca: '/ca/avis-legal/', en: '/en/legal-notice/' },
  privacidad: { es: '/privacidad/', ca: '/ca/privacitat/', en: '/en/privacy/' },
  cookies: { es: '/cookies/', ca: '/ca/galetes/', en: '/en/cookies/' },
}

/** Ruta de una página en un idioma. Con `ancla`, añade `#ancla` (por ejemplo, una categoría de la carta). */
export function ruta(pagina: Pagina, idioma: Idioma, ancla?: string): string {
  return RUTAS[pagina][idioma] + (ancla ? `#${ancla}` : '')
}

/** Las 3 versiones de una página, para el selector de idioma y los enlaces hreflang. */
export function alternativas(pagina: Pagina): { idioma: Idioma; href: string }[] {
  return IDIOMAS.map((idioma) => ({ idioma, href: RUTAS[pagina][idioma] }))
}

/** Idioma de una URL según su prefijo (/ca/…, /en/…); sin prefijo, español. */
export function idiomaDeRuta(pathname: string): Idioma {
  const seg = pathname.split('/')[1]
  return seg === 'ca' || seg === 'en' ? seg : 'es'
}

/** Página a la que corresponde una URL (o `undefined` si no es ninguna de la tabla). */
export function paginaDeRuta(pathname: string): Pagina | undefined {
  const limpia = pathname.endsWith('/') ? pathname : `${pathname}/`
  return PAGINAS.find((p) => IDIOMAS.some((i) => RUTAS[p][i] === limpia))
}
