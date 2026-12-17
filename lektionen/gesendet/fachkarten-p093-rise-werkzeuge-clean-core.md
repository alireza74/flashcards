---
bereich: SAP TM > Prozess
lektion: P093 RISE with SAP: Werkzeuge, Clean Core
nummer: P093
stufe: 2
quellen: Kurs [Introducing the RISE with SAP Methodology for SAP Partners and Customers](https://learning.sap.com/courses/introducing-the-rise-with-sap-methodology-for-sap-partners-and-customers), U1 L4, U2 L3, U3 L1
datum: 2026-12-11
---

# Lernziel

Du weißt, was **Clean Core** bedeutet, welche Werkzeuge die **Integrated Toolchain** von RISE with SAP bilden und wofür das **RISE with SAP Methodology Dashboard** in SAP Cloud ALM da ist.

## Clean Core

Clean Core heißt: Geschäftsprozesse und Erweiterungen standardisiert und stabil gestalten, damit das System wachsen kann, ohne den Kern zu stören.

Der "Core" hat fünf Dimensionen: **Processes, Extensions, Data, Integrations, Operations**. Eine Dimension gilt als "clean", wenn dafür Best Practices, Methoden und Werkzeuge genutzt wurden. Die Anleitung je Dimension steht in der SAP-Activate-Roadmap.

- Ein neues S/4HANA-Cloud-System mit Standardprozessen aus **SAP Signavio Process Navigator** ist per Definition clean.
- Komplexe Erweiterungen gehören auf **SAP BTP**, nicht in den Kern.
- Für den Betrieb: ein **Customer Center of Expertise** als Gremium und die Operations-Apps von **SAP Cloud ALM**.

Merkmale eines Clean Core: Minimalism, Modularity, Scalability, Maintainability, Stability and Reliability.

## Integrated Toolchain

| Werkzeug | Wofür |
|---|---|
| SAP LeanIX | bestehende IT-Architektur, Systeme und Integrationen analysieren |
| SAP Signavio | bestehende Prozesse bewerten, To-be-Prozesse modellieren |
| SAP BTP | Erweiterungen und Integrationen außerhalb des Kerns |
| Tricentis Test Automation | manuelle und automatisierte Prozesstests, eingebettet in SAP Cloud ALM |
| SAP Enable Now | geführte Simulationen zum Schulen der Endanwender |
| SAP WalkMe | Stellen finden, an denen Anwender hängen, und dort anleiten |
| SAP Cloud ALM | "digital backbone": Projekt, Aufgaben, Reporting, Success Plan, Betrieb |

Zusammenspiel:

```diagram
SAP LeanIX : Initiative als "fact sheet"
> Synchronisation
SAP Cloud ALM : Projekt mit Phasen, Meilensteinen, Quality Gates aus der Activate-Roadmap
SAP Signavio : To-be-Prozesse aus Explore
> bidirektional, laufend
SAP Cloud ALM : Realize: Anforderungen, User Stories, Tests, Defects
```

Signavio bleibt die **single source of truth** für das Prozessdesign; Cloud ALM steuert Umsetzung, Rückverfolgung und Tests.

:::important Was ist enthalten?
**SAP Cloud ALM** und **Tricentis Test Automation for SAP** sind im Enterprise Support for cloud editions enthalten. Die übrigen Werkzeuge der Toolchain kosten extra (Ausnahme: begrenzte Lizenzen u. a. für SAP Build Apps und SAP Build Process Automation beim Kauf der Private Edition).
:::

## RISE with SAP Methodology Dashboard

Auch **Clean Core Dashboard** genannt; Aufruf über **SAP Cloud ALM**. Das **System View Dashboard** zeigt für S/4HANA-Entwicklungs-, Test- und Produktivsysteme:

- **Version insights**: Ist der Release-Stand aktuell?
- **Tool readiness**: Laufen die Werkzeuge für die Datensammlung (z. B. SAP EarlyWatch Alert)?
- **Upgrade preparation**: Welche Erweiterungen sind ein Upgrade-Risiko?

Datensammlung: **SAP EarlyWatch Alert** (wöchentlich), **Online Collectors** (Auto Update), **ABAP Call Monitor** (Nutzung eigener Erweiterungen, am besten 6 bis 18 Monate). Da der ABAP Call Monitor nur sieben Tage hält, aggregiert man mit Transaktion `SUSG`.

Erweiterungen bewertet das Dashboard nach dem **3-Tier Extensibility Model**: Tier 1 = ABAP Cloud Extensions (clean-core-konform, upgrade-stabil), Tier 3 = Modifikationen.

Zugriff: Role Collection aus dem Rollentemplate `rdp_dashboard_ccSystemViewer`.

:::quiz
Frage: Wo ruft man das RISE with SAP Methodology Dashboard auf?
- [ ] in SAP for Me
- [x] in SAP Cloud ALM
- [ ] in SAP Signavio
:::

:::quiz
Frage: Welches Werkzeug ist laut Kurs die "single source of truth" für das Prozessdesign?
- [x] SAP Signavio
- [ ] SAP Cloud ALM
- [ ] SAP LeanIX
Erklärung: Cloud ALM übernimmt die To-be-Prozesse und steuert Umsetzung und Tests.
:::

## Karte
Frage: Was bedeutet **Clean Core**?
Antwort: Geschäftsprozesse und Erweiterungen standardisiert und stabil gestalten, damit das ERP-System wachsen kann, ohne den Kern zu stören.
Quelle: Kurs RISE with SAP Methodology, U1 L4 "Exploring Clean Core Fundamentals"

## Karte
Frage: Welche 5 Dimensionen hat der "Core" beim Clean Core?
Antwort:
- Processes
- Extensions
- Data
- Integrations
- Operations
Quelle: Kurs RISE with SAP Methodology, U1 L4

## Karte
Frage: Wann gilt eine Dimension des Core als "clean"?
Antwort: Wenn bei der Implementierung die Best Practices, Methoden und Werkzeuge für diese Dimension genutzt wurden.
Erklärung: Die Anleitung je Dimension steht in der SAP-Activate-Roadmap des Produkts.
Quelle: Kurs RISE with SAP Methodology, U1 L4

## Karte
Frage: Wo sollen komplexe Erweiterungen nach dem Clean-Core-Ansatz gebaut werden?
Antwort: Auf **SAP BTP**, getrennt vom ERP-Kern.
Erklärung: Low/No-Code z. B. SAP Build Apps, Pro-Code z. B. ABAP environment oder SAP Build Code, Integration über Integration Suite.
Quelle: Kurs RISE with SAP Methodology, U1 L4, U2 L3

## Karte
Frage: Welche 5 Merkmale hat ein System mit Clean Core?
Antwort:
- Minimalism
- Modularity
- Scalability
- Maintainability
- Stability and Reliability
Quelle: Kurs RISE with SAP Methodology, U1 L4

## Karte
Frage: Wofür nutzt man in der RISE Integrated Toolchain **SAP LeanIX**?
Antwort: Bestehende IT-Architektur, Systeme und Integrationen analysieren und Transformationsinitiativen planen.
Quelle: Kurs RISE with SAP Methodology, U2 L3 "Working with the Integrated Toolchain"

## Karte
Frage: Wofür nutzt man in der RISE Integrated Toolchain **SAP Signavio**?
Antwort: Bestehende Geschäftsprozesse bewerten und in Explore die To-be-Prozesse modellieren.
Erklärung: Signavio bleibt die single source of truth für das Prozessdesign; die Prozesse werden bidirektional mit SAP Cloud ALM synchronisiert.
Quelle: Kurs RISE with SAP Methodology, U2 L3

## Karte
Frage: Welche Rolle hat **SAP Cloud ALM** in der RISE Integrated Toolchain?
Antwort: Digital backbone: Projektausführung, Aufgaben, Reporting und Clean Core Success Plan; nach dem Go-live Betrieb über die Operations-Apps.
Quelle: Kurs RISE with SAP Methodology, U2 L3

## Karte
Frage: Was übernimmt ein SAP-Cloud-ALM-Projekt, wenn man es aus einer SAP-LeanIX-Initiative synchronisiert?
Antwort: Phasendaten, Meilensteine und Quality Gates aus den SAP-Activate-Roadmaps.
Quelle: Kurs RISE with SAP Methodology, U2 L3

## Karte
Frage: Welche 2 Werkzeuge der RISE Toolchain sind im Enterprise Support for cloud editions enthalten?
Antwort:
- SAP Cloud ALM
- Tricentis Test Automation for SAP
Quelle: Kurs RISE with SAP Methodology, U2 L3

## Karte
Frage: Was ist das **RISE with SAP Methodology Dashboard** und wo ruft man es auf?
Antwort: Das Clean Core Dashboard; es zeigt den Clean-Core-Stand der S/4HANA-Systeme und wird über **SAP Cloud ALM** aufgerufen.
Quelle: Kurs RISE with SAP Methodology, U3 L1 "Exploring the RISE with SAP Methodology Dashboard"

## Karte
Frage: Welche 3 Bereiche zeigt das System View Dashboard?
Antwort:
- Version insights
- Tool readiness
- Upgrade preparation
Quelle: Kurs RISE with SAP Methodology, U3 L1

## Karte
Frage: Mit welcher Transaktion aggregiert man Daten des ABAP Call Monitor für das Clean Core Dashboard?
Antwort: `SUSG`
Erklärung: Der ABAP Call Monitor hält Daten nur sieben Tage; empfohlen sind Nutzungsdaten über 6 bis 18 Monate.
Quelle: Kurs RISE with SAP Methodology, U3 L1

## Karte
Frage: Was bedeuten Tier 1 und Tier 3 im 3-Tier Extensibility Model?
Antwort:
- Tier 1: ABAP Cloud Extensions, clean-core-konform und upgrade-stabil
- Tier 3: Modifikationen
Quelle: Kurs RISE with SAP Methodology, U3 L1
