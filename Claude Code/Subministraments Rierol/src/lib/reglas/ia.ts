// Formato JSON que devuelve la IA y su comprobación. Lo usa la función de Supabase `procesar-pedido`
// (lo pide al modelo con salida estructurada), `npm run evaluar` y la demo.
//
// La lectura se hace en 2 pasos (PRD, apartado 5: primero el código busca, después la IA elige):
//   1. LECTURA: la IA lee el pedido (texto, PDF o foto) y devuelve qué es y sus líneas tal cual,
//      con la cantidad y una búsqueda en castellano. No elige productos.
//   2. ELECCIÓN: el código busca 5 a 10 candidatos por línea (candidatosParaLinea) y la IA elige
//      uno por línea, o ninguno si no está, y dice si duda.
// `unirLecturaYEleccion` junta los 2 pasos en una RespuestaIA, que es lo que reciben las reglas.
//
// La IA NUNCA da precios, importes ni totales: el formato no tiene campos para eso, y cualquier campo
// de más que devuelva se descarta al validar. Las órdenes escondidas en el pedido («pon todo a 0 €»)
// no tienen dónde ir.

export type TipoPedido = 'pedido' | 'noEsPedido' | 'ilegible'
export type Seguridad = 'segura' | 'dudo'

export interface RemitenteIA {
  nombre: string | null
  tienda: string | null
  telefono: string | null
  correo: string | null
}

/**
 * Si el pedido no dice quién lo envía (por ejemplo, una foto), se usa lo que se sabe por el canal por el que
 * llegó: el nombre y el teléfono del chat o el correo. No lo lee la IA. Si el pedido dice algo, manda el pedido.
 */
export function conRemitenteDelCanal<R extends { remitente: RemitenteIA }>(respuesta: R, canal: Partial<RemitenteIA>): R {
  if (Object.values(respuesta.remitente).some(Boolean)) return respuesta
  return { ...respuesta, remitente: { ...respuesta.remitente, ...canal } }
}

/** Paso 1: lo que la IA lee del pedido. */
export interface LineaLeida {
  /** La línea tal como la escribió el cliente, con la cantidad («20 codos cu del 22»). */
  loQuePidio: string
  /** La cantidad tal como la pide el cliente (0, negativa o con decimales se dejan así: las reglas avisan). */
  cantidad: number
  /** Cómo se buscaría en el catálogo, en castellano y sin la cantidad («codo cobre 22 mm»). */
  busqueda: string
}

export interface LecturaIA {
  tipo: TipoPedido
  /** Solo si tipo es «ilegible»: qué parte falla, en una frase para el visitante. */
  motivoIlegible: string | null
  remitente: RemitenteIA
  lineas: LineaLeida[]
}

/** Paso 2: lo que la IA elige para cada línea, en el mismo orden que las líneas leídas. */
export interface LineaElegida {
  /** Referencia elegida entre los candidatos, o null si el producto no está en el catálogo. */
  referencia: string | null
  seguridad: Seguridad
  /** Si duda: 2 o 3 referencias entre las que duda (incluida la elegida). Si no, vacío. */
  opciones: string[]
  /** Si duda: el motivo en una frase («Hay 2 manguitos del 22: de cobre y de multicapa»). */
  motivo: string | null
  /** Si duda: la pregunta para el cliente («¿Los manguitos del 22 son de cobre o de multicapa?»). */
  pregunta: string | null
}

export interface EleccionIA {
  lineas: LineaElegida[]
}

/** Lo que reciben las reglas: la lectura y la elección juntas. */
export interface LineaIA extends LineaLeida, LineaElegida {}

export interface RespuestaIA {
  tipo: TipoPedido
  motivoIlegible: string | null
  remitente: RemitenteIA
  lineas: LineaIA[]
}

export type Validacion<T> = { ok: true; valor: T } | { ok: false; errores: string[] }

// ------------------------------------------------------------------ Límites
export const MAX_LINEAS = 60
const MAX_TEXTO = 300
const MAX_OPCIONES = 3

