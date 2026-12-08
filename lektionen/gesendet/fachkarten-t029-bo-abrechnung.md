---
bereich: SAP TM > Technik
lektion: T029 BO fuer Abrechnung: /SCMTMS/SUPPFREIGHTINVREQ
nummer: T029
stufe: 1
quellen: U20 Mandant 510 (/BOBF/OBM_OBJ, /BOBF/OBM_NODE, /BOBF/ACT_LIST, /SCMTMS/D_SF_ROT, /SCMTMS/D_SF_DOC, Domänen /SCMTMS/SFIR_LC_STATUS und /SCMTMS/SFIR_CONFIRM_STATUS)
---

# Lernziel

Nach dieser Lektion kennst du die beiden Abrechnungs-BOs von TM, die Knoten und Tabellen des Frachtabrechnungsbelegs, seine zwei Statusfelder und die Aktionen, mit denen er aus dem TOR entsteht.

# Zwei Abrechnungs-BOs

| BO | Tabellenkürzel | `OBJCAT` |
|---|---|---|
| `/SCMTMS/SUPPFREIGHTINVREQ` | `/SCMTMS/D_SF_*` | 0 Business Process Object |
| `/SCMTMS/CUSTFREIGHTINVREQ` | `/SCMTMS/D_CF_*` | 0 Business Process Object |

Das erste BO ist der Frachtabrechnungsbeleg gegenüber dem Frachtführer: Sein ROOT trägt den Frachtführer (`TSP_ID`, Datenelement `/SCMTMS/PTY_CARRIER`), und die Domäne seines Lebenszyklus heißt "Freight Settlement Document Life Cycle Status". Das Kürzel `SFIR` steckt in seinen Feldern, Klassen und Aktionen.

Beide sind eigenständige Belege (Kategorie 0) und binden das Kosten-BO `/SCMTMS/TCC_TRNSP_CHRG` ein (T028): `SUPPFREIGHTINVREQ` über den Knoten `TRANSPORTCHARGES`, `CUSTFREIGHTINVREQ` über `TRNSPCHARGES`.

# Knoten und Tabellen von `/SCMTMS/SUPPFREIGHTINVREQ`

| Knoten | Tabelle |
|---|---|
| `ROOT` | `/SCMTMS/D_SF_ROT` |
| `ITEM` | `/SCMTMS/D_SF_ITM` |
| `PARTY` | `/SCMTMS/D_SF_PTY` |
| `DOCREFERENCE` | `/SCMTMS/D_SF_DOC` |
| `ITEM_DOCUMENTREFERENCE` | `/SCMTMS/D_SFIDOC` |
| `ITEM_ASSIGNMENT` | `/SCMTMS/D_ITASSN` |
| `APP_LOG_REF` | `/SCMTMS/D_SF_APP` |
| `SFIR_IV_ITEM_INFO` | `/SCMTMS/D_SIVITM` |

Zum Vergleich `/SCMTMS/CUSTFREIGHTINVREQ`: `ROOT` `/SCMTMS/D_CF_RT`, `ITEM` `/SCMTMS/D_CF_IT`, `REF_ITEM` `/SCMTMS/D_CF_ITR`, `PARTY` `/SCMTMS/D_CF_PTY`, `DOCUMENTREFERENCE` `/SCMTMS/D_CF_DOC`.

## Felder am ROOT (`/SCMTMS/D_SF_ROT`)

| Feld | Inhalt |
|---|---|
| `SFIR_ID`, `SFIR_TYPE` | Belegnummer, Belegart |
| `LIFECYCLE` | Lebenszyklusstatus |
| `CONFIRMATION` | Bestätigungsstatus |
| `TSP_ID`, `TSP_UUID` | Frachtführer |
| `BILL_FROM_PARTY`, `PAYEE_ID` | Rechnungssteller, Zahlungsempfänger |
| `PURCH_COMPANY_ORG_ID` | Einkaufsorganisation |
| `ZTERM`, `INV_DT`, `DOCUMENT_DATE` | Zahlungsbedingung, Daten |
| `IS_REVERSAL_DOC` | Stornobeleg |

Beispiel U20 510: `SFIR_ID 00000000008100000036`, Art `001`, `LIFECYCLE 04`, `CONFIRMATION 03`.

# Zwei Statusfelder

