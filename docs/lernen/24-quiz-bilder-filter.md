# 24 - Quiz, Bilder, Bereichsfilter und Pruefbefehl

Vier Bausteine fuer Lektionen. Quiz, Filter und Pruefbefehl brauchen keine Datenbankaenderung; Bilder brauchen
einen neuen Speicher-Bucket (Server-Migration).

## 1. Quiz im Lektionstext

**Schreibweise** (Lektionsdatei):

```
:::quiz
Frage: ...
- [ ] falsche Antwort
- [x] richtige Antwort
Erklaerung: optional
:::
```

**Lesen** - `src/features/flashcards/study/quiz.ts`, Funktion `parseQuiz`:
- liest die Zeilen zwischen `:::quiz` und `:::`: `Frage:`, die Antworten `- [ ]` / `- [x]`, `Erklaerung:`
  (auch `Erklärung:`). Zeilen ohne Kennung haengen am vorherigen Teil (mehrzeilige Frage).
- Regeln: 2 bis 6 Antworten, genau eine richtige, keine leere. Verstoesse kommen als Text in `problems`.

**Einbau in den Textleser** - `study/rich-text.ts`:
- neuer Block `{ type: 'quiz', id, quiz }`. Ein fehlerhafter Quizblock wird normaler Text - die App stuerzt
  nicht ab, und alte App-Versionen zeigen den Block ebenfalls als Text.
- `id` ist die laufende Nummer im ganzen Text, auch im Kasten (`:::important` usw.). `countQuizzes` zaehlt
  so, wie die Anzeige nummeriert - damit passen Zaehler und Knoepfe zusammen.
- `findQuizProblems` meldet Fehler mit Zeilennummer (fuer `cards:check`), Codebloecke werden uebersprungen.

**Anzeige** - `components/quiz-view.tsx`: je Antwort ein Knopf (mindestens 44 Punkte hoch). Nach dem Tippen:
richtige Antwort gruen mit Haken, falsche Wahl rot mit Kreuz, dazu "Richtig"/"Falsch", die Erklaerung und
"Nochmal". Farbe ist nie das einzige Zeichen (Haken/Kreuz und Text). Neue Farben `success`/`successSurface`
in `shared/ui/theme.ts`, Kontrast hell 4,96:1, dunkel 7,9:1.

**Sperre** - `screens/lesson-screen.tsx`: die Lektion merkt sich in einem `Set`, welche Quizfragen schon
beantwortet sind (`onQuizAnswered(id)` bei der ersten Antwort). Solange nicht alle beantwortet sind, ist
"Gelesen" grau und darueber steht "Erst das Quiz beantworten (1 von 3)". Nur im Speicher: Wer den
Bildschirm verlaesst, beantwortet beim naechsten Mal neu. Gelesene Lektionen: keine Sperre.

## 2. Bilder

**Schreibweise**: eigene Zeile `![Bildunterschrift](bilder/name.png)`, relativ zur Lektionsdatei. Nur eigene
Screenshots, png/jpg/webp, hoechstens 2 MB. Regeln in `study/lesson-images.ts` (`localImageProblem`).

**Senden** - `scripts/send-cards.ts`:
1. `scripts/lesson-images-node.ts` prueft jede Datei (vorhanden, Groesse) und rechnet den SHA-256 des Inhalts.
2. Ziel im Speicher: `lesson-images/<Organisation>/<sha256>.<typ>` - gleicher Inhalt = gleicher Name. Darum
   ist ein Bild nie doppelt gespeichert, und eine Kopie auf dem Handy veraltet nie.
3. `send/lesson-image-plan.ts` (`applyImageSources`) schreibt im Text das Ziel auf `storage:lesson-images/...`
   um - *vor* der Planung, damit die Duplikatpruefung den endgueltigen Text vergleicht.
4. Nach der Bestaetigung: Hochladen (`upsert: false`; "gibt es schon" ist kein Fehler), dann die Karten.

**Server** - Migration `backend/supabase/migrations/20261203170000_lesson_images.sql`:
- privater Bucket `lesson-images` (2 MB, nur png/jpeg/webp).
- Lesen: Mitglieder der Organisation (erster Ordner im Pfad = eigene Organisation).
- Hochladen: nur mit Recht `cards.write`, Name muss dem Muster entsprechen.
- Kein Aendern, kein Loeschen (fehlende Regel = verboten).
- Test `backend/supabase/tests/database/12_lesson_images.test.sql` (pgTAP).

**App** - `components/lesson-image.tsx`:
- holt mit der Anmeldung eine kurzlebige signierte Adresse (`createSignedUrl`, 5 Minuten), laedt das Bild
  nach `Dokumente/lesson-images/<sha256>.<typ>` (expo-file-system) und zeigt danach immer diese Datei -
  auch offline. Gleiches Bild mehrfach: nur ein Download (`loading`-Map).
- Fehler (z. B. offline beim ersten Mal): Hinweis, Antippen = neuer Versuch.

**Vollbild-Zoom**: Antippen oeffnet ein `Modal` (keine neue Seite) - die Lektion bleibt darunter stehen,
also auch ihre Scrollposition. Schliessen-Knopf oder Zurueck-Taste (`onRequestClose`). Gesten mit
`react-native-gesture-handler` (v3: `usePinchGesture`, `usePanGesture`, `useTapGesture`,
`useSimultaneousGestures`) und `react-native-reanimated`: zwei Finger = Zoom 1- bis 5-fach, ein Finger =
verschieben (nur vergroessert, nicht ueber den Rand hinaus), Doppeltipp = 2,5-fach / zurueck. Im Modal braucht
Android einen eigenen `GestureHandlerRootView`. Beide Bibliotheken sind schon in der APK - darum reicht ein
OTA-Update, kein neuer Build.

## 3. Tageslektionen nach Bereich filtern

`data/lessons.ts`:
- `dailyLessonAreas(db)`: rekursive Abfrage (CTE) von jedem Stapel hoch zu seinem obersten Stapel; ergibt je
  Tageslektion die Namen der obersten Stapel ihrer (nicht geloeschten) Karten, z. B. `SAP GTT`, `SAP TM`.
- `areaNames` (alle Bereiche, sortiert), `filterByArea` (Liste fuer einen Bereich).

`screens/lessons-screen.tsx`: Reihe mit Auswahlchips "Alle" + Bereiche ueber der Liste "Tageslektionen",
nur wenn es mehr als einen Bereich gibt. Verschwindet der gewaehlte Bereich, gilt wieder "Alle".

## 4. Pruefbefehl `npm run cards:check`

`scripts/check-cards.ts`: liest die Dateien mit demselben Leser wie `cards:send`, aber ohne Anmeldung und
ohne Netz. Gibt je Datei Lektion, Nummer/Spur, Quizfragen, Karten, Bilder (Groesse, Typ) und Probleme aus;
Rueckgabewert 1, wenn eine Datei ein Problem hat. Der Skill `tageslektion` nutzt ihn in Schritt 6.

## Reihenfolge

1. `npx supabase db push --remote` (Migration `20261203170000_lesson_images.sql`) - nur noetig vor dem
   ersten Senden einer Lektion **mit Bildern**.
2. App-Update (OTA), dann senden.
