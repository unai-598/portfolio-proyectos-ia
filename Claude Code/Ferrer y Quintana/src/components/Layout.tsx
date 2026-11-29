import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useCesta } from '../cart/CartContext'
import { useAuth } from '../auth/AuthContext'
import CartPanel from './CartPanel'
import CookieBanner from './CookieBanner'
import ChatWidget from './ChatWidget'
import { motion, useReducedMotion } from 'motion/react'
import { descripcionDe, ponerDescripcion } from '../lib/seo'
import { categorias } from '../data/products'
import { tiendas } from '../data/tiendas'
import { useIdioma } from '../i18n/IdiomaContext'
import SelectorIdioma from './SelectorIdioma'
import BuscadorCabecera from './BuscadorCabecera'
import { marcarNavegacion, useVueltaAtras } from '../hooks/useVueltaAtras'

// Posición de scroll por entrada del historial (location.key), para restaurarla al volver atrás.
const SCROLL_POR_CLAVE = new Map<string, number>()

const ENLACES = [
  ['/hombre', 'hombre'],
  ['/mujer', 'mujer'],
  ['/categoria/accesorios', 'accesorios'],
  ['/ofertas', 'ofertas'],
  ['/tiendas', 'tiendas'],
  ['/contacto', 'contacto'],
] as const

function Cabecera({ botonCesta }: { botonCesta: React.RefObject<HTMLButtonElement | null> }) {
  const cesta = useCesta()
  const { t } = useIdioma()
  const { session } = useAuth()
  const { pathname } = useLocation()
  const [compacta, setCompacta] = useState(false)
  const [menu, setMenu] = useState(false)
  const botonMenu = useRef<HTMLButtonElement>(null)
  const menuMovil = useRef<HTMLElement>(null)
  useEffect(() => {
    const f = () => setCompacta(window.scrollY > 40)
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  useEffect(() => { setMenu(false) }, [pathname])
  useEffect(() => {
    if (!menu) return
    // Al abrir, el foco entra en el menú; con Escape vuelve al botón que lo abrió.
    menuMovil.current?.querySelector<HTMLElement>('a')?.focus()
    const t = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); botonMenu.current?.focus() } }
    window.addEventListener('keydown', t)
    return () => window.removeEventListener('keydown', t)
  }, [menu])
  return (
    <>
      <div className="anuncio"><p>{t.layout.anuncio}</p></div>
      <header className={`cabecera${compacta ? ' cabecera--compacta' : ''}`}>
        <div className="contenedor cabecera__fila">
          <button ref={botonMenu} type="button" className="cabecera__menu" aria-expanded={menu} aria-controls="menu-movil" onClick={() => setMenu(!menu)}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              {menu ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
            <span className="sr-only">{menu ? t.layout.cerrarMenu : t.layout.abrirMenu}</span>
          </button>
          <Link to="/" className="marca">Ferrer &amp; Quintana</Link>
          <nav className="nav" aria-label={t.layout.principal}>
            {ENLACES.map(([to, k]) => <NavLink key={to} to={to}>{t.layout[k]}</NavLink>)}
          </nav>
          <div className="cabecera__acciones">
            <BuscadorCabecera />
            <Link to={session ? '/cuenta' : '/acceso'} className="cabecera__cuenta">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4.5 4-6 8-6s7 1.5 8 6" /></svg>
              <span>{session ? t.layout.miCuenta : t.layout.acceder}</span>
            </Link>
            <button ref={botonCesta} type="button" className="cabecera__cesta" onClick={cesta.abrir} aria-haspopup="dialog">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 016 0v2" /></svg>
              <span>{t.layout.cesta}</span>
              <span className={`cabecera__num${cesta.unidades ? ' hay' : ''}`} aria-label={t.layout.unidades(cesta.unidades)}>{cesta.unidades}</span>
            </button>
            <SelectorIdioma />
          </div>
        </div>
        {menu && (
          <nav ref={menuMovil} id="menu-movil" className="menu-movil" aria-label={t.layout.menuMovil}>
            {ENLACES.map(([to, k]) => <NavLink key={to} to={to}>{t.layout[k]}</NavLink>)}
            <div className="menu-movil__idioma">
              <span>{t.idioma.etiqueta}</span>
              <SelectorIdioma variante="menu" />
            </div>
          </nav>
        )}
      </header>
    </>
  )
}

