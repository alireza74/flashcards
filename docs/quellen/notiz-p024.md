# Faktennotiz P024 Freight Units (04.12.2026)

Quellen: Kurs S48600 U5 L2 "Defining Freight Units" (Cache s48600-u5-l2.txt); Kurs S4TM2 U3 L2 "Creating Freight Units"
(Cache s4tm2-u3-l2.txt); U20 Mandant 510.

1. S48600: Freight Unit = Menge Gueter, die zusammen von Quelle zu Ziel transportiert wird; kleinste Frachteinheit in der
   Transportplanung; fasst Positionen (Transportanforderungen) aus Ursprungsbelegen (SO, PO, STO ...) fuer die Planung zusammen.
   S4TM2: kleinste Einheit, die transportiert werden kann.
2. S48600: Granularitaet je nach Szenario; System kann Mengen beim Bilden splitten und zusammenfassen, abhaengig von FUB-Regeln.
   Grosse FUs vereinfachen VSR-Optimierung; kleine bieten theoretisch mehr Optimierungspotenzial, erschweren aber die Planung
   durch ihre Anzahl; Empfehlung: Balance.
3. S48600 Beispiel: Lkw 20 t, 20 t Mehl in 1-kg-Paketen: weder eine FU mit 20 t noch 20.000 FUs zu 1 kg. Pharma: temperatur-
   empfindliche (Impfstoffe) und unempfindliche (Vitamine) Ware in getrennten FUs. Automotive: nach Teileart (Motor, Karosserie,
   Elektrik).
4. S4TM2: Grundlage der FU-Bildung: Daten des Vorgaengerbelegs und FUB-Regeln. Wichtigste Einstellungen der FU im Freight-Unit-Typ.
5. S4TM2: Vorgaengerbelege: Speditionsauftrag, Kundenauftrag, Lieferung, OTR, DTR. Side-by-Side: OTR/DTR und Speditionsauftrag.
6. S4TM2: N:N-Beziehung zwischen FU und Vorgaengerbelegen moeglich. FUs koennen geloescht, gesplittet, zusammengefuehrt werden,
   je nach Einstellungen im FU-Typ.
7. S4TM2 FU-Typ-Einstellungen: Change-Controller-Einstellungen + Zusatzstrategien (Anlage-, Sicher-, Loeschstrategie);
   Ausfuehrung: Execution Track Relevance 1 keine Verfolgung (Status Not Relevant), 2 Execution Tracking, 3 mit externem Event
   Management (Status Not Started); Kennzeichen Immediate Processing; Planung: Planungsprofil, Regel/Bedingung
   /SCMTMS/TOR_TIMEWIND fuer Abhol-/Lieferfenster (4 Zeitpunkte: acceptable start, requested start, requested end, acceptable end);
   Event Management: Application Object Type, letztes erwartetes Ereignis; Default-Verkehrsmittel (+Bedingung); Default-Einheiten
   Gewicht/Volumen; Direktversand-Optionen (keine, automatisch, manuell; Carrier-Selection-Einstellungen, Strategie,
   FO-Typ fuer Direktversand); Organisationseinheiten (Default Ausfuehrungs-/Einkaufsorg, -gruppe; Org-Einheit des Benutzers
   beruecksichtigen; Bedingung); Track Changes.
8. S48600: FU-Bildung automatisch oder manuell. Automatisch typisch, wenn FUs keine Positionen verschiedener Vorgaengerbelege
   zusammenfassen sollen (haeufigster Fall): FUs entstehen sofort beim Anlegen/Sichern des Vorgaengers.
9. S48600: Hintergrundreports: /SCMTMS/TRQ_PREP_PLNG_BATCH (Side-by-Side, auf Basis /SCMTMS/TRQ);
   /SCMTMS/SUBSEQUENT_FUB_LOGINT (Embedded). Manuell ueber Arbeitsvorraete der Vorgaengerbelege (OTR, DTR).
10. S48600: Stufeninformation in der FU erlaubt in multimodalen Szenarien unabhaengige Planung der Stufen durch verschiedene Planer.
11. U20: Report /SCMTMS/TRQ_PREP_PLNG_BATCH "Vorbereitung fuer die Transportplanung" (Paket /SCMTMS/BATCH);
    /SCMTMS/SUBSEQUENT_FUB_LOGINT "Nachtraegliche FEB in interner TM-Komponentenintegration" (Paket /SCMTMS/LOGISTICS_INT).
12. U20: FU-Typ in /SCMTMS/C_TORTY mit CAT = FU; Beispiel ZFU1: TRACK_EXEC_REL 2, IMM_PROC X, CHANGE_LOG X.
    Domaene /SCMTMS/TRACK_EXEC_REL: 1 No Execution Tracking, 2 Execution Tracking, 3 with External Event Management.

Nicht aufgenommen: S4TM2-Satz "embedded: sales order or forwarding order is the predecessor" (widerspricht Hilfe, die auch
Lieferungen nennt; nur die Liste aus Fakt 5 verwendet); E-Commerce-Beispiel; Einzelheiten Event Management; Simulation.
