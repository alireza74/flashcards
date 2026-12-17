---
bereich: SAP TM > Technik
lektion: T100 Abschlussprojekt: Anforderung -> Entwurf -> Umsetzung
nummer: T100
stufe: 3
quellen: Zusammenfassung aus T043-T099 (Enhancement Guide TM 9.x; U20 Mandant 510)
---

# Lernziel

Du gehst eine typische Erweiterungsanforderung von der Anforderung über den Entwurf bis zur Umsetzung durch und weißt für jeden Baustein, welche Technik und welche Lektion dahinterstehen. Neuer Stoff kommt nicht hinzu.

# Anforderung

Der Disponent möchte am Frachtauftrag einen **Ladehinweis** erfassen.

1. Der Hinweis wird gespeichert.
2. Ein Frachtauftrag eines bestimmten Typs darf ohne Hinweis nicht gesichert werden.
3. Der Hinweis steht auf der Frachtauftrags-Oberfläche und in der Liste des Transportation Cockpit.
4. Er erscheint auf dem Ausdruck.
5. Im Gantt-Diagramm soll man ihn als Spalte wählen können.

# Entwurf

| Nr. | Baustein | Technik | Lektion |
|---|---|---|---|
| 1 | Feld am TOR-Root | Append am Extension Include `/SCMTMS/INCL_EEW_TOR_ROOT` | T045 |
| 2 | Pflichtprüfung | Konsistenz-Validation im Enhancement Object | T044, T051 |
| 3a | FO-Oberfläche | Component Customizing, Form UIBB | T078 |
| 3b | Cockpit-Liste | UI-Struktur prüfen, Add Column | T079 |
| 4 | Ausdruck | Print Structure, Printing Class, Layout | T091 |
| 5 | Gantt | Feldliste; TOR-Extension-Field kommt automatisch | T098 |
| - | Auslieferung | Transport von Workbench-Objekten und UI-Customizing | T077, T087 |

:::important Warum diese Techniken
- Gespeichert werden muss -> **persistent**, nicht transient (T045/T046).
- "Darf nicht gesichert werden" -> **Konsistenz-Validation**, keine Action Validation: es geht um den Beleg, nicht um eine Action (T051, T049).
- Oberfläche zuerst **ohne Code** über Component Customizing; Code nur, wenn nötig (T077).
:::

# Umsetzung

```diagram
Append am Extension Include : /BOBF/CUST_UI, aktivieren
Enhancement Object : ZENH_TOR, Container für eigene Entitäten
Konsistenz-Validation : Klasse mit /BOBF/IF_FRW_VALIDATION, Request Nodes, Impact
FO-UI : UI-Struktur enthält Extension Include? dann Feld im Feldkatalog
Cockpit : Add Column, Zusatzfelder am Ende der Liste
Druck : IS_PRINTOUT erweitern, FILL_PRINTSTRUCTURE füllt
Gantt : Feld in die Feldliste
Transport : wd_analyze_config_comp für das UI-Customizing
```

:::pitfall Typische Lücken
- Die UI-Struktur enthält das Extension Include nicht: dann muss sie erweitert werden, sonst fehlt das Feld im Feldkatalog (T078).
- Der Druck zeigt nichts: Feld nur in der Print Structure, aber nicht in der Printing Class gefüllt (T091).
- Das UI-Customizing fehlt im Zielsystem: es wird über `wd_analyze_config_comp` (Goto Personalization, Transport) in einen Auftrag gebracht (T087).
:::

# Test

Ohne Konfigurationsmodus testen (T079): Frachtauftrag anlegen ohne Hinweis -> Sichern muss scheitern; mit Hinweis -> Feld auf FO-UI, im Cockpit, auf dem Ausdruck und im Gantt prüfen.

:::quiz
Frage: Die Anforderung lautet "ohne Ladehinweis darf der Frachtauftrag nicht gesichert werden". Welche Technik?
- [ ] Action Validation
- [x] Konsistenz-Validation
- [ ] Post-Action-Enhancement
:::

