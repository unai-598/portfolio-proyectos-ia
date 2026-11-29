import { Link } from 'react-router-dom'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

const IMG = '/img/historia/'

export default function Historia() {
  const { t } = useIdioma()
  const h = t.historia
  useTitulo(t.titulos.historia)
  return (
    <div className="historia">
      <header className="hist-hero contenedor">
        <div className="hist-hero__texto" data-revela>
          <p className="hist-sobre">{h.sobre}</p>
          <h1>{h.titulo}</h1>
          <p className="hist-lead">{h.lead}</p>
        </div>
        <figure className="hist-foto hist-hero__foto" data-revela>
          <img src={`${IMG}taller-1974.webp`} width="1500" height="1000" alt={h.tallerAlt} />
          <figcaption>{h.tallerPie}</figcaption>
        </figure>
      </header>

      <section className="hist-bloque contenedor hist-dos" aria-labelledby="h-origen">
        <div className="hist-dos__texto" data-revela>
          <p className="hist-sobre">1974</p>
          <h2 id="h-origen">{h.origenT}</h2>
          <p>{h.origenP1a}<em>{h.origenP1cita}</em>{h.origenP1b}</p>
          <p>{h.origenP2}</p>
          <p className="hist-nota">{h.origenNota}</p>
        </div>
        <figure className="hist-foto" data-revela>
          <img src={`${IMG}patrones.webp`} width="1500" height="1000" loading="lazy" alt={h.patronesAlt} />
          <figcaption>{h.patronesPie}</figcaption>
        </figure>
      </section>

      <blockquote className="hist-cita" data-revela>
        <p>{h.cita}</p>
        <cite>{h.citaAutor}</cite>
      </blockquote>

      <section className="hist-cifras contenedor" aria-label={h.cifrasAria} data-revela>
        {h.cifras.map(([n, texto]) => (
          <div key={n} className="hist-cifra">
            <strong>{n}</strong>
            <span>{texto}</span>
          </div>
        ))}
      </section>

      <section className="hist-bloque contenedor hist-dos hist-dos--inversa" aria-labelledby="h-oficio">
        <div className="hist-dos__texto" data-revela>
          <p className="hist-sobre">{h.oficioSobre}</p>
          <h2 id="h-oficio">{h.oficioT}</h2>
          <p>{h.oficioP1}</p>
          <p>{h.oficioP2}</p>
          <ul className="hist-lista">
            {h.oficioLista.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
        <figure className="hist-foto" data-revela>
          <img src={`${IMG}telas-tijeras.webp`} width="1500" height="1000" loading="lazy" alt={h.telasAlt} />
          <figcaption>{h.telasPie}</figcaption>
        </figure>
      </section>

      <section className="hist-linea contenedor" aria-labelledby="h-linea">
        <div className="hist-linea__cab" data-revela>
          <p className="hist-sobre">{h.lineaSobre}</p>
          <h2 id="h-linea">{h.lineaT}</h2>
          <p>{h.lineaP}</p>
        </div>
        <ol className="hist-hitos">
          {h.hitos.map(([a, titulo, p]) => (
            <li key={a} className="hist-hito" data-revela>
              <span className="hist-hito__a">{a}</span>
              <h3>{titulo}</h3>
              <p>{p}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="hist-banda" aria-labelledby="h-tiendas">
        <div className="contenedor">
          <div className="hist-banda__cab" data-revela>
            <p className="hist-sobre">{h.casasSobre}</p>
            <h2 id="h-tiendas">{h.casasT}</h2>
            <p>{h.casasP}</p>
          </div>
          <div className="hist-pareja">
            <figure className="hist-foto" data-revela>
              <img src={`${IMG}primera-tienda.webp`} width="1500" height="1000" loading="lazy" alt={h.madridAlt} />
              <figcaption><strong>{h.madridPieB}</strong>{h.madridPie}</figcaption>
            </figure>
            <figure className="hist-foto" data-revela>
              <img src={`${IMG}tienda-sevilla.webp`} width="1500" height="1000" loading="lazy" alt={h.sevillaAlt} />
              <figcaption><strong>{h.sevillaPieB}</strong>{h.sevillaPie}</figcaption>
            </figure>
          </div>
          <p className="hist-enlace" data-revela><Link to="/tiendas">{h.verHorarios}</Link></p>
        </div>
      </section>

      <section className="hist-bloque contenedor" aria-labelledby="h-valores">
        <div className="hist-linea__cab" data-revela>
          <p className="hist-sobre">{h.valoresSobre}</p>
          <h2 id="h-valores">{h.valoresT}</h2>
        </div>
        <div className="hist-valores" data-revela>
          {h.valores.map(([titulo, p]) => (
            <article key={titulo} className="hist-valor">
              <h3>{titulo}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="hist-bloque contenedor hist-dos" aria-labelledby="h-comunidad">
        <figure className="hist-foto" data-revela>
          <img src={`${IMG}prueba-1990.webp`} width="1500" height="1000" loading="lazy" alt={h.pruebaAlt} />
          <figcaption>{h.pruebaPie}</figcaption>
        </figure>
        <div className="hist-dos__texto" data-revela>
          <p className="hist-sobre">{h.personasSobre}</p>
          <h2 id="h-comunidad">{h.personasT}</h2>
          <p>{h.personasP1}</p>
          <p>{h.personasP2}</p>
        </div>
      </section>

      <section className="hist-bloque contenedor hist-dos hist-dos--inversa" aria-labelledby="h-futuro">
        <div className="hist-dos__texto" data-revela>
          <p className="hist-sobre">{h.mananaSobre}</p>
          <h2 id="h-futuro">{h.mananaT}</h2>
          <p>{h.mananaP1}</p>
          <p>{h.mananaP2}</p>
        </div>
        <figure className="hist-foto" data-revela>
          <img src={`${IMG}taller-hoy.webp`} width="1500" height="1000" loading="lazy" alt={h.hoyAlt} />
          <figcaption>{h.hoyPie}</figcaption>
        </figure>
      </section>

      <section className="hist-cierre" aria-labelledby="h-cierre">
        <div className="contenedor" data-revela>
          <h2 id="h-cierre">{h.cierreT}</h2>
          <p>{h.cierreP}</p>
          <div className="hist-cierre__botones">
            <Link className="boton boton--principal-claro" to="/tiendas">{h.visitar}</Link>
            <Link className="boton boton--claro" to="/hombre">{h.verHombre}</Link>
            <Link className="boton boton--claro" to="/mujer">{h.verMujer}</Link>
          </div>
          <p className="hist-nota hist-nota--claro">{h.cierreNota}</p>
        </div>
      </section>
    </div>
  )
}
