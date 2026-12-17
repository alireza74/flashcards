---
bereich: SAP TM > Prozess
lektion: P036 Planungsprofil und weitere Profile
nummer: P036
stufe: 3
quellen: SAP Learning S4TM2 U4 L2 "Selection and Planning Profiles"; SAP Learning S48600 U6 L2 "Defining Planning Processes"; SAP-Hilfe S/4HANA 2025 FPS02 "Planning Profile"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, wofür ein Planungsprofil nötig ist, welche Einstellungen (Subprofile) daran hängen, wie Planungshorizont und Belegartfindung funktionieren und welche Standardstrategien SAP liefert.

# Was ist ein Planungsprofil?

Das Planungsprofil ist eine **benutzerspezifische Gruppierung von Parametern** für die Transportplanung. Es beantwortet die Frage **"Wie wird geplant?"** und steuert das Ergebnis der Planung.

Ein Planungsprofil **muss** angegeben werden für den Optimierer-Lauf im Hintergrund und für die interaktive (manuelle) Planung im Transportation Cockpit. Laut SAP-Hilfe wirkt es bei manueller Planung, Ladeplanung und VSR-Optimierung, interaktiv wie im Hintergrund.

Ein Planungsprofil wird als **Standardprofil** gewählt: Findet das System kein Planungsprofil, nimmt es dessen Werte. Berechtigungsobjekt für Änderung und Nutzung: **T_PRFOPPID**. Angelegt wird es mit der App **Create Planning Profile**.

# Aufbau: Profil plus Subprofile

Das Planungsprofil besteht aus einer Reihe von **Einstellungen (Subprofilen)**, für die es jeweils eigene Apps gibt. Jede Einstellung wird unabhängig gepflegt und kann in mehreren Planungsprofilen verwendet werden. Bei der Zuordnung legt man je Subprofil fest, ob es in Planungssitzungen geändert werden darf; ausgenommen sind Selektionsprofile und Carrier-Selection-Einstellungen.

Direkt im Planungsprofil stehen u. a.:

- **Planungshorizont:** Zeitraum, in dem die Planung **neue Frachtbelege** anlegen darf, in Tagen, Stunden und Minuten. Er beginnt bei der aktuellen Systemzeit, außer es ist ein Offset in die Vergangenheit oder Zukunft definiert.
- **Parallelverarbeitungsprofile:** verkürzen die Laufzeit großer Optimierungen; im Customizing definiert, z. B. für die Entfernungs- und Dauerermittlung.
- **Planungsstrategien** (siehe unten).

:::pitfall
Bedarfshorizont (Selektionsprofil, P035) und Planungshorizont (Planungsprofil) nicht verwechseln: Der eine bestimmt, welche Bedarfe selektiert werden, der andere, in welchem Zeitraum neue Frachtbelege entstehen dürfen.
:::

# Belegartfindung

Welche Freight-Order- bzw. Freight-Booking-Art bei der Planung entsteht (manuell oder per VSR), wird je Planungsprofil auf eine von drei Arten bestimmt:

1. Default-Art aus dem Customizing,
2. Art direkt im Planungsprofil,
3. per **Bedingung**.

In der SAP-Hilfe heißt das **Capacity Document Creation Settings**; dort trägt man zusätzlich ein **Requirement Grouping Profile** ein.

# Die Einstellungen im Überblick

