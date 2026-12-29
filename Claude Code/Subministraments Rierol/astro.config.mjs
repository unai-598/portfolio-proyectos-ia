// @ts-check
import { defineConfig } from 'astro/config'
import cronometro from './scripts/cronometro/integracion.mjs'

// Dirección pública de la web (Open Graph y canonical necesitan URLs absolutas).
// Se cambia con la variable SITE_URL al publicar; el valor por defecto es provisional.
const site = process.env.SITE_URL ?? 'https://subministraments-rierol.vercel.app'

// Una sola lengua (castellano): sin i18n (PRD, apartado 7). El catalán solo sale dentro de los pedidos.
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  // Solo con `npm run dev`: página para medir los tiempos. No entra en la web publicada.
  integrations: [cronometro()],
})