function Pie() {
  const { t, datos } = useIdioma()
  return (
    <footer className="pie on-dark">
      <div className="pie__rayas rayas" aria-hidden="true" />
      <div className="contenedor pie__cuerpo">
        <div className="pie__marca">
          <div className="etiqueta-logo"><img src="/brand/logo-negativo.png" alt="Ferrer &amp; Quintana" width="900" height="600" loading="lazy" /></div>
          <p>{t.layout.lema}</p>
        </div>
        <div>
          <h3>{t.layout.comprar}</h3>
          <ul>{categorias.map((c) => <li key={c.slug}><Link to={`/categoria/${c.slug}`}>{datos.categoria(c.slug, c.nombre)}</Link></li>)}</ul>
        </div>
        <div>
          <h3>{t.layout.marcaT}</h3>
          <ul>
            <li><Link to="/tiendas">{t.layout.nuestrasTiendas}</Link></li>
            <li><Link to="/historia">{t.layout.historia}</Link></li>
            <li><Link to="/ofertas">{t.layout.ofertas}</Link></li>
            <li><Link to="/contacto">{t.layout.contacto}</Link></li>
          </ul>
        </div>
        <div>
          <h3>{t.layout.ayudaT}</h3>
          <ul>
            <li><Link to="/ayuda">{t.layout.envios}</Link></li>
            <li><Link to="/tallas">{t.layout.guiaTallas}</Link></li>
            <li><Link to="/preguntas-frecuentes">{t.layout.faq}</Link></li>
            <li><Link to="/pagos">{t.layout.pagos}</Link></li>
          </ul>
        </div>
        <div>
          <h3>{t.layout.legalT}</h3>
          <ul>
            <li><Link to="/legal#aviso">{t.layout.avisoLegal}</Link></li>
            <li><Link to="/legal#privacidad">{t.layout.privacidad}</Link></li>
            <li><Link to="/legal#cookies">{t.layout.cookies}</Link></li>
          </ul>
        </div>
        <div className="pie__tiendas">
          <h3>{t.layout.nuestrasTiendas}</h3>
          {tiendas.map((tienda) => (
            <address key={tienda.id}>
              <span>{tienda.direccion}</span>
              <span>{t.comun.horario}</span>
              <a href={tienda.telefonoHref}>{tienda.telefono}</a>
              <a href={`mailto:${tienda.email}`}>{tienda.email}</a>
            </address>
          ))}
        </div>
      </div>
      <div className="contenedor pie__legal">
        <p>{t.layout.copyright}</p>
        <p>{t.layout.redes}</p>
        <p>{t.layout.pagoSimulado}</p>
      </div>
    </footer>
  )
}

