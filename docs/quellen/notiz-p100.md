# Notiz P100 Abschluss: Kompetenzmatrix (11.12.2026)

Keine neuen Fakten. Kompetenzmatrix aus den Lernzielen und Musterantworten der Lektionen P001-P099.
Ueberblickskarten aus Karten von P003, P004, P031, P033, P034, P035, P037, P053, P061, P076, P080, P082, P083.

Pruefungsangaben (Zertifizierung C_S4TM: Format, Dauer, Bestehensgrenze, Anmeldung): NICHT aufgenommen.
Grund: keine Quelle im Cache `docs/quellen/` (grep nach "C_S4TM", "certif", "Scenario Based" ohne Treffer zur Pruefung).
Der Lehrplan (`docs/sap-tm-lehrplan.md`, "gesehen am 03.12.2026 auf learning.sap.com") ist Planungsnotiz, kein Cache.

Ueberblicksfakten:
1. 5 Stufen des TM-Prozesses; Freight Unit kleinste Planungseinheit; FUs einem Transportmittel zugeordnet -> Freight Orders; Frachtfuehrer manuell, Optimierung, Tendering; Status manuell oder per SAP EM / GTT: P003 (S48600 U1 L1)
2. embedded: FUs direkt aus Auftraegen/Lieferungen, ohne OTR/DTR; auftragsbasiert erzeugt TM die Lieferungen; LSP: Forwarding Order/Quotation; FSD -> PO + SES, MIRO prueft dagegen: P004 (SAP-Hilfe), P076
3. FU Bedarf, FO/FB Kapazitaet, Container Unit beides; FO Strasse/Schiene, FB See/Luft: P031; Trailer Unit beides: P053
4. Booking nur Carrier Selection: P034
5. Selektionsprofil (was), Planungsprofil (wie): P033; Profil- und Layoutset: P035, P037
6. Kostenstammdaten: Freight Agreement -> Calculation Sheets -> Charge Types -> Rate Tables -> Scales: P061
7. FSD bucht Gesamtkosten nach MM, verteilte Kosten an LO Settlement Management: P080; Weiterberechnung SD per Lieferposition: P082
8. SFP -> Freight Agreements: P083
