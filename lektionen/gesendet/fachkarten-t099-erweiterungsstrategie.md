---
bereich: SAP TM > Technik
lektion: T099 Erweiterungsstrategie: welche Technik für welche Anforderung
nummer: T099
stufe: 3
quellen: Zusammenfassung aus T043-T098 (Enhancement Guide TM 9.x; SAP-Hilfe S/4HANA 2025; U20 Mandant 510)
---

# Lernziel

Du ordnest einer typischen Anforderung die passende Erweiterungstechnik zu und weißt, in welcher Lektion du die Schritte nachliest. Diese Lektion bringt keinen neuen Stoff, sondern sortiert das Gelernte.

# Grundsätze

- **Nur Erweiterbares erweitern.** Die Enhancement Workbench erweitert nur, was SAP als erweiterbar deklariert hat (T043).
- **Standard bleibt unberührt.** Enhancement Object, UI-Customizing und Service-Erweiterung im eigenen Namespace liegen neben dem Standard und lassen sich wieder entfernen (T043, T077, T093).
- **Vorgesehene Einstiegspunkte zuerst.** Ein BAdI ist ein von SAP geplanter Einstiegspunkt mit definierter Schnittstelle. Implizite Erweiterungen (Pre, Post, Overwrite) sind mächtig, aber riskant bei Updates; sie sind für Fälle, die anders nicht gehen (T055, T071).

# Anforderung -> Technik

| Anforderung | Technik | Lektion |
|---|---|---|
| Feld speichern | Append am persistenten Extension Include | T045 |
| Feld nur zur Laufzeit berechnen | transientes Feld + Determination | T046, T052 |
| mehrere Zusatzzeilen je Beleg | eigener Unterknoten | T047 |
| eigene Funktion per Knopf | eigene Action, UI-Toolbar | T048, T080, T082 |
| Standard-Action vorher prüfen / danach ergänzen | Action Validation / Post-Action | T049, T050 |
| Beleg darf so nicht gesichert werden | Konsistenz-Validation | T051 |
| eigene Suche | Query anlegen oder erweitern | T053, T088 |
| Verhalten an einer SAP-Stelle ändern | BAdI | T055, T056 |
| konfigurierbare Entscheidung aus Belegdaten | Condition (Condition Type, DAD) | T057-T060 |
| Schritt in einen Ablauf einbauen | Process Controller (Strategy) | T065-T067 |
| auf Belegänderungen reagieren | Change Controller | T068, T069 |
| Feld oder Reiter auf der Oberfläche | Component Customizing, bei Bedarf Exit-Klasse | T076-T081 |
| Arbeitsvorrat | POWL | T089, T090 |
| Ausdruck | Druckformular erweitern oder neu | T091, T092 |
| Feld von/zu anderem System | Enterprise Service erweitern | T093 |
| Daten aus Auftrag/Lieferung anpassen | BAdIs der Logistikintegration | T094 |
| neue Kostenbasis | Include + Customizing, optional BAdI | T097 |
| Feld im Gantt | TOR-Extension-Field + Feldliste | T098 |

:::important Paare beachten
Manche Anforderungen brauchen zwei Teile: Feld + Determination, Feld + UI-Customizing, `/SCMTMS/BADI_LOGINT_CHG_TTRQ` + `/SCMTMS/BADI_LI_UH_MAP`. Fehlt der zweite Teil, wirkt die Erweiterung nur halb.
:::

:::pitfall Vor dem Bauen nachsehen
Vor einem neuen BAdI in `BADI_IMPL` prüfen, ob es schon eine Kundenimplementierung gibt (T055). Vor einem Gantt-Feld prüfen, ob es schon am TOR-Root hängt (T098).
:::

:::quiz
Frage: Ein Feld soll beim Frachtauftrag gespeichert werden. Welche Technik nimmst du?
- [ ] transientes Feld
- [x] Append am persistenten Extension Include
- [ ] Overwrite-Methode
:::

