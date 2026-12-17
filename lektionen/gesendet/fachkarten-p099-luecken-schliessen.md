---
bereich: SAP TM > Prozess
lektion: P099 Lücken schließen
nummer: P099
stufe: 3
quellen: Musterantworten der Szenario-Trainings und Lektionen P011-P078 mit deren Quellen; keine neuen Fakten. Anleitung zur Testfunktion der Karteikarten-App
---

# Lernziel

Nach dieser Lektion weißt du, welche Lektionen du vor der Prüfung noch einmal brauchst: aus den verfehlten Punkten der Probeprüfungen P097 und P098 und aus den Karten, die du in der App oft nicht weißt. Dazu kommen Signalwörter aus Kundenfragen, die in den Probeprüfungen nicht vorkamen.

# Schritt 1: Liste aus den Probeprüfungen

Du hast in P097 und P098 je verfehltem Punkt die Lektionsnummer notiert. Ordne sie den Stufen zu:

| Stufe | Lektionen | Probeprüfung |
|---|---|---|
| Einordnung, Stammdaten, Netz | P001-P021 | P097 A1, P098 A1 |
| Anforderungen, Freight Units, Lieferungen | P022-P032 | P097 A1-A2, P098 A2 |
| Planung, Frachtführer | P033-P050 | P097 A2-A3, P098 A3 |
| Ausführung, Lager | P051-P060 | P097 A4, P098 A2, A4 |
| Kosten | P061-P075 | P097 A5, P098 A5 |
| Abrechnung, Verteilung, Einkauf | P076-P085 | P097 A6, P098 A6-A7 |

Kommt eine Lektion zweimal oder öfter vor: Lektionstext neu lesen, dann ihre Szenario-Übung ohne Musterantwort lösen. Bei einmaligem Fehler reicht die Karte dazu.

# Schritt 2: Schwache Karten in der App finden

Die App kennt deinen Lernstand je Karte; diese Lektion kann ihn nicht sehen. So findest du die schwachen Karten selbst:

1. Buch SAP TM öffnen, Knopf **Testen**.
2. Unter **Karten** das Fach **Lernen** der Kartei-Box wählen: das sind Karten, die du gerade lernst oder nach "Nochmal" neu lernst.
3. Test starten und ehrlich mit **Gewusst** oder **Nicht gewusst** antworten. Der Test ändert die Lerntermine nicht.
4. Im Ergebnis stehen die nicht gewussten Karten. Ihre Quelle nennt die Lektion: die kommt auf deine Liste aus Schritt 1.
5. **Nicht gewusste neu lernen**: die Karten kommen im Lernen bald wieder, wie nach "Nochmal". Oder **Nicht gewusste noch einmal testen**.

:::important Reihenfolge
Erst die Lektion lesen, dann die Karten neu lernen. Eine Karte allein erklärt das Warum nicht - das fragt die Szenario-Prüfung aber.
:::

# Schritt 3: Signalwörter aus Kundenfragen

Diese Punkte kamen in den Szenario-Trainings vor, aber nicht in den Probeprüfungen. Achte im Kundensatz auf das Signal:

| Signal im Kundensatz | Lösung | Lektion |
|---|---|---|
| "nie zusammen, außer der Disponent entscheidet es" | Inkompatibilität: automatisch "darf nicht verletzt werden", manuell "Warnung" | P019 |
| "Leergut nimmt er zurück" | zweite Lane in Gegenrichtung | P011, P014 |
| "Path Finder findet einen Weg, die Planung nicht" | Inkompatibilitäten und Gültigkeitszeiträume prüfen | P011 |
| "gepackte Paletten nicht verteilen" | HU-Positionen: alle Produkte einer HU in eine FU | P027 |
| "große Änderung soll den Lkw prüfen" | `DEF_CHACO`: Kapazitätsprüfung, bei Überlast Ausführungssperre | P030 |
| "Achslast" | Ladeplanung, Ergebnis ist eine Näherung | P044 |
| "Pausen der Fahrer" | Driving and Working Constraint Profiles im Planungsprofil | P040 |
| "Pauschale bis zum Hafen" | Through Rate, im Calculation Profile aktiv | P072 |
| "Gebühr gehört zu keiner Stufe" | "mixed" Calculation Level | P072 |
| "Kostenposition fällt weg, FO schon abgerechnet" | Gutschrift - Kosten nur hinzufügen, nicht entfernen | P076 |
| "Rechnung weicht ab" (Enterprise Services) | Dispute Case an der Carrier Invoice | P078 |

