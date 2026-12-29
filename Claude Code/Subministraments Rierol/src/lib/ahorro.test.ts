// La cuenta del ahorro (CONTENIDO.md 9.3) y los números de Resultados (evaluacion/).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import { calcularCuenta, leerNumero, textoCampo, textoCostePedido, textosCuenta } from './ahorro.ts'
import {
  costePorPedido,
  datosPrueba,
  mediasTiempos,
  medidasModelo,
  validarResultados,
  validarSuposiciones,
  validarTarifas,
  type ResultadoPedido,
} from './evaluacion.ts'

const caso = validarSuposiciones(JSON.parse(readFileSync('evaluacion/suposiciones.json', 'utf8')))
const tarifas = validarTarifas(JSON.parse(readFileSync('evaluacion/tarifas.json', 'utf8')))
const medido = { minutosAMano: 6, minutosRevisando: 2, costePorPedido: 0.01 }

describe('Archivos de evaluacion/', () => {
  test('suposiciones del caso (PRD, apartado 5)', () => {
    assert.deepEqual(caso, { pedidosDia: 45, diasLaborables: 21, precioHora: 24, precioProyecto: 4800, mantenimiento: 120 })
  })
  test('tarifas de los 2 modelos, con fecha y fuente', () => {
    assert.equal(tarifas.fecha, '2026-12-20')
    assert.deepEqual(tarifas.modelos['gpt-5.4-mini'], { entrada: 0.75, entradaCache: 0.075, salida: 4.5 })
    assert.deepEqual(tarifas.modelos['gpt-5.4'], { entrada: 2.5, entradaCache: 0.25, salida: 15 })
  })
  test('un resultados.json mal formado no pasa', () => {
    assert.throws(() => validarResultados({ fecha: '2026-12-28', modelos: [] }))
  })
})

describe('La cuenta, paso a paso (9.3)', () => {
  test('pasos 1 a 5 con el caso', () => {
    const c = calcularCuenta(caso, medido)
    assert.equal(c.minutosAhorrados, 4)
    assert.equal(c.horasMes, (45 * 21 * 4) / 60) // 63 h
    assert.equal(c.dineroMes, 63 * 24) // 1.512 €
    assert.ok(Math.abs(c.costeHerramientaMes! - (45 * 21 * 0.01 + 120)) < 1e-9) // 129,45 €
    assert.ok(Math.abs((c.meses as number) - 4800 / (1512 - 129.45)) < 1e-9)
    assert.deepEqual(textosCuenta(c), ['4,0 min', '63,0 h', '1.512,00 €', '129,45 €', '3,5 meses'])
  })
  test('el doble de pedidos al día → el doble de horas y menos meses', () => {
    const a = calcularCuenta(caso, medido)
    const b = calcularCuenta({ ...caso, pedidosDia: 90 }, medido)
    assert.equal(b.horasMes, a.horasMes! * 2)
    assert.ok((b.meses as number) < (a.meses as number))
  })
  test('si el ahorro no cubre la herramienta → «Con estas suposiciones no se recupera.» solo en el paso 5', () => {
    const c = calcularCuenta({ ...caso, mantenimiento: 100_000 }, medido)
    assert.equal(c.meses, 'no-se-recupera')
    const t = textosCuenta(c)
    assert.equal(t[4], 'Con estas suposiciones no se recupera.')
    assert.equal(t[0], '4,0 min')
  })
  test('precio de proyecto altísimo (más de 60 meses) → «Con estas suposiciones no se recupera.»', () => {
    const neto = 1512 - 129.45
    assert.equal(calcularCuenta({ ...caso, precioProyecto: neto * 60 }, medido).meses, 60)
    const c = calcularCuenta({ ...caso, precioProyecto: neto * 61 }, medido)
    assert.equal(c.meses, 'no-se-recupera')
    assert.equal(textosCuenta(c)[4], 'Con estas suposiciones no se recupera.')
  })
  test('sin tiempos: «Pendiente de medir.» en los pasos 1, 2, 3 y 5; el 4 sí sale', () => {
    const t = textosCuenta(calcularCuenta(caso, { ...medido, minutosAMano: null, minutosRevisando: null }))
    assert.deepEqual(t, ['Pendiente de medir.', 'Pendiente de medir.', 'Pendiente de medir.', '129,45 €', 'Pendiente de medir.'])
  })
  test('sin resultados de la prueba (sin coste por pedido): el paso 4 también está pendiente', () => {
    const t = textosCuenta(calcularCuenta(caso, { minutosAMano: null, minutosRevisando: null, costePorPedido: null }))
    assert.ok(t.every((x) => x === 'Pendiente de medir.'))
  })
})

