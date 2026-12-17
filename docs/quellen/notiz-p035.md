# Faktennotiz P035 Selektionsprofil

Quellen: K2 = S4TM2 U4 L2 (s4tm2-u4-l2.txt), K1 = S48600 U6 L2 (s48600-u6-l2.txt), H1 = Hilfe "Selection Profile" (hilfe-0313.txt),
H2 = Hilfe "Additional Selection Attributes" (hilfe-6fda.txt). Alle 2025.002 bzw. gelesen 10.12.2026.

1. Selektionsprofil = benutzerspezifische Gruppierung von Geschaeftsbelegen, die in der Transportplanung beruecksichtigt wird (K2, H1).
2. K2: waehlt FUs, FOs, Freight Bookings, Transportation Units aus; beruecksichtigt bei interaktiver Planung, VSR-Optimierung, Carrier Selection.
   H1: zusaetzlich "Planung im Hintergrund"; Definition nennt Forwarding Orders, FUs, FOs.
3. Im Profil und den zugeordneten Selektionsattributen: welche Belege und maximale Anzahl Belege (K2, H1).
4. Drei Attributarten: zeitbezogen (Bedarfshorizont), geografisch (Quell-/Ziellokationen oder -zonen), zusaetzliche (weitere Attribute fuer DB-Abfragen) (K2, H1).
5. Geografie dient oft der Aufteilung der Planungsverantwortung (Werk, Verteilzentrum, Kundengruppe); Team sieht nur seine FUs/FOs (K2, K1).
6. Geografisches Profil: vier Abschnitte Quelllokationen, Quell-Transportzonen, Ziellokationen, Ziel-Transportzonen; je Abschnitt inklusive/exklusive Werte, Einzelwerte oder Intervalle, groesser/kleiner/ungleich (K2).
7. Bedarfshorizont absolut (Start-/Enddatum und -zeit) oder relativ (Dauer ab heute, ggf. Offset) (K2).
8. Relativ: Start = aktuelles Datum + Offset (Tage + Stunden/Minuten); Ende = Start + Dauer (Tage + Stunden/Minuten) (K2).
9. Fabrikkalender: arbeitsfreie Tage beim Horizontstart beruecksichtigt, Beginn immer an Arbeitstag; Runden auf volle Tage mit Zeitzone moeglich (K2).
10. Bedarfshorizont fuer Pickup und fuer Delivery; System waehlt FUs und FOs, deren Pick-up- bzw. Liefertermin im Horizont liegt (K1).
11. Zusaetzliche Attribute: z. B. Status (geplant/ungeplant), FU-Art, Gefahrgut (K1); Objekte, Felder, Kriterien waehlbar (K2).
12. H2: zusaetzliche Attribute filtern Belege des Forwarding Order Management (FWO, Forwarding Quotation, OTR, DTR) und des Freight Order Management (FO, FB, Consignment Order, TU, FU). Anlegen: App "Create Additional Selection Attributes"; Zuordnen: App "Edit Selection Profile".
13. Verwendung: als Selektionsprofil fuer Freight Units (selektiert FUs) oder fuer Freight Orders und Freight Bookings (selektiert bestehende FOs/FBs); Ergebnis haengt davon ab, wo man es eintraegt, z. B. im Profil- und Layoutset (H1).
14. Anlegen: App "Create Selection Profile" (H1). Berechtigungsobjekt T_PRFSELID (H1).
15. Selektionskriterien in geografischen und zusaetzlichen Attributen wirken auf die Performance (H1).
16. Ohne Selektionsprofil: FUs aus Arbeitsliste oder zweites Einstiegsbild des Cockpits mit Selektionskriterien (auch Container Units, FOs, Kapazitaeten, Planungsprofil, Seitenlayout) (K1).
17. Profil- und Layoutsets (PLS) in Transportation Cockpit, Carrier Selection, Delivery Builder; definieren zu lesende Daten, Einstellungen (z. B. Planungsprofile), Seitenlayouts (K1).
18. PLS-Verwaltung: Administrator legt zentral an und ordnet Benutzer zu; dann im Startbild der App waehlbar (K1).
19. Empfehlung Cockpit: Selektionsprofil fuer FUs + Planungsprofil, dem schon ein Selektionsprofil fuer FOs/FBs zugeordnet ist; optional Inkompatibilitaets- und Kapazitaetsselektionseinstellungen - die ueberschreiben die im Planungsprofil (K1).
20. Empfehlung Carrier Selection: Selektionsprofil fuer FOs, FBs und Carrier-Selection-Einstellungen; Lieferungsvorschlaege: Selektionsprofil fuer FUs, FOs, FBs und Lieferprofil (K1).
21. "Change Planning Settings" im Cockpit aendert Planungs- und Ladeplanungseinstellungen temporaer; verworfen beim Verlassen oder Profilwechsel (K1).

Nicht aufgenommen: K2-Satz "FUs nach urspruenglich geplanter Lade-/Liefer-Zeit selektiert" (Dopplung zu 10); U20-Tabellen (U20 bei Bau nicht erreichbar).
