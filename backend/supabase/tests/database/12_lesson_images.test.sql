-- Bilder fuer Lektionen (Bucket lesson-images): nur eigene Organisation, Dateiname = SHA-256, kein Ersetzen.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.test', '{"display_name": "Alice"}'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.test', '{"display_name": "Bob"}');

create temporary table org_ids as
  select created_by as user_id, id from public.organizations;
grant select on org_ids to authenticated;

select is(
  (select public from storage.buckets where id = 'lesson-images'),
  false,
  'Bucket lesson-images ist privat'
);

set local role authenticated;

-- ---- als Alice: eigenes Bild ----
select set_config('request.jwt.claims',
  '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}', true);

select lives_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('lesson-images', %L) $$,
    (select id from org_ids where user_id = '11111111-1111-1111-1111-111111111111')::text
      || '/' || repeat('a', 64) || '.png'),
  'Alice laedt ein Bild in ihre Organisation hoch'
);

select throws_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('lesson-images', %L) $$,
    (select id from org_ids where user_id = '11111111-1111-1111-1111-111111111111')::text || '/foto.png'),
  '42501', null,
  'Dateiname muss SHA-256 + Endung sein'
);

-- ---- als Bob: fremde Organisation ----
select set_config('request.jwt.claims',
  '{"sub": "22222222-2222-2222-2222-222222222222", "role": "authenticated"}', true);

select is(
  (select count(*)::int from storage.objects where bucket_id = 'lesson-images'),
  0,
  'Bob sieht Alices Bild nicht'
);

select throws_ok(
  format($$ insert into storage.objects (bucket_id, name) values ('lesson-images', %L) $$,
    (select id from org_ids where user_id = '11111111-1111-1111-1111-111111111111')::text
      || '/' || repeat('b', 64) || '.png'),
  '42501', null,
  'Bob kann nicht in Alices Organisation hochladen'
);

-- ---- als Alice: nicht ersetzen, nicht loeschen ----
select set_config('request.jwt.claims',
  '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}', true);

update storage.objects set name = name where bucket_id = 'lesson-images';
-- newer Supabase storage forbids direct deletes in storage tables altogether (storage.protect_delete)
select throws_ok(
  $$ delete from storage.objects where bucket_id = 'lesson-images' $$,
  null, null,
  'Alice kann Bilder nicht direkt loeschen'
);
select is(
  (select count(*)::int from storage.objects where bucket_id = 'lesson-images'),
  1,
  'Alice kann ihr Bild weder ersetzen noch loeschen (keine Policy)'
);

reset role;
select * from finish();
rollback;
