---
bereich: SAP TM > Prozess
lektion: P028 Unified Package Building: Profil, Einsatzpunkte, Package Units
nummer: P028
stufe: 2
quellen: SAP Learning S4TM2 U3 L6 "Unified Package Building"; SAP-Hilfe TM 2025 FPS02 "Unified Package Building in TM"
---

# Lernziel

Nach dieser Lektion kannst du sagen, was das UPB-Profil und das Package-Building-Profil steuern, an welchen drei Stellen UPB in TM ansetzt, wo man es einstellt (FUB-Regel, Planungsprofil, Belegart) und was eine Package Unit ist.

# UPB in einem Satz

Unified Package Building (UPB) bündelt die drei Packlösungen Packvorschrift (LO), Packspezifikation (EWM) und Package Builder (TM) hinter einer Komponente (Grundlagen in P026).

Zwei Punkte sind neu:

- UPB **legt die Packstruktur fest, speichert sie aber nicht**. Die Packhierarchie speichert die Anwendung (TM, EWM, LO) in ihren eigenen Belegen.
- UPB funktioniert in einer verteilten Systemlandschaft, aber **Stammdaten und UPB-Profil** müssen in dem System liegen, das UPB nutzt.

# UPB-Profil

Im UPB-Profil stehen die allgemeinen Einstellungen:

- Positionen mit z. B. verschiedenen Orten oder verschiedenen Produkten dürfen nicht zusammen gepackt werden.
- Hilfspackmittel wie Füllmaterial oder Zwischenlagen erscheinen als eigene Positionen im Ergebnis.
- Anwendungs-Log ein und Protokollstufe.
- **Engine**: Package Builder, Packvorschrift, Packspezifikation oder "Package Building New".

Customizing für TM (laut Hilfe): **Planung > Unified Package Building > Define Unified Package Building Profile**. Unter **Package Building** liegen die Profile für den Package-Building-Optimierer, unter **Stammdaten > Produkt** das Produktorientierungsprofil.

# Drei Einsatzpunkte in TM

| Wann | Woraus | Wozu |
|---|---|---|
| bei der Freight-Unit-Bildung (früh) | Auftragsbelege, z. B. Speditions- oder Kundenauftrag | Pakete je Freight Unit |
| auf Kapazitätsbelegen (spät) | Straßen-Frachtauftrag, Trailer Unit, Container Unit (nur Straße), Package Unit | kundengemischte Pakete |
| bei automatischer Anlage von Package Units | mehrere Freight Units | Freight Units, die zusammen gepackt und transportiert werden |

## Früh: in der FUB-Regel

In der **Freight-Unit-Building-Regel** legt man fest:

- das UPB-Profil
- ob Freight Units, Frachtaufträge oder Package Units entstehen
- ob eine **vollständige Hierarchie** aus Paket- und Produktpositionen entsteht oder nur eine **grobe Schätzung der Paketanzahl** (Schätzung nur für Freight Units)
- optional die maximale Zahl oberster Pakete (nur bei vollständiger Hierarchie)

Die geschätzte Paketanzahl steht in den **Kopfdaten der Freight Unit** und kann später in der VSR-Optimierung genutzt werden. Die FUB-Regel selbst steht in der Belegart (z. B. Speditionsauftragsart) oder im Logistics Integration Profile.

## Spät: im Planungsprofil

- Im Planungsprofil das Unterprofil **"Settings for Unified Package Building"** mit dem UPB-Profil anlegen.
- Das Planungsprofil der Belegart des Kapazitätsbelegs zuordnen (z. B. Frachtauftragsart) und dort UPB aktivieren.

Bedienung: **Build Packages** im Kapazitätsbeleg oder im Transportation Cockpit.

- Die Pakete entstehen nur **lokal im Beleg**. Pakete aus Vorgängerbelegen (z. B. Speditionsauftrag) bleiben unverändert.
- Mehrere Belege im Cockpit markiert: Das System packt **je Beleg**, nicht belegübergreifend.
- **Remove Packages** entfernt nur die lokalen Pakete.
- Ergebnis: Reiter Positionen, Sicht Ladeplanhierarchie, dazu eine 3D-Ansicht. Auch im Hintergrund und parallel möglich.

:::important
"Spätes" oder Konsolidierungs-Package-Building wartet, bis die VSR-Planung Frachtaufträge je Tour gebildet hat. Dann weiß das System, welche Produkte mit demselben LKW fahren, und kann Paletten **über Freight Units und Lieferungen hinweg** bilden.
:::

# Package-Building-Profil (Package Builder)

Das Package-Building-Profil schaltet Schritte ein oder aus und liefert Standardwerte, die produktspezifisch überschrieben werden können. Beispiele:

| Parameter | Wirkung |
|---|---|
| Process Products by Layer | Vollpakete je Produkt lassen sich abschalten |
| Keep Layers Together | ob ein Produkt auf mehrere Mischpakete verteilt werden darf |
| Ignore Product Height | Restmengen ohne Höhenabgleich zu nicht stapelbaren Lagen zusammenfassen |

