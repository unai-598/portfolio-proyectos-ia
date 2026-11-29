-- 1. Permisos mínimos: RLS no protege TRUNCATE ni TRIGGER/REFERENCES.
revoke truncate, references, trigger on public.clientes, public.compras, public.compra_lineas from authenticated, anon;

-- 2. Solo usuarios con sesión pueden llamar a crear_compra.
revoke execute on function public.crear_compra(numeric, text, text, text, text, text, jsonb) from public, anon;
grant execute on function public.crear_compra(numeric, text, text, text, text, text, jsonb) to authenticated;

-- 3. Alta atómica: la fila de clientes se crea en la misma transacción que el usuario de Auth.
--    Con confirmación de email no hay sesión tras el registro, así que no puede hacerlo el navegador.
--    Si falta nombre, apellidos o la aceptación de privacidad, el alta completa falla.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.clientes (
    id, nombre, apellidos, email, telefono, calle, codigo_postal, ciudad, provincia,
    acepta_newsletter, privacidad_aceptada_at
  ) values (
    new.id,
    nullif(btrim(m->>'nombre'), ''),
    nullif(btrim(m->>'apellidos'), ''),
    new.email,
    nullif(btrim(m->>'telefono'), ''),
    nullif(btrim(m->>'calle'), ''),
    nullif(btrim(m->>'codigo_postal'), ''),
    nullif(btrim(m->>'ciudad'), ''),
    nullif(btrim(m->>'provincia'), ''),
    coalesce((m->>'acepta_newsletter')::boolean, false),
    case when (m->>'privacidad')::boolean is true then now() else null end
  );
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Baja de cuenta: anonimiza la dirección de los pedidos y borra al usuario.
--    clientes se borra en cascada y compras.cliente_id pasa a null.
create or replace function public.eliminar_mi_cuenta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'Sesión requerida';
  end if;
  update public.compras
     set envio_nombre = 'Anonimizado', envio_direccion = 'Anonimizado',
         envio_codigo_postal = '00000', envio_ciudad = 'Anonimizado', envio_provincia = 'Anonimizado'
   where cliente_id = uid;
  delete from auth.users where id = uid;
end;
$$;
revoke execute on function public.eliminar_mi_cuenta() from public, anon;
grant execute on function public.eliminar_mi_cuenta() to authenticated;
