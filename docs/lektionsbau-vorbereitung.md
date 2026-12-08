# Lektionsbau - Verfahren fuer 100 + 100 belegte Lektionen

Stand: 03.12.2026. Lehrplan: `sap-tm-lehrplan.md` (Spur P neu nach der offiziellen SAP Learning Journey).
Format: `fachkarten-prompt.md`. Bau startet auf Alirezas Zeichen.

## 1. Grundsaetze

- Ziel Spur P: Zertifizierung C_S4TM (Szenario-Pruefung). Ziel Spur T: TM als Entwickler erweitern.
- Nur Belegtes. Was nicht belegt ist, fehlt - lieber eine kuerzere Lektion.
- Lektionen sind datumsunabhaengig (entschieden 03.12., Alireza). `datum:` im Kopf entfaellt.
- Vorrat: immer mindestens 10 fertige Lektionen je Spur, die Alireza noch nicht gelesen hat.

## 2. Bauschema je Lektion

1. **Kurslektion lesen** (learning.sap.com, Quelle aus dem Lehrplan; englisch, deutsche Fassung fuer Begriffe).
2. **SAP-Hilfe** zum selben Thema (S/4HANA 2025 FPS02, sonst neueste Fassung mit Version).
3. **U20 510:** jeden Beleg, jede App/Transaktion, jeden Customizing-Pfad, jedes Objekt nachsehen.
   Spur T: Quelltext, Klassen, Tabellen; EG-Aussagen erst nach U20-Bestaetigung.
4. **Lektionstext** nach dem Aufbau im Lehrplan, eigene Worte, etwa 1 Stunde.
5. **Quiz** 2-4 Fragen (`:::quiz`, vor "Gelesen"), **Szenario-Uebung** (nur P): Kundenfrage in `:::exam`,
   Musterantwort in `:::solution`. Vorlage: `lektionen/fachkarten-p001-tm-einordnung.md`.
6. **Karten** 10-20, nur aus dem Lektionstext, jede mit Quelle.
7. **Gegenpruefung:** jede Aussage in Text und Karten gegen ihre Quelle - frischer Blick (eigener Pruefdurchgang
   bzw. Pruef-Agent, der nur Lektion und Quellen bekommt). Nicht bestaetigt -> raus.
8. `npm run cards:check -- ../lektionen/<datei>.md`.
9. Datei nach `lektionen/` (`fachkarten-pNNN-<kurz>.md` bzw. `tNNN`). Senden macht Alireza.
10. Liste "Nicht aufgenommen" je Lektion an Alireza.

Szenario-Training (P021, P032, P050 ...; Format von Alireza am 04.12.2026 bestaetigt): keine neuen Fakten, nur aus den
`:::solution`-Bloecken und Karten der Quelllektionen (gesendete liegen in `lektionen/gesendet/`). Kurzer Einstieg, 5 Kundenfragen
(`:::exam` + `:::solution`), die je 2-4 Lektionen verbinden; jeder Antwortpunkt mit Klammerverweis (P0xx); 2 Quizfragen;
10-12 Karten, Quelle = Lektionsnummer plus deren Quelle. Zuordnung Szenario -> Lektionen in `notiz-<nr>.md`. Vorlage: P021.

## 3. Pakete

| Paket | Spur P | Spur T | Bemerkung |
|---|---|---|---|
| 1 | P002-P011 | T001-T010 | fertig 03.12.2026, alle cards:check ok; Rueckmeldung Alireza offen |
| 2 | P012-P021 | T011-T024 | fertig und gesendet 04.12.2026 |
| 3-10 | je 10 | je 10 | Vorrat nie unter 10 |

Paket 1 im Detail:

