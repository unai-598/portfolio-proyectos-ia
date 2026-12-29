// Los pedidos de ejemplo E1–E9 dan exactamente lo que pide el PRD (apartado 8). Las lecturas son las
// de referencia (datos/lecturas-referencia.json), pasadas por las mismas reglas que la demo y la prueba.
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { cargarCatalogo, cargarClientes, cargarLecturasEjemplo, cargarLecturasReferencia } from './cargar-node.ts'
import {
  aceptarLinea,
  buscarEnCatalogo,
  cambiarCantidad,
  conRemitenteDelCanal,
  crearRevision,
  elegirCliente,
  elegirProducto,
  evaluarRevision,
  lineasAprobadas,
  type Revision,
} from './index.ts'

const catalogo = cargarCatalogo()
const clientes = cargarClientes()
const lecturas = cargarLecturasReferencia()
const revisar = (id: string) => crearRevision(lecturas.pedidos[id]!, catalogo, clientes)
const ver = (r: Revision) => evaluarRevision(r, catalogo)
const estados = (r: Revision) => ver(r).activas.map((l) => l.estado)
const FIRMA = 'Gracias.\nOficina de pedidos · Subministraments Rierol'

describe('Lecturas de referencia', () => {
  test('son de referencia, sin fecha ni modelo (no son una llamada real)', () => {
    assert.equal(lecturas.origen, 'referencia-manual')
    assert.equal(lecturas.fecha, null)
    assert.equal(lecturas.modelo, null)
    assert.deepEqual(Object.keys(lecturas.pedidos), ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9'])
  })
})

describe('E1 · correo limpio de un cliente conocido', () => {
  const r = revisar('E1')
  test('4 líneas, todo verde y «Aprobar pedido» activo desde el principio', () => {
    assert.deepEqual(estados(r), ['segura', 'segura', 'segura', 'segura'])
    assert.deepEqual(ver(r).aprobar, { activo: true, texto: 'Aprobar pedido', pendientes: 0, faltaCliente: false })
    assert.equal(r.cliente.estado === 'encontrado' && r.cliente.cliente.codigo, 'C014')
  })
  test('las cuentas cuadran con calculadora (2 decimales)', () => {
    // 10 × 27,90 + 20 × 0,48 + 4 × 4,90 + 2 × 5,20 = 318,60; IVA 66,906 → 66,91; total 385,51
    assert.deepEqual(ver(r).activas.map((l) => l.importe), [279, 9.6, 19.6, 10.4])
    assert.deepEqual(ver(r).totales, { base: 318.6, iva: 66.91, total: 385.51 })
  })
  test('cambio una cantidad verde de 10 a 12: importe y total cambian al momento', () => {
    const c = cambiarCantidad(r, 1, '12')
    assert.ok(c.ok)
    const v = ver(c.revision)
    assert.equal(v.activas[0]!.estado, 'segura')
    assert.equal(v.activas[0]!.importe, 334.8)
    assert.deepEqual(v.totales, { base: 374.4, iva: 78.62, total: 453.02 })
  })
  test('el borrador confirma el pedido', () => {
    assert.equal(
      ver(r).borrador,
      `Hola, Ramon:\n\nHemos recibido tu pedido de 4 líneas. Total: 385,51 € con IVA. Te avisamos cuando esté preparado.\n\n${FIRMA}`,
    )
  })
})

describe('E2 · WhatsApp con abreviaturas y una duda', () => {
  const r = revisar('E2')
  test('«codos cu del 22» → codo 90° de cobre de Ø22 mm, en verde', () => {
    const l = ver(r).activas[0]!
    assert.equal(l.producto?.nombre, 'Codo 90° de cobre para soldar de Ø22 mm')
    assert.equal(l.estado, 'segura')
  })
  test('«manguitos del 22» en amarillo, con cobre y multicapa como opciones', () => {
    const l = ver(r).activas[1]!
    assert.equal(l.estado, 'dudo')
    assert.deepEqual(l.motivos, ['Hay 2 manguitos del 22: de cobre y de multicapa'])
    assert.deepEqual(l.opciones.map((p) => p.referencia).sort(), ['CU-MG-22', 'MC-MG-22'])
    assert.equal(ver(r).activas[2]!.estado, 'segura')
  })
  test('«Aprobar pedido» dice «Queda 1 línea por revisar» y no se puede pulsar', () => {
    assert.deepEqual(ver(r).aprobar, { activo: false, texto: 'Queda 1 línea por revisar', pendientes: 1, faltaCliente: false })
    assert.match(ver(r).borrador!, /– ¿Los manguitos del 22 son de cobre o de multicapa\?/)
  })
  test('elijo el manguito de cobre: verde, total recalculado, el borrador deja de preguntar y se puede aprobar', () => {
    const antes = ver(r)
    const despues = ver(elegirProducto(r, 2, 'CU-MG-22', catalogo))
    assert.equal(despues.activas[1]!.producto?.nombre, 'Manguito de cobre para soldar de Ø22 mm')
    assert.equal(despues.activas[1]!.estado, 'segura')
    assert.notEqual(despues.totales.total, antes.totales.total)
    assert.deepEqual(despues.totales, { base: 31.5, iva: 6.62, total: 38.12 })
    assert.doesNotMatch(despues.borrador!, /manguitos/)
    assert.match(despues.borrador!, /Hemos recibido tu pedido de 3 líneas\. Total: 38,12 € con IVA/)
    assert.deepEqual(despues.aprobar, { activo: true, texto: 'Aprobar pedido', pendientes: 0, faltaCliente: false })
    // Pantalla «Listo para pasar al programa de gestión»: 3 líneas con referencia, los manguitos ya de cobre
    assert.deepEqual(
      lineasAprobadas(despues).map((l) => [l.referencia, l.cantidad, l.precio, l.importe]),
      [['CU-C90-22', 20, 1.15, 23], ['CU-MG-22', 10, 0.72, 7.2], ['SE-TEF-12', 2, 0.65, 1.3]],
    )
  })
  test('busco «codo de cobre del 22»: el primero es el codo 90° de cobre de Ø22 mm', () => {
    assert.equal(buscarEnCatalogo(catalogo, 'codo de cobre del 22')[0]!.producto.referencia, 'CU-C90-22')
  })
})

describe('E3 · hoja PDF de 12 líneas, una con cantidad 0', () => {
  const v = ver(revisar('E3'))
  test('11 verdes y 1 amarilla «Cantidad 0», sin importe y sin sumar', () => {
    assert.equal(v.activas.length, 12)
    assert.equal(v.conteo.verdes, 11)
    assert.equal(v.conteo.amarillas, 1)
    const l = v.activas[5]!
    assert.equal(l.estado, 'dudo')
    assert.deepEqual(l.motivos, ['Cantidad 0'])
    assert.equal(l.importe, null)
    assert.equal(l.textoSinImporte, 'Sin importe')
    assert.equal(l.suma, false)
    assert.match(v.borrador!, /– En «Latiguillo flexible 1\/2" 40 cm» no pone cantidad\. ¿Cuántos necesitas\?/)
  })
  test('«Aceptar» no basta con cantidad 0: hay que cambiar la cantidad', () => {
    const r = revisar('E3')
    assert.equal(v.activas[5]!.puedeAceptar, false)
    assert.equal(ver(aceptarLinea(r, 6)).activas[5]!.estado, 'dudo')
    const c = cambiarCantidad(r, 6, '3')
    assert.ok(c.ok)
    assert.equal(ver(c.revision).activas[5]!.estado, 'segura')
    assert.equal(ver(c.revision).aprobar?.activo, true)
  })
})

describe('E4 · foto de una lista a mano en catalán', () => {
  const v = ver(revisar('E4'))
  test('6 líneas leídas: 5 verdes y 1 amarilla (¿de cobre o de multicapa?)', () => {
    assert.equal(v.activas.length, 6)
    assert.deepEqual(v.activas.map((l) => l.estado), ['segura', 'dudo', 'segura', 'segura', 'segura', 'segura'])
    assert.deepEqual(v.activas[1]!.opciones.map((p) => p.referencia).sort(), ['CU-C90-16', 'MC-C90-16'])
    assert.match(v.borrador!, /– ¿Los colzes del 16 son de cobre o de multicapa\?/)
    assert.equal(v.revision.cliente.estado === 'encontrado' && v.revision.cliente.cliente.codigo, 'C031')
  })
})

describe('E5 · foto movida', () => {
  const v = ver(revisar('E5'))
  test('«No he podido leer bien este pedido», sin líneas inventadas, y el borrador pide reenviarlo', () => {
    assert.equal(v.revision.tipo, 'ilegible')
    assert.equal(v.revision.motivoIlegible, 'La foto está movida: no se leen ni los productos ni las cantidades.')
    assert.equal(v.lineas.length, 0)
    assert.equal(v.aprobar, null)
    assert.equal(
      v.borrador,
      `Hola, Pau:\n\nNo hemos podido leer bien tu pedido. ¿Nos lo reenvías con una foto más nítida o escrito?\n\n${FIRMA}`,
    )
  })
})

describe('E6 · producto que no está en el catálogo', () => {
  const v = ver(revisar('E6'))
  test('esa línea en rojo «No lo encuentro», sin precio y con parecidos', () => {
    const l = v.activas[0]!
    assert.equal(l.estado, 'noEncuentro')
    assert.equal(l.precio, null)
    assert.equal(l.importe, null)
    assert.equal(l.textoSinImporte, 'Sin precio')
    assert.ok(l.parecidos.length >= 1 && l.parecidos.length <= 3)
    assert.equal(l.parecidos[0]!.referencia, 'RD-KIT-TER')
    assert.deepEqual(v.activas.slice(1).map((x) => x.estado), ['segura', 'segura'])
    assert.equal(v.aprobar?.texto, 'Queda 1 línea por revisar')
  })
  test('el borrador le pregunta por el producto, con un parecido', () => {
    assert.match(
      v.borrador!,
      /– «4 válvulas termostáticas para radiador con cabezal wifi»: no lo tenemos en el catálogo\. ¿Te vale kit de válvula termostática para radiador de 1\/2" con cabezal y detentor\?/,
    )
  })
})

describe('E7 · remitente que no es cliente', () => {
  const r = revisar('E7')
  test('«Cliente no encontrado»: no se aprueba hasta elegir cliente', () => {
    assert.equal(r.cliente.estado, 'noEncontrado')
    assert.deepEqual(ver(r).aprobar, { activo: false, texto: 'Falta elegir el cliente', pendientes: 0, faltaCliente: true })
  })
  test('«Cliente nuevo»: se puede aprobar y el borrador le pide los datos para la factura', () => {
    const v = ver(elegirCliente(r, 'nuevo', clientes))
    assert.equal(v.aprobar?.activo, true)
    assert.match(v.borrador!, /^Hola, Marc:/)
    assert.match(v.borrador!, /– Como es tu primer pedido, pásanos el nombre de la empresa, el NIF y la dirección de entrega para la factura\./)
  })
  test('eligiendo uno de los 40 clientes también se puede aprobar', () => {
    const v = ver(elegirCliente(r, 'C001', clientes))
    assert.equal(v.aprobar?.activo, true)
  })
})

describe('E8 · 500 purgadores (lo habitual es hasta 20)', () => {
  const r = revisar('E8')
  const v = ver(r)
  test('línea amarilla con la pregunta de la cantidad; la herramienta no la cambia', () => {
    const l = v.activas[0]!
    assert.equal(l.estado, 'dudo')
    assert.deepEqual(l.motivos, ['¿500? Lo habitual en este producto es hasta 20.'])
    assert.equal(l.linea.cantidad, 500)
    // más de 5 veces lo habitual: el importe se calcula y suma
    assert.equal(l.importe, 550)
    assert.equal(l.suma, true)
    assert.match(v.borrador!, /– Nos pides «500 purgadores manuales de radiador»\. ¿Es correcto\? Lo normal es pedir hasta 20\./)
  })
  test('al aceptar la cantidad pasa a verde y sigue siendo 500', () => {
    const l = ver(aceptarLinea(r, 1)).activas[0]!
    assert.equal(l.estado, 'segura')
    assert.equal(l.linea.cantidad, 500)
  })
})

describe('E9 · pregunta por el horario', () => {
  const v = ver(revisar('E9'))
  test('solo «Esto no parece un pedido»: sin productos, sin botón y sin borrador', () => {
    assert.equal(v.revision.tipo, 'noEsPedido')
    assert.equal(v.lineas.length, 0)
    assert.equal(v.aprobar, null)
    assert.equal(v.borrador, null)
  })
})

describe('Lecturas reales que enseña la demo (datos/lecturas-ejemplo.json)', () => {
  const reales = cargarLecturasEjemplo()
  const v = (id: string) => ver(crearRevision(reales.pedidos[id]!, catalogo, clientes))
  // E5: a la IA solo le llega la foto; quién la envía se sabe por el chat (herramienta.ts hace lo mismo).
  const PAU = { nombre: 'Pau Brugalla', telefono: '+34 600 000 119' }
  test('llevan la fecha y el modelo de la prueba', () => {
    assert.equal(reales.origen, 'prueba')
    assert.match(reales.fecha!, /^\d{4}-\d{2}-\d{2}$/)
    assert.ok(reales.modelo)
  })
  test('E1 a E9 dan los mismos productos, cantidades, colores y cliente que pide el PRD', () => {
    const resumen = (x: ReturnType<typeof ver>) => ({
      tipo: x.revision.tipo,
      cliente: x.revision.cliente.estado === 'encontrado' ? x.revision.cliente.cliente.codigo : x.revision.cliente.estado,
      // Si hay duda de producto valen las mismas opciones, sea cual sea la que proponga primero.
      lineas: x.activas.map((l) => [
        l.linea.dudaProducto ? l.opciones.map((p) => p.referencia).sort() : (l.producto?.referencia ?? null),
        l.linea.cantidad,
        l.estado,
      ]),
    })
    for (const id of Object.keys(lecturas.pedidos)) {
      const real = id === 'E5' ? ver(crearRevision(conRemitenteDelCanal(reales.pedidos.E5!, PAU), catalogo, clientes)) : v(id)
      assert.deepEqual(resumen(real), resumen(ver(revisar(id))), id)
    }
  })
  test('el remitente del canal solo se usa si el pedido no dice nada de quién lo envía', () => {
    assert.deepEqual(conRemitenteDelCanal(reales.pedidos.E5!, PAU).remitente, { ...PAU, tienda: null, correo: null })
    assert.equal(conRemitenteDelCanal(reales.pedidos.E4!, PAU), reales.pedidos.E4)
  })
})

describe('Lector de pantalla: recuento al cargar cada ejemplo', () => {
  test('verdes, amarillas y rojas de E1–E9', () => {
    const recuento = Object.fromEntries(
      Object.keys(lecturas.pedidos).map((id) => {
        const c = ver(revisar(id)).conteo
        return [id, [c.n, c.verdes, c.amarillas, c.rojas]]
      }),
    )
    assert.deepEqual(recuento, {
      E1: [4, 4, 0, 0],
      E2: [3, 2, 1, 0],
      E3: [12, 11, 1, 0],
      E4: [6, 5, 1, 0],
      E5: [0, 0, 0, 0],
      E6: [3, 2, 0, 1],
      E7: [2, 2, 0, 0],
      E8: [3, 2, 1, 0],
      E9: [0, 0, 0, 0],
    })
  })
})
