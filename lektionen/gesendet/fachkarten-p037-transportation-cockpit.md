---
bereich: SAP TM > Prozess
lektion: P037 Transportation Cockpit: Aufbau und Layout
nummer: P037
stufe: 3
quellen: SAP Learning S4TM2 U4 L3 "Transportation Cockpit"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du sagen, was man im Transportation Cockpit tut, wie Profile, Seitenlayouts und Profil- und Layoutsets zusammenspielen und welche Bildbereiche (Listen, Hierarchie, Karte, Gantt) es gibt.

# Die zentrale Planungsoberfläche

Das Transportation Cockpit ist die **Haupt-UI für die Planung**, einschließlich der Anlage von Freight Orders. Man sieht dort Anforderungslisten (Freight Units), Kapazitätslisten (Fahrzeugressourcen, Fahrpläne), Auftragslisten und Auftragsdetails.

Aufgaben im Cockpit:

- manuelle Planung
- Transportvorschläge
- VSR-Optimierung
- Ladeplanung
- Carrier Selection
- Tendering auslösen
- Lieferungsvorschläge
- Freight Bookings anlegen

# Profile beim Einstieg

| Profil | Frage |
|---|---|
| Selektionsprofil | **Was** wird geplant (welche FUs oder FOs)? |
| Planungsprofil | **Wie** werden die selektierten FUs geplant? |
| Kapazitätsselektionsprofil | **Welche** Transportressourcen dürfen genutzt werden? |

# Seitenlayout und Profil- und Layoutset

Ein **Seitenlayout** legt fest, welche Buttons, Funktionen, Ebenen und Hierarchien angezeigt werden - im Cockpit, in der Carrier Selection und bei der Lieferungsanlage.

Selektionsprofil, Planungsprofil und Seitenlayout zusammen ergeben ein **Profil- und Layoutset (PLS)**. So erscheint ein Planungsszenario immer im passenden Layout. Ein PLS kann Default sein. Beispiel: Wer Flüssigkeiten in Tankwagen plant, braucht das Volumen; wer sie in Fässern auf Paletten plant, braucht die Palettenanzahl. Layouts lassen sich im laufenden Betrieb wechseln, etwa wenn jeder Schritt einer mehrstufigen Planung andere Informationen braucht.

Typische PLS: Planer für den nächsten Tag, Disponent für heute, Luft- und Seeplaner, Carrier Selection, Gebietsplaner je Land oder Region.

# Aufbau des Bildschirms

- Standardlayout: **vier Quadranten** (Views); höchstens **sechs Views** je Layout.
- Mit mehreren Bildschirmen: je Bildschirm ein eigenes Layout, mehrere Fenster auf bis zu **drei Bildschirmen** (SAP Note 2551221).
- Anpassbar: Zeitzone, Entfernungseinheit, Position, Breite und Sichtbarkeit der Tabs, Zeilen und Spalten. Über den Button **Page Layout** wechselt man z. B. zu einem Layout mit Kommandozeile für die Planung per Kommando.

Technisch speichert TM Seitenlayouts in eigenen Tabellen, in U20 u. a. `/SCMTMS/D_PL` (Layout Header), `/SCMTMS/D_PLC` (Container), `/SCMTMS/D_PLB` (Buttons) und `/SCMTMS/D_PLV` (Gültigkeiten).

# Hierarchische Sicht

Für Freight Orders, Freight Bookings und Transportation Units (Trailer-, Railcar-, Container- und Package Units) kann man Hierarchien definieren und danach filtern und sortieren, z. B. nach Fahrzeugressource. Das erleichtert Umplanungen und das Koppeln und Entkoppeln von Trailern.

# Karte

Die Karte ist ein Bildbereich im Cockpit oder Vollbild; als Bildbereich zeigt sie die selektierten FUs, FOs, Bookings, TUs und Ressourcen direkt. Über das Kontextmenü:

- Adresssuche (über Geocoding), mehrere Ergebnisse gleichzeitig
- Routenanzeige entlang echter Straßen (abhängig vom angeschlossenen GIS)
- Anzeigeprofil (Objekte ein-/ausblenden, Beschreibungen, Clustering)
- Lokationen und Transportzonen direkt anlegen - aber nicht verschieben
- Umkreissuche nach Ressourcen und ungeplanten FUs oder TUs
- Position einer Ressource festlegen
- Belege farbig unterscheiden (Spalte Color in der Belegliste)

# Gantt-Diagramm

Das Gantt-Diagramm ist ein Bildbereich, den man **im Seitenlayout aktiviert**. Es zeigt:

- Verfügbarkeit von Fahrzeugen, Umschlagressourcen und Fahrern (Farben für belegt, unterwegs, Ausfall, arbeitsfreie Zeit); der Operating Time Calendar zeigt Laden, Entladen, Prepare und Finalize einer Lokation,
- die **Auslastungskurve** einer Fahrzeugressource (Volumen, Gewicht, alternative oder normierte Menge),
- Belegtrenner und Zeitfenster (gestrichelte und durchgezogene Linien),
- **Warnungen** wie Missing Stage oder Incorrect Driver Assignment, die man per Kontextmenü löst,
- mit Daten aus SAP Event Management den Planungs- und Ausführungsstatus.

Man wechselt zwischen Einzel- und Doppelsicht und zwischen Beleg- und Aktivitätssicht, z. B. oben FOs, unten LKW, und ordnet per **Drag and Drop** zu. **Bird Eye** zoomt so, dass alle Objekte ohne Scrollen sichtbar sind. Hinweise für Leerfahrt, niedrige Auslastung und Überkapazität sind über Auslastungsbereiche konfigurierbar.

