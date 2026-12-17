---
bereich: SAP TM > Technik > UI
lektion: T084 Daten aus externen Quellen anzeigen
nummer: T084
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.4.6; U20 Mandant 510 gesehen (11.12.2026)
---

# Lernziel

Du weißt, wie man auf der Freight-Order-UI eine Liste zeigt, die BO-Daten mit Daten aus einer externen Quelle verbindet, und an welcher Stelle der Code die externen Daten einliest.

# Der Anwendungsfall

Ein Kunde wollte auf der Freight-Order-UI Daten zeigen, die nicht aus TM kommen. Auf dem Reiter **Document Reference** stehen Shipment-Nummern aus ERP. Zu diesen Shipments sollten die **Seriennummern** der Produkte aus ERP gelesen und mit angezeigt werden.

Der Guide simuliert die externe Quelle mit einer eigenen Tabelle `ZENH_D_SERNUM` (Felder u. a. `BTD_ID`, `SERNUM_IDX`, `SERNUM`, `INUSE`, `WEIGHT`, `WEIGHT_UOM`). Die Verbindung zum BO ist die **`BTD_ID`**: Sie ist dieselbe Document ID wie im Eintrag auf Document Reference.

# Die Bausteine

Ausgangspunkt ist das FBI View **`/SCMTMS/TOR_DOCREF`** des Reiters Document Reference. Darin stehen UI-Struktur, Mapper-Klasse und Exit-Interface-Klasse. Von allen dreien legt man Kopien an:

| Standard | Kopie |
|---|---|
| Mapper `/SCMTMS/CL_UI_CONVERSION_TOR` | `ZCL_ENH_UI_CONVERSION_SERNUM` |
| Exit-Interface-Klasse `/SCMTMS/CL_UI_VIEWEXIT_TOR` | `ZCL_ENH_UI_VIEWEXIT_SERNUM` |
| Node-UI-Struktur `/SCMTMS/S_UI_CMN_DOCREF` | `ZENH_S_UI_SERNUM` |

In die kopierte UI-Struktur kommen die externen Felder dazu (alle Tabellenfelder außer `MANDT` und `BTD_ID`).

Dann folgen die UI-Schritte, wie in T081 für einen neuen Reiter:

1. Neues **FBI View** `ZENH_SERNUM` (Komponente `/BOFU/FBI_VIEW`): BO `/SCMTMS/TOR`, Knoten `DOCREFERENCE`, die kopierte UI-Struktur, der kopierte Mapper, die kopierte Exit-Interface-Klasse.
2. Neues **List UIBB** `ZENH_WDCC_SERNUM` (Komponente `FPM_LIST_UIBB_ATS`, Feeder `/BOFU/CL_FBI_GUIBB_LIST_ATS`, Feeder-Parameter = FBI View `ZENH_SERNUM`).
3. In `/SCMTMS/WDCC_FRE_ORDER` im **Customizing-Modus** das List UIBB einfügen und einen **Wire** von `/SCMTMS/WDCC_TOR_INIT_SCREEN` anlegen: Connector `/BOFU/CL_FBI_CONNECTOR`, Source Node Association `DOCREFERENCE`.

# Wo der Code die externen Daten holt

```diagram
Mapper BUILD_MAP_TABLE : mv_call_exit = abap_true
> zur Laufzeit
CALL_EXIT_METH : WHEN 'ZENH_S_UI_SERNUM'
READ_SERIAL_NUMBERS : CHANGING ct_ui_data
> neu aufgebaut
List UIBB : DOCREFERENCE-Daten + Seriennummern
```

