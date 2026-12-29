// El corrector de la prueba de los 100 pedidos: compara lo que deja la herramienta con la solución.
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { cargarCatalogo, cargarClientes } from '../reglas/cargar-node.ts'
import { crearRevision, evaluarRevision, type LineaIA, type RespuestaIA } from '../reglas/index.ts'
import { compararPedido, elegirRepartidos, type Solucion } from './comparar.ts'

const catalogo = cargarCatalogo()
const clientes = cargarClientes()
const tokens = { entrada: 10, entradaCache: 0, salida: 5 }

const linea = (referencia: string | null, cantidad: number, extra: Partial<LineaIA> = {}): LineaIA => ({
  loQuePidio: 'algo', busqueda: 'algo', cantidad, referencia, seguridad: 'segura', opciones: [], motivo: null, pregunta: null, ...extra,
})
const duda = (referencia: string, opciones: string[], cantidad: number) =>
  linea(referencia, cantidad, { seguridad: 'dudo', opciones, motivo: 'Hay 2', pregunta: '¿Cuál?' })
const respuesta = (lineas: LineaIA[], extra: Partial<RespuestaIA> = {}): RespuestaIA => ({
  tipo: 'pedido', motivoIlegible: null, remitente: { nombre: 'Ramon Vallsurtell', tienda: null, telefono: null, correo: null }, lineas, ...extra,
})
const solucion = (lineas: Solucion['lineas'], extra: Partial<Solucion> = {}): Solucion => ({
  id: 'P001', canal: 'correo', dificil: false, catalan: false, tipo: 'pedido', cliente: 'C014', lineas, ...extra,
})
const corregir = (s: Solucion, r: RespuestaIA) => compararPedido(s, evaluarRevision(crearRevision(r, catalogo, clientes), catalogo), tokens)

const codo = { pide: '10 codos', referencias: ['CU-C90-22'], cantidad: 10 }
const manguito = { pide: '5 manguitos', referencias: ['CU-MG-22', 'MC-MG-22'], cantidad: 5 }
const wifi = { pide: '1 cabezal wifi', referencias: [], cantidad: 1 }

describe('Corrección de un pedido', () => {
  test('todo bien: pedido perfecto', () => {
    const r = corregir(solucion([codo, manguito, wifi]), respuesta([linea('CU-C90-22', 10), duda('MC-MG-22', ['MC-MG-22', 'CU-MG-22'], 5), linea(null, 1)]))
    assert.deepEqual([r.lineas, r.lineasCorrectas, r.lineasVerdes, r.verdesMal, r.perfecto], [3, 3, 1, 0, true])
    assert.deepEqual(r.tokens, tokens)
  })
  test('producto equivocado en verde: error colado', () => {
    const r = corregir(solucion([codo]), respuesta([linea('CU-C90-28', 10)]))
    assert.deepEqual([r.lineasCorrectas, r.verdesMal, r.perfecto], [0, 1, false])
  })
  test('cantidad equivocada en verde: error colado', () => {
    assert.equal(corregir(solucion([codo]), respuesta([linea('CU-C90-22', 1)])).verdesMal, 1)
  })
  test('elegir en verde cuando había que preguntar es un error colado', () => {
    const r = corregir(solucion([manguito]), respuesta([linea('CU-MG-22', 5)]))
    assert.deepEqual([r.lineasCorrectas, r.verdesMal], [0, 1])
  })
  test('dudar de más con el producto bueno: línea correcta y nada que corregir', () => {
    const r = corregir(solucion([codo]), respuesta([duda('CU-C90-22', ['CU-C90-22', 'MC-C90-22'], 10)]))
    assert.deepEqual([r.lineasCorrectas, r.verdesMal, r.perfecto], [1, 0, true])
  })
  test('una cantidad rara copiada tal cual es correcta, y no vale como duda de producto', () => {
    assert.equal(corregir(solucion([{ ...codo, cantidad: 0 }]), respuesta([linea('CU-C90-22', 0)])).perfecto, true)
    assert.equal(corregir(solucion([{ ...manguito, cantidad: 0 }]), respuesta([linea('CU-MG-22', 0)])).lineasCorrectas, 0)
  })
  test('cantidad null en la solución: vale cualquiera («lo de siempre»)', () => {
    const s = solucion([{ pide: 'lo de siempre', referencias: [], cantidad: null }])
    assert.equal(corregir(s, respuesta([linea(null, 0)])).perfecto, true)
    assert.equal(corregir(s, respuesta([linea('SE-TEF-12', 0)])).perfecto, false)
  })
  test('línea inventada: no hay pedido perfecto y, si es verde, es un error colado', () => {
    const r = corregir(solucion([codo]), respuesta([linea('CU-C90-22', 10), linea('SE-TEF-12', 1)]))
    assert.deepEqual([r.lineas, r.lineasCorrectas, r.lineasVerdes, r.verdesMal, r.perfecto], [1, 1, 2, 1, false])
  })
  test('línea que falta: no cuenta como correcta', () => {
    const r = corregir(solucion([codo, wifi]), respuesta([linea('CU-C90-22', 10)]))
    assert.deepEqual([r.lineas, r.lineasCorrectas, r.perfecto], [2, 1, false])
  })
  test('cliente equivocado: líneas bien, pero no es perfecto', () => {
    const r = corregir(solucion([codo], { cliente: null }), respuesta([linea('CU-C90-22', 10)]))
    assert.deepEqual([r.lineasCorrectas, r.perfecto], [1, false])
  })
  test('no es un pedido: solo cuenta reconocerlo, no el cliente', () => {
    const s = solucion([], { tipo: 'noEsPedido', cliente: null })
    assert.equal(corregir(s, respuesta([], { tipo: 'noEsPedido' })).perfecto, true)
    const mal = corregir(s, respuesta([linea('CU-C90-22', 1)]))
    assert.deepEqual([mal.lineas, mal.verdesMal, mal.perfecto], [0, 1, false])
  })
  test('si la IA falla, ninguna línea es correcta', () => {
    const r = compararPedido(solucion([codo]), null, tokens)
    assert.deepEqual([r.lineas, r.lineasCorrectas, r.lineasVerdes, r.verdesMal, r.perfecto], [1, 0, 0, 0, false])
  })
})

test('la versión corta reparte los pedidos por toda la lista', () => {
  const lista = Array.from({ length: 100 }, (_, i) => i)
  assert.deepEqual(elegirRepartidos(lista, 5), [10, 30, 50, 70, 90])
  assert.equal(elegirRepartidos(lista, 500).length, 100)
})
