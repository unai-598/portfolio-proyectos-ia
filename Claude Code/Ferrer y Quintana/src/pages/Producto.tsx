import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Resenas, { ResumenValoracion, irAResenas } from '../components/Resenas'
import Marcador from '../components/Marcador'
import TarjetaProducto from '../components/TarjetaProducto'
import { useCesta } from '../cart/CartContext'
import { productoPorId, productos, nombreCategoria, type Producto } from '../data/products'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'
import { ofertaDe, precioEfectivo } from '../data/ofertas'
import { useCuentaAtras } from '../hooks/useCuentaAtras'
import CuentaAtras from '../components/CuentaAtras'
import { GALERIA_EXTRA } from '../data/galeria'
import VisorZoom from '../components/VisorZoom'
import DetallesProducto, { AlturaModelo } from '../components/DetallesProducto'

const VISTAS = ['Vista frontal', 'Detalle del tejido', 'Vista de espalda']


function Ficha({ p }: { p: Producto }) {
  const cesta = useCesta()
  const { t, datos, euros2 } = useIdioma()
  const pr = t.producto
  const nombre = datos.nombre(p)
  const nombreCat = datos.categoria(p.categoria, nombreCategoria(p.categoria))
  const etiquetaVista = (v: string) => pr.etiquetasVista[v] ?? v
  const unica = p.tallas.length === 1 && p.tallas[0].talla === 'Única'
  const [color, setColor] = useState(p.colores[0].nombre)
  const [talla, setTalla] = useState<string | null>(unica ? 'Única' : null)
  const [vista, setVista] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const oferta = ofertaDe(p.id)
  const cuenta = useCuentaAtras()
  const extra = GALERIA_EXTRA[p.id]
  const vistas = [VISTAS[0], ...(extra?.map(([, etiqueta]) => etiqueta) ?? [])]
  const srcVista = (i: number) => (i === 0 ? p.image : extra?.[i - 1]?.[0] ?? null)
  const hex = p.colores.find((c) => c.nombre === color)!.hex
  const agotado = !p.tallas.some((t) => t.disponible)
  const relacionados = productos.filter((x) => x.categoria === p.categoria && x.id !== p.id).slice(0, 4)

  useTitulo(nombre)

  // /producto/:id#resenas abre directamente en las reseñas (con foco)
  const { hash } = useLocation()
  useEffect(() => {
    if (hash === '#resenas') { const f = window.setTimeout(irAResenas, 60); return () => window.clearTimeout(f) }
  }, [hash])

  const anadir = () => {
    if (!talla) { setAviso(''); setError(pr.elijaTalla); return }
    setError('')
    cesta.anadir({ productoId: p.id, talla, color })
    setAviso(pr.anadido)
    cesta.abrir()
  }

  return (
    <div className="contenedor ficha">
      <nav aria-label={t.comun.ruta} className="migas">
        <Link to="/">{t.comun.inicio}</Link> / <Link to={`/categoria/${p.categoria}`}>{nombreCat}</Link> / <span aria-current="page">{nombre}</span>
      </nav>

      <div className="ficha__cuerpo">
        <div className="galeria">
          <div className="galeria__principal">
            <button type="button" className="galeria__zoom" aria-label={pr.ampliar} aria-haspopup="dialog" onClick={() => setZoom(true)}>
              <Marcador color={hex} etiqueta={vista === 0 ? nombre : pr.vista(nombre, etiquetaVista(vistas[vista]).toLowerCase())} src={srcVista(vista)} inmediata />
              <span className="galeria__zoom-aviso" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5M11 8.5v5M8.5 11h5" /></svg>{pr.ampliarCorto}</span>
            </button>
          </div>
          {zoom && (
            <VisorZoom
              indice={vista}
              onCambiar={setVista}
              onCerrar={() => setZoom(false)}
              vistas={vistas.map((v, i) => ({ src: srcVista(i), color: hex, etiqueta: i === 0 ? nombre : pr.vista(nombre, etiquetaVista(v).toLowerCase()) }))}
            />
          )}
          {vistas.length > 1 && (
            <ul className="galeria__mini">
              {vistas.map((v, i) => (
                <li key={v}>
                  <button type="button" onClick={() => setVista(i)} aria-label={etiquetaVista(v)} aria-pressed={vista === i} className={vista === i ? 'activa' : ''}>
                    <Marcador color={hex} src={srcVista(i)} inmediata />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="ficha__info">
          <h1>{nombre}</h1>
          <ResumenValoracion id={p.id} />
          {oferta ? (
            <div className="ficha__oferta">
              <p className="ficha__precio ficha__precio--oferta">
                <span className="sr-only">{t.tarjeta.rebajado}</span><strong>{euros2(precioEfectivo(p))}</strong>
                <span className="sr-only">{t.tarjeta.original}</span><s>{euros2(p.precio)}</s>
                <span className="ficha__dto">{t.tarjeta.etiquetaDescuento(oferta.descuento)}</span>
              </p>
              <p className="ficha__ahorro">{pr.ahorra(euros2(p.precio - precioEfectivo(p)))}</p>
              {oferta.tipo === 'flash' && (
                <div className="ficha__flash">
                  <p className="ficha__flash-t">{pr.flash24}</p>
                  {cuenta.finalizada
                    ? <p>{pr.flashFin}<button type="button" className="enlace-boton" onClick={cuenta.renovar}>{pr.verNueva}</button></p>
                    : <CuentaAtras c={cuenta} compacta />}
                  <p className="ficha__flash-n">{pr.flashNota}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="ficha__precio">{euros2(p.precio)}</p>
          )}
          <p>{datos.descripcionLarga(p)}</p>
          
          <fieldset className="selector">
            <legend>{pr.color(datos.color(color))}</legend>
            <div className="colores">
              {p.colores.map((c) => (
                <label key={c.nombre} className="muestra">
                  <input type="radio" name="color" checked={color === c.nombre} onChange={() => setColor(c.nombre)} />
                  <span style={{ background: c.hex }} title={datos.color(c.nombre)}><span className="sr-only">{datos.color(c.nombre)}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          {!unica && (
            <fieldset className="selector" aria-describedby={error ? 'error-talla' : undefined}>
              <legend>{pr.talla}</legend>
              <div className="chips">
                {p.tallas.map((x) => (
                  <label key={x.talla} className={`chip${x.disponible ? '' : ' chip--agotada'}`}>
                    <input type="radio" name="talla" disabled={!x.disponible} checked={talla === x.talla} onChange={() => { setTalla(x.talla); setError('') }} />
                    <span>{x.talla}{!x.disponible && <span className="sr-only">{pr.agotadaLector}</span>}</span>
                  </label>
                ))}
              </div>
              {error && <p id="error-talla" className="error-campo" role="alert">{error}</p>}
            </fieldset>
          )}

          <AlturaModelo id={p.id} />

          <button type="button" className="boton ficha__anadir" onClick={anadir} disabled={agotado}>
            {agotado ? t.comun.agotado : pr.anadir}
          </button>
          <p className="ficha__aviso" role="status">{aviso}</p>

          <ul className="confianza">
            <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 108-8H7M7 4L4 7l3 3" /></svg>{pr.confianza[0]}</li>
            <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" /></svg>{pr.confianza[1]}</li>
            <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11h14v9H5zM8 11V8a4 4 0 018 0v3" /></svg>{pr.confianza[2]}</li>
          </ul>

          <div className="acordeon">
            <details open>
              <summary>{pr.composicionT}</summary>
              <DetallesProducto id={p.id} />
            </details>
            <details>
              <summary>{pr.envioT}</summary>
              <p>{pr.envioP}</p>
            </details>
            <details>
              <summary>{pr.cambiosT}</summary>
              <p>{pr.cambiosP}</p>
            </details>
          </div>
        </div>
      </div>

      <Resenas id={p.id} />

      {relacionados.length > 0 && (
        <section aria-labelledby="rel-t" className="ficha__rel">
          <h2 id="rel-t">{pr.otras(nombreCat.toLowerCase())}</h2>
          <ul className="rejilla-productos">
            {relacionados.map((r) => <li key={r.id}><TarjetaProducto p={r} decimales /></li>)}
          </ul>
        </section>
      )}
    </div>
  )
}

export default function Producto() {
  const { id = '' } = useParams()
  const p = productoPorId(id)
  if (!p) return <ProductoNoEncontrado />
  return <Ficha key={p.id} p={p} />
}

function ProductoNoEncontrado() {
  const { t } = useIdioma()
  useTitulo(t.titulos.noEncontrada)
  return (
    <div className="pagina contenedor">
      <h1>{t.comun.noCatalogo}</h1>
      <p><Link to="/" className="boton">{t.comun.volverPortada}</Link></p>
    </div>
  )
}
