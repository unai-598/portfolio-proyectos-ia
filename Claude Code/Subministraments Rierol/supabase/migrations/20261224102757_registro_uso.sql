-- Registro de uso de la función `procesar-pedido`: solo sirve para los límites y el gasto.
-- No guarda el pedido ni la IP: `ip_codigo` es un código sacado de la IP que no permite volver a ella.
-- Solo entra la función (service_role); los visitantes no tienen ningún acceso.

create table public.registro_uso (
  id bigint generated always as identity primary key,
  fecha timestamptz not null default now(),
  ip_codigo text not null check (char_length(ip_codigo) = 32),
  tipo text not null check (tipo in ('texto', 'pdf', 'foto')),
  modelo text not null,
  -- «en curso» solo queda si la función se corta a medias.
  resultado text not null default 'en curso' check (resultado in ('en curso', 'bien', 'mal')),
  tokens_entrada integer not null default 0,
  tokens_entrada_cache integer not null default 0,
  tokens_salida integer not null default 0,
  coste_usd numeric(10, 6) not null default 0
);
create index registro_uso_fecha_idx on public.registro_uso (fecha);
create index registro_uso_ip_fecha_idx on public.registro_uso (ip_codigo, fecha);

-- RLS sin políticas: nadie lee ni escribe, salvo service_role.
alter table public.registro_uso enable row level security;
revoke all on table public.registro_uso from public, anon, authenticated;
grant select, insert, update on table public.registro_uso to service_role;

-- Comprueba los límites y apunta el uso en un solo paso. El bloqueo hace que 2 pedidos a la vez
-- no puedan colarse los 2 por el último hueco. Los límites son los del PRD, apartado 5.
create function public.reservar_pedido(p_ip_codigo text, p_tipo text, p_modelo text)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_ip_hora integer;
  v_ip_dia integer;
  v_todos_hora integer;
  v_todos_dia integer;
  v_id bigint;
begin
  perform pg_catalog.pg_advisory_xact_lock(20261224);

  select count(*) filter (where ip_codigo = p_ip_codigo and fecha > now() - interval '1 hour'),
         count(*) filter (where ip_codigo = p_ip_codigo),
         count(*) filter (where fecha > now() - interval '1 hour'),
         count(*)
    into v_ip_hora, v_ip_dia, v_todos_hora, v_todos_dia
    from public.registro_uso
   where fecha > now() - interval '24 hours';

  if v_ip_dia >= 20 then return jsonb_build_object('limite', 'limiteDia'); end if;
  if v_ip_hora >= 8 then return jsonb_build_object('limite', 'limiteHora'); end if;
  if v_todos_hora >= 150 or v_todos_dia >= 400 then return jsonb_build_object('limite', 'limiteTodos'); end if;

  insert into public.registro_uso (ip_codigo, tipo, modelo)
  values (p_ip_codigo, p_tipo, p_modelo)
  returning id into v_id;
  return jsonb_build_object('id', v_id);
end;
$$;
revoke execute on function public.reservar_pedido(text, text, text) from public, anon, authenticated;
grant execute on function public.reservar_pedido(text, text, text) to service_role;

-- Borrado a los 7 días. Se ejecuta cada hora para no pasarse de ese plazo.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule(
  'borrar-registro-uso',
  '17 * * * *',
  $$delete from public.registro_uso where fecha < now() - interval '7 days'$$
);
