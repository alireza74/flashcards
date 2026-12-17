---
bereich: SAP TM > Technik > UI
lektion: T076 FBI: Conversion- und Exit-Klassen
nummer: T076
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.2.4-5.2.5; U20 Mandant 510 gesehen
---

# Lernziel

Du weißt, wann FBI eine Conversion-Klasse ruft, welche Namensregeln ohne eigenen Code konvertieren und welche Exit-Interfaces und -Methoden du für eigene UI-Logik nutzt.

# Conversion-Klassen

Eine **Conversion-Klasse** setzt Daten in beide Richtungen um:

- BO-Schicht -> UI: technische Attribute in Klartext,
- UI -> BO-Schicht: Klartext in die technische Darstellung.

Sie läuft direkt **nach dem Lesen** der Daten und kurz **vor dem Senden** von Änderungen an den Puffer. Man gibt sie in der FBI-View-Definition an.

:::important Superklasse und Mapping-Tabelle
Conversion-Klassen erben immer von `/SCMTMS/CL_UI_CONVERSION`. Jede Redefinition definiert ihre eigene Mapping-Tabelle in der Methode `BUILD_MAP_TABLE`.
:::

## Fertige Regeln über Feldnamen

Die Superklasse bringt bidirektionale Regeln mit. Sie greifen allein über die Namen in der UI-Struktur:

| BO-Attribut | Feld in der UI-Struktur | Ergebnis |
|---|---|---|
| `FIELD` (TIMESTAMP) | `FIELD_D`, `FIELD_T`, `FIELD_TZ` | Datum, Zeit, Zeitzone |
| `FIELD` (TIMESTAMP) | `FIELD_TTT` | formatiertes Datum als String |
| `FIELD` (Code) | `FIELD_TXT` | lesbarer UI-Codewert |

Dazu kommt die **Alternative Key Conversion**: Sie setzt einen fremden Instanzschlüssel in die lesbare ID um. Dafür nutzt sie z. B. BO-Key, Knotenname und den Alternativschlüssel aus den Knoten-Metadaten.

# Exit-Klassen

Die generischen Feeder erledigen meist alles. Braucht ein Fall eine spezifischere Logik, gibt man in der FBI-View-Definition eine **Exit-Klasse** an. Exit-Klassen sind das **empfohlene Mittel**, die Standard-FBI-Verarbeitung für Kunden und Partner anzupassen. Sie erben von `/SCMTMS/CL_UI_VIEWEXIT_CMN`.

| Interface | Zweck | Pflicht? |
|---|---|---|
| `/BOFU/IF_FBI_VIEW_EXIT_INTF` | Core Interface ohne Methoden; damit FBI die Klasse instanziieren kann | ja |
| `/BOFU/IF_FBI_VIEW_EXITINTF_DEF` | einmalige Phasen Initialization und Get Definition | optional |
| `/BOFU/IF_FBI_VIEW_EXITINTF_RUN` | Benutzeraktionen, bei jedem Roundtrip | optional |

## Methoden des DEF-Interface

- `ADAPT_FIELDS`: Feldkatalog ändern
- `ADAPT_ACTIONS`: Action-Katalog ändern
- `ADAPT_DND_DEFINITION`: Drag-and-Drop-Definitionen ändern (im Guide falsch als `ADAPT_DND_DEFINITON` geschrieben)

## Methoden des RUN-Interface

| Methode | ändert |
|---|---|
| `ADAPT_CHANGE_LOG` | die Bildschirmänderungen, bevor sie zu BO-Modifikationen werden |
| `ADAPT_EVENT` | fängt jedes Event des FBI View ab; Action-Behandlung für eigene Event-IDs |
| `ADAPT_MESSAGES` | Nachrichten aus Modify und `DO_ACTION` |
| `ADAPT_DATA` | Daten, bevor sie an FPM gehen |
| `ADAPT_FIELD_PROPERTIES` | Feldeigenschaften des View |
| `ADAPT_ACTION_PROPERTIES` | Aktiv/Inaktiv der Actions |
| `ADAPT_SELECTION` | markierte Zeilen in Liste und Baum |

:::important In U20 gesehen
- `/SCMTMS/CL_UI_VIEWEXIT_CMN` implementiert `/BOFU/IF_FBI_VIEW_EXIT_INTF` und `/BOFU/IF_FBI_VIEW_EXITINTF_DEF`, nicht das RUN-Interface. Das RUN-Interface bindet die eigene Exit-Klasse also selbst ein.
- Das RUN-Interface hat in U20 zwei Methoden mehr als im Guide: `ADAPT_QUICKVIEW_KEY` und `ADAPT_NEEDS_CONFIRMATION`.
:::

:::pitfall ADAPT_DATA und Related Views
In `ADAPT_DATA` liegen die Daten im verketteten Format: alle Related Views der Kette plus Referenzfelder. Auf Komponenten der UI-Struktur greift man deshalb mit `ASSIGN COMPONENT` zu.
:::

# Kurz prüfen

:::quiz
Frage: Die UI-Struktur enthält `ETA_D`, `ETA_T` und `ETA_TZ`, der BO-Knoten das TIMESTAMP-Feld `ETA`. Was passiert?
- [ ] Nichts, man muss eine Regel in `BUILD_MAP_TABLE` anlegen.
- [x] Die Superklasse zerlegt `ETA` automatisch in Datum, Zeit und Zeitzone.
- [ ] Die Exit-Methode `ADAPT_DATA` muss die Felder füllen.
Erklärung: Die Datum-Zeit-Regel greift über die Namenskonvention `_D`, `_T`, `_TZ`.
:::

