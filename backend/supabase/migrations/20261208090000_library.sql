-- Library levels (concept docs/Karteikarten-Wissen.md section 4a, building block 1: data model only).
-- Fixed levels department > shelf > book > chapter > section > card on the existing deck tree.
--
-- decks.tier     level of a deck; null until the existing decks are sorted in (building block 2)
-- decks.on_desk  book lies on the desk (start page) instead of in the shelf
-- decks.is_open  chapter/section open: new cards come only from open parts; closed = paused
-- deck_configs   holds the book settings: order of new cards, level filter, cards only after reading
--
-- A lesson hangs on a section deck (lessons.deck_id); a section without lesson has no lessons row.
-- decks.subject (20261204090000) is superseded by the shelf/book levels and is dropped in building block 2.
--
-- Rollout order: first this migration in the cloud, then the app update (the app sends the columns).

alter table public.decks
  add column tier text check (tier in ('department', 'shelf', 'book', 'chapter', 'section')),
  add column on_desk boolean not null default false,
  add column is_open boolean not null default true;

create index decks_desk_idx on public.decks (organization_id) where on_desk and deleted_at is null;

comment on column public.decks.tier is
  'Ebene in der Bibliothek: department, shelf, book, chapter, section; null = noch nicht einsortiert.';
comment on column public.decks.on_desk is
  'Buch liegt auf dem Schreibtisch (Startseite); false = im Regal.';
comment on column public.decks.is_open is
  'Kapitel/Abschnitt aufgeschlagen (neue Karten); false = zugeklappt, pausiert.';

alter table public.deck_configs
  add column new_card_order text not null default 'sequential'
    check (new_card_order in ('sequential', 'mixed')),
  add column level_filter text[]
    check (level_filter is null or level_filter <@ array['A1', 'A2', 'B1', 'B2', 'C1', 'C2']::text[]),
  add column require_reading boolean not null default true;

comment on column public.deck_configs.new_card_order is
  'Reihenfolge neuer Karten im Buch: sequential = der Reihe nach, mixed = gemischt.';
comment on column public.deck_configs.level_filter is
  'Nur Karten dieser Niveaus (notes.level); null = alle Niveaus.';
comment on column public.deck_configs.require_reading is
  'Karten eines Abschnitts mit Lektion erst nach dem Lesen (lessons.read_at) freigeben.';
