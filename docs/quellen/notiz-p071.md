# Notiz P071 Vereinbarungsfindung und Berechnungsregeln 2 (11.12.2026)

Quelle: A = S4TM3 U3 L2 "Determining Agreements and Charge Calculation Rules" (`s4tm3-u3-l2.txt`, ab Abschnitt "Charge Calculation Rules", Z. 161-195).
Teil 1 (Rating-Schritte, Preconditions, Standard-Vereinbarungsfindung, Prioritaet, manuelle Auswahl) = P070. U20 510 spaeter in der Sitzung geprueft (siehe unten).

1. Charge Calculation Rules koennen die richtige Vereinbarung bestimmen. Dann wird die Standardfindung (Einkaufsorganisation, Gueltigkeit, Geschaeftspartner) ignoriert; es gilt die Logik der Condition fuer den jeweiligen Geschaeftskontext. (A Z. 162)
2. Condition Types fuer die Vereinbarungsfindung: `TCM_FAGDET` Freight Agreement Determination (auch "Standalone"), `TCM_FAGDEX` Freight Agreement Exclusion. (A Z. 163-166)
3. Die Findungs-Condition wird einer Charge Calculation Rule (Agreement Determination Rules - Standalone) zugeordnet, im SAP Easy Access: Logistics -> Transportation Management -> Master Data -> Maintain Charge Calculation Conditions. (A Z. 167-168)
4. Checkbox `Std Determ.`: Schlaegt die Condition fehl oder liefert kein Ergebnis, nutzt das System die Standardfindung. (A Z. 169)
5. Exclusion (`TCM_FAGDEX`): Das System kann Condition und BAdI pruefen, ob eine automatisch gefundene Vereinbarung im Geschaeftskontext beruecksichtigt werden soll; es prueft die gefundenen Vereinbarungen einzeln. Bleibt nach der Exclusion mehr als eine uebrig, zaehlt die Vereinbarungsprioritaet. (A Z. 170-172)
6. Die Rule fuer die Findungs-Condition kann im Calculation Profile hinterlegt werden; die Exclusion-Condition pflegt man direkt in der Vereinbarung unter General Data -> Details. (A Z. 173-174)
7. Weitere Charge Calculation Rules: (a) Kalkulationsblattfindung Standalone (Standardfindung aus, Condition bestimmt das Kalkulationsblatt; `Std Determ.` wie oben), (b) Precondition Rule fuer Kalkulationsblatt und -position (BRFplus-Condition oder BAdI, Ergebnis wahr/falsch; wahr -> wird beruecksichtigt; Reiter Precondition), (c) Grouping Rules fuer Resolution Bases, (d) Rate Table Determination Rules, (e) Kostenberechnung per Formel. (A Z. 176-183)
8. Grouping: Option Condition = BRFplus bestimmt dynamisch das Attribut, nach dem die Datenquelle gruppiert wird; Option Group By = Berechnungsbasis statisch direkt eintragen. Beide sortieren die Datenquelle (z. B. alle Shipment Items) nach dem Attribut, gruppieren gleiche Werte und behandeln sie danach als eine Position (beim Ratentabellenzugriff). (A Z. 179-180)
9. Ratentabellenfindung: Option Condition = regelbasierte Findung einer bestimmten Ratentabelle, die ganze logistische Datenquelle steht zur Verfuegung, Rueckgabe nur eine gueltige Ratentabelle; Option `Determin. By BAdI` = Findung im BAdI codiert. (A Z. 181-182)
10. Formel: Die Kostenposition wird ohne normalen Ratentabellenzugriff berechnet; BAdI oder BRFplus liefern direkt den Betrag. Mit BRFplus mathematische Formel oder andere BRFplus-Optionen; dann keine Information im Bereich Calculation Base. (A Z. 183-184)
11. Freight Order Charge Estimation: in SAP Fiori Launchpad Carrier Selection und Kostenschaetzung fuer eine FO mit minimalen logistischen Daten. Pflichtangaben: Origin, Destination, Purchasing Organization, Carrier, From/To-Datum (Carrier Selection: Ranking der Carrier nach Gesamtkosten), Item. App-Pfad: Freight Order Management -> Estimate Freight Charges. (A Z. 185-194)
12. Precondition auf Vereinbarungsposition ueber Condition Type `TCM_PRECON`, gepflegt im Feld Precondition Rule im Reiter Precondition der Agreement-Item-Details. (A Z. 124-125; nur als Verweis, Hauptstoff P070)

Nicht aufgenommen: Namen der BAdIs (im Kurs nicht genannt).

U20 Mandant 510 (11.12.2026, nachgetragen):
13. Tabelle `/SCMTMS/C_CONDTY` (Condition Types): `TCM_FAGDET` STRUCTURE_OUT `/SCMTMS/FAG_ID` (liefert eine Vereinbarungs-ID), `TCM_FAGDEX` STRUCTURE_OUT `BOOLE_D` (ja/nein), `TCM_PRECON` STRUCTURE_OUT `BOOLE_D`.
