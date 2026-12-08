---
bereich: SAP TM > Prozess
lektion: P026 Verpackungsinformationen: Packmittel, Handling Units, Packverfahren
nummer: P026
stufe: 2
quellen: SAP Learning S48600 U5 L3 "Managing Packaging Information"; U20 Mandant 510 (T134T, TSTCT)
---

# Lernziel

Nach dieser Lektion kannst du erklären, was Packmittel und Handling Units sind, die drei Verfahren für Packhierarchien in SAP S/4HANA unterscheiden (Packvorschrift, Packspezifikation, Package Building) und sagen, wo Unified Package Building (UPB) im TM-Prozess ansetzt.

# Packmittel

Packmittel umschließen oder sichern die Ware für den Transport. Für jedes Packmittel braucht man einen **Materialstamm** mit passender Materialart, z. B. `VERP` (in U20: "Verpackung").

Typische Packmittel laut Kurs:

| Packmittel | Einsatz |
|---|---|
| Kisten | stabiler, fester Schutz |
| Kartons | vielseitig |
| Container | große Mengen, Massentransport |
| Gitterboxen | kleinere, lose Teile bündeln |
| Paletten | Ladungsträger zum Stapeln und Bewegen |

Packmittel können also auch **Ladungsträger** sein, z. B. Paletten.

# Handling Unit

Eine **Handling Unit (HU)** ist eine logistische Einheit aus Packmitteln und Waren.

- Mit Handling Unit Management verfolgt das System die **ganze HU** statt der einzelnen Materialien.
- Die HU ist die Grundeinheit für Material- und Informationsfluss.
- Ein Vorgang an der HU löst im Hintergrund die Vorgänge für die enthaltenen Materialien und Packmittel aus. Mehrere Einzelbewegungen werden so zu einem Eintrag.
- Jede HU hat eine **eindeutige Identifikationsnummer**. In systemübergreifenden Logistikketten muss sie oft weltweit eindeutig sein; dafür kann man jeder HU eine **SSCC** (Serial Shipping Container Code) zuordnen.

# Drei Verfahren für die Packhierarchie

| Verfahren | Bereich | Prinzip |
|---|---|---|
| Packvorschrift (Packing Instruction) | Logistik allgemein (LO) | regelbasiert; Vorlage für eine HU |
| Packspezifikation (Packaging Specification) | EWM | regelbasiert; Stammdaten mit allen Packstufen |
| Package Building | TM (in EWM bei der Cartonization genutzt) | Restriktionen + Optimierung |

**Packvorschrift:** legt fest, welche Materialien und Packmittel in eine HU kommen. So lassen sich Kundenwünsche zur Verpackung abbilden; das System kann eine HU nach Packvorschrift vorschlagen. In U20: `POP1` "Packvorschrift anlegen", `POP2` ändern, `POP3` anzeigen.

**Packspezifikation:** aus den Packvorschriften entstanden, Teil der Stammdaten in EWM. Sie beschreibt vor allem, in welchen Mengen ein Produkt in welche Packmittel in welcher Reihenfolge gepackt wird. In U20: `/SCWM/PACKSPEC` "Packspezifikation pflegen".

**Package Building:** bekommt Produktmengen und ermittelt eine Packhierarchie mit **möglichst wenigen obersten Packstücken**. Zwei Modi:

- regelbasiert: lagenbasiert oder volumenbasiert
- detailliert gemischt: ein Optimierer (PBO) legt x/y/z-Position und Ausrichtung fest

Package Building kennt u. a. Trennmaterial, tiefe Packhierarchien, Unverträglichkeiten zwischen Produkten, Orientierungsprofile und eine Ladefolge je Paket. Es berücksichtigt Materialstamm und Package-Building-Profil.

:::important
Faustregel aus dem Kurs: Wird ein Produkt immer in derselben Packstruktur versendet, passen Packvorschrift oder Packspezifikation. Werden gemischte Paletten mit mehreren Produkten für einen oder mehrere Kunden gefahren, passt eher Package Building, weil es die Zahl der Mischpaletten minimiert.
:::

