---
bereich: SAP TM > Technik > UI
lektion: T080 Eigene Action in einer Toolbar
nummer: T080
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.4.2
---

# Lernziel

Du bringst eine eigene BOPF-Action als Knopf auf die Toolbar eines UIBB und weißt, wie FPM den Knopf mit der Action verbindet.

# Das Beispiel

Ziel: ein neuer Knopf auf der Toolbar des Reiters **Items** der Forwarding-Order-UI. Der Reiter ist ein **Tree UIBB**; der Knopf führt eine Action für die markierten Positionen aus.

```diagram
UIBB-Konfiguration finden : /SCMTMS/WDCC_FWD_ORDER_ITM
> Feeder Class Parameters
FBI View : /SCMTMS/TRQ_ITM
> Kopf der FBI View
BO-Knoten : /SCMTMS/TRQ, ITEM
> /BOBF/CUST_UI
Enhancement-Action anlegen
> Action steht im Action-Katalog
Toolbar Schema : Toolbar Element hinzufügen
> sichern, testen
```

# Schritt für Schritt

1. Forwarding-Order-UI mit `sap-config-mode = X` starten, **Show Customizable Areas**, Schraubenschlüssel am Items-Baum. Die Konfiguration heißt `/SCMTMS/WDCC_FWD_ORDER_ITM`; im Bereich **Preview** sieht man, dass die Toolbar direkt in dieser Konfiguration liegt.
2. **Feeder Class Parameters**: FBI View `/SCMTMS/TRQ_ITM`. Sie gehört zum BO `/SCMTMS/TRQ`, Knoten **ITEM**. Dieser Knoten liefert die Daten und stellt seine Actions den zugehörigen UIBB-Konfigurationen bereit.
3. In der BOPF Enhancement Workbench eine Enhancement-Action am Knoten ITEM anlegen (siehe Actions-Lektion), Beispiel `ZENH_TRQ_ITEM_DEMO_ACTION` mit Klasse `ZCL_ENH_A_TRQ_ITEM_DEMO_ACTION`:
   - Action Cardinality **Multi Node Instances** (mehrere markierte Positionen)
   - Flag **Action can be enhanced** gesetzt
4. In `EXECUTE` reicht für den Test eine Infonachricht in `EO_MESSAGE`; sie erscheint später auf der UI.
5. In der Konfiguration: Bereich **Toolbar Schema** → Knopf **Toolbar Element** → die neue Action im Popup markieren → OK.
6. Optional einen **Separator** ebenso hinzufügen und mit Up/Down vor die neue Action schieben.
7. Sichern. Test ohne Konfigurationsmodus: FWO mit Positionen öffnen, Positionen markieren, Knopf drücken, Nachricht prüfen.

:::important Related Views
Die FBI View `/SCMTMS/TRQ_ITM` hat im Reiter **Related Views** die View `/SCMTMS/TRQ_ITM_SEAL` (Knoten ITEMSEAL, Plomben je Position). Sie liefert Zusatzdaten, die mit den Daten der Haupt-View angezeigt werden.
:::

# FPM Event ID: automatisch oder selbst

| FPM Event ID | Was passiert beim Klick |
|---|---|
| Name der BO-Action (Standard nach dem Hinzufügen) | FPM/FBI findet und startet die BO-Knoten-Action automatisch |
| eigene ID, z. B. `MY_ACTION_ID` | nichts automatisch; Verhalten in der Exit-Klasse der FBI View, Methode `ADAPT_EVENT`, selbst programmieren |

Über **Toolbar Element** kommen nicht nur Knöpfe und Separatoren: In der Spalte **Display Type** des Toolbar Schema wählt man auch Input Fields, Toggle Buttons, Button Choices usw.

:::pitfall Fehler im Guide
Im Abschnitt fehlen die Schritte 4 und 9, Schritt 2 nennt den Items-Reiter "Form UIBB" (es ist ein Tree UIBB), und der Beispielcode füllt die Nachricht mit den Schlüsseln der Freight Order (`/SCMTMS/IF_TOR_C`), obwohl die Action am TRQ-Knoten hängt.
:::

# Kurz prüfen

:::quiz
Frage: Was passiert, wenn die FPM Event ID eines Toolbar-Knopfs der Name einer BO-Knoten-Action ist?
- [x] FPM/FBI startet die Action automatisch.
- [ ] Man muss die Action in `ADAPT_EVENT` aufrufen.
- [ ] Der Knopf bleibt inaktiv, bis eine Feeder-Klasse angelegt ist.
:::

:::quiz
Frage: Welche Action Cardinality braucht die Beispiel-Action, damit sie für mehrere markierte Positionen läuft?
- [ ] Single Node Instance
- [x] Multi Node Instances
- [ ] Static Action
:::

