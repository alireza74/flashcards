---
bereich: SAP TM > Prozess
lektion: P042 VSR-Optimierer: Einstellungen und Hintergrundplanung
nummer: P042
stufe: 3
quellen: SAP Learning S4TM2 U6 L1 "Plan with the VSR Optimizer", S48600 U6 L4 "Planning Automatically Using the Optimizer and Proposal"; SAP-Hilfe 2025 FPS02 "VSR Optimization", "Constraints and Costs Settings", "Incremental Planning", "Planning Run", "Explanation Tool"
---

# Lernziel

Nach dieser Lektion kannst du die Einstellungen nennen, die ein VSR-Lauf braucht, die Kosten in den Constraints and Costs Settings erklären, die Arten der inkrementellen Planung unterscheiden, den Optimierer im Hintergrund starten und seine Ergebnisse mit dem Explanation Tool analysieren.

# Was ein VSR-Lauf braucht

- **Verbindung** zum Optimierungsserver (RCCF: Cross-Application Components > Remote Control and Communication Framework > Administration > Settings > Edit Destinations)
- **Planungsprofil** mit:
  - Optimizer Settings (u. a. Planungsstrategie)
  - Constraints and Costs Settings
  - Capacity Selection Settings
  - optional: Selektionsprofil für FOs/Buchungen, Inkompatibilitäten, für One-Step-Planung Carrier Selection Settings
- **Transportation Lanes**; bei Multimodal Umschlagorte oder Default Routes
- optional die BAdIs **VSR Optimizer Preprocessing** und **Postprocessing**

# Constraints and Costs Settings

Die Kosten sind **keine echten Kosten** und haben keine Währung; sie lenken die Optimierung. Beispiel: höhere Spät- als Frühkosten heißt "lieber früher liefern".

**Nichtlieferkosten** sind fachlich Pflicht: Ohne sie liefert der Optimierer nichts, weil das die billigste Lösung ist. Nichtliefer-, Früh- und Spätkosten gelten je Anforderungsbeleg (FU, Container-, Railcar-Unit, Consignment Order), direkt oder per Bedingung `/SCMTMS/FU_PNLT_COST`.

**Fixkosten** fallen einmal je genutzter Kapazität an, bei Fahrplänen je Abfahrt. Fixkosten je Fahrzeugressource führen zu möglichst wenigen Fahrzeugen.

**Variable Kosten** je Dimension, inklusive Leerfahrten:

| Dimension | Wichtig |
|---|---|
| Dauer | Kosten, Maximalwert, Einheit (ohne Einheit Sekunden); max. Dauer zwischen erstem und letztem Abhol- bzw. Lieferstopp |
| Distanz | Basis Planungsprofil, Lane oder beides; ohne Einheit Kilometer |
| Menge je Distanz | Einheit Pflicht, kein Maximalwert; distanzunabhängig oder mal Distanz |
| Zwischenstopp | max. Anzahl, Kosten je Stopp, max. Abhol- und Lieferstopps |

Bei den Stopps zählen Start und Ziel nicht mit; laut Kurs pflegt man "Anzahl Stopps plus eins".

# Routen- oder zielbasierte Distanzkosten

- **Routenbasiert:** Distanz je Stufe mal Kostenfaktor der Stufe, aufsummiert.
- **Zielbasiert:** Gesamtdistanz mal Faktor der **direkten Lane** zwischen erstem und letztem Stopp (die direkte Lane muss existieren).

Hilfe-Beispiel: New York - Chicago 800 (Faktor 3), Chicago - Minneapolis 400 (Faktor 4), Faktor New York - Minneapolis 2.

- routenbasiert: 800 x 3 + 400 x 4 = **4000**
- zielbasiert: (800 + 400) x 2 = **2400**

Laut Kurs nutzt man in Nordamerika oft zielbasierte, in Europa vor allem routenbasierte Distanzkosten.

# Auslastung, Faktoren, CO2

- **Mindestzielauslastung** in % für Straßen-FOs, hart oder weich. Weich: Warnung; die Einstellung steuert, ob FOs unter Ziel behalten oder gelöscht werden. Hart: FUs bleiben ggf. ungeplant. Keine Bedingung im Algorithmus, sondern eine **Prüfung des Ergebnisses**.
- **Kostenfaktoren** je Verkehrsmittel gewichten die Früh- und Spätkosten der FU.
- **Treibhausgas-Kosten** (CO2-Äquivalente) setzen die Priorität von Emissionen.
- **Kapazitätsanpassung** für Masse, Volumen, normierte Menge - nur bei VSR und Transportvorschlag.

# Inkrementelle Planung

In den Optimizer Settings legt man fest, ob VSR bestehende Frachtbelege löschen darf:

