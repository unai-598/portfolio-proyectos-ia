// Formato de los archivos de evaluacion/ y cuentas de Resultados (PRD, apartado 5, «Resultados»).
// «Ningún número de la web se escribe a mano»: todo sale de estos archivos. Sin dependencias del servidor
// (la lectura de disco está en src/data/evaluacion.ts), para poder usarlo en los tests con `node --test`.
//
// Archivos:
//   evaluacion/tarifas.json      Precios de OpenAI por millón de tokens, con fecha y fuente.
//   evaluacion/suposiciones.json Suposiciones del caso (45 pedidos al día…). Las cambia el visitante en «Pon tus números».
//   evaluacion/resultados.json   Lo guarda `npm run evaluar` (aún no existe). Formato: `Resultados`, abajo.
//   evaluacion/tiempos.json      Lo escribe el usuario tras cronometrar 10 pedidos (aún no existe). Formato: `Tiempos`.

export interface Tarifa {
  /** $ por millón de tokens de entrada (sin caché). */
  entrada: number
  /** $ por millón de tokens de entrada que van en caché. */
  entradaCache: number
  /** $ por millón de tokens de salida. */
  salida: number
}

export interface Tarifas {
  /** Fecha ISO (2026-12-20) en que se miraron los precios. */
  fecha: string
  fuente: string
  moneda: 'USD'
  modelos: Record<string, Tarifa>
}

export interface Suposiciones {
  pedidosDia: number
  diasLaborables: number
  /** € por hora de oficina (sueldo más Seguridad Social). */
  precioHora: number
  /** € del proyecto. */
  precioProyecto: number
  /** € de mantenimiento al mes. */
  mantenimiento: number
}

export type Canal = 'correo' | 'whatsapp' | 'pdf' | 'foto'

/** Resultado de 1 pedido de la prueba con 1 modelo (comparado con evaluacion/soluciones.json). */
export interface ResultadoPedido {
  id: string
  canal: Canal
  /** true si es de los «difíciles a propósito». */
  dificil: boolean
  /** Líneas de la solución correcta (0 si no es un pedido o no se puede leer). */
  lineas: number
  /** Líneas con producto y cantidad correctos. */
  lineasCorrectas: number
  /** Líneas que la herramienta dejó en verde («Segura»). */
  lineasVerdes: number
  /** De esas líneas verdes, cuántas estaban mal (errores colados en verde). */
  verdesMal: number
  /** Sin ninguna línea que corregir (ni cliente). */
  perfecto: boolean
  /** Tokens que gastó este pedido (las 2 consultas a la IA sumadas). «entrada» incluye los de caché. */
  tokens: { entrada: number; entradaCache: number; salida: number }
}

export interface Resultados {
  /** Fecha ISO de la prueba. */
  fecha: string
  /** Cambio oficial del Banco Central Europeo usado para pasar $ a €. */
  cambio: { usdEur: number; fecha: string }
  /** Un bloque por modelo, con el resultado de cada pedido. */
  modelos: { modelo: string; pedidos: ResultadoPedido[] }[]
}

export interface Tiempos {
  /** Fecha ISO en que se cronometró. */
  fecha?: string
  /** Segundos de cada uno de los 10 pedidos: a mano y revisando con la herramienta. */
  pedidos: { aMano: number; revisando: number }[]
}

/** Cifras de un modelo, ya calculadas. Fracciones entre 0 y 1; coste en €. */
export interface MedidasModelo {
  modelo: string
  pedidos: number
  lineasCorrectas: number | null
  pedidosPerfectos: number | null
  verdesMal: number
  verdes: number
  costePorPedido: number | null
}

export interface DatosPrueba {
  n: number
  correos: number
  whatsapp: number
  pdf: number
  fotos: number
  dificiles: number
}

// ---------------------------------------------------------------- Comprobaciones
// Si un archivo existe pero no tiene el formato, la web no se prepara (falla el build) con un mensaje claro,
// en vez de enseñar números equivocados.

const esNumero = (v: unknown, min = 0): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min
const esFecha = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)
const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function fallo(archivo: string, motivo: string): never {
  throw new Error(`evaluacion/${archivo} no tiene el formato esperado: ${motivo}. Ver src/lib/evaluacion.ts.`)
}

export function validarTarifas(v: unknown): Tarifas {
  if (!esObjeto(v)) fallo('tarifas.json', 'no es un objeto')
  if (!esFecha(v.fecha)) fallo('tarifas.json', 'falta «fecha» (aaaa-mm-dd)')
  if (typeof v.fuente !== 'string' || !v.fuente) fallo('tarifas.json', 'falta «fuente»')
  if (v.moneda !== 'USD') fallo('tarifas.json', '«moneda» tiene que ser USD')
  if (!esObjeto(v.modelos)) fallo('tarifas.json', 'falta «modelos»')
  for (const [m, t] of Object.entries(v.modelos)) {
    if (!esObjeto(t) || !esNumero(t.entrada) || !esNumero(t.entradaCache) || !esNumero(t.salida))
      fallo('tarifas.json', `precios de ${m} incompletos (entrada, entradaCache, salida)`)
  }
  return v as unknown as Tarifas
}

