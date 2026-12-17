# Faktennotiz P041 VSR-Optimierer: Prinzip, Transportvorschlag

Quellen: K1 = S48600 U6 L4 "Planning Automatically Using the Optimizer and Proposal" (`s48600-u6-l4.txt`), K2 = S4TM2 U6 L1 "Plan with the VSR Optimizer"
(`s4tm2-u6-l1.txt`), H1 = Hilfe "VSR Optimization" 4a5a56e9 (`hilfe-4a5a.txt`), H2 = Hilfe "Generation of Transportation Proposals" 8cbf7460 (`hilfe-8cbf.txt`),
H3 = Hilfe "Constraints for VSR Optimization" c5e165f3 (`hilfe-c5e1.txt`), alle 2025.002 bzw. gelesen 10.12.2026. U20 nicht erreichbar (Connect-Timeout).

1. Transportvorschlag: legt fest, wie eine FU durch das Transportnetz (Lokationen, Umschlagorte, Zonen, Lanes, Fahrzeugressourcen, Fahrplaene, Buchungen) transportiert werden kann; System ermittelt mehrere Alternativen je FU. (K1)
2. Zwei Zwecke: (a) Optionen transparent machen (Routing, Verkehrsmittel, Zeit, Kosten) fuer die Wahl des Planers; (b) aus der FU Stufen vorab anlegen (z. B. See, weil am billigsten) - dann keine FOs, nur Stufeninfo gespeichert; Stufen koennen von verschiedenen Planern zu verschiedenen Zeiten geplant werden. (K1)
3. Einstieg: FU > Stages > Route > Transportation Proposal; Transportation Cockpit > FU markieren > Transportation Proposal. (K1) Hilfe: aus interaktiver Planung, Forwarding Order anlegen, Forwarding Quotation anlegen. (H2)
4. Ergebnis als Tabelle (je Stufe eine Zeile) oder Karte; Layout wie Cockpit konfigurierbar; Sortierkriterien: niedrigste Kosten, kuerzeste Dauer, Carrier, Abfahrtstage, Routen. (K1)
5. Merkmale: Umschlagorte implizit durch Fahrplaene und Buchungen; Verkehrsart-Constraints auf FU- und Stufenebene; Varianten nach Route, Carrier, Abfahrtsdatum, Abwaegung Zeit/Kosten; Praeferenzen; mehrere Loesungen auf Karte; Grobplanung Vor-/Nachlauf. (K1)
6. Vorschlag enthaelt Route (Lokationsfolge der FU), Freight Order, Zuordnung FU zu FO. Nur fuer ungeplante Stufen bzw. nicht fixierte geplante; per Kontextbestimmung gefundene geplante Stufen immer fixiert. Unterschied zum Optimierungslauf: sucht Alternativen. Strategien VSR_DEF und VSR_1STEP (1STEP = Carrier-Auswahl direkt danach). (H2)
7. VSR = vehicle scheduling and routing: beruecksichtigt Routing und Reihenfolge, in der Ressourcen an Lokationen ankommen, sowie Terminierung parallel laufender Aufgaben. (K1, K2)
8. Ziel: FUs Fahrzeugen/Ressourcen zuordnen, Route und Reihenfolge je Fahrzeug bestimmen, alle Constraints einhalten, Gesamtkosten minimieren. Verfahren: evolutionary local search, populationsbasierte Metaheuristik mit Selektion aus evolutionaeren Algorithmen und starker lokaler Optimierung. (K1, K2)
9. Datumsaenderung: Optimierer uebertraegt sie auf alle FUs derselben Ressource und abhaengige FUs auf anderen Ressourcen. (K1, K2)
10. Ablauf Hilfe: FUs schrittweise in Transportplan einfuegen (Startloesung), dann schrittweise aendern (FU auf andere Kapazitaet, Lieferfolge aendern), beste Loesung zurueck; bestehende FOs aus frueherem Lauf oder manueller Planung werden verarbeitet; sind Nichtlieferkosten kleiner als Transportkosten, wird die FU nicht geliefert. (H1)
11. Gesamtkosten = gewichtete Summe: Nichtlieferstrafe (je FU), Frueh-/Spaetstrafe (je FU), Fixkosten (je Fahrzeug/Tour), fahrtabhaengige Kosten (Distanz, Dauer), ladungsabhaengige Kosten, Nachhaltigkeitskosten (CO2). (K1, K2)
12. Entscheidungen: je FU transportieren ja/nein; Pfad durchs Netz (Stufen); je Stufe Kapazitaet/Fahrzeug; je Fahrzeug Reihenfolge (Routing) und Startzeit je Aktivitaet (Scheduling). (K2)
13. Weitere Constraints (K1): Handling-Ressourcen mit Pausen, min/max Umschlagzeit, Inkompatibilitaeten, Lenkzeiten (Beispiel 8 h Fahrt -> 2 h Pause, max. 10 h je Tag).
14. Hart vs. weich: harte Constraints immer eingehalten; weiche ueber Strafkosten modelliert. Beispiel hart: Ladekapazitaet; weich: Wunschtermine der FU (Verspaetung kostet). (H3)
15. Strafkosten im Planungsprofil: zu fruehe/zu spaete Abholung, zu fruehe/zu spaete Lieferung; fallen an zwischen hartem Grenzwert und weichem Toleranzwert. (K2)
16. Abwaegung: Optimierer kann intermodal und einen Tag zu spaet liefern, wenn die Ersparnis die Verspaetungsstrafe uebersteigt. (K2)
17. Zeitfenster: FWO, ERP-Auftraege, Lieferungen haben nur einen Zeitpunkt; TM Planning nutzt Zeitfenster. Toleranzen: max. Verfruehung, max. Verspaetung, Verspaetung ohne Strafe, Verfruehung ohne Strafe; je Toleranz hart, weich oder beides. Basis: Termine der FU. (K2)
18. Fenster-Constraint ueber Bedingung im FU-Typ: none, hard (acceptable dates), soft (requested dates), hard and soft. Bedingungsarten: /SCMTMS/TOR_TIMEWIND (Zeitfenster), /SCMTMS/FU_PNLT_COST (Frueh-/Spaetkosten). (K2)
19. Constraint-Tabelle Hilfe: hart u. a. Handling-Ressourcen, Inkompatibilitaeten, Lade-/Entladedauern, Lenk-/Arbeitszeit (wenn in Terminierungseinstellungen aktiviert), Fahrplaene, min/max Wartezeit am Umschlagort, Kompartimente, ADR-Punkte; Distanz, Dauer, Zwischenstopps je FO: weich (minimieren), hart (Grenzwert aus Constraints-and-Costs-Settings) oder beides. (H3)