Das Profil wird der FUB-Regel zugeordnet (dort auch: maximale Zahl Paketpositionen je Freight Unit) oder dem Planungsprofil (Konsolidierungs-Package-Building).

**Product and Package Type Assignment:** Stammdaten, die je Produkt festlegen, in oder auf welches Paket es kommt. Schlüssel: Material, Geschäftspartner, Versandort; generische Muster sind möglich. Der **spezifischste Eintrag gewinnt**: zuerst ein exakter Treffer aller drei Schlüssel, sonst nach Punkten (exakt, per Muster, leer).

Beispiel aus dem Kurs: Produkt A geht auf eine EU-Palette bis 1,5 m. Für Kunde X ab Lager Y gilt ein anderer Palettentyp bis 1,3 m.

**Grenzen:** Gewicht und Höhe am Packmittel (z. B. EU-Palette 1,8 m, 900 kg), in der Zuordnung weiter absenkbar. Aufgeteilt wird nach Menge je Paket, maximaler Höhe und maximalem Gewicht; bei mehreren Produkten gilt der **niedrigste** Wert.

**Ergebnisse:** sortenreine Pakete, Mischpakete, Lagen (auch Mischlagen), verschachtelte Pakete (z. B. 24 Dosen je Karton, 100 Kartons in 10 Lagen auf einer Palette), volle und unvollständige Pakete, flache und unebene Pakete. Flach ist Voraussetzung für Stapelbarkeit.

# Package Unit

Die **Package Unit (PU)** ist ein eigener Beleg für ein oder mehrere Pakete, die **zusammen über mehrere Stufen** transportiert werden. Bei nur einer Stufe braucht man sie nicht.

- tiefe Hierarchie möglich, z. B. Palette - Karton - Produkt
- technisch eine Transportation Unit (wie Container-, Trailer-, Railcar Unit)
- **Kapazitäts- und Bedarfsbeleg zugleich**: Sie kann Frachtaufträgen zugeordnet werden, und Freight Units können ihr zugeordnet werden
- Beispiele: Palette, Gitterbox, Kiste, Karton

Die **PU-Art** steuert die Zuordnung:

| Zuordnung | Bedeutung |
|---|---|
| vollständig | Freight Unit komplett in einer PU (Standard) |
| teilweise | Freight Unit auf mehrere PUs verteilt; die PUs liegen auf einem Kapazitätsbeleg; vermeidet Freight-Unit-Splits |

Kommen PUs mit derselben Freight Unit auf verschiedene Kapazitätsbelege, wird die Freight Unit **gesplittet**.

# Quiz

:::quiz
Frage: Wer speichert die Packhierarchie, die UPB ermittelt?
- [ ] UPB selbst in eigenen Tabellen
- [x] die nutzende Anwendung (TM, EWM, LO) in ihren Belegen
- [ ] niemand, sie wird bei jedem Aufruf neu berechnet
:::

:::quiz
Frage: Wo stellt man UPB für Kapazitätsbelege ein?
- [ ] in der FUB-Regel
- [x] im Unterprofil "Settings for Unified Package Building" des Planungsprofils; Planungsprofil an der Belegart, dort UPB aktivieren
- [ ] im Materialstamm
:::

:::quiz
Frage: Welche Zuordnung der Package-Unit-Art vermeidet Freight-Unit-Splits?
- [ ] vollständig
- [x] teilweise
- [ ] keine
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir verteilen Lebensmittel an Filialen. Die Disposition will schon bei der Auftragsannahme wissen, wie viele Paletten ungefähr kommen. Gepackt werden soll aber erst, wenn die Touren stehen, damit eine Palette Ware aus mehreren Lieferungen derselben Tour enthält. Manche Filialen nehmen nur Paletten bis 1,3 m."
:::

:::solution Musterantwort
1. **Früh schätzen:** In der FUB-Regel ein UPB-Profil eintragen und nur eine grobe Schätzung der Paketanzahl wählen. Die Zahl steht in den Kopfdaten der Freight Unit und kann in der VSR-Optimierung genutzt werden.
2. **Spät packen:** Im Planungsprofil das Unterprofil "Settings for Unified Package Building" mit UPB-Profil anlegen, das Planungsprofil der Frachtauftragsart zuordnen und dort UPB aktivieren.
3. **Über Lieferungen hinweg:** Konsolidierungs-Package-Building nach der VSR-Planung bildet Paletten je Tour über Freight Units und Lieferungen hinweg. Start mit Build Packages im Frachtauftrag oder im Transportation Cockpit, auch im Hintergrund.
4. **Höhe je Filiale:** In der Product and Package Type Assignment eine Ausnahme je Geschäftspartner (und Versandort) mit Palettenhöhe 1,3 m pflegen; der spezifischste Eintrag gewinnt.
5. **Mehrere Stufen:** Laufen Paletten über mehrere Stufen, bilden Package Units sie als eigenen Beleg ab; teilweise Zuordnung vermeidet Freight-Unit-Splits.
:::

