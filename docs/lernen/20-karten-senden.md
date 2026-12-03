# 20 - Karten vom PC senden

Ziel: Nach einer Lektion Karten in die App bringen, ohne das Handy anzufassen.

## Ablauf

1. Am Ende der Lektion den Prompt aus `docs/fachkarten-prompt.md` in die Sitzung geben.
2. Die Datei landet in `lektionen/` (Claude Code legt sie selbst an; im Chat selbst speichern).
3. Im Ordner `frontend`: `npm run cards:send`.
4. Das Skript zeigt den Plan, fragt "senden? (j/n)", schreibt in die Cloud und verschiebt die Datei nach
   `lektionen/gesendet/`.
5. Das Handy holt die Karten beim naechsten Oeffnen der App (Abgleich).

## Bausteine

| Teil | Datei | Aufgabe |
|---|---|---|
| Leser | `src/features/flashcards/send/lesson-file.ts` `parseLessonFile` | Kopf + Karten lesen, Pflichtfelder pruefen |
| Plan | dieselbe Datei, `planSend` | Bereiche nach Pfad finden/anlegen, Duplikate ueberspringen |
| Vergleich | `data/dedupe-key.ts` | derselbe Duplikat-Schluessel wie in der App |
| Skript | `frontend/scripts/send-cards.ts` | Anmelden, Server lesen, Plan zeigen, schreiben |
| Lektion | dieselben Dateien | Lektionstext + `nummer`/`stufe` -> Lektion anlegen oder aktualisieren (siehe 21-lektionen.md) |
| Ziel | `frontend/.env.cloud` (nicht im Git) | URL + Publishable Key der Cloud, wie in der App |

Leser und Plan sind reine Logik ohne Datenbank - deshalb mit Jest getestet (`send/lesson-file.test.ts`).

## Wichtige Entscheidungen

- **Kein geheimer Schluessel.** Das Skript meldet sich wie die App mit dem normalen Konto an. Die
  Datenbankregeln (RLS) gelten: nur eigene Organisation, Rechte `decks.manage` und `cards.write`.
- **Passwort nie gespeichert.** Gespeichert wird nur die Sitzung (Token) in `~/.karteikarten/`.
  `npm run cards:send -- --logout` loescht sie.
- **Erst pruefen, dann senden.** Hat eine Datei einen Fehler (Frage/Antwort/Bereich/Lektion fehlt), wird
  gar nichts gesendet.
- **Duplikate:** gleiche Frage (Vergleichsschluessel, ohne Gross/Klein und Formatzeichen) bei Notizen ohne
  Sprache -> uebersprungen. Doppelt senden schadet also nicht.
- **Bereiche:** `SAP TM > Technik > BOPF` - jede Stufe wird nach Namen (ohne Gross/Klein) unter dem
  Elternbereich gesucht und nur angelegt, wenn sie fehlt.
- **Kennzeichen:** jede Notiz bekommt den Tag `lektion::<Lektion>`, die Quelle steht auch in `notes.source`.
- **Reihenfolge beim Schreiben:** Bereiche -> Lektionen -> Notizen -> Karten (Fremdschluessel).
- **Das Handy:** neue Zeilen bekommen auf dem Server `server_updated_at`; der normale Abgleich holt sie.

## Optionen

| Aufruf | Wirkung |
|---|---|
| `npm run cards:send` | alle `.md` aus `lektionen/`, danach nach `lektionen/gesendet/` |
| `npm run cards:send -- datei.md` | nur diese Datei, wird nicht verschoben |
| `--dry-run` | nur zeigen, nichts schreiben |
| `--env .env.local` | an das lokale Supabase statt an die Cloud |
| `--yes` | ohne Rueckfrage |
| `--logout` | gespeicherte Anmeldung loeschen |

Voraussetzung: Die Migration `20261203090000_knowledge_note_type.sql` ist auf dem Ziel-Server. Sonst
bricht das Skript mit einem Hinweis ab.
