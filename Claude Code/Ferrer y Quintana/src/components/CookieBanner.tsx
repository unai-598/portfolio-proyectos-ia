import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useIdioma } from '../i18n/IdiomaContext'

const CLAVE = 'fq-cookies'

function yaElegido() {
  try { return localStorage.getItem(CLAVE) !== null } catch { return false }
}
function guardar(valor: string) {
  try { localStorage.setItem(CLAVE, valor) } catch { /* sin almacenamiento */ }
}

export default function CookieBanner() {
  const { t } = useIdioma()
  const [visible, setVisible] = useState(() => !yaElegido())
  const [configurando, setConfigurando] = useState(false)
  const [analiticas, setAnaliticas] = useState(false)
  const caja = useRef<HTMLElement>(null)

  // Publica la altura del aviso para que el asistente (abajo a la derecha) se coloque encima.
  useEffect(() => {
    const el = caja.current
    const raiz = document.documentElement
    if (!visible || !el) { raiz.style.removeProperty('--cookies-alto'); return }
    // Solo se eleva si el aviso llega hasta el botón (pantallas estrechas); en escritorio queda en la esquina.
    const medir = () => {
      const solapa = el.getBoundingClientRect().right > window.innerWidth - 88
      raiz.style.setProperty('--cookies-alto', solapa ? `${el.offsetHeight + 12}px` : '0px')
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    window.addEventListener('resize', medir)
    return () => { ro.disconnect(); window.removeEventListener('resize', medir); raiz.style.removeProperty('--cookies-alto') }
  }, [visible])

  if (!visible) return null
  const cerrar = (valor: string) => { guardar(valor); setVisible(false) }

  return (
    <section ref={caja} className="cookies on-dark" aria-label={t.cookies.aviso}>
      <p>
        {t.cookies.texto}{' '}
        <Link to="/legal#cookies">{t.cookies.masInfo}</Link>
      </p>
      {configurando && (
        <div className="cookies__config">
          <label className="opcion"><input type="checkbox" checked disabled /> {t.cookies.tecnicas}</label>
          <label className="opcion"><input type="checkbox" checked={analiticas} onChange={(e) => setAnaliticas(e.target.checked)} /> {t.cookies.analiticas}</label>
          <button type="button" className="boton boton--claro" onClick={() => cerrar(analiticas ? 'analiticas' : 'tecnicas')}>{t.cookies.guardar}</button>
        </div>
      )}
      <div className="cookies__botones">
        <button type="button" className="boton boton--principal-claro" onClick={() => cerrar('todas')}>{t.cookies.aceptar}</button>
        {!configurando && <button type="button" className="boton boton--claro" onClick={() => setConfigurando(true)}>{t.cookies.configurar}</button>}
      </div>
    </section>
  )
}
