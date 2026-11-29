import { useIdioma, useTitulo } from '../i18n/IdiomaContext'
import { tiendas } from '../data/tiendas'

const EMAIL_CONTACTO = tiendas[0].email

export default function Legal() {
  const { t } = useIdioma()
  const l = t.legal
  useTitulo(t.titulos.legal)
  return (
    <div className="pagina contenedor legal">
      <h1>{l.titulo}</h1>
      <p className="legal__demo" role="note">{l.demo}</p>

      <section id="aviso" aria-labelledby="aviso-t">
        <h2 id="aviso-t">{l.avisoT}</h2>
        <p>{l.avisoP1}</p>
        <p>{l.avisoP2}</p>
      </section>

      <section id="privacidad" aria-labelledby="priv-t">
        <h2 id="priv-t">{l.privT}</h2>
        <h3>{l.finalidadT}</h3>
        <p>{l.finalidadP}</p>
        <h3>{l.baseT}</h3>
        <p>{l.baseP}</p>
        <h3>{l.datosT}</h3>
        <p>{l.datosP}</p>
        <h3>{l.chatT}</h3>
        <p>{l.chatP}</p>
        <h3>{l.plazosT}</h3>
        <p>{l.plazosP}</p>
        <h3>{l.derechosT}</h3>
        <p>{l.derechosA}<a href={`mailto:${EMAIL_CONTACTO}`}>{EMAIL_CONTACTO}</a>{l.derechosB}</p>
      </section>

      <section id="cookies" aria-labelledby="cookies-t">
        <h2 id="cookies-t">{l.cookiesT}</h2>
        <p>{l.cookiesP1}</p>
        <p>{l.cookiesP2}</p>
      </section>
    </div>
  )
}
