// Búsqueda en el catálogo: faltas, palabras sin acento, abreviaturas («cu», «del 22», 1/2") y catalán.
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { cargarCatalogo } from './cargar-node.ts'
import { buscarEnCatalogo, candidatosParaLinea, palabras } from './index.ts'

const catalogo = cargarCatalogo()
const primero = (texto: string) => candidatosParaLinea(catalogo, texto)[0]?.producto.referencia

describe('Normalización', () => {
  test('acentos, plurales, catalán y medidas', () => {
    assert.deepEqual(palabras('20 Codos CU del 22'), ['20', 'codo', 'cobre', '22'])
    assert.deepEqual(palabras('10 colzes de coure del 16'), ['10', 'codo', 'cobre', '16'])
    assert.deepEqual(palabras('Llave de paso de esfera 1/2"'), ['llave', 'paso', 'esfera', '1/2'])
    assert.deepEqual(palabras("2 vasos d'expansió de 8l"), ['2', 'vaso', 'expansion', '8'])
    assert.deepEqual(palabras('Llave de escuadra 1/2x3/8'), ['llave', 'escuadra', '1/2', '3/8'])
    assert.deepEqual(palabras('Llave de 1 1/4"'), ['llave', '1-1/4'])
    assert.deepEqual(palabras('Codo de Ø22mm'), ['codo', '22'])
  })
})

describe('Encuentra el producto bueno el primero', () => {
  const casos: [string, string][] = [
    ['codo de cobre del 22', 'CU-C90-22'],
    ['20 codos cu del 22', 'CU-C90-22'],
    ['codo cobre 22', 'CU-C90-22'],
    ['codos de cobre de 90° de 15 mm', 'CU-C90-15'],
    ['codo de 45 de cobre del 18', 'CU-C45-18'],
    ['10 tubos de cobre de 15 mm, barra de 5 m', 'CU-TB-15'],
    ['llaves de paso de esfera de 1/2"', 'LL-ESF-12'],
    ['6 claus de pas de 1/2', 'LL-ESF-12'],
    ['llave de paso de 3/4', 'LL-ESF-34'],
    ['2 botes de pasta de soldar de 250 g', 'SE-PSO-250'],
    ['2 rollos teflon', 'SE-TEF-12'],
    ['5 rotllos de tefló', 'SE-TEF-12'],
    ['3 tubs de silicona', 'SE-SIL-BL'],
    ['4 purgadors automàtics', 'RD-PUR-AUT'],
    ['500 purgadores manuales de radiador', 'RD-PUR-MAN'],
    ["2 vasos d'expansió de 8 l", 'CA-VE-8'],
    ['2 vasos de expansión de 18 l', 'CA-VE-18'],
    ['3 radiadores de aluminio de 6 elementos', 'RD-AL-6'],
    ['6 tapones de radiador de 1"', 'RD-TAP-1'],
    ['2 llaves de escuadra 1/2 x 3/8', 'LL-ESC-1238'],
    ['6 latiguillos de 40 cm', 'FL-12-40'],
    ['Latiguillo flexible 1/2" 30 cm', 'FL-12-30'],
    ['Junta de fibra 3/4" (bolsa de 10)', 'SE-JFI-34'],
    ['Sifón de lavabo extensible', 'DS-SIF-LVE'],
    ['Valvula de desague de lavabo', 'DS-VAL-LAV'],
    ['Grifo de jardín 1/2"', 'GR-JAR-12'],
    ['multicapa del 20', 'MC-TM-20'],
    ['manguito de multicapa del 22', 'MC-MG-22'],
    ['maniguet de coure del 22', 'CU-MG-22'],
  ]
  for (const [texto, ref] of casos) test(`«${texto}» → ${ref}`, () => assert.equal(primero(texto), ref))
})

describe('Tolera faltas de ortografía', () => {
  const casos: [string, string][] = [
    ['manguitso cobre 22', 'CU-MG-22'],
    ['purgadro manual', 'RD-PUR-MAN'],
    ['silicoma sanitaria', 'SE-SIL-BL'],
    ['latiguilo de 40 cm', 'FL-12-40'],
    ['radiadro de aluminio de 8 elementos', 'RD-AL-8'],
  ]
  for (const [texto, ref] of casos) test(`«${texto}» → ${ref}`, () => assert.equal(primero(texto), ref))
})

describe('Dudas que tienen que salir', () => {
  test('«manguitos del 22»: los 2 primeros son el de cobre y el de multicapa, empatados', () => {
    const [a, b] = candidatosParaLinea(catalogo, '10 manguitos del 22')
    assert.deepEqual([a!.producto.referencia, b!.producto.referencia].sort(), ['CU-MG-22', 'MC-MG-22'])
    assert.equal(a!.puntuacion, b!.puntuacion)
  })
  test('«colzes del 16»: el de cobre y el de multicapa salen entre los primeros', () => {
    const refs = candidatosParaLinea(catalogo, '10 colzes del 16').slice(0, 3).map((c) => c.producto.referencia)
    assert.ok(refs.includes('CU-C90-16') && refs.includes('MC-C90-16'), refs.join(', '))
  })
})

describe('Buscador «Buscar otro producto»', () => {
  test('por referencia exacta o por el principio', () => {
    assert.equal(buscarEnCatalogo(catalogo, 'cu-c90-22')[0]!.producto.referencia, 'CU-C90-22')
    assert.ok(buscarEnCatalogo(catalogo, 'CU-C90').every((c) => c.producto.referencia.startsWith('CU-C90')))
  })
  test('con «Ref.» delante de la referencia', () => {
    for (const t of ['Ref. CA-VE-50', 'ref: ca-ve-50', 'Referencia CA-VE-50', 'referència CA-VE-50', '2 Ref. CA-VE-50'])
      assert.deepEqual(buscarEnCatalogo(catalogo, t).map((c) => c.producto.referencia), ['CA-VE-50'], t)
    assert.equal(primero('Ref. VL-SEG-3B'), 'VL-SEG-3B')
    assert.deepEqual(buscarEnCatalogo(catalogo, 'Ref. CA-BOM-9999'), [])
  })
  test('de 5 a 10 candidatos, nunca más de 10', () => {
    assert.ok(buscarEnCatalogo(catalogo, 'codo').length <= 10)
    assert.ok(candidatosParaLinea(catalogo, 'codo cobre').length >= 5)
  })
  test('sin resultados con palabras que no son de fontanería', () => {
    assert.deepEqual(buscarEnCatalogo(catalogo, 'zzqx'), [])
    assert.deepEqual(buscarEnCatalogo(catalogo, '   '), [])
  })
})
