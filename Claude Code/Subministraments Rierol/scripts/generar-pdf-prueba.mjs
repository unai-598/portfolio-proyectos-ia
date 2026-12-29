// Genera los 20 PDF de la prueba de los 100 pedidos a partir de evaluacion/pedidos-pdf.json.
// Uso: npm run pdf-prueba   →   evaluacion/pedidos/P066.pdf … P085.pdf
// Se alternan 3 estilos de hoja, para que no sean todas iguales.
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

const raiz = join(import.meta.dirname, '..')
const pedidos = JSON.parse(await readFile(join(raiz, 'evaluacion', 'pedidos-pdf.json'), 'utf8'))
const fechaFija = new Date('2026-12-14T09:00:00Z') // para que el archivo no cambie en cada ejecución

const ESTILOS = [
  { normal: StandardFonts.Helvetica, negrita: StandardFonts.HelveticaBold, rejilla: false, cantidadPrimero: false },
  { normal: StandardFonts.TimesRoman, negrita: StandardFonts.TimesRomanBold, rejilla: true, cantidadPrimero: true },
  { normal: StandardFonts.Courier, negrita: StandardFonts.CourierBold, rejilla: false, cantidadPrimero: true },
]

for (const [i, p] of pedidos.entries()) {
  const estilo = ESTILOS[i % ESTILOS.length]
  const doc = await PDFDocument.create()
  doc.setTitle('Pedido')
  doc.setProducer('pdf-lib')
  doc.setCreationDate(fechaFija)
  doc.setModificationDate(fechaFija)
  const normal = await doc.embedFont(estilo.normal)
  const negrita = await doc.embedFont(estilo.negrita)
  const pagina = doc.addPage([595.28, 841.89]) // A4
  const izq = 56
  const der = 595.28 - 56
  let y = 780
  const escribir = (t, x, size = 11, font = normal) => pagina.drawText(t, { x, y, size, font })
  const raya = (grosor = 0.5) =>
    pagina.drawLine({ start: { x: izq, y }, end: { x: der, y }, thickness: grosor, color: rgb(0.45, 0.45, 0.43) })

  const [quien, poblacion, ...resto] = p.cabecera.split(' · ')
  escribir(quien, izq, 17, negrita)
  y -= 18
  escribir(poblacion, izq, 10)
  y -= 30
  escribir(resto.join('   '), izq)
  y -= 32

  if (p.filas.length) {
    const xCantidad = estilo.cantidadPrimero ? izq + 6 : der - 60
    const xTexto = estilo.cantidadPrimero ? izq + 80 : izq + 6
    const arriba = y + 16
    if (estilo.rejilla)
      pagina.drawLine({ start: { x: izq, y: arriba }, end: { x: der, y: arriba }, thickness: 0.5, color: rgb(0.45, 0.45, 0.43) })
    escribir(p.columnas[0], xTexto, 10, negrita)
    escribir(p.columnas[1], xCantidad, 10, negrita)
    y -= 8
    raya(1)
    for (const f of p.filas) {
      y -= 16
      escribir(f.descripcion, xTexto)
      escribir(String(f.cantidad), xCantidad)
      y -= 8
      raya()
    }
    if (estilo.rejilla)
      for (const x of [izq, xTexto - 8, der])
        pagina.drawLine({ start: { x, y: arriba }, end: { x, y }, thickness: 0.5, color: rgb(0.45, 0.45, 0.43) })
    y -= 36
  }
  // Pie, partido en líneas para que no se salga de la hoja
  let renglon = ''
  for (const palabra of `${p.pie} `.split(' ')) {
    const prueba = renglon ? `${renglon} ${palabra}` : palabra
    if (normal.widthOfTextAtSize(prueba, 11) > der - izq) {
      escribir(renglon, izq)
      y -= 16
      renglon = palabra
    } else renglon = prueba
  }
  if (renglon.trim()) escribir(renglon.trim(), izq)

  await writeFile(join(raiz, 'evaluacion', 'pedidos', `${p.id}.pdf`), await doc.save({ useObjectStreams: false }))
}
console.log(`${pedidos.length} PDF guardados en evaluacion/pedidos/`)
