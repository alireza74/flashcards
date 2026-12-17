---
bereich: SAP TM > Technik > UI
lektion: T089 POWL anlegen
nummer: T089
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 6.2.1-6.2.5; U20 Mandant 510 gesehen
---

# Lernziel

Du kennst die Bausteine einer eigenen TM-POWL (Feeder Class, Action Class, Strukturen, Customizing) und weißt, wie daraus eine POWL-Query am UI entsteht. Wie man POWLs am UI bedient, kennst du aus P006.

# Bausteine einer POWL

Jede POWL holt ihre Daten aus einer **Generic Result Query** eines Business Objects. Darüber sitzen:

| Baustein | Aufgabe |
|---|---|
| POWL Feeder Class | Selektionskriterien, Feldkatalog (Ergebnisspalten) und Toolbar-Aktionen festlegen |
| Selektionsstruktur | Felder, die als Selektionskriterien verfügbar sind (Standard: `/SCMTMS/S_UI_POW_S*`) |
| Ergebnisstruktur | Felder, die als Spalten verfügbar sind (Standard: `/SCMTMS/S_UI_POW_R*`) |
| Action Class | ausgewählte Toolbar-Aktionen ausführen |
| Customizing | POWL-Typ registrieren und einer Rolle und Anwendung zuordnen |

:::important 1 Query = 1 Feeder Class
Generic Result Query und POWL Feeder Class stehen immer 1:1. Gibt es zu einer Query noch keine Feeder Class, braucht man eine neue. Mehrere fachliche Nutzungen derselben Query trennt man über **POWL-Typen**, z. B. hat `/SCMTMS/CL_UI_POW_FD_TOR` je einen POWL-Typ pro TOR-Kategorie (Freight Order, Freight Unit ...).
:::

# Die Feeder Class

- Name nach TM-Konvention `/SCMTMS/CL_UI_POW_FD_[Objekt]`, im Beispiel `ZCL_ENH_UI_POW_FD_TOR`.
- Oberklasse: `/SCMTMS/CL_UI_POW_FD_BASE`.
- Konstanten (Strukturnamen, Action Class, POWL-Typ) stehen im Standard in `/SCMTMS/IF_UI_POW_CONST`. Für eigene POWLs legt man ein eigenes Konstanten-Interface an; dann muss man das Standard-Interface nicht implizit erweitern.

Im **Konstruktor** füllt die Klasse das Profil `ms_pow_profile`:

| Attribut | Bedeutung |
|---|---|
| `BO_NAME`, `BO_QUERY_KEY` | Business Object und Query, die die Daten liefert |
| `BO_ALTID_ATTRIBUTE_NAME` | alternativer Schlüssel; erste Spalte, fest, als Link |
| `POW_OUTPUT_STRUCTURE_NAME` | Ergebnisstruktur |
| `POW_SELCRIT_STRUCTURE_NAME` | Selektionsstruktur |
| `ACTION_CLASS_NAME` | (optional) eigene Action Class |
| `BO_CATEGORY_ATTRIBUTE_NAME` | (optional) Kategorie-Attribut, z. B. für TRQ und TOR |
| `CONVERSION_CLASS_NAME` | (optional) Konvertierungsklasse |

Mit `mv_requested_attributes = abap_true` liest die Query nur die Attribute des Feldkatalogs (Performance). Am Ende des Konstruktors muss `init( )` laufen.

Drei geerbte Methoden redefiniert man:

| Methode | liefert | ohne Redefinition |
|---|---|---|
| `IF_POWL_FEEDER~GET_SEL_CRITERIA` | Selektionskriterien für POWL-Queries | alle Felder der Selektionsstruktur |
| `IF_POWL_FEEDER~GET_FIELD_CATALOG` | Spalten der Ergebnisliste | alle Felder der Ergebnisstruktur |
| `IF_POWL_FEEDER~GET_ACTIONS` | Aktionen der Toolbar | Standardaktionen der Oberklasse |