| Einstellung | Inhalt |
|---|---|
| Kapazitätsselektion | welche Fahrzeugressourcen, Container, Fahrer und Fahrpläne gewählt werden, z. B. nach Lokation, Equipment-Typ, ID, Planungssperre, Eigentümer |
| Kapazitätsverfügbarkeit | Verfügbarkeit von Ressourcen und Equipment-Typen über Schichtfolgen und Fabrikkalender |
| Optimierer | Laufzeit, max. Umschlagorte und -prozesse, FO-Bildungsregel, grob oder detailliert, Process-Controller-Strategie, Transportvorschläge |
| Ladeplanung | Laufzeit, Strategie, Regeln, z. B. max. Höhenunterschied zwischen Stapeln einer Reihe |
| Restriktionen und Kosten | Kosten zu FUs und Transportmitteln, z. B. Früh- und Verspätungskosten |
| Inkompatibilität | Inkompatibilitäten; für manuelle Planung: verletzen erlaubt, verboten oder mit Warnung |
| Carrier Selection | z. B. Transportation Allocations oder Business Shares |
| Manuelle Planung | Zuordnen und Aufheben von Belegen zu Kapazitätsbelegen, Ressourcen und Referenzbelege, Fahrer, Lösen von Warnungen |
| Terminierung | Lade- und Entladedauern; Vorwärts- oder Rückwärtsterminierung |
| Unified Package Building | UPB-Profil für die späte Paketbildung |
| Transportation Cockpit | Verhalten des Cockpits, z. B. Kontextermittlung |

## Kapazitätsselektion und ADR

Für Ressourcen mit **ADR-Limit** berücksichtigt die VSR-Optimierung die ADR-Punkte der Ressource. ADR ist das internationale Abkommen über Gefahrguttransporte auf der Straße; bis höchstens 1000 Punkten greift eine Freistellung. Außerdem lässt sich steuern, wie Ressourcen mit Planungssperre in der Ressourcenliste des Cockpits erscheinen.

## Optimierer und VSR

In den erweiterten Optimierer-Einstellungen legt man fest, ob Transportvorschläge die **niedrigsten Kosten** oder die **kürzeste Dauer** anstreben, wie stark Varianz bei Frachtführern, Routen und Abfahrtsterminen gewichtet wird, ob Kapazitätsrestriktionen je Verkehrsträger gelten und ob z. B. Kapazität oder ADR-Limit einer Ressource ignoriert werden.

Die VSR-Optimierung erzeugt einen Transportplan aus geplanten Freight Orders. Vorhandene FOs (aus früheren Läufen oder manueller Planung) dienen als Startlösung, die sie verändert, etwa indem eine FU auf eine andere Kapazität wandert. Ziel ist **minimale Gesamtkosten unter Einhaltung der Restriktionen**; am Ende kommt die beste gefundene Lösung. Je FU können mehrere alternative Transportvorschläge entstehen. Das Ergebnis erklärt das Erklärungswerkzeug.

## Restriktionen und Kosten

Diese Kosten sind meist **keine echten Kosten**, sondern Stellschrauben für das Optimierungsergebnis.

## Carrier Selection

Der Kurs nennt als Strategie TSPS_DEF und Ranglisten nach Kosten, Priorität, Kosten+Priorität oder Kosten*Priorität. Beispiel (kleinerer Wert = besserer Rang):

| Frachtführer | Kosten | Priorität | Kosten+Priorität | Kosten*Priorität |
|---|---|---|---|---|
| Carrier 1 | 1000 | 20 | 1020 | 20000 |
| Carrier 2 | 1100 | 10 | 1110 | 11000 |
| Carrier 3 | 1200 | 30 | 1230 | 36000 |

Mit Kosten+Priorität liegt Carrier 1 vorn, mit Kosten*Priorität Carrier 2.

# Standardstrategien

Strategien bestehen aus Programmen (Methoden). SAP liefert Standardstrategien; eigene legt man über den Process Controller an oder ergänzt Methoden.

| Funktion | Standardstrategie laut SAP-Hilfe 2025 |
|---|---|
| Manuelle Planung | VSRI_SCH |
| Terminierung | VSS_EMBED |
| Prüfungen (Kapazität, Inkompatibilität, Mehrfachressourcen, Gefahrgut) | VSR_CHECK |
| VSR-Optimierung, Transportvorschläge | VSR_DEF, VSR_1STEP |
| Ladeplanung | ALP_DEF |

