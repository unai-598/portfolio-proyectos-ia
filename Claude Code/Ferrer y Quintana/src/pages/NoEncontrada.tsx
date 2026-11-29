import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useIdioma, useTitulo } from '../i18n/IdiomaContext'

export default function NoEncontrada() {
  const { t } = useIdioma()
  useTitulo(t.titulos.noEncontrada)
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])
  return (
    <div className="pagina contenedor">
      <h1>{t.comun.noCatalogo}</h1>
      <p><Link to="/" className="boton">{t.comun.volverPortada}</Link></p>
    </div>
  )
}
