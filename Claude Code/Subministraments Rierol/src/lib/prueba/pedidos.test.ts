// Los 100 pedidos de la prueba y su hoja de soluciones (evaluacion/).
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import { cargarCatalogo, cargarClientes } from '../reglas/cargar-node.ts'
import { candidatosParaLinea, clientePorCodigo, crearRevision, evaluarRevision, existeReferencia, type LineaIA } from '../reglas/index.ts'
import { compararPedido, type Solucion } from './comparar.ts'

const catalogo = cargarCatalogo()
const clientes = cargarClientes()
const soluciones = JSON.parse(readFileSync('evaluacion/soluciones.json', 'utf8')) as Solucion[]

describe('Hoja de soluciones', () => {
  test('100 pedidos: 40 correos, 25 WhatsApp, 20 PDF y 15 fotos', () => {
    const n = (c: string) => soluciones.filter((s) => s.canal === c).length
    assert.deepEqual([n('correo'), n('whatsapp'), n('pdf'), n('foto')], [40, 25, 20, 15])
    assert.equal(new Set(soluciones.map((s) => s.id)).size, 100)
  })
  test('15 difíciles como mínimo y alrededor del 20 % en catalán', () => {
    assert.ok(soluciones.filter((s) => s.dificil).length >= 15)
    const catalan = soluciones.filter((s) => s.catalan).length
    assert.ok(catalan >= 17 && catalan <= 23, `${catalan}`)
  })
  test('cada referencia y cada cliente existen, y no hay líneas repetidas', () => {
    for (const s of soluciones) {
      if (s.cliente) assert.ok(clientePorCodigo(clientes, s.cliente), s.id)
      const refs = s.lineas.flatMap((l) => l.referencias)
      for (const r of refs) assert.ok(existeReferencia(catalogo, r), `${s.id} ${r}`)
      assert.equal(new Set(refs).size, refs.length, s.id)
      assert.equal(s.lineas.length === 0, s.tipo !== 'pedido', s.id)
    }
  })
  test('cada pedido tiene su archivo (menos las fotos, que se hacen con IA)', () => {
    for (const s of soluciones) {
      if (s.canal === 'foto') continue
      assert.ok(existsSync(`evaluacion/pedidos/${s.id}.${s.canal === 'pdf' ? 'pdf' : 'txt'}`), s.id)
    }
  })
  test('el buscador ofrece a la IA todos los productos de los pedidos normales', () => {
    // En los difíciles es la IA quien desarrolla la abreviatura («red. cu») antes de buscar.
    const faltan = soluciones.filter((s) => !s.dificil).flatMap((s) =>
      s.lineas.flatMap((l) => {
        const c = candidatosParaLinea(catalogo, l.pide).map((x) => x.producto.referencia)
        return l.referencias.filter((r) => !c.includes(r)).map((r) => `${s.id} «${l.pide}» ${r}`)
      }),
    )
    assert.deepEqual(faltan, [])
  })
  test('una lectura sin fallos saca un pedido perfecto en los 100', () => {
    for (const s of soluciones) {
      const lineas = s.lineas.map((l): LineaIA => {
        const duda = l.referencias.length > 1
        return {
          loQuePidio: l.pide, busqueda: '', cantidad: l.cantidad ?? 0, referencia: l.referencias[0] ?? null,
          seguridad: duda ? 'dudo' : 'segura', opciones: duda ? l.referencias : [], motivo: duda ? 'Hay varios' : null, pregunta: null,
        }
      })
      const correo = s.cliente ? clientePorCodigo(clientes, s.cliente)!.correo : null
      const r = { tipo: s.tipo, motivoIlegible: null, remitente: { nombre: null, tienda: null, telefono: null, correo }, lineas }
      const vista = evaluarRevision(crearRevision(r, catalogo, clientes), catalogo)
      assert.ok(compararPedido(s, vista, { entrada: 0, entradaCache: 0, salida: 0 }).perfecto, s.id)
    }
  })
})
