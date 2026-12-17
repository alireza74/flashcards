---
bereich: SAP TM > Technik
lektion: T058 Data Access Definitions anlegen
nummer: T058
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 4.3.2; U20 Mandant 510 (/SCMTMS/C_DAD, /SCMTMS/D_DCPRF, /SCMTMS/IF_COND_DETERM_CLASS)
---

# Lernziel

Nach dieser Lektion kennst du die drei Wege, eine Data Access Definition (DAD) anzulegen, und erkennst in U20 an der Tabelle `/SCMTMS/C_DAD`, welcher Weg genutzt wurde.

# Drei Wege

Eine DAD liefert einen Eingabewert für Conditions (T057). Der Guide nennt drei Wege:

| Weg | Liest | Implementierung? |
|---|---|---|
| 1. BO-Daten | ein Attribut eines BO-Knotens | nein |
| 2. Data Crawler Profile | Daten entlang eines Pfads über Knoten und BOs | nein |
| 3. Determination Class | was eine eigene Klasse berechnet | ja |

SPRO: ... > Basic Functions > Conditions > **Data Access Definition**, dort Neue Einträge.

# Weg 1: BO-Daten

Man gibt BO, Knoten und Feld an. Guide-Beispiel `ZENH_TOR_CAT`: BO `/SCMTMS/TOR`, Knoten `ROOT`, Feld `TOR_CAT`.

- Bis zu **zwei Filter**: weitere Attribute desselben Knotens mit festem Wert, z. B. nur lesen, wenn `CREATED_BY` = `POLCH`.
- Ein **Datenelement** sorgt für eine passende F4-Hilfe.
- Sofort nutzbar, kein Code.

U20-Beispiel `/SCMTMS/TRQ_ITEM_PRD`: BO `/SCMTMS/TRQ`, Knoten `ITEM`, Feld `PRODUCT_ID`, Filter `ITEM_CAT` = `PRD`, Datenelement `/SCMTMS/PRODUCT_ID`.

# Weg 2: Data Crawler Profile

Der **Data Crawler** definiert einen Navigationspfad von einem Quellknoten zu einem Zielknoten, auch über BO-Grenzen, und liest die Daten der beteiligten Knoten. Auch hier kein Code.

Das Profil pflegt man im IMG unter ... > Conditions > **Define Data Crawler Profile** (ältere Releases: SM34, View-Cluster `/SCMTMS/VC_DCPRF`).

- **Profilkopf**: Profile ID, BO, Startknoten, Kennzeichen Fill Data.
- **Path Steps**: Step ID, vorheriger Schritt, Quellknoten, **Assoziation** (z. B. `ITEM_MAIN`), Zielknoten.
- **Fill Data** am Schritt gesetzt: Daten der Zielknoten werden gelesen. Nicht gesetzt: nur Schlüssel für weitere Schritte.

Die DAD verweist dann auf Profile ID, Step ID und Feldname. Im eigenen Code nutzt man das Profil über die Klasse `/SCMTMS/CL_DATA_CRAWLER`, Methode `GET_DATA`.

U20-Beispiel `/SCMTMS/TOR_SRC_LOC`: Profil `/SCMTMS/TOR_SRC_LOC`, Schritt `010`, Feld `LOG_LOCID`. Die Profilköpfe stehen in `/SCMTMS/D_DCPRF`.

# Weg 3: Determination Class

Man schreibt eine Klasse, die das Interface `/SCMTMS/IF_COND_DETERM_CLASS` implementiert. Es hat nur eine Methode: **`EXTRACT_DATA_MASS`**. Sie bekommt u. a. die BO-Instanzschlüssel (`IT_BOINST_KEY`) und gibt die Ergebnisse in `ET_BOKEY_DOKEY_DATA` zurück.

Sinnvoll ist das, wenn Daten **gelesen und ausgewertet** werden und ein **aggregiertes Ergebnis** statt der Rohdaten herauskommen soll. Guide-Beispiel `/SCMTMS/CL_COND_CAPA_CHECK`: vergleicht die Kapazitätsauslastung von Frachtaufträgen mit der Maximalkapazität und liefert "S" (ausreichend) oder "O" (überladen).

U20-Beispiel: DAD `/SCMTMS/FU_TRQ_LOC` mit Klasse `/SCMTMS/CL_FU_DET_TRQ_MULTLOC`.

# Welcher Weg? In U20 ablesen

In `/SCMTMS/C_DAD` ist je Weg eine andere Feldgruppe gefüllt:

| Weg | Felder |
|---|---|
| 1 | `BO_NAME`, `BO_NODE_NAME`, `BO_FIELD_NAME`, `KEY_FIELD_NAME`/`VALUE` (Filter) |
| 2 | `DC_PROF`, `DC_STEP`, `DC_FIELDNAME` |
| 3 | `CLASS_NAME`, `CLASS_ATTR` |

Gemeinsam: `DATAELEMENT` für die F4-Hilfe.

