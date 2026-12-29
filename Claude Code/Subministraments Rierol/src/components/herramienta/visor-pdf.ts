// Dibuja las páginas de un PDF en el navegador, para enseñarlo en «Pedido original».
// Usa PDF.js (pdfjs-dist, de Mozilla), servido desde esta misma web: el archivo no se envía a ningún sitio.
// herramienta.ts lo carga solo cuando hace falta, para que no pese al abrir la página.
//
// Se usa la versión «legacy» porque funciona también en navegadores que no están al día.
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import urlWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = urlWorker

/** Letras para los PDF que no llevan las suyas, y lectores de imágenes de los PDF escaneados (JBIG2, JPEG 2000). */
const AUXILIARES: Record<string, string> = Object.fromEntries(
  Object.entries({
    ...import.meta.glob<string>('/node_modules/pdfjs-dist/standard_fonts/*.{pfb,ttf}', { query: '?url', import: 'default', eager: true }),
    ...import.meta.glob<string>('/node_modules/pdfjs-dist/wasm/*.wasm', { query: '?url', import: 'default', eager: true }),
  }).map(([ruta, url]) => [ruta.split('/').pop()!, url]),
)

/** PDF.js pide estos archivos por su nombre; aquí se le da su dirección en la web ya preparada. */
class CargarAuxiliares {
  async fetch({ filename }: { filename: string }): Promise<Uint8Array> {
    const url = AUXILIARES[filename]
    const r = url ? await fetch(url) : null
    if (!r?.ok) throw new Error(`Falta el archivo ${filename}`)
    return new Uint8Array(await r.arrayBuffer())
  }
}

/** Tamaño del dibujo en píxeles: nítido en pantallas buenas sin gastar demasiada memoria. */
const ANCHO = 1400
const ALTO_MAXIMO = 4000

/** Un lienzo por página, en orden. Falla si el PDF no se puede abrir (por ejemplo, si pide contraseña). */
export async function dibujarPdf(archivo: Blob): Promise<HTMLCanvasElement[]> {
  const carga = getDocument({
    data: new Uint8Array(await archivo.arrayBuffer()),
    BinaryDataFactory: CargarAuxiliares,
    useWorkerFetch: false,
  })
  try {
    const pdf = await carga.promise
    const hojas: HTMLCanvasElement[] = []
    for (let n = 1; n <= pdf.numPages; n++) {
      const pagina = await pdf.getPage(n)
      const natural = pagina.getViewport({ scale: 1 })
      const viewport = pagina.getViewport({ scale: Math.min(ANCHO / natural.width, ALTO_MAXIMO / natural.height) })
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(viewport.width))
      canvas.height = Math.max(1, Math.round(viewport.height))
      await pagina.render({ canvas, viewport }).promise
      hojas.push(canvas)
    }
    return hojas
  } finally {
    void carga.destroy()
  }
}
