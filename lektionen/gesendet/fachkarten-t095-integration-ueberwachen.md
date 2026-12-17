---
bereich: SAP TM > Technik > Integration
lektion: T095 Integration überwachen, Fehler finden
nummer: T095
stufe: 3
quellen: U20 Mandant 510 gesehen (BO /SCMTMS/LINC, Domäne /SCMTMS/LI_ERROR_CAT, /SCMTMS/CL_LI_E_HNDL_FACTORY); SAP-Hilfe S/4HANA 2025 "Business Add-Ins for Logistics Integration", Operation OutboundDeliveryBulkConfirmation_In
---

# Lernziel

Du weißt, wo Fehler der eingebetteten Logistikintegration technisch abgelegt werden, wie TM sie nach Kategorien behandelt und wo du bei der Side-by-Side-Variante suchst.

# Der Logistics Integration Controller

Die Logistikintegration im eingebetteten TM arbeitet mit dem BOPF-Objekt **`/SCMTMS/LINC`** (Logistics Integration Controller). Es plant Aktivitäten ein, führt sie aus und hält Fehler fest.

| Knoten | Tabelle |
|---|---|
| Root | `/SCMTMS/D_LINCRT` |
| Item | `/SCMTMS/D_LINCIT` |
| Activity | `/SCMTMS/D_LINCAC` |
| Error | `/SCMTMS/D_LINCER` |

- Eine Aktivität hat den Status **S** (Scheduled) oder **P** (Processed), Domäne `/SCMTMS/LINC_ACTY_PROC_STATUS`.
- Ein Fehlersatz trägt u. a. `TRIGGER_ID` (z. B. `LINC_PROCESS_TOR_UPDATE`, `LINC_PROCESS_GOODS_MVMNT`), `ERROR_CATEGORY` und `APPLLOG_HANDLE` - den Verweis ins Anwendungs-Log.

Die Meldungen selbst liest du im Anwendungs-Log (`SLG1`), Objekt `/SCMTMS/TMS`, z. B. Unterobjekt `INT` (ERP-Integration) oder `FUB` (FU-Bildung), siehe T031.

# Fehlerkategorien und Handler

Die Domäne `/SCMTMS/LI_ERROR_CAT` teilt die Fehler nach Richtung und Vorgang ein (15 Festwerte in U20), z. B.:

| Kategorie | Bedeutung |
|---|---|
| `LI_FUB` | Fehler bei der Freight-Unit-Bildung |
| `LI_SD_TM` | Update SD -> TM |
| `LI_MM_TM` | Update MM -> TM |
| `LI_DLV_TM` | Lieferupdate LE -> TM |
| `LI_TM_DLV` | Lieferupdate TM -> LE |
| `LI_TM_WHR` / `LI_WHR_TM` | Lieferupdate TM -> EWM / EWM -> TM |
| `LI_TM_GM` | Warenbewegung aus TM |

Die Klasse **`/SCMTMS/CL_LI_E_HNDL_FACTORY`** verknüpft in `INIT` jede Kategorie mit einer Handler-Klasse (z. B. `/SCMTMS/CL_LI_E_HNDL_FUB`). Danach ruft sie das BAdI auf:

```abap
lcl_badi_li_e_hndl=>get_instance( )->adapt_error_cat(
  CHANGING ct_err_cat_handl_link = st_err_cat_handl_link ).
```

Ein Handler implementiert `/SCMTMS/IF_LI_E_HNDL` mit `DESCRIBE_ERROR`, `GET_ACTIONS`, `MAP_ACTION_ID`, `PERFORM_ACTION` und `RAISE_ERROR_MESSAGE`.

:::important Eigene Fehlerbehandlung
Über das BAdI `/SCMTMS/BADI_LI_ERROR_HNDL` (Methode `ADAPT_ERROR_CAT`) änderst du die Zuordnung Kategorie -> Handler oder fügst neue Kategorien hinzu. Kein Eingriff in die Factory nötig.
:::

# Side-by-Side und Webservices

Läuft TM als eigenes System über PI oder Webservices, prüfst du die Nachrichten in `SXMB_MONI` und startest sie dort neu (P077).

Viele TM-Eingangsoperationen unterstützen **Forward Error Handling**. Beispiel `OutboundDeliveryBulkConfirmation_In`:

- Fehlerkategorien `PRE.TEE.LRE` (Sperrfehler), `DCE` (Konvertierungsfehler), `PRE` (Verarbeitungsfehler).
- Meldet ERP "Unsuccessful", löst TM einen Alert der Kategorie `TMS_OI_DLV_CREATION_PROBLEM` aus.

:::quiz
Frage: In welchem Knoten von `/SCMTMS/LINC` steht der Verweis auf das Anwendungs-Log eines Integrationsfehlers?
- [ ] Root
- [ ] Activity
- [x] Error (`/SCMTMS/D_LINCER`, Feld `APPLLOG_HANDLE`)
:::

