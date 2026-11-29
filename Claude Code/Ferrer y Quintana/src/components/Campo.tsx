import { useIdioma } from '../i18n/IdiomaContext'

export default function Campo({ id, etiqueta, error, ayuda, obligatorio, children }: { id: string; etiqueta: string; error?: string; ayuda?: string; obligatorio?: boolean; children: React.ReactNode }) {
  const { t } = useIdioma()
  return (
    <div className={`campo${error ? ' campo--error' : ''}`}>
      <label htmlFor={id}>{etiqueta}{obligatorio && <span className="campo__obligatorio">{t.campos.obligatorio}</span>}</label>
      {children}
      {ayuda && !error && <p className="campo__ayuda" id={`${id}-ayuda`}>{ayuda}</p>}
      {error && <p className="error-campo" id={`${id}-error`}>{error}</p>}
    </div>
  )
}
