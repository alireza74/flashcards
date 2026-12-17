---
bereich: SAP TM > Prozess
lektion: P038 Interaktiv planen 1: Drag and Drop, Kommandozeile, Strategien
nummer: P038
stufe: 3
quellen: SAP Learning S48600 U6 L3 "Planning Interactively", S4TM2 U5 L1 "Performing Interactive Planning"; SAP-Hilfe 2025 FPS02 "Manual Planning", "Command Line Planning"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie man im Transportation Cockpit manuell Freight Orders anlegt und ändert (Drag and Drop, mehrere Fenster, Kommandozeile), welche Planungsstrategien die manuelle Planung steuern und was Conversational Planning ist.

# Was manuelle Planung ist

Manuelle Planung findet im **Transportation Cockpit** statt. Man ordnet **Anforderungsbelege** (z. B. Freight Units) **Kapazitäten** (z. B. Fahrzeugressourcen) zu. Das System erzeugt daraus **Kapazitätsbelege** (z. B. Freight Orders), die man weiter bearbeitet, etwa Fahrer zuordnen oder Ladeplanung. Ordnet man FUs einem Container zu, entsteht eine **Container Unit**, die man direkt einem Freight Booking zuordnen kann.

Weitere Möglichkeiten laut Hilfe (Auswahl):

- Kapazitätsbelege direkt aus FUs anlegen oder aus Ressourcen, auch **leer** (ohne FU)
- Ergebnisse manueller oder automatischer Planung überschreiben, z. B. Fahrzeug, Carrier oder Abfahrtsdatum der FO
- mehrere alternative Transportvorschläge je FU erzeugen und einen wählen
- Lieferungsvorschläge erzeugen, Frachtkosten berechnen, Treibhausgasemissionen berechnen
- FU-Stufen mit **verschiedenen zahlenden Buchungskreisen** plant das System nicht auf denselben Frachtbeleg

:::pitfall
Die Hilfe betont: Werkzeuge und Prüfungen der manuellen Planung **unterstützen nur**. Für konsistente Planungsergebnisse bleibt der Planer verantwortlich.
:::

Voraussetzungen u. a.: Planungsstrategie im Planungsprofil, Freight-Order-, Freight-Booking- und TU-Typen im Customizing. Wer im Cockpit **Undo/Redo** nutzen will, pflegt die Customizing-Aktivität *Define Maximum Number of Consecutive Undo and Redo Actions* (Basic Functions > General Settings).

# Planungsstrategien für die manuelle Planung

Die Planungsstrategie legt fest, welche Schritte das System in welcher Reihenfolge ausführt; man gibt sie im **Planungsprofil** an.

| Strategie | Bedeutung (Kurs) | Text in U20 |
|---|---|---|
| VSRI_DEF | manuelle Planung | Default Interactive Planning Strategy |
| VSRI_SCH | manuelle Planung mit anschließender Terminierung | Interactive Planning and Scheduling |
| VSRI_1STEP | manuelle Planung mit Carrier Selection | Interactive Planning and Carrier Selection |
| VSS_EMBED | embedded; laut Kurs ohne die im Customizing definierten Terminierungs-Constraints | Scheduling (Embedded) |

In U20 (Tabelle `/SCTM/STRATM`) bestehen alle drei VSRI-Strategien aus den Methoden VSRI_PRE, VSRI und VSRI_POST. **VSRI_SCH** hat als vierten Schritt zusätzlich **VSRI_SCHED**, **VSRI_1STEP** zusätzlich **VSRI_TSPS**. Die VSRI-Strategien gehören zum Service VSR_INTER, VSS_EMBED zum Service VSS_SCH.

# Freight Order per Drag and Drop

- FU-Stufe auf eine Ressource ziehen - oder Ressource auf die FU-Stufe - erzeugt eine **neue FO**.
- FU auf ein Freight Booking ziehen: Die FU kommt in das Booking.
- FU auf eine bestehende FO ziehen: Die FO wird erweitert.
- FUs lassen sich von einem Frachtbeleg in einen anderen umhängen; man kann zwischen Hierarchieebenen ziehen.

Die wichtigsten Drag-and-Drop-Funktionen:

1. relative **Stoppfolge** einer FO oder TU ändern
2. einen Stopp einem anderen Fahrzeug, einer anderen FO oder TU zuordnen
3. FO oder TU **umterminieren**
4. FO oder TU einer Ressource (LKW, Trailer) zuordnen

# Mehrere Fenster