# Quiz

:::quiz
Frage: Welcher DAD-Weg erfordert Programmierung?
- [ ] BO-Daten
- [ ] Data Crawler Profile
- [x] Determination Class
:::

:::quiz
Frage: Welche Methode muss eine Determination Class implementieren?
- [x] `EXTRACT_DATA_MASS`
- [ ] `GET_DATA`
- [ ] `EXECUTE`
:::

:::quiz
Frage: In U20 ist bei einer DAD `DC_PROF` gefüllt. Welcher Weg ist das?
- [ ] BO-Daten
- [x] Data Crawler Profile
- [ ] Determination Class
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 4.3.2 "Creating Data Access Definitions".
- U20 Mandant 510: `/SCMTMS/C_DAD`, `/SCMTMS/D_DCPRF`, Interface `/SCMTMS/IF_COND_DETERM_CLASS`, Klassen `/SCMTMS/CL_DATA_CRAWLER`, `/SCMTMS/CL_COND_CAPA_CHECK`.

## Karte
Frage: Welche drei Wege gibt es, eine Data Access Definition anzulegen?
Antwort: Über BO-Daten (Attribut eines Knotens), über ein Data Crawler Profile oder über eine Determination Class.
Quelle: Enhancement Guide 4.3.2

## Karte
Frage: Was gibt man bei einer DAD über BO-Daten an?
Antwort: BO, Knoten und Feld, dazu ein Datenelement für die F4-Hilfe; optional bis zu zwei Filter auf weitere Attribute desselben Knotens.
Quelle: Enhancement Guide 4.3.2

## Karte
Frage: Wofür dient das Datenelement in einer DAD?
Antwort: Es liefert eine passende F4-Hilfe bei der weiteren Nutzung der DAD.
Quelle: Enhancement Guide 4.3.2

## Karte
Frage: Was macht der Data Crawler?
Antwort: Er definiert einen (auch BO-übergreifenden) Navigationspfad von einem Quell- zu einem Zielknoten und liest Daten der beteiligten Knoten.
Quelle: Enhancement Guide 4.3.2

## Karte
Frage: Was bewirkt das Kennzeichen Fill Data an einem Path Step des Data Crawler Profils?
Antwort: Gesetzt: die Daten der Zielknoten werden gelesen. Nicht gesetzt: nur Quell- und Zielschlüssel für weitere Schritte.
Quelle: Enhancement Guide 4.3.2

## Karte
Frage: Wie nutzt man ein Data Crawler Profile im eigenen Code?
Antwort: Instanz von `/SCMTMS/CL_DATA_CRAWLER` mit der Profile ID anlegen und `GET_DATA` mit den BO-Schlüsseln aufrufen.
Quelle: Enhancement Guide 4.3.2

## Karte
Frage: Welches Interface implementiert eine Determination Class für DADs, und welche Methode hat es?
Antwort: `/SCMTMS/IF_COND_DETERM_CLASS` mit der einzigen Methode `EXTRACT_DATA_MASS`.
Quelle: Enhancement Guide 4.3.2; U20 Mandant 510 (/SCMTMS/IF_COND_DETERM_CLASS)

## Karte
Frage: Wann ist eine Determination Class als DAD-Quelle sinnvoll?
Antwort: Wenn Daten gelesen und ausgewertet werden und ein aggregiertes Ergebnis statt der Daten selbst zurückkommen soll.
Quelle: Enhancement Guide 4.3.2

## Karte
Frage: Was liefert die Beispielklasse `/SCMTMS/CL_COND_CAPA_CHECK`?
Antwort: Ob die Kapazität von Frachtaufträgen ausreicht ("S") oder überladen ist ("O").
Quelle: Enhancement Guide 4.3.2

## Karte
Frage: Woran erkennt man in `/SCMTMS/C_DAD` den Weg einer DAD?
Antwort: Weg 1: `BO_NAME`/`BO_NODE_NAME`/`BO_FIELD_NAME` gefüllt; Weg 2: `DC_PROF`/`DC_STEP`/`DC_FIELDNAME`; Weg 3: `CLASS_NAME`.
Quelle: U20 Mandant 510 (/SCMTMS/C_DAD)

## Karte
Frage: Wie ist die DAD `/SCMTMS/TRQ_ITEM_PRD` in U20 aufgebaut?
Antwort: BO `/SCMTMS/TRQ`, Knoten `ITEM`, Feld `PRODUCT_ID`, Filter `ITEM_CAT` = `PRD`.
Quelle: U20 Mandant 510 (/SCMTMS/C_DAD)

## Karte
Frage: In welcher Tabelle stehen die Köpfe der Data Crawler Profile in U20?
Antwort: `/SCMTMS/D_DCPRF` (Felder u. a. `PROFILE_ID`, `BO_KEY`, `START_NODE_KEY`, `FILL_DATA`).
Quelle: U20 Mandant 510 (/SCMTMS/D_DCPRF)
