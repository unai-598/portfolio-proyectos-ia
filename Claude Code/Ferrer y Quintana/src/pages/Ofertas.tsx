import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import TarjetaProducto from '../components/TarjetaProducto'
import CuentaAtras from '../components/CuentaAtras'
import { useCuentaAtras } from '../hooks/useCuentaAtras'
import { categorias, productos } from '../data/products'
import { OFERTAS, ofertaDe } from '../data/ofertas'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

const conOferta = (tipo: 'flash' | 'temporada') =>
  productos.filter((p) => OFERTAS[p.id]?.tipo === tipo).sort((a, b) => ofertaDe(b.id)!.descuento - ofertaDe(a.id)!.descuento)

const MINIMOS = [0, 20, 30] as const

export default function Ofertas() {
  const { t, datos } = useIdioma()
  const o = t.ofertas
  useTitulo(t.titulos.ofertas)
  const cuenta = useCuentaAtras()
  const flash = useMemo(() => conOferta('flash'), [])
  const temporada = useMemo(() => conOferta('temporada'), [])
  const [cat, setCat] = useState('todas')
  const [minimo, setMinimo] = useState<number>(0)

  const categoriasConOferta = categorias.filter((c) => temporada.some((p) => p.categoria === c.slug))
  const visibles = temporada.filter((p) => (cat === 'todas' || p.categoria === cat) && ofertaDe(p.id)!.descuento >= minimo)
  const filtrado = cat !== 'todas' || minimo > 0

  return (
    <div className="ofertas">
      <header className="ofertas__cab">
        <div className="contenedor">
          <p className="ofertas__sobre">{o.sobre}</p>
          <h1>{o.titulo}</h1>
          <p className="ofertas__lead">{o.lead}</p>
        </div>
      </header>

      <section className="ofertas__flash on-dark" aria-labelledby="flash-t">
        <div className="contenedor">
          <div className="flash__cab">
            <div>
              <p className="ofertas__sobre ofertas__sobre--claro">{o.flash24}</p>
              <h2 id="flash-t">{o.flashT}</h2>
              <p className="flash__nota">{o.flashNota}</p>
            </div>
            <div className="flash__reloj">
              {cuenta.finalizada ? (
                <div className="flash__fin" role="status">
                  <p>{o.terminada}</p>
                  <button type="button" className="boton boton--principal-claro" onClick={cuenta.renovar}>{o.verNueva}</button>
                </div>
              ) : (
                <>
                  <p className="flash__reloj-t" aria-hidden="true">{o.terminaEn}</p>
                  <CuentaAtras c={cuenta} />
                </>
              )}
            </div>
          </div>
          {!cuenta.finalizada && (
            <ul className="rejilla-productos ofertas__rejilla" aria-label={o.flashAria}>
              {flash.map((p) => <li key={p.id}><TarjetaProducto p={p} /></li>)}
            </ul>
          )}
        </div>
      </section>

      <section className="ofertas__temporada contenedor" aria-labelledby="temp-t">
        <h2 id="temp-t">{o.temporadaT}</h2>
        <p className="seccion__intro">{o.temporadaIntro}</p>

        <div className="ofertas__filtros">
          <div role="group" aria-labelledby="f-cat">
            <span id="f-cat" className="ofertas__rotulo">{o.categoria}</span>
            <div className="ofertas__chips">
              <button type="button" aria-pressed={cat === 'todas'} onClick={() => setCat('todas')}>{o.todas}</button>
              {categoriasConOferta.map((c) => (
                <button key={c.slug} type="button" aria-pressed={cat === c.slug} onClick={() => setCat(c.slug)}>{datos.categoria(c.slug, c.nombre)}</button>
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby="f-dto">
            <span id="f-dto" className="ofertas__rotulo">{o.descuento}</span>
            <div className="ofertas__chips">
              {MINIMOS.map((m) => (
                <button key={m} type="button" aria-pressed={minimo === m} onClick={() => setMinimo(m)}>{m === 0 ? o.cualquiera : o.desde(m)}</button>
              ))}
            </div>
          </div>
        </div>
        <p className="ofertas__cuenta" role="status">{t.comun.prendas(visibles.length)}</p>

        {visibles.length > 0 ? (
          <ul className="rejilla-productos ofertas__rejilla">
            {visibles.map((p) => <li key={p.id}><TarjetaProducto p={p} /></li>)}
          </ul>
        ) : (
          <div className="ofertas__vacio">
            <p>{o.ninguna}</p>
            {filtrado && <button type="button" className="boton boton--contorno" onClick={() => { setCat('todas'); setMinimo(0) }}>{o.quitarFiltros}</button>}
          </div>
        )}
      </section>

      <section className="ofertas__pie contenedor">
        <p>{o.pie}</p>
        <Link to="/ayuda" className="enlace-boton">{o.enviosYCambios}</Link>
      </section>
    </div>
  )
}
