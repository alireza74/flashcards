# SAP TM Lehrplan - zwei Spuren mit je 100 Lektionen

Stand: 03.12.2026 (Spur P neu aufgebaut nach der offiziellen SAP Learning Journey). Fertig: P001-P011, T001-T010.
Ziel: nach 100 Prozess-Lektionen die Zertifizierung **C_S4TM** bestehen; nach 100 Technik-Lektionen TM als
Entwickler erweitern koennen. Jede Lektion wird erst geschrieben, wenn ihr Inhalt belegt ist.

## Die Pruefung (gesehen am 03.12.2026 auf learning.sap.com)

- Titel: "SAP Certified - SAP S/4HANA Cloud Private Edition, Transportation Management", Kuerzel C_S4TM.
- 60 % zum Bestehen, 2 Stunden, **1 Aktivitaet: Scenario Based Assessment** (neues Format; Formate laut Seite:
  Rollenspiel mit KI-Begleitung oder Video aufnehmen). Gilt fuer Private Edition und on-premise.
- Einstiegsqualifikation fuer Berater ("unter Anleitung eines erfahrenen Beraters").
- Keine offizielle Themengewichtung auf der Seite. Gewichtungen auf Fremdseiten (Pruefungsfragen-Anbieter)
  gelten fuer das alte Format C_S4TM_2023 und werden hier nicht verwendet.
- Vorbereitung laut SAP: Learning Journey "Implementing Transportation Management in SAP S/4HANA Cloud" mit
  4 Kursen: S48600 (Geschaeftsprozesse, 6 h), S4TM2 (Planung und Ausfuehrung, 12 h), S4TM3 (Kosten und
  Abrechnung, 12 h), SL_RISE419 (RISE-with-SAP-Methodik, 2 h).

Folge fuer den Lehrplan: Szenario-Pruefung heisst, man muss einem Kunden Ablaeufe **erklaeren und begruenden**
koennen, nicht nur Begriffe wissen. Darum hat jede P-Lektion eine Szenario-Uebung, und es gibt eigene
Szenario-Trainings und zwei Probepruefungen. Die Karten sichern die Fakten, die Szenarien das Anwenden.

## Rhythmus

- Lektionen sind **datumsunabhaengig**: Die Nummer gibt nur die Reihenfolge vor. Man liest so viele, wie man
  will; nach "gelesen" kommen die Karten in den Lernstapel, danach Wiederholung ueber FSRS.
- P und T sind unabhaengig. Wo eine T-Lektion Prozesswissen braucht, steht die P-Lektion in "Vorher";
  fehlt sie noch, erklaert die T-Lektion das Noetigste selbst (zwei, drei Saetze, belegt).
- In der App: Bereiche "SAP TM > Prozess" und "SAP TM > Technik", jeweils mit Stufe.

## Quellen

| Kuerzel | Quelle | Wofuer |
|---|---|---|
| S48600 | learning.sap.com "Exploring Business Processes in SAP S/4HANA, Transportation Management" (8 Units, auch deutsch) | Prozess-Grundgeruest, Nachfolger von S4TM1 |
| S4TM2 | learning.sap.com "Applying Planning and Execution in SAP S/4HANA TM" (8 Units, auch deutsch) | Stammdaten, Anforderungen, Planung, Ausfuehrung, Customizing |
| S4TM3 | learning.sap.com "Exploring Charges and Settlement in SAP S/4HANA TM" (7 Units, auch deutsch) | Kosten, Abrechnung, Frachteinkauf, LSP |
| RISE | learning.sap.com SL_RISE419 "Introducing RISE with SAP Methodology" | Methodik (Teil der Journey) |
| S4TM1 | SAP-Kurs Col14, abat-Ablage `TM/Schulungen/Beratung` | nur noch zum Vergleich |
| S4TM6 | training.sap.com "Technical Deep Dive for TM in SAP S/4HANA" (Inhaltsliste) | Entwickler-Themen |
| EG | SAP "TM 9.x Enhancement Guide", 2017, abat-Ablage `TM/Schulungen/Entwicklung` | Erweiterungstechniken |
| Hilfe | help.sap.com, S/4HANA 2025 FPS02 | Fakten je Lektion |
| U20 | U20 Mandant 510 | Belege, Customizing, Objekte, Code nachpruefen |

Regeln:
- Die Kurse sind frei lesbar, aber urheberrechtlich geschuetzt: Gliederung und Fakten nutzen, Text eigen
  formulieren, keine Abbildungen oder Saetze uebernehmen.
