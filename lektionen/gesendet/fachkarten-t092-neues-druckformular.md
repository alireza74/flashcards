---
bereich: SAP TM > Technik > Ausgabe
lektion: T092 Neues Druckformular
nummer: T092
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 7.3; U20 Mandant 510 gesehen
---

# Lernziel

Du kannst die Objekte für ein neues TM-Druckformular in der richtigen Reihenfolge anlegen: Print Structure, Tabellentyp, Form Interface, Formular, Printing Class und BO Service Class.

# Reihenfolge

```diagram
Print Structure : SE11, ZENH_S_PRINT_TRQ
Tabellentyp : ZENH_T_PRINT_TRQ
Form Interface : SFP, IS_PRINTOUT
Formular : SFP, Context und Layout
Printing Class : FILL_PRINTSTRUCTURE
BO Service Class : Verbindung zu PPF und Output Management
```

Beispiel: ein einfaches Formular für die Forwarding Order `/SCMTMS/TRQ` mit Kopf- und Positionsdaten. Die PPF-Konfiguration dazu (7.4) ist nicht Teil dieser Lektion.

# DDIC und Form Interface

| Objekt | Bedeutung |
|---|---|
| Print Structure | technische DDIC-Darstellung des Formularinhalts |
| Tabellentyp | Liste von Dokumenten zur Print Structure |
| Form Interface | enthält und kombiniert alle technischen Strukturen und Parameter des Formulars |

Für Root und Positionen wird die Print Structure **tief**: `.INCLUDE` der kombinierten Root-Struktur `/SCMTMS/S_TRQ_ROOT_K` plus Komponente `ITEM` vom Typ `/SCMTMS/T_TRQ_ITEM_K`. Die Typen findet man im Knotenmodell mit `/BOBF/CONF_UI`.

:::important BO-Strukturen wiederverwenden
Zwei Wege: eigene Felder definieren (dann Mapping-Code nötig) oder die Knotenstrukturen des BO wiederverwenden. Beim zweiten Weg ist das Mapping ein einfaches move-corresponding, und Erweiterungsfelder kommen über die Extension-Includes automatisch mit.
:::

Das Form Interface legt man in `SFP` mit Radiobutton Interface an, Typ **ABAP Dictionary-Based Interface**. Unter Form Interface > Import bekommt es den Parameter `IS_PRINTOUT` vom Typ der Print Structure.

# Das Formular

1. `SFP`, Radiobutton Form, anlegen mit dem neuen Interface; Properties: Layout Type **Standard Layout**.
2. **Context:** links steht `IS_PRINTOUT` (alle möglichen Felder), rechts der Kontext (die Felder, die im Layout verfügbar sind). Felder per Drag & Drop übernehmen.
3. **Layout** im Adobe LiveCycle Designer: in der Hierarchy eine **Master Page** mit zwei Content Areas (Root und Items) und je ein **Sub Form**; aus der Data View Felder ins Layout ziehen.

Das Item-Layout beschreibt genau eine Position; das Item-Sub-Form wird für jede Position wiederholt.

# Backend-Code

| Klasse | Oberklasse | wichtige Methoden |
|---|---|---|
| Printing Class `ZCL_ENH_PRINTOUT_FWO` | `/SCMTMS/CL_PRINTOUT` | `FILL_PRINTSTRUCTURE`: BO-Instanz lesen, auf Print Structure mappen |
| BO Service Class `ZCL_ENH_TRQ_PPF_SERVICE` | `/BOFU/CL_PPF_SERV_FOR_BO` | `PERSONALIZE_DOC_BY_ABAP`, `DETERMINE_PRINTER_BY_ABAP`, `/BOFU/IF_PPF_SERV_FOR_BO~GET_PROFILES` |

- `PERSONALIZE_DOC_BY_ABAP` prüft die PPF-Aktion (`is_ppf_act-ppf_action`) und erzeugt bei den eigenen Aktionsdefinitionen die Printing Class.
- `DETERMINE_PRINTER_BY_ABAP` nimmt im Beispiel den Drucker des angemeldeten Benutzers (`get_printer_for_logon_user`).
- `GET_PROFILES` ermittelt das passende **PPF-Aktionsprofil**; was es nicht selbst findet, überlässt es der Oberklasse (Ermittlung über die Output-Management-Adapter-Konfiguration).

Die Namen der PPF-Aktionsdefinitionen (`ZENH_TRQ_FWO_PRINT`, `ZENH_TRQ_FWO_PRINT_MAN`) stehen als Konstanten vom Typ `PPFDTT` in der BO Service Class.

# Kurz prüfen

