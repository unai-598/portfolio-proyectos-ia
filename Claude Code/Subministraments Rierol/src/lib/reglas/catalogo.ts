// Catálogo (datos/catalogo.json) y búsqueda de productos parecidos.
// Es la parte SIN IA: busca los 5 a 10 productos más parecidos a lo que pidió el cliente (PRD, apartado 5,
// «Cómo se encuentra cada producto») y comprueba que la referencia que elige la IA existe.
import { distancia, esNumero, palabras, sinCantidadInicial } from './normalizar.ts'

/** Unidad de venta. Todas son por piezas menos «metro», que admite decimales. */
export type UnidadVenta = 'unidad' | 'barra' | 'rollo' | 'metro' | 'bote' | 'bolsa' | 'tubo' | 'par' | 'juego' | 'kit' | 'caja'

export interface Producto {
  referencia: string
  nombre: string
  familia: string
  unidad: UnidadVenta
  /** Otras formas de llamarlo: abreviaturas, catalán, cómo lo escriben los clientes. */
  otrosNombres: string[]
  /** Precio por unidad de venta, sin IVA, en euros. El mismo para todos los clientes. */
  precio: number
  /** Cantidad habitual máxima por pedido. Más de 5 veces esto es una cantidad rara. */
  cantidadHabitualMax: number
}

export interface Candidato {
  producto: Producto
  /** De 0 a 1 (2 si se ha buscado por la referencia exacta). Solo sirve para ordenar. */
  puntuacion: number
}

export interface Catalogo {
  productos: readonly Producto[]
  porReferencia: ReadonlyMap<string, Producto>
  /** Palabras de cada producto (nombre y otros nombres), calculadas una sola vez. */
  campos: readonly (readonly string[][])[]
}

export function crearCatalogo(productos: readonly Producto[]): Catalogo {
  const porReferencia = new Map<string, Producto>()
  for (const p of productos) porReferencia.set(p.referencia.toUpperCase(), p)
  const campos = productos.map((p) => [p.nombre, ...p.otrosNombres].map((t) => palabras(t)))
  return { productos, porReferencia, campos }
}

/** El producto de una referencia, o null si no existe (la IA nunca puede inventarse una). */
export const productoPorReferencia = (catalogo: Catalogo, referencia: string | null | undefined): Producto | null =>
  referencia ? (catalogo.porReferencia.get(referencia.trim().toUpperCase()) ?? null) : null

export const existeReferencia = (catalogo: Catalogo, referencia: string | null | undefined) =>
  productoPorReferencia(catalogo, referencia) !== null

/** Por piezas = no admite decimales en la cantidad. */
export const seVendePorPiezas = (producto: Producto) => producto.unidad !== 'metro'

/** Qué parte de lo buscado está en un campo del producto. Las medidas pesan más que las palabras. */
function puntuarCampo(buscado: readonly string[], campo: readonly string[]): number {
  let peso = 0
  let logrado = 0
  const usados = new Set<number>()
  for (const p of buscado) {
    const w = esNumero(p) ? 1.5 : 1
    peso += w
    let mejor = 0
    let indice = -1
    campo.forEach((c, i) => {
      let m = 0
      if (c === p) m = 1
      else if (!esNumero(p) && !esNumero(c) && p.length >= 4 && c.length >= 4) {
        if (c.startsWith(p) || p.startsWith(c)) m = 0.8
        else {
          const tope = p.length >= 7 ? 2 : 1
          if (distancia(p, c, tope) <= tope) m = 0.75
        }
      }
      if (m > mejor) {
        mejor = m
        indice = i
      }
    })
    if (indice >= 0) usados.add(indice)
    logrado += w * mejor
  }
  if (peso === 0) return 0
  // Pequeña penalización por cada palabra del producto que no se ha pedido: gana el nombre más ajustado.
  return logrado / peso - 0.03 * (campo.length - usados.size)
}

/** «Ref.» o «Referencia» (con o sin cantidad) delante de un código del catálogo: «Ref. CA-VE-50» → «CA-VE-50». */
const ANTES_DE_REFERENCIA = /^(?:\d+\s*(?:x\s+)?)?ref(?:er[eè]ncia)?\s*[.:]*\s*(?=[a-z]{2}-)/i

