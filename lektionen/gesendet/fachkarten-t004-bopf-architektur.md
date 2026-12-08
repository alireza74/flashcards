---
bereich: SAP TM > Technik
lektion: T004 BOPF-Architektur
nummer: T004
stufe: 1
quellen: SAP TM 9.x Enhancement Guide (2017) Kap. 3.1, 3.1.1; U20 Mandant 510 (Tabelle /BOBF/OBM_OBJ)
---

# Lernziel

Nach dieser Lektion kannst du erklären, wie BOPF aufgebaut ist, warum man ein BO nur über den Service Manager anspricht und welche vier Bausteine die Logik eines BOs bilden.

# Zwei Teile: Anwendung und Modell

Der Enhancement Guide teilt die BOPF-Architektur in zwei Teile:

- **Business Application**: der Code der Anwendung - Oberfläche, Reports, andere BOs. Sie greift auf das BO zu.
- **BOPF Model**: das Modell des BOs mit seinen Knoten, Aktionen, Determinationen, Validierungen und Queries, plus die Klassen, die sie umsetzen.

```diagram
Business Application : Oberfläche, Report, anderes BO
> nur über
Service Manager : einzige Schnittstelle zum BO
> ruft
Aktionen | Determinationen | Validierungen | Queries
> lesen und schreiben über
Puffer : Daten im Speicher
> beim Sichern
Datenbank : z. B. /SCMTMS/D_TORROT
```

:::important
Jeder Zugriff auf ein BO läuft über den **Service Manager**. Die Anwendung ruft nie direkt eine Determination oder eine Datenbanktabelle auf.
:::

# Die Trennungen im Modell

Der Guide nennt zwei Trennungen, die BOPF fest vorgibt:

| Trennung | Bedeutung |
|---|---|
| ändernde und prüfende Logik | Determinationen und Aktionen ändern Daten; Validierungen prüfen nur |
| Puffer und Persistenz | Daten liegen zuerst im Puffer; erst beim Sichern gehen sie in die Datenbank |

Die Puffer- und Datenzugriffsklassen sind **austauschbar**. Darum hat in U20 z. B. der Knoten `ROOT` von `/SCMTMS/TOR` die Standard-Pufferklasse `/BOBF/CL_BUF_SIMPLE`, der Knoten `ITEM_TR` aber eine TM-eigene (`/SCMTMS/CL_BUF_SIMPLE_TORITEM`).

# Die vier Bausteine der Logik

| Baustein | Wer löst aus | Was passiert |
|---|---|---|
| **Aktion** | von außen (Benutzer, Programm) | eine fachliche Operation, z. B. Stornieren |
| **Determination** | das Framework, zu festen Zeitpunkten | Werte ableiten oder setzen |
| **Validierung** | das Framework | prüfen, ob Daten konsistent sind oder eine Aktion erlaubt ist |
| **Query** | von außen | Instanzen nach Kriterien suchen; Ergebnis sind Schlüssel |

Die Details zu jedem Baustein kommen in T006.

:::pitfall
Eine **Determination** ruft man nicht selbst auf. Sie läuft automatisch, wenn ihr Auslöser eintritt, zum Beispiel nach einer Änderung an einem Knoten.
:::

# Im System

In U20 (Mandant 510):

- `BOBX`: `/SCMTMS/TOR` öffnen und unter dem Knoten `ROOT` nacheinander Aktionen, Determinationen, Validierungen und Queries aufklappen.
- Beim Knoten `ROOT` und beim Knoten `ITEM_TR` die Pufferklasse vergleichen.

# Quiz

:::quiz
Frage: Über welche Schnittstelle greift eine Anwendung auf ein BOPF-BO zu?
- [ ] direkt auf die Datenbanktabelle
- [x] über den Service Manager
- [ ] über die Determinationsklasse
:::

:::quiz
Frage: Welcher Baustein wird **von außen** ausgelöst und führt eine fachliche Operation aus?
- [x] Aktion
- [ ] Determination
- [ ] Validierung
:::

:::quiz
Frage: Welcher Baustein darf Daten **nicht** ändern?
- [ ] Aktion
- [ ] Determination
- [x] Validierung
:::

# Quellen

- SAP TM 9.x Enhancement Guide (2017), Kap. 3.1 "Business Objects" und Kap. 3.1.1 "Architecture Overview".
- U20 Mandant 510, gesehen am 03.12.2026: Pufferklassen der Knoten `ROOT` und `ITEM_TR` von `/SCMTMS/TOR` (`/BOBF/OBM_NODE`).

## Karte
Frage: In welche zwei Teile gliedert der Enhancement Guide die BOPF-Architektur?
Antwort:
- Business Application: der Code, der das BO nutzt (Oberfläche, Reports, andere BOs)
- BOPF Model: Knoten und Logik des BOs mit ihren Implementierungsklassen
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.1

## Karte
Frage: Was ist der **Service Manager** in BOPF?
Antwort: Die einzige Schnittstelle, über die eine Anwendung auf ein BO zugreift - lesen, ändern, Aktionen, Queries.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.1

## Karte
Frage: Welche zwei Trennungen gibt BOPF fest vor?
Antwort:
- ändernde Logik (Aktionen, Determinationen) und prüfende Logik (Validierungen)
- Puffer und Persistenz (Datenbank)
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.1

## Karte
Frage: Welche vier Bausteine bilden die Logik eines BOPF-BOs?
Antwort: Aktionen, Determinationen, Validierungen, Queries.
Quelle: TM 9.x Enhancement Guide, Kap. 3.1

## Karte
Frage: Was ist der Unterschied zwischen **Aktion** und **Determination**?
Antwort:
- Aktion: wird von außen ausgelöst, z. B. vom Benutzer
- Determination: wird vom Framework automatisch zu festen Zeitpunkten ausgeführt
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.2

## Karte
Frage: Was liefert eine **Query** in BOPF zurück?
Antwort: Die Schlüssel der gefundenen Instanzen (nicht die Daten selbst).
Quelle: TM 9.x Enhancement Guide, Kap. 3.1.2

## Karte
Frage: Woran sieht man in U20, dass Pufferklassen austauschbar sind?
Antwort: `/SCMTMS/TOR`: Knoten `ROOT` nutzt `/BOBF/CL_BUF_SIMPLE`, Knoten `ITEM_TR` die TM-eigene Klasse `/SCMTMS/CL_BUF_SIMPLE_TORITEM`.
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`
