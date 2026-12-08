---
bereich: SAP TM > Technik
lektion: T002 Die wichtigsten TM-Business-Objects im Überblick
nummer: T002
stufe: 1
quellen: SAP TM 9.x Enhancement Guide (2017) Kap. 3.1, 3.1.3; U20 Mandant 510 (Tabellen /BOBF/OBM_OBJ, /BOBF/OBM_OBJT, Domänen /BOBF/OBM_OBJCAT, /SCMTMS/TOR_CATEGORY, /SCMTMS/TRQ_CATEGORY)
---

# Lernziel

Nach dieser Lektion kannst du sagen, welches BOPF-Business-Object hinter welchem TM-Beleg steckt und welche Objektkategorien BOPF unterscheidet.

# Was ist ein Business Object?

Ein **Business Object** (BO) steht für eine Art eindeutig identifizierbarer Geschäftsobjekte, beschrieben durch ein Strukturmodell (Knoten), ein internes Prozessmodell und Service-Schnittstellen. Die TM-Prozesse arbeiten auf diesen BOs. Beispiele aus dem Enhancement Guide: Speditionsauftrag und Frachtauftrag.

# Ein BO - viele Belege

In TM stecken mehrere Belegarten in **einem** BO. Welcher Beleg es ist, sagt ein Kategorie-Feld im ROOT-Knoten (siehe P003).

| BO | Text in U20 | Belege |
|---|---|---|
| `/SCMTMS/TOR` | Transportauftrag | Frachtauftrag (`TO`), Frachteinheit (`FU`), Frachtbuchung (`BO`), Serviceauftrag (`SO`), Transporteinheit (`TU`) - Feld `TOR_CAT` |
| `/SCMTMS/TRQ` | Transportanfrage | OTR (`01`), DTR (`02`), Speditionsauftrag (`03`), Speditionsangebot (`04`) u. a. - Feld `TRQ_CAT` |
| `/SCMTMS/SUPPFREIGHTINVREQ` | Frachtabrechnungsbelege | Frachtabrechnungsbeleg (FAB) |
| `/SCMTMS/CUSTFREIGHTINVREQ` | Speditionsabrechnungsbeleg | Abrechnung an den Kunden (LSP) |

```diagram
/SCMTMS/TRQ : OTR, DTR, Speditionsauftrag
> Frachteinheitenbildung
/SCMTMS/TOR : Frachteinheit, Frachtauftrag, Frachtbuchung
> Abrechnung
/SCMTMS/SUPPFREIGHTINVREQ : Frachtabrechnungsbeleg
```

:::pitfall
`TOR` heißt **Transportation Order** - nicht "Freight Order". Die Freight Order ist nur eine von mehreren Kategorien im BO `/SCMTMS/TOR`.
:::

# Objektkategorien in BOPF

BOPF ordnet jedes BO einer Kategorie zu (Feld `OBJCAT` in `/BOBF/OBM_OBJ`). In U20:

| Kategorie | Bedeutung | TM-Beispiele |
|---|---|---|
| `0` Geschäftsprozessobjekt | die eigentlichen Belege | `/SCMTMS/TOR`, `/SCMTMS/TRQ`, `/SCMTMS/SUPPFREIGHTINVREQ`, `/SCMTMS/PLN` |
| `1` Abhängiges Objekt | wiederverwendbarer Teil, lebt nur im Kontext eines anderen BOs | `/SCMTMS/TCC_TRNSP_CHRG` (Transportkosten) |
| `3` Stammdatenobjekt | Zugriff auf Stammdaten | `/SCMTMS/LOCATION`, `/SCMTMS/BUPA`, `/SCMTMS/RESOURCE`, `/SCMTMS/FREIGHTAGREEMENT` |
| `4` Metadatenobjekt | steuert das Verhalten zur Laufzeit | `/SCMTMS/FUB_RULE` (Frachteinheitsbildungsregel), `/SCMTMS/VSR_PLANNING_PROFILE` |

Die Beschreibungen passen zum Enhancement Guide: **abhängige Objekte** sind z. B. Adresse, Anlagenordner, Textsammlung und Transportkosten; **Metadatenobjekte** sind z. B. Frachteinheitsbildungsregel und Planungs- und Selektionsprofile.

:::important
Die Lokation ist in U20 als `/SCMTMS/LOCATION` "Lokation (schreibgeschützt)" modelliert: TM liest Stammdaten über solche BOs, gepflegt werden sie in den Stammdaten-Transaktionen.
:::

# Im System

In U20 (Mandant 510):

- `BOBX`: in der Liste der Geschäftsprozessobjekte `/SCMTMS/TOR` und `/SCMTMS/TRQ` suchen.
- `SE16`: Tabelle `/BOBF/OBM_OBJ`, Name `/SCMTMS/*`, Version `00000` - Spalte `OBJCAT` zeigt die Kategorie.

# Quiz

