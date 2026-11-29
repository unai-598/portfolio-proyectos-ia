import { useState, type FormEvent } from 'react'
import { tiendas } from '../data/tiendas'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'
import type { Diccionario } from '../i18n/es'

const MAX_MENSAJE = 600
const REFERENCIA = 'FQ-2026-0421'

interface Valores {
  nombre: string; email: string; telefono: string; motivo: string; tienda: string
  pedido: string; fecha: string; mensaje: string; preferencia: 'email' | 'telefono'
  privacidad: boolean; newsletter: boolean; web: string
}

const VACIO: Valores = {
  nombre: '', email: '', telefono: '', motivo: '', tienda: '', pedido: '', fecha: '',
  mensaje: '', preferencia: 'email', privacidad: false, newsletter: false, web: '',
}

type Errores = Partial<Record<keyof Valores, string>>

const hoy = () => new Date().toISOString().slice(0, 10)

function validar(v: Valores, t: Diccionario): Errores {
  const c = t.contacto
  const e: Errores = {}
  if (v.nombre.trim().split(/\s+/).filter(Boolean).length < 2) e.nombre = c.errNombre
  if (!v.email.trim()) e.email = c.errEmail
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = t.validacion.emailRevisar
  if (v.telefono.trim() && !/^(\+34\s?)?[6789]\d{2}\s?\d{3}\s?\d{3}$/.test(v.telefono.trim())) e.telefono = c.errTelefono
  if (v.preferencia === 'telefono' && !v.telefono.trim()) e.telefono = c.errTelefonoPref
  if (!v.motivo) e.motivo = c.errMotivo
  if ((v.motivo === 'pedido' || v.motivo === 'devolucion') && !v.pedido.trim()) e.pedido = c.errPedido
  if (v.motivo === 'cita') {
    if (!v.fecha) e.fecha = c.errFecha
    else if (v.fecha < hoy()) e.fecha = c.errFechaPasada
    else if (new Date(v.fecha + 'T12:00:00').getDay() === 0) e.fecha = c.errDomingo
  }
  if (v.mensaje.trim().length < 10) e.mensaje = c.errMensaje
  if (!v.privacidad) e.privacidad = c.errPrivacidad
  return e
}

const ORDEN: (keyof Valores)[] = ['nombre', 'email', 'telefono', 'motivo', 'tienda', 'pedido', 'fecha', 'mensaje', 'privacidad']

