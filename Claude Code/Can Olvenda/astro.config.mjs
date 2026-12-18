// @ts-check
import { defineConfig } from 'astro/config'

// Dirección pública de la web (Open Graph y hreflang necesitan URLs absolutas).
// Se cambia con la variable SITE_URL al publicar; el valor por defecto es provisional.
const site = process.env.SITE_URL ?? 'https://can-olvenda.vercel.app'

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'ca', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  devToolbar: { enabled: false },
})
