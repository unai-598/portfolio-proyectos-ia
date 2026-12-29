import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { cargarLecturasReferencia } from '../reglas/cargar-node.ts'
import { crearManejador, type Dependencias } from './manejador.ts'

const respuesta = cargarLecturasReferencia().pedidos.E1!
const tokens = { entrada: 1, entradaCache: 0, salida: 1 }
const demo = (n: string) => readFileSync(new URL(`../../../public/media/demo/${n}`, import.meta.url)).toString('base64')

function montar(cambios: Partial<Dependencias> = {}) {
  const pasos: string[] = []
  const manejar = crearManejador({
    configurada: true,
    modelo: 'gpt-5.4-mini',
    leer: async () => (pasos.push('leer'), { ok: true, respuesta, tokens }),
    contarPaginas: async () => 1,
    codigoIp: async () => 'codigo',
    reservar: async () => (pasos.push('reservar'), { id: 7 }),
    terminar: async (id, r) => void pasos.push(`terminar ${id} ${r}`),
    avisar: (m) => void pasos.push(`aviso ${m}`),
    ...cambios,
  })
  const enviar = async (cuerpo: unknown) => {
    const r = await manejar(new Request('http://x/', { method: 'POST', body: JSON.stringify(cuerpo) }))
    return { status: r.status, cuerpo: (await r.json()) as any }
  }
  return { manejar, enviar, pasos }
}
const texto = { tipo: 'texto', texto: '2 codos' }

test('texto, PDF y foto de la demo: apunta, lee y cierra el apunte', async () => {
  for (const cuerpo of [
    texto,
    { tipo: 'pdf', archivo: { nombre: 'a.pdf', mime: 'application/pdf', base64: demo('e3-hoja-malagrida.pdf') } },
    { tipo: 'foto', archivo: { nombre: 'a.webp', mime: 'image/webp', base64: demo('e4-lista-sanroma.webp') } },
  ]) {
    const { enviar, pasos } = montar()
    const r = await enviar(cuerpo)
    assert.equal(r.status, 200)
    assert.deepEqual(r.cuerpo, { ok: true, respuesta, modelo: 'gpt-5.4-mini' })
    assert.deepEqual(pasos, ['reservar', 'leer', 'terminar 7 bien'])
  }
})

test('lo que no vale se rechaza sin apuntar ni gastar nada', async () => {
  const pdf = demo('e3-hoja-malagrida.pdf')
  const casos: [unknown, Partial<Dependencias>, string][] = [
    [{ tipo: 'texto', texto: '  ' }, {}, 'entradaNoValida'],
    [{ tipo: 'texto', texto: 'a'.repeat(2001) }, {}, 'entradaNoValida'],
    [{ tipo: 'otro' }, {}, 'entradaNoValida'],
    [null, {}, 'entradaNoValida'],
    [{ tipo: 'foto', archivo: { base64: pdf } }, {}, 'entradaNoValida'],
    [{ tipo: 'foto', archivo: { base64: '%%%' } }, {}, 'entradaNoValida'],
    [{ tipo: 'pdf', archivo: { base64: pdf } }, { contarPaginas: async () => 4 }, 'entradaNoValida'],
    [{ tipo: 'pdf', archivo: { base64: pdf } }, { contarPaginas: async () => 0 }, 'pdfVacio'],
  ]
  for (const [cuerpo, cambios, error] of casos) {
    const { enviar, pasos } = montar(cambios)
    const r = await enviar(cuerpo)
    assert.equal(r.status, 400)
    assert.equal(r.cuerpo.error, error)
    assert.deepEqual(pasos, [])
  }
})

test('con un límite alcanzado o sin registro no se llama a la IA', async () => {
  const limite = montar({ reservar: async () => ({ limite: 'limiteHora' }) })
  assert.deepEqual(await limite.enviar(texto), { status: 429, cuerpo: { ok: false, error: 'limiteHora' } })
  assert.ok(!limite.pasos.includes('leer'))
  const roto = montar({ reservar: async () => { throw new Error('sin base de datos') } })
  assert.equal((await roto.enviar(texto)).status, 503)
  assert.ok(!roto.pasos.includes('leer'))
})

test('sin clave de OpenAI: fallo y nada apuntado', async () => {
  const { enviar, pasos } = montar({ configurada: false })
  assert.deepEqual(await enviar(texto), { status: 503, cuerpo: { ok: false, error: 'fallaIA' } })
  assert.ok(!pasos.includes('reservar'))
})

test('si la IA falla, el apunte queda en «mal» con lo gastado', async () => {
  const { enviar, pasos } = montar({ leer: async () => ({ ok: false, motivo: 'OpenAI 500', tokens }) })
  assert.equal((await enviar(texto)).cuerpo.error, 'fallaIA')
  assert.ok(pasos.includes('terminar 7 mal'))
})

test('permiso previo del navegador (CORS) y métodos', async () => {
  const { manejar } = montar()
  const r = await manejar(new Request('http://x/', { method: 'OPTIONS' }))
  assert.equal(r.status, 200)
  assert.equal(r.headers.get('access-control-allow-origin'), '*')
  assert.equal((await manejar(new Request('http://x/'))).status, 405)
})