:::quiz
Frage: Je nach Quell- und Zielort soll TM automatisch eine andere Regel nehmen, ohne neuen Code bei jeder Änderung. Welche Technik passt?
- [ ] implizite Erweiterung
- [x] Condition
- [ ] eigener Unterknoten
Erklärung: Conditions bilden Eingabewerte aus BO-Daten auf Ausgabewerte ab und sind im Customizing pflegbar (T057).
:::

## Karte
Frage: Was prüfst du, bevor du ein Standard-BO von TM mit der Enhancement Workbench erweiterst?
Antwort: Ob SAP das BO und den Knoten als erweiterbar deklariert hat (Feld `EXTENDIBLE`).
Erklärung: Nicht erweiterbare Knoten erscheinen in der Workbench ausgegraut.
Quelle: T043 (Enhancement Guide 3.3; U20 Mandant 510)

## Karte
Frage: Anforderung: Ein Wert soll nur zur Laufzeit angezeigt und nicht gespeichert werden. Welche Technik?
Antwort: Transientes Zusatzfeld, gefüllt durch eine Determination.
Quelle: T046, T052

## Karte
Frage: Anforderung: Zu einem Frachtauftrag sollen beliebig viele eigene Zusatzzeilen erfasst werden. Welche Technik?
Antwort: Eigener Unterknoten über die Enhancement Workbench.
Erklärung: Anzeige dann als eigener Reiter (T081).
Quelle: T047, T081

## Karte
Frage: Anforderung: Ein Frachtauftrag mit unvollständigen eigenen Daten darf nicht gesichert werden. Welche Technik?
Antwort: Eigene Konsistenz-Validation.
Quelle: T051

## Karte
Frage: Anforderung: Beim Sichern soll für einen Belegtyp ein zusätzlicher Verarbeitungsschritt laufen. Welches Framework?
Antwort: Process Controller: eigene Methode in eine Strategie einbauen.
Erklärung: Kunden können eigene Methoden in SAP-Standardstrategien einbauen.
Quelle: T065, T066

## Karte
Frage: Anforderung: Ändert sich ein Beleg, soll TM in festgelegter Weise reagieren. Welches Framework?
Antwort: Change Controller
Quelle: T068, T069

## Karte
Frage: Anforderung: Eine Entscheidung soll aus Belegdaten im Customizing pflegbar getroffen werden. Welche Technik?
Antwort: Condition (Condition Type mit Data Access Definitions)
Quelle: T057

## Karte
Frage: Anforderung: Ein zusätzliches Feld auf einer TM-Oberfläche. Wann reicht Customizing, wann braucht man Code?
Antwort: Einfache Erweiterungen im Component Customizing ohne Code; komplexere mit Code, z. B. in Exit-Klassen.
Quelle: T076, T077

## Karte
Frage: Anforderung: Ein Feld aus dem Kundenauftrag soll per Enterprise Service an ein separates TM-System gehen. Welcher Weg?
Antwort: Den Standardservice im eigenen Enhancement-Namespace erweitern (SLD, ESR, Proxy, BAdIs in Sender und Empfänger).
Quelle: T093

## Karte
Frage: Anforderung: Daten aus Auftrag oder Lieferung sollen vor der FU-Bildung im eingebetteten TM angepasst werden. Welche BAdIs?
Antwort: `/SCMTMS/BADI_LOGINT_CHG_TTRQ` und `/SCMTMS/BADI_LI_UH_MAP`, immer beide.
Quelle: T094

## Karte
Frage: Welche 3 Erweiterungen in TM bestehen aus zwei Teilen, die beide da sein müssen?
Antwort:
- Zusatzfeld + Determination (bei berechneten Werten)
- Zusatzfeld + UI-Customizing (zur Anzeige)
- `/SCMTMS/BADI_LOGINT_CHG_TTRQ` + `/SCMTMS/BADI_LI_UH_MAP`
Quelle: T046, T078, T094
