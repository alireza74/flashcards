# 25 - Lernmodus je Fachgebiet (04.12.2026)

> Ueberholt seit 08.12.2026 (Bibliothek, Baustein 2): Das Fachgebiet (`decks.subject`) gibt es nicht mehr.
> Der Lernmodus waehlt jetzt ein Regal (`data/shelf-mode.ts`, Regale = `decks.tier = 'shelf'`).

## Was es macht

Auf der Startseite steht oben "Lernmodus" mit den Knoepfen "Alle" und je einem Knopf pro Fachgebiet
(z. B. "Deutsch", "SAP TM"). Mit einem Fachgebiet zeigt die Startseite nur dessen Bereiche; Ring, grosse
Zahl, "neu heute", die Zahl im Eintrag "Lektionen" und der Knopf "Lernen" gelten nur fuer diese Bereiche.
"Alle" ist das fruehere Verhalten.

Die Knoepfe erscheinen erst, wenn mindestens ein Bereich ein Fachgebiet hat.

## Fachgebiet einstellen

Bereich oeffnen (oberster Stapel), Menue "..." > "Fachgebiet". Freitext (bis 50 Zeichen) oder ein
vorhandenes Fachgebiet antippen. Leer speichern entfernt das Fachgebiet. Unterdecks haben kein eigenes
Fachgebiet, sie gehoeren zu dem ihres Bereichs. Mehrere Bereiche mit gleichem Fachgebiet (z. B. "Woerter"
und "Redewendungen" mit "Deutsch") bilden zusammen einen Modus.

Ein neu angelegter Bereich hat kein Fachgebiet und erscheint deshalb nur unter "Alle", bis man es setzt.

## Wo was gespeichert ist

| Was | Wo | Abgleich |
|---|---|---|
| Fachgebiet eines Bereichs | `decks.subject` (Server-Migration `20261204090000_deck_subject.sql`, lokale Migration 5) | ja, wie alle Deck-Felder |
| Gewaehlter Modus | AsyncStorage `flashcards-study-mode` (`data/study-mode.ts`) | nein, je Geraet |

Ein gemerkter Modus, den kein Bereich mehr traegt, faellt auf "Alle" zurueck.

## Was sich nicht aendert

- Pensum- und Statistikseite zeigen weiter alles.
- Tageslimits gelten weiter je Deck (siehe 15-lernpensum.md). Der Modus waehlt nur, welche Decks in die
  Sitzung kommen (`/study?subject=<Fachgebiet>`).
- Die "Tag geschafft"-Vermerke fuer die Statistik rechnet die Startseite weiter ueber alle Bereiche.
- Die Lektionsliste selbst ist nicht gefiltert (sie hat ihren eigenen Bereichsfilter).

## Code

- `data/decks.ts`: `setDeckSubject`, `listSubjects`, `getSubjectDeckIds`
- `data/stats.ts`: `getTodayCounts(db, now, deckIds?)`; `data/lessons.ts`: `countUnreadLessons(db, deckIds?)`
- `screens/today-screen.tsx`, `screens/deck-screen.tsx`, `screens/study-screen.tsx` (Parameter `subject`)
- Tests: `data/study-mode.test.ts`

## Ausliefern (Reihenfolge wichtig)

Die App sendet die neue Spalte beim Abgleich mit. Darum zuerst die Migration in die Cloud, dann die App:

1. Im Ordner `backend`: `npx supabase db push --remote`
2. Web-App: im Ordner `frontend` `npm run build:web:cloud`, dann
   `npx wrangler pages deploy dist --project-name karteikarten`
3. Android-APK wie gewohnt neu bauen (lokale Migration 5 laeuft beim ersten Start).
