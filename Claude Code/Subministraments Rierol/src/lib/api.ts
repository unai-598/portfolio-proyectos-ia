// Cliente de la función de Supabase `procesar-pedido` (PRD, apartado 3). Solo navegador.
// Si falta la URL o la llamada falla, se devuelve un error con el texto de
// CONTENIDO.md, apartado 8, y los pedidos de ejemplo E1–E9 siguen funcionando (no usan la red).
//
// Variables de entorno públicas (se ven en la web publicada; NO son secretos):
//   PUBLIC_SUPABASE_FUNCION_URL   URL completa de la función, p. ej. https://xxxx.supabase.co/functions/v1/procesar-pedido
//   PUBLIC_SUPABASE_ANON_KEY      Clave pública «anon» de Supabase (opcional; se envía si existe).
// La clave de OpenAI nunca pasa por aquí: está en los secretos de Supabase.
//
// Lo que se envía (POST, JSON):
//   { tipo: 'texto', texto }                                  pedido escrito o pegado
//   { tipo: 'pdf' | 'foto', archivo: { nombre, mime, base64 } } PDF o foto (la foto ya reducida)
//   + ejemplo: 'E1'…'E9' si viene de «Pasarlo ahora por la IA»
//
// Lo que tiene que devolver la función:
//   200 { ok: true, respuesta: RespuestaIA, modelo: string }   (formato de src/lib/reglas/ia.ts, lectura y elección ya unidas;
//        modelo = el de OPENAI_MODELO, para la etiqueta «Resultado nuevo de la IA con {modelo}…»)
//   4xx/5xx { ok: false, error: CodigoError }
import { T } from '@/data/textos'
import { validarRespuestaIA, type RespuestaIA } from '@/lib/reglas/index.ts'

export type CodigoError = 'limiteHora' | 'limiteDia' | 'limiteTodos' | 'pdfVacio' | 'fallaIA' | 'sinConexion'

export type PeticionPedido =
  | { tipo: 'texto'; texto: string; ejemplo?: string }
  | { tipo: 'pdf' | 'foto'; archivo: { nombre: string; mime: string; base64: string }; ejemplo?: string }

export type ResultadoPedido =
  | { ok: true; respuesta: RespuestaIA; segundos: number; modelo: string | null }
  | { ok: false; error: CodigoError; mensaje: string }

/** Texto visible de cada error (CONTENIDO.md, apartado 8). */
export const MENSAJE_ERROR: Record<CodigoError, string> = {
  limiteHora: T.errores.limiteHora,
  limiteDia: T.errores.limiteDia,
  limiteTodos: T.errores.limiteTodos,
  pdfVacio: T.errores.pdfVacio,
  fallaIA: T.errores.fallaIA,
  sinConexion: T.errores.sinConexion,
}

const CODIGOS = new Set<CodigoError>(['limiteHora', 'limiteDia', 'limiteTodos', 'pdfVacio', 'fallaIA'])
/** Tiempo máximo de espera. 2 consultas a la IA con una foto pueden tardar; más de esto es un fallo. */
const ESPERA_MAXIMA_MS = 90_000

const fallo = (error: CodigoError): ResultadoPedido => ({ ok: false, error, mensaje: MENSAJE_ERROR[error] })

/** `cancelar`: corta la espera si la persona abre otro pedido mientras tanto. */
export async function leerPedido(peticion: PeticionPedido, cancelar?: AbortSignal): Promise<ResultadoPedido> {
  const url = (import.meta.env.PUBLIC_SUPABASE_FUNCION_URL ?? '').trim()
  if (!url) return fallo('fallaIA')
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return fallo('sinConexion')

  const anon = (import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? '').trim()
  const cabeceras: Record<string, string> = { 'Content-Type': 'application/json' }
  if (anon) {
    cabeceras.apikey = anon
    cabeceras.Authorization = `Bearer ${anon}`
  }

  const inicio = performance.now()
  const control = new AbortController()
  const reloj = setTimeout(() => control.abort(), ESPERA_MAXIMA_MS)
  const cortar = () => control.abort()
  if (cancelar?.aborted) cortar()
  cancelar?.addEventListener('abort', cortar)
  try {
    const respuesta = await fetch(url, {
      method: 'POST',
      headers: cabeceras,
      body: JSON.stringify(peticion),
      signal: control.signal,
    })
    let cuerpo: unknown = null
    try {
      cuerpo = await respuesta.json()
    } catch {
      return fallo('fallaIA')
    }
    const c = cuerpo as { ok?: unknown; error?: unknown; respuesta?: unknown; modelo?: unknown } | null
    if (!respuesta.ok || !c || c.ok !== true) {
      const codigo = typeof c?.error === 'string' && CODIGOS.has(c.error as CodigoError) ? (c.error as CodigoError) : null
      if (codigo) return fallo(codigo)
      return fallo(respuesta.status === 429 ? 'limiteTodos' : 'fallaIA')
    }
    // La respuesta de la IA se vuelve a comprobar aquí: nada que no cumpla el formato llega a la pantalla.
    const valida = validarRespuestaIA(c.respuesta)
    if (!valida.ok) return fallo('fallaIA')
    const modelo = typeof c.modelo === 'string' && c.modelo.trim() ? c.modelo.trim() : null
    return { ok: true, respuesta: valida.valor, segundos: (performance.now() - inicio) / 1000, modelo }
  } catch {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return fallo('sinConexion')
    return fallo('fallaIA')
  } finally {
    clearTimeout(reloj)
    cancelar?.removeEventListener('abort', cortar)
  }
}

/** Archivo → base64 (sin el prefijo «data:…;base64,»). */
export async function aBase64(datos: Blob): Promise<string> {
  const lector = new FileReader()
  const url = await new Promise<string>((resolver, rechazar) => {
    lector.onload = () => resolver(String(lector.result))
    lector.onerror = () => rechazar(lector.error)
    lector.readAsDataURL(datos)
  })
  return url.slice(url.indexOf(',') + 1)
}
