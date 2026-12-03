# SAP TM Lehrplan - zwei Spuren mit je 100 Lektionen (Entwurf)

Stand: 03.12.2026. Ziel: In 100 Lerntagen die TM-Prozesse auf Zertifizierungsniveau (C_S4TM) beherrschen
und TM als Entwickler erweitern koennen. Jede Lektion wird erst geschrieben, wenn ihr Inhalt belegt ist.

## Tagesrhythmus

- Tag n = Prozess-Lektion **P n** + Technik-Lektion **T n** (je etwa 1 Stunde).
- Die Reihenfolge ist so gelegt, dass eine Technik-Lektion nur Prozesswissen bis zum selben Tag braucht.
  Wo es frueher gebraucht wird, steht es in der Spalte "Vorher".
- Nach dem Lesen werden die Karten der Lektion freigeschaltet; danach laeuft die Wiederholung ueber FSRS.
- In der App: Bereiche "SAP TM > Prozess" und "SAP TM > Technik", jeweils mit Stufe.

## Quellen

| Kuerzel | Quelle | Wofuer |
|---|---|---|
| S4TM1 | SAP-Kurs "Business Processes in embedded TM", abat-Ablage `TM/Schulungen/Beratung` (Col14) | Prozess-Grundgeruest |
| S4TM2 | learning.sap.com "Applying Planning and Execution in SAP S/4HANA TM" (8 Units) | Stammdaten, Customizing, Planung, Ausfuehrung |
| S4TM3 | learning.sap.com "Exploring Charges and Settlement in SAP S/4HANA TM" (7 Units) | Kosten, Abrechnung, LSP |
| S4TM6 | training.sap.com "Technical Deep Dive for TM in SAP S/4HANA" (Inhaltsliste) | Entwickler-Themen |
| EG | SAP "TM 9.x Enhancement Guide", 2017, abat-Ablage `TM/Schulungen/Entwicklung` | Erweiterungstechniken |
| Hilfe | help.sap.com, S/4HANA 2025 FPS02 | Fakten je Lektion |
| U20 | U20 Mandant 510 | Objekte, Code, Customizing nachpruefen |

Regeln:
- C_S4TM ist laut SAP eine Einstiegsqualifikation fuer Berater (2 Stunden, szenariobasiert, 60 %).
  Vorbereitung laut SAP: Learning Journey "Implementing Transportation Management in SAP S/4HANA Cloud".
  Eine offizielle Themengewichtung ist nicht veroeffentlicht.
- SAP-Kursunterlagen sind urheberrechtlich geschuetzt: nur Gliederung uebernehmen, Text eigen formulieren,
  Fakten gegen Hilfe und U20 pruefen.
- Der EG beschreibt TM 9.x. Jede Aussage daraus wird in U20 (S/4HANA) nachgeprueft.
- Die Zuordnung Lektion -> Kursunit ist eine Planung; beim Schreiben wird die genaue Quelle gesucht.
- Der alte Plan `MCP/SAP_TM_Technik_Lernplan.md` (Uebungsliste, Fehler bei OTR/DTR im Embedded TM) wird
  nicht weitergefuehrt; brauchbare Uebungen fliessen in den Abschnitt "Im System" der Lektionen ein.

## Aufbau jeder Lektion

1. Lernziel
2. Erklaerung in eigenen Worten, kurze Abschnitte
3. Beispiel: Beleg, Customizing-Pfad oder Code aus U20
4. Diagramm (vorerst als Textdiagramm)
5. Im System: was man in U20 selbst nachschaut
6. Quellen mit Links
7. Karten

---

# Spur P - Prozess

## Stufe 1 - Grundlagen (P001 bis P035)

