import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useIdioma } from '../i18n/IdiomaContext'
import { useAuth } from '../auth/AuthContext'
import { obtenerRespuesta, olvidarConversacion } from '../lib/chatbot'

interface Mensaje { id: number; de: 'asistente' | 'usuario'; texto: string; animar?: boolean }

const MAX_CARACTERES = 500
// Ritmo de la respuesta: pausa mínima con los puntos y escritura progresiva (unos 80 caracteres por segundo, máximo 6 s).
const PAUSA_MINIMA_MS = 1400
const TICK_MS = 25
const MAX_TICKS = 240

const sinAnimaciones = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
}

/** Muestra el texto poco a poco. Para lectores de pantalla se ofrece el texto completo desde el primer momento. */
function TextoEscrito({ texto, alAvanzar, alTerminar }: { texto: string; alAvanzar: () => void; alTerminar: () => void }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const porTick = Math.max(2, Math.ceil(texto.length / MAX_TICKS))
    let i = 0
    const id = setInterval(() => {
      i = Math.min(texto.length, i + porTick)
      setN(i)
      alAvanzar()
      if (i >= texto.length) { clearInterval(id); alTerminar() }
    }, TICK_MS)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto])
  return (
    <>
      <span aria-hidden="true">{texto.slice(0, n)}</span>
      <span className="sr-only">{texto}</span>
    </>
  )
}
const CLAVE_INVITACION = 'fq-chat-invitacion'
const RETRASO_INVITACION = 4000

function invitacionDescartada() {
  try { return localStorage.getItem(CLAVE_INVITACION) !== null } catch { return false }
}
function descartarInvitacion() {
  try { localStorage.setItem(CLAVE_INVITACION, '1') } catch { /* sin almacenamiento */ }
}

function Avatar({ pequeno = false }: { pequeno?: boolean }) {
  return (
    <img
      className={`chat__avatar${pequeno ? ' chat__avatar--pequeno' : ''}`}
      src="/brand/favicon-180.png"
      alt=""
      width={pequeno ? 28 : 36}
      height={pequeno ? 28 : 36}
    />
  )
}

