---
bereich: SAP TM > Prozess
lektion: P034 Planungsprozess vertieft: Restriktionen, Freight-Order-Art, Bookings
nummer: P034
stufe: 3
quellen: SAP Learning S4TM2 U4 L1 "Transportation Planning"; SAP-Hilfe S/4HANA 2025 FPS02 "Creation and Editing of Freight Orders"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du Planungsrestriktionen einordnen, die wichtigsten Einstellungen der Freight-Order-Art nennen, die Stufenfolgen (sequence types) erklären und Freight Booking und Freight Order in der Planung abgrenzen.

# Auftragskonsolidierung genauer

Bei der Auftragskonsolidierung werden Aufträge mit gleichem Ship-from und Ship-to gebündelt. Ergebnis: **eine oder mehrere Freight Units in einer Freight Order**. Die Freight Unit ist dabei die kleinstmögliche Transporteinheit. Konsolidiert werden kann auch auf **Positionsebene**: Wer auf Auftrag fertigt und nicht komplett liefert, bündelt Positionen mehrerer Aufträge, sobald sie produziert sind.

# Planungsrestriktionen

Restriktionen sind entweder **physisch** (Fahrzeugkapazität, Be- und Entlademöglichkeiten einer Lokation) oder **prozessbedingt** (z. B. eine Zustelltour mit höchstens 25 Stopps am Tag, weil mehr nicht in den Tagesplan des Fahrers passt). Welche relevant sind, hängt vom Szenario ab.

| Art | Beispiele |
|---|---|
| Assets, Lokationen, Ressourcen, Zeiten | Fahrzeugkapazität, Fahrzeugkombinationen (LKW mit Anhänger), Kammern, Depots, Umschlagressourcen und Öffnungszeiten (Kalender, Schichten), Fahrpläne, Inkompatibilitäten |
| Prozess und Ausführung | abnehmende Kapazitäten, maximale Zahl Umschlagorte, Grenzen für Distanz, Dauer, Stopps, Zeitfenster für Pickup und Delivery, minimale und maximale Lagerzeit im Hub, Be- und Entladedauern, Terminierungsrestriktionen |

# Was eine Freight Order enthält

Planungsdaten (Transportmittel, Stufen, Route, geplante Termine, Dauer, Distanz), Vorgänger- und Nachfolgerbelege, Kosten und Kostenverteilung, Ladungsdaten (Mengen, Gewichte), Ausführungsdaten, Geschäftspartner, Output, Status und Sperren, Untervergabe.

# Die Freight-Order-Art

Legt man eine Freight Order **manuell** an, wählt der Benutzer die Art. Entsteht sie aus der **Planung**, ermittelt das System die Art laut Customizing (Einstellungen im Planungsprofil).

Wichtige Einstellungen der Art:
- Nummernkreis, Ermittlung von Versender und Empfänger
- ob die Freight Order untervergeben werden darf, Untervergaberelevanz
- ob sie gelöscht oder nur storniert wird
- **Stufenfolge** (siehe unten)
- Kostenberechnung, Abrechnungsbeleg, Kostenverteilung
- Ausführung: z. B. Ausführung in TM, Zusatzbedingungen für den Status Ready for Execution, Integration mit SAP Event Management
- Ermittlung von Einkaufs- und Ausführungsorganisation
- Change Controller (Standardstrategie, Bedingung zur Strategieermittlung)
- Output-Profil, Textschema

Organisationsermittlung: Zuerst prüft das System das Feld **Condition**. Ohne Bedingung oder Ergebnis prüft es den Haken "Consider Organization Unit of User" und die Zuordnung des Benutzers zu Einkaufs- und Ausführungsorganisation. Fehlt diese, nimmt es die **Default Org Unit**.

# Stufenfolgen (sequence type of stages)

| Stufenfolge | Bedeutung |
|---|---|
| definiert und linear | ein Start, ein Ende; jede Stufe hat genau einen Vorgänger bzw. Nachfolger |
| nichtlinear (sternförmig) | alle Stufen mit gleichem Start, verschiedenen Zielen |
| nicht zusammenhängend | jede Stufe hat eigenen Start und eigenes Ziel |
| sternförmig nach FU-Stufen | aus den Freight Units: gleicher Start, verschiedene Ziele (z. B. Paket, Selbstabholung) |
| sternförmig nach FU-Stufen (umgekehrt) | gleiches Ziel, verschiedene Starts (z. B. Selbstanlieferung) |
| linear mit (De-)Konsolidierung | Vorlauf sternförmig zum Konsolidierungsort, Hauptlauf linear, Nachlauf sternförmig ab Dekonsolidierungsort |
| undefiniert | keine Stufen, nur Lokationen |

