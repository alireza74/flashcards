# Notiz P057 Track & Trace, Ereignisse (Sitzung 24, 10.12.2026)

Quellen: S = s4tm2-u8-l5.txt (S4TM2 U8 L5 "Track & Trace"); K = s48600-u7-l5.txt (S48600 U7 L5 "Monitoring the Execution of the Freight Documents"); U = U20 510.

1. Execution Tracking legt fest, ob der Endanwender die Ausfuehrung manuell melden kann (z. B. FO am Ziel angekommen); gilt fuer Freight Units, Freight Orders und Freight Bookings, Transportation Units. (S)
2. Drei Optionen: No Execution Tracking (Standard); Execution Tracking (ohne externes EM, Daten in TM-DB); Execution Tracking with External Event Management (Daten in TM-DB, zusaetzlich an externes EM wie SAP EM senden). (S)
3. Mit SAP EM: einfache Oberflaechen zum Melden von Ist-Ereignissen, Vergleich Ist- mit Erwartungszeit, unerwartete Ereignisse meldbar; je verfolgtem Objekt Datensatz mit letztem bekannten Ereignis (puenktlich, spaet, unerwartet); regelbasierte Folgeaktivitaeten. (S)
4. Customizing je Belegart: Define Freight Order Types / Freight Booking Types / Transportation Unit Types / Freight Unit Types, Details > Execution Settings, Feld Execution Tracking Relevance. (S)
5. EM in TM: Visibility-Prozesse; Rollen Disponent, Versender, Auftraggeber verfolgen geplante Ereignisse oder melden Ist-Ereignisse. Verfolgt: Freight Unit, Freight Order, Freight Booking, Transportation Unit, Resource, Instruction Execution fuer SOPs. Ziel: Management by Exception. (S, K)
6. Vier Eckpfeiler SAP EM: Monitor, Notify, Analyze, Adjust (Monitoring sammelt Daten, Alerts bei Abweichung, Anpassungen simulieren, Analytics ueber SAP BW). (S, K)
7. Integration TM-EM ueber zwei Schnittstellen: Anlegen/Aktualisieren des Event Handlers mit allen erwarteten Ereignissen, Parametern, Tracking-IDs; Senden/Melden von Ereignissen aus TM (z. B. Be-/Entladen). (S)
8. Fuer Event Handler muessen Application Object Types (AOT) konfiguriert sein; daraus Extraktoren, die Daten an EM senden und Event Handler anlegen. AOT enthalten: erwartete Ereignisse mit Plandaten, Tracking-IDs, Info- und Systemparameter. (S)
9. Event Handler = Repraesentation eines Belegs oder Prozesses in EM, herkunftsunabhaengig; EM prueft, ob Ist-Ereignisse zu erwarteten passen. In TM melden Event Types Ereignisse an EM. (S)
10. Hauptunterschied: SAP Business Network Global Track and Trace ist Cloud, separat lizenziert; SAP EM gibt es auch on-premise, auf demselben S/4HANA-System wie TM moeglich. (K)
11. U20 /SCMTMS/S_TOR_SETTINGS Feld TRACK_EXEC_REL, Domaene: 1 Keine Ausfuehrungsueberwachung, 2 Ausfuehrungsueberwachung, 3 mit externem Event Management. YR01 = 2, ZFU1 (FU) = 2. Feld AOTYPE (Fremdschluessel /SAPTRX/AOTYPES): YR01 YTMOS_TO, 1001 ODT20_TO, ZFU1 GTT_FU. (U)

Nicht aufgenommen: EM-Systemlandschaft (CRM, IBP/APO, ME, EWM); GTT-Details (P059); FINAL_EXEC_EVENT, PROP_EXEC_INFO (keine Kurserklaerung); Inhalt der Extraktoren (Kurs listet nur Objekte); leerer Wert TRACK_EXEC_REL bei ZLFE/1001 (Domaene ohne Text).
