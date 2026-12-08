---
bereich: SAP TM > Prozess
lektion: P001 TM in S/4HANA: Motivation und Einordnung
nummer: P001
stufe: 1
quellen: SAP-Hilfe "Transportation Management" (Feature ab S/4HANA 1709); SAP-Hilfe "Report for Basic TM Usage vs. Advanced TM Usage" (S/4HANA 2023); SAP-Hilfe "Transportation Planning" (DSD, S/4HANA 2025 FPS02)
---

# Lernziel

Nach dieser Lektion kannst du erklären, wofür Transportation Management (TM) in SAP S/4HANA da ist, welche Funktionsbereiche es hat und wie es zum alten Transport in LE (LE-TRA) steht.

# Wofür TM da ist

TM deckt alles ab, was mit dem Transport von Waren von einem Ort zu einem anderen zu tun hat. Der Kern ist ein **Transportplan**: Er soll wirtschaftlich sein und die Randbedingungen einhalten, zum Beispiel Servicegrad, Kosten und verfügbare Ressourcen (Fahrzeuge, Kapazitäten).

TM hilft dabei:

- Kosten zu sparen und Ressourcen besser auszulasten,
- auf Ereignisse beim Transport zu reagieren, wenn es anders läuft als geplant.

TM ist in S/4HANA seit Release **1709** verfügbar. Die Anwendungskomponente heißt einfach **TM**.

# Die Funktionsbereiche

Die SAP-Hilfe gliedert TM in diese Bereiche:

1. **Stammdaten und Transportnetz**: Geschäftspartner, Lokationen, Produkte.
2. **Logistikintegration**: TM arbeitet mit Aufträgen aus SD (Vertrieb) und MM (Einkauf) und mit Lieferungen aus LE. Daraus erzeugt das System **Freight Units** nach **Freight-Unit-Building-Regeln**. Diese Freight Units sind die Grundlage der Planung.
3. **Freight Order Management**: Freight Orders und Freight Bookings anlegen und bearbeiten. Man wählt einen Frachtführer (Carrier Selection) und vergibt den Auftrag direkt an ihn oder schreibt ihn aus (Tendering).
4. **Planung**: manuell oder automatisch. Automatisch heißt: mit Optimierungsalgorithmen.
5. **Vereinbarungen und Kostenberechnung**: Vereinbarungen verhandeln, Transportkosten berechnen.
6. **Frachtabrechnung**: Freight Settlement Documents erzeugen; sie dienen der Rechnungsprüfung.
7. **Gefahrgut**: über die Services von Product Safety and Stewardship (PS&S).
8. **Analytics**: Auswertungen auf Basis von CDS-Views, auch als Overview Pages, direkt auf den Live-Daten.

# Beispiel: ein Weg durch TM

Ein Kunde bestellt Ware. Aus dem Kundenauftrag (SD) oder der Lieferung (LE) entsteht in TM eine Freight Unit. Der Disponent plant sie zusammen mit anderen Freight Units auf eine Freight Order, wählt einen Frachtführer und schickt ihm den Auftrag. Nach dem Transport rechnet TM die Kosten aus der Vereinbarung mit dem Frachtführer und erzeugt das Freight Settlement Document für die Rechnungsprüfung.

Eine Besonderheit: TM kann eingehende und ausgehende Transporte in **einer** Freight Order oder **einem** Freight Booking zusammenfassen, zum Beispiel wenn ein Lkw auf dem Rückweg Ware vom Lieferanten mitnimmt.

```diagram
Auftrag : SD oder MM | Lieferung : LE
Freight Unit : nach Freight-Unit-Building-Regel
> manuell oder Optimierer
Freight Order | Freight Booking
> Carrier Selection, Vergabe oder Tendering
Ausführung und Überwachung
Kostenberechnung : aus der Vereinbarung
Freight Settlement Document
> Rechnungsprüfung in MM
Frachtrechnung
```

# Einordnung: TM und LE-TRA

Vor TM gab es im ERP den Transport in der Logistics Execution, **LE-TRA** (Transaktionen wie VT01N für Transporte). In der SAP-Hilfe zu S/4HANA 2025 steht LE-TRA unter **Compatibility Packs**.

TM gibt es in zwei Lizenzumfängen. **Basic TM** bildet einen einfachen Transportprozess ab, der dem klassischen LE-TRA entspricht. **Advanced TM** nutzt den vollen Umfang. Die Einzelheiten kommen in P002.

