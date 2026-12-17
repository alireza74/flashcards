---
bereich: SAP TM > Technik
lektion: T070 Wiederholung Stufe 2
nummer: T070
stufe: 2
quellen: Lektionen T045-T069 (Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Nach dieser Wiederholung kannst du typische Erweiterungsanfragen zu TM so beantworten, dass mehrere Bausteine aus Stufe 2 zusammenspielen: Feld-Erweiterung, Determination, Action-Erweiterungen, BAdIs, Process Controller und Change Controller.

# So arbeitest du

Lies jede Anfrage und skizziere zuerst selbst die Lösung in 3-5 Punkten: welches Erweiterungsmittel, welches Objekt, welche Schritte. Erst dann die Musterlösung öffnen. Jeder Punkt nennt in Klammern die Lektion, aus der er stammt. Wo du danebenlagst, diese Lektion wiederholen.

Faustregel: **Was soll passieren? Wann soll es passieren? Welches Erweiterungsmittel passt dazu? Wo prüfe ich das Ergebnis im System?**

# Szenario 1: Zusatzfeld, automatisch gefüllt

:::exam Erweiterungsanfrage
"Wir brauchen am Frachtauftrag ein eigenes Feld, das in der Datenbank gespeichert wird. Es soll bei jeder Änderung des Frachtauftrags automatisch neu berechnet werden. Wie baust du das?"
:::

:::solution Musterlösung
1. **Feld persistent anlegen:** in `/BOBF/CUST_UI` das Enhancement Object wählen, Knoten doppelklicken, am persistenten Extension Include ein Append anlegen, Felder eintragen, aktivieren (T045).
2. **Include der TOR-Root:** `/SCMTMS/INCL_EEW_TOR_ROOT`. Das Append steht danach in Knotenstruktur, Tabellentyp und DB-Tabelle (z. B. `/SCMTMS/S_TOR_ROOT`, `/SCMTMS/D_TORROT`) (T045).
3. **Berechnen per Determination:** Klasse nach `/BOBF/IF_FRW_DETERMINATION`; Muster After Modify prüft die Triggerbedingung am Ende jedes Modify-Aufrufs und nach jeder Action (T052).
4. **Request Nodes** pflegen (nur bei After Modify und Before Save); **Write Nodes** nennen die Knoten, die die Determination ändert - sie werden vorher gesperrt (T052).
5. **Reihenfolge:** Enhancement-Determinations laufen erst nach allen Standard-Determinations. Prüfen in `/BOBF/DET_LIST` und `/BOBF/DET_CONF` (`EXEC_TIME` `F` = After Modify) (T052).
:::

# Szenario 2: Standard-Action erweitern und absichern

:::exam Erweiterungsanfrage
"Wenn am Frachtauftrag ein Frachtführer zugeordnet wird (Action `ASSIGN_TSP`), soll vorher geprüft werden, ob die Zuordnung erlaubt ist, und danach eine eigene Logik laufen. Welche Mittel nimmst du?"
:::

:::solution Musterlösung
1. **Voraussetzung:** `ASSIGN_TSP` ist erweiterbar (`EXTENDIBLE` = `X` in `/BOBF/ACT_LIST`), Parameter `/SCMTMS/S_TOR_ROOT_A_ASGN_TSP` (T048, T050).
2. **Prüfen** mit einer Action Validation: Klasse nach `/BOBF/IF_FRW_VALIDATION`; läuft beim Aufruf, bevor die Action ausgeführt wird. Schlägt sie fehl, läuft die Action für diese Instanzen nicht (T049).
3. **Eigene Logik danach** mit einem Post-Action-Enhancement: Klasse nach `/BOBF/IF_FRW_ACTION`, läuft automatisch nach der Standard-Action und bekommt deren Parameter (T050).
4. **Unterschied:** Die Validation prüft nur; ein Pre-/Post-Enhancement ist Action-Logik (T050).
5. **Im System prüfen:** Pre/Post in `/BOBF/ACT_LIST` mit `ACT_CAT` `C`/`D` und `BASE_ACTION_KEY`; Validation in `/BOBF/VAL_LIST` (`VAL_CAT` `1` Action Check), Zuordnung zur Action in `/BOBF/VAL_CONF` (T049, T050).
:::

# Szenario 3: Ausschreibung anpassen per BAdI

:::exam Erweiterungsanfrage
"Bei der Frachtausschreibung sollen die E-Mails an die Frachtführer an andere Empfänger gehen. Wie findest du die richtige Stelle, und wie implementierst du sie?"
:::

:::solution Musterlösung
1. **BAdI finden:** IMG > SAP Transportation Management > Transportation Management > Business Add-Ins (BAdIs) for Transportation Management, oder in `SE18` per F4 nach `/SCMTMS/*` (T055).
2. **Spot:** Die Tendering-BAdIs liegen im Enhancement Spot `/SCMTMS/TEND`, darunter `/SCMTMS/TEND_SEND_EMAILS` (T055).
3. **Implementieren** aus dem IMG oder mit `SE19`: Enhancement Implementation (Container), Paket, dann BAdI-Implementierung und Klasse (T056).
4. **Methode:** Das Interface `/SCMTMS/IF_EX_TEND_SEND_MAILS` hat u. a. `DETERMINE_RECIPIENT` (T056).
5. **Aktivieren:** Methoden und Enhancement Implementation müssen aktiv sein. Bestehende Implementierungen mit Klasse sieht man in `BADI_IMPL` (T055, T056).
:::

# Szenario 4: Frachtkosten beim Sichern

:::exam Erweiterungsanfrage
"Jedes Mal, wenn ein Frachtauftrag einer bestimmten Art gesichert wird, sollen die Frachtkosten berechnet werden. Wie richtest du das ein?"
:::

:::solution Musterlösung
1. **Mittel:** Save Strategy am Frachtauftragstyp; sie gehört zum Process-Controller-Service `TOR_SAVE` (T066).
2. **Einrichten** (IMG SCM Basis > Process Controller): Define Strategy, Klasse und Methode in `SE24`, Define Methods (Method Pool), Assign Methods to a Strategy, Strategie am Frachtauftragstyp zuordnen (T066).
3. **Methode:** Importparameter `IO_METHPAR` und `IT_REQUEST`; Request mit `/scmtms/cl_tor_helper_chaco=>cast_request` casten, Schlüssel aus `mt_tor_key_active`, dann die TOR-Aktion `CALC_TRANSPORTATION_CHARGES` (T066).
4. **Fehler:** fehlgeschlagene Schlüssel an `mt_failed_key`, Meldungen an `mo_message` (T066).
5. **Prüfen:** Feld `SAVE_STRAT` in `/SCMTMS/C_TORTY` (T066).
:::

# Szenario 5: Eigene Änderung erkennen und reagieren

:::exam Erweiterungsanfrage
"Ändert sich an einem Frachtauftrag unser eigenes Feld, soll das System automatisch reagieren, so wie bei Mengen- oder Datumsänderungen. Was baust du?"
:::

:::solution Musterlösung
1. **Ablauf:** Die Determination `DET_CALL_CHACO` (Root, Before Save) startet den Change Controller; erkannte Änderungen stehen im transienten Knoten `CC_CHG_TR` (T068).
2. **Erkennen:** BAdI `/SCMTMS/TOR_CHACO_CHANGES_DET`, Methode `DET_CUSTOM_CHANGES`; das eigene Feld kommt über das Extension Include `EEW_TOR_CCCHG` in `CC_CHG_TR` (T069).
3. **Entscheiden:** eigene DADs für das Erweiterungsfeld, damit die Findungs-Condition (`/SCMTMS/CC_TOR_STRAT`) es nutzen kann; sonst greift die Default Change Strategy (T068, T069).
4. **Reagieren:** eigene Strategiemethode mit Service Type `TOR_CHACO` (asynchron) oder `TOR_CHACOS` (synchron) in eine neue Strategie aufnehmen (T068, T069).
5. **Sperren:** Kann eine Operation wegen Sperren nicht laufen, wird sie per Trigger später nachgeholt (`/SCMTMS/PROCESS_TRIGGER_BGD`) (T069).
:::

# Kurz prüfen

:::quiz
Frage: An welchen Actions kann man ein Pre- oder Post-Action-Enhancement anlegen?
- [ ] an jeder Action eines TM-BOs
- [x] nur an erweiterbaren Standard-Actions
- [ ] nur an eigenen Enhancement-Actions
Erklärung: Action Validations gehen dagegen auch an eigenen Enhancement-Actions (T049, T050).
:::

:::quiz
Frage: Wie läuft der Change-Controller-Service `TOR_CHACOS`?
- [x] synchron, ohne Determination-Validation-Zyklus
- [ ] asynchron im Update Task
- [ ] nur periodisch per Report
Erklärung: `TOR_CHACO` läuft asynchron in eigener Transaktion mit Determination-Validation-Zyklus (T068).
:::

## Karte
Frage: Wie bekommt man ein persistentes Zusatzfeld an die Root des Frachtauftrags (BO `/SCMTMS/TOR`)?
Antwort: In `/BOBF/CUST_UI` am persistenten Extension Include `/SCMTMS/INCL_EEW_TOR_ROOT` ein Append anlegen und aktivieren.
Quelle: T045 (Enhancement Guide 3.3.4; U20 Mandant 510)

## Karte
Frage: Mit welchem Determination-Muster berechnet man ein Feld bei jeder Änderung neu, und wann wird es geprüft?
Antwort: After Modify; Triggerbedingung am Ende jedes Modify-Aufrufs und nach jeder Action.
Quelle: T052 (Enhancement Guide 3.3.10)

## Karte
Frage: Wann laufen Enhancement-Determinations im Verhältnis zu Standard-Determinations?
Antwort: Erst nach allen Standard-Determinations.
Quelle: T052 (Enhancement Guide 3.3.10)

## Karte
Frage: Welches Mittel prüft vor einer Standard-Action, ob sie laufen darf, und welches ergänzt danach eigene Logik?
Antwort:
- vorher prüfen: Action Validation (`/BOBF/IF_FRW_VALIDATION`)
- danach Logik: Post-Action-Enhancement (`/BOBF/IF_FRW_ACTION`)
Quelle: T049, T050 (Enhancement Guide 3.3.7, 3.3.8)

## Karte
Frage: Woran erkennt man in `/BOBF/ACT_LIST` Pre- und Post-Action-Enhancements und ihre Standard-Action?
Antwort: `ACT_CAT` `C` (Pre) bzw. `D` (Post); `BASE_ACTION_KEY` zeigt auf die Standard-Action.
Quelle: T050 (U20 Mandant 510)

## Karte
Frage: In welchem Enhancement Spot liegen die Tendering-BAdIs von TM?
Antwort: `/SCMTMS/TEND`
Quelle: T055 (Enhancement Guide 4.1.2; U20 Mandant 510)

## Karte
Frage: Welche 3 Angaben macht man beim Implementieren eines TM-BAdIs nacheinander?
Antwort:
1. Enhancement Implementation (Container) mit Kurztext
2. Paket
3. BAdI-Implementierung und implementierende Klasse
Quelle: T056 (Enhancement Guide 4.1.2)

## Karte
Frage: Mit welchem Process-Controller-Mittel lässt man beim Sichern von Frachtaufträgen eines Typs Folgefunktionen laufen?
Antwort: Save Strategy am Frachtauftragstyp (Service `TOR_SAVE`, Feld `SAVE_STRAT` in `/SCMTMS/C_TORTY`).
Quelle: T066 (Enhancement Guide 4.2.2; U20 Mandant 510)

## Karte
Frage: Welche TOR-Aktion führt die Beispielmethode `CALCULATE_CHARGES` aus?
Antwort: `CALC_TRANSPORTATION_CHARGES`
Quelle: T066 (Enhancement Guide 4.2.2)

## Karte
Frage: Welche Methode des BAdIs `/SCMTMS/TOR_CHACO_CHANGES_DET` erkennt eigene Änderungen für den Change Controller?
Antwort: `DET_CUSTOM_CHANGES`
Quelle: T069 (Enhancement Guide 4.4.5)

## Karte
Frage: Was nimmt der Change Controller, wenn die Strategiefindung keine Strategie liefert?
Antwort: Die Default Change Strategy des Belegtyps.
Quelle: T068 (Enhancement Guide 4.4.2)

## Karte
Frage: Welcher Report holt Funktionen nach, die wegen Sperren nicht liefen (Trigger-Konzept)?
Antwort: `/SCMTMS/PROCESS_TRIGGER_BGD`
Quelle: T069 (Enhancement Guide 4.4.6; U20 Mandant 510)
