-- Esquema base: clientes, compras y compra_lineas con sus políticas RLS.
-- Reconstruido el 2026-11-25 a partir de la estructura real del proyecto (se creó a mano en el SQL Editor).
-- Solo estructura, sin datos. Las migraciones posteriores (20261111 en adelante) parten de aquí.
-- Las columnas de Stripe (stripe_session_id, stripe_payment_intent_id, pagado_at) las añade 20261114.

-- 1. Clientes: una fila por cuenta. La crea el trigger handle_new_user (20261111).
create table if not exists public.clientes (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null,
  apellidos text not null,
  email text not null unique,
  telefono text,
  calle text,
  codigo_postal text check (codigo_postal is null or codigo_postal ~ '^[0-9]{5}$'),
  ciudad text,
  provincia text,
  pais text not null default 'ES',
  acepta_newsletter boolean not null default false,
  privacidad_aceptada_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- 2. Compras: una fila por pedido. Al borrar un cliente la compra queda anonimizada (cliente_id nulo).
create sequence if not exists public.compras_ref_seq;

create table if not exists public.compras (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references public.clientes(id) on delete set null,
  referencia text not null unique
    default ('FQ-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.compras_ref_seq')::text, 4, '0')),
  estado text not null default 'confirmada'
    check (estado in ('confirmada', 'enviada', 'entregada', 'cancelada')),
  subtotal_eur numeric(10,2) not null check (subtotal_eur >= 0),
  gastos_envio_eur numeric(10,2) not null default 0 check (gastos_envio_eur >= 0),
  total_eur numeric(10,2) not null check (total_eur >= 0),
  envio_nombre text not null,
  envio_direccion text not null,
  envio_codigo_postal text not null,
  envio_ciudad text not null,
  envio_provincia text not null,
  created_at timestamptz not null default now()
);
create index if not exists compras_cliente_id_idx on public.compras (cliente_id);

-- 3. Líneas de compra: precio y nombre del momento de la compra.
create table if not exists public.compra_lineas (
  id uuid primary key default gen_random_uuid(),
  compra_id uuid not null references public.compras(id) on delete cascade,
  producto_id text not null,
  nombre_producto text not null,
  talla text,
  color text,
  cantidad integer not null check (cantidad > 0),
  precio_unitario_eur numeric(10,2) not null check (precio_unitario_eur >= 0)
);
create index if not exists compra_lineas_compra_id_idx on public.compra_lineas (compra_id);

-- 4. RLS: cada usuario solo ve lo suyo. Ninguna lectura anónima.
alter table public.clientes enable row level security;
alter table public.compras enable row level security;
alter table public.compra_lineas enable row level security;

drop policy if exists clientes_select_propio on public.clientes;
create policy clientes_select_propio on public.clientes
  for select to authenticated using ((select auth.uid()) = id);
drop policy if exists clientes_insert_propio on public.clientes;
create policy clientes_insert_propio on public.clientes
  for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists clientes_update_propio on public.clientes;
create policy clientes_update_propio on public.clientes
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists compras_select_propias on public.compras;
create policy compras_select_propias on public.compras
  for select to authenticated using ((select auth.uid()) = cliente_id);
drop policy if exists lineas_select_propias on public.compra_lineas;
create policy lineas_select_propias on public.compra_lineas
  for select to authenticated using (
    exists (select 1 from public.compras c where c.id = compra_lineas.compra_id and c.cliente_id = (select auth.uid()))
  );

-- Permisos de tabla. Las compras solo las escribe el servidor (stripe-webhook) desde 20261114.
revoke all on public.clientes, public.compras, public.compra_lineas from anon;
grant select, insert, update on public.clientes to authenticated;
grant select on public.compras, public.compra_lineas to authenticated;
grant select, insert, update, delete on public.clientes, public.compras, public.compra_lineas to service_role;
grant usage, select on sequence public.compras_ref_seq to service_role;

-- 5. crear_compra: RPC del primer flujo de compra (sin pago real). Obsoleta: 20261114 la revoca
-- y las compras solo las crea stripe-webhook. Se conserva aquí para que las migraciones
-- posteriores, que la referencian, se apliquen sin error.
create or replace function public.crear_compra(
  p_gastos_envio_eur numeric, p_envio_nombre text, p_envio_direccion text,
  p_envio_codigo_postal text, p_envio_ciudad text, p_envio_provincia text, p_lineas jsonb
) returns table(out_compra_id uuid, out_referencia text, out_total_eur numeric)
language plpgsql
set search_path to ''
as $$
begin
  raise exception 'crear_compra está obsoleta: las compras las crea stripe-webhook';
end;
$$;
revoke execute on function public.crear_compra(numeric, text, text, text, text, text, jsonb) from public, anon;
