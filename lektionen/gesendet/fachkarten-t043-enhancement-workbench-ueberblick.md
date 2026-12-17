---
bereich: SAP TM > Technik
lektion: T043 Enhancement Workbench im Überblick
nummer: T043
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.1; U20 Mandant 510 (TSTC, /BOBF/OBM_BO, /BOBF/OBM_OBJ, /BOBF/OBM_NODE, DD03L); T040
---

# Lernziel

Nach dieser Lektion weißt du, was die BOPF Enhancement Workbench kann, was ein Enhancement Object ist, wie ihre Oberfläche aufgebaut ist und welche DDIC-Objekte zu einem Knoten gehören.

# Was die Workbench kann

Seit TM 8.0 gibt es die **BOPF Enhancement Workbench**, Transaktion `/BOBF/CUST_UI`. Mit ihr legt man Erweiterungen der Standard-TM-BOs an, ändert und löscht sie. Erweiterungen kann man wieder erweitern (nested enhancements).

Unterstützt werden:

- Subknoten
- Actions und Action-Erweiterungen
- Determinations
- Consistency- und Action-Validations
- Queries
- eigene Business Objects von Kunden und Partnern (ab NetWeaver 7.31)

Was die Workbench nicht kann, braucht andere Wege; z. B. Action und Konsistenzgruppe in T040 über `/BOBF/CONF_UI`.

# Nur was erweiterbar ist

Erweitern lässt sich nur, was SAP als **erweiterbar** deklariert hat: das BO und jede Entität (Knoten, Action ...). Dasselbe gilt für eigene BOs: Sind sie nicht als erweiterbar deklariert, können Partner oder SAP sie nicht weiter erweitern.

In U20 steht das in `/BOBF/OBM_OBJ` (BO) und `/BOBF/OBM_NODE` (Knoten), Feld `EXTENDIBLE`:

| Objekt | `EXTENDIBLE` |
|---|---|
| BO `/SCMTMS/TOR` | X |
| TOR-Knoten `ROOT`, `ITEM_TR`, `STOP`, `PARTY` | X |
| TOR-Knoten `ATTACHMENTFOLDER`, `TEXTCOLLECTION` | leer |

`ATTACHMENTFOLDER` und `TEXTCOLLECTION` verweisen auf ein anderes BO (`REF_BO_KEY`). Der Guide nennt genau solche Standard-Dependent-Objects (Address, Attachment Folder, Text Collection) als nicht erweiterbar; sie erscheinen in der Workbench ausgegraut.

# Enhancement Object

Wer ein Standard-BO erweitern will, legt zuerst ein **Enhancement Object** an (T044). Das Standard-BO heißt dann **Super Business Object**.

Das Enhancement Object ist **weder Ersatz noch Kopie** des Standard-BO, sondern ein **Container** für alle Erweiterungen. Zur Laufzeit läuft weiter das Standard-BO, die Erweiterungen kommen dazu.

In U20 gibt es mehrere, z. B. in `/BOBF/OBM_BO`:

| Enhancement Object | Super-BO |
|---|---|
| `ZENH_TOR` | `/SCMTMS/TOR` |
| `ZENH_TRQ` | `/SCMTMS/TRQ` |
| `ZENH_TEXT` | `/SCMTMS/TXC` |

# Die Oberfläche

- **Node Browser:** ganze Knotenhierarchie des Super-BO plus eigene Subknoten. Nicht ausgegraut = erweiterbar.
- **Entity Browser:** Actions (Standard und eigene). Ist das Enhancement Object markiert, alle; bei einem Knoten nur dessen Actions.
- **Details:** Super-BO und **Konstanten-Interface** des Enhancement Object; dort stehen die generierten Konstanten der Erweiterungen.
- **Rechtsklick** auf Knoten oder Action zeigt, welche Erweiterungen möglich sind.

In U20 hat `ZENH_TOR` das Konstanten-Interface `ZIF_ENH_TOR_C`, die TOR selbst `/SCMTMS/IF_TOR_C`.

# Knotendetails

Doppelklick auf einen Knoten zeigt sein Datenmodell:

| Element | Inhalt | TOR `ROOT` in U20 |
|---|---|---|
| Persistent Structure | Attribute des Knotens | `/SCMTMS/S_TOR_ROOT` |
| Transient Structure | Attribute nur zur Laufzeit | leer |
| Combined Structure | Datenstruktur plus `KEY`, `PARENT_KEY`, `ROOT_KEY` | `/SCMTMS/S_TOR_ROOT_K` |
| Combined Table Type | Tabellentyp dazu | `/SCMTMS/T_TOR_ROOT_K` |
| Database Table | Ablage der persistenten Daten | `/SCMTMS/D_TORROT` |
| Extension Include persistent | Erweiterungsfelder per Append | `/SCMTMS/INCL_EEW_TOR_ROOT` |
| Extension Include transient | Laufzeit-Erweiterungsfelder | leer |