describe('Números escritos por el visitante', () => {
  test('coma decimal y punto de miles', () => {
    assert.equal(leerNumero('4.800'), 4800)
    assert.equal(leerNumero('24,5'), 24.5)
    assert.equal(leerNumero('1.234,5'), 1234.5)
    assert.equal(leerNumero('24.5'), 24.5)
    assert.equal(leerNumero(' 120 € '), 120)
    assert.equal(leerNumero(''), null)
    assert.equal(leerNumero('abc'), null)
  })
})

describe('Resultados de cada modelo', () => {
  const pedido = (extra: Partial<ResultadoPedido>): ResultadoPedido => ({
    id: 'P',
    canal: 'correo',
    dificil: false,
    lineas: 4,
    lineasCorrectas: 4,
    lineasVerdes: 4,
    verdesMal: 0,
    perfecto: true,
    tokens: { entrada: 2000, entradaCache: 1000, salida: 500 },
    ...extra,
  })
  const pedidos = [
    pedido({ id: 'P1' }),
    pedido({ id: 'P2', canal: 'foto', dificil: true, lineasCorrectas: 2, lineasVerdes: 3, verdesMal: 1, perfecto: false }),
  ]

  test('líneas correctas, pedidos perfectos y errores colados en verde', () => {
    const m = medidasModelo({ modelo: 'gpt-5.4-mini', pedidos }, tarifas, 0.9)
    assert.equal(m.lineasCorrectas, 6 / 8)
    assert.equal(m.pedidosPerfectos, 0.5)
    assert.equal(m.verdesMal, 1)
    assert.equal(m.verdes, 7)
  })
  test('coste por pedido = tokens × precio ÷ pedidos, pasado a euros', () => {
    // De los 2000 tokens de entrada, 1000 van en caché (más baratos). Por pedido:
    // (1000 × 0,75 + 1000 × 0,075 + 500 × 4,5) / 1e6 = 0,003075 $ → × 0,9 €
    const c = costePorPedido(pedidos, tarifas.modelos['gpt-5.4-mini'], 0.9)!
    assert.ok(Math.abs(c - 0.003075 * 0.9) < 1e-12)
    assert.equal(textoCostePedido(c), '0,0028')
    assert.equal(costePorPedido(pedidos, undefined, 0.9), null)
  })
  test('datos de la prueba y medias de tiempo', () => {
    const r = validarResultados({ fecha: '2026-12-28', cambio: { usdEur: 0.9, fecha: '2026-12-27' }, modelos: [{ modelo: 'gpt-5.4', pedidos }] })
    assert.deepEqual(datosPrueba(r), { n: 2, correos: 1, whatsapp: 0, pdf: 0, fotos: 1, dificiles: 1 })
    assert.deepEqual(mediasTiempos({ pedidos: [{ aMano: 300, revisando: 60 }, { aMano: 420, revisando: 120 }] }), { aMano: 6, revisando: 1.5 })
  })
})

test('los campos de la calculadora enseñan el punto de miles y se vuelven a leer igual', () => {
  assert.equal(textoCampo(4800), '4.800')
  assert.equal(textoCampo(45), '45')
  assert.equal(textoCampo(24.5), '24,50')
  for (const v of [45, 21, 24, 24.5, 120, 4800, 1234567]) assert.equal(leerNumero(textoCampo(v)), v)
})