- Jede Faktenaussage hat eine Quelle (Kurslektion, Hilfe-Seite oder "U20 510 gesehen"). Kurs und Hilfe
  widersprechen sich? Dann gilt die Hilfe zum Release von U20, und der Widerspruch steht in der Lektion.
- Der EG beschreibt TM 9.x. Jede Aussage daraus wird in U20 (S/4HANA) nachgeprueft.
- Customizing-Pfade und Transaktionen nur, wenn in U20 gesehen.
- In der Spalte "Quelle" steht die Kurslektion (Unit/Lektion); beim Schreiben wird sie gelesen.

## Aufbau jeder Lektion

1. Lernziel
2. Erklaerung in eigenen Worten, kurze Abschnitte
3. Beispiel aus U20 (Beleg, Customizing-Eintrag oder Code)
4. Diagramm, wo es hilft
5. Im System: was man in U20 selbst nachschaut (Pfad, App, Transaktion)
6. Quiz mit 2-4 Fragen (`:::quiz`)
   Nur Spur P: **Szenario-Uebung** - eine Kundenfrage, die man in 2-3 Minuten muendlich beantwortet;
   Musterantwort im Kasten `:::solution`
7. Quellen mit Links
8. Karten (10-20)

---

# Spur P - Prozess

Aufteilung: S48600 gibt die Reihenfolge, S4TM2/S4TM3 die Tiefe. Lange Kurslektionen (ab 40 min) werden auf
zwei P-Lektionen verteilt. Alle 10-15 Lektionen ein Szenario-Training ueber das bisher Gelernte. Format: `lektionsbau-vorbereitung.md` Abschnitt 2, Vorlage P021.

## Stufe 1 - Ueberblick und Stammdaten (P001 bis P021)

| # | Thema | Quelle |
|---|---|---|
| P001 | TM in S/4HANA: Motivation und Einordnung (fertig) | Hilfe |
| P002 | Basic Shipping vs. Advanced TM (fertig) | Hilfe "Report for Basic TM Usage vs. Advanced TM Usage" |
| P003 | Die fuenf Stufen des TM-Prozesses, Szenarien, Rollen (fertig) | S48600 U1 L1 |
| P004 | Belegkette Auftrag bis Frachtabrechnung (alte Datei "P01" umbauen) (fertig) | S4TM2 U1 L1, Hilfe |
| P005 | Fiori-Apps und Rollen in TM (fertig) | S48600 U1 L2 |
| P006 | Fiori bedienen: Arbeitsvorraete, Suche, Personalisierung (fertig) | S48600 U1 L2 |
| P007 | Allgemeine Stammdaten und Organisationsstrukturen (fertig) | S48600 U2 L1-L2 |
| P008 | Materialstamm fuer TM (fertig) | S48600 U2 L3 |
| P009 | Geschaeftspartner in TM (fertig) | S48600 U2 L4, S4TM2 U2 L1 |
| P010 | Frachtfuehrer als Geschaeftspartner (fertig) | S4TM2 U2 L1 |
| P011 | Transportnetz im Ueberblick (fertig) | S48600 U3 L1, S4TM2 U2 L2 |
| P012 | Lokationen | S48600 U3 L2, S4TM2 U2 L2 |
| P013 | Transportzonen | S48600 U3 L3, S4TM2 U2 L2 |
| P014 | Transportation Lanes | S48600 U3 L4, S4TM2 U2 L2 |
| P015 | Standardrouten und Fahrplaene | S48600 U3 L5, S4TM2 U2 L4 |
| P016 | Ressourcen und Kapazitaeten | S48600 U4 L1, S4TM2 U2 L3 |
| P017 | Ressourcen vertieft: Fahrzeug- und Equipmenttypen, Kombinationen | S4TM2 U2 L3 |
| P018 | Bedingungen (Conditions) | S48600 U4 L2, S4TM2 U3 L3 |
| P019 | Inkompatibilitaeten | S48600 U4 L2, S4TM2 U3 L3 |
| P020 | Scenario Builder | S48600 U4 L3 |
| P021 | Szenario-Training 1: Stammdaten | P001-P020 |

## Stufe 2 - Transportanforderungen (P022 bis P032)