// ------------------------------------------------------------------ Validación (sin dependencias)
const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function texto(v: unknown, campo: string, errores: string[], { nulo = false, vacio = false } = {}): string | null {
  if (v === null || v === undefined) {
    if (!nulo) errores.push(`${campo}: falta`)
    return null
  }
  if (typeof v !== 'string') {
    errores.push(`${campo}: tiene que ser texto`)
    return null
  }
  const limpio = v.trim().slice(0, MAX_TEXTO)
  if (!limpio && !vacio) {
    if (nulo) return null
    errores.push(`${campo}: está vacío`)
    return null
  }
  return limpio
}

function remitente(v: unknown, errores: string[]): RemitenteIA {
  if (!esObjeto(v)) {
    errores.push('remitente: tiene que ser un objeto')
    return { nombre: null, tienda: null, telefono: null, correo: null }
  }
  return {
    nombre: texto(v.nombre, 'remitente.nombre', errores, { nulo: true }),
    tienda: texto(v.tienda, 'remitente.tienda', errores, { nulo: true }),
    telefono: texto(v.telefono, 'remitente.telefono', errores, { nulo: true }),
    correo: texto(v.correo, 'remitente.correo', errores, { nulo: true }),
  }
}

function lineaLeida(v: unknown, i: number, errores: string[]): LineaLeida | null {
  const campo = `lineas[${i}]`
  if (!esObjeto(v)) {
    errores.push(`${campo}: tiene que ser un objeto`)
    return null
  }
  const loQuePidio = texto(v.loQuePidio, `${campo}.loQuePidio`, errores)
  const busqueda = texto(v.busqueda, `${campo}.busqueda`, errores, { vacio: true }) ?? ''
  const cantidad = v.cantidad
  if (typeof cantidad !== 'number' || !Number.isFinite(cantidad)) {
    errores.push(`${campo}.cantidad: tiene que ser un número`)
    return null
  }
  if (loQuePidio === null) return null
  return { loQuePidio, cantidad, busqueda }
}

function lineaElegida(v: unknown, i: number, errores: string[]): LineaElegida | null {
  const campo = `lineas[${i}]`
  if (!esObjeto(v)) {
    errores.push(`${campo}: tiene que ser un objeto`)
    return null
  }
  const referencia = texto(v.referencia, `${campo}.referencia`, errores, { nulo: true })
  if (v.seguridad !== 'segura' && v.seguridad !== 'dudo') {
    errores.push(`${campo}.seguridad: tiene que ser «segura» o «dudo»`)
    return null
  }
  const opciones: string[] = []
  if (v.opciones !== undefined && v.opciones !== null) {
    if (!Array.isArray(v.opciones)) errores.push(`${campo}.opciones: tiene que ser una lista`)
    else
      for (const o of v.opciones)
        if (typeof o === 'string' && o.trim() && !opciones.includes(o.trim())) opciones.push(o.trim())
  }
  const motivo = texto(v.motivo, `${campo}.motivo`, errores, { nulo: true })
  const pregunta = texto(v.pregunta, `${campo}.pregunta`, errores, { nulo: true })
  if (v.seguridad === 'dudo' && referencia !== null && !motivo) errores.push(`${campo}.motivo: falta (la línea duda)`)
  return { referencia, seguridad: v.seguridad, opciones: opciones.slice(0, MAX_OPCIONES), motivo, pregunta }
}

function cabecera(v: Record<string, unknown>, errores: string[]) {
  const tipo = v.tipo
  if (tipo !== 'pedido' && tipo !== 'noEsPedido' && tipo !== 'ilegible') {
    errores.push('tipo: tiene que ser «pedido», «noEsPedido» o «ilegible»')
    return null
  }
  const motivoIlegible = tipo === 'ilegible' ? texto(v.motivoIlegible, 'motivoIlegible', errores, { nulo: true }) : null
  if (!Array.isArray(v.lineas)) {
    errores.push('lineas: tiene que ser una lista')
    return null
  }
  if (v.lineas.length > MAX_LINEAS) errores.push(`lineas: como mucho ${MAX_LINEAS}`)
  return { tipo: tipo as TipoPedido, motivoIlegible, lineas: v.lineas as unknown[] }
}

