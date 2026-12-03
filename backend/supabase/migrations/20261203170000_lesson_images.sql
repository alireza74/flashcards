-- Bilder fuer Lektionen und Karten: privater Storage-Bucket "lesson-images".
-- Objektpfad: <organization_id>/<sha256>.<png|jpg|webp> (Name = Inhalt -> gleiches Bild, gleiche Datei).
-- Hochladen macht cards:send (PC), lesen die App und der PC. Kein Ueberschreiben, kein Loeschen durch Nutzer:
-- ein Bild gehoert evtl. zu mehreren Lektionen. Erklaerung: docs/lernen/24-quiz-bilder-filter.md
--
-- Reihenfolge beim Ausliefern: erst diese Migration in die Cloud, dann Lektionen mit Bildern senden.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-images', 'lesson-images', false, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Lesen: Mitglieder der Organisation aus dem ersten Ordner des Pfads
create policy "members read lesson images" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'lesson-images'
    and (storage.foldername(name))[1] in (select id::text from private.my_organization_ids() as id)
  );

-- Hochladen: Recht cards.write in dieser Organisation; Dateiname muss SHA-256 + erlaubte Endung sein
create policy "insert lesson images with permission" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'lesson-images'
    and (storage.foldername(name))[1] in (select id::text from private.my_organization_ids() as id)
    and (select private.has_permission(((storage.foldername(name))[1])::uuid, 'cards.write'))
    and name ~ '^[0-9a-f-]{36}/[0-9a-f]{64}\.(png|jpg|webp)$'
  );

-- Keine update-/delete-Policy: Nutzer koennen Bilder weder ersetzen noch loeschen.
