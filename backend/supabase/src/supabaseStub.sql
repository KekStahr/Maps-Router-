-- Das Nötigste von Supabase für Tests ohne Docker: Rollen, auth.users, auth.uid(), Realtime-Publikation.
create role anon;
create role authenticated;
create role service_role bypassrls;
create role supabase_auth_admin;
create schema extensions;
create schema auth;
grant usage on schema public, extensions, auth to anon, authenticated, service_role;
-- Wie bei älteren Supabase-Projekten: neue Tabellen sind erst mal offen. So fällt ein fehlendes revoke auf.
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable
as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create publication supabase_realtime;
