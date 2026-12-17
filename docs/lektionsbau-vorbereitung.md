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

Stand 10.12.2026 (Sitzung 13): P035 Selektionsprofil (`fachkarten-p035-selektionsprofil.md`, 14 Karten) und P036 Planungsprofil
(`fachkarten-p036-planungsprofil.md`, 14) gebaut, Notizen `notiz-p035.md`, `notiz-p036.md`, cards:check ok. Neu im Cache: `s4tm2-u4-l2.txt`
(Slug selection-and-planning-profiles), `hilfe-0313.txt` (Selection Profile), `hilfe-6fda.txt` (Additional Selection Attributes),
`hilfe-6605.txt` (Planning Profile). U20 war die ganze Sitzung nicht erreichbar (Connect-Timeout, auch curl) -> P035/P036 ohne U20-Beleg,
T032/T033 NICHT gebaut. Widersprueche Kurs vs. Hilfe 2025: Terminierung VSS_DEF vs. VSS_EMBED, Ladeplanung ALC_DEF vs. ALP_DEF (beide
genannt, in U20 Process-Controller-Strategien pruefen); Planungssperre "nicht angezeigt" (Kurs) vs. "angezeigt" (Hilfe) -> neutral formuliert.
Kurstabelle Carrier Selection: Kosten*Prioritaet Carrier 1 "2000" ist Rechenfehler (20000), korrigiert.
Nachtrag Sitzung 13 (U20 wieder da): Strategien in `/SCTM/STRATHDT` geklaert (VSS_DEF Optimizer Server, VSS_EMBED Embedded, ALC_DEF Load
Consolidation, ALP_DEF Load Planning), P036 ergaenzt (14 Karten). T032 Customizing-Tabellen technisch lesen (`fachkarten-t032-customizing-tabellen-lesen.md`,
13 Karten) und T033 CDS-Views auf TM-Daten (`fachkarten-t033-cds-views-tm.md`, 12) gebaut, Notizen `notiz-t032.md`, `notiz-t033.md`, cards:check ok.
U20-Spalten: DD02L CONTFLAG/CLIDEP/TABCLASS; DD08L CHECKTABLE/FRKART; DD26S VIEWNAME/TABNAME; TVDIR TABNAME/AREA/TYPE; VCLSTRUC VCLNAME/OBJECT/OBJPOS/PREDOBJECT;
CUS_ACTOBJ ACT_ID/OBJECTNAME/OBJECTTYPE/TCODE; /SCTM/STRATHDT STRATEGY/SERVICE/LANGU/DESCR; /SCTM/STRATM STRATEGY/SEQUENCE/METHOD. Auslieferungsklassen aus
sap-docs ABENDDIC_DATABASE_TABLES_DELIVERY. CDS: I_TransportationOrder (nicht freigegeben) vs. I_TransportationOrder_2 (C0/C1 freigegeben, auf R_TransportationOrder);
API-Status per SAPRead type API_STATE.
Nachtrag 2 Sitzung 13: P037 Transportation Cockpit (`fachkarten-p037-transportation-cockpit.md`, 13 Karten, Notiz `notiz-p037.md`, cards:check ok).
Neu im Cache: `s4tm2-u4-l3.txt`. S4TM2-Slugs (aus Kursseite): interactive-transportation-planning, performing-interactive-planning,
plan-with-the-vsr-optimizer, practice-freight-order-scheduling, automatic-transportation-planning, carrier-selection, load-planning u. a.;
Zuordnung zu U5 L1/L2 in der jeweiligen Seite pruefen. Auftrag Alireza: weiter bis P040 und T040.
Naechste Sitzung: P038 (S48600 U6 L3, S4TM2 U5 L1), P039 (S4TM2 U5 L1), P040 (S4TM2 U5 L2), T034 Helper-Klassen (EG 4.6, U20);
danach neue Sitzung: T035 Wiederholung Stufe 1, T036-T040 (EG 3.3.10, 3.3.7, 3.3.9, 3.4.4, U20).

Stand 10.12.2026 (Sitzung 14): P038 Interaktiv planen 1 (`fachkarten-p038-interaktiv-planen-1.md`, 14 Karten), P039 Interaktiv planen 2
(`fachkarten-p039-interaktiv-planen-2.md`, 14), P040 Freight Orders terminieren (`fachkarten-p040-freight-orders-terminieren.md`, 14), T034 TM-Helper-Klassen
(`fachkarten-t034-tm-helper-klassen.md`, 12) gebaut, Notizen `notiz-p038.md` bis `notiz-p040.md`, `notiz-t034.md`, alle cards:check ok. Aufteilung: P038 = manuelle
Planung, Strategien, Drag and Drop, Kommandozeile, Conversational Planning; P039 = Karte, Gantt, Fahrer; P040 = Terminierung.
Neu im Cache: `s48600-u6-l3.txt` (Slug planning-interactively_f95c171e-e105-4ec0-90b7-cfce1959ffc8), `s4tm2-u5-l1.txt` (performing-interactive-planning),
`s4tm2-u5-l2.txt` (practice-freight-order-scheduling); U6-Slug: automatic planning = planning-automatically-using-the-optimizer-and-proposal_b03b50f8-...;
S4TM2 U6 = plan-with-the-vsr-optimizer, plan-via-hubs; U7 = carrier-selection, load-planning, short-cut-process. Hilfe: `hilfe-754a.txt` (Manual Planning),
`hilfe-daae.txt` (Command Line), `hilfe-8c7b.txt` (Drivers in Planning), `hilfe-6ce8.txt` (Gantt), `hilfe-4d70.txt` (Scheduling of FOs), `hilfe-1998.txt` (Scheduling),
`hilfe-383e.txt` (Scheduling Constraints, noch ungenutzt).
U20: /SCTM/STRATM VSRI_DEF/SCH/1STEP (VSRI_PRE, VSRI, VSRI_POST; +VSRI_SCHED bzw. +VSRI_TSPS); /SCMTMS/C_TORTY REQ_DRV_CNT, DRV_ASSGN_TYPE, DRV_SETTINGS_CHGEABLE;
TPARAT /SCMTMS/SCH_FORCE; TB003T TM0001 "Driver" (S4TM2 nennt "TM Labor Resource", in U20 nicht vorhanden); SEOCLASSTX 46 x /SCMTMS/CL_TOR_HELPER*;
EG-Fehler 4.6.2: "GET_SATGES" -> in U20 `/SCMTMS/CL_TOR_HELPER_STAGE=>GET_STAGE`. Syntaxpruefung per SAPRead SYNTAX objectType PROG name RSPARAM mit eigener Quelle
(nichts gespeichert). Widerspruch Kurs: VSS_DEF "Standard" vs. VSS_EMBED "Default" -> Lektion folgt Hilfe 2025 (VSS_EMBED Default).
Naechste Sitzung: T035 Wiederholung Stufe 1 (nur aus Karten T001-T034, Format wie Szenario-Training ohne neue Fakten), T036-T040 laut Lehrplan
(EG 3.3.10, 3.3.7, 3.3.9, 3.4.4, U20). Danach Ziel P040/T040 erreicht.

