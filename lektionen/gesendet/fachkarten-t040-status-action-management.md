---
bereich: SAP TM > Technik
lektion: T040 Status- und Action-Management
nummer: T040
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.4.4; U20 Mandant 510 (/BOBF/CONF_UI, /BSAM/VC_STM, /BOBF/STA_SCHEMA, /BOBF/STA_VAR, /BOBF/OBM_GROUP, Domäne /SCMTMS/CONSISTENCY_STATUS); T036, T039
---

# Lernziel

Nach dieser Lektion kennst du die zwei Wege für eigene Status in TM (manuell mit Determination oder mit Status & Action Management), weißt, wie eine Konsistenzgruppe eine Validation einen Status setzen oder das Sichern verhindern lässt, und kennst die beteiligten Elemente und Tabellen.

# Zwei Wege für Status

**Status & Action Management (SAM)** ist eine Wiederverwendungskomponente, die TM weiter nutzt.

Seit TM 8.0 gibt es zusätzlich den **manuellen Weg**: ein Statusattribut am BO-Knoten und eine Determination (T036), die den Status aus den aktuellen BO-Daten ermittelt. Vorteil: Kunden und Partner können mit den normalen BOPF-Erweiterungstechniken eigene Statusattribute ergänzen.

Empfehlung des Guide für Kunden und Partner: den manuellen Weg **zuerst** prüfen. Attribut und Determination lassen sich im Enhancement Workbench anlegen. Es kann aber Fälle geben, in denen SAM zur Lösung hilft; der Guide zeigt zwei mit Konsistenzgruppen.

In U20 hat die TOR in `/BOBF/STA_VAR` keine Statusvariable; andere TM-BOs schon, z. B. `ARCHIVING` (`/SCMTMS/TAL`) oder `STATUS` (`/SCMTMS/FREIGHTAGREEMENT`).

# Das Problem: Validations ändern nichts

Validations prüfen nur, Daten ändern nur Determinations (T039: kein `io_modify`). Soll das **Ergebnis einer Validation** trotzdem ein Statusattribut setzen, ordnet man die Validation einer **Konsistenzgruppe** zu.

# Fall 1: Konsistenzgruppe setzt einen Status

Beispiel des Guide am Knoten `ITEM` der Forwarding Order (`/SCMTMS/TRQ`): Eine Validation prüft beim Sichern die Items und der Status jedes Items wird auf "inkonsistent" oder "konsistent" gesetzt.

Beteiligte Elemente:

| Schritt | Element | Beispiel |
|---|---|---|
| 1 | Erweiterungsfeld für den Status | `ZENH_CONS_STATUS`, Typ `/SCMTMS/CONSISTENCY_STATUS` |
| 2 | Action als reiner Auslöser (ohne Implementierung) | `ZENH_SET_CONS_STATUS` |
| 3 | Konsistenz-Validation | `ZENH_VAL_ITEM_CONS_STATUS`, Klasse `ZCL_ENH_V_ITEM_CONS` |
| 4 | Statusvariable, Kategorie "Consistency Status (3 states)", Related Attribute = Feld aus 1 | `ZENH_ITEM_CONS` |
| 5 | Statusschema (max. 10 Zeichen) | `ZENH_ISS` |
| 6 | Schemadetails im View-Cluster `/BSAM/VC_STM` (SM34) | Statuswerte, Action, Precondition, Effect |
| 8 | Konsistenzgruppe mit Node, Action und Statusvariable; Validation zuordnen | `ZENH_CONS_GROUP` |

Die GUID des Schemas für Schritt 6 steht in `/BOBF/STA_SCHEMA` (Felder `NAME`, `SCHEMA_NAME`, `STA_SCHEMA_KEY`). In U20 hat die TOR dort das Schema `DEFAULT`.

Statuswerte im Beispiel:

| Wert | Text | Initial |
|---|---|---|
| leer | Undefined | nein |
| `01` | Check Pending | ja |
| `02` | Check Inconsistent | nein |
| `03` | Check Consistent | nein |

Der leere Wert wird wie `01` behandelt. Darum funktioniert das Beispiel auch für bestehende Items ohne eigene Determination oder Datenmigration. Die Domäne `/SCMTMS/CONSISTENCY_STATUS` hat in U20 die Werte `01` Check Is Pending, `02` Inconsistent, `03` Consistent.

Die Validation gibt im Beispiel Items mit Tara > 2000 als `et_failed_key` zurück. Test: Tara von 1.700 auf 2.500, Enter -> `01`; Sichern -> `02`; auf 1.500 ändern, Sichern -> `03`.

:::pitfall
Action und Konsistenzgruppe lassen sich nicht im Enhancement Workbench anlegen. Der Guide nutzt `/BOBF/CONF_UI` mit dem Kommando `DEBUG` im Enhancement Object. Das Popup warnt: nur für den Support gedacht, kann zu Inkonsistenzen und korruptem Modell führen. Mit Vorsicht verwenden.
:::

# Fall 2: Konsistenzgruppe verhindert das Sichern

Eine zweite Konsistenzgruppe `ZENH_CONS_GROUP_SAVE` bekommt **keinen** Knoten, **keine** Action und **keine** Statusvariable, nur dieselbe Validation. Liefert die Validation fehlgeschlagene Schlüssel, wird das Sichern verhindert; die Meldung steht im Nachrichtenprotokoll.

Merke: Konsistenzgruppe **mit** Statusvariable setzt einen Status, Konsistenzgruppe **ohne** verhindert das Sichern.

# In U20 nachsehen

