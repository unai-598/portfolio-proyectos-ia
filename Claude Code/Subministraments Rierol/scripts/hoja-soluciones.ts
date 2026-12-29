// Prepara evaluacion/hoja-soluciones.html: cada pedido de la prueba junto a su respuesta correcta, para revisarla
// en el navegador. Sale de soluciones.json; los cambios se hacen en ese archivo, no en el HTML.
// Uso: npm run hoja-soluciones
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Solucion } from '../src/lib/prueba/comparar.ts'
import { cargarCatalogo, cargarClientes } from '../src/lib/reglas/cargar-node.ts'
import { clientePorCodigo, crearRevision, evaluarRevision, formatoCantidad, productoPorReferencia } from '../src/lib/reglas/index.ts'

const EVALUACION = join(import.meta.dirname, '..', 'evaluacion')
const catalogo = cargarCatalogo()
const clientes = cargarClientes()
const soluciones = JSON.parse(readFileSync(join(EVALUACION, 'soluciones.json'), 'utf8')) as Solucion[]
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const CANAL = { correo: 'Correo', whatsapp: 'WhatsApp', pdf: 'PDF', foto: 'Foto' }

function original(s: Solucion): string {
  if (s.canal === 'pdf') return `<iframe src="pedidos/${s.id}.pdf#toolbar=0" title="Pedido ${s.id}" loading="lazy"></iframe>`
  if (s.canal === 'foto')
    return existsSync(join(EVALUACION, 'pedidos', `${s.id}.webp`))
      ? `<img src="pedidos/${s.id}.webp" alt="Foto del pedido ${s.id}" loading="lazy">`
      : '<p class="falta">La foto aún no está hecha. A la derecha está lo que dirá la lista.</p>'
  return `<pre>${esc(readFileSync(join(EVALUACION, 'pedidos', `${s.id}.txt`), 'utf8').trim())}</pre>`
}

/** Aviso que pondrá la herramienta por la cantidad, si lo hay (lo dicen las reglas, no la solución). */
function avisoCantidad(referencia: string, cantidad: number): string {
  const linea = { loQuePidio: 'x', busqueda: '', cantidad, referencia, seguridad: 'segura' as const, opciones: [], motivo: null, pregunta: null }
  const remitente = { nombre: null, tienda: null, telefono: null, correo: null }
  const r = crearRevision({ tipo: 'pedido', motivoIlegible: null, remitente, lineas: [linea] }, catalogo, clientes)
  return evaluarRevision(r, catalogo).lineas[0]!.motivos.join(' ')
}

function respuesta(s: Solucion): string {
  if (s.tipo === 'noEsPedido') return '<p><b>No es un pedido.</b> No tiene que salir ningún producto.</p>'
  const c = s.cliente ? clientePorCodigo(clientes, s.cliente)! : null
  const filas = s.lineas.map((l) => {
    const nombres = l.referencias.map((r) => `${esc(productoPorReferencia(catalogo, r)!.nombre)} <code>${r}</code>`)
    const cantidad = l.cantidad === null ? 'cualquiera' : formatoCantidad(l.cantidad)
    const aviso = l.referencias.length === 1 && l.cantidad !== null ? avisoCantidad(l.referencias[0]!, l.cantidad) : ''
    const [clase, producto] =
      nombres.length === 0
        ? ['rojo', 'No está en el catálogo']
        : nombres.length > 1
          ? ['amarillo', `Tiene que preguntar: ${nombres.join(' o ')}`]
          : [aviso ? 'amarillo' : 'verde', nombres[0]! + (aviso ? ` <br>Aviso: ${esc(aviso)}` : '')]
    return `<tr class="${clase}"><td>${esc(l.pide)}</td><td>${producto}</td><td>${cantidad}</td></tr>`
  })
  return `<p>Cliente: <b>${c ? `${c.codigo} · ${esc(c.tienda)}` : 'no encontrado'}</b></p>
<table><thead><tr><th>Lo que pide</th><th>Producto correcto</th><th>Cantidad</th></tr></thead><tbody>${filas.join('')}</tbody></table>`
}

const pedidos = soluciones.map(
  (s) => `<section id="${s.id}"><h2>${s.id} · ${CANAL[s.canal]}${s.dificil ? ' · difícil' : ''}${s.catalan ? ' · en catalán' : ''}</h2>
<div class="par"><div>${original(s)}</div><div>${respuesta(s)}</div></div></section>`,
)
writeFileSync(
  join(EVALUACION, 'hoja-soluciones.html'),
  `<!doctype html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex">
<title>Hoja de soluciones de la prueba</title>
<style>
body{font:15px/1.5 system-ui,sans-serif;max-width:1200px;margin:0 auto;padding:24px;background:#f6f5f2;color:#222}
section{background:#fff;border:1px solid #d8d6d0;padding:16px;margin:16px 0}h2{font-size:17px;margin:0 0 12px}
.par{display:grid;grid-template-columns:2fr 3fr;gap:24px}@media(max-width:800px){.par{grid-template-columns:1fr}}
.par>*{min-width:0}pre{white-space:pre-wrap;background:#eeede9;padding:12px;margin:0;font:inherit}
iframe{width:100%;height:420px;border:1px solid #d8d6d0}img{max-width:100%;max-height:560px}
table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #ddd;vertical-align:top}
td:last-child{white-space:nowrap}.amarillo{background:#fdf3d1}.rojo{background:#fbe3df}.falta{background:#eeede9;padding:12px}
</style>
<h1>Hoja de soluciones: ${soluciones.length} pedidos inventados</h1>
<p>A la izquierda, el pedido. A la derecha, la respuesta correcta. Fondo amarillo: la herramienta tiene que preguntar o avisar. Fondo rojo: el producto no está en el catálogo. Si algo está mal, apunta el número del pedido (por ejemplo, P034).</p>
${pedidos.join('\n')}
</html>
`,
)
console.log(`Hoja de ${soluciones.length} pedidos guardada en evaluacion/hoja-soluciones.html`)
