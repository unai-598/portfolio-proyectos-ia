// Pantalla de revisión: de la respuesta de la IA a las líneas con su color, importes, totales,
// botón de aprobar y borrador de respuesta. Todo es código sin IA y hace siempre lo mismo
// (PRD, apartado 3: «La demo y la prueba funcionan igual»).
//
// Uso (demo y npm run evaluar):
//   const revision = crearRevision(respuestaIA, catalogo, clientes)
//   const vista = evaluarRevision(revision, catalogo)      // lo que se pinta
//   const r2 = aceptarLinea(revision, 2)                    // cada acción devuelve una revisión nueva
//
// Precios, importes, IVA y totales salen SIEMPRE del catálogo; la IA no da ningún precio.
import { T, rellenar } from '../../data/textos.ts'
import type { Estado } from '../estados.ts'
import { entero, numero } from '../formato.ts'
import {
  candidatosParaLinea,
  parecidosParaLinea,
  productoPorReferencia,
  seVendePorPiezas,
  type Catalogo,
  type Producto,
} from './catalogo.ts'
import { buscarCliente, clientePorCodigo, type Cliente } from './clientes.ts'
import type { RemitenteIA, RespuestaIA, TipoPedido } from './ia.ts'
import { armarBorrador } from './borrador.ts'

export type { Estado }

/** IVA general en España (CONTENIDO.md 6.4: «IVA (21 %)»). */
export const IVA_POR_CIENTO = 21

/** Más de 5 veces la cantidad habitual máxima es una cantidad rara (PRD, «Cuando algo sale mal»). */
export const VECES_CANTIDAD_RARA = 5

export type EstadoCliente =
  | { estado: 'encontrado'; cliente: Cliente }
  | { estado: 'noEncontrado' }
  | { estado: 'nuevo' }

export type ProblemaCantidad = 'cero' | 'negativa' | 'decimales' | 'muchas'

export interface LineaRevision {
  /** Número de la línea en el pedido, desde 1 («Línea {n}»). No cambia aunque se quiten líneas. */
  n: number
  loQuePidio: string
  busqueda: string
  cantidad: number
  /** Producto propuesto. null = «No lo encuentro». */
  referencia: string | null
  /** Duda de producto que escribió la IA. Se quita al aceptar o al elegir otro producto. */
  dudaProducto: { motivo: string; pregunta: string | null } | null
  /** La persona ha dado por buena una cantidad de más de 5 veces lo habitual (o la ha escrito ella). */
  cantidadAceptada: boolean
  /** 2 o 3 referencias para «Elegir otra opción» (la propuesta, la primera). */
  opciones: string[]
  /** Referencias parecidas para la línea roja (como mucho 3). */
  parecidos: string[]
  quitada: boolean
  /** Si la IA devolvió una referencia que no existe, se guarda aquí y la línea sale roja. */
  referenciaInventada: string | null
  /** La ha añadido la persona con «Añadir línea» porque la IA se la saltó. */
  anadida?: boolean
}

export interface Revision {
  tipo: TipoPedido
  motivoIlegible: string | null
  remitente: RemitenteIA
  cliente: EstadoCliente
  lineas: LineaRevision[]
}

export interface LineaEvaluada {
  linea: LineaRevision
  producto: Producto | null
  estado: Estado
  problemaCantidad: ProblemaCantidad | null
  /** Motivos de la línea amarilla, ya escritos (CONTENIDO.md 6.2). */
  motivos: string[]
  /** null = «Sin precio» (línea roja). */
  precio: number | null
  /** null = «Sin precio» (línea roja) o «Sin importe» (cantidad 0, negativa o con decimales). */
  importe: number | null
  /** Texto de la celda Importe cuando no hay número: «Sin precio» o «Sin importe». */
  textoSinImporte: string | null
  suma: boolean
  /** Si tiene sentido el botón «Aceptar» (hay una duda que se resuelve aceptando). */
  puedeAceptar: boolean
  /** Preguntas de esta línea para el borrador, ya con «– » delante. */
  preguntas: string[]
  opciones: Producto[]
  parecidos: Producto[]
}

