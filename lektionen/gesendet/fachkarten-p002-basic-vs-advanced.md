---
bereich: SAP TM > Prozess
lektion: P002 Basic Shipping vs. Advanced TM
nummer: P002
stufe: 1
quellen: SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage" (S/4HANA 2023); SAP Learning "Positioning Transportation Management"; SAP Learning S48600 U1 L1; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, welche zwei Umfänge es für TM in S/4HANA gibt, wie sie lizenziert sind, wie sie sich zu LE-TRA verhalten und wie man prüft, welchen Umfang ein System nutzt.

# Drei Wege für den Transport in S/4HANA

In S/4HANA gibt es für die Transportplanung und -abwicklung:

1. **LE-TRA**: der klassische Transport aus SAP ERP (Transaktionen wie `VT01N`). Er steckt nur noch als **Compatibility Package** in S/4HANA und ist nicht die Zielarchitektur.
2. **Basic Shipping**: der Grundumfang von TM, im SAP-Lernmaterial "SAP S/4HANA Basic Shipping" genannt, in der SAP-Hilfe "Basic TM".
3. **Advanced TM**: der volle Umfang, offiziell "SAP S/4HANA Supply Chain for Transportation Management".

Basic und Advanced sind **dasselbe TM** im selben System (embedded, seit 1709). Der Unterschied ist, welche Funktionen man nutzen darf.

:::pitfall Stichtag LE-TRA
Das SAP-Lernmaterial nennt für das Nutzungsrecht von LE-TRA den 31.12.2025 und verweist auf SAP Note 2269324 (Compatibility Scope Matrix). Solche Stichtage ändert SAP. Vor einer Aussage beim Kunden immer die aktuelle Note lesen - deshalb steht das Datum auf keiner Karte.
:::

# Basic Shipping (Basic TM)

- nutzt **festgelegte, begrenzte Funktionen** von TM,
- bildet einen **einfachen Transportprozess** ab, der dem klassischen **LE-TRA** entspricht,
- deckt trotzdem die ganze Kette ab: Transportbedarf planen, ausschreiben, abrechnen; Frachtführer lassen sich unter Beachtung von Gefahrgutvorschriften buchen,
- ist Teil der Lizenz **SAP S/4HANA Enterprise Management** - also ohne Zusatzlizenz.

# Advanced TM

- nutzt den **vollen Umfang** von SAP S/4HANA Supply Chain for Transportation Management,
- braucht zusätzlich eine Lizenz für **SAP S/4HANA Enhanced LOB Functions**.

```diagram
LE-TRA : Compatibility Package, keine Zielarchitektur
> Umstieg
Basic Shipping : Umfang wie LE-TRA, Lizenz Enterprise Management
> Zusatzlizenz Enhanced LOB Functions
Advanced TM : voller Umfang Supply Chain for TM
```

# Welche Funktion gehört wohin?

Die genaue Liste steht nicht in der SAP-Hilfe, sondern in **SAP Note 3065464** (mit Anhängen). Für die Unterschiede je Release verweist SAP auf die Release-Information-Note, für 2023 ist das **SAP Note 3289977**.

Einen guten Eindruck gibt das Prüfprogramm selbst (nächster Abschnitt): Es prüft unter anderem, ob diese Funktionen genutzt werden - zum Beispiel Optimierer (VSR, Ladeplanung), Strategischer Frachteinkauf, Forwarding Orders, Konzernlogistik, Event-Management-Integration, Package Building, Scenario Builder, Fahrermanagement und CO2-Emissionen.

:::important
Ob eine Funktion Basic oder Advanced ist, nie aus dem Gedächtnis zusagen. Quelle ist SAP Note 3065464 für das jeweilige Release.
:::

# Der Prüfbericht /SCMTMS/AUDIT

Mit der Transaktion `/SCMTMS/AUDIT` sieht man, welche TM-Objekte und -Funktionen ein System nutzt und ob sie zu Basic oder Advanced TM gehören.

- Gedacht für **Implementierungsprojekte**; außerdem nutzt die **SAP-Auditabteilung** den Bericht bei den regelmäßigen Audits im Kundensystem.
- Er dient **zur Orientierung**: Einige Funktionen prüft er nicht, laut SAP-Hilfe zum Beispiel Embedded Analytics auf CDS-Basis und Collaboration-Apps.
- Mehr zum Bericht: SAP Note 3289248.

