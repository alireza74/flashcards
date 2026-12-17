---
bereich: SAP TM > Prozess
lektion: P074 Szenario-Training 5: Kosten
nummer: P074
stufe: 3
quellen: Lektionen P061-P073 (Musterantworten und Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Nach diesem Training kannst du Kundenfragen beantworten, bei denen Customizing der Kostenberechnung, Frachtvereinbarungen, Kalkulationsblätter, Ratentabellen, Vereinbarungsfindung und Sonderkosten zusammenspielen. Genau so fragt die Szenario-Prüfung.

# So arbeitest du

Lies jede Kundenfrage und antworte zuerst selbst in 3-5 Punkten. Erst dann die Musterantwort öffnen. Jeder Punkt nennt in Klammern die Lektion, aus der er stammt. Wo du danebenlagst, diese Lektion wiederholen.

Faustregel: **Wo wird gerechnet (Belegart, Profile)? Welche Vereinbarung gilt? Welches Kalkulationsblatt, welche Zeilen? Woher kommt die Rate? Welche Sonderlogik (Zuschlag, Methode, Ereignis)?**

# Szenario 1: Kosten für eine neue Einkaufsorganisation

:::exam Kundenfrage
"Wir haben eine neue Einkaufsorganisation, die in Freight Orders Frachtkosten berechnen soll, mit Raten zum erwarteten Ende des Hauptlaufs. Mit unserer Hausspedition gilt ein Rahmenvertrag für alle drei Einkaufsorganisationen. Eine Freight Order ohne Grundfracht soll nicht gesichert werden können."
:::

:::solution Musterantwort
1. **Calculation Profile** anlegen (Define Calculation Profiles), Datumsart erwartetes Ende des Hauptlaufs (P069).
2. **Charges Profile** mit diesem Calculation Profile anlegen und der Purchasing Organization zuordnen (P069).
3. **Freight Order Type:** Enable Charge Calculation und Calculate Charge After Each Save (P069).
4. **Rahmenvertrag:** eine Freight Agreement; in der Vereinbarungsart Multiple Parties Allowed, damit mehrere Purchasing Organizations eingetragen werden können (P068).
5. **Grundfracht Pflicht:** im Kalkulationsblatt Reiter Classification Mandatory - fehlt sie, kann die FO nicht gesichert werden (P067, P069).
:::

# Szenario 2: Raten pflegen und ändern

:::exam Kundenfrage
"Unser Carrier rechnet nach Zielzone und Bruttogewicht ab, mit einer Mindestfracht. Die Preise pflegt der Einkauf in Excel. Zum Monatsanfang steigen die Raten ab einem Ort um 10 %, gültig erst nach Freigabe durch die Teamleitung. Raten haben wir nur für Regionen, nicht für jede Postleitzahl."
:::

:::solution Musterantwort
1. **Calculation Bases:** für das Bruttogewicht eine eigene Calculation Base, für den Zielort DESTLOC (Define Calculation Bases); Scale Bases Weight und Location gibt es im Standard (P062).
2. **Ratentabelle:** zwei Scales (Zielzone, Gewicht), Minimum Value im Tab Scales; leere Tabelle als xlsx laden, in Excel pflegen, hochladen (P065).
3. **Erhöhung:** Update Rates mit neuer Gültigkeit und +10 %; die alte Gültigkeit wird verkürzt (P066).
4. **Freigabe:** Approval Workflow je Ratentabellentyp, Status Awaiting Approval (P066).
5. **Regionen:** Zonenhierarchie - TM sucht die Rate von der feinen Zone aufwärts, bis es eine gepflegte Rate findet (P070).
:::

# Szenario 3: Zuschläge und Staffeln

:::exam Kundenfrage
"Wir wollen Grundfracht, Dieselzuschlag und Rabatte getrennt sehen. Der Dieselzuschlag richtet sich nach einem Index im Verhältnis zu einem vereinbarten Stichtag. Die Grundfracht hat Gewichtsstaffeln, und jede Stufe soll einzeln berechnet und addiert werden. Die Mehrwertsteuer wollen wir sehen, aber nicht als Frachtkosten."
:::

:::solution Musterantwort
1. **Charge Types:** Grundfracht, Treibstoffzuschlag (absolut oder Prozent), Rabatt mit negativem Wert (P064).
2. **Dieselzuschlag:** Fuel Surcharge Model 2 - Index-Ratentabelle mit Calculation Date ohne Calculation Rule; Kostenzeile mit Charge Type Fuel, Index Base Date, Base Rate oder Rate Table, Methode `C` / `FUEL_SURCHARGE` (P072).
3. **Staffel stufenweise:** Calculation Method Type Clipping auf der Kostenzeile, eine Skalenposition mit relativem Berechnungstyp (P073).
4. **Steuer:** Zeile mit Classification Tax (P067).
:::

# Szenario 4: Welche Vereinbarung gilt?

:::exam Kundenfrage
"Mit einem Carrier haben wir mehrere Frachtvereinbarungen. In einer gibt es ein Kalkulationsblatt für Straße und eines für Schiene. Für Gefahrgut soll die Rahmenvereinbarung nie greifen. Für eine Sonderstrecke bestimmen wir die Vereinbarung nach eigener Logik; findet die nichts, soll TM normal weitermachen."
:::

:::solution Musterantwort
1. **Standardfindung:** nach Purchasing Organization und Carrier, plus Gültigkeit und Vorbedingungen (P068).
2. **Blatt je Verkehrsträger:** Built-in Item Precondition `MOT` an der Vereinbarungsposition, alternativ BRFplus-Condition `TCM_PRECON` (P070).
3. **Ausschluss:** Exclusion-Condition `TCM_FAGDEX` in der Vereinbarung unter General Data -> Details; bleiben mehrere übrig, zählt die Priorität (P071).
4. **Eigene Findung:** Charge Calculation Rule mit `TCM_FAGDET`, im Calculation Profile hinterlegt; die Standardfindung wird dann ignoriert (P071).
5. **Rückfall:** Checkbox `Std Determ.` - liefert die Condition nichts, gilt die Standardfindung (P071).
:::

# Szenario 5: Mehrere Stufen, mehrere Carrier

:::exam Kundenfrage
"Vor- und Hauptlauf bis zum Hafen fährt Carrier 1 zum Pauschalpreis, den Nachlauf Carrier 2. Die Entladegebühr gehört zu keiner Stufe, sondern zum Empfänger. Carrier 2 rechnet nach PLZ-Gebieten ab. Liefert er zu spät, wollen wir pro Verzugstag einen Betrag berechnen, mit einem freien Tag."
:::

:::solution Musterantwort
1. **Belege:** Vor- und Nachlauf als Freight Orders, Hauptlauf als Freight Booking; jeder Beleg fragt die Kostenberechnung an (P061).
2. **Pauschale bis zum Hafen:** Through Rate für die Stufen bis zum Hafen bei Carrier 1, carrierabhängig; Through Rates im Calculation Profile aktivieren (P072).
3. **Entladegebühr:** "mixed" Calculation Level - Kopfkosten in einem eigenen Kalkulationsblatt; Calculation Profile mit Calculation Level Stage Level (P072).
4. **PLZ-Gebiete:** Wildcards in der Ratentabelle; die Rate mit der größten Zeichenübereinstimmung gewinnt (P072).
5. **Verzugskosten:** Berechnungsbasen `ACTUAL_DATE`, `PLANNED_DATE`, `DELAY`, `GRACE_DAYS`; Event Profile mit Charge Type und Event, der Belegart zugeordnet; Zeile im Kalkulationsblatt mit Einheit `DAY`, `GRACE_DAYS` = 1 Tag (P073).
:::

# Quiz

:::quiz
Frage: Eine Freight Order ohne Grundfracht soll nicht gesichert werden können. Was ist nötig?
- [ ] Eine Exclusion-Condition in der Freight Agreement
- [x] Grundfracht im Kalkulationsblatt als Mandatory, Kostenberechnung in der Freight-Order-Art aktiv
- [ ] Ein Approval Workflow für die Ratentabelle
Erklärung: P067 (Mandatory) und P069 (Enable Charge Calculation, Calculate Charge After Each Save).
:::

:::quiz
Frage: Die eigene Findungs-Condition `TCM_FAGDET` liefert kein Ergebnis. Wann sucht TM trotzdem nach Standard?
- [x] Wenn `Std Determ.` gesetzt ist
- [ ] Immer
- [ ] Nur bei gesetzter Vereinbarungspriorität
Erklärung: P071.
:::

# Quellen

- Lektionen P061-P073 (Musterantworten und Karten) mit deren Quellen: SAP Learning S48600 U8 L1, S4TM3 U1 L1, U2 L1-L6, U3 L1-L3; U20 Mandant 510.

## Karte
Frage: Welche 3 Einstellungen braucht eine neue Einkaufsorganisation, damit Freight Orders Kosten berechnen?
Antwort:
- Calculation Profile
- Charges Profile mit diesem Calculation Profile, der Purchasing Organization zugeordnet
- im Freight Order Type Enable Charge Calculation
Quelle: P069 (S4TM3 U3 L1)

## Karte
Frage: Wie gilt eine Freight Agreement für mehrere Einkaufsorganisationen?
Antwort: In der Vereinbarungsart Multiple Parties Allowed setzen; dann mehrere Purchasing Organizations eintragen.
Quelle: P068 (S4TM3 U2 L6)

## Karte
Frage: Wie verhindert man, dass eine Freight Order ohne Grundfracht gesichert wird?
Antwort: Grundfracht im Kalkulationsblatt mit Classification Mandatory; Kostenberechnung beim Sichern in der Freight-Order-Art aktiv.
Quelle: P067, P069 (S4TM3 U2 L5, U3 L1)

## Karte
Frage: Wie erhöht man Raten ab einem Ort zum Stichtag um 10 %?
Antwort: Update Rates mit neuer Gültigkeit und +10 %; die alte Gültigkeit wird verkürzt.
Quelle: P066 (S4TM3 U2 L4)

## Karte
Frage: Wie findet TM eine Rate, wenn nur Regionen gepflegt sind?
Antwort: Über die Zonenhierarchie: von der feinen Zone aufwärts, bis eine gepflegte Rate gefunden wird.
Quelle: P070 (S4TM3 U3 L2)

## Karte
Frage: Welches Fuel-Surcharge-Modell passt, wenn der Zuschlag am Index im Verhältnis zu einem Stichtag hängt?
Antwort: Model 2 (Index Base Date; Zuschlag = aktueller / Basis-Indexwert * Base Rate).
Quelle: P072 (S4TM3 U3 L3)

## Karte
Frage: Mit welcher Calculation Method werden Gewichtsstaffeln stufenweise berechnet und addiert?
Antwort: Clipping
Quelle: P073 (S4TM3 U3 L3)

## Karte
Frage: Wie schließt man eine Vereinbarung in einem bestimmten Kontext von der automatischen Findung aus?
Antwort: Exclusion-Condition `TCM_FAGDEX` in der Vereinbarung (General Data -> Details).
Quelle: P071 (S4TM3 U3 L2)

## Karte
Frage: Wie gilt in einer Freight Agreement nur das Kalkulationsblatt des passenden Verkehrsträgers?
Antwort: Built-in Item Precondition `MOT` an der Vereinbarungsposition (alternativ Trade Lane oder `TCM_PRECON`).
Quelle: P070 (S4TM3 U3 L2)

## Karte
Frage: Wie berechnet man eine Gebühr, die zu keiner Stufe gehört, bei sonst stufenweiser Berechnung?
Antwort: "Mixed" Calculation Level: Kopfkosten in eigenem Kalkulationsblatt; Calculation Profile mit Calculation Level Stage Level.
Quelle: P072 (S4TM3 U3 L3)

## Karte
Frage: Was braucht man für Verzugskosten je Tag mit freien Tagen (3 Bausteine)?
Antwort:
- Berechnungsbasen `ACTUAL_DATE`, `PLANNED_DATE`, `DELAY`, `GRACE_DAYS`
- Event Profile, der Belegart zugeordnet
- Zeile im Kalkulationsblatt mit Einheit `DAY` und `GRACE_DAYS`
Quelle: P073 (S4TM3 U3 L3)

## Karte
Frage: Welche Rate gilt bei PLZ-Wildcards, wenn mehrere Muster passen?
Antwort: Die mit der größten Zeichenübereinstimmung.
Quelle: P072 (S4TM3 U3 L3)