export interface Totales {
  base: number
  iva: number
  total: number
}

export interface EstadoAprobar {
  activo: boolean
  texto: string
  /** Líneas amarillas o rojas que quedan (sin contar las quitadas). */
  pendientes: number
  faltaCliente: boolean
}

export interface Conteo {
  n: number
  verdes: number
  amarillas: number
  rojas: number
}

export interface VistaRevision {
  revision: Revision
  /** Todas las líneas, también las quitadas (para «Deshacer»). */
  lineas: LineaEvaluada[]
  /** Solo las que siguen en el pedido. */
  activas: LineaEvaluada[]
  totales: Totales
  /** null si no es un pedido o no se ha podido leer: no hay botón de aprobar. */
  aprobar: EstadoAprobar | null
  conteo: Conteo
  /** Borrador generado por la herramienta. null si no es un pedido (no se prepara respuesta). */
  borrador: string | null
}

// ------------------------------------------------------------------ Formatos
/** Cantidad para los textos: 500 → «500», 1000 → «1.000», 1.5 → «1,5». */
export function formatoCantidad(cantidad: number): string {
  if (Number.isInteger(cantidad)) return entero(cantidad)
  return numero(cantidad, 2).replace(/0+$/, '').replace(/,$/, '')
}

/** Nombre de producto dentro de una frase: «Kit de válvula…» → «kit de válvula…» (las siglas se dejan). */
export const nombreEnFrase = (nombre: string) =>
  /^[A-ZÁÉÍÓÚÑ][a-záéíóúñü]/.test(nombre) ? nombre.charAt(0).toLowerCase() + nombre.slice(1) : nombre

// ------------------------------------------------------------------ Crear la revisión
function unicas(referencias: (string | null | undefined)[], catalogo: Catalogo, max: number): string[] {
  const salida: string[] = []
  for (const r of referencias) {
    const p = productoPorReferencia(catalogo, r)
    if (p && !salida.includes(p.referencia)) salida.push(p.referencia)
    if (salida.length === max) break
  }
  return salida
}

function opcionesDeLinea(propuesta: string, deLaIA: string[], candidatos: string[], catalogo: Catalogo): string[] {
  const suyas = unicas([propuesta, ...deLaIA], catalogo, 3)
  return suyas.length >= 2 ? suyas : unicas([...suyas, ...candidatos], catalogo, 3)
}

/** De la respuesta de la IA (ya validada) a la revisión inicial. */
export function crearRevision(respuesta: RespuestaIA, catalogo: Catalogo, clientes: readonly Cliente[]): Revision {
  // «Pedido» sin ningún producto = no es un pedido (PRD: «sin ningún producto»).
  const tipo: TipoPedido = respuesta.tipo === 'pedido' && respuesta.lineas.length === 0 ? 'noEsPedido' : respuesta.tipo
  const encontrado = buscarCliente(respuesta.remitente, clientes)
  const cliente: EstadoCliente = encontrado ? { estado: 'encontrado', cliente: encontrado } : { estado: 'noEncontrado' }

  const lineas: LineaRevision[] =
    tipo !== 'pedido'
      ? []
      : respuesta.lineas.map((l, i) => {
          const producto = productoPorReferencia(catalogo, l.referencia)
          const inventada = l.referencia && !producto ? l.referencia : null
          const candidatos = candidatosParaLinea(catalogo, l.loQuePidio, l.busqueda).map((c) => c.producto.referencia)
          return {
            n: i + 1,
            loQuePidio: l.loQuePidio,
            busqueda: l.busqueda,
            cantidad: l.cantidad,
            referencia: producto?.referencia ?? null,
            dudaProducto:
              producto && l.seguridad === 'dudo'
                ? { motivo: l.motivo ?? l.pregunta ?? '', pregunta: l.pregunta }
                : null,
            cantidadAceptada: false,
            // Si la IA duda entre 2 o 3 productos, salen esos; si no, se completa con los más parecidos.
            opciones: producto ? opcionesDeLinea(producto.referencia, l.opciones, candidatos, catalogo) : [],
            parecidos: producto
              ? []
              : unicas(
                  [...l.opciones, ...parecidosParaLinea(catalogo, l.loQuePidio, l.busqueda).map((p) => p.referencia)],
                  catalogo,
                  3,
                ),
            quitada: false,
            referenciaInventada: inventada,
          }
        })

  return { tipo, motivoIlegible: respuesta.motivoIlegible, remitente: respuesta.remitente, cliente, lineas }
}