TM kann außerdem mit anderen SAP-Produkten zusammenarbeiten: SAP EWM (dezentral), SAP Event Management und SAP Global Trade Services. Daneben gibt es die Integration mit EWM im selben S/4HANA-System.

# Im System

In U20 (Mandant 510) selbst nachsehen:

- `SPRO` > SAP Referenz-IMG > **Transportation Management**: Hier liegen laut SAP-Hilfe alle Customizing-Aktivitäten und BAdIs von TM. Schau dir nur die erste Ebene an und vergleiche sie mit den acht Funktionsbereichen oben.
- `VT01N` ("Anlegen Transport"): Die alte LE-TRA-Transaktion gibt es in U20 noch. Öffne sie nur, um zu sehen, wie der klassische Transport aussieht.
- `/SCMTMS/AUDIT` ("Auditing für TM vs. erweitertes TM"): zeigt, welche TM-Objekte und -Funktionen ein System nutzt und ob sie zu Basic oder Advanced TM gehören. Mehr dazu in P002.

# Quiz

:::quiz
Frage: Woraus erzeugt TM die **Freight Units**?
- [ ] aus Freight Orders und Freight Bookings
- [x] aus Aufträgen (SD, MM) und Lieferungen (LE), nach Freight-Unit-Building-Regeln
- [ ] aus Freight Settlement Documents
Erklärung: Freight Units sind die Grundlage der Planung; Freight Orders entstehen erst beim Planen daraus.
:::

:::quiz
Frage: Seit welchem Release gibt es TM in SAP S/4HANA?
- [ ] 1610
- [x] 1709
- [ ] 2020
- [ ] 2023
:::

:::quiz
Frage: Was macht man mit einer Freight Order nach der Frachtführerauswahl?
- [ ] Man bucht sie direkt in FI.
- [ ] Man wandelt sie in eine Freight Unit zurück.
- [x] Man vergibt sie direkt an einen Frachtführer oder stellt sie in eine Ausschreibung (Tendering).
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten, so als säßest du beim Kunden. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Wir planen unsere Transporte heute mit LE-TRA, also mit `VT01N`. Was bringt uns TM in S/4HANA, und müssen wir dafür sofort zusätzliche Lizenzen kaufen?"
:::

:::solution Musterantwort
1. **Einordnung:** In der SAP-Hilfe zu S/4HANA 2025 steht LE-TRA unter den **Compatibility Packs**. TM ist die Transportlösung in S/4HANA, verfügbar seit 1709.
2. **Nutzen:** TM erstellt und überwacht einen Transportplan unter Randbedingungen wie Servicegrad, Kosten und Ressourcen. Planung manuell oder automatisch mit Optimierer, Frachtführerauswahl und Ausschreibung, Kostenberechnung und Frachtabrechnung, Gefahrgut, Auswertungen auf Live-Daten. Eingehende und ausgehende Transporte lassen sich in einer Freight Order bündeln.
3. **Lizenz:** **Basic TM** bildet einen einfachen Prozess ab, der LE-TRA entspricht, und ist Teil der Lizenz SAP S/4HANA Enterprise Management. Erst **Advanced TM** braucht zusätzlich eine Lizenz für SAP S/4HANA Enhanced LOB Functions.
4. **Nächster Schritt:** Prüfen, welche Funktionen ihr wirklich braucht. Bei einem laufenden System zeigt `/SCMTMS/AUDIT`, ob Basic- oder Advanced-Funktionen genutzt werden.
:::

# Quellen

- U20 Mandant 510, gesehen am 03.12.2026: Transaktionen `VT01N`, `/SCMTMS/AUDIT`, IMG-Knoten "Transportation Management".

- SAP-Hilfe, Feature "Transportation Management" (S/4HANA, ab 1709): https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/4c6c3c99e6e94a92a626f424add61cba/82bfdcf42f774f46a8cedd4e332bea92.html
- SAP-Hilfe, "Report for Basic TM Usage vs. Advanced TM Usage" (S/4HANA 2023), mit Lizenzangaben und `/SCMTMS/AUDIT`: https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/f296651f454c4284ade361292c633d69/b5ba900c7c734f00a24fc76f580967ca.html
- SAP-Hilfe, "Transportation Planning" (DSD, mit Navigationspfad zu LE-TRA unter Compatibility Packs, S/4HANA 2025 FPS02): https://help.sap.com/docs/SAP_S4HANA_ON-PREMISE/9609b5f9e9304ef6850945b359a1f5d4/e074b65334e6b54ce10000000a174cb4.html

