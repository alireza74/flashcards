---
bereich: SAP TM > Prozess
lektion: P077 Abrechnung und MM-Integration
nummer: P077
stufe: 3
quellen: SAP Learning S4TM3 U4 L2 "Mapping Freight Settlement to Materials Management"
datum: 2026-12-11
---

# Lernziel

Nach dieser Lektion kannst du beschreiben, wie ein FSD nach MM gebucht wird, welche Aktionen und Status es dabei gibt, wo du Fehler findest und welche Customizing-Schritte TM und MM brauchen.

# Buchen nach MM

Beim Buchen entstehen in MM die Rückstellungen, eine **PO** und je PO-Position ein **SES**. Die Charges-Abschnitte des FSD werden zu PO-Positionen. Bei stufenbasierter Kostenberechnung hat die PO so viele Positionen wie die FO Stages - und damit mehrere SES. PO und SES siehst du in `ME23N` oder im TM-Belegfluss. Sachkonto und CO-Zuordnung je Kostenposition ermittelt das System automatisch.

Im Embedded-System bucht TM das FSD per **bgRFC**.

## Aktionen am FSD

| Aktion | Wirkung |
|---|---|
| Save and Post | PO und SES anlegen, Rückstellungen buchen |
| Cancel Document | Rückstellungen, SES und PO stornieren |
| Reverse Document | Retouren-SES zur PO anlegen (Carrier muss ERS-fähig sein) |
| Cancel PO | PO stornieren, wenn die SES-Anlage fehlschlug; danach neu buchen |
| Reprocess failed Document | Buchung nach einem Fehler fortsetzen |

## Status bei der Direktbuchung

```diagram
Save and Post : bgRFC-Unit angelegt
> sofort
Lifecycle: Posting Started | Confirmation: Not Confirmed
> Unit ausgeführt, Refresh
Lifecycle: Accruals Posted | Confirmation: Confirmed
```

Im Batch buchen `/SCMTMS/SFIR_CREATE_BATCH` (Option "Post Immediately") und `/SCMTMS/SFIR_TRANSFER_BATCH` (bestehende FSDs buchen, Fehlgeschlagene neu verarbeiten) synchron.

## Fehler finden

- Reiter **Application Log** im FSD. Fehlendes MM-Customizing (z. B. Sachkonto) meldet TM nicht vorab, nur hier. Der Langtext beschreibt die Lösung.
- Nach der Korrektur: **Cancel PO** (nur UI oder Arbeitsvorrat, danach neu buchen) oder **Reprocess failed documents** (nur Batch-Report `/SCMTMS/SFIR_TRANSFER_BATCH`).
- Keine Bestätigung nach mehr als 2 Minuten: bgRFC-Monitor `SBGRFCMON`. "Unit Blocked/Locked" = läuft noch, "Unit has errors" = Laufzeitfehler.
- Side-by-Side über PI oder Webservices: `SXMB_MONI`.

## Späte Änderungen

Ändert sich die FO nach der Abrechnung, greift das **automatische Change Management**. Welcher Weg genommen wird, hängt ab von der Einstellung **Change Process FSD** im Settlement Profile und vom Lifecycle Status des FSD. Wird die FO **Over Invoiced**, wendet das System automatisch **Reverse and Repost** an. Ausgeführt wird das im Batch (`/SCMTMS/SFIR_CREATE_BATCH`) oder manuell am Beleg.

In U20 (Mandant 510) liegt das Settlement Profile in Tabelle `/SCMTMS/C_FCP`. Das Feld `ERP_UPD_STRATEGY` (Change Process for Freight Settlement Documents) hat zwei Werte: **02 Create New FSD for Delta Amount** und **03 Reverse and Repost with New FSD**.

# Customizing in TM (5 Schritte)

