import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { useIdioma } from '../i18n/IdiomaContext'
import { useVueltaAtras } from '../hooks/useVueltaAtras'

const FRANJAS = 24

export default function Hero() {
  const { t } = useIdioma()
  const reducirSistema = useReducedMotion()
  // Al volver atrás con la flecha del navegador, el hero aparece ya montado, sin la secuencia de entrada.
  const atras = useVueltaAtras()
  const reducir = reducirSistema || atras

  return (
    <section className="hero on-dark" aria-labelledby="hero-titulo">
      <div className="hero__fondo" aria-hidden="true" />
      <div className="hero__velo" aria-hidden="true" />
      {!reducir && (
        <div className="hero__barrido" aria-hidden="true">
          {Array.from({ length: FRANJAS }, (_, i) => (
            <motion.span
              key={i}
              initial={{ scaleY: 1 }}
              animate={{ scaleY: 0 }}
              style={{ originY: 0 }}
              transition={{ duration: 0.9, delay: 0.1 + (i % 12) * 0.045, ease: [0.76, 0, 0.24, 1] }}
            />
          ))}
        </div>
      )}
      <motion.div
        className="hero__imagen"
        initial={reducir ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      >
        <img src="/img/hero.webp" alt="" loading="eager" />
      </motion.div>
      <div className="contenedor hero__contenido">
        <motion.p
          className="hero__eyebrow"
          initial={reducir ? false : { opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="hero__eyebrow-linea" aria-hidden="true" />
          {t.hero.eyebrow}
        </motion.p>
        <motion.h1
          id="hero-titulo"
          initial={reducir ? false : { clipPath: 'inset(0 0 100% 0)', y: 30 }}
          animate={{ clipPath: 'inset(0 0 0% 0)', y: 0 }}
          transition={{ duration: 0.9, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          {t.hero.titulo}
        </motion.h1>
        <motion.div
          initial={reducir ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.5 }}
        >
          <p className="hero__sub">
            {t.hero.sub}
          </p>
          <ul className="hero__puntos">
            {t.hero.puntos.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <div className="hero__botones">
            <a className="boton boton--principal-claro" href="#novedades">{t.hero.descubrir}</a>
            <Link className="boton boton--claro" to="/tiendas">{t.hero.visitar}</Link>
          </div>
          <p className="hero__micro">{t.hero.micro}</p>
        </motion.div>
      </div>
      <div className="hero__tira">
        <ul className="contenedor">
          {t.hero.tira.map(([a, b]) => <li key={a}><strong>{a}</strong>{b}</li>)}
        </ul>
      </div>
    </section>
  )
}
