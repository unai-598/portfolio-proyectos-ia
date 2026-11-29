-- Pagos con Stripe Checkout (flujo A): la compra solo se crea cuando el webhook confirma el pago.
-- Entorno de pruebas (sandbox de Stripe). Revisar antes de aplicar a una base con datos reales.

-- 1. Cerrar la vía de "pedido sin pago": hasta ahora el navegador podía crear compras confirmadas
--    (RPC crear_compra o inserción directa). Desde ahora solo las crea el servidor tras el pago.
revoke execute on function public.crear_compra(numeric, text, text, text, text, text, jsonb) from public, anon, authenticated;
revoke insert, update, delete on public.compras, public.compra_lineas from anon, authenticated;

-- 2. Datos de Stripe en la compra (stripe_session_id único = idempotencia del webhook).
alter table public.compras
  add column if not exists stripe_session_id text unique,
  add column if not exists stripe_payment_intent_id text,
  add column if not exists pagado_at timestamptz;

-- 3. Pedido a la espera de pago. Lo escribe la Edge Function con los precios calculados en servidor.
create table if not exists public.checkout_pendientes (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  stripe_session_id text unique,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'pagado', 'fallido', 'caducado')),
  subtotal_eur numeric(10,2) not null check (subtotal_eur >= 0),
  gastos_envio_eur numeric(10,2) not null check (gastos_envio_eur >= 0),
  total_eur numeric(10,2) not null check (total_eur > 0),
  envio_nombre text not null,
  envio_direccion text not null,
  envio_codigo_postal text not null,
  envio_ciudad text not null,
  envio_provincia text not null,
  lineas jsonb not null,
  compra_id uuid references public.compras(id) on delete set null,
  created_at timestamptz not null default now()
);
-- Sin políticas: solo service_role (Edge Functions) accede. Los clientes no ven ni tocan esta tabla.
alter table public.checkout_pendientes enable row level security;
revoke all on table public.checkout_pendientes from anon, authenticated;

-- 4. Referencias FQ-AAAA-NNNN; se salta las que ya existan.
create sequence if not exists public.compras_referencia_seq;

-- 5. Alta atómica e idempotente de la compra pagada. Solo la llama el webhook (service_role).
create or replace function public.registrar_compra_pagada(
  p_checkout_id uuid,
  p_session_id text,
  p_payment_intent text,
  p_importe_centimos bigint
)
returns table (out_referencia text, out_total_eur numeric)
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.checkout_pendientes%rowtype;
  v_compra_id uuid;
  v_ref text;
begin
  select * into c from public.checkout_pendientes where id = p_checkout_id for update;
  if not found then
    raise exception 'Checkout pendiente no encontrado: %', p_checkout_id;
  end if;

  -- Reintento del webhook: devolver la compra ya creada.
  if c.estado = 'pagado' and c.compra_id is not null then
    return query select k.referencia, k.total_eur from public.compras k where k.id = c.compra_id;
    return;
  end if;

  -- El importe cobrado debe coincidir con el calculado en servidor.
  if p_importe_centimos <> round(c.total_eur * 100) then
    raise exception 'Importe cobrado (%) distinto del esperado (%)', p_importe_centimos, round(c.total_eur * 100);
  end if;

  loop
    v_ref := 'FQ-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.compras_referencia_seq')::text, 4, '0');
    exit when not exists (select 1 from public.compras where referencia = v_ref);
  end loop;

  insert into public.compras (
    cliente_id, referencia, estado, subtotal_eur, gastos_envio_eur, total_eur,
    envio_nombre, envio_direccion, envio_codigo_postal, envio_ciudad, envio_provincia,
    stripe_session_id, stripe_payment_intent_id, pagado_at
  ) values (
    c.cliente_id, v_ref, 'confirmada', c.subtotal_eur, c.gastos_envio_eur, c.total_eur,
    c.envio_nombre, c.envio_direccion, c.envio_codigo_postal, c.envio_ciudad, c.envio_provincia,
    p_session_id, p_payment_intent, now()
  ) returning id into v_compra_id;

  insert into public.compra_lineas (compra_id, producto_id, nombre_producto, talla, color, cantidad, precio_unitario_eur)
  select v_compra_id, l.producto_id, l.nombre_producto, l.talla, l.color, l.cantidad, l.precio_unitario_eur
    from jsonb_to_recordset(c.lineas) as l(
      producto_id text, nombre_producto text, talla text, color text, cantidad integer, precio_unitario_eur numeric
    );

  update public.checkout_pendientes set estado = 'pagado', compra_id = v_compra_id where id = c.id;

  return query select v_ref, c.total_eur;
end;
$$;
revoke execute on function public.registrar_compra_pagada(uuid, text, text, bigint) from public, anon, authenticated;
grant execute on function public.registrar_compra_pagada(uuid, text, text, bigint) to service_role;

-- 6. Permisos explícitos para service_role (en este proyecto no los hereda por defecto).
grant select, insert, update, delete on public.checkout_pendientes to service_role;
grant select, insert, update, delete on public.compras, public.compra_lineas to service_role;
grant select on public.clientes to service_role;
grant usage, select on sequence public.compras_referencia_seq to service_role;
