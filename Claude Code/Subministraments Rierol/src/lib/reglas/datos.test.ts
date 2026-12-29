// Catálogo y clientes inventados (datos/): cifras del PRD y coherencia con CONTENIDO.md.
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { cargarClientes, cargarProductos } from './cargar-node.ts'
import { buscarEnCatalogo, crearCatalogo } from './index.ts'

const productos = cargarProductos()
const clientes = cargarClientes()

describe('Catálogo', () => {
  test('«unos 300 productos» (PRD y CONTENIDO.md, apartados 1 y 5.3)', () => {
    assert.ok(productos.length >= 280 && productos.length <= 320, `hay ${productos.length}`)
  })
  test('cada producto tiene todos los campos del PRD y referencias únicas', () => {
    const unidades = ['unidad', 'barra', 'rollo', 'metro', 'bote', 'bolsa', 'tubo', 'par', 'juego', 'kit', 'caja']
    const refs = new Set<string>()
    for (const p of productos) {
      assert.match(p.referencia, /^[A-Z]{2}-[A-Z0-9-]+$/, p.referencia)
      assert.ok(!refs.has(p.referencia), `referencia repetida ${p.referencia}`)
      refs.add(p.referencia)
      assert.ok(p.nombre && p.familia, p.referencia)
      assert.ok(unidades.includes(p.unidad), `${p.referencia}: unidad ${p.unidad}`)
      assert.ok(p.otrosNombres.length >= 1, `${p.referencia}: sin otros nombres`)
      assert.ok(p.precio > 0 && Math.abs(Math.round(p.precio * 100) - p.precio * 100) < 1e-9, `${p.referencia}: precio ${p.precio}`)
      assert.ok(Number.isInteger(p.cantidadHabitualMax) && p.cantidadHabitualMax > 0, p.referencia)
    }
  })
  test('lo que hace falta para los ejemplos: los 2 manguitos del 22 y los 2 codos del 16 (cobre y multicapa)', () => {
    const catalogo = crearCatalogo(productos)
    for (const ref of ['CU-MG-22', 'MC-MG-22', 'CU-C90-16', 'MC-C90-16']) assert.ok(catalogo.porReferencia.has(ref), ref)
    assert.equal(catalogo.porReferencia.get('RD-PUR-MAN')!.cantidadHabitualMax, 20)
  })
  test('E6: no hay ninguna válvula ni cabezal con wifi (tiene que salir rojo), pero sí parecidos', () => {
    assert.ok(!productos.some((p) => /wifi/i.test(p.nombre + p.otrosNombres.join(' '))))
    const catalogo = crearCatalogo(productos)
    assert.ok(buscarEnCatalogo(catalogo, 'válvula termostática radiador cabezal').length >= 2)
  })
})

describe('Clientes', () => {
  test('40 clientes con código único C001–C040 y sin NIF', () => {
    assert.equal(clientes.length, 40)
    assert.deepEqual(
      clientes.map((c) => c.codigo),
      Array.from({ length: 40 }, (_, i) => `C${String(i + 1).padStart(3, '0')}`),
    )
    for (const c of clientes) {
      assert.deepEqual(Object.keys(c).sort(), ['codigo', 'contacto', 'correo', 'poblacion', 'telefono', 'tienda'])
      assert.match(c.correo, /^[a-z]+@[a-z]+\.example$/)
      assert.match(c.telefono, /^\+34 600 000 1\d\d$/)
    }
  })
  test('los de CONTENIDO.md van tal cual', () => {
    const esperados = [
      ['C014', 'Fontaneria Vallsurtell', 'Ramon Vallsurtell', 'Sabadell'],
      ['C007', 'Instal·lacions Escarré', 'Toni Torrisquell', 'Cornellà de Llobregat'],
      ['C022', 'Ferreteria Malagrida', 'Carme Ribasquera', 'Terrassa'],
      ['C031', 'Lampisteria Sanromà', 'Lluís Cardellans', 'Badalona'],
      ['C019', 'Calefaccions Brugalla', 'Pau Brugalla', 'Mataró'],
      ['C026', 'Reformes Montfalgà', 'Sílvia Pratgallo', "L'Hospitalet de Llobregat"],
      ['C011', 'Instal·lacions Rovelló', 'Quim Ferrandolla', 'Sant Cugat del Vallès'],
      ['C035', 'Fontaneria Masclans', 'Eva Garrigosta', 'Rubí'],
    ]
    for (const [codigo, tienda, contacto, poblacion] of esperados) {
      const c = clientes.find((x) => x.codigo === codigo)
      assert.deepEqual(c && [c.tienda, c.contacto, c.poblacion], [tienda, contacto, poblacion], codigo)
    }
    const telefono = (codigo: string) => clientes.find((c) => c.codigo === codigo)?.telefono
    assert.equal(telefono('C007'), '+34 600 000 107')
    assert.equal(telefono('C031'), '+34 600 000 131')
    assert.equal(telefono('C019'), '+34 600 000 119')
    assert.equal(telefono('C035'), '+34 600 000 135')
    assert.equal(clientes.find((c) => c.codigo === 'C014')?.correo, 'ramon@vallsurtell.example')
    assert.equal(clientes.find((c) => c.codigo === 'C026')?.correo, 'silvia@reformesmontfalga.example')
    assert.equal(clientes.find((c) => c.codigo === 'C011')?.correo, 'quim@rovello.example')
  })
  test('el número de E7 (+34 600 000 117) no es de ningún cliente; teléfonos y tiendas sin repetir', () => {
    assert.ok(!clientes.some((c) => c.telefono === '+34 600 000 117'))
    assert.equal(new Set(clientes.map((c) => c.telefono)).size, 40)
    assert.equal(new Set(clientes.map((c) => c.tienda)).size, 40)
    assert.equal(new Set(clientes.map((c) => c.contacto)).size, 40)
  })
  test('nadie se llama Jordi ni Marc (ejemplos de «Cliente no encontrado»)', () => {
    assert.ok(!clientes.some((c) => /^(Jordi|Marc)\b/.test(c.contacto)))
  })
})