:::quiz
Frage: Wo bindet man eine eigene Fehlerkategorie der Logistikintegration ein?
- [ ] durch Ändern von `/SCMTMS/CL_LI_E_HNDL_FACTORY`
- [x] im BAdI `/SCMTMS/BADI_LI_ERROR_HNDL`, Methode `ADAPT_ERROR_CAT`
- [ ] in der Domäne `/SCMTMS/LI_ERROR_CAT`
Erklärung: Die Factory ruft das BAdI nach ihrer Standardbelegung auf und übergibt die Tabelle per CHANGING.
:::

## Karte
Frage: Welches BOPF-Objekt steuert im eingebetteten TM die Logistikintegration und hält deren Fehler fest?
Antwort: `/SCMTMS/LINC` (Logistics Integration Controller)
Quelle: U20 Mandant 510 gesehen, Paket `/SCMTMS/LINC`

## Karte
Frage: Welche 4 Tabellen hat der Logistics Integration Controller `/SCMTMS/LINC`?
Antwort:
- `/SCMTMS/D_LINCRT` Root
- `/SCMTMS/D_LINCIT` Item
- `/SCMTMS/D_LINCAC` Activity
- `/SCMTMS/D_LINCER` Error
Quelle: U20 Mandant 510 gesehen

## Karte
Frage: Welche 3 Felder im Fehlerknoten `/SCMTMS/D_LINCER` helfen bei der Fehlersuche?
Antwort:
- `TRIGGER_ID` (z. B. `LINC_PROCESS_TOR_UPDATE`)
- `ERROR_CATEGORY`
- `APPLLOG_HANDLE` (Verweis ins Anwendungs-Log)
Quelle: U20 Mandant 510 gesehen

## Karte
Frage: Welche 2 Status kennt eine Aktivität im Logistics Integration Controller?
Antwort:
- `S` Activity is Scheduled
- `P` Activity is Processed
Quelle: U20 Mandant 510, Domäne `/SCMTMS/LINC_ACTY_PROC_STATUS`

## Karte
Frage: Welche Domäne enthält die Fehlerkategorien der TM-Logistikintegration?
Antwort: `/SCMTMS/LI_ERROR_CAT`
Erklärung: 15 Festwerte in U20, z. B. `LI_FUB`, `LI_SD_TM`, `LI_DLV_TM`, `LI_TM_WHR`.
Quelle: U20 Mandant 510 gesehen

## Karte
Frage: Was bedeutet die Fehlerkategorie `LI_FUB`?
Antwort: Fehler bei der Freight-Unit-Bildung.
Quelle: U20 Mandant 510, Domäne `/SCMTMS/LI_ERROR_CAT`

## Karte
Frage: Was unterscheidet die Fehlerkategorien `LI_DLV_TM` und `LI_TM_DLV`?
Antwort:
- `LI_DLV_TM`: Lieferupdate von LE nach TM
- `LI_TM_DLV`: Lieferupdate von TM nach LE
Quelle: U20 Mandant 510, Domäne `/SCMTMS/LI_ERROR_CAT`

## Karte
Frage: Welche Klasse ordnet jeder Fehlerkategorie der Logistikintegration eine Handler-Klasse zu?
Antwort: `/SCMTMS/CL_LI_E_HNDL_FACTORY` (Methode `INIT`, Zugriff über `GET_INST`)
Quelle: U20 Mandant 510 gesehen

## Karte
Frage: Welches BAdI und welche Methode ändern die Zuordnung Fehlerkategorie -> Handler der Logistikintegration?
Antwort: `/SCMTMS/BADI_LI_ERROR_HNDL`, Methode `ADAPT_ERROR_CAT` (CHANGING `CT_ERR_CAT_HANDL_LINK`)
Erklärung: Damit lassen sich bestehende Kategorien ändern oder neue einführen.
Quelle: U20 Mandant 510 gesehen; SAP-Hilfe "Business Add-Ins for Logistics Integration"

## Karte
Frage: Welches Interface implementiert ein Fehler-Handler der Logistikintegration, und welche Methoden hat es?
Antwort: `/SCMTMS/IF_LI_E_HNDL` mit `DESCRIBE_ERROR`, `GET_ACTIONS`, `MAP_ACTION_ID`, `PERFORM_ACTION`, `RAISE_ERROR_MESSAGE`
Quelle: U20 Mandant 510 gesehen

## Karte
Frage: Welche 3 Fehlerkategorien des Forward Error Handling nutzt die TM-Operation `OutboundDeliveryBulkConfirmation_In`?
Antwort:
- `PRE.TEE.LRE` Sperrfehler
- `DCE` Konvertierungsfehler
- `PRE` Verarbeitungsfehler
Quelle: SAP-Hilfe "Change Transportation Planning View Based on Delivery Bulk Confirmation"

## Karte
Frage: Was macht TM, wenn ERP zur Lieferanlage aus einem Vorschlag "Unsuccessful" zurückmeldet?
Antwort: TM löst einen Alert der Kategorie `TMS_OI_DLV_CREATION_PROBLEM` aus.
Erklärung: Die Meldungen zur Lieferanlage landen im Business Application Log.
Quelle: SAP-Hilfe "Change Transportation Planning View Based on Delivery Bulk Confirmation"
