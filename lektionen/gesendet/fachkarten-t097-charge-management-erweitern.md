---
bereich: SAP TM > Technik
lektion: T097 Charge Management erweitern
nummer: T097
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 9.2; SAP-Hilfe S/4HANA 2025 FPS02 "Business Add-Ins for Logistics Integration"; U20 Mandant 510 gesehen
---

# Lernziel

Du kennst die drei Erweiterungspunkte der Kostenberechnung aus technischer Sicht und weißt, welche Methode des BAdIs `/SCMTMS/TCC_BO_DATA_ACCESS` du wofür implementierst.

# Überblick

Der Enhancement Guide nennt in Kap. 9.2 drei Erweiterungen (nur als Kurzfassung, Entwurfsstand):

| Erweiterung | Daten | Customizing / Tabelle | Logik |
|---|---|---|---|
| Scale Base | Include `/SCMTMS/INCL_EEW_TC_SCALE_ITEM` | Define Scale Bases | - |
| Calculation Base | Include `/SCMTMS/INCL_EEW_TCC_CB` | Define Calculation Bases | BAdI oder Helper-Klasse |
| Resolution Base | - | Tabelle `/SCMTMS/C_RES_BS` | BAdI |

Die fachliche Seite (was Scale, Calculation und Resolution Base bedeuten) kennst du aus P062/P063. Hier geht es um die Technik.

# Scale Base: die Oberfläche

Die neue Spalte kommt per Web-Dynpro-Enhancement in die Komponentenkonfiguration `/SCMTMS/WDCC_TCM_SCALE_ITM`. Die Sichtbarkeit der Spalte steuert bereits die View-Exit-Klasse `/SCMTMS/CL_UI_VIEWEXIT_TCM`, Methode `SCALE_ITEM_PROP` - laut Guide sind dort keine Änderungen nötig.

# Calculation Base: woher der Wert kommt

1. Das Feld im Include `/SCMTMS/INCL_EEW_TCC_CB` heißt so wie im Beleg. Dann kopiert TM es automatisch in die interne Kommunikationsstruktur, und die Engine kennt es.
2. Mit Field Assignment liest TM den Wert zuerst aus dieser Struktur.
3. **Danach** ruft TM das BAdI oder die Helper-Klasse auf, wenn Zusatzlogik nötig ist.

Der Helper-Klassen-Ansatz erlaubt, bestehende Helper-Klassen (`/SCMTMS/CL_TCC_CB_*`) zu erweitern; ihr Interface `/SCMTMS/IF_TCC_CALC_BASE` ähnelt dem BAdI-Interface stark.

# Das BAdI des Data Access Object

`/SCMTMS/TCC_BO_DATA_ACCESS` hat in U20 drei Methoden (Interface `/SCMTMS/IF_TCC_BO_DATA_ACCESS`):

| Methode | Wofür | Rückgabe |
|---|---|---|
| `GET_RES_BASE_KEYS` | eigene Resolution Base | `ET_TARGET_LINKS` |
| `GET_CALC_BASE_VALUES` | Werte einer eigenen Calculation Base | `ET_CALC_BASE_VALUES` |
| `GET_CALC_BASE_COMM` | (im Guide nicht beschrieben) | - |

:::important Resolution Base: nur der Name
In `/SCMTMS/C_RES_BS` pflegst du nur den Namen der neuen Resolution Base; die übrigen Felder nutzt TM derzeit nicht. Die Logik steckt in `GET_RES_BASE_KEYS`. Das Data Access Object ruft das BAdI nur, wenn es **keine Standardimplementierung** für diese Resolution Base findet.
:::

# Neuberechnung beim Sichern

Mit dem BAdI `/SCMTMS/TRQ_CALC_CHARGE_SAVE` übersteuerst du, ob Transport- und interne Kosten beim Sichern neu berechnet werden: bei Speditionsaufträgen, Speditionsangeboten, OTR und DTR. In U20 liegt es im Paket `/SCMTMS/TRQ`.

:::quiz
Frage: Welche Methode von `/SCMTMS/TCC_BO_DATA_ACCESS` implementiert man für eine neue Resolution Base?
- [ ] `GET_CALC_BASE_VALUES`
- [x] `GET_RES_BASE_KEYS`
- [ ] `SCALE_ITEM_PROP`
:::

