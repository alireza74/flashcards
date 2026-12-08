---
bereich: SAP TM > Technik
lektion: T027 Stammdaten-BOs: Beispiel /SCMTMS/LOCATION
nummer: T027
stufe: 1
quellen: U20 Mandant 510 (/BOBF/OBM_OBJ, /BOBF/OBM_NODE, Domäne /BOBF/OBM_OBJCAT, /SCMTMS/IF_LOCATION_C, CDS /SCMTMS/VE_LOCRT, I_LocationBasic, /SAPAPO/LOC)
---

# Lernziel

Nach dieser Lektion kannst du die Stammdaten-BOs von TM in U20 finden, am Beispiel `/SCMTMS/LOCATION` Knoten, Queries und Konstanten nennen und erklären, warum hinter dem Knoten `ROOT` keine eigene TM-Tabelle, sondern ein CDS-View auf `/SAPAPO/LOC` steht.

# Objektkategorie: Wie man Stammdaten-BOs findet

Jedes BOPF-BO hat in `/BOBF/OBM_OBJ` eine **Objektkategorie** (Feld `OBJCAT`, Domäne `/BOBF/OBM_OBJCAT`):

| `OBJCAT` | Bedeutung |
|---|---|
| `0` | Business Process Object (z. B. `/SCMTMS/TRQ`, T026) |
| `3` | **Master Data Object** |
| `4` | Meta Data Object |
| `9` | Configuration Object |

Weitere Werte: 1 Dependent, 2 Mass Data Run, 5 Controller, 6 Technical, 7 Message, 8 Test, D Draft Object.

Filtert man auf `OBJCAT = 3`, Version `00000` und Namen `/SCM*`, liefert U20 510 **17** BOs, darunter:

| BO | Stammdatum |
|---|---|
| `/SCMTMS/LOCATION` | Lokation |
| `/SCMTMS/TRANSPORTATIONZONE` | Transportzone |
| `/SCMTMS/TRANSPORTATIONLANE`, `/SCMTMS/TRADELANE` | Transportverbindung, Trade Lane |
| `/SCMTMS/BUPA` | Geschäftspartner |
| `/SCMTMS/MATERIAL` | Material |
| `/SCMTMS/RESOURCE`, `/SCMTMS/DRIVER` | Ressource, Fahrer |
| `/SCMTMS/FREIGHTAGREEMENT` | Frachtvereinbarung |
| `/SCMTMS/TC_RATES`, `/SCMTMS/TC_SCALE` | Tariftabelle, Skala |

# Das BO `/SCMTMS/LOCATION`

- BO-Schlüssel in U20: `80000C07AC501DEB80C25620900C042C`, Kategorie 3.
- Konstanten: `/SCMTMS/IF_LOCATION_C` mit `SC_BO_KEY` und `SC_BO_NAME = '/SCMTMS/LOCATION'`. Im Code nie den Schlüsselwert, immer die Konstante.

## Knoten

| Knoten | "Tabelle" in `/BOBF/OBM_NODE` |
|---|---|
| `ROOT` | `/SCMTMS/VE_LOCRT` |
| `DESCRIPTION` | `/SCMTMS/VE_LOCTX` |
| `ALTERNATIVE_IDENTIFICATI` | `/SCMTMS/VE_LOCAI` |
| `TIME_INFORMATION` | `/SCMTMS/VE_LOCTI` |
| `VALID_EQUIPMENT` | `/SCMTMS/VE_LOCVE` |
| `SELECTED_ADDRESS_DETAILS` | `/SCMTMS/VE_LOCAD` |

Daneben gibt es Knoten ohne Tabelle, z. B. `BUSINESS_PARTNER_BO`, `OPERATINGTIMES_BO`, `HANDLING_RESOURCE_BO` und `/BOFU/ADDRESS`, sowie die `*_PROPERTY`- und `*_MESSAGE`-Knoten (T023, T024).

## Queries am `ROOT`

| Query | Attribute (Auszug) |
|---|---|
| `QUERY_BY_IDENTIFIER` | `LOCATION_ID` |
| `QUERY_BY_BUSINESS_PARTNE` | `BUSINESS_PARTNER_ID`, `PARTNER_GUID`, `LIFECYCLE_STATUS` |
| `QUERY_BY_ADDRESS` | `ADRNUMMER`, `ADDRESS_ID` |
| `QUERY_BY_PHYSICAL_ADDRESS` | |

