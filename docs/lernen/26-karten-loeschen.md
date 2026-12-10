# 26 - Karten in der Cloud loeschen: `cards:delete` (04.12.2026)

## Wozu

Gesendete Karten ohne Lektion wieder entfernen, z. B. alte Dateien, die ohne `nummer:` gesendet wurden
(dann legt `cards:send` keine Lektion an und die Karten sind nie gesperrt). Die App kann nur einzelne Karten
loeschen.

## Aufruf (im Ordner `frontend`)

```
npm run cards:delete -- ../lektionen/gesendet/datei.md ... --dry-run
npm run cards:delete -- ../lektionen/gesendet/datei.md ...
npm run cards:delete -- ../wortschatz/loeschen --dry-run
```

- Dateien oder Ordner muessen genannt werden (Ordner = alle `.md` darin); es gibt keinen Standardordner.
- `--dry-run` zeigt nur, was geloescht wuerde. Ohne `--dry-run` fragt das Skript vor dem Loeschen (j/n),
  ausser mit `--yes`.
- `--env .env.local` zielt auf das lokale Supabase (Standard `.env.cloud`).
- Anmeldung wie bei `cards:send` (gleiche gespeicherte Sitzung, `scripts/cloud-client.ts`).

## Was es loescht

- Notizen, deren Frage (Vergleichsschluessel wie beim Senden) in den Dateien steht, die KEINER Lektion
  gehoeren, und ihre Karten.
- Karten einer Lektion bleiben immer (Ausgabe "Bleiben (gehoeren zu einer Lektion)").
- Vokabeldateien (`art: vokabel`, ab 10.12.2026): gesucht werden Notizen derselben Sprache (`lang`, Standard
  `de`), Schluessel wie bei `words:send` (Wort ohne Artikel). Notizen im Buch "Anki-Altbestand" bleiben
  (das Buch wird spaeter als Ganzes geloescht). Fachkarten-Dateien: wie bisher nur Notizen ohne Sprache.
- Die Ausgabe listet auch die Woerter/Fragen, die nicht (mehr) in der Cloud sind.
- Loeschen = `deleted_at` setzen, wie in der App. Handy und Browser uebernehmen es beim naechsten Abgleich.
  Der Lernverlauf (`review_logs`) bleibt.
- Wirkt nur im eigenen Konto, sofort fuer den naechsten Abgleich. Rueckgaengig nur in der Datenbank
  (`deleted_at` wieder auf null bei Notizen und Karten); dafuer gibt es keinen Befehl.

## Danach

Geloeschte Notizen zaehlen beim Senden nicht mehr als Duplikat. Lektionen, deren Fragen vorher als Duplikat
uebersprungen wurden, erneut senden - dann kommen die fehlenden Karten mit Lektion dazu.

## Code

- `scripts/delete-cards.ts` (Ablauf), `scripts/cloud-client.ts` (Anmeldung, aus `send-cards.ts` ausgelagert)
- `src/features/flashcards/send/delete-plan.ts` (Auswahl, testbar), Test `delete-plan.test.ts`
- `loadDecks` (in `cloud-client.ts`) und `oldAnkiBookIds` (in `lesson-file.ts`) teilen sich
  `cards:send` und `cards:delete`.
