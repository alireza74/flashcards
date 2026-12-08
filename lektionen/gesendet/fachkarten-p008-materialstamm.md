---
bereich: SAP TM > Prozess
lektion: P008 Materialstamm für TM
nummer: P008
stufe: 1
quellen: SAP Learning S48600 U2 L3 "Using Materials Master Data for Transportation Management"; U20 Mandant 510 (Tabellen T134T, TTGRT, TMFG)
---

# Lernziel

Nach dieser Lektion kannst du erklären, welche Daten des Materialstamms TM für Planung und Ausführung nutzt, was die Materialart steuert und wie Gefahrgut ins Spiel kommt.

# Der Materialstamm

Der **Materialstamm** (auch Produktstamm) beschreibt alle Materialien und Dienstleistungen, die ein Unternehmen transportiert, herstellt, verkauft oder einkauft. Jedes Material ist **ein** Datensatz mit eindeutiger Nummer; Einkauf, Bestandsführung, Disposition, Transport und Lager greifen auf dieselben Daten zu.

In TM in S/4HANA ist dafür **keine Integration** nötig: Materialstamm und Geschäftspartner sind schon im System (S4TM2 U2 L2).

# Materialarten

Beim Anlegen wählt man eine **Materialart**. Sie steuert:

- wie die Materialnummer vergeben wird (intern oder extern, numerisch oder alphanumerisch, Nummernkreis),
- welche Bilder (Sichten) in welcher Reihenfolge erscheinen,
- welche Felder Pflicht, optional, ausgeblendet oder nur anzeigbar sind.

| Materialart | Text in U20 | Kurz |
|---|---|---|
| `FERT` | Fertigerzeugnis | wird produziert und verkauft, nicht eingekauft |
| `HAWA` | Handelsware | wird eingekauft und weiterverkauft |
| `DIEN` | Dienstleistung | keine Lagerdaten |
| `VERP` | Verpackung | für den Kunden kostenlos, hat aber Wert und Bestand |
| `LEIH` | Leihgut | Mehrwegverpackung, der Kunde gibt sie zurück |

# Transportrelevante Felder

Die transportrelevanten Felder stehen in den Vertriebssichten (Vertrieb: allg./Werk):

| Feld | Wofür |
|---|---|
| Basismengeneinheit | kleinste Mengeneinheit des Materials |
| Alternative Mengeneinheiten | Vielfache der Basismengeneinheit (z. B. g und kg) |
| Brutto-, Nettogewicht, Volumen | bestimmen, wie verpackt und transportiert wird |
| Transportgruppe | Materialien mit gleichen Transportanforderungen, z. B. Palettenware, Kühlware |
| Material-Frachtgruppe | bestimmt die Frachtklasse und damit den Frachtcode; wird vom Auftrag in die Frachteinheit übernommen |

```diagram
Materialstamm : Gewicht, Volumen, Transportgruppe, Material-Frachtgruppe
> übernommen in
Kundenauftragsposition
> übernommen in
Frachteinheit : Produktposition mit Material-Frachtgruppe
```

:::important
Die **Material-Frachtgruppe** wandert vom Kundenauftrag in die Produktposition der **Frachteinheit**. So kann TM später Frachtklasse und Frachtcode ermitteln.
:::

# Gefahrgut

Gefahrgüter sind Stoffe, die Menschen, Lebewesen, Sachen oder Umwelt gefährden (z. B. entzündlich, explosiv, ätzend, giftig). TM unterstützt den Transport von Gefahrgut nach internationalen Vorschriften.

- Gefahrgutexperten **klassifizieren** die Produkte.
- Eine **Compliance-Prüfung** läuft in allen betroffenen Belegen - Umlagerungsbestellung, Kundenauftrag, Auslieferung, Frachtauftrag. Ist der Transport nicht erlaubt, wird der Beleg **gesperrt**.
- Es gibt zwei Lösungen: Gefahrgutabwicklung auf Basis von **PS&S** oder auf Basis von **Product Compliance**. Sie schließen sich aus, nur eine kann aktiv sein.

:::pitfall
PS&S und Product Compliance gleichzeitig nutzen geht nicht. Vor dem Projekt klären, welche Gefahrgutlösung aktiv ist.
:::

# Im System

In U20 (Mandant 510):

- `MM03`: ein Material anzeigen, Sicht **Vertrieb: allg./Werk** - Transportgruppe und Gewichte ansehen.
- Gepflegte Transportgruppen in U20: `0001` auf Paletten, `0002` lose Flüssigkeit, `0003` Container, `0004` Paket, `0005` Schüttgut (Tabelle `TTGRT`).
- Material-Frachtgruppen liegen in Tabelle `TMFG`.

# Quiz

:::quiz
Frage: Was steuert die **Materialart** nicht?
- [ ] die Vergabe der Materialnummer
- [ ] welche Sichten und Felder erscheinen
- [x] welche Transportgruppe das Material bekommt
Erklärung: Die Transportgruppe ist ein eigenes Feld in der Vertriebssicht.
:::

:::quiz
Frage: Wohin wird die **Material-Frachtgruppe** in TM übernommen?
- [ ] in den Kopf der Frachtabrechnung
- [x] in die Produktposition der Frachteinheit
- [ ] in die Ressource
:::