In U20 beginnt `/SCMTMS/S_TOR_ROOT_K` mit dem Include `/BOBF/S_FRW_KEY_INCL` (`KEY`, `PARENT_KEY`, `ROOT_KEY`). `/SCMTMS/INCL_EEW_TOR_ROOT` steckt in `/SCMTMS/S_TOR_ROOT` und in `/SCMTMS/D_TORROT` und hat schon viele Appends, z. B. `ZTRAIN_TOR_ROOT_APPEND`.

:::pitfall
Erweiterungsfelder kommen nie direkt in die Standardstruktur, sondern als **Append** an den Extension Include (T045, T046).
:::

# Quiz

:::quiz
Frage: Was ist ein Enhancement Object?
- [ ] Eine Kopie des Standard-BO, die zur Laufzeit statt des Standard-BO läuft
- [x] Ein Container für alle Erweiterungen eines Standard-BO
- [ ] Ein eigenes, unabhängiges Business Object
:::

:::quiz
Frage: Warum ist der TOR-Knoten `TEXTCOLLECTION` in der Workbench ausgegraut?
- [ ] Er ist leer.
- [x] Er ist nicht als erweiterbar deklariert (Standard-Dependent-Object).
- [ ] Er gehört zu einem anderen Mandanten.
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.1 "Overview".
- U20 Mandant 510: Transaktion `/BOBF/CUST_UI` (TSTC), Tabellen `/BOBF/OBM_BO`, `/BOBF/OBM_OBJ`, `/BOBF/OBM_NODE`, `DD03L` zu `/SCMTMS/S_TOR_ROOT_K`, `/SCMTMS/S_TOR_ROOT`, `/SCMTMS/D_TORROT`, `/SCMTMS/INCL_EEW_TOR_ROOT`.
- T040 Status- und Action-Management.

## Karte
Frage: Mit welcher Transaktion startet man die BOPF Enhancement Workbench?
Antwort: `/BOBF/CUST_UI`.
Quelle: Enhancement Guide 3.3.1; U20 Mandant 510 (TSTC)

## Karte
Frage: Welche Erweiterungen unterstützt die Enhancement Workbench?
Antwort: Subknoten, Actions und Action-Erweiterungen, Determinations, Consistency- und Action-Validations, Queries, eigene BOs.
Quelle: Enhancement Guide 3.3.1

## Karte
Frage: Was kann man mit der Enhancement Workbench nur erweitern?
Antwort: BOs und Entitäten, die SAP als erweiterbar deklariert hat.
Quelle: Enhancement Guide 3.3.1

## Karte
Frage: In welchem Feld steht in U20, ob ein BO oder Knoten erweiterbar ist?
Antwort: `EXTENDIBLE` in `/BOBF/OBM_OBJ` bzw. `/BOBF/OBM_NODE`.
Quelle: U20 Mandant 510

## Karte
Frage: Was ist ein Enhancement Object, und was nicht?
Antwort: Ein Container für alle Erweiterungen eines Standard-BO; weder Ersatz noch Kopie. Zur Laufzeit läuft das Standard-BO plus Erweiterungen.
Quelle: Enhancement Guide 3.3.1

## Karte
Frage: Wie heißt das Standard-BO aus Sicht seines Enhancement Object?
Antwort: Super Business Object (Basisobjekt).
Quelle: Enhancement Guide 3.3.1

## Karte
Frage: Welche Standard-Dependent-Objects sind laut Guide nicht erweiterbar?
Antwort: Address, Attachment Folder, Text Collection; sie sind im Node Browser ausgegraut.
Quelle: Enhancement Guide 3.3.1; U20 Mandant 510 (/BOBF/OBM_NODE)

## Karte
Frage: Was zeigen Node Browser und Entity Browser der Workbench?
Antwort: Node Browser: Knotenhierarchie inkl. eigener Subknoten. Entity Browser: Actions des Enhancement Object bzw. des gewählten Knotens.
Quelle: Enhancement Guide 3.3.1

## Karte
Frage: Welches Konstanten-Interface hat das Enhancement Object `ZENH_TOR` in U20?
Antwort: `ZIF_ENH_TOR_C`; die TOR selbst hat `/SCMTMS/IF_TOR_C`.
Quelle: U20 Mandant 510 (/BOBF/OBM_OBJ)

## Karte
Frage: Was enthält die Combined Structure eines Knotens zusätzlich zu den Daten?
Antwort: Die BOPF-Schlüssel `KEY`, `PARENT_KEY`, `ROOT_KEY` (in U20 Include `/BOBF/S_FRW_KEY_INCL`).
Quelle: Enhancement Guide 3.3.1; U20 Mandant 510

## Karte
Frage: Wie heißen Datenbanktabelle und persistenter Extension Include der TOR-Root?
Antwort: `/SCMTMS/D_TORROT` und `/SCMTMS/INCL_EEW_TOR_ROOT`.
Quelle: U20 Mandant 510 (/BOBF/OBM_NODE)

## Karte
Frage: Wofür ist der Extension Include eines Knotens da?
Antwort: Dort werden Erweiterungsfelder per Append Structure ergänzt; persistente im persistenten, Laufzeitfelder im transienten Include.
Quelle: Enhancement Guide 3.3.1
