# Notiz P067 Kalkulationsblatt (11.12.2026)

Quelle: K = s4tm3-u2-l5.txt (S4TM3 U2 L5 "Defining Calculation Sheets"), Inhalt ab Z. 66.

1. Calculation Sheet = hierarchische Tabelle zur Berechnung von Transportkosten; kombiniert die fuer einen Beleg erlaubten Charge Types und die Reihenfolge, in der sie bei der Berechnung beruecksichtigt werden. (K)
2. Legt fest, welche Kosten wie berechnet werden; dient der Fakturierung an Kunden und der Bezahlung von Lieferanten/Carriern fuer vergebene Transportleistungen. (K)
3. Liefert ein Berechnungsschema mit Schritten und Vorgaben; daraus Kosten, Zwischensummen und Summen in den Belegen. (K)
4. Daten: General Data (Charge Usage: gilt fuer Kunde und/oder Dienstleister); Hierarchy Items (Instruction, Charge Type, Anweisung zur Berechnung); Preconditions and General Terms (Vorbedingungen bei Zuordnung des Kalkulationsblatts zur Freight Agreement, Zahlungsbedingungen u. a.). (K)
5. Bildbereich Items: Details der Positionen; je Position koennen Ratentabellen angelegt werden. (K)
6. Instruction Type Sum: Summe aller Zeilen darunter; jedes Kalkulationsblatt hat eine anfaengliche Pflicht-Summenzeile, nicht loeschbar; nur Rundungsregel pflegbar, kein Charge Type. (K)
7. Subtotal: Zwischensumme aller Zeilen zwischen Reference-From- und Reference-To-Zeile. (K)
8. Standard: Zeile ergibt direkt eine Kostenposition, wenn sie auf einen Charge Type verweist. (K)
9. Compare High/Low Value: waehlt aus zwei oder mehr Zeilen nach hoechstem oder niedrigstem Wert, zusammen mit Attribut Operation; bei High bleibt die teuerste Position, die billigeren werden deaktiviert. (K)
10. Charge Types: Liste gueltiger Transportkosten, in Kategorien/Unterkategorien gruppierbar; Ergebnis positiv (Zuschlag) oder negativ (Rabatt); Prozentposition muss auf eine Position oder Zwischensumme mit absolutem Wert verweisen. (K)
11. Charge-Type-Anweisungen heissen auch Rate Table Details. Details-Bereich mit Reitern Rate, Basic Data, Classification, Preconditions, Notes. (K)
12. Reiter Rate: Amount (gepflegt -> Position immer gleich diesem Betrag, nicht berechnet); Rate Table Determination Rule (ermittelt Ratentabelle per Condition oder BAdI); Rate Table (fest je Position); Calculation Rule (Wert, mit dem die Einzelrate multipliziert wird); Index Table (z. B. Treibstoffzuschlag). (K)
13. Reiter Basic Data: Charge Type (z. B. Haulage, Ocean Freight, Fuel Surcharge); Manual Charge Item (System berechnet nicht, erwartet manuellen Betrag); External Calculation Flag (externe Charge Engine wie SMC3); Logistical Data Specification (z. B. Stage Category, Shipping Type, Dangerous Goods). (K)
14. Basic Data weiter: Resolution Base (welche logistischen Daten die Rate bestimmen: Booking, Container, Main Item, Package, Root/Kopf, Stage; optional Grouping Rule, Gruppe wird Basis einer neuen Kostenposition); Rounding Profile; Adjustment Profile (Berechnungsbasen anpassen, z. B. Bruttogewicht auf frachtpflichtiges Gewicht); Dimensional Weight Profile (z. B. imperial 166 oder 194, auch metrisch); Calculation Method Type/Calculation Method (z. B. Break-Weight). (K)
15. Reiter Classification: Mandatory (Warnung, wenn nicht berechenbar; Fehler bei Rechnungserstellung vor Uebergabe an S/4 MM); Tax (Kosten ist Steuer); Statistical Charge (nur informativ, nicht an Kunden berechnet). (K)
16. Reiter Preconditions: Feld Precondition Rule, prueft ob Positionen anhand der logistischen Datenquelle verarbeitet werden; Reiter Notes: Notizen nach Texttyp. (K)
17. Resolution Base wird bei der Berechnung aus der Herkunft der Daten bestimmt. Objekte: Root (Kopf, z. B. Freight Order, Booking, Forwarding Order); Stage (z. B. Entfernung Versender bis Ladehafen); Container (z. B. Equipment Type 22GP, 42G0 - sonst fuer die Berechnung nicht verfuegbar); Product (Menge, Gewicht, Volumen). (K)
18. Beispiel: Rate nach Bruttogewicht des Auftrags -> Resolution Base Root; je Packstueck -> Package. (K)

Nicht aufgenommen: Feld "Currency/Percentage" (Text "eight" unklar), Satz zu Reference-From/-To mit Mindest-/Hoechstbetraegen (im Kurs vermischt).

U20 Mandant 510 (11.12.2026, Nachtrag):
19. Kalkulationsblatt-Vorlagenposition /SCMTMS/C_TCCSIT: Feld TCCALCRESINS040 (Domaene /SCMTMS/TCC_CLC_RES_INSTR) Festwerte: SUM Summe, SUBTTL Zwischensumme, STND Standard, EVAL Positionszeilenauswahl, COST Kosten. Zuordnung EVAL = Compare High/Low nicht belegt; COST nicht im Kurs. (U20 DD07T)
20. Weitere Felder in /SCMTMS/C_TCCSIT u. a.: MANDATORY, MANUAL_ENTRY, MIN_AMOUNT, MAX_AMOUNT, CALC_REF_LINE_NO/CALC_REF_TO_NO (Reference-From/-To), OPERATIONCD102, ADJUST_PROFILE, ROUND_RULE, DIM_WT_PROFILE, CALC_METH_CODE/CALC_METH_NAME, RULE101 (Precondition Rule), LEAD_CHRG_TYPE. (U20 DD03L)
21. Englische Texte der Domaene /SCMTMS/TCC_CLC_RES_INSTR: EVAL Line Item Selection, STND Standard, SUM Sum, SUBTTL Subtotal, COST Cost. Der Name "Compare High/Low Value" steht nicht in der Domaene; Zuordnung zu EVAL weiter nicht belegt. (U20 DD07T, E)