Stand 10.12.2026 (Sitzung 15): T035 Wiederholung Stufe 1 (`fachkarten-t035-wiederholung-stufe-1.md`, 5 Entwickleranfragen, 12 Karten, nur aus Karten
T014-T034), T036 Determinations Arten (`fachkarten-t036-determinations-arten.md`, 13), T037 Determinations Zeitpunkte und Ausloeser
(`fachkarten-t037-determinations-zeitpunkte.md`, 13), T038 Action-Validations (`fachkarten-t038-action-validations.md`, 13) gebaut, Notizen `notiz-t035.md`
bis `notiz-t038.md` (Fakten T036/T037 gemeinsam in notiz-t036), alle cards:check ok. EG-Fehler 3.3.10: "four supported determination patterns", aufgezaehlt A-E.
U20: TOR BO_KEY 80E0ED0A0C021DEE8CE07DB4266D17C4; /BOBF/DET_LIST (DET_NAME, DET_KEY, DET_CAT, DET_PATTERN leer bei TOR, DET_CLASS); /BOBF/DET_CONF (DET_KEY, EXEC_TIME);
/BOBF/DET_NET (DET_KEY_FROM/TO); /BOBF/IF_CONF_C SC_DETPATTERN_* (Z. 122-132), SC_DETCAT_*, SC_TIME_* (Z. 251-268), SC_VAL_CAT_*/SC_VAL_IMPACT_* (Z. 269-274:
impact 0 messages, 1 prevent save, 2 set status); /BOBF/VAL_LIST (VAL_KEY, VAL_NAME, VAL_CAT, VAL_IMPACT, VAL_CLASS); /BOBF/VAL_CONF (VAL_KEY, ACT_KEY);
/BOBF/VAL_NET; Interface /BOBF/IF_FRW_VALIDATION (kein io_modify; Doku zu et_failed_key je Validierungsart). Trigger/Request Nodes: Ablagetabelle in U20 nicht gefunden.
Naechste Sitzung: T039 Konsistenz-Validations (EG 3.3.9, eg.txt Z. 2211-2298 schon gelesen: Request Nodes, Impact 3 Optionen, "Validations immer nach Determinations";
U20: TOR-Validations VAL_CAT 2 mit VAL_IMPACT), T040 Status- und Action-Management (EG 3.4.4, eg.txt Z. 3189-3805). Danach Ziel T040 erreicht.

Stand 10.12.2026 (Sitzung 16): T039 Konsistenz-Validations (`fachkarten-t039-konsistenz-validations.md`, 13 Karten) und T040 Status- und Action-Management
(`fachkarten-t040-status-action-management.md`, 13) gebaut, Notizen `notiz-t039.md`, `notiz-t040.md`, cards:check ok. Ziel P040/T040 erreicht.
U20: TOR hat 34 Validations VAL_CAT 2, VAL_IMPACT bei allen leer (andere BOs z. B. 1); Domaenen /BOBF/CONF_VALIDATION_IMPACT (0/1/2), /BOBF/OBM_GROUP_CAT
(1 Consistency, 2 Deactivation, 3 Check); /BOBF/OBM_GROUP (GROUP_NAME, GROUP_CAT, NODE_KEY, STATUS_VARIABLE, ACT_KEY, CHECK_IMMEDIATE): TOR-Gruppe TOR_VALIDATION
(Key 80E0ED0A0DD11DDF8DBA1298136502F9, ohne Knoten/Action/Statusvariable); /BOBF/OBM_GROUPC (GROUP_KEY, CONTENT_KEY, CONTENT_CAT V), darin u. a. ZENH_V_DEL_STOP
aus ZENH_TOR; Trigger-Knoten von Validations nur als Strukturen (/BOBF/S_CONF_VAL_TRIGGER). SAM: /BOBF/STA_SCHEMA (TOR: DEFAULT), /BOBF/STA_VAR (TOR leer),
/BSAM/VC_STM in VCLDIR (ADT-Suche findet es nicht), Domaene /SCMTMS/CONSISTENCY_STATUS 01/02/03. Hinweis 2145188 per sap-notes nicht lesbar.
EG-Fehler 3.4.4: Request Node Item "Update/Check" in Tabelle, Text sagt "Create or Check".
Naechster Block laut Lehrplan (sap-tm-lehrplan.md) ab P041/T041.

Stand 10.12.2026 (Sitzung 17): P041 VSR-Optimierer Prinzip (`fachkarten-p041-vsr-optimierer-prinzip.md`, 14 Karten), P042 VSR Einstellungen und Hintergrund
(`fachkarten-p042-vsr-einstellungen-hintergrund.md`, 14), P043 Planung ueber Hubs (`fachkarten-p043-planung-ueber-hubs.md`, 11), P044 Ladeplanung
(`fachkarten-p044-ladeplanung.md`, 13) gebaut, Notizen `notiz-p041.md` bis `notiz-p044.md`, alle cards:check ok, ohne U20-Beleg. U20 die ganze Sitzung nicht
erreichbar (Connect-Timeout) -> T041/T042 nicht gebaut. Offen fuer U20: /SCMTMS/PLN_OPT, /SCMTMS/PLN_EXP_DELETE (TADIR), TPARAT /SCMTMS/EXP, /SCTM/STRATM VSR_DEF/VSR_1STEP
(U20 kennt laut Sitzung 14 VSRI_DEF), Bedingungsarten /SCMTMS/TOR_TIMEWIND, /SCMTMS/FU_PNLT_COST.
Neu im Cache: `s4tm2-u6-l1.txt` (plan-with-the-vsr-optimizer), `s4tm2-u6-l2.txt` (plan-via-hubs), `s48600-u6-l4.txt` (Slug planning-automatically-using-the-optimizer-and-proposal_b03b50f8-bd25-4dc9-af26-e5911207c6e7),
`s48600-u6-l5.txt` (planning-loads_e752a3f5-f4a9-4957-9f4d-e6e550c15409), `s4tm2-u7-l2.txt` (load-planning). Hilfe: `hilfe-4a5a.txt` (VSR Optimization), `hilfe-8cbf.txt`
(Transportation Proposals), `hilfe-c5e1.txt` (Constraints for VSR), `hilfe-4918.txt` (Incremental Planning), `hilfe-89d8.txt` (Explanation Tool), `hilfe-c951.txt` (Planning Run),
`hilfe-cb86.txt` (Constraints and Costs Settings), `hilfe-9b18.txt` (Default Routes in VSR), `hilfe-6a16.txt`, `hilfe-e6e5.txt` (Transshipment Location, Beispiele).
Weitere S48600-U6-Slugs: creating-freight-bookings_cfd405ea-a065-45e5-8a66-ec08d0c8104d (L6), selecting-carriers-and-tendering_d66f6116-ed5d-491f-b91b-e958fdedf2a5 (L7),
creating-service-orders_b97ef7ee-d3dc-4730-a711-06fe7ca15528 (L8). S4TM2 U7: carrier-selection, short-cut-process. Hilfe-Suche: `http.svc/elasticsearch` mit
product=SAP_S4HANA_ON-PREMISE, version=2025.002, dann `python -I docs/quellen/hilfe.py <loio> <out>`.
Naechste Sitzung: P045 Freight Booking, P046 Carrier Selection, P047 Tendering (beide S48600 U6 L7 + S4TM2 U7 L1), P048 Service Orders, P049 Short-Cut;
T041/T042 wenn U20 erreichbar (zuerst SAPRead SYSTEM pruefen).

