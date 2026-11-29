import { useState } from 'react'
import { tiendas, type Tienda } from '../data/tiendas'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

function FichaTienda({ t: tienda }: { t: Tienda }) {
  const { t: d, datos } = useIdioma()
  const t = tienda
  const tr = datos.tienda(tienda)
  const [copiado, setCopiado] = useState<'' | 'ok' | 'error'>('')

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(t.direccion)
      setCopiado('ok')
    } catch {
      setCopiado('error')
    }
  }

  return (
    <article className="tienda" aria-labelledby={`t-${t.id}`}>
      <div>
        <h2 id={`t-${t.id}`}>{tr.nombre}, {t.ciudad}</h2>
        <address>
          <p>{t.direccion}</p>
          <p><a href={t.telefonoHref}>{t.telefono}</a></p>
          <p><a href={`mailto:${t.email}`}>{t.email}</a></p>
          <p>{tr.horario}</p>
        </address>
        <h3>{d.tiendas.comoLlegar}</h3>
        <ul>{tr.comoLlegar.map((l) => <li key={l}>{l}</li>)}</ul>
        <div className="tienda__botones">
          <a href={t.telefonoHref} className="boton">{d.tiendas.llamar}</a>
          <button type="button" className="boton boton--contorno" onClick={copiar}>{d.tiendas.copiar}</button>
        </div>
        <p role="status" className="tienda__estado">{copiado === 'ok' ? d.tiendas.copiada : copiado === 'error' ? d.tiendas.noCopiada : ''}</p>
      </div>
    </article>
  )
}

export default function Tiendas() {
  const { t } = useIdioma()
  useTitulo(t.titulos.tiendas)
  return (
    <div className="pagina contenedor">
      <h1>{t.tiendas.titulo}</h1>
      <p>{t.tiendas.intro}</p>
      <div className="tiendas">
        {tiendas.map((t) => <FichaTienda key={t.id} t={t} />)}
      </div>
    </div>
  )
}
