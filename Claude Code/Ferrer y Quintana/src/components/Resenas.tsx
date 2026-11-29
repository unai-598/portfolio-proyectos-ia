import { useEffect, useMemo, useState } from 'react'
import Estrellas from './Estrellas'
import { TEXTOS } from './resenasTextos'
import { useIdioma } from '../i18n/IdiomaContext'
import { ciudadEn, resenasDe, resumenDe, type Resena } from '../data/resenas'

const POR_PAGINA = 5
const CLAVE_UTILES = 'fq-resenas-utiles'
type Orden = 'recientes' | 'mejores' | 'peores' | 'utiles'

function leerUtiles(): Set<string> {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE_UTILES) ?? '[]')
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
  } catch {
    return new Set()
  }
}

/** Desplaza suavemente (sin animación con prefers-reduced-motion) a las reseñas y lleva el foco allí. */
export function irAResenas() {
  const el = document.getElementById('resenas')
  if (!el) return
  let reducir = false
  try { reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { /* sin matchMedia */ }
  el.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'start' })
  document.getElementById('resenas-t')?.focus({ preventScroll: true })
  try { window.history.replaceState(window.history.state, '', '#resenas') } catch { /* sin history */ }
}

/** Línea de valoración junto al título de la ficha: estrellas, nota y recuento, todo un enlace a las reseñas. */
export function ResumenValoracion({ id }: { id: string }) {
  const { idioma, numero } = useIdioma()
  const x = TEXTOS[idioma]
  const r = resumenDe(id)
  if (!r) return null
  const nota = numero(r.mediaMostrada, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return (
    <a
      href="#resenas"
      className="valoracion"
      aria-label={x.enlaceAria(nota, r.total)}
      onClick={(e) => { e.preventDefault(); irAResenas() }}
    >
      <Estrellas valor={r.media} etiqueta={false} />
      <span className="valoracion__nota" aria-hidden="true">{nota}</span>
      <span className="valoracion__total" aria-hidden="true">{x.enlaceResumen(numero(r.total))}</span>
    </a>
  )
}

export default function Resenas({ id }: { id: string }) {
  const { idioma, numero, fecha } = useIdioma()
  const x = TEXTOS[idioma]
  const resumen = resumenDe(id)
  const todas = useMemo(() => resenasDe(id), [id])
  const [filtro, setFiltro] = useState(0)
  const [orden, setOrden] = useState<Orden>('recientes')
  const [visibles, setVisibles] = useState(POR_PAGINA)
  const [votadas, setVotadas] = useState<Set<string>>(leerUtiles)

  useEffect(() => { setVisibles(POR_PAGINA) }, [filtro, orden])

  const lista = useMemo(() => {
    const util = (r: Resena) => r.utiles + (votadas.has(r.id) ? 1 : 0)
    const f = todas.filter((r) => filtro === 0 || r.estrellas === filtro)
    const t = (r: Resena) => r.fecha.getTime()
    const cmp: Record<Orden, (a: Resena, b: Resena) => number> = {
      recientes: (a, b) => t(b) - t(a),
      mejores: (a, b) => b.estrellas - a.estrellas || t(b) - t(a),
      peores: (a, b) => a.estrellas - b.estrellas || t(b) - t(a),
      utiles: (a, b) => util(b) - util(a) || t(b) - t(a),
    }
    return [...f].sort(cmp[orden])
  }, [todas, filtro, orden, votadas])

  if (!resumen) return null
  const nota = numero(resumen.mediaMostrada, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const mostradas = lista.slice(0, visibles)

  const alternarUtil = (rid: string) => {
    setVotadas((prev) => {
      const s = new Set(prev)
      if (s.has(rid)) s.delete(rid); else s.add(rid)
      try { localStorage.setItem(CLAVE_UTILES, JSON.stringify([...s])) } catch { /* sin almacenamiento */ }
      return s
    })
  }

  return (
    <section id="resenas" className="resenas" aria-labelledby="resenas-t">
      <h2 id="resenas-t" tabIndex={-1}>{x.titulo}</h2>

      <div className="resenas__cab">
        <div className="resenas__media">
          <p className="resenas__nota"><span>{nota}</span> <small>{x.mediaDe5}</small></p>
          <Estrellas valor={resumen.media} tamano="lg" />
          <p className="resenas__total">{x.valoraciones(resumen.total)}</p>
        </div>

        <div className="resenas__desglose" role="group" aria-label={x.filtrar}>
          {resumen.dist.map((n, i) => {
            const estrellas = 5 - i
            const pct = Math.round((n / resumen.total) * 100)
            const activo = filtro === estrellas
            return (
              <button
                key={estrellas}
                type="button"
                className={`barra${activo ? ' barra--activa' : ''}`}
                aria-pressed={activo}
                aria-label={x.filtroAria(estrellas, pct)}
                onClick={() => setFiltro(activo ? 0 : estrellas)}
              >
                <span className="barra__e" aria-hidden="true">{estrellas} <svg viewBox="0 0 24 24" focusable="false"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z" /></svg></span>
                <span className="barra__pista" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
                <span className="barra__pct" aria-hidden="true">{pct} %</span>
              </button>
            )
          })}
        </div>
      </div>

      <p className="resenas__nota-ficticia"><strong>{x.notaFicticia}</strong> {x.notaMuestra}</p>

      <div className="resenas__controles">
        <div className="resenas__filtros" role="group" aria-label={x.filtrar}>
          {[0, 5, 4, 3, 2, 1].map((n) => (
            <button key={n} type="button" className={`chip-filtro${filtro === n ? ' chip-filtro--activo' : ''}`} aria-pressed={filtro === n} onClick={() => setFiltro(n)}>
              {n === 0 ? x.todas : <>{n}<span aria-hidden="true"> ★</span><span className="sr-only"> {x.estrellasN(n)}</span></>}
            </button>
          ))}
        </div>
        <label className="resenas__orden">
          <span>{x.ordenar}</span>
          <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
            {(Object.keys(x.ordenes) as Orden[]).map((o) => <option key={o} value={o}>{x.ordenes[o]}</option>)}
          </select>
        </label>
      </div>

      <p className="sr-only" role="status" aria-live="polite">{x.mostrando(Math.min(visibles, lista.length), lista.length)}</p>

      {lista.length === 0 ? (
        <div className="resenas__vacio">
          <p>{x.vacio}</p>
          <button type="button" className="boton boton--contorno" onClick={() => setFiltro(0)}>{x.quitarFiltro}</button>
        </div>
      ) : (
        <>
          <ul className="resenas__lista">
            {mostradas.map((r) => {
              const textos = idioma === 'en' ? r.en : r.es
              const marcado = votadas.has(r.id)
              const n = r.utiles + (marcado ? 1 : 0)
              return (
                <li key={r.id}>
                  <article className="resena" aria-labelledby={`${r.id}-t`}>
                    <div className="resena__linea">
                      <Estrellas valor={r.estrellas} tamano="sm" />
                      <h3 id={`${r.id}-t`} className="resena__titulo">{textos.titulo}</h3>
                    </div>
                    <p className="resena__autor">
                      <strong>{r.nombre}</strong>
                      {r.ciudad && <span>{idioma === 'en' ? ciudadEn(r.ciudad) : r.ciudad}</span>}
                      <span>{x.resenadoEl} <time dateTime={r.fecha.toISOString().slice(0, 10)}>{fecha(r.fecha)}</time></span>
                    </p>
                    <p className="resena__texto">{textos.texto}</p>
                    <ul className="resena__datos">
                      <li className="resena__verificada"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{x.verificada}</li>
                      {r.talla && <li>{x.talla(r.talla)}</li>}
                      {r.ajuste && <li>{x.ajustes[r.ajuste]}</li>}
                    </ul>
                    <button type="button" className="resena__util" aria-pressed={marcado} aria-label={x.utilAria(n, marcado)} onClick={() => alternarUtil(r.id)}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11v9H4v-9h3zM7 11l4-7c1.5 0 2.5 1 2.2 2.6L12.8 9H19a1.5 1.5 0 011.5 1.8l-1.3 7A2 2 0 0117.3 19.5H7" /></svg>
                      <span aria-hidden="true">{x.util(n)}</span>
                    </button>
                  </article>
                </li>
              )
            })}
          </ul>
          {visibles < lista.length && (
            <button type="button" className="boton boton--contorno resenas__mas" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
              {x.verMas} <span aria-hidden="true">({lista.length - visibles})</span>
            </button>
          )}
        </>
      )}
    </section>
  )
}