| # | Thema | Quelle |
|---|---|---|
| P001 | TM in S/4HANA: Motivation und Einordnung | S4TM1 U1 |
| P002 | Basic Shipping vs. Advanced TM | S4TM1 U1, Hilfe |
| P003 | Embedded vs. Side-by-Side | Hilfe |
| P004 | Belegkette Auftrag bis Frachtabrechnung (fertig, Datei "P01") | Hilfe |
| P005 | Fiori-Oberflaeche und Apps in TM | S4TM1 U2 |
| P006 | Arbeitsvorraete (Worklists) bedienen | S4TM1 U2 |
| P007 | Geschaeftspartner in TM | S4TM1 U3 |
| P008 | Frachtfuehrer als Geschaeftspartner | S4TM1 U3 |
| P009 | Lokationen | S4TM1 U3 |
| P010 | Transportzonen | S4TM1 U3 |
| P011 | Transportation Lanes | S4TM1 U3 |
| P012 | Weitere Netzwerkdaten (z. B. Fahrplaene, Standardrouten) | S4TM2 U2 |
| P013 | Ressourcen und Kapazitaeten | S4TM2 U2 |
| P014 | Fahrzeug- und Equipmenttypen | S4TM2 U2 |
| P015 | Organisationseinheiten in TM | S4TM1 U3 |
| P016 | Bedingungen (Conditions) | S4TM1 U3 |
| P017 | Freight Incompatibilities | S4TM1 U3 |
| P018 | Produktdaten fuer den Transport | S4TM2 U2 |
| P019 | Ausloesen des TM-Prozesses, Transportrelevanz | S4TM1 U4 |
| P020 | Auftragsbasierte Integration | S4TM1 U4, Hilfe |
| P021 | Lieferbasierte Integration | S4TM1 U4, Hilfe |
| P022 | Freight Unit | S4TM1 U4 |
| P023 | Freight Unit Building | S4TM1 U4 |
| P024 | Package Building | S4TM1 U4 |
| P025 | Speditionsprozess: Forwarding Order | S4TM1 U4 |
| P026 | Planungsprozess im Ueberblick | S4TM1 U5 |
| P027 | Selektionsprofil | S4TM1 U5 |
| P028 | Planungsprofil | S4TM1 U5 |
| P029 | Transportation Cockpit: Aufbau | S4TM1 U5 |
| P030 | Transportation Cockpit: interaktiv planen | S4TM1 U5 |
| P031 | Freight Order: Aufbau | S4TM1 U5, Hilfe |
| P032 | Freight Booking (See/Luft) | S4TM1 U5 |
| P033 | Ausfuehrung im Ueberblick | S4TM1 U6 |
| P034 | Kosten und Abrechnung im Ueberblick | S4TM1 U7 |
| P035 | Wiederholung Stufe 1 | - |

## Stufe 2 - Mitte (P036 bis P070)

| # | Thema | Quelle |
|---|---|---|
| P036 | Optimierer: Prinzip | S4TM1 U5 |
| P037 | Transportvorschlag | S4TM1 U5 |
| P038 | Ladungsoptimierung | S4TM1 U5 |
| P039 | Frachtfuehrerauswahl (Carrier Selection) | S4TM1 U5 |
| P040 | Ausschreibung: Arten | S4TM1 U5 |
| P041 | Ausschreibung: Ablauf und Kommunikation | S4TM1 U5 |
| P042 | Lieferungen aus TM erzeugen | S4TM1 U6 |
| P043 | Lagerintegration im Ueberblick | S4TM1 U6 |
| P044 | Ausgaben und Frachtpapiere | S4TM1 U6 |
| P045 | Ereignisse ueberwachen | S4TM1 U6 |
| P046 | Zoll und Compliance | S4TM1 U6 |
| P047 | Auswertungen in TM | S4TM1 U6 |
| P048 | Frachtvereinbarung (Freight Agreement) | S4TM1 U7 |
| P049 | Kalkulationsblatt | S4TM1 U7 |
| P050 | Ratentabelle und Skalen | S4TM1 U7 |
| P051 | Kostenberechnung in der Freight Order | S4TM1 U7 |
| P052 | Freight Settlement Document | S4TM1 U7, Hilfe |
| P053 | Kostenverteilung | S4TM1 U7 |
| P054 | Kosten bei Forwarding Orders berechnen und abrechnen | S4TM1 U7 |
| P055 | Abrechnung im Konzern-Logistikszenario | S4TM1 U7 |
| P056 | Fracht- und Speditionsvereinbarungen verwalten | S4TM1 U7 |
| P057 | Pruefung 1: Szenariofragen P001 bis P056 | - |
| P058 | Customizing: Freight-Unit-Typ | S4TM2 U3 |
| P059 | Customizing: Freight-Order-Typ | S4TM2 |
| P060 | Customizing: Freight-Booking-Typ | S4TM2 |
| P061 | Customizing: Forwarding-Order-Typ | S4TM2 U3 |
| P062 | Customizing der Auftragsintegration | S4TM2 U3 |
| P063 | Customizing der Lieferintegration | S4TM2 U3 |
| P064 | Organisationszuordnung und Nummernkreise | S4TM2 U3 |
| P065 | Planung vorbereiten: Kapazitaeten, Planungskosten | S4TM2 U4 |
| P066 | Hintergrundplanung | S4TM2 U6 |
| P067 | Optimierer-Einstellungen | S4TM2 U6 |
| P068 | Subcontracting | S4TM2 U7 |
| P069 | Ladeplanung und Short-Cut-Prozess | S4TM2 U7 |
| P070 | Wiederholung Stufe 2 | - |

## Stufe 3 - Fortgeschritten (P071 bis P100)

