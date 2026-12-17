---
bereich: SAP TM > Technik > UI
lektion: T081 Neuer Reiter mit Daten aus einem Unterknoten
nummer: T081
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.4.3
---

# Lernziel

Du baust für einen eigenen BO-Unterknoten eine neue List-UIBB-Konfiguration, hängst sie in die Freight-Order-UI ein und verbindest sie per Wire mit der FO-Instanz.

# Überblick

Anders als bei Feld und Toolbar-Knopf erweiterst du hier keine Standardkonfiguration, sondern legst eine **ganz neue** an. Sie gehört dem Kunden oder Partner, nicht zum SAP-Standard.

```diagram
Unterknoten anlegen : ZENH_ROOT_SUBNODE unter ROOT, 1:N
> configure_component
List-UIBB-Konfiguration : FPM_LIST_UIBB_ATS | Feeder /BOFU/CL_FBI_GUIBB_LIST_ATS
> Spalten und Toolbar
Component Customizing der FO-UI : /SCMTMS/WDCC_FRE_ORDER
> Overview Page Schema
List Component einfügen
> Wire Schema
Wire : Einstiegsbild -> neue Liste
```

# Teil 1: die neue Liste

1. Unterknoten der Freight Order unter ROOT mit Kardinalität **1:N** anlegen (Beispiel `ZENH_ROOT_SUBNODE`).
2. Editor öffnen: `https://[server]:[port]/sap/bc/webdynpro/sap/configure_component`. Component Name `FPM_LIST_UIBB_ATS`, Configuration ID z. B. `ZENH_WDCC_DEMO_LIST_UIBB`, **New**. Beschreibung und Paket angeben.
3. Feeder-Klasse: die vordefinierte `/BOFU/CL_FBI_GUIBB_LIST_ATS`.
4. **Edit Parameters**: Business Object `/SCMTMS/TOR`, Node `ZENH_ROOT_SUBNODE`. Daraus holt der Feeder die Daten.
5. **List UIBB Schema** → **Column**: das Popup zeigt alle Attribute des Knotens. Je Spalte Display Type (Text View, Input Field, Checkbox ...), Header, Tooltip, F4-Hilfe.
6. **Toolbar Schema** → **Toolbar Element**: das Popup zeigt die FBI-Standard-Actions (z. B. **Create**, **Delete**) und alle Actions des Knotens.
7. Sichern.

# Teil 2: einbinden

1. FO-UI mit `sap-config-mode=X` starten; die technische Hilfe zeigt die Start-Komponentenkonfiguration `/SCMTMS/WDCC_FRE_ORDER`.
2. Component Customizing dazu öffnen oder anlegen (`.../sap/bc/webdynpro/sap/customize_component`).
3. Rechts Reiter **Navigation** → **Main Page** → **Overview Page Schema** (die Konfiguration ist eine Overview Page).
4. Knopf **UIBB** → **List Component**, Attribute:

| Attribut | Wert |
|---|---|
| Component | `FPM_LIST_UIBB_ATS` |
| Window Name | `LIST_WINDOW` |
| Configuration ID | `ZENH_WDCC_DEMO_LIST_UIBB` |
| Instance ID | 1 |
| Title | Enhancement Node Demo Data |

# Teil 3: der Wire

Die neue Liste weiß noch nicht, zu welcher Freight Order sie Daten zeigen soll. Das sagt ihr ein **Wire** im **Wire Schema**. Laut Guide ist korrektes Wiring entscheidend, sonst funktioniert das UIBB nicht.

| Wire-Attribut | Wert | Bedeutung |
|---|---|---|
| Component / Configuration ID / Instance ID | `FPM_LIST_UIBB_ATS` / `ZENH_WDCC_DEMO_LIST_UIBB` / 1 | Ziel: die neue Liste |
| Source Component | `FPM_FORM_UIBB` | Quelle ist ein Formular |
| Source Configuration Name | `/SCMTMS/WDCC_TOR_INIT_SCREEN` | Einstiegsbild der FO-UI mit der FO-Nummer |
| Source Node Association | `ZENH_ROOT_SUBNODE` | Komposition ROOT → Unterknoten |
| Port Type / Port Identifier | Collection / `CO` | |
| Connector Class | `/BOFU/CL_FBI_CONNECTOR` | verbindet FPM, FBI und BOPF |

Zur Laufzeit hält ROOT die bearbeitete FO-Instanz; über die Assoziation holt die Liste die Unterknoten-Instanzen. Nach dem Sichern zeigt die FO-UI einen neuen Reiter, in dem man sie anzeigen und bearbeiten kann.

