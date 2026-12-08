---
bereich: SAP TM > Prozess
lektion: P029 Lieferungen auslösen, anlegen, verwalten
nummer: P029
stufe: 2
quellen: SAP Learning S4TM2 U3 L4 "Trigger, Create, and Manage Deliveries"; SAP-Hilfe S/4HANA 2025 FPS02 "Creation of Deliveries from TM", "Creation of Delivery Proposals"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du die beiden Integrationsszenarien für Lieferungen unterscheiden, erklären, wie TM einen Liefervorschlag bildet, woher Termine und Mengen kommen, was das Lieferprofil steuert und von wo aus man Lieferungen anlegt.

# Wer führt: TM oder SD/MM?

Ob der Prozess in TM mit dem Auftrag oder mit der Lieferung beginnt, hängt von den Anforderungen des Kunden ab (Grundlagen in P023):

- Laufen **vor** dem Transport andere Versandaktivitäten, nimmt man eher die **Lieferung**.
- Werden die Waren mit allen Versandaktivitäten verkauft, ist der **Auftrag** die Basis der Planung.

Danach läuft der Prozess in beiden Fällen gleich weiter.

| Szenario | Wer führt | Ablauf |
|---|---|---|
| Order Integration **with** Delivery Proposal | TM | Auftrag in SD/MM, Freight Units in TM automatisch, Planung; TM schlägt Lieferungen vor, SD/MM legt sie an |
| Delivery Integration **without** Delivery Proposal | SD/MM | Freight Units erst nach Lieferanlage; sie spiegeln die Splits und Konsolidierungen aus SD/MM |

Ohne Liefervorschlag beeinflusst die Planung das Lieferdatum nicht mehr: Die **Termine in der Freight Unit sind harte Restriktionen**.

# Der Liefervorschlag

Mit Liefervorschlag ist nach der Planung auf Frachtaufträgen das Lieferdatum bekannt. TM **schlägt vor**, SD/MM bzw. LE **entscheidet**, wie die Lieferung angelegt wird. Ein Vorschlag besteht aus **Gruppen von Freight Units, die zusammen geliefert werden können**.

Woher die Daten kommen:

| Daten | Quelle |
|---|---|
| Termine | Frachtauftrag oder Frachtbuchung; ohne Planung aus den Freight Units |
| Mengen | Freight Units |
| Belegreferenzen (z. B. Auftragsnummer) | Auftrag bzw. auftragsbasierte Anforderung |

LE legt Aus- oder Anlieferungen an. LE darf nach eigenen Kriterien **weiter splitten**, ändert aber die **Termine von TM nicht** und fasst Vorschläge **nicht zusammen**. Danach erhält TM den Status der Lieferanlage.

TM kann die Lieferanlage auch **vor der Planung** auslösen.

## Konsolidierung

- Je Vorschlag nur **ein** Frachtauftrag bzw. eine Frachtbuchung. Freight Units verschiedener Aufträge im selben Frachtauftrag können in einen Vorschlag.
- Liegen Freight Units eines Auftrags auf mehreren Frachtaufträgen, entstehen **mehrere** Lieferungen.
- Ist Auftragskombination für einen Auftrag nicht erlaubt, kommt er nicht mit anderen zusammen.
- Gleich sein müssen: Quell- und Zielort, Incoterms, Versandbedingungen, Belegart, nach der Planung auch Start- und Zielstopp.

:::important
LE verbraucht Einteilungen chronologisch. TM schlägt darum keine Lieferung für eine Einteilung vor, solange eine frühere Einteilung derselben Position noch keinen Vorschlag hat; solche Freight Units fallen aus der Auswahl.
:::

# Lieferprofil

Das Lieferprofil ist optional, aber sinnvoll, damit man dieselben Einstellungen wiederverwendet. Fiori: **Profiles and Settings > Create delivery profile**.

| Einstellung | Wirkung |
|---|---|
| Anlage vor der Planung | je Freight Unit, je Auftragsposition oder je Auftrag (U20: Domäne `/SCMTMS/DLV_CREATION`, Werte 01-03) |
| Planungsergebnis fixieren | nach der Übergabe nicht mehr in TM änderbar; fixiert wird bei der Vorschlagserstellung |
| Inkompatibilitäten | verhindern, dass bestimmte Freight Units oder Positionen in einen Vorschlag kommen |
| Sperren | Freight Units/Frachtaufträge mit Planungs- und/oder Ausführungssperre ausschließen |

Sperren im Frachtauftrag prüft das System nur, wenn man im **Frachtauftragskontext** startet (Frachtauftrags-Liste, -UI oder Frachtauftrags-Selektionsprofil im Report); sonst nur die Sperren der Freight Units.