1. **Settlement Profile** definieren (TM > Settlement > Define Settlement Profile): Profilkategorie (Freight, Forwarding, beide), Datenquelle, Split/Consolidation Strategy Profile, Collective Invoice, Stage Split, FSD Change Process.
2. Settlement Profile dem **Charges Profile** zuordnen (Basic Functions > Charge Calculation > Basic Settings > Define Charges Profiles); alternativ zur Laufzeit per BRF+-Condition `/SCMTMS/TCM_FCP_DET`.
3. **Nummernkreise** für FSDs.
4. **FSD-Arten** (Settlement > Freight Settlement > Define Freight Settlement Document Types): u. a. BP-Ermittlungsprofil, Nummernkreis, Kategorie (FSD oder Charge Correction Advice), Enable Cost Distribution, Output-Profil (Default `/SCMTMS/TOR_INV_PREP`).
5. FSD-Art den **FO-/FB-Arten** zuordnen und dort den Haken für Abrechnung setzen.

# Customizing für MM (5 Schritte)

1. **Einkaufsorganisation mappen**: `PPOME`, TM-Einkaufsorg, Reiter Org. Data, Feld **BSG Org. Unit** = MM-Einkaufsorg.
2. **FSD-Art -> Bestellart, Warengruppe, Werk, Einkäufergruppe** (Integration for Settlement Posting > Assign Purchasing Information for Posting).
3. **Charge Types -> MM-Leistungsstamm** (Activity Number, angelegt mit `AC01`) und **Kontierungstyp** (z. B. K = Kostenstelle).
4. **Automatische Sachkontenfindung** (MM > Configure Automatic Postings), u. a. WE/RE-Verrechnungskonto für die Rückstellungen.
5. **Benutzerparameter `TM_INVOICE_CLERK`** (in `SU01`/`SU3`), damit in `MIRO` der Reiter TM Ref. erscheint.

:::pitfall Side-by-Side mit SAP ERP
Bei TM -> SAP ERP side-by-side wird die Einkaufsorganisation nicht in `PPOME`, sondern im ERP-Customizing "Assign Organizational Units for Purchasing" zugeordnet; die Charge Types müssen vorher im ERP angelegt werden.
:::

:::quiz
Frage: Ein FSD steht nach dem Buchen auf Posting Started und Not Confirmed. Was bedeutet das?
- [ ] Die Buchung ist endgültig fehlgeschlagen.
- [x] Die bgRFC-Unit ist angelegt, aber noch nicht ausgeführt.
- [ ] Die Rechnung ist bereits geprüft.
Erklärung: Nach Ausführung und Refresh: Accruals Posted und Confirmed.
:::

:::quiz
Frage: Wie verarbeitest du ein FSD neu, dessen SES-Anlage wegen fehlendem MM-Customizing fehlschlug?
- [ ] Aktion Reprocess failed Document am FSD-Bildschirm
- [x] Report `/SCMTMS/SFIR_TRANSFER_BATCH`
- [ ] Transaktion `MIRO`
Erklärung: Reprocess failed documents geht nur über den Batch-Report; Cancel PO nur über UI oder Arbeitsvorrat.
:::

## Karte
Frage: Wie viele PO-Positionen und SES entstehen bei stufenbasierter Kostenberechnung, wenn ein FSD gebucht wird?
Antwort: So viele PO-Positionen wie die Freight Order Stages hat, je PO-Position ein SES.
Quelle: S4TM3 U4 L2

## Karte
Frage: Über welche Technik bucht TM ein FSD im Embedded-System nach MM?
Antwort: bgRFC (Background RFC)
Erklärung: Side-by-Side über PI oder Webservices, Monitor dann `SXMB_MONI`.
Quelle: S4TM3 U4 L2

## Karte
Frage: Was bewirken die FSD-Aktionen Save and Post, Cancel Document und Reverse Document?
Antwort:
- Save and Post: PO und SES anlegen, Rückstellungen buchen
- Cancel Document: Rückstellungen, SES und PO stornieren
- Reverse Document: Retouren-SES zur PO anlegen
Erklärung: Reverse Document setzt einen ERS-fähigen Carrier voraus.
Quelle: S4TM3 U4 L2

## Karte
Frage: Welche Status hat ein FSD sofort nach der Direktbuchung und welche nach Ausführung der bgRFC-Unit?
Antwort:
- sofort: Lifecycle Posting Started, Confirmation Not Confirmed
- danach: Lifecycle Accruals Posted, Confirmation Confirmed
Quelle: S4TM3 U4 L2

