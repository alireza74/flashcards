-- Notiztyp "Vokabel": dritte Kartenvorlage "Artikel" (17.12.2026, Verbesserung 14).
-- Die Karte fragt nur den Artikel eines Nomens ab ("Pest" -> "die Pest"). Das Artikel-Spiel bewertet sie voll
-- (richtig = Gut, falsch = Nochmal); die Karte "Wort -> Bedeutung" bleibt davon unberuehrt.
-- Nicht jede Vokabel bekommt diese Karte: nur ein Nomen mit genau einem Artikel (Regel in
-- frontend/src/features/flashcards/study/games/article-game.ts). Die App legt die Karten selbst an
-- (data/article-cards.ts), auch fuer schon vorhandene Nomen; die Karten-ID ist aus der Notiz-ID abgeleitet,
-- damit zwei Geraete dieselbe Karte erzeugen (unique (note_id, template_ord)).
-- Dieselben Werte legt die App lokal an: frontend/src/features/flashcards/db/system-note-types.ts,
-- lokale Migration 13 (ein Test vergleicht die Vorlage mit dieser Datei).
-- Rollout: erst diese Migration, dann das App-Update. Eine alte App-Version legt nach dem Abgleich beim
-- Anlegen einer Vokabel fuer jede Vorlage eine Karte an, also auch eine Artikel-Karte fuer Nicht-Nomen;
-- darum alle Geraete zeitnah aktualisieren.
-- Rueckgaengig: Vorlage ...307 und alle Karten mit template_ord = 2 der Vokabel-Notizen mit
-- deleted_at = now(), updated_at = now() markieren.

insert into public.card_templates (id, organization_id, note_type_id, ord, name, front_template, back_template) values
  ('00000000-0000-4000-8000-000000000307', null, '00000000-0000-4000-8000-000000000103', 2, 'Artikel', '{{word}}', '{{article}} {{word}}');