Mit **VSR_1STEP** steuert man, ob direkt nach der VSR-Optimierung die Carrier Selection läuft.

:::important
Der Kurs S4TM2 nennt für Terminierung VSS_DEF und für Ladeoptimierung ALC_DEF, die SAP-Hilfe 2025 VSS_EMBED und ALP_DEF. In U20 (Tabelle `/SCTM/STRATHDT`) gibt es alle vier: VSS_DEF "Scheduling (Optimizer Server)", VSS_EMBED "Scheduling (Embedded)", ALC_DEF "Default Strategy for TM Load Consolidation", ALP_DEF "Default strategy for TM Automatic Load Planning".
:::

# Quiz

:::quiz
Frage: Wofür muss ein Planungsprofil angegeben werden?
- [ ] nur für die VSR-Optimierung im Hintergrund
- [x] für den Optimierer-Lauf im Hintergrund und für die interaktive Planung im Cockpit
- [ ] nur für die Carrier Selection
:::

:::quiz
Frage: Was legt der Planungshorizont fest?
- [ ] welche Freight Units selektiert werden
- [x] in welchem Zeitraum die Planung neue Frachtbelege anlegen darf
- [ ] wie lange der Optimierer läuft
:::

:::quiz
Frage: Was sind die Kosten in den Einstellungen "Restriktionen und Kosten" meist?
- [ ] die echten Frachtkosten aus dem Charge Management
- [x] Steuergrößen für das Optimierungsergebnis, z. B. Früh- und Verspätungskosten
- [ ] Kosten der Carrier Selection
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Planer sollen im Cockpit nur LKW aus dem eigenen Werk sehen, die Optimierung soll bei Transportvorschlägen auf kurze Laufzeit statt niedrige Kosten zielen, und gleich danach soll ein Frachtführer gewählt werden. Wo stellen wir das ein?"
:::

:::solution Musterantwort
1. Alles hängt am **Planungsprofil** (App Create Planning Profile), das im Cockpit und für Hintergrundläufe angegeben werden muss.
2. **Kapazitätsselektionseinstellungen:** Ressourcen z. B. nach Lokation (Werk) und Equipment-Typ einschränken.
3. **Optimierer-Einstellungen**, erweiterte Einstellungen: Ziel kürzeste Transportdauer statt niedrigster Kosten.
4. Optimierer-Strategie **VSR_1STEP**: Carrier Selection direkt nach der VSR-Optimierung; die Regeln dafür in den **Carrier-Selection-Einstellungen** (z. B. Business Shares oder Transportation Allocations).
5. Die Einstellungen sind eigene Subprofile und können in anderen Planungsprofilen wiederverwendet werden.
:::

# Quellen

- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 4, Lektion "Selection and Planning Profiles", gelesen am 10.12.2026.
- SAP Learning, Kurs S48600 "Exploring Business Processes in SAP S/4HANA, Transportation Management", Unit 6, Lektion "Defining Planning Processes", gelesen am 05.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, "Planning Profile", gelesen am 10.12.2026.
- U20 Mandant 510: Tabelle `/SCTM/STRATHDT` (Texte der Process-Controller-Strategien), gelesen am 10.12.2026.

## Karte
Frage: Was ist ein Planungsprofil in TM?
Antwort: Eine benutzerspezifische Gruppierung von Parametern für die Transportplanung; es legt fest, wie geplant wird.
Quelle: SAP-Hilfe 2025 FPS02 "Planning Profile"; SAP Learning S4TM2 U4 L2

## Karte
Frage: Was passiert, wenn das System kein Planungsprofil findet?
Antwort: Es nimmt die Werte des als Standardprofil gewählten Planungsprofils.
Quelle: SAP-Hilfe 2025 FPS02 "Planning Profile"

## Karte
Frage: Mit welchem Berechtigungsobjekt prüft man Planungsprofile?
Antwort: T_PRFOPPID.
Quelle: SAP-Hilfe 2025 FPS02 "Planning Profile"