So sieht er in U20 aus:

| Was | Wert in U20 |
|---|---|
| Programm | `/SCMTMS/AUDIT_BASIC_ADVANCED` |
| Paket | `/SCMTMS/AUDIT` |
| Prüfbereiche | "Planning and Execution" und "Charge Management and Settlement" |
| Ausgabe | ABAP-Struktur, Word oder Excel |
| Prüflogik | je Funktion eine Prüfklasse `/SCMTMS/CL_AUDIT_CHECK_*`, z. B. `..._OPTCONN` (Optimierer), `..._STFPRO` (Strategischer Frachteinkauf), `..._FWOMNGT` (Forwarding Orders) |

# Im System

In U20 (Mandant 510):

- `/SCMTMS/AUDIT` aufrufen und einen neuen Bericht erzeugen ("Create new report"). Schau, welche Prüfungen in "Planning and Execution" und welche in "Charge Management and Settlement" stehen.
- Im Bericht gibt es einen Knopf zur SAP Note 3065464.

# Quiz

:::quiz
Frage: Welche Lizenz braucht man für **Basic TM**?
- [ ] SAP S/4HANA Enhanced LOB Functions
- [x] keine zusätzliche: Basic TM ist Teil von SAP S/4HANA Enterprise Management
- [ ] eine eigene TM-Lizenz pro Frachtführer
Erklärung: Erst Advanced TM braucht zusätzlich Enhanced LOB Functions.
:::

:::quiz
Frage: Welchem Prozess entspricht der Umfang von **Basic Shipping**?
- [ ] dem vollen Umfang von Supply Chain for TM
- [x] dem klassischen Transport LE-TRA
- [ ] nur der Frachtabrechnung
:::

:::quiz
Frage: Wofür ist der Bericht `/SCMTMS/AUDIT` gedacht?
- [ ] Er schaltet Advanced-Funktionen frei.
- [x] Er zeigt zur Orientierung, ob ein System Basic- oder Advanced-Funktionen nutzt.
- [ ] Er bucht Lizenzkosten.
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Wir wollen mit TM erst einmal klein anfangen, so wie bisher mit LE-TRA. Später vielleicht mit Optimierer. Was müssen wir bei der Lizenz beachten, und wie merken wir, wenn wir die Grenze überschreiten?"
:::

:::solution Musterantwort
1. **Zwei Umfänge, ein System:** Basic Shipping und Advanced TM sind dasselbe embedded TM. Basic deckt einen einfachen Prozess ab, der LE-TRA entspricht: planen, ausschreiben, abrechnen.
2. **Lizenz:** Basic ist in SAP S/4HANA Enterprise Management enthalten. Advanced TM braucht zusätzlich Enhanced LOB Functions.
3. **Grenze:** Welche Funktion wozu gehört, steht in SAP Note 3065464. Der Optimierer gehört zu den Funktionen, die der Prüfbericht als Advanced-Nutzung prüft - also vor dem Einsatz die Note für euer Release lesen.
4. **Kontrolle:** Mit `/SCMTMS/AUDIT` seht ihr im Projekt und später im Betrieb, ob Advanced-Funktionen genutzt werden. SAP nutzt denselben Bericht bei Audits. Er ist eine Orientierung; einige Funktionen prüft er nicht.
:::

# Quellen

