// Qué hace la función de Supabase `procesar-pedido` con cada petición. Está aquí, sin nada de Deno ni de
// Supabase, para poder probarla con `node --test`; supabase/functions/procesar-pedido/index.ts la conecta.
// Formato de entrada y salida: src/lib/api.ts.
import type { EntradaPedido, ResultadoLectura, Tokens } from './leer.ts'

export type TipoEntrada = EntradaPedido['tipo']
export type Limite = 'limiteHora' | 'limiteDia' | 'limiteTodos'

export interface Dependencias {
  /** false si falta la clave o el modelo: no se apunta ni se gasta nada. */
  configurada: boolean
  modelo: string
  leer(entrada: EntradaPedido): Promise<ResultadoLectura>
  /** Páginas del PDF, o null si no se puede abrir. */
  contarPaginas(datos: Uint8Array): Promise<number | null>
  codigoIp(req: Request): Promise<string>
  /** Comprueba los límites y apunta el uso en un solo paso. Devuelve la fila o el límite alcanzado. */
  reservar(uso: { ipCodigo: string; tipo: TipoEntrada; modelo: string }): Promise<{ id: number } | { limite: Limite }>
  terminar(id: number, resultado: 'bien' | 'mal', tokens: Tokens): Promise<void>
  /** Registro técnico. Nunca recibe texto del pedido ni la IP. */
  avisar(mensaje: string): void
}

const MAX_CARACTERES = 2000
const MAX_PAGINAS_PDF = 3
const MB = 1024 * 1024
const MAX_BYTES = { foto: 4 * MB, pdf: 10 * MB }
/** El archivo más grande en base64 (un tercio más) y algo de margen. */
const MAX_CUERPO = 14 * MB

const CABECERAS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const responder = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { ...CABECERAS, 'Content-Type': 'application/json' } })
const fallo = (error: string, status: number) => responder({ ok: false, error }, status)

const empieza = (d: Uint8Array, firma: number[], desde = 0) => firma.every((b, i) => d[desde + i] === b)

/** Tipo real del archivo según sus primeros bytes: no nos fiamos del que dice el navegador. */
function tipoReal(d: Uint8Array): string | null {
  if (empieza(d, [0x25, 0x50, 0x44, 0x46])) return 'application/pdf'
  if (empieza(d, [0xff, 0xd8, 0xff])) return 'image/jpeg'
  if (empieza(d, [0x89, 0x50, 0x4e, 0x47])) return 'image/png'
  if (empieza(d, [0x52, 0x49, 0x46, 0x46]) && empieza(d, [0x57, 0x45, 0x42, 0x50], 8)) return 'image/webp'
  return null
}

function decodificar(base64: string): Uint8Array | null {
  try {
    return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
  } catch {
    return null
  }
}

/** Comprueba lo que envía el navegador. Devuelve el pedido limpio o el código de error. */
async function comprobarEntrada(cuerpo: any, deps: Dependencias): Promise<EntradaPedido | { error: string }> {
  const noValida = { error: 'entradaNoValida' }
  if (cuerpo?.tipo === 'texto') {
    const texto = typeof cuerpo.texto === 'string' ? cuerpo.texto.trim() : ''
    return texto && texto.length <= MAX_CARACTERES ? { tipo: 'texto', texto } : noValida
  }
  const tipo: unknown = cuerpo?.tipo
  if (tipo !== 'pdf' && tipo !== 'foto') return noValida
  const base64: unknown = cuerpo.archivo?.base64
  if (typeof base64 !== 'string' || !base64) return noValida
  const datos = decodificar(base64)
  if (!datos || datos.length > MAX_BYTES[tipo]) return noValida
  const mime = tipoReal(datos)
  if (!mime || (mime === 'application/pdf') !== (tipo === 'pdf')) return noValida
  if (tipo === 'pdf') {
    const paginas = await deps.contarPaginas(datos)
    if (paginas === 0) return { error: 'pdfVacio' }
    if (paginas === null || paginas > MAX_PAGINAS_PDF) return noValida
  }
  return { tipo, archivo: { nombre: 'pedido', mime, base64 } }
}

export function crearManejador(deps: Dependencias) {
  return async (req: Request): Promise<Response> => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: CABECERAS })
    if (req.method !== 'POST') return fallo('metodoNoPermitido', 405)
    if (!deps.configurada) {
      deps.avisar('falta OPENAI_API_KEY u OPENAI_MODELO, o el modelo no tiene tarifa')
      return fallo('fallaIA', 503)
    }
    if (Number(req.headers.get('content-length') ?? 0) > MAX_CUERPO) return fallo('entradaNoValida', 413)

    let cuerpo: unknown
    try {
      cuerpo = await req.json()
    } catch {
      return fallo('entradaNoValida', 400)
    }
    const entrada = await comprobarEntrada(cuerpo, deps)
    if ('error' in entrada) return fallo(entrada.error, 400)

    // Si no se puede apuntar el uso, no se llama a la IA: sin registro no hay límites de gasto.
    let id: number
    try {
      const r = await deps.reservar({ ipCodigo: await deps.codigoIp(req), tipo: entrada.tipo, modelo: deps.modelo })
      if ('limite' in r) return fallo(r.limite, 429)
      id = r.id
    } catch (e) {
      deps.avisar(`registro: ${(e as Error).message}`)
      return fallo('fallaIA', 503)
    }

    const lectura = await deps.leer(entrada)
    try {
      await deps.terminar(id, lectura.ok ? 'bien' : 'mal', lectura.tokens)
    } catch (e) {
      deps.avisar(`registro: ${(e as Error).message}`)
    }
    if (!lectura.ok) {
      deps.avisar(`IA: ${lectura.motivo}`)
      return fallo('fallaIA', 502)
    }
    return responder({ ok: true, respuesta: lectura.respuesta, modelo: deps.modelo })
  }
}