In U20 liegen die Felder in der Struktur `/SCMTMS/S_DLVPROF_ROOT`, u. a. `FIX_PLN_RESULTS`, `DLV_CREATION`, `FLTR_BLOCKED_FOR_PLN`, `FLTR_BLOCKED_FOR_EXE`.

# Wo man Lieferungen anlegt

Voraussetzungen: Freight Units zum Auftrag vorhanden, Auftrag nicht liefergesperrt, Lieferung erwartet (Steuerschlüssel mit TM-relevanten Lieferungen).

| Weg | Besonderheit |
|---|---|
| Hintergrund: Programm/Transaktion `/SCMTMS/DLV_BATCH` | Selektionskriterien oder Selektionsprofil, optional Lieferprofil; nur für Freight Units ohne bisherigen Vorschlag |
| App **Delivery Proposal Builder** | Profile wählen, Belege auswählen, Vorschläge prüfen, dann anlegen |
| App **Freight Orders - Worklist**, Drucktaste Create Deliveries | Liste der Freight Units, Auswahl, Vorschläge prüfen |
| **Transportation Cockpit**, Drucktaste Create Delivery Proposals | nach der Planung, Vorschläge prüfen |

Für das Senden aus dem Frachtauftrag braucht die **Frachtauftragsart** ein Lieferprofil (Customizing TM: Freight Order Management > Freight Order > Define Freight Order Types).

**Schüttgut:** Erfasst man im Frachtauftrag ein abweichendes Ist-Volumen oder -Gewicht, entsteht der Vorschlag mit den Ist-Mengen, ohne Freight-Unit-Split. Dafür muss das Logistics Integration Profile abweichende Ist-Mengen erlauben.

# Quiz

:::quiz
Frage: Woher nimmt TM die Termine für einen Liefervorschlag, wenn die Freight Units schon auf einem Frachtauftrag liegen?
- [ ] aus dem Kundenauftrag
- [x] aus dem Frachtauftrag bzw. der Frachtbuchung
- [ ] aus dem Lieferprofil
:::

:::quiz
Frage: Was darf LE mit einem Liefervorschlag von TM tun?
- [x] nach eigenen Kriterien weiter splitten
- [ ] Termine ändern
- [ ] mehrere Vorschläge zusammenfassen
:::

:::quiz
Frage: Welche Folge hat die Option "Planungsergebnis fixieren" im Lieferprofil?
- [ ] Die Lieferung kann in LE nicht mehr gesplittet werden.
- [x] Nach der Übergabe kann das Planungsergebnis in TM nicht mehr geändert werden.
- [ ] Die Freight Units werden gelöscht.
:::

# Szenario-Übung

:::exam Kundenfrage
"Unsere Disposition plant in TM Touren für Kundenaufträge. Die Lieferungen sollen erst danach entstehen, mit den Terminen aus der Tour. Nach der Übergabe soll niemand mehr die Tour ändern. Aufträge von Kunden mit Sperrvermerk für die Ausführung sollen keine Lieferung bekommen. Nachts soll das automatisch laufen."
:::

:::solution Musterantwort
1. **Szenario:** Order Integration with Delivery Proposal; TM führt, schlägt Lieferungen vor, LE legt sie an.
2. **Termine:** TM nimmt sie aus dem Frachtauftrag; LE ändert sie nicht, darf aber weiter splitten.
3. **Lieferprofil:** Planungsergebnis fixieren (dann in TM nicht mehr änderbar) und Freight Units/Frachtaufträge mit Ausführungssperre ausschließen. Frachtauftragssperren wirken nur bei Start im Frachtauftragskontext.
4. **Nachtlauf:** `/SCMTMS/DLV_BATCH` als Hintergrundjob mit Selektionsprofil und Lieferprofil; er greift nur Freight Units ohne bisherigen Vorschlag.
5. **Konsolidierung:** Je Vorschlag ein Frachtauftrag; Quell-/Zielort, Incoterms, Versandbedingungen, Belegart und Stopps müssen gleich sein.
:::

# Quellen

- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 3, Lektion "Trigger, Create, and Manage Deliveries", gelesen am 05.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, "Creation of Deliveries from TM" und "Creation of Delivery Proposals", gelesen am 05.12.2026.
- U20 Mandant 510: Programm `/SCMTMS/DLV_BATCH`, Struktur `/SCMTMS/S_DLVPROF_ROOT`, Domäne `/SCMTMS/DLV_CREATION`, gelesen am 05.12.2026.

## Karte
Frage: Welche zwei Integrationsszenarien für Lieferungen nennt der Kurs, und wer führt jeweils?
Antwort: Order Integration with Delivery Proposal (TM führt) und Delivery Integration without Delivery Proposal (SD/MM führt Lieferanlage und Konsolidierung).
Quelle: S4TM2 U3 L4