:::quiz
Frage: Wo implementiert man die Behandlung einer eigenen Event-ID, die im FBI View ergänzt wurde?
- [ ] `ADAPT_ACTIONS`
- [x] `ADAPT_EVENT`
- [ ] `BUILD_MAP_TABLE`
:::

## Karte
Frage: Wann ruft FBI eine Conversion-Klasse?
Antwort: Direkt nach dem Lesen der Daten (BO -> UI) und kurz vor dem Senden von Änderungen an den Puffer (UI -> BO).
Quelle: Enhancement Guide 5.2.4

## Karte
Frage: Von welcher Klasse erben Conversion-Klassen in SAP TM, und in welcher Methode definiert man die eigene Mapping-Tabelle?
Antwort: `/SCMTMS/CL_UI_CONVERSION`; Methode `BUILD_MAP_TABLE`.
Quelle: Enhancement Guide 5.2.4

## Karte
Frage: Welche Felder muss die UI-Struktur enthalten, damit ein TIMESTAMP-Attribut `FIELD` automatisch in Datum, Zeit und Zeitzone zerlegt wird?
Antwort: `FIELD_D`, `FIELD_T` und `FIELD_TZ`.
Quelle: Enhancement Guide 5.2.4

## Karte
Frage: Welches Feld in der UI-Struktur wandelt ein TIMESTAMP-Attribut `FIELD` automatisch in einen formatierten String um?
Antwort: `FIELD_TTT`
Quelle: Enhancement Guide 5.2.4

## Karte
Frage: Welches Feld in der UI-Struktur zeigt für ein Code-Attribut `FIELD` automatisch den lesbaren Codewert?
Antwort: `FIELD_TXT`
Quelle: Enhancement Guide 5.2.4

## Karte
Frage: Was macht die Alternative Key Conversion der FBI-Conversion-Klasse?
Antwort: Sie setzt einen fremden Instanzschlüssel in die lesbare fremde ID um, z. B. über BO-Key, Knotenname und Alternativschlüssel aus den Knoten-Metadaten.
Quelle: Enhancement Guide 5.2.4

## Karte
Frage: Was ist das empfohlene Mittel, die Standard-FBI-Verarbeitung für Kunden anzupassen, und von welcher Klasse erbt es?
Antwort: Die Exit-Klasse; sie erbt von `/SCMTMS/CL_UI_VIEWEXIT_CMN`.
Erklärung: Sie wird in der FBI-View-Definition angegeben.
Quelle: Enhancement Guide 5.2.5

## Karte
Frage: Warum implementiert eine Exit-Klasse das Interface `/BOFU/IF_FBI_VIEW_EXIT_INTF`, obwohl es keine Methoden hat?
Antwort: Damit FBI ein Objekt der Exit-Klasse instanziieren kann.
Quelle: Enhancement Guide 5.2.5

## Karte
Frage: Worin unterscheiden sich die Exit-Interfaces `/BOFU/IF_FBI_VIEW_EXITINTF_DEF` und `/BOFU/IF_FBI_VIEW_EXITINTF_RUN`?
Antwort:
- `_DEF`: einmalige Phasen Initialization und Get Definition
- `_RUN`: Benutzeraktionen bei jedem Roundtrip
Erklärung: Beide sind optional.
Quelle: Enhancement Guide 5.2.5

## Karte
Frage: Welche 3 Methoden hat das FBI-Exit-Interface `/BOFU/IF_FBI_VIEW_EXITINTF_DEF`?
Antwort:
- `ADAPT_FIELDS` (Feldkatalog)
- `ADAPT_ACTIONS` (Action-Katalog)
- `ADAPT_DND_DEFINITION` (Drag & Drop)
Quelle: Enhancement Guide 5.2.5

## Karte
Frage: In welcher Exit-Methode behandelt man eigene Event-IDs, die im FBI View ergänzt wurden?
Antwort: `ADAPT_EVENT` (Interface `/BOFU/IF_FBI_VIEW_EXITINTF_RUN`)
Quelle: Enhancement Guide 5.2.5

## Karte
Frage: Was ändert die FBI-Exit-Methode `ADAPT_CHANGE_LOG`?
Antwort: Die Liste der Bildschirmänderungen, bevor sie in BO-Modifikationen umgewandelt werden.
Quelle: Enhancement Guide 5.2.5

## Karte
Frage: Warum greift man in der FBI-Exit-Methode `ADAPT_DATA` mit `ASSIGN COMPONENT` auf die Felder zu?
Antwort: Weil die Daten im verketteten Format vorliegen: alle Related Views der Kette plus Referenzfelder.
Quelle: Enhancement Guide 5.2.5

## Karte
Frage: Mit welcher FBI-Exit-Methode ändert man, welche Actions eines View aktiv oder inaktiv sind?
Antwort: `ADAPT_ACTION_PROPERTIES`
Erklärung: Feldeigenschaften ändert `ADAPT_FIELD_PROPERTIES`.
Quelle: Enhancement Guide 5.2.5

## Karte
Frage: Welche FBI-Exit-Interfaces implementiert die TM-Superklasse `/SCMTMS/CL_UI_VIEWEXIT_CMN` in U20?
Antwort: `/BOFU/IF_FBI_VIEW_EXIT_INTF` und `/BOFU/IF_FBI_VIEW_EXITINTF_DEF`, nicht `/BOFU/IF_FBI_VIEW_EXITINTF_RUN`.
Quelle: U20 Mandant 510 gesehen (`SEOMETAREL`, 11.12.2026)
