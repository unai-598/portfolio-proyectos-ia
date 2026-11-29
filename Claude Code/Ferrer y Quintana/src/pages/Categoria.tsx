import { precioEfectivo } from '../data/ofertas'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import TarjetaProducto from '../components/TarjetaProducto'
import { categorias, productos, type Genero } from '../data/products'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'
import {
  aplicarFiltros, coloresDe, filtrosIniciales, hayFiltros, materialesDe, precioTope, tallasDe,
  type Filtros, type Orden,
} from '../lib/catalogo'

const FILTROS_POR_CLAVE = new Map<string, Filtros>()

function alternar(lista: string[], valor: string) {
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor]
}

function Panel({ id, f, setF, lista, onQuitar }: { id: string; f: Filtros; setF: (f: Filtros) => void; lista: typeof productos; onQuitar: () => void }) {
  const { t, datos, euros, locale } = useIdioma()
  const tallas = tallasDe(lista)
  const ordenar = (a: string, b: string) => a.localeCompare(b, locale)
  const colores = coloresDe(lista).sort((a, b) => ordenar(datos.color(a), datos.color(b)))
  const materiales = materialesDe(lista).sort((a, b) => ordenar(datos.material(a), datos.material(b)))
  const min = Math.floor(Math.min(...lista.map(precioEfectivo)) / 10) * 10
  const tope = precioTope(lista)
  return (
    <div className="filtros__contenido">
      <fieldset>
        <legend>{t.categoria.precio}</legend>
        <label htmlFor={`${id}-precio`}>{t.categoria.hasta(euros(f.precioMax))}</label>
        <input id={`${id}-precio`} type="range" min={min} max={tope} step={5} value={f.precioMax} onChange={(e) => setF({ ...f, precioMax: Number(e.target.value) })} />
      </fieldset>
      <fieldset>
        <legend>{t.categoria.talla}</legend>
        <div className="chips">
          {tallas.map((t) => (
            <label key={t} className="chip">
              <input type="checkbox" checked={f.tallas.includes(t)} onChange={() => setF({ ...f, tallas: alternar(f.tallas, t) })} />
              <span>{t}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t.categoria.color}</legend>
        {colores.map((c) => (
          <label key={c} className="opcion">
            <input type="checkbox" checked={f.colores.includes(c)} onChange={() => setF({ ...f, colores: alternar(f.colores, c) })} />
            {datos.color(c)}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>{t.categoria.material}</legend>
        {materiales.map((m) => (
          <label key={m} className="opcion">
            <input type="checkbox" checked={f.materiales.includes(m)} onChange={() => setF({ ...f, materiales: alternar(f.materiales, m) })} />
            {datos.material(m)}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>{t.categoria.disponibilidad}</legend>
        <label className="opcion">
          <input type="checkbox" checked={f.soloDisponibles} onChange={() => setF({ ...f, soloDisponibles: !f.soloDisponibles })} />
          {t.categoria.soloDisponibles}
        </label>
      </fieldset>
      {hayFiltros(f, lista) && <button type="button" className="enlace-boton" onClick={onQuitar}>{t.categoria.quitarFiltros}</button>}
    </div>
  )
}

function Listado({ slug }: { slug: string }) {
  const { t, datos } = useIdioma()
  const categoria = categorias.find((c) => c.slug === slug)!
  const nombreCat = datos.categoria(categoria.slug, categoria.nombre)
  const [params] = useSearchParams()
  const genero = params.get('genero') as Genero | null
  const lista = useMemo(
    () => productos.filter((p) => p.categoria === slug && (!genero || p.genero === genero)),
    [slug, genero]
  )
  // Los filtros se guardan por entrada del historial: al volver atrás desde una ficha, el listado queda como estaba.
  const { key } = useLocation()
  const [f, setF] = useState<Filtros>(() => FILTROS_POR_CLAVE.get(key) ?? filtrosIniciales(lista))
  useEffect(() => { FILTROS_POR_CLAVE.set(key, f) }, [key, f])
  const [abierto, setAbierto] = useState(false)
  const reducir = useReducedMotion()
  const botonFiltros = useRef<HTMLButtonElement>(null)
  const dialogo = useRef<HTMLElement>(null)
  const resultados = useMemo(() => aplicarFiltros(lista, f, datos.busqueda), [lista, f, datos])
  const quitar = () => setF(filtrosIniciales(lista))

  useTitulo(nombreCat)
  useEffect(() => {
    if (!abierto) return
    const boton = botonFiltros.current
    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const enfocables = () => Array.from(dialogo.current?.querySelectorAll<HTMLElement>('button, input, select, [href]') ?? [])
    enfocables()[0]?.focus()
    const teclas = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return setAbierto(false)
      if (e.key !== 'Tab') return
      const el = enfocables()
      if (!el.length) return
      const primero = el[0], ultimo = el[el.length - 1]
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus() }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus() }
    }
    window.addEventListener('keydown', teclas)
    return () => {
      window.removeEventListener('keydown', teclas)
      document.body.style.overflow = previo
      boton?.focus()
    }
  }, [abierto])

  return (
    <div className="contenedor categoria">
      <nav aria-label={t.comun.ruta} className="migas">
        <Link to="/">{t.comun.inicio}</Link>
        {genero && <> / <Link to={`/${genero}`}>{genero === 'hombre' ? t.layout.hombre : t.layout.mujer}</Link></>}
        {' '}/ <span aria-current="page">{nombreCat}</span>
      </nav>
      <h1>{nombreCat}</h1>
      <p className="categoria__intro">{t.categoria.intro}</p>

      <div className="herramientas">
        <div className="busqueda">
          <label htmlFor="busqueda" className="sr-only">{t.categoria.buscarEn(nombreCat)}</label>
          <input id="busqueda" type="search" placeholder={t.categoria.buscarPh} value={f.texto} onChange={(e) => setF({ ...f, texto: e.target.value })} />
        </div>
        <div className="orden">
          <label htmlFor="orden">{t.categoria.ordenar}</label>
          <select id="orden" value={f.orden} onChange={(e) => setF({ ...f, orden: e.target.value as Orden })}>
            <option value="novedades">{t.categoria.ordNovedades}</option>
            <option value="precio-asc">{t.categoria.ordMenor}</option>
            <option value="precio-desc">{t.categoria.ordMayor}</option>
          </select>
        </div>
        <button ref={botonFiltros} type="button" className="boton boton--filtros" onClick={() => setAbierto(true)} aria-expanded={abierto} aria-controls="panel-filtros-movil">{t.categoria.filtros}</button>
      </div>

      <div className="contador-fila">
        <p className="contador" role="status" aria-live="polite">
          {t.comun.prendas(resultados.length)}
        </p>
        <ul className="activos" aria-label={t.categoria.aplicados}>
          {([...f.tallas.map((v) => ['tallas', v, t.categoria.tallaN(v)]), ...f.colores.map((v) => ['colores', v, datos.color(v)]), ...f.materiales.map((v) => ['materiales', v, datos.material(v)])] as [string, string, string][]).map(([k, v, tx]) => (
            <li key={k + v}>
              <button type="button" onClick={() => setF({ ...f, [k]: f[k as 'tallas' | 'colores' | 'materiales'].filter((x) => x !== v) })} aria-label={t.categoria.quitarFiltro(tx)}>{tx} <span aria-hidden="true">×</span></button>
            </li>
          ))}
        </ul>
      </div>

      <div className="categoria__cuerpo">
        <aside className="filtros filtros--escritorio" aria-label={t.categoria.filtros}>
          <Panel id="esc" f={f} setF={setF} lista={lista} onQuitar={quitar} />
        </aside>

        <div>
          {resultados.length === 0 ? (
            <div className="vacio">
              <h2>{t.categoria.ninguna}</h2>
              <p>{t.categoria.ningunaP}</p>
              <button type="button" className="boton" onClick={quitar}>{t.categoria.quitarFiltros}</button>
            </div>
          ) : (
            <ul className="rejilla-productos rejilla-productos--3">
              {resultados.map((p) => <li key={p.id}><TarjetaProducto p={p} nivel={2} /></li>)}
            </ul>
          )}
        </div>
      </div>

      <AnimatePresence>
        {abierto && (
          <>
            <motion.div className="velo" onClick={() => setAbierto(false)} initial={reducir ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside
              ref={dialogo}
              id="panel-filtros-movil" className="filtros filtros--movil" role="dialog" aria-modal="true" aria-label={t.categoria.filtros}
              initial={reducir ? false : { x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="filtros__cabecera">
                <h2>{t.categoria.filtros}</h2>
                <button type="button" className="enlace-boton" onClick={() => setAbierto(false)}>{t.comun.cerrar}</button>
              </div>
              <Panel id="mov" f={f} setF={setF} lista={lista} onQuitar={quitar} />
              <button type="button" className="boton" onClick={() => setAbierto(false)}>{t.categoria.ver(resultados.length)}</button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Categoria() {
  const { slug = '' } = useParams()
  const { t } = useIdioma()
  if (!categorias.some((c) => c.slug === slug)) {
    return (
      <div className="pagina contenedor">
        <h1>{t.comun.noCatalogo}</h1>
        <p><Link to="/" className="boton" style={{ marginTop: 16 }}>{t.comun.volverPortada}</Link></p>
      </div>
    )
  }
  return <Listado key={slug} slug={slug} />
}
