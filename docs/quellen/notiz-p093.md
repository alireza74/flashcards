# Notiz P093 RISE with SAP: Werkzeuge, Clean Core, Dashboard (11.12.2026)

Quellen: Kurs "Introducing the RISE with SAP Methodology for SAP Partners and Customers" (learning.sap.com), `rise-u1-l4.txt`
(U1 L4 "Exploring Clean Core Fundamentals"), `rise-u2-l3.txt` (U2 L3 "Working with the Integrated Toolchain"),
`rise-u3-l1.txt` (U3 L1 "Exploring the RISE with SAP Methodology Dashboard").

1. Clean Core: Ansatz, Geschaeftsprozesse und Erweiterungen standardisiert und stabil zu gestalten. (U1 L4)
2. Fuenf Dimensionen des "Core": Processes, Extensions, Data, Integrations, Operations. (U1 L4)
3. "Clean": fuer eine Dimension wurden Best Practices, Methoden und Werkzeuge genutzt; Anleitung je Dimension in der SAP-Activate-Roadmap (Aufgaben, Deliverables, "accelerators"). (U1 L4)
4. Neues S/4HANA Cloud System (Public oder Private) mit Standardprozessen aus SAP Signavio Process Navigator ist per Definition "clean". (U1 L4)
5. Komplexe Erweiterungen auf SAP BTP statt im Kern; Low/No-Code: SAP Build Apps, Process Automation; Pro-Code: Business Application Studio, ABAP environment, SAP Build Code; Integration: Integration Suite, Connectivity Service. (U1 L4, U2 L3)
6. Betrieb: Customer Center of Expertise als Gremium; SAP Cloud ALM Operations-Apps in Enterprise Support for cloud editions ohne Zusatzkosten. (U1 L4)
7. Merkmale Clean Core: Minimalism, Modularity, Scalability, Maintainability, Stability and Reliability. (U1 L4)
8. Integrated Toolchain, Reihenfolge im Text: SAP LeanIX (bestehende Architektur, Systeme, Integrationen analysieren) -> SAP Signavio (bestehende Prozesse bewerten; Process Insights discovery edition einmaliger kostenloser Datenladevorgang; Process Manager fuer BPMN) -> SAP BTP (Erweiterungen) -> Tricentis Test Automation (in SAP Cloud ALM eingebettet, manuelle und automatisierte Tests) -> SAP Enable Now (gefuehrte Simulationen fuer Endanwender) -> SAP WalkMe (Workflow-Probleme erkennen, Anleitung). SAP Cloud ALM durchgehend als "digital backbone". (U2 L3)
9. Im Enterprise Support for cloud editions enthalten: SAP Cloud ALM und Tricentis Test Automation for SAP. Alle Kunden: SAP Build Work Zone (fuer SAP Mobile Start). Private-Edition-Kaeufer: begrenzte Lizenzen SAP Build Apps, SAP Build Process Automation, CPEA-Credits, AI Units. Andere Werkzeuge kosten extra. (U2 L3)
10. LeanIX-Initiativen ("fact sheets") werden mit SAP-Cloud-ALM-Projekten synchronisiert; dabei werden Phasendaten, Meilensteine und Quality Gates aus SAP-Activate-Roadmaps uebernommen. LeanIX-Inventar wird ueber die API-Integration von Cloud ALM befuellt. (U2 L3)
11. Explore: To-be-Prozesse in Signavio modelliert und an Cloud ALM uebergeben; Signavio bleibt "single source of truth" fuer Prozessdesign; Synchronisation bidirektional und laufend. Realize: Cloud ALM als Zentrale (Projekt-Dashboard, Rueckverfolgung von Prozess ueber Anforderungen, User Stories bis Tests und Defects). (U2 L3)
12. RISE with SAP Methodology Dashboard = auch Clean Core Dashboard; Zugriff ueber SAP Cloud ALM. System View Dashboard: Version insights, Tool readiness (z. B. SAP EarlyWatch Alerts), Upgrade preparation. Fuer Entwicklungs-, Test- und Produktivsysteme S/4HANA; nur vollstaendig eingerichtete Systeme waehlbar. (U3 L1)
13. Clean Core Tool Status: SAP EarlyWatch Alert (woechentlich Stabilitaet, Performance, Sicherheit), Online Collectors (Auto Update), ABAP Call Monitor (Nutzungsdaten eigener Erweiterungen, bevorzugt 6-18 Monate), Transaktion SUSG zur Aggregation, da ABAP Call Monitor nur sieben Tage haelt. (U3 L1)
14. Extensibility: 3-Tier Extensibility Model; Tier 1 = ABAP Cloud Extensions (clean-core-konform, upgrade-stabil); Tier 3 = Modifikationen. Software Stack: Release-Stand, Upgrade empfohlen/ueberfaellig; zusammen mit SAP Readiness Check. (U3 L1)
15. Voraussetzungen: Rollentemplate `rdp_dashboard_ccSystemViewer` fuer Role Collections; Systeme vollstaendig eingerichtet, Kundennummern RISE-berechtigt. Geplant: Executive, Project und Landscape Views. (U3 L1)
