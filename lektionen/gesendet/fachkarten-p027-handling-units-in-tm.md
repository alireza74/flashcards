---
bereich: SAP TM > Prozess
lektion: P027 Handling Units in TM: HU und Freight Unit, Packinformationen aus LE
nummer: P027
stufe: 2
quellen: SAP Learning S4TM2 U3 L5 "Creating Handling Units"; SAP-Hilfe TM 2025 FPS02 "Consumption of Order-Based Transportation Requirements"; SAP-Hilfe What's New 2025 FPS01 "Transfer of Packing Information from LE to TM"
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie Handling Units aus der Lieferung die Freight Units in TM beeinflussen, warum eine HU nie auf mehrere Freight Units verteilt wird und wie ab 2025 FPS01 Packinformationen aus LE in die Freight Unit kommen.

# Kurz wiederholt: Handling Unit

Eine **Handling Unit (HU)** ist eine logistische Einheit aus Packmitteln und Waren (siehe P026).

- Firmen bewegen meist keine Einzelstücke, sondern Mengen, die zu Paketen gebündelt sind. Das bildet man mit **Handling Unit Management** ab.
- Das System verfolgt die ganze HU. Ein Vorgang an der HU ersetzt mehrere einzelne Materialbewegungen.
- HUs können an Partner in der Supply Chain weitergegeben werden. Ihre Nummer ist über alle Prozesse eindeutig; für weltweite Eindeutigkeit kann man eine **SSCC** zuordnen.

**Packmittel:** Für jedes Packmittel braucht man einen Materialstamm mit Materialart `VERP` oder einer eigenen Materialart, die im Customizing angelegt ist. Die Ware kann **in** oder **auf** das Packmittel gepackt werden (z. B. auf eine Palette).

# Handling Units und Freight Units

Enthält eine Lieferung **HU-Positionen**, passt TM die Freight Units an:

- Alle Produktpositionen, die in **eine HU** gepackt sind, kommen in **eine Freight Unit**. Sie werden nicht auf mehrere Freight Units verteilt.
- Zweck: Teile einer HU dürfen in der Planung nicht auf verschiedene Frachtaufträge geraten.
- Wurden zuerst getrennte Freight Units je Produkt gebildet und die Produkte danach in eine HU gepackt, **führt das System die Freight Units zu einer zusammen**.

:::important
Zwischen HU und Freight Unit gibt es **kein 1:1-Verhältnis**. Eine Freight Unit kann mehrere HUs enthalten. Wer je HU eine eigene Freight Unit will, stellt die Freight-Unit-Bildung entsprechend ein.
:::

```diagram
Lieferung mit HU
> Freight-Unit-Bildung
Freight Unit : enthält die ganze HU
> Planung
Frachtauftrag : HU wird nicht geteilt
```

# HU-Position im lieferbezogenen Transportbedarf (DTR)

Die SAP-Hilfe beschreibt, was beim Verbrauch des auftragsbezogenen Transportbedarfs (OTR) durch den lieferbezogenen (DTR) mit HUs passiert:

- Die Positionsstruktur des DTR kann von der des OTR abweichen, weil die Lieferung HU-Informationen enthält.
- Wurde eine HU angelegt, kommt eine **HU-Position** in den DTR.
- Die HU-Position ist **transportrelevant** und umfasst die **ganze Menge von Packmittel und Ware**. Sie kann eine oder mehrere Produkt- oder Packmittelpositionen enthalten.
- Die Freight Units (oder Teile davon), die für die Positionen dieser HU ermittelt werden, werden zu **einer einzigen Freight-Unit-Position** zusammengefasst, die der HU-Position zugeordnet ist.

:::important
Die ERP-TM-Integration für Lieferungen unterstützt **keine lieferübergreifenden HUs**.
:::

# Packinformationen von LE an TM (ab 2025 FPS01)

Seit S/4HANA 2025 FPS01 übergibt Logistics Execution (LE) die **Packinformation** von HUs an TM, wenn die HUs entstanden sind