function Campo({ id, etiqueta, error, ayuda, children }: { id: string; etiqueta: string; error?: string; ayuda?: string; children: React.ReactNode }) {
  return (
    <div className={`campo${error ? ' campo--error' : ''}`}>
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {ayuda && !error && <p className="campo__ayuda" id={`${id}-ayuda`}>{ayuda}</p>}
      {error && <p className="error-campo" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

export default function Contacto() {
  const { t } = useIdioma()
  const c = t.contacto
  const [v, setV] = useState<Valores>(VACIO)
  const [tocados, setTocados] = useState<Set<string>>(new Set())
  const [intentado, setIntentado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState<{ nombre: string; motivo: string; tienda: string; mensaje: string } | null>(null)

  useTitulo(t.titulos.contacto)

  const errores = validar(v, t)
  const ver = (k: keyof Valores) => (intentado || tocados.has(k) ? errores[k] : undefined)
  const poner = <K extends keyof Valores>(k: K, valor: Valores[K]) => setV((p) => ({ ...p, [k]: valor }))
  const tocar = (k: string) => setTocados((p) => new Set(p).add(k))
  const aria = (k: keyof Valores, id: string) => ({
    id, 'aria-invalid': !!ver(k) || undefined,
    'aria-describedby': ver(k) ? `${id}-error` : (k === 'pedido' ? `${id}-ayuda` : undefined),
    onBlur: () => tocar(k),
  })

  const enviar = (ev: FormEvent) => {
    ev.preventDefault()
    setIntentado(true)
    if (v.web) return // campo trampa: un usuario real no lo rellena
    const primero = ORDEN.find((k) => errores[k])
    if (primero) {
      document.getElementById(`c-${primero}`)?.focus()
      return
    }
    setEnviando(true)
    window.setTimeout(() => {
      setEnviado({
        nombre: v.nombre.trim().split(/\s+/)[0],
        motivo: v.motivo, // clave estable: se traduce al mostrar
        tienda: v.tienda,
        mensaje: v.mensaje.trim(),
      })
      setV(VACIO); setTocados(new Set()); setIntentado(false); setEnviando(false)
    }, 900)
  }

  return (
    <div className="pagina contenedor">
      <h1>{c.titulo}</h1>
      <div className="contacto">
        <aside className="contacto__datos" aria-label={c.datosAria}>
          <h2>{c.dondeT}</h2>
          {tiendas.map((x) => (
            <address key={x.id}>
              <strong>{x.ciudad}</strong>
              <span>{x.direccion}</span>
              <a href={x.telefonoHref}>{x.telefono}</a>
              <a href={`mailto:${x.email}`}>{x.email}</a>
            </address>
          ))}
          <p>{t.comun.horario}.</p>
        </aside>

        <div>
          {enviado && (
            <div className="confirmacion" role="status" tabIndex={-1} ref={(el) => el?.focus()}>
              <h2>{c.gracias(enviado.nombre)}</h2>
              <p>{c.respuesta(REFERENCIA)}</p>
              <dl>
                <div><dt>{c.motivoDt}</dt><dd>{c.motivos.find((m) => m[0] === enviado.motivo)?.[1] ?? ''}</dd></div>
                <div><dt>{c.tiendaDt}</dt><dd>{tiendas.find((x) => x.id === enviado.tienda)?.ciudad ?? ''}</dd></div>
                <div><dt>{c.mensajeDt}</dt><dd>{enviado.mensaje}</dd></div>
              </dl>
              <p className="campo__ayuda">{c.demo}</p>
            </div>
          )}

          <form onSubmit={enviar} noValidate aria-label={c.formAria} className="formulario">
            <Campo id="c-nombre" etiqueta={c.nombre} error={ver('nombre')}>
              <input type="text" autoComplete="name" value={v.nombre} onChange={(e) => poner('nombre', e.target.value)} {...aria('nombre', 'c-nombre')} />
            </Campo>
            <Campo id="c-email" etiqueta={t.campos.email} error={ver('email')}>
              <input type="email" autoComplete="email" value={v.email} onChange={(e) => poner('email', e.target.value)} {...aria('email', 'c-email')} />
            </Campo>
            <Campo id="c-telefono" etiqueta={t.campos.telefonoOpc} error={ver('telefono')}>
              <input type="tel" autoComplete="tel" value={v.telefono} onChange={(e) => poner('telefono', e.target.value)} {...aria('telefono', 'c-telefono')} />
            </Campo>
            <Campo id="c-motivo" etiqueta={c.motivoL} error={ver('motivo')}>
              <select value={v.motivo} onChange={(e) => poner('motivo', e.target.value)} {...aria('motivo', 'c-motivo')}>
                <option value="">{c.elijaMotivo}</option>
                {c.motivos.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
              </select>
            </Campo>
            <Campo id="c-tienda" etiqueta={c.tiendaPref} error={ver('tienda')}>
              <select value={v.tienda} onChange={(e) => poner('tienda', e.target.value)} {...aria('tienda', 'c-tienda')}>
                <option value="">{c.sinPref}</option>
                {tiendas.map((x) => <option key={x.id} value={x.id}>{x.ciudad}</option>)}
              </select>
            </Campo>
            {(v.motivo === 'pedido' || v.motivo === 'devolucion') && (
              <Campo id="c-pedido" etiqueta={c.numPedido} error={ver('pedido')} ayuda={c.ayudaPedido}>
                <input type="text" value={v.pedido} onChange={(e) => poner('pedido', e.target.value)} {...aria('pedido', 'c-pedido')} />
              </Campo>
            )}
            {v.motivo === 'cita' && (
              <Campo id="c-fecha" etiqueta={c.fecha} error={ver('fecha')}>
                <input type="date" min={hoy()} value={v.fecha} onChange={(e) => poner('fecha', e.target.value)} {...aria('fecha', 'c-fecha')} />
              </Campo>
            )}
            <Campo id="c-mensaje" etiqueta={c.mensaje} error={ver('mensaje')}>
              <textarea rows={6} maxLength={MAX_MENSAJE} value={v.mensaje} onChange={(e) => poner('mensaje', e.target.value)} {...aria('mensaje', 'c-mensaje')} />
              <p className="campo__ayuda contador-car" aria-live={v.mensaje.length >= MAX_MENSAJE - 50 ? 'polite' : 'off'}>{c.caracteres(v.mensaje.length, MAX_MENSAJE)}</p>
            </Campo>

            <fieldset className="selector">
              <legend>{c.contactarPor}</legend>
              <label className="opcion"><input type="radio" name="pref" checked={v.preferencia === 'email'} onChange={() => poner('preferencia', 'email')} /> {c.prefEmail}</label>
              <label className="opcion"><input type="radio" name="pref" checked={v.preferencia === 'telefono'} onChange={() => poner('preferencia', 'telefono')} /> {c.prefTelefono}</label>
            </fieldset>

            {/* Campo trampa anti-spam: oculto para personas. */}
            <div className="trampa" aria-hidden="true">
              <label htmlFor="c-web">{c.trampa}</label>
              <input id="c-web" type="text" tabIndex={-1} autoComplete="off" value={v.web} onChange={(e) => poner('web', e.target.value)} />
            </div>

            <div className={`campo${ver('privacidad') ? ' campo--error' : ''}`}>
              <label className="opcion">
                <input {...aria('privacidad', 'c-privacidad')} type="checkbox" checked={v.privacidad} onChange={(e) => poner('privacidad', e.target.checked)} />
                {c.privacidad}
              </label>
              {ver('privacidad') && <p className="error-campo" id="c-privacidad-error">{ver('privacidad')}</p>}
            </div>
            <label className="opcion">
              <input type="checkbox" checked={v.newsletter} onChange={(e) => poner('newsletter', e.target.checked)} />
              {c.novedades}
            </label>

            <button type="submit" className="boton" disabled={enviando} aria-busy={enviando}>
              {enviando ? c.enviando : c.enviar}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
