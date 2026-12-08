---
bereich: SAP TM > Prozess
lektion: P006 Arbeitsvorräte (POWL) in TM
nummer: P006
stufe: 1
quellen: SAP Learning S48600 U1 L2 "Accessing Transportation Management Using SAP Fiori Apps"; U20 Mandant 510 (Transaktionen /SCMTMS/WD..W, Paket /SCMTMS/UI_POWL)
---

# Lernziel

Nach dieser Lektion kannst du erklären, was ein persönlicher Arbeitsvorrat (POWL) in TM ist, was man darin einstellen kann und welche Arbeitsvorräte es für die wichtigsten TM-Belege gibt.

# Was ist POWL?

**POWL** steht für **Personal Object Worklist**, auf Deutsch persönlicher Arbeitsvorrat. In TM ist es eines der flexibelsten Werkzeuge für den Alltag:

- Es zeigt eine **Übersicht über alle Belege**, mit denen man arbeitet - zum Beispiel alle eigenen Freight Orders.
- Man legt **Abfragen** (Queries) an, ähnlich wie Selektionsvarianten in SAP ERP, und kann sie speichern, ändern, löschen und in Kategorien ordnen.
- **Knöpfe** über der Liste rufen Funktionen am markierten Beleg auf.
- Die **Tabelle** lässt sich filtern und personalisieren (Spalten, Sortierung).
- Man kann eine einzelne oder alle Abfragen **aktualisieren**. Das läuft asynchron; bis die neuen Ergebnisse da sind, bleibt die alte Liste sichtbar.

```diagram
Arbeitsvorrat öffnen : z. B. Frachtaufträge
Abfrage wählen | Abfrage anlegen : wie eine Selektionsvariante
Liste filtern und personalisieren
> Beleg markieren
Funktion über Knopf : am markierten Beleg
```

# Die Arbeitsvorräte in TM

In U20 gibt es für fast jeden TM-Beleg einen Arbeitsvorrat. Die Transaktionen enden auf `W` und starten im Fiori Launchpad:

| Transaktion | Arbeitsvorrat |
|---|---|
| `/SCMTMS/WD01W` | Auftragsintegration |
| `/SCMTMS/WD02W` | Lieferintegration |
| `/SCMTMS/WD03W` | Speditionsaufträge |
| `/SCMTMS/WD10W` | Frachteinheiten |
| `/SCMTMS/WD11W` | Frachtbuchungen |
| `/SCMTMS/WD12W` | Frachtaufträge |
| `/SCMTMS/WD13W` | Serviceaufträge |
| `/SCMTMS/WD19W` | Ausschreibungen |
| `/SCMTMS/WD22W` | Frachtabrechnungen |
| `/SCMTMS/WD33W` | Frachtvereinbarungen |
| `/SCMTMS/WD81W` | Ressourcen |
| `/SCMTMS/WD82W` | Transportnetz |

Zum Merken: Die Zahl in der Mitte gehört zum Beleg. `WD12W` ist der Arbeitsvorrat Frachtaufträge, `WD12C` zeigt eine einzelne Freight Order an (siehe P004).

:::important
Die TM-Arbeitsvorräte sind POWL-Anwendungen: In U20 liegen die TM-Klassen dafür im Paket `/SCMTMS/UI_POWL`, zum Beispiel die Hilfsklasse zur Web-Dynpro-Komponente `/SCMTMS/WDC_POWL_OVP`.
:::

# Im System

In U20 (Mandant 510):

- `/SCMTMS/WD12W` "Frachtaufträge" starten.
- Eine eigene Abfrage anlegen, z. B. alle Freight Orders der Art `1000`, und speichern.
- Die Tabelle personalisieren: zwei Spalten ausblenden, nach Erstellungsdatum sortieren.
- Eine Freight Order markieren und über einen Knopf öffnen.

# Quiz

:::quiz
Frage: Wofür steht **POWL**?
- [ ] Planning Object Work List
- [x] Personal Object Worklist
- [ ] Process Order Workflow Log
:::

:::quiz
Frage: Womit vergleicht der SAP-Kurs die **Abfragen** in einem POWL?
- [ ] mit Fiori-Kacheln
- [x] mit Selektionsvarianten in SAP ERP
- [ ] mit ABAP-Reports
:::