:::pitfall "POWL query" ist nicht die Generic Result Query
Eine POWL-Query ist die Abfrage, die der Benutzer am UI definiert. Die Generic Result Query ist die technische Datenquelle.
:::

## Konvertierungsklasse

Die Standard-TOR-Konvertierungsklasse (in U20 `/SCMTMS/CL_UI_POW_CONV_TOR`, Konstante `CO_CONVERSION_CLASS_NAME-TOR`; der Guide nennt `/SCMTMS/CL_UI_POW_TOR`) arbeitet über Namenskonventionen in Includes; der **Gruppenname** des Includes bestimmt die Art:

- `DATS`: Zeitstempel `CHANGED_ON` wird in `CHANGED_ON_D`, `CHANGED_ON_T`, `CHANGED_ON_TZ` zerlegt.
- `CODL` (nur Ergebnis): Code `LIFECYCLE` wird in `LIFECYCLE_TXT` als Klartext angezeigt.

# Die Action Class

Oberklasse `/SCMTMS/CL_UI_ACTION_BASE`. Standardaktionen (New, Copy, Edit, Display ...) behandelt `START_POWL_ACTION` der Oberklasse. Eigene Aktionen implementiert man in `HANDLE_ACTION`; dort sind Action-ID und die markierten Objekte verfügbar, z. B. um eine BOPF-Aktion zu rufen.

# Customizing und Query

```diagram
POWL_TYPE : POWL-Typ mit Feeder Class registrieren
POWL_TYPER : Typ einer PFCG-Rolle und Anwendung zuordnen
> Benutzer hat die Rolle (SU01)
Define New Query : Objekttyp, Kriterien, Beschreibung und Kategorie
```

- Beispiel `POWL_TYPER`: Application `SCMTMS_POWL_FO` (Freight Order Management), Rolle `SAP_QAP_TRANSPORTATION_MANAGER`.
- `POWL_TYPEU` ordnet einen POWL-Typ einzelnen Benutzern zu.
- Danach in NWBC am POWL den Link **Define New Query**: 1. Objekttyp (= Beschreibung des POWL-Typs), 2. Kriterien vorbelegen, 3. Beschreibung, Activate Query, Kategorie, 4. Finish.

# Kurz prüfen

:::quiz
Frage: Welche Oberklasse braucht eine eigene TM-POWL-Feeder-Class?
- [ ] `/SCMTMS/CL_UI_ACTION_BASE`
- [x] `/SCMTMS/CL_UI_POW_FD_BASE`
- [ ] `/SCMTMS/CL_UI_POW_CONV_TOR`
Erklärung: `/SCMTMS/CL_UI_ACTION_BASE` ist die Oberklasse der Action Class, `/SCMTMS/CL_UI_POW_CONV_TOR` die TOR-Konvertierungsklasse.
:::

:::quiz
Frage: Mit welcher Transaktion ordnet man einen POWL-Typ einer PFCG-Rolle zu?
- [ ] `POWL_TYPE`
- [x] `POWL_TYPER`
- [ ] `POWL_TYPEU`
Erklärung: `POWL_TYPE` registriert den Typ, `POWL_TYPEU` ordnet ihn einzelnen Benutzern zu.
:::

## Karte
Frage: Was ist in TM die Datenquelle jeder POWL?
Antwort: Eine Generic Result Query eines Business Objects.
Quelle: Enhancement Guide 6.2.1

## Karte
Frage: Welche 3 Dinge legt die POWL Feeder Class fest?
Antwort:
- Selektionskriterien
- Feldkatalog (Spalten der Ergebnisliste)
- Aktionen der POWL-Toolbar
Quelle: Enhancement Guide 6.2.2

## Karte
Frage: In welchem Verhältnis stehen Generic Result Query und POWL Feeder Class?
Antwort: Immer 1:1.
Erklärung: Mehrere fachliche Nutzungen derselben Query trennt man über POWL-Typen, z. B. `/SCMTMS/CL_UI_POW_FD_TOR` mit einem Typ pro TOR-Kategorie.
Quelle: Enhancement Guide 6.2.2

