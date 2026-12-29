// Función `procesar-pedido`: recibe un pedido de la web, comprueba los límites, lo lee con la IA y devuelve
// el resultado. El pedido no se guarda. La lógica está en src/lib/ia/ (compartida con `npm run evaluar`).
// Secretos: OPENAI_API_KEY y OPENAI_MODELO. Los SUPABASE_* los pone Supabase solo.
import { createClient } from '@supabase/supabase-js'
import { PDFDocument } from 'pdf-lib'
import productos from '../../../datos/catalogo.json' with { type: 'json' }
import tarifas from '../../../evaluacion/tarifas.json' with { type: 'json' }
import { costeUsd, leerPedidoConIA } from '../../../src/lib/ia/leer.ts'
import { crearManejador, type Limite } from '../../../src/lib/ia/manejador.ts'
import { crearCatalogo, type Producto } from '../../../src/lib/reglas/catalogo.ts'

const apiKey = Deno.env.get('OPENAI_API_KEY')?.trim() ?? ''
const modelo = Deno.env.get('OPENAI_MODELO')?.trim() ?? ''
const tarifa = (tarifas.modelos as Record<string, { entrada: number; entradaCache: number; salida: number }>)[modelo]

const claves = Deno.env.get('SUPABASE_SECRET_KEYS')
const claveServidor: string = (claves ? JSON.parse(claves).default : null) ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const admin = createClient(Deno.env.get('SUPABASE_URL')!, claveServidor, { auth: { persistSession: false } })
const catalogo = crearCatalogo(productos as Producto[])

/** Código sacado de la IP con la clave del servidor. No permite volver a la IP, que nunca se guarda. */
async function codigoIp(req: Request): Promise<string> {
  // cf-connecting-ip la pone el proxy; x-forwarded-for, solo de reserva. Sin IP, todos comparten límite.
  const ip =
    req.headers.get('cf-connecting-ip')?.trim() || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'sin-ip'
  const bytes = (t: string) => new TextEncoder().encode(t)
  const clave = await crypto.subtle.importKey('raw', bytes(claveServidor), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const firma = new Uint8Array(await crypto.subtle.sign('HMAC', clave, bytes(ip)))
  return Array.from(firma.slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(
  crearManejador({
    configurada: Boolean(apiKey && tarifa),
    modelo,
    leer: (entrada) => leerPedidoConIA(entrada, { apiKey, modelo, catalogo }),
    async contarPaginas(datos) {
      try {
        return (await PDFDocument.load(datos, { ignoreEncryption: true, updateMetadata: false })).getPageCount()
      } catch {
        return null
      }
    },
    codigoIp,
    async reservar({ ipCodigo, tipo, modelo }) {
      const { data, error } = await admin.rpc('reservar_pedido', { p_ip_codigo: ipCodigo, p_tipo: tipo, p_modelo: modelo })
      if (error) throw new Error(`reservar ${error.code}`)
      return data as { id: number } | { limite: Limite }
    },
    async terminar(id, resultado, t) {
      const { error } = await admin
        .from('registro_uso')
        .update({
          resultado,
          tokens_entrada: t.entrada,
          tokens_entrada_cache: t.entradaCache,
          tokens_salida: t.salida,
          coste_usd: costeUsd(t, tarifa!),
        })
        .eq('id', id)
      if (error) throw new Error(`terminar ${error.code}`)
    },
    avisar: (mensaje) => console.error(mensaje),
  }),
)