Stand 10.12.2026 (Sitzung 18): P045 Freight Booking (`fachkarten-p045-freight-booking.md`, 13 Karten), P046 Carrier Selection
(`fachkarten-p046-carrier-selection.md`, 13), P047 Tendering (`fachkarten-p047-tendering.md`, 13), P048 Service Orders (`fachkarten-p048-service-orders.md`, 12),
P049 Short-Cut-Prozess (`fachkarten-p049-short-cut-prozess.md`, 10) gebaut, Notizen `notiz-p045.md` bis `notiz-p049.md`, alle cards:check ok, ohne U20-Beleg.
U20 wieder nicht erreichbar (Connect-Timeout) -> T041/T042 weiter offen, offene U20-Punkte aus Sitzung 17 unveraendert, dazu: Reports /SCMTMS/TSPS_OPT_BGD,
/SCMTMS/TEND_CONT_PROCESS, /SCMTMS/TOR_TENDERING_BATCH, Strategien TSPS_DEF, VSR_1STEP, Methode VSR_TSPS (TADIR bzw. /SCTM/STRATM).
Neu im Cache: `s48600-u6-l6.txt`, `s48600-u6-l7.txt`, `s48600-u6-l8.txt`, `s4tm2-u7-l1.txt` (carrier-selection), `s4tm2-u7-l3.txt` (short-cut-process, Kurstext
nur 3 Absaetze). Hilfe: `hilfe-bb8a.txt` (Freight Booking), `hilfe-910f.txt` (FCL Freight Bookings), `hilfe-e935.txt` (Carrier Selection), `hilfe-2dc3.txt`
(Selection of Carriers), `hilfe-1bb8.txt` (Tendering, Hintergrund), `hilfe-c336.txt` (Tendering, Prozess), `hilfe-4301.txt` (Tendering Profile),
`hilfe-8971.txt` (Creating Service Orders), `hilfe-f26b.txt` (Creation and Editing of Service Orders), `hilfe-5a67.txt` (Freight Unit Building Rule),
`hilfe-d5e2.txt` (Direct Creation of Freight Orders). Lehre: Strategie-/Szenario-Listen der Kurse stehen oft nur in Bildern -> Hilfe nehmen.
Naechste Sitzung: P050 Szenario-Training 3 (aus P033-P049, Format P021/P032), dann T041-T050 (EG 3.4.3, 3.4.5, 3.3.1-3.3.8), nur wenn U20 erreichbar
(zuerst SAPRead SYSTEM); ohne U20 nur P050 bauen.

Stand 10.12.2026 (Sitzung 19): P050 Szenario-Training 3 (`fachkarten-p050-szenario-training-3.md`, 5 Szenarien, 2 Quiz, 12 Karten) gebaut,
Zuordnung in `notiz-p050.md`, cards:check ok. Prozess-Spur damit bis P050 fertig. U20 wieder nicht erreichbar (Connect-Timeout
sap-u20.abatgroup.de:44300) -> T041-T050 weiter offen, offene U20-Punkte aus Sitzung 17/18 unveraendert.
Naechste Sitzung: zuerst SAPRead SYSTEM; nur wenn erreichbar T041 (EG 3.4.3), T042 (EG 3.4.5), T043-T045 (EG 3.3.1-3.3.4), offene U20-Punkte.
Ist U20 weiter weg: P051 ff. laut Lehrplan bauen (eigene Entscheidung von Alireza).

Stand 10.12.2026 (Sitzung 20): U20 510 wieder erreichbar. T041 Performance mit BOPF (`fachkarten-t041-performance-mit-bopf.md`, 13 Karten),
T042 Aenderungsbelege (`fachkarten-t042-aenderungsbelege.md`, 12), T043 Enhancement Workbench im Ueberblick (`fachkarten-t043-enhancement-workbench-ueberblick.md`, 12),
T044 Enhancement Object anlegen (`fachkarten-t044-enhancement-object-anlegen.md`, 12), T045 Feld-Erweiterung persistent (`fachkarten-t045-feld-erweiterung-persistent.md`, 12)
gebaut, Notizen `notiz-t041.md` bis `notiz-t045.md`, alle cards:check ok, mit U20-Beleg. Lehre: EG-Transaktion SCDO_NEW heisst in U20 SCDO; BO->CDO-Zuordnung
in `/BOFU/I_OBM_CDO`; Knoten-DDIC in `/BOBF/OBM_NODE` (DATA_DATA_TYPE, DATA_TYPE, DATABASE_TABLE, EXT_INCL_NAME, EXT_INCL_NAME_T, EXTENDIBLE); Enhancement Objects in
`/BOBF/OBM_BO` (SUPER_BO_NAME); Appends per DD02L TABCLASS APPEND + SQLTAB.
Offene U20-Punkte aus Sitzung 17/18 geprueft: TADIR vorhanden: Programm /SCMTMS/PLN_OPT "Planungslauf" (dazu gleichnamiger BAdI-Spot und IMG-Knoten),
/SCMTMS/PLN_EXP_DELETE "Erklaerungsdaten loeschen", /SCMTMS/TSPS_OPT_BGD "Spediteurauswahl", /SCMTMS/TEND_CONT_PROCESS "Frachtangebote und ueberfaellige
Frachtanfragen verarbeiten", /SCMTMS/TOR_TENDERING_BATCH "Hintergrundverarbeitung fuer Ausschreibung"; TPARA /SCMTMS/EXP vorhanden. /SCTM/STRATM (510):
VSR_DEF = VSR_PRE 10, VSR_PRE_DG 20, VSR_OPT 30, VSR_POST 40, VSR_DG_CHK 50; VSR_1STEP = VSR_PRE 10, VSR_OPT 20, VSR_POST 30, VSR_TSPS 40; VSRI_DEF = VSRI_PRE, VSRI, VSRI_POST;
TSPS_DEF = TSPS_PRE, _CARR, _INC, _CM, _FILT1, _TAL, _FILT2, _EXEC, _POST (10-90). Weiter offen: Bedingungsarten /SCMTMS/TOR_TIMEWIND, /SCMTMS/FU_PNLT_COST
(Tabelle der Bedingungsarten nicht gefunden). P041-P049 noch nicht mit diesen Befunden nachgetragen.
Naechste Sitzung: zuerst SAPRead SYSTEM; T046 transient (EG 3.3.4; TOR ROOT hat keinen transienten Include -> anderen Knoten/BO in /BOBF/OBM_NODE suchen),
T047 Unterknoten (3.3.5), T048 Action (3.3.6), T049 Action-Validation (3.3.7), T050 Pre/Post-Action (3.3.8).