:::pitfall Guide uneinheitlich
Der Unterknoten heißt im Abschnitt mal `ZENH_ROOT_SUBNODE`, mal `ZENH_SUBNODE`; die Wire-Tabelle ist im Text verrutscht. Die Werte oben sind nach der Reihenfolge der Attribute zugeordnet.
:::

# Kurz prüfen

:::quiz
Frage: Welche Feeder-Klasse nutzt die neue List-UIBB-Konfiguration im EG-Beispiel?
- [ ] `/BOFU/CL_FBI_GUIBB_FEEDER`
- [x] `/BOFU/CL_FBI_GUIBB_LIST_ATS`
- [ ] `/BOFU/CL_FBI_CONNECTOR`
:::

:::quiz
Frage: Wozu braucht die neue Liste einen Wire?
- [ ] damit sie im Overview Page Schema erscheint
- [x] damit sie weiß, von welcher FO-Instanz und welchem Knoten sie die Daten holt
- [ ] damit Create und Delete auf der Toolbar erscheinen
:::

## Karte
Frage: Welche Kardinalität hat der neue Unterknoten der Freight Order im EG-Beispiel für einen Listen-Reiter?
Antwort: 1:N, unter dem ROOT-Knoten.
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Mit welcher Web-Dynpro-Anwendung legt man eine neue Komponentenkonfiguration an?
Antwort: `configure_component` (`/sap/bc/webdynpro/sap/configure_component`)
Erklärung: Ein Component Customizing zu einer Standardkonfiguration legt man mit `customize_component` an.
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Welche Komponente und welche Feeder-Klasse nutzt eine neue Listen-Konfiguration für BO-Daten in TM (EG-Beispiel)?
Antwort: Komponente `FPM_LIST_UIBB_ATS`, Feeder-Klasse `/BOFU/CL_FBI_GUIBB_LIST_ATS`.
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Welche 2 Feeder-Parameter legen die Datenquelle der neuen Liste fest?
Antwort:
- Business Object (`/SCMTMS/TOR`)
- Node (`ZENH_ROOT_SUBNODE`)
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Welche Actions bietet das Popup "Toolbar Element" einer neuen FBI-Listenkonfiguration an?
Antwort: Die FBI-Standard-Actions (z. B. Create, Delete) und alle Actions des zugeordneten BO-Knotens.
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Wem gehört eine ganz neu angelegte Komponentenkonfiguration wie `ZENH_WDCC_DEMO_LIST_UIBB`?
Antwort: Dem Kunden oder Partner; sie ist kein Teil des SAP-TM-Standards.
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Welche Start-Komponentenkonfiguration hat die Freight-Order-UI, und welche Art von Seite konfiguriert sie?
Antwort: `/SCMTMS/WDCC_FRE_ORDER`; eine Overview Page Component.
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Wie fügt man im Component Customizing der FO-UI eine neue Liste ein?
Antwort: Reiter Navigation → Main Page → Overview Page Schema → Knopf **UIBB** → **List Component**, dann Component, Window Name, Configuration ID, Instance ID und Title pflegen.
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Welchen Window Name bekommt eine List Component `FPM_LIST_UIBB_ATS` im Overview Page Schema (EG-Beispiel)?
Antwort: `LIST_WINDOW`
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Was ist im EG-Beispiel die Quelle des Wires für die neue Unterknoten-Liste der Freight Order?
Antwort: Das Einstiegsbild der FO-UI: Source Component `FPM_FORM_UIBB`, Source Configuration `/SCMTMS/WDCC_TOR_INIT_SCREEN` (ROOT-Knoten mit der FO-Nummer).
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Welches Wire-Attribut sagt, wie man vom ROOT der Freight Order zum neuen Unterknoten kommt?
Antwort: Source Node Association, hier die Komposition `ZENH_ROOT_SUBNODE`.
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Welche Connector-Klasse nutzt der Wire im EG-Beispiel, und wofür steht sie?
Antwort: `/BOFU/CL_FBI_CONNECTOR`; sie liefert Grundfunktionen, um FPM, FBI und BOPF zu verbinden.
Quelle: Enhancement Guide 5.4.3

## Karte
Frage: Welchen Port Type und Port Identifier hat der Wire der neuen Unterknoten-Liste?
Antwort: Port Type Collection, Port Identifier `CO`.
Quelle: Enhancement Guide 5.4.3
