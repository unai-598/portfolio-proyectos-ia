// Ventana «Ampliar»: enseña en grande las páginas del PDF que ha subido el visitante, con zoom.
// Al 100 %, la hoja ocupa todo el ancho de la ventana (en el ordenador, hasta 56rem). La medida la pone el CSS
// (.ventana-hoja__pagina), así que se adapta sola al girar el móvil o cambiar el tamaño del navegador.
const NIVELES = [1, 1.5, 2, 3]
/** Nivel al que se acerca al pulsar la hoja; si ya está ampliada, vuelve al 100 %. */
const NIVEL_AL_PULSAR = 2

export function prepararVentanaHoja(ventana: HTMLDialogElement) {
  const parte = <E extends HTMLElement>(nombre: string) => ventana.querySelector<E>(`[data-hoja-${nombre}]`)!
  const titulo = parte('titulo')
  const zona = parte('zona')
  const nivel = parte('nivel')
  const alejar = parte<HTMLButtonElement>('alejar')
  const acercar = parte<HTMLButtonElement>('acercar')
  let zoom = 1

  const paginas = () => [...zona.querySelectorAll('canvas')]

  function pintarNivel() {
    zona.style.setProperty('--zoom', String(zoom))
    zona.classList.toggle('ventana-hoja__zona--ampliada', zoom > 1)
    nivel.textContent = `${zoom * 100} %`
    // aria-disabled y no disabled: así el botón no pierde el foco al llegar al tope
    alejar.setAttribute('aria-disabled', String(zoom === NIVELES[0]))
    acercar.setAttribute('aria-disabled', String(zoom === NIVELES.at(-1)))
  }

  /** Cambia el zoom sin que se mueva de sitio el punto de la hoja que está en (x, y) de la pantalla. */
  function ponerZoom(nuevo: number, x: number, y: number) {
    if (nuevo === zoom) return
    const lejos = (c: HTMLCanvasElement) => {
      const r = c.getBoundingClientRect()
      return Math.max(r.top - y, y - r.bottom, 0)
    }
    const pagina = paginas().sort((a, b) => lejos(a) - lejos(b))[0]
    const antes = pagina?.getBoundingClientRect()
    zoom = nuevo
    pintarNivel()
    if (!pagina || !antes) return
    const despues = pagina.getBoundingClientRect()
    zona.scrollBy({
      left: despues.left + ((x - antes.left) / antes.width) * despues.width - x,
      top: despues.top + ((y - antes.top) / antes.height) * despues.height - y,
      behavior: 'instant',
    })
  }

  function pasoDeZoom(paso: 1 | -1) {
    const r = zona.getBoundingClientRect()
    ponerZoom(NIVELES[NIVELES.indexOf(zoom) + paso] ?? zoom, r.left + r.width / 2, r.top + r.height / 2)
  }
  alejar.addEventListener('click', () => pasoDeZoom(-1))
  acercar.addEventListener('click', () => pasoDeZoom(1))
  zona.addEventListener('click', (e) => {
    if (e.target instanceof HTMLCanvasElement) ponerZoom(zoom === 1 ? NIVEL_AL_PULSAR : 1, e.clientX, e.clientY)
  })

  parte('cerrar').addEventListener('click', () => ventana.close())
  ventana.addEventListener('click', (e) => {
    if (e.target === ventana) ventana.close() // fuera de la ventana
  })
  // Suelta las copias de las páginas, que ocupan memoria
  ventana.addEventListener('close', () => zona.replaceChildren())

  return {
    /** Abre la ventana en la página `indice`. Se usan copias: las hojas de la revisión se quedan en su sitio. */
    abrir(hojas: readonly HTMLCanvasElement[], indice: number, nombre: string) {
      const copias = hojas.map((hoja) => {
        const copia = document.createElement('canvas')
        copia.width = hoja.width
        copia.height = hoja.height
        copia.className = 'ventana-hoja__pagina'
        copia.setAttribute('role', 'img')
        copia.setAttribute('aria-label', hoja.getAttribute('aria-label') ?? '')
        copia.getContext('2d')!.drawImage(hoja, 0, 0)
        return copia
      })
      const anchoEnRevision = hojas[indice]?.getBoundingClientRect().width ?? 0
      titulo.textContent = nombre
      zona.replaceChildren(...copias)
      zoom = 1
      pintarNivel()
      ventana.showModal()
      // Se abre siempre más grande de lo que ya se veía: en el móvil, el 100 % sería más pequeño que en la revisión
      const ancho = copias[indice]?.getBoundingClientRect().width ?? 0
      zoom = NIVELES.find((n) => ancho * n > anchoEnRevision * 1.1) ?? 1
      pintarNivel()
      zona.scrollTo({ left: 0, top: 0, behavior: 'instant' })
      if (indice > 0) copias[indice]?.scrollIntoView({ block: 'start', behavior: 'instant' })
    },
    cerrar: () => ventana.close(),
  }
}