- Transaktion `/BOBF/CONF_UI` "BOPF: Geschäftsobjektkonfiguration".
- `/BOBF/OBM_GROUP`: Gruppen mit `GROUP_CAT`, `NODE_KEY`, `ACT_KEY`, `STATUS_VARIABLE`.
- Die TOR-Gruppe `TOR_VALIDATION` (T039) ist eine Consistency Group ohne Knoten, Action und Statusvariable, also aufgebaut wie Fall 2.

# Quiz

:::quiz
Frage: Welchen Weg für eigene Status empfiehlt der Guide Kunden und Partnern zuerst?
- [x] Statusattribut plus Determination
- [ ] Status & Action Management mit Statusschema
- [ ] Modifikation des Standardknotens
:::

:::quiz
Frage: Eine Konsistenzgruppe hat weder Knoten noch Action noch Statusvariable. Was bewirkt sie?
- [ ] Sie setzt den Status auf "inconsistent".
- [x] Sie verhindert das Sichern, wenn eine zugeordnete Validation fehlschlägt.
- [ ] Nichts.
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.4.4 "Status & Action Management (Consistency Groups)".
- U20 Mandant 510: Transaktion `/BOBF/CONF_UI`, View-Cluster `/BSAM/VC_STM` (VCLDIR), Tabellen `/BOBF/STA_SCHEMA`, `/BOBF/STA_VAR`, `/BOBF/OBM_GROUP`, Domäne `/SCMTMS/CONSISTENCY_STATUS`.
- T036 Determinations, T039 Konsistenz-Validations.

## Karte
Frage: Welche zwei Wege gibt es in TM für Status?
Antwort: Status & Action Management (SAM) und seit TM 8.0 den manuellen Weg: Statusattribut am Knoten plus Determination.
Quelle: Enhancement Guide 3.4.4

## Karte
Frage: Welchen Status-Weg empfiehlt der Enhancement Guide Kunden und Partnern zuerst, und warum?
Antwort: Den manuellen Weg (Attribut + Determination); er geht mit den normalen BOPF-Erweiterungstechniken im Enhancement Workbench.
Quelle: Enhancement Guide 3.4.4

## Karte
Frage: Wie bringt man eine Validation dazu, einen Status zu setzen, obwohl Validations nichts ändern?
Antwort: Man ordnet sie einer Konsistenzgruppe mit Knoten, Action und Statusvariable zu.
Quelle: Enhancement Guide 3.4.4

## Karte
Frage: Welche Elemente braucht Fall 1 (Konsistenzgruppe setzt Status)?
Antwort: Statusfeld, Action als Auslöser, Konsistenz-Validation, Statusvariable, Statusschema mit Details in `/BSAM/VC_STM`, Konsistenzgruppe.
Quelle: Enhancement Guide 3.4.4

## Karte
Frage: Was ist besonders an der Action `ZENH_SET_CONS_STATUS` im Beispiel?
Antwort: Sie hat keine Implementierung, sondern dient nur als Auslöser im SAM.
Quelle: Enhancement Guide 3.4.4

## Karte
Frage: Womit legt der Guide Action und Konsistenzgruppe an, die der Enhancement Workbench nicht kann?
Antwort: `/BOBF/CONF_UI`, im Enhancement Object Kommando `DEBUG`; laut Popup nur für Support, Risiko inkonsistentes Modell.
Quelle: Enhancement Guide 3.4.4; U20 Mandant 510 (Transaktion vorhanden)

## Karte
Frage: Wo pflegt man die Details eines Statusschemas, und woher kommt die Schema-GUID?
Antwort: View-Cluster `/BSAM/VC_STM` (SM34); GUID aus `/BOBF/STA_SCHEMA`, Feld `STA_SCHEMA_KEY`.
Quelle: Enhancement Guide 3.4.4; U20 Mandant 510

## Karte
Frage: Wie lang darf der Name eines Statusschemas im Beispiel höchstens sein?
Antwort: 10 Zeichen, weil das Feld im View-Cluster nur 10 Zeichen fasst.
Quelle: Enhancement Guide 3.4.4

## Karte
Frage: Warum pflegt das Beispiel zusätzlich einen leeren Statuswert?
Antwort: Leer wird wie `01` Check Pending behandelt; so klappt es für bestehende Instanzen ohne Determination oder Migration.
Quelle: Enhancement Guide 3.4.4

## Karte
Frage: Welche Werte hat die Domäne `/SCMTMS/CONSISTENCY_STATUS`?
Antwort: `01` Check Is Pending, `02` Inconsistent, `03` Consistent.
Quelle: U20 Mandant 510

## Karte
Frage: Wie baut man eine Konsistenzgruppe, die das Sichern verhindert?
Antwort: Group Category Consistency Group, ohne Knoten, Action und Statusvariable; Validation zuordnen.
Quelle: Enhancement Guide 3.4.4

## Karte
Frage: Welche Felder von `/BOBF/OBM_GROUP` zeigen, ob eine Gruppe einen Status setzt?
Antwort: `NODE_KEY`, `ACT_KEY`, `STATUS_VARIABLE`; bei `TOR_VALIDATION` alle leer bzw. initial.
Quelle: U20 Mandant 510; Enhancement Guide 3.4.4

## Karte
Frage: Hat die TOR in U20 BOPF-Statusvariablen?
Antwort: Nein, `/BOBF/STA_VAR` hat für den TOR-`BO_KEY` keine Zeile; andere TM-BOs schon (z. B. `/SCMTMS/FREIGHTAGREEMENT` `STATUS`).
Quelle: U20 Mandant 510