# Unified Package Building (UPB)

Früher hatte jede Anwendung ihre eigene Pack-Engine mit eigenen Regeln und eigener Speicherung. UPB soll das vereinheitlichen.

- UPB ist eine **wiederverwendbare Komponente**: Sie packt mit einer der verfügbaren **UPB-Engines** und wendet konfigurierbare **UPB-Regeln** an.
- Engines: Packvorschriften (PI), Package Builder (PB), Packspezifikationen (PS).
- Genutzt in: TM, EWM, Logistik allgemein (LO).
- Eingabe sind Positionen (Materialien), Ergebnis ist eine Packhierarchie.
- Restriktionen lassen sich für Produktkombinationen, Geschäftspartner, Equipment und Orte festlegen. Greifen mehrere, nimmt das System immer die **spezifischste**.

```diagram
Positionen (Materialien)
> UPB-Regeln
UPB-Engine : PI, PB oder PS
> Ergebnis
Packhierarchie
```

# UPB im TM-Planungsprozess

| Zeitpunkt | Wo | Wann sinnvoll |
|---|---|---|
| früh | bei der Freight-Unit-Bildung | Pakete je Freight Unit |
| spät | auf Kapazitätsbelegen, z. B. Straßen-Frachtauftrag | kundengemischte Pakete |

Die Konfiguration von UPB folgt in Lektion P028.

# Im System

In U20 (Mandant 510), nur anzeigen:

- `SE16`: `T134T`, Materialart `VERP`.
- `POP3`: Packvorschrift anzeigen.
- `/SCWM/PACKSPEC`: Packspezifikation pflegen (nur ansehen, nichts sichern).

# Quiz

:::quiz
Frage: Welches Verfahren minimiert die Zahl der obersten Packstücke mit einem Optimierer?
- [ ] Packvorschrift
- [ ] Packspezifikation
- [x] Package Building
:::

:::quiz
Frage: Welche drei Engines nennt der Kurs für Unified Package Building?
- [x] Packvorschriften (PI), Package Builder (PB), Packspezifikationen (PS)
- [ ] Packvorschriften, Freight Unit Building, Optimierer VSR
- [ ] nur Package Builder
:::

:::quiz
Frage: Wo kann UPB in TM spät im Prozess eingesetzt werden?
- [ ] im Materialstamm
- [x] auf Kapazitätsbelegen, z. B. Straßen-Frachtaufträgen
- [ ] in der Frachtabrechnung
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir liefern Getränke an Supermärkte. Manche Artikel gehen immer in derselben Palettierung raus, aber für die kleineren Filialen packen wir gemischte Paletten mit vielen Artikeln, und davon brauchen wir zu viele. Was bietet SAP S/4HANA dafür?"
:::

:::solution Musterantwort
1. **Grundlage:** Packmittel (z. B. Paletten) als Materialstamm anlegen, Materialart z. B. `VERP`. Packmittel und Ware bilden eine Handling Unit, die als Ganzes verfolgt wird.
2. **Feste Palettierung:** Für Artikel mit immer gleicher Packstruktur passt ein regelbasiertes Verfahren: Packvorschrift (LO) oder Packspezifikation (EWM).
3. **Mischpaletten:** Für gemischte Paletten passt Package Building: Es arbeitet mit Restriktionen und einem Optimierer und minimiert die Zahl der obersten Packstücke.
4. **Einheitlich:** Unified Package Building bündelt die Engines PI, PB und PS mit konfigurierbaren Regeln für TM, EWM und LO.
5. **In TM:** Pakete je Freight Unit schon bei der Freight-Unit-Bildung, kundengemischte Pakete spät auf dem Straßen-Frachtauftrag.
:::

# Quellen

