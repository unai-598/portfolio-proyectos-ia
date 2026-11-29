import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Campo from '../components/Campo'
import Marcador from '../components/Marcador'
import { productoPorId } from '../data/products'
import { useAuth } from '../auth/AuthContext'
import { supabase, supabaseConfigurado } from '../lib/supabase'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

interface LineaCompra {
  producto_id: string
  nombre_producto: string
  talla: string | null
  color: string | null
  cantidad: number
  precio_unitario_eur: number
}

interface Compra {
  id: string
  referencia: string
  estado: string
  created_at: string
  subtotal_eur: number
  gastos_envio_eur: number
  total_eur: number
  envio_nombre: string
  envio_direccion: string
  envio_codigo_postal: string
  envio_ciudad: string
  envio_provincia: string
  compra_lineas: LineaCompra[]
}

const COLUMNAS_COMPRA =
  'id, referencia, estado, created_at, subtotal_eur, gastos_envio_eur, total_eur, envio_nombre, envio_direccion, envio_codigo_postal, envio_ciudad, envio_provincia, ' +
  'compra_lineas(producto_id, nombre_producto, talla, color, cantidad, precio_unitario_eur)'

export default function Cuenta() {
  const { t, datos: dc, euros2, fecha } = useIdioma()
  const c = t.cuenta
  const { cargando, session, cliente, recargarCliente, cerrarSesion } = useAuth()
  const [datos, setDatos] = useState({ nombre: '', apellidos: '', email: '', telefono: '', calle: '', codigo_postal: '', ciudad: '', provincia: '' })
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [tocados, setTocados] = useState<Record<string, boolean>>({})
  const [msg, setMsg] = useState('')
  const [compras, setCompras] = useState<Compra[] | null>(null)
  const [confirmando, setConfirmando] = useState(false)
  const [errorBaja, setErrorBaja] = useState('')

  useTitulo(t.titulos.cuenta)
  useEffect(() => {
    if (!cliente) return
    setDatos({
      nombre: cliente.nombre, apellidos: cliente.apellidos, email: cliente.email, telefono: cliente.telefono ?? '',
      calle: cliente.calle ?? '', codigo_postal: cliente.codigo_postal ?? '', ciudad: cliente.ciudad ?? '', provincia: cliente.provincia ?? '',
    })
  }, [cliente])
  useEffect(() => {
    if (!supabase || !session) return
    supabase.from('compras').select(COLUMNAS_COMPRA)
      .order('created_at', { ascending: false })
      .then(({ data }) => setCompras((data as Compra[] | null) ?? []))
  }, [session])

  if (!supabaseConfigurado) return <div className="pagina contenedor"><h1>{t.titulos.cuenta}</h1><p>{t.comun.avisoConfig}</p></div>
  if (cargando) return <div className="pagina contenedor"><p role="status">{c.cargando}</p></div>
  if (!session) return <Navigate to="/acceso" state={{ from: '/cuenta' }} replace />

  const poner = (k: keyof typeof datos, x: string) => {
    setDatos((p) => ({ ...p, [k]: x }))
    setTocados((p) => ({ ...p, [k]: true }))
  }

  // Nombre, apellidos y email son obligatorios: con alguno vacío no se puede guardar.
  const faltaObligatorio = !datos.nombre.trim() || !datos.apellidos.trim() || !datos.email.trim()
  const emailActual = cliente?.email ?? session.user.email ?? ''
  const errorDe = (k: keyof typeof datos): string | undefined => {
    if (errores[k]) return errores[k]
    if (!tocados[k] || datos[k].trim()) return undefined
    if (k === 'nombre') return t.validacion.nombre
    if (k === 'apellidos') return t.validacion.apellidos
    if (k === 'email') return t.validacion.emailRevisar
    return undefined
  }

  const guardar = async (ev: FormEvent) => {
    ev.preventDefault()
    setMsg('')
    const e: Record<string, string> = {}
    if (!datos.nombre.trim()) e.nombre = t.validacion.nombre
    if (!datos.apellidos.trim()) e.apellidos = t.validacion.apellidos
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(datos.email.trim())) e.email = t.validacion.emailRevisar
    if (datos.telefono.trim() && !/^(\+34\s?)?[6789]\d{2}\s?\d{3}\s?\d{3}$/.test(datos.telefono.trim())) e.telefono = t.validacion.telefono
    if (datos.codigo_postal.trim() && !/^\d{5}$/.test(datos.codigo_postal.trim())) e.codigo_postal = t.validacion.cp
    setErrores(e)
    const primero = Object.keys(e)[0]
    if (primero) { document.getElementById(`u-${primero}`)?.focus(); return }
    const { error } = await supabase!.from('clientes').update({
      nombre: datos.nombre.trim(), apellidos: datos.apellidos.trim(), telefono: datos.telefono.trim() || null,
      calle: datos.calle.trim() || null, codigo_postal: datos.codigo_postal.trim() || null,
      ciudad: datos.ciudad.trim() || null, provincia: datos.provincia.trim() || null,
    }).eq('id', session.user.id)
    if (error) { setMsg(c.errGuardar); return }
    // El email vive en Supabase Auth: cambia solo cuando el usuario confirma el enlace que se le envía al nuevo correo.
    const nuevoEmail = datos.email.trim()
    let aviso = c.guardado
    if (nuevoEmail.toLowerCase() !== emailActual.toLowerCase()) {
      const { error: errEmail } = await supabase!.auth.updateUser({ email: nuevoEmail }, { emailRedirectTo: `${window.location.origin}/cuenta` })
      aviso = errEmail ? c.errEmail : c.emailPendiente(nuevoEmail)
    }
    await recargarCliente()
    setMsg(aviso)
  }

  const eliminar = async () => {
    setErrorBaja('')
    const { error } = await supabase!.rpc('eliminar_mi_cuenta')
    if (error) { setErrorBaja(c.errBaja); return }
    await cerrarSesion()
  }

  const campo = (k: keyof typeof datos, etiqueta: string, extra?: React.InputHTMLAttributes<HTMLInputElement>) => (
    <Campo id={`u-${k}`} etiqueta={etiqueta} error={errorDe(k)}>
      <input id={`u-${k}`} type="text" value={datos[k]} onChange={(e) => poner(k, e.target.value)} aria-invalid={!!errorDe(k) || undefined} aria-describedby={errorDe(k) ? `u-${k}-error` : undefined} {...extra} />
    </Campo>
  )

  return (
    <div className="pagina contenedor pagina-cuenta">
      <h1>{t.titulos.cuenta}</h1>

      <section aria-labelledby="datos-t">
        <h2 id="datos-t">{c.datosT}</h2>
        <form onSubmit={guardar} noValidate className="formulario formulario-estrecho" aria-label={c.datosT}>
          <div className="fila-2">{campo('nombre', t.campos.nombre, { autoComplete: 'given-name' })}{campo('apellidos', t.campos.apellidos, { autoComplete: 'family-name' })}</div>
          {campo('email', t.campos.email, { type: 'email', autoComplete: 'email' })}
          {campo('telefono', t.campos.telefonoOpc, { type: 'tel', autoComplete: 'tel' })}
          {campo('calle', t.campos.calle, { autoComplete: 'street-address' })}
          <div className="fila-2">{campo('codigo_postal', t.campos.cp, { inputMode: 'numeric', maxLength: 5, autoComplete: 'postal-code' })}{campo('ciudad', t.campos.ciudad, { autoComplete: 'address-level2' })}</div>
          {campo('provincia', t.campos.provincia, { autoComplete: 'address-level1' })}
          <button type="submit" className="boton" disabled={faltaObligatorio}>{c.guardar}</button>
          <p role="status" className="ficha__aviso">{msg}</p>
        </form>
      </section>

      <section aria-labelledby="compras-t">
        <h2 id="compras-t">{c.comprasT}</h2>
        {compras === null ? <p>{c.cargandoCompras}</p> : compras.length === 0 ? (
          <p>{c.sinCompras}<Link to="/">{c.descubra}</Link>.</p>
        ) : (
          <ul className="compras">
            {compras.map((compra) => {
              const unidades = compra.compra_lineas.reduce((a, l) => a + l.cantidad, 0)
              const envioGratis = Number(compra.gastos_envio_eur) === 0
              return (
                <li key={compra.id} className="compra">
                  <header className="compra__cabecera">
                    <div>
                      <p className="compra__ref">{c.pedido} <strong>{compra.referencia}</strong></p>
                      <p className="compra__meta">{c.realizadoEl(fecha(compra.created_at))} · {c.articulos(unidades)}</p>
                    </div>
                    <div className="compra__derecha">
                      <span className={`compra__estado compra__estado--${compra.estado}`}>{c.estados[compra.estado] ?? compra.estado}</span>
                      <p className="compra__total">{euros2(Number(compra.total_eur))}</p>
                    </div>
                  </header>

                  {/* nombre_producto, color y talla se guardan en el formato estable del pedido (español); aquí solo se traducen al mostrarse. */}
                  <ul className="compra__lineas">
                    {compra.compra_lineas.map((l, i) => {
                      const prod = productoPorId(l.producto_id)
                      const nombre = prod ? dc.nombre(prod) : l.nombre_producto
                      const hex = prod?.colores.find((x) => x.nombre === l.color)?.hex ?? prod?.colores[0]?.hex ?? '#E9DFCB'
                      const talla = l.talla && l.talla !== 'Única' ? dc.talla(l.talla) : null
                      return (
                        <li key={i} className="compra__linea">
                          <div className="compra__foto">
                            <Marcador color={hex} etiqueta={nombre} src={prod?.image} />
                          </div>
                          <div className="compra__info">
                            <p className="compra__nombre">
                              {prod ? <Link to={`/producto/${prod.id}`}>{nombre}</Link> : nombre}
                            </p>
                            <p className="compra__detalle">
                              {l.color && (
                                <span><span className="compra__muestra" style={{ background: hex }} aria-hidden="true" />{c.colorEtiqueta}: {dc.color(l.color)}</span>
                              )}
                              {talla && <span>{c.tallaEtiqueta}: {talla}</span>}
                              <span>{c.cantidad(l.cantidad)}</span>
                            </p>
                          </div>
                          <div className="compra__importe">
                            <p>{euros2(Number(l.precio_unitario_eur) * l.cantidad)}</p>
                            {l.cantidad > 1 && <p className="compra__unidad">{c.precioUnidad(euros2(Number(l.precio_unitario_eur)))}</p>}
                          </div>
                        </li>
                      )
                    })}
                  </ul>

                  <footer className="compra__pie">
                    <div>
                      <h3>{c.envioA}</h3>
                      <p>{compra.envio_nombre}<br />{compra.envio_direccion}<br />{compra.envio_codigo_postal} {compra.envio_ciudad}, {compra.envio_provincia}</p>
                    </div>
                    <dl className="compra__resumen">
                      <div><dt>{c.subtotal}</dt><dd>{euros2(Number(compra.subtotal_eur))}</dd></div>
                      <div><dt>{c.envio}</dt><dd>{envioGratis ? c.envioGratis : euros2(Number(compra.gastos_envio_eur))}</dd></div>
                      <div className="compra__resumen-total"><dt>{t.cesta.total}</dt><dd>{euros2(Number(compra.total_eur))}</dd></div>
                    </dl>
                  </footer>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="sesion-t">
        <h2 id="sesion-t">{c.sesionT}</h2>
        <div className="tienda__botones">
          <button type="button" className="boton boton--contorno" onClick={() => void cerrarSesion()}>{c.cerrarSesion}</button>
          {!confirmando && <button type="button" className="enlace-boton" onClick={() => setConfirmando(true)}>{c.eliminar}</button>}
        </div>
        {confirmando && (
          <div className="confirmacion" role="alertdialog" aria-labelledby="baja-t" style={{ marginTop: 20 }}>
            <h3 id="baja-t">{c.eliminarT}</h3>
            <p>{c.eliminarP}</p>
            {errorBaja && <p className="error-campo" role="alert">{errorBaja}</p>}
            <div className="tienda__botones">
              <button type="button" className="boton" onClick={() => void eliminar()}>{c.eliminarSi}</button>
              <button type="button" className="boton boton--contorno" onClick={() => setConfirmando(false)}>{c.cancelar}</button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
