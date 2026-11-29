import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Las dependencias van en trozos propios: cambian menos que el código de la web y el navegador las reutiliza entre despliegues.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'supabase', test: /node_modules[\\/]@supabase/, priority: 30 },
            { name: 'motion', test: /node_modules[\\/](motion|motion-dom|motion-utils)[\\/]/, priority: 20 },
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
  // Escucha en IPv4 e IPv6: sin esto, Vite solo atiende [::1] y el navegador puede no llegar a localhost.
  server: { host: true, port: 5173, strictPort: true },
})
