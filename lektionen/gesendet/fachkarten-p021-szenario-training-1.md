---
bereich: SAP TM > Prozess
lektion: P021 Szenario-Training 1: Stammdaten
nummer: P021
stufe: 1
quellen: Lektionen P001-P020 (Musterantworten und Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Nach diesem Training kannst du Kundenfragen zu Lizenz, Organisation, Partnern, Material, Transportnetz und Ressourcen beantworten, bei denen mehrere Stammdatenthemen zusammenspielen. Genau so fragt die Szenario-Prüfung.

# So arbeitest du

Lies jede Kundenfrage und antworte zuerst selbst, laut oder schriftlich, in 3-5 Punkten. Erst dann die Musterantwort öffnen. Jeder Punkt der Musterantwort nennt in Klammern die Lektion, aus der er stammt. Wo du danebenlagst, diese Lektion wiederholen.

Faustregel für jede Antwort: **Was ist das Ziel? Welche Stammdaten? Wie hängen sie zusammen? Wo ist die Grenze?**

# Szenario 1: Neuer Kunde mit Kühlware

:::exam Kundenfrage
"Wir gewinnen einen Großkunden, der bei uns auch Leistungen einkauft. Wir liefern ihm Kühlware und einige Gefahrgutprodukte. Was müssen wir an Stammdaten anlegen, damit TM seine Aufträge planen kann?"
:::

:::solution Musterantwort
1. **Ein Geschäftspartner** mit Kundenrollen `FLCU01`/`FLCU00` und Lieferantenrollen `FLVN01`/`FLVN00`; keine getrennten Stammsätze (P009).
2. **Lokation:** muss nicht von Hand angelegt werden; sie entsteht automatisch, sobald ein TM-relevanter Beleg sie braucht, oder per Report `/SAPAPO/CREATE_LOCATION` bzw. BAdI `/SAPAPO/LOC_CREATE` (P012).
3. **Koordinaten prüfen:** Der Standard-Geokodierer liefert nur Land/Region; für genaue Distanzen eine Geokodierungs-Software für volle Adressen anbinden (P012).
4. **Material:** Transportgruppe für Kühlware in der Vertriebssicht, Gewichte, Volumen und Mengeneinheiten pflegen; Gefahrgut durch Experten klassifizieren lassen, PS&S oder Product Compliance - nur eine Lösung aktiv (P008).
5. **Netz:** Kunde fällt in eine vorhandene Transportzone; dann gelten die Lanes zur Zone auch für ihn (P013).
:::

# Szenario 2: Neuer Spediteur für den Süden

:::exam Kundenfrage
"Ab nächstem Monat fährt ein zweiter Spediteur alle Kunden in Süddeutschland ab unserem Werk Hamburg. Leergut nimmt er zurück. Die Disponenten sollen ihn nicht jedes Mal als Rechnungssteller eintippen müssen. Was ist zu tun?"
:::

:::solution Musterantwort
1. **Frachtführer als BP** mit Rolle `CRM010` plus Lieferantenrollen (P010).
2. **Zone** für Süddeutschland, z. B. eine Regionenzone mit den südlichen Bundesländern (P013).
3. **Lane** Werk Hamburg - Zone Süd mit Transportmittel; Spediteur an das Transportmittel der Lane hängen, mit Priorität, sonst keine automatische Frachtführerauswahl (P014).
4. **Leergut:** eine zweite Lane Zone Süd - Werk, weil Lanes nur in eine Richtung gelten (P011, P014).
5. **Rechnungssteller:** Partnerfindungsprofil an der Frachtauftragsart, Partnerfunktion Rechnungssteller mit Quelltyp Partnerfunktion, Quelle = Frachtführer (P010).
6. **Prüfen:** mit dem Path Finder, ob je Abschnitt eine gültige Verbindung existiert (P011).
:::

# Szenario 3: Export findet keinen Weg

:::exam Kundenfrage
"Wir haben für unsere Exporte nach Kapstadt alles gepflegt: Lkw zum Hafen Hamburg, dann jeden Montag mit der Reederei. Trotzdem plant TM keine Sendung. Wo suchen wir?"
:::

:::solution Musterantwort
1. **Lokationen:** Gibt es Werk, Hafen Hamburg, Kapstadt? Ist Hamburg als **Umschlaglokation** zugeordnet (P011)?
2. **Standardroute:** Weg Werk - Kapstadt mit Hamburg als Umschlaglokation, je Stufe Verkehrsart und ggf. Fahrplan (P015).
3. **Seestrecke:** Ocean Carrier Schedule mit Abfahrtsregel "jeden Montag"; TM erzeugt die Abfahrten unter Beachtung von Transitdauer und Cut-off (P015).
4. **Lkw-Strecke:** Transportation Lane Werk - Hamburg mit passendem Transportmittel (P011, P014).
5. **Path Finder** (`/SCMTMS/WD82V` oder `/SCMTMS/FIND_TN_PATH`). Findet er einen Weg, die Planung aber nicht: Inkompatibilitäten und Gültigkeitszeiträume prüfen; die berücksichtigt der Path Finder nicht (P011).
:::

# Szenario 4: Eigener Fuhrpark mit Kühlware

:::exam Kundenfrage
"Wir fahren selbst mit Zugmaschinen und je zwei Anhängern ab einem Lager, das nur von 6 bis 22 Uhr lädt. Kühlware darf nie mit Normalware in einen Lkw, außer der Disponent entscheidet es im Notfall bewusst. Und die Planung soll je Werk die richtige Frachteinheiten-Bildungsregel ziehen. Was richten wir ein?"
:::

:::solution Musterantwort
1. **Fahrzeuge:** Zugmaschine als aktive, Anhänger als passive Fahrzeugressource; dazu eine MTr-Kombination Lkw mit zwei Anhängern (P017).
2. **Kapazität:** Dimension und Mengeneinheit so pflegen, wie die FUB-Regel rechnet, sonst nutzt die Planung die Kapazität nicht (P016, P017).
3. **Ladezeiten:** Kalenderressource mit Schichten, der Lokation als Betriebszeit zugeordnet (P016).
4. **Kühlware trennen:** Inkompatibilität Frachteinheit - Frachteinheit mit einer Bedingung, die die Temperaturklasse liefert, Kennzeichen "Nur identische Werte"; automatische Planung "darf nicht verletzt werden", manuelle Planung "Warnung"; Einstellung dem Planungsprofil zuordnen (P019).
5. **Material:** Kühlware über eine eigene Transportgruppe unterscheidbar machen (P008).
6. **FUB-Regel je Werk:** keine Konditionstechnik, sondern eine Bedingung auf BRFplus-Basis (`/SCMTMS/FUBR`) mit Entscheidungstabelle; spezielle Zeilen vor allgemeine (P018).
:::

# Szenario 5: Klein anfangen, sauber schulen

:::exam Kundenfrage
"Wir sind ein Logistikdienstleister mit einer Niederlassung, die verkauft, einkauft und plant. Wir wollen mit TM klein anfangen, wie bisher mit LE-TRA, und unsere Disponenten vor dem Start schulen. Sie sollen nur ihre Planungs-Apps sehen. Was raten Sie?"
:::

:::solution Musterantwort
1. **Lizenz:** Basic Shipping entspricht LE-TRA und ist in S/4HANA Enterprise Management enthalten; Advanced TM braucht Enhanced LOB Functions. `/SCMTMS/AUDIT` zeigt, ob Advanced-Funktionen genutzt werden (P001, P002).
2. **Integration:** lieferbasiert geht mit Basic Shipping; auftragsbasiert braucht Advanced TM (P004).
3. **Organisation:** ein **Speditionshaus** übernimmt Verkauf, Einkauf und Planung/Ausführung zugleich (P007).
4. **Apps:** Business-Rolle für die Transportplanung; Kataloge steuern, was erlaubt ist, Spaces/Pages, was vorne steht (P005).
5. **Schulung:** Szenariovorlage im Scenario Builder; jeder Disponent erzeugt seine eigene Kopie mit persönlichem Präfix; nur im Test- oder Schulungssystem (P020).
:::

# Quiz

:::quiz
Frage: Der Path Finder findet einen Weg, die Planung aber nicht. Was prüfst du zuerst?
- [ ] die Geokodierung
- [x] Inkompatibilitäten und Gültigkeitszeiträume
- [ ] die Lizenz
:::

:::quiz
Frage: Ein Kunde will Leergut zurücktransportieren. Was fehlt, wenn nur die Lane Werk - Zone existiert?
- [ ] ein zweiter Frachtführer
- [ ] eine Trade Lane
- [x] eine Lane Zone - Werk, denn Lanes gelten nur in eine Richtung
:::

# Quellen

Alle Aussagen stammen aus den Musterantworten und Karten dieser Lektionen und deren Quellen:

- P001, P002: SAP-Hilfe "Transportation Management", "Report for Basic TM Usage vs. Advanced TM Usage".
- P004: SAP-Hilfe "Integration with Transportation Management"; S4TM2 U1 L1.
- P005: S48600 U1 L2. P007: S48600 U2 L1-L2. P008: S48600 U2 L3.
- P009, P010: S48600 U2 L4, S4TM2 U2 L1.
- P011: S48600 U3 L1, S4TM2 U2 L2. P012: S48600 U3 L2. P013: S48600 U3 L3. P014: S48600 U3 L4. P015: S48600 U3 L5, S4TM2 U2 L4.
- P016: S48600 U4 L1, S4TM2 U2 L3. P017: S4TM2 U2 L3.
- P018, P019: S48600 U4 L2, S4TM2 U3 L3. P020: S48600 U4 L3, SAP-Hilfe "Scenario Builder".
- U20 Mandant 510 wie in den jeweiligen Lektionen angegeben.

## Karte
Frage: Ein Kunde kauft bei uns auch Leistungen ein. Wie viele Stammsätze, welche Rollen?
Antwort: Ein Geschäftspartner mit Kundenrollen `FLCU01`/`FLCU00` und Lieferantenrollen `FLVN01`/`FLVN00`.
Quelle: P009 (S48600 U2 L4, S4TM2 U2 L1)

## Karte
Frage: Welche drei Wege gibt es, Lokationen für neue Geschäftspartner zu bekommen?
Antwort: Automatisch beim ersten TM-relevanten Beleg, Report `/SAPAPO/CREATE_LOCATION`, BAdI `/SAPAPO/LOC_CREATE` beim Sichern des Partners.
Quelle: P012 (S48600 U3 L2)

## Karte
Frage: Ein neuer Spediteur fährt nur Süddeutschland ab dem Werk. Welche drei Netz-Stammdaten richtet man ein?
Antwort: Zone Süddeutschland, Lane Werk - Zone mit Transportmittel und dem Spediteur daran, Rück-Lane Zone - Werk für Leergut.
Quelle: P013 (S48600 U3 L3); P014 (S48600 U3 L4)

## Karte
Frage: Was passiert ohne Zuordnung des Frachtführers zum Transportmittel der Lane?
Antwort: Keine automatische Frachtführerauswahl.
Quelle: P014 (S48600 U3 L4)

## Karte
Frage: Wie vermeidet man, dass Disponenten den Rechnungssteller im Frachtauftrag eintippen?
Antwort: Partnerfindungsprofil an der Frachtauftragsart; Rechnungssteller mit Quelltyp Partnerfunktion, Quelle = Frachtführer.
Quelle: P010 (S4TM2 U2 L1)

## Karte
Frage: Welche zwei Dinge berücksichtigt der Path Finder nicht?
Antwort: Inkompatibilitäten und Gültigkeitszeiträume.
Quelle: P011 (S48600 U3 L1, S4TM2 U2 L2)

## Karte
Frage: Export per Lkw zum Hafen, dann Schiff jeden Montag: Welche Stammdaten?
Antwort: Standardroute mit Hafen als Umschlaglokation, Ocean Carrier Schedule mit Abfahrtsregel "jeden Montag", Lane Werk - Hafen.
Quelle: P015 (S48600 U3 L5, S4TM2 U2 L4); P011 (S48600 U3 L1)

## Karte
Frage: Zugmaschine mit zwei Anhängern: Welche Ressourcen und welche Kombination?
Antwort: Zugmaschine aktive, Anhänger passive Fahrzeugressource; MTr-Kombination Lkw plus zwei Anhänger.
Quelle: P017 (S4TM2 U2 L3)

## Karte
Frage: Warum nutzt die Planung die Kapazität eines Fahrzeugs manchmal nicht?
Antwort: Dimension und Mengeneinheit passen nicht zu dem, was die Frachteinheiten-Bildungsregel rechnet.
Quelle: P016 (S48600 U4 L1, S4TM2 U2 L3); P017 (S4TM2 U2 L3)

## Karte
Frage: Kühlware nie mit Normalware, außer der Disponent entscheidet bewusst: Welche Reaktionen stellt man ein?
Antwort: Automatische Planung "darf nicht verletzt werden", manuelle Planung "Warnung bei Verletzung".
Quelle: P019 (S48600 U4 L2, S4TM2 U3 L3)

## Karte
Frage: Ein SD-Berater fragt nach Konditionstabellen für die FUB-Regel-Ermittlung. Was antwortest du?
Antwort: TM nutzt Bedingungen auf BRFplus-Basis (Bedingungsart `/SCMTMS/FUBR`, Entscheidungstabelle, erste passende Zeile von oben).
Quelle: P018 (S48600 U4 L2, S4TM2 U3 L3)

## Karte
Frage: Klein anfangen wie mit LE-TRA: welcher Umfang, welche Integration, welche Organisationseinheit für eine Niederlassung, die alles macht?
Antwort: Basic Shipping, lieferbasierte Integration, Speditionshaus.
Quelle: P002 (SAP-Hilfe); P004 (SAP-Hilfe, S4TM2 U1 L1); P007 (S48600 U2 L1-L2)
