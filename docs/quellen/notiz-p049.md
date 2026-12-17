# Notiz P049 Short-Cut-Prozess (Sitzung 18, 10.12.2026)

Quellen: K = s4tm2-u7-l3.txt (S4TM2 U7 L3 "Short-Cut Process"); H1 = hilfe-5a67.txt (Freight Unit Building Rule, 2025.002);
H2 = hilfe-d5e2.txt (Direct Creation of Freight Orders, 2025.002). U20 nicht erreichbar.

1. FO direkt aus der FUBR anlegen = Short-Cut Planning Process: FUs als eigene Belege entfallen, weitere Planungsschritte nicht noetig, FO entsteht sofort. (K)
2. Zweck: Planungsaktivitaeten ueberspringen, wo sie nicht noetig sind; Beispiel: Kundenauftraege nennen schon die Lkw-Groesse -> FO direkt aus dem Transportbedarf (Kundenauftrag). (K)
3. Technisch: bei der FU-Bildung statt FU-Typ einen FO-Typ waehlen; FUs entfallen, wenn Bedarf exakt dem zu erstellenden Transportbeleg entspricht. (K)
4. In der FUBR steuert der Belegtyp, was der Freight Unit Builder erzeugt: FU-Typ, TU-Typ oder FO-Typ; direkt oder ueber Bedingung (Advanced Settings). FO-Typen unter Freight Order Management > Freight Order > Define Freight Order Types. (H1)
5. Wird ein FO-Typ ermittelt, erzeugt das System automatisch FOs ohne FUs oder TUs (Shortcut-Szenario); auch fuer TUs moeglich. (H1)
6. Beispiel Bedingung: Menge > 20 t -> FO-Typ 1, sonst FU-Typ 1. Geeignet z. B. fuer kleine Auftraege unter einer Obergrenze an einen Expressdienst, oder Auftraege, die wegen ihrer Groesse immer Komplettladung sind. (H1)
7. Mit Equipment-Typ/-Gruppe in der FUBR (Unified Package Building) koennen TUs oder FOs (Shortcut) mit mehreren Positionen entstehen. (H1)
8. Direct Creation of Freight Orders (Forwarding Order Management): FO entsteht beim Sichern eines FWM-Belegs (Forwarding Order, OTR, DTR), wenn: subcontracted und nicht mit anderen konsolidiert; in einer FO lieferbar (kein Vor-/Nachlauf); nur ein Quell- und ein Zielort. (H2)
9. Drei Optionen: FWM-Belegtyp bestimmt (FUBR mit FO-Typ zum Belegtyp); Attribute bestimmen (z. B. ERP-Belegart, Bedingung fuer FO-Typ-Ermittlung am Belegtyp); Menge bestimmt (Split in mehrere FUs, Bedingung je erzeugter FU entscheidet FO oder FU, z. B. nach Groesse). (H2)
10. Direkt erzeugten FOs kann man keine weiteren FUs hinzufuegen. (H2)
11. Standard-Strategie fuer FU-Bildung: FUB_AUTO. (H1)
