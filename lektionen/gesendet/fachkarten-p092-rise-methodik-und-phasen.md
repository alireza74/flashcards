---
bereich: SAP TM > Prozess
lektion: P092 RISE with SAP: Methodik und Phasen
nummer: P092
stufe: 2
quellen: Kurs [Introducing the RISE with SAP Methodology for SAP Partners and Customers](https://learning.sap.com/courses/introducing-the-rise-with-sap-methodology-for-sap-partners-and-customers), U1 L3 und U2 L1
datum: 2026-12-11
---

# Lernziel

Du weißt, was die **RISE with SAP Methodology** ist, aus welchen Bausteinen sie besteht, wie sie die SAP-Activate-Phasen ergänzt und welche Rolle **Clean Core Quality Gates** und der **Clean Core Success Plan** spielen.

## Was ist die RISE with SAP Methodology?

Eine Methodik für den Weg von on-premise SAP ERP zu **SAP Business Suite**: strukturierte Anleitung in festen Phasen, getragen von SAP-Experten und Partnern, umgesetzt über integrierte Werkzeuge und Services. Grundlage ist eine **Clean-Core-Strategie**.

Eine Transformation hängt laut Kurs an drei Dingen: **people, processes, tools**.

Die Methodik hat drei Bausteine:

| Baustein | Inhalt |
|---|---|
| Standardized framework | Rahmen mit Transformations-Roadmap passend zum Kunden |
| Integrated toolchain | Werkzeuge für Zusammenarbeit und Projektausführung (Lektion P093) |
| Expert guidance | Begleitung durch SAP-Experten (End-to-End-Engagement-Modell) |

## Phasen

Die Methodik nutzt die sechs Phasen von SAP Activate und ergänzt die Activate-Roadmap um eigene Aufgaben und Deliverables.

```diagram
Discover : Digital Discovery Assessment, Artefakte
> Handover an das Implementierungsteam
Prepare : Onboarding Advisor, Quality Gate 1
Explore | Realize | Deploy | Run : je Phase Clean Core Quality Gate
```

Activate-Roadmaps für RISE mit S/4HANA Cloud Private Edition: **New Implementation**, **System Conversion**, **Selective Data Transition**.

### Discover

Pre-Sales und Sales arbeiten mit dem Kunden, u. a. über das **Digital Discovery Assessment**, und füllen Dokumente aus, die "artifacts" heißen. Zu Projektbeginn gehen sie als **Handover Deliverables** an das Implementierungsteam. Pflicht sind z. B. Digital Discovery Assessment, Business Capability Map, Bill of Materials, Technical Assessment, Value Roadmap und RISE Adoption Plan.

### Prepare

Ein **Onboarding Advisor** von SAP führt 1:1-Sessions mit Kunde und Kernteam. Beschrieben sind vier Calls:

1. **Get Started with SAP**: Überblick über das Paket; der Customer IT Contact hat "super admin" für Identity Provider und **SAP for Me** (dort werden Systeme bereitgestellt).
2. **RISE with SAP Methodology & Clean Core Project**: Clean Core Success Plan in **SAP Cloud ALM** einrichten.
3. **Complete your Clean Core Quality Gate**: Quality Gate 1 ausfüllen.
4. **Review your Clean Core Quality Gate Assessment**: Report besprechen.

### Explore bis Run

Der Projektleiter der Implementierung (Partner oder SAP) füllt je Phase einen **Quality-Gate-Fragebogen in SAP Cloud ALM** aus und reicht ihn beim SAP Enterprise Support ein. Zurück kommt ein Report mit Empfehlungen aus den Antworten und aus den Systemdaten des Kunden. Den Report bespricht der **RISE with SAP Enterprise Architect** mit dem Projektleiter.

:::important Clean Core Success Plan
Leitfaden mit über **150 empfohlenen Clean-Core-Aufgaben** und einem **Runbook**. Er bündelt die Clean-Core-Aufgaben aller Activate-Phasen an einer Stelle und wird in **SAP Cloud ALM** bearbeitet; den Stand zeigt das **Clean Core Runbook**.
:::

:::quiz
Frage: Wo füllt der Projektleiter den Fragebogen eines Clean Core Quality Gate aus?
- [ ] in SAP for Me
- [x] in SAP Cloud ALM
- [ ] in SAP LeanIX
Erklärung: Der Fragebogen wird in SAP Cloud ALM ausgefüllt und an den SAP Enterprise Support geschickt.
:::

:::quiz
Frage: In welcher Phase werden die "artifacts" an das Implementierungsteam übergeben?
- [x] beim Übergang von Discover zu Prepare
- [ ] beim Übergang von Realize zu Deploy
- [ ] nach dem Go-live in Run
:::

## Karte
Frage: Was ist die **RISE with SAP Methodology**?
Antwort: Eine Methodik für die Transformation von on-premise SAP ERP zu SAP Business Suite mit festen Phasen, Expertenbegleitung und integrierten Werkzeugen, aufgebaut auf einer Clean-Core-Strategie.
Quelle: Kurs RISE with SAP Methodology, U1 L3 "Exploring the RISE with SAP Methodology"

## Karte
Frage: Welche 3 Bausteine hat die RISE with SAP Methodology?
Antwort:
- Standardized framework
- Integrated toolchain
- Expert guidance
Quelle: Kurs RISE with SAP Methodology, U1 L3

## Karte
Frage: Welche 6 Phasen hat die RISE with SAP Methodology?
Antwort:
1. Discover
2. Prepare
3. Explore
4. Realize
5. Deploy
6. Run
Erklärung: Es sind die Phasen von SAP Activate; RISE ergänzt die Activate-Roadmap um eigene Aufgaben und Deliverables.
Quelle: Kurs RISE with SAP Methodology, U1 L3, U2 L1

## Karte
Frage: Was sind **Clean Core Quality Gates** in der RISE with SAP Methodology?
Antwort: Prüfpunkte je Projektphase (Fragebogen in SAP Cloud ALM), die die Einhaltung des Clean Core Success Plan und der Projekt-KPIs sichern.
Quelle: Kurs RISE with SAP Methodology, U2 L1 "Defining the Standardized Framework"

## Karte
Frage: Wie läuft ein Clean Core Quality Gate ab den Phasen Explore bis Run?
Antwort:
1. Projektleiter füllt den Fragebogen in SAP Cloud ALM aus.
2. Einreichen beim SAP Enterprise Support.
3. Report mit Empfehlungen aus Antworten und Systemdaten.
4. Besprechung zwischen RISE with SAP Enterprise Architect und Projektleiter.
Quelle: Kurs RISE with SAP Methodology, U2 L1

## Karte
Frage: Was ist der **Clean Core Success Plan**?
Antwort: Leitfaden mit über 150 empfohlenen Clean-Core-Aufgaben und einem Runbook, der die Clean-Core-Aufgaben aller Activate-Phasen bündelt; bearbeitet in SAP Cloud ALM.
Quelle: Kurs RISE with SAP Methodology, U2 L1

## Karte
Frage: Was passiert in der Phase **Discover** der RISE with SAP Methodology?
Antwort: Pre-Sales/Sales erheben mit dem Kunden u. a. über das Digital Discovery Assessment Anforderungen und Architektur und füllen "artifacts" aus, die zu Projektbeginn an das Implementierungsteam übergeben werden.
Quelle: Kurs RISE with SAP Methodology, U2 L1

## Karte
Frage: Welche Handover Deliverables aus Discover sind laut Kurs Pflicht? (Auswahl von 6)
Antwort:
- Digital Discovery Assessment
- Business Capability Map
- Bill of Materials (inkl. Solution Sizing)
- Technical Assessment
- Value Roadmap
- RISE Adoption Plan
Erklärung: Weitere Pflicht-Deliverables: Application Architecture Overview Diagram, Architecture Roadmap, Executive Proposal.
Quelle: Kurs RISE with SAP Methodology, U2 L1 "Handover Deliverables"

## Karte
Frage: Wer führt in der Phase **Prepare** das Onboarding des Kunden in die RISE with SAP Methodology durch?
Antwort: Ein Onboarding Advisor von SAP in 1:1-Sessions mit Kunde und Kernteam.
Erklärung: Dazu Webinare und ein Handbuch im RISE with SAP Onboarding Resource Center.
Quelle: Kurs RISE with SAP Methodology, U2 L1

## Karte
Frage: Welche 4 Onboarding-Calls in der Phase Prepare beschreibt der Kurs?
Antwort:
1. Get Started with SAP
2. RISE with SAP Methodology & Clean Core Project
3. Complete your Clean Core Quality Gate
4. Review your Clean Core Quality Gate Assessment
Quelle: Kurs RISE with SAP Methodology, U2 L1 "Prepare Phase: Onboarding Sessions"

## Karte
Frage: Über welches Portal stößt der Kunde bei RISE with SAP die erste Bereitstellung der Systeme an?
Antwort: **SAP for Me**
Erklärung: Der Customer IT Contact hat dort und im Identity Provider "super admin"-Rechte.
Quelle: Kurs RISE with SAP Methodology, U2 L1

## Karte
Frage: Für welche 3 Szenarien gibt es SAP-Activate-Roadmaps für RISE with SAP S/4HANA Cloud Private Edition?
Antwort:
- New Implementation
- System Conversion
- Selective Data Transition
Quelle: Kurs RISE with SAP Methodology, U2 L1

## Karte
Frage: Welche 6 Abschnitte hat der Clean Core Assessment Report?
Antwort:
- Executive Summary (nur mit RISE Enterprise Architect)
- Status Overview
- Clean Core Extensibility
- AI Adoption
- SAP Integrated Toolchain Adoption
- Product Adoption
Quelle: Kurs RISE with SAP Methodology, U2 L1 "Report Readout"