## Karte
Frage: Welche Subprofile darf man nicht für Änderungen in Planungssitzungen freigeben?
Antwort: Selektionsprofile und Carrier-Selection-Einstellungen; für alle anderen ist es je Subprofil einstellbar.
Quelle: SAP-Hilfe 2025 FPS02 "Planning Profile"

## Karte
Frage: Was ist der Planungshorizont, und wo beginnt er?
Antwort: Der Zeitraum, in dem die Planung neue Frachtbelege anlegen darf (Tage, Stunden, Minuten); er beginnt bei der aktuellen Systemzeit, außer es ist ein Offset definiert.
Quelle: SAP Learning S4TM2 U4 L2

## Karte
Frage: Auf welche drei Arten wird die FO- bzw. FB-Art bei der Planung bestimmt?
Antwort: Default-Art aus dem Customizing, Art direkt im Planungsprofil, oder per Bedingung.
Quelle: SAP Learning S4TM2 U4 L2

## Karte
Frage: Was regeln die Capacity Document Creation Settings?
Antwort: Die Standardbelegart oder eine Bedingung zu ihrer Findung, dazu ein Requirement Grouping Profile.
Quelle: SAP-Hilfe 2025 FPS02 "Planning Profile"

## Karte
Frage: Was berücksichtigt VSR bei Ressourcen mit ADR-Limit?
Antwort: Die ADR-Punkte der Ressource während des Optimierungslaufs.
Quelle: SAP Learning S4TM2 U4 L2; SAP-Hilfe 2025 FPS02 "Planning Profile"

## Karte
Frage: Was kann man in den erweiterten Optimierer-Einstellungen für Transportvorschläge wählen?
Antwort: Ziel niedrigste Kosten oder kürzeste Dauer, Gewichtung der Varianz von Frachtführern, Routen und Abfahrtsterminen, Kapazitätsrestriktionen je Verkehrsträger, Ignorieren von Kapazität oder ADR-Limit.
Quelle: SAP Learning S4TM2 U4 L2; SAP-Hilfe 2025 FPS02 "Planning Profile"

## Karte
Frage: Was optimiert die VSR-Optimierung, und was liefert sie?
Antwort: Minimale Gesamtkosten unter Einhaltung der Restriktionen; am Ende die beste gefundene Lösung, je FU optional mehrere alternative Transportvorschläge.
Quelle: SAP Learning S4TM2 U4 L2

## Karte
Frage: Was sind die Kosten in den Einstellungen "Restriktionen und Kosten"?
Antwort: Meist keine echten Kosten, sondern Steuergrößen für das Optimierungsergebnis, z. B. Früh- und Verspätungskosten.
Quelle: SAP Learning S4TM2 U4 L2; SAP-Hilfe 2025 FPS02 "Planning Profile"

## Karte
Frage: Welche Standardstrategien nennt die SAP-Hilfe 2025 für manuelle Planung, Prüfungen und VSR-Optimierung?
Antwort: Manuelle Planung VSRI_SCH, Prüfungen VSR_CHECK, VSR-Optimierung VSR_DEF und VSR_1STEP.
Quelle: SAP-Hilfe 2025 FPS02 "Planning Profile"

## Karte
Frage: Worin unterscheiden sich VSS_DEF und VSS_EMBED sowie ALC_DEF und ALP_DEF?
Antwort: VSS_DEF = Terminierung über den Optimizer-Server, VSS_EMBED = eingebettete Terminierung; ALC_DEF = Ladekonsolidierung, ALP_DEF = automatische Ladeplanung.
Quelle: U20 510 Tabelle /SCTM/STRATHDT

## Karte
Frage: Wozu dient die Strategie VSR_1STEP?
Antwort: Damit läuft die Carrier Selection direkt nach der VSR-Optimierung.
Quelle: SAP Learning S4TM2 U4 L2
