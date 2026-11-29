// Crea una sesión de Stripe Checkout. Los precios se calculan AQUÍ, desde el catálogo del servidor:
// del navegador solo se aceptan ids, talla, color, cantidad y la dirección de envío.
import Stripe from 'npm:stripe@23.0.0'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { CATALOGO, GASTOS_ENVIO_EUR, UMBRAL_ENVIO_GRATIS_EUR } from '../_shared/catalogo.ts'
import { corsHeaders, json } from '../_shared/cors.ts'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { httpClient: Stripe.createFetchHttpClient() })
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
const SITE_URL = (Deno.env.get('SITE_URL') ?? '').replace(/\/$/, '')

const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const centimos = (eur: number) => Math.round(eur * 100)

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'metodo_no_permitido' }, 405)
  if (!SITE_URL) return json({ error: 'configuracion' }, 500)

  // 1. Usuario autenticado
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  const { data: auth, error: errAuth } = await admin.auth.getUser(token)
  if (errAuth || !auth.user) return json({ error: 'sesion_requerida' }, 401)
  const user = auth.user

  // 2. Validación de la entrada
  let cuerpo: any
  try { cuerpo = await req.json() } catch { return json({ error: 'cuerpo_invalido' }, 400) }

  const envio = {
    nombre: texto(cuerpo?.envio?.nombre, 120),
    direccion: texto(cuerpo?.envio?.direccion, 200),
    cp: texto(cuerpo?.envio?.cp, 5),
    ciudad: texto(cuerpo?.envio?.ciudad, 100),
    provincia: texto(cuerpo?.envio?.provincia, 100),
  }
  if (!envio.nombre || !envio.direccion || !/^\d{5}$/.test(envio.cp) || !envio.ciudad || !envio.provincia) {
    return json({ error: 'envio_invalido' }, 400)
  }

  if (!Array.isArray(cuerpo?.lineas) || cuerpo.lineas.length < 1 || cuerpo.lineas.length > 50) {
    return json({ error: 'cesta_invalida' }, 400)
  }

  // 3. Precios desde el servidor
  const lineas: { producto_id: string; nombre_producto: string; talla: string; color: string; cantidad: number; precio_unitario_eur: number }[] = []
  for (const l of cuerpo.lineas) {
    const p = typeof l?.producto_id === 'string' ? CATALOGO[l.producto_id] : undefined
    const cantidad = l?.cantidad
    if (!p || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 10) return json({ error: 'cesta_invalida' }, 400)
    if (!p.tallas.includes(l.talla) && !(p.tallas.length === 0 && l.talla === 'Única')) return json({ error: 'talla_no_disponible', producto: l.producto_id }, 400)
    if (!p.colores.includes(l.color)) return json({ error: 'color_invalido', producto: l.producto_id }, 400)
    lineas.push({ producto_id: l.producto_id, nombre_producto: p.nombre, talla: l.talla, color: l.color, cantidad, precio_unitario_eur: p.precioEur })
  }

  const subtotalC = lineas.reduce((a, l) => a + centimos(l.precio_unitario_eur) * l.cantidad, 0)
  const envioC = subtotalC >= centimos(UMBRAL_ENVIO_GRATIS_EUR) ? 0 : centimos(GASTOS_ENVIO_EUR)
  const totalC = subtotalC + envioC

  // 4. Pedido pendiente (solo lo ve el servidor)
  const { data: pendiente, error: errPend } = await admin
    .from('checkout_pendientes')
    .insert({
      cliente_id: user.id,
      subtotal_eur: subtotalC / 100,
      gastos_envio_eur: envioC / 100,
      total_eur: totalC / 100,
      envio_nombre: envio.nombre,
      envio_direccion: envio.direccion,
      envio_codigo_postal: envio.cp,
      envio_ciudad: envio.ciudad,
      envio_provincia: envio.provincia,
      lineas,
    })
    .select('id')
    .single()
  if (errPend || !pendiente) {
    console.error('insert checkout_pendientes', errPend?.message)
    return json({ error: 'no_se_pudo_crear' }, 500)
  }

  // 5. Sesión de Stripe Checkout (sin payment_method_types: métodos dinámicos desde el Dashboard)
  try {
    const session = await stripe.checkout.sessions.create(
      {
        mode: 'payment',
        client_reference_id: user.id,
        customer_email: user.email ?? undefined,
        locale: cuerpo?.idioma === 'en' ? 'en' : 'es',
        line_items: lineas.map((l) => ({
          quantity: l.cantidad,
          price_data: {
            currency: 'eur',
            unit_amount: centimos(l.precio_unitario_eur),
            product_data: {
              name: l.nombre_producto,
              description: l.talla !== 'Única' ? `${l.color}, ${l.talla}` : l.color,
            },
          },
        })),
        shipping_options: [{
          shipping_rate_data: {
            type: 'fixed_amount',
            display_name: envioC === 0 ? 'Envío gratuito' : 'Envío estándar',
            fixed_amount: { amount: envioC, currency: 'eur' },
          },
        }],
        metadata: { checkout_id: pendiente.id },
        payment_intent_data: { metadata: { checkout_id: pendiente.id } },
        expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
        success_url: `${SITE_URL}/finalizar?pago=ok&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${SITE_URL}/finalizar?pago=cancelado`,
        integration_identifier: 'ferrer-quintana-checkout-xkqmvbtj',
      },
      { idempotencyKey: `checkout-${pendiente.id}` },
    )

    await admin.from('checkout_pendientes').update({ stripe_session_id: session.id }).eq('id', pendiente.id)
    return json({ url: session.url })
  } catch (e) {
    console.error('stripe checkout.sessions.create', (e as Error).message)
    await admin.from('checkout_pendientes').delete().eq('id', pendiente.id)
    return json({ error: 'no_se_pudo_crear' }, 500)
  }
})