Stand 10.12.2026 (Sitzung 21): U20 510 erreichbar. T046 Feld-Erweiterung transient (`fachkarten-t046-feld-erweiterung-transient.md`, 12 Karten),
T047 Eigener Unterknoten (`fachkarten-t047-eigener-unterknoten.md`, 12), T048 Eigene Action (`fachkarten-t048-eigene-action.md`, 12),
T049 Eigene Action-Validation (`fachkarten-t049-eigene-action-validation.md`, 11), T050 Pre-/Post-Action (`fachkarten-t050-pre-post-action.md`, 12) gebaut,
Notizen `notiz-t046.md` bis `notiz-t050.md`, alle cards:check ok, mit U20-Beleg. Lehre: einziger /SCMTMS/-Knoten mit transientem Include ist TRQ ROOT
(`/SCMTMS/INCL_EEW_TRQ_ROOT_TR`); Enhancement-Object-Knoten unter NAME = Enhancement Object in /BOBF/OBM_NODE (Beispiel YENH_TOR Z_KEK_TEST), Assoziationen
in /BOBF/OBM_ASSOC; Actions /BOBF/ACT_LIST (ACT_CAT 0 fachlich, C Pre, D Post, BASE_ACTION_KEY; ACT_CARDINALITY 0/1/2), Validierungen /BOBF/VAL_LIST
(VAL_CAT 1 Action Check, 2 Consistency Check), Zuordnung Validation->Action /BOBF/VAL_CONF; Vererbung/Interfaces per SEOMETAREL (RELTYPE 1/2).
Offen: SAP-Pre/Post-Enhancements an Actions mit leerem EXTENDIBLE (PROCESS_DELIVERY_UPDATE, SEND_LOADING_APPOINTMENT) und ZAOS-Validation an nicht
erweiterbarer eigener Action - Bedeutung von EXTENDIBLE nicht geklaert.
Naechste Sitzung: zuerst SAPRead SYSTEM; T051 Konsistenz-Validation (EG 3.3.9), T052 Determination (3.3.10), T053 Query (3.3.11), T054 eigenes BO (3.3.12), T055 BAdIs finden (4.1.1, U20).
Stand 10.12.2026 (Sitzung 22): U20 510 erreichbar. P051 Lieferungen aus TM (`fachkarten-p051-lieferungen-aus-tm.md`, 12 Karten), P052 Lagerintegration
(`fachkarten-p052-lagerintegration.md`, 12), P053 Transportation Units und Service Orders (`fachkarten-p053-transportation-units.md`, 12), P054 ASR
(`fachkarten-p054-advanced-shipping-receiving.md`, 14), P055 Be- und Entladen (`fachkarten-p055-be-und-entladen.md`, 12) gebaut, Notizen `notiz-p051.md`
bis `notiz-p055.md`, alle cards:check ok. Neu im Cache: `s48600-u7-l1..l3.txt`, `s4tm2-u8-l1..l3.txt`, `hilfe-65c4.txt` (ASR, 2025.002).
Slugs: S48600 U7 L2 `integrating-into-warehouse-processes_a60ea8b3-...`, L3 `loading-and-unloading-freight-orders_d4908f80-...`, weitere U7: `generating-document-outputs-...
_fd852164-b49c-4f7d-8244-0318eddff703`, `planning-loads_e752a3f5-f4a9-4957-9f4d-e6e550c15409`; S4TM2 ohne UUID (u. a. `load-planning`, `output-management`,
`track-trace`, `discrepancy-management`, `transportation-execution`). Hinweis: cards:check erlaubt `stufe` nur 1-3 (P-Stufe 4 -> stufe: 3).
U20: /SCMTMS/C_TORTY Felder CAT (TU, SO ...), TU_CAT (T/R/C/P/O Sendung), DLV_PROFILE, EWM_INT_PROFILE, ASR_SETTING (1 = aktiv), GOODS_ISSUE_EVENT/GOODS_RECEIPT_EVENT;
Ortstypen 1003 Versandstelle, 1200 Ladestelle (/SAPAPO/TM_LOCTYPE); Transaktion /SCMTMS/DLV_BATCH.
Offen: Kursabweichung Ausloeser LoadingAppointmentRequest (S48600: Load Plan Finalized, S4TM2: Cargo Ready for Loading) - in P052 beide je Szenario genannt;
TU_CAT O "Sendung" (Typ CONS) vs. Consignment Order nicht belegt.
Naechste Sitzung: T051-T055 wie oben, danach P056-P060.
Stand 10.12.2026 (Sitzung 23): U20 510 erreichbar. T051 Konsistenz-Validation (`fachkarten-t051-konsistenz-validation.md`, 12 Karten), T052 Determination
(`fachkarten-t052-determination.md`, 13), T053 Query (`fachkarten-t053-query.md`, 13), T054 Eigenes BO (`fachkarten-t054-eigenes-business-object.md`, 13),
T055 BAdIs finden (`fachkarten-t055-badis-finden.md`, 12) gebaut, Notizen `notiz-t051.md` bis `notiz-t055.md`, alle cards:check ok, mit U20-Beleg.
Quelle nur `eg.txt` (3.3.9 Z. 2211, 3.3.10 Z. 2299, 3.3.11 Z. 2507, 3.3.12 Z. 2678, 4.1 Z. 4096, 4.1.2 Z. 4117, 4.2 Z. 4179).
U20-Lehre: Validation-Impact /BOBF/VAL_LIST-VAL_IMPACT (0 Messages, 1 Sichern verhindern, 2 Konsistenzstatus); Determinations /BOBF/DET_LIST (DET_CAT P/T/A/C),
Zeitpunkte /BOBF/DET_CONF-EXEC_TIME, Werte als Konstanten SC_TIME_* in /BOBF/IF_CONF_C (F After Modify, H Before Save, L Before Save Numbers, A After Loading,
B Before Retrieve), Sequenz /BOBF/DET_NET; Queries /BOBF/OBM_QUERY (QUERY_CAT M Modeled, I Implemented); BOs /BOBF/OBM_OBJ (EXTENSION X = Enhancement Object;
eigenes Kunden-BO ZWAREHOUSE_ORDER), Transaktionen /BOBF/CUST_UI, /BOBF/CONF_UI, /BOBF/TEST_UI; BAdIs BADI_MAIN, BADI_SPOT (/SCMTMS/TEND 11 BAdIs), BADI_IMPL.
Hinweis: Bash-Heredoc mit langen deutschen Texten brach einmal ab (Quote-Fehler) - Lektionen mit dem Write-Werkzeug anlegen.
Offen: DB-Tabelle der Request Nodes/Trigger von Validations/Determinations nicht gefunden (nur Strukturen /BOBF/S_CONF_VAL_TRIGGER); IMG-Pfad der BAdIs nicht in U20 geprueft.
Naechste Sitzung: P056-P060 (Lehrplan per grep), danach T056 BAdI implementieren (EG 4.1.2), T057-T059 Conditions (EG 4.3).
Stand 10.12.2026 (Sitzung 24): U20 510 erreichbar. P056 Output Management (`fachkarten-p056-output-management.md`, 12 Karten), P057 Track & Trace
(`fachkarten-p057-track-and-trace.md`, 12), P058 Discrepancy Management (`fachkarten-p058-discrepancy-management.md`, 12), P059 Ausfuehrung ueberwachen
(`fachkarten-p059-ausfuehrung-ueberwachen.md`, 12), P060 Szenario-Training 4 (`fachkarten-p060-szenario-training-4.md`, 12) gebaut, Notizen `notiz-p056.md`
bis `notiz-p060.md`, alle cards:check ok. Neu im Cache: `s48600-u7-l4.txt`, `s48600-u7-l5.txt` (Slug `monitoring-the-execution-of-the-freight-documents_dc3c1a53-b3d0-4cfa-aa57-5cc76ee06c74`),
`s4tm2-u8-l4.txt` (output-management), `s4tm2-u8-l5.txt` (track-trace), `s4tm2-u8-l6.txt` (discrepancy-management). Alle S48600-Slugs: Kursseite laden, grep `[a-z0-9-]*_[0-9a-f]{8}-`.
U20: PPF-Aktionsprofile PPFTCONDE (Applikation /SCMTMS/TRANSPORTATION, z. B. /SCMTMS/TOR, /SCMTMS/TOR_PRINT_ROAD), Aktionsdefinitionen PPFTTTCU (DSPTCHTIME 1 Selektionsreport,
3 sofort, 4 beim Sichern); /SCMTMS/C_TORTY: PPF_PROFILE, PPF_PROFILE_ADD, TRACK_EXEC_REL (1/2/3), AOTYPE (YR01 YTMOS_TO); Diskrepanzarten /SCMTMS/C_DSCTY (ASSOC_EVENT,
NO_BLOCK, Toleranzen, DSC_SUBCAT 01-10, 51, 52).
Offen: Tabelle der Diskrepanzprofil-Zuordnung am FO-Typ nicht gefunden; Wirkung der Diskrepanz-Toleranzen nicht belegt; Bedeutung PPF_PROFILE_ADD/PPF_PROFILE_AUTO
und ENABLE_OUTPUT_CONTROL nicht belegt.
Naechste Sitzung: T056 BAdI implementieren (EG 4.1.2), T057-T059 Conditions (EG 4.3).
Stand 10.12.2026 (Sitzung 25): U20 510 erreichbar. T056 BAdI implementieren (`fachkarten-t056-badi-implementieren.md`, 12 Karten), T057 Conditions Customizing
(`fachkarten-t057-conditions-customizing.md`, 12), T058 Data Access Definitions (`fachkarten-t058-data-access-definitions.md`, 12), T059 Condition Types und
Conditions (`fachkarten-t059-condition-types-und-conditions.md`, 12) gebaut, Notizen `notiz-t056.md` bis `notiz-t059.md`, alle cards:check ok. Quelle `eg.txt`
(4.1.2 Z. 4117, 4.3 Z. 5061, 4.3.2 Z. 5125, 4.3.3 Z. 5441, 4.3.4 Z. 5482, 4.3.5 Z. 5512, 4.3.6 Z. 5602, 4.3.7 Z. 5665).
U20: Testimplementierung ZSCM_IMPL_TEND_SEND_EMAILS (ENHO, $TMP), Klasse ZCL_SCM_TEND_SEND_EMAILS (Interfaces IF_BADI_INTERFACE, /SCMTMS/IF_EX_TEND_SEND_MAILS,
/SCMTMS/IF_COMMON_BADI mit SET_BADI_WORK_MODE, Konstanten S/M/C); Conditions-Tabellen (Paket /SCMTMS/CONDITION): /SCMTMS/C_CONDTY, C_CONDTT, C_CN_DAL (Typ-DAD),
C_DAD (Felder je Weg: BO_* / DC_PROF,DC_STEP,DC_FIELDNAME / CLASS_NAME), D_CONDDE (Kopf), D_CNDDO (Eingaben mit DAD); Data-Crawler-Profile /SCMTMS/D_DCPRF;
Interface /SCMTMS/IF_COND_DETERM_CLASS~EXTRACT_DATA_MASS. EG 4.3.1 nennt DAD /SCMTMS/TRQ, in U20 und EG 4.3.4 /SCMTMS/TRQ_TYPE.
Offen: Laufzeitwirkung der BAdI-Work-Modes S/M/C; Bedeutung DEF_DAD/DEF_DEC_TAB_POS/SIMPLIFIED_UI_RELEVANCE in C_CN_DAL; D_CNDDO-Eintraege ohne DAD; Tabelle der
Data-Crawler-Path-Steps.
Naechste Sitzung: T060 Conditions simulieren und im Code aufrufen (EG 4.3.6-7), T061 BRFplus in TM (S4TM6), T062 PPF Grundlagen (S4TM6).
Stand 11.12.2026 (Sitzung 26): U20 510 NICHT erreichbar (Connect Timeout); U20-Fakten nur aus frueheren Notizen. T060 Conditions simulieren und aufrufen
(`fachkarten-t060-conditions-simulieren-und-aufrufen.md`, 14 Karten), T061 BRFplus in TM (`fachkarten-t061-brfplus-in-tm.md`, 14), T062 PPF Grundlagen
(`fachkarten-t062-ppf-grundlagen.md`, 13), T063 PPF Action Profile und Bedingungen (`fachkarten-t063-ppf-action-profile-und-bedingungen.md`, 13) gebaut,
Notizen `notiz-t060.md` bis `notiz-t063.md`, alle cards:check ok. Quellen: `eg.txt` (4.3.6 Z. 5602, 4.3.7 Z. 5665, 7 Z. 12120, 7.4.1 Z. 13115, 7.4.2 Z. 13228,
7.4.3 Z. 13441, 7.4.4 Z. 13528, 7.4.5 Z. 13581); SAP-Hilfe NW 7.5 BRFplus "Typical Workflow" (89640a7d...), "Function" (67645f68...); SAP-Hilfe S/4 2025.002
"Condition" (7915b729...), "Definition of Conditions" (990c43f7...). S4TM6 weiter nicht oeffentlich.
Offen (U20 pruefen, wenn erreichbar): Signatur PROC_CONDITIONS inkl. IV_DO_NOT_RETURN_NO_HITS und Aufbau /SCMTMS/T_BOID_COND_RESULT; Schreibweise
DETERMINE_PRINTER_BY_ABAP in /BOFU/CL_PPF_SERV_FOR_BO (EG schreibt einmal DETETMINE); BAdIs EVAL_SCHEDCOND_PPF/EVAL_STARTCOND_PPF/EXEC_METHODCALL_PPF; Name der
BRFplus-Application der TM-Conditions.
Naechste Sitzung: zuerst SAPRead SYSTEM; T064 Output Management Adapter (EG 7.4.4), T065 Process Controller Aufbau (EG 4.2.1), T066 Strategie einrichten (4.2.2), T067 neuer Prozess/Methodenparameter (4.2.3-4), wenn Kontext reicht T068 Change Controller (4.4.1-4).
Stand 11.12.2026 (Sitzung 27): U20 510 wieder NICHT erreichbar (Connect Timeout); offene U20-Punkte aus Sitzung 26 weiter offen. T064 Output Management Adapter
(`fachkarten-t064-output-management-adapter.md`, 13 Karten), T065 Process Controller Aufbau (`fachkarten-t065-process-controller-aufbau.md`, 13), T066 Strategie
einrichten (`fachkarten-t066-process-controller-strategie-einrichten.md`, 12), T067 neuer Prozess und Methodenparameter (`fachkarten-t067-process-controller-neuer-prozess.md`, 14),
T068 Change Controller Konzept und Laufzeit (`fachkarten-t068-change-controller.md`, 15) gebaut, Notizen `notiz-t064.md` bis `notiz-t068.md`, alle cards:check ok.
Quelle nur `eg.txt` (7.3.4 Z. 12598, 7.4.4 Z. 13528, 4.2 Z. 4179, 4.2.2 Z. 4259, 4.2.3 Z. 4410, 4.2.4 Z. 4972, 4.4 Z. 5745, 4.4.2 Z. 5817, 4.4.3 Z. 5912, 4.4.4 Z. 6144).
Geklaert aus EG: DETERMINE_PRINTER_BY_ABAP im Code 7.3.4 richtig geschrieben; PPF_PROFILE_AUTO/PPF_PROFILE_ADD am TRQ-Typ laut GET_PROFILES-Beispielcode (AUTO = Profil
per Adapter-Customizing, sonst PPF_PROFILE bzw. PPF_PROFILE_ADD, wenn gueltig fuer den Output Agent).
Offen (U20): wie Sitzung 26; dazu Feldnamen Save Strategy / Change-Controller-Einstellungen in /SCMTMS/C_TORTY, Aufbau /SCMTMS/S_TOR_CCCHG (CC_CHG_TR), Parameter von
CALCULATE_CHARGES (nur Bild). EG-Widerspruch 4.4.3: Text nennt ZENH_CHAC3, Tabelle ZENH_CHAC4 - nicht verwendet.
Naechste Sitzung: zuerst SAPRead SYSTEM; T069 Change Controller erweitern und Trigger (EG 4.4.5 Z. 6211, 4.4.6 Z. 6289), T070 Wiederholung Stufe 2,
T071 Implizite Erweiterungen (4.5 Z. 6387), T072 FPM UIBB (5.1.1), T073 FPM Feeder-Klassen (5.1.2) - Lehrplan Z. 293-302.

