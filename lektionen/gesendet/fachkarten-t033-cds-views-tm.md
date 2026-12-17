---
bereich: SAP TM > Technik
lektion: T033 CDS-Views auf TM-Daten
nummer: T033
stufe: 1
quellen: U20 Mandant 510 (CDS-Views I_TransportationOrder, I_TransportationOrder_2, R_TransportationOrder, I_TransportationOrderType, DCL I_TRANSPORTATIONORDER, Freigabestatus, Datenvorschau FO 6100002746)
---

# Lernziel

Nach dieser Lektion findest du die CDS-Views des Virtual Data Model (VDM) über TM-Frachtbelegen, erkennst an Quelltext und Freigabestatus, welchen View du verwenden darfst, und weißt, wie Berechtigungen und Tabellen dahinter zusammenhängen.

# Die TOR-Views finden

Die Suche nach `I_TRANSPORTATIONORDER*` (Objekttyp DDLS) liefert in U20 u. a.:

| Gruppe | Views | Paket |
|---|---|---|
| Belegdaten | `I_TransportationOrder`, `_2`, `...Item`/`_2`, `...Stop`/`_2`, `...Stage`/`_2`, `...Event`, `...BP`, `...Block`, `...Smmry` | `VDM_TM_BO_TOR_CMN` |
| Customizing, Werte | `I_TransportationOrderType`, `...TypeText`, `...Category`, `...CategoryT`, `...ExecSts` | `VDM_TM_BASIC` |
| Analytik | `I_TransportationOrderAnalytics`, `...Enrcd`-Views | `VDM_TM_ANA_TOR`, `VDM_TM_ANALYTICS_TOR` |

"Transportation Order" ist der VDM-Name für den TOR (Freight Order, Freight Unit, Booking ...); die Kategorie unterscheidet sie.

# Was unter dem View liegt

| View | liest aus | Bezug |
|---|---|---|
| `I_TransportationOrderType` | `/scmtms/c_torty` | Frachtbelegarten (T032) |
| `I_TransportationOrder` | `/scmtms/d_torrot` | TOR-Kopf, Knoten ROOT |
| `R_TransportationOrder` | `/scmtms/d_torrot` | TOR-Kopf |
| `I_TransportationOrder_2` | `R_TransportationOrder` | baut auf dem R-View auf |

Die Views benennen die Tabellenfelder sprechend um, z. B. in `I_TransportationOrder`:

| Tabellenfeld | CDS-Element |
|---|---|
| `db_key` | `TransportationOrderUUID` (Schlüssel) |
| `tor_id` | `TransportationOrder` |
| `tor_cat` | `TransportationOrderCategory` |
| `tor_type` | `TransportationOrderType` |

Die Datenvorschau auf `I_TransportationOrder_2` für FO 6100002746 liefert Kategorie `TO` und Art `ZFOM` - dieselben Werte wie `/SCMTMS/D_TORROT` in T025.

# Annotationen lesen

| Annotation | `I_TransportationOrderType` | `I_TransportationOrder` |
|---|---|---|
| `@ObjectModel.usageType.dataClass` | `#CUSTOMIZING` | `#TRANSACTIONAL` |
| `sizeCategory` | `#S` | `#XL` |
| `@AccessControl.authorizationCheck` | `#NOT_REQUIRED` | `#MANDATORY` |
| `@VDM.viewType` | `#BASIC` | `#BASIC` |

`I_TransportationOrderType` ist außerdem als Wertehilfe (`dataCategory: #VALUE_HELP`) und Analytik-Dimension gekennzeichnet; der Text hängt per **composition** `_Text` an `I_TransportationOrderTypeText`.

# Assoziationen statt Joins

`I_TransportationOrder` verbindet den Kopf per Assoziation mit Positionen, Stopps, Stufen, Kostenpositionen und den Geschäftspartnern (Carrier, Shipper, Consignee über `I_BusinessPartner`). Zwei Assoziationen sind praktisch:

- `_SourceStop`: der Stopp mit `TranspOrdStopSequencePosition = 'F'` (erster),
- `_DestinationStop`: der Stopp mit `'L'` (letzter).

Das sind dieselben Kennzeichen F und L wie im Feld `STOP_SEQ_POS` der Stopptabelle (T025).

# Freigabestatus: welchen View darf ich nutzen?

| View | `lifecycle.contract.type` | Freigabe C1 in U20 |
|---|---|---|
| `I_TransportationOrder` | keiner | nicht freigegeben |
| `I_TransportationOrder_2` | `#PUBLIC_LOCAL_API` | freigegeben (auch für Key-User-Apps und Cloud-Entwicklung markiert) |
| `R_TransportationOrder` | `#SAP_INTERNAL_API` | - |
| `I_TransportationOrderType` | `#PUBLIC_LOCAL_API` | - |

`I_TransportationOrder_2` ist also der freigegebene Nachfolger. Er nutzt für Positionen, Stopps, Events und Belegreferenzen **compositions** (`I_TransportationOrderItem_2`, `..Stop_2`, `..Event`, `I_TranspOrdDocRef_2`); die Stufe hängt nur als association daran.

:::pitfall
Gleich klingende Views unterscheiden sich: `I_TransportationOrder` ist nicht freigegeben, `I_TransportationOrder_2` schon. Vor der Verwendung immer den Freigabestatus prüfen (in ADT: API State).
:::

# Berechtigungen: die DCL

Weil `I_TransportationOrder` `#MANDATORY` prüft, gibt es die Zugriffskontrolle (DCLS) `I_TRANSPORTATIONORDER`, eine automatisch zugeordnete Mapping-Rolle. Sie gewährt `select`, wenn