| # | Thema | Quelle |
|---|---|---|
| P002 | Basic Shipping vs. Advanced TM | Hilfe |
| P003 | Fuenf Stufen des TM-Prozesses, Szenarien, Rollen | S48600 U1 L1 |
| P004 | Belegkette Auftrag bis Frachtabrechnung (alte Datei "P01" mit Text) | S4TM2 U1 L1 |
| P005 | Fiori-Apps und Rollen | S48600 U1 L2 |
| P006 | Fiori bedienen | S48600 U1 L2 |
| P007 | Allgemeine Stammdaten, Organisationsstrukturen | S48600 U2 L1-L2 |
| P008 | Materialstamm fuer TM | S48600 U2 L3 |
| P009 | Geschaeftspartner | S48600 U2 L4, S4TM2 U2 L1 |
| P010 | Frachtfuehrer als Geschaeftspartner | S4TM2 U2 L1 |
| P011 | Transportnetz im Ueberblick | S48600 U3 L1 |
| T001-T010 | Architektur, BOs, Werkzeuge, BOPF, BOBX, BOBT, `/SCMTMS/IF_TOR_C`, ROOT, ITEM_TR | U20, EG |

T009/T010 (TOR-Datenmodell) kommen vor P031: die T-Lektion erklaert die noetigen Freight-Order-Begriffe selbst.

Stand Paket 2/3 (03.12.2026 abends): Parallelbau mit 8 Agenten abgebrochen (zu teuer, Alireza: nie wieder
viele Agenten). In `lektionen/` liegen P012, P013, P016, T011-T018, T020, T021 (cards:check ok).
Gegengeprueft nur T011-T013; die anderen 10 vor dem Senden pruefen. Lehrplanfehler: Knoten heisst
`STOP_SUCCESSOR` (Tabelle /SCMTMS/D_TORSTS, unter STOP); `STOP_SUCC` ist nur eine Assoziation am ROOT.
Offen bis 30: P014, P015, P017-P030, T019, T022-T030.

Stand 03.12.2026 spaet (Pruefsitzung 1): T014, T015, T016, T017, T018, T020 gegengeprueft, alle Aussagen
belegt, nichts gestrichen (Faktennotiz `docs/quellen/notiz-pruefung-2.md`; EG als Text in `docs/quellen/eg.txt`).
Noch zu pruefen: T021, P012, P013, P016. Danach P014, P015 bauen.

Stand 03.12.2026 Nacht (Sitzung 3): T021, P012, P013, P016 gegengeprueft und korrigiert (Befunde in
`notiz-pruefung-2.md`). P014 und P015 gebaut (Faktennotizen `notiz-p014.md`, `notiz-p015.md`), alle cards:check ok.
Kurs-Cache in `docs/quellen/`: s48600-u3-l2..l5, s48600-u4-l1, s4tm2-u2-l2..l4. Damit Paket 2 P012-P016 und
T011-T018, T020, T021 sendebereit. Naechste Sitzung: P017 (S4TM2 U2 L3, Cache da), P018/P019 (S48600 U4 L2,
S4TM2 U3 L3), T019, T022.

