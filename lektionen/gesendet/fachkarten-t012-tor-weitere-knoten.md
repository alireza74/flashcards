---
bereich: SAP TM > Technik
lektion: T012 Weitere Knoten des TOR: Partner, Belegreferenzen, Ausführung, Kosten
nummer: T012
stufe: 1
quellen: U20 Mandant 510 (/BOBF/OBM_NODE, /BOBF/OBM_ASSOC, /BOBF/OBM_BO, DD03L, /SCMTMS/IF_TOR_C, Tabellen /SCMTMS/D_TORPTY, /SCMTMS/D_TORDRF, /SCMTMS/D_TOREXE)
---

# Lernziel

Nach dieser Lektion kennst du neben `ROOT`, `ITEM_TR` und `STOP` die wichtigsten weiteren Knoten von `/SCMTMS/TOR`: Partner, Belegreferenzen, Ausführungsinformationen und Kosten. Du weißt, wo ihre Daten liegen.

# Überblick

Unter `ROOT` hängen in U20 viele weitere Knoten. Eine Auswahl:

| Knoten | Assoziation vom ROOT | Tabelle | Inhalt |
|---|---|---|---|
| `PARTY` | `PARTY` | `/SCMTMS/D_TORPTY` | Partner (Business Partner) |
| `DOCREFERENCE` | `DOCREFERENCE` | `/SCMTMS/D_TORDRF` | Belegreferenzen |
| `EXECUTIONINFORMATION` | `EXEC` | `/SCMTMS/D_TOREXE` | Ereignisse der Ausführung |
| `TRANSPORTCHARGES` | `TRANSPORTCHARGES` | keine eigene | Frachtkosten |
| `TEXTCOLLECTION` | `TEXTCOLLECTION` | keine eigene | Texte |
| `ATTACHMENTFOLDER` | `ATTACHMENTFOLDER` | keine eigene | Anlagen |

Positionen haben eigene Gegenstücke: `ITEMPARTY` und `ITEMDOCREFERENCE` hängen unter `ITEM_TR`.

```diagram
ROOT : Kopf
> Kompositionen
PARTY | DOCREFERENCE | EXECUTIONINFORMATION | TRANSPORTCHARGES
```

# Partner: PARTY

Der Knoten `PARTY` enthält die Partner eines Belegs. Wichtige Felder in `/SCMTMS/D_TORPTY`:

| Feld | Bedeutung |
|---|---|
| `PARTY_RCO` | Partnerrolle (Datenelement `PARVW`) |
| `PARTY_ID` | interne Geschäftspartner-ID |
| `PARTY_UUID` | Geschäftspartner (UUID) |
| `ADDRESS_ID` | Adresse |

Beispiel in U20: Es gibt `PARTY`-Zeilen mit `PARTY_RCO` = `SP`. `SP` hat in U20 den Text "Spediteur".

:::pitfall
`PARTY` und `ITEMPARTY` speichern in **dieselbe** Tabelle `/SCMTMS/D_TORPTY`. Das Feld `NODE_KEY` sagt, zu welchem Knoten eine Zeile gehört. Mehr dazu in T013.
:::

# Belegreferenzen: DOCREFERENCE

`DOCREFERENCE` verweist auf andere Belege, z. B. Vorgänger. Wichtige Felder in `/SCMTMS/D_TORDRF`:

| Feld | Bedeutung |
|---|---|
| `BTD_ID` | Nummer des referenzierten Belegs |
| `BTD_TCO` | Belegart für Geschäftsvorgang |
| `BTDITEM_ID` | Position im referenzierten Beleg |
| `ORIGIN` | Herkunft der Belegreferenz |
| `ORIG_REF_BO` | Kurzform des Business-Objekts |

Beispiel: Die Frachteinheit `4100011722` hat eine Referenz mit `BTD_ID` = `1100000743`, `BTD_TCO` = `1123`, `ORIG_REF_BO` = `TRQ` und `ORIGIN` = `P` ("Von Vorgängerbeleg abgeleitet"). `1100000743` ist in `/SCMTMS/D_TRQROT` ein Speditionsauftrag (`TRQ_CAT` = `03`, Art `ZF01`).

# Ausführung: EXECUTIONINFORMATION

`EXECUTIONINFORMATION` hält die **Ereignisse** (Events) der Ausführung, z. B. Ankunft am Stopp. Der Knoten ist sperrbar. Die Assoziation vom ROOT heißt `EXEC`, nicht wie der Knoten.