- per **Unified Package Building** (UPB) oder
- direkt per **Packvorschrift**.

Was in TM passiert:

| Schritt | Ergebnis |
|---|---|
| Freight-Unit-Bildung | Packinformation wird in die Positionshierarchie der Freight Unit übernommen |
| Paketdetails der Freight Unit | Felder "Unified Package Building Engine" und "Unified Package Building Rule" zeigen die Herkunft |
| UPB in der FUB-Regel konfiguriert | Packinformation aus LE hat **höhere Priorität**; UPB wird **nicht** ausgelöst |

Die Funktion gilt für **lieferbasierte Outbound-Prozesse** und unterstützt das automatische Packen in SD und LE. Anwendungskomponenten: `TM-INT-LI-LE` (Integration mit LE) und `TM-PLN-FUB` (Freight-Unit-Bildung).

UPB selbst und seine Konfiguration folgen in P028.

# Quiz

:::quiz
Frage: Eine Lieferung enthält eine HU mit drei Produkten. Wie viele Freight Units bildet TM für diese HU mindestens?
- [x] Eine: alle Produkte einer HU kommen in dieselbe Freight Unit
- [ ] Drei: eine je Produkt
- [ ] Keine: HUs sind in TM nicht transportrelevant
:::

:::quiz
Frage: Welche Aussage zum Verhältnis HU zu Freight Unit stimmt?
- [ ] Immer genau eine HU je Freight Unit
- [x] Eine Freight Unit kann mehrere HUs enthalten; eine FU je HU ist einstellbar
- [ ] Eine HU kann auf mehrere Freight Units verteilt werden
:::

:::quiz
Frage: UPB ist in der FUB-Regel konfiguriert, und LE liefert Packinformationen einer HU aus einer Packvorschrift. Was passiert ab 2025 FPS01?
- [ ] UPB packt neu und überschreibt die LE-Information
- [x] Die LE-Packinformation hat Vorrang; UPB wird nicht ausgelöst
- [ ] Die Freight-Unit-Bildung bricht mit Fehler ab
:::

# Szenario-Übung

:::exam Kundenfrage
"Unser Lager packt die Lieferungen auf Paletten, bevor die Transportplanung fertig ist. Wir haben Angst, dass eine Palette in TM auf zwei LKWs verteilt wird. Und in TM haben wir eigene Packregeln (UPB) eingestellt: Packt TM unsere Paletten dann noch einmal um?"
:::

:::solution Musterantwort
1. **Keine Teilung:** Enthält die Lieferung HU-Positionen, kommen alle Produkte einer HU in eine Freight Unit. So landen Teile einer Palette nicht auf verschiedenen Frachtaufträgen.
2. **Nachträgliches Packen:** Gab es schon getrennte Freight Units je Produkt und wird danach in eine HU gepackt, führt TM die Freight Units zusammen.
3. **Mehrere Paletten:** Eine Freight Unit darf mehrere HUs enthalten. Soll jede Palette eine eigene Freight Unit sein, stellt man die Freight-Unit-Bildung so ein.
4. **Im DTR:** Die HU wird eine transportrelevante HU-Position mit der ganzen Menge aus Packmittel und Ware; ihr ist genau eine Freight-Unit-Position zugeordnet. Lieferübergreifende HUs werden nicht unterstützt.
5. **Kein Umpacken:** Ab S/4HANA 2025 FPS01 übergibt LE die Packinformation, wenn die HUs per UPB oder Packvorschrift entstanden sind. Ist UPB in der FUB-Regel konfiguriert, hat die LE-Information Vorrang, UPB wird nicht ausgelöst. Gilt für lieferbasierte Outbound-Prozesse.
:::

# Quellen

- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 3, Lektion "Creating Handling Units", gelesen am 05.12.2026.
- SAP-Hilfe, Transportation Management (TM), SAP S/4HANA 2025 FPS02, "Consumption of Order-Based Transportation Requirements", Abschnitt "Handling Units", gelesen am 05.12.2026.
- SAP-Hilfe, What's New in SAP S/4HANA 2025 FPS01, "Transfer of Packing Information from LE to TM", gelesen am 05.12.2026.

