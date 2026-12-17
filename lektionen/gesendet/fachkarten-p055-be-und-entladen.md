---
bereich: SAP TM > Prozess
lektion: P055 Be- und Entladen von Freight Orders
nummer: P055
stufe: 3
quellen: SAP Learning S48600 U7 L3 "Loading and Unloading Freight Orders"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du beschreiben, was die App Load or Unload Freight Orders im ASR-Prozess leistet, wann Warenausgang und Wareneingang an die Ausführung der Freight Order gekoppelt sind und wie Intelligent Goods Receipt Lieferdokumente auswertet.

# App Load or Unload Freight Orders

Im Advanced-Shipping-and-Receiving-Prozess (P054) bearbeitet man Versand und Empfang mit der App **Load or Unload Freight Orders**. Damit kann man:

- Lieferungen bearbeiten, die in **EWM** und in **Inventory Management** geführt werden
- Lade- und Entladepunkte sowie Tore Aus- und Anlieferungen zuordnen oder die Zuordnung lösen
- Anlieferungen als bereit für die Lagerbearbeitung kennzeichnen
- **Ankunft am** und **Abfahrt vom Tor** melden
- Ware als geladen oder entladen kennzeichnen, auf Stoppebene auch als geladen bzw. vollständig entladen
- Bereitstellungszone, Bereitstellungszonengruppe und Bereitstellungsplatz auf Produkt- und Stoppebene angeben
- **Warenausgang oder Wareneingang buchen**
- Lade- und Entladeaktivitäten für **einen einzelnen Lagerbesuch** bearbeiten

# Warenausgang und Wareneingang

| | Warenausgang (Auslieferung) | Wareneingang (Anlieferung) |
|---|---|---|
| frühestens | sobald die Ausführung der FO **beginnt** | sobald die Ausführung der FO **endet** |
| steuernde Ereignisse | Loading Begin, Loading End, Departure | Arrival at Destination, Unloading Start, Unloading End |
| welche FO | nur die FO der **ersten** Stage | nur die FO der **letzten** Stage |

:::pitfall
Für den Warenausgang müssen zusätzlich alle kommissionierrelevanten Lieferpositionen kommissioniert sein.
:::

In U20 steht das Ereignis am **Freight Order Type**: Feld GOODS_ISSUE_EVENT ("Erwartetes Ereignis für Buchung von Warenausgang"), z. B. Typ YR01 mit LOAD_END; für den Wareneingang Feld GOODS_RECEIPT_EVENT, z. B. Typ ZLFE mit EP_ARRIVAL.

# Intelligent Goods Receipt

In TM in **SAP S/4HANA Cloud Private Edition** liest **Document Information Extraction** mit generativer KI Lieferdokumente aus, die an einer **Consignment Order** hängen: Kopfdaten, Positionen und Positionsreferenzen. Das spart manuelle Prüfungen am Tor.

1. Lieferdokument scannen und als PDF an die Consignment Order hängen (bei einer Consignment Order aus einer ASN kann es schon anhängen).
2. Funktion **Extract Attachment Data**: die Consignment Order ist für die Planung gesperrt.
3. Verarbeitungsstatus in Document Information Extraction prüfen.
4. Consignment Order aktualisieren, um das Ergebnis zu holen; Document Information Extraction schickt keine Erfolgsmeldung.
5. Das System vergleicht die gelesenen Daten mit den vorhandenen und füllt die Consignment Order.
6. Abweichungen erscheinen als Fehler im Tab **Document Errors**; dort kann man einen Fehler löschen und mit den Daten der Consignment Order weitermachen.
7. Die Sperre wird aufgehoben, das System ermittelt die passenden Bedarfsbelege.

# Quiz

:::quiz
Frage: Welche Freight Order darf den Warenausgang einer Auslieferung auslösen?
- [x] Die FO der ersten Stage
- [ ] Jede FO der Transportkette
- [ ] Die FO der letzten Stage
:::

:::quiz
Frage: Wie erfährt man bei Intelligent Goods Receipt, dass die Extraktion fertig ist?
- [ ] Document Information Extraction schickt eine Erfolgsmeldung
- [x] Man prüft den Status dort und aktualisiert die Consignment Order
- [ ] Das System bucht den Wareneingang automatisch
:::

# Szenario-Übung