:::quiz
Frage: Welche Oberklasse hat die BO Service Class, die ein neues Formular mit PPF verbindet?
- [ ] `/SCMTMS/CL_PRINTOUT`
- [x] `/BOFU/CL_PPF_SERV_FOR_BO`
- [ ] `/SCMTMS/CL_UI_ACTION_BASE`
Erklärung: `/SCMTMS/CL_PRINTOUT` ist die Oberklasse der Printing Class.
:::

:::quiz
Frage: Welcher Interfacetyp wird für das neue Form Interface gewählt?
- [x] ABAP Dictionary-Based Interface
- [ ] XML Schema-Based Interface
- [ ] kein Interface, die Print Structure hängt direkt am Formular
:::

## Karte
Frage: In welcher Reihenfolge legt man die Objekte für ein neues TM-Druckformular an?
Antwort:
1. Print Structure
2. Tabellentyp
3. Form Interface
4. Formular (Context, Layout)
5. Printing Class
6. BO Service Class
Quelle: Enhancement Guide 7.3

## Karte
Frage: Was ist die Print Structure eines Formulars?
Antwort: Die technische DDIC-Darstellung des Formularinhalts.
Quelle: Enhancement Guide 7.3.1

## Karte
Frage: Wozu dient das Form Interface eines Adobe-Formulars?
Antwort: Es enthält und kombiniert alle technischen Strukturen und Parameter des Formulars, vor allem die Print Structure.
Quelle: Enhancement Guide 7.3.1, 7.3.2

## Karte
Frage: Wie ist im Beispiel die Print Structure `ZENH_S_PRINT_TRQ` für Kopf und Positionen der Forwarding Order aufgebaut?
Antwort:
- `.INCLUDE` `/SCMTMS/S_TRQ_ROOT_K`
- Komponente `ITEM` vom Typ `/SCMTMS/T_TRQ_ITEM_K`
Erklärung: Tiefe Struktur, weil es mehrere Positionen geben kann.
Quelle: Enhancement Guide 7.3.1

## Karte
Frage: Welchen Vorteil hat es, für die Print Structure die Knotenstrukturen des BO wiederzuverwenden?
Antwort: Das Mapping ist ein einfaches move-corresponding, und Erweiterungsfelder kommen über die Extension-Includes automatisch mit.
Quelle: Enhancement Guide 7.3.1

## Karte
Frage: Mit welcher Transaktion sieht man die Komponententypen der BO-Knoten, um eine Print Structure zu bauen?
Antwort: `/BOBF/CONF_UI`
Quelle: Enhancement Guide 7.3.1

## Karte
Frage: Welcher Import-Parameter verbindet im TM-Beispiel das Form Interface mit der Print Structure?
Antwort: `IS_PRINTOUT`, typisiert mit der Print Structure.
Quelle: Enhancement Guide 7.3.2

## Karte
Frage: Was ist in `SFP` der Unterschied zwischen `IS_PRINTOUT` und dem Context eines Formulars?
Antwort: `IS_PRINTOUT` enthält alle möglichen Felder; der Context nur die Felder, die im Layout tatsächlich verfügbar sind.
Quelle: Enhancement Guide 7.3.3

## Karte
Frage: Wie gibt ein Adobe-Formular im Beispiel mehrere Positionen aus?
Antwort: Das Item-Sub-Form beschreibt genau eine Position und wird für jede Position wiederholt.
Quelle: Enhancement Guide 7.3.3

## Karte
Frage: Welche Oberklasse und welche Methode braucht die Printing Class eines neuen TM-Formulars?
Antwort: Oberklasse `/SCMTMS/CL_PRINTOUT`; Redefinition von `FILL_PRINTSTRUCTURE`.
Quelle: Enhancement Guide 7.3.4

## Karte
Frage: Wofür braucht ein neues TM-Formular eine BO Service Class, und welche Oberklasse hat sie?
Antwort: Für die Kommunikation mit PPF und Output Management; Oberklasse `/BOFU/CL_PPF_SERV_FOR_BO`.
Quelle: Enhancement Guide 7.3.4

## Karte
Frage: Welche 3 Methoden redefiniert die BO Service Class im Beispiel?
Antwort:
- `PERSONALIZE_DOC_BY_ABAP`: Printing Class zur PPF-Aktion erzeugen
- `DETERMINE_PRINTER_BY_ABAP`: Drucker ermitteln
- `/BOFU/IF_PPF_SERV_FOR_BO~GET_PROFILES`: PPF-Aktionsprofil ermitteln
Quelle: Enhancement Guide 7.3.4

## Karte
Frage: Mit welchem Typ werden in der BO Service Class die Namen der PPF-Aktionsdefinitionen als Konstanten abgelegt?
Antwort: `PPFDTT`
Quelle: Enhancement Guide 7.3.4
