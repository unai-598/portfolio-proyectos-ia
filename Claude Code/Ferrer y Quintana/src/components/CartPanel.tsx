import { precioEfectivo } from '../data/ofertas'
import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { GASTOS_ENVIO, UMBRAL_ENVIO_GRATIS, useCesta } from '../cart/CartContext'
import { useIdioma } from '../i18n/IdiomaContext'
import Marcador from './Marcador'

export default function CartPanel({ retorno }: { retorno: React.RefObject<HTMLElement | null> }) {
  const c = useCesta()
  const { t, datos, euros2 } = useIdioma()
  const reducir = useReducedMotion()
  const navigate = useNavigate()
  const panel = useRef<HTMLElement>(null)
  const sinRetornoFoco = useRef(false)

  useEffect(() => {
    if (!c.abierta) return
    const boton = retorno.current
    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const enfocables = () => Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select') ?? [])
    enfocables()[0]?.focus()
    const teclas = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return c.cerrar()
      if (e.key !== 'Tab') return
      const el = enfocables()
      if (!el.length) return
      const primero = el[0], ultimo = el[el.length - 1]
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus() }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus() }
    }
    window.addEventListener('keydown', teclas)
    return () => {
      window.removeEventListener('keydown', teclas)
      document.body.style.overflow = previo
      if (!sinRetornoFoco.current) boton?.focus()
      sinRetornoFoco.current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.abierta])

  const falta = UMBRAL_ENVIO_GRATIS - c.subtotal

  return (
    <AnimatePresence>
      {c.abierta && (
        <>
          <motion.div className="velo" onClick={c.cerrar} initial={reducir ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            ref={panel} className="cesta" role="dialog" aria-modal="true" aria-label={t.cesta.suCesta}
            initial={reducir ? false : { x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="cesta__cab">
              <h2>{t.cesta.suCesta}</h2>
              <button type="button" className="enlace-boton" onClick={c.cerrar}>{t.comun.cerrar}</button>
            </div>

            {c.lineas.length === 0 ? (
              <div className="cesta__vacia">
                <p>{t.cesta.vacia}</p>
                <Link to="/" className="boton" onClick={c.cerrar}>{t.comun.verNovedades}</Link>
              </div>
            ) : (
              <>
                <ul className="cesta__lista">
                  {c.lineas.map((l) => (
                    <li key={l.clave} className="cesta__linea">
                      <div className="cesta__img"><Marcador color={l.producto.colores.find((x) => x.nombre === l.color)?.hex ?? l.producto.colores[0].hex} etiqueta={datos.nombre(l.producto)} src={l.producto.image} /></div>
                      <div>
                        <Link to={`/producto/${l.producto.id}`} onClick={c.cerrar} className="cesta__nombre">{datos.nombre(l.producto)}</Link>
                        <p className="cesta__meta">{datos.color(l.color)}{l.talla !== 'Única' && `, ${t.cesta.talla(datos.talla(l.talla))}`}</p>
                        <div className="cantidad" role="group" aria-label={t.cesta.cantidadDe(datos.nombre(l.producto))}>
                          <button type="button" aria-label={t.cesta.quitarUna} onClick={() => c.cambiarCantidad(l.clave, l.cantidad - 1)}>−</button>
                          <span aria-live="polite">{l.cantidad}</span>
                          <button type="button" aria-label={t.cesta.anadirUna} disabled={l.cantidad >= 10} onClick={() => c.cambiarCantidad(l.clave, l.cantidad + 1)}>+</button>
                        </div>
                      </div>
                      <div className="cesta__precio">
                        <p>{euros2(precioEfectivo(l.producto) * l.cantidad)}</p>
                        <button type="button" className="enlace-boton" onClick={() => c.quitar(l.clave)} aria-label={t.cesta.quitarDe(datos.nombre(l.producto))}>{t.cesta.quitar}</button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="cesta__pie">
                  <p className="cesta__envio">
                    {falta > 0 ? t.cesta.falta(euros2(falta)) : t.cesta.envioGratis}
                  </p>
                  <dl className="cesta__totales">
                    <div><dt>{t.cesta.subtotal}</dt><dd>{euros2(c.subtotal)}</dd></div>
                    <div><dt>{t.cesta.envio}</dt><dd>{c.envio === 0 ? t.comun.gratuito : euros2(GASTOS_ENVIO)}</dd></div>
                    <div className="cesta__total"><dt>{t.cesta.total}</dt><dd>{euros2(c.total)}</dd></div>
                  </dl>
                  <button type="button" className="boton cesta__comprar" onClick={() => { sinRetornoFoco.current = true; c.cerrar(); navigate('/finalizar') }}>{t.cesta.finalizar}</button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
