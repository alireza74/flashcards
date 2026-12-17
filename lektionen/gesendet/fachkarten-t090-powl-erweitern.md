---
bereich: SAP TM > Technik > UI
lektion: T090 POWL erweitern
nummer: T090
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 6.2.6-6.2.8; U20 Mandant 510 gesehen
---

# Lernziel

Du kennst Admin-Queries und ihr Customizing, die sechs Schritte, um eine Standard-POWL zu erweitern, und die POWL-Wartungsreports.

# Admin Work Lists

Eine **Admin Work List** ist eine POWL-Query, die ein Administrator vorgibt. Sie ist in den Standard-Übersichten immer verfügbar und sichtbar, im Gegensatz zu einer Query, die ein Benutzer selbst anlegt (T089).

| Transaktion | Zweck |
|---|---|
| `POWL_QUERY` | Admin-Query anlegen; Refresh-Verhalten (z. B. nur manuell oder bei jedem Seitenbesuch, synchron oder asynchron) und Layoutvariante |
| `POWL_QUERYR` | Admin-Query einer PFCG-Rolle zuordnen |
| `POWL_QUERYU` | Admin-Query einem Benutzer zuordnen |
| `POWL_TYPEU` | POWL-Typ einem Benutzer zuordnen |

In `POWL_QUERYR` legt die **Category Sequence Number** die Kategorie fest, in der die Query erscheint; **Query Sequence Number** und **Tab Sequence Number** bestimmen die Position darin. Kategorien pflegt man unter SPRO > Cross Application Components > General Application Functions > Generic SAP Business Suite Functions > Personal Object Worklist > Cockpit for POWL Administration.

# Standard-POWL erweitern

:::important Kein explizites Erweiterungskonzept
Für Standard-POWLs gibt es kein explizites Erweiterungskonzept. Man kombiniert das **Query Enhancement** der Generic Result Query mit **impliziten Erweiterungen** (z. B. Post-Methoden) in Feeder und Action Class.
:::

```diagram
Generic Result Query erweitern : Query steht im Konstruktor der Feeder Class
Append an Selektions- und Ergebnisstruktur
GET_SEL_CRITERIA : C_SELCRIT_DEFS, C_DEFAULT_VALUES
GET_FIELD_CATALOG : C_FIELDCAT
GET_ACTIONS : C_ACTION_DEFS
HANDLE_ACTION : Action ID auswerten
```

- In allen drei Feeder-Methoden kann man auch Standardeinträge anpassen oder entfernen (Gruppierung, Texte, Anzeigetyp, Position, Sichtbarkeit).
- Neue Felder und Aktionen nur für die benötigten **POWL-Typen** hinzufügen (CASE auf den POWL-Typ).
- Konstanten für Anzeige- und Parametertypen: `CO_DISPLAY_TYPE`, `CO_PARAM_TYPE` in `/SCMTMS/IF_UI_POW_CONST` (der Guide schreibt `CO_PARAM_TYPES`).

:::pitfall GET_ACTIONS führt nichts aus
`GET_ACTIONS` legt nur fest, welche Aktionen auf der Toolbar stehen. Ausgeführt werden sie in `HANDLE_ACTION` der Action Class; die Verbindung ist die **Action ID**.
:::

In komplizierteren Fällen kann eine eigene POWL mit eigener Generic Result Query sinnvoller sein. Performance ist bei POWLs immer ein zentraler Punkt.

# Wartungsreports

Für Entwicklung und Administration, z. B. bei Inkonsistenzen oder gepufferten Daten. Nur von erfahrenen Administratoren und mit Vorsicht zu nutzen.

| Report | Zweck |
|---|---|
| `POWL_D01` | Queries aus der Datenbank löschen |
| `POWL_D02` | POWL-Design-Informationen anzeigen |
| `POWL_D03` | Konsistenz der POWL-Tabelleneinträge prüfen |
| `POWL_D04` | gecachte Selektionskriterien für Admin-Queries löschen |
| `POWL_D05` | POWL-Prüfergebnisse löschen |
| `POWL_D06` | abgeleitete Queries aktivieren |
| `POWL_D07` | Shadowing-Einträge löschen |
| `POWL_D08` | Admin-Layouts löschen |
| `POWL_D09` | Default-Layout-Mapping löschen |

# Kurz prüfen

:::quiz
Frage: Wie erweitert man laut Enhancement Guide eine Standard-POWL?
- [ ] über ein explizites POWL-Erweiterungskonzept (Enhancement Spot)
- [x] Query Enhancement plus implizite Erweiterungen in Feeder und Action Class
- [ ] nur durch Kopieren der Feeder Class
:::

:::quiz
Frage: Mit welcher Transaktion legt man eine Admin-Query an?
- [ ] `POWL_TYPER`
- [ ] `POWL_D01`
- [x] `POWL_QUERY`
:::