:::pitfall
Das Gantt-Diagramm ist nicht automatisch da: Es muss im Seitenlayout des Cockpits aktiviert sein.
:::

# Quiz

:::quiz
Frage: Was kombiniert ein Profil- und Layoutset?
- [x] Selektionsprofil, Planungsprofil und Seitenlayout
- [ ] Planungsprofil und Planungsstrategie
- [ ] Seitenlayout und Berechtigungsrolle
:::

:::quiz
Frage: Wie viele Views hat ein Cockpit-Layout höchstens?
- [ ] vier
- [x] sechs
- [ ] acht
:::

:::quiz
Frage: Was kann man im Kontextmenü der Karte nicht?
- [ ] Lokationen anlegen
- [ ] Umkreissuche nach ungeplanten FUs
- [x] eine angelegte Lokation auf der Karte verschieben
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Disponenten planen heute, unsere Planer morgen. Die Disponenten wollen die LKW mit Auslastung auf einer Zeitachse sehen und Aufträge per Maus zuordnen, die Planer brauchen Listen und eine Karte. Beide arbeiten mit zwei Monitoren. Geht das im Cockpit?"
:::

:::solution Musterantwort
1. Ja, über zwei **Profil- und Layoutsets**: je Rolle Selektionsprofil, Planungsprofil und Seitenlayout (Beispiele aus dem Kurs: Disponent heute, Planer nächster Tag).
2. **Disponenten:** Seitenlayout mit aktiviertem **Gantt-Diagramm**; Doppelsicht oben FOs, unten LKW, Zuordnung per Drag and Drop; Auslastungskurve und Hinweise zu Überkapazität und niedriger Auslastung.
3. **Planer:** Layout mit Listen (FUs, Kapazitäten) und Karte als Bildbereich, Umkreissuche nach ungeplanten FUs.
4. **Zwei Monitore:** je Bildschirm ein eigenes Layout; das Cockpit läuft in mehreren Fenstern auf bis zu drei Bildschirmen.
:::

# Quellen

- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 4, Lektion "Transportation Cockpit", gelesen am 10.12.2026.
- U20 Mandant 510: Tabellentexte `/SCMTMS/D_PL`, `/SCMTMS/D_PLB`, `/SCMTMS/D_PLC`, `/SCMTMS/D_PLV`, gelesen am 10.12.2026.

## Karte
Frage: Was ist das Transportation Cockpit?
Antwort: Die Haupt-UI für die Transportplanung inkl. FO-Anlage, mit Anforderungs-, Kapazitäts- und Auftragslisten sowie Auftragsdetails.
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: Welche Aufgaben erledigt man im Transportation Cockpit?
Antwort: Manuelle Planung, Transportvorschläge, VSR-Optimierung, Ladeplanung, Carrier Selection, Tendering auslösen, Lieferungsvorschläge, Freight Bookings anlegen.
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: Welche drei Profile steuern den Inhalt des Cockpits?
Antwort: Selektionsprofil (was), Planungsprofil (wie), Kapazitätsselektionsprofil (welche Ressourcen).
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: Was legt ein Seitenlayout fest, und wo gilt es?
Antwort: Angezeigte Buttons, Funktionen, Ebenen und Hierarchien; im Cockpit, in der Carrier Selection und bei der Lieferungsanlage.
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: Wozu dient ein Profil- und Layoutset im Cockpit?
Antwort: Es verbindet Selektionsprofil, Planungsprofil und Seitenlayout, damit ein Planungsszenario immer im passenden Layout erscheint; eines kann Default sein.
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: Wie ist das Standardlayout des Cockpits aufgebaut, und wie viele Views sind möglich?
Antwort: Vier Quadranten (Views); höchstens sechs Views je Layout.
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: Auf wie vielen Bildschirmen kann das Cockpit laufen?
Antwort: In mehreren Fenstern auf bis zu drei Bildschirmen, je Bildschirm mit eigenem Layout.
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: Wofür nutzt man die hierarchische Sicht im Cockpit?
Antwort: FOs, FBs und TUs hierarchisch ordnen und z. B. nach Fahrzeugressource filtern und sortieren; erleichtert Umplanung und Koppeln/Entkoppeln von Trailern.
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: Was kann man über das Kontextmenü der Karte im Cockpit tun?
Antwort: Adresssuche, Routenanzeige, Anzeigeprofil, Lokationen und Transportzonen anlegen, Umkreissuche, Ressourcenposition festlegen, Belege farbig unterscheiden.
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: Wo aktiviert man das Gantt-Diagramm im Cockpit?
Antwort: Im Seitenlayout des Cockpits; es ist ein eigener Bildbereich.
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: Welche Warnungen zeigt das Gantt-Diagramm, und wie löst man sie?
Antwort: Z. B. Missing Stage und Incorrect Driver Assignment; gelöst über das Kontextmenü.
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: Was ist Bird Eye im Gantt-Diagramm?
Antwort: Ein Zoom, der alle Objekte ohne horizontales Scrollen auf einmal zeigt.
Quelle: SAP Learning S4TM2 U4 L3

## Karte
Frage: In welchen Tabellen speichert TM Seitenlayouts (U20)?
Antwort: U. a. /SCMTMS/D_PL (Layout Header), /SCMTMS/D_PLC (Container), /SCMTMS/D_PLB (Buttons), /SCMTMS/D_PLV (Gültigkeiten).
Quelle: U20 510 DD02T
