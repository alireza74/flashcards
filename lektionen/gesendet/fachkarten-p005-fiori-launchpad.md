---
bereich: SAP TM > Prozess
lektion: P005 Fiori Launchpad und TM-Rollen
nummer: P005
stufe: 1
quellen: SAP Learning S48600 U1 L2 "Accessing Transportation Management Using SAP Fiori Apps"; U20 Mandant 510 (Rollen AGR_TEXTS)
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie das SAP Fiori Launchpad aufgebaut ist (Kataloge, Gruppen, Spaces, Pages), wie Apps über Rollen zum Benutzer kommen und welche Business-Rollen es für TM gibt.

# Das Fiori Launchpad

Das **SAP Fiori Launchpad** ist die Hülle (Shell), in der Fiori-Apps laufen. Es bietet Navigation, Personalisierung, Hilfe und App-Konfiguration und ist der Einstieg auf Desktop und Mobilgerät. Nach der Anmeldung sieht der Benutzer die Startseite mit **Kacheln** (Tiles) und **Links**; jede Kachel startet eine App.

# Kataloge, Rollen, Gruppen

```diagram
Technischer Katalog : Apps je Lösungsbereich
> referenziert von
Business-Katalog : Apps je Aufgabe des Benutzers
> referenziert von
Gruppe | Space und Page : Anordnung auf der Startseite
> zugeordnet über
Business-Rolle : dem Benutzer zugewiesen
```

- **Katalog**: eine Menge Kacheln für eine Rolle. **Technische Kataloge** fassen Apps je Lösungsbereich zusammen, **Business-Kataloge** verweisen auf diese Apps je Aufgabe des Benutzers.
- **Business-Rolle**: bekommt Kataloge (und Gruppen bzw. Spaces) zugeordnet und wird dem Benutzer zugewiesen. Der Benutzer sieht nur, was in seinen Katalogen steckt.
- **Gruppe**: legt fest, welche Apps zuerst auf der Startseite stehen, in welcher Reihenfolge und ob als Kachel oder Link. Der Benutzer kann Apps zu Gruppen hinzufügen oder entfernen.

# Spaces und Pages

Statt mit Gruppen kann das Launchpad mit **Spaces und Pages** aufgebaut sein. Der Benutzer kann im Menü der Benutzeraktionen zwischen beiden Layouts wechseln.

| Begriff | Bedeutung |
|---|---|
| Space | Einstieg für eine Business-Rolle; erscheint in der Navigation oben; besteht aus einer oder mehreren Pages |
| Page | Teil eines Space, ein in sich geschlossener Arbeitsbereich; besteht aus Sections |
| Section | gliedert eine Page inhaltlich; enthält die Kacheln; Titel optional |

# Fiori Apps Reference Library

In der **SAP Fiori Apps Reference Library** (sap.com/fiori-apps-library) findet man alle Apps mit den technischen Daten für Installation und Konfiguration. Filter sind zum Beispiel Anwendungstyp und Produktversion.

:::pitfall
In der Library zuerst **Produkt und Release** oben auf der Seite wählen. Dieselbe App kann je Produkt und Release anders umgesetzt sein - Kopfdaten, Funktionen und Implementierungsinfos ändern sich mit der Auswahl.
:::

# TM-Rollen in U20

In U20 (Mandant 510) gibt es unter anderem diese SAP-Business-Rollen für TM:

| Rolle | Text in U20 |
|---|---|
| `SAP_BR_TRANSPORTATION_PLANNER` | Transportplaner |
| `SAP_BR_TRANSPORTATION_MANAGER` | Transportmanager |
| `SAP_BR_FRGHT_CTRC_SPECIALIST` | Vertragssachbearbeiter - Frachtmanagement |
| `SAP_BR_FRGHT_SETTLEMENT_CLERK` | Sachbearbeiter Abrechnung - Frachtmanagement |
| `SAP_BR_EM_TRANSP_MANAGER` | Transportation Event Manager |

Welche Apps genau in welcher Rolle stecken, steht in der Fiori Apps Reference Library je Release - und im System in der Rollenpflege `PFCG`.

# Im System

In U20 (Mandant 510):

- `PFCG`: Rolle `SAP_BR_TRANSPORTATION_PLANNER` anzeigen, Registerkarte **Menü**: Welche Kataloge und Spaces sind zugeordnet?
- Im Fiori Launchpad über die Benutzeraktionen (Profilbild oben rechts) die Einstellungen öffnen und nachsehen, ob Gruppen oder Spaces/Pages aktiv sind.

# Quiz

:::quiz
Frage: Was ist ein **Business-Katalog**?
- [ ] die Startseite des Launchpads
- [x] eine Sammlung von Apps je Aufgabe des Benutzers, die über Business-Rollen zugewiesen wird
- [ ] ein Fiori-Thema für Farben
:::

