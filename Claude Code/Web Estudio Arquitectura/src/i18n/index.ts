/**
 * Punto de entrada de la i18n.
 *
 *   import { idiomaDe, traducir, ruta } from '@/i18n';
 *   const idioma = idiomaDe(Astro);          // 'es' | 'en'
 *   const t = traducir(idioma);
 *   <a href={ruta('proyectos', idioma)}>{t('nav.proyectos')}</a>
 */
import { esIdioma, idiomaDeRuta, idiomaPredeterminado, type Idioma } from './rutas';

export * from './rutas';
export * from './ui';

/** Idioma de la página actual a partir de Astro.currentLocale o de la URL. */
export function idiomaDe(astro: { currentLocale?: string | undefined; url: URL }): Idioma {
  if (esIdioma(astro.currentLocale)) return astro.currentLocale;
  return idiomaDeRuta(astro.url.pathname) ?? idiomaPredeterminado;
}

/** Locale BCP 47 para Intl y para og:locale. */
export const locales = {
  es: { intl: 'es-ES', og: 'es_ES', html: 'es' },
  en: { intl: 'en-GB', og: 'en_GB', html: 'en' },
} as const satisfies Record<Idioma, { intl: string; og: string; html: string }>;