- SAP Learning, Kurs S48600 "Exploring Business Processes in SAP S/4HANA, Transportation Management", Unit 5, Lektion "Managing Packaging Information", gelesen am 04.12.2026.
- U20 Mandant 510, gesehen am 04.12.2026: `T134T` (Materialart `VERP`), `TSTCT` (`POP1`, `POP2`, `POP3`, `/SCWM/PACKSPEC`, `HU02`).

## Karte
Frage: Was ist eine Handling Unit?
Antwort: Eine logistische Einheit aus Packmitteln und Waren. Das System verfolgt die ganze HU statt der einzelnen Materialien.
Quelle: S48600 U5 L3

## Karte
Frage: Welche Materialart nennt der Kurs für Packmittel?
Antwort: `VERP` (in U20: "Verpackung").
Quelle: S48600 U5 L3; U20 Mandant 510, `T134T`

## Karte
Frage: Was bringt Handling Unit Management bei Warenbewegungen?
Antwort: Ein Vorgang an der HU löst im Hintergrund die Vorgänge für alle enthaltenen Materialien und Packmittel aus; mehrere Einzelbewegungen werden zu einem Eintrag.
Quelle: S48600 U5 L3

## Karte
Frage: Wofür ordnet man einer HU eine SSCC zu?
Antwort: Damit die Identifikationsnummer in systemübergreifenden Logistikketten weltweit eindeutig ist (Serial Shipping Container Code).
Quelle: S48600 U5 L3

## Karte
Frage: Welche drei Verfahren für Packhierarchien gibt es in SAP S/4HANA, und zu welchem Bereich gehören sie?
Antwort:
- Packvorschrift: Logistik allgemein (LO)
- Packspezifikation: EWM
- Package Building: TM (in EWM bei der Cartonization)
Quelle: S48600 U5 L3

## Karte
Frage: Mit welchen Transaktionen legt man eine Packvorschrift an, ändert und zeigt sie an?
Antwort: `POP1` anlegen, `POP2` ändern, `POP3` anzeigen.
Quelle: U20 Mandant 510, `TSTCT`

## Karte
Frage: Was beschreibt eine Packspezifikation in EWM vor allem?
Antwort: In welchen Mengen ein Produkt in welche Packmittel in welcher Reihenfolge gepackt wird (alle Packstufen). Pflege in U20 mit `/SCWM/PACKSPEC`.
Quelle: S48600 U5 L3; U20 Mandant 510, `TSTCT`

## Karte
Frage: Was ist das Ziel von Package Building, und welche zwei Modi gibt es?
Antwort: Eine Packhierarchie mit möglichst wenigen obersten Packstücken. Modi: regelbasiert (lagen- oder volumenbasiert) und detailliert gemischt mit Optimierer (PBO, x/y/z-Position und Ausrichtung).
Quelle: S48600 U5 L3

## Karte
Frage: Wann passt laut Kurs Package Building besser als Packvorschrift oder Packspezifikation?
Antwort: Bei gemischten Paletten mit mehreren Produkten für einen oder mehrere Kunden, weil es die Zahl der Mischpaletten minimiert. Bei immer gleicher Packstruktur passen Packvorschrift oder Packspezifikation.
Quelle: S48600 U5 L3

## Karte
Frage: Welche UPB-Engines gibt es, und in welchen Anwendungen wird UPB genutzt?
Antwort: Engines: Packvorschriften (PI), Package Builder (PB), Packspezifikationen (PS). Anwendungen: TM, EWM, LO.
Quelle: S48600 U5 L3

## Karte
Frage: Welche Restriktion nimmt UPB, wenn mehrere greifen?
Antwort: Immer die spezifischste.
Quelle: S48600 U5 L3

## Karte
Frage: An welchen zwei Stellen kann UPB im TM-Planungsprozess ansetzen?
Antwort:
- früh: bei der Freight-Unit-Bildung (Pakete je FU)
- spät: auf Kapazitätsbelegen, z. B. Straßen-Frachtaufträgen (kundengemischte Pakete)
Quelle: S48600 U5 L3
