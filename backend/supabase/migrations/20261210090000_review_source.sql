-- Quelle einer Antwort in review_logs (10.12.2026).
-- null = Lernen (und alle aelteren Eintraege), 'test' = Testmodus, 'game:<id>' = Spiel (z. B. 'game:articles').
-- Spielantworten haben weiter is_test = true (Karte unveraendert); source trennt sie vom Testmodus.
-- Lokal: Migration 8 in frontend/src/features/flashcards/db/schema.ts.
-- Rueckgaengig: alter table public.review_logs drop column source; (vorher App-Version ohne source verteilen)

alter table public.review_logs
  add column source text check (source is null or source = 'test' or source ~ '^game:[a-z0-9_-]{1,40}$');

comment on column public.review_logs.source is
  'Quelle der Antwort: null = Lernen, test = Testmodus, game:<id> = Spiel.';
