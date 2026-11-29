import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import Marcador from '../components/Marcador'
import TarjetaProducto from '../components/TarjetaProducto'
import TestimoniosSlider from '../components/TestimoniosSlider'
import { productos, productoPorId } from '../data/products'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

type Pestana = 'hombre' | 'mujer' | 'accesorios'

const RUTAS: Record<Pestana, string> = { hombre: '/hombre', mujer: '/mujer', accesorios: '/categoria/accesorios' }
const PESTANAS: Pestana[] = ['hombre', 'mujer', 'accesorios']


function Colecciones() {
  const { t } = useIdioma()
  const items = [
    { to: '/hombre', titulo: t.layout.hombre, frase: t.home.hombreFrase, color: 'var(--color-marino)', src: '/img/products/americana-cruzada-marino.webp' },
    { to: '/mujer', titulo: t.layout.mujer, frase: t.home.mujerFrase, color: 'var(--color-verde)', src: '/img/products/polo-rayas-mujer.webp' },
    { to: '/categoria/accesorios', titulo: t.layout.accesorios, frase: t.home.accesoriosFrase, color: 'var(--color-camel)', src: '/img/products/panuelo-seda-bolsillo.webp' },
  ]
  return (
    <section className="seccion contenedor" aria-labelledby="colecciones-t">
      <h2 id="colecciones-t">{t.home.coleccionesT}</h2>
      <p className="seccion__intro">{t.home.coleccionesIntro}</p>
      <div className="colecciones" data-revela>
        {items.map((c) => (
          <Link key={c.titulo} to={c.to} className="coleccion">
            <Marcador color={c.color} src={c.src} etiqueta={c.titulo} />
            <h3>{c.titulo}</h3>
            <p>{c.frase}</p>
            <span>{t.comun.verColeccion}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function Valores() {
  const { t } = useIdioma()
  const v = t.home.valores
  return (
    <section className="valores on-dark" aria-label={t.home.valoresAria}>
      <div className="contenedor valores__grid">
        <ul className="valores__lista">{v.map(([t, d]) => (
          <li key={t}>
            <h3>{t}</h3>
            <p>{d}</p>
          </li>
        ))}</ul>
        <figure className="valores__foto">
          <img src="/img/historia/patrones.webp" alt={t.home.valoresFotoAlt} width="1500" height="1000" loading="lazy" />
        </figure>
      </div>
    </section>
  )
}

function Editorial() {
  const { t, datos } = useIdioma()
  const traje = productoPorId('traje-principe-gales')
  return (
    <section className="seccion contenedor editorial" aria-labelledby="editorial-t">
      <div>
        <h2 id="editorial-t">{t.home.editorialT}</h2>
        <p>{t.home.editorialP}</p>
        <Link to="/categoria/trajes-americanas" className="boton">{t.comun.verColeccion}</Link>
      </div>
      <Marcador color="var(--color-marino)" src="/img/products/traje-principe-gales.webp" etiqueta={traje ? datos.nombre(traje) : undefined} />
    </section>
  )
}

function Novedades() {
  const { t } = useIdioma()
  const lista = productos
    .filter((p) => p.novedad)
    .slice(0, 4)
  return (
    <section id="novedades" className="seccion contenedor" aria-labelledby="novedades-t">
      <h2 id="novedades-t">{t.home.novedadesT}</h2>
      <nav className="tabs" aria-label={t.home.novedadesTabs}>
        {PESTANAS.map((id) => (
          <Link key={id} to={RUTAS[id]}>
            {t.layout[id]}
          </Link>
        ))}
      </nav>
      <div>
        {lista.length === 0 ? (
          <p>{t.home.sinNovedades}</p>
        ) : (
          <div className="rejilla-productos" data-revela>
            {lista.map((p) => (
              <TarjetaProducto key={p.id} p={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function Calidad() {
  const { t } = useIdioma()
  return (
    <section className="seccion calidad on-dark" aria-labelledby="calidad-t">
      <div className="contenedor">
        <div className="calidad__grid">
          <div className="calidad__texto">
            <h2 id="calidad-t">{t.home.calidadT}</h2>
            <p>{t.home.calidadP}</p>
            <dl className="calidad__cifras">
              {t.home.calidadCifras.map((c) => (
                <div key={c.n}>
                  <dt>{c.n}</dt>
                  <dd>{c.l}</dd>
                </div>
              ))}
            </dl>
            <Link to="/historia" className="boton boton--claro">{t.home.calidadEnlace}</Link>
          </div>
          <figure className="calidad__foto">
            <img src="/img/historia/taller-hoy.webp" alt={t.home.calidadFotoAlt} width="1500" height="1000" loading="lazy" />
            <img className="calidad__sello" src="/brand/sello-1974.png" alt={t.home.selloAlt} width="400" height="400" loading="lazy" />
          </figure>
        </div>
      </div>
    </section>
  )
}

function Testimonios() {
  const { t: d } = useIdioma()
  return (
    <section className="seccion contenedor" aria-labelledby="testimonios-t">
      <h2 id="testimonios-t">{d.home.testimoniosT}</h2>
      <TestimoniosSlider />
      <p className="testimonios__nota">{d.home.testimoniosNota}</p>
    </section>
  )
}

function Newsletter() {
  const { t } = useIdioma()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [enviado, setEnviado] = useState(false)
  const enviar = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return setError(t.home.newsVacio)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError(t.validacion.emailRevisar)
    setError('')
    setEnviado(true)
  }
  useEffect(() => { if (enviado) setEmail('') }, [enviado])
  return (
    <section className="seccion newsletter" aria-labelledby="news-t">
      <div className="contenedor">
        <h2 id="news-t">{t.home.newsT}</h2>
        <form onSubmit={enviar} noValidate>
          <label className="sr-only" htmlFor="news-email">{t.campos.email}</label>
          <input id="news-email" type="email" value={email} placeholder={t.home.newsPlaceholder} autoComplete="email" aria-invalid={!!error} aria-describedby={error ? 'news-error' : undefined} onChange={(e) => { setEmail(e.target.value); setEnviado(false) }} />
          <button type="submit" className="boton">{t.home.newsBoton}</button>
          {error && <p id="news-error" className="error" role="alert">{error}</p>}
        </form>
        {enviado && <p className="ok" role="status">{t.home.newsOk}</p>}
      </div>
    </section>
  )
}

export default function Home() {
  const { t } = useIdioma()
  useTitulo(t.titulos.home, false)
  return (
    <>
      <Hero />
      <Colecciones />
      <Valores />
      <Editorial />
      <Novedades />
      <Calidad />
      <Testimonios />
      <Newsletter />
    </>
  )
}
