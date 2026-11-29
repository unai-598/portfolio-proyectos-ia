import { useIdioma } from '../i18n/IdiomaContext'

interface Opinion { q: string; n: string; c: string; e: number }

const TEXTOS: Record<'es' | 'en', { region: string; estrellas: (n: number) => string; items: Opinion[] }> = {
  es: {
    region: 'Opiniones de clientes',
    estrellas: (n) => `${n} de 5 estrellas`,
    items: [
      { q: 'La americana me la pongo igual en una boda que en una comida de domingo. Lleva ocho años conmigo.', n: 'Álvaro M.', c: 'Cliente desde 2016', e: 5 },
      { q: 'Me atendieron sin prisa y me ajustaron el largo en el momento. Eso ya no se ve.', n: 'Marta R.', c: 'Tienda de Madrid', e: 5 },
      { q: 'Los mocasines han envejecido mejor que cualquier otro zapato que haya tenido.', n: 'Javier S.', c: 'Cliente en Sevilla', e: 5 },
      { q: 'Dudaba con la talla y devolví la primera sin ningún problema. La segunda me sienta perfecta.', n: 'Lucía P.', c: 'Cliente en Valencia desde 2020', e: 5 },
      { q: 'El jersey de cachemir sigue como el primer día después de cinco inviernos.', n: 'Carmen T.', c: 'Cliente en Bilbao', e: 5 },
      { q: 'Me asesoraron para el traje de mi boda sin intentar venderme nada de más. Volveré.', n: 'Rodrigo L.', c: 'Cliente en Madrid desde 2012', e: 5 },
      { q: 'Se nota el trabajo de taller: costuras limpias y un forro que no se arruga.', n: 'Inés G.', c: 'Cliente en Zaragoza', e: 4 },
      { q: 'Regalé una bufanda y me la cambiaron por otro color en treinta días, sin preguntas.', n: 'Pablo V.', c: 'Cliente en Málaga desde 2018', e: 5 },
    ],
  },
  en: {
    region: 'Customer reviews',
    estrellas: (n) => `${n} out of 5 stars`,
    items: [
      { q: 'I wear the blazer to weddings and Sunday lunches alike. It has been with me for eight years.', n: 'Álvaro M.', c: 'Customer since 2016', e: 5 },
      { q: 'They took their time with me and adjusted the length on the spot. You rarely see that anymore.', n: 'Marta R.', c: 'Madrid store', e: 5 },
      { q: 'The loafers have aged better than any other shoe I have owned.', n: 'Javier S.', c: 'Customer in Seville', e: 5 },
      { q: 'I was unsure about the size and returned the first one with no fuss. The second fits perfectly.', n: 'Lucía P.', c: 'Customer in Valencia since 2020', e: 5 },
      { q: 'The cashmere jumper looks as good as on day one after five winters.', n: 'Carmen T.', c: 'Customer in Bilbao', e: 5 },
      { q: 'They advised me on my wedding suit without pushing anything extra. I will be back.', n: 'Rodrigo L.', c: 'Customer in Madrid since 2012', e: 5 },
      { q: 'You can tell it is workshop-made: clean seams and a lining that does not crease.', n: 'Inés G.', c: 'Customer in Zaragoza', e: 4 },
      { q: 'I gave a scarf as a gift and swapped it for another colour within thirty days, no questions.', n: 'Pablo V.', c: 'Customer in Málaga since 2018', e: 5 },
    ],
  },
}

function Estrellas({ n, etiqueta }: { n: number; etiqueta: string }) {
  return (
    <span className="tslider__estrellas" role="img" aria-label={etiqueta}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" className={i <= n ? 'on' : ''}>
          <path d="M10 1.5l2.5 5.4 5.9.7-4.4 4 1.2 5.8L10 14.5 4.8 17.4 6 11.6 1.6 7.6l5.9-.7z" />
        </svg>
      ))}
    </span>
  )
}

function Tarjeta({ o, oculta, est }: { o: Opinion; oculta?: boolean; est: (n: number) => string }) {
  return (
    <figure className="tslider__card">
      {oculta ? <span className="tslider__estrellas" aria-hidden="true">{'★'.repeat(o.e)}</span> : <Estrellas n={o.e} etiqueta={est(o.e)} />}
      <blockquote><p>{o.q}</p></blockquote>
      <figcaption>
        <span className="tslider__ini" aria-hidden="true">{o.n[0]}</span>
        <span><strong>{o.n}</strong><br />{o.c}</span>
      </figcaption>
    </figure>
  )
}

export default function TestimoniosSlider() {
  const { idioma } = useIdioma()
  const x = TEXTOS[idioma === 'en' ? 'en' : 'es']
  return (
    <div className="tslider" role="region" aria-label={x.region}>
      <div className="tslider__pista">
        <div className="tslider__grupo">
          {x.items.map((o) => <Tarjeta key={o.n} o={o} est={x.estrellas} />)}
        </div>
        <div className="tslider__grupo tslider__copia" aria-hidden="true">
          {x.items.map((o) => <Tarjeta key={o.n} o={o} oculta est={x.estrellas} />)}
        </div>
      </div>
    </div>
  )
}
