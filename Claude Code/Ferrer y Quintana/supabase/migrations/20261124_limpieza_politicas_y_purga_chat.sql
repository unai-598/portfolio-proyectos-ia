-- 1. Políticas de INSERT residuales del flujo de compra anterior al pago con Stripe.
--    Hoy no hacen nada (authenticated ya no tiene el privilegio INSERT sobre estas tablas),
--    pero si alguien volviera a concederlo, el navegador podría crear compras sin pagar.
--    Las compras solo las crea `stripe-webhook` a través de `registrar_compra_pagada`.
drop policy if exists compras_insert_propias on public.compras;
drop policy if exists lineas_insert_propias on public.compra_lineas;

-- 2. Conservación del chat: se ejecuta cada día a las 03:30 UTC y borra las conversaciones
--    de más de 365 días (los mensajes se borran en cascada). Antes estaba pendiente de programar.
create extension if not exists pg_cron with schema pg_catalog;

do $$
begin
  -- Idempotente: si el trabajo ya existe, se vuelve a crear con la misma pauta.
  perform cron.unschedule(jobid) from cron.job where jobname = 'purgar-chat-antiguo';
  perform cron.schedule('purgar-chat-antiguo', '30 3 * * *', 'select public.purgar_chat_antiguo(365)');
end
$$;