| Feld | Bedeutung |
|---|---|
| `EVENT_CODE` | Ereignis |
| `ACTUAL_DATE` | Isttermin des Ereignisses |
| `TORSTOPUUID` | Stopp, zu dem das Ereignis gehört |
| `TORITMUUID` | Position, zu der das Ereignis gehört |
| `EXECINFO_SOURCE` | Quelle der Ausführungsinformationen |

Beispiel: Frachtauftrag `1804` hat in U20 an einem Stopp die Ereignisse `EP_LOAD_BEGIN`, `EP_CHECK_IN` und `EP_ARRIVAL`. Frachtauftrag `6100001693` und Frachteinheit `4100011722` haben noch keine.

# Kosten, Texte, Anlagen: delegierte Knoten

`TRANSPORTCHARGES`, `TEXTCOLLECTION` und `ATTACHMENTFOLDER` sind **delegierte Knoten** (Typ `D`). Ihre Daten gehören zu einem eigenen BO, einem **abhängigen Objekt** (Dependent Object):

| Knoten in `/SCMTMS/TOR` | abhängiges Objekt |
|---|---|
| `TRANSPORTCHARGES` | `/SCMTMS/TCC_TRNSP_CHRG` |
| `TEXTCOLLECTION` | `/SCMTMS/TXC` |
| `ATTACHMENTFOLDER` | `/SCMTMS/ATF` |

Darum steht bei diesen Knoten in `/BOBF/OBM_NODE` keine Datenbanktabelle. Abhängige Objekte kommen in T017.

:::important
Für die Kosten eines Frachtauftrags ist in `/SCMTMS/TOR` keine Datenbanktabelle eingetragen. Man erreicht sie über die Assoziation `TRANSPORTCHARGES` (Kardinalität 1:0...1).
:::

# Transiente Knoten

Manche Knoten haben gar keine Tabelle, weil sie nur zur Laufzeit gefüllt werden (`TRANSIENT` = `X`). Beispiele: `SUMMARY`, `EXECUTIONINFORMATION_TR`, `CC_CHG_TR`.

# Im System

In U20 (Mandant 510):

- `BOBX`: `/SCMTMS/TOR` - unter `ROOT` die Knoten `PARTY`, `DOCREFERENCE`, `EXECUTIONINFORMATION` und `TRANSPORTCHARGES` suchen.
- `SE16`: `/SCMTMS/D_TORDRF` mit `PARENT_KEY` = `DB_KEY` der Frachteinheit `4100011722`.
- `SE16`: `/SCMTMS/D_TOREXE` - Spalte `EVENT_CODE` ansehen.

# Quiz

:::quiz
Frage: Wie heißt die Assoziation vom `ROOT` zum Knoten `EXECUTIONINFORMATION`?
- [ ] `EXECUTIONINFORMATION`
- [x] `EXEC`
- [ ] `EVENTS`
:::

:::quiz
Frage: Warum ist beim Knoten `TRANSPORTCHARGES` in `/BOBF/OBM_NODE` keine Datenbanktabelle eingetragen?
- [ ] Er ist transient.
- [x] Er ist ein delegierter Knoten; die Daten gehören zum abhängigen Objekt `/SCMTMS/TCC_TRNSP_CHRG`.
- [ ] Kosten werden im `ROOT` gespeichert.
:::

:::quiz
Frage: Welche Tabelle enthält die Belegreferenzen am Kopf eines TOR?
- [x] `/SCMTMS/D_TORDRF`
- [ ] `/SCMTMS/D_TORIDR`
- [ ] `/SCMTMS/D_TORPTY`
Erklärung: `/SCMTMS/D_TORIDR` gehört zu `ITEMDOCREFERENCE` (Position).
:::

# Quellen

- U20 Mandant 510, gesehen am 03.12.2026: `/BOBF/OBM_NODE` (Knoten, Tabellen, Typ, transient, sperrbar), `/BOBF/OBM_ASSOC` (Kompositionen, Kardinalitäten), `/BOBF/OBM_BO` (abhängige Objekte, `OBJCAT` = `1`), `DD03L` zu `/SCMTMS/D_TORPTY`, `/SCMTMS/D_TORDRF`, `/SCMTMS/D_TOREXE`, `TPART` (Partnerrolle `SP`), `DD07T` zu `/SCMTMS/DOCREF_ORIGIN` und `/SCMTMS/TRQ_CATEGORY`, `/SCMTMS/IF_TOR_C`, Frachteinheit `4100011722`, Frachtaufträge `6100001693` und `1804`.

