-- Local test account (ONLY the local Supabase on this PC; seed.sql never goes to the cloud:
-- `db push --remote` sends migrations only).
--
--   E-Mail:   test@example.test
--   Passwort: Test1234
--
-- Runs automatically after `npx supabase db reset` (config.toml [db.seed]). Without a reset (keeps local data):
--   Get-Content supabase\seed.sql | docker exec -i supabase_db_flashcards psql -U postgres -d postgres
-- Safe to run again: existing rows are left alone.
-- The trigger private.handle_new_user (migration 0004) creates profile, personal organization and owner role.
-- Email login needs a confirmed user (email_confirmed_at), an auth.identities row and empty token columns
-- (NULL there makes the auth server fail on login).

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  'a0000000-0000-4000-8000-000000000001',
  'authenticated',
  'authenticated',
  'test@example.test',
  extensions.crypt('Test1234', extensions.gen_salt('bf')),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{"display_name": "Test"}',
  now(),
  now(),
  '', '', '', ''
) on conflict do nothing;

-- only if the user above exists (the address may already be registered by hand with another id)
insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
select
  'a0000000-0000-4000-8000-000000000001',
  'a0000000-0000-4000-8000-000000000001',
  'a0000000-0000-4000-8000-000000000001',
  'email',
  '{"sub": "a0000000-0000-4000-8000-000000000001", "email": "test@example.test", "email_verified": true}',
  now(),
  now(),
  now()
where exists (select 1 from auth.users where id = 'a0000000-0000-4000-8000-000000000001')
on conflict do nothing;
