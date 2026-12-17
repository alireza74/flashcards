# Faktennotiz P037 Transportation Cockpit: Aufbau und Layout

Quellen: K3 = S4TM2 U4 L3 "Transportation Cockpit" (s4tm2-u4-l3.txt, 10.12.2026); K1 = S48600 U6 L2 (Fakten aus notiz-p035);
U20 = DD02T 510 (10.12.2026).

1. Cockpit = Haupt-UI der Planung inkl. FO-Anlage; zeigt Anforderungslisten (FUs), Kapazitaetslisten (Fahrzeugressourcen, Fahrplaene), Auftragslisten, Auftragsdetails (K3).
2. Aufgaben: manuelle Planung, Transportvorschlaege, VSR-Optimierung, Ladeplanung, Carrier Selection, Ausloesen Tendering, Lieferungsvorschlaege, Freight Bookings anlegen (K3).
3. Profile: Selektionsprofil (was), Planungsprofil (wie), Kapazitaetsselektionsprofil (welche Ressourcen) (K3).
4. Seitenlayout definiert Buttons, Funktionen, Ebenen, Hierarchien in Cockpit, Carrier Selection und Lieferungsanlage (K3).
5. Selektions- + Planungsprofil + Seitenlayout -> Profil- und Layoutset; eines als Default; Beispiel Tankwagen (Volumen) vs. Faesser auf Paletten (Palettenanzahl); Wechsel des Layouts im laufenden Betrieb (K3).
6. Beispiele PLS: Planer naechster Tag, Disponent heute, Luft/See-Planer, Carrier Selection, Gebietsplaner je Land/Region (K3).
7. Standardlayout: vier Quadranten (Views); max. 6 Views je Layout; je Bildschirm eigenes Layout; mehrere Fenster auf bis zu drei Bildschirmen; SAP Note 2551221 (K3).
8. Hierarchische Sicht fuer FOs, FBs, TUs (Trailer-, Railcar-, Container-, Package Units); filtern/sortieren z. B. nach Fahrzeugressource; erleichtert Umplanung und Koppeln/Entkoppeln von Trailern (K3).
9. Karte: als Bildbereich oder Vollbild; Adresssuche (Geocoding), Routenanzeige ueber echte Strassen (abhaengig vom GIS), Anzeigeprofil, Lokationen und Transportzonen auf der Karte anlegen (nicht verschieben), Umkreissuche nach Ressourcen und ungeplanten FUs/TUs, Ressourcenposition, Farben je Beleg (Spalte Color) (K3).
10. Gantt: im Seitenlayout aktivierbar; Verfuegbarkeit von Fahrzeugen, Umschlagressourcen, Fahrern; Operating Time Calendar (Laden, Entladen, Prepare, Finalize); Auslastungskurve (Volumen, Gewicht, alternative bzw. normierte Menge); Belegtrenner; Zeitfenster gestrichelt/durchgezogen; Warnungen (Missing Stage, Incorrect Driver Assignment) per Kontextmenue loesen; Status aus SAP Event Management; Einzel-/Doppelsicht, Beleg-/Aktivitaetssicht, Drag and Drop FO auf LKW; Bird Eye; Tabellenvarianten; Hinweise Leerfahrt, niedrige Auslastung, Ueberkapazitaet (K3).
11. Layout-Einstellungen: Zeitzone, Entfernungseinheit, Position/Breite/Sichtbarkeit der Tabs, Zeilen/Spalten; Button Page Layout, z. B. Layout mit Kommandozeile (K3).
12. U20 DD02T: /SCMTMS/D_PL "Page Layouts: Layout Header", /SCMTMS/D_PLB "Button Data", /SCMTMS/D_PLC "Layout Container Data", /SCMTMS/D_PLV "Validities".

Nicht aufgenommen: Notes 2768608, 2182927 (nur Nummern); Gantt-Details zu Customizing-Hierarchien; SAP-Hilfe (nicht gelesen, Sparsamkeit).