| # | Thema | Quelle |
|---|---|---|
| P071 | Ausfuehrung: Status im Detail | S4TM2 U8 |
| P072 | Ereignisse melden und ihre Folgen | S4TM2 U8 |
| P073 | Liefererstellung im Detail | S4TM2 U8 |
| P074 | Ausfuehrung mit Lager im Detail | S4TM2 U8 |
| P075 | Ausgabe-Customizing | S4TM2 U8 |
| P076 | Ausfuehrung ueberwachen, Ausnahmen | S4TM2 U8 |
| P077 | Transport im Gesamtsystem: Kostensicht | S4TM3 U1 |
| P078 | Kosten-Stammdaten im Detail | S4TM3 U2 |
| P079 | Berechnungs- und Aufloesungsbasis | S4TM3 U2 |
| P080 | Kalkulationsprofil und Findung | S4TM3 U3 |
| P081 | Kostenberechnung im Detail | S4TM3 U3 |
| P082 | Abrechnungs-Customizing | S4TM3 U4 |
| P083 | Abrechnung und MM-Integration | S4TM3 U4, Hilfe |
| P084 | Kostenverteilung und FI/CO | S4TM3 U5 |
| P085 | Strategischer Frachteinkauf | S4TM3 U6 |
| P086 | Embedded LSP-Prozess | S4TM3 U7 |
| P087 | Abrechnung gegenueber Kunden (Forwarding Settlement) | S4TM3 U7 |
| P088 | Konzern-Logistik im Detail | S4TM1 U7, Hilfe |
| P089 | Advanced Shipping and Receiving im Ueberblick | Hilfe |
| P090 | TM und EWM: ASR vs. TU-basiert | Hilfe |
| P091 | Mehrstufige Transporte und Umschlag | Hilfe |
| P092 | See- und Luftfracht von Anfang bis Ende | Hilfe |
| P093 | Fehlerfall: Planung findet nichts | Hilfe, U20 |
| P094 | Fehlerfall: Kosten oder Abrechnung falsch | Hilfe, U20 |
| P095 | Fallstudie Inbound | Hilfe |
| P096 | Fallstudie Outbound | Hilfe |
| P097 | Fallstudie Spedition | Hilfe |
| P098 | Pruefung 2: Szenariofragen P057 bis P097 | - |
| P099 | Zertifizierungssimulation | S4TM1-3 |
| P100 | Abschluss: Kompetenzmatrix, Luecken | - |

---

# Spur T - Technik

## Stufe 1 - Grundlagen (T001 bis T035)

| # | Thema | Quelle | Vorher |
|---|---|---|---|
| T001 | TM-Architektur in S/4HANA, Pakete `/SCMTMS/` | S4TM6, U20 | |
| T002 | Die wichtigsten TM-Business-Objects im Ueberblick | U20 | P004 |
| T003 | Werkzeuge: ADT, SE80, BOBX, BOBT | U20 | |
| T004 | BOPF-Architektur | EG 3.1.1 | |
| T005 | BO-Modell: Knoten, Attribute, Assoziationen | EG 3.1.2 | |
| T006 | BOPF-Modellierung in BOBX | EG 3.1.3, U20 | |
| T007 | BOBT-Test-UI | U20 | |
| T008 | Konstanten-Interface `/SCMTMS/IF_TOR_C` | U20 | |
| T009 | TOR-Datenmodell: ROOT | U20 | P031 |
| T010 | TOR-Datenmodell: ITEM_TR | U20 | P031 |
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
| T026 | BO fuer Forwarding Order und Transportanforderungen | U20 | P025 |
| T027 | Stammdaten-BOs (z. B. Lokation) | U20 | P009 |
| T028 | BO fuer Kosten | U20 | P034 |
| T029 | BO fuer Abrechnung | U20 | P034 |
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
| T057 | Conditions technisch: Customizing | EG 4.3.1 | P016 |
| T058 | Data Access Definitions | EG 4.3.2 | |
| T059 | Condition Types und Conditions anlegen | EG 4.3.3-5 | |
| T060 | Conditions simulieren und im Code aufrufen | EG 4.3.6-7 | |
| T061 | BRFplus in TM | S4TM6 | |
| T062 | PPF in TM: Grundlagen | S4TM6 | P044 |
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
| T079 | Neues Feld im Transportation Cockpit, vom Datenmodell bis zur Anzeige | EG 3.3.4 + 5.4.1, U20 | P030 |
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
| T094 | Integration Auftrag/Lieferung -> Freight Unit technisch | Hilfe, U20 | P021 |
| T095 | Integration ueberwachen, Fehler finden | S4TM6 | |
| T096 | EWM-Integration technisch | Hilfe, U20 | P090 |
| T097 | Charge Management erweitern | EG 9.2 | P079 |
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