## Karte
Frage: Welche Oberklasse haben eine POWL Feeder Class und eine POWL Action Class in TM?
Antwort:
- Feeder Class: `/SCMTMS/CL_UI_POW_FD_BASE`
- Action Class: `/SCMTMS/CL_UI_ACTION_BASE`
Quelle: Enhancement Guide 6.2.2

## Karte
Frage: Warum legt man für eine eigene POWL ein eigenes Konstanten-Interface an statt `/SCMTMS/IF_UI_POW_CONST` zu nutzen?
Antwort: Damit man das Standard-Interface nicht per impliziter Erweiterung ändern muss.
Quelle: Enhancement Guide 6.2.2

## Karte
Frage: Was muss am Ende des Konstruktors einer POWL Feeder Class aufgerufen werden?
Antwort: `init( )`
Erklärung: Vorher füllt der Konstruktor das Profil `ms_pow_profile` (BO, Query, Strukturen, Action Class, Konvertierungsklasse).
Quelle: Enhancement Guide 6.2.2

## Karte
Frage: Welche Spalte legt `BO_ALTID_ATTRIBUTE_NAME` im POWL-Profil fest?
Antwort: Die erste, feste Spalte der Ergebnisliste mit dem alternativen Schlüssel, angezeigt als Link.
Quelle: Enhancement Guide 6.2.2

## Karte
Frage: Wozu setzt man in der POWL Feeder Class `mv_requested_attributes = abap_true`?
Antwort: Die Query liest dann nur die Attribute des Feldkatalogs; das verbessert die Performance.
Quelle: Enhancement Guide 6.2.2

## Karte
Frage: Welche 3 Methoden der POWL Feeder Class redefiniert man im Beispiel des Enhancement Guide?
Antwort:
- `IF_POWL_FEEDER~GET_SEL_CRITERIA`
- `IF_POWL_FEEDER~GET_FIELD_CATALOG`
- `IF_POWL_FEEDER~GET_ACTIONS`
Erklärung: Ohne Redefinition nimmt die Oberklasse alle Felder der Selektions- bzw. Ergebnisstruktur.
Quelle: Enhancement Guide 6.2.2

## Karte
Frage: Was bedeuten die Include-Gruppennamen `DATS` und `CODL` für die POWL-Konvertierungsklasse?
Antwort:
- `DATS`: Zeitstempel in Datum, Zeit und Zeitzone zerlegen (z. B. `CHANGED_ON_D`)
- `CODL`: Code als Klartext zeigen (z. B. `LIFECYCLE_TXT`)
Quelle: Enhancement Guide 6.2.2

## Karte
Frage: Welche Methode der POWL Action Class implementiert man für eigene Toolbar-Aktionen?
Antwort: `HANDLE_ACTION`
Erklärung: Standardaktionen wie New, Copy, Edit, Display behandelt `START_POWL_ACTION` der Oberklasse.
Quelle: Enhancement Guide 6.2.3

## Karte
Frage: Wofür sind die Transaktionen `POWL_TYPE`, `POWL_TYPER` und `POWL_TYPEU`?
Antwort:
- `POWL_TYPE`: POWL-Typ mit Feeder Class registrieren
- `POWL_TYPER`: POWL-Typ einer PFCG-Rolle und Anwendung zuordnen
- `POWL_TYPEU`: POWL-Typ einzelnen Benutzern zuordnen
Quelle: Enhancement Guide 6.2.4

## Karte
Frage: In welchen 4 Schritten legt man am UI eine neue POWL-Query an (Link Define New Query)?
Antwort:
1. Objekttyp wählen (Beschreibung des POWL-Typs)
2. Selektionskriterien vorbelegen
3. Beschreibung, Activate Query, Kategorie
4. Finish
Quelle: Enhancement Guide 6.2.5
