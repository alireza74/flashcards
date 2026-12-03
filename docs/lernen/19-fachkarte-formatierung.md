# 19 - Formatierte Karten und Fachkarte

Ziel: Karten fuer Fachwissen (z. B. SAP TM), nicht nur fuer Vokabeln - mit Code, Listen und einer Erklaerung.

## 1. Formatierung (study/rich-text.ts)

Karten bleiben Text. Ein paar Zeichen bekommen eine Bedeutung:

| Schreibweise | Ergebnis |
|---|---|
| `**Freight Unit**` | fett |
| `` `/SCMTMS/TOR` `` | Code im Satz (Festbreitenschrift) |
| Zeile ```` ``` ```` ... Zeile ```` ``` ```` | Codeblock: Zeilen und Einrueckung bleiben, seitlich scrollbar |
| `- Punkt` oder `1. Punkt` | Liste |
| `---` | Trennlinie; alles danach kleiner und grau (Nebeninfo) |
| `\*` `` \` `` | das Zeichen selbst, ohne Formatierung |

Bewusst nicht: `_kursiv_` - Unterstriche stehen in SAP-Namen wie `/SCMTMS/C_PLN_UI`.

So funktioniert es:
1. `parseRichText` zerlegt den Text zeilenweise in Bloecke (Absatz, Liste, Code, Trennlinie).
2. `parseInline` zerlegt eine Zeile in Stuecke (normal, fett, Code).
3. `components/rich-text.tsx` zeichnet die Bloecke. Kurzer reiner Text (bis 120 Zeichen, keine Liste/Code)
   bleibt gross und mittig wie bisher bei Vokabeln; alles andere ist linksbuendig in Lesegroesse.
4. `richTextToPlain` liefert den Text ohne Formatzeichen - fuer die Kartenliste, den Test-Rueckblick und
   den Duplikat-Vergleich (`**Haus**` und `Haus` gelten als dasselbe Wort).

## 2. Fachkarte (eingebauter Notiztyp "knowledge")

Felder: Frage, Antwort, Erklaerung, Quelle. Rueckseite (Vorlage):

```
{{answer}}

---

{{explanation}}

{{#source}}Quelle: {{source}}{{/source}}
```

- `{{#source}}...{{/source}}` ist ein Abschnitt wie bei Anki: erscheint nur, wenn das Feld gefuellt ist
  (neu in `study/render.ts`).
- Wegen `---` stehen Erklaerung und Quelle kleiner und grau unter der Antwort. Ist beides leer, faellt
  die Trennlinie weg.
- Anlegen in der App: in einem Bereich ohne Sprache "Kartentyp: Fachkarte" waehlen.
- Anki-Import: hat der Anki-Notiztyp ein Feld wie "Erklaerung"/"Extra"/"Notes", wird Fachkarte vorgeschlagen.

Wo der Typ angelegt wird (zwei Stellen, gleiche IDs):
- Server: `backend/supabase/migrations/20261203090000_knowledge_note_type.sql`
- Handy: `db/system-note-types.ts` + lokale Migration 2 in `db/schema.ts` (`INSERT OR IGNORE`)

**Reihenfolge beim Ausliefern:** erst die Migration in die Cloud, dann das App-Update. Sonst lehnt der
Server eine Fachkarte ab (die Notiz verweist auf einen Notiztyp, den er noch nicht kennt).

## 3. Anki-Import behaelt Formatierung (import/html-to-text.ts)

`<b>`/`<strong>` -> `**`, `<code>` -> `` ` ``, `<pre>` -> Codeblock, `<li>` -> `- `, `<hr>` -> `---`.
Der Inhalt von `<pre>` wird vorher herausgenommen, damit Leerzeichen und Zeilen darin erhalten bleiben.

## 4. Naechster Baustein: Karten vom PC senden (Machbarkeit geprueft 03.12.2026)

Geht ohne geheimen Schluessel und ohne fremden Dienst:
- Das Skript meldet sich wie die App mit dem normalen Konto an (Passwort einmal im Terminal).
- Die Datenbankregeln (RLS) erlauben angemeldeten Nutzern mit Recht `decks.manage`/`cards.write`, in der
  eigenen Organisation Bereiche, Notizen und Karten anzulegen - genau so sendet auch die App.
- Neue Zeilen bekommen auf dem Server `server_updated_at`; das Handy holt sie beim naechsten Abgleich.
- Unterbereiche (`SAP TM > Technik > BOPF`) = Decks mit `parent_id`; Lektion als Kennzeichen in `notes.tags`,
  Quelle zusaetzlich in `notes.source`.
