# Faktennotiz T100 Abschlussprojekt (11.12.2026)

Nur aus vorhandenen Lektionen. Projekt: Zusatzfeld "Ladehinweis" am Frachtauftrag - speichern, beim Sichern pruefen, auf der
FO-Oberflaeche und im Cockpit zeigen, drucken, im Gantt nutzen, transportieren.

1. T070/T045: persistentes Feld: in /BOBF/CUST_UI Append am Extension Include /SCMTMS/INCL_EEW_TOR_ROOT anlegen und aktivieren.
2. T044: Enhancement Object in /BOBF/CUST_UI (Rechtsklick Create Enhancement; Vorschlag ZENH_TOR, Constants Interface ZIF_ENH_TOR_C).
   T043: Container fuer alle Erweiterungen, kein Ersatz.
3. T051: Konsistenz-Validation am Knoten im Enhancement Object; Klasse implementiert /BOBF/IF_FRW_VALIDATION; Request Nodes, Impact.
4. T078: FO-UI: sap-config-mode=X, Schraubenschluessel, Feeder Class Parameters (FBI View oder BO/Knoten); UI-Struktur in SE11 pruefen -
   enthaelt sie das Extension Include, stehen die Felder sofort im Feldkatalog; Gruppe und Element im Form UIBB Schema; Label aus dem
   Datenelement (ab NW 7.31).
5. T079: Cockpit: UI-Struktur finden und ggf. per Append erweitern; Konfiguration, Add Column (Zusatzfelder am Ende der Liste);
   View Exit der FBI View; Test ohne Konfigurationsmodus.
6. T091: Druck: Print Structure IS_PRINTOUT (Form Interface) erweitern, Felder in den Context ziehen, Daten in der Printing Class
   (FILL_PRINTSTRUCTURE), Layout im Adobe LiveCycle Designer; Beispiel des Guides: Speditionsauftrag (/SCMTMS/FP_FFDOC).
7. T098: TOR-Root-Extension-Field automatisch in /SCMTMS/S_GNT_ORDER; in Feldliste des Gantt aufnehmen.
8. T087: UI-Erweiterungen transportieren/loeschen ueber wd_analyze_config_comp (Find by Configuration, Goto Personalization,
   Transport/Delete). T077: Erweiterungen im Entwicklungssystem anlegen und transportieren; Mandant muss Entwicklung und
   Transport von Konfigurationen erlauben; Standardkonfiguration bleibt unberuehrt.

Nicht aufgenommen: Druckformular des Frachtauftrags (Name nicht belegt; nur Beispiel Speditionsauftrag); konkreter Validierungscode.