- der Benutzer `T_ADMIN` mit Aktivität `H1` hat, **oder**
- er sowohl `T_TOR_PUR` als auch `T_TOR_EXE` mit Aktivität `03` hat, geprüft gegen Kategorie (`TM_OC`), Art (`TM_OT`), Einkaufs- bzw. Planungs-/Ausführungsorganisation und -gruppe, verantwortliche Person (`TM_RP`) und Verkehrsträger (`TM_MOT`).

Leere Organisationsfelder und eine leere verantwortliche Person werden per `BYPASS WHEN IS initial or NULL` übersprungen.

:::important
CDS-Zugriff auf TM-Belege prüft dieselben TM-Berechtigungsobjekte (`T_TOR_PUR`, `T_TOR_EXE`) wie die Anwendung. Fehlen sie, filtert die DCL die Zeilen weg.
:::

# Quiz

:::quiz
Frage: Aus welcher Tabelle liest `I_TransportationOrderType`?
- [x] `/scmtms/c_torty`
- [ ] `/scmtms/d_torrot`
- [ ] `/scmtms/c_tort_t`
:::

:::quiz
Frage: Welcher View ist in U20 für C1 freigegeben?
- [ ] `I_TransportationOrder`
- [x] `I_TransportationOrder_2`
- [ ] `R_TransportationOrder`
:::

:::quiz
Frage: Was liefert `_SourceStop` an `I_TransportationOrder`?
- [x] den Stopp mit Sequenzposition F (erster Stopp)
- [ ] den Stopp mit Sequenzposition L
- [ ] alle Abgangsstopps
:::

# Quellen

- U20 Mandant 510: Objektsuche DDLS/DCLS `I_TRANSPORTATIONORDER*`, Quelltexte `I_TransportationOrderType`, `I_TransportationOrder`, `I_TransportationOrder_2`, `R_TransportationOrder`, DCL `I_TRANSPORTATIONORDER`, Freigabestatus (API State), Datenvorschau `I_TransportationOrder_2`, gelesen am 10.12.2026.

## Karte
Frage: Wie heißen Frachtbelege (TOR) im VDM, und welcher Basis-View liest den Kopf?
Antwort: Transportation Order; I_TransportationOrder liest aus /scmtms/d_torrot.
Quelle: U20 510 DDLS I_TransportationOrder

## Karte
Frage: Aus welcher Tabelle liest I_TransportationOrderType, und wie hängt der Text an?
Antwort: Aus /scmtms/c_torty; der Text per composition _Text an I_TransportationOrderTypeText.
Quelle: U20 510 DDLS I_TransportationOrderType

## Karte
Frage: Wie heißen db_key, tor_id, tor_cat und tor_type in I_TransportationOrder?
Antwort: TransportationOrderUUID (Schlüssel), TransportationOrder, TransportationOrderCategory, TransportationOrderType.
Quelle: U20 510 DDLS I_TransportationOrder

## Karte
Frage: Welche usageType.dataClass haben I_TransportationOrderType und I_TransportationOrder?
Antwort: #CUSTOMIZING bzw. #TRANSACTIONAL.
Quelle: U20 510 DDLS I_TransportationOrderType, I_TransportationOrder

## Karte
Frage: Welche authorizationCheck-Annotation haben I_TransportationOrderType und I_TransportationOrder?
Antwort: #NOT_REQUIRED bzw. #MANDATORY.
Quelle: U20 510 DDLS I_TransportationOrderType, I_TransportationOrder

## Karte
Frage: Was liefern _SourceStop und _DestinationStop an I_TransportationOrder?
Antwort: Den Stopp mit TranspOrdStopSequencePosition 'F' (erster) bzw. 'L' (letzter).
Quelle: U20 510 DDLS I_TransportationOrder

## Karte
Frage: Welcher TOR-Kopf-View ist in U20 freigegeben, welcher nicht?
Antwort: I_TransportationOrder_2 ist für C0 und C1 freigegeben; I_TransportationOrder ist nicht freigegeben.
Quelle: U20 510 API State

## Karte
Frage: Worauf baut I_TransportationOrder_2 auf, und welchen Kontrakt hat diese Basis?
Antwort: Auf R_TransportationOrder (liest /scmtms/d_torrot), contract.type #SAP_INTERNAL_API.
Quelle: U20 510 DDLS I_TransportationOrder_2, R_TransportationOrder

## Karte
Frage: Welche Unterknoten hängen an I_TransportationOrder_2 per composition?
Antwort: I_TransportationOrderItem_2, I_TransportationOrderStop_2, I_TransportationOrderEvent, I_TranspOrdDocRef_2; die Stufe nur per association.
Quelle: U20 510 DDLS I_TransportationOrder_2

## Karte
Frage: Welche Berechtigungsobjekte prüft die DCL I_TRANSPORTATIONORDER?
Antwort: T_ADMIN (Aktivität H1) oder T_TOR_PUR und T_TOR_EXE (Aktivität 03) gegen Kategorie, Art, Organisation/Gruppe, verantwortliche Person, Verkehrsträger.
Quelle: U20 510 DCLS I_TRANSPORTATIONORDER

## Karte
Frage: Was bewirkt BYPASS WHEN IS initial or NULL in der DCL I_TRANSPORTATIONORDER?
Antwort: Leere Organisationsfelder und eine leere verantwortliche Person werden bei der Berechtigungsprüfung übersprungen.
Quelle: U20 510 DCLS I_TRANSPORTATIONORDER

## Karte
Frage: In welchem Paket liegen die TOR-Belegviews, in welchem die Typ- und Kategorie-Views?
Antwort: Belegviews in VDM_TM_BO_TOR_CMN; Typ-, Kategorie- und Statusviews in VDM_TM_BASIC.
Quelle: U20 510 Objektsuche DDLS
