-- Card shelf (17.12.2026, like Anki "suspend"): a card taken out of studying keeps suspended = true and lies in
-- one of three bins: 1 = komplett unnoetig, 2 = koennte sinnvoll sein, 3 = sinnvoll. shelf_seen_at orders the cards
-- of a bin: a card looked at while browsing the bin gets now and moves to the end. Taking a card back clears both
-- columns and sets suspended = false; the FSRS state stays unchanged.
-- Lokal: Migration 15 in frontend/src/features/flashcards/db/schema.ts.
-- Rollout: first this migration in the cloud, then the app update (the app sends the columns).
-- Rueckgaengig: alter table public.cards drop column shelf_seen_at, drop column shelf_bin;
-- (vorher App-Version ohne Ablage verteilen)

alter table public.cards
  add column shelf_bin smallint check (shelf_bin between 1 and 3),
  add column shelf_seen_at timestamptz;

comment on column public.cards.shelf_bin is
  'Fach der Ablage (suspended = true): 1 komplett unnoetig, 2 koennte sinnvoll sein, 3 sinnvoll; null = nicht abgelegt.';
comment on column public.cards.shelf_seen_at is
  'Zuletzt in der Ablage angesehen bzw. abgelegt; Reihenfolge im Fach (aelteste zuerst).';
