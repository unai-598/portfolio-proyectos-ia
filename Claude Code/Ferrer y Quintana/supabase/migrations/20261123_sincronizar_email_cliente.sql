-- Cambio de email desde /cuenta: el navegador pide el cambio con auth.updateUser({ email })
-- y Supabase Auth lo aplica en auth.users cuando el usuario confirma el enlace.
-- Este trigger copia ese email confirmado a public.clientes (que guarda una copia).
create or replace function public.sincronizar_email_cliente()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.clientes set email = new.email where id = new.id;
  return new;
end;
$$;
revoke execute on function public.sincronizar_email_cliente() from public, anon, authenticated;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.sincronizar_email_cliente();
