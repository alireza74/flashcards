---
bereich: SAP TM > Technik
lektion: T052 Eigene Determination
nummer: T052
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.10; U20 Mandant 510 (/BOBF/DET_LIST, /BOBF/DET_CONF, /BOBF/IF_CONF_C, DD07T, /BOBF/OBM_NODE); T051
---

# Lernziel

Nach dieser Lektion kannst du das passende Determination-Muster wählen, eine eigene Determination anlegen und Kundenbeispiele in U20 lesen.

# Was eine Determination tut

Eine **Determination** berechnet vor allem Daten, die sich aus anderen Attributen ableiten lassen. Bestimmende und bestimmte Attribute können im selben oder in verschiedenen Knoten liegen. Auch Werte ohne Abhängigkeit, die beim Anlegen oder Ändern automatisch gesetzt werden müssen, gehören dazu, z. B. **IDs**.

Sie hängt an einem BO-Knoten und läuft **automatisch**, sobald ihre **Triggerbedingung** erfüllt ist. Mögliche Änderungen: Anlegen, Ändern, Löschen oder Laden von Instanzen. Wann die Bedingung geprüft wird, hängt vom **Muster** ab.

Abgrenzung zu T051: Die Determination **ändert** Daten, die Validation **prüft** sie. Validations laufen immer nach Determinations.

# Die Muster

| Muster | Zeitpunkt | Zweck, Beispiel im Guide |
|---|---|---|
| A After Modify | Ende jedes Modify-Aufrufs und nach jeder Action | sofortige Reaktion, z. B. Gesamtmenge an der Root nach neuem ITEM |
| B Before Save | beim Sichern, über alle Änderungen der Transaktion | zeitaufwendige Logik, z. B. XML je geänderter Rechnung |
| C After Loading | vor erstem Zugriff auf ein transientes Attribut und nach jeder Änderung | transiente Attribute füllen, z. B. Volumen eines Items |
| D Before Retrieve | vor jedem Zugriff auf den transienten Knoten | Instanzen transienter Knoten erzeugen, z. B. Zahlungsoptionen |
| E Create Properties | Laufzeit | dynamische Properties, z. B. ITEM nach Abrechnung nicht mehr änderbar |

Before Save kann **mehrfach** laufen, wenn das Sichern scheitert. Muster E ist im Guide als neues Muster für per Enhancement Workbench angelegte Determinations vermerkt; es überschreibt statische Properties nur, wenn diese nicht final sind.

# Der Wizard

1. Knoten im Enhancement Object, Kontextmenü **Create Determination** (an erweiterbaren Standardknoten oder neuen Unterknoten).
2. **Name und Beschreibung**, z. B. `ZENH_DEMO_DET_AM`.
3. **Implementierungsklasse**, z. B. `ZCL_ENH_D_DEMO_DET_AM`, mit Interface `/BOBF/IF_FRW_DETERMINATION`.
4. **Muster** per Radiobutton.
5. **Request Nodes** mit Create/Update/Delete, nur bei A und B.
6. **Transient Node**, nur bei D.
7. **Write Nodes**: alle Knoten, die die Determination anlegt oder ändert. Sie werden vor der Ausführung zum Schreiben gesperrt.
8. **Abhängigkeiten** (Vorgänger, Nachfolger), dann **Complete** und Logik programmieren.

# Reihenfolge

Enhancement-Determinations laufen erst **nach allen Standard-Determinations**, damit die Standardlogik nicht gestört wird. Eine Reihenfolge kann man nur zwischen Enhancement-Determinations **desselben Musters** festlegen (nur A und B). Setzt man B als Vorgänger von A, trägt BOPF A automatisch als Nachfolger von B ein.

# Performance

Regel des Guides: **so viel wie nötig, so wenig wie möglich**. Alles mit gleicher Triggerbedingung und gleichem Zeitpunkt gehört in **eine** Determination. Viele einzelne Determinations erzeugen Overhead zur Laufzeit.

# In U20 nachsehen

Determinations stehen in `/BOBF/DET_LIST`, ihre Zeitpunkte in `/BOBF/DET_CONF` (`EXEC_TIME`), die Reihenfolge in `/BOBF/DET_NET`. Die Zeitpunkt-Werte sind in `/BOBF/IF_CONF_C` als Konstanten definiert, u. a. `F` After Modify, `H` Before Save, `L` Before Save Numbers, `A` After Loading, `B` Before Retrieve.

Kundenbeispiele an der Freight Order (`ZENH_TOR`):