export default function Layout() {
  const { pathname, hash, key } = useLocation()
  const botonCesta = useRef<HTMLButtonElement>(null)
  const { abierta } = useCesta()
  const reducir = useReducedMotion()
  const { t, datos, idioma } = useIdioma()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { ponerDescripcion(descripcionDe(pathname, t, datos)) }, [pathname, idioma])
  const atras = useVueltaAtras()
  const claveRef = useRef(key)
  useEffect(() => {
    if (reducir || !('IntersectionObserver' in window)) return
    document.documentElement.classList.add('js-revela')
    // Las páginas se cargan con lazy: cuando cambia la ruta, el contenido puede no estar montado todavía
    // (solo el hueco de carga). Por eso se vigila el <main> y se procesan los [data-revela] según aparecen;
    // si no, se quedarían en opacity 0 y la página saldría en blanco.
    const io = atras ? null : new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('revelado'); io?.unobserve(e.target) } }), { rootMargin: '0px 0px -8% 0px' })
    const vistos = new WeakSet<Element>()
    const barrer = () => document.querySelectorAll<HTMLElement>('[data-revela]').forEach((el) => {
      if (vistos.has(el)) return
      vistos.add(el)
      // Al volver atrás la página ya se vio: todo aparece revelado, sin animación.
      if (io) io.observe(el); else el.classList.add('revelado')
    })
    barrer()
    const mo = new MutationObserver(barrer)
    const principal = document.getElementById('contenido-principal')
    if (principal) mo.observe(principal, { childList: true, subtree: true })
    return () => { io?.disconnect(); mo.disconnect() }
  }, [pathname, reducir, atras])
  // Revelado antes de pintar al volver atrás, para que no se vea el parpadeo.
  useLayoutEffect(() => {
    if (!atras) return
    document.querySelectorAll<HTMLElement>('[data-revela]').forEach((el) => el.classList.add('revelado'))
  }, [pathname, atras])
  useEffect(() => {
    // Desde la primera navegación, volver a la entrada inicial también cuenta como "atrás".
    if (key !== 'default') marcarNavegacion()
  }, [key])
  useEffect(() => {
    // Recordamos el scroll de cada entrada del historial para devolverla donde estaba.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    const guardar = () => { SCROLL_POR_CLAVE.set(claveRef.current, window.scrollY) }
    window.addEventListener('scroll', guardar, { passive: true })
    return () => window.removeEventListener('scroll', guardar)
  }, [])
  useLayoutEffect(() => {
    claveRef.current = key
    // Salto instantáneo (sin el scroll suave global) para que al abrir una página no se vea el desplazamiento.
    // El CSS global tiene scroll-behavior: smooth; se anula mientras dura el salto para que sea inmediato en cualquier navegador.
    const raiz = document.documentElement
    const previo = raiz.style.scrollBehavior
    raiz.style.scrollBehavior = 'auto'
    // Sin transición de la cabecera durante el salto: si no, el contenido se desliza al abrir una página.
    raiz.classList.add('sin-transicion-cabecera')
    const destino = hash ? document.getElementById(hash.slice(1)) : null
    const y = atras ? SCROLL_POR_CLAVE.get(key) ?? 0 : destino ? destino.getBoundingClientRect().top + window.scrollY : 0
    // La cabecera se compacta con el scroll (>40 px). Se deja ya en su estado final, antes de saltar,
    // para que el salto no se desvíe cuando cambie su altura.
    document.querySelector('.cabecera')?.classList.toggle('cabecera--compacta', y > 40)
    void raiz.scrollHeight
    window.scrollTo({ top: y, left: 0, behavior: 'instant' })
    // Chrome resuelve el comportamiento del scroll en el siguiente cálculo de estilos: se fuerza aquí, antes de restaurar el CSS,
    // o el salto se haría de forma suave.
    void raiz.scrollTop
    raiz.style.scrollBehavior = previo
    window.dispatchEvent(new Event('scroll'))
    requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.remove('sin-transicion-cabecera')))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return (
    <>
      <div inert={abierta}>
        <a href="#contenido-principal" className="skip-link sr-only">{t.comun.saltar}</a>
        <Cabecera botonCesta={botonCesta} />
        <main id="contenido-principal">
          <motion.div key={pathname} initial={reducir || atras || pathname.startsWith('/producto/') ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
            <Suspense fallback={<div className="carga-pagina" aria-busy="true" />}>
              <Outlet />
            </Suspense>
          </motion.div>
        </main>
        <Pie />
      </div>
      <CartPanel retorno={botonCesta} />
      <ChatWidget oculto={abierta} />
      <CookieBanner />
    </>
  )
}