Stand 11.12.2026 (Sitzung 28): U20 510 erreichbar. Offene U20-Punkte aus Sitzung 26/27 geprueft, keine Abweichung zu T060-T068; Nachtraege in
`notiz-t060.md` (volle Signatur PROC_CONDITIONS inkl. IV_DO_NOT_RETURN_NO_HITS default ABAP_TRUE, IV_RETURN_VALUE_NO_HIT, IT_COND_KEY, IO_CONTEXT),
`notiz-t063.md` (EVAL_SCHEDCOND_PPF/EVAL_STARTCOND_PPF/EXEC_METHODCALL_PPF = klassische BAdIs in SXS_ATTR, filterabhaengig), `notiz-t066.md` (SAVE_STRAT,
CREATE_STRAT in /SCMTMS/S_TORTY), `notiz-t068.md` (DEF_CHACO_STRAT, CHACO_CONDITION, TOL_QUAN_CONDIT, TOL_DATE_CONDIT, DEL_CHACO_STRAT; Aufbau
/SCMTMS/S_TOR_CCCHG). Dazu hat Sitzung 27 nachtraeglich U20-Karten angehaengt (cards:check ok): T060 +2, T063 +1, T064 +2, T066 +1, T068 +2 - keine weiteren Karten dazu anlegen. T069 Change Controller erweitern und Trigger (`fachkarten-t069-change-controller-erweitern-trigger.md`, 13 Karten, cards:check ok),
Notiz `notiz-t069.md`. Quelle `eg.txt` 4.4.5 Z. 6211, 4.4.6 Z. 6289; U20: BAdI /SCMTMS/TOR_CHACO_CHANGES_DET, /SCMTMS/I_TRIG (TOR_APPLY_CHACO_STRATEGY,
/SCMTMS/CL_TRIG_CONTROL_FM), Report /SCMTMS/PROCESS_TRIGGER_BGD.
Offen: BRFplus-Application der TM-Conditions; Parameter CALCULATE_CHARGES; Bedeutung DEL_CHACO_STRAT; Inhalt /SCMTMS/D_TRIGHD.
Naechste Sitzung: T070 Wiederholung Stufe 2 (aus T036-T069, nur Belegtes), T071 Implizite Erweiterungen (EG 4.5 Z. 6387), T072 FPM UIBB (5.1.1),
T073 FPM Feeder-Klassen (5.1.2) - Lehrplan Z. 293-302.
Nachtrag U20-Pruefung (Sitzung 28, eigene Pruefsitzung 11.12.2026): alle 5 offenen Punkte aus Sitzung 26/27 in U20 510 geklaert.
1. PROC_CONDITIONS: Signatur bestaetigt; /SCMTMS/T_BOID_COND_RESULT sortiert, Zeile /SCMTMS/S_BOID_COND_RESULT (BOINSTKEY, COND_ID, COND_KEY, RESULT_SINGLE,
MULTI_DATA_TAB, RESULT_REFERENCE, NO_DATA_OBJ_MAINTAINED). Begruendet offen: Wirkung IV_DO_NOT_RETURN_NO_HITS/IV_RETURN_VALUE_NO_HIT (kein Text, nur Signatur).
2. DETERMINE_PRINTER_BY_ABAP richtig geschrieben, protected, Export ET_DATA PPFSPRINT (`notiz-t064.md`).
3. EVAL_SCHEDCOND_PPF/EVAL_STARTCOND_PPF/EXEC_METHODCALL_PPF: klassische, filterabhaengige, nicht mehrfach nutzbare BAdIs; Methoden EVALUATE_SCHEDULE_CONDITION,
EVALUATE_START_CONDITION, EXECUTE; Filtertypen PPFDFLTCO1/CO2/PPFDFLTVAL; Paket laut TADIR SPPF_DET bzw. SPPF_MEDIA (SXS_ATTR: SPPF_MEDIA_CRM) (`notiz-t063.md`).
4. BRFplus-Application: keine gemeinsame; je Condition eine eigene Application mit Namen der Condition (z. B. DET_FUBR, mit Function DET_FUBR), FDT_ADMN_0000 (`notiz-t061.md`).
5. Felder in /SCMTMS/C_TORTY ueber Include /SCMTMS/CHACO_CUST (nicht /SCMTMS/S_TORTY, in t066/t068 korrigiert): CHACO_CONDITION, DEF_CHACO_STRAT, TOL_QUAN_CONDIT,
TOL_DATE_CONDIT, DEL_CHACO_STRAT, SAVE_STRAT, CREATE_STRAT; /SCMTMS/S_TOR_CCCHG bestaetigt; CALCULATE_CHARGES: Standard in /SCMTMS/CL_CREATE_SAVE_METHODS
(Pool TOR_SAVE, Methode CALCCHARG), Import IO_METHPAR (/SCTM/CL_METH_PARAMETER), IT_REQUEST (/SCTM/TT_REQUEST) (`notiz-t066.md`).
Lektionen geaendert (cards:check ok): T061 (+1 Karte Application-Name), T066 (+1 Karte Parameter, Text ergaenzt), T063 (Paketangabe korrigiert).
Weiter offen: Bedeutung DEL_CHACO_STRAT, Inhalt /SCMTMS/D_TRIGHD; `notiz-t069.md` Fakt 22 auf /SCMTMS/C_TORTY (Include /SCMTMS/CHACO_CUST) korrigiert.