| # | Thema | Quelle |
|---|---|---|
| P022 | Transportrelevanz von Auftraegen und Lieferungen | S48600 U5 L1, S4TM2 U3 L1 |
| P023 | Auftragsbasierte vs. lieferbasierte Integration | S4TM2 U3 L1, Hilfe |
| P024 | Freight Units | S48600 U5 L2, S4TM2 U3 L2 |
| P025 | Freight Unit Building: Regeln und Strategien | S4TM2 U3 L2 |
| P026 | Verpackungsinformationen | S48600 U5 L3 |
| P027 | Handling Units in TM | S4TM2 U3 L5 |
| P028 | Unified Package Building | S4TM2 U3 L6 |
| P029 | Lieferungen ausloesen, anlegen, verwalten | S4TM2 U3 L4 |
| P030 | Change Controller | S4TM2 U3 L7 |
| P031 | Transportbelege: Freight Order, Freight Booking, Service Order (Aufbau) | S48600 U6 L1, Hilfe |
| P032 | Szenario-Training 2: Anforderungen und Belege | P022-P031 |

## Stufe 3 - Planung (P033 bis P050)

| # | Thema | Quelle |
|---|---|---|
| P033 | Planungsprozess im Ueberblick | S48600 U6 L2, S4TM2 U4 L1 |
| P034 | Planungsprozess vertieft | S4TM2 U4 L1 |
| P035 | Selektionsprofil | S4TM2 U4 L2 |
| P036 | Planungsprofil und weitere Profile | S4TM2 U4 L2 |
| P037 | Transportation Cockpit: Aufbau und Layout | S4TM2 U4 L3 |
| P038 | Interaktiv planen 1 | S48600 U6 L3, S4TM2 U5 L1 |
| P039 | Interaktiv planen 2 | S4TM2 U5 L1 |
| P040 | Freight Orders terminieren (Scheduling) | S4TM2 U5 L2 |
| P041 | VSR-Optimierer: Prinzip, Transportvorschlag | S48600 U6 L4, S4TM2 U6 L1 |
| P042 | VSR-Optimierer: Einstellungen und Hintergrundplanung | S4TM2 U6 L1 |
| P043 | Planung ueber Hubs | S4TM2 U6 L2 |
| P044 | Ladeplanung | S48600 U6 L5, S4TM2 U7 L2 |
| P045 | Freight Booking (See/Luft) | S48600 U6 L6 |
| P046 | Frachtfuehrerauswahl (Carrier Selection) | S48600 U6 L7, S4TM2 U7 L1 |
| P047 | Ausschreibung (Tendering) | S48600 U6 L7, S4TM2 U7 L1 |
| P048 | Service Orders | S48600 U6 L8 |
| P049 | Short-Cut-Prozess | S4TM2 U7 L3 |
| P050 | Szenario-Training 3: Planung | P033-P049 |

## Stufe 4 - Ausfuehrung (P051 bis P060)

| # | Thema | Quelle |
|---|---|---|
| P051 | Lieferungen aus TM erzeugen | S48600 U7 L1 |
| P052 | Lagerintegration im Ueberblick | S48600 U7 L2, S4TM2 U8 L2 |
| P053 | Transportation Units und Service Orders | S4TM2 U8 L1 |
| P054 | Advanced Shipping and Receiving (ASR) | S4TM2 U8 L3, Hilfe |
| P055 | Be- und Entladen von Freight Orders | S48600 U7 L3 |
| P056 | Output Management: Druck und digitale Ausgabe | S48600 U7 L4, S4TM2 U8 L4 |
| P057 | Track & Trace, Ereignisse | S48600 U7 L5, S4TM2 U8 L5 |
| P058 | Discrepancy Management | S4TM2 U8 L6 |
| P059 | Ausfuehrung ueberwachen | S48600 U7 L5 |
| P060 | Szenario-Training 4: Ausfuehrung | P051-P059 |

## Stufe 5 - Kosten (P061 bis P074)

| # | Thema | Quelle |
|---|---|---|
| P061 | Transportkosten in S/4HANA: Ueberblick, Stammdaten | S48600 U8 L1, S4TM3 U1 L1, U2 L1 |
| P062 | Skalen und Berechnungsbasis 1 | S4TM3 U2 L2 |
| P063 | Skalen und Berechnungsbasis 2 | S4TM3 U2 L2 |
| P064 | Kostenarten (Charge Types) | S4TM3 U2 L3 |
| P065 | Ratentabellen 1 | S4TM3 U2 L4 |
| P066 | Ratentabellen 2 | S4TM3 U2 L4 |
| P067 | Kalkulationsblatt | S4TM3 U2 L5 |
| P068 | Frachtvereinbarung | S4TM3 U2 L6 |
| P069 | Customizing der Kostenberechnung | S4TM3 U3 L1 |
| P070 | Vereinbarungsfindung und Berechnungsregeln 1 | S4TM3 U3 L2 |
| P071 | Vereinbarungsfindung und Berechnungsregeln 2 | S4TM3 U3 L2 |
| P072 | Sonderkosten 1 | S4TM3 U3 L3 |
| P073 | Sonderkosten 2 | S4TM3 U3 L3 |
| P074 | Szenario-Training 5: Kosten | P061-P073 |

