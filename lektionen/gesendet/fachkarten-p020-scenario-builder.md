---
bereich: SAP TM > Prozess
lektion: P020 Scenario Builder
nummer: P020
stufe: 1
quellen: SAP Learning S48600 U4 L3 "Scenario Builder"; SAP-Hilfe "Scenario Builder" (S/4HANA, ab 1709 FPS01); U20 Mandant 510 (Paket /SCMTMS/SCENARIO_BUILDER, TSTC/TSTCT)
---

# Lernziel

Nach dieser Lektion kannst du erklären, wozu der Scenario Builder dient, wer ihn wie nutzt und welche Stamm- und Konfigurationsdaten eine Szenariovorlage enthalten kann.

# Wozu der Scenario Builder?

Wer TM testet, vorführt oder schult, braucht viele zusammenpassende Daten: Lokationen, Zonen, Lanes, Ressourcen, dazu Planungsprofile und Customizing. Der **Scenario Builder** legt solche Stamm- und Bewegungsdaten schnell an.

Zwei Rollen:

- **Administrator:** legt **Szenariovorlagen** an. Eine Vorlage enthält alle Daten, die man für ein Szenario in TM braucht: Systemobjekte und Customizing-Daten.
- **Tester:** durchsucht die Vorlagen und erzeugt daraus seine **eigene Kopie** der Szenariodaten. Er muss nicht mehr rätseln, welche Daten nötig sind, und spart Vorbereitungszeit.

:::important
Der Scenario Builder ist nur für Demo, Test und Proof of Concept gedacht, nicht für den produktiven Betrieb.
:::

# Die wichtigsten Eigenschaften

| Eigenschaft | Bedeutung |
|---|---|
| Alles in einer Vorlage | Customizing und verschiedene Systemobjekte in einer Vorlage |
| Wiederverwendbar | einmal angelegt, unbegrenzt nutzbar, von beliebig vielen Benutzern |
| Persönliche Kopie | jeder Benutzer erhält seine eigene Kopie; mehrere arbeiten gleichzeitig ohne Konflikte (Gruppentests, Workshops) |
| Portabel | Vorlagen herunterladen, teilen, lokal bearbeiten und wieder hochladen |

# Persönliche Präfixe

Damit sich Benutzer nicht stören, erzeugt jeder die Szenariodaten mit einem **persönlichen Präfix**, z. B. seinen Initialen oder seiner Benutzer-ID. So hat jeder seine eigene Version der Daten.

```diagram
Administrator : Szenariovorlage
> Tester A, Präfix "AP"
Daten AP...
> Tester B, Präfix "LK"
Daten LK...
```

# Mit oder ohne Beispieldaten

- **Mit Beispieldaten:** Das System erzeugt Beispieldaten; man erhält Excel-Dateien mit diesen Daten.
- **Ohne Beispieldaten:** Man erhält leere Excel-Dateien und füllt sie selbst.

# Was kann eine Vorlage enthalten?

**Stammdaten:**

- Lokationen
- Transportzonen
- Zuordnungen von Umschlagslokationen
- Fahrpläne
- Transportation Lanes
- Fahrzeugressourcen
- Standardrouten
- Geschäftspartner (nur TM-spezifische Daten)
- Materialien (nur TM-spezifische Daten)

**Konfigurationsobjekte:**

- Regeln für die Frachteinheitenbildung
- Selektionsprofile
- Terminierungseinstellungen
- Optimierereinstellungen
- Planungsprofile
- Kapazitätsauswahleinstellungen
- Customizing (BC-Sets)
- Reportvarianten

:::pitfall
Bei Geschäftspartnern und Materialien übernimmt der Scenario Builder laut Kurs nur die **TM-spezifischen** Daten, nicht den ganzen Stammsatz.
:::

# Im System

- SAP-Hilfe: Aufruf im Launchpad über die App **Scenario Builder**; Komponente `TM-BF-SB`; verfügbar ab SAP S/4HANA 1709 FPS01.
- U20 (Mandant 510): Transaktion `/SCMTMS/SB_REPORT` "Scenario-Builder-Programm" (Report `/SCMTMS/SB_SCENARIO_BUILDER`) und Transaktion `/SCMTMS/SB_BC_SET` "Scenario Builder: BC-Set anlegen". Die Objekte liegen im Paket `/SCMTMS/SCENARIO_BUILDER`.
- Nur ansehen, nichts erzeugen: Der Scenario Builder legt echte Daten im System an.

# Quiz

:::quiz
Frage: Wofür ist der Scenario Builder gedacht?
- [x] Demo, Test, Proof of Concept
- [ ] Datenmigration für den Produktivstart
- [ ] tägliche Stammdatenpflege
:::

:::quiz
Frage: Wie verhindert der Scenario Builder, dass sich mehrere Tester gegenseitig stören?
- [ ] durch Sperren der Vorlage
- [x] jeder erzeugt eine eigene Kopie der Daten mit persönlichem Präfix
- [ ] jeder Tester bekommt einen eigenen Mandanten
:::

:::quiz
Frage: Was erhält man, wenn man **ohne** Beispieldaten arbeitet?
- [ ] nichts, die Vorlage ist dann leer
- [x] leere Excel-Dateien zum Selbstbefüllen
- [ ] eine Kopie der Produktivdaten
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir schulen nächste Woche zwölf Disponenten. Jeder soll mit eigenen Lokationen, Lanes, Fahrzeugen und einem fertigen Planungsprofil üben, ohne den anderen die Daten zu verändern. Wie bereiten wir das schnell vor?"
:::

