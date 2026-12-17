# Notiz P059 Ausfuehrung ueberwachen (Sitzung 24, 10.12.2026)

Quellen: K = s48600-u7-l5.txt (S48600 U7 L5 "Monitoring the Execution of the Freight Documents"); S = s4tm2-u8-l5.txt (S4TM2 U8 L5 "Track & Trace").

1. Transportprozess ueber viele Partner und Systeme verteilt; Tracking-Loesungen: SAP Business Network Global Track and Trace (GTT) und SAP Event Management; Prozessueberwachung, automatisierte Ausnahmebehandlung, proaktive Alerts, Reporting. (K)
2. Ereignisarten: Regular Event (erwartet, im Zeitfenster); Overdue Event (erwartet, ausserhalb Zeitfenster, kann Folgeereignis verschieben); Unexpected Event (z. B. LKW-Panne, kann Alert ausloesen); Unreported Event (erwartet, nicht gemeldet; Zeitlimit kann Nachricht/Aktion ausloesen). (K)
3. Visibility-Prozesse: vorkonfigurierter Inhalt fuer Transportausfuehrung; FU, Orders, Bookings ueberwachen. (K)
4. Beispiel: beim Laden meldet ERP/EWM Verzoegerung -> Alert -> Planer passt Plan an (Container erreicht Schiff); GPS zeigt Mittelpunkt nicht erreicht -> Kundenservice informiert Kunden. Planer muessen nicht jeden Auftrag beobachten, sondern managen Ausnahmen. (K)
5. SAP Business Network: Cloud-Dienst zur Zusammenarbeit von Logistikpartnern; einmal onboarden, mit vielen verbinden. (K)
6. GTT integriert mit S/4HANA TM: synchronisiert Business-Objekte und Meilensteine; erfasst, verarbeitet, speichert Tracking-Informationen; Echtzeit-Transparenz, Impact-Analyse, Ausnahmemanagement. (K)
7. Drei Nutzen: Risikominderung durch datenbasierte Entscheidungen; operative Effizienz inkl. Bestandsmanagement; besserer Kundenservice durch schnellere Problemloesung. (K)
8. Objekte (Kunden-/Bestellauftraege, FUs, Tracking Units, Shipments) per IDoc an GTT mit geplanten und Ist-Meilensteinen (Ankunft, Abfahrt, WA, WE). (K)
9. Logistikdienstleister integrieren per Public API oder EDI 213 und 214; optional Visibility Provider (Zusatzlizenz) verteilen Tracking-Anfragen. (K)
10. Ereignisse auf Shipment-Ebene mit Lieferungen/Auftraegen korreliert; Impact-Analyse fuer "running late"/"delayed"; Empfaenger und Inhalt von Benachrichtigungen ueber Event-to-Action-Skripte. (K)
11. Standard-Apps: Track Shipment (Planer), Monitor Outbound Deliveries (Versand), Track Sales Order Fulfillment und Track Purchase Order Fulfillment inkl. Umlagerungsbestellungen (Vertrieb/Einkauf), Monitor Inbound ASN (Wareneingang). User Attribute Authorization steuert Sichtbarkeit. Erweiterbar: eigene Felder, Event Types, Event-to-Action-Skripte. (K)
12. Beispiel Kundenauftrag: geplante Meilensteine WA (Benachrichtigung), Proof of Delivery (Benachrichtigung), Qualitaetspruefung (Benachrichtigung bei KPI nicht erfuellt), WE (Kundenumfrage); Ist-Ereignisse Bestaetigung (Kunde benachrichtigen), Delay (ETA in TM aktualisieren). (K)
13. GTT (S4TM2): regelbasiert Bedingungen wie Verspaetung oder Beschaedigung erkennen, Folgeaktivitaeten (E-Mail, Backend-Update); Cloud-Dienst, optionales Paket von SAP Logistics Business Network; Apps: Meilensteine Plan/Ist, Prozessdetails, geplante und ungeplante Ereignisse melden, Orte auf Karte. (S)

Nicht aufgenommen: drei Nutzen im Detail (Langtext); Systemlandschaft CRM/APO/ME; Admin-Werkzeuge GTT (Modellierung, Stammdatenreplikation, Onboarding) nur knapp; Namensunterschied "SAP Logistics Business Network, global track and trace option" (S4TM2) vs. "SAP Business Network Global Track and Trace" (S48600) - beide Namen genannt.