## Stufe 6 - Abrechnung, Einkauf, LSP (P075 bis P088)

| # | Thema | Quelle |
|---|---|---|
| P075 | Kosten im Frachtbeleg berechnen | S48600 U8 L2 |
| P076 | Freight Settlement Document anlegen | S48600 U8 L3, S4TM3 U4 L1 |
| P077 | Abrechnung und MM-Integration | S4TM3 U4 L2 |
| P078 | Rechnungspruefung und Self-Billing | S4TM3 U4 L3 |
| P079 | Frachtkosten korrigieren | S4TM3 U4 L4 |
| P080 | Kostenverteilung 1 | S48600 U8 L4, S4TM3 U5 L1 |
| P081 | Kostenverteilung 2, Kosten im Abrechnungsbeleg | S4TM3 U5 L1-L2 |
| P082 | Frachtkosten an SD weiterberechnen | S4TM3 U5 L3 |
| P083 | Strategischer Frachteinkauf: Ueberblick | S4TM3 U6 L1 |
| P084 | RFQ Master fuer Frachtvereinbarungen | S4TM3 U6 L2 |
| P085 | Angebote bewerten und vergeben | S4TM3 U6 L3 |
| P086 | Sonderfunktionen im Frachteinkauf | S4TM3 U6 L4 |
| P087 | Embedded LSP-Prozess (Forwarding Order) | S4TM3 U7 L1 |
| P088 | Szenario-Training 6: Abrechnung, Einkauf, LSP | P075-P087 |

## Stufe 7 - Gesamtbild und Pruefung (P089 bis P100)

| # | Thema | Quelle |
|---|---|---|
| P089 | Customizing-Landkarte: Belegarten FU, FO, FB, FwO und ihre Zuordnung | S4TM2 (alle Units), U20 |
| P090 | Organisationszuordnung und Nummernkreise | S4TM2, U20 |
| P091 | Analytics in TM | Hilfe |
| P092 | RISE with SAP: Methodik und Phasen | SL_RISE419 |
| P093 | RISE with SAP: Werkzeuge, Clean Core | SL_RISE419 |
| P094 | Fallstudie Outbound (Verkauf, Lkw) | P001-P093 |
| P095 | Fallstudie Inbound (Einkauf) | P001-P093 |
| P096 | Fallstudie See-/Luftfracht mit Booking | P001-P093 |
| P097 | Probepruefung 1: Szenarien | alle |
| P098 | Probepruefung 2: Szenarien | alle |
| P099 | Luecken schliessen (aus den Probepruefungen und den schwachen Karten) | - |
| P100 | Abschluss: Kompetenzmatrix, Anmeldung zur Pruefung | - |

Nicht in der Journey und darum nicht im Pflichtteil: Zoll, Gefahrgut, Konzernlogistik, EM/GTT. Kommen bei
Bedarf als Tageslektionen.

---

# Spur T - Technik

## Stufe 1 - Grundlagen (T001 bis T035)

