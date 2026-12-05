// @ts-check
import { defineConfig } from 'astro/config';

// URL pública del sitio. Se usa para las URL absolutas de Open Graph, canonical y hreflang.
// Se puede sobrescribir con la variable de entorno SITE_URL al desplegar.
const SITE_URL = process.env.SITE_URL ?? 'https://velleri-arquitectura.vercel.app';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  // Sin peticiones externas: nada de prefetch a otros dominios ni servicios.
  prefetch: false,
  devToolbar: {
    enabled: false,
  },
});
