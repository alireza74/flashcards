# 23 - Tageslektionen, Lektion loeschen, Tabellen und Kaesten

Vier Bausteine vom 03.12.2026:

1. dritte Lektionsspur **Tageslektionen** (Lernjournal aus den Claude-Sitzungen),
2. **Lektion loeschen** und **Bereich loeschen nimmt seine Lektionen mit**,
3. **Tabellen** im Text,
4. **Kaesten**: Typische Falle, Wichtig, Pruefungsrelevant und aufklappbare Loesung.

## Dateien

| Datei | Aufgabe |
|---|---|
| `backend/supabase/migrations/20261203150000_lessons_daily_track.sql` | Server: Spur `daily` erlaubt |
| `backend/supabase/tests/database/11_lessons.test.sql` | pgTAP: `daily` erlaubt, unbekannte Spur abgelehnt |
| `frontend/src/features/flashcards/db/schema.ts` | lokale Migration 4: Tabelle `lessons` neu mit `daily` |
| `frontend/src/features/flashcards/db/transactions.ts` | Migrationen, die Fremdschluessel ausschalten muessen |
| `frontend/src/features/flashcards/send/lesson-file.ts` | Nummer `D20261203` lesen, Spur `daily`, Stufe entfaellt |
| `frontend/scripts/send-cards.ts` | Anzeige "Tageslektion", Hinweis bei fehlender Migration |
| `frontend/src/features/flashcards/data/lessons.ts` | `dailyLessons`, `dailyLessonDate`, `deleteLesson` |
| `frontend/src/features/flashcards/data/decks.ts` | `deleteDeckTree` loescht auch die Lektionen |
| `frontend/src/features/flashcards/screens/lessons-screen.tsx` | dritter Reiter "Tageslektionen" |
| `frontend/src/features/flashcards/screens/lesson-screen.tsx` | Datum statt Nummer, "Lektion loeschen" |
| `frontend/src/features/flashcards/study/rich-text.ts` | Tabellen und Kaesten lesen |
| `frontend/src/features/flashcards/components/rich-text.tsx` | Bloecke zeichnen, Kaesten mit Inhalt (rekursiv) |
| `frontend/src/features/flashcards/components/rich-text-blocks.tsx` | `TableView`, `CalloutBox`, `SolutionBox` |
| `frontend/src/shared/ui/theme.ts` | Farben `infoText`, `warning`, `warningSurface`, `accent`, `accentSurface` |

## 1. Tageslektionen

**Wozu.** Was in einer Claude-Sitzung wichtig war, landet abends als kurze Lektion (hoechstens 5 Punkte,
hoechstens 8 Karten) auf dem Handy. Die Skills `merken` (sammeln) und `tageslektion` (Lektion bauen) liegen
unter `~/.claude/skills/` und gelten in allen Projekten.

**Datei.** Wie eine Lehrplan-Lektion, nur mit anderer Nummer:

```
---
bereich: Tageslektionen
lektion: D20261203 Heute gelernt
nummer: D20261203
datum: 2026-12-03
---
Lektionstext ...

## Karte
Bereich: Claude Code > Skills
Frage: ...
Antwort: ...
```

- `nummer`: `D` + Datum `JJJJMMTT`; ein unmoegliches Datum (z. B. `D20260231`) meldet der Parser.
- `stufe` entfaellt (gespeichert wird 1); wird sie trotzdem angegeben, muss sie 1 bis 3 sein.
- `position` = die Datumszahl, damit die Liste nach Datum sortiert.
- Die Lektion liegt im Bereich aus dem Kopf (`Tageslektionen`). Jede Karte kann mit `Bereich:` in ihrem
  Thema liegen - die Notiz bekommt trotzdem die `lesson_id`, die Lektion schaltet sie frei.

**Server.** Die Spalte `track` hatte die Pruefung `track in ('process', 'technical')`. Die Migration ersetzt
die Pruefung `lessons_track_check` durch eine mit `daily`.

**Handy (Migration 4).** SQLite kann eine CHECK-Bedingung nicht aendern. Das offizielle Verfahren aus der
SQLite-Doku (ALTER TABLE, "12 Schritte"): neue Tabelle `lessons_new` anlegen, Daten kopieren, `lessons`
loeschen, `lessons_new` in `lessons` umbenennen, Index neu. Das geht nur mit **ausgeschalteten
Fremdschluesseln** - sonst wuerde das Loeschen von `lessons` an den Verweisen `notes.lesson_id` scheitern.
`PRAGMA foreign_keys` wirkt nicht innerhalb einer Transaktion, deshalb schaltet `migrate()` sie fuer
Migrationen aus `MIGRATIONS_WITHOUT_FOREIGN_KEYS` **vor** der Transaktion aus, prueft am Ende mit
`PRAGMA foreign_key_check` und schaltet sie danach wieder ein (auch bei einem Fehler).
`notes.lesson_id` verweist ueber den Namen `lessons` und zeigt danach auf die neue Tabelle - der Test
in `db/schema.test.ts` prueft genau das (Daten bleiben, Verweis wird weiter geprueft, `daily` erlaubt).

