# Notiz T061 BRFplus in TM

Kurs S4TM6 nicht oeffentlich (siehe notiz-t030). Quellen: N = SAP-Hilfe NetWeaver 7.5 SPS29 BRFplus "Typical Workflow" (89640a7d...), "Function" (67645f68...);
H = SAP-Hilfe S/4HANA 2025 FPS02 "Condition" (7915b729...), "Definition of Conditions" (990c43f7...); EG = Enhancement Guide TM 9.x; K = s48600-u4-l2.txt, s4tm2-u3-l3.txt.
U20 am 11.12.2026 nicht erreichbar; U20-Fakten aus frueheren Notizen.

1. K: BRFplus = Werkzeug zum Definieren, Verwalten und Ausfuehren von Geschaeftsregeln; unterstuetzt Simulation, Tracing, Transport, XML-Export/-Import. TM-Conditions nutzen BRFplus. (auch notiz-p018 Fakt 1-2)
2. EG 4.3.6: BRF+ ist das technische Framework, mit dem TM Conditions behandelt. Transaktion BRF+.
3. EG 7.4.1: FDT ist der alte Name von BRF+, steht fuer Formula and Derivation Tool.
4. N Typical Workflow: (1) Application anlegen, (2) Function anlegen, Context und Result zuordnen, Top Expression zuordnen, (3) Objekte aktivieren, (4) Function simulieren, (5) Function in die eigene Anwendung integrieren. "Application" im 1. Schritt = BRFplus-Objekttyp, uebergeordnetes Objekt, das alle Objekte der Geschaeftslogik sammelt; im 5. Schritt = die eigene Loesung.
5. N Function: Regel-Schnittstelle in BRFplus, Bindeglied zwischen Anwendungscode und BRFplus. Hat Context und Result; importiert Context vom Aufrufer, gibt ihn an Top Expression oder Ruleset, liefert berechnetes Result zurueck.
6. N Function Signatur: Context = Container fuer Datenobjekte als Importparameter, legt auch fest, auf welche Objekte die Expressions zugreifen koennen; Result = Datenobjekt mit dem Ergebniswert.
7. N Function Modi: Functional Mode (startet mit Top Expression, verschachtelte Subexpressions bis Ergebnis); Event Mode (Liste von Rulesets nach Prioritaet/Position); Functional and Event Mode (erst Top Expression, dann Rulesets).
8. N Function: Code-Generierung (schneller als Interpretationsmodus); Simulation in Sandbox mit Einblick in jeden Schritt; Trace (Verarbeitungsprotokoll gespeichert); Code Templates (ABAP-Schnipsel zum Aufruf im selben System), generierter RFC-Funktionsbaustein, generierter Web Service.
9. H Definition of Conditions: Origin Decision Table -> System legt automatisch eine Entscheidungstabelle auf Basis der Standard-DADs an; Origin Expressions -> System legt beim Anlegen der Condition automatisch eine Function mit Signatur in BRFplus an, Werte dann mit Expressions in BRFplus definieren.
10. H Condition: System erzeugt aus Input- und Output-Werten eine BRFplus-Entscheidungstabelle; Abarbeitung von oben nach unten, erste passende Zeile liefert Output an den aufrufenden Bereich. Einsatzbereiche u. a.: Freight Units filtern, FUB-Regel, Inkompatibilitaeten, Verkaufsorganisation, Tariftabellen/Vereinbarungen, Change Controller, Transportmittel/Equipmentart, Packstueckarten.
11. H Condition: Input-Werte aus BO-Feldern (auch benutzereigene), aus externen Determination Classes, aus Data-Crawler-Eingaben.
12. EG 4.3.6: In BRF+ Reiter Repository, "Show: My Applications"; BRF+-Application enthaelt die Condition als Function.
13. U20 (notiz-t059 Fakt 11): /SCMTMS/D_CONDDE haelt zur Condition die BRFplus-GUIDs FDT_APPL_GUID, FDT_FUNC_GUID, FDT_EXPR_GUID (bei DET_FUBR gefuellt).
14. U20 (notiz-p018 Fakt 14): /SCMTMS/C_CONDTY Feld FDT_MULTIRESULT "Bedingungsergebnis von BRFplus ist eine Struktur".
15. EG 7.4.1: PPF-Agent-Klasse (Oberklasse /BOFU/CL_PPF_SERV_FOR_BO) hat Methodenpaare _BY_ABAP (ABAP-Logik) und _BY_FDT (BRF+-Logik).
16. EG 4.3.7: /SCMTMS/CL_COND_OL abstrahiert vom komplexeren Code fuer den BRF+-Aufruf.

Nicht aufgenommen: Ruleset-Prioritaeten im Detail; Expression-Typen ausser Entscheidungstabelle (keine TM-Quelle); Name der BRFplus-Application fuer TM-Conditions in U20 (nicht erreichbar); Versionierung.
U20-Pruefung Sitzung 28 (11.12.2026): Name der BRFplus-Application der TM-Conditions: es gibt keine gemeinsame Application; je Condition eine eigene (FDT_APPL_GUID in /SCMTMS/D_CONDDE je Condition verschieden). In FDT_ADMN_0000 (Objekttyp AP) heisst sie wie die Condition, z. B. DET_FUBR, CON_SPED, FUBR_TU, ZCON_EXPRESS. Application DET_FUBR enthaelt: Function DET_FUBR (FU), unbenannte Expression (EX), Datenobjekte (DO) /SCMTMS/FUBR_ID, SCMTMSTRQ_TYPE, SCMTMSPTY_CONSIGNEE, SCMTMSPRODUCT_ID. In Lektion t061 ergaenzt (Text + 1 Karte).
