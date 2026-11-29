import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Campo from '../components/Campo'
import { useAuth } from '../auth/AuthContext'
import { supabase } from '../lib/supabase'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

export default function Restablecer() {
  const { t } = useIdioma()
  const r = t.restablecer
  const { session, cargando } = useAuth()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [hecho, setHecho] = useState(false)
  const [enviando, setEnviando] = useState(false)

  useTitulo(r.titulo)

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault()
    if (password.length < 8) { setError(r.errPassword); document.getElementById('r-password')?.focus(); return }
    if (!supabase) { setError(t.comun.avisoConfig); return }
    setEnviando(true)
    const { error: err } = await supabase.auth.updateUser({ password })
    setEnviando(false)
    if (err) setError(r.errGuardar)
    else { setError(''); setHecho(true) }
  }

  if (cargando) return <div className="pagina contenedor formulario-estrecho"><p>{t.comun.unMomento}</p></div>

  return (
    <div className="pagina contenedor formulario-estrecho">
      <h1>{r.titulo}</h1>
      {hecho ? (
        <>
          <p role="status" className="ficha__aviso">{r.ok}</p>
          <p><Link to="/cuenta" className="boton">{r.irCuenta}</Link></p>
        </>
      ) : !session ? (
        <>
          <p role="alert">{r.caducado}</p>
          <p><Link to="/acceso" className="boton">{r.pedirNuevo}</Link></p>
        </>
      ) : (
        <form onSubmit={enviar} noValidate className="formulario" aria-label={r.titulo}>
          <Campo id="r-password" etiqueta={r.nueva} error={error && error === r.errPassword ? error : undefined}>
            <input id="r-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Campo>
          {error && error !== r.errPassword && <p className="error-campo" role="alert">{error}</p>}
          <button type="submit" className="boton" disabled={enviando} aria-busy={enviando}>
            {enviando ? t.comun.unMomento : r.guardar}
          </button>
        </form>
      )}
    </div>
  )
}
