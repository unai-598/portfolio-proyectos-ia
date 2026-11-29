import { Link, useLocation } from 'react-router-dom'
import { categorias, productos, type Genero } from '../data/products'
import TarjetaProducto from '../components/TarjetaProducto'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

export default function GeneroPage() {
  const { pathname } = useLocation()
  const { t, datos } = useIdioma()
  const g = pathname.replace('/', '') as Genero
  const titulo = g === 'hombre' ? t.titulos.hombre : g === 'mujer' ? t.titulos.mujer : g

  useTitulo(titulo)

  if (g !== 'hombre' && g !== 'mujer') {
    return (
      <div className="pagina contenedor">
        <h1>{t.comun.noCatalogo}</h1>
        <p><Link to="/" className="boton">{t.comun.volverPortada}</Link></p>
      </div>
    )
  }

  const categoriasFiltradas = categorias.filter((cat) =>
    productos.some((p) => p.categoria === cat.slug && p.genero === g)
  )

  return (
    <div className="contenedor genero">
      <nav aria-label={t.comun.ruta} className="migas">
        <Link to="/">{t.comun.inicio}</Link> / <span aria-current="page">{titulo}</span>
      </nav>
      <h1>{titulo}</h1>

      {categoriasFiltradas.map((cat) => {
        const lista = productos.filter((p) => p.categoria === cat.slug && p.genero === g).slice(0, 4)
        return (
          <section key={cat.slug} className="seccion genero__seccion" aria-labelledby={`cat-${cat.slug}`}>
            <div className="genero__cabecera">
              <h2 id={`cat-${cat.slug}`}>{datos.categoria(cat.slug, cat.nombre)}</h2>
              <Link to={`/categoria/${cat.slug}?genero=${g}`} className="enlace-boton">
                {t.categoria.verTodo}
              </Link>
            </div>
            <ul className="rejilla-productos" data-revela>
              {lista.map((p) => <li key={p.id}><TarjetaProducto p={p} /></li>)}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
