---
bereich: SAP TM > Technik
lektion: T053 Eigene Query
nummer: T053
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.11; U20 Mandant 510 (/BOBF/OBM_QUERY, DD07T, SEOMETAREL)
---

# Lernziel

Nach dieser Lektion kannst du den passenden Query-Typ wählen, eine eigene Query an einem TM-Knoten anlegen und Queries in U20 lesen.

# Was eine Query ist

**Queries** sind der Einstiegspunkt in ein Business Object. Sie suchen Instanzen eines Knotens und liefern deren **Schlüssel**, bei Bedarf mit den Daten. Jede Query hat eine **Datenstruktur für die Suchkriterien**; der Aufrufer übergibt sie mit konkreten Werten.

Eigene Queries kann man an **erweiterbare Standardknoten** und an **neue Unterknoten** hängen.

# Drei Typen

| Typ | Suchkriterien | Ergebnis | Klasse |
|---|---|---|---|
| Node Attribute Query | Attribute des zugeordneten Knotens | Schlüssel (und Daten) passender Instanzen | nicht nötig |
| Custom Query | beliebiger Datentyp | Schlüssel (und Daten) passender Instanzen | nötig |
| Custom Query als Generic Result Query | beliebiger Datentyp | beliebiger Ergebnistyp und Ergebnistabellentyp | nötig |

- **Node Attribute Query:** Wertvergleiche und Bereiche auf Knotenattributen. Nur **modelliert**, generisch umgesetzt. Empfohlen, wann immer keine komplexe Logik nötig ist.
- **Custom Query:** eigene Logik in einer Klasse; nötig für eigene Parameter oder Logik, die mehr ist als ein Attributvergleich.
- **Generic Result Query:** Ergebnis frei, z. B. Daten aus mehreren Knoten zusammengeführt, oder eine Query an `ROOT`, die `ITEM`-Instanzen liefert. Laut Guide Grundlage jeder POWL in SAP TM.

# Der Wizard

1. Knoten im Enhancement Object, Kontextmenü **Create Query** (Beispiel: `ZENH_ROOT_SUBNODE` in `ZENH_TOR`).
2. **Name und Beschreibung**, z. B. `ZENH_DEMO_NA_QUERY`, `ZENH_DEMO_CUST_QUERY`, `ZENH_DEMO_GENRES_QUERY`.
3. **Typ** wählen. Bei Node Attribute Query weiter mit Complete.
4. Nur Custom Query: **Klasse** (`ZCL_ENH_Q_DEMO_CUST_QUERY`) und **Datentyp** (`ZENH_S_Q_DEMO_CUST_QUERY`, z. B. mit `TOR_ID`, `TOR_CAT`, `TOR_TYPE`). Die Klasse muss `/BOBF/IF_FRW_QUERY` implementieren; der Wizard weist das Interface beim Abschluss automatisch zu.
5. Nur Generic Result Query: **Ergebnistyp** und **Ergebnistabellentyp**.
6. **Complete**, danach Logik in der Klasse (nur Custom Query).

Ohne Ergebnistyp liefert eine Custom Query die Struktur des zugeordneten Knotens. Eine Node Attribute Query nimmt automatisch alle Knotenattribute als Suchkriterien.

# Regel für den Ergebnistyp

Das **erste Attribut** des Ergebnistyps muss `DB_KEY` vom Typ `/BOBF/CONF_KEY` sein: der Schlüssel einer Instanz des Knotens, an dem die Query hängt. Der Rest ist frei. Der Ergebnistyp ist Zeilentyp des Ergebnistabellentyps.

# Superklasse

SAP TM bietet `/SCMTMS/CL_Q_SUPERCLASS`. Der Guide empfiehlt, eigene Queries davon erben zu lassen: Sie bringt Wiederverwendungsmethoden und ein Erweiterungskonzept für Standard-Queries mit. In U20 implementiert sie `/BOBF/IF_FRW_QUERY`.

Bestehende **Standard-Queries** kann die Enhancement Workbench **nicht** erweitern (dafür Kap. 6.1 des Guides).

# In U20 nachsehen

Queries stehen in `/BOBF/OBM_QUERY`. `QUERY_CAT` hat die Werte `M` Modeled und `I` Implemented. Das Beispiel des Guides für eine Generic Result Query:

| Feld | Wert |
|---|---|
| `QUERY_NAME` | `QDB_ROOT_TENDERING_BY_ELEMENTS` |
| BO, Knoten | `/SCMTMS/TOR`, `ROOT` |
| `DATA_TYPE` | `/SCMTMS/S_TEND_Q_ORD_GENERIC` |
| `QUERY_CLASS` | `/SCMTMS/CL_TEND_Q_GENERIC` |
| `QUERY_CAT` | `I` |
| `RESULT_TYPE` / `RESULT_TYPE_T` | `/SCMTMS/S_TEND_SUBC_TEND_Q_RES` / `/SCMTMS/T_TEND_SUBC_TEND_Q_RES` |

