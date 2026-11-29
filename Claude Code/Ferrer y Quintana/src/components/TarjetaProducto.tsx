import { useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { GALERIA_EXTRA } from '../data/galeria'
import Marcador from './Marcador'
import type { Producto } from '../data/products'
import { useIdioma } from '../i18n/IdiomaContext'
import { ofertaDe, precioEfectivo } from '../data/ofertas'
import { resumenDe, textoEstrellas } from '../data/resenas'
import Estrellas from './Estrellas'

interface Props {
  p: Producto
  /** Encabezado de la tarjeta: h2 en listados, h3 dentro de secciones. */
  nivel?: 2 | 3
  decimales?: boolean
}

export default function TarjetaProducto({ p, nivel = 3, decimales = false }: Props) {
  const { t, datos, euros, euros2, idioma, locale, numero } = useIdioma()
  const val = resumenDe(p.id)
  const nombre = datos.nombre(p)
  const agotado = !p.tallas.some((t) => t.disponible)
  const Titulo = nivel === 2 ? 'h2' : 'h3'
  const unica = p.tallas.length === 1 && p.tallas[0].talla === 'Única'
  const oferta = ofertaDe(p.id)
  const fmt = (n: number) => (decimales || oferta ? euros2(n) : euros(n))
  const precio = fmt(precioEfectivo(p))
  const fotos = [p.image, ...(GALERIA_EXTRA[p.id]?.map(([src]) => src) ?? [])].filter((x): x is string => !!x)
  const [i, setI] = useState(0)
  const hayVarias = fotos.length > 1
  const ir = (d: number) => (ev: MouseEvent) => {
    ev.preventDefault(); ev.stopPropagation()
    setI((x) => (x + d + fotos.length) % fotos.length)
  }
  return (
    <Link to={`/producto/${p.id}`} className="tarjeta">
      <div className="tarjeta__foto">
        <Marcador color={p.colores[0].hex} etiqueta={nombre} src={hayVarias ? fotos[i] : p.image} />
        {hayVarias && (
          <>
            <button type="button" className="tarjeta__flecha tarjeta__flecha--prev" onClick={ir(-1)} aria-label={idioma === 'en' ? 'Previous view' : 'Vista anterior'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
            <button type="button" className="tarjeta__flecha tarjeta__flecha--next" onClick={ir(1)} aria-label={idioma === 'en' ? 'Next view' : 'Vista siguiente'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
            <span className="tarjeta__puntos" aria-hidden="true">{fotos.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</span>
          </>
        )}
        {(p.novedad || agotado) && (
          <span className={`etiqueta${agotado ? ' etiqueta--agotado' : ''}`}>{agotado ? t.comun.agotado : t.comun.novedad}</span>
        )}
        {oferta && <span className="etiqueta etiqueta--oferta"><span aria-hidden="true">{t.tarjeta.etiquetaDescuento(oferta.descuento)}</span><span className="sr-only">{t.tarjeta.descuentoLector(oferta.descuento)}</span></span>}
        {!agotado && !unica && (
          <span className="tarjeta__tallas" aria-hidden="true">
            {p.tallas.map((t) => (
              <i key={t.talla} className={t.disponible ? '' : 'sin'}>{t.talla}</i>
            ))}
          </span>
        )}
      </div>
      <Titulo className="tarjeta__titulo">{nombre}</Titulo>
      {val && (
        <p className="tarjeta__valoracion" role="img" aria-label={`${textoEstrellas(val.mediaMostrada, idioma, locale)}, ${idioma === 'en' ? `${val.total} ratings` : `${val.total} valoraciones`}`}>
          <Estrellas valor={val.media} tamano="sm" etiqueta={false} />
          <span aria-hidden="true">{numero(val.mediaMostrada, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ({numero(val.total)})</span>
        </p>
      )}
      <div className="tarjeta__pie">
        {oferta ? (
          <p className="tarjeta__precio tarjeta__precio--oferta">
            <span className="sr-only">{t.tarjeta.rebajado}</span><strong>{precio}</strong>
            <span className="sr-only">{t.tarjeta.original}</span><s>{fmt(p.precio)}</s>
          </p>
        ) : (
          <p className="tarjeta__precio">{precio}</p>
        )}
        {p.colores.length > 1 && (
          <span className="tarjeta__colores" role="img" aria-label={t.tarjeta.colores(p.colores.length, p.colores.map((c) => datos.color(c.nombre).toLowerCase()).join(', '))}>
            {p.colores.map((c) => <i key={c.nombre} style={{ background: c.hex }} />)}
          </span>
        )}
      </div>
    </Link>
  )
}
