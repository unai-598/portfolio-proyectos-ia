import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { productos } from '../data/products'
import { normalizar } from '../lib/catalogo'
import { useIdioma } from '../i18n/IdiomaContext'

/** Puntúa un producto frente a la consulta: 0 = no coincide; mayor = mejor. */
function puntuar(q: string, nombres: string[], resto: string): number {
  let mejor = 0
  for (const n of nombres) {
    if (n === q) mejor = Math.max(mejor, 100)
    else if (n.startsWith(q)) mejor = Math.max(mejor, 80)
    else if (n.includes(q)) mejor = Math.max(mejor, 60)
  }
  if (mejor) return mejor
  const palabras = q.split(/\s+/).filter(Boolean)
  const texto = `${nombres.join(' ')} ${resto}`
  if (palabras.length && palabras.every((w) => texto.includes(w))) {
    return palabras.every((w) => nombres.some((n) => n.includes(w))) ? 50 : 30
  }
  return 0
}

export default function BuscadorCabecera() {
  const { t, datos } = useIdioma()
  const navigate = useNavigate()
  const [abierto, setAbierto] = useState(false)
  const [texto, setTexto] = useState('')
  const [activo, setActivo] = useState(0)
  const caja = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const lista = useId()

  const q = normalizar(texto)
  const resultados = useMemo(() => {
    if (!q) return []
    return productos
      .map((p) => ({ p, s: puntuar(q, [normalizar(p.nombre), normalizar(datos.nombre(p))], normalizar(`${p.material} ${datos.material(p.material)}`)) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 6)
      .map((x) => x.p)
  }, [q, datos])

  const cerrar = () => { setAbierto(false); setTexto(''); setActivo(0) }
  const ir = (id: string) => { navigate(`/producto/${id}`); cerrar() }

  useEffect(() => { if (abierto) input.current?.focus() }, [abierto])
  useEffect(() => {
    if (!abierto) return
    const fuera = (e: MouseEvent) => { if (!caja.current?.contains(e.target as Node)) cerrar() }
    document.addEventListener('mousedown', fuera)
    return () => document.removeEventListener('mousedown', fuera)
  }, [abierto])

  const enviar = (ev: FormEvent) => {
    ev.preventDefault()
    const p = resultados[activo] ?? resultados[0]
    if (p) ir(p.id)
  }
  const teclas = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { cerrar(); return }
    if (e.key === 'ArrowDown' && resultados.length) { e.preventDefault(); setActivo((a) => (a + 1) % resultados.length) }
    if (e.key === 'ArrowUp' && resultados.length) { e.preventDefault(); setActivo((a) => (a - 1 + resultados.length) % resultados.length) }
  }

  return (
    <div className={`buscador${abierto ? ' buscador--abierto' : ''}`} ref={caja}>
      {!abierto && (
        <button type="button" className="buscador__lupa" onClick={() => setAbierto(true)} aria-label={t.layout.buscarAbrir}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
        </button>
      )}
      {abierto && (
        <form role="search" className="buscador__form" onSubmit={enviar}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input
            ref={input} type="search" value={texto} autoComplete="off" placeholder={t.layout.buscarPh} aria-label={t.layout.buscarEtq}
            role="combobox" aria-expanded={resultados.length > 0} aria-controls={lista} aria-autocomplete="list"
            aria-activedescendant={resultados.length ? `${lista}-${activo}` : undefined}
            onChange={(e) => { setTexto(e.target.value); setActivo(0) }} onKeyDown={teclas}
          />
          <button type="button" className="buscador__cerrar" onClick={cerrar} aria-label={t.layout.buscarCerrar}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          {q && (
            <div className="buscador__panel">
              {resultados.length > 0 ? (
                <ul id={lista} role="listbox" aria-label={t.layout.buscarResultados(resultados.length)}>
                  {resultados.map((p, i) => (
                    <li key={p.id} id={`${lista}-${i}`} role="option" aria-selected={i === activo}>
                      <button type="button" tabIndex={-1} className={i === activo ? 'activo' : ''} onMouseEnter={() => setActivo(i)} onClick={() => ir(p.id)}>
                        {p.image && <img src={p.image} alt="" width="40" height="48" />}
                        <span>{datos.nombre(p)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p role="status" className="buscador__vacio">{t.layout.buscarSin}</p>
              )}
            </div>
          )}
        </form>
      )}
    </div>
  )
}
