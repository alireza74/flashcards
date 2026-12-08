# Faktennotiz P017 Ressourcen vertieft (03.12.2026)

Kurs B = S4TM2 U2 L3 "Transportation Resources" (s4tm2-u2-l3.txt).

1. Fahrzeuggruppe und Fahrzeugtypen legen Merkmale wie physische Eigenschaften einer Fahrzeugart fest. (B)
2. Jedes Fahrzeug ist einem Transportmittel (Means of Transport) zugeordnet; Transportmittel = Gruppen von Fahrzeugressourcen. Dem Transportmittel ist die Verkehrsart (Transportation Mode) zugeordnet; sie sagt, wie transportiert wird, z. B. See. (B)
3. Aktive Fahrzeugressourcen fahren selbst (Lkw mit Motor), passive nicht (leerer Anhaenger ohne Zugmaschine). (B)
4. Vor dem Anlegen einer Fahrzeugressource: Transportmittel und Fabrikkalender definieren. Empfohlen: Ressourcenname, Kalender und Zeitzone, Kapazitaet. Pflicht fuer Kapazitaet: Fabrikkalender, kontinuierliche Dimension, Kapazitaet, Mengeneinheit. (B)
5. MTr-Kombinationen modellieren Lkw-Anhaenger-Kombinationen; Multiressourcen modellieren eine externe Flotte in einem Schritt. (B)
6. Ladeabteile (Compartments): Teilung von Fahrzeug und Anhaenger in kleinere Einheiten, mit Kapazitaetsgrenzen; flexible und feste Abteile; Inkompatibilitaeten koennen Frachteinheiten von Abteilen fernhalten (z. B. Temperatur); Gefahrgut bestimmten Bereichen zuordnen; verbessert Planung fuer Oel und Gas, Chemie, Handel, Konsumgueter. (B)
7. MTr-Kombination = Instanz eines Transportmittels oder Gruppe identischer Instanzen, die Transportleistung erbringen; bildet Kapazitaet und Verfuegbarkeit von Fahrzeugen ab. Merkmale: Lkw-Anhaenger-Kombination; Anzahl je Transportmittel (z. B. 1 Lkw, 2 Anhaenger); maximale Kapazitaeten (mehrere Mengeneinheiten); frei definierbare Attribute fuer (In-)Kompatibilitaeten (Code + Text im Customizing); Kuppel-/Entkuppeldauer je passivem Transportmittel. (B)
8. TU-Ressource: bis 8 Dimensionen, Masse und Volumen vorbelegt; Planung beruecksichtigt Kapazitaet nur bei passenden Dimensionen/Einheiten wie in der FU-Bildungsregel. (B)
9. Equipmentart und Equipmentgruppe legen Merkmale (physische Eigenschaften) einer TU-Ressourcenart fest. Typ als Vorlage nutzbar (Attribute werden kopiert); spezielle Art im Speditionsauftrag oder Buchungsauftrag anfordern. (B)
10. TU-Ressource = Stammdatenobjekt fuer einzelne Container; Anlage mit Bezug auf Equipmentgruppe/-art. Parameter: Kapazitaet, Mindestanzahl Plomben, physische Eigenschaften, Ausfallzeiten, Gruppierungsattribute, alternative Namen. (B)
11. U20 /SCMB/C_RESCLS: Ressourcenklasse -> Ressourcentyp. 01 LKW, 02 Anhaenger, 03 Lokomotive, 04 Waggon, 05 Schiff, 06 Flugzeug, 71, 80, 81, 90, 91 -> 09; 10 Container, 11 Luftfrachtcontainer (ULD), 12 Box, 70 Wechselbruecke -> 12; 20 Tore, 21 Transportwagen, 22 Gabelstapler -> 13; 30 Fahrer -> 99. Texte /SCMB/C_RESCLST (80 Planen-Lkw mit Anh.-Kupplung, 81 Container-Lkw, 90 Planen-Anhaenger, 91 Container-Chassi, 71 Wechselbruecke).
12. U20 /SCMB/RESTMSHD Felder (DD03M): EQUITYPE "Equipmentgruppe", EQUISZTP "Equipmentart", EXT_TTYPE_FLG "Multi-Ressource", EXT_TTYPE_NUM "Anzahl der Einzelressourcen", CMPROFILE "Ladeabteilprofil", DFLT_TRAILER "Standard-Anhaengerressource", RES_CLASS "Ressourcenklasse".
13. U20 Daten: BI-AP 01 = Typ 09, Klasse 02 (Anhaenger); TRUCK00 = Typ 12, Klasse 10, Multi-Ressource X.
14. U20 Equipmentgruppen /SCMB/EQUI_TYPE (Domaene /SCMB/EQUI_TYPE): ANH (Fahrzeugklasse 02), LKW (Fahrzeugklasse 01), LEI (Handlingklasse 21), C01 (TU-Klasse 10), CN, ULD. Felder RES_CLASS, RES_CLASS_HDL, RES_CLASS_VEH.
15. U20 Equipmentarten /SCMB/EQUI_CODE (Schluessel Gruppe + Art): z. B. CN/20G0: Ladegewicht 29.930 kg, Ladevolumen 32 m3, innen 5.867 x 2.330 x 2.330 mm, Eigengewicht 2.570 kg, TEU 1. CN/22R1: temperiert, -35 bis 30 Grad C. ANH/ANHAENGER mit Transportmittel (TTYPE) Z030.
16. U20 /SCMB/C_EQUI_MOT "Equipmentgruppen pro Verkehrszweig": C01, CN, ULD zugeordnet.
17. U20 DDIC: Struktur /SCMTMS/S_RES_MTRCOMB_K "Transportmittelkombinationen", /SCMTMS/S_RES_COMPRTITEM "Compartment items of Resource MTr".