## Karte
Frage: Was gilt im Szenario ohne Liefervorschlag für die Termine in der Freight Unit?
Antwort: Die Planung beeinflusst das Lieferdatum nicht mehr; die Termine der Freight Unit sind harte Restriktionen.
Quelle: S4TM2 U3 L4

## Karte
Frage: Woraus besteht ein Liefervorschlag?
Antwort: Aus Gruppen von Freight Units, die zusammen geliefert werden können.
Quelle: S4TM2 U3 L4; SAP-Hilfe 2025 FPS02, "Creation of Deliveries from TM"

## Karte
Frage: Woher nimmt TM Termine, Mengen und Belegreferenzen für den Liefervorschlag?
Antwort: Termine aus Frachtauftrag/Frachtbuchung (ohne Planung aus den FUs), Mengen aus den FUs, Belegreferenzen aus dem Auftrag bzw. der auftragsbasierten Anforderung.
Quelle: S4TM2 U3 L4

## Karte
Frage: Was darf LE mit einem Liefervorschlag von TM tun, und was nicht?
Antwort: Weiter splitten nach eigenen Kriterien ja; Termine ändern und Vorschläge zusammenfassen nein.
Quelle: SAP-Hilfe 2025 FPS02, "Creation of Deliveries from TM"

## Karte
Frage: Wie viele Frachtaufträge darf ein Liefervorschlag umfassen?
Antwort: Einen (bzw. eine Frachtbuchung). FUs eines Auftrags auf mehreren Frachtaufträgen ergeben mehrere Lieferungen.
Quelle: SAP-Hilfe 2025 FPS02, "Creation of Delivery Proposals"

## Karte
Frage: Welche Daten müssen gleich sein, damit Freight Units in einen Liefervorschlag kommen?
Antwort: Quell- und Zielort, Incoterms, Versandbedingungen, Belegart, nach der Planung auch Start- und Zielstopp.
Quelle: SAP-Hilfe 2025 FPS02, "Creation of Delivery Proposals"

## Karte
Frage: Warum schließt TM manche Freight Units wegen Einteilungen aus?
Antwort: LE verbraucht Einteilungen chronologisch; TM schlägt keine Lieferung für eine Einteilung vor, solange eine frühere derselben Position keinen Vorschlag hat.
Quelle: SAP-Hilfe 2025 FPS02, "Creation of Delivery Proposals"

## Karte
Frage: Was bewirkt "Planungsergebnis fixieren" im Lieferprofil?
Antwort: Das System fixiert bei der Vorschlagserstellung; nach der Übergabe ist das Planungsergebnis in TM nicht mehr änderbar.
Quelle: S4TM2 U3 L4; SAP-Hilfe 2025 FPS02, "Creation of Deliveries from TM"

## Karte
Frage: Welche Werte kennt die Lieferanlage vor der Planung im Lieferprofil?
Antwort: Je Freight Unit, je Auftragsposition, je Auftrag (Domäne /SCMTMS/DLV_CREATION, 01-03).
Quelle: U20 510, Domäne /SCMTMS/DLV_CREATION

## Karte
Frage: Wann prüft das System beim Lieferanlegen Sperren im Frachtauftrag?
Antwort: Nur bei Start im Frachtauftragskontext (Frachtauftrags-Liste, -UI, Frachtauftrags-Selektionsprofil im Report); sonst nur Sperren der Freight Units.
Quelle: SAP-Hilfe 2025 FPS02, "Creation of Delivery Proposals"

## Karte
Frage: Mit welchem Programm legt man Liefervorschläge im Hintergrund an, und welche Einschränkung gilt?
Antwort: /SCMTMS/DLV_BATCH (auch Transaktion); nur für Freight Units, für die noch kein Vorschlag gemacht wurde (auch keiner mit fehlgeschlagener Lieferung).
Quelle: SAP-Hilfe 2025 FPS02, "Creation of Delivery Proposals"; U20 510

## Karte
Frage: Von wo aus legt man Lieferungen interaktiv an?
Antwort: App Delivery Proposal Builder, App Freight Orders - Worklist (Create Deliveries), Transportation Cockpit (Create Delivery Proposals); jeweils Vorschläge vor der Anlage prüfbar.
Quelle: SAP-Hilfe 2025 FPS02, "Creation of Delivery Proposals"

## Karte
Frage: Was braucht man, um Liefervorschläge aus dem Frachtauftrag zu senden?
Antwort: Ein Lieferprofil an der Frachtauftragsart (Customizing TM: Freight Order Management > Freight Order > Define Freight Order Types).
Quelle: SAP-Hilfe 2025 FPS02, "Creation of Delivery Proposals"
