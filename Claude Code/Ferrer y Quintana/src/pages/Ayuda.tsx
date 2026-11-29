import { Link } from 'react-router-dom'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

export default function Ayuda() {
  const { t } = useIdioma()
  const a = t.ayuda
  useTitulo(t.titulos.ayuda)
  return (
    <div className="pagina contenedor ayuda">
      <h1>{a.enviosT}</h1>

      <section id="envios" aria-label={a.enviosT}>
        <p>{a.enviosP1}</p>
        <p>{a.enviosP2a}<Link to="/contacto">{a.enviosP2enlace}</Link>{a.enviosP2b}</p>
      </section>
    </div>
  )
}
