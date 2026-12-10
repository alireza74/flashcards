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

## Vokabeldateien (Wortschatz, ab 08.12.2026)

Ordner `wortschatz/` neben `lektionen/`, senden mit `npm run words:send` (gleiches Skript, `--inbox wortschatz`).
Eine Datei je Abschnitt. Neues Format (ab 10.12.2026, eine Zeile je Feld des Notiztyps Vokabel):

```
---
bereich: Deutsch > Wortschatz B2-C2 > Wirtschaft > Bankwesen
art: vokabel
sprache: de          (optional, Standard de)
---
## Karte
Artikel: die         (der, die, das; mehrere mit / : der/das; nur Nomen)
Wort: Filiale        (ohne Artikel und ohne "sich")
Wortart: Nomen       (Nomen, Verb, Adjektiv, Adverb, Präposition, Konjunktion, Wendung; darf leer sein)
Plural: Filialen     (ohne Artikel, oder "kein Plural" / "nur Plural")
Formen:              (Verb: blies, hat geblasen; Nomen: des Kollegen; Adjektiv: besser, am besten)
Rektion:             (sich, + Akk, sich über + Akk)
Stil:                (z. B. umgangssprachlich, gehoben)
Synonyme:
Merkhilfe:
Niveau: B2
Schlagwörter: Sport  (optional, mit Komma getrennt)
Bedeutung:           (1 bis 3 Zeilen)
- شعبه (بانک) *Die Bank hat ihre Filiale im Dorf geschlossen.*
- [auf dem Schlauch stehen] چیزی را نفهمیدن *Ich stehe gerade auf dem Schlauch.*
Beispiel:            (optional, meist leer)
```

- Bedeutungszeile: `- [Zusatz] Uebersetzung *Beispiel*`; Zusatz (Wendung, Zusammenhang, eigener Plural) und
  Beispiel sind optional.
- Leere Felder duerfen fehlen. Eine Karte gilt als neues Format, sobald sie eine der Zeilen Artikel, Wortart,
  Plural, Formen, Rektion, Stil, Synonyme, Merkhilfe hat (der Umwandler schreibt immer "Wortart:").
- Altes Format (wird weiter gelesen, landet im Feld "Bedeutung (alt)"):
  `Wort: die Bank` und je Bedeutung `- die Bank, die Banken: Geldinstitut *Beispielsatz*`.
- Umwandeln alt -> neu: `npm run words:convert-files` (Probelauf: Zahlen, Liste
  `wortschatz/quelle/umwandlung-liste.md`), dann `npm run words:convert-files -- --write`. Liest `wortschatz/`
  und `wortschatz/gesendet/` (nicht `loeschen/`); nicht ablesbare Wortart bleibt leer, unklare Karten werden
  verlustfrei umgewandelt (nicht zuordenbarer Text im Zusatz) und stehen in der Liste. Regeln:
  `frontend/src/features/flashcards/study/vocabulary-convert.ts`. Rueckgaengig: `git checkout -- wortschatz`.
- Vokabeln in der Cloud umwandeln (gleiche Regeln): erst Handy und Browser einmal abgleichen, dann
  `npm run words:convert` (Probelauf: Zahlen, Liste `wortschatz/quelle/cloud-umwandlung-liste.md`), dann
  `npm run words:convert -- --write`. Nur Sprache de ausserhalb von "Anki-Altbestand"; Notizen mit Artikel,
  Wortart oder Uebersetzung 1 bleiben; "Bedeutung (alt)", Beispielsatz und Duplikat-Schluessel bleiben. Vorher
  Sicherung der alten Felder unter `~/.karteikarten/sicherung/`; zurueck mit
  `npm run words:convert -- --restore <Sicherung>` (nur Notizen, die seitdem nicht geaendert wurden).

- Notiztyp Vokabel (Felder siehe oben; altes Format: Wort/Bedeutung (alt)/Beispielsatz), `notes.level`,
  `notes.lang`, Schlagwoerter als Tags.
- Nur eine Karte je Notiz (Vorlage 0: Wort vorne), keine Rueckrichtung.
- Duplikat: gleiches Wort (ohne Artikel, mit "sich" wie im alten Format) unter Notizen derselben Sprache; das
  Buch "Anki-Altbestand" zaehlt nicht mit, weil seine Woerter neu geschrieben werden.
- Kein Lektionstext; `lektion` im Kopf entfaellt (Name = Abschnitt).
- `npm run words:export` schreibt die Notizen des Anki-Altbestands nach `wortschatz/quelle/altbestand.tsv`
  (nur lesen, Ausgangsliste).

Voraussetzung: Die Migration `20261203090000_knowledge_note_type.sql` ist auf dem Ziel-Server. Sonst
bricht das Skript mit einem Hinweis ab.
Karten im neuen Vokabelformat brauchen zusaetzlich `20261210100000_vocabulary_fields.sql` und
`20261210110000_vocabulary_extra_fields.sql` auf dem Server und zur Anzeige eine App ab Baustein 2 (Vokabel aus Feldern).
