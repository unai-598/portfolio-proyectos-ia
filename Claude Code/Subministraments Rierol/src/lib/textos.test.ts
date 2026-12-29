// Textos añadidos a CONTENIDO.md el 23-12-2026: etiqueta provisional (5.1), unidades de venta (6.2),
// formas en singular del botón de aprobar (6.5) y del borrador (7), y la minúscula de «¿Te vale…?».
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { T, unidadDeVenta } from '../data/textos.ts'
import { etiquetaResultado } from './etiqueta-resultado.ts'
import { cargarCatalogo, cargarClientes, cargarLecturasReferencia, cargarProductos } from './reglas/cargar-node.ts'
import { crearRevision, evaluarRevision, nombreEnFrase, type LineaIA, type RespuestaIA, type UnidadVenta } from './reglas/index.ts'

const catalogo = cargarCatalogo()
const clientes = cargarClientes()
const linea = (referencia: string, cantidad: number, extra: Partial<LineaIA> = {}): LineaIA => ({
  loQuePidio: `${cantidad} cosas`,
  cantidad,
  busqueda: '',
  referencia,
  seguridad: 'segura',
  opciones: [],
  motivo: null,
  pregunta: null,
  ...extra,
})
const ver = (lineas: LineaIA[], nombre = 'Ramon Vallsurtell', correo: string | null = 'ramon@vallsurtell.example') => {
  const r: RespuestaIA = { tipo: 'pedido', motivoIlegible: null, remitente: { nombre, tienda: null, telefono: null, correo }, lineas }
  return evaluarRevision(crearRevision(r, catalogo, clientes), catalogo)
}

describe('Etiqueta de los pedidos de ejemplo (5.1)', () => {
  test('lecturas de referencia manual → etiqueta provisional', () => {
    assert.equal(etiquetaResultado(cargarLecturasReferencia()), 'Resultado de referencia, preparado a mano')
    assert.equal(
      etiquetaResultado({ origen: 'referencia-manual', fecha: '2026-12-20', modelo: 'gpt-5.4-mini' }),
      'Resultado de referencia, preparado a mano',
    )
  })
  test('lecturas de la prueba → fecha dd-mm-aaaa y modelo', () => {
    assert.equal(
      etiquetaResultado({ origen: 'prueba', fecha: '2026-12-20', modelo: 'gpt-5.4-mini' }),
      'Resultado guardado de la prueba del 20-12-2026 con gpt-5.4-mini',
    )
  })
  test('sin fecha o sin modelo no se presenta como resultado de la prueba', () => {
    assert.equal(etiquetaResultado({ origen: 'prueba', fecha: null, modelo: 'gpt-5.4' }), T.herramienta.ejemplos.etiquetaProvisional)
  })
})

describe('Unidad de venta (6.2)', () => {
  test('1 → singular; 0, 2 y decimales → plural', () => {
    assert.equal(unidadDeVenta('barra', 1), 'barra')
    assert.equal(unidadDeVenta('barra', 2), 'barras')
    assert.equal(unidadDeVenta('unidad', 1), 'unidad')
    assert.equal(unidadDeVenta('unidad', 10), 'unidades')
    assert.equal(unidadDeVenta('par', 3), 'pares')
    assert.equal(unidadDeVenta('metro', 1.5), 'metros')
    assert.equal(unidadDeVenta('kit', 0), 'kits')
  })
  test('cubre todas las unidades del catálogo y del tipo UnidadVenta', () => {
    // Si se añade una unidad al tipo sin su texto, esto no compila (astro check).
    const comprobacion: Record<UnidadVenta, readonly [string, string]> = T.revision.unidadesVenta
    const enCatalogo = new Set(cargarProductos().map((p) => p.unidad))
    for (const u of enCatalogo) assert.ok(u in comprobacion, `Falta el texto de la unidad «${u}»`)
    assert.equal(Object.keys(T.revision.unidadesVenta).length, 11)
  })
})

describe('Formas en singular', () => {
  const dudosa = (ref: string) => linea(ref, 1, { seguridad: 'dudo', motivo: 'Duda' })
  test('botón de aprobar: «Falta el cliente y 1 línea por revisar» (6.5)', () => {
    const v = ver([dudosa('CU-MG-22'), linea('CU-C90-22', 1)], 'Jordi', null)
    assert.deepEqual(v.aprobar, { activo: false, texto: 'Falta el cliente y 1 línea por revisar', pendientes: 1, faltaCliente: true })
  })
  test('borrador de 1 sola línea: «tu pedido de 1 línea» (7)', () => {
    const v = ver([linea('CU-C90-22', 10)])
    assert.match(v.borrador!, /Hemos recibido tu pedido de 1 línea\. Total: [\d.,]+ € con IVA\. Te avisamos cuando esté preparado\./)
    assert.doesNotMatch(v.borrador!, /1 líneas/)
  })
  test('borrador de 2 líneas sigue en plural', () => {
    assert.match(ver([linea('CU-C90-22', 10), linea('CU-MG-22', 2)]).borrador!, /Hemos recibido tu pedido de 2 líneas\./)
  })
  test('«¿Te vale {producto}?»: primera letra en minúscula, siglas intactas (7)', () => {
    assert.equal(nombreEnFrase('Kit de válvula termostática'), 'kit de válvula termostática')
    assert.equal(nombreEnFrase('PPR tubo'), 'PPR tubo')
    assert.equal(nombreEnFrase('Ánodo de magnesio'), 'ánodo de magnesio')
  })
})
