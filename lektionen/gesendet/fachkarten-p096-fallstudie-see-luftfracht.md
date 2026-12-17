---
bereich: SAP TM > Prozess
lektion: P096 Fallstudie See-/Luftfracht mit Booking
nummer: P096
stufe: 3
quellen: Lektionen P015, P031, P034, P045, P046, P048, P061, P076, P079 (Musterantworten und Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Nach dieser Fallstudie kannst du einem Kunden einen Seefracht-Export mit Freight Booking von den Stammdaten bis zur Abrechnung erklären und die Luftfracht über ein Gateway einordnen. Die Fallstudie verbindet Lektionen aus Netz, Belegen, Planung, Kosten und Abrechnung.

# So arbeitest du

Ein Kunde, sechs Schritte. Lies jeden Schritt und antworte zuerst selbst in 3-5 Punkten. Erst dann die Musterantwort öffnen. Jeder Punkt nennt in Klammern die Lektion, aus der er stammt. Wo du danebenlagst, diese Lektion wiederholen.

Faustregel: **Welcher Weg (Route, Fahrplan)? Welche Belege je Stufe? Wie viel Kapazität? Wer fährt (Carrier Selection)? Welche Zusatzleistungen? Was kostet es und wie wird abgerechnet?**

# Der Kunde

Ein Exporteur verschifft Container vom Werk über Hamburg nach Kapstadt. Vor- und Nachlauf fahren Lkw-Unternehmer, den Hauptlauf eine Reederei, die jeden Montag fährt. Kleine Sendungen werden vorher in einer Containerfrachtstation (CFS) gebündelt. Eilige Ware geht per Luftfracht über eine zentrale Gateway-Niederlassung.

```diagram
Werk : Vorlauf Lkw
> Road Freight Order
CFS / Hafen Hamburg : Hauptlauf See
> Ocean Freight Booking
Hafen Kapstadt : Nachlauf Lkw
> Road Freight Order
Kunde
```

# Schritt 1: Weg und Abfahrten

:::exam Kundenfrage
"Der Weg ist immer gleich: Lkw nach Hamburg, Schiff nach Kapstadt. Die Reederei fährt jeden Montag, und wir wollen die CFS als Zwischenstation abbilden. Wie kommt das ins System?"
:::

:::solution Musterantwort
1. **Standardroute** vom Werk nach Kapstadt mit Hamburg als Umschlaglokation; je Stufe Verkehrsart, ggf. Frachtführer und Fahrplan (P015).
2. **Ocean Carrier Schedule** der Reederei mit der Stoppfolge des Schiffs (P015).
3. **CFS als Gateway:** Sailing Schedule mit Referenz auf den Carrier-Fahrplan; Abfahrtsregeln und Reisen gehen auf ihn über (P015).
4. **Abfahrten:** Abfahrtsregel "jeden Montag"; TM beachtet Transitdauer und Cut-off (P015).
5. **Fahrplanart:** legt fest, ob Kapazitäten und Transportkosten im Fahrplan verwendet werden (P015).
:::

# Schritt 2: Belege je Stufe

:::exam Kundenfrage
"Welche TM-Belege entstehen für Vorlauf, Hauptlauf und Nachlauf, und was müssen wir in den Belegarten einstellen?"
:::

:::solution Musterantwort
1. **Erst die Stufen** auf Freight-Unit-Ebene planen: Vorlauf, Hauptlauf, Nachlauf (P031).
2. **Hauptlauf:** Ocean Freight Booking; Verkehrsart in der Freight Booking Type (Define Freight Booking Types) (P031, P045).
3. **Vor- und Nachlauf:** je eine Road Freight Order (Define Freight Order Types) (P031).
4. **Container:** Container Unit - Kapazität für die Freight Units, selbst aber Bedarf (P031).
5. **CFS:** Konsolidierungsort vor dem Ladehafen; die Booking-Art kann eine Pickup-Freight-Order-Art für CFS -> Ladehafen vorgeben. Bookings haben nur sequenzielle Stufen und keine Fahrer (P034).
:::

# Schritt 3: Kapazität und Konsolidierung

:::exam Kundenfrage
"Wir wollen vor der Planung 10 Container für eine Abfahrt reservieren und später die Auslastung sehen. Kleine Sendungen sollen in einen vollen Container. Was gilt für das Containergewicht?"
:::

:::solution Musterantwort
1. **Reservieren:** Kapazitätsbedarf im Booking (Equipment-Typ, Equipment-Gruppe, Containeranzahl); die Übersicht zeigt die Auslastung (P045).
2. **Verbrauch:** durch Zuordnung von Freight Units oder Container Units (P034).
3. **Bündeln:** mehrere LCL-Forwarding-Orders in ein FCL-Booking konsolidieren (P045).
4. **Gewicht:** VGM (Ware, Packmaterial, Tara) rechtzeitig in die Shipping Instructions; ohne VGM wird der Container nach SOLAS nicht verladen (P045).
:::

# Schritt 4: Reederei auswählen, Zusatzleistungen

:::exam Kundenfrage
"Wir wollen die Reederei wie bei Lkw-Fahrten per Ausschreibung finden. Im Hafen lässt eine Fremdfirma die Container begasen, deren Rechnung wir prüfen wollen. Die Etiketten klebt die Reederei selbst."
:::

:::solution Musterantwort
1. **Keine Ausschreibung:** für Bookings gibt es kein Tendering, nur Carrier Selection (P034).
2. **Carrier Selection** beachtet bei Bookings nur Transportation Allocations, keine Business Shares und keine Continuous Moves (P046).
3. **Begasen:** Service Order aus dem Booking (Tab Items, Container markieren, Create Service Order); Kosten berechnen, nach Ausführung FSD zur Service Order als Basis der Rechnungsprüfung (P031, P048).
4. **Etiketten der Reederei:** Service Item im Booking, kein eigener Beleg (P048).
:::

# Schritt 5: Kosten und Abrechnung

:::exam Kundenfrage
"Wir wollen die Kosten jedes Frachtführers schon bei der Planung sehen und später abrechnen. Wie korrigieren wir Kosten, wenn die Reederei oder die Airline nachträglich etwas gutschreibt?"
:::

:::solution Musterantwort
1. **Kostenberechnung:** jeder Beleg (FOs und Booking) fragt sie an; Basis ist je Frachtführer ein Freight Agreement mit Calculation Sheets (P061).
2. **Im Booking:** Freight Agreement und Version für die Kostenberechnung (P045).
3. **Abrechnung:** Freight Settlement Document, Kosten meist aus der Freight Order oder dem Freight Booking kopiert (P076).
4. **Korrektur:** Credit Memo für alle Verkehrsarten außer Luft; Charge Correction Advice für Luftfracht-Bookings (P079).
:::

# Schritt 6: Luftfracht über das Gateway

:::exam Kundenfrage
"Unsere Niederlassungen sammeln Luftfrachtsendungen, das Gateway in Frankfurt bucht bei der Airline. Wie bildet TM die Frachtbriefe ab? Und wie kommen die Flüge ins System?"
:::

:::solution Musterantwort
1. **Frachtbriefe:** MAWB = Air Freight Booking, HAWB = Forwarding Order; mehrere HAWB auf einen MAWB (P045).
2. **Gateway-Konsolidierung:** das Gateway plant die Flüge, hält den MAWB und kommuniziert mit der Airline; die Niederlassungen stellen HAWB aus (P045).
3. **Ohne Gateway:** Business-Unit-Konsolidierung, die Niederlassung erstellt MAWB und HAWB selbst; nutzt eine andere Niederlassung das Booking mit, ist das Internal Co-Load (P045).
4. **Flüge:** Carrier Flight Schedule, als Gateway-Fahrplan Master Flight Schedule; Abfahrten auch per Upload `/SCMTMS/SCH_UPLOAD` (P015).
:::

# Quiz

:::quiz
Frage: Der Kunde will für den Seefracht-Hauptlauf mehrere Reedereien bieten lassen wie bei Lkw-Freight-Orders. Was sagst du?
- [ ] Tendering geht auch für Ocean Freight Bookings
- [x] Für Bookings gibt es kein Tendering, nur Carrier Selection
- [ ] Bookings kann man nicht untervergeben
Erklärung: P034; alle Booking-Arten sind untervergebbar, aber nur per Carrier Selection.
:::

:::quiz
Frage: Die Airline schreibt nachträglich Kosten eines Luftfracht-Bookings gut. Welcher Korrekturbeleg?
- [ ] Credit Memo
- [x] Charge Correction Advice
- [ ] Service Order
Erklärung: P079.
:::

# Quellen

- Lektionen P015, P031, P034, P045, P046, P048, P061, P076, P079 (Musterantworten und Karten) mit deren Quellen: SAP Learning S48600 U3 L5, U6 L1, U6 L6, U6 L8; U8 L1, U8 L3; S4TM2 U2 L4, U4 L1, U7 L1; S4TM3 U1 L1, U2 L1, U4 L1, U4 L4; SAP-Hilfe 2025 FPS02; U20 Mandant 510.

## Karte
Frage: Welche Belege braucht ein Seefracht-Export mit Lkw-Vor- und Nachlauf?
Antwort:
- Vorlauf: Road Freight Order
- Hauptlauf: Ocean Freight Booking
- Nachlauf: Road Freight Order
Quelle: P031 (S48600 U6 L1)

## Karte
Frage: Wie bildet man eine CFS zwischen Werk und Reederei-Fahrplan ab?
Antwort: Sailing Schedule (Gateway-Fahrplan) mit Referenz auf den Ocean Carrier Schedule; Abfahrtsregeln und Reisen gehen über.
Quelle: P015 (S48600 U3 L5, S4TM2 U2 L4)

## Karte
Frage: Wie entsteht der Vorlauf CFS -> Ladehafen zu einem Ocean Freight Booking?
Antwort: Die Booking-Art kann eine Pickup-Freight-Order-Art dafür vorgeben.
Quelle: P034 (S4TM2 U4 L1)

## Karte
Frage: Womit reserviert man im Ocean Freight Booking Container vor der Planung?
Antwort: Mit dem Kapazitätsbedarf: Equipment-Typ, Equipment-Gruppe, Containeranzahl; die Übersicht zeigt die Auslastung.
Quelle: P045 (S48600 U6 L6)

## Karte
Frage: Wodurch wird der Frachtraum eines Freight Bookings verbraucht?
Antwort: Durch Zuordnung von Freight Units oder Container Units.
Quelle: P034 (S4TM2 U4 L1)

## Karte
Frage: Was passiert mit einem Container ohne VGM?
Antwort: Er wird nach SOLAS nicht auf das Schiff verladen; die VGM gehört rechtzeitig in die Shipping Instructions.
Quelle: P045 (S48600 U6 L6)

## Karte
Frage: Wie wählt man die Reederei für ein Ocean Freight Booking aus, und was beachtet TM dabei?
Antwort: Nur per Carrier Selection (kein Tendering); beachtet werden nur Transportation Allocations.
Quelle: P034, P046 (S4TM2 U4 L1, U7 L1)

## Karte
Frage: Wie bildet man Begasen durch eine Fremdfirma im Hafen ab, wenn ihre Rechnung geprüft werden soll?
Antwort: Service Order aus dem Booking; nach Ausführung Freight Settlement Document zur Service Order.
Quelle: P048 (S48600 U6 L8)

## Karte
Frage: Woher kommen die Kosten im Freight Settlement Document zu einem Booking meist?
Antwort: Aus dem Freight Booking kopiert; alternativ neue Kostenberechnung auf Basis des Freight Agreements.
Quelle: P076 (S4TM3 U4 L1)

## Karte
Frage: Welcher Korrekturbeleg gilt für See-, welcher für Luftfracht-Bookings?
Antwort:
- See (alle außer Luft): Credit Memo
- Luft: Charge Correction Advice
Quelle: P079 (S4TM3 U4 L4)

## Karte
Frage: Wer macht was bei der Gateway-Konsolidierung in der Luftfracht?
Antwort: Das Gateway plant Flüge, hält das Air Freight Booking (MAWB) und kommuniziert mit der Airline; die Niederlassungen stellen HAWB (Forwarding Orders) aus.
Quelle: P045 (S48600 U6 L6)

## Karte
Frage: Welcher Gateway-Fahrplan gehört zur Luftfracht, welcher zur Seefracht?
Antwort: Luft: Master Flight Schedule. See: Sailing Schedule.
Quelle: P015 (S48600 U3 L5)
