// Lee un pedido con la IA de OpenAI en 2 consultas (ver src/lib/reglas/ia.ts):
//   1. LECTURA: qué pide el cliente.  2. ELECCIÓN: qué producto del catálogo es cada línea.
// Lo usan la función de Supabase (Deno) y `npm run evaluar` (Node). No va en el navegador.
// Sin dependencias, sin leer variables de entorno y sin escribir nada: la clave y el catálogo llegan de fuera.
import { candidatosParaLinea, type Catalogo } from '../reglas/catalogo.ts'
import {
  ESQUEMA_ELECCION,
  ESQUEMA_LECTURA,
  unirLecturaYEleccion,
  validarEleccion,
  validarLectura,
  type LineaElegida,
  type RespuestaIA,
  type Validacion,
} from '../reglas/ia.ts'
import { INSTRUCCIONES_ELECCION, INSTRUCCIONES_LECTURA } from './instrucciones.ts'

const URL_OPENAI = 'https://api.openai.com/v1/responses'
/** Tope de salida de cada consulta. Incluye lo que la IA razona antes de contestar. */
const MAX_TOKENS_SALIDA = 12_000
/** Tiempo máximo para las 2 consultas juntas. La web espera 90 s. */
const ESPERA_TOTAL_MS = 80_000

export type EntradaPedido =
  | { tipo: 'texto'; texto: string }
  | { tipo: 'pdf' | 'foto'; archivo: { nombre: string; mime: string; base64: string } }

export interface Tokens {
  /** Todos los de entrada, incluidos los que van en caché. */
  entrada: number
  entradaCache: number
  /** Incluye los de razonar. */
  salida: number
}

export type ResultadoLectura =
  | { ok: true; respuesta: RespuestaIA; tokens: Tokens }
  /** `motivo` es técnico y nunca lleva texto del pedido: se puede escribir en un registro. */
  | { ok: false; motivo: string; tokens: Tokens }

export interface OpcionesLectura {
  apiKey: string
  modelo: string
  catalogo: Catalogo
  /** Para los tests: sustituye a la llamada real. */
  fetch?: typeof fetch
  esperaMs?: number
}

class ErrorIA extends Error {}

const numero = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)

function contenidoDeEntrada(entrada: EntradaPedido): unknown[] {
  if (entrada.tipo === 'texto') return [{ type: 'input_text', text: `PEDIDO RECIBIDO:\n\n${entrada.texto}` }]
  const { mime, base64 } = entrada.archivo
  const datos = `data:${mime};base64,${base64}`
  return [
    { type: 'input_text', text: entrada.tipo === 'pdf' ? 'PEDIDO RECIBIDO (PDF):' : 'PEDIDO RECIBIDO (foto):' },
    // El nombre del archivo del visitante no se envía: no hace falta para leerlo.
    entrada.tipo === 'pdf'
      ? { type: 'input_file', filename: 'pedido.pdf', file_data: datos, detail: 'high' }
      : { type: 'input_image', image_url: datos, detail: 'high' },
  ]
}

/** Texto JSON de la respuesta de OpenAI, o ErrorIA si se negó, se cortó o vino vacía. */
function textoDeRespuesta(datos: any): string {
  if (datos?.status !== 'completed')
    throw new ErrorIA(`respuesta ${datos?.status ?? 'sin estado'} (${datos?.incomplete_details?.reason ?? 'sin motivo'})`)
  for (const pieza of Array.isArray(datos.output) ? datos.output : []) {
    if (pieza?.type !== 'message') continue
    for (const c of Array.isArray(pieza.content) ? pieza.content : []) {
      if (c?.type === 'refusal') throw new ErrorIA('la IA se ha negado a contestar')
      if (c?.type === 'output_text' && typeof c.text === 'string') return c.text
    }
  }
  throw new ErrorIA('respuesta sin texto')
}

