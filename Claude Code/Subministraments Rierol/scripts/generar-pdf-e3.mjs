// Genera el PDF del pedido de ejemplo E3 (hoja de pedido de Ferreteria Malagrida, 1 página)
// a partir de datos/pedidos-ejemplo.json (CONTENIDO.md 5.2). Sin servicios externos: solo pdf-lib.
//
// Uso: npm run pdf-e3   →   public/media/demo/e3-hoja-malagrida.pdf
//
// La web enseña la hoja como HTML (src/components/herramienta/HojaPdf.astro), con los mismos datos.
// Este archivo es el que se envía a la IA con «Pasarlo ahora por la IA».
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const salida = join(raiz, 'public', 'media', 'demo', 'e3-hoja-malagrida.pdf')

const pedidos = JSON.parse(await readFile(join(raiz, 'datos', 'pedidos-ejemplo.json'), 'utf8'))
const e3 = pedidos.find((p) => p.id === 'E3')
if (!e3?.pdf) throw new Error('No encuentro la hoja PDF de E3 en datos/pedidos-ejemplo.json')
const { cabecera, columnas, filas, pie } = e3.pdf

const doc = await PDFDocument.create()
// Fecha fija para que el archivo no cambie en cada ejecución.
const fechaFija = new Date('2026-12-14T09:00:00Z')
doc.setTitle(`Hoja de pedido · ${cabecera.split(' · ')[0]}`)
doc.setAuthor(cabecera.split(' · ')[0])
doc.setCreator('Caso de estudio inventado')
doc.setProducer('pdf-lib')
doc.setCreationDate(fechaFija)
doc.setModificationDate(fechaFija)

const normal = await doc.embedFont(StandardFonts.Helvetica)
const negrita = await doc.embedFont(StandardFonts.HelveticaBold)
const pagina = doc.addPage([595.28, 841.89]) // A4
const { width } = pagina.getSize()
const margen = 56
const gris = rgb(0.35, 0.35, 0.33)
const linea = rgb(0.75, 0.74, 0.7)

let y = 841.89 - margen
// Cabecera: «Ferreteria Malagrida · Terrassa · Hoja de pedido n.º 2026-118 · Fecha: 14-12-2026»
const [tienda, poblacion, ...resto] = cabecera.split(' · ')
pagina.drawText(tienda, { x: margen, y, size: 18, font: negrita })
y -= 18
pagina.drawText(poblacion, { x: margen, y, size: 10, font: normal, color: gris })
y -= 30
pagina.drawText(resto.join('   ·   '), { x: margen, y, size: 11, font: normal })
y -= 30

// Tabla: Descripción · Cantidad
const xCantidad = width - margen
pagina.drawText(columnas[0], { x: margen, y, size: 10, font: negrita })
const anchoCol = negrita.widthOfTextAtSize(columnas[1], 10)
pagina.drawText(columnas[1], { x: xCantidad - anchoCol, y, size: 10, font: negrita })
y -= 8
pagina.drawLine({ start: { x: margen, y }, end: { x: width - margen, y }, thickness: 1, color: rgb(0.2, 0.2, 0.2) })
y -= 20
for (const fila of filas) {
  pagina.drawText(fila.descripcion, { x: margen, y, size: 11, font: normal })
  const cantidad = String(fila.cantidad)
  pagina.drawText(cantidad, { x: xCantidad - normal.widthOfTextAtSize(cantidad, 11), y, size: 11, font: normal })
  y -= 9
  pagina.drawLine({ start: { x: margen, y }, end: { x: width - margen, y }, thickness: 0.5, color: linea })
  y -= 17
}

y -= 20
pagina.drawText(pie, { x: margen, y, size: 11, font: normal })

await mkdir(dirname(salida), { recursive: true })
await writeFile(salida, await doc.save({ useObjectStreams: false }))
console.log(`PDF de E3 guardado en ${salida}`)