| # | Thema | Quelle | Vorher |
|---|---|---|---|
| T001 | TM-Architektur in S/4HANA, Pakete `/SCMTMS/` (fertig) | S4TM6, U20 | |
| T002 | Die wichtigsten TM-Business-Objects im Ueberblick (fertig) | U20 | P004 |
| T003 | Werkzeuge: ADT, SE80, BOBX, BOBT (fertig) | U20 | |
| T004 | BOPF-Architektur (fertig) | EG 3.1.1 | |
| T005 | BO-Modell: Knoten, Attribute, Assoziationen (fertig) | EG 3.1.2 | |
| T006 | BOPF-Modellierung in BOBX (fertig) | EG 3.1.3, U20 | |
| T007 | BOBT-Test-UI (fertig) | U20 | |
| T008 | Konstanten-Interface `/SCMTMS/IF_TOR_C` (fertig) | U20 | |
| T009 | TOR-Datenmodell: ROOT (fertig) | U20 | P031 |
| T010 | TOR-Datenmodell: ITEM_TR (fertig) | U20 | P031 |
| T011 | TOR-Datenmodell: STOP und STOP_SUCC | U20 | P031 |
| T012 | TOR-Datenmodell: weitere Knoten | U20 | P031 |
| T013 | Datenbanktabellen und Tabellentypen | U20 | |
| T014 | Service Manager (fertig, Teil von Datei "T01") | EG 3.2.1, U20 | |
| T015 | Query | EG 3.2.2, U20 | |
| T016 | Retrieve (fertig, Teil von "T01") | EG 3.2.3, U20 | |
| T017 | Retrieve by Association: Standard, XBO, abhaengige Objekte | EG 3.2.4-6 | |
| T018 | Alternative Schluessel (fertig, Teil von "T01") | EG 3.2.9, U20 | |
| T019 | Retrieve Property | EG 3.2.10 | |
| T020 | Modify (fertig, Teil von Datei "T02") | EG 3.2.11, U20 | |
| T021 | Transaction Manager: save, cleanup (fertig, Teil von "T02") | U20 | |
| T022 | Do Action und Action-Parameter | EG 3.2.7-8 | |
| T023 | Nachrichtenkonzept | EG 3.4.2 | |
| T024 | Properties | EG 3.4.1 | |
| T025 | Praxis: Leseprogramm Freight Order mit Stopps | U20 | |
| T026 | BO fuer Forwarding Order und Transportanforderungen | U20 | P087 |
| T027 | Stammdaten-BOs (z. B. Lokation) | U20 | P012 |
| T028 | BO fuer Kosten | U20 | P061 |
| T029 | BO fuer Abrechnung | U20 | P061 |
| T030 | Debugging in TM: Grundlagen | S4TM6 | |
| T031 | Anwendungsprotokoll in TM | U20 | |
| T032 | Customizing-Tabellen technisch lesen | U20 | |
| T033 | CDS-Views auf TM-Daten | U20 | |
| T034 | TM-Helper-Klassen | EG 4.6, U20 | |
| T035 | Wiederholung Stufe 1 | - | |

## Stufe 2 - Mitte (T036 bis T070)

| # | Thema | Quelle | Vorher |
|---|---|---|---|
| T036 | Determinations: Arten | EG 3.3.10 | |
| T037 | Determinations: Zeitpunkte und Ausloeser | EG, U20 | |
| T038 | Action-Validations | EG 3.3.7 | |
| T039 | Konsistenz-Validations | EG 3.3.9 | |
| T040 | Status- und Action-Management | EG 3.4.4 | |
| T041 | Performance mit BOPF | EG 3.4.3 | |
| T042 | Aenderungsbelege | EG 3.4.5 | |
| T043 | Enhancement Workbench im Ueberblick | EG 3.3.1 | |
| T044 | Enhancement Object anlegen | EG 3.3.2-3 | |
| T045 | Feld-Erweiterung: persistent | EG 3.3.4, U20 | |
| T046 | Feld-Erweiterung: transient | EG 3.3.4, U20 | |
| T047 | Eigener Unterknoten | EG 3.3.5 | |
| T048 | Eigene Action | EG 3.3.6 | |
| T049 | Eigene Action-Validation | EG 3.3.7 | |
| T050 | Pre- und Post-Action-Erweiterung | EG 3.3.8 | |
| T051 | Eigene Konsistenz-Validation | EG 3.3.9 | |
| T052 | Eigene Determination | EG 3.3.10 | |
| T053 | Eigene Query | EG 3.3.11 | |
| T054 | Eigenes Business Object | EG 3.3.12 | |
| T055 | BAdIs in TM finden | EG 4.1.1, U20 | |
| T056 | BAdI implementieren | EG 4.1.2 | |
| T057 | Conditions technisch: Customizing | EG 4.3.1 | P018 |
| T058 | Data Access Definitions | EG 4.3.2 | |
| T059 | Condition Types und Conditions anlegen | EG 4.3.3-5 | |
| T060 | Conditions simulieren und im Code aufrufen | EG 4.3.6-7 | |
| T061 | BRFplus in TM | S4TM6 | |
| T062 | PPF in TM: Grundlagen | S4TM6 | P056 |
| T063 | PPF: Action Profile und Bedingungen | EG 7.4.2-3 | |
| T064 | Output Management Adapter | EG 7.4.4 | |
| T065 | Process Controller: Aufbau | EG 4.2.1 | |
| T066 | Process Controller: Strategie einrichten | EG 4.2.2 | |
| T067 | Process Controller: neuer Prozess, Methodenparameter | EG 4.2.3-4 | |
| T068 | Change Controller: Konzept und Laufzeit | EG 4.4.1-4 | |
| T069 | Change Controller erweitern, Trigger | EG 4.4.5-6 | |
| T070 | Wiederholung Stufe 2 | - | |

