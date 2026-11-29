import { DETALLES, fraseModelo, type ParteComposicion } from '../data/detalles'
import { useIdioma } from '../i18n/IdiomaContext'

function agrupar(partes: ParteComposicion[]) {
  const grupos: { parte: string; items: ParteComposicion[] }[] = []
  for (const p of partes) {
    const g = grupos.find((x) => x.parte === p.parte)
    if (g) g.items.push(p)
    else grupos.push({ parte: p.parte, items: [p] })
  }
  return grupos
}

/** Línea discreta bajo el selector de talla. */
export function AlturaModelo({ id }: { id: string }) {
  const { idioma } = useIdioma()
  const m = DETALLES[id]?.modelo
  if (!m) return null
  return (
    <p className="modelo-altura">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4" /></svg>
      <span>{fraseModelo(m, idioma === 'en' ? 'en' : 'es')}</span>
    </p>
  )
}

/** Contenido del acordeón "Composición y cuidados". */
export default function DetallesProducto({ id }: { id: string }) {
  const { t, datos } = useIdioma()
  const T = t.detalles
  const d = DETALLES[id]
  if (!d) return null
  return (
    <div className="detalles">
      <h3 className="detalles__t">{T.composicion}</h3>
      <dl className="detalles__lista">
        {agrupar(d.composicion).map((g) => (
          <div key={g.parte} className="detalles__fila">
            <dt>{datos.parte(g.parte)}</dt>
            <dd>{g.items.map((p) => (p.porcentaje != null ? T.porcentaje(p.porcentaje, datos.materialDetalle(p.material)) : datos.materialDetalle(p.material))).join(', ')}</dd>
          </div>
        ))}
      </dl>
      <h3 className="detalles__t">{T.cuidados}</h3>
      <ul className="detalles__cuidados">
        {d.cuidados.map((x) => <li key={x}>{datos.cuidado(x)}</li>)}
      </ul>
      <p className="detalles__origen"><strong>{T.origen}:</strong> {datos.origen(d.origen)}.<span>{T.nota}</span></p>
    </div>
  )
}
