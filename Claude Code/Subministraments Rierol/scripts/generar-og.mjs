// Genera la imagen que sale al compartir el enlace (Open Graph, 1200x630): public/media/og/subministraments-rierol.png
// Uso: npm run imagen-og
// No usa IA ni servicios externos: dibuja el pedido de ejemplo E2 y sus líneas con los textos, colores y letras de la web.
// Los productos salen del catálogo. Se abre con Edge, Chrome o el navegador de Playwright, el que haya.
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const leer = (ruta) => readFileSync(join(raiz, ruta), 'utf8')
const destino = join(raiz, 'public/media/og/subministraments-rierol.png')

import { T } from '../src/data/textos.ts'
const titulo = T.resumen.titular

const catalogo = JSON.parse(leer('datos/catalogo.json'))
const productos = Array.isArray(catalogo) ? catalogo : catalogo.productos
const lineas = [
  { ref: 'CU-C90-22', cantidad: 20, estado: 'segura', etiqueta: 'Segura' },
  { ref: 'CU-MG-22', cantidad: 10, estado: 'dudo', etiqueta: 'Dudo' },
  { ref: 'SE-TEF-12', cantidad: 2, estado: 'segura', etiqueta: 'Segura' },
].map((l) => {
  const producto = productos.find((p) => (p.referencia ?? p.ref) === l.ref)
  if (!producto) throw new Error(`${l.ref} no está en datos/catalogo.json`)
  return { ...l, nombre: producto.nombre }
})

const fuente = (familia, archivo, peso) => {
  const datos = readFileSync(join(raiz, 'public/fonts', archivo)).toString('base64')
  return `@font-face{font-family:'${familia}';font-weight:${peso};src:url(data:font/woff2;base64,${datos})}`
}
// Las variables de color son las de la web
const variables = leer('src/styles/global.css').match(/:root\s*{[\s\S]*?\n}/)[0]

const html = `<!doctype html><html lang="es"><meta charset="utf-8"><style>
${[400, 500, 600].map((p) => fuente('IBM Plex Sans', `ibm-plex-sans-latin-${p}-normal.woff2`, p)).join('')}
${[400, 500].map((p) => fuente('IBM Plex Mono', `ibm-plex-mono-latin-${p}-normal.woff2`, p)).join('')}
${variables}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;padding:52px 60px;background:var(--color-fondo);color:var(--color-texto);font-family:'IBM Plex Sans';display:flex;flex-direction:column;justify-content:space-between}
.arriba{display:flex;justify-content:space-between;align-items:baseline;font-size:26px;font-weight:600}
.arriba span{font:500 20px 'IBM Plex Mono';color:var(--color-texto-suave)}
h1{font-size:104px;line-height:1;letter-spacing:-.03em;font-weight:600}
.zona{display:grid;grid-template-columns:372px 1fr;gap:20px}
.original{background:var(--color-bandeja);border-radius:16px;padding:22px}
.hoja{background:#fff;border-radius:8px;height:100%;padding:22px 24px;font-size:25px;line-height:1.6}
.lineas{background:#fff;border:1px solid var(--color-borde);border-radius:16px;overflow:hidden}
.linea{display:grid;grid-template-columns:52px 1fr auto;gap:14px;align-items:center;padding:0 24px;height:88px}
.linea+.linea{border-top:1px solid var(--color-borde)}
.linea.dudo{background:var(--color-dudo-fondo)}
.cantidad{font:500 28px 'IBM Plex Mono'}
.nombre{font-size:23px;line-height:1.25;font-weight:500}
.estado{font-size:21px;font-weight:600;padding:5px 16px;border-radius:99px;border:1px solid}
.estado.segura{color:var(--color-segura);background:var(--color-segura-fondo);border-color:var(--color-segura-borde)}
.estado.dudo{color:var(--color-dudo);background:#fff;border-color:var(--color-dudo-borde)}
</style>
<div class="arriba">Subministraments Rierol<span>Caso de estudio</span></div>
<h1>${titulo}</h1>
<div class="zona">
<div class="original"><div class="hoja">Buenas, para mañana:<br>20 codos cu del 22<br>10 manguitos del 22<br>2 rollos teflon</div></div>
<div class="lineas">${lineas
  .map(
    (l) =>
      `<div class="linea ${l.estado}"><span class="cantidad">${l.cantidad}</span><span class="nombre">${l.nombre}</span><span class="estado ${l.estado}">${l.etiqueta}</span></div>`,
  )
  .join('')}</div>
</div></html>`

let navegador
for (const opciones of [{}, { channel: 'msedge' }, { channel: 'chrome' }]) {
  navegador = await chromium.launch(opciones).catch(() => null)
  if (navegador) break
}
if (!navegador) throw new Error('No hay navegador. Ejecuta: npx playwright install chromium')

const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } })
await pagina.setContent(html)
await pagina.evaluate(() => document.fonts.ready)
mkdirSync(dirname(destino), { recursive: true })
await pagina.screenshot({ path: destino })
await navegador.close()
console.log(`Imagen guardada en ${destino}`)
