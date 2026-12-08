-- Subject (Fachgebiet) of a top-level area, e.g. "Deutsch" or "SAP TM". The start page offers one study
-- mode per subject: it then shows only areas of that subject and "Lernen" only studies their cards.
-- Only meaningful on top-level decks (parent_id is null); null = no subject (shown under "Alle" only).
-- Explanation: docs/lernen/25-lernmodus.md
--
-- Rollout order: first this migration in the cloud, then the app update (the app sends the column).

alter table public.decks add column subject text
  check (subject is null or char_length(subject) between 1 and 50);

comment on column public.decks.subject is
  'Fachgebiet eines obersten Bereichs (Lernmodus auf der Startseite); null = ohne Fachgebiet.';