| Determination | Knoten | `EXEC_TIME` |
|---|---|---|
| `ZDET_STOP_SEQ` | `STOP` | `F` After Modify |
| `YTM_DET_CUST_FIELDS` | `STOP` | `H` Before Save |
| `ZTM_TOR_DEL_UPD` | `ROOT` | `H` Before Save |
| `DET_HRO_LOKATIONS_ID` | `ITEM_TR` | `L` Before Save Numbers |

Alle haben `DET_CAT` = `P` (Persistent; weitere Werte: `T` Transient, `A` Admin Data, `C` Authority Check).

:::pitfall
Before Save für zeitaufwendige Logik, After Modify nur, wenn sofort reagiert werden muss.
:::

:::pitfall
Eine eigene Determination kann nicht vor einer Standard-Determination laufen: Enhancement-Determinations kommen immer danach.
:::

# Quiz

:::quiz
Frage: Welches Muster empfiehlt der Guide für zeitaufwendige Logik ohne Sofortbedarf?
- [ ] After Modify
- [x] Before Save
- [ ] Before Retrieve
:::

:::quiz
Frage: Wozu dienen Write Nodes?
- [x] Sie benennen die Knoten, die die Determination ändert; diese werden vorher zum Schreiben gesperrt
- [ ] Sie lösen die Determination aus
- [ ] Sie legen die Reihenfolge fest
:::

:::quiz
Frage: Zwischen welchen Determinations kann man eine Reihenfolge festlegen?
- [ ] Zwischen eigener und Standard-Determination
- [x] Zwischen Enhancement-Determinations desselben Musters (A oder B)
- [ ] Zwischen beliebigen Determinations
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.10 "Creating Determinations".
- U20 Mandant 510: `/BOBF/DET_LIST`, `/BOBF/DET_CONF`, `/BOBF/DET_NET`, `/BOBF/IF_CONF_C`, `DD07T` zu `/BOBF/DET_CAT`, `/BOBF/OBM_NODE`.
- T051 Eigene Konsistenz-Validation.

## Karte
Frage: Wozu dient eine Determination?
Antwort: Sie berechnet Daten, die aus anderen Attributen ableitbar sind, oder setzt Werte wie IDs automatisch beim Anlegen oder Ändern.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Welches Interface implementiert die Klasse einer Determination?
Antwort: `/BOBF/IF_FRW_DETERMINATION`.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wann wird die Triggerbedingung einer After-Modify-Determination geprüft?
Antwort: Am Ende jedes Modify-Aufrufs und nach jeder Action.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Was ist bei Before-Save-Determinations zu beachten?
Antwort: Sie prüfen alle Änderungen der Transaktion beim Sichern und können mehrfach laufen, wenn das Sichern scheitert.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wozu dient das Muster After Loading?
Antwort: Transiente Attribute persistenter Knoten füllen, vor dem ersten Zugriff und nach jeder Änderung, z. B. das Volumen eines Items.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wozu dient das Muster Before Retrieve?
Antwort: Instanzen eines transienten Knotens vor jedem Zugriff anlegen, ändern oder löschen.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Was macht eine Determination mit dem Muster Create Properties?
Antwort: Sie setzt dynamische Properties zur Laufzeit und überschreibt statische, sofern diese nicht final sind.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Für welche Muster pflegt man Request Nodes, für welches einen Transient Node?
Antwort: Request Nodes nur bei After Modify und Before Save; Transient Node nur bei Before Retrieve.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Was bewirken Write Nodes einer Determination?
Antwort: Sie benennen die Knoten, die sie anlegt oder ändert; diese werden vor der Ausführung zum Schreiben gesperrt.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wann laufen Enhancement-Determinations im Verhältnis zu Standard-Determinations?
Antwort: Erst nach allen Standard-Determinations, damit die Standardlogik nicht gestört wird.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Welche Performance-Regel nennt der Guide für Determinations?
Antwort: So viel wie nötig, so wenig wie möglich; gleiche Triggerbedingung und gleicher Zeitpunkt in einer Determination bündeln.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: In welchen Tabellen stehen Determinations und ihre Zeitpunkte?
Antwort: `/BOBF/DET_LIST` (Determinations), `/BOBF/DET_CONF` (`EXEC_TIME`), `/BOBF/DET_NET` (Reihenfolge).
Quelle: U20 Mandant 510

## Karte
Frage: Was bedeuten `EXEC_TIME` `F` und `H` in `/BOBF/DET_CONF`?
Antwort: `F` After Modify, `H` Before Save (Konstanten in `/BOBF/IF_CONF_C`).
Quelle: U20 Mandant 510 (/BOBF/IF_CONF_C)
