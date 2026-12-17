---
bereich: SAP TM > Technik
lektion: T036 Determinations: Arten
nummer: T036
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.10; U20 Mandant 510 (/BOBF/IF_FRW_DETERMINATION, /BOBF/IF_CONF_C, /BOBF/DET_LIST, /BOBF/DET_CONF); T024
---

# Lernziel

Nach dieser Lektion weißt du, wozu eine Determination dient, welche Muster es gibt, wofür du welches nimmst und wie die Implementierungsklasse aussieht. Du findest die Determinations der Freight Order in U20 und erkennst ihr Muster.

# Was eine Determination ist

Eine Determination berechnet vor allem Daten, die sich aus anderen Attributen ableiten lassen. Die bestimmenden und die bestimmten Attribute können im selben Knoten oder in verschiedenen Knoten liegen. Es gibt auch Werte ohne solche Abhängigkeit, die beim Anlegen oder Ändern trotzdem automatisch gesetzt werden müssen, zum Beispiel IDs.

Eine Determination hängt an einem BO-Knoten und enthält interne, ändernde Geschäftslogik. BOPF führt sie automatisch aus, sobald ihre Triggerbedingung erfüllt ist. Auslöser sind Änderungen: Anlegen, Ändern, Löschen oder Laden von Knoteninstanzen. Wann BOPF die Bedingung prüft, hängt vom Muster ab.

:::pitfall
Der Enhancement Guide schreibt "four supported determination patterns", zählt dann aber A bis E auf, also fünf. Diese Lektion folgt der Aufzählung.
:::

# Die fünf Muster des Enhancement Guide

**A After Modify** (abhängige Daten sofort nach der Änderung): BOPF prüft die Bedingung am Ende jedes Modify-Roundtrips, also nach jedem einzelnen Modify-Aufruf des Konsumenten, und nach jeder Action. Beispiel: Kommt ein neues ITEM an die Freight Order, wird die Gesamtmenge am ROOT sofort neu gerechnet, damit die Oberfläche sie zeigt. Ist die Logik zeitaufwendig und muss nicht sofort laufen, empfiehlt der Guide Before Save.

**B Before Save** (abhängige Daten vor dem Sichern): BOPF prüft die Bedingung, wenn die ganze Transaktion gesichert wird, und wertet dabei alle Änderungen der Transaktion aus. Scheitert das Sichern, kann die Determination mehrfach laufen. Empfohlen für zeitaufwendige Logik. Beispiel: Zu jeder geänderten Rechnung eine XML-Datei erzeugen, einmal vor dem Sichern für alle.

**C After Loading** (transiente Attribute persistenter Knoten füllen): läuft vor dem ersten Zugriff auf ein transientes Attribut und nach jeder Änderung einer Instanz. Beispiel: Volumen eines FO-Items aus Länge, Breite, Höhe und Menge.

**D Before Retrieve** (Instanzen transienter Knoten ableiten): läuft vor jedem Zugriff auf den zugeordneten transienten Knoten und darf dessen Instanzen anlegen, ändern oder löschen. Sie muss dafür sorgen, dass die Instanzen konsistent sind. Beispiel: Zahlungsoptionen im Forwarding Settlement, die in einem anderen System liegen.

**E Create Properties**: setzt dynamische Properties zur Laufzeit und überstimmt die statischen, sofern diese nicht final sind (T024). Beispiel: Nach der Abrechnung einer Forwarding Order wird `UPDATE_ENABLED` am ITEM auf false gesetzt.

# Die Implementierungsklasse

Die Klasse einer Determination implementiert `/BOBF/IF_FRW_DETERMINATION`. In U20 hat das Interface drei Methoden:

| Methode | Zweck |
|---|---|
| `CHECK_DELTA` | optional (`DEFAULT IGNORE`); darf `ct_key` um Instanzen ohne Bedarf verkleinern |
| `CHECK` | optional (`DEFAULT IGNORE`); ebenso `ct_key` verkleinern |
| `EXECUTE` | die eigentliche Logik |

```abap
METHODS execute
  IMPORTING is_ctx        TYPE /bobf/s_frw_ctx_det
            it_key        TYPE /bobf/t_frw_key
            io_read       TYPE REF TO /bobf/if_frw_read
            io_modify     TYPE REF TO /bobf/if_frw_modify
  EXPORTING eo_message    TYPE REF TO /bobf/if_frw_message
            et_failed_key TYPE /bobf/t_frw_key
  RAISING   /bobf/cx_frw.
```

# Muster und Kategorie in U20

Die Konstanten stehen in `/BOBF/IF_CONF_C`. Für die fünf Muster des Guide:

| Muster | Konstante | Wert |
|---|---|---|
| A After Modify | `sc_detpattern_after_modify` | `M` |
| B Before Save | `sc_detpattern_before_save` | `B` |
| C After Loading | `sc_detpattern_fill_trans_attr` | `A` |
| D Before Retrieve | `sc_detpattern_set_trans_node` | `T` |
| E Create Properties | `sc_detpattern_create_property` | `P` |

U20 kennt insgesamt elf `SC_DETPATTERN_*`, u. a. auch Nummernvergabe, während des Sicherns, nach erfolgreichem und nach gescheitertem Sichern.

Daneben hat jede Determination eine **Kategorie** (`SC_DETCAT_*`): `P` Persistent, `T` Transient, `A` Admin Data, `C` Authority Check.

Die Determinations stehen in `/BOBF/DET_LIST` (u. a. `DET_NAME`, `NODE_KEY`, `DET_CAT`, `DET_PATTERN`, `DET_CLASS`). Bei der TOR ist `DET_PATTERN` leer; der Zeitpunkt steht in `/BOBF/DET_CONF-EXEC_TIME` (mehr in T037).

