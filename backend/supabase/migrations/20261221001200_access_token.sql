-- Schreibt die Firma in jedes Login-Token, damit das Gateway sie ohne Datenbank kennt.
-- Muss im Dashboard eingeschaltet werden: Authentication -> Hooks -> Custom Access Token.
create function public.custom_access_token_hook(event jsonb) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_set(event, '{claims,company_id}', coalesce(
    (select to_jsonb(company_id) from public.profiles where id = (event ->> 'user_id')::uuid), 'null'::jsonb
  ));
$$;
revoke execute on function public.custom_access_token_hook(jsonb) from public, anon, authenticated;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
