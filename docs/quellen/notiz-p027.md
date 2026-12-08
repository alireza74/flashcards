# Faktennotiz P027 Handling Units in TM

Kurs S4TM2 U3 L5 "Creating Handling Units" (Cache `s4tm2-u3-l5.txt`, Slug creating-handling-units; S4TM2-Lektionen ohne UUID im Pfad,
Slugs aus `"slug":"..."` in der Kursseite). Hilfe: `hilfe-a5f6.txt` (What's New 2025 FPS01, loio a5f6365334cb4d9eb41d466f6385f459),
`hilfe-fc55.txt` (TM 2025 FPS02, loio fc5544db448c48719a359b92101b24fe "Consumption of Order-Based Transportation Requirements").
Hilfetexte per http.svc (deliverableMetadata -> pagecontent), Skript im Scratchpad. U20 am 05.12. vormittags nicht erreichbar.

1. HU = logistische Einheit aus Packmitteln und Waren; Firmen bewegen meist Mengen als Pakete statt Einzelstuecke; abgebildet mit Handling Unit Management. (Kurs)
2. HUM: System verfolgt die ganze HU; ein Vorgang an der HU ersetzt mehrere Einzelbewegungen. (Kurs)
3. HUs koennen an Partner in der Supply Chain weitergegeben werden; eindeutige Nummer ueber alle Prozesse; SSCC fuer weltweite Eindeutigkeit. (Kurs)
4. Packmittel: Materialstamm je Packmittel, Materialart VERP oder eigene, im Customizing definierte Materialart. Ware kann in oder auf das Packmittel gepackt werden. (Kurs)
5. Enthaelt eine Lieferung HU-Positionen, werden die Freight Units angepasst: alle Produktpositionen einer HU kommen in eine FU, nicht auf mehrere verteilt. Zweck: Teile einer HU landen in der Planung nicht auf verschiedenen Frachtauftraegen. (Kurs)
6. Wurden zuerst getrennte FUs je Produkt gebildet und die Produkte dann in eine HU gepackt, werden die FUs zu einer FU zusammengefuehrt. (Kurs)
7. Kein 1:1 zwischen HU und FU: eine FU kann mehrere HUs enthalten; FUB kann so eingestellt werden, dass je HU eine FU entsteht. (Kurs)
8. DTR-Positionsstruktur kann wegen HU-Informationen der Lieferung von der OTR abweichen; wurde eine HU angelegt, kommt eine HU-Position in den DTR. (Hilfe fc55)
9. Die HU-Position ist transportrelevant und umfasst die ganze Menge von Packmittel und Ware; sie kann eine oder mehrere Produkt- oder Packmittelpositionen enthalten. (Hilfe fc55)
10. Die FUs (oder Teile), die fuer die Positionen dieser HU ermittelt werden, werden zu einer einzigen FU-Position zusammengefasst, die der HU-Position zugeordnet ist. (Hilfe fc55)
11. ERP-TM-Integration fuer Lieferungen unterstuetzt keine lieferuebergreifenden HUs. (Hilfe fc55)
12. Ab 2025 FPS01: Packinformationen von HUs werden von LE an TM uebergeben, wenn die HUs per Unified Package Building oder direkt per Packvorschrift angelegt wurden. (Hilfe a5f6)
13. Bei der FU-Bildung wird die Packinformation in die Positionshierarchie der FU uebernommen; in den Paketdetails stehen die Felder "Unified Package Building Engine" und "Unified Package Building Rule". (Hilfe a5f6)
14. Ist UPB in der FUB-Regel konfiguriert, hat die Packinformation aus LE hoehere Prioritaet; UPB wird dann nicht ausgeloest. (Hilfe a5f6)
15. Relevant fuer lieferbasierte Outbound-Prozesse; unterstuetzt automatisches Packen in SD und LE. Komponenten TM-INT-LI-LE, TM-PLN-FUB. (Hilfe a5f6)

Nicht aufgenommen: Beispielgrafik OTR/DTR-Verbrauch (FU-Split, gehoert zu P023/Integration); U20-Nachweis (System nicht erreichbar);
Packmitteltypen und SSCC-Details (schon P026).
