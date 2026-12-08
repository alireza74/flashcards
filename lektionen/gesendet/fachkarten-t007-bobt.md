---
bereich: SAP TM > Technik
lektion: T007 BOBT: ein BO mit echten Daten testen
nummer: T007
stufe: 1
quellen: U20 Mandant 510 (Transaktionen BOBT, /BOBF/TEST_UI, Programm /BOBF/TEST_UI); SAP TM 9.x Enhancement Guide (2017) Kap. 3.1.2
---

# Lernziel

Nach dieser Lektion kannst du mit `BOBT` einen Frachtauftrag suchen, seine Knoten lesen und Assoziationen folgen - und weißt, wo die Gefahren liegen.

# Was ist BOBT?

`BOBT` startet in U20 das Programm `/BOBF/TEST_UI` ("Business Object Builder - Test"). Die gleiche Oberfläche erreicht man mit der Transaktion `/BOBF/TEST_UI`. Sie arbeitet über den Service Manager, also genau so wie die Anwendung.

Typischer Ablauf:

```diagram
BO wählen : z. B. /SCMTMS/TOR
> Instanzen holen
Query ausführen : z. B. ROOT_ELEMENTS mit Parametern
> Treffer im Instanzbaum
ROOT lesen : Felder ansehen
> Assoziation folgen
ITEM_TR | STOP : Kindknoten
> optional
Aktion ausführen : mit Parametern
```

# Was man in BOBT tun kann

| Funktion | Wozu |
|---|---|
| Query ausführen | Instanzen nach Kriterien finden, Parameter in einem Dialog |
| Knoten lesen | Daten einer Instanz ansehen |
| Assoziation folgen | zu Kindknoten oder anderen BOs springen, ggf. mit Parametern |
| Aktion ausführen | eine Aktion auslösen, Parameter in einem Dialog |
| Sichern | Änderungen in die Datenbank schreiben |
| Aufräumen | Puffer verwerfen, ohne zu sichern |

:::pitfall
`BOBT` arbeitet auf **echten Daten**. Wer eine Aktion wie `CANCEL` ausführt und **sichert**, storniert den Beleg wirklich. Zum Lernen nur lesen oder ohne Sichern aufräumen.
:::

:::important
Weil `BOBT` über den Service Manager geht, laufen dort auch alle Determinationen und Validierungen. Darum eignet es sich gut, um zu sehen, was ein BO bei einer Aktion tatsächlich tut.
:::

# Im System

In U20 (Mandant 510):

- `BOBT` starten, `/SCMTMS/TOR` wählen.
- Query `ROOT_ELEMENTS` am Knoten `ROOT` ausführen und `TOR_ID` = `6100001693` eingeben.
- Den gefundenen Frachtauftrag öffnen und der Assoziation `ITEM_TR` folgen. Erwartung: eine Position der Kategorie `AVR` (Fahrzeugressource).
- Nichts sichern.

# Quiz

:::quiz
Frage: Welches Programm startet `BOBT` in U20?
- [x] `/BOBF/TEST_UI`
- [ ] `/BOBF/CONF_UI`
- [ ] `/BOBF/CUST_UI`
:::

:::quiz
Frage: Laufen in `BOBT` die Determinationen und Validierungen eines BOs?
- [x] ja, weil BOBT über den Service Manager geht
- [ ] nein, BOBT liest direkt die Datenbank
- [ ] nur beim Sichern
:::

:::quiz
Frage: Was passiert, wenn man in `BOBT` eine Aktion ausführt und danach **aufräumt** statt zu sichern?
- [ ] die Änderung ist trotzdem gespeichert
- [x] die Änderung wird verworfen
- [ ] die Instanz wird gesperrt
:::

# Quellen

- U20 Mandant 510, gesehen am 03.12.2026: Transaktionen `BOBT` und `/BOBF/TEST_UI` (`TSTC`, `TSTCT`), Programm `/BOBF/TEST_UI` (Dialoge für Query-, Aktions- und Assoziationsparameter, Sichern, Aufräumen, Instanzbaum), Frachtauftrag `6100001693` (`/SCMTMS/D_TORROT`, `/SCMTMS/D_TORITE`).
- SAP TM 9.x Enhancement Guide (2017), Kap. 3.1.2 (Aktionen, Queries, Assoziationen mit Parametern).

## Karte
Frage: Wofür nutzt man `BOBT`?
Antwort: Um ein BOPF-BO mit echten Daten zu testen: Queries ausführen, Knoten lesen, Assoziationen folgen, Aktionen ausführen, sichern oder verwerfen.
Quelle: U20 Mandant 510, Programm `/BOBF/TEST_UI`

## Karte
Frage: Mit welchen Transaktionen startet man in U20 die BOPF-Testoberfläche?
Antwort: `BOBT` oder `/BOBF/TEST_UI` - beide starten das Programm `/BOBF/TEST_UI`.
Quelle: U20 Mandant 510, Tabelle `TSTC`

## Karte
Frage: Warum laufen in `BOBT` Determinationen und Validierungen mit?
Antwort: Weil `BOBT` das BO über den Service Manager anspricht, genau wie die Anwendung.
Quelle: U20 Mandant 510, Programm `/BOBF/TEST_UI`; TM 9.x Enhancement Guide, Kap. 3.1.1

## Karte
Frage: Wie findet man in `BOBT` einen bestimmten Frachtauftrag?
Antwort: `/SCMTMS/TOR` wählen und eine Query am `ROOT` ausführen, z. B. `ROOT_ELEMENTS` mit der `TOR_ID`.
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_QUERY` (Parameterstruktur `/SCMTMS/S_TOR_ROOT`)

## Karte
Frage: Was ist die größte Gefahr in `BOBT`?
Antwort: Es arbeitet auf echten Daten. Eine ausgeführte und gesicherte Aktion (z. B. `CANCEL`) wirkt wirklich.
Quelle: U20 Mandant 510, Programm `/BOBF/TEST_UI`

## Karte
Frage: Wie verwirft man in `BOBT` Änderungen, ohne sie zu speichern?
Antwort: Mit **Aufräumen** (Puffer verwerfen) statt Sichern.
Quelle: U20 Mandant 510, Programm `/BOBF/TEST_UI`
