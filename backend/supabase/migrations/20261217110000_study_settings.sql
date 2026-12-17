-- Learning settings that decide what is studied, synced between devices (17.12.2026, improvements 44 and 30).
-- Before, desk order and the total limit of new cards were stored per device (AsyncStorage).
-- Exactly one row per organization: id = organization_id, so two devices write the same row ("newer wins").
--   desk_order       'sequential' = book by book, 'alternate' = in turns one new card per book
--   new_total_limit  new cards per day over all books, 0 = no total limit
--   catch_up_until   catch-up mode (improvement 30) runs until this moment (start of a study day); null = off
-- Lokal: Migration 14 in frontend/src/features/flashcards/db/schema.ts.
-- Rollout: first this migration in the cloud, then the app update (the app sends the table).
-- Rueckgaengig: drop table public.study_settings; (vorher App-Version ohne study_settings verteilen)

create table public.study_settings (
  id                uuid primary key,
  organization_id   uuid not null references public.organizations (id) on delete cascade,
  desk_order        text not null default 'sequential' check (desk_order in ('sequential', 'alternate')),
  new_total_limit   integer not null default 0 check (new_total_limit between 0 and 9999),
  catch_up_until    timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  server_updated_at timestamptz not null default clock_timestamp(),
  deleted_at        timestamptz,
  unique (organization_id),
  check (id = organization_id)
);

comment on table public.study_settings is
  'Lerneinstellungen je Organisation (eine Zeile, id = organization_id): Schreibtisch-Reihenfolge, Gesamtlimit neue Karten, Aufholmodus.';
comment on column public.study_settings.catch_up_until is
  'Aufholmodus bis zu diesem Zeitpunkt (Beginn eines Lerntags); null = aus.';

create trigger flashcards_sync_row before insert or update on public.study_settings
  for each row execute function private.flashcards_sync_row();
create index study_settings_sync_idx on public.study_settings (organization_id, server_updated_at);

alter table public.study_settings enable row level security;
revoke all on public.study_settings from anon;
revoke delete on public.study_settings from authenticated;

create policy "members read study_settings" on public.study_settings
  for select to authenticated using (organization_id in (select private.my_organization_ids()));
create policy "insert study_settings with permission" on public.study_settings
  for insert to authenticated with check ((select private.has_permission(organization_id, 'decks.manage')));
create policy "update study_settings with permission" on public.study_settings
  for update to authenticated
  using ((select private.has_permission(organization_id, 'decks.manage')))
  with check ((select private.has_permission(organization_id, 'decks.manage')));
