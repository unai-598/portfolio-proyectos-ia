import type { CuentaAtras as Cuenta } from '../hooks/useCuentaAtras'
import { useIdioma } from '../i18n/IdiomaContext'

const dos = (n: number) => String(n).padStart(2, '0')

/** Dígitos en tarjetitas. Silencioso para lectores: solo el rótulo cambia cada minuto. */
export default function CuentaAtras({ c, compacta = false }: { c: Cuenta; compacta?: boolean }) {
  const { t } = useIdioma()
  const celdas: [string, number][] = [[t.cuentaAtras.horas, c.horas], [t.cuentaAtras.min, c.minutos], [t.cuentaAtras.seg, c.segundos]]
  return (
    <div className={`cuenta${compacta ? ' cuenta--compacta' : ''}`} role="timer" aria-label={c.texto}>
      {celdas.map(([t, v]) => (
        <div key={t} className="cuenta__celda" aria-hidden="true">
          <span className="cuenta__num">{dos(v)}</span>
          <span className="cuenta__etq">{t}</span>
        </div>
      ))}
    </div>
  )
}