:::quiz
Frage: In welchem BO steckt die **Frachteinheit**?
- [ ] `/SCMTMS/TRQ`
- [x] `/SCMTMS/TOR`
- [ ] `/SCMTMS/FUB_RULE`
Erklärung: `/SCMTMS/FUB_RULE` ist die Regel zur Frachteinheitenbildung (Metadatenobjekt), nicht die Frachteinheit selbst.
:::

:::quiz
Frage: Welches BO steht hinter dem **Frachtabrechnungsbeleg**?
- [ ] `/SCMTMS/CUSTFREIGHTINVREQ`
- [x] `/SCMTMS/SUPPFREIGHTINVREQ`
- [ ] `/SCMTMS/TCC_TRNSP_CHRG`
:::

:::quiz
Frage: Was ist ein **abhängiges Objekt** in BOPF?
- [ ] ein BO, das nur lesend auf Stammdaten zugreift
- [x] ein wiederverwendbarer Teil, der nur im Kontext eines anderen BOs existiert
- [ ] ein BO, das von einem anderen BO erbt
:::

# Quellen

- SAP TM 9.x Enhancement Guide (2017), Kap. 3.1 und 3.1.3.
- U20 Mandant 510, gesehen am 03.12.2026: `/BOBF/OBM_OBJ` (Kategorien), `/BOBF/OBM_OBJT` (Texte), Domänen `/BOBF/OBM_OBJCAT`, `/SCMTMS/TOR_CATEGORY`, `/SCMTMS/TRQ_CATEGORY`.

## Karte
Frage: Was ist ein **Business Object** im Sinne von BOPF?
Antwort: Eine Art eindeutig identifizierbarer Geschäftsobjekte, beschrieben durch Strukturmodell (Knoten), internes Prozessmodell und Service-Schnittstellen.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1

## Karte
Frage: Wofür steht `/SCMTMS/TOR`, und welche Belege stecken darin?
Antwort: **Transportation Order** (Transportauftrag). Darin: Frachtauftrag, Frachteinheit, Frachtbuchung, Serviceauftrag, Transporteinheit - unterschieden über `TOR_CAT`.
Quelle: U20 Mandant 510, `/BOBF/OBM_OBJT`, Domäne `/SCMTMS/TOR_CATEGORY`

## Karte
Frage: Wofür steht `/SCMTMS/TRQ`, und welche Belege stecken darin?
Antwort: **Transportation Request** (Transportanfrage). Darin u. a. OTR, DTR, Speditionsauftrag, Speditionsangebot - unterschieden über `TRQ_CAT`.
Quelle: U20 Mandant 510, `/BOBF/OBM_OBJT`, Domäne `/SCMTMS/TRQ_CATEGORY`

## Karte
Frage: Welche BOs stehen hinter Frachtabrechnungsbeleg und Speditionsabrechnungsbeleg?
Antwort:
- Frachtabrechnungsbeleg: `/SCMTMS/SUPPFREIGHTINVREQ`
- Speditionsabrechnungsbeleg: `/SCMTMS/CUSTFREIGHTINVREQ`
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_OBJT`

## Karte
Frage: In welchem Feld von `/BOBF/OBM_OBJ` steht die Objektkategorie eines BOs?
Antwort: `OBJCAT` (Domäne `/BOBF/OBM_OBJCAT`)
Quelle: U20 Mandant 510

## Karte
Frage: Was bedeuten die BOPF-Objektkategorien `0`, `1`, `3` und `4`?
Antwort:
- `0`: Geschäftsprozessobjekt
- `1`: abhängiges Objekt
- `3`: Stammdatenobjekt
- `4`: Metadatenobjekt
Quelle: U20 Mandant 510, Domäne `/BOBF/OBM_OBJCAT`

## Karte
Frage: Was ist ein **Metadatenobjekt** in TM? Nenne ein Beispiel.
Antwort: Ein BO, das Daten liefert, die das Verhalten eines Prozesses zur Laufzeit steuern - z. B. `/SCMTMS/FUB_RULE` (Frachteinheitsbildungsregel) oder Planungsprofile.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.3; U20 `/BOBF/OBM_OBJ`

## Karte
Frage: Was ist ein **abhängiges Objekt** in TM? Nenne ein Beispiel.
Antwort: Ein wiederverwendbarer Teil, der nur im Kontext eines anderen BOs existiert - z. B. `/SCMTMS/TCC_TRNSP_CHRG` (Transportkosten), Adresse, Textsammlung.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.3; U20 `/BOBF/OBM_OBJ`

## Karte
Frage: Zu welcher Kategorie gehören in U20 `/SCMTMS/LOCATION` und `/SCMTMS/BUPA`?
Antwort: `3` Stammdatenobjekt. `/SCMTMS/LOCATION` heißt in U20 "Lokation (schreibgeschützt)".
Quelle: U20 Mandant 510, Tabellen `/BOBF/OBM_OBJ`, `/BOBF/OBM_OBJT`
