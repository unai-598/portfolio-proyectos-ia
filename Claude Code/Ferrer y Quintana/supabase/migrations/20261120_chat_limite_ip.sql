-- Límite de abuso del asistente por visitante.
-- Se guarda una huella irreversible de la IP (HMAC con una clave del servidor, nunca la IP en claro)
-- para limitar cuántas conversaciones y mensajes puede enviar cada visitante por hora.
-- Las tablas ya tienen RLS sin políticas y permisos solo para service_role (migración 20261119).

alter table public.chat_conversaciones add column if not exists ip_hash text;
alter table public.chat_mensajes add column if not exists ip_hash text;

create index if not exists chat_conversaciones_ip_idx
  on public.chat_conversaciones (ip_hash, created_at) where ip_hash is not null;
create index if not exists chat_mensajes_ip_idx
  on public.chat_mensajes (ip_hash, created_at) where ip_hash is not null;
