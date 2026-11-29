import { useRef, useState } from 'react'
import Marcador from './Marcador'
import { useCesta, UMBRAL_ENVIO_GRATIS } from '../cart/CartContext'
import { useIdioma } from '../i18n/IdiomaContext'
import { recomendar, type Recomendacion } from '../lib/recomendaciones'
import { ofertaDe, precioEfectivo } from '../data/ofertas'

interface Eleccion { talla: string; color: string }

/**
 * "Antes de confirmar": 3-4 recomendaciones sin nada marcado de antemano. La lista se fija al
 * montar (no se reordena al añadir) y se apoya en el contexto de cesta existente; no guarda
 * estado del formulario, así que añadir aquí no borra los datos escritos.
 */
export default function RecomendacionesCheckout() {
  const { t, datos, euros2 } = useIdioma()
  const r = t.recomendaciones
  const cesta = useCesta()
  const [lista] = useState<Recomendacion[]>(() => recomendar(cesta.lineas.map((l) => l.producto), cesta.subtotal, UMBRAL_ENVIO_GRATIS))
  const [elegido, setElegido] = useState<Record<string, Eleccion>>({})
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [anadidos, setAnadidos] = useState<Record<string, string>>({})
  const [aviso, setAviso] = useState('')
  const refs = useRef<Record<string, HTMLSelectElement | null>>({})

  if (lista.length === 0 || cesta.lineas.length === 0) return null

  const faltante = Math.max(0, UMBRAL_ENVIO_GRATIS - cesta.subtotal)
  const pct = Math.min(100, Math.round((cesta.subtotal / UMBRAL_ENVIO_GRATIS) * 100))

  const poner = (id: string, k: keyof Eleccion, v: string) => {
    setElegido((p) => ({ ...p, [id]: { ...(p[id] ?? { talla: '', color: '' }), [k]: v } }))
    setErrores((p) => ({ ...p, [id]: '' }))
  }

  const anadir = ({ producto: p }: Recomendacion) => {
    const nombre = datos.nombre(p)
    const unica = p.tallas.length === 1
    const e = elegido[p.id] ?? { talla: '', color: '' }
    const talla = unica ? p.tallas[0].talla : e.talla
    const color = p.colores.length === 1 ? p.colores[0].nombre : e.color
    if (!talla) { setErrores((x) => ({ ...x, [p.id]: r.errTalla(nombre) })); refs.current[`${p.id}-talla`]?.focus(); return }
    if (!color) { setErrores((x) => ({ ...x, [p.id]: r.errColor(nombre) })); refs.current[`${p.id}-color`]?.focus(); return }
    cesta.anadir({ productoId: p.id, talla, color })
    setAnadidos((x) => ({ ...x, [p.id]: `${p.id}|${talla}|${color}` }))
    setAviso(r.avisoAnadido(nombre))
  }
  const quitar = (p: Recomendacion['producto']) => {
    const clave = anadidos[p.id]
    if (clave) cesta.quitar(clave)
    setAnadidos((x) => { const n = { ...x }; delete n[p.id]; return n })
    setAviso(r.avisoQuitado(datos.nombre(p)))
  }

  return (
    <section className="reco" aria-labelledby="reco-titulo">
      <div className="reco__cab">
        <h2 id="reco-titulo">{r.titulo}</h2>
        <p className="reco__lead">{r.lead}</p>
        <div className={`reco__envio${faltante === 0 ? ' reco__envio--ok' : ''}`}>
          <p>{faltante === 0 ? r.conseguido : r.faltan(euros2(faltante))}</p>
          <div className="reco__barra" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
        </div>
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{aviso}</p>
      </div>
      <ul className="reco__lista" aria-label={r.aria}>
        {lista.map((rec) => {
          const p = rec.producto
          const nombre = datos.nombre(p)
          const oferta = ofertaDe(p.id)
          const hecho = anadidos[p.id] !== undefined
          const unica = p.tallas.length === 1
          const e = elegido[p.id] ?? { talla: '', color: '' }
          const ayuda = rec.ayudaEnvio && faltante > 0
          return (
            <li key={p.id} className={`reco__tarjeta${hecho ? ' reco__tarjeta--hecho' : ''}`}>
              <div className="reco__foto">
                <Marcador color={p.colores[0].hex} etiqueta={nombre} src={p.image} />
                <span className="reco__etiqueta">{rec.motivo === 'superior' ? r.superior : r.combina}</span>
              </div>
              <h3 className="reco__nombre">{nombre}</h3>
              {oferta ? (
                <p className="reco__precio">
                  <span className="sr-only">{r.rebajado}</span><strong>{euros2(precioEfectivo(p))}</strong>
                  <span className="sr-only">{r.original}</span><s>{euros2(p.precio)}</s>
                </p>
              ) : <p className="reco__precio"><strong>{euros2(p.precio)}</strong></p>}
              {ayuda && <p className="reco__ayuda">{r.ayudaEnvio}</p>}
              {!hecho && (
                <>
                  <div className="reco__selectores">
                    {!unica && (
                      <label>
                        <span>{r.talla}</span>
                        <select ref={(el) => { refs.current[`${p.id}-talla`] = el }} value={e.talla} onChange={(ev) => poner(p.id, 'talla', ev.target.value)}>
                          <option value="">{r.elija}</option>
                          {p.tallas.map((x) => <option key={x.talla} value={x.talla} disabled={!x.disponible}>{datos.talla(x.talla)}{x.disponible ? '' : r.agotadaSufijo}</option>)}
                        </select>
                      </label>
                    )}
                    {p.colores.length > 1 && (
                      <label>
                        <span>{r.color}</span>
                        <select ref={(el) => { refs.current[`${p.id}-color`] = el }} value={e.color} onChange={(ev) => poner(p.id, 'color', ev.target.value)}>
                          <option value="">{r.elija}</option>
                          {p.colores.map((c) => <option key={c.nombre} value={c.nombre}>{datos.color(c.nombre)}</option>)}
                        </select>
                      </label>
                    )}
                  </div>
                  {errores[p.id] && <p className="reco__error" role="alert">{errores[p.id]}</p>}
                  <button type="button" className="reco__boton" onClick={() => anadir(rec)}>{r.anadir}</button>
                </>
              )}
              {hecho && (
                <div className="reco__hecho">
                  <span className="reco__ok"><span aria-hidden="true">✓ </span>{r.anadido}</span>
                  <button type="button" className="reco__quitar" onClick={() => quitar(p)}>{r.quitar}<span className="sr-only"> {nombre}</span></button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