:::quiz
Frage: Woraus besteht eine **Page** im Fiori Launchpad?
- [ ] aus Spaces
- [x] aus Sections, die die Kacheln enthalten
- [ ] aus technischen Katalogen
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Unsere Disponenten sollen beim Anmelden sofort ihre Planungs-Apps sehen, die Abrechnung aber nicht. Wie stellt man das im Fiori Launchpad ein?"
:::

:::solution Musterantwort
1. **Über Rollen:** Die Disponenten bekommen die Business-Rolle für die Transportplanung (z. B. auf Basis von `SAP_BR_TRANSPORTATION_PLANNER`), die Abrechner eine eigene (z. B. `SAP_BR_FRGHT_SETTLEMENT_CLERK`).
2. **Kataloge steuern, was erlaubt ist:** In der Rolle stecken die Business-Kataloge. Apps aus der Abrechnung sind nicht im Katalog der Disponenten - sie sehen sie gar nicht.
3. **Gruppen bzw. Spaces und Pages steuern, was vorne steht:** Damit liegen die Planungs-Apps direkt auf der Startseite, geordnet nach Arbeitsbereichen.
4. **Welche Apps es gibt:** in der Fiori Apps Reference Library, mit dem richtigen Produkt und Release ausgewählt.
:::

# Quellen

- [SAP Learning S48600 U1 L2: Accessing Transportation Management Using SAP Fiori Apps](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/accessing-transportation-management-using-sap-fiori-apps_c879ffbb-996f-4434-ac1c-81a252a88bd7)
- U20 Mandant 510, gesehen am 03.12.2026: Rollentexte in Tabelle `AGR_TEXTS`.

## Karte
Frage: Was ist das **SAP Fiori Launchpad**?
Antwort: Die Hülle (Shell), in der Fiori-Apps laufen - mit Navigation, Personalisierung, Hilfe und App-Konfiguration; der Einstieg zu den Apps auf Desktop und Mobilgerät.
Quelle: SAP Learning S48600 U1 L2

## Karte
Frage: Was ist der Unterschied zwischen einem **technischen Katalog** und einem **Business-Katalog**?
Antwort:
- technischer Katalog: definiert Apps je Lösungsbereich
- Business-Katalog: verweist auf diese Apps je Aufgabe des Benutzers
Quelle: SAP Learning S48600 U1 L2

## Karte
Frage: Wie kommen Fiori-Apps zum Benutzer?
Antwort: Über **Business-Rollen**, denen Business-Kataloge und Gruppen bzw. Spaces zugeordnet sind.
Quelle: SAP Learning S48600 U1 L2

## Karte
Frage: Was legt eine **Gruppe** im Fiori Launchpad fest?
Antwort: Welche Apps zuerst auf der Startseite stehen, in welcher Reihenfolge und ob als Kachel oder Link.
Erklärung: Benutzer können Apps zu vordefinierten oder eigenen Gruppen hinzufügen oder daraus entfernen.
Quelle: SAP Learning S48600 U1 L2

## Karte
Frage: Was sind **Space**, **Page** und **Section** im Fiori Launchpad?
Antwort:
- Space: Einstieg für eine Business-Rolle, oben in der Navigation, mit einer oder mehreren Pages
- Page: abgeschlossener Arbeitsbereich in einem Space, aus Sections
- Section: gliedert die Page, enthält die Kacheln
Quelle: SAP Learning S48600 U1 L2

## Karte
Frage: Was muss man in der **Fiori Apps Reference Library** zuerst auswählen, bevor man die Details einer App liest?
Antwort: **Produkt und Release** - die Umsetzung einer App kann sich je Produkt und Release unterscheiden.
Quelle: SAP Learning S48600 U1 L2

## Karte
Frage: Wie heißen die SAP-Business-Rollen für **Transportplaner** und **Transportmanager**?
Antwort:
- `SAP_BR_TRANSPORTATION_PLANNER`
- `SAP_BR_TRANSPORTATION_MANAGER`
Quelle: U20 Mandant 510, Tabelle `AGR_TEXTS`

## Karte
Frage: Welche SAP-Business-Rollen gibt es in U20 für **Frachtverträge** und **Frachtabrechnung**?
Antwort:
- `SAP_BR_FRGHT_CTRC_SPECIALIST`: Vertragssachbearbeiter - Frachtmanagement
- `SAP_BR_FRGHT_SETTLEMENT_CLERK`: Sachbearbeiter Abrechnung - Frachtmanagement
Quelle: U20 Mandant 510, Tabelle `AGR_TEXTS`
