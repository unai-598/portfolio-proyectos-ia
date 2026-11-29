import { useIdioma } from '../i18n/IdiomaContext'
import { textoEstrellas } from '../data/resenas'

const ESTRELLA = 'M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z'

function Fila() {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={ESTRELLA} /></svg>
      ))}
    </>
  )
}

interface Props {
  /** Valor de 0 a 5 (admite decimales: relleno parcial). */
  valor: number
  tamano?: 'sm' | 'md' | 'lg'
  /** Si es false, se oculta a lectores de pantalla (cuando el texto de al lado ya lo dice). */
  etiqueta?: boolean
}

/** Cinco estrellas con relleno parcial. Solo decorativas para el árbol de accesibilidad salvo la etiqueta global. */
export default function Estrellas({ valor, tamano = 'md', etiqueta = true }: Props) {
  const { idioma, locale } = useIdioma()
  const pct = Math.max(0, Math.min(5, valor)) * 20
  const aria = etiqueta ? { role: 'img' as const, 'aria-label': textoEstrellas(valor, idioma, locale) } : { 'aria-hidden': true as const }
  return (
    <span className={`estrellas estrellas--${tamano}`} {...aria}>
      <span className="estrellas__base" aria-hidden="true"><Fila /></span>
      <span className="estrellas__lleno" aria-hidden="true" style={{ width: `${pct}%` }}><Fila /></span>
    </span>
  )
}