In den Kunden-Enhancement-Objects `ZENH_TOR`, `YENH_TOR` und `ZENH_TRQ` gibt es keine eigenen Queries.

:::pitfall
Erst prüfen, ob eine Node Attribute Query reicht: Sie braucht keinen Code.
:::

:::pitfall
Bei Generic Result Queries muss `DB_KEY` das erste Feld des Ergebnistyps sein.
:::

# Quiz

:::quiz
Frage: Welcher Query-Typ braucht keine Implementierungsklasse?
- [x] Node Attribute Query
- [ ] Custom Query
- [ ] Generic Result Query
:::

:::quiz
Frage: Was muss das erste Attribut im Ergebnistyp einer Generic Result Query sein?
- [ ] `TOR_ID`
- [x] `DB_KEY` vom Typ `/BOBF/CONF_KEY`
- [ ] `PARENT_KEY`
:::

:::quiz
Frage: Kann man mit der Enhancement Workbench eine Standard-Query erweitern?
- [ ] Ja, per Kontextmenü
- [x] Nein
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.11 "Creating Queries".
- U20 Mandant 510: `/BOBF/OBM_QUERY` (`QDB_ROOT_TENDERING_BY_ELEMENTS`, Kunden-Enhancement-Objects), `DD07T` zu `/BOBF/OBM_QUERY_CAT`, `SEOMETAREL` zu `/SCMTMS/CL_Q_SUPERCLASS`.

## Karte
Frage: Was liefert eine BOPF-Query?
Antwort: Die Schlüssel (bei Bedarf mit Daten) der Knoteninstanzen, die zu den übergebenen Suchkriterien passen.
Quelle: Enhancement Guide 3.3.11

## Karte
Frage: Welche drei Query-Typen kann man mit der Enhancement Workbench anlegen?
Antwort: Node Attribute Query, Custom Query und Custom Query als Generic Result Query.
Quelle: Enhancement Guide 3.3.11

## Karte
Frage: Warum braucht eine Node Attribute Query keine Klasse?
Antwort: Sie ist nur modelliert und wird generisch umgesetzt; Suchkriterien sind die Attribute des Knotens.
Quelle: Enhancement Guide 3.3.11

## Karte
Frage: Wann nimmt man eine Custom Query statt einer Node Attribute Query?
Antwort: Wenn eigene Suchparameter nötig sind oder die Logik mehr ist als ein Vergleich von Attributwerten.
Quelle: Enhancement Guide 3.3.11

## Karte
Frage: Was unterscheidet eine Generic Result Query von einer einfachen Custom Query?
Antwort: Sie kann einen beliebigen Ergebnistyp und Ergebnistabellentyp haben, z. B. Daten aus mehreren Knoten.
Quelle: Enhancement Guide 3.3.11

## Karte
Frage: Welches Interface implementiert die Klasse einer Custom Query?
Antwort: `/BOBF/IF_FRW_QUERY`; der Wizard weist es beim Abschluss automatisch zu.
Quelle: Enhancement Guide 3.3.11

## Karte
Frage: Was liefert eine Custom Query ohne eigenen Ergebnistyp?
Antwort: Die Struktur des zugeordneten Knotens: Schlüssel der gefundenen Instanzen, bei Bedarf mit Daten.
Quelle: Enhancement Guide 3.3.11

## Karte
Frage: Welche Regel gilt für das erste Feld des Ergebnistyps einer Generic Result Query?
Antwort: Es muss `DB_KEY` vom Typ `/BOBF/CONF_KEY` sein, der Schlüssel einer Instanz des zugeordneten Knotens.
Quelle: Enhancement Guide 3.3.11

## Karte
Frage: Wofür ist die Generic Result Query in SAP TM laut Guide die Grundlage?
Antwort: Für jede POWL (Personal Object Work List).
Quelle: Enhancement Guide 3.3.11

## Karte
Frage: Von welcher Klasse sollen eigene TM-Queries erben?
Antwort: Von `/SCMTMS/CL_Q_SUPERCLASS` (Wiederverwendungsmethoden, Erweiterungskonzept für Standard-Queries).
Quelle: Enhancement Guide 3.3.11

## Karte
Frage: Kann die Enhancement Workbench bestehende Standard-Queries erweitern?
Antwort: Nein; dafür beschreibt der Guide einen eigenen Weg in Kap. 6.1.
Quelle: Enhancement Guide 3.3.11

## Karte
Frage: In welcher Tabelle stehen BOPF-Queries, und welche Werte hat `QUERY_CAT`?
Antwort: `/BOBF/OBM_QUERY`; `M` Modeled, `I` Implemented.
Quelle: U20 Mandant 510 (/BOBF/OBM_QUERY, DD07T)

## Karte
Frage: Welches TM-Beispiel nennt der Guide für eine Generic Result Query?
Antwort: `QDB_ROOT_TENDERING_BY_ELEMENTS` an der Root von `/SCMTMS/TOR`, Klasse `/SCMTMS/CL_TEND_Q_GENERIC`.
Quelle: Enhancement Guide 3.3.11; U20 Mandant 510