// ------------------------------------------------------------------ Evaluar
export function problemaDeCantidad(producto: Producto, cantidad: number, aceptada: boolean): ProblemaCantidad | null {
  if (cantidad === 0) return 'cero'
  if (cantidad < 0) return 'negativa'
  if (!Number.isInteger(cantidad) && seVendePorPiezas(producto)) return 'decimales'
  if (!aceptada && cantidad > VECES_CANTIDAD_RARA * producto.cantidadHabitualMax) return 'muchas'
  return null
}

const SIN_IMPORTE: ProblemaCantidad[] = ['cero', 'negativa', 'decimales']

export function evaluarLinea(linea: LineaRevision, catalogo: Catalogo): LineaEvaluada {
  const producto = productoPorReferencia(catalogo, linea.referencia)
  const opciones = linea.opciones.map((r) => productoPorReferencia(catalogo, r)).filter((p): p is Producto => !!p)
  const parecidos = linea.parecidos.map((r) => productoPorReferencia(catalogo, r)).filter((p): p is Producto => !!p)
  const R = T.revision
  const P = T.respuesta.piezas

  if (!producto) {
    const parecido = parecidos[0]
    return {
      linea,
      producto: null,
      estado: 'noEncuentro',
      problemaCantidad: null,
      motivos: [],
      precio: null,
      importe: null,
      textoSinImporte: R.lineaRoja.sinPrecio,
      suma: false,
      puedeAceptar: false,
      preguntas: [
        parecido
          ? rellenar(P.noEncontrado, { 'lo que pidió': linea.loQuePidio, 'producto parecido': nombreEnFrase(parecido.nombre) })
          : rellenar(P.noEncontradoSinParecidos, { 'lo que pidió': linea.loQuePidio }),
      ],
      opciones,
      parecidos,
    }
  }

  const problema = problemaDeCantidad(producto, linea.cantidad, linea.cantidadAceptada)
  const cantidadTexto = formatoCantidad(linea.cantidad)
  const motivos: string[] = []
  const preguntas: string[] = []
  if (linea.dudaProducto) {
    if (linea.dudaProducto.motivo) motivos.push(linea.dudaProducto.motivo)
    const pregunta = linea.dudaProducto.pregunta ?? linea.dudaProducto.motivo
    if (pregunta) preguntas.push(rellenar(P.preguntaDuda, { 'pregunta de la línea': pregunta }))
  }
  const maximo = entero(producto.cantidadHabitualMax)
  switch (problema) {
    case 'cero':
      motivos.push(R.motivosCantidad.cero)
      // En una línea añadida, la cantidad la tiene que escribir quien revisa: no se le pregunta al cliente.
      if (!linea.anadida) preguntas.push(rellenar(P.cantidadCero, { 'lo que pidió': linea.loQuePidio }))
      break
    case 'negativa':
      motivos.push(R.motivosCantidad.negativa)
      preguntas.push(rellenar(P.cantidadRara, { 'lo que pidió': linea.loQuePidio }))
      break
    case 'decimales':
      motivos.push(rellenar(R.motivosCantidad.decimales, { cantidad: cantidadTexto }))
      preguntas.push(rellenar(P.cantidadRara, { 'lo que pidió': linea.loQuePidio }))
      break
    case 'muchas':
      motivos.push(rellenar(R.motivosCantidad.muchas, { cantidad: cantidadTexto, máximo: maximo }))
      preguntas.push(rellenar(P.cantidad, { 'lo que pidió': linea.loQuePidio, máximo: maximo }))
      break
  }

  const sinImporte = problema !== null && SIN_IMPORTE.includes(problema)
  const importe = sinImporte ? null : centimos(linea.cantidad * aCentimos(producto.precio)) / 100
  const estado: Estado = linea.dudaProducto || problema ? 'dudo' : 'segura'
  return {
    linea,
    producto,
    estado,
    problemaCantidad: problema,
    motivos,
    precio: producto.precio,
    importe,
    textoSinImporte: sinImporte ? R.sinImporte : null,
    suma: importe !== null,
    puedeAceptar: estado === 'dudo' && (linea.dudaProducto !== null || problema === 'muchas'),
    preguntas,
    opciones,
    parecidos,
  }
}

