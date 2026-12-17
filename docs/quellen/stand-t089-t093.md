# Stand T089-T093 (Sitzung vom 11.12.2026)

## Gebaut (ungesendet in `lektionen\`, cards:check ok)

| Lektion | Datei | Karten | Quiz | Notiz |
|---|---|---|---|---|
| T089 POWL anlegen | `fachkarten-t089-powl-anlegen.md` | 13 | 2 | `notiz-t089.md` |
| T090 POWL erweitern | `fachkarten-t090-powl-erweitern.md` | 13 | 2 | `notiz-t090.md` |
| T091 Standard-Druckformular erweitern | `fachkarten-t091-druckformular-erweitern.md` | 13 | 2 | `notiz-t091.md` |
| T092 Neues Druckformular | `fachkarten-t092-neues-druckformular.md` | 13 | 2 | `notiz-t092.md` |
| T093 Webservices erweitern | `fachkarten-t093-webservices-erweitern.md` | 13 | 2 | `notiz-t093.md` |

Bereiche: T089/T090 `SAP TM > Technik > UI`, T091/T092 `SAP TM > Technik > Ausgabe` (neu), T093 `SAP TM > Technik > Integration`.

## U20 (Mandant 510, 11.12.2026, nach Neuverbinden)
Gesehen (TADIR-Lookup, TSTC, TRDIR, BADI_MAIN, Quelltext):
- Klassen `/SCMTMS/CL_UI_POW_FD_BASE` ("TM POWL Base Feeder Class"), `/SCMTMS/CL_UI_POW_FD_TOR` (erbt von FD_BASE; Konstruktor setzt Profil, ruft `init( )`), `/SCMTMS/CL_UI_ACTION_BASE`, `/SCMTMS/CL_UI_ACTION_TOR`, Interface `/SCMTMS/IF_UI_POW_CONST`; Strukturen `/SCMTMS/S_UI_POW_S_TOR`, `/SCMTMS/S_UI_POW_R_TOR`.
- **Abweichung:** TOR-Konvertierungsklasse in U20 `/SCMTMS/CL_UI_POW_CONV_TOR` (Konstante `co_conversion_class_name-tor`); `/SCMTMS/CL_UI_POW_TOR` gibt es nicht. In T089 korrigiert.
- **Abweichung:** Konstante heisst `co_param_type`, nicht `CO_PARAM_TYPES`; `co_display_type` stimmt. In T090 korrigiert.
- Transaktionen `POWL_TYPE`, `POWL_TYPER`, `POWL_TYPEU`, `POWL_QUERY`, `POWL_QUERYR`, `POWL_QUERYU`; Reports `POWL_D01`-`POWL_D09` vorhanden.
- `/SCMTMS/FP_FFDOC`, `/SCMTMS/FP_IF_FFDOC`, `/SCMTMS/S_PRINT_FFDOC`; `/SCMTMS/CL_PRINTOUT` (public `PRINT_DOCUMENT`, protected `FILL_PRINTSTRUCTURE`); `/SCMTMS/CL_PRINTOUT_FWO` erbt davon, hat `BUFFER_DATA`; `/BOFU/CL_PPF_SERV_FOR_BO` mit Interface `/BOFU/IF_PPF_SERV_FOR_BO`, Methoden `PERSONALIZE_DOC_BY_ABAP`, `DETERMINE_PRINTER_BY_ABAP`.
- BAdI `/SCMTMS/TRQ_SE_TPNRQ_REQ` (Spot `/SCMTMS/TRQ_SE_SPOT_TRQ`), Interface `/SCMTMS/TRQ_IF_SE_TPNRQ_REQ` mit `INBOUND_PROCESSING` und `CHANGE_MODIFICATION` (`IS_INPUT` Typ `/SCMTMS/CPX_TRANSP_REQ_REQ_MSG`); BAdI `SHP_BADI_FILL_XI_MESSAGE`, Interface `IF_SHP_BADI_FILL_XI_MESSAGE`, Methode `FILL`.
Alle fuenf Lektionen haben jetzt in `quellen:` "U20 Mandant 510 gesehen".

## EG-Fehler / Unstimmigkeiten
- 6.2.2: Ergebnisstruktur-Kopie heisst `ZENH_R_UI_POW_R_TOR`, im Konstanten-Interface `ZENH_S_UI_POW_R_TOR`.
- 6.2.5: POWL-Typ `ZENH_TOR_TYPE`, angelegt wurde `ZENH_TOR_POWL`.
- 6.2.3: Verweis "step 2 & 4 in 6.2.1", gemeint 6.2.2.
- 7.2.2: Bildunterschrift "Adobe LiveCycle Manager" statt Designer.
- 7.3.3: "drag it to the context on the left side", gemeint rechts.
- 8.1.2: "System Landscape Dictionary" statt Directory; 8.4.1 `PIZENHHPTMCOMPOMENT` (Tippfehler); einmal `TranspReqSUITEReqTransReq`.
Keine dieser Stellen in Karten uebernommen.

## Nicht aufgenommen
- T089: Code der Hilfsmethoden `GET_SEL_CRITERIA_FO`/`GET_FIELDCATALOG_FO` (lang, kein Lernwert als Karte); Settings-Dialog-Registerkarten nur im Notiz.
- T090: 6.2.9 POWL-Performance (nicht im Lehrplanumfang); Wirkung der Wartungsreports nicht im System geprueft.
- T092: Attributtabelle der Printing Class (im Text verrutscht, Zuordnung unsicher); 7.4 PPF-Konfiguration (nicht im Lehrplanumfang).
- T093: Einzelschritte der SLD/ESR-Dialoge (Pfade, Wizards); S4TM6 nicht verfuegbar.

## Offen
- U20-Pruefungen erledigt (siehe oben).
- Lehrplan-/Vorbereitungsdatei durch die Hauptsitzung aktualisieren (hier bewusst nicht geaendert).
