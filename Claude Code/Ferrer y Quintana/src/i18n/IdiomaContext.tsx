import { useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { IDIOMAS, IDIOMA_DEFECTO, esIdioma, infoDe, type Idioma } from './idiomas'
import { crearDatos } from './datos'
import { Contexto, type Valor } from './contexto'

const CLAVE = 'fq-idioma'

function leerGuardado(): Idioma | null {
  try {
    const v = localStorage.getItem(CLAVE)
    return esIdioma(v) ? v : null
  } catch {
    return null
  }
}

/** Idioma guardado; si no hay, el primero del navegador que ofrezcamos; si no, español. */
function inicial(): Idioma {
  const g = leerGuardado()
  if (g) return g
  try {
    for (const l of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const c = l.toLowerCase().split('-')[0]
      const hay = IDIOMAS.find((i) => i.codigo === c)
      if (hay) return hay.codigo
    }
  } catch { /* sin navigator */ }
  return IDIOMA_DEFECTO
}

export function IdiomaProvider({ children }: { children: ReactNode }) {
  const [idioma, setIdiomaEstado] = useState<Idioma>(inicial)
  const info = infoDe(idioma)

  useEffect(() => { document.documentElement.lang = info.codigo }, [info.codigo])

  const setIdioma = useCallback((i: Idioma) => {
    setIdiomaEstado(i)
    try { localStorage.setItem(CLAVE, i) } catch { /* sin almacenamiento */ }
  }, [])

  const valor = useMemo<Valor>(() => {
    const loc = info.locale
    const eur0 = new Intl.NumberFormat(loc, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
    const eur2 = new Intl.NumberFormat(loc, { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 })
    return {
      idioma: info.codigo, setIdioma, t: info.diccionario, locale: loc, datos: crearDatos(info.datos),
      euros: (n) => eur0.format(n),
      euros2: (n) => eur2.format(n),
      numero: (n, o) => n.toLocaleString(loc, o),
      fecha: (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(d).toLocaleDateString(loc, o),
    }
  }, [info, setIdioma])

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useIdioma() {
  const c = useContext(Contexto)
  if (!c) throw new Error('useIdioma debe usarse dentro de IdiomaProvider')
  return c
}

/** Título de la pestaña: "texto, Ferrer & Quintana", actualizado al cambiar de idioma. */
export function useTitulo(texto: string, conSufijo = true) {
  const { t } = useIdioma()
  useEffect(() => { document.title = conSufijo ? `${texto}, ${t.titulos.sufijo}` : texto }, [texto, conSufijo, t])
}