Die Schlüssel stehen unter `/SCMTMS/IF_LOCATION_C=>SC_QUERY-ROOT-...`, die Attributnamen unter `SC_QUERY_ATTRIBUTE-ROOT-...`.

# Hinter `ROOT`: ein CDS-View statt einer TM-Tabelle

Bei `/SCMTMS/TRQ` steht im Knoten eine Tabelle `/SCMTMS/D_...` (T026). Bei der Lokation heißt die "Tabelle" `/SCMTMS/VE_LOCRT`, und das ist ein **CDS-View** (`define view entity`, Label "BOPF: Location Root", Paket `/SCMTMS/CDS_FO_LOCATION`) mit einer Zugriffskontrolle gleichen Namens.

Die Kette in U20:

`/SCMTMS/VE_LOCRT` -> `I_LocationBasic` -> Tabelle `/SAPAPO/LOC`

Der View benennt die Felder in die BO-Namen um, zum Beispiel:

| CDS-Feld | BO-Feld |
|---|---|
| `Location` | `location_id` |
| `LocationType` | `location_type_code` |
| `BusinessPartnerUUID` / Geschäftspartner | `partner_guid` / `business_partner_id` |
| `LocationIsMarkedForDeletion` | `lifecycle_status`: `'04'` wenn markiert, sonst `'02'` |
| `Latitude`, `Longitude` | `latitude_value`, `longitude_value`, Einheit fest `'DEG'` |
| `AddressID` | `adrnummer` |

:::important
Der View filtert drei Lokationstypen heraus: `1005` (Transportzonen), `1031` (geographische Gebiete) und `1050` (Subcontractors). Transportzonen haben ihr eigenes BO `/SCMTMS/TRANSPORTATIONZONE`. In U20 510 sind z. B. `ZIP_ZONE_1` und `DE MITTE` in `/SAPAPO/LOC` Typ 1005 - über `/SCMTMS/LOCATION` findet man sie nicht.
:::

:::pitfall
Wer Lokationen per SE16 sucht, findet keine Tabelle `/SCMTMS/D_LOC...`. Die Daten liegen in `/SAPAPO/LOC` (Name im Feld `LOCNO`, `LOCID` ist ein 22-stelliger technischer Schlüssel).
:::

## Andere Stammdaten-BOs

| BO | Tabelle am `ROOT` |
|---|---|
| `/SCMTMS/MATERIAL` | `/SCMTMS/VE_PRDRT` |
| `/SCMTMS/RESOURCE` | `/SCMTMS/VE_RESRT` |
| `/SCMTMS/FREIGHTAGREEMENT` | `/SCMTMS/D_FAGROT` (eigene TM-Tabelle) |
| `/SCMTMS/TRANSPORTATIONZONE`, `/SCMTMS/TRANSPORTATIONLANE` | keine Tabelle eingetragen |

Merke: `ROOT`-Tabellen nicht raten, sondern in `/BOBF/OBM_NODE` nachsehen.

# Quiz

:::quiz
Frage: Welche Objektkategorie haben Stammdaten-BOs in /BOBF/OBM_OBJ?
- [ ] 0
- [x] 3
- [ ] 9
:::

:::quiz
Frage: Woher liest der Knoten ROOT von /SCMTMS/LOCATION seine Daten?
- [ ] aus einer Tabelle /SCMTMS/D_LOCRT
- [x] aus dem CDS-View /SCMTMS/VE_LOCRT, der über I_LocationBasic auf /SAPAPO/LOC geht
- [ ] aus dem Geschäftspartner
:::

:::quiz
Frage: Warum findet man eine Transportzone nicht über /SCMTMS/LOCATION?
- [x] /SCMTMS/VE_LOCRT filtert Lokationstyp 1005 heraus; Zonen haben ein eigenes BO.
- [ ] Transportzonen liegen nicht in /SAPAPO/LOC.
- [ ] Die Query QUERY_BY_IDENTIFIER kennt keine Zonen-IDs.
:::

# Quellen

- U20 Mandant 510: `/BOBF/OBM_OBJ`, `/BOBF/OBM_NODE`, Domäne `/BOBF/OBM_OBJCAT`, Interface `/SCMTMS/IF_LOCATION_C`, CDS-Views `/SCMTMS/VE_LOCRT` und `I_LocationBasic`, Tabelle `/SAPAPO/LOC`, gelesen am 05.12.2026.

