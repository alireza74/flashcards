---
bereich: SAP TM > Technik
lektion: T026 Das BO /SCMTMS/TRQ: Speditionsauftrag und Transportbedarfe im Datenmodell
nummer: T026
stufe: 1
quellen: U20 Mandant 510 (/BOBF/OBM_OBJ, /BOBF/OBM_NODE, /SCMTMS/IF_TRQ_C, /SCMTMS/D_TRQROT, /SCMTMS/D_TRQITM, DD03L, DD04T, DD07T); SAP TM 9.x Enhancement Guide (2017)
---

# Lernziel

Nach dieser Lektion kannst du das BO `/SCMTMS/TRQ` in U20 finden, seine wichtigsten Knoten und Tabellen nennen und Kopf und Positionen eines Speditionsauftrags in `/SCMTMS/D_TRQROT` und `/SCMTMS/D_TRQITM` lesen.

# Ein BO für viele Belege

Hinter Speditionsauftrag, Speditionsangebot und den Transportbedarfen aus SD/MM/LE steht **ein** Business Object: `/SCMTMS/TRQ` (Transportanfrage, siehe T002). Welcher Beleg es ist, sagt das Feld `TRQ_CAT` im Kopf.

| `TRQ_CAT` | Bedeutung (U20) |
|---|---|
| `01` | Auftragsbasierter Transportbedarf (OTR) |
| `02` | Lieferungsbasierter Transportbedarf (DTR) |
| `03` | Speditionsauftrag |
| `04` | Speditionsangebot |
| `05` / `06` | OTR bzw. DTR - transient |
| `07` | EWM-Lageranforderung |
| `08` | JIT-Abruf |

:::important
Das BO hat in U20 den Schlüssel `80E0ED0A0C021DEE888519BA069E1E19` (`/BOBF/OBM_OBJ`). Im Code nimmt man nie den Wert, sondern die Konstante `/SCMTMS/IF_TRQ_C=>SC_BO_KEY`. `SC_BO_NAME` ist `'/SCMTMS/TRQ'`.
:::

# Knoten und Tabellen

Die Knoten mit eigener Datenbanktabelle liest man aus `/BOBF/OBM_NODE` (BO-Schlüssel, Version `00000`, Feld `DATABASE_TABLE`). In U20 sind es 21. Die wichtigsten:

| Knoten | Tabelle | Inhalt |
|---|---|---|
| `ROOT` | `/SCMTMS/D_TRQROT` | Kopf |
| `ITEM` | `/SCMTMS/D_TRQITM` | Positionen |
| `STAGE` | `/SCMTMS/D_TRQSTG` | Abschnitte |
| `PARTY`, `ITEMPARTY` | `/SCMTMS/D_TRQPTY` | Partner auf Kopf und Position |
| `DOCREFERENCE`, `ITEMDOCREFERENCE` | `/SCMTMS/D_TRQDRF` | Belegreferenzen |
| `BLOCK`, `ITEMBLOCK` | `/SCMTMS/D_TRQBLK` | Sperren |
| `INCOTERM` | `/SCMTMS/D_TRQINC` | Incoterms |
| `ITEMDANGGOODSINFO` | `/SCMTMS/D_TRQDGI` | Gefahrgutinfo der Position |

:::pitfall
Mehrere Knoten teilen sich eine Tabelle: `PARTY` und `ITEMPARTY` liegen beide in `/SCMTMS/D_TRQPTY`, die vier Adressknoten (`LCADDRESS`, `PARTYLCADDRESS`, `ITEMLCADDRESS`, `ITEMPARTYLCADDRESS`) in `/SCMTMS/D_TRQLCA`. Wer per SE16 liest, muss also über `PARENT_KEY` auf den richtigen Elternknoten filtern.
:::

# Kopf: `/SCMTMS/D_TRQROT`

| Feld | Bedeutung (Datenelement in U20) |
|---|---|
| `DB_KEY` | technischer Schlüssel des Knotens |
| `TRQ_ID` | ID des Speditionsauftrags/-angebots oder Transportbedarfs |
| `TRQ_TYPE` | Art des Belegs, z. B. Speditionsauftragsart |
| `TRQ_CAT` | Kategorie (Tabelle oben) |
| `LIFECYCLE` | Lebenszyklusstatus |
| `BASE_BTD_TCO` | Art des Originalgeschäftsvorgangsbelegs |
| `BASE_BTD_ID` | Basis-Geschäftsvorgangsbeleg |

Werte von `LIFECYCLE` (Domäne `/SCMTMS/TRQ_LIFECYCLE_STATUS`): `00` Entwurf, `01` Neu, `02` In Planung, `03` Geplant, `04` In Ausführung, `05` Ausgeführt, `06` Teilweise fakturiert, `07` Erledigt, `08` Nicht übermittelt, `09` Übermittelt, `10` Storniert, `15` Ermittlung ausstehend.

