import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useIdioma } from '../i18n/IdiomaContext'

export interface VistaZoom {
  src: string | null
  etiqueta: string
  color: string
}

interface Props {
  vistas: VistaZoom[]
  indice: number
  onCambiar: (i: number) => void
  onCerrar: () => void
}

const MAX = 4
const ZOOM_CLIC = 2.5

export default function VisorZoom({ vistas, indice, onCambiar, onCerrar }: Props) {
  const { t } = useIdioma()
  const [escala, setEscala] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [arrastrando, setArrastrando] = useState(false)
  const dialogo = useRef<HTMLDivElement>(null)
  const lienzo = useRef<HTMLDivElement>(null)
  const estado = useRef({ escala: 1, x: 0, y: 0 })
  const punteros = useRef(new Map<number, { x: number; y: number }>())
  const gesto = useRef({ movido: false, dist: 0, esc0: 1 })
  const vista = vistas[indice]

  // Acota el desplazamiento para que la imagen no se salga del marco.
  const acotar = useCallback((esc: number, x: number, y: number) => {
    const r = lienzo.current?.getBoundingClientRect()
    if (!r || esc <= 1) return { x: 0, y: 0 }
    const mx = (r.width * (esc - 1)) / 2
    const my = (r.height * (esc - 1)) / 2
    return { x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) }
  }, [])

  const aplicar = useCallback((esc: number, x: number, y: number) => {
    const e = Math.max(1, Math.min(MAX, esc))
    const p = acotar(e, x, y)
    estado.current = { escala: e, x: p.x, y: p.y }
    setEscala(e)
    setPos(p)
  }, [acotar])

  // Zoom en un punto (cx, cy en px respecto al centro del lienzo).
  const zoomEn = useCallback((nueva: number, cx: number, cy: number) => {
    const { escala: e, x, y } = estado.current
    const n = Math.max(1, Math.min(MAX, nueva))
    const k = n / e
    aplicar(n, cx - (cx - x) * k, cy - (cy - y) * k)
  }, [aplicar])

  const reiniciar = useCallback(() => aplicar(1, 0, 0), [aplicar])

  const ir = useCallback((d: number) => {
    reiniciar()
    onCambiar((indice + d + vistas.length) % vistas.length)
  }, [indice, vistas.length, onCambiar, reiniciar])

  // Foco, scroll del body y retorno del foco.
  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogo.current?.querySelector<HTMLElement>('.visor__cerrar')?.focus()
    return () => {
      document.body.style.overflow = overflow
      previo?.focus?.()
    }
  }, [])

  // Teclado y foco atrapado.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onCerrar() }
      else if (e.key === 'ArrowLeft' && vistas.length > 1) { e.preventDefault(); ir(-1) }
      else if (e.key === 'ArrowRight' && vistas.length > 1) { e.preventDefault(); ir(1) }
      else if (e.key === 'Tab' && dialogo.current) {
        const f = Array.from(dialogo.current.querySelectorAll<HTMLElement>('button:not([disabled])'))
        if (!f.length) return
        const a = document.activeElement
        if (e.shiftKey && (a === f[0] || !dialogo.current.contains(a))) { e.preventDefault(); f[f.length - 1].focus() }
        else if (!e.shiftKey && (a === f[f.length - 1] || !dialogo.current.contains(a))) { e.preventDefault(); f[0].focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [ir, onCerrar, vistas.length])

  // Rueda del ratón (listener no pasivo para poder evitar el scroll).
  useEffect(() => {
    const el = lienzo.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      zoomEn(estado.current.escala * Math.exp(-e.deltaY * 0.0015), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoomEn])

  const alBajar = (e: React.PointerEvent) => {
    lienzo.current?.setPointerCapture(e.pointerId)
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    gesto.current.movido = false
    if (punteros.current.size === 2) {
      const [a, b] = [...punteros.current.values()]
      gesto.current.dist = Math.hypot(a.x - b.x, a.y - b.y)
      gesto.current.esc0 = estado.current.escala
    }
    if (estado.current.escala > 1) setArrastrando(true)
  }

  const alMover = (e: React.PointerEvent) => {
    const prev = punteros.current.get(e.pointerId)
    if (!prev) return
    const act = { x: e.clientX, y: e.clientY }
    punteros.current.set(e.pointerId, act)
    if (punteros.current.size === 2) {
      const [a, b] = [...punteros.current.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      const r = lienzo.current!.getBoundingClientRect()
      gesto.current.movido = true
      zoomEn(gesto.current.esc0 * (d / (gesto.current.dist || 1)), (a.x + b.x) / 2 - r.left - r.width / 2, (a.y + b.y) / 2 - r.top - r.height / 2)
      return
    }
    const dx = act.x - prev.x
    const dy = act.y - prev.y
    if (Math.abs(dx) + Math.abs(dy) > 0) gesto.current.movido = gesto.current.movido || Math.hypot(dx, dy) > 2
    if (estado.current.escala > 1) aplicar(estado.current.escala, estado.current.x + dx, estado.current.y + dy)
  }

  const alSoltar = (e: React.PointerEvent) => {
    const eraUnico = punteros.current.size === 1
    punteros.current.delete(e.pointerId)
    setArrastrando(false)
    if (eraUnico && !gesto.current.movido) {
      // Clic simple (o doble clic): alterna entre 1x y zoom.
      const r = lienzo.current!.getBoundingClientRect()
      if (estado.current.escala > 1) reiniciar()
      else zoomEn(ZOOM_CLIC, e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)
    }
  }

  const ampliado = escala > 1
  const varios = vistas.length > 1

  return createPortal(
    <div
      className="visor"
      ref={dialogo}
      role="dialog"
      aria-modal="true"
      aria-label={t.visor.aria(vista.etiqueta)}
      onClick={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('visor__escena')) onCerrar() }}
    >
      <p className="visor__contador" aria-live="polite">{indice + 1} / {vistas.length}</p>
      <button type="button" className="visor__cerrar" aria-label={t.visor.cerrar} onClick={onCerrar}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      {varios && (
        <button type="button" className="visor__flecha visor__flecha--ant" aria-label={t.visor.anterior} onClick={() => ir(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
      )}
      <div className="visor__escena">
        <div
          ref={lienzo}
          className={`visor__lienzo${ampliado ? ' visor__lienzo--zoom' : ''}${arrastrando ? ' visor__lienzo--arrastre' : ''}`}
          onPointerDown={alBajar}
          onPointerMove={alMover}
          onPointerUp={alSoltar}
          onPointerCancel={(e) => { punteros.current.delete(e.pointerId); setArrastrando(false) }}
          style={{ '--marcador': vista.color } as React.CSSProperties}
        >
          <div className="visor__capa" style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${escala})` }}>
            {vista.src ? (
              <img src={vista.src} alt={vista.etiqueta} draggable={false} />
            ) : (
              <div className="visor__color" role="img" aria-label={vista.etiqueta}>{vista.etiqueta}</div>
            )}
          </div>
        </div>
      </div>
      {varios && (
        <button type="button" className="visor__flecha visor__flecha--sig" aria-label={t.visor.siguiente} onClick={() => ir(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      )}
      <p className="visor__ayuda">{ampliado ? t.visor.ayudaZoom : t.visor.ayuda}</p>
    </div>,
    document.body,
  )
}