:::exam Kundenfrage
"Der Warenausgang soll automatisch gebucht werden, wenn der LKW fertig beladen ist, und der Wareneingang bei Ankunft im Werk. Unsere Lieferanten schicken Lieferscheine als PDF, die wir nicht mehr abtippen wollen. Die Torarbeiter sollen Laden und Entladen an einer Stelle melden."
:::

:::solution Musterantwort
1. **Warenausgang:** am Freight Order Type das Ereignis Loading End als WA-Ereignis; gilt nur für die FO der ersten Stage und nur, wenn alle kommissionierrelevanten Positionen kommissioniert sind.
2. **Wareneingang:** Ereignis Arrival at Destination; nur für die FO der letzten Stage.
3. **PDF-Lieferscheine:** Intelligent Goods Receipt (S/4HANA Cloud Private Edition): PDF an die Consignment Order, Extract Attachment Data, Abweichungen im Tab Document Errors klären.
4. **Torarbeiter:** App Load or Unload Freight Orders: Tor-Ankunft und -Abfahrt, geladen/entladen, WA/WE buchen, für EWM- und IM-Lieferungen.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 7, Lektion "Loading and Unloading Freight Orders", gelesen am 10.12.2026.
- U20 Mandant 510: /SCMTMS/C_TORTY Felder GOODS_ISSUE_EVENT, GOODS_RECEIPT_EVENT, geprüft am 10.12.2026.

## Karte
Frage: In welchem Prozess nutzt man die App Load or Unload Freight Orders?
Antwort: Im Advanced-Shipping-and-Receiving-Prozess, für Versand- und Empfangsaktivitäten.
Quelle: SAP Learning S48600 U7 L3

## Karte
Frage: Welche Lieferungen kann die App Load or Unload Freight Orders bearbeiten?
Antwort: Lieferungen, die in EWM und in Inventory Management geführt werden.
Quelle: SAP Learning S48600 U7 L3

## Karte
Frage: Welche Tor-Ereignisse meldet man in der App Load or Unload Freight Orders?
Antwort: Ankunft am Tor und Abfahrt vom Tor.
Quelle: SAP Learning S48600 U7 L3

## Karte
Frage: Auf welchen Ebenen gibt man in der App Bereitstellungsdaten an?
Antwort: Auf Produkt- und Stoppebene: Bereitstellungszone, -zonengruppe und -platz.
Quelle: SAP Learning S48600 U7 L3

## Karte
Frage: Ab wann kann der Warenausgang einer Auslieferung über die FO ausgelöst werden?
Antwort: Sobald die Ausführung der FO beginnt; nur bei der FO der ersten Stage.
Quelle: SAP Learning S48600 U7 L3

## Karte
Frage: Mit welchen Ereignissen steuert man den Warenausgang?
Antwort: Loading Begin, Loading End oder Departure.
Quelle: SAP Learning S48600 U7 L3

## Karte
Frage: Welche Zusatzbedingung gilt für den Warenausgang?
Antwort: Alle kommissionierrelevanten Lieferpositionen müssen kommissioniert sein.
Quelle: SAP Learning S48600 U7 L3

## Karte
Frage: Mit welchen Ereignissen und an welcher FO hängt der Wareneingang?
Antwort: Arrival at Destination, Unloading Start oder Unloading End; nur an der FO der letzten Stage.
Quelle: SAP Learning S48600 U7 L3

## Karte
Frage: Wo legt man fest, bei welchem Ereignis der Warenausgang gebucht wird?
Antwort: Am Freight Order Type, Feld GOODS_ISSUE_EVENT (z. B. LOAD_END); für den Wareneingang Feld GOODS_RECEIPT_EVENT.
Quelle: U20 Mandant 510 /SCMTMS/C_TORTY

## Karte
Frage: Was macht Intelligent Goods Receipt?
Antwort: Document Information Extraction liest mit generativer KI Lieferdokumente an der Consignment Order aus (Kopf, Positionen, Referenzen) und füllt sie in die Consignment Order.
Quelle: SAP Learning S48600 U7 L3

## Karte
Frage: Was passiert mit der Consignment Order während der Extraktion?
Antwort: Sie ist für die Planung gesperrt, bis die Daten übernommen sind.
Quelle: SAP Learning S48600 U7 L3

## Karte
Frage: Wo sieht man bei Intelligent Goods Receipt Abweichungen?
Antwort: Im Tab Document Errors der Consignment Order; dort kann man Fehler löschen und weitermachen.
Quelle: SAP Learning S48600 U7 L3