export interface OpcionesBusqueda {
  /** Cuántos resultados como máximo. Por defecto 10. */
  max?: number
  /** Puntuación mínima para salir. Por defecto 0,34. */
  minimo?: number
}

/**
 * Busca en el catálogo por nombre, otros nombres o referencia. Entiende faltas, palabras sin acento,
 * plurales, abreviaturas («cu», «del 22», 1/2") y catalán. Devuelve de más a menos parecido.
 * Sirve para los candidatos que se pasan a la IA y para el buscador «Buscar otro producto».
 */
export function buscarEnCatalogo(catalogo: Catalogo, texto: string, opciones: OpcionesBusqueda = {}): Candidato[] {
  const { max = 10, minimo = 0.34 } = opciones
  const limpio = texto.trim().replace(ANTES_DE_REFERENCIA, '')
  if (!limpio) return []

  // Búsqueda por referencia (exacta o por el principio, desde 4 caracteres)
  const comoReferencia = limpio.toUpperCase().replace(/\s+/g, '')
  const porReferencia: Candidato[] = []
  if (comoReferencia.length >= 4 && /^[A-Z]{2}-/.test(comoReferencia)) {
    for (const p of catalogo.productos) {
      if (p.referencia === comoReferencia) porReferencia.push({ producto: p, puntuacion: 2 })
      else if (p.referencia.startsWith(comoReferencia)) porReferencia.push({ producto: p, puntuacion: 1.5 })
    }
  }

  const buscado = [...new Set(palabras(sinCantidadInicial(limpio)))]
  const resultados: { candidato: Candidato; orden: number }[] = porReferencia.map((c) => ({
    candidato: c,
    orden: catalogo.productos.indexOf(c.producto),
  }))
  // Si lo escrito es una referencia, solo salen las referencias que encajan.
  if (buscado.length > 0 && porReferencia.length === 0) {
    catalogo.productos.forEach((producto, orden) => {
      if (porReferencia.some((c) => c.producto === producto)) return
      let puntuacion = 0
      for (const campo of catalogo.campos[orden]!) puntuacion = Math.max(puntuacion, puntuarCampo(buscado, campo))
      if (puntuacion >= minimo) resultados.push({ candidato: { producto, puntuacion }, orden })
    })
  }
  return resultados
    .sort((a, b) => b.candidato.puntuacion - a.candidato.puntuacion || a.orden - b.orden)
    .slice(0, max)
    .map((r) => r.candidato)
}

/**
 * Candidatos para una línea de pedido: junta la búsqueda por lo que escribió el cliente y por la
 * búsqueda que propone la IA (en castellano). Son los que se pasan a la IA para que elija uno.
 */
export function candidatosParaLinea(
  catalogo: Catalogo,
  loQuePidio: string,
  busqueda: string | null = null,
  max = 8,
): Candidato[] {
  const mejores = new Map<string, Candidato>()
  for (const texto of [loQuePidio, busqueda]) {
    if (!texto) continue
    for (const c of buscarEnCatalogo(catalogo, texto, { max: max * 2 })) {
      const previo = mejores.get(c.producto.referencia)
      if (!previo || previo.puntuacion < c.puntuacion) mejores.set(c.producto.referencia, c)
    }
  }
  return [...mejores.values()]
    .sort(
      (a, b) =>
        b.puntuacion - a.puntuacion || catalogo.productos.indexOf(a.producto) - catalogo.productos.indexOf(b.producto),
    )
    .slice(0, max)
}

/** Productos parecidos para una línea roja («Productos parecidos:»): como mucho 3 y bastante parecidos. */
export function parecidosParaLinea(catalogo: Catalogo, loQuePidio: string, busqueda: string | null = null, max = 3) {
  return candidatosParaLinea(catalogo, loQuePidio, busqueda, max)
    .filter((c) => c.puntuacion >= 0.45)
    .map((c) => c.producto)
}