Stand 11.12.2026 (Sitzung 29): U20 510 erreichbar. T070 Wiederholung Stufe 2 (`fachkarten-t070-wiederholung-stufe-2.md`, 5 Erweiterungsanfragen,
12 Karten, nur aus Karten T045-T069), T071 Implizite Erweiterungen (`fachkarten-t071-implizite-erweiterungen.md`, 13), T072 FPM UIBB
(`fachkarten-t072-fpm-uibb.md`, 12), T073 FPM Feeder-Klassen (`fachkarten-t073-fpm-feeder-klassen.md`, 13) gebaut, Notizen `notiz-t070.md` bis
`notiz-t073.md`, alle cards:check ok. Quelle eg.txt 4.5 Z. 6387, 5.1 Z. 6621, 5.1.1 Z. 6631, 5.1.2 Z. 6672. U20: ENHOBJ/ENHHEADER
(ENHTOOLTYPE HOOK_IMPL, CLASENH), ENHO Z4FLOW_IM_ENH_TRQ_ICPY_DET_SCH (Anfang Methode DETERMINE_SCHEDULE_LINE); IF_FPM_GUIBB_FORM Methoden;
/BOFU/CL_FBI_GUIBB_FEEDER, /BOFU/IF_FBI_GUIBB_FEEDER (SEOMETAREL). ENHO Z_KEK_TEST per ADT nicht lesbar (500).
Naechste Sitzung: T074 FPM Wire-Modell (EG 5.1.3 Z. 6738), T075 FBI View, Instanz, Controller (5.2.1-3, ab Z. 6777), T076 FBI Conversion- und
Exit-Klassen (5.2.4-5), T077 Grundregeln UI-Erweiterungen (5.3) - Lehrplan Z. 303-306. Vorlage: T073.

Stand 11.12.2026 (P061-P065): U20 beim Bau nicht erreichbar, danach geprueft (Nachtraege in notiz-p062/p063/p065). P061 Transportkosten Ueberblick (`fachkarten-p061-transportkosten-ueberblick.md`, 14 Karten),
P062 Skalen und Berechnungsbasis 1 (`fachkarten-p062-skalen-berechnungsbasis-1.md`, 14), P063 Skalen und Berechnungsbasis 2 (`fachkarten-p063-skalen-berechnungsbasis-2.md`, 14),
P064 Charge Types (`fachkarten-p064-kostenarten-charge-types.md`, 12), P065 Ratentabellen 1 (`fachkarten-p065-ratentabellen-1.md`, 14) gebaut, Notizen `notiz-p061.md`
bis `notiz-p065.md`, alle cards:check ok. Neu im Cache: `s4tm3-u1-l1.txt`, `s4tm3-u2-l1.txt` bis `s4tm3-u2-l4.txt`, `s48600-u8-l1.txt`. Kurs-Slug S4TM3:
`learning.sap.com/courses/charges-and-settlement-in-sap-s-4hana-transportation-management/<lektion>` (ohne UUID). L4 aufgeteilt: P065 Z. 66-153, P066 ab Z. 154.
U20: /SCMTMS/C_RES_BS (12 Resolution Bases), BAdI /SCMTMS/TCC_BO_DATA_ACCESS (Spot /SCMTMS/FE_TCC_CORE, Interface /SCMTMS/IF_TCC_BO_DATA_ACCESS),
Includes vorhanden, BO /SCMTMS/TC_RATES vorhanden; Abweichung: View-Exit ruft SCALE_ITEM_PROP_NEW statt SCALE_ITEM_PROP (in P062 vermerkt).
Customizing-Tabellen: Scale Bases /SCMTMS/C_SCBASE, Calculation Bases /SCMTMS/C_CBASE (W1/W2 im Kurs = GROSS_WEIGHT/NET_WEIGHT in U20, CALC_TYPE A/B),
Charge Types /SCMTMS/C_TCET (SIGN_INDICATOR, VALUE_INDICATOR), Categories /SCMTMS/C_TCCAT, Subcategories /SCMTMS/C_TCCLS. Karten jetzt: P062 16, P063 16, P064 14.

