import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Campo from '../components/Campo'
import { useAuth } from '../auth/AuthContext'
import { supabase } from '../lib/supabase'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

export default function Acceso() {
  const { t } = useIdioma()
  const a = t.acceso
  const { session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = (location.state as { from?: string } | null)?.from ?? '/cuenta'
  const [modo, setModo] = useState<'acceso' | 'recuperar'>('acceso')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errores, setErrores] = useState<{ email?: string; password?: string; global?: string }>({})
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)

  useTitulo(t.titulos.acceso)
  useEffect(() => { if (session) navigate(destino, { replace: true }) }, [session, destino, navigate])

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault()
    setAviso('')
    const e: typeof errores = {}
    if (!email.trim()) e.email = a.errEmail
    if (modo === 'acceso' && !password) e.password = a.errPassword
    setErrores(e)
    if (e.email) { document.getElementById('a-email')?.focus(); return }
    if (e.password) { document.getElementById('a-password')?.focus(); return }
    if (!supabase) { setErrores({ global: t.comun.avisoConfig }); return }
    setEnviando(true)
    if (modo === 'acceso') {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) {
        setErrores({ global: /confirm/i.test(error.message) ? a.errConfirmar : a.errCredenciales })
      }
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/restablecer` })
      if (error) setErrores({ global: a.errEnlace })
      else setAviso(a.okEnlace)
    }
    setEnviando(false)
  }

  return (
    <div className="pagina contenedor formulario-estrecho">
      <h1>{modo === 'acceso' ? t.titulos.acceso : a.recuperarT}</h1>
      {location.state && (location.state as { from?: string }).from && modo === 'acceso' && <p>{a.inicieParaComprar}</p>}
      <form onSubmit={enviar} noValidate className="formulario" aria-label={modo === 'acceso' ? a.iniciarAria : a.recuperarT}>
        <Campo id="a-email" etiqueta={t.campos.email} error={errores.email}>
          <input id="a-email" placeholder={a.phEmail} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errores.email || undefined} aria-describedby={errores.email ? 'a-email-error' : undefined} />
        </Campo>
        {modo === 'acceso' && (
          <Campo id="a-password" etiqueta={t.campos.contrasena} error={errores.password}>
            <input id="a-password" placeholder={a.phPassword} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errores.password || undefined} aria-describedby={errores.password ? 'a-password-error' : undefined} />
          </Campo>
        )}
        {errores.global && <p className="error-campo" role="alert">{errores.global}</p>}
        {aviso && <p role="status" className="ficha__aviso">{aviso}</p>}
        <button type="submit" className="boton" disabled={enviando} aria-busy={enviando}>
          {enviando ? t.comun.unMomento : modo === 'acceso' ? a.iniciar : a.enviarEnlace}
        </button>
      </form>
      <p style={{ marginTop: 24 }}>
        <button type="button" className="enlace-boton" onClick={() => { setModo(modo === 'acceso' ? 'recuperar' : 'acceso'); setErrores({}); setAviso('') }}>
          {modo === 'acceso' ? a.olvido : a.volver}
        </button>
      </p>
      <p>{a.sinCuenta}<Link to="/registro">{a.crear}</Link></p>
    </div>
  )
}
