---
bereich: SAP TM > Technik
lektion: T054 Eigenes Business Object
nummer: T054
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.12; U20 Mandant 510 (/BOBF/OBM_OBJ, /BOBF/OBM_NODE, TADIR); T047, T051-T053
---

# Lernziel

Nach dieser Lektion kannst du mit der Enhancement Workbench ein eigenes BOPF-Business-Object anlegen und weißt, welche Objekte dabei entstehen.

# Eigene BOs statt Erweiterung

Ab NetWeaver 7.31 SP06 (auch 7.02 SP11) können Kunden und Partner mit der **Enhancement Workbench** (Transaktion `/BOBF/CUST_UI`) **eigene Business Objects** anlegen und vollständig selbst implementieren.

Für Knoten, Strukturen und Knotenelemente (Queries, Actions, Determinations, Validations) nutzt man **dieselben Funktionen** wie bei der Erweiterung von Standard-BOs (T047-T053).

# Der Wizard

1. In der Enhancement Workbench Button **Custom Business Object** (F2).
2. **Namensraum, Präfix, Name, Beschreibung**, z. B. `Z`, `CUST`, `DEMO_BO`. Danach Name des **Konstanten-Interfaces**; **Propose Name** schlägt einen Namen nach BOPF-Konvention vor, z. B. `ZIF_CUST_DEMO_BO_C`.
3. **Root-Knoten**: Der erste Knoten ist immer die Root, empfohlener Name `ROOT`. Dazu die **persistente** Struktur (z. B. `ZSCUST_ROOT_D`) und bei Bedarf die **transiente** (z. B. `ZSCUST_ROOT_DT`).
4. Persistente Struktur per Doppelklick in **SE11** anlegen, z. B. `TOR_ID`, `TOR_CAT`, `TOR_TYPE` und `.INCLUDE /BOFU/S_ADMIN_DATA`.
5. Transiente Struktur ebenso, z. B. `RUNTIME_STATUS`, `LAST_CHANGED`.
6. Namen für **kombinierte Struktur** (`ZSCUST_ROOT_K`), **kombinierten Tabellentyp** (`ZTCUST_ROOT_K`) und **Datenbanktabelle** (`ZDCUST_ROOT`).
7. **Complete**: Der Wizard erzeugt kombinierte Strukturen, die DB-Tabelle der Root und das Konstanten-Interface.

Die kombinierte Struktur enthält neben den Datenattributen die technischen Schlüssel `KEY`, `PARENT_KEY` und `ROOT_KEY`; sie wird automatisch erzeugt.

# Danach

Ein eigenes BO wird wie jedes BOPF-BO über **Service Manager** und **Transaction Manager** angesprochen. Es erscheint auch in Transaktion **`/BOBF/CONF_UI`**. Dort kann man Dinge pflegen, die der Business Object Builder der Enhancement Workbench nicht unterstützt, z. B. **BO-übergreifende Assoziationen** zu Standard-BOs.

# In U20 nachsehen

BOs stehen in `/BOBF/OBM_OBJ` (mit Konstanten-Interface in `CONST_INTERFACE`); `EXTENSION` = `X` kennzeichnet ein Enhancement Object, kein eigenes BO. Ein eigenes Kunden-BO in U20 ist `ZWAREHOUSE_ORDER` mit dem Konstanten-Interface `ZIF_TC_BO_WAREHOUSE_INTERFACE`. Seine persistenten Knoten in `/BOBF/OBM_NODE`:

| Knoten | Kombinierte Struktur | Persistente Struktur | Tabellentyp | DB-Tabelle |
|---|---|---|---|---|
| `ROOT` | `ZWH_ORDER_S_ROOT_K` | `ZWH_ORDER_S_ROOT_D` | `ZWH_ORDER_T_ROOT_K` | `ZWH_ORDER_D_ROOT` |
| `ARTICLE` | `ZWH_ORDER_S_ROOT_ARTICLE_K` | `ZWH_ORDER_S_ROOT_ARTICLE_D` | `ZWH_ORDER_T_ROOT_ARTICLE_K` | `ZWH_ORDER_D_ARTC` |

Das Muster aus dem Guide ist erkennbar: `_D` für die Daten, `_K` für die kombinierte Struktur, eigene DB-Tabelle je persistentem Knoten.

| Transaktion | Zweck |
|---|---|
| `/BOBF/CUST_UI` | BOPF Enhancement Workbench |
| `/BOBF/CONF_UI` | BOPF Geschäftsobjektkonfiguration |
| `/BOBF/TEST_UI` | BOPF Test-Business-Objekt |

:::pitfall
Für die selbst angelegten Strukturen immer die Erweiterungskategorie "Can be enhanced (character-type or numeric)" wählen.
:::

:::pitfall
Nicht jedes Z-BO in `/BOBF/OBM_OBJ` ist ein eigenes BO: `EXTENSION` = `X` heißt Enhancement Object zu einem Standard-BO.
:::

