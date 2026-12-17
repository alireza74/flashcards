# Notiz P061 Transportkosten: Ueberblick, Stammdaten (11.12.2026)

Quellen: A = s4tm3-u1-l1.txt (S4TM3 U1 L1 "Evaluating Transportation Management"); B = s4tm3-u2-l1.txt (S4TM3 U2 L1
"Managing Charge Calculation Master Data"); C = s48600-u8-l1.txt (S48600 U8 L1 "Managing Charge Calculation Master Data").
U20 beim Bau nicht erreichbar; Nachtrag U20 510 unten (soweit geprueft).

1. Hauptbereiche TM: Requirements and Order Management, Transportation Planning, Transportation Execution, Freight Costing and Settlement, Analytics and Collaboration. (A)
2. Wer keine eigene Flotte hat, muss den externen Frachtfuehrer bezahlen; TM pflegt dafuer Freight Agreements, Calculation Sheets und Rate Tables; daraus Kostenberechnung schon in der Planung (Carrier Selection) und fuer die Abrechnung nach dem Transport. (A)
3. Charge Management: Agreements zentral - Forwarding Agreements (Kunden) und Freight Agreements (Lieferanten); verweisen auf Calculation Sheets mit den Charge Elements; Calculation Engine rechnet; Ergebnis im Forwarding Order (Kundenrechnung) bzw. Freight Order (Lieferantenrechnung). (A)
4. Kundenseite: Forwarding Settlement Document aus FWO, an ERP -> Billing Document. Lieferantenseite: Freight Settlement Document aus FO, an ERP -> Abgrenzungen (accruals), spaeter Purchase Order und Service Entry Sheet (SES) fuer Rechnungspruefung oder Self-Billing. (A)
5. Kurs S4TM3 behandelt nur die Einkaufsseite (buying side); Kostenberechnung/Abrechnung zum Forwarding Order (selling side) nicht. LSP-Szenarien nicht im Detail. (B)
6. Beispielszenarien: Versender fragt Frachtfuehrer nach Angebot (DC -> Kunde); LSP bekommt Buchungsanfrage Container Hafen -> Hafen; Versender beauftragt Transport Werk -> DC; Versender beauftragt Dienstleister mit Zusatzleistungen (Container reinigen, Zollabwicklung). (B)
7. Charge wird bestimmt aus Bedingungen im Business Rules Framework, Charge-Calculation-Stammdaten und Konfiguration; berechnete Charge geht an den anfragenden Beleg zurueck. Liefert auch Charge Type, Charge Category, Subcategory, damit Buchhaltung Org-Einheit, Kosten-/Erloesempfaenger und Sachkonto findet. (B)
8. Anfragende Belege: Freight Order, Freight Booking, Service Order, Dispute, Freight Agreement RFQ, Forwarding Quotation, Forwarding Order, Forwarding Settlement Document, Freight Settlement Document. (B)
9. Stammdaten: Scale Template (Scale leicht anlegen), Scale (Dimension einer Rate Table), Rate Table (Raten je Gueltigkeit, nach Scales), Charge Type (z. B. Haul, BAF Bunker Adjustment Factor, FSC Fuel Surcharge), Calculation Sheet (hierarchische Tabelle: erlaubte Charge Types und Reihenfolge), Freight Agreement (Vertrag; Zahlungsbedingungen, Limits, Gueltigkeit, gueltige Calculation Sheets; Org-Einheit, Vertragspartner, Bedingungen). (B)
10. Hierarchie: Freight Agreement -> Calculation Sheets (mehrere je FA) -> Rate Tables (mit Scales); Charge Types klassifizieren Kosten in Calculation Sheets. Vergleich: FA = Buch, Calculation Sheets = Kapitel, Charge Types = Kostenkategorien, Rate Tables = Preislisten, Scales = Regeln, wie Preise sich mit Gewicht/Entfernung aendern. (C)
11. Fuer FA, Calculation Sheets, Rate Tables und Scales kann man Vorlagen (Templates) anlegen. (C)
12. FA = langfristiger Vertrag Versender/LSP mit Frachtfuehrer/Lieferant; Findung nach Einkaufsorganisation und Frachtfuehrer (weitere Vorbedingungen moeglich), genauer: Organisation, Geschaeftspartner, Gueltigkeitszeitraum, Vorbedingungen. Im FA-Typ-Customizing: ein oder mehrere Partner im Agreement. (C)
13. Integration: ueber MM mit FI/CO - Zahlung, Fakturierung, Abrechnung, Abgrenzung auf Finanzkonten. (C)
14. Master Data Cockpit: Ueberblick ueber Charge-Management-Stammdaten je Org-Einheit, Geschaeftspartner und Charge Type, mit Beziehungen. (C)
15. Beispiel Road-Sea-Road: Kundenauftrag in SD, beim Sichern FU; Disponent legt Route fest -> Stages: Vorlauf Lkw Denver -> Newark, Hauptlauf Schiff Newark -> Rotterdam, Nachlauf Lkw Rotterdam -> Koeln. Zwei Freight Orders (Vor- und Nachlauf), ein Freight Booking (Hauptlauf); jeweils berechneter Betrag zur Bezahlung des Frachtfuehrers bzw. der Reederei. (B)
