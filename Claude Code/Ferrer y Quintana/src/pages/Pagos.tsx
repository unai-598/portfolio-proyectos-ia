import { Link } from 'react-router-dom'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

export default function Pagos() {
  const { t } = useIdioma()
  const p = t.pagos
  useTitulo(t.titulos.pagos)
  return (
    <div className="pagina contenedor pagos ayuda">
      <h1>{p.titulo}</h1>
      <p className="pagos__intro">{p.intro}</p>
      <p className="pagos__nota">{p.nota}</p>

      <ul className="pagos__rejilla">
        {p.metodos.map((m) => (
          <li key={m.id} id={m.id} className="pagos__tarjeta">
            <h2>{m.nombre}</h2>
            <p>{m.resumen}</p>
            <ul>
              {m.detalles.map((d) => <li key={d}>{d}</li>)}
            </ul>
          </li>
        ))}
      </ul>

      <section id="seguridad" aria-labelledby="seguridad-t">
        <h2 id="seguridad-t">{p.seguroT}</h2>
        <p>{p.seguroP}</p>
      </section>

      <section id="faq-pagos" aria-labelledby="faq-pagos-t">
        <h2 id="faq-pagos-t">{p.faqT}</h2>
        <div className="faq">
          {p.preguntas.map(([q, r]) => (
            <details key={q}><summary>{q}</summary><p>{r}</p></details>
          ))}
        </div>
      </section>

      <p className="pagos__cierre">
        {p.cierreA}<Link to="/contacto">{p.cierreEscribanos}</Link>{p.cierreB}<Link to="/ayuda">{p.cierreAyuda}</Link>{p.cierreC}
      </p>
    </div>
  )
}