:::solution Musterantwort
1. **Vorlage:** Ein Administrator legt im Scenario Builder eine Szenariovorlage an, mit den Stammdaten (Lokationen, Transportation Lanes, Fahrzeugressourcen, ggf. Zonen und Standardrouten) und den Konfigurationsobjekten (FUB-Regel, Selektionsprofil, Planungsprofil, Optimierereinstellungen).
2. **Kopien:** Jeder Disponent erzeugt aus der Vorlage seine eigene Kopie der Daten mit persönlichem Präfix (z. B. Initialen). So arbeiten alle zwölf gleichzeitig ohne Konflikte.
3. **Wiederverwendung:** Die Vorlage bleibt und kann für die nächste Schulung wieder genutzt oder exportiert und lokal angepasst werden.
4. **Grenze:** nur im Schulungs- oder Testsystem; der Scenario Builder ist nicht für den produktiven Betrieb gedacht.
:::

# Quellen

- SAP Learning, S48600 Unit 4 Lesson 3 "Scenario Builder": https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/scenario-builder_d63c81cc-c32f-49b3-bda0-37d3a37547d2
- SAP-Hilfe, SAP S/4HANA: "Scenario Builder" (Feature-Beschreibung, TM-BF-SB): https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/4c6c3c99e6e94a92a626f424add61cba/2bef48c9f5d148cf8e1c6d6d471530f0.html
- U20 Mandant 510, gesehen am 04.12.2026: Paket `/SCMTMS/SCENARIO_BUILDER`, Report `/SCMTMS/SB_SCENARIO_BUILDER`, Transaktionen `/SCMTMS/SB_REPORT`, `/SCMTMS/SB_BC_SET` (TSTC, TSTCT).

## Karte
Frage: Wozu dient der Scenario Builder in TM?
Antwort: Er legt schnell Stamm- und Bewegungsdaten für Tests, Demos und Schulungen an.
Quelle: S48600 U4 L3; SAP-Hilfe "Scenario Builder"

## Karte
Frage: Welche zwei Rollen nennt der Kurs beim Scenario Builder, und was tut jede?
Antwort: Administrator legt Szenariovorlagen an; Tester erzeugt aus einer Vorlage seine eigene Kopie der Szenariodaten.
Quelle: S48600 U4 L3; SAP-Hilfe "Scenario Builder"

## Karte
Frage: Welche zwei Arten von Daten enthält eine Szenariovorlage?
Antwort: Systemobjekte und Customizing-Daten.
Quelle: S48600 U4 L3; SAP-Hilfe "Scenario Builder"

## Karte
Frage: Wofür ist der Scenario Builder ausdrücklich **nicht** gedacht?
Antwort: Für den produktiven Betrieb. Er ist nur für Demo, Test und Proof of Concept.
Quelle: S48600 U4 L3

## Karte
Frage: Wie können mehrere Benutzer gleichzeitig mit derselben Szenariovorlage arbeiten?
Antwort: Jeder erzeugt seine eigene Kopie der Daten mit einem persönlichen Präfix (z. B. Initialen oder Benutzer-ID).
Quelle: S48600 U4 L3; SAP-Hilfe "Scenario Builder"

## Karte
Frage: Was ist der Unterschied zwischen "mit Beispieldaten" und "ohne Beispieldaten"?
Antwort: Mit: das System erzeugt Beispieldaten, man erhält Excel-Dateien damit. Ohne: man erhält leere Excel-Dateien zum Selbstbefüllen.
Quelle: S48600 U4 L3

## Karte
Frage: Wie teilt man eine Szenariovorlage oder bearbeitet sie außerhalb des Systems?
Antwort: Vorlage herunterladen (exportieren), lokal bearbeiten und wieder hochladen.
Quelle: SAP-Hilfe "Scenario Builder"; S48600 U4 L3

## Karte
Frage: Nenne 5 Stammdatenobjekte, die der Scenario Builder unterstützt.
Antwort: z. B. Lokationen, Transportzonen, Transportation Lanes, Fahrzeugressourcen, Standardrouten.
Erklärung: Außerdem Umschlagslokationszuordnungen, Fahrpläne, Geschäftspartner und Materialien (diese beiden nur TM-spezifische Daten).
Quelle: S48600 U4 L3

## Karte
Frage: Welche Daten von Geschäftspartnern und Materialien übernimmt der Scenario Builder?
Antwort: Nur die TM-spezifischen Daten.
Quelle: S48600 U4 L3

## Karte
Frage: Nenne 4 Konfigurationsobjekte, die eine Szenariovorlage enthalten kann.
Antwort: z. B. FUB-Regeln, Selektionsprofile, Planungsprofile, Optimierereinstellungen.
Erklärung: Außerdem Terminierungseinstellungen, Kapazitätsauswahleinstellungen, Customizing (BC-Sets), Reportvarianten.
Quelle: S48600 U4 L3

## Karte
Frage: Wie bringt der Scenario Builder Customizing in eine Vorlage?
Antwort: Als BC-Sets. In U20 gibt es dafür die Transaktion `/SCMTMS/SB_BC_SET` "Scenario Builder: BC-Set anlegen".
Quelle: S48600 U4 L3; U20 Mandant 510, TSTCT

## Karte
Frage: Wie ruft man den Scenario Builder auf?
Antwort: Im Launchpad die App "Scenario Builder" (SAP-Hilfe); in U20 gibt es zusätzlich die Transaktion `/SCMTMS/SB_REPORT` (Scenario-Builder-Programm).
Quelle: SAP-Hilfe "Scenario Builder"; U20 Mandant 510, TSTC/TSTCT

## Karte
Frage: Ab welchem Release gibt es den Scenario Builder in S/4HANA, und unter welcher Komponente?
Antwort: Ab SAP S/4HANA 1709 FPS01, Komponente `TM-BF-SB`.
Quelle: SAP-Hilfe "Scenario Builder"
