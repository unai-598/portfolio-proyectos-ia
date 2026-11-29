import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import { CartProvider } from './cart/CartContext'
import { AuthProvider } from './auth/AuthContext'

// Cada página se descarga al visitarla (el inicio va en el paquete principal).
const Categoria = lazy(() => import('./pages/Categoria'))
const Producto = lazy(() => import('./pages/Producto'))
const Tiendas = lazy(() => import('./pages/Tiendas'))
const Contacto = lazy(() => import('./pages/Contacto'))
const Ayuda = lazy(() => import('./pages/Ayuda'))
const Pagos = lazy(() => import('./pages/Pagos'))
const Tallas = lazy(() => import('./pages/Tallas'))
const PreguntasFrecuentes = lazy(() => import('./pages/PreguntasFrecuentes'))
const Legal = lazy(() => import('./pages/Legal'))
const NoEncontrada = lazy(() => import('./pages/NoEncontrada'))
const Historia = lazy(() => import('./pages/Historia'))
const Acceso = lazy(() => import('./pages/Acceso'))
const Restablecer = lazy(() => import('./pages/Restablecer'))
const Registro = lazy(() => import('./pages/Registro'))
const Cuenta = lazy(() => import('./pages/Cuenta'))
const Finalizar = lazy(() => import('./pages/Finalizar'))
const Ofertas = lazy(() => import('./pages/Ofertas'))
const Genero = lazy(() => import('./pages/Genero'))

export default function App() {
  return (
    <AuthProvider>
    <CartProvider>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="hombre" element={<Genero />} />
        <Route path="mujer" element={<Genero />} />
        <Route path="categoria/:slug" element={<Categoria />} />
        <Route path="producto/:id" element={<Producto />} />
        <Route path="tiendas" element={<Tiendas />} />
        <Route path="contacto" element={<Contacto />} />
        <Route path="ofertas" element={<Ofertas />} />
        <Route path="historia" element={<Historia />} />
        <Route path="ayuda" element={<Ayuda />} />
        <Route path="preguntas-frecuentes" element={<PreguntasFrecuentes />} />
        <Route path="tallas" element={<Tallas />} />
        <Route path="pagos" element={<Pagos />} />
        <Route path="legal" element={<Legal />} />
        <Route path="acceso" element={<Acceso />} />
        <Route path="restablecer" element={<Restablecer />} />
        <Route path="registro" element={<Registro />} />
        <Route path="cuenta" element={<Cuenta />} />
        <Route path="finalizar" element={<Finalizar />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
    </CartProvider>
    </AuthProvider>
  )
}