# Quellen

- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 3, Lektion "Unified Package Building", gelesen am 05.12.2026.
- SAP-Hilfe, Transportation Management (TM), SAP S/4HANA 2025 FPS02, "Unified Package Building in TM", gelesen am 05.12.2026.

## Karte
Frage: Speichert UPB die ermittelte Packhierarchie?
Antwort: Nein. UPB legt die Packstruktur fest; die Anwendung (TM, EWM, LO) speichert sie in ihren Belegen.
Quelle: S4TM2 U3 L6

## Karte
Frage: Was muss für UPB in einer verteilten Systemlandschaft gelten?
Antwort: Stammdaten und UPB-Profil müssen in dem System vorhanden sein, das UPB nutzt.
Quelle: S4TM2 U3 L6

## Karte
Frage: Was stellt man im UPB-Profil ein?
Antwort:
- was nicht zusammen gepackt werden darf (z. B. verschiedene Orte oder Produkte)
- Hilfspackmittel als eigene Positionen
- Anwendungs-Log und Protokollstufe
- Engine: Package Builder, Packvorschrift, Packspezifikation, Package Building New
Quelle: S4TM2 U3 L6

## Karte
Frage: An welchen drei Stellen setzt UPB in TM an?
Antwort:
- bei der Freight-Unit-Bildung (früh, Pakete je FU)
- auf Kapazitätsbelegen (spät, kundengemischte Pakete)
- bei der automatischen Anlage von Package Units aus Freight Units
Quelle: S4TM2 U3 L6; SAP-Hilfe TM 2025 FPS02, "Unified Package Building in TM"

## Karte
Frage: Was legt man für UPB in der FUB-Regel fest?
Antwort: UPB-Profil; ob FUs, Frachtaufträge oder Package Units entstehen; vollständige Paket-/Produkthierarchie oder nur Schätzung der Paketanzahl (nur bei FUs); optional maximale Zahl oberster Pakete.
Quelle: SAP-Hilfe TM 2025 FPS02, "Unified Package Building in TM"

## Karte
Frage: Wo steht die geschätzte Paketanzahl, und wofür nutzt man sie?
Antwort: In den Kopfdaten der Freight Unit; sie kann später in der VSR-Optimierung genutzt werden.
Quelle: SAP-Hilfe TM 2025 FPS02, "Unified Package Building in TM"

## Karte
Frage: Was braucht UPB auf Kapazitätsbelegen im Customizing?
Antwort: Unterprofil "Settings for Unified Package Building" mit UPB-Profil im Planungsprofil; Planungsprofil an der Belegart (z. B. Frachtauftragsart), dort UPB aktivieren.
Quelle: SAP-Hilfe TM 2025 FPS02, "Unified Package Building in TM"

## Karte
Frage: Was passiert bei "Build Packages" mit Paketen aus einem Speditionsauftrag, und was entfernt "Remove Packages"?
Antwort: Pakete aus Vorgängerbelegen bleiben unverändert; neue Pakete entstehen nur lokal im Beleg. Remove Packages entfernt nur diese lokalen Pakete.
Quelle: SAP-Hilfe TM 2025 FPS02, "Unified Package Building in TM"

## Karte
Frage: Was ist der Vorteil des späten (Konsolidierungs-)Package-Buildings?
Antwort: Es wartet, bis VSR Frachtaufträge je Tour gebildet hat, und kann dann Paletten über Freight Units und Lieferungen hinweg bilden.
Quelle: S4TM2 U3 L6

## Karte
Frage: Welcher Eintrag der Product and Package Type Assignment gewinnt?
Antwort: Der spezifischste: zuerst exakter Treffer für Material, Geschäftspartner und Versandort, sonst die höchste Punktzahl (exakte Treffer, Mustertreffer, leere Schlüssel).
Quelle: S4TM2 U3 L6

## Karte
Frage: Welche Höhe gilt, wenn verschiedene Produkte mit verschiedener Maximalhöhe in ein Paket kommen?
Antwort: Die niedrigste maximale Höhe (ebenso das niedrigste maximale Gewicht).
Quelle: S4TM2 U3 L6

## Karte
Frage: Was ist eine Package Unit?
Antwort: Ein eigener Beleg für ein oder mehrere Pakete, die zusammen über mehrere Stufen transportiert werden; technisch eine Transportation Unit, Kapazitäts- und Bedarfsbeleg zugleich. Bei nur einer Stufe nicht nötig.
Quelle: S4TM2 U3 L6

## Karte
Frage: Welche Zuordnungen kennt die Package-Unit-Art?
Antwort:
- vollständig: FU komplett in einer PU (Standard)
- teilweise: FU auf mehrere PUs, die auf einem Kapazitätsbeleg liegen; vermeidet FU-Splits
Gehen PUs derselben FU auf verschiedene Kapazitätsbelege, wird die FU gesplittet.
Quelle: S4TM2 U3 L6
