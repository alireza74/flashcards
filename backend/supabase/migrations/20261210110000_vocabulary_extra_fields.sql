-- Notiztyp "Vokabel": Felder Stil, Synonyme, Merkhilfe (10.12.2026). Wortebene, Freitext.
-- style: z. B. umgangssprachlich, gehoben, veraltet; synonyms: deutsche Synonyme; mnemonic: Merkhilfe.
-- Vorlagen bleiben unveraendert (die Vokabelkarte der App zeigt die Felder selbst).
-- Dieselben Werte legt die App lokal an: frontend/src/features/flashcards/db/system-note-types.ts,
-- lokale Migration 10 (ein Test vergleicht die Felder mit dieser Datei).
-- Reihenfolge: unabhaengig von der App-Version (nur neue Zeilen).
-- Rueckgaengig: die Felder (IDs ...226 bis ...228) mit deleted_at = now(), updated_at = now() markieren.

insert into public.note_type_fields (id, organization_id, note_type_id, ord, field_key, name) values
  ('00000000-0000-4000-8000-000000000226', null, '00000000-0000-4000-8000-000000000103', 17, 'style',    'Stil'),
  ('00000000-0000-4000-8000-000000000227', null, '00000000-0000-4000-8000-000000000103', 18, 'synonyms', 'Synonyme'),
  ('00000000-0000-4000-8000-000000000228', null, '00000000-0000-4000-8000-000000000103', 19, 'mnemonic', 'Merkhilfe');
