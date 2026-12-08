---
bereich: SAP TM > Technik
lektion: T028 BO fuer Kosten: /SCMTMS/TCC_TRNSP_CHRG
nummer: T028
stufe: 1
quellen: U20 Mandant 510 (/BOBF/OBM_OBJ, /BOBF/OBM_NODE, /BOBF/OBM_ASSOC, /BOBF/ACT_LIST, /SCMTMS/IF_TCC_TRNSP_CHRG_C, /SCMTMS/D_TCHRGR, /SCMTMS/D_TCHRGE, Domäne /SCMTMS/TCC_CALC_STATUS)
---

# Lernziel

Nach dieser Lektion weißt du, wo TM die berechneten Frachtkosten eines Belegs ablegt: im abhängigen Objekt `/SCMTMS/TCC_TRNSP_CHRG`. Du kennst seine Knotenhierarchie, die Tabellen, den Berechnungsstatus und die Aktionen am TOR, die die Berechnung anstoßen.

# Ein abhängiges Objekt, kein eigenständiger Beleg

Kosten sind in TM kein eigener Beleg. Das BO `/SCMTMS/TCC_TRNSP_CHRG` hat in `/BOBF/OBM_OBJ` die Objektkategorie **1 = Dependent Object** (Domäne siehe T027). Es hängt an einem anderen BO, dem **Host**.

| BO | `OBJCAT` |
|---|---|
| `/SCMTMS/TCC_TRNSP_CHRG` | 1 Dependent Object |
| `/SCMTMS/TCC_PROFIT_CALC` | 1 Dependent Object |
| `/SCMTMS/TC_RATES`, `/SCMTMS/TC_SCALE`, `/SCMTMS/TCCS` | 3 Master Data Object |
| `/SCMTMS/TC_SETTINGS` | 4 Meta Data Object |

Konstanten: `/SCMTMS/IF_TCC_TRNSP_CHRG_C` mit `SC_BO_KEY` und `SC_BO_NAME = '/SCMTMS/TCC_TRNSP_CHRG'`.

## Wer das Kosten-BO einbindet

In `/BOBF/OBM_NODE` haben Knoten vom Typ `D` im Feld `REF_BO_KEY` den Schlüssel des eingebundenen Objekts. Für das Kosten-BO ergibt das:

| Host-BO | Knoten |
|---|---|
| `/SCMTMS/TOR` | `TRANSPORTCHARGES`, `TRANSPORTCHARGES_INTERNAL` |
| `/SCMTMS/TRQ` | `TRANSPORTCHARGES`, `TRANSPORTCHARGES_INTERNAL` |
| `/SCMTMS/SUPPFREIGHTINVREQ` | `TRANSPORTCHARGES` |
| `/SCMTMS/CUSTFREIGHTINVREQ` | `TRNSPCHARGES` |
| `/SCMTMS/TCC_QUICK_QUOTE` | `TRANSPORTCHARGES` |
| `/SCMTMS/INV_DISPUTE` | `INV_DISPUTE_CHRG` |

Beim TOR gehen die Assoziationen `TRANSPORTCHARGES` und `TRANSPORTCHARGES_INTERNAL` vom Knoten `ROOT` aus (`/BOBF/OBM_ASSOC`).

# Knoten und Tabellen

Die Hierarchie in drei Stufen: **ROOT** (Kosten des Belegs) -> **CHARGEITEM** (Kostenposition) -> **ITEMCHARGEELEMENT** (einzelnes Kostenelement).

| Knoten | Tabelle |
|---|---|
| `ROOT` | `/SCMTMS/D_TCHRGR` |
| `CHARGEITEM` | `/SCMTMS/D_TCHRGI` |
| `ITEMCHARGEELEMENT` | `/SCMTMS/D_TCHRGE` |
| `ITEMCHARGEELEMENT_TEXT` | `/SCMTMS/D_TCSTX` |
| `ITEMCHRGELEMENTCALCBASIS` | `/SCMTMS/D_TCBASI` |
| `ITEMCHRGELEMENTCALCRULE` | `/SCMTMS/D_TCRULE` |
| `ROOTEXCHANGERATE`, `CHRGITEMEXCHANGERATE`, `ITEMCHRGELEXCHANGERATE` | gemeinsam `/SCMTMS/D_CHXRAT` |
| `ROOTANALYSIS`, `CHARGEITEMANALYSIS`, `ITEMCHARGEELEMENTANALYSIS` | gemeinsam `/SCMTMS/D_TCLOG` |

:::important
Mehrere Knoten teilen sich eine Tabelle (Wechselkurse, Analyse). Wer per SE16 liest, muss den Knoten über die Schlüssel unterscheiden, nicht über den Tabellennamen.
:::

