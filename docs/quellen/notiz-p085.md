# Notiz P085 Angebote bewerten und vergeben (11.12.2026)

Quelle: `s4tm3-u6-l3.txt` (S4TM3 U6 L3 submitting-and-evaluating-quotations-and-award-process). Carrier im Kopf, Incumbent, Trade Lane: in P083/P084.

1. Je Position werden Kapazitaeten angefragt; die angefragte Kapazitaet ist die Gesamtkapazitaet der Position und entspricht schon der Allocation-Information; am Ende entstehen Agreement Allocations fuer die Positionen.
2. Fiori: Contract Management > Create/Edit Freight Agreement RFQ Master.
3. Fertiger Master RFQ: Agent sendet ihn zur Genehmigung an den Supervisor der Einkaufsorganisation; Standard-Approval-Workflow, Aufgabe im SAP Inbox des Supervisors; danach legt der Agent Einzel-RFQs (individual freight agreement RFQs) an.
4. Einzel-RFQ enthaelt nur die Informationen fuer den jeweiligen Frachtfuehrer; wird der Frachtfuehrer aus einer Position entfernt, fehlt diese Position in seinem Einzel-RFQ.
5. Einzel-RFQs im Belegfluss des Master RFQ sichtbar; nach Pruefung veroeffentlicht/gesendet.
6. Ohne Pruefung: Anlegen und Veroeffentlichen in einem Schritt ueber Kennzeichen "Create & Publish" in der Konfiguration der RFQ-Art.
7. Frachtfuehrer sehen RFQs im SAP Logistics Business Network (LBN), wenn sie einen eigenen Benutzer haben.
8. Wichtigster Teil: Excel-Arbeitsmappe mit RFQ-Kopf, Position, Kapazitaet, Commodity, Calculation Sheet, Rate Table; je Rate Table ein eigenes Blatt. Frachtfuehrer laedt herunter, traegt Raten ein, laedt in LBN hoch; TM interpretiert und legt die TCM-Stammdaten an.
9. Antworten erscheinen im Master RFQ als Response Items unter den Request Items.
10. Comparison Cockpit vergleicht Antworten fuer ein Einzel-RFQ oder mehrere RFQ-Positionen; Positionen vorher waehlen oder spaeter ergaenzen.
11. Zwei Vergleichsarten: manuell (nur Ratenminimierung ohne weitere Restriktionen, einfaches Szenario, z. B. wenige Frachtfuehrer) und automatisch (Ratenminimierung mit Restriktionen).
12. Restriktionen automatisch: min./max. Anzahl Frachtfuehrer, frachtfuehrerspezifische min./max. Zielanteile, min./max. Zielanteile der Incumbents, Risiko-Restriktionen, Bonus/Malus (historische Leistung).
13. Automatischer Vergleich nutzt den Carrier-Selection-Optimizer; schlaegt Ziel-Geschaeftsanteile ueber die Frachtfuehrer vor.
14. Ranking im Comparison Cockpit; Bereich Response Comparison: "Select all items", "Select matching items" (z. B. alle Pick-up-Charges).
15. Vergabe (award) = Freight Agreements fuer die Frachtfuehrer erzeugen; Agreement Allocations je Frachtfuehrer, Basis = angefragte Kapazitaet der Request Items und Ziel-Geschaeftsanteil des Frachtfuehrers.
16. Nach Abschluss: im Master RFQ "Create/Update Agreement"; je Frachtfuehrer neues Agreement oder bestehendes aktualisieren; optional jede RFQ-Position als eigenes Agreement.
17. Nach Sichern: Freight Agreement als Folgebeleg im Belegfluss des RFQ.
18. RFQ Assignment: Positionen eines genehmigten und veroeffentlichten Master RFQ an verschiedene Benutzer/Organisationen verteilen, gleichzeitige Bearbeitung.
19. Anlegen: im Master RFQ, Bereich Items, "Create/Update RFQ Assignment"; je gewaehlter Position eigener "freight agreement RFQ master assignment" mit einer Bedarfsposition (Trade Lane) und Kopie der bisherigen Antworten.
20. Rueckfuehrung per Folgeaktion auf der Assignment-Position; Voraussetzung: Position im Assignment-Beleg genehmigt.
21. Assignment-Belege koennen dasselbe wie Master RFQ, aber Veroeffentlichen an Frachtfuehrer nur im Master RFQ.
