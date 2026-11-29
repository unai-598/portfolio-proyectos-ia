-- Asistente de chat (Aurelio): conversaciones y mensajes.
-- Solo las escribe y lee la Edge Function `chat` con service_role. Los clientes y los visitantes
-- no tienen acceso directo: RLS activada y sin políticas (como `checkout_pendientes`).

-- 1. Una fila por conversación. cliente_id queda nulo si el visitante no tenía sesión.
--    Al eliminar la cuenta, la conversación se conserva desvinculada (anonimizada).
create table if not exists public.chat_conversaciones (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid references public.clientes(id) on delete set null,
  idioma text not null default 'es',
  created_at timestamptz not null default now()
);
create index if not exists chat_conversaciones_cliente_idx
  on public.chat_conversaciones (cliente_id) where cliente_id is not null;
create index if not exists chat_conversaciones_created_idx
  on public.chat_conversaciones (created_at);

-- 2. Una fila por mensaje.
create table if not exists public.chat_mensajes (
  id bigint generated always as identity primary key,
  conversacion_id uuid not null references public.chat_conversaciones(id) on delete cascade,
  rol text not null check (rol in ('usuario', 'asistente')),
  contenido text not null check (char_length(contenido) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists chat_mensajes_conversacion_idx
  on public.chat_mensajes (conversacion_id, created_at);
create index if not exists chat_mensajes_created_idx
  on public.chat_mensajes (created_at);

-- 3. RLS obligatoria y sin políticas: nadie, salvo service_role, lee ni escribe.
alter table public.chat_conversaciones enable row level security;
alter table public.chat_mensajes enable row level security;
revoke all on table public.chat_conversaciones from anon, authenticated;
revoke all on table public.chat_mensajes from anon, authenticated;

-- 3b. Permisos explícitos para la Edge Function (service_role). En este proyecto no los heredaba
--     por defecto, y sin ellos el INSERT fallaba con "permission denied".
grant select, insert, update, delete on table public.chat_conversaciones, public.chat_mensajes to service_role;

-- 4. Conservación limitada: borra las conversaciones más antiguas que p_dias (por defecto 365).
--    Los mensajes se borran en cascada. Está pendiente programarla (por ejemplo con pg_cron).
create or replace function public.purgar_chat_antiguo(p_dias integer default 365)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_borradas integer;
begin
  delete from public.chat_conversaciones
  where created_at < now() - make_interval(days => p_dias);
  get diagnostics v_borradas = row_count;
  return v_borradas;
end;
$$;
revoke execute on function public.purgar_chat_antiguo(integer) from public, anon, authenticated;
grant execute on function public.purgar_chat_antiguo(integer) to service_role;