export function validarSuposiciones(v: unknown): Suposiciones {
  if (!esObjeto(v)) fallo('suposiciones.json', 'no es un objeto')
  for (const clave of ['pedidosDia', 'diasLaborables', 'precioHora', 'precioProyecto', 'mantenimiento'] as const) {
    if (!esNumero(v[clave]) || (v[clave] as number) <= 0) fallo('suposiciones.json', `«${clave}» tiene que ser un número mayor que 0`)
  }
  const s = v as unknown as Suposiciones
  return {
    pedidosDia: s.pedidosDia,
    diasLaborables: s.diasLaborables,
    precioHora: s.precioHora,
    precioProyecto: s.precioProyecto,
    mantenimiento: s.mantenimiento,
  }
}

const CANALES: readonly Canal[] = ['correo', 'whatsapp', 'pdf', 'foto']

export function validarResultados(v: unknown): Resultados {
  const a = 'resultados.json'
  if (!esObjeto(v)) fallo(a, 'no es un objeto')
  if (!esFecha(v.fecha)) fallo(a, 'falta «fecha» (aaaa-mm-dd)')
  if (!esObjeto(v.cambio) || !esNumero(v.cambio.usdEur) || v.cambio.usdEur <= 0 || !esFecha(v.cambio.fecha))
    fallo(a, 'falta «cambio» ({ usdEur, fecha })')
  if (!Array.isArray(v.modelos) || v.modelos.length === 0) fallo(a, 'falta «modelos»')
  for (const m of v.modelos as unknown[]) {
    if (!esObjeto(m) || typeof m.modelo !== 'string' || !Array.isArray(m.pedidos)) fallo(a, 'cada modelo lleva «modelo» y «pedidos»')
    for (const p of m.pedidos as unknown[]) {
      const ok =
        esObjeto(p) &&
        typeof p.id === 'string' &&
        CANALES.includes(p.canal as Canal) &&
        typeof p.dificil === 'boolean' &&
        esNumero(p.lineas) &&
        esNumero(p.lineasCorrectas) &&
        esNumero(p.lineasVerdes) &&
        esNumero(p.verdesMal) &&
        typeof p.perfecto === 'boolean' &&
        esObjeto(p.tokens) &&
        esNumero(p.tokens.entrada) &&
        esNumero(p.tokens.entradaCache) &&
        esNumero(p.tokens.salida)
      if (!ok) fallo(a, `pedido mal formado en ${m.modelo}: ${JSON.stringify(p).slice(0, 120)}`)
    }
  }
  return v as unknown as Resultados
}

export function validarTiempos(v: unknown): Tiempos {
  if (!esObjeto(v) || !Array.isArray(v.pedidos) || v.pedidos.length === 0) fallo('tiempos.json', 'falta «pedidos»')
  for (const p of v.pedidos as unknown[]) {
    if (!esObjeto(p) || !esNumero(p.aMano) || !esNumero(p.revisando))
      fallo('tiempos.json', 'cada pedido lleva «aMano» y «revisando» en segundos')
  }
  return v as unknown as Tiempos
}

// ---------------------------------------------------------------- Cuentas

const suma = <T>(lista: readonly T[], f: (x: T) => number) => lista.reduce((s, x) => s + f(x), 0)

/** Coste en € de toda la prueba de un modelo ÷ número de pedidos. null si falta su tarifa o no hay pedidos. */
export function costePorPedido(pedidos: readonly ResultadoPedido[], tarifa: Tarifa | undefined, usdEur: number): number | null {
  if (!tarifa || pedidos.length === 0) return null
  // «entrada» incluye los tokens en caché, que se cobran a su propio precio.
  const cache = suma(pedidos, (p) => p.tokens.entradaCache)
  const dolares =
    ((suma(pedidos, (p) => p.tokens.entrada) - cache) * tarifa.entrada +
      cache * tarifa.entradaCache +
      suma(pedidos, (p) => p.tokens.salida) * tarifa.salida) /
    1_000_000
  return (dolares / pedidos.length) * usdEur
}

export function medidasModelo(
  bloque: Resultados['modelos'][number],
  tarifas: Tarifas | null,
  usdEur: number,
): MedidasModelo {
  const { pedidos } = bloque
  const lineas = suma(pedidos, (p) => p.lineas)
  return {
    modelo: bloque.modelo,
    pedidos: pedidos.length,
    lineasCorrectas: lineas > 0 ? suma(pedidos, (p) => p.lineasCorrectas) / lineas : null,
    pedidosPerfectos: pedidos.length > 0 ? pedidos.filter((p) => p.perfecto).length / pedidos.length : null,
    verdesMal: suma(pedidos, (p) => p.verdesMal),
    verdes: suma(pedidos, (p) => p.lineasVerdes),
    costePorPedido: costePorPedido(pedidos, tarifas?.modelos[bloque.modelo], usdEur),
  }
}

/** Datos de la prueba (canales y difíciles), del primer modelo: todos pasan los mismos pedidos. */
export function datosPrueba(r: Resultados): DatosPrueba {
  const pedidos = r.modelos[0]?.pedidos ?? []
  const cuenta = (c: Canal) => pedidos.filter((p) => p.canal === c).length
  return {
    n: pedidos.length,
    correos: cuenta('correo'),
    whatsapp: cuenta('whatsapp'),
    pdf: cuenta('pdf'),
    fotos: cuenta('foto'),
    dificiles: pedidos.filter((p) => p.dificil).length,
  }
}

/** Media en minutos de los pedidos cronometrados: { aMano, revisando }. */
export function mediasTiempos(t: Tiempos): { aMano: number; revisando: number } {
  const n = t.pedidos.length
  return {
    aMano: suma(t.pedidos, (p) => p.aMano) / n / 60,
    revisando: suma(t.pedidos, (p) => p.revisando) / n / 60,
  }
}
