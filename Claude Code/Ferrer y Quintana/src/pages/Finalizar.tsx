import { precioEfectivo } from '../data/ofertas'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import Campo from '../components/Campo'
import RecomendacionesCheckout from '../components/RecomendacionesCheckout'
import { useAuth } from '../auth/AuthContext'
import { useCesta } from '../cart/CartContext'
import { supabase, supabaseConfigurado } from '../lib/supabase'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

export default function Finalizar() {
  const { t, datos, euros2, idioma } = useIdioma()
  const f = t.finalizar
  const { cargando, session, cliente } = useAuth()
  const cesta = useCesta()
  const { vaciar } = cesta
  const [params] = useSearchParams()
  const sessionId = params.get('pago') === 'ok' ? params.get('session_id') : null
  const cancelado = params.get('pago') === 'cancelado'
  const [pagoLento, setPagoLento] = useState(false)
  const [envio, setEnvio] = useState({ nombre: '', direccion: '', cp: '', ciudad: '', provincia: '' })
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [enviando, setEnviando] = useState(false)
  const [errorGlobal, setErrorGlobal] = useState('')
  const [pedido, setPedido] = useState<{ referencia: string; total: number } | null>(null)

  useTitulo(t.titulos.finalizar)
  useEffect(() => {
    if (!cliente) return
    setEnvio({
      nombre: `${cliente.nombre} ${cliente.apellidos}`, direccion: cliente.calle ?? '',
      cp: cliente.codigo_postal ?? '', ciudad: cliente.ciudad ?? '', provincia: cliente.provincia ?? '',
    })
  }, [cliente])

  // Vuelta desde Stripe: el pedido lo crea el webhook, no esta página. Aquí solo esperamos a verlo
  // (hasta 30 s) y lo mostramos; la cesta se vacía cuando el pedido ya existe.
  useEffect(() => {
    if (!sessionId || !session || !supabase) return
    let activo = true
    let temporizador: ReturnType<typeof setTimeout>
    const inicio = Date.now()
    const consultar = async () => {
      const { data } = await supabase!.from('compras').select('referencia, total_eur').eq('stripe_session_id', sessionId).maybeSingle()
      if (!activo) return
      if (data) {
        vaciar()
        setPedido({ referencia: data.referencia, total: Number(data.total_eur) })
        return
      }
      if (Date.now() - inicio > 30_000) { setPagoLento(true); return }
      temporizador = setTimeout(consultar, 2000)
    }
    temporizador = setTimeout(consultar, 500)
    return () => { activo = false; clearTimeout(temporizador) }
  }, [sessionId, session, vaciar])

  if (pedido) {
    return (
      <div className="pagina contenedor">
        <h1>{f.gracias}</h1>
        <p role="status">{f.confirmadoA}<strong>{pedido.referencia}</strong>{f.confirmadoB(euros2(pedido.total))}</p>
        <p>{f.demo}</p>
        <p style={{ marginTop: 24 }}><Link to="/cuenta" className="boton">{f.verPedidos}</Link></p>
      </div>
    )
  }
  if (!supabaseConfigurado) return <div className="pagina contenedor"><h1>{t.titulos.finalizar}</h1><p>{t.comun.avisoConfig}</p></div>
  if (cargando) return <div className="pagina contenedor"><p role="status">{t.comun.unMomento}</p></div>
  if (!session) return <Navigate to="/acceso" state={{ from: '/finalizar' }} replace />
  if (sessionId) {
    return (
      <div className="pagina contenedor">
        <h1>{t.titulos.finalizar}</h1>
        <p role="status">{pagoLento ? f.pagoLento : f.confirmandoPago}</p>
        {pagoLento && <p style={{ marginTop: 24 }}><Link to="/cuenta" className="boton">{f.verPedidos}</Link></p>}
      </div>
    )
  }
  if (cesta.lineas.length === 0) {
    return (
      <div className="pagina contenedor">
        <h1>{t.titulos.finalizar}</h1>
        <p>{f.vacia}</p>
        <p><Link to="/" className="boton">{t.comun.verNovedades}</Link></p>
      </div>
    )
  }

  const poner = (k: keyof typeof envio, x: string) => setEnvio((p) => ({ ...p, [k]: x }))
  const confirmar = async (ev: FormEvent) => {
    ev.preventDefault()
    setErrorGlobal('')
    const e: Record<string, string> = {}
    if (!envio.nombre.trim()) e.nombre = f.errNombre
    if (!envio.direccion.trim()) e.direccion = t.validacion.calle
    if (!/^\d{5}$/.test(envio.cp.trim())) e.cp = t.validacion.cp
    if (!envio.ciudad.trim()) e.ciudad = t.validacion.ciudad
    if (!envio.provincia.trim()) e.provincia = t.validacion.provincia
    setErrores(e)
    const primero = Object.keys(e)[0]
    if (primero) { document.getElementById(`f-${primero}`)?.focus(); return }
    setEnviando(true)
    // El servidor calcula los precios y crea la sesión de Stripe; aquí no se envía ningún importe.
    const { data, error } = await supabase!.functions.invoke('crear-checkout', {
      body: {
        idioma,
        envio: {
          nombre: envio.nombre.trim(), direccion: envio.direccion.trim(), cp: envio.cp.trim(),
          ciudad: envio.ciudad.trim(), provincia: envio.provincia.trim(),
        },
        lineas: cesta.lineas.map((l) => ({ producto_id: l.producto.id, talla: l.talla, color: l.color, cantidad: l.cantidad })),
      },
    })
    if (error || !data?.url) { setEnviando(false); setErrorGlobal(f.errPedido); return }
    window.location.href = data.url // la cesta se vacía al volver, cuando el webhook ha creado el pedido
  }

  const campo = (k: keyof typeof envio, etiqueta: string, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <Campo id={`f-${k}`} etiqueta={etiqueta} error={errores[k]}>
      <input id={`f-${k}`} type="text" value={envio[k]} onChange={(e) => poner(k, e.target.value)} aria-invalid={!!errores[k] || undefined} aria-describedby={errores[k] ? `f-${k}-error` : undefined} {...extra} />
    </Campo>
  )

  return (
    <div className="pagina contenedor finalizar">
      <h1>{t.titulos.finalizar}</h1>
      <div className="contacto">
        <form id="form-finalizar" onSubmit={confirmar} noValidate className="formulario" aria-label={f.envioT}>
          <h2>{f.envioT}</h2>
          <p>{f.rellenados}</p>
          {campo('nombre', f.nombre, { autoComplete: 'name' })}
          {campo('direccion', t.campos.calle, { autoComplete: 'street-address' })}
          <div className="fila-2">{campo('cp', t.campos.cp, { inputMode: 'numeric', maxLength: 5, autoComplete: 'postal-code' })}{campo('ciudad', t.campos.ciudad, { autoComplete: 'address-level2' })}</div>
          {campo('provincia', t.campos.provincia, { autoComplete: 'address-level1' })}
        </form>

        <aside aria-label={f.resumenAria} className="resumen">
          <h2>{f.suPedido}</h2>
          <ul>
            {cesta.lineas.map((l) => (
              <li key={l.clave}>
                <span>{f.linea(l.cantidad, datos.nombre(l.producto), l.talla !== 'Única' ? datos.talla(l.talla) : null, datos.color(l.color))}</span>
                <span>{euros2(l.cantidad * precioEfectivo(l.producto))}</span>
              </li>
            ))}
          </ul>
          <dl className="cesta__totales">
            <div><dt>{t.cesta.subtotal}</dt><dd>{euros2(cesta.subtotal)}</dd></div>
            <div><dt>{t.cesta.envio}</dt><dd>{cesta.envio === 0 ? t.comun.gratuito : euros2(cesta.envio)}</dd></div>
            <div className="cesta__total"><dt>{t.cesta.total}</dt><dd>{euros2(cesta.total)}</dd></div>
          </dl>
        </aside>
      </div>

      <RecomendacionesCheckout />

      <div className="finalizar__fin">
        {cancelado && <p role="status">{f.pagoCancelado}</p>}
        {errorGlobal && <p className="error-campo" role="alert">{errorGlobal}</p>}
        {import.meta.env.VITE_STRIPE_MODO_PRUEBAS === 'true' && <p>{f.pruebas}</p>}
        <button type="submit" form="form-finalizar" className="boton" disabled={enviando} aria-busy={enviando}>{enviando ? f.registrando : f.confirmar}</button>
      </div>
    </div>
  )
}