Stand 03.12.2026 Nacht (Sitzung 4): P017, P018, P019 gebaut (Faktennotizen `notiz-p017.md` bis `notiz-p019.md`),
alle cards:check ok. Neu im Cache: `s48600-u4-l2.txt`, `s4tm2-u3-l3.txt` (curl nach Temp, dann `python -I docs/quellen/strip.py <html> <txt>`).
Kursfehler S48600 U4 L2: Text zu "BRFplus Expression" ist Kopie der Entscheidungstabelle; "vier Bereiche", aber fuenf
genannt - nicht uebernommen. Naechste Sitzung: T019 (Retrieve Property, EG 3.2.10), T022 (Do Action, EG 3.2.7-8),
dann P020 (S48600 U4 L3 Scenario Builder), P021.
Stand 04.12.2026 (Sitzung 5): T019 (`fachkarten-t019-retrieve-property.md`, 12 Karten) und T022
(`fachkarten-t022-do-action.md`, 14 Karten) gebaut, Faktennotizen `notiz-t019.md`, `notiz-t022.md`, cards:check ok.
Action-Konfiguration in U20: Tabelle `/BOBF/ACT_LIST` (ACT_NAME, ACT_CLASS, PARAM_DATA_TYPE, ACT_CARDINALITY).
EG-Text 3.2.7-8 in eg.txt ist spaltenverwuerfelt; Code nach U20-Signatur geschrieben. Damit T011-T022 fertig.
Danach P020 Scenario Builder gebaut (`fachkarten-p020-scenario-builder.md`, 13 Karten, Notiz `notiz-p020.md`,
Cache `s48600-u4-l3.txt`, Hilfe loio 2bef48c9f5d148cf8e1c6d6d471530f0; U20: Tx `/SCMTMS/SB_REPORT`, `/SCMTMS/SB_BC_SET`), cards:check ok.
Naechste Sitzung: P021 Szenario-Training 1 (nur aus den `:::solution`-Bloecken und Karten von P002-P020 per grep,
keine neuen Fakten), dann T023 (EG 3.4.2), T024 (EG 3.4.1).
Stand 04.12.2026 (Sitzung 6): T023 Nachrichtenkonzept (`fachkarten-t023-nachrichtenkonzept.md`, 13 Karten),
T024 Properties (`fachkarten-t024-properties.md`, 13 Karten), P021 Szenario-Training 1 (`fachkarten-p021-szenario-training-1.md`,
5 Kundenfragen, 12 Karten; Format von Alireza bestaetigt, Zuordnung in `notiz-p021.md`). Notizen `notiz-t023.md`, `notiz-t024.md`,
alle cards:check ok. EG-Fehler 3.4.2: Basisklasse heisst `/BOBF/CM_FRW`, nicht `/BOBF/CM_FRM`. EG-Tabelle 3.4.1 (dynamische
Properties je Entitaet) verwuerfelt, nicht uebernommen. Damit Paket 2 (P012-P021, T011-T024) komplett gebaut.
Naechste Sitzung: P022 ff. und T025 ff. laut Lehrplan.
Lehre: U20-Abfragen IMMER mit `columns` (eine Abfrage ohne Spaltenliste auf `/SCMB/EQUI_CODE` kostete ~25k Token).
Stand 04.12.2026 (Sitzung 7): P022 Transportrelevanz (`fachkarten-p022-transportrelevanz.md`, 14 Karten), P023 Auftrags- vs.
lieferbasiert (`fachkarten-p023-auftrags-vs-lieferbasiert.md`, 13), P024 Freight Units (`fachkarten-p024-freight-units.md`, 13),
P025 FUB-Regeln (`fachkarten-p025-fub-regeln.md`, 13) gebaut, Notizen `notiz-p022.md` bis `notiz-p025.md`, alle cards:check ok.
Neu im Cache: `s48600-u5-l1.txt`, `s48600-u5-l2.txt`, `s4tm2-u3-l1.txt`, `s4tm2-u3-l2.txt`. Kurs-URLs: Kursseite
`learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management` (S48600, Lektions-Slugs mit UUID) bzw.
`.../planning-and-execution-in-sap-s-4hana-transportation-management` (S4TM2); die Kursseite listet nur die erste Lektion je Unit,
weitere Slugs per grep in einer geladenen Lektionsseite. Hilfe-Schluesselseiten: 5599d775 (Internal TM Integration konfigurieren),
04474a84, 97d48bfd (Logistics Integration Profile), 8cf5c567 (auftrags- vs. lieferbasiert, Delivery Management).
U20: TMS_C_CONTROL/TMS_C_SLS (Steuerschluessel), /SCMTMS/C_LOINT, /SCMTMS/D_FUBRT, /SCTM/STRATHDT (FUB_AUTO, FUB_DG).
Naechste Sitzung: T025 Leseprogramm Freight Order mit Stopps (U20; Vorlage T019), dann P026 (S48600 U5 L3), P027 (S4TM2 U3 L5).
Stand 04.12.2026 (Sitzung 8): T025 Leseprogramm FO mit Stopps (`fachkarten-t025-leseprogramm-fo-stopps.md`, 12 Karten) und
P026 Verpackungsinformationen (`fachkarten-p026-verpackungsinformationen.md`, 12 Karten) gebaut, Notizen `notiz-t025.md`,
`notiz-p026.md`, cards:check ok. T025: Programm per SAPRead SYNTAX (Quelltext gegen bestehenden Report geprueft, nichts
gespeichert) fehlerfrei; Stopp-Reihenfolge ueber `/SCMTMS/CL_TOR_HELPER_STOP=>get_stop_sequence` (Beleg: `get_first_last_stop_of_tor`),
Beispiel FO 6100002746 (14 Stopps). Neu im Cache: `s48600-u5-l3.txt` (Slug managing-packaging-information_dec53742-711f-43fc-9bd8-18abe1bf0d3e;
U5-Slugs stehen in der Seite defining-transportation-relevance_e77fed02-...). Lehre: grep auf `/SCMTMS/IF_TOR_C` nach haeufigen Namen
(TOR_ID) und `method="*"` auf grossen Helper-Klassen kosten je ~20k Token - besser /BOBF/OBM_ASSOC per Schluessel bzw. gezielte Methode.
Hilfe fuer P027: loio a5f6365334cb4d9eb41d466f6385f459 "Transfer of Packing Information from LE to TM" (2025 FPS01).
Naechste Sitzung: P027 Handling Units (S4TM2 U3 L5), P028 UPB (S4TM2 U3 L6), T026 ff.