## Karte
Frage: Wo siehst du, warum die Buchung eines FSD fehlgeschlagen ist?
Antwort: Im Reiter Application Log des FSD; der Langtext der Fehlermeldung beschreibt die Lösung.
Erklärung: Fehlendes MM-Customizing (z. B. Sachkonto) wird nicht vorab gemeldet.
Quelle: S4TM3 U4 L2

## Karte
Frage: Mit welcher Transaktion überwachst du die bgRFC-Units der FSD-Buchung?
Antwort: `SBGRFCMON`
Erklärung: "Unit Blocked/Locked" = läuft noch, "Unit has errors" = Laufzeitfehler.
Quelle: S4TM3 U4 L2

## Karte
Frage: Wann wendet TM bei einer geänderten Freight Order automatisch Reverse and Repost an?
Antwort: Wenn der Fakturierungsstatus der FO auf Over Invoiced wechselt.
Erklärung: Allgemein entscheiden die Einstellung Change Process FSD im Settlement Profile und der Lifecycle Status des FSD.
Quelle: S4TM3 U4 L2

## Karte
Frage: Welche 5 Customizing-Schritte braucht die Frachtabrechnung in TM?
Antwort:
1. Settlement Profile definieren
2. Settlement Profile dem Charges Profile und der Org-Einheit zuordnen
3. Nummernkreise für FSDs
4. FSD-Arten definieren
5. FSD-Art den FO-/FB-Arten zuordnen
Quelle: S4TM3 U4 L2

## Karte
Frage: Was steuert man im Settlement Profile? (die wichtigsten 5)
Antwort:
- Profilkategorie (Freight, Forwarding, beide)
- Datenquelle
- Split/Consolidation Strategy Profile
- Collective Invoice und Stage Split
- FSD Change Process
Quelle: S4TM3 U4 L2

## Karte
Frage: Welche 5 Customizing-Schritte braucht die Integration der Frachtabrechnung mit MM?
Antwort:
1. Einkaufsorganisation mappen
2. FSD-Art auf Bestellart und Werk mappen
3. Charge Types auf MM-Leistungsstamm mappen
4. Automatische Sachkontenfindung
5. Benutzer für Rechnungsprüfung freischalten
Quelle: S4TM3 U4 L2

## Karte
Frage: Wo trägt man im Embedded-System die MM-Einkaufsorganisation zur TM-Einkaufsorganisation ein?
Antwort: In `PPOME`, Reiter Org. Data, Feld BSG Org. Unit.
Quelle: S4TM3 U4 L2

## Karte
Frage: Worauf werden TM Charge Types für die MM-Buchung gemappt?
Antwort: Auf einen MM-Leistungsstamm (Activity Number) und einen Kontierungstyp (z. B. K = Kostenstelle).
Erklärung: Der Leistungsstamm (`AC01`) hängt an einer Bewertungsklasse, über die die Sachkonten gefunden werden.
Quelle: S4TM3 U4 L2

## Karte
Frage: Wofür ist der Benutzerparameter `TM_INVOICE_CLERK`?
Antwort: Er steuert die Reiter in `MIRO`, `MIR7`, `MIR4` und `MR11`; damit erscheint z. B. in `MIRO` der Reiter TM Ref.
Erklärung: Pflege in `SU01` oder `SU3`, Reiter Parameter.
Quelle: S4TM3 U4 L2

## Karte
Frage: Welche 2 Werte kennt der Change Process für Freight Settlement Documents im Settlement Profile?
Antwort:
- 02 Create New FSD for Delta Amount
- 03 Reverse and Repost with New FSD
Erklärung: Feld `ERP_UPD_STRATEGY` in Tabelle `/SCMTMS/C_FCP`, Domäne `/SCMTMS/ERP_UPD_STRATEGY_4_FDI`.
Quelle: U20 Mandant 510 gesehen (Domänentexte EN)

## Karte
Frage: In welcher Tabelle liegen die Settlement Profiles?
Antwort: `/SCMTMS/C_FCP`
Erklärung: Felder u. a. PROFILE_CATEGORY, DATA_SRC, SPLT_CONSOL, COLLECTIVE_INV, STAGE_SPLIT, ERP_UPD_STRATEGY.
Quelle: U20 Mandant 510 gesehen