## Karte
Frage: Was ist eine Admin Work List (Admin-Query) bei POWLs?
Antwort: Eine vom Administrator vorgegebene POWL-Query, die in den Standard-Übersichten immer verfügbar und sichtbar ist.
Erklärung: Im Gegensatz zur Query, die ein Benutzer selbst mit Define New Query anlegt.
Quelle: Enhancement Guide 6.2.6

## Karte
Frage: Mit welcher Transaktion legt man eine POWL-Admin-Query an?
Antwort: `POWL_QUERY`
Erklärung: Dort auch Refresh-Verhalten und Layoutvariante.
Quelle: Enhancement Guide 6.2.6

## Karte
Frage: Wofür sind die Transaktionen `POWL_QUERYR` und `POWL_QUERYU`?
Antwort: Eine Admin-Query einer PFCG-Rolle (`POWL_QUERYR`) bzw. einem Benutzer (`POWL_QUERYU`) zuordnen.
Quelle: Enhancement Guide 6.2.6

## Karte
Frage: Welche 3 Nummern legen in `POWL_QUERYR` fest, wo eine Admin-Query erscheint?
Antwort:
- Category Sequence Number (Kategorie)
- Query Sequence Number (Position in der Kategorie)
- Tab Sequence Number (Position in der Kategorie)
Quelle: Enhancement Guide 6.2.6

## Karte
Frage: Wo pflegt man POWL-Kategorien im Customizing?
Antwort: SPRO > Cross Application Components > General Application Functions > Generic SAP Business Suite Functions > Personal Object Worklist > Cockpit for POWL Administration
Quelle: Enhancement Guide 6.2.6

## Karte
Frage: Gibt es für Standard-POWLs ein explizites Erweiterungskonzept?
Antwort: Nein; man nutzt das Query Enhancement der Generic Result Query und implizite Erweiterungen.
Quelle: Enhancement Guide 6.2.7

## Karte
Frage: In welchen 6 Schritten erweitert man eine Standard-POWL um ein Feld und eine Aktion?
Antwort:
1. Generic Result Query erweitern
2. Felder per Append in Selektions- und Ergebnisstruktur
3. `GET_SEL_CRITERIA` erweitern
4. `GET_FIELD_CATALOG` erweitern
5. `GET_ACTIONS` erweitern
6. `HANDLE_ACTION` erweitern
Quelle: Enhancement Guide 6.2.7

## Karte
Frage: Wo findet man, welche Generic Result Query und welche Strukturen eine Standard-POWL nutzt?
Antwort: Im Konstruktor der POWL Feeder Class.
Quelle: Enhancement Guide 6.2.7

## Karte
Frage: Welche Changing-Parameter erweitert man in `GET_SEL_CRITERIA`, `GET_FIELD_CATALOG` und `GET_ACTIONS`?
Antwort:
- `GET_SEL_CRITERIA`: `C_SELCRIT_DEFS` (Vorbelegung: `C_DEFAULT_VALUES`)
- `GET_FIELD_CATALOG`: `C_FIELDCAT`
- `GET_ACTIONS`: `C_ACTION_DEFS`
Quelle: Enhancement Guide 6.2.7

## Karte
Frage: Wie stellt man sicher, dass neue POWL-Felder und -Aktionen nur in bestimmten POWLs erscheinen?
Antwort: Im erweiterten Code per CASE auf den POWL-Typ unterscheiden.
Quelle: Enhancement Guide 6.2.7

## Karte
Frage: Was verbindet eine in `GET_ACTIONS` definierte POWL-Aktion mit ihrer Ausführung?
Antwort: Die Action ID; `HANDLE_ACTION` der Action Class wertet sie aus.
Erklärung: `GET_ACTIONS` legt nur fest, welche Aktionen verfügbar sind, nicht wie sie ausgeführt werden.
Quelle: Enhancement Guide 6.2.7

## Karte
Frage: Wofür sind die POWL-Reports `POWL_D01` und `POWL_D03`?
Antwort:
- `POWL_D01`: Queries aus der Datenbank löschen
- `POWL_D03`: Konsistenz der POWL-Tabelleneinträge prüfen
Erklärung: Wartungsreports nur von erfahrenen Administratoren und mit Vorsicht nutzen.
Quelle: Enhancement Guide 6.2.8

## Karte
Frage: Welcher POWL-Report zeigt POWL-Design-Informationen, und welcher löscht gecachte Selektionskriterien für Admin-Queries?
Antwort:
- `POWL_D02`: Design-Informationen anzeigen
- `POWL_D04`: gecachte Selektionskriterien für Admin-Queries löschen
Quelle: Enhancement Guide 6.2.8