# Positionen: `/SCMTMS/D_TRQITM`

- `PARENT_KEY` zeigt auf den `DB_KEY` des Kopfs.
- `ITEM_PARENT_KEY` ist der Schlüssel der übergeordneten Position. So entsteht eine Positionshierarchie.
- `ITEM_CAT` ist die Positionskategorie, z. B. `PRD` Produkt, `PKG` Packstück, `APM` Packhilfsmittel, `TXT` Text, `SRV` Service, `TUR` Container.
- `BASE_BTD_TCO` / `BASE_BTD_ID` gibt es auch auf Positionsebene.

```diagram
D_TRQROT : DB_KEY
> PARENT_KEY
D_TRQITM : Position 10
> ITEM_PARENT_KEY
D_TRQITM : Unterposition
```

# Beispiel in U20

Speditionsauftrag `1100000514` (Mandant 510):

- Kopf: `TRQ_CAT` `03`, `TRQ_TYPE` `ZF01`, `LIFECYCLE` `10` (Storniert), `BASE_BTD_ID` leer.
- Eine Position: `ITEM_ID` `10`, `ITEM_CAT` `PRD`, Produkt `HANDELSWARE`, 22 kg, `ITEM_PARENT_KEY` leer (oberste Ebene).

In Mandant 510 gab es am 05.12.2026 keine Einträge mit `TRQ_CAT` `01` oder `02`; OTR und DTR lassen sich dort also nicht per SE16 zeigen.

# Im Programm

Der Enhancement Guide holt den Service Manager für dieses BO so:

```abap
DATA(lo_srv_trq) = /bobf/cl_tra_serv_mgr_factory=>get_service_manager(
                     /scmtms/if_trq_c=>sc_bo_key ).
```

Die Knotenschlüssel stehen in `/SCMTMS/IF_TRQ_C=>SC_NODE`, z. B. `-ROOT`, `-ITEM`, `-STAGE`, `-DOCREFERENCE`. Lesen funktioniert dann wie beim TOR (T019, T025).

# Im System

In U20 (Mandant 510), nur anzeigen:

- `SE16`: `/BOBF/OBM_NODE` mit `BO_KEY` `80E0ED0A0C021DEE888519BA069E1E19`, Version `00000` - Knoten und Tabellen.
- `SE16`: `/SCMTMS/D_TRQROT` mit `TRQ_CAT` `03` - Speditionsaufträge.
- `SE16`: `/SCMTMS/D_TRQITM` mit `PARENT_KEY` = `DB_KEY` aus dem Kopf.
- `SE11`: Domänen `/SCMTMS/TRQ_CATEGORY`, `/SCMTMS/TRQ_LIFECYCLE_STATUS`, `/SCMTMS/ITEM_CATEGORY` (Festwerte).

# Quiz

:::quiz
Frage: Welches Feld unterscheidet in `/SCMTMS/D_TRQROT` Speditionsauftrag und lieferungsbasierten Transportbedarf?
- [ ] `TRQ_TYPE`
- [x] `TRQ_CAT`
- [ ] `LIFECYCLE`
:::

:::quiz
Frage: Wie findet man die Positionen eines Speditionsauftrags in `/SCMTMS/D_TRQITM`?
- [x] `PARENT_KEY` = `DB_KEY` des Kopfs
- [ ] `ITEM_PARENT_KEY` = `TRQ_ID`
- [ ] `ROOT_KEY` = `TRQ_TYPE`
:::

:::quiz
Frage: Was bedeutet `LIFECYCLE` = `10` beim TRQ?
- [ ] Erledigt
- [ ] In Planung
- [x] Storniert
:::

# Quellen

- U20 Mandant 510, gesehen am 05.12.2026: `/BOBF/OBM_OBJ`, `/BOBF/OBM_NODE`, Interface `/SCMTMS/IF_TRQ_C`, Tabellen `/SCMTMS/D_TRQROT`, `/SCMTMS/D_TRQITM`, `DD03L`, `DD04T`, `DD07T`.
- SAP TM 9.x Enhancement Guide (2017), Codebeispiel Service Manager für BO TRQ.

## Karte
Frage: Welche Belege bildet das BO `/SCMTMS/TRQ` ab, und welches Feld unterscheidet sie?
Antwort: U. a. OTR (`01`), DTR (`02`), Speditionsauftrag (`03`), Speditionsangebot (`04`), transiente OTR/DTR (`05`/`06`), EWM-Lageranforderung (`07`), JIT-Abruf (`08`); Feld `TRQ_CAT`.
Quelle: U20 Mandant 510, Domäne `/SCMTMS/TRQ_CATEGORY`