1. In `BUILD_MAP_TABLE` des kopierten Mappers setzt man am Anfang **`mv_call_exit = abap_true`**. Das zwingt die Anwendung zur Laufzeit, **`CALL_EXIT_METH`** zu rufen.
2. In `CALL_EXIT_METH` ruft man für die UI-Struktur `ZENH_S_UI_SERNUM` eine statische Methode einer eigenen Klasse: `ZCL_ENH_SERNUM_EXT_ACCESS=>READ_SERIAL_NUMBERS`, mit dem CHANGING-Parameter `CT_UI_DATA` (Typ `ANY_TABLE`).
3. Beim Aufruf enthält `CT_UI_DATA` zunächst nur die Daten von Document Reference. Die Methode sammelt die `BTD_ID`s der Shipments (`BTD_TCO = 'I001'`; der Code hängt vom Customizing der BTD-Typcodes ab), liest die externe Quelle und baut `CT_UI_DATA` neu auf.

:::important In U20 gesehen
`MV_CALL_EXIT` und `CALL_EXIT_METH` stammen aus der Oberklasse `/SCMTMS/CL_UI_CONVERSION`, von der `/SCMTMS/CL_UI_CONVERSION_TOR` erbt. Dort ist `CALL_EXIT_METH` leer (nur `RETURN`). Gerufen wird sie in `/BOFU/IF_FBI_VIEW_DATA_MAPPER~MAP_DATA_BO_NODE_TO_UI`, wenn `mv_call_exit = abap_true` ist. Der Guide schreibt im Text `CALL_EXIT_METHOD`; der Name im System ist `CALL_EXIT_METH`.
:::

Das neue List UIBB verbindet so Attribute aus dem Standardknoten `DOCREFERENCE` mit Attributen aus der externen Quelle.

:::important Performance
Der Zugriff auf die externe Quelle muss so schnell wie möglich sein. Im echten Einsatz empfiehlt der Guide einen **Puffer**, der die externen Daten nur bei Bedarf neu liest.
:::

:::pitfall Testen
Zum Test braucht die Freight Order einen Eintrag auf Document Reference; der Reiter muss evtl. erst per Personalisierung eingeblendet werden. Der externe Eintrag braucht dieselbe `BTD_ID`.
:::

# Kurz prüfen

:::quiz
Frage: Was bewirkt `mv_call_exit = abap_true` in `BUILD_MAP_TABLE` des Mappers?
- [ ] Das FBI View wird neu generiert.
- [x] Zur Laufzeit wird `CALL_EXIT_METH` gerufen.
- [ ] Die Exit-Interface-Klasse wird übersprungen.
:::

:::quiz
Frage: Was enthält `CT_UI_DATA`, wenn `READ_SERIAL_NUMBERS` gerufen wird?
- [x] zunächst die Daten des Reiters Document Reference
- [ ] bereits die Seriennummern aus der externen Tabelle
- [ ] nichts, die Tabelle ist leer
Erklärung: Quelle im FBI View ist BO `/SCMTMS/TOR`, Knoten `DOCREFERENCE`; die Methode baut die Tabelle danach neu auf.
:::

## Karte
Frage: Welcher Anwendungsfall liegt dem Beispiel "externe Daten auf der Freight-Order-UI" im Enhancement Guide zugrunde?
Antwort: Zu den Shipments auf dem Reiter Document Reference sollen Seriennummern aus ERP gelesen und angezeigt werden.
Quelle: Enhancement Guide 5.4.6

## Karte
Frage: Welches FBI View gehört zum Reiter Document Reference der Freight Order?
Antwort: `/SCMTMS/TOR_DOCREF`
Quelle: Enhancement Guide 5.4.6

## Karte
Frage: Welche 3 Objekte des FBI View `/SCMTMS/TOR_DOCREF` kopiert man für die externe Liste?
Antwort:
- Mapper `/SCMTMS/CL_UI_CONVERSION_TOR`
- Exit-Interface-Klasse `/SCMTMS/CL_UI_VIEWEXIT_TOR`
- Node-UI-Struktur `/SCMTMS/S_UI_CMN_DOCREF`
Quelle: Enhancement Guide 5.4.6

## Karte
Frage: Welche Felder kommen in die kopierte Node-UI-Struktur `ZENH_S_UI_SERNUM`?
Antwort: Alle externen Felder, die gelesen und angezeigt werden sollen (im Beispiel die Tabellenfelder außer `MANDT` und `BTD_ID`).
Quelle: Enhancement Guide 5.4.6