Stand 05.12.2026 (Sitzung 9): P027 Handling Units in TM (`fachkarten-p027-handling-units-in-tm.md`, 12 Karten), P028 Unified Package
Building (`fachkarten-p028-unified-package-building.md`, 13), T026 BO /SCMTMS/TRQ (`fachkarten-t026-bo-trq.md`, 12) gebaut, Notizen
`notiz-p027.md`, `notiz-p028.md`, `notiz-t026.md`, alle cards:check ok. Neu im Cache: `s4tm2-u3-l5.txt`, `s4tm2-u3-l6.txt`, Hilfetexte
`hilfe-a5f6.txt`, `hilfe-fc55.txt`, `hilfe-b249.txt`. Lehre Kurs S4TM2: Lektions-URLs OHNE UUID (`.../creating-handling-units`); Slugs aus
`"slug":"..."` in der Kursseite (mit UUID kommt 404). Lehre Hilfe: sap-docs fetch fiel aus; Weg per curl: `http.svc/elasticsearch?...&q=..`
(liefert url mit product/deliverable/topic) -> `http.svc/deliverableMetadata?product_url=..&topic_url=<loio>.html&version=..&deliverable_url=..&language=en-US&deliverableInfo=1&toc=0&state=PRODUCTION`
(id, buildNo) -> `http.svc/pagecontent?deliverableInfo=1&deliverable_id=..&buildNo=..&file_path=<loio>.html&language=en-US&state=PRODUCTION` (JSON, Feld body; curl --compressed).
U20 510: keine TRQ mit TRQ_CAT 01/02 im Mandanten. Naechste Sitzung: P029 ff., T027 ff. laut Lehrplan.

Stand 05.12.2026 (Sitzung 10): P029 Lieferungen aus TM (`fachkarten-p029-lieferungen-aus-tm.md`, 14 Karten), P030 Change Controller
(`fachkarten-p030-change-controller.md`, 14), T027 Stammdaten-BOs (`fachkarten-t027-stammdaten-bos.md`, 12) gebaut, Notizen
`notiz-p029.md`, `notiz-p030.md`, `notiz-t027.md`, alle cards:check ok. Neu im Cache: `s4tm2-u3-l4.txt`, `s4tm2-u3-l7.txt`, Hilfetexte
`hilfe-6b36.txt`, `hilfe-36f5.txt`, `hilfe-419c.txt`, `hilfe-5088.txt`, `hilfe-6e17.txt`, `hilfe-9c0e.txt`. Hilfe-Abruf als Skript
(deliverable e3dc5400c1cc41d1bc0ae0e7fd9aa5a2 = TM in S/4HANA 2025.002): elasticsearch -> deliverableMetadata -> pagecontent, Body per
Regex zu Text. U20: Typfelder in `/SCMTMS/C_TORTY` (u. a. DEF_CHACO_STRAT, CHACO_CONDITION, TOL_QUAN_CONDIT, TOL_DATE_CONDIT,
DLV_PROFILE); Stammdaten-BOs = `/BOBF/OBM_OBJ` OBJCAT 3; Lokations-ROOT ist CDS `/SCMTMS/VE_LOCRT` -> I_LocationBasic -> /SAPAPO/LOC.
Lehre: TABLE_QUERY mit falschem Spaltennamen auf `/SCMTMS/C_TORTY` gibt die ganze Spaltenliste zurueck (~3k Token) - Felder vorher
per DD03L mit LIKE suchen. Naechste Sitzung: T028 BO fuer Kosten (U20), dann P031 ff., T029 ff.