Das Cockpit läuft in mehreren Fenstern auf bis zu drei Bildschirmen, je Bildschirm mit eigenem Layout. Man zieht aus jeder Liste oder Hierarchie eines Fensters in jede eines anderen. Aktionen der **globalen Toolbar** (Undo, Redo, Ausgewählte zuordnen, Karte aktualisieren, Optimierung) berücksichtigen die Auswahl **aus allen Fenstern**; eine Änderung in einem Fenster aktualisiert die anderen.

# Kommandozeile

Die Kommandozeile erlaubt Planung **ohne Maus**. Jedes Element im Cockpit hat einen **Index** (Element-ID), der eindeutig ist: Eine Nummer, die eine FU trägt, trägt keine Ressource. Fahrzeugressourcen bekommen niedrige Nummern, damit man sie sich merken kann.

Syntax: `<Quell-Index> - <Ziel-Index>`. Beispiel: FUs mit Index 5, 6 und 7 auf das Fahrzeug mit Index 2:

`5 6 7 - 2`

Nach Enter entsteht eine FO mit diesen Stufen und dem Fahrzeug. Mehrere Befehle trennt man mit `+`; sie werden nacheinander abgearbeitet.

Voraussetzungen: Kommandozeile im **Seitenlayout** aktiviert (App *Define Page Layouts for Transportation Cockpit*) und **Index-Spalte** für FU-Stufen und Fahrzeuge eingeblendet.

# Automatisch aus dem Cockpit und Conversational Planning

Auch automatisch plant man aus dem Cockpit: Transportvorschläge oder Optimierer. Der Optimierer schreibt ein Protokoll, das man mit dem **Explanation Tool** auswertet.

**Conversational Planning with AI** ist im Cockpit eingebettet (für KI-Funktionen gelten vertragliche Voraussetzungen). Befehle werden getippt oder gesprochen; man löst UI-Aktionen aus, gibt mehrere Befehle und ruft Planungskontext ab, der im Cockpit evtl. nicht angezeigt wird. Auch Wissen, das nur ein LLM hat, fließt ein. Kursbeispiel: "Plane alle Produkte, die gekühlt nach Berlin müssen, auf den kleinsten LKW."

# Quiz

:::quiz
Frage: Was passiert, wenn man eine FU-Stufe auf eine Fahrzeugressource zieht?
- [x] Es entsteht eine neue Freight Order.
- [ ] Die FU wird einem Freight Booking zugeordnet.
- [ ] Die FU wird neu aufgebaut.
:::

:::quiz
Frage: Was bewirkt der Befehl `5 6 7 - 2` in der Kommandozeile?
- [ ] Er plant die FU mit Index 2 auf die Fahrzeuge 5, 6 und 7.
- [x] Er plant die FUs mit Index 5, 6 und 7 auf das Fahrzeug mit Index 2.
- [ ] Er löscht die FOs 5 bis 7.
:::

:::quiz
Frage: Welche Strategie terminiert nach der manuellen Planung?
- [ ] VSRI_DEF
- [x] VSRI_SCH
- [ ] VSRI_1STEP
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Disponenten planen viel per Tastatur und wollen nach dem Zuordnen sofort terminierte FOs. Manche arbeiten mit drei Monitoren und wollen FUs von einem Bildschirm auf LKW im anderen ziehen. Was müssen wir einstellen?"
:::

:::solution Musterantwort
1. **Strategie:** Im Planungsprofil VSRI_SCH (manuelle Planung mit anschließender Terminierung) statt VSRI_DEF.
2. **Tastatur:** Kommandozeile im Seitenlayout aktivieren und die Index-Spalte für FU-Stufen und Fahrzeuge einblenden; Befehl z. B. `5 6 7 - 2`, mehrere Befehle mit `+`.
3. **Mehrere Monitore:** Cockpit in mehreren Fenstern auf bis zu drei Bildschirmen, je Bildschirm eigenes Layout; Drag and Drop zwischen Fenstern geht, Änderungen aktualisieren alle Fenster.
4. **Hinweis:** Die Prüfungen unterstützen nur; die Verantwortung für konsistente Ergebnisse bleibt beim Planer.
:::

# Quellen

- SAP Learning, Kurs S48600 "Exploring Business Processes in SAP S/4HANA, Transportation Management", Unit 6, Lektion "Planning Interactively", gelesen am 10.12.2026.
- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 5, Lektion "Performing Interactive Planning", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "Manual Planning", "Command Line Planning", gelesen am 10.12.2026.
- U20 Mandant 510: `/SCTM/STRATHDT`, `/SCTM/STRATM`, gelesen am 10.12.2026.

