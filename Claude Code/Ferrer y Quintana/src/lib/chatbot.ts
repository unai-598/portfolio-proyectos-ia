import { supabase } from './supabase'
import type { Diccionario } from '../i18n/es'
import type { Idioma } from '../i18n/idiomas'

const CLAVE_CONVERSACION = 'fq-chat-conversacion'

function leerConversacion(): string | null {
  try { return sessionStorage.getItem(CLAVE_CONVERSACION) } catch { return null }
}
function guardarConversacion(id: string | null) {
  try { if (id) sessionStorage.setItem(CLAVE_CONVERSACION, id); else sessionStorage.removeItem(CLAVE_CONVERSACION) } catch { /* sin almacenamiento */ }
}

/** Olvida la conversación en curso (p. ej. al cerrar sesión): el siguiente mensaje abre una nueva. */
export const olvidarConversacion = () => guardarConversacion(null)

/**
 * Punto único de conexión del asistente: envía el mensaje a la Edge Function `chat`, que llama a
 * OpenAI desde el servidor (la clave nunca llega al navegador) y guarda la conversación en Supabase.
 * Nunca lanza: si algo falla devuelve un texto de aviso ya traducido.
 */
export async function obtenerRespuesta(mensaje: string, t: Diccionario, idioma: Idioma): Promise<string> {
  if (!supabase) return t.chat.errorConfig
  const { data, error } = await supabase.functions.invoke('chat', {
    body: { mensaje, idioma, conversacion_id: leerConversacion() },
  })

  if (error) {
    let codigo = ''
    try { codigo = (await (error as { context?: Response }).context?.json())?.error ?? '' } catch { /* sin cuerpo */ }
    if (codigo === 'conversacion_no_valida') guardarConversacion(null)
    if (codigo === 'limite_alcanzado' || codigo === 'servicio_ocupado' || codigo === 'conversacion_larga') return t.chat.errorLimite
    return t.chat.errorGeneral
  }

  if (data?.conversacion_id) guardarConversacion(data.conversacion_id)
  return typeof data?.respuesta === 'string' && data.respuesta ? data.respuesta : t.chat.errorGeneral
}
