# Faktennotiz P033 Planungsprozess im Ueberblick

Quellen: S48600 U6 L2 "Defining Planning Processes" (Cache s48600-u6-l2.txt), S4TM2 U4 L1 "Transportation Planning" (s4tm2-u4-l1.txt),
Hilfe 2025.002 "Planning Strategies" (hilfe-6968.txt), "Creation and Editing of Freight Orders" (hilfe-14a4.txt), U20 510.

1. Ziel: Transportanforderungen manuell oder automatisch planen und optimieren; dazu Auftragskonsolidierung (gleiche Ship-from/Ship-to). (S48600 U6 L2)
2. Planung/Auswahl nach kostenguenstigster und zeitgerechter Route unter realen Restriktionen, Kosten, Strafen; Optimierer entscheidet multimodal (See, Luft, LKW, Bahn, Kombinationen); Multi-Pickup/Multi-Drop. (S48600 U6 L2)
3. Optimierer beruecksichtigt Ressourcen (Verfuegbarkeit, Kapazitaet) und Inkompatibilitaeten (z. B. Kuehlware); Carrier Selection nach Kosten, Equipment, Prioritaet, Business Share. (S48600 U6 L2)
4. Szenarien: Truckload (FTL/LTL), Intermodal, Direktsendung, Multi-Stop, Pooled Distribution. (S48600 U6 L2)
5. FTL: eine Quelle, ein Ziel, kaum Routenplanung ausser Carrier Selection; TM kann ab einem Gewicht (Bsp. > 35.000 lb) automatisch planen, tendern und kalkulieren = Einschrittprozess. (S48600 U6 L2)
6. Intermodal: Container/Fahrzeug wechselt Verkehrstraeger (Bahn, Schiff, LKW) ohne Umschlag der Ware. (S48600 U6 L2)
7. Multi-Stop: mehrere Auftraege in einer Tour, ein Fahrzeug faehrt alle Kunden an; Zwischenstopps meist hoechstens drei. Pooled Distribution: vom Verteilzentrum zu Kunden, oft mit Leergut-Ruecknahme. (S48600 U6 L2)
8. Standardprozess beginnt mit dem Anlegen von Freight Units. Drei Saeulen: Stammdaten (Netz, Ressourcen), Selektionsprofil ("was"), Planungsprofil ("wie"). (S48600 U6 L2)
9. Short-Cut-Prozess: Planung ueberspringen, FO direkt aus dem Bedarf; technisch in der FUB, indem statt einer Freight-Unit-Art eine Freight-Order-Art gewaehlt wird. Beispiel: Kundenauftrag nennt schon die LKW-Groesse. (S48600 U6 L2)
10. Selektionsobjekte: Freight Unit (Stufen), Transportation Units, Freight Orders, Freight Bookings; Attribute geografisch, zeitlich (Bedarfshorizont Pickup/Delivery), Status, FU-Art, Gefahrgut. (S48600 U6 L2)
11. Planungsaufgaben am Beispiel FU X: Routing (z. B. Transportvorschlag) -> Stufen 10 US-Strasse, 20 See, 30 EU-Strasse; Stufen teils unabhaengig von lokalen Planern geplant; je Stufe FO; dann Carrier Selection. (S48600 U6 L2; S4TM2 U4 L1)
12. Drei-, Zwei-, Einschritt: 3 = Routing, Fahrzeugeinsatzplanung (FO), Carrier Selection; 2 = Fahrzeugeinsatzplanung, Carrier Selection; 1 = One-step optimization (Route, FO, Carrier in einem Lauf). (S48600 U6 L2; S4TM2 U4 L1)
13. Planung manuell, automatisch, interaktiv und im Hintergrund; zentrale interaktive Oberflaeche = Transportation Cockpit; Planung beruht auf Planungsstrategien. (S48600 U6 L2; S4TM2 U4 L1)
14. Planungsstrategie legt Planungsschritte und Reihenfolge fest; besteht aus Methoden; SAP liefert Standardstrategien, aenderbar durch Hinzufuegen/Ersetzen von Methoden; Definition im Customizing (Process Controller). Hinterlegt: manuelle Planung im Planungsprofil, Carrier Selection in den Carrier-Selection-Einstellungen, Ladeoptimierung in den Ladeplanungseinstellungen. (Hilfe "Planning Strategies")
15. Planungsprofil muss fuer Hintergrund-Optimierung und interaktive Planung im Cockpit angegeben werden. (S48600 U6 L2)
16. FO-Anlage manuell, wenn Quelle, Ziel, Partner bekannt; aus der FU-Arbeitsliste (Quelle/Ziel vorbelegt); Kopie (Kopf- und Logistikdaten, NICHT FU-Referenzen und Ausfuehrungsdaten); Short-Cut per FUB-Regel; fortgeschritten: Cockpit, VSR, Transportvorschlag. (S48600 U6 L2; S4TM2 U4 L1)
17. Hilfe nennt weitere Wege: Inbound-Nachricht TransportationOrderGenericRequest_In (EDI), externe Planung mit Frachtfuehrer (B2B), aus Planung (manuell, VSR, Hintergrund), "New" im Cockpit, aus FWM-Belegen, aus der FU, Kopie, fahrplanbasiert per Report /SCMTMS/MP_SCHED_CREATE_TOR. (Hilfe 14a4)
18. U20 510: Report /SCMTMS/MP_SCHED_CREATE_TOR vorhanden, Paket /SCMTMS/PLN_MANUAL, "Anlegen von fahrplanbasierten Frachtbelegen". (U20)