## Karte
Frage: Was tut man bei der manuellen Planung im Transportation Cockpit?
Antwort: Anforderungsbelege (z. B. FUs) Kapazitäten (z. B. Fahrzeugressourcen) zuordnen; das System erzeugt Kapazitätsbelege (z. B. FOs).
Quelle: SAP Learning S4TM2 U5 L1; SAP-Hilfe "Manual Planning"

## Karte
Frage: Was entsteht, wenn man FUs manuell einem Container zuordnet?
Antwort: Eine Container Unit, die man direkt einem Freight Booking zuordnen kann.
Quelle: SAP-Hilfe "Manual Planning"

## Karte
Frage: Wo legt man fest, welche Planungsstrategie die manuelle Planung nutzt?
Antwort: Im Planungsprofil.
Quelle: SAP Learning S4TM2 U5 L1; SAP-Hilfe "Manual Planning"

## Karte
Frage: Was unterscheidet VSRI_DEF, VSRI_SCH und VSRI_1STEP?
Antwort: VSRI_DEF manuelle Planung; VSRI_SCH zusätzlich anschließende Terminierung; VSRI_1STEP zusätzlich Carrier Selection.
Quelle: SAP Learning S4TM2 U5 L1; U20 510 /SCTM/STRATHDT

## Karte
Frage: Welche Methoden hat VSRI_SCH in U20, und welche fehlt VSRI_DEF?
Antwort: VSRI_PRE, VSRI, VSRI_POST und zusätzlich VSRI_SCHED; VSRI_DEF fehlt VSRI_SCHED.
Quelle: U20 510 /SCTM/STRATM

## Karte
Frage: Wer ist laut Hilfe für konsistente Ergebnisse der manuellen Planung verantwortlich?
Antwort: Der Planer; Werkzeuge und Prüfungen unterstützen nur.
Quelle: SAP-Hilfe "Manual Planning"

## Karte
Frage: Was bewirken die drei Drag-and-Drop-Ziele Ressource, Freight Booking und Freight Order für eine FU?
Antwort: Ressource: neue FO; Freight Booking: FU kommt ins Booking; FO: die FO wird erweitert.
Quelle: SAP Learning S48600 U6 L3

## Karte
Frage: Welche vier Hauptfunktionen hat Drag and Drop laut Kurs?
Antwort: Stoppfolge einer FO/TU ändern, Stopp auf anderes Fahrzeug/FO/TU umhängen, FO/TU umterminieren, FO/TU einer Ressource zuordnen.
Quelle: SAP Learning S4TM2 U5 L1

## Karte
Frage: Was gilt für die globale Toolbar, wenn das Cockpit in mehreren Fenstern läuft?
Antwort: Ihre Aktionen (z. B. Undo, Redo, Zuordnen, Optimierung) berücksichtigen die Auswahl aus allen Fenstern; Änderungen aktualisieren alle Fenster.
Quelle: SAP Learning S4TM2 U5 L1

## Karte
Frage: Wie lautet die Syntax der Kommandozeile im Cockpit?
Antwort: <Quell-Index> - <Ziel-Index>, z. B. "5 6 7 - 2"; mehrere Befehle mit + getrennt, nacheinander abgearbeitet.
Quelle: SAP-Hilfe "Command Line Planning"

## Karte
Frage: Welche Voraussetzungen hat die Kommandozeilen-Planung?
Antwort: Kommandozeile im Seitenlayout des Cockpits aktiviert und Index-Spalte für FU-Stufen und Fahrzeuge eingeblendet.
Quelle: SAP Learning S4TM2 U5 L1; SAP-Hilfe "Command Line Planning"

## Karte
Frage: Warum bekommen Fahrzeugressourcen in der Kommandozeile niedrige Indexnummern?
Antwort: Damit der Planer sie sich leicht merken kann.
Quelle: SAP Learning S4TM2 U5 L1

## Karte
Frage: Womit wertet man das Protokoll des Optimierers aus?
Antwort: Mit dem Explanation Tool.
Quelle: SAP Learning S48600 U6 L3

## Karte
Frage: Was ist Conversational Planning with AI?
Antwort: Eine im Cockpit eingebettete Eingabe in natürlicher Sprache (getippt oder gesprochen), die UI-Aktionen ausführt, mehrere Befehle verarbeitet und Planungskontext abruft.
Quelle: SAP Learning S48600 U6 L3
