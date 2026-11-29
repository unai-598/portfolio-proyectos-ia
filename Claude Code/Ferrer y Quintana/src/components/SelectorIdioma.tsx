import { useEffect, useId, useRef, useState, type ReactElement } from 'react'
import { IDIOMAS, infoDe, type Idioma } from '../i18n/idiomas'
import { useIdioma } from '../i18n/IdiomaContext'

/** Banderas en SVG propio (los emoji de bandera no se pintan en Windows). */
const BANDERAS: Record<Idioma, ReactElement> = {
  es: (
    <svg viewBox="0 0 24 16" width="24" height="16" aria-hidden="true" focusable="false">
      <rect width="24" height="16" fill="#aa151b" />
      <rect y="4" width="24" height="8" fill="#f1bf00" />
    </svg>
  ),
  en: (
    <svg viewBox="0 0 60 40" width="24" height="16" aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#c8102e" strokeWidth="3" />
      <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
      <path d="M30 0v40M0 20h60" stroke="#c8102e" strokeWidth="8" />
    </svg>
  ),
}

/** Selector de idioma: menú desplegable con bandera y nombre de cada idioma. */
export default function SelectorIdioma({ variante = 'cabecera' }: { variante?: 'cabecera' | 'menu' }) {
  const { idioma, setIdioma, t } = useIdioma()
  const [abierto, setAbierto] = useState(false)
  const raiz = useRef<HTMLDivElement>(null)
  const idLista = useId()
  const actual = infoDe(idioma)

  useEffect(() => {
    if (!abierto) return
    const fuera = (e: MouseEvent) => { if (!raiz.current?.contains(e.target as Node)) setAbierto(false) }
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setAbierto(false); raiz.current?.querySelector('button')?.focus() }
    }
    document.addEventListener('mousedown', fuera)
    document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla) }
  }, [abierto])

  return (
    <div ref={raiz} className={`selector-idioma selector-idioma--${variante}`}>
      <button
        type="button"
        className="selector-idioma__boton"
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-controls={idLista}
        aria-label={`${t.idioma.etiqueta}: ${actual.nombre}`}
        onClick={() => setAbierto((a) => !a)}
      >
        {BANDERAS[actual.codigo]}
        <span>{actual.nombre}</span>
        <svg className="selector-idioma__flecha" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true" focusable="false">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      {abierto && (
        <ul id={idLista} role="listbox" aria-label={t.idioma.etiqueta} className="selector-idioma__lista">
          {IDIOMAS.map((i) => (
            <li key={i.codigo} role="presentation">
              <button
                type="button"
                role="option"
                lang={i.codigo}
                aria-selected={idioma === i.codigo}
                onClick={() => { setIdioma(i.codigo); setAbierto(false) }}
              >
                {BANDERAS[i.codigo]}
                <span>{i.nombre}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