## Karte
Frage: Wofür ist Transportation Management (TM) in SAP S/4HANA da?
Antwort: Einen effizienten Transportplan erstellen und überwachen, der die Randbedingungen erfüllt, z. B. Servicegrad, Kosten und Verfügbarkeit von Ressourcen.
Erklärung: Dazu gehören Kosten sparen, Ressourcen besser nutzen und auf Abweichungen beim Transport reagieren.
Quelle: SAP-Hilfe, Feature "Transportation Management" (S/4HANA ab 1709)

## Karte
Frage: Ab welchem S/4HANA-Release ist TM verfügbar, und wie heißt seine Anwendungskomponente?
Antwort:
- Release: SAP S/4HANA 1709
- Anwendungskomponente: `TM`
Quelle: SAP-Hilfe, Feature "Transportation Management", Technical Details

## Karte
Frage: Nenne die 8 Funktionsbereiche von TM laut SAP-Hilfe.
Antwort:
1. Stammdaten und Transportnetz
2. Logistikintegration
3. Freight Order Management
4. Planung
5. Vereinbarungen und Kostenberechnung
6. Frachtabrechnung
7. Gefahrgut
8. Analytics
Quelle: SAP-Hilfe, Feature "Transportation Management", Additional Details

## Karte
Frage: Aus welchen Belegen erzeugt TM Freight Units, und wonach?
Antwort: Aus Aufträgen aus SD und MM und aus Lieferungen aus LE, nach **Freight-Unit-Building-Regeln**.
Erklärung: Die Freight Units sind die Grundlage der Transportplanung.
Quelle: SAP-Hilfe, Feature "Transportation Management", Abschnitt Logistics Integration

## Karte
Frage: Auf welche 2 Arten kann man in TM planen?
Antwort:
- manuell
- automatisch, mit Optimierungsalgorithmen
Erklärung: Grundlage sind die Freight Units aus den SD- oder MM-Aufträgen.
Quelle: SAP-Hilfe, Feature "Transportation Management", Abschnitt Planning

## Karte
Frage: Was kann man im **Freight Order Management** nach der Frachtführerauswahl mit einer Freight Order machen?
Antwort:
- direkt an einen Frachtführer vergeben (subcontract)
- für eine Ausschreibung (Tendering) bereitstellen
Quelle: SAP-Hilfe, Feature "Transportation Management", Abschnitt Freight Order Management

## Karte
Frage: Kann TM eingehenden und ausgehenden Transportbedarf in einem Beleg zusammenfassen?
Antwort: Ja, in einer Freight Order oder einem Freight Booking.
Quelle: SAP-Hilfe, Feature "Transportation Management", Abschnitt Logistics Integration

## Karte
Frage: Womit berücksichtigt TM Gefahrgut?
Antwort: Mit den Services von Product Safety and Stewardship (PS&S).
Erklärung: Ziel ist der sichere Transport nach den gesetzlichen Vorschriften.
Quelle: SAP-Hilfe, Feature "Transportation Management", Abschnitt Considering Dangerous Goods

## Karte
Frage: Mit welchen 3 SAP-Produkten ist TM laut SAP-Hilfe integriert?
Antwort:
- SAP Extended Warehouse Management (dezentral, getrennt von EWM in S/4HANA)
- SAP Event Management
- SAP Global Trade Services
Quelle: SAP-Hilfe, Feature "Transportation Management", Abschnitt Integration

## Karte
Frage: Wo findet man das Customizing und die BAdIs von TM?
Antwort: Im Customizing für SAP S/4HANA unter **Transportation Management**.
Quelle: SAP-Hilfe, Feature "Transportation Management", Effects on Customizing

## Karte
Frage: Wo steht der klassische Transport LE-TRA in der SAP-Hilfe zu S/4HANA 2025?
Antwort: Unter Logistics Execution (LE) > **Compatibility Packs** > Transportation (LE-TRA).
Quelle: SAP-Hilfe, "Transportation Planning" (DSD), S/4HANA 2025 FPS02, Navigationspfad

## Karte
Frage: Welchem klassischen Prozess entspricht **Basic TM**?
Antwort: Dem klassischen Transportprozess LE-TRA.
Erklärung: Basic TM nutzt definierte, begrenzte Funktionen von TM für einen einfachen Transportprozess. Advanced TM nutzt den vollen Umfang.
Quelle: SAP-Hilfe, "Report for Basic TM Usage vs. Advanced TM Usage" (S/4HANA 2023)
