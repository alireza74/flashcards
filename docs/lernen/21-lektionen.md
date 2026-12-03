# 21 - Lektionen

Ziel: Eine Lektion aus dem Lehrplan (`docs/sap-tm-lehrplan.md`) in der App lesen. Erst danach kommen ihre
Karten in den Lernstapel. Je Lektion sieht man, wie weit ihre Karten schon gelernt sind.

## Ablauf

1. Lektionsdatei mit Lektionstext anlegen (Format: `docs/fachkarten-prompt.md`, Kopf mit `nummer:` und `stufe:`).
2. Im Ordner `frontend`: `npm run cards:send` - legt Lektion und Karten in der Cloud an.
3. Handy: beim naechsten Oeffnen holt der Abgleich beides. Auf "Heute" erscheint die Zeile "Lektionen".
4. Lektion oeffnen, lesen, "Gelesen, Karten freischalten" tippen.
5. Die Karten sind jetzt neue Karten (Tageslimit gilt). "Karten lernen" startet eine Sitzung nur mit ihnen.

## Bausteine

| Teil | Datei | Aufgabe |
|---|---|---|
| Server-Tabelle | `backend/supabase/migrations/20261203120000_lessons.sql` | `lessons` + `notes.lesson_id`, RLS, Abgleich-Trigger, Export |
| Server-Test | `backend/supabase/tests/database/11_lessons.test.sql` | Mandantentrennung, Rechte, Fremdschluessel, kein hartes Loeschen |
| Handy-Tabelle | `db/schema.ts` Migration 3 | `lessons` + Spalte `notes.lesson_id` |
| Abgleich | `db/schema.ts` `SYNCED_TABLES`, `sync/table-specs.ts` | `lessons` steht vor `notes` (Fremdschluessel) |
| Sperre | `study/lesson-lock.ts` | SQL-Bedingung "Karte ist freigeschaltet" |
| Lernstapel | `study/queue.ts` | Sperre in allen Abfragen; optional nur eine Lektion (`lessonId`) |
| Pensum | `data/pensum.ts` | wartende neue Karten ohne gesperrte |
| Daten | `data/lessons.ts` | Liste mit Fortschritt, eine Lektion, "gelesen" setzen |
| Bildschirme | `screens/lessons-screen.tsx`, `screens/lesson-screen.tsx` | Liste (Spuren, Stufen), Lesen |
| Text | `study/rich-text.ts`, `components/rich-text.tsx` | neu: Ueberschriften `#`/`##`/`###`, Links |
| Senden | `send/lesson-file.ts`, `scripts/send-cards.ts` | Lektionstext lesen, Lektion anlegen/aktualisieren |

## So funktioniert es

**Datenmodell.** Eine Lektion ist eine eigene Zeile: Nummer (`P001`), Spur (`process`/`technical`, aus dem
ersten Buchstaben der Nummer), Stufe 1-3, Titel, Text, Quellen, Position (Zahl aus der Nummer) und `read_at`.
Eine Notiz zeigt mit `lesson_id` auf ihre Lektion. Die Karten selbst wissen nichts von der Lektion.

**Sperre.** Gesperrt ist eine Karte, wenn ihre Notiz zu einer Lektion gehoert, die nicht geloescht ist und
`read_at` leer hat. In SQL (`study/lesson-lock.ts`):

```sql
c.note_id NOT IN (SELECT ln.id FROM notes ln JOIN lessons ll ON ll.id = ln.lesson_id
                  WHERE ll.read_at IS NULL AND ll.deleted_at IS NULL)
```

Die Unterabfrage rechnet SQLite einmal pro Abfrage aus (wenige gesperrte Notizen), nicht pro Karte.
Diese Bedingung steht in der Kartenauswahl der Lernsitzung (`loadStudyCards`). Weil "faellig" und "neu heute"
auf "Heute" und auf der Deckseite mit derselben Auswahl gezaehlt werden, zaehlen gesperrte Karten dort auch
nicht. Im Lernpensum fehlen sie bei "wartende neue Karten".
Bewusst **nicht** `cards.suspended`: "Gelesen" aendert dann genau eine Zeile (die Lektion) statt jeder Karte,
und `suspended` bleibt frei fuer "Karte aussetzen".

Die Kartei-Box (Neu/Lernen/Jung/Gefestigt) zaehlt gesperrte Karten weiter als "Neu" mit - sie zeigt den
Bestand, nicht das, was heute drankommt.

**Gelesen.** `markLessonRead` setzt `read_at` und speichert ueber `saveRow` - damit geht die Aenderung wie
jede andere in die Warteschlange und per Abgleich auf den Server und die anderen Geraete.

**Fortschritt** je Lektion (`listLessons`, eine Abfrage mit `GROUP BY`):

| Wert | Bedeutung |
|---|---|
| Karten | alle nicht geloeschten Karten der Lektion |
| gelernt | schon einmal wiederholt (`reps > 0`) |
| sicher | Wiederholung mit Abstand >= 21 Tage (wie "gefestigt" / Anki "mature") |

Der Balken: dunkel = sicher, hell = gelernt, Rest = offen.

**Lesebildschirm.** Der Text laeuft durch die vorhandene `RichText`-Komponente mit `variant="document"`:
immer Lesegroesse, und `---` ist nur eine Linie (bei Karten macht `---` den Rest klein und grau).
Links oeffnen den Browser (`Linking.openURL`), nur `http://` und `https://` werden Links.

**Senden.** Alles zwischen Kopf und der ersten `## Karte` (ausserhalb eines Codeblocks) ist der Lektionstext;
`#`-Ueberschriften darin beenden nichts. Gibt es Text, sind `nummer` und `stufe` Pflicht, sonst wird nichts
gesendet. Eine Lektion mit gleicher Nummer im selben Bereich wird aktualisiert (Text, Titel, Stufe, Quellen),
`read_at` bleibt. Schon vorhandene Karten werden wie bisher uebersprungen (sie bekommen keine `lesson_id`
nachtraeglich). Dateien ohne Lektionstext laufen wie bisher.

## Reihenfolge beim Ausliefern

1. Migration in die Cloud: im Ordner `backend` `npx supabase db push --remote`.
2. Danach App-Update (EAS Update). Eine alte App kennt die Sperre nicht: dort sind die Karten sofort im Lernstapel.

Ohne Migration bricht `cards:send` beim Lesen der Lektionen mit einem Hinweis ab.

## Offen

- Bilder im Lektionstext (spaeter, Ablage in Supabase Storage).
- "Gelesen" wieder zuruecknehmen gibt es nicht (Karten waeren dann teilweise schon gelernt).
- Der Testmodus waehlt auch Karten ungelesener Lektionen (aendert keine Termine).
