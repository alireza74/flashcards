# Notiz T091 Standard-Druckformular erweitern

Quelle: `eg.txt` 7 Einleitung, 7.1, 7.2 (Z. 12118-12365). U20 am 11.12.2026 nicht erreichbar.

## EG 7 Einleitung
1. TM nutzt Output Management zum Drucken, Faxen, Mailen (z. B. Forwarding Instructions, Pro Forma Freight Invoices, Air Waybills). Standard liefert PDF-basierte Formulare (SAP Interactive Forms), in `SFP` (Form Builder) per F4 mit `/SCMTMS/*`.
2. Daten liest eine Printing Class aus dem Backend und gibt sie an ein vordefiniertes Form Interface. Interface enthaelt Felder (z. B. Kopf) und tiefe Strukturen (z. B. Positionen). Layout mit Adobe LiveCycle Designer.
3. Output Management Adapter fuer BOPF-BOs automatisiert die Ausgabe (automatisch im Backend oder manuell im Frontend); nutzt Post Processing Framework (PPF). Output Management auch fuer A2A, B2B, NetWeaver Alert, Workflow Task.

## EG 7.1
4. Standardformulare nur als Vorlage, nicht aendern. Empfohlen: kopieren und Inhalte in die Kopie. Beispiel `/SCMTMS/FP_FFDOC` (TM Forwarding Instructions); Standard-Interface und Printing Class bleiben.

## 7.1.1
5. Datenquelle im Beispiel Forwarding Order BO `/SCMTMS/TRQ`. Mehrere BOs/Tabellen moeglich, Output-Management-Aktionen aber nur einem fuehrenden BO(-Knoten) zugeordnet.
6. Erweiterungsfelder am Root (3.3.4): `ZENH_ENTRY_DATE`, `ZENH_SALESORG_ID`, `ZENH_APPROVED`; optional, auch Standardfelder moeglich. Bottom-up-Vorgehen.

## 7.1.2
7. `SFP`, Radiobutton Form, Menue Form Object > Copy (Ctrl+F5), Name z. B. `ZENH_FP_FFDOC`, Paket, sichern, aktivieren. Kopie sofort in Druckkonfiguration (Output Management / PPF) nutzbar (7.4).

## 7.1.3
8. Print Structure = DDIC-Struktur mit den Daten, die aufs Formular koennen; ueber das Form Interface zu finden.
9. Weg: `SFP` Formular anzeigen > Registerkarte Properties > Doppelklick Interface (`/SCMTMS/FP_IF_FFDOC`) > Registerkarte Interface > Form Interface > Import: Parameter `IS_PRINTOUT`, Typ `/SCMTMS/S_PRINT_FFDOC`.
10. In SE11 Append Structure `ZENH_FP_FFDOC` mit den drei Feldern.
11. Zurueck in `SFP`, Registerkarte Context: unter `IS_PRINTOUT` neue Felder sichtbar; Bearbeiten (Ctrl+F1), Felder per Drag & Drop in den Form-Kontext; sichern, aktivieren.

## 7.1.4
12. Print-Klassen in SE24 per F4 `/SCMTMS/*PRINT*`; fuer `/SCMTMS/FP_FFDOC`: `/SCMTMS/CL_PRINTOUT_FWO`.
13. Alle TM-Print-Klassen erben von `/SCMTMS/CL_PRINTOUT`, zwei Methoden: `FILL_PRINTSTRUCTURE` (von der Unterklasse ueberschrieben; liest zur Laufzeit die Druckdaten), `PRINT_DOCUMENT` (bereitet Druck vor, ruft `FILL_PRINTSTRUCTURE`; von Oberklasse uebernommen).
14. Im Beispiel liest `BUFFER_DATA` die Root-Daten inkl. Erweiterungsfelder schon ueber `/SCMTMS/CL_TRQ_HELPER=>READ_NODES`. Sonst Code in `FILL_PRINTSTRUCTURE` zum Lesen und Mappen. Mapping z. B. per Post-Exit an `FILL_PRINTSTRUCTURE`.
15. Eigene Zugriffe immer auf maximale Performance auslegen.

## EG 7.2
16. Layout mit Adobe LiveCycle Designer, lokal installiert; Download/Installation SAP Note 1522483.
17. `SFP` Registerkarte Layout (Bearbeitungsmodus); Felder per Drag & Drop aus Data View ins Layout; Eigenschaften pflegen; sichern, aktivieren.
18. Danach z. B. manuelle Output-Management/PPF-Aktion, Druckvorschau im Abschnitt Output Management der Forwarding Order (7.4).

## EG-Unstimmigkeiten
- Bildunterschrift "Adobe LiveCycle Manager" statt Designer (Z. 12357).