`CHARGEITEM` hat außerdem Assoziationen zu `FREIGHT_AGREEMENT`, `TCCS` und `CHILD_ITEM`.

## Felder am ROOT (`/SCMTMS/D_TCHRGR`)

| Feld | Inhalt |
|---|---|
| `HOST_BO_KEY`, `HOST_NODE_KEY`, `HOST_KEY` | zu welchem BO, Knoten und Satz die Kosten gehören |
| `CALC_STATUS` | Berechnungsstatus |
| `DOC_CURRENCY`, `LCL_CURRENCY` | Beleg- und Hauswährung |
| `NET_AMOUNT`, `TOTAL_AMOUNT`, `NET_AMOUNT_LCL`, `TOTAL_TAX` | Beträge |
| `INVOICED_AMT`, `INVOICING` | abgerechneter Betrag, Abrechnungsstatus |
| `EXCH_RATE_TYPE`, `MANUAL_CHANGE` | Kurstyp, manuell geändert |

In U20 510 haben Kostensätze eines TOR `HOST_BO_KEY` = Schlüssel von `/SCMTMS/TOR` und `HOST_NODE_KEY` = Knoten `ROOT` des TOR, z. B. mit `CALC_STATUS 02` und Währung EUR.

Am Kostenelement (`/SCMTMS/D_TCHRGE`): `TCET084` (Kostenelementtyp), `AMOUNT`, `CURRCODE016`, `RATE_ID` (Tariftabelle), `RATE_AMOUNT`; Verknüpfung über `PARENT_KEY` und `ROOT_KEY`.

## Berechnungsstatus

Domäne `/SCMTMS/TCC_CALC_STATUS`:

| Wert | Bedeutung |
|---|---|
| `01` | Not Calculated |
| `02` | Calculated |
| `03` | Calculation Error |
| `04` | Automatic Charge Calculation Failed |
| `05` | Calculation Warning |

# Aktionen

Am TOR (`/BOBF/ACT_LIST`):

| Aktion | Klasse |
|---|---|
| `CALC_TRANSPORTATION_CHARGES` | `/SCMTMS/CL_TOR_A_ROOT_TRCHARGE` |
| `CALC_TRANSPORTATION_CHARGES_IN`, `CALC_TRANSP_CHARGES_QUICKQUOTE` | `/SCMTMS/CL_TOR_A_ROOT_TRCHARGE` |
| `UPDATE_TRANSPORTATION_CHARGES` | `/SCMTMS/CL_TOR_A_UPD_CHARGES` |
| `RESET_CHARGES_DO` | `/SCMTMS/CL_TCC_A_RESET_DO` |

Im Kosten-BO selbst: am `ROOT` u. a. `CALC_CHARGE`, `COPY`, `SET_RATE_SPLIT`; am `CHARGEITEM` u. a. `SET_INVOICE_READY`, `ADD_NEW_CHARGE_ELEMENT`; am `ITEMCHARGEELEMENT` u. a. `SPLIT_ICE`.

:::pitfall
Eine Tabelle "Kosten zum Freight Order" mit der Belegnummer gibt es nicht. Der Weg geht über den Host: `/SCMTMS/D_TCHRGR-HOST_KEY` zeigt auf den Satz des Hosts, `HOST_BO_KEY` sagt, ob er zu TOR, TRQ oder einem anderen Host-BO gehört.
:::

# Quiz

:::quiz
Frage: Welche Objektkategorie hat /SCMTMS/TCC_TRNSP_CHRG?
- [x] 1 (Dependent Object)
- [ ] 0 (Business Process Object)
- [ ] 3 (Master Data Object)
:::

:::quiz
Frage: In welcher Tabelle liegen die einzelnen Kostenelemente?
- [ ] /SCMTMS/D_TCHRGR
- [ ] /SCMTMS/D_TCHRGI
- [x] /SCMTMS/D_TCHRGE
:::

:::quiz
Frage: Welches Feld im Kosten-ROOT sagt, zu welchem BO die Kosten gehören?
- [x] HOST_BO_KEY
- [ ] PARENT_KEY
- [ ] RATE_ID
:::

# Quellen

- U20 Mandant 510: `/BOBF/OBM_OBJ`, `/BOBF/OBM_NODE`, `/BOBF/OBM_ASSOC`, `/BOBF/ACT_LIST`, Interface `/SCMTMS/IF_TCC_TRNSP_CHRG_C`, Tabellen `/SCMTMS/D_TCHRGR` und `/SCMTMS/D_TCHRGE` (DD03L und Daten), Domäne `/SCMTMS/TCC_CALC_STATUS`, gelesen am 05.12.2026.