## Stufe 3 - Fortgeschritten (T071 bis T100)

| # | Thema | Quelle | Vorher |
|---|---|---|---|
| T071 | Implizite Erweiterungen: Pre-, Post-, Overwrite | EG 4.5 | |
| T072 | FPM: UI-Bausteine (UIBB) | EG 5.1.1 | |
| T073 | FPM: Feeder-Klassen | EG 5.1.2 | |
| T074 | FPM: Wire-Modell | EG 5.1.3 | |
| T075 | FBI: View, Instanz, Controller | EG 5.2.1-3 | |
| T076 | FBI: Conversion- und Exit-Klassen | EG 5.2.4-5 | |
| T077 | Grundregeln fuer UI-Erweiterungen | EG 5.3 | |
| T078 | Feld auf der Freight-Order-Oberflaeche | EG 5.4.1, U20 | |
| T079 | Neues Feld im Transportation Cockpit, vom Datenmodell bis zur Anzeige | EG 3.3.4 + 5.4.1, U20 | P038 |
| T080 | Eigene Action in einer Toolbar | EG 5.4.2 | |
| T081 | Neuer Reiter mit Daten aus einem Unterknoten | EG 5.4.3 | |
| T082 | Action in der Haupt-Toolbar | EG 5.4.4 | |
| T083 | Action mit Parameter-Popup | EG 5.4.5 | |
| T084 | Daten aus externen Quellen anzeigen | EG 5.4.6 | |
| T085 | Einfache eigene Oberflaeche | EG 5.4.7 | |
| T086 | FPM-Anwendung kopieren, Einbindung ins Menue | EG 5.4.8-9 | |
| T087 | UI-Erweiterungen transportieren und entfernen | EG 5.5 | |
| T088 | Queries erweitern | EG 6.1 | |
| T089 | POWL anlegen | EG 6.2.1-5 | P006 |
| T090 | POWL erweitern | EG 6.2.6-8 | |
| T091 | Standard-Druckformular erweitern | EG 7.1-7.2 | |
| T092 | Neues Druckformular | EG 7.3 | |
| T093 | Webservices erweitern | EG 8, S4TM6 | |
| T094 | Integration Auftrag/Lieferung -> Freight Unit technisch | Hilfe, U20 | P023 |
| T095 | Integration ueberwachen, Fehler finden | S4TM6 | |
| T096 | EWM-Integration technisch | Hilfe, U20 | P053 |
| T097 | Charge Management erweitern | EG 9.2 | P062 |
| T098 | Planungs-UI und Stammdatenobjekte erweitern | EG 9.1, 9.3 | |
| T099 | Erweiterungsstrategie: welche Technik fuer welche Anforderung | S4TM6, EG | |
| T100 | Abschlussprojekt: Anforderung -> Entwurf -> Umsetzung | alle | |

---

## App-Baustein "Lektionen" (gebaut 03.12.2026, Erklaerung docs/lernen/21-lektionen.md)

Ergaenzt am 03.12.2026 (docs/lernen/23-tageslektionen-und-textbloecke.md): Tabellen, Kaesten fuer
Typische Falle / Wichtig / Pruefungsrelevant, aufklappbare Loesung fuer Uebungen, Lektion loeschen,
dritte Spur "Tageslektionen" (unabhaengig vom Lehrplan).

- Lektionsdatei = heutiges Kartenformat plus Lektionstext vor der ersten Karte; Nummer (P001/T001) und
  Stufe im Kopf.
- `cards:send` legt Lektion (Nummer, Stufe, Titel, Text, Quellen) und ihre Karten an.
- In der App: zwei Spuren, Liste nach Stufen, Lektion lesen, "gelesen" -> Karten kommen in den Lernstapel.
- Fortschritt je Lektion aus den FSRS-Daten ihrer Karten (z. B. Anteil sicher gekonnter Karten).
- Links im Text klickbar; Bilder spaeter (Ablage in Supabase Storage).
