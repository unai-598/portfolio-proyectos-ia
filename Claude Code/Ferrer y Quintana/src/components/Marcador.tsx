import type { CSSProperties } from 'react'
import { useIdioma } from '../i18n/IdiomaContext'

interface Props {
  color: string
  etiqueta?: string
  /** Ruta de la imagen del producto; si no existe se muestra el marcador de color. */
  src?: string | null
  /** Carga la imagen sin esperar (galería de la ficha, visible al abrir la página). */
  inmediata?: boolean
}

export default function Marcador({ color, etiqueta, src, inmediata }: Props) {
  const { t } = useIdioma()
  if (src) {
    return (
      <div className="marcador" style={{ '--marcador': color, padding: 0, overflow: 'hidden' } as CSSProperties}>
        <img src={src} alt={etiqueta ?? ''} loading={inmediata ? 'eager' : 'lazy'} decoding="sync" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
    )
  }
  return (
    <div className="marcador" style={{ '--marcador': color } as CSSProperties} role="img" aria-label={etiqueta ?? t.tarjeta.imagenPendiente}>
      {etiqueta}
    </div>
  )
}
