---
bereich: SAP TM > Prozess
lektion: P052 Lagerintegration im Überblick
nummer: P052
stufe: 3
quellen: SAP Learning S48600 U7 L2 "Integrating into Warehouse Processes"; SAP Learning S4TM2 U8 L2 "Warehouse Integration"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du die Lageroptionen in SAP S/4HANA einordnen, die zwei Wege der TM-EWM-Integration unterscheiden und den klassischen Ablauf über Transporteinheiten beschreiben.

# Alles läuft über die Lieferung

SAP bietet Lagerlösungen von "kein Lager" bis zum komplexen Lager. Alle sind **über die Lieferung** an TM angebunden.

| Bestandsführung | Einsatz |
|---|---|
| Inventory Management (IM) | ohne eigenes Lager: Lieferung -> Freight Unit -> Freight Order -> Ausführung |
| IM mit Handling Unit Management | HUM optional, z. B. Lieferungen mit Handling Units |
| Stockroom Management (ehemals LE-WM) | kleine bis mittlere Lager, direkt in die LE-Lieferung integriert |
| Extended Warehouse Management (EWM) | komplexe Lager: fahrerlose Transportfahrzeuge, Fördertechnik, hoher Umschlag |

**Stockroom Management** ist für Bestandskunden gedacht, die ihr LE-WM-Lager unter S/4HANA weiterführen wollen; die Lizenz ist in S/4HANA Enterprise Management enthalten.

:::pitfall
Für Stockroom Management sind keine Innovationen geplant; EWM bleibt das strategische Produkt (SAP Note 2577428).
:::

# Zwei Wege TM-EWM

| Integration | Basis | Lizenz |
|---|---|---|
| Advanced Shipping and Receiving (ASR) | Freight Order | Basislizenz |
| EWM-Integration | Transporteinheit (TU) in EWM | Advanced-Lizenz |

Bei der TU-basierten Integration plant TM schon auf Kundenauftragsbasis, erzeugt die Lieferungen und übergibt einen Ladeplan an EWM; dort entsteht aus der Freight Order eine TU. Umfang und Einschränkungen: SAP Notes 1984252 und 2269324. ASR behandelt P054.

Zur Entwicklung: Mit TM 9.0 lief die Integration noch über ERP-Shipments, ab TM 9.1 direkt; seit S/4HANA 1709 laufen TM und EWM im selben System.

# Auftrags- oder lieferbasiert

| | Outbound | Inbound |
|---|---|---|
| auftragsbasiert | Kundenaufträge | Bestellungen |
| lieferbasiert | Auslieferungen | Anlieferungen |

**Lieferbasiert:** Die Lieferungen existieren schon. In EWM entsteht eine **Outbound Delivery Order (ODO)**, die **gesperrt** bleibt, bis die TM-Planung fertig ist. Die Ladeanweisung aus TM legt in EWM eine TU an, ordnet die ODOs zu und entsperrt sie, mit den Carrier-Daten aus TM. Die FO existiert dann in EWM als TU, mit **derselben Belegnummer** in allen drei Komponenten.

**Auftragsbasiert:** TM plant auf Kundenaufträgen und erzeugt danach die Lieferungen (P051). Mit dem FO-Status **Cargo Ready for Loading** sendet TM die Ladeanweisung, EWM legt die TU an und entsperrt die ODOs. Der Warenausgang in EWM aktualisiert Bestand, Lieferungen und Freight Order für die spätere Frachtkostenabrechnung.

Die TM-Belege sieht man in der Lieferung im Belegfluss, Tab **TM-Status**.

# Klassischer Ablauf über Transporteinheiten

Beschrieben für einen Stopp; bei mehreren Stopps wiederholt er sich je Stopp mit EWM-relevantem Ladeort.

1. Kundenauftrag in SD; TM legt Freight Units an, plant, erzeugt Freight Orders.
2. Lieferungserstellung aus TM anstoßen; die Auslieferung geht an TM (DTR mit FUs) und EWM (ODO).
3. Ladeplanstatus der FO auf **Load Plan Finalized**: TM sendet **LoadingAppointmentRequest**.
4. EWM legt die TU an und ordnet die ODOs zu.
5. Kommissionieren, Verpacken, Bereitstellen, Laden; alles außer Laden geht vor Ankunft der TU am Tor. WA optional.
6. Abfahrt buchen: EWM sendet **LoadingAppointmentNotification**, die Lieferung wird aktualisiert.
7. TM setzt den Ausführungsstatus der FO auf **In Execution**, den Cargo-Receipt-Status der Positionen auf **Shipped** (bei Entladung am nächsten Stopp Handling-Status **Not Unloaded**).
8. FO-Ausführung abschließen.

:::pitfall
Multi-Pick- und Multi-Drop-Szenarien unterstützt die TU-basierte Integration nicht.
:::