## Karte
Frage: Wie heißt das BO, in dem TM die Frachtkosten eines Belegs ablegt, und welche Kategorie hat es?
Antwort: /SCMTMS/TCC_TRNSP_CHRG, OBJCAT 1 = Dependent Object.
Quelle: U20 510, /BOBF/OBM_OBJ

## Karte
Frage: Welches Konstanteninterface gehört zum Kosten-BO?
Antwort: /SCMTMS/IF_TCC_TRNSP_CHRG_C (SC_BO_KEY, SC_BO_NAME = '/SCMTMS/TCC_TRNSP_CHRG').
Quelle: U20 510, /SCMTMS/IF_TCC_TRNSP_CHRG_C

## Karte
Frage: Wie findet man in /BOBF/OBM_NODE, welche BOs das Kosten-BO einbinden?
Antwort: Knoten mit NODE_TYPE D, deren REF_BO_KEY der Schlüssel von /SCMTMS/TCC_TRNSP_CHRG ist.
Quelle: U20 510, /BOBF/OBM_NODE

## Karte
Frage: Welche Host-BOs binden das Kosten-BO ein?
Antwort: /SCMTMS/TOR, /SCMTMS/TRQ, /SCMTMS/SUPPFREIGHTINVREQ, /SCMTMS/CUSTFREIGHTINVREQ, /SCMTMS/TCC_QUICK_QUOTE, /SCMTMS/INV_DISPUTE.
Quelle: U20 510, /BOBF/OBM_NODE (REF_BO_KEY)

## Karte
Frage: Wie heißen die Kosten-Knoten im TOR?
Antwort: TRANSPORTCHARGES und TRANSPORTCHARGES_INTERNAL, Assoziationen vom TOR-Knoten ROOT.
Quelle: U20 510, /BOBF/OBM_NODE, /BOBF/OBM_ASSOC

## Karte
Frage: Wie ist das Kosten-BO in drei Stufen aufgebaut?
Antwort: ROOT (Kosten des Belegs) -> CHARGEITEM (Kostenposition) -> ITEMCHARGEELEMENT (Kostenelement).
Quelle: U20 510, /SCMTMS/IF_TCC_TRNSP_CHRG_C (SC_ASSOCIATION), /BOBF/OBM_NODE

## Karte
Frage: Welche Tabellen gehören zu ROOT, CHARGEITEM und ITEMCHARGEELEMENT des Kosten-BOs?
Antwort: /SCMTMS/D_TCHRGR, /SCMTMS/D_TCHRGI, /SCMTMS/D_TCHRGE.
Quelle: U20 510, /BOBF/OBM_NODE

## Karte
Frage: Welche Tabellen teilen sich mehrere Knoten des Kosten-BOs?
Antwort: /SCMTMS/D_CHXRAT (alle Wechselkurs-Knoten) und /SCMTMS/D_TCLOG (alle Analyse-Knoten).
Quelle: U20 510, /BOBF/OBM_NODE

## Karte
Frage: Mit welchen Feldern verweist der Kosten-ROOT auf seinen Host?
Antwort: HOST_BO_KEY, HOST_NODE_KEY und HOST_KEY (Tabelle /SCMTMS/D_TCHRGR).
Quelle: U20 510, DD03L /SCMTMS/D_TCHRGR

## Karte
Frage: Welche Werte hat der Berechnungsstatus CALC_STATUS?
Antwort: 01 Not Calculated, 02 Calculated, 03 Calculation Error, 04 Automatic Charge Calculation Failed, 05 Calculation Warning.
Quelle: U20 510, Domäne /SCMTMS/TCC_CALC_STATUS

## Karte
Frage: Welche Felder im Kostenelement nennen Typ, Betrag und Tariftabelle?
Antwort: TCET084 (Kostenelementtyp), AMOUNT mit CURRCODE016, RATE_ID (Tariftabelle).
Quelle: U20 510, DD03L /SCMTMS/D_TCHRGE

## Karte
Frage: Mit welcher Aktion am TOR wird die Kostenberechnung angestoßen, und welche Klasse implementiert sie?
Antwort: CALC_TRANSPORTATION_CHARGES, Klasse /SCMTMS/CL_TOR_A_ROOT_TRCHARGE.
Quelle: U20 510, /BOBF/ACT_LIST

## Karte
Frage: Welche weiteren Kostenaktionen hat der TOR?
Antwort: UPDATE_TRANSPORTATION_CHARGES (/SCMTMS/CL_TOR_A_UPD_CHARGES), RESET_CHARGES_DO (/SCMTMS/CL_TCC_A_RESET_DO), CALC_TRANSPORTATION_CHARGES_IN, CALC_TRANSP_CHARGES_QUICKQUOTE.
Quelle: U20 510, /BOBF/ACT_LIST