:::quiz
Frage: Der Ladehinweis ist ein Extension Field am TOR-Root. Was ist für das Gantt noch zu tun?
- [ ] JavaScript erweitern
- [x] das Feld in die Feldliste des Gantt-Layouts aufnehmen
- [ ] eine eigene Gantt-Struktur anlegen
:::

## Karte
Frage: In welcher Reihenfolge baut man ein Zusatzfeld am Frachtauftrag mit Pflichtprüfung, UI-Anzeige und Ausdruck?
Antwort:
1. Append am Extension Include (Datenmodell)
2. Konsistenz-Validation im Enhancement Object
3. Oberfläche (FO-UI, Cockpit) per Component Customizing
4. Ausdruck: Print Structure und Printing Class
5. Transport, Test ohne Konfigurationsmodus
Quelle: T045, T051, T078, T079, T091, T087

## Karte
Frage: Anforderung: Ein Frachtauftrag darf ohne ein bestimmtes Feld nicht gesichert werden. Warum Konsistenz-Validation und nicht Action Validation?
Antwort: Geprüft wird der Zustand des Belegs beim Sichern, nicht die Ausführung einer bestimmten Action.
Quelle: T049, T051

## Karte
Frage: Welches Interface implementiert die Klasse einer eigenen Konsistenz-Validation im Abschlussprojekt?
Antwort: `/BOBF/IF_FRW_VALIDATION`
Erklärung: Dazu Request Nodes und Impact pflegen.
Quelle: T051

## Karte
Frage: Wofür braucht das Projekt "Ladehinweis am Frachtauftrag" ein Enhancement Object?
Antwort: Als Container für die eigenen BOPF-Entitäten, hier die Konsistenz-Validation; das Standard-BO läuft unverändert weiter.
Quelle: T043, T044, T051

## Karte
Frage: Im Abschlussprojekt fehlt der Ladehinweis im Feldkatalog der FO-Oberfläche. Was prüfst du zuerst?
Antwort: Ob die UI-Struktur das Extension Include enthält; sonst muss sie erweitert werden.
Quelle: T078

## Karte
Frage: Im Abschlussprojekt ist das Feld in der Print Structure, aber der Ausdruck bleibt leer. Was fehlt?
Antwort: Das Füllen in der Printing Class (`FILL_PRINTSTRUCTURE`).
Quelle: T091

## Karte
Frage: Welche 4 Teile erweitert man, damit ein Zusatzfeld auf einem TM-Ausdruck erscheint?
Antwort:
- Print Structure (`IS_PRINTOUT`) im Form Interface
- Context des Formulars
- Printing Class (Daten liefern)
- Layout im Adobe LiveCycle Designer
Quelle: T091

## Karte
Frage: Womit bringt man das UI-Customizing des Abschlussprojekts in einen Transport?
Antwort: Mit der Web-Dynpro-Anwendung `wd_analyze_config_comp`: Konfiguration suchen, Goto Personalization, Transport.
Quelle: T077, T087

## Karte
Frage: Wie testet man das Abschlussprojekt "Ladehinweis" mindestens?
Antwort:
- ohne Konfigurationsmodus
- FO ohne Hinweis sichern: muss scheitern
- FO mit Hinweis: Feld auf FO-UI, im Cockpit, auf dem Ausdruck und im Gantt prüfen
Quelle: T079, T051

## Karte
Frage: Welche 3 Teile des Abschlussprojekts gehen ohne eigenes Coding?
Antwort:
- Feld am TOR-Root (Append)
- Anzeige auf FO-UI und im Cockpit (Component Customizing, wenn die UI-Struktur das Feld enthält)
- Gantt-Spalte (Feldliste)
Erklärung: Coding brauchen die Validation und das Füllen in der Printing Class.
Quelle: T045, T077, T078, T091, T098