:::quiz
Frage: Eine Calculation Base hat Field Assignment und BAdI-Kennzeichen. In welcher Reihenfolge ermittelt TM den Wert?
- [x] erst Wert aus der Kommunikationsstruktur, dann BAdI
- [ ] erst BAdI, dann Kommunikationsstruktur
- [ ] nur das BAdI, das Field Assignment wird ignoriert
:::

## Karte
Frage: Welche 3 Erweiterungen der Kostenberechnung beschreibt der TM Enhancement Guide in Kap. 9.2?
Antwort:
- neue Scale Base
- neue Calculation Base
- neue Resolution Base
Quelle: Enhancement Guide TM 9.x Kap. 9.2

## Karte
Frage: Welche Klasse und Methode steuern die Sichtbarkeit der Spalten in der Scale-Item-Oberfläche?
Antwort: View-Exit-Klasse `/SCMTMS/CL_UI_VIEWEXIT_TCM`, Methode `SCALE_ITEM_PROP`
Erklärung: Laut Guide sind dort für eine neue Scale-Base-Spalte keine Änderungen nötig.
Quelle: Enhancement Guide TM 9.x Kap. 9.2.1

## Karte
Frage: Warum muss das Feld im Include `/SCMTMS/INCL_EEW_TCC_CB` genauso heißen wie im zugrundeliegenden Beleg?
Antwort: Nur dann kopiert TM es automatisch in die interne Kommunikationsstruktur, und die Engine kann es nutzen.
Quelle: Enhancement Guide TM 9.x Kap. 9.2.2

## Karte
Frage: Wann ruft TM das BAdI oder die Helper-Klasse einer Calculation Base auf, wenn auch ein Field Assignment gepflegt ist?
Antwort: Nachdem der Wert aus der Kommunikationsstruktur gelesen wurde.
Quelle: Enhancement Guide TM 9.x Kap. 9.2.2

## Karte
Frage: Was erlaubt der Helper-Klassen-Ansatz für Calculation Bases im Vergleich zum BAdI?
Antwort: Bestehende Helper-Klassen (`/SCMTMS/CL_TCC_CB_*`) zu erweitern.
Erklärung: Das Interface `/SCMTMS/IF_TCC_CALC_BASE` ist dem BAdI-Interface sehr ähnlich.
Quelle: Enhancement Guide TM 9.x Kap. 9.2.2

## Karte
Frage: Welche 3 Methoden hat das BAdI-Interface `/SCMTMS/IF_TCC_BO_DATA_ACCESS`?
Antwort:
- `GET_RES_BASE_KEYS`
- `GET_CALC_BASE_VALUES`
- `GET_CALC_BASE_COMM`
Quelle: U20 Mandant 510 gesehen

## Karte
Frage: Welche Methode des BAdIs `/SCMTMS/TCC_BO_DATA_ACCESS` implementiert man für eine neue Resolution Base?
Antwort: `GET_RES_BASE_KEYS`
Erklärung: Sie liefert `ET_TARGET_LINKS`.
Quelle: Enhancement Guide TM 9.x Kap. 9.2.3; U20 Mandant 510 gesehen

## Karte
Frage: Wann ruft das Data Access Object das BAdI für eine Resolution Base auf?
Antwort: Nur wenn es für diese Resolution Base keine Standardimplementierung findet.
Quelle: Enhancement Guide TM 9.x Kap. 9.2.3

## Karte
Frage: Was pflegt man in `/SCMTMS/C_RES_BS` für eine neue Resolution Base?
Antwort: Nur den Namen; die übrigen Felder nutzt TM derzeit nicht.
Erklärung: Früher Customizing, heute als Steuertabelle ausgeliefert.
Quelle: Enhancement Guide TM 9.x Kap. 9.2.3

## Karte
Frage: Welches BAdI übersteuert die Kostenneuberechnung beim Sichern von Speditionsaufträgen, Speditionsangeboten, OTR und DTR?
Antwort: `/SCMTMS/TRQ_CALC_CHARGE_SAVE`
Erklärung: Betrifft Transport- und interne Kosten. In U20 im Paket `/SCMTMS/TRQ`.
Quelle: SAP-Hilfe "Business Add-Ins for Logistics Integration"; U20 Mandant 510 gesehen