In U20 trägt der Freight Order Type dafür ein **EWM-Integrationsprofil** (Feld EWM_INT_PROFILE, z. B. 1000 bei den Typen 4010 und 5010).

# Quiz

:::quiz
Frage: Welche TM-EWM-Integration braucht die Advanced-Lizenz?
- [ ] Advanced Shipping and Receiving
- [x] Die Integration über Transporteinheiten
- [ ] Beide
:::

:::quiz
Frage: Was entsperrt im lieferbasierten Szenario die Outbound Delivery Order in EWM?
- [ ] Die Anlage der Auslieferung
- [x] Die Zuordnung zur TU, die durch die Ladeanweisung aus TM entsteht
- [ ] Die Warenausgangsbuchung
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir haben ein altes LE-WM-Lager und ein neues automatisiertes Lager. Mit TM wollen wir zuerst planen, und das Lager soll erst loslegen, wenn der LKW feststeht. Ein LKW fährt bei uns nur einen Ladeort an."
:::

:::solution Musterantwort
1. **Altes Lager:** Stockroom Management weiterführen, Lizenz in S/4HANA Enterprise Management; keine Innovationen, langfristig EWM.
2. **Automatisiertes Lager:** EWM; wegen Planung vor Lagerausführung TU-basierte Integration (Advanced-Lizenz) oder ASR (P054).
3. **Ablauf TU-basiert:** auftragsbasiert planen, Lieferungen aus TM; ODO in EWM bleibt gesperrt; Status der FO setzen, TM sendet LoadingAppointmentRequest, EWM legt TU an und entsperrt die ODOs.
4. **Rückmeldung:** Abfahrt in EWM -> LoadingAppointmentNotification, FO auf In Execution, Positionen Shipped.
5. **Ein Ladeort pro LKW** passt: Multi-Pick/Multi-Drop wird bei der TU-Integration nicht unterstützt.
:::

# Quellen

- SAP Learning, Kurs S48600, Unit 7, Lektion "Integrating into Warehouse Processes", gelesen am 10.12.2026.
- SAP Learning, Kurs S4TM2, Unit 8, Lektion "Warehouse Integration", gelesen am 10.12.2026.
- U20 Mandant 510: /SCMTMS/C_TORTY Feld EWM_INT_PROFILE, geprüft am 10.12.2026.

## Karte
Frage: Über welchen Beleg sind alle Lagerlösungen an TM angebunden?
Antwort: Über die Lieferung.
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Welche vier Arten der Bestandsführung nennt SAP für die Lagerintegration?
Antwort: Inventory Management, IM mit Handling Unit Management, Stockroom Management (ehemals LE-WM), EWM.
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Für wen ist Stockroom Management gedacht?
Antwort: Für Bestandskunden mit LE-WM und kleinen bis mittleren Lagern; Lizenz in S/4HANA Enterprise Management, keine Innovationen geplant (Note 2577428).
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Welche zwei Wege der TM-EWM-Integration gibt es und welche Lizenz brauchen sie?
Antwort: ASR auf Basis der Freight Order (Basislizenz) und Integration über Transporteinheiten (Advanced-Lizenz).
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Seit welchem Release laufen TM und EWM im selben S/4HANA-System?
Antwort: Seit SAP S/4HANA 1709 (vorher ab TM 9.1 direkt, mit TM 9.0 über ERP-Shipments).
Quelle: SAP Learning S4TM2 U8 L2

## Karte
Frage: Wann wird die Outbound Delivery Order in EWM bei TM-Integration entsperrt?
Antwort: Wenn die Ladeanweisung aus TM eine TU anlegt und die ODO ihr zugeordnet wird.
Quelle: SAP Learning S4TM2 U8 L2

## Karte
Frage: Woran erkennt man FO und TU als dasselbe Objekt?
Antwort: Sie tragen in TM, EWM und S/4HANA dieselbe Belegnummer.
Quelle: SAP Learning S4TM2 U8 L2

## Karte
Frage: Welche Nachricht sendet TM im klassischen TU-Ablauf an EWM und wann?
Antwort: LoadingAppointmentRequest, wenn der Ladeplanstatus der FO auf Load Plan Finalized gesetzt wird.
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Was meldet EWM bei Abfahrt an TM und was setzt TM dann?
Antwort: LoadingAppointmentNotification; TM setzt die FO auf In Execution und die Positionen auf Shipped.
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Welche Lageraktivität geht im TU-Ablauf erst, wenn die TU am Tor ist?
Antwort: Das Laden; Kommissionieren, Verpacken und Bereitstellen gehen vorher.
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Welche Szenarien unterstützt die TU-basierte Integration nicht?
Antwort: Multi-Pick- und Multi-Drop-Szenarien.
Quelle: SAP Learning S48600 U7 L2

## Karte
Frage: Wo sieht man in der Lieferung die zugehörigen TM-Belege?
Antwort: Im Belegfluss, Tab TM-Status.
Quelle: SAP Learning S4TM2 U8 L2