# Quiz

:::quiz
Frage: Eine Lektion taucht in beiden Probeprüfungen bei verfehlten Punkten auf. Was tust du zuerst?
- [ ] Nur ihre Karten neu lernen
- [x] Lektionstext neu lesen und ihre Szenario-Übung ohne Musterantwort lösen
- [ ] Nichts, die Wiederholung regelt das
Erklärung: Die Karten sichern Fakten, die Szenarien das Begründen.
:::

:::quiz
Frage: Der Kunde sagt: "Unser Path Finder findet einen Weg, aber TM plant trotzdem nichts." Wo suchst du?
- [ ] In der Lane-Richtung
- [x] Bei Inkompatibilitäten und Gültigkeitszeiträumen
- [ ] Im Settlement Profile
Erklärung: P011 - der Path Finder berücksichtigt beides nicht.
:::

# Quellen

- Szenario-Trainings P021, P032, P050, P074 und Lektionen P011-P078 mit deren Quellen (SAP Learning S48600, S4TM2, S4TM3; SAP-Hilfe; U20 Mandant 510).
- Testfunktion: Karteikarten-App, Buch SAP TM, Testen.

## Karte
Frage: Wie trennt man Kühlware von Normalware, wenn der Disponent im Notfall trotzdem zusammen planen darf?
Antwort: Inkompatibilität; automatische Planung "darf nicht verletzt werden", manuelle Planung "Warnung".
Quelle: P019 (S48600 U4 L2, S4TM2 U3 L3)

## Karte
Frage: Warum braucht die Leergut-Rückfahrt eine eigene Transportation Lane?
Antwort: Lanes gelten nur in eine Richtung.
Quelle: P014 (S48600 U3 L4, S4TM2 U2 L2)

## Karte
Frage: Der Path Finder findet einen Weg, die Planung aber nicht. Was prüft man?
Antwort: Inkompatibilitäten und Gültigkeitszeiträume; die berücksichtigt der Path Finder nicht.
Quelle: P011 (S48600 U3 L1)

## Karte
Frage: Wie bildet TM Freight Units, wenn die Lieferung HU-Positionen enthält?
Antwort: Alle Produkte einer HU kommen in eine Freight Unit.
Quelle: P027 (S4TM2 U3 L5)

## Karte
Frage: Was tut die Change-Controller-Strategie `DEF_CHACO` bei einer großen Mengenänderung?
Antwort: Kapazitätsprüfung; bei Überlast Ausführungssperre der Frachtaufträge.
Quelle: P030 (S4TM2 U3 L7)

## Karte
Frage: Womit plant man Lenk- und Ruhezeiten der Fahrer in der embedded Terminierung?
Antwort: Driving and Working Constraint Profiles im Customizing, im Planungsprofil aktiviert.
Quelle: P040 (S4TM2 U5 L2, SAP-Hilfe "Scheduling")

## Karte
Frage: Was zeigt die Ladeplanung zur Achslast, und wie verlässlich ist das?
Antwort: Max- gegen Ist-Gewicht je Achsgruppe; eine Näherung, die geprüft werden muss.
Quelle: P044 (S48600 U6 L5, S4TM2 U7 L2)

## Karte
Frage: Welche Funktion passt zu "ein Pauschalpreis über mehrere Stufen bis zum Hafen"?
Antwort: Through Rate, im Calculation Profile aktiviert.
Quelle: P072 (S4TM3 U3 L3)

## Karte
Frage: Warum braucht man eine Gutschrift, wenn bei einer abgerechneten Freight Order eine Kostenposition wegfällt?
Antwort: Zu einer abgerechneten FO kann man Kosten nur hinzufügen, nicht entfernen.
Quelle: P076 (S48600 U8 L3, S4TM3 U4 L1)

## Karte
Frage: Was legt TM an, wenn eine per Enterprise Services gesendete Carrier-Rechnung von den erwarteten Kosten abweicht?
Antwort: Einen Dispute Case an der Carrier Invoice; jede Einzelabweichung ist ein Dispute Item.
Quelle: P078 (S48600 U8 L3)