## Karte
Frage: Was macht TM mit den Produktpositionen einer HU aus der Lieferung bei der Freight-Unit-Bildung?
Antwort: Alle Produktpositionen einer HU kommen in eine Freight Unit; sie werden nicht auf mehrere Freight Units verteilt.
Quelle: S4TM2 U3 L5

## Karte
Frage: Warum verteilt TM eine HU nie auf mehrere Freight Units?
Antwort: Damit Teile einer HU in der Transportplanung nicht verschiedenen Frachtaufträgen zugeordnet werden.
Quelle: S4TM2 U3 L5

## Karte
Frage: Es gibt getrennte Freight Units je Produkt, danach werden die Produkte in eine HU gepackt. Was passiert?
Antwort: Die getrennten Freight Units werden zu einer Freight Unit zusammengeführt.
Quelle: S4TM2 U3 L5

## Karte
Frage: Gibt es ein 1:1-Verhältnis zwischen HU und Freight Unit?
Antwort: Nein. Eine Freight Unit kann mehrere HUs enthalten. Die Freight-Unit-Bildung lässt sich so einstellen, dass je HU eine Freight Unit entsteht.
Quelle: S4TM2 U3 L5

## Karte
Frage: Welche Materialart nimmt man für Packmittel?
Antwort: `VERP` oder eine eigene Materialart, die im Customizing angelegt ist.
Quelle: S4TM2 U3 L5

## Karte
Frage: Warum kann die Positionsstruktur des DTR von der des OTR abweichen?
Antwort: Wegen der HU-Informationen in der Lieferung: Wurde eine HU angelegt, kommt eine HU-Position in den DTR.
Quelle: SAP-Hilfe TM 2025 FPS02, "Consumption of Order-Based Transportation Requirements"

## Karte
Frage: Was umfasst die HU-Position im DTR?
Antwort: Sie ist transportrelevant, umfasst die ganze Menge von Packmittel und Ware und kann eine oder mehrere Produkt- oder Packmittelpositionen enthalten.
Quelle: SAP-Hilfe TM 2025 FPS02, "Consumption of Order-Based Transportation Requirements"

## Karte
Frage: Wie werden die Freight Units für die Positionen einer HU im DTR behandelt?
Antwort: Sie (oder Teile davon) werden zu einer einzigen Freight-Unit-Position zusammengefasst, die der HU-Position zugeordnet ist.
Quelle: SAP-Hilfe TM 2025 FPS02, "Consumption of Order-Based Transportation Requirements"

## Karte
Frage: Welche HUs unterstützt die ERP-TM-Integration für Lieferungen nicht?
Antwort: Lieferübergreifende HUs.
Quelle: SAP-Hilfe TM 2025 FPS02, "Consumption of Order-Based Transportation Requirements"

## Karte
Frage: Wann übergibt LE ab 2025 FPS01 die Packinformation von HUs an TM?
Antwort: Wenn die HUs per Unified Package Building oder direkt per Packvorschrift angelegt wurden. Gilt für lieferbasierte Outbound-Prozesse.
Quelle: SAP-Hilfe What's New 2025 FPS01, "Transfer of Packing Information from LE to TM"

## Karte
Frage: Wo sieht man in der Freight Unit die aus LE übernommene Packinformation?
Antwort: In der Positionshierarchie der Freight Unit; in den Paketdetails stehen die Felder "Unified Package Building Engine" und "Unified Package Building Rule".
Quelle: SAP-Hilfe What's New 2025 FPS01, "Transfer of Packing Information from LE to TM"

## Karte
Frage: UPB ist in der FUB-Regel konfiguriert und LE liefert Packinformation. Was gilt?
Antwort: Die Packinformation aus LE hat höhere Priorität; UPB wird nicht ausgelöst.
Quelle: SAP-Hilfe What's New 2025 FPS01, "Transfer of Packing Information from LE to TM"