In U20 510 steht die Stufenfolge im Feld `STOP_SEQ_TYPE` der Tabelle `/SCMTMS/C_TORTY` (Domäne `/SCMTMS/STOP_SEQ_TYPE`): 01 definiert und linear, 02 nichtlinear (sternförmig), 03 nicht zusammenhängend, 08 sternförmig basierend auf FE-Abschnitten, 09 dasselbe umgekehrt, 10 linear mit (De-)Konsolidierungsabschnitten, 11 Linear mit Sammlung, 12 Linear mit Verteilung, 99 nicht definiert. Die Werte 11 und 12 nennt der Kurs nicht. Beispiele: FO-Art 1000 = 01, 2000 = 02, 3000 = 08, 4000 = 09; alle Booking-Arten (BAIR, BODS, BSEA, ZFB1) = 01.

:::pitfall
Kopiert man eine Freight Order mit einer **anderen** Freight-Order-Art, müssen Stufenfolge und die Einstellung "Selbstanlieferung/Selbstabholung" beider Arten übereinstimmen. Linear lässt sich nicht in nichtlinear kopieren.
:::

Legt man Freight Orders direkt aus der Freight Unit an, wählt man, ob je Stufe eine Freight Order entsteht oder aufeinanderfolgende Stufen in einer Freight Order gebündelt werden.

# Freight Booking in der Planung

Mit dem Freight Booking reserviert man Frachtraum auf Schiff oder Flugzeug; es trägt verkehrsträgerspezifische Daten wie Schiffsname oder Flugnummer. Der Raum wird **verbraucht**, indem man Freight Units oder Container Units zuordnet. Ocean: Ladehafen -> Löschhafen; Air: Abflug- -> Zielflughafen. Davor und danach können Konsolidierungsorte liegen: **Container Freight Station (CFS)** bei See, **Gateway** bei Luft.

| Freight Booking | Freight Order |
|---|---|
| Art kann Pickup- und Delivery-Freight-Order-Art für Vor- und Nachlauf festlegen | - |
| keine Fahrer | Fahrer möglich |
| nur sequenzielle Stufen | auch sternförmige, unzusammenhängende u. a. |
| keine Selbstanlieferung/-abholung | Selbstanlieferung und Selbstabholung möglich |
| alle Arten untervergebbar | Art kann Untervergabe verbieten (eigene Flotte) |
| nur Carrier Selection | Carrier Selection und Tendering |

# Quiz

:::quiz
Frage: Welche Stufenfolge erlauben Freight Bookings?
- [x] nur sequenzielle Stufen
- [ ] auch sternförmige
- [ ] nur nicht zusammenhängende
:::

:::quiz
Frage: Wie ermittelt das System die Einkaufsorganisation einer Freight Order zuerst?
- [ ] aus der Default Org Unit
- [x] über das Feld Condition in der Freight-Order-Art
- [ ] aus dem Benutzerstamm
:::

:::quiz
Frage: Welche Stufenfolge passt zu Freight Orders für Selbstanlieferung durch Kunden?
- [ ] definiert und linear
- [ ] sternförmig nach FU-Stufen
- [x] sternförmig nach FU-Stufen (umgekehrt)
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir fahren mit eigener Flotte Paketsendungen ab unserem Lager zu vielen Kunden. Außerdem buchen wir Seefracht bei Reedereien und lassen die Container vorher in einer CFS konsolidieren. Was müssen wir bei den Belegarten beachten?"
:::

:::solution Musterantwort
1. **Paketverteilung:** Freight-Order-Art mit sternförmiger Stufenfolge nach FU-Stufen (gleicher Start, verschiedene Ziele). In U20 z. B. Wert 08 im Feld `STOP_SEQ_TYPE`.
2. **Eigene Flotte:** in der Freight-Order-Art Untervergabe verbieten.
3. **Seefracht:** Ocean Freight Booking; nur sequenzielle Stufen, alle Booking-Arten untervergebbar, nur Carrier Selection (kein Tendering), keine Fahrer.
4. **CFS:** Konsolidierungsort vor dem Ladehafen; die Booking-Art kann eine Pickup-Freight-Order-Art für den Vorlauf CFS -> Ladehafen vorgeben.
5. Restriktionen (z. B. maximale Stopps je Tour, Zeitfenster) werden in der Planung berücksichtigt.
:::

