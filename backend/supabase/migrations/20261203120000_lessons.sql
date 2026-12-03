-- Lektionen (Lehrplan SAP TM: Prozess- und Technik-Spur, Stufe 1-3). Eine Lektion hat einen Text und
-- schaltet ihre Karten frei: Karten einer Notiz mit lesson_id kommen erst in den Lernstapel, wenn
-- read_at gesetzt ist. Abgleich wie alle Tabellen (server_updated_at, "neuere Aenderung gewinnt",
-- Loeschmarker). Erklaerung: docs/lernen/21-lektionen.md
--
-- Reihenfolge beim Ausliefern: erst diese Migration in die Cloud, dann das App-Update.

create table public.lessons (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references public.organizations (id) on delete cascade,
  deck_id           uuid not null,
  code              text not null check (char_length(code) between 1 and 20),
  track             text not null check (track in ('process', 'technical')),
  level             smallint not null check (level between 1 and 3),
  title             text not null check (char_length(title) between 1 and 200),
  body              text not null default '' check (char_length(body) <= 200000),
  sources           text check (char_length(sources) <= 2000),
  position          integer not null default 0,
  read_at           timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  server_updated_at timestamptz not null default clock_timestamp(),
  deleted_at        timestamptz,
  unique (organization_id, id),
  foreign key (organization_id, deck_id) references public.decks (organization_id, id) on delete cascade
);

comment on table public.lessons is
  'Lektionen mit Text (eigenes Markdown); read_at null = ungelesen, ihre Karten sind noch nicht freigeschaltet.';
comment on column public.lessons.code is 'Nummer im Lehrplan, z. B. P001 (Prozess) oder T001 (Technik).';
comment on column public.lessons.read_at is 'Zeitpunkt "gelesen"; erst danach kommen die Karten der Lektion in den Lernstapel.';

create index lessons_deck_idx on public.lessons (organization_id, deck_id);

create trigger flashcards_sync_row before insert or update on public.lessons
  for each row execute function private.flashcards_sync_row();
create index lessons_sync_idx on public.lessons (organization_id, server_updated_at);

alter table public.lessons enable row level security;
revoke all on public.lessons from anon;
revoke delete on public.lessons from authenticated;

create policy "members read lessons" on public.lessons
  for select to authenticated using (organization_id in (select private.my_organization_ids()));
create policy "insert lessons with permission" on public.lessons
  for insert to authenticated with check ((select private.has_permission(organization_id, 'cards.write')));
create policy "update lessons with permission" on public.lessons
  for update to authenticated
  using ((select private.has_permission(organization_id, 'cards.write')))
  with check ((select private.has_permission(organization_id, 'cards.write')));

-- Notizen gehoeren optional zu einer Lektion
alter table public.notes add column lesson_id uuid;
alter table public.notes add constraint notes_organization_id_lesson_id_fkey
  foreign key (organization_id, lesson_id) references public.lessons (organization_id, id)
  on delete set null (lesson_id);
comment on column public.notes.lesson_id is 'Lektion, zu der die Notiz gehoert; Karten erst nach "gelesen" im Lernstapel.';
create index notes_lesson_idx on public.notes (organization_id, lesson_id) where lesson_id is not null;

-- ---------------------------------------------------------------------------
-- Datenexport um Lektionen erweitern (sonst unveraendert)
-- ---------------------------------------------------------------------------

create or replace function public.export_my_data()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  personal_orgs uuid[];
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select coalesce(array_agg(o.id), '{}') into personal_orgs
  from public.organizations o where o.kind = 'personal' and o.created_by = uid;

  return jsonb_build_object(
    'exported_at', now(),
    'account', (select jsonb_build_object('id', u.id, 'email', u.email, 'created_at', u.created_at)
                from auth.users u where u.id = uid),
    'profile', (select to_jsonb(p) from public.profiles p where p.id = uid),
    'memberships', coalesce((
      select jsonb_agg(jsonb_build_object('organization', o.name, 'kind', o.kind, 'role', r.key, 'since', m.created_at)
                       order by m.created_at)
      from public.organization_members m
      join public.organizations o on o.id = m.organization_id
      join public.roles r on r.id = m.role_id
      where m.user_id = uid), '[]'::jsonb),
    'consents', coalesce((
      select jsonb_agg(jsonb_build_object('purpose', c.purpose, 'granted', c.granted,
                                          'text_version', c.text_version, 'created_at', c.created_at)
                       order by c.created_at)
      from public.consents c where c.user_id = uid), '[]'::jsonb),
    'activity', coalesce((
      select jsonb_agg(jsonb_build_object('action', a.action, 'entity', a.entity, 'created_at', a.created_at)
                       order by a.created_at)
      from public.audit_log a where a.actor_id = uid), '[]'::jsonb),
    'flashcards', jsonb_build_object(
      'deck_configs', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                                from public.deck_configs x where x.organization_id = any (personal_orgs)), '[]'::jsonb),
      'decks', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                         from public.decks x where x.organization_id = any (personal_orgs)), '[]'::jsonb),
      'note_types', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                              from public.note_types x where x.organization_id = any (personal_orgs)), '[]'::jsonb),
      'note_type_fields', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                                    from public.note_type_fields x where x.organization_id = any (personal_orgs)), '[]'::jsonb),
      'card_templates', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                                  from public.card_templates x where x.organization_id = any (personal_orgs)), '[]'::jsonb),
      'lessons', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                           from public.lessons x where x.organization_id = any (personal_orgs)), '[]'::jsonb),
      'notes', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                         from public.notes x where x.organization_id = any (personal_orgs)), '[]'::jsonb),
      'cards', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                         from public.cards x where x.organization_id = any (personal_orgs)), '[]'::jsonb),
      'review_logs', coalesce((select jsonb_agg(to_jsonb(x) order by x.reviewed_at)
                               from public.review_logs x where x.organization_id = any (personal_orgs)), '[]'::jsonb)
    )
  );
end;
$$;

comment on function public.export_my_data() is 'Datenexport (Art. 20 DSGVO) fuer die angemeldete Person, inkl. Lerndaten.';

revoke execute on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
