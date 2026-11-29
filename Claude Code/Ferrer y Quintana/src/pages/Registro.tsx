import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Campo from '../components/Campo'
import { supabase } from '../lib/supabase'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'
import type { Diccionario } from '../i18n/es'

interface V {
  nombre: string; apellidos: string; email: string; password: string; telefono: string
  calle: string; codigo_postal: string; ciudad: string; provincia: string
  privacidad: boolean; newsletter: boolean
}
const VACIO: V = { nombre: '', apellidos: '', email: '', password: '', telefono: '', calle: '', codigo_postal: '', ciudad: '', provincia: '', privacidad: false, newsletter: false }
type E = Partial<Record<keyof V, string>>

function validar(v: V, t: Diccionario): E {
  const e: E = {}
  const m = t.validacion
  if (!v.nombre.trim()) e.nombre = m.nombre
  if (!v.apellidos.trim()) e.apellidos = m.apellidos
  if (!v.email.trim()) e.email = t.registro.errEmail
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = m.emailRevisar
  if (v.password.length < 8) e.password = t.registro.errPassword
  if (v.telefono.trim() && !/^(\+34\s?)?[6789]\d{2}\s?\d{3}\s?\d{3}$/.test(v.telefono.trim())) e.telefono = m.telefono
  if (!v.calle.trim()) e.calle = m.calle
  if (!/^\d{5}$/.test(v.codigo_postal.trim())) e.codigo_postal = m.cp
  if (!v.ciudad.trim()) e.ciudad = m.ciudad
  if (!v.provincia.trim()) e.provincia = m.provincia
  if (!v.privacidad) e.privacidad = t.registro.errPrivacidad
  return e
}
const ORDEN: (keyof V)[] = ['nombre', 'apellidos', 'email', 'password', 'telefono', 'calle', 'codigo_postal', 'ciudad', 'provincia', 'privacidad']