// Las cuentas se hacen en céntimos enteros para que coincidan con una calculadora (sin errores de coma flotante).
const centimos = (valor: number) => Math.round(valor + Number.EPSILON * Math.abs(valor))
const aCentimos = (euros: number) => Math.round(euros * 100)

/** Base, IVA del 21 % y total. Cada importe se redondea al céntimo antes de sumar; el IVA, sobre la base. */
export function calcularTotales(lineas: readonly LineaEvaluada[]): Totales {
  const base = lineas.reduce((s, l) => (l.suma && !l.linea.quitada ? s + aCentimos(l.importe ?? 0) : s), 0)
  const iva = Math.round((base * IVA_POR_CIENTO) / 100)
  return { base: base / 100, iva: iva / 100, total: (base + iva) / 100 }
}

export function estadoAprobar(activas: readonly LineaEvaluada[], cliente: EstadoCliente): EstadoAprobar {
  const A = T.revision.aprobar
  const pendientes = activas.filter((l) => l.estado !== 'segura').length
  const faltaCliente = cliente.estado === 'noEncontrado'
  let texto: string
  if (activas.length === 0) texto = A.sinLineas
  else if (faltaCliente && pendientes === 1) texto = A.faltaClienteYUnaLinea
  else if (faltaCliente && pendientes > 1) texto = rellenar(A.faltaClienteYLineas, { n: pendientes })
  else if (faltaCliente) texto = A.faltaCliente
  else if (pendientes === 1) texto = A.unaLinea
  else if (pendientes > 1) texto = rellenar(A.variasLineas, { n: pendientes })
  else texto = A.listo
  return { activo: activas.length > 0 && !faltaCliente && pendientes === 0, texto, pendientes, faltaCliente }
}

export function contar(activas: readonly LineaEvaluada[]): Conteo {
  return {
    n: activas.length,
    verdes: activas.filter((l) => l.estado === 'segura').length,
    amarillas: activas.filter((l) => l.estado === 'dudo').length,
    rojas: activas.filter((l) => l.estado === 'noEncuentro').length,
  }
}

export function evaluarRevision(revision: Revision, catalogo: Catalogo): VistaRevision {
  const lineas = revision.lineas.map((l) => evaluarLinea(l, catalogo))
  const activas = lineas.filter((l) => !l.linea.quitada)
  const totales = calcularTotales(activas)
  const esPedido = revision.tipo === 'pedido'
  return {
    revision,
    lineas,
    activas,
    totales,
    aprobar: esPedido ? estadoAprobar(activas, revision.cliente) : null,
    conteo: contar(activas),
    borrador: armarBorrador({
      tipo: revision.tipo,
      remitente: revision.remitente,
      cliente: revision.cliente,
      activas,
      totales,
    }),
  }
}

// ------------------------------------------------------------------ Acciones de la persona que revisa
// Cada acción devuelve una revisión nueva (no cambia la anterior).
function cambiarLinea(revision: Revision, n: number, cambio: (l: LineaRevision) => LineaRevision): Revision {
  return { ...revision, lineas: revision.lineas.map((l) => (l.n === n ? cambio(l) : l)) }
}

/** «Aceptar»: el producto propuesto es el bueno; también da por buena una cantidad alta. */
export const aceptarLinea = (revision: Revision, n: number) =>
  cambiarLinea(revision, n, (l) => (l.referencia ? { ...l, dudaProducto: null, cantidadAceptada: true } : l))