## Karte
Frage: Welche Standardkonfiguration erweitert das EG-Beispiel für einen neuen Knopf auf dem Items-Reiter der Forwarding Order?
Antwort: `/SCMTMS/WDCC_FWD_ORDER_ITM`
Quelle: Enhancement Guide 5.4.2

## Karte
Frage: Welche FBI View, welches BO und welcher Knoten stehen hinter dem Items-Reiter der Forwarding Order?
Antwort: FBI View `/SCMTMS/TRQ_ITM`, BO `/SCMTMS/TRQ`, Knoten ITEM.
Quelle: Enhancement Guide 5.4.2

## Karte
Frage: Warum taucht eine neue Action am BO-Knoten im Action-Katalog der Toolbar auf?
Antwort: Der BO-Knoten der FBI View stellt seine Actions den zugehörigen UIBB-Konfigurationen bereit.
Quelle: Enhancement Guide 5.4.2

## Karte
Frage: Welche 2 Einstellungen nennt der Guide für die Beispiel-Action `ZENH_TRQ_ITEM_DEMO_ACTION`?
Antwort:
- Action Cardinality: Multi Node Instances
- Flag "Action can be enhanced" gesetzt
Quelle: Enhancement Guide 5.4.2

## Karte
Frage: Wie bringt man eine Action in einer UIBB-Konfiguration auf die Toolbar?
Antwort: Bereich **Toolbar Schema** → Knopf **Toolbar Element** → Action im Popup markieren → OK.
Quelle: Enhancement Guide 5.4.2

## Karte
Frage: Welche Toolbar-Elemente kann man außer Knöpfen und Separatoren über das Toolbar Schema anlegen?
Antwort: Z. B. Input Fields, Toggle Buttons, Button Choices; die Art wählt man in der Spalte **Display Type**.
Quelle: Enhancement Guide 5.4.2

## Karte
Frage: Was bewirkt es, wenn die FPM Event ID eines Toolbar-Knopfs den Namen der BO-Knoten-Action trägt?
Antwort: FPM/FBI findet und führt die BO-Knoten-Action beim Klick automatisch aus.
Quelle: Enhancement Guide 5.4.2

## Karte
Frage: Wo programmiert man das Verhalten eines Toolbar-Knopfs mit eigener FPM Event ID (z. B. `MY_ACTION_ID`)?
Antwort: In der Exit-Klasse der FBI View, Methode `ADAPT_EVENT`.
Quelle: Enhancement Guide 5.4.2 (Verweis auf 5.2.5)

## Karte
Frage: Wie zeigt die Beispiel-Action in `EXECUTE` dem Benutzer eine Nachricht?
Antwort: Sie legt eine Nachricht (z. B. aus `/SCMTMS/UI_MESSAGES`) in das BOPF-Nachrichtenobjekt `EO_MESSAGE`; FPM zeigt sie auf der UI an.
Quelle: Enhancement Guide 5.4.2

## Karte
Frage: Was ist eine Related View einer FBI View (Beispiel `/SCMTMS/TRQ_ITM`)?
Antwort: Eine weitere FBI View, die Zusatzdaten zur Haupt-View liefert, hier `/SCMTMS/TRQ_ITM_SEAL` mit dem Knoten ITEMSEAL (Plomben je Position).
Quelle: Enhancement Guide 5.4.2

## Karte
Frage: Wie testet man laut Guide den neuen Knopf auf dem Items-Reiter der Forwarding Order?
Antwort: Konfigurationsmodus aus, FWO mit Positionen anzeigen, Positionen markieren, Knopf drücken, Nachricht im Nachrichtenprotokoll prüfen.
Quelle: Enhancement Guide 5.4.2

## Karte
Frage: Welche Fehler hat der Beispielcode der Toolbar-Action in EG 5.4.2?
Antwort: Er nutzt die Schlüssel der Freight Order (`/SCMTMS/IF_TOR_C=>SC_BO_KEY`, `SC_NODE-ROOT`), obwohl die Action am TRQ-Knoten ITEM hängt.
Erklärung: Für eigenen Code die Konstanten des BO nehmen, an dem die Action hängt.
Quelle: Enhancement Guide 5.4.2

## Karte
Frage: Welche Komponente hat die Konfiguration `/SCMTMS/WDCC_FWD_ORDER_ITM` (Items-Reiter der Forwarding Order)?
Antwort: `FPM_TREE_UIBB`
Erklärung: Bestätigt, dass der Reiter ein Tree UIBB ist; der Guide spricht dort fälschlich von "Form UIBB".
Quelle: U20 Mandant 510 gesehen (WDY_CONFIG_DATA, 11.12.2026)
