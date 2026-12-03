-- Eingebauter Notiztyp "Fachkarte" (Lernstoff wie SAP TM): Frage, Antwort, Erklaerung, Quelle.
-- Dieselben IDs und Texte legt die App lokal an (frontend/src/features/flashcards/db/system-note-types.ts,
-- lokale Migration 2). Muss auf dem Server sein, BEVOR eine App mit Fachkarten abgleicht
-- (notes.note_type_id verweist auf note_types).

insert into public.note_types (id, organization_id, key, name, kind) values
  ('00000000-0000-4000-8000-000000000104', null, 'knowledge', 'Fachkarte', 'standard');

insert into public.note_type_fields (id, organization_id, note_type_id, ord, field_key, name) values
  ('00000000-0000-4000-8000-000000000208', null, '00000000-0000-4000-8000-000000000104', 0, 'question',    'Frage'),
  ('00000000-0000-4000-8000-000000000209', null, '00000000-0000-4000-8000-000000000104', 1, 'answer',      'Antwort'),
  ('00000000-0000-4000-8000-000000000210', null, '00000000-0000-4000-8000-000000000104', 2, 'explanation', 'Erklaerung'),
  ('00000000-0000-4000-8000-000000000211', null, '00000000-0000-4000-8000-000000000104', 3, 'source',      'Quelle');

insert into public.card_templates (id, organization_id, note_type_id, ord, name, front_template, back_template) values
  ('00000000-0000-4000-8000-000000000306', null, '00000000-0000-4000-8000-000000000104', 0, 'Frage -> Antwort',
   '{{question}}', E'{{answer}}\n\n---\n\n{{explanation}}\n\n{{#source}}Quelle: {{source}}{{/source}}');

comment on table public.note_types is
  'Notiztypen. organization_id null = eingebaut (key basic, basic_reverse, vocabulary, knowledge).';