# Quiz

:::quiz
Frage: Welcher Knoten ist immer der erste Knoten eines eigenen BOs?
- [x] Die Root (empfohlener Name `ROOT`)
- [ ] Ein Item-Knoten
- [ ] Der Lock-Knoten
:::

:::quiz
Frage: Welche technischen Schlüssel enthält die kombinierte Struktur zusätzlich?
- [ ] Nur `KEY`
- [x] `KEY`, `PARENT_KEY`, `ROOT_KEY`
- [ ] `DB_KEY` und `BO_KEY`
:::

:::quiz
Frage: Wo pflegt man BO-übergreifende Assoziationen zu Standard-BOs?
- [ ] In der Enhancement Workbench
- [x] In Transaktion `/BOBF/CONF_UI`
- [ ] In SE11
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.12 "Creating custom Business Objects".
- U20 Mandant 510: `/BOBF/OBM_OBJ`, `/BOBF/OBM_NODE` (`ZWAREHOUSE_ORDER`), TADIR (Transaktionen `/BOBF/CUST_UI`, `/BOBF/CONF_UI`, `/BOBF/TEST_UI`).
- T047 Eigener Unterknoten, T051-T053.

## Karte
Frage: Ab welchem NetWeaver-Stand können Kunden eigene BOs mit der Enhancement Workbench anlegen?
Antwort: Ab NW 7.31 SP06 (auch 7.02 SP11).
Quelle: Enhancement Guide 3.3.12

## Karte
Frage: Womit baut man Knoten, Actions, Determinations, Validations und Queries eines eigenen BOs?
Antwort: Mit denselben Funktionen der Enhancement Workbench wie bei der Erweiterung von Standard-BOs.
Quelle: Enhancement Guide 3.3.12

## Karte
Frage: Wie startet man den Wizard für ein eigenes BO?
Antwort: In der Enhancement Workbench mit dem Button "Custom Business Object" (F2).
Quelle: Enhancement Guide 3.3.12

## Karte
Frage: Was hilft beim Namen des Konstanten-Interfaces eines neuen BOs?
Antwort: Der Button "Propose Name" schlägt einen Namen nach BOPF-Konvention vor, z. B. `ZIF_CUST_DEMO_BO_C`.
Quelle: Enhancement Guide 3.3.12

## Karte
Frage: Welche Strukturen gibt man für den Root-Knoten an?
Antwort: Die persistente Struktur und bei Bedarf eine transiente, z. B. `ZSCUST_ROOT_D` und `ZSCUST_ROOT_DT`.
Quelle: Enhancement Guide 3.3.12

## Karte
Frage: Welche technischen Felder ergänzt die kombinierte Struktur?
Antwort: `KEY`, `PARENT_KEY` und `ROOT_KEY`; die Struktur wird beim Abschluss automatisch erzeugt.
Quelle: Enhancement Guide 3.3.12

## Karte
Frage: Welche Erweiterungskategorie wählt man für die Knotenstrukturen?
Antwort: "Can be enhanced (character-type or numeric)".
Quelle: Enhancement Guide 3.3.12

## Karte
Frage: Was erzeugt der Wizard beim Klick auf Complete?
Antwort: Die kombinierten Strukturen und Tabellentypen, die DB-Tabelle für die Root und das Konstanten-Interface.
Quelle: Enhancement Guide 3.3.12

## Karte
Frage: Wie greift man auf ein eigenes BO zu?
Antwort: Wie auf jedes BOPF-BO, über Service Manager und Transaction Manager.
Quelle: Enhancement Guide 3.3.12

## Karte
Frage: Wofür braucht man bei eigenen BOs noch `/BOBF/CONF_UI`?
Antwort: Für Elemente, die die Enhancement Workbench nicht unterstützt, z. B. BO-übergreifende Assoziationen zu Standard-BOs.
Quelle: Enhancement Guide 3.3.12

## Karte
Frage: Wie unterscheidet man in `/BOBF/OBM_OBJ` ein eigenes BO von einem Enhancement Object?
Antwort: Am Feld `EXTENSION`: `X` = Enhancement Object, leer = eigenständiges BO.
Quelle: U20 Mandant 510 (/BOBF/OBM_OBJ)

## Karte
Frage: Nenne ein eigenes Kunden-BO in U20 mit Root-Tabelle.
Antwort: `ZWAREHOUSE_ORDER`; Root-Knoten mit DB-Tabelle `ZWH_ORDER_D_ROOT`, kombinierter Struktur `ZWH_ORDER_S_ROOT_K`.
Quelle: U20 Mandant 510 (/BOBF/OBM_NODE)

## Karte
Frage: Welche Transaktionen gehören zu BOPF-Erweiterung, -Konfiguration und -Test?
Antwort: `/BOBF/CUST_UI` Enhancement Workbench, `/BOBF/CONF_UI` Konfiguration, `/BOBF/TEST_UI` Test.
Quelle: U20 Mandant 510 (TADIR)
