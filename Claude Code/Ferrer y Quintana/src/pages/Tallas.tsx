import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

export default function Tallas() {
  const { t } = useIdioma()
  const a = t.tallas
  useTitulo(t.titulos.tallas)
  return (
    <div className="pagina contenedor ayuda">
      <h1>{a.titulo}</h1>

      <section id="tallas" aria-labelledby="tallas-t">
        <h2 id="tallas-t">{a.tablaT}</h2>
        <p>{a.intro}</p>
        <div className="tabla-scroll" tabIndex={0} role="region" aria-label={a.tablaAria}>
          <table>
            <caption className="sr-only">{a.tablaCaption}</caption>
            <thead>
              <tr>{a.cols.map((x) => <th key={x} scope="col">{x}</th>)}</tr>
            </thead>
            <tbody>
              {a.tallas.map(([c, s, h, m]) => (
                <tr key={c}><th scope="row">{c}</th><td>{s}</td><td>{h}</td><td>{m}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
