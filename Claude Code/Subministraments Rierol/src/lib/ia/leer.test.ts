import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cargarCatalogo, cargarLecturasReferencia } from '../reglas/cargar-node.ts'
import { costeUsd, leerPedidoConIA } from './leer.ts'

const catalogo = cargarCatalogo()
const E2 = cargarLecturasReferencia().pedidos.E2!
const usage = { input_tokens: 1000, input_tokens_details: { cached_tokens: 200 }, output_tokens: 100 }
const completa = (json: unknown) => ({
  status: 'completed',
  output: [{ type: 'reasoning' }, { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(json) }] }],
  usage,
})

/** OpenAI de mentira: contesta por orden y guarda lo que se le envía. */
function falsa(...respuestas: unknown[]) {
  const enviado: any[] = []
  const f = (async (_url: string, init: RequestInit) => {
    enviado.push(JSON.parse(String(init.body)))
    const r = respuestas.shift()
    if (r instanceof Error) throw r
    return r instanceof Response ? r : Response.json(r)
  }) as unknown as typeof fetch
  return { f, enviado }
}
const leer = (f: typeof fetch, entrada: Parameters<typeof leerPedidoConIA>[0] = { tipo: 'texto', texto: 'hola' }) =>
  leerPedidoConIA(entrada, { apiKey: 'x', modelo: 'm', catalogo, fetch: f })
const lectura = (lineas: unknown[], tipo = 'pedido') => ({ tipo, motivoIlegible: null, remitente: E2.remitente, lineas })

test('E2: une la lectura y la elección, y suma los tokens de las 2 consultas', async () => {
  const { f, enviado } = falsa(completa(lectura(E2.lineas)), completa({ lineas: E2.lineas }))
  const r = await leer(f)
  assert.ok(r.ok)
  assert.deepEqual(r.respuesta, E2)
  assert.deepEqual(r.tokens, { entrada: 2000, entradaCache: 400, salida: 200 })
  assert.equal(enviado.length, 2)
  assert.ok(enviado.every((e) => e.store === false && e.text.format.strict === true))
  assert.doesNotMatch(enviado[1].input[0].content[0].text, /precio/i)
})

test('una referencia que no es candidata de esa línea sale como no encontrada', async () => {
  const mala = E2.lineas.map((l, i) => (i === 0 ? { ...l, referencia: 'SE-SIL-BL' } : l))
  const { f } = falsa(completa(lectura(E2.lineas)), completa({ lineas: mala }))
  const r = await leer(f)
  assert.ok(r.ok)
  assert.equal(r.respuesta.lineas[0]!.referencia, null)
})

test('si no es un pedido, no se gasta la segunda consulta', async () => {
  const { f, enviado } = falsa(completa(lectura([], 'noEsPedido')))
  const r = await leer(f)
  assert.ok(r.ok && r.respuesta.tipo === 'noEsPedido')
  assert.equal(enviado.length, 1)
})

test('si el buscador no encuentra nada, todo sale rojo sin segunda consulta', async () => {
  const { f, enviado } = falsa(completa(lectura([{ loQuePidio: '2 zzzzqqq', cantidad: 2, busqueda: 'zzzzqqq' }])))
  const r = await leer(f)
  assert.ok(r.ok && r.respuesta.lineas[0]!.referencia === null)
  assert.equal(enviado.length, 1)
})

test('PDF y foto se envían como archivo, sin el nombre que puso el visitante', async () => {
  for (const [tipo, mime, clase] of [['pdf', 'application/pdf', 'input_file'], ['foto', 'image/webp', 'input_image']] as const) {
    const { f, enviado } = falsa(completa(lectura([], 'noEsPedido')))
    await leer(f, { tipo, archivo: { nombre: 'pedido-de-juan', mime, base64: 'AAAA' } })
    assert.equal(enviado[0].input[0].content[1].type, clase)
    assert.match(JSON.stringify(enviado[0]), new RegExp(`data:${mime};base64,AAAA`))
    assert.doesNotMatch(JSON.stringify(enviado[0]), /juan/)
  }
})

test('los fallos de la IA no lanzan error, cuentan lo gastado y no repiten el pedido', async () => {
  const casos: [unknown, RegExp, number][] = [
    [Response.json({ error: { code: 'rate_limit', message: 'secreto' } }, { status: 429 }), /^OpenAI 429 rate_limit$/, 0],
    [{ status: 'incomplete', incomplete_details: { reason: 'max_output_tokens' }, usage }, /max_output_tokens/, 1000],
    [{ status: 'completed', output: [{ type: 'message', content: [{ type: 'refusal', refusal: 'no' }] }], usage }, /negado/, 1000],
    [completa({ tipo: 'otro' }), /formato no válido/, 1000],
    [new Error('secreto'), /^fallo de red$/, 0],
  ]
  for (const [respuesta, motivo, entrada] of casos) {
    const r = await leer(falsa(respuesta).f)
    assert.ok(!r.ok)
    assert.match(r.motivo, motivo)
    assert.equal(r.tokens.entrada, entrada)
  }
})

test('coste con los precios por millón de tokens', () => {
  const c = costeUsd({ entrada: 1_000_000, entradaCache: 200_000, salida: 100_000 }, { entrada: 0.75, entradaCache: 0.075, salida: 4.5 })
  assert.ok(Math.abs(c - (0.6 + 0.015 + 0.45)) < 1e-9)
})
