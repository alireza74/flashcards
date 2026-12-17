# Notiz T073 FPM: Feeder-Klassen

Quelle: `eg.txt` 5.1.2 (Z. 6672-6737), U20 Mandant 510 (11.12.2026).

## EG 5.1.2
1. Anwendungsspezifische Informationen liefert die Anwendung ueber eine Feeder-Klasse. Feeder-Klassen beruhen auf einer vordefinierten Interface-Definition mit allen noetigen Methoden und Signaturen; standardisiert die Kommunikation Anwendung <-> GUIBB.
2. Mit Feeder-Klassen kann die Anwendung: Feldkatalog fuer Design Time und Laufzeit liefern; Daten zur Laufzeit liefern; UI-Aenderungen zur Laufzeit annehmen (Aufruf der Middleware); Benutzerinteraktionen (Events) behandeln (Aufruf der Middleware); Feldsteuerungsdaten liefern (Sichtbarkeit, Aenderbarkeit).
3. UI-Administrator/Designer kann: UI-Layouts als Web-Dynpro-Konfiguration fuer Standard-GUIBBs anlegen; GUIBB-Konfigurationen in einer Anwendungskonfiguration zusammensetzen.
4. Traditionell: mehrere Web-Dynpro-Komponenten mit festen View-Layouts; kundenspezifische Varianten erfordern Modifikation. FPM: Anpassung per Konfiguration statt Modifikation.
5. Neben GUIBBs gibt es Freestyle-UIBBs fuer Zwecke, die GUIBBs nicht abdecken.
6. Laufzeit: Benutzerinteraktionen = FPM-Events, die ein FPM-Phasenmodell durchlaufen (Event Loop). Feeder-Klasse implementiert das Interface fuer ein bestimmtes GUIBB, z. B. `IF_FPM_GUIBB_FORM` fuer Form.
7. Wichtige Methoden:
   - `INITIALIZE`: beim Anlegen des Formulars, erste Feeder-Methode, die FPM ruft.
   - `GET_DEFINITION`: liefert die Konfigurationsinfos: Liste verfuegbarer Felder mit Eigenschaften und Liste der Actions (FPM-Events).
   - `FLUSH`: erste Feeder-Methode im Event Loop; bei jedem FPM-Event (auch jeder Roundtrip durch das Formular); geaenderte Daten an andere Komponenten derselben Anwendung weitergeben.
   - `PROCESS_EVENT`: im Event Loop; FPM-PROCESS_EVENT wird an den Feeder weitergereicht; Eventverarbeitung, Event kann abgebrochen oder verschoben werden (canceled or deferred).
   - `GET_DATA`: im Event Loop; FPM-Event PROCESS_BEFORE_OUTPUT wird weitergereicht; Formulardaten nach der Eventverarbeitung festlegen.
8. Zwei Optionen: (1) individuelle Feeder-Klasse je GUIBB; (2) generische Feeder-Klassen, die ueber Feeder-Parameter Kontextinfos bekommen. TM nutzt Option 2. Vorteil: Feeder nur einmal implementiert (hohe Wiederverwendung), Erweiterungen der Feeder-Logik in weniger Klassen.

## U20
9. `IF_FPM_GUIBB_FORM` (Paket `APB_FPM_GUIBB`): `INITIALIZE` als Alias fuer `IF_FPM_GUIBB~INITIALIZE`; Methoden `FLUSH` (Import `IT_CHANGE_LOG` Typ `FPMGB_T_CHANGELOG`, `IS_DATA`), `PROCESS_EVENT` (Import `IO_EVENT` Typ ref `CL_FPM_EVENT`, `IV_RAISED_BY_OWN_UI`; Export `EV_RESULT` Typ `FPM_EVENT_RESULT`, `ET_MESSAGES`), `GET_DATA` (u. a. `IO_EVENT`, changing `CS_DATA`, `CT_FIELD_USAGE`, `CT_ACTION_USAGE`), `GET_DEFINITION` (Export `EO_FIELD_CATALOG` Typ ref `CL_ABAP_STRUCTDESCR`, `ET_FIELD_DESCRIPTION`, `ES_OPTIONS`, `ES_MESSAGE` ...), `GET_DEFAULT_CONFIG`, `CHECK_CONFIG`.
10. `IF_FPM_GUIBB_LIST` existiert (INTF, Paket `APB_FPM_GUIBB`).
11. SEOMETAREL: `/BOFU/IF_FBI_GUIBB_FEEDER` bindet `IF_FPM_GUIBB_FORM` und `IF_FPM_GUIBB_LIST` ein; `/BOFU/CL_FBI_GUIBB_FEEDER` implementiert `IF_FPM_GUIBB_FORM`; weitere `/BOFU/CL_FBI_*`-Feeder (z. B. `/BOFU/CL_FBI_GUIBB_ALTKEY_FDR`, `/BOFU/CL_FBI_GUIBB_ACTPRM_FDR`).
