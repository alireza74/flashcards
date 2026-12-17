-- Start of a pause (17.12.2026, improvement 18): decks.paused_at is set when a book, chapter or section is
-- paused (is_open false) and cleared when it is resumed. The desk shows "x ueberfaellig seit der Pause" with it:
-- reviews that became due after the pause started. null = not paused, or paused before this migration.
-- Lokal: Migration 12 in frontend/src/features/flashcards/db/schema.ts.
-- Rollout: first this migration in the cloud, then the app update (the app sends the column).
-- Rueckgaengig: alter table public.decks drop column paused_at; (vorher App-Version ohne paused_at verteilen)

alter table public.decks
  add column paused_at timestamptz;

comment on column public.decks.paused_at is
  'Beginn der Pause (is_open = false); null = nicht pausiert oder vor dem 17.12.2026 pausiert.';
