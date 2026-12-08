---
bereich: SAP TM > Prozess
lektion: P032 Szenario-Training 2: Anforderungen und Belege
nummer: P032
stufe: 2
quellen: Lektionen P022-P031 (Musterantworten und Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Nach diesem Training kannst du Kundenfragen beantworten, bei denen Integration, Freight Units, Verpackung, Lieferungen, Change Controller und Transportbelege zusammenspielen. Genau so fragt die Szenario-Prüfung.

# So arbeitest du

Lies jede Kundenfrage und antworte zuerst selbst in 3-5 Punkten. Erst dann die Musterantwort öffnen. Jeder Punkt nennt in Klammern die Lektion, aus der er stammt. Wo du danebenlagst, diese Lektion wiederholen.

Faustregel: **Was kommt aus ERP? Wie entstehen die Freight Units? Wer packt wann? Welcher Beleg trägt den Transport?**

# Szenario 1: Erst planen, dann liefern

:::exam Kundenfrage
"Wir führen Embedded TM ein. Normale Kundenaufträge sollen in TM geplant werden, und zwar so früh, dass wir zwei Wochen vorher den Lkw-Bedarf sehen. Lieferungen sollen erst nach der Tourenplanung entstehen, mit den Terminen aus der Tour, und nachts automatisch."
:::

:::solution Musterantwort
1. **Integrationsart:** auftragsbasiert; TM plant auf Basis der Kundenaufträge, das gibt früh eine Prognose des Transport- und Ressourcenbedarfs. Braucht Advanced Transportation Management, Basic Shipping reicht nur für lieferbasiert (P023).
2. **Steuerschlüssel:** Schlüssel mit Auftragsintegration in "Activate Integration of Sales Documents" der Auftragsart zuordnen, je Verkaufsbereich und Versandbedingung, mit logistischem Integrationsprofil; die Auslieferung erbt den Schlüssel (P022, P023).
3. **Embedded:** Die Freight Units entstehen direkt aus dem Auftrag, ohne OTR (P023).
4. **Szenario:** Order Integration with Delivery Proposal; TM schlägt Lieferungen vor, LE legt sie an; die Termine kommen aus dem Frachtauftrag (P029).
5. **Nachtlauf:** `/SCMTMS/DLV_BATCH` als Hintergrundjob mit Selektionsprofil und Lieferprofil; er greift nur Freight Units ohne bisherigen Vorschlag (P029).
:::

# Szenario 2: Zu große und zu kleine Freight Units

:::exam Kundenfrage
"Bei manchen Aufträgen entsteht eine einzige Freight Unit mit 60 Paletten, die kein Lkw fasst; bei anderen sehen die Disponenten Hunderte winzige Freight Units. Kühlware und Trockenware dürfen nicht zusammen. Und das Lager packt schon vorher Paletten: die dürfen nicht auf zwei Lkw verteilt werden."
:::

:::solution Musterantwort
1. **Größe ausbalancieren:** Sehr kleine FUs bieten mehr Optimierungspotenzial, ihre Zahl erschwert aber die Planung; die Größe steuert die FUB-Regel (P024).
2. **Split:** In der FUB-Regel kritische Menge und Split-Menge als Obergrenze je FU pflegen und "Item Split Allowed" setzen (P025).
3. **Trennen:** Kühl- und Trockenware per Inkompatibilität in der FUB-Regel trennen; "Consolidate per Request (Compatible Parts)" fasst nur verträgliche Positionen zusammen (P024, P025).
4. **Welche Regel greift:** erst die Bedingung im logistischen Integrationsprofil, dann die Regel im Profil, sonst Standard (P025).
5. **Paletten schützen:** Enthält die Lieferung HU-Positionen, kommen alle Produkte einer HU in eine Freight Unit; wird nachträglich gepackt, führt TM die Freight Units zusammen (P027).
:::

# Szenario 3: Paletten schätzen und spät packen

:::exam Kundenfrage
"Wir beliefern Filialen mit gemischten Paletten. Die Disposition will bei Auftragsannahme grob wissen, wie viele Paletten kommen. Gepackt werden soll erst, wenn die Touren stehen, über Lieferungen hinweg. Lieferungen, die das Lager schon gepackt hat, sollen nicht noch einmal umgepackt werden."
:::

:::solution Musterantwort
1. **Werkzeug:** Für Mischpaletten passt Package Building (Restriktionen, Optimierer, minimiert die obersten Packstücke); Unified Package Building bündelt PI, PB und PS für TM, EWM und LO (P026).
2. **Früh schätzen:** UPB-Profil in der FUB-Regel mit grober Schätzung der Paketanzahl; die Zahl steht in den Kopfdaten der Freight Unit (P028).
3. **Spät packen:** Unterprofil "Settings for Unified Package Building" im Planungsprofil, dieses der Frachtauftragsart zuordnen, UPB aktivieren; Konsolidierungs-Package-Building nach der VSR-Planung bildet Paletten je Tour über Lieferungen hinweg (P028).
4. **Kein Umpacken:** Ab S/4HANA 2025 FPS01 übergibt LE die Packinformation, wenn die HUs per UPB oder Packvorschrift entstanden sind; die LE-Information hat Vorrang, UPB wird nicht ausgelöst (lieferbasierter Outbound) (P027).
:::

# Szenario 4: Änderungen nach der Planung

:::exam Kundenfrage
"Nach der Lieferanlage darf niemand mehr die Tour ändern. Vorher ändern Kunden aber oft noch Mengen: kleine Änderungen sollen nichts auslösen, große sollen den Lkw prüfen und die Tour bei Überlast sperren. Aufträge mit Ausführungssperre sollen keine Lieferung bekommen."
:::

:::solution Musterantwort
1. **Fixieren:** Im Lieferprofil das Planungsergebnis fixieren, dann ist es in TM nicht mehr änderbar (P029).
2. **Sperre beachten:** Im Lieferprofil Freight Units/Frachtaufträge mit Ausführungssperre ausschließen; Frachtauftragssperren wirken nur bei Start im Frachtauftragskontext (P029).
3. **Change Controller** an der Freight-Unit-Art (ggf. Frachtauftragsart); er läuft bei jeder Änderung (P030).
4. **Kleine Mengen:** Mengentoleranz-Bedingung `/SCMTMS/CC_QUAN_TOL`; innerhalb der Toleranz ist die Änderung nicht relevant (P030).
5. **Große Mengen:** Default-Strategie `DEF_CHACO`: Kapazitätsprüfung und bei Überlast Ausführungssperre der Frachtaufträge; scheitert sie an einer Sperre, `/SCMTMS/PROCESS_TRIGGER_BGD` als Job (P030).
:::

# Szenario 5: Containerexport über See

:::exam Kundenfrage
"Wir exportieren Container per Schiff nach Übersee, der Incoterm verlangt einen Ort. Den Hauptlauf buchen wir früh bei der Reederei, Vor- und Nachlauf fahren Lkw-Unternehmer. Im Hafen wird verzollt, das soll abgerechnet werden. Welche Einstellungen und Belege brauchen wir?"
:::

:::solution Musterantwort
1. **Incoterm-Stufen:** Das Feld "Incoterm Location Stage Building" im logistischen Integrationsprofil steuert, welche Stufen entstehen (P022).
2. **Stufen** auf Freight-Unit-Ebene: Vorlauf zum Ladehafen, Hauptlauf, Nachlauf (P031).
3. **Hauptlauf:** Ocean Freight Booking, vorab angelegt, um Frachtraum zu reservieren (P031).
4. **Vor- und Nachlauf:** Road Freight Orders, untervergeben direkt oder per Tendering (P031).
5. **Container und Zoll:** Container Unit trägt die Freight Units; Zollabfertigung als Service Order aus dem Freight Booking, mit Kostenberechnung und Abrechnung (P031).
:::

# Quiz

:::quiz
Frage: Ein Kunde will Lieferungen erst nach der TM-Planung anlegen. Welche Integrationsart und welche Lizenz?
- [x] auftragsbasiert, Advanced Transportation Management
- [ ] lieferbasiert, Basic Shipping
- [ ] auftragsbasiert, Basic Shipping
:::

:::quiz
Frage: Was verhindert, dass eine vom Lager gepackte Palette auf zwei Frachtaufträge verteilt wird?
- [ ] die Mengentoleranz-Bedingung
- [x] alle Produkte einer HU kommen in eine Freight Unit
- [ ] das Fixieren im Lieferprofil
:::

# Quellen

- Lektionen P022 bis P031 (Musterantworten und Karten) und die dort genannten Quellen (SAP Learning S48600, S4TM2; SAP-Hilfe S/4HANA 2025; U20 Mandant 510).

## Karte
Frage: Ein Kunde will zwei Wochen vorher den Lkw-Bedarf sehen. Welche Integrationsart passt, und warum?
Antwort: Auftragsbasiert: TM plant auf Basis der Kundenaufträge und gibt so früh eine Prognose des Transport- und Ressourcenbedarfs.
Quelle: P023 (S4TM2 U3 L1, Hilfe)

## Karte
Frage: Wo ordnet man der Auftragsart den Steuerschlüssel zu, und wovon hängt die Zuordnung ab?
Antwort: In "Activate Integration of Sales Documents", je Verkaufsbereich und Versandbedingung, zusammen mit einem logistischen Integrationsprofil.
Quelle: P022 (S48600 U5 L1, S4TM2 U3 L1)

## Karte
Frage: Welcher Hintergrundjob legt nachts Lieferungen aus TM an, und welche Freight Units greift er?
Antwort: /SCMTMS/DLV_BATCH mit Selektions- und Lieferprofil; nur Freight Units ohne bisherigen Vorschlag.
Quelle: P029 (S4TM2 U3 L4)

## Karte
Frage: Eine Freight Unit ist zu groß für jeden Lkw. Was stellt man in der FUB-Regel ein?
Antwort: Kritische Menge und Split-Menge als Obergrenze je FU, dazu "Item Split Allowed".
Quelle: P025 (S4TM2 U3 L2)

## Karte
Frage: Welche Strategie fasst nur verträgliche Positionen eines Auftrags zu Freight Units zusammen?
Antwort: "Consolidate per Request (Compatible Parts)", zusammen mit Inkompatibilitäten in der FUB-Regel.
Quelle: P025 (S4TM2 U3 L2)

## Karte
Frage: Was macht TM, wenn nach der FU-Bildung Produkte aus getrennten Freight Units in eine HU gepackt werden?
Antwort: TM führt die Freight Units zusammen.
Quelle: P027 (S4TM2 U3 L5)

## Karte
Frage: Wie bekommt die Disposition schon bei Auftragsannahme eine grobe Paketanzahl?
Antwort: UPB-Profil in der FUB-Regel mit grober Schätzung; die Zahl steht in den Kopfdaten der Freight Unit.
Quelle: P028 (S4TM2 U3 L6)

## Karte
Frage: Was hat Vorrang, wenn LE schon per UPB gepackt hat und in der FUB-Regel UPB konfiguriert ist?
Antwort: Die Packinformation aus LE; UPB wird nicht ausgelöst (ab 2025 FPS01, lieferbasierter Outbound).
Quelle: P027 (S4TM2 U3 L5, Hilfe "Transfer of Packing Information from LE to TM")

## Karte
Frage: Wie verhindert man, dass die Tour nach der Lieferanlage in TM geändert wird?
Antwort: Im Lieferprofil das Planungsergebnis fixieren.
Quelle: P029 (S4TM2 U3 L4)

## Karte
Frage: Welche Bedingung lässt kleine Mengenänderungen im Change Controller unberücksichtigt?
Antwort: Die Mengentoleranz-Bedingung /SCMTMS/CC_QUAN_TOL an der Belegart.
Quelle: P030 (S4TM2 U3 L7, Hilfe)

## Karte
Frage: Was steuert, welche Stufen bei einem Incoterm mit Ortsangabe entstehen?
Antwort: Das Feld "Incoterm Location Stage Building" im logistischen Integrationsprofil.
Quelle: P022 (Hilfe Logistics Integration Profile)

## Karte
Frage: Welche Belege braucht ein Containerexport über See mit Lkw-Vor- und Nachlauf und Zollabfertigung?
Antwort: Ocean Freight Booking (Hauptlauf), zwei Road Freight Orders (Vor- und Nachlauf), Container Unit, Service Order für den Zoll.
Quelle: P031 (S48600 U6 L1, Hilfe)
