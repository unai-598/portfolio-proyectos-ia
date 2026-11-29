import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

export default function PreguntasFrecuentes() {
  const { t } = useIdioma()
  const f = t.faq
  useTitulo(t.titulos.faq)
  return (
    <div className="pagina contenedor ayuda">
      <h1>{f.titulo}</h1>

      <section id="faq" aria-label={f.titulo}>
        <div className="faq">
          {f.preguntas.map(([q, r]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{r}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