Stand 05.12.2026 (Sitzung 11): T028 BO Kosten (`fachkarten-t028-bo-kosten.md`, 13 Karten), P031 Transportbelege (`fachkarten-p031-transportbelege.md`, 14),
T029 BO Abrechnung (`fachkarten-t029-bo-abrechnung.md`, 12), P032 Szenario-Training 2 (`fachkarten-p032-szenario-training-2.md`, 12) gebaut, Notizen
`notiz-t028.md`, `notiz-p031.md`, `notiz-t029.md`, `notiz-p032.md`, alle cards:check ok. Neu im Cache: `s48600-u6-l1.txt`, `hilfe-f075.txt` (Freight Order),
`hilfe-bb8a.txt` (Freight Booking), `hilfe-1c55.txt` (Service Order). Neu: Skript `docs/quellen/hilfe.py <loio> <out.txt>` holt eine Hilfeseite
(deliverable e3dc..., 2025.002) als Text; loio per elasticsearch (`http.svc/elasticsearch?area=content&version=2025.002&language=en-US&state=PRODUCTION&q=..&product=SAP_S4HANA_ON-PREMISE&to=25`).
U20: Kosten = Dependent Object `/SCMTMS/TCC_TRNSP_CHRG` (Host ueber /BOBF/OBM_NODE REF_BO_KEY, NODE_TYPE D); Abrechnung `/SCMTMS/SUPPFREIGHTINVREQ` (D_SF_*),
`/SCMTMS/CUSTFREIGHTINVREQ` (D_CF_*). Spaltennamen: /BOBF/OBM_NODE NODE_NAME, NODE_KEY, NODE_TYPE, REF_BO_KEY; /BOBF/OBM_ASSOC SOURCE_NODE_KEY, TARGET_NODE_KEY;
/BOBF/OBM_OBJ NAME, EXTENSION; /SCMTMS/C_TORTY TYPE, CAT. Lehre: grep auf Konstanteninterface mit mehreren Mustern (`root  |...`) kostet ~10k Token.
Naechste Sitzung: P033 ff. (S48600 U6 L2, S4TM2 U4 L1), T030 (S4TM6 Debugging), T031 Anwendungsprotokoll.