Stand 11.12.2026 (P081-P085): P081 Kostenverteilung 2 (`fachkarten-p081-kostenverteilung-2.md`, 13 Karten), P082 Frachtkosten an SD
(`fachkarten-p082-frachtkosten-an-sd.md`, 10), P083 Strategischer Frachteinkauf (`fachkarten-p083-strategischer-frachteinkauf.md`, 10),
P084 RFQ Master (`fachkarten-p084-rfq-master.md`, 11), P085 Angebote bewerten und vergeben (`fachkarten-p085-angebote-bewerten-vergeben.md`, 11),
Notizen `notiz-p081.md` bis `notiz-p085.md`, alle cards:check ok. U20 510 nachgeprueft (P081 jetzt 14 Karten): BAdIs im Paket
/SCMTMS/CHARGE_DISTRIBUTION; /SCMTMS/TCD_UNASSIGN_DI aus dem Kurs gibt es nicht, dort /SCMTMS/TCD_UPDATE_DI; TMFKT 1600/1601 und WLFLTM2 bestaetigt.
Nachpruefung: /SCMTMS/TCD_UPDATE_DI = Kurs-BAdI UNASSIGN_DI (Interface /SCMTMS/IF_TCD_UPDATE_DI, Methode UNASSIGN_DI); Use Case 30/31 in
Domaene WLF_USE_CASE_TYPE; FCTM = T685A-PURP, in U20 Konditionsart ZTMF (P082 jetzt 11 Karten). Offen: Ablage Settlement Process Type 1600
(nicht in WLF_C_PROCTYPET). Cache neu: `s4tm3-u5-l1..l3`, `s4tm3-u6-l1..l3`, Hilfe `hilfe-b7eb.txt`
(Billing of Freight Costs, FCTM, Preisquelle I), `hilfe-af63.txt` (Beispiel Weiterberechnung). Schnitt U5 L1: P081 ab "Customer-specific Cost
Distribution Settings" (mit P080 abgestimmt). Naechste Sitzung: P086 Sonderfunktionen im Frachteinkauf (S4TM3 U6 L4
`understanding-special-functions-in-freight-procurement`), P087 ff. laut Lehrplan.

Stand 11.12.2026 (P076-P080): U20 nicht verbunden (Connect-Timeout), keine U20-Belege. P076 FSD anlegen (`fachkarten-p076-freight-settlement-document-anlegen.md`,
13 Karten), P077 Abrechnung und MM-Integration (`fachkarten-p077-abrechnung-und-mm-integration.md`, 13), P078 Rechnungspruefung und Self-Billing
(`fachkarten-p078-rechnungspruefung-und-self-billing.md`, 13), P079 Frachtkosten korrigieren (`fachkarten-p079-frachtkosten-korrigieren.md`, 13),
P080 Kostenverteilung 1 (`fachkarten-p080-kostenverteilung-1.md`, 14) gebaut, Notizen `notiz-p076.md` bis `notiz-p080.md`, alle cards:check ok.
Neu im Cache: `s4tm3-u4-l1.txt` bis `s4tm3-u4-l4.txt`, `s48600-u8-l3.txt`, `s48600-u8-l4.txt`. P080 bis einschl. U5 L1 "Step 5 Enable Cost Distribution";
SD-Weiterberechnung aus S48600 U8 L4 bleibt fuer P082. Nachtrag U20 510 (spaeter erreichbar): Settlement Profile `/SCMTMS/C_FCP`, Feld ERP_UPD_STRATEGY
(02 Create New FSD for Delta Amount, 03 Reverse and Repost with New FSD), FSD-Arten `/SCMTMS/C_SFIR_T`, Reports und `/SCMTMS/TOR_INV_PREP` (PPFTCONDE)
bestaetigt; `PPOCE` = Org. anlegen, `PPOME` = aendern. Karten nachgetragen: P076 +1 (14), P077 +2 (15), cards:check ok.

Stand 11.12.2026 (P066-P070): U20 erst nachtraeglich verbunden, Lektionen aus Kurs S4TM3. P066 Ratentabellen 2 (`fachkarten-p066-ratentabellen-2.md`,
14 Karten; U2 L4 ab "Multiple Scales", P065 bis Excel-Ablauf, abgestimmt), P067 Kalkulationsblatt (`fachkarten-p067-kalkulationsblatt.md`, 14), P068 Frachtvereinbarung
(`fachkarten-p068-frachtvereinbarung.md`, 12), P069 Customizing der Kostenberechnung (`fachkarten-p069-customizing-kostenberechnung.md`, 13), P070 Vereinbarungsfindung
und Berechnungsregeln 1 (`fachkarten-p070-vereinbarungsfindung-berechnungsregeln-1.md`, 13; U3 L2 bis "BRFplus Preconditions in Calculation Sheets", Rest P071)
gebaut, Notizen `notiz-p066.md` bis `notiz-p070.md`, alle cards:check ok. Kurs-Slug S4TM3: `charges-and-settlement-in-sap-s-4hana-transportation-management`
(Lektionen ohne UUID). Neu im Cache: `s4tm3-u2-l5.txt`, `s4tm3-u2-l6.txt`, `s4tm3-u3-l1.txt`, `s4tm3-u3-l2.txt`. Offen (U20): /SCMTMS/VC_SMC3, Methode CALL_SMC3,
Reports /SCMTMS/TCC_RATE_MASS_CREATE und /SCMTMS/RATE_MASS_UPDATE, Condition Type TCM_PRECON. Nachtrag: in U20 510 alle bestaetigt (notiz-p066 Fakt 21-23, notiz-p070 Fakt 12),
P066 +2 Karten (VC_SMC3-Tabellen, Klasse /SCMTMS/CL_TCC_GET_RATE_SMC3), P070 +1 Karte (TCM_PRECON), cards:check ok.
U20-Pruefung P067-P069: Instruction-Type-Werte (SUM, SUBTTL, STND, EVAL, COST), Agreement Determination Type (MAX, MIN, MULTIPLE "Alle Vereinbarungen anzeigen"),
Tabellen /SCMTMS/C_CAPR (Calculation Profile) und /SCMTMS/C_FASETP (Charges Profile), CALC_LEVEL 1-3, ENABLE_CHARGE_CALC; P067 +1, P068 +1, P069 +3 Karten, cards:check ok.
Nachtrag: Sicherungsstrategie CALC_CHARG (Methode CALCCHARG) geklaert, P069 +1 Karte. Offen: ob EVAL (Line Item Selection) = Compare High/Low Value ist;
warum /SCMTMS/C_CAPR auch FCP/LOCAL_CURRENCY enthaelt.