export async function leerPedidoConIA(entrada: EntradaPedido, opciones: OpcionesLectura): Promise<ResultadoLectura> {
  const { apiKey, modelo, catalogo, esperaMs = ESPERA_TOTAL_MS } = opciones
  const pedir = opciones.fetch ?? fetch
  const senal = AbortSignal.timeout(esperaMs)
  const tokens: Tokens = { entrada: 0, entradaCache: 0, salida: 0 }

  async function consultar<T>(
    instrucciones: string,
    contenido: unknown[],
    esquema: { name: string; strict: boolean; schema: unknown },
    validar: (v: unknown) => Validacion<T>,
  ): Promise<T> {
    const r = await pedir(URL_OPENAI, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: modelo,
        store: false, // OpenAI no guarda la respuesta para consultarla después
        instructions: instrucciones,
        input: [{ role: 'user', content: contenido }],
        reasoning: { effort: 'low' },
        max_output_tokens: MAX_TOKENS_SALIDA,
        text: { format: { type: 'json_schema', ...esquema } },
      }),
      signal: senal,
    })
    if (!r.ok) {
      const cuerpo = await r.json().catch(() => null)
      // Solo el código: el mensaje de OpenAI podría repetir parte del pedido.
      throw new ErrorIA(`OpenAI ${r.status} ${cuerpo?.error?.code ?? cuerpo?.error?.type ?? ''}`.trim())
    }
    const datos = await r.json()
    tokens.entrada += numero(datos?.usage?.input_tokens)
    tokens.entradaCache += numero(datos?.usage?.input_tokens_details?.cached_tokens)
    tokens.salida += numero(datos?.usage?.output_tokens)

    let json: unknown
    try {
      json = JSON.parse(textoDeRespuesta(datos))
    } catch (e) {
      if (e instanceof ErrorIA) throw e
      throw new ErrorIA('la respuesta no es JSON')
    }
    const v = validar(json)
    if (!v.ok) throw new ErrorIA(`formato no válido: ${v.errores.slice(0, 3).join('; ')}`)
    return v.valor
  }

  try {
    const lectura = await consultar(INSTRUCCIONES_LECTURA, contenidoDeEntrada(entrada), ESQUEMA_LECTURA, validarLectura)
    if (lectura.lineas.length === 0) return { ok: true, respuesta: { ...lectura, lineas: [] }, tokens }

    const candidatos = lectura.lineas.map((l) => candidatosParaLinea(catalogo, l.loQuePidio, l.busqueda).map((c) => c.producto))
    const sinCandidatos: LineaElegida = { referencia: null, seguridad: 'segura', opciones: [], motivo: null, pregunta: null }
    // Si el buscador no ha encontrado nada para ninguna línea, no hay nada que elegir ni que gastar.
    if (candidatos.every((c) => c.length === 0))
      return { ok: true, respuesta: unirLecturaYEleccion(lectura, { lineas: lectura.lineas.map(() => sinCandidatos) }), tokens }

    const paraElegir = lectura.lineas.map((l, i) => ({
      linea: i + 1,
      loQuePidio: l.loQuePidio,
      busqueda: l.busqueda,
      candidatos: candidatos[i]!.map((p) => ({ referencia: p.referencia, nombre: p.nombre, familia: p.familia })),
    }))
    const eleccion = await consultar(
      INSTRUCCIONES_ELECCION,
      [{ type: 'input_text', text: JSON.stringify({ lineas: paraElegir }) }],
      ESQUEMA_ELECCION,
      (v) => validarEleccion(v, lectura.lineas.length),
    )
    // La IA solo puede elegir entre los candidatos de cada línea: lo demás no llega a la pantalla.
    const lineas = eleccion.lineas.map((l, i): LineaElegida => {
      const validas = new Set(candidatos[i]!.map((p) => p.referencia))
      if (l.referencia === null || !validas.has(l.referencia)) return sinCandidatos
      if (l.seguridad === 'segura') return { ...l, opciones: [], motivo: null, pregunta: null }
      return { ...l, opciones: l.opciones.filter((o) => validas.has(o)) }
    })
    return { ok: true, respuesta: unirLecturaYEleccion(lectura, { lineas }), tokens }
  } catch (e) {
    const motivo =
      e instanceof ErrorIA ? e.message : e instanceof Error && e.name === 'TimeoutError' ? 'tiempo agotado' : 'fallo de red'
    return { ok: false, motivo, tokens }
  }
}

/** Coste en $ con los precios por millón de tokens de evaluacion/tarifas.json. */
export const costeUsd = (t: Tokens, tarifa: { entrada: number; entradaCache: number; salida: number }) =>
  ((t.entrada - t.entradaCache) * tarifa.entrada + t.entradaCache * tarifa.entradaCache + t.salida * tarifa.salida) / 1_000_000