Stand 05.12.2026 (Sitzung 12): P033 Planungsprozess Ueberblick (`fachkarten-p033-planungsprozess-ueberblick.md`, 14 Karten), P034 Planungsprozess
vertieft (`fachkarten-p034-planungsprozess-vertieft.md`, 13), T030 Debugging in TM (`fachkarten-t030-debugging-in-tm.md`, 14), T031 Anwendungsprotokoll
(`fachkarten-t031-anwendungsprotokoll.md`, 12) gebaut, Notizen `notiz-p033.md`, `notiz-p034.md`, `notiz-t030.md`, `notiz-t031.md`, alle cards:check ok.
Neu im Cache: `s48600-u6-l2.txt` (Slug defining-planning-processes_c47bf785-22c2-4136-8ffd-83b8a22718d6), `s4tm2-u4-l1.txt` (Slug transportation-planning;
U4 L2 = selection-and-planning-profiles, L3 = transportation-cockpit), `hilfe-6968.txt` (Planning Strategies), `hilfe-14a4.txt` (Creation and Editing of FOs).
S4TM6 nicht oeffentlich (learning.sap.com 404) -> T030 aus ABAP-Doku (sap-docs offline: ABAPBREAK-POINT, ABAPLOG-POINT, Glossar Checkpoint Group), EG, U20.
help.sap.com/doc/abapdocu_* per curl liefert nur JS-Huelle; sap-docs fetch nutzen. Heredoc mit Anfuehrungszeichen in Git-Bash scheiterte -> Write-Werkzeug.
U20: /SCMTMS/C_TORTY-STOP_SEQ_TYPE (Domaene /SCMTMS/STOP_SEQ_TYPE, auch 11/12 die der Kurs nicht nennt); Checkpoint-Gruppen AAB_ID_PROP/AAB_ID_PROPT
(/SCMTMS/*_DEBUG); /BOBF/DET_LIST-DET_CLASS, /BOBF/VAL_LIST-VAL_CLASS; BAL: BALOBJT/BALSUBT (SPRAS, OBJTXT/SUBOBJTXT), BALHDR, /SCMTMS/CL_APPLOG_HELPER,
SAPQuery application_log fuer Protokollinhalt. Fuer P035/P036 schon im Cache s48600-u6-l2: Selektionsattribute, Profile and Layout Sets, Planungsprofil-Einstellungen.
Naechste Sitzung: P035 Selektionsprofil, P036 Planungsprofil (S4TM2 U4 L2), T032 Customizing-Tabellen technisch lesen, T033 CDS-Views (U20).
Stand 08.12.2026: P020 Scenario Builder ist gebaut (fehlte oben im Stand). Gesendet (`lektionen/gesendet/`): P001-P034,
T001-T031; `lektionen/` ist leer.

## 3a. Sparsam bauen (ab 03.12.2026 verbindlich)

Kosten entstehen v. a. durch den Verlauf, der bei jedem Schritt neu mitgeht. Darum:

1. Keine Agenten. Eine Sitzung je Block von 4-5 Lektionen, dann neue Sitzung.
2. Sitzungsstart: nur diese Datei + eine Vorlage lesen, nicht den ganzen Lehrplan.
3. Quellen-Cache: Kurslektionen per Skript (curl + Text extrahieren) nach `docs/quellen/<kurs>-<unit>-<lektion>.txt`
   holen, ohne Ausgabe in den Verlauf. Danach nur mit grep die passenden Absaetze lesen. Nur zum eigenen
   Lernen, nie senden oder veroeffentlichen.
4. Nach Quelle buendeln: Lektionen, die dieselbe Kurslektion nutzen, im selben Block bauen
   (z. B. S4TM2 U2 L2 fuer P012-P014).
5. U20: nur noetige Felder, mit Filter und Zeilenlimit. Ergebnis sofort als kurze Faktennotiz festhalten.
6. Faktennotiz je Lektion (`docs/quellen/notiz-<nr>.md`): nummerierte Fakten mit Quelle. Lektion nur aus
   diesen Fakten schreiben; Gegenpruefung = jede Aussage einem Fakt zuordnen (kein erneutes Abrufen).
7. Lektion in einem Schreibvorgang, nicht neu einlesen; nur cards:check. 10-14 Karten statt 20.
8. Rueckmeldung an Alireza kurz: Stand + "Nicht aufgenommen".

## 4. Voraussetzungen

| Was | Stand 03.12. |
|---|---|
| learning.sap.com Kurse | ohne Anmeldung lesbar (geprueft) |
| SAP-Hilfe (sap-docs) | erreichbar |
| U20 510 (ARC-1) | erreichbar (vormittags Timeout) |
| Enhancement Guide | `OneDrive - abat AG\Dokumente\workspace\TM\Schulungen\Entwicklung\TM9xEnhancementGuide_2017.pdf` |

## 5. Alte Dateien

- "P01 Auftrag bis Frachtabrechnung" -> wird P004 mit Text.
- "TM Auftrag bis Abrechnung (Order-based)" -> Inhalt fliesst in P004/P023.
- T01 "BOPF lesen", T02 "BOPF aendern und sichern" -> spaeter T014-T021 mit Text.