**Lebenszyklus** `LIFECYCLE` (Domäne `/SCMTMS/SFIR_LC_STATUS`, Werte 00 bis 28), Auszug:

| Wert | Bedeutung |
|---|---|
| `00` | New |
| `01` | In Process |
| `02` | Ready for Accruals |
| `03` | Posting Started |
| `04` | Posted |
| `06` | Canceled |
| `08` | In Dispute |
| `18` | Ready for Posting |
| `25` | Posting Failed |
| `27` | Draft |

**Bestätigung** `CONFIRMATION` (Domäne `/SCMTMS/SFIR_CONFIRM_STATUS`, Werte 01 bis 26), Auszug: `01` Not Posted, `02` Not Confirmed, `03` Confirmed, `04` Accruals Failed, `12` Purchase Order Creation Failed, `13` SES Creation Failed.

:::important
`LIFECYCLE` zeigt den Stand im Ablauf (neu, gebucht, storniert ...), `CONFIRMATION` zeigt Bestätigung und Fehler der Folgeschritte (z. B. Purchase Order Creation Failed, SES Creation Failed). Wer einen hängenden Beleg sucht, schaut auf beide Felder.
:::

# Belegreferenzen

`DOCREFERENCE` (`/SCMTMS/D_SF_DOC`) verweist auf andere Belege: `BTD_ID` (Nummer), `BTD_TCO` (Belegtyp), `BTDITEM_ID`, `BTD_DATE`, `FSD_BTD_STATUS`. In U20 510 stehen dort z. B. `4500000159` mit Typ `001` und `1000000025` mit Typ `56`.

# Aktionen

Am TOR entsteht der Abrechnungsbeleg (`/BOBF/ACT_LIST`):

| Aktion am TOR | Klasse |
|---|---|
| `CREATE_SFIR` | `/SCMTMS/CL_TOR_A_CRT_SFIR` |
| `CREATE_SFIR_INDIVIDUAL` | `/SCMTMS/CL_TOR_A_CRT_SFIR` |
| `CREATE_SFIR_CM` | `/SCMTMS/CL_TOR_A_CRT_SFIR` |

Am Abrechnungsbeleg selbst setzen Aktionen den Buchungsstand, z. B. `SET_FCI_READY_FOR_POSTING`, `SET_FCI_TRANSFRD_FOR_POSTING`, `SET_FCI_POSTED_IN_ERP` (Klasse `/SCMTMS/CL_SFIR_A_LC_STATUS`), `SET_INV_POSTING_FAILED` (`/SCMTMS/CL_SFIR_A_CONF_STATUS`) und `REVERSE_POSTING` (`/SCMTMS/CL_SFIR_A_REV_POSTING`).

:::pitfall
Die Aktionen liegen in verschiedenen Klassen: `/SCMTMS/CL_SFIR_A_LC_STATUS` bzw. `/SCMTMS/CL_SFIR_A_CONF_STATUS` passen im Namen zu den Feldern `LIFECYCLE` und `CONFIRMATION`. Was eine Aktion genau ändert, zeigt erst ihr Quelltext.
:::

# Quiz

:::quiz
Frage: Welches BO ist der Frachtabrechnungsbeleg gegenüber dem Frachtführer?
- [x] /SCMTMS/SUPPFREIGHTINVREQ
- [ ] /SCMTMS/CUSTFREIGHTINVREQ
- [ ] /SCMTMS/TCC_TRNSP_CHRG
:::

:::quiz
Frage: Welcher LIFECYCLE-Wert bedeutet "Posted"?
- [ ] 02
- [x] 04
- [ ] 18
:::

:::quiz
Frage: Mit welcher TOR-Aktion legt man einen Frachtabrechnungsbeleg an?
- [x] CREATE_SFIR
- [ ] CALC_TRANSPORTATION_CHARGES
- [ ] REVERSE_POSTING
:::

# Quellen

- U20 Mandant 510: `/BOBF/OBM_OBJ`, `/BOBF/OBM_NODE`, `/BOBF/ACT_LIST`, Tabellen `/SCMTMS/D_SF_ROT` und `/SCMTMS/D_SF_DOC` (DD03L und Daten), Domänen `/SCMTMS/SFIR_LC_STATUS` und `/SCMTMS/SFIR_CONFIRM_STATUS`, gelesen am 05.12.2026.

