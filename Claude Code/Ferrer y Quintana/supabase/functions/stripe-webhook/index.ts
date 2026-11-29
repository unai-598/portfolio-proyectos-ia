// Webhook de Stripe: aquí (y no en la página de éxito) se confirma el pedido.
// Se despliega con verify_jwt = false (ver supabase/config.toml): la autenticidad la da la firma de Stripe.
import Stripe from 'npm:stripe@23.0.0'
import { createClient } from 'npm:@supabase/supabase-js@2'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { httpClient: Stripe.createFetchHttpClient() })
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
const secretoWebhook = Deno.env.get('STRIPE_WEBHOOK_SECRET')!
const cripto = Stripe.createSubtleCryptoProvider()

async function cumplirPedido(session: Stripe.Checkout.Session) {
  // Con métodos de pago de notificación diferida, "completed" llega con payment_status = 'unpaid':
  // no se cumple hasta async_payment_succeeded.
  if (session.payment_status === 'unpaid') return
  const checkoutId = session.metadata?.checkout_id
  if (!checkoutId) throw new Error(`Sesión ${session.id} sin checkout_id`)

  const { error } = await admin.rpc('registrar_compra_pagada', {
    p_checkout_id: checkoutId,
    p_session_id: session.id,
    p_payment_intent: typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id ?? null,
    p_importe_centimos: session.amount_total ?? 0,
  })
  if (error) throw new Error(`registrar_compra_pagada: ${error.message}`)
}

async function marcar(session: Stripe.Checkout.Session, estado: 'fallido' | 'caducado') {
  const checkoutId = session.metadata?.checkout_id
  if (!checkoutId) return
  await admin.from('checkout_pendientes').update({ estado }).eq('id', checkoutId).eq('estado', 'pendiente')
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('metodo_no_permitido', { status: 405 })

  const firma = req.headers.get('stripe-signature')
  if (!firma) return new Response('sin_firma', { status: 400 })

  let evento: Stripe.Event
  try {
    // Cuerpo en bruto + firma: si no coincide, se rechaza.
    evento = await stripe.webhooks.constructEventAsync(await req.text(), firma, secretoWebhook, undefined, cripto)
  } catch (e) {
    console.error('firma_invalida', (e as Error).message)
    return new Response('firma_invalida', { status: 400 })
  }

  try {
    const session = evento.data.object as Stripe.Checkout.Session
    switch (evento.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        await cumplirPedido(session)
        break
      case 'checkout.session.async_payment_failed':
        await marcar(session, 'fallido')
        break
      case 'checkout.session.expired':
        await marcar(session, 'caducado')
        break
    }
  } catch (e) {
    const mensaje = (e as Error).message
    // Importe cobrado distinto del calculado en servidor: reintentar no lo arregla.
    // Se responde 200 para cortar los reintentos y se deja un registro claro para revisarlo a mano.
    if (mensaje.includes('Importe cobrado')) {
      console.error(`REVISION_MANUAL ${evento.type} ${evento.id}`, mensaje)
      return new Response('revision_manual', { status: 200 })
    }
    // 500 => Stripe reintenta el evento. registrar_compra_pagada es idempotente.
    console.error(`error_procesando ${evento.type} ${evento.id}`, mensaje)
    return new Response('error', { status: 500 })
  }
  return new Response('ok', { status: 200 })
})