| Option | Wirkung |
|---|---|
| ohne inkrementelle Planung | löscht bestehende Frachtbelege und legt neue an |
| mit inkrementeller Planung | darf nicht löschen; ergänzt bestehende, sonst neue Belege |
| ohne neue Lokationen | nur zuordnen, wenn Kapazität und Lokationsfolge passen (A->C passt in A->B->C) |
| ohne neue Kapazitätsbelege | füllt nur bestehende; FUs bleiben ggf. ungeplant |
| mit Änderung der Lokationsfolge | darf die Folge umstellen; erste und letzte Lokation bleiben fest |

Mehr Kontrolle gibt ein BAdI vor dem Optimiereraufruf (je FO); der Kurs verweist auf Hinweis 1866364.

# Interaktiv oder im Hintergrund

**Interaktiv:** im Transportation Cockpit mit *Optimizer Planning* - für alle Einträge, nur markierte (ohne markierte Kapazität zählen alle) oder markierte plus alle Ressourcen.

**Hintergrund** (typisch für größere Volumen): Report **/SCMTMS/PLN_OPT** (Planning Run) mit

- Selektionsprofilen und Planungsprofil
- Simulationslauf (Ergebnis wird nicht gesichert)
- Kontextbestimmung für Ressourcen/Belege und für Default-Fahrer

Der Report ruft den Optimierer nach der Strategie der Optimizer Settings. Log: Objekt `/SCMTMS/TMS`, im Hintergrund Unterobjekt `BP`. Parallele Sitzungen nur mit Parallelverarbeitungsprofil im Planungsprofil.

Einen laufenden Lauf bricht man über RCCF > Administration > Display Active Session ab.

# Explanation Tool

- Voraussetzung: User-Parameter **/SCMTMS/EXP = X** (Protokoll für interaktive Läufe), Berechtigung T_EXP_USR.
- Aufruf: Cockpit > *Explanation*.
- Inhalt: Input (Belege, Netz, Ressourcen), Ergebnis (Status, Gründe für Nichtlieferung), Lösungsübersicht mit Kostenaufschlüsselung und Auslastung.
- Eigene Funktionen per BAdI `/SCMTMS/PLN_EXP`; Löschprogramm `/SCMTMS/PLN_EXP_DELETE` regelmäßig einplanen.

:::pitfall
FU-Größe: Die Hilfe empfiehlt einen Mittelweg. 20 t Mehl in 1-kg-Paketen weder als eine 20-t-FU noch als 20.000 FUs zu 1 kg anlegen - große FUs planen sich einfacher, sehr viele kleine erschweren die Optimierung.
:::

# Quiz

:::quiz
Frage: Warum muss man Nichtlieferkosten pflegen?
- [ ] Weil sonst der Report /SCMTMS/PLN_OPT nicht startet
- [x] Weil sonst Nichtliefern die billigste Lösung ist
- [ ] Weil sie die Fixkosten ersetzen
:::

:::quiz
Frage: Welche Option der inkrementellen Planung lässt FUs eher ungeplant?
- [ ] mit Änderung der Lokationsfolge
- [x] ohne neue Kapazitätsbelege
- [ ] ohne inkrementelle Planung
:::

:::quiz
Frage: Was muss gesetzt sein, damit ein interaktiver Lauf im Explanation Tool protokolliert wird?
- [x] User-Parameter /SCMTMS/EXP = X
- [ ] User-Parameter /SCMTMS/SCH_FORCE = X
- [ ] Simulationslauf in /SCMTMS/PLN_OPT
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir wollen nachts automatisch planen, aber die FOs, die unsere Disponenten tagsüber schon gebaut haben, dürfen nicht gelöscht werden. Lkw unter 70 % Auslastung wollen wir gar nicht erst sehen. Und wenn der Optimierer eine Sendung nicht plant, wollen wir verstehen warum."
:::

:::solution Musterantwort
1. **Nachtlauf:** Report /SCMTMS/PLN_OPT im Hintergrund mit Selektionsprofilen und Planungsprofil einplanen; vorher ggf. als Simulationslauf testen. Log unter /SCMTMS/TMS, Unterobjekt BP.
2. **Bestehende FOs schützen:** in den Optimizer Settings inkrementelle Planung wählen - VSR darf nicht löschen, nur ergänzen; je nach Wunsch ohne neue Lokationen oder mit Änderung der Lokationsfolge (erste/letzte Lokation fest).
3. **Mindestauslastung:** in den Constraints and Costs Settings 70 % als harte Mindestzielauslastung; das ist eine Prüfung des Ergebnisses, FUs können ungeplant bleiben.
4. **Warum nicht geplant:** Explanation Tool (Cockpit > Explanation, User-Parameter /SCMTMS/EXP = X für interaktive Läufe); es zeigt Gründe für Nichtlieferung und die Kosten. Zudem Nichtlieferkosten prüfen.
:::