Stand 11.12.2026 (P071-P075): P071 Vereinbarungsfindung und Berechnungsregeln 2 (`fachkarten-p071-vereinbarungsfindung-berechnungsregeln-2.md`, 14 Karten;
U3 L2 ab "Charge Calculation Rules" Z. 161), P072 Sonderkosten 1 (`fachkarten-p072-sonderkosten-1.md`, 13; U3 L3 Wildcard, Zonen, mixed Level, Through Rates,
Fuel Surcharge), P073 Sonderkosten 2 (`fachkarten-p073-sonderkosten-2.md`, 15; Calculation Methods, Clipping, Break-Weight, Event-Based Charges), P075 Kosten im
Frachtbeleg (`fachkarten-p075-kosten-im-frachtbeleg.md`, 9; S48600 U8 L2), P074 Szenario-Training 5 (`fachkarten-p074-szenario-training-5.md`, 12; nur aus P061-P073)
gebaut, Notizen `notiz-p071.md` bis `notiz-p075.md`, alle cards:check ok. Neu im Cache: `s4tm3-u3-l3.txt`, `s48600-u8-l2.txt`. U20 510 (nachtraeglich verbunden):
/SCMTMS/C_CONDTY (TCM_FAGDET -> /SCMTMS/FAG_ID, TCM_FAGDEX/TCM_PRECON -> BOOLE_D), Domaene /SCMTMS/TCM_CALC_METHOD_CODE (1 Break-Weight, 2 Clipping, C Fuel Surcharge ...),
Tabelle /SCMTMS/C_CALMCL (Methode -> Klasse, C/FUEL_SURCHARGE -> /SCMTMS/CL_TCC_CALC_FUEL_SUR), /SCMTMS/C_CBASE: ACTUAL_DATE/ESTD_DATE/PLANNED_DATE/GRACE_DAYS/FSC
wie im Kurs, DELAY fehlt in 510, /SCMTMS/C_RCBASE leer, Event Profiles /SCMTMS/C_EVTPRF (nur TEST). P075-Dubletten zu P069 (C_CAPR, CALC_LEVEL) entfernt.
Nachtrag: RULE184 = Agreement Determination Rule, RULE185 = Calculation Sheet Determination Rule (BRFplus Standalone), Datumsarten Domaene /SCMTMS/CALC_DATE_TYPE (EEM_DATE, EET_DATE, AES_DATE ...); P075 +2 Karten (11).

Stand 11.12.2026 (P091-P095): U20 nicht verbunden. P091 Analytics in TM (`fachkarten-p091-analytics-in-tm.md`, 14 Karten; SAP-Hilfe "Analytics" 2025 FPS02,
neu im Cache `hilfe-629c.txt`), P094 Fallstudie Outbound (`fachkarten-p094-fallstudie-outbound.md`, 12; nur aus P022-P082), P095 Fallstudie Inbound
(`fachkarten-p095-fallstudie-inbound.md`, 12; nur aus P016-P081) gebaut, Notizen `notiz-p091.md`, `notiz-p094.md`, `notiz-p095.md`, alle cards:check ok.
P092/P093 (RISE, SL_RISE419) ausgelassen: keine Quelle im Cache (erledigt, siehe Stand P092-P093). Offen: SL_RISE419 in den Cache holen; CDS-Views aus P091 in U20 pruefen.

Stand 11.12.2026 (P086-P090): U20 nicht verbunden. P086 Sonderfunktionen im Frachteinkauf (`fachkarten-p086-sonderfunktionen-frachteinkauf.md`, 12 Karten;
S4TM3 U6 L4), P087 Embedded LSP-Prozess (`fachkarten-p087-embedded-lsp-prozess.md`, 11; S4TM3 U7 L1, behandelt keine Forwarding Order, nur interne Abrechnung),
P088 Szenario-Training 6 (`fachkarten-p088-szenario-training-6.md`, 12; nur aus P075-P087), P089 Customizing-Landkarte Belegarten
(`fachkarten-p089-customizing-landkarte-belegarten.md`, 10; SAP-Hilfe "Configuration of Printing", "Settings for the Forwarding Order"), P090 Organisationszuordnung
und Nummernkreise (`fachkarten-p090-organisation-und-nummernkreise.md`, 13; SAP-Hilfe "Define Number Range Intervals for Freight Order Management",
"Waybill Stock Definition") gebaut, Notizen `notiz-p086.md` bis `notiz-p090.md`, alle cards:check ok. Neu im Cache: `s4tm3-u6-l4.txt`, `s4tm3-u7-l1.txt`.
SAP-Hinweis 2981536 gelesen (P090 +1: SNRO /SCMTMS/OT, Intervall 00). U20 510 nachgeprueft: BAdI /SCMTMS/SET_BONUS_MALUS (Spot /SCMTMS/ES_RFQ, P086 +1), Nummernkreis-Felder C_TORTY-NR_RANGE und C_TRQTY-NRANGE_INTERVAL (P090 +1).

Stand 11.12.2026 (P096-P100): ohne U20, nur aus vorhandenen Lektionen, keine neuen Fakten. P096 Fallstudie See-/Luftfracht (`fachkarten-p096-fallstudie-see-luftfracht.md`,
12 Karten; aus P015-P079), P097 Probepruefung 1 (`fachkarten-p097-probepruefung-1.md`, 12; 6 Aufgaben), P098 Probepruefung 2 (`fachkarten-p098-probepruefung-2.md`, 12;
7 Aufgaben, andere Themen), P099 Luecken schliessen (`fachkarten-p099-luecken-schliessen.md`, 10; Anleitung Testen mit Fach "Lernen" in der App plus Signalwoerter),
P100 Abschluss: Kompetenzmatrix (`fachkarten-p100-abschluss-kompetenzmatrix.md`, 10) gebaut, Notizen `notiz-p096.md` bis `notiz-p100.md`, alle cards:check ok.
Pruefungsangaben (Format, Dauer, Anmeldung C_S4TM) nicht aufgenommen: keine Quelle im Cache. Matrix nennt P092/P093 (RISE) nicht, da nicht gebaut.

Stand 11.12.2026 (P092-P093): ohne U20. P092 RISE with SAP: Methodik und Phasen (`fachkarten-p092-rise-methodik-und-phasen.md`, 13 Karten; Kurs
"Introducing the RISE with SAP Methodology for SAP Partners and Customers" U1 L3, U2 L1), P093 RISE with SAP: Werkzeuge, Clean Core
(`fachkarten-p093-rise-werkzeuge-clean-core.md`, 14; U1 L4, U2 L3, U3 L1 Dashboard) gebaut, Notizen `notiz-p092.md`, `notiz-p093.md`, beide cards:check ok.
Neu im Cache: `rise-u1-l1.txt` bis `rise-u3-l1.txt` (alle 10 Kurslektionen). Learning Journey SL_RISE419 nennt ihre Kurse nicht im statischen HTML, nicht weiter geholt.
Nicht genutzt: U1 L1/L2 (Business Suite, Cloud ERP Private), U2 L2 (transformation preparation service), U2 L4 (Joule), U2 L5 (Expert Guidance).

Stand 11.12.2026 (T094-T100): U20 510 erreichbar. T094 Integration Auftrag/Lieferung -> FU (`fachkarten-t094-integration-auftrag-freight-unit.md`, 12 Karten;
SAP-Hilfe "Internal TM Component Integration", "Integration of Orders", "Business Add-Ins for Logistics Integration"), T095 Integration ueberwachen
(`fachkarten-t095-integration-ueberwachen.md`, 12; U20 BO /SCMTMS/LINC, Domaene /SCMTMS/LI_ERROR_CAT, /SCMTMS/CL_LI_E_HNDL_FACTORY), T096 EWM-Integration
technisch (`fachkarten-t096-ewm-integration-technisch.md`, 12; Hilfe "Prerequisites for Integration Based on EWM TUs", Paket /SCMTMS/LI_EWM_INT), T097 Charge
Management erweitern (`fachkarten-t097-charge-management-erweitern.md`, 10; EG 9.2, ohne Doppel zu P062/P063), T098 Planungs-UI und Stammdaten
(`fachkarten-t098-planungs-ui-stammdaten-erweitern.md`, 12; EG 9.1, EG 9.3 ist leer), T099 Erweiterungsstrategie (`fachkarten-t099-erweiterungsstrategie.md`, 11)
und T100 Abschlussprojekt (`fachkarten-t100-abschlussprojekt.md`, 10) nur aus vorhandenen Lektionen. Notizen `notiz-t094.md` bis `notiz-t100.md`, alle cards:check ok.
Abweichungen: Hilfe nennt /SCMTMS/LI_SRCD_CHG, U20 /SCMTMS/BADI_LI_SRCDST_CHG; /SCMTMS/BADI_LI_TM_EWM (Hilfe) in U20 nicht gefunden. S4TM6 nicht verfuegbar.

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