/** «Elegir otra opción» o «Buscar otro producto»: solo vale una referencia que exista en el catálogo. */
export function elegirProducto(revision: Revision, n: number, referencia: string, catalogo: Catalogo): Revision {
  const producto = productoPorReferencia(catalogo, referencia)
  if (!producto) return revision
  return cambiarLinea(revision, n, (l) => ({
    ...l,
    referencia: producto.referencia,
    dudaProducto: null,
    referenciaInventada: null,
    // Una línea roja no tenía opciones: pasan a ser el producto elegido y sus parecidos.
    opciones: l.opciones.length ? l.opciones : unicas([producto.referencia, ...l.parecidos], catalogo, 3),
  }))
}

/** Lee lo que se escribe en «Cantidad»: solo números enteros mayores que 0. */
export function leerCantidad(texto: string): number | null {
  const limpio = texto.trim()
  if (!/^\d+$/.test(limpio)) return null
  const valor = Number(limpio)
  return valor > 0 && Number.isSafeInteger(valor) ? valor : null
}

/** «Cambiar cantidad». Si no es un entero mayor que 0, devuelve el error de CONTENIDO.md 6.3. */
export function cambiarCantidad(
  revision: Revision,
  n: number,
  texto: string,
): { ok: true; revision: Revision } | { ok: false; error: string } {
  const cantidad = leerCantidad(texto)
  if (cantidad === null) return { ok: false, error: T.revision.cantidad.error }
  // La cantidad que escribe la persona es suya: no se vuelve a preguntar aunque sea alta.
  return { ok: true, revision: cambiarLinea(revision, n, (l) => ({ ...l, cantidad, cantidadAceptada: true })) }
}

export const quitarLinea = (revision: Revision, n: number) => cambiarLinea(revision, n, (l) => ({ ...l, quitada: true }))
export const deshacerQuitar = (revision: Revision, n: number) =>
  cambiarLinea(revision, n, (l) => ({ ...l, quitada: false }))

/**
 * «Añadir línea»: un producto del pedido que la IA se saltó. Entra al final con cantidad 0 (en amarillo),
 * así que no se puede aprobar hasta que la persona escribe la cantidad.
 */
export function anadirLinea(revision: Revision, referencia: string, catalogo: Catalogo): Revision {
  const producto = productoPorReferencia(catalogo, referencia)
  if (!producto || revision.tipo !== 'pedido') return revision
  const nueva: LineaRevision = {
    n: Math.max(0, ...revision.lineas.map((l) => l.n)) + 1,
    loQuePidio: producto.nombre,
    busqueda: producto.nombre,
    cantidad: 0,
    referencia: producto.referencia,
    dudaProducto: null,
    cantidadAceptada: false,
    opciones: [],
    parecidos: [],
    quitada: false,
    referenciaInventada: null,
    anadida: true,
  }
  return { ...revision, lineas: [...revision.lineas, nueva] }
}

/** Selector de cliente: un código de la lista o «nuevo». */
export function elegirCliente(revision: Revision, eleccion: string, clientes: readonly Cliente[]): Revision {
  if (eleccion === 'nuevo') return { ...revision, cliente: { estado: 'nuevo' } }
  const cliente = clientePorCodigo(clientes, eleccion)
  return cliente ? { ...revision, cliente: { estado: 'encontrado', cliente } } : revision
}

// ------------------------------------------------------------------ Después de aprobar
/** Número provisional «P-{año}-{4 cifras al azar}» (CONTENIDO.md 6.6). No se guarda en ningún sitio. */
export const numeroProvisional = (anio: number, azar: () => number = Math.random) =>
  `P-${anio}-${String(Math.floor(azar() * 10000)).padStart(4, '0')}`

export interface LineaAprobada {
  referencia: string
  nombre: string
  cantidad: number
  precio: number
  importe: number
}

/** Líneas que pasan al programa de gestión (solo si se puede aprobar). */
export function lineasAprobadas(vista: VistaRevision): LineaAprobada[] {
  return vista.activas
    .filter((l): l is LineaEvaluada & { producto: Producto; importe: number } => !!l.producto && l.importe !== null)
    .map((l) => ({
      referencia: l.producto.referencia,
      nombre: l.producto.nombre,
      cantidad: l.linea.cantidad,
      precio: l.producto.precio,
      importe: l.importe,
    }))
}