export default function Registro() {
  const { t } = useIdioma()
  const r = t.registro
  const [v, setV] = useState<V>(VACIO)
  const [tocados, setTocados] = useState<Set<string>>(new Set())
  const [intentado, setIntentado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [errorGlobal, setErrorGlobal] = useState('')
  const [hecho, setHecho] = useState('')

  useTitulo(t.titulos.registro)

  const errores = validar(v, t)
  const ver = (k: keyof V) => (intentado || tocados.has(k) ? errores[k] : undefined)
  const poner = <K extends keyof V>(k: K, x: V[K]) => setV((p) => ({ ...p, [k]: x }))
  const a = (k: keyof V) => ({
    id: `r-${k}`, 'aria-invalid': !!ver(k) || undefined,
    'aria-describedby': ver(k) ? `r-${k}-error` : k === 'password' ? 'r-password-ayuda' : undefined,
    onBlur: () => setTocados((p) => new Set(p).add(k)),
  })

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault()
    setIntentado(true); setErrorGlobal('')
    const primero = ORDEN.find((k) => errores[k])
    if (primero) { document.getElementById(`r-${primero}`)?.focus(); return }
    if (!supabase) { setErrorGlobal(t.comun.avisoConfig); return }
    setEnviando(true)
    // La fila de `clientes` se crea en el servidor, en la misma transacción que la cuenta.
    // Si falta algún dato obligatorio, el alta completa se deshace.
    const { error } = await supabase.auth.signUp({
      email: v.email.trim(),
      password: v.password,
      options: {
        emailRedirectTo: `${window.location.origin}/acceso`,
        data: {
          nombre: v.nombre.trim(), apellidos: v.apellidos.trim(), telefono: v.telefono.trim(),
          calle: v.calle.trim(), codigo_postal: v.codigo_postal.trim(), ciudad: v.ciudad.trim(), provincia: v.provincia.trim(),
          privacidad: v.privacidad, acepta_newsletter: v.newsletter,
        },
      },
    })
    setEnviando(false)
    if (error) {
      if (import.meta.env.DEV) console.error('signUp falló:', error.status, error.code, error.message)
      setErrorGlobal(/already|registered/i.test(error.message)
        ? r.errExiste
        : error.status === 429 || /rate.?limit/i.test(error.code ?? error.message)
          ? r.errLimite
          : r.errGenerico)
      return
    }
    setHecho(v.email.trim())
    setV(VACIO); setTocados(new Set()); setIntentado(false)
  }

  if (hecho) {
    return (
      <div className="pagina contenedor">
        <h1>{r.revise}</h1>
        <p role="status">{r.enviado(hecho)}</p>
        <p><Link to="/acceso" className="boton">{r.iniciar}</Link></p>
      </div>
    )
  }

  return (
    <div className="pagina contenedor formulario-estrecho">
      <h1>{r.titulo}</h1>
      <p>{r.intro}<Link to="/acceso">{r.yaTiene}</Link>.</p>
      <form onSubmit={enviar} noValidate className="formulario" aria-label={r.titulo}>
        <div className="fila-2">
          <Campo id="r-nombre" obligatorio etiqueta={t.campos.nombre} error={ver('nombre')}><input placeholder={r.phNombre} type="text" autoComplete="given-name" value={v.nombre} onChange={(e) => poner('nombre', e.target.value)} {...a('nombre')} /></Campo>
          <Campo id="r-apellidos" obligatorio etiqueta={t.campos.apellidos} error={ver('apellidos')}><input placeholder={r.phApellidos} type="text" autoComplete="family-name" value={v.apellidos} onChange={(e) => poner('apellidos', e.target.value)} {...a('apellidos')} /></Campo>
        </div>
        <Campo id="r-email" obligatorio etiqueta={t.campos.email} error={ver('email')}><input placeholder={r.phEmail} type="email" autoComplete="email" value={v.email} onChange={(e) => poner('email', e.target.value)} {...a('email')} /></Campo>
        <Campo id="r-password" obligatorio etiqueta={t.campos.contrasena} error={ver('password')} ayuda={r.ayudaPassword}><input placeholder={r.phPassword} type="password" autoComplete="new-password" value={v.password} onChange={(e) => poner('password', e.target.value)} {...a('password')} /></Campo>
        <Campo id="r-telefono" etiqueta={t.campos.telefonoOpc} error={ver('telefono')}><input placeholder={r.phTelefono} type="tel" autoComplete="tel" value={v.telefono} onChange={(e) => poner('telefono', e.target.value)} {...a('telefono')} /></Campo>
        <fieldset className="selector" aria-label={r.direccion}>
          <div className="formulario">
            <Campo id="r-calle" obligatorio etiqueta={t.campos.calle} error={ver('calle')}><input placeholder={r.phCalle} type="text" autoComplete="street-address" value={v.calle} onChange={(e) => poner('calle', e.target.value)} {...a('calle')} /></Campo>
            <div className="fila-2">
              <Campo id="r-codigo_postal" obligatorio etiqueta={t.campos.cp} error={ver('codigo_postal')}><input placeholder={r.phCp} type="text" inputMode="numeric" maxLength={5} autoComplete="postal-code" value={v.codigo_postal} onChange={(e) => poner('codigo_postal', e.target.value)} {...a('codigo_postal')} /></Campo>
              <Campo id="r-ciudad" obligatorio etiqueta={t.campos.ciudad} error={ver('ciudad')}><input placeholder={r.phCiudad} type="text" autoComplete="address-level2" value={v.ciudad} onChange={(e) => poner('ciudad', e.target.value)} {...a('ciudad')} /></Campo>
            </div>
            <Campo id="r-provincia" obligatorio etiqueta={t.campos.provincia} error={ver('provincia')}><input placeholder={r.phProvincia} type="text" autoComplete="address-level1" value={v.provincia} onChange={(e) => poner('provincia', e.target.value)} {...a('provincia')} /></Campo>
          </div>
        </fieldset>
        <div className={`campo${ver('privacidad') ? ' campo--error' : ''}`}>
          <label className="opcion">
            <input type="checkbox" checked={v.privacidad} onChange={(e) => poner('privacidad', e.target.checked)} {...a('privacidad')} />
            <span>{r.leiA}<Link to="/legal#privacidad">{r.leiEnlace}</Link>{r.leiB}<span className="campo__obligatorio">{t.campos.obligatorio}</span></span>
          </label>
          {ver('privacidad') && <p className="error-campo" id="r-privacidad-error">{ver('privacidad')}</p>}
        </div>
        <label className="opcion"><input type="checkbox" checked={v.newsletter} onChange={(e) => poner('newsletter', e.target.checked)} /> {r.novedades}</label>
        {errorGlobal && <p className="error-campo" role="alert">{errorGlobal}</p>}
        <button type="submit" className="boton" disabled={enviando} aria-busy={enviando}>{enviando ? r.creando : r.titulo}</button>
      </form>
    </div>
  )
}
