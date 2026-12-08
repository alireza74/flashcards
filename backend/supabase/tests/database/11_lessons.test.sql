-- Lektionen: Mandantentrennung, Recht cards.write, Notiz mit Lektion, kein hartes Loeschen, Datenexport.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.test', '{"display_name": "Alice"}'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.test', '{"display_name": "Bob"}');

create temporary table org_ids as
  select created_by as user_id, id from public.organizations;
grant select on org_ids to authenticated;

set local role authenticated;

-- ---- als Bob: eigenes Deck und eigene Lektion ----
select set_config('request.jwt.claims',
  '{"sub": "22222222-2222-2222-2222-222222222222", "role": "authenticated"}', true);

select lives_ok(
  $$ insert into public.decks (id, organization_id, name)
     values ('bbbbbbbb-0000-4000-8000-000000000001',
             (select id from org_ids where user_id = '22222222-2222-2222-2222-222222222222'), 'Bobs Deck') $$,
  'Bob legt ein Deck an'
);

select lives_ok(
  $$ insert into public.lessons (id, organization_id, deck_id, code, track, level, title)
     values ('bbbbbbbb-0000-4000-8000-000000000002',
             (select id from org_ids where user_id = '22222222-2222-2222-2222-222222222222'),
             'bbbbbbbb-0000-4000-8000-000000000001', 'P001', 'process', 1, 'Bobs Lektion') $$,
  'Bob legt eine Lektion an'
);

-- ---- als Alice ----
select set_config('request.jwt.claims',
  '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}', true);

select is_empty($$ select id from public.lessons $$, 'Alice sieht Bobs Lektion nicht');

select lives_ok(
  $$ insert into public.decks (id, organization_id, name)
     values ('aaaaaaaa-0000-4000-8000-000000000001',
             (select id from org_ids where user_id = '11111111-1111-1111-1111-111111111111'), 'SAP TM') $$,
  'Alice legt ein Deck an'
);

select lives_ok(
  $$ insert into public.lessons (id, organization_id, deck_id, code, track, level, title, body, position)
     values ('aaaaaaaa-0000-4000-8000-000000000002',
             (select id from org_ids where user_id = '11111111-1111-1111-1111-111111111111'),
             'aaaaaaaa-0000-4000-8000-000000000001', 'T001', 'technical', 1, 'BOPF lesen', '# Ziel', 1) $$,
  'Alice legt eine Lektion an'
);

select throws_ok(
  $$ insert into public.lessons (organization_id, deck_id, code, track, level, title)
     values ((select id from org_ids where user_id = '22222222-2222-2222-2222-222222222222'),
             'bbbbbbbb-0000-4000-8000-000000000001', 'P002', 'process', 1, 'fremd') $$,
  '42501', null,
  'Alice kann keine Lektion in Bobs Organisation anlegen'
);

select throws_ok(
  $$ insert into public.lessons (organization_id, deck_id, code, track, level, title)
     values ((select id from org_ids where user_id = '11111111-1111-1111-1111-111111111111'),
             'aaaaaaaa-0000-4000-8000-000000000001', 'P003', 'process', 4, 'Stufe 4') $$,
  '23514', null,
  'Stufe nur 1 bis 3'
);

select lives_ok(
  $$ with section as (
       insert into public.decks (id, organization_id, name)
       values ('aaaaaaaa-0000-4000-8000-000000000003',
               (select id from org_ids where user_id = '11111111-1111-1111-1111-111111111111'), 'D20261203')
       returning id, organization_id
     )
     insert into public.lessons (organization_id, deck_id, code, track, level, title, position)
     select organization_id, id, 'D20261203', 'daily', 1, 'Tageslektion', 20261203 from section $$,
  'Spur daily (Tageslektion) ist erlaubt'
);

select throws_ok(
  $$ insert into public.lessons (organization_id, deck_id, code, track, level, title)
     values ((select id from org_ids where user_id = '11111111-1111-1111-1111-111111111111'),
             'aaaaaaaa-0000-4000-8000-000000000001', 'T002', 'technical', 1, 'zweite') $$,
  '23505', null,
  'Hoechstens eine Lektion je Abschnitt-Deck'
);

select throws_ok(
  $$ insert into public.lessons (organization_id, deck_id, code, track, level, title)
     values ((select id from org_ids where user_id = '11111111-1111-1111-1111-111111111111'),
             'aaaaaaaa-0000-4000-8000-000000000001', 'X001', 'other', 1, 'unbekannt') $$,
  '23514', null,
  'Unbekannte Spur wird abgelehnt'
);

select lives_ok(
  $$ insert into public.notes (id, organization_id, note_type_id, deck_id, fields, lesson_id)
     values ('aaaaaaaa-0000-4000-8000-000000000003',
             (select id from org_ids where user_id = '11111111-1111-1111-1111-111111111111'),
             '00000000-0000-4000-8000-000000000104', 'aaaaaaaa-0000-4000-8000-000000000001',
             '{"question": "Q", "answer": "A"}', 'aaaaaaaa-0000-4000-8000-000000000002') $$,
  'Alice legt eine Notiz zu ihrer Lektion an'
);

select throws_ok(
  $$ insert into public.notes (organization_id, note_type_id, deck_id, fields, lesson_id)
     values ((select id from org_ids where user_id = '11111111-1111-1111-1111-111111111111'),
             '00000000-0000-4000-8000-000000000104', 'aaaaaaaa-0000-4000-8000-000000000001',
             '{"question": "Q2", "answer": "A"}', 'bbbbbbbb-0000-4000-8000-000000000002') $$,
  '23503', null,
  'Notiz kann nicht auf eine Lektion einer anderen Organisation zeigen'
);

select lives_ok(
  $$ update public.lessons set read_at = now(), updated_at = now() + interval '1 second'
     where id = 'aaaaaaaa-0000-4000-8000-000000000002' $$,
  'Alice markiert die Lektion als gelesen'
);

select ok(
  (select read_at is not null from public.lessons where id = 'aaaaaaaa-0000-4000-8000-000000000002'),
  'read_at ist gesetzt'
);

select throws_ok(
  $$ delete from public.lessons where id = 'aaaaaaaa-0000-4000-8000-000000000002' $$,
  '42501', null,
  'Lektionen lassen sich nicht hart loeschen'
);

select results_eq(
  $$ select jsonb_array_length(public.export_my_data()->'flashcards'->'lessons') $$,
  array[2],
  'Datenexport enthaelt Alices Lektionen (T001 und Tageslektion)'
);

-- ---- ohne Anmeldung ----
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);

select throws_ok(
  $$ select id from public.lessons $$,
  '42501', null,
  'anon hat keinen Zugriff auf Lektionen'
);

reset role;
select * from finish();
rollback;