**Liste.** Dritter Reiter "Tageslektionen": keine Stufen, neueste zuerst, Datum (03.12.2026) statt Nummer.

## 2. Loeschen

**Lektion loeschen** (unten auf der Lektion, zweimal tippen wie beim Loeschen einer Karte):
`deleteLesson` setzt den Loeschmarker auf die Lektion, auf alle Notizen mit dieser `lesson_id` - in jedem
Bereich - und auf deren Karten. Der Lernverlauf (`review_logs`) bleibt, wie beim Loeschen einer Notiz.
Alles geht wie jede Aenderung ueber die Warteschlange zum Server und auf die anderen Geraete.

**Bereich loeschen** (`deleteDeckTree`): ruft zuerst `deleteLesson` fuer jede Lektion des Bereichs und seiner
Unterbereiche auf (auch deren Karten in anderen Bereichen), danach wie bisher Karten, Notizen, Bereiche.
Vorher blieben die Lektionen eines geloeschten Bereichs leer in der Liste stehen.

**Erneut senden.** `cards:send` liest vorhandene Lektionen und Karten nur ohne Loeschmarker. Wird eine
geloeschte Lektion wieder gesendet, legt das Skript sie **neu** an (ungelesen) und alle ihre Karten neu
(ohne Lernstand). Geloeschtes kommt also nicht zurueck, es entsteht frisch. Das ist so gewollt.

## 3. Tabellen

```
| Knoten | Tabellentyp | Anzahl |
|:---|:---:|---:|
| ROOT | `/SCMTMS/T_TOR_ROOT_K` | 1 |
```

- Erkannt wird eine Tabelle an Kopfzeile **plus** Trennzeile mit gleich vielen Spalten. Ohne Trennzeile ist
  es normaler Text (so wird `a | b` in einem Satz nicht zur Tabelle).
- Ausrichtung aus der Trennzeile: `:---` links, `:---:` mittig, `---:` rechts.
- `\|` ist ein Strich im Zelltext. Fehlende Zellen bleiben leer, ueberzaehlige fallen weg.
- Zeichnen (`TableView`): seitlich scrollbar. Jede Spalte bekommt eine feste Breite aus ihrem laengsten Text
  (80 bis 240 Punkte), damit alle Zeilen untereinander stehen; der Text bricht in der Zelle um.

## 4. Kaesten

```
:::pitfall iv_fill_data vergessen
Dann kommen nur die Keys zurueck.
:::
```

| Art | Anzeige |
|---|---|
| `pitfall` | "Typische Falle", gelb-brauner Rand |
| `important` | "Wichtig", blauer Rand |
| `exam` | "Pruefungsrelevant", violetter Rand |
| `solution` | zugeklappt, "Loesung anzeigen" / "Loesung ausblenden" |

- Der Inhalt wird mit denselben Regeln gelesen (Codebloecke, Listen, Tabellen, Diagramme, weitere Kaesten).
- Das schliessende `:::` wird gesucht, ohne Zeilen in Codebloecken mitzuzaehlen; verschachtelte Kaesten
  zaehlen mit. Fehlt es, bleibt alles normaler Text.
- Im Kasten gilt die Karten-Regel "nach `---` klein und grau" nicht.
- Farben: Schrift auf der Kastenflaeche mit Kontrast mindestens 4.5:1 (hell und dunkel nachgerechnet).
- Alte App-Versionen zeigen die `:::`-Zeilen als normalen Text - lesbar, nur ohne Kasten.

## Ausliefern

1. Server-Migration: im Ordner `backend` `npx supabase db push --remote`.
2. Danach App-Update (EAS Update). Die lokale Migration 4 laeuft beim ersten Start der neuen Version.
3. Ohne Server-Migration bricht `cards:send` bei einer Tageslektion mit einem Hinweis auf die Migration ab;
   Lehrplan-Lektionen gehen weiter.

## Offen

- pgTAP-Tests sind geschrieben, aber nicht gelaufen (Docker aus).
- Am Handy noch nicht angesehen: Tabellen, Kaesten, Reiter Tageslektionen, Loeschen.
