# Faktennotiz P043 Planung ueber Hubs

Quellen: K4 = S4TM2 U6 L2 "Plan via Hubs" (`s4tm2-u6-l2.txt`), H8 = Hilfe "Transshipment Location" 6a16a97c (`hilfe-6a16.txt`), H9 = "Examples for the
Transshipment Location" e6e56283 (`hilfe-e6e5.txt`), H10 = "Use of Default Routes in VSR Optimization" 9b18e052 (`hilfe-9b18.txt`), H2 = `hilfe-8cbf.txt`;
2025.002, gelesen 10.12.2026. U20 nicht erreichbar.

1. Pooled Distribution: TM ermittelt, ob direkte Lieferung per Komplettladung oder ueber Pool-Lokation zur Konsolidierung guenstiger ist; Versender schickt Ware ueber Pool/Hub-Lokationen. (K4)
2. Umschlagort: Lokation, an der Ware von einer Fahrzeugressource auf eine andere umgeladen wird; bei Wechsel Verkehrsmittel oder Carrier, bei Konsolidierung/Dekonsolidierung. (K4, H8)
3. Definition: Lokation einer anderen Lokation oder einer Transportzone zuordnen; bei Zone fuer alle Lokationen der Zone nutzbar; nicht sich selbst zuordnen; nur genutzte definieren (Performance). (K4, H8)
4. Lanes noetig, die den Umschlagort beruecksichtigen; Beispiel A->C ueber B: Umschlagort B, Lanes A->B und B->C. (H8)
5. Beispiele: B Umschlagort fuer A -> A->C oder A->B->C. B fuer A, C fuer D -> A->D, A->B->D, A->C->D, A->B->C->D. B fuer A, C fuer B -> nicht A->C->D. (H9)
6. Mehrstufig: VSR waehlt Pooled Distribution, wenn kostenguenstig; Standard: eine FO zum Umschlagort, eine zweite FO ab Umschlagort. Mehrere FOs erlauben getrennte Ressourcen-/Carrier-Zuordnung und Folgeaktivitaeten. (K4)
7. Transportvorschlag: Einstieg auch Forwarding Order > Stages > Actual Route > Define Route; bei mehreren FUs (konkurrierend um Kapazitaet) immer gueltige Kombination von Zuordnungen. (K4)
8. Praeferenzen: Routenvariation, Carriervariation, Abfahrtsdatumsvariation, Zeitrelevanz, Kostenvarianz; Gewicht none, low, medium, high. (K4)
9. Uebernahme: Save Route Only (nur FU-Stufen), Save Route and Freight Documents (Stufen und Frachtbelege), Not Defined (fallweise). (K4)
10. Default Routes in VSR (Optimizer Settings): nur Default Routes; Default Routes bevorzugen (gefundene Default Route ohne Kostenvergleich gewaehlt); auch Default Routes (billigste Route); nicht beruecksichtigen. Nicht fuer Trailer Units. Customizing Define Default Route Types > Optimizer Settings. (H10)
11. Transportvorschlag fuer Package/Container/Railcar Unit: nur die Unit; ohne eigene Zeitfenster gelten die der zugeordneten FUs. (H2)