:::quiz
Frage: Was passiert, wenn die Gefahrgut-Prüfung den Transport nicht erlaubt?
- [ ] es kommt nur eine Warnung
- [x] der Beleg wird gesperrt
- [ ] das Material wird gelöscht
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Wir verschicken Kühlware und normale Palettenware. Die Disposition soll beides unterscheiden können, und manche Produkte sind Gefahrgut. Was müssen wir im Materialstamm pflegen?"
:::

:::solution Musterantwort
1. **Transportgruppe** in der Vertriebssicht: getrennte Gruppen, z. B. Kühlware und Palettenware. Sie fasst Materialien mit gleichen Transportanforderungen zusammen.
2. **Gewichte und Volumen** sowie **Mengeneinheiten**: Grundlage für Kapazitätsplanung und Verpackung.
3. **Material-Frachtgruppe**, wenn Frachtklassen gebraucht werden: Sie wird vom Auftrag in die Frachteinheit übernommen.
4. **Gefahrgut:** Produkte durch Experten klassifizieren lassen; die Compliance-Prüfung sperrt Belege, wenn der Transport nicht erlaubt ist. Vorher klären: PS&S oder Product Compliance - nur eine Lösung kann aktiv sein.
:::

# Quellen

- [SAP Learning S48600 U2 L3: Using Materials Master Data for Transportation Management](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/using-materials-master-data-for-transportation-management_e2173208-52f7-4ea7-a715-80fda149121e)
- [SAP Learning S4TM2 U2 L2: Transportation Network](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/transportation-network) (keine Integration nötig in S/4HANA)
- U20 Mandant 510, gesehen am 03.12.2026: Materialarten (`T134T`), Transportgruppen (`TTGRT`), Tabelle `TMFG` "Material-Frachtgruppen".

## Karte
Frage: Was steuert die **Materialart**?
Antwort:
- Vergabe der Materialnummer (intern/extern, Nummernkreis)
- welche Sichten in welcher Reihenfolge erscheinen
- Feldauswahl: Pflicht, optional, ausgeblendet, nur Anzeige
Quelle: SAP Learning S48600 U2 L3

## Karte
Frage: Was ist der Unterschied zwischen `FERT` und `HAWA`?
Antwort:
- `FERT` Fertigerzeugnis: wird selbst produziert und verkauft, nicht eingekauft
- `HAWA` Handelsware: wird eingekauft und weiterverkauft
Quelle: SAP Learning S48600 U2 L3

## Karte
Frage: Was ist der Unterschied zwischen `VERP` (Verpackung) und `LEIH` (Leihgut)?
Antwort:
- `VERP`: für den Kunden kostenlos, hat aber Wert und Bestand
- `LEIH`: Mehrwegverpackung, der Kunde muss sie zurückgeben
Quelle: SAP Learning S48600 U2 L3

## Karte
Frage: In welcher Sicht des Materialstamms stehen die transportrelevanten Felder?
Antwort: In der Vertriebssicht **Vertrieb: allg./Werk** (Sales: General/Plant).
Quelle: SAP Learning S48600 U2 L3

## Karte
Frage: Was ist die **Transportgruppe**?
Antwort: Ein Kriterium, das Materialien mit gleichen Transportanforderungen zusammenfasst, z. B. Palettenware, Kühlware.
Quelle: SAP Learning S48600 U2 L3

## Karte
Frage: Wofür dient die **Material-Frachtgruppe**, und wohin wird sie in TM übernommen?
Antwort: Sie bestimmt Frachtklasse und Frachtcode. Sie wird von der Kundenauftragsposition in die **Produktposition der Frachteinheit** übernommen.
Quelle: SAP Learning S48600 U2 L3

## Karte
Frage: Was ist das Verhältnis zwischen **Basismengeneinheit** und **alternativen Mengeneinheiten**?
Antwort: Die Basismengeneinheit ist die kleinste Einheit; alternative Mengeneinheiten sind Vielfache davon (z. B. g und kg).
Quelle: SAP Learning S48600 U2 L3

## Karte
Frage: Was macht die Gefahrgut-**Compliance-Prüfung** in TM?
Antwort: Sie prüft in allen betroffenen Belegen (Umlagerungsbestellung, Kundenauftrag, Auslieferung, Frachtauftrag), ob der Transport erlaubt ist. Wenn nicht, wird der Beleg gesperrt.
Quelle: SAP Learning S48600 U2 L3

## Karte
Frage: Welche zwei Gefahrgutlösungen gibt es, und können beide aktiv sein?
Antwort: Gefahrgut auf Basis von **PS&S** oder auf Basis von **Product Compliance**. Sie schließen sich aus - nur eine kann aktiv sein.
Quelle: SAP Learning S48600 U2 L3

## Karte
Frage: Braucht man in TM in S/4HANA eine Integration für Materialstamm und Geschäftspartner?
Antwort: Nein. Beide sind im selben System bereits vorhanden.
Quelle: SAP Learning S4TM2 U2 L2

## Karte
Frage: Welche Transportgruppen sind in U20 gepflegt?
Antwort: `0001` auf Paletten, `0002` lose Flüssigkeit, `0003` Container, `0004` Paket, `0005` Schüttgut.
Quelle: U20 Mandant 510, Tabelle `TTGRT`
