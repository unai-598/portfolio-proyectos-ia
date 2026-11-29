import { useCallback, useEffect, useState } from 'react'
import { useIdioma } from '../i18n/IdiomaContext'

const ZONA = 'Europe/Madrid'

/** Milisegundos que faltan para la próxima medianoche en Madrid. */
export function msHastaMedianoche(ahora = Date.now()): number {
  try {
    // Se calcula la medianoche siguiente en Madrid con su desfase real, para no fallar los días de cambio de hora.
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: ZONA, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })
    const partesDe = (ms: number) => {
      const p = fmt.formatToParts(ms)
      const n = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0)
      return { y: n('year'), m: n('month'), d: n('day'), h: n('hour'), mi: n('minute'), s: n('second') }
    }
    const desfase = (ms: number) => {
      const p = partesDe(ms)
      return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000
    }
    const hoy = partesDe(ahora)
    const medianocheUtc = Date.UTC(hoy.y, hoy.m - 1, hoy.d + 1)
    let objetivo = medianocheUtc - desfase(medianocheUtc)
    objetivo = medianocheUtc - desfase(objetivo)
    return objetivo - ahora
  } catch {
    const d = new Date(ahora)
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - ahora
  }
}

export interface CuentaAtras {
  horas: number
  minutos: number
  segundos: number
  finalizada: boolean
  /** Texto para lectores de pantalla; cambia solo cada minuto. */
  texto: string
  /** Empieza el siguiente ciclo (la oferta se renueva a medianoche). */
  renovar: () => void
}

/**
 * Cuenta atrás de la oferta flash: termina cada día a las 00:00 (hora de Madrid)
 * y se renueva sola. No guarda nada: depende solo del reloj, así que es
 * determinista y coincide entre pestañas y páginas.
 */
export function useCuentaAtras(): CuentaAtras {
  const { t } = useIdioma()
  const [fin, setFin] = useState(() => Date.now() + msHastaMedianoche())
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setAhora(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const renovar = useCallback(() => {
    const t = Date.now()
    setAhora(t)
    setFin(t + msHastaMedianoche(t) + 1000)
  }, [])
  const resto = Math.max(0, Math.ceil((fin - ahora) / 1000))
  const horas = Math.floor(resto / 3600)
  const minutos = Math.floor((resto % 3600) / 60)
  const segundos = resto % 60
  const finalizada = resto === 0
  const texto = finalizada ? t.cuentaAtras.terminada : t.cuentaAtras.quedan(horas, minutos)
  return { horas, minutos, segundos, finalizada, texto, renovar }
}
