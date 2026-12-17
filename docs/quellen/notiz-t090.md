# Notiz T090 POWL erweitern

Quelle: `eg.txt` 6.2.6-6.2.8 (Z. 11852-12042). U20 am 11.12.2026 nicht erreichbar.

## EG 6.2.6 Weiteres Customizing
1. `POWL_TYPEU`: POWL einem bestimmten Benutzer zuordnen (feiner als Rolle).
2. Admin Work List: Standardsatz von POWL-Queries, die in den Standard-Uebersichten immer verfuegbar und sichtbar sind, im Gegensatz zur Query, die ein Benutzer selbst anlegt. Transaktion `POWL_QUERY`.
3. In `POWL_QUERY` auch Refresh-Verhalten (z. B. nur manuell oder bei jedem Seitenbesuch, synchron oder asynchron) und vordefiniertes Layout per Layoutvariante (Knopf Layout Variant).
4. `POWL_QUERYR` / `POWL_QUERYU`: Admin-Query einer PFCG-Rolle bzw. einem Benutzer zuordnen.
5. In `POWL_QUERYR`: Category Sequence Number (Kategorie, in der die Query erscheint), Query Sequence Number und Tab Sequence Number (Position innerhalb der Kategorie).
6. Kategorie im Customizing: SPRO > Cross Application Components > General Application Functions > Generic SAP Business Suite Functions > Personal Object Worklist > Cockpit for POWL Administration.

## EG 6.2.7 Standard-POWL erweitern
7. Kein explizites Erweiterungskonzept fuer Standard-POWLs; Erweiterung ueber Query Enhancement (6.1) und implizite Erweiterungen (4.5).
8. Schritte:
   1. Generic Result Query der Standard-POWL erweitern (Query steht im Konstruktor der Feeder Class) wie in 6.1.5.
   2. Selektions- und Ergebnisstruktur ermitteln (Konstruktor) und Erweiterungsfelder per (neuem oder bestehendem) Append aufnehmen.
   3. `IF_POWL_FEEDER~GET_SEL_CRITERIA` erweitern: Changing-Parameter `C_SELCRIT_DEFS`, z. B. per Post-Methode; Standardkriterien anpassen/entfernen moeglich; nur fuer benoetigte POWL-Typen (CASE). `C_DEFAULT_VALUES` fuer Vorbelegungen.
   4. `IF_POWL_FEEDER~GET_FIELD_CATALOG` erweitern: Changing `C_FIELDCAT`, Post-Methode; Konstanten in `/SCMTMS/IF_UI_POW_CONST` z. B. `CO_DISPLAY_TYPE`, `CO_PARAM_TYPES`.
   5. `IF_POWL_FEEDER~GET_ACTIONS` erweitern: Changing `C_ACTION_DEFS`; definiert nur, welche Aktionen verfuegbar sind, nicht deren Ausfuehrung. Jede Aktion braucht eine Action ID (identifiziert die Aktion in der Action Class).
   6. `HANDLE_ACTION` erweitern (z. B. Post-Methode), Action ID abfragen.
9. Je nach Fall Standard-POWL erweitern; in komplizierteren Faellen eigene POWL mit eigener Generic Result Query.
10. Performance ist immer ein wichtiger (wenn nicht der wichtigste) Aspekt.

## EG 6.2.8 Wartungsreports
11. Fuer Administration, z. B. Inkonsistenzen in POWL-Konfigurationen, gepufferten Daten; nur von erfahrenen Administratoren mit Vorsicht.
12. `POWL_D01` Queries aus DB loeschen; `POWL_D02` POWL-Design-Info anzeigen; `POWL_D03` Konsistenz der POWL-Tabelleneintraege pruefen; `POWL_D04` gecachte Selektionskriterien fuer Admin-Queries loeschen; `POWL_D05` POWL-Pruefergebnisse loeschen; `POWL_D06` abgeleitete Queries aktivieren; `POWL_D07` Shadowing-Eintraege loeschen; `POWL_D08` Admin-Layouts loeschen; `POWL_D09` Default-Layout-Mapping loeschen.

## Nicht aufgenommen
- 6.2.9 POWL-Performance (nicht im Lehrplanumfang T090).
- Wirkung der Wartungsreports im System nicht geprueft (U20 nicht erreichbar); nur EG-Kommentar.