export default function ChatWidget({ oculto = false }: { oculto?: boolean }) {
  const { t, locale, idioma } = useIdioma()
  const idPanel = useId()
  const idTitulo = useId()
  const [abierto, setAbierto] = useState(false)
  const [mensajes, setMensajes] = useState<Mensaje[]>([])
  const [texto, setTexto] = useState('')
  const [escribiendo, setEscribiendo] = useState(false)
  const [revelando, setRevelando] = useState<number | null>(null)
  const [inicio] = useState(() => new Date())
  const [invitacion, setInvitacion] = useState(false)
  const lanzador = useRef<HTMLButtonElement>(null)
  const campo = useRef<HTMLInputElement>(null)
  const lista = useRef<HTMLDivElement>(null)
  const siguienteId = useRef(1)
  const vivo = useRef(true)

  useEffect(() => { vivo.current = true; return () => { vivo.current = false } }, [])
  // Al cerrar sesión (o cambiar de cuenta) se empieza una conversación nueva: así no queda a la vista ni
  // se continúa la conversación asociada a la cuenta anterior.
  const { session } = useAuth()
  const idUsuario = session?.user.id ?? null
  const idAnterior = useRef(idUsuario)
  useEffect(() => {
    const anterior = idAnterior.current
    idAnterior.current = idUsuario
    if (anterior !== null && anterior !== idUsuario) {
      olvidarConversacion()
      setMensajes([])
      setRevelando(null)
    }
  }, [idUsuario])
  useEffect(() => { if (abierto) campo.current?.focus() }, [abierto])
  // Invitación junto al botón: aparece una vez, pasados unos segundos, y no vuelve si se cierra o se abre el chat.
  useEffect(() => {
    if (invitacionDescartada()) return
    const espera = setTimeout(() => setInvitacion(true), RETRASO_INVITACION)
    return () => clearTimeout(espera)
  }, [])
  const cerrarInvitacion = () => { setInvitacion(false); descartarInvitacion() }
  const abrirChat = () => { cerrarInvitacion(); setAbierto(true) }
  useEffect(() => {
    const el = lista.current
    if (el) el.scrollTop = el.scrollHeight
  }, [mensajes, escribiendo, abierto])

  const cerrar = () => { setAbierto(false); lanzador.current?.focus() }
  const alTeclear = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar() } }

  const bajar = () => { const el = lista.current; if (el) el.scrollTop = el.scrollHeight }

  async function enviar(contenido: string) {
    const limpio = contenido.trim().slice(0, MAX_CARACTERES)
    if (!limpio || escribiendo || revelando !== null) return
    setMensajes((m) => [...m, { id: siguienteId.current++, de: 'usuario', texto: limpio }])
    setTexto('')
    setEscribiendo(true)
    const inicioEnvio = Date.now()
    try {
      const respuesta = await obtenerRespuesta(limpio, t, idioma)
      const animar = !sinAnimaciones()
      const falta = PAUSA_MINIMA_MS - (Date.now() - inicioEnvio)
      if (animar && falta > 0) await new Promise((r) => setTimeout(r, falta))
      if (vivo.current) {
        const id = siguienteId.current++
        setMensajes((m) => [...m, { id, de: 'asistente', texto: respuesta, animar }])
        if (animar) setRevelando(id)
      }
    } finally {
      if (vivo.current) setEscribiendo(false)
    }
  }

  const alEnviar = (e: FormEvent) => { e.preventDefault(); void enviar(texto) }
  const hora = inicio.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })

  return (
    <div className={`chat${oculto ? ' chat--oculto' : ''}`}>
      {abierto && (
        <section id={idPanel} className="chat__panel" role="dialog" aria-modal="false" aria-labelledby={idTitulo} onKeyDown={alTeclear}>
          <header className="chat__cabecera on-dark">
            <Avatar />
            <div className="chat__titulos">
              <h2 id={idTitulo}>{t.chat.titulo}</h2>
              <p>{t.chat.estado}</p>
            </div>
            <button type="button" className="chat__cerrar" onClick={cerrar} aria-label={t.chat.cerrar}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </header>

          <div className="chat__mensajes" ref={lista} role="log" aria-live="polite" aria-relevant="additions" aria-label={t.chat.conversacion}>
            <p className="chat__hora">{t.chat.hoy}, {hora}</p>

            <div className="chat__fila chat__fila--asistente">
              <Avatar pequeno />
              <div>
                <p className="chat__autor">{t.chat.rolAsistente}</p>
                <p className="chat__burbuja">{t.chat.saludo}</p>
              </div>
            </div>

            {mensajes.map((m) => m.de === 'usuario' ? (
              <div key={m.id} className="chat__fila chat__fila--usuario">
                <div>
                  <p className="chat__autor">{t.chat.rolUsted}</p>
                  <p className="chat__burbuja">{m.texto}</p>
                </div>
              </div>
            ) : (
              <div key={m.id} className="chat__fila chat__fila--asistente">
                <Avatar pequeno />
                <div>
                  <p className="chat__autor">{t.chat.rolAsistente}</p>
                  <p className="chat__burbuja">
                    {m.animar
                      ? <TextoEscrito texto={m.texto} alAvanzar={bajar} alTerminar={() => setRevelando((x) => (x === m.id ? null : x))} />
                      : m.texto}
                  </p>
                </div>
              </div>
            ))}

            {escribiendo && (
              <div className="chat__fila chat__fila--asistente" role="status">
                <Avatar pequeno />
                <p className="chat__puntos"><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><span className="sr-only">{t.chat.escribiendo}</span></p>
              </div>
            )}

            {mensajes.length === 0 && (
              <div className="chat__sugerencias">
                <p className="chat__autor">{t.chat.sugerenciasTitulo}</p>
                <ul>
                  {t.chat.sugerencias.map((s) => (
                    <li key={s}><button type="button" onClick={() => void enviar(s)}>{s}</button></li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <form className="chat__form" onSubmit={alEnviar}>
            <label className="sr-only" htmlFor={`${idPanel}-campo`}>{t.chat.etiquetaCampo}</label>
            <input
              id={`${idPanel}-campo`}
              ref={campo}
              type="text"
              value={texto}
              maxLength={MAX_CARACTERES}
              placeholder={t.chat.placeholder}
              autoComplete="off"
              onChange={(e) => setTexto(e.target.value)}
            />
            <button type="submit" className="chat__enviar" disabled={!texto.trim() || escribiendo || revelando !== null} aria-label={t.chat.enviar}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" /></svg>
            </button>
          </form>
          <p className="chat__aviso">{t.chat.aviso}</p>
        </section>
      )}

      {invitacion && !abierto && (
        <div className="chat__teaser">
          <button type="button" className="chat__teaser-texto" onClick={abrirChat}>
            <span className="chat__teaser-titulo">{t.chat.invitacionTitulo}</span>
            <span>{t.chat.invitacionTexto}</span>
          </button>
          <button type="button" className="chat__teaser-cerrar" onClick={cerrarInvitacion} aria-label={t.chat.invitacionCerrar}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      )}

      <button
        ref={lanzador}
        type="button"
        className="chat__lanzador"
        aria-expanded={abierto}
        aria-controls={abierto ? idPanel : undefined}
        aria-haspopup="dialog"
        onClick={() => (abierto ? cerrar() : abrirChat())}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
          {abierto
            ? <path d="M6 9l6 6 6-6" />
            : <><path d="M4 5h16v11H11l-5 4v-4H4V5z" /><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" strokeLinecap="round" /></>}
        </svg>
        <span className="sr-only">{abierto ? t.chat.cerrar : t.chat.abrir}</span>
      </button>
    </div>
  )
}