# Quellen

- SAP Learning, Kurs S4TM2, Unit 6, Lektion "Plan with the VSR Optimizer", gelesen am 10.12.2026.
- SAP Learning, Kurs S48600, Unit 6, Lektion "Planning Automatically Using the Optimizer and Proposal", gelesen am 10.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, Transportation Management: "VSR Optimization", "Constraints and Costs Settings", "Incremental Planning", "Planning Run", "Explanation Tool", gelesen am 10.12.2026.

## Karte
Frage: Welche drei Einstellungen ordnet man dem Planungsprofil für VSR mindestens zu?
Antwort: Optimizer Settings (mit Planungsstrategie), Constraints and Costs Settings, Capacity Selection Settings.
Quelle: SAP-Hilfe "VSR Optimization"

## Karte
Frage: Sind die Kosten der Constraints and Costs Settings echte Kosten?
Antwort: Nein, interne Kosten ohne Währung; sie lenken nur die Optimierung (z. B. höhere Spät- als Frühkosten = lieber früher liefern).
Quelle: SAP-Hilfe "Constraints and Costs Settings"; SAP Learning S48600 U6 L4

## Karte
Frage: Warum sind Nichtlieferkosten fachlich Pflicht?
Antwort: Ohne sie liefert der Optimierer nichts, weil Nichtliefern dann die billigste Lösung ist.
Quelle: SAP Learning S48600 U6 L4

## Karte
Frage: Wann fallen VSR-Fixkosten an?
Antwort: Einmal je genutzter Kapazität; bei Fahrplänen je Abfahrt.
Quelle: SAP-Hilfe "Constraints and Costs Settings"

## Karte
Frage: Für welche vier Dimensionen gibt es variable VSR-Kosten?
Antwort: Dauer, Distanz, transportierte Menge je Distanz, Zwischenstopp (inkl. Leerfahrten).
Quelle: SAP Learning S4TM2 U6 L1

## Karte
Frage: Wie unterscheiden sich routen- und zielbasierte Distanzkosten?
Antwort: Routenbasiert: Distanz je Stufe x Faktor je Stufe. Zielbasiert: Gesamtdistanz x Faktor der direkten Lane erster-letzter Stopp.
Quelle: SAP-Hilfe "Constraints and Costs Settings"

## Karte
Frage: Welche Standardeinheiten gelten ohne Angabe für Dauer und Distanz?
Antwort: Dauer: Sekunden; Distanz: Kilometer.
Quelle: SAP Learning S4TM2 U6 L1

## Karte
Frage: Wie wirkt die Mindestzielauslastung als weicher bzw. harter Constraint?
Antwort: Weich: Warnung, Einstellung steuert Behalten/Löschen der FOs. Hart: FUs bleiben ggf. ungeplant. Es ist eine Prüfung des Ergebnisses, kein Constraint im Algorithmus.
Quelle: SAP Learning S48600 U6 L4

## Karte
Frage: Was macht VSR ohne inkrementelle Planung mit bestehenden Frachtbelegen?
Antwort: Es löscht sie und legt automatisch neue an.
Quelle: SAP-Hilfe "Incremental Planning"

## Karte
Frage: Was gilt bei inkrementeller Planung mit Änderung der Lokationsfolge?
Antwort: Die Folge darf umgestellt und neue Lokationen eingefügt werden, die erste und letzte Lokation bleiben fest.
Quelle: SAP-Hilfe "Incremental Planning"

## Karte
Frage: Mit welchem Report plant man VSR im Hintergrund, und was gibt man an?
Antwort: /SCMTMS/PLN_OPT: Selektionsprofile, Planungsprofil, optional Simulationslauf und Kontextbestimmung.
Quelle: SAP-Hilfe "Planning Run"

## Karte
Frage: Wo protokolliert der Planning Run seine Meldungen?
Antwort: Im Application Log, Objekt /SCMTMS/TMS; im Hintergrund Unterobjekt BP.
Quelle: SAP-Hilfe "Planning Run"

## Karte
Frage: Was braucht und zeigt das Explanation Tool?
Antwort: User-Parameter /SCMTMS/EXP = X (interaktive Läufe), Berechtigung T_EXP_USR; zeigt Input, Ergebnis mit Gründen für Nichtlieferung, Kostenaufschlüsselung.
Quelle: SAP-Hilfe "Explanation Tool"

## Karte
Frage: Welche FU-Größe empfiehlt die Hilfe für VSR?
Antwort: Einen Mittelweg: nicht eine riesige FU, nicht tausende Kleinst-FUs (Beispiel 20 t Mehl in 1-kg-Paketen).
Quelle: SAP-Hilfe "VSR Optimization"