- U20 Mandant 510, gesehen am 03.12.2026: Transaktion `/SCMTMS/AUDIT` -> Programm `/SCMTMS/AUDIT_BASIC_ADVANCED`, Paket `/SCMTMS/AUDIT`, Textelemente, Prüfklassen `/SCMTMS/CL_AUDIT_CHECK_*`.
- [SAP-Hilfe: Report for Basic TM Usage vs. Advanced TM Usage (S/4HANA 2023)](https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/f5d3e1005efd4e86acf9a65abf428082/b5ba900c7c734f00a24fc76f580967ca.html)
- [SAP Learning: Positioning Transportation Management](https://learning.sap.com/courses/exploring-business-processes-for-supply-chain-execution-in-sap-s-4hana-cloud-private-edition/positioning-transportation-management)
- [SAP Learning S48600 U1: Explaining the TM Features and Functions](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/explaining-the-transportation-management-features-and-functions_a7ef29e3-a6f2-4509-91c1-ecabff590104)

## Karte
Frage: Welche 2 Umfänge gibt es für das embedded TM in S/4HANA?
Antwort:
- **Basic Shipping** (Basic TM)
- **Advanced TM** = SAP S/4HANA Supply Chain for Transportation Management
Quelle: SAP Learning "Positioning Transportation Management"; SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage"

## Karte
Frage: Welchem klassischen Prozess entspricht der Umfang von **Basic Shipping**?
Antwort: Dem klassischen Transport **LE-TRA**.
Erklärung: Basic TM nutzt festgelegte, begrenzte Funktionen von TM für einen einfachen Transportprozess.
Quelle: SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage"

## Karte
Frage: In welcher Lizenz ist **Basic TM** enthalten?
Antwort: In **SAP S/4HANA Enterprise Management**.
Quelle: SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage"

## Karte
Frage: Welche Lizenz braucht **Advanced TM** zusätzlich zu Enterprise Management?
Antwort: **SAP S/4HANA Enhanced LOB Functions**.
Quelle: SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage"

## Karte
Frage: Was kann man mit **Basic Shipping** laut SAP-Lernmaterial tun?
Antwort:
- Transportbedarf planen
- ausschreiben (Tendering)
- Frachtkosten abrechnen
- Frachtführer unter Beachtung von Gefahrgutvorschriften buchen
Quelle: SAP Learning "Positioning Transportation Management"

## Karte
Frage: In welcher Form steckt **LE-TRA** noch in S/4HANA?
Antwort: Als **Compatibility Package** - mit begrenztem Nutzungsrecht, nicht die Zielarchitektur.
Erklärung: Stichtag und Details in SAP Note 2269324 (Compatibility Scope Matrix); vor Kundenaussagen aktuell lesen.
Quelle: SAP Learning "Positioning Transportation Management"

## Karte
Frage: Mit welcher Transaktion prüft man, ob ein System Basic- oder Advanced-TM-Funktionen nutzt?
Antwort: `/SCMTMS/AUDIT`
Erklärung: Programm `/SCMTMS/AUDIT_BASIC_ADVANCED`.
Quelle: SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage"; U20 Mandant 510 gesehen

## Karte
Frage: Wofür ist die Transaktion `/SCMTMS/AUDIT`?
Antwort: Sie listet, welche TM-Objekte und -Funktionen ein System nutzt und ob sie zu **Basic TM** oder **Advanced TM** gehören.
Erklärung: Gedacht für Implementierungsprojekte; die SAP-Auditabteilung nutzt sie bei den regelmäßigen Audits. Nur zur Orientierung.
Quelle: SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage"

## Karte
Frage: Welche 2 Funktionen prüft `/SCMTMS/AUDIT` laut SAP-Hilfe zum Beispiel **nicht**?
Antwort:
- Embedded Analytics auf Basis von CDS
- Collaboration-Apps in TM
Quelle: SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage"

## Karte
Frage: In welcher SAP Note steht, welche Objekte und Funktionen zu Basic TM und welche zu Advanced TM gehören?
Antwort: SAP Note **3065464** (mit Anhängen)
Erklärung: Zum Audit-Bericht selbst: SAP Note 3289248.
Quelle: SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage"

## Karte
Frage: In welche 2 Bereiche gliedert `/SCMTMS/AUDIT` seine Prüfungen?
Antwort:
- Planning and Execution
- Charge Management and Settlement
Quelle: U20 Mandant 510, Textelemente von `/SCMTMS/AUDIT_BASIC_ADVANCED`

## Karte
Bereich: SAP TM > Technik
Frage: Wie ist die Prüflogik von `/SCMTMS/AUDIT` technisch aufgebaut?
Antwort: Je Funktion eine Prüfklasse `/SCMTMS/CL_AUDIT_CHECK_*` (Oberklasse `/SCMTMS/CL_AUDIT_CHECK`), registriert in der Factory `/SCMTMS/CL_AUDIT_CHECK_FACTORY`.
Erklärung: Beispiele: `..._OPTCONN` Optimierer, `..._STFPRO` Strategischer Frachteinkauf, `..._FWOMNGT` Forwarding Orders.
Quelle: U20 Mandant 510, Paket `/SCMTMS/AUDIT`