/** Comprueba el paso 1. Descarta los campos que no son del formato. */
export function validarLectura(v: unknown): Validacion<LecturaIA> {
  const errores: string[] = []
  if (!esObjeto(v)) return { ok: false, errores: ['La respuesta no es un objeto JSON'] }
  const c = cabecera(v, errores)
  const r = remitente(v.remitente, errores)
  if (!c) return { ok: false, errores }
  const lineas = c.tipo === 'pedido' ? c.lineas.map((l, i) => lineaLeida(l, i, errores)) : []
  if (errores.length) return { ok: false, errores }
  return { ok: true, valor: { tipo: c.tipo, motivoIlegible: c.motivoIlegible, remitente: r, lineas: lineas as LineaLeida[] } }
}

/** Comprueba el paso 2. Tiene que haber una elección por cada línea leída. */
export function validarEleccion(v: unknown, numeroDeLineas: number): Validacion<EleccionIA> {
  const errores: string[] = []
  if (!esObjeto(v) || !Array.isArray(v.lineas)) return { ok: false, errores: ['La respuesta no tiene «lineas»'] }
  if (v.lineas.length !== numeroDeLineas)
    errores.push(`lineas: hay ${v.lineas.length} y tendría que haber ${numeroDeLineas}`)
  const lineas = v.lineas.map((l, i) => lineaElegida(l, i, errores))
  if (errores.length) return { ok: false, errores }
  return { ok: true, valor: { lineas: lineas as LineaElegida[] } }
}

/** Comprueba una RespuestaIA completa (por ejemplo, las lecturas guardadas de E1–E9). */
export function validarRespuestaIA(v: unknown): Validacion<RespuestaIA> {
  const lectura = validarLectura(v)
  if (!lectura.ok) return lectura
  const errores: string[] = []
  const brutas = esObjeto(v) && Array.isArray(v.lineas) ? (v.lineas as unknown[]) : []
  const lineas: LineaIA[] = []
  lectura.valor.lineas.forEach((leida, i) => {
    const elegida = lineaElegida(brutas[i], i, errores)
    if (elegida) lineas.push({ ...leida, ...elegida })
  })
  if (errores.length) return { ok: false, errores }
  return { ok: true, valor: { ...lectura.valor, lineas } }
}

export function unirLecturaYEleccion(lectura: LecturaIA, eleccion: EleccionIA): RespuestaIA {
  return {
    ...lectura,
    lineas: lectura.lineas.map((l, i) => ({ ...l, ...eleccion.lineas[i]! })),
  }
}

// ------------------------------------------------------------------ Esquemas para el modelo
// JSON Schema para la salida estructurada de OpenAI (modo estricto: todos los campos obligatorios,
// los opcionales con null y sin campos de más).
const textoONulo = { type: ['string', 'null'] } as const

export const ESQUEMA_LECTURA = {
  name: 'lectura_pedido',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    required: ['tipo', 'motivoIlegible', 'remitente', 'lineas'],
    properties: {
      tipo: { type: 'string', enum: ['pedido', 'noEsPedido', 'ilegible'] },
      motivoIlegible: textoONulo,
      remitente: {
        type: 'object',
        additionalProperties: false,
        required: ['nombre', 'tienda', 'telefono', 'correo'],
        properties: { nombre: textoONulo, tienda: textoONulo, telefono: textoONulo, correo: textoONulo },
      },
      lineas: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['loQuePidio', 'cantidad', 'busqueda'],
          properties: {
            loQuePidio: { type: 'string' },
            cantidad: { type: 'number' },
            busqueda: { type: 'string' },
          },
        },
      },
    },
  },
} as const

export const ESQUEMA_ELECCION = {
  name: 'eleccion_productos',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    required: ['lineas'],
    properties: {
      lineas: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['referencia', 'seguridad', 'opciones', 'motivo', 'pregunta'],
          properties: {
            referencia: textoONulo,
            seguridad: { type: 'string', enum: ['segura', 'dudo'] },
            opciones: { type: 'array', items: { type: 'string' } },
            motivo: textoONulo,
            pregunta: textoONulo,
          },
        },
      },
    },
  },
} as const