# Beispiele aus der Freight Order (U20)

| Determination | Kategorie | Klasse | `EXEC_TIME` |
|---|---|---|---|
| `ASGN_ROOT_AM` | P | `/SCMTMS/CL_TOR_D_ASGN_ROOT_AM` | `F` After Modify |
| `DET_ROOT_BS` | P | `/SCMTMS/CL_TOR_D_ROOT_BS` | `H` Before Save |
| `DET_ROOT_AL` | T | `/SCMTMS/CL_TOR_D_ROOT_AL` | `A` After Loading |
| `DET_PROP_ROOT_BR` | T | `/SCMTMS/CL_TOR_D_PROPERTY_BR` | `B` Before Retrieve |

`DET_PROP_ROOT_BR` passt zu T024: Property-Determinations laufen Before Retrieve.

# Quiz

:::quiz
Frage: Eine eigene Logik erzeugt für jede geänderte Freight Order eine aufwendige Datei. Sofortige Anzeige ist nicht nötig. Welches Muster?
- [ ] After Modify
- [x] Before Save
- [ ] Before Retrieve
:::

:::quiz
Frage: Ein transientes Attribut "Volumen" am ITEM soll aus Länge, Breite, Höhe und Menge berechnet werden. Welches Muster?
- [x] After Loading
- [ ] Before Save
- [ ] Create Properties
:::

:::quiz
Frage: Welche Methode von `/BOBF/IF_FRW_DETERMINATION` muss man implementieren?
- [ ] `CHECK`
- [ ] `CHECK_DELTA`
- [x] `EXECUTE`
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.10 "Creating Determinations".
- U20 Mandant 510: Interface `/BOBF/IF_FRW_DETERMINATION`, `/BOBF/IF_CONF_C`, Tabellen `/BOBF/DET_LIST`, `/BOBF/DET_CONF`, DD07T Domäne `/BOBF/DET_CAT`.
- T024 Properties.

## Karte
Frage: Wozu dient eine BOPF-Determination?
Antwort: Sie berechnet Daten, die sich aus anderen Attributen ableiten lassen, oder setzt Werte wie IDs automatisch beim Anlegen oder Ändern.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wann führt BOPF eine Determination aus?
Antwort: Automatisch, sobald ihre Triggerbedingung erfüllt ist; wann geprüft wird, hängt vom Muster ab. Auslöser: Anlegen, Ändern, Löschen, Laden.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Welche fünf Determination-Muster beschreibt der Enhancement Guide?
Antwort: After Modify, Before Save, After Loading, Before Retrieve, Create Properties.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wann prüft BOPF die Triggerbedingung einer After-Modify-Determination?
Antwort: Am Ende jedes Modify-Roundtrips und nach jeder Action.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Was ist bei Before Save anders als bei After Modify?
Antwort: Geprüft wird erst beim Sichern der Transaktion, über alle Änderungen der Transaktion; empfohlen für zeitaufwendige Logik. Scheitert das Sichern, kann sie mehrfach laufen.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wofür sind After Loading und Before Retrieve da?
Antwort: After Loading füllt transiente Attribute persistenter Knoten; Before Retrieve legt Instanzen transienter Knoten an, ändert oder löscht sie, vor jedem Zugriff auf den Knoten.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Welchen Zählfehler hat der Enhancement Guide bei den Determination-Mustern?
Antwort: Er nennt "four supported determination patterns", zählt aber A bis E, also fünf, auf.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Welches Interface implementiert eine Determination-Klasse, und welche Methoden hat es in U20?
Antwort: `/BOBF/IF_FRW_DETERMINATION`: `CHECK_DELTA` und `CHECK` (beide `DEFAULT IGNORE`) sowie `EXECUTE`.
Quelle: U20 Mandant 510, `/BOBF/IF_FRW_DETERMINATION`

## Karte
Frage: Was bekommt `EXECUTE` einer Determination, und was gibt es zurück?
Antwort: `is_ctx` (`/BOBF/S_FRW_CTX_DET`), `it_key`, `io_read`, `io_modify`; zurück `eo_message`, `et_failed_key`.
Quelle: U20 Mandant 510, `/BOBF/IF_FRW_DETERMINATION`

## Karte
Frage: Welche Werte haben die `SC_DETPATTERN_*`-Konstanten für die fünf Muster des Enhancement Guide?
Antwort: After Modify `M`, Before Save `B`, After Loading (`FILL_TRANS_ATTR`) `A`, Before Retrieve (`SET_TRANS_NODE`) `T`, Create Properties `P`.
Quelle: U20 Mandant 510, `/BOBF/IF_CONF_C`

## Karte
Frage: Welche Determination-Kategorien gibt es?
Antwort: `P` Persistent, `T` Transient, `A` Admin Data, `C` Authority Check.
Quelle: U20 Mandant 510, `/BOBF/IF_CONF_C`, Domäne `/BOBF/DET_CAT`

## Karte
Frage: Wo stehen die Determinations eines BO mit Klasse und Kategorie, und wo der Zeitpunkt bei der TOR?
Antwort: `/BOBF/DET_LIST` (`DET_NAME`, `DET_CAT`, `DET_CLASS`); bei der TOR ist `DET_PATTERN` leer, der Zeitpunkt steht in `/BOBF/DET_CONF-EXEC_TIME`.
Quelle: U20 Mandant 510

## Karte
Frage: Welche Kategorie und welchen Zeitpunkt hat die TOR-Determination `DET_PROP_ROOT_BR`?
Antwort: Kategorie `T` (Transient), `EXEC_TIME` `B` (Before Retrieve); Klasse `/SCMTMS/CL_TOR_D_PROPERTY_BR`.
Quelle: U20 Mandant 510, `/BOBF/DET_LIST`, `/BOBF/DET_CONF`
