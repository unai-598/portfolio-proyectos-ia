-- Asistente de chat Caliu: conversaciones y mensajes (adaptado de Ferrer y Quintana).
-- Solo las escribe y lee la Edge Function `chat` con service_role. Los visitantes no tienen
-- acceso directo: RLS activada y sin políticas. La web no tiene cuentas de cliente.
-- ip_hash: huella irreversible de la IP (HMAC con una clave del servidor), nunca la IP en claro.

-- 1. Una fila por conversación.
create table if not exists public.chat_conversaciones (
  id uuid primary key default gen_random_uuid(),
  idioma text not null default 'es' check (idioma in ('es', 'ca', 'en')),
  ip_hash text,
  created_at timestamptz not null default now()
);
create index if not exists chat_conversaciones_created_idx
  on public.chat_conversaciones (created_at);
create index if not exists chat_conversaciones_ip_idx
  on public.chat_conversaciones (ip_hash, created_at) where ip_hash is not null;

-- 2. Una fila por mensaje.
create table if not exists public.chat_mensajes (
  id bigint generated always as identity primary key,
  conversacion_id uuid not null references public.chat_conversaciones(id) on delete cascade,
  rol text not null check (rol in ('usuario', 'asistente')),
  contenido text not null check (char_length(contenido) between 1 and 4000),
  ip_hash text,
  created_at timestamptz not null default now()
);
create index if not exists chat_mensajes_conversacion_idx
  on public.chat_mensajes (conversacion_id, created_at);
create index if not exists chat_mensajes_rol_created_idx
  on public.chat_mensajes (rol, created_at);
create index if not exists chat_mensajes_ip_idx
  on public.chat_mensajes (ip_hash, created_at) where ip_hash is not null;

-- 3. RLS obligatoria y sin políticas: nadie, salvo service_role, lee ni escribe.
alter table public.chat_conversaciones enable row level security;
alter table public.chat_mensajes enable row level security;
revoke all on table public.chat_conversaciones from anon, authenticated;
revoke all on table public.chat_mensajes from anon, authenticated;
-- Permisos explícitos para la Edge Function (en Ferrer y Quintana no se heredaban y el INSERT fallaba).
grant select, insert, update, delete on table public.chat_conversaciones, public.chat_mensajes to service_role;

-- 4. Conservación: borra las conversaciones de más de p_dias (12 meses). Los mensajes, en cascada.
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

-- 5. Se ejecuta cada día a las 03:30 UTC.
create extension if not exists pg_cron with schema pg_catalog;
do $$
begin
  perform cron.unschedule(jobid) from cron.job where jobname = 'purgar-chat-antiguo';
  perform cron.schedule('purgar-chat-antiguo', '30 3 * * *', 'select public.purgar_chat_antiguo(365)');
end
$$;