# Quellen

- SAP Learning, Kurs S4TM2 "Applying Planning and Execution in SAP S/4HANA Transportation Management", Unit 4, Lektion "Transportation Planning", gelesen am 05.12.2026.
- SAP-Hilfe, SAP S/4HANA 2025 FPS02, "Creation and Editing of Freight Orders", gelesen am 05.12.2026.
- U20 Mandant 510: Tabelle `/SCMTMS/C_TORTY` (Feld `STOP_SEQ_TYPE`), Domäne `/SCMTMS/STOP_SEQ_TYPE`, gelesen am 05.12.2026.

## Karte
Frage: Was ist das Ergebnis der Auftragskonsolidierung?
Antwort: Eine oder mehrere Freight Units werden in einer Freight Order zusammengefasst; auch auf Positionsebene möglich.
Quelle: SAP Learning S4TM2 U4 L1

## Karte
Frage: Welche zwei Ursachen von Planungsrestriktionen unterscheidet der Kurs?
Antwort: Physische (Fahrzeugkapazität, Be-/Entlademöglichkeiten) und prozessbedingte (z. B. max. 25 Stopps je Tour und Tag).
Quelle: SAP Learning S4TM2 U4 L1

## Karte
Frage: Nenne vier Prozess- und Ausführungsrestriktionen.
Antwort: Z. B. maximale Zahl Umschlagorte, Zeitfenster Pickup/Delivery, min./max. Lagerzeit im Hub, Be- und Entladedauern.
Quelle: SAP Learning S4TM2 U4 L1

## Karte
Frage: Wer bestimmt die Freight-Order-Art beim manuellen Anlegen, wer bei Anlage aus der Planung?
Antwort: Manuell der Benutzer; aus der Planung das System laut Customizing.
Quelle: SAP Learning S4TM2 U4 L1

## Karte
Frage: In welcher Reihenfolge ermittelt das System die Organisationen einer Freight Order?
Antwort: Feld Condition, dann Organisation des Benutzers (wenn Haken gesetzt und zugeordnet), dann Default Org Unit.
Quelle: SAP Learning S4TM2 U4 L1

## Karte
Frage: Was bedeutet die Stufenfolge "nichtlinear (sternförmig)"?
Antwort: Alle Stufen haben denselben Start, aber verschiedene Ziele.
Quelle: SAP Learning S4TM2 U4 L1

## Karte
Frage: Wie ist die Stufenfolge "linear mit (De-)Konsolidierung" aufgebaut?
Antwort: Vorlauf sternförmig zum Konsolidierungsort, Hauptlauf linear, Nachlauf sternförmig ab dem Dekonsolidierungsort.
Quelle: SAP Learning S4TM2 U4 L1

## Karte
Frage: In welchem Feld steht die Stufenfolge einer Belegart in U20?
Antwort: STOP_SEQ_TYPE in /SCMTMS/C_TORTY, Domäne /SCMTMS/STOP_SEQ_TYPE (z. B. 01 linear, 02 sternförmig, 99 nicht definiert).
Quelle: U20 510

## Karte
Frage: Was muss beim Kopieren einer Freight Order in eine andere Freight-Order-Art übereinstimmen?
Antwort: Die Stufenfolge und die Einstellung Selbstanlieferung/Selbstabholung.
Quelle: SAP-Hilfe 2025 FPS02 "Creation and Editing of Freight Orders"

## Karte
Frage: Wie wird der Frachtraum eines Freight Bookings verbraucht?
Antwort: Durch Zuordnung von Freight Units oder Container Units.
Quelle: SAP Learning S4TM2 U4 L1

## Karte
Frage: Wie heißen die Konsolidierungsorte bei Ocean bzw. Air Freight Bookings?
Antwort: Container Freight Station (CFS) bei See, Gateway bei Luft.
Quelle: SAP Learning S4TM2 U4 L1

## Karte
Frage: Welche Subcontracting-Funktion fehlt beim Freight Booking im Vergleich zur Freight Order?
Antwort: Tendering; für Bookings gibt es nur Carrier Selection.
Quelle: SAP Learning S4TM2 U4 L1

## Karte
Frage: Nenne drei weitere Unterschiede Freight Booking zu Freight Order.
Antwort: Keine Fahrer, nur sequenzielle Stufen, keine Selbstanlieferung/-abholung; dafür sind alle Booking-Arten untervergebbar.
Quelle: SAP Learning S4TM2 U4 L1