## Karte
Frage: Woran erkennt man in /BOBF/OBM_OBJ ein Stammdaten-BO?
Antwort: Objektkategorie OBJCAT = 3 (Master Data Object), Domäne /BOBF/OBM_OBJCAT.
Quelle: U20 510, /BOBF/OBM_OBJ, Domäne /BOBF/OBM_OBJCAT

## Karte
Frage: Welche OBJCAT-Werte haben Business Process Object, Meta Data Object und Configuration Object?
Antwort: 0, 4 und 9.
Quelle: U20 510, Domäne /BOBF/OBM_OBJCAT

## Karte
Frage: Nenne fünf Stammdaten-BOs von TM in U20.
Antwort: z. B. /SCMTMS/LOCATION, /SCMTMS/TRANSPORTATIONZONE, /SCMTMS/BUPA, /SCMTMS/MATERIAL, /SCMTMS/RESOURCE (weitere: TRANSPORTATIONLANE, TRADELANE, DRIVER, FREIGHTAGREEMENT, TC_RATES).
Quelle: U20 510, /BOBF/OBM_OBJ (OBJCAT 3)

## Karte
Frage: Wie heißt das Konstanteninterface des Lokations-BOs, und welche Konstante gibt den BO-Schlüssel?
Antwort: /SCMTMS/IF_LOCATION_C, Konstante SC_BO_KEY (SC_BO_NAME = '/SCMTMS/LOCATION').
Quelle: U20 510, /SCMTMS/IF_LOCATION_C

## Karte
Frage: Welche Knoten von /SCMTMS/LOCATION haben einen Eintrag in DATABASE_TABLE?
Antwort: ROOT, DESCRIPTION, ALTERNATIVE_IDENTIFICATI, TIME_INFORMATION, MTR_TIME_INFORMATION, VALID_EQUIPMENT, SELECTED_ADDRESS_DETAILS (alle /SCMTMS/VE_LOC..).
Quelle: U20 510, /BOBF/OBM_NODE

## Karte
Frage: Welche Queries hat der ROOT des Lokations-BOs?
Antwort: QUERY_BY_IDENTIFIER, QUERY_BY_BUSINESS_PARTNE, QUERY_BY_ADDRESS, QUERY_BY_PHYSICAL_ADDRESS.
Quelle: U20 510, /SCMTMS/IF_LOCATION_C (SC_QUERY-ROOT)

## Karte
Frage: Was ist /SCMTMS/VE_LOCRT?
Antwort: Ein CDS-View (define view entity, "BOPF: Location Root") mit gleichnamiger Zugriffskontrolle; er dient als Datenquelle des Knotens ROOT von /SCMTMS/LOCATION.
Quelle: U20 510, DDLS/DCLS /SCMTMS/VE_LOCRT, /BOBF/OBM_NODE

## Karte
Frage: In welcher Tabelle liegen die Lokationen letztlich, und über welchen View?
Antwort: /SAPAPO/LOC, gelesen über I_LocationBasic, darauf /SCMTMS/VE_LOCRT.
Quelle: U20 510, DDLS /SCMTMS/VE_LOCRT, I_LocationBasic

## Karte
Frage: Welche Lokationstypen filtert /SCMTMS/VE_LOCRT heraus?
Antwort: 1005 Transportzonen, 1031 geographische Gebiete, 1050 Subcontractors.
Quelle: U20 510, DDLS /SCMTMS/VE_LOCRT

## Karte
Frage: Wie bildet /SCMTMS/VE_LOCRT den Lebenszyklusstatus einer Lokation?
Antwort: Aus LocationIsMarkedForDeletion: 'X' -> lifecycle_status '04', sonst '02'.
Quelle: U20 510, DDLS /SCMTMS/VE_LOCRT

## Karte
Frage: Wie heißen Name und technischer Schlüssel einer Lokation in /SAPAPO/LOC?
Antwort: Name im Feld LOCNO, technischer Schlüssel LOCID (22 Zeichen).
Quelle: U20 510, /SAPAPO/LOC

## Karte
Frage: Welche ROOT-Tabellen haben /SCMTMS/MATERIAL, /SCMTMS/RESOURCE und /SCMTMS/FREIGHTAGREEMENT?
Antwort: /SCMTMS/VE_PRDRT, /SCMTMS/VE_RESRT und die TM-Tabelle /SCMTMS/D_FAGROT.
Quelle: U20 510, /BOBF/OBM_NODE