## Karte
Frage: In welchen Tabellen liegen die Knoten `PARTY`, `DOCREFERENCE` und `EXECUTIONINFORMATION` von `/SCMTMS/TOR`?
Antwort:
- `PARTY`: `/SCMTMS/D_TORPTY`
- `DOCREFERENCE`: `/SCMTMS/D_TORDRF`
- `EXECUTIONINFORMATION`: `/SCMTMS/D_TOREXE`
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`

## Karte
Frage: Welche Daten enthält der TOR-Knoten `EXECUTIONINFORMATION`?
Antwort: Die Ereignisse der Ausführung, z. B. `EP_ARRIVAL` mit Ist-Zeitpunkt (`ACTUAL_DATE`) und Stopp (`TORSTOPUUID`).
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TOREXE`

## Karte
Frage: Wie heißt die Assoziation vom `ROOT` zu `EXECUTIONINFORMATION`?
Antwort: `EXEC`
Quelle: U20 Mandant 510, `/BOBF/OBM_ASSOC`, `/SCMTMS/IF_TOR_C`

## Karte
Frage: In welchem Feld von `/SCMTMS/D_TORPTY` steht die Partnerrolle, und was bedeutet `SP`?
Antwort: `PARTY_RCO`; `SP` = Spediteur.
Quelle: U20 Mandant 510, Tabellen `/SCMTMS/D_TORPTY`, `TPART`

## Karte
Frage: Welche Felder von `/SCMTMS/D_TORDRF` beschreiben den referenzierten Beleg?
Antwort:
- `BTD_ID`: Belegnummer
- `BTD_TCO`: Belegart für Geschäftsvorgang
- `BTDITEM_ID`: Position
- `ORIG_REF_BO`: Kurzform des Business-Objekts
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORDRF`

## Karte
Frage: Auf welchen Beleg verweist in U20 die Belegreferenz der Frachteinheit `4100011722`?
Antwort: Auf den Speditionsauftrag `1100000743` (`ORIG_REF_BO` = `TRQ`, `ORIGIN` = `P`: von Vorgängerbeleg abgeleitet).
Quelle: U20 Mandant 510, Tabellen `/SCMTMS/D_TORDRF`, `/SCMTMS/D_TRQROT`

## Karte
Frage: Was ist ein **delegierter Knoten** in `/SCMTMS/TOR`? Nenne ein Beispiel.
Antwort: Ein Knoten (Typ `D`), dessen Daten zu einem abhängigen Objekt gehören. Beispiel: `TRANSPORTCHARGES` mit `/SCMTMS/TCC_TRNSP_CHRG`.
Quelle: U20 Mandant 510, Tabellen `/BOBF/OBM_NODE`, `/BOBF/OBM_BO`

## Karte
Frage: Zu welchen abhängigen Objekten gehören die TOR-Knoten `TRANSPORTCHARGES`, `TEXTCOLLECTION` und `ATTACHMENTFOLDER`?
Antwort:
- `TRANSPORTCHARGES`: `/SCMTMS/TCC_TRNSP_CHRG`
- `TEXTCOLLECTION`: `/SCMTMS/TXC`
- `ATTACHMENTFOLDER`: `/SCMTMS/ATF`
Quelle: U20 Mandant 510, Tabellen `/BOBF/OBM_NODE`, `/BOBF/OBM_BO`

## Karte
Frage: Wie kommt man im Code von einem Frachtauftrag zu seinen Kosten?
Antwort: Über die Assoziation `TRANSPORTCHARGES` am `ROOT` (Kardinalität 1:0...1).
Quelle: U20 Mandant 510, `/BOBF/OBM_ASSOC`, `/SCMTMS/IF_TOR_C`

## Karte
Frage: Welche Knoten sind die Positions-Gegenstücke zu `PARTY` und `DOCREFERENCE`?
Antwort: `ITEMPARTY` und `ITEMDOCREFERENCE`; sie hängen unter `ITEM_TR`.
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_ASSOC`

## Karte
Frage: Nenne drei transiente Knoten von `/SCMTMS/TOR`.
Antwort: `SUMMARY`, `EXECUTIONINFORMATION_TR`, `CC_CHG_TR` - ohne Datenbanktabelle.
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE` (Feld `TRANSIENT`)

## Karte
Frage: Ist der TOR-Knoten `EXECUTIONINFORMATION` sperrbar?
Antwort: Ja (`LOCKABLE` = `X`).
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`
