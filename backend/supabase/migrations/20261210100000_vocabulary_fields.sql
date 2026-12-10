-- Notiztyp "Vokabel" mit eigenen Feldern (10.12.2026). Gleiche Notiztyp-ID: Karten und Lernstand bleiben.
-- Wortebene: article (der/die/das, mehrere mit "/"), word_class (Code: noun, verb, adjective, adverb,
-- preposition, conjunction, phrase), plural, forms, government (Rektion inkl. "sich").
-- Je Bedeutung 1-3: senseN_note (Zusatz/Wendung), senseN_translation, senseN_example.
-- word, meaning, example behalten ID und ord; meaning heisst jetzt "Bedeutung (alt)" (bis zur Umwandlung).
-- Dieselben Werte legt die App lokal an: frontend/src/features/flashcards/db/system-note-types.ts,
-- lokale Migration 9 (ein Test vergleicht die Vorlagen mit dieser Datei).
-- Reihenfolge: unabhaengig von der App-Version; muss VOR der Umwandlung der Notizen (words:convert) laufen.
-- Rueckgaengig: die neuen Felder (IDs ...212 bis ...225) mit deleted_at = now(), updated_at = now() markieren
-- und die Vorlagen/den Namen auf die alten Werte setzen (alte Werte stehen in 20261127161130_flashcards.sql).

insert into public.note_type_fields (id, organization_id, note_type_id, ord, field_key, name) values
  ('00000000-0000-4000-8000-000000000212', null, '00000000-0000-4000-8000-000000000103',  3, 'article',            'Artikel'),
  ('00000000-0000-4000-8000-000000000213', null, '00000000-0000-4000-8000-000000000103',  4, 'word_class',         'Wortart'),
  ('00000000-0000-4000-8000-000000000214', null, '00000000-0000-4000-8000-000000000103',  5, 'plural',             'Plural'),
  ('00000000-0000-4000-8000-000000000215', null, '00000000-0000-4000-8000-000000000103',  6, 'forms',              'Formen'),
  ('00000000-0000-4000-8000-000000000216', null, '00000000-0000-4000-8000-000000000103',  7, 'government',         'Rektion'),
  ('00000000-0000-4000-8000-000000000217', null, '00000000-0000-4000-8000-000000000103',  8, 'sense1_note',        'Bedeutung 1: Zusatz'),
  ('00000000-0000-4000-8000-000000000218', null, '00000000-0000-4000-8000-000000000103',  9, 'sense1_translation', 'Bedeutung 1: Uebersetzung'),
  ('00000000-0000-4000-8000-000000000219', null, '00000000-0000-4000-8000-000000000103', 10, 'sense1_example',     'Bedeutung 1: Beispiel'),
  ('00000000-0000-4000-8000-000000000220', null, '00000000-0000-4000-8000-000000000103', 11, 'sense2_note',        'Bedeutung 2: Zusatz'),
  ('00000000-0000-4000-8000-000000000221', null, '00000000-0000-4000-8000-000000000103', 12, 'sense2_translation', 'Bedeutung 2: Uebersetzung'),
  ('00000000-0000-4000-8000-000000000222', null, '00000000-0000-4000-8000-000000000103', 13, 'sense2_example',     'Bedeutung 2: Beispiel'),
  ('00000000-0000-4000-8000-000000000223', null, '00000000-0000-4000-8000-000000000103', 14, 'sense3_note',        'Bedeutung 3: Zusatz'),
  ('00000000-0000-4000-8000-000000000224', null, '00000000-0000-4000-8000-000000000103', 15, 'sense3_translation', 'Bedeutung 3: Uebersetzung'),
  ('00000000-0000-4000-8000-000000000225', null, '00000000-0000-4000-8000-000000000103', 16, 'sense3_example',     'Bedeutung 3: Beispiel');

update public.note_type_fields
   set name = 'Bedeutung (alt)', updated_at = now()
 where id = '00000000-0000-4000-8000-000000000206';

-- Vorwaerts: vorne Artikel + Wort und Rektion; hinten Plural/Formen, Bedeutungen 1-3, altes Feld nur ohne neue Uebersetzung.
update public.card_templates
   set front_template = E'{{article}} {{word}}\n{{government}}',
       back_template  = E'{{plural}}\n{{forms}}\n\n'
         || E'{{#sense1_note}}{{sense1_note}}\n{{/sense1_note}}{{sense1_translation}}\n{{sense1_example}}\n\n'
         || E'{{#sense2_note}}{{sense2_note}}\n{{/sense2_note}}{{sense2_translation}}\n{{sense2_example}}\n\n'
         || E'{{#sense3_note}}{{sense3_note}}\n{{/sense3_note}}{{sense3_translation}}\n{{sense3_example}}\n\n'
         || E'{{^sense1_translation}}{{meaning}}{{/sense1_translation}}\n\n{{example}}',
       updated_at = now()
 where id = '00000000-0000-4000-8000-000000000304';

-- Rueckwaerts: vorne die Uebersetzungen (sonst das alte Feld), hinten das Wort mit Angaben.
update public.card_templates
   set front_template = E'{{sense1_translation}}{{#sense2_translation}}\n{{sense2_translation}}{{/sense2_translation}}'
         || E'{{#sense3_translation}}\n{{sense3_translation}}{{/sense3_translation}}'
         || E'{{^sense1_translation}}{{meaning}}{{/sense1_translation}}',
       back_template  = E'{{article}} {{word}}{{#government}}\n{{government}}{{/government}}{{#plural}}\n{{plural}}{{/plural}}'
         || E'{{#forms}}\n{{forms}}{{/forms}}\n\n{{example}}',
       updated_at = now()
 where id = '00000000-0000-4000-8000-000000000305';
