interface ImportMetaEnv {
  /** Nombre del autor del portfolio (.env y Vercel). Si falta, se ve [PENDIENTE]. */
  readonly AUTOR_NOMBRE?: string
  /** Correo del autor (.env y Vercel). Si falta, se ve [PENDIENTE]. */
  readonly AUTOR_CORREO?: string
  /** URL de la función de Supabase `procesar-pedido` (pública). Si falta, el pedido propio da el mensaje de fallo. */
  readonly PUBLIC_SUPABASE_FUNCION_URL?: string
  /** Clave pública «anon» de Supabase (opcional, pública). */
  readonly PUBLIC_SUPABASE_ANON_KEY?: string
}
interface ImportMeta {
  readonly env: ImportMetaEnv
}
