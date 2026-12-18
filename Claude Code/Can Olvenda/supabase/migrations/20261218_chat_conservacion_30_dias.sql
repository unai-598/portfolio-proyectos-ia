-- Conservación del chat Caliu: de 12 meses a 30 días (decidido por el usuario el 18-12-2026).
-- Los límites de uso solo miran la última hora, así que 30 días basta para revisar abusos.

-- 1. Nuevo valor por defecto de la función de borrado.
create or replace function public.purgar_chat_antiguo(p_dias integer default 30)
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

-- 2. La tarea diaria (03:30 UTC) borra ahora lo que tenga más de 30 días.
do $$
begin
  perform cron.unschedule(jobid) from cron.job where jobname = 'purgar-chat-antiguo';
  perform cron.schedule('purgar-chat-antiguo', '30 3 * * *', 'select public.purgar_chat_antiguo(30)');
end
$$;
