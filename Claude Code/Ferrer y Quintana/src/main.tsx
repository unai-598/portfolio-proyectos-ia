import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import './styles/global.css'
import './styles/layout.css'
import './styles/categoria.css'
import './styles/producto.css'
import './styles/paginas.css'
import './styles/premium.css'
import './styles/historia.css'
import './styles/pagos.css'
import './styles/ofertas.css'
import './styles/zoom.css'
import './styles/detalles.css'
import './styles/testimonios.css'
import './styles/recomendaciones.css'
import './styles/idioma.css'
import './styles/resenas.css'
import './styles/chat.css'
import App from './App.tsx'
import { IdiomaProvider } from './i18n/IdiomaContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <IdiomaProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </IdiomaProvider>
  </StrictMode>,
)