## Karte
Frage: Welche Konstanten liefern BO-Schlüssel und BO-Namen der Transportanfrage?
Antwort: `/SCMTMS/IF_TRQ_C=>SC_BO_KEY` und `/SCMTMS/IF_TRQ_C=>SC_BO_NAME` (`'/SCMTMS/TRQ'`).
Quelle: U20 Mandant 510, `/SCMTMS/IF_TRQ_C`

## Karte
Frage: In welchen Tabellen liegen Kopf, Positionen und Abschnitte der Transportanfrage?
Antwort: ROOT `/SCMTMS/D_TRQROT`, ITEM `/SCMTMS/D_TRQITM`, STAGE `/SCMTMS/D_TRQSTG`.
Quelle: U20 Mandant 510, `/BOBF/OBM_NODE`

## Karte
Frage: Wo liest man die Knoten eines BO mit ihren Datenbanktabellen?
Antwort: In `/BOBF/OBM_NODE` mit BO-Schlüssel und Version `00000`, Feld `DATABASE_TABLE`.
Quelle: U20 Mandant 510, `/BOBF/OBM_NODE`

## Karte
Frage: Welche TRQ-Knoten teilen sich die Tabelle `/SCMTMS/D_TRQPTY`?
Antwort: `PARTY` und `ITEMPARTY` (Partner am Kopf bzw. an der Position, laut Knotennamen). Beim Lesen über `PARENT_KEY` auf den Elternknoten filtern.
Quelle: U20 Mandant 510, `/BOBF/OBM_NODE`

## Karte
Frage: Was steht in den Feldern `TRQ_ID`, `TRQ_TYPE` und `TRQ_CAT` von `/SCMTMS/D_TRQROT`?
Antwort: `TRQ_ID`: Belegnummer; `TRQ_TYPE`: Belegart (z. B. Speditionsauftragsart); `TRQ_CAT`: Kategorie (OTR, DTR, Speditionsauftrag ...).
Quelle: U20 Mandant 510, `DD03L`, `DD04T`

## Karte
Frage: Was bedeuten `BASE_BTD_TCO` und `BASE_BTD_ID` im TRQ?
Antwort: Art des Originalgeschäftsvorgangsbelegs und Basis-Geschäftsvorgangsbeleg; es gibt sie auf Kopf und Position.
Quelle: U20 Mandant 510, `DD04T`, `DD03L`

## Karte
Frage: Welche Werte hat der Lebenszyklusstatus `LIFECYCLE` des TRQ?
Antwort: `00` Entwurf, `01` Neu, `02` In Planung, `03` Geplant, `04` In Ausführung, `05` Ausgeführt, `06` Teilweise fakturiert, `07` Erledigt, `08` Nicht übermittelt, `09` Übermittelt, `10` Storniert, `15` Ermittlung ausstehend.
Quelle: U20 Mandant 510, Domäne `/SCMTMS/TRQ_LIFECYCLE_STATUS`

## Karte
Frage: Wie hängen Positionen in `/SCMTMS/D_TRQITM` am Kopf und untereinander?
Antwort: `PARENT_KEY` = `DB_KEY` des Kopfs; `ITEM_PARENT_KEY` = Schlüssel der übergeordneten Position (Positionshierarchie).
Quelle: U20 Mandant 510, `/SCMTMS/D_TRQITM`, `DD04T`

## Karte
Frage: Was bedeuten die Positionskategorien `PRD`, `PKG` und `APM`?
Antwort: `PRD` Produkt, `PKG` Packstück, `APM` Packhilfsmittel (Domäne `/SCMTMS/ITEM_CATEGORY`, Feld `ITEM_CAT`).
Quelle: U20 Mandant 510, Domäne `/SCMTMS/ITEM_CATEGORY`

## Karte
Frage: Wie holt man den Service Manager für das BO Transportanfrage?
Antwort: `/bobf/cl_tra_serv_mgr_factory=>get_service_manager( /scmtms/if_trq_c=>sc_bo_key )`.
Quelle: SAP TM 9.x Enhancement Guide (2017); U20 Mandant 510, `/SCMTMS/IF_TRQ_C`

## Karte
Frage: Wie sieht Speditionsauftrag `1100000514` in U20 510 aus?
Antwort: `TRQ_CAT` `03`, `TRQ_TYPE` `ZF01`, `LIFECYCLE` `10` (Storniert); eine Position `10`, `PRD`, Produkt `HANDELSWARE`, 22 kg.
Quelle: U20 Mandant 510, `/SCMTMS/D_TRQROT`, `/SCMTMS/D_TRQITM`
