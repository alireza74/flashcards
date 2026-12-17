---
bereich: SAP TM > Prozess
lektion: P050 Szenario-Training 3: Planung
nummer: P050
stufe: 3
quellen: Lektionen P033-P049 (Musterantworten und Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Nach diesem Training kannst du Kundenfragen beantworten, bei denen Planungsprozess, Profile, Cockpit, Terminierung, Optimierer, Ladeplanung und Unterbeauftragung zusammenspielen. Genau so fragt die Szenario-Prüfung.

# So arbeitest du

Lies jede Kundenfrage und antworte zuerst selbst in 3-5 Punkten. Erst dann die Musterantwort öffnen. Jeder Punkt nennt in Klammern die Lektion, aus der er stammt. Wo du danebenlagst, diese Lektion wiederholen.

Faustregel: **Muss überhaupt geplant werden? Welches Profil steuert was? Interaktiv oder im Hintergrund? Wer fährt am Ende - eigene Flotte oder Carrier?**

# Szenario 1: Komplettladungen und Verteiltouren

:::exam Kundenfrage
"Unsere Aufträge über 20 Tonnen sind immer eine volle Lkw-Ladung, da gibt es nichts zu planen. Die kleinen Aufträge fahren wir mit eigener Flotte ab unserem Lager zu vielen Kunden. Wie richten wir beides ein, und können wir später noch Beiladungen in die Komplett-Lkw nehmen?"
:::

:::solution Musterantwort
1. **Große Aufträge:** Short-Cut-Prozess; in der FUB-Regel statt einer Freight-Unit-Art eine Freight-Order-Art; die Freight Order entsteht direkt aus dem Auftrag, ohne Planungsschritt (P033, P049).
2. **Automatisch trennen:** Bedingung zur Belegtyp-Ermittlung in den Advanced Settings der FUB-Regel: über 20 t FO-Typ, sonst FU-Typ; den FO-Typ unter Define Freight Order Types anlegen (P049).
3. **Keine Beiladungen:** Direkt erzeugten FOs kann man keine weiteren FUs hinzufügen; wer bündeln will, braucht den Weg über FUs (P049).
4. **Kleine Aufträge:** Standardprozess mit Freight Units; Voraussetzung Stammdaten, Selektionsprofil (was) und Planungsprofil (wie) (P033).
5. **Verteiltouren mit eigener Flotte:** Freight-Order-Art mit sternförmiger Stufenfolge (gleicher Start, verschiedene Ziele) und verbotener Untervergabe (P034).
:::

# Szenario 2: Zwei Planerteams im Cockpit

:::exam Kundenfrage
"Ein Team plant Ware aus dem Werk Nord, eins aus dem Werk Süd. Jedes Team soll morgens nur die Freight Units der nächsten drei Arbeitstage sehen und nur Lkw aus dem eigenen Werk. Die Disponenten wollen Aufträge auf einer Zeitachse per Maus oder per Tastatur zuordnen und danach sofort terminierte FOs haben."
:::

:::solution Musterantwort
1. **Was sehen:** je Team ein Selektionsprofil; Quelllokationen inklusiv mit dem Werk; relativer Bedarfshorizont für den Pickup, drei Tage, mit Fabrikkalender (P035).
2. **Welche Lkw:** Kapazitätsselektionseinstellungen im Planungsprofil, Ressourcen nach Lokation einschränken (P036).
3. **Zusammenführen:** je Rolle ein Profil- und Layoutset mit Selektionsprofil, Planungsprofil und Seitenlayout; der Administrator ordnet es den Teammitgliedern zu (P035, P037).
4. **Zeitachse:** Seitenlayout mit Gantt-Diagramm, Zuordnung per Drag and Drop (P037).
5. **Tastatur und Terminierung:** Kommandozeile im Seitenlayout aktivieren, Index-Spalte einblenden; im Planungsprofil Strategie VSRI_SCH statt VSRI_DEF (P038).
:::

# Szenario 3: Fahrer, Pausen, Achslast

:::exam Kundenfrage
"Jeder Lkw fährt mit zwei festen Fahrern. Ihre gesetzlichen Pausen sollen in den Fahrten sichtbar sein. Die Disponenten ändern Abfahrtszeiten und vergessen das Neuterminieren. Und obwohl das System nie Überladung meldet, bekommen wir Bußgelder wegen Achslast."
:::

:::solution Musterantwort
1. **Feste Fahrer:** Geschäftspartner mit Rolle Driver; im Freight-Order-Typ Team mit zwei Fahrern verlangen; Fahrer als Default-Fahrer im Ressourcenstamm des Lkw, dann ordnet TM sie automatisch zu. Nur für Straßen-FOs und Lkw (P039).
2. **Pausen:** Driving and Working Constraint Profiles im Customizing anlegen und im Planungsprofil aktivieren; nicht die alten Scheduling Constraints, die die embedded Terminierung (VSS_EMBED) nicht unterstützt (P040).
3. **Neuterminieren:** User-Parameter /SCMTMS/SCH_FORCE = T (nur Cockpit) oder X (alle Oberflächen) (P040).
4. **Achslast:** Ladeplanung; in der Fahrzeugressource Innenmaße, Leergewicht, Cargo Body Distance und Achsgruppen pflegen; der Ladeplan zeigt Max- gegen Ist-Gewicht je Achsgruppe, als Näherung, die geprüft werden muss (P044).
5. **Schwere Paletten unten:** Regel "hohe Dichte unten im Stack" in den Load Planning Settings im Planungsprofil (P044).
:::

# Szenario 4: Nachtlauf mit Optimierer und Hub

:::exam Kundenfrage
"Wir wollen nachts automatisch planen. FOs, die die Disponenten tagsüber gebaut haben, dürfen nicht gelöscht werden. Manche FUs bleiben ungeplant, obwohl Lkw frei sind - warum? Und für Kunden in Süddeutschland soll das System selbst wählen, ob direkt ab Hamburg oder über unseren Hub Nürnberg."
:::

:::solution Musterantwort
1. **Nachtlauf:** Report /SCMTMS/PLN_OPT im Hintergrund mit Selektionsprofilen und Planungsprofil, vorher ggf. als Simulationslauf (P042).
2. **FOs schützen:** in den Optimizer Settings inkrementelle Planung - VSR darf nicht löschen, nur ergänzen (P042).
3. **Ungeplante FUs:** Der Optimierer minimiert Gesamtkosten; sind die Nichtlieferkosten niedriger als der Transport, liefert er nicht. Nichtlieferkosten im Planungsprofil prüfen (P041).
4. **Gründe sehen:** Explanation Tool; für interaktive Läufe User-Parameter /SCMTMS/EXP = X (P042).
5. **Hub:** Nürnberg als Umschlagort der Transportzone zuordnen, Lanes Hamburg -> Nürnberg und Nürnberg -> Zone anlegen; VSR wählt den Umschlag, wenn er günstiger ist, und legt eine FO zum Hub und eine ab dem Hub an (P043).
:::

# Szenario 5: Seefracht und Unterbeauftragung

:::exam Kundenfrage
"Wir wollen vor der Planung bei der Reederei 10 Container reservieren und sehen, wie viele belegt sind. Im Hafen reinigt eine Fremdfirma die Container, deren Rechnung wollen wir prüfen. Den Vorlauf per Lkw teilen sich laut Vertrag Spedition A (75 %) und B (25 %), nachts automatisch zugeordnet. Für Sonderfahrten sollen fünf Spediteure bieten, der günstigste gewinnt; kleine haben kein EDI."
:::

:::solution Musterantwort
1. **Reservieren:** See-Freight-Booking mit Kapazitätsbedarf (Equipment-Typ, Containeranzahl); die Übersicht zeigt die Auslastung (P045).
2. **Reinigung:** Service Order aus dem Booking (Tab Items, Container markieren, Create Service Order); nach Ausführung Freight Settlement Document als Basis der Rechnungsprüfung (P048).
3. **Anteile:** Business Share auf der Trade Lane mit Toleranz und Strafkosten; ohne Strafe wirkt er nicht (P046).
4. **Nachts:** /SCMTMS/TSPS_OPT_BGD mit Selection Profile, Action after Carrier Selection Run = besten Carrier zuordnen (P046).
5. **Sonderfahrten:** Tendering Profile mit Broadcast Best Offer; ohne EDI per E-Mail-Tendering oder SAP Business Network Freight Collaboration (P047).
:::

# Quiz

:::quiz
Frage: Ein Kunde will in direkt aus dem Auftrag erzeugte Freight Orders später weitere Freight Units laden. Was gilt?
- [ ] geht per Drag and Drop im Cockpit
- [x] geht nicht; zum Bündeln braucht man den Weg über Freight Units
- [ ] geht nur mit inkrementeller Planung
:::

:::quiz
Frage: Der Optimierer lässt Freight Units ungeplant, obwohl Lkw frei sind. Was prüft man zuerst?
- [x] die Nichtlieferkosten im Planungsprofil
- [ ] den Drop-Modus im Gantt
- [ ] den User-Parameter /SCMTMS/SCH_FORCE
:::

# Quellen

- Lektionen P033 bis P049 (Musterantworten und Karten) und die dort genannten Quellen (SAP Learning S48600, S4TM2; SAP-Hilfe S/4HANA 2025 FPS02; U20 Mandant 510).

## Karte
Frage: Wie trennt man automatisch Komplettladungen (über 20 t) von kleinen Aufträgen, die geplant werden sollen?
Antwort: Bedingung zur Belegtyp-Ermittlung in den Advanced Settings der FUB-Regel: über 20 t FO-Typ (Short-Cut), sonst FU-Typ.
Quelle: P049 (S4TM2 U7 L3, Hilfe "Freight Unit Building Rule")

## Karte
Frage: Welche Freight-Order-Art passt zu Verteiltouren mit eigener Flotte ab einem Lager?
Antwort: Sternförmige Stufenfolge (gleicher Start, verschiedene Ziele), Untervergabe verboten.
Quelle: P034 (S4TM2 U4 L1, U20)

## Karte
Frage: Ein Team soll nur Freight Units der nächsten drei Arbeitstage aus dem eigenen Werk sehen. Was pflegt man im Selektionsprofil?
Antwort: Quelllokationen inklusiv mit dem Werk; relativer Bedarfshorizont für den Pickup, drei Tage, mit Fabrikkalender.
Quelle: P035 (S4TM2 U4 L2, Hilfe "Selection Profile")

## Karte
Frage: Was bündelt ein Profil- und Layoutset für eine Planerrolle?
Antwort: Selektionsprofil, Planungsprofil und Seitenlayout; der Administrator ordnet es den Nutzern zu.
Quelle: P037 (S4TM2 U4 L3), P035

## Karte
Frage: Welche Strategie im Planungsprofil liefert nach manueller Zuordnung sofort terminierte FOs?
Antwort: VSRI_SCH statt VSRI_DEF.
Quelle: P038 (S4TM2 U5 L1, Hilfe "Manual Planning")

## Karte
Frage: Wie ordnet TM einem Lkw automatisch seine zwei festen Fahrer zu?
Antwort: Fahrer als Geschäftspartner mit Rolle Driver und als Default-Fahrer im Ressourcenstamm des Lkw; im FO-Typ Team mit zwei Fahrern verlangt.
Quelle: P039 (S4TM2 U5 L1, Hilfe "Use of Drivers in Planning")

## Karte
Frage: Womit macht man gesetzliche Fahrerpausen in der embedded Terminierung sichtbar?
Antwort: Mit Driving and Working Constraint Profiles, aktiviert im Planungsprofil; nicht mit den alten Scheduling Constraints.
Quelle: P040 (S4TM2 U5 L2, Hilfe "Scheduling")

## Karte
Frage: Was braucht die Ladeplanung, um Achslasten zu prüfen?
Antwort: In der Fahrzeugressource Innenmaße, Leergewicht, Cargo Body Distance und Achsgruppen; der Ladeplan zeigt Max- gegen Ist-Gewicht je Achsgruppe (Näherung).
Quelle: P044 (S48600 U6 L5, S4TM2 U7 L2)

## Karte
Frage: Wie verhindert man, dass ein nächtlicher VSR-Lauf tagsüber gebaute FOs löscht?
Antwort: Inkrementelle Planung in den Optimizer Settings; VSR darf nur ergänzen.
Quelle: P042 (S4TM2 U6 L1, Hilfe "Incremental Planning")

## Karte
Frage: Wann wählt VSR den Umweg über einen Hub, und welche FOs entstehen?
Antwort: Wenn er günstiger ist; dann eine FO zum Hub und eine ab dem Hub. Voraussetzung: Umschlagort an der Transportzone und passende Lanes.
Quelle: P043 (S4TM2 U6 L2, Hilfe "Transshipment Location")

## Karte
Frage: Welcher Beleg ist die Basis, um die Rechnung einer Container-Reinigungsfirma zu prüfen?
Antwort: Das Freight Settlement Document zur Service Order, angelegt nach Ausführung.
Quelle: P048 (S48600 U6 L8, Hilfe "Creating Service Orders")

## Karte
Frage: Warum wirkt ein Business Share von 75/25 auf der Trade Lane nicht?
Antwort: Weil keine Strafkosten gepflegt sind; ohne Strafe wirkt der Business Share nicht.
Quelle: P046 (S48600 U6 L7, S4TM2 U7 L1)