## Karte
Frage: Wie heißen die beiden Abrechnungs-BOs von TM?
Antwort: /SCMTMS/SUPPFREIGHTINVREQ (Frachtabrechnungsbeleg zum Frachtführer, Tabellen D_SF_*) und /SCMTMS/CUSTFREIGHTINVREQ (Tabellen D_CF_*).
Quelle: U20 510, /BOBF/OBM_OBJ, /BOBF/OBM_NODE

## Karte
Frage: Welche Objektkategorie haben die Abrechnungs-BOs?
Antwort: 0 = Business Process Object.
Quelle: U20 510, /BOBF/OBM_OBJ

## Karte
Frage: Über welche Knoten binden die Abrechnungs-BOs die Kosten ein?
Antwort: SUPPFREIGHTINVREQ über TRANSPORTCHARGES, CUSTFREIGHTINVREQ über TRNSPCHARGES, beide auf /SCMTMS/TCC_TRNSP_CHRG.
Quelle: U20 510, /BOBF/OBM_NODE (REF_BO_KEY)

## Karte
Frage: Welche Tabellen haben ROOT und ITEM von /SCMTMS/SUPPFREIGHTINVREQ?
Antwort: /SCMTMS/D_SF_ROT und /SCMTMS/D_SF_ITM.
Quelle: U20 510, /BOBF/OBM_NODE

## Karte
Frage: In welchem Knoten und welcher Tabelle stehen die Belegreferenzen des Frachtabrechnungsbelegs?
Antwort: DOCREFERENCE, Tabelle /SCMTMS/D_SF_DOC (BTD_ID, BTD_TCO, BTDITEM_ID).
Quelle: U20 510, /BOBF/OBM_NODE, DD03L /SCMTMS/D_SF_DOC

## Karte
Frage: Welche Tabellen haben ROOT und ITEM von /SCMTMS/CUSTFREIGHTINVREQ?
Antwort: /SCMTMS/D_CF_RT und /SCMTMS/D_CF_IT.
Quelle: U20 510, /BOBF/OBM_NODE

## Karte
Frage: Welche Felder in /SCMTMS/D_SF_ROT tragen Nummer, Art und Frachtführer?
Antwort: SFIR_ID, SFIR_TYPE, TSP_ID (mit TSP_UUID).
Quelle: U20 510, DD03L /SCMTMS/D_SF_ROT

## Karte
Frage: Welche zwei Statusfelder hat der Frachtabrechnungsbeleg am ROOT?
Antwort: LIFECYCLE (Domäne /SCMTMS/SFIR_LC_STATUS) und CONFIRMATION (Domäne /SCMTMS/SFIR_CONFIRM_STATUS).
Quelle: U20 510, DD03L /SCMTMS/D_SF_ROT

## Karte
Frage: Was bedeuten LIFECYCLE 00, 02, 04 und 18?
Antwort: 00 New, 02 Ready for Accruals, 04 Posted, 18 Ready for Posting.
Quelle: U20 510, Domäne /SCMTMS/SFIR_LC_STATUS

## Karte
Frage: Was bedeuten CONFIRMATION 01, 02, 03 und 04?
Antwort: 01 Not Posted, 02 Not Confirmed, 03 Confirmed, 04 Accruals Failed.
Quelle: U20 510, Domäne /SCMTMS/SFIR_CONFIRM_STATUS

## Karte
Frage: Welche TOR-Aktionen legen einen Frachtabrechnungsbeleg an?
Antwort: CREATE_SFIR, CREATE_SFIR_INDIVIDUAL, CREATE_SFIR_CM, alle Klasse /SCMTMS/CL_TOR_A_CRT_SFIR.
Quelle: U20 510, /BOBF/ACT_LIST

## Karte
Frage: Welche Klassen implementieren die Status-Aktionen am Frachtabrechnungsbeleg?
Antwort: /SCMTMS/CL_SFIR_A_LC_STATUS (z. B. SET_FCI_READY_FOR_POSTING, SET_FCI_POSTED_IN_ERP), /SCMTMS/CL_SFIR_A_CONF_STATUS (SET_INV_POSTING_FAILED), /SCMTMS/CL_SFIR_A_REV_POSTING (REVERSE_POSTING).
Quelle: U20 510, /BOBF/ACT_LIST