:::quiz
Frage: Welche Transaktion startet den Arbeitsvorrat **Frachtaufträge**?
- [ ] `/SCMTMS/WD12C`
- [x] `/SCMTMS/WD12W`
- [ ] `/SCMTMS/WD22W`
Erklärung: `WD12C` zeigt eine einzelne Freight Order an, `WD22W` ist der Arbeitsvorrat Frachtabrechnungen.
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Jeder Disponent soll morgens auf einen Blick sehen, welche seiner Frachtaufträge heute abgeholt werden. Geht das ohne Programmierung?"
:::

:::solution Musterantwort
1. **Ja, mit dem persönlichen Arbeitsvorrat (POWL):** Arbeitsvorrat Frachtaufträge öffnen (`/SCMTMS/WD12W` bzw. die Kachel im Launchpad).
2. **Eigene Abfrage** anlegen - wie eine Selektionsvariante - mit den passenden Kriterien, und speichern. Jeder Disponent kann seine eigene haben.
3. **Liste personalisieren:** nur die Spalten, die er braucht, sinnvoll sortiert.
4. **Arbeiten direkt aus der Liste:** Beleg markieren und über die Knöpfe bearbeiten. Die Liste lässt sich jederzeit aktualisieren.
:::

# Quellen

- [SAP Learning S48600 U1 L2: Accessing Transportation Management Using SAP Fiori Apps](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/accessing-transportation-management-using-sap-fiori-apps_c879ffbb-996f-4434-ac1c-81a252a88bd7)
- U20 Mandant 510, gesehen am 03.12.2026: Transaktionstexte `/SCMTMS/WD..W` (Tabelle `TSTCT`), Start über Launchpad-App-Deskriptor (Tabelle `TSTCP`), Paket `/SCMTMS/UI_POWL`.

## Karte
Frage: Wofür steht **POWL**, und was ist das?
Antwort: **Personal Object Worklist** - persönlicher Arbeitsvorrat: zentrale, personalisierte Liste der Belege, mit denen man arbeitet.
Quelle: SAP Learning S48600 U1 L2

## Karte
Frage: Was kann man mit den **Abfragen** (Queries) in einem POWL tun?
Antwort: Anlegen, speichern, ändern, löschen und in Kategorien ordnen - ähnlich wie Selektionsvarianten in SAP ERP.
Quelle: SAP Learning S48600 U1 L2

## Karte
Frage: Was passiert, wenn man in einem POWL eine Abfrage aktualisiert?
Antwort: Die Aktualisierung läuft asynchron; die bisherige Liste bleibt sichtbar, bis die neuen Ergebnisse da sind.
Quelle: SAP Learning S48600 U1 L2

## Karte
Frage: Welche Transaktion startet den Arbeitsvorrat **Frachtaufträge**?
Antwort: `/SCMTMS/WD12W`
Quelle: U20 Mandant 510, Tabelle `TSTCT`

## Karte
Frage: Welche Transaktion startet den Arbeitsvorrat **Frachteinheiten**?
Antwort: `/SCMTMS/WD10W`
Quelle: U20 Mandant 510, Tabelle `TSTCT`

## Karte
Frage: Welche Transaktion startet den Arbeitsvorrat **Frachtabrechnungen**?
Antwort: `/SCMTMS/WD22W`
Quelle: U20 Mandant 510, Tabelle `TSTCT`

## Karte
Frage: Für welche Belege sind die Arbeitsvorräte `/SCMTMS/WD11W`, `/SCMTMS/WD13W` und `/SCMTMS/WD03W`?
Antwort:
- `WD11W`: Frachtbuchungen
- `WD13W`: Serviceaufträge
- `WD03W`: Speditionsaufträge
Quelle: U20 Mandant 510, Tabelle `TSTCT`

## Karte
Frage: Was ist der Unterschied zwischen `/SCMTMS/WD12W` und `/SCMTMS/WD12C`?
Antwort:
- `WD12W`: Arbeitsvorrat Frachtaufträge (Liste)
- `WD12C`: eine Freight Order anzeigen
Quelle: U20 Mandant 510, Tabelle `TSTCT`