## Karte
Frage: Welche Kopfdaten bekommt das neue FBI View `ZENH_SERNUM`?
Antwort:
- BO `/SCMTMS/TOR`, Knoten `DOCREFERENCE`
- Node-UI-Struktur `ZENH_S_UI_SERNUM`
- Mapper `ZCL_ENH_UI_CONVERSION_SERNUM`
- Exit-Interface-Klasse `ZCL_ENH_UI_VIEWEXIT_SERNUM`
Quelle: Enhancement Guide 5.4.6

## Karte
Frage: Welche Komponente und welche Feeder-Klasse nutzt das List UIBB für die externen Daten?
Antwort: Komponente `FPM_LIST_UIBB_ATS`, Feeder `/BOFU/CL_FBI_GUIBB_LIST_ATS`; Feeder-Parameter ist das FBI View.
Quelle: Enhancement Guide 5.4.6

## Karte
Frage: Welcher Connector und welche Source Node Association stehen im Wire für die Seriennummern-Liste?
Antwort: Connector `/BOFU/CL_FBI_CONNECTOR`, Source Node Association `DOCREFERENCE`.
Erklärung: Quelle des Wire ist `/SCMTMS/WDCC_TOR_INIT_SCREEN`, Port Type Collection, Port Identifier CO.
Quelle: Enhancement Guide 5.4.6

## Karte
Frage: Was bewirkt diese Zeile am Anfang von `BUILD_MAP_TABLE` im kopierten Mapper?
```abap
mv_call_exit = abap_true.
```
Antwort: Zur Laufzeit ruft die Anwendung dann `CALL_EXIT_METH`.
Quelle: Enhancement Guide 5.4.6; U20 Mandant 510 gesehen

## Karte
Frage: In welcher Klasse sind `MV_CALL_EXIT` und `CALL_EXIT_METH` der TM-UI-Mapper definiert, und wo wird `CALL_EXIT_METH` gerufen?
Antwort: In `/SCMTMS/CL_UI_CONVERSION` (dort leer); gerufen in `/BOFU/IF_FBI_VIEW_DATA_MAPPER~MAP_DATA_BO_NODE_TO_UI`, wenn `mv_call_exit = abap_true`.
Erklärung: `/SCMTMS/CL_UI_CONVERSION_TOR` erbt von `/SCMTMS/CL_UI_CONVERSION` und redefiniert die Methode.
Quelle: U20 Mandant 510 gesehen (SEOCOMPO, Quelltext, 11.12.2026)

## Karte
Frage: Was ruft `CALL_EXIT_METH` im Beispiel für die UI-Struktur `ZENH_S_UI_SERNUM`?
Antwort: Die statische Methode `ZCL_ENH_SERNUM_EXT_ACCESS=>READ_SERIAL_NUMBERS` mit CHANGING `ct_ui_data`.
Quelle: Enhancement Guide 5.4.6

## Karte
Frage: In welchen 3 Schritten arbeitet `READ_SERIAL_NUMBERS`?
Antwort:
1. `BTD_ID`s der relevanten Einträge aus `CT_UI_DATA` sammeln (Shipments, `BTD_TCO = 'I001'`)
2. externe Quelle lesen (im Beispiel SELECT auf `ZENH_D_SERNUM`)
3. `CT_UI_DATA` neu aufbauen: DOCREFERENCE-Daten plus externe Felder
Quelle: Enhancement Guide 5.4.6

## Karte
Frage: Welches Feld verbindet im Beispiel den BO-Eintrag auf Document Reference mit dem externen Eintrag?
Antwort: `BTD_ID` (die Document ID)
Quelle: Enhancement Guide 5.4.6

## Karte
Frage: Was empfiehlt der Enhancement Guide beim Anzeigen externer Daten auf der TM-UI?
Antwort: Zugriff mit höchstmöglicher Performance bauen und einen Puffer erwägen, der nur bei Bedarf neu liest.
Quelle: Enhancement Guide 5.4.6
