---
bereich: SAP TM > Technik > UI
lektion: T082 Action in der Haupt-Toolbar
nummer: T082
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.4.4
---

# Lernziel

Du bringst einen eigenen Knopf in die Haupt-Toolbar der Freight-Order-UI - einmal direkt an eine BO-Action gekoppelt, einmal mit eigenem Code über die HTLB-FBI-View.

# Haupt-Toolbar statt UIBB-Toolbar

In T080 lag die Toolbar in der UIBB-Konfiguration. Die **Haupt-Toolbar** (main tool bar) gehört dagegen zur Start-Komponentenkonfiguration der Anwendung; bei der Freight Order ist das `/SCMTMS/WDCC_FRE_ORDER`. Dort heißt sie **Global Toolbar**.

# Weg 1: Knopf startet eine BO-Action

Annahme: Am ROOT der Freight Order gibt es schon die Enhancement-Action `ZENH_MAINTOOLBAR_ACTION`.

1. FO-UI im Customizing-Modus starten, Beispiel-FO anzeigen.
2. Component Customizing zu `/SCMTMS/WDCC_FRE_ORDER` öffnen oder anlegen.
3. **Main Page** → rechts **Toolbar Schema** → Eintrag **Global Toolbar** markieren.
4. **Toolbar Element** → im Popup **Function Button** (anwendungsspezifisch) → OK.
5. Attribute des neuen Knopfs:

| Attribut | Wert |
|---|---|
| Text | Enhancement Main Toolbar Button |
| Tool Tip | An Enhancement Action on the main toolbar |
| FPM Event ID | `ZENH_MAINTOOLBAR_ACTION` |
| Action Type | Standard |
| Event-Parameter | `FBI_RAISED_BY_TOOLBAR` = `X` |

6. Sichern.

Weil die FPM Event ID gleich dem Action-Namen ist, führt FBI die Action **generisch** aus, ohne weiteren Code.

Im Popup von Schritt 4 gibt es auch Standardfunktionen wie Save, Cancel und Edit sowie Button Choices, Toggle Buttons, Dropdown List Boxes und Links.

# Weg 2: Knopf mit eigenem Code

Zu jeder Anwendungskonfiguration gibt es eine FBI View mit dem Namen **`<Anwendungskonfiguration>_HTLB`**. Sie behandelt die Toolbar der Anwendung; ihre Exit-Klasse wird automatisch gerufen.

```diagram
Knopf mit eigener FPM Event ID : z. B. MyEventID
> FPM-Event
FBI View /SCMTMS/FRE_ORDER_HTLB
> Exit Interface Class
/SCMTMS/CL_UI_VIEWEXIT_TOR : ADAPT_EVENT, Parameter IV_EVENTID
```

Exit-Klasse finden:

1. Technische Hilfe der FO-UI: Anwendungskonfiguration `/SCMTMS/FRE_ORDER`.
2. `SE84` → Repository Information System → Web Dynpro → Component Configuration: `/SCMTMS/FRE_ORDER_HTLB`, F8, Doppelklick, **Display Configuration**.
3. Reiter **Header**, Feld **Exit Interface Class**: `/SCMTMS/CL_UI_VIEWEXIT_TOR`.

In `ADAPT_EVENT` steht die FPM Event ID in `IV_EVENTID`. Der Guide zeigt ein `CASE iv_eventid` mit einem eigenen `WHEN` für die eigene ID und rät, die Behandlung in eine eigene Methode zu legen, bei Kundenerweiterungen z. B. in einer lokalen Klasse.

:::pitfall Offen im Guide
Der Guide sagt nicht, mit welcher Erweiterungstechnik der eigene Code in die SAP-Klasse `/SCMTMS/CL_UI_VIEWEXIT_TOR` kommt. Sein Codebeispiel ist Pseudocode (`MyEventId` ohne Anführungszeichen).
:::

# Kurz prüfen

:::quiz
Frage: Welchen Eintrag im Toolbar Schema von `/SCMTMS/WDCC_FRE_ORDER` markiert man für einen Knopf in der Haupt-Toolbar?
- [ ] List Toolbar
- [x] Global Toolbar
- [ ] Main Page
:::

:::quiz
Frage: Welche FBI View behandelt die Toolbar der Anwendung `/SCMTMS/FRE_ORDER`?
- [ ] `/SCMTMS/FRE_ORDER_GEN`
- [x] `/SCMTMS/FRE_ORDER_HTLB`
- [ ] `/SCMTMS/WDCC_FRE_ORDER`
Erklärung: Namensregel: Anwendungskonfiguration + `_HTLB`.
:::

## Karte
Frage: In welcher Konfiguration liegt die Haupt-Toolbar der Freight-Order-UI, und wie heißt sie dort?
Antwort: In der Start-Komponentenkonfiguration `/SCMTMS/WDCC_FRE_ORDER` (Main Page, Toolbar Schema); Eintrag **Global Toolbar**.
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: Welches Element wählt man im Popup "Toolbar Element" für einen eigenen Knopf in der Global Toolbar?
Antwort: Den anwendungsspezifischen **Function Button**.
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: Welche Elemente bietet das Popup "Toolbar Element" der Global Toolbar außer dem Function Button?
Antwort: Standardfunktionen wie Save, Cancel, Edit sowie Button Choices, Toggle Buttons, Dropdown List Boxes und Links.
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: Welcher Event-Parameter wird für einen BO-Action-Knopf in der Haupt-Toolbar gepflegt?
Antwort: `FBI_RAISED_BY_TOOLBAR` = `X`
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: Welche 4 Attribute pflegt das EG-Beispiel für den neuen Knopf in der Haupt-Toolbar?
Antwort:
- Text
- Tool Tip
- FPM Event ID (= Action-Name `ZENH_MAINTOOLBAR_ACTION`)
- Action Type (Standard)
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: Warum braucht ein Haupt-Toolbar-Knopf mit FPM Event ID = Action-Name keinen eigenen Code?
Antwort: Die Ausführung der BO-Action wird generisch behandelt.
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: Nach welcher Namensregel heißt die FBI View, die die Toolbar einer TM-Anwendung behandelt?
Antwort: `<Anwendungskonfiguration>_HTLB`, z. B. `/SCMTMS/FRE_ORDER_HTLB`.
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: Wo behandelt man einen Haupt-Toolbar-Knopf mit eigener FPM Event ID (ohne BO-Action)?
Antwort: In der Exit-Klasse der HTLB-FBI-View, Methode `ADAPT_EVENT`.
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: Wo sieht man die Exit-Klasse einer FBI View?
Antwort: In der FBI View (z. B. über `SE84`, Display Configuration), Reiter **Header**, Feld **Exit Interface Class**.
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: Welche Exit-Klasse hat die FBI View `/SCMTMS/FRE_ORDER_HTLB` laut Guide?
Antwort: `/SCMTMS/CL_UI_VIEWEXIT_TOR`
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: In welchem Parameter von `ADAPT_EVENT` steht zur Laufzeit die FPM Event ID des geklickten Knopfs?
Antwort: `IV_EVENTID`
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: Was fehlt, damit `ADAPT_EVENT` auf die eigene FPM Event ID `MY_EVENT` reagiert?
```abap
CASE iv_eventid.
  ...
    my_event_handler( ).
  WHEN OTHERS.
ENDCASE.
```
Antwort: `WHEN 'MY_EVENT'.`
Erklärung: Der Guide rät, die Behandlung in eine eigene Methode zu legen, bei Kundenerweiterungen z. B. in einer lokalen Klasse.
Quelle: Enhancement Guide 5.4.4

## Karte
Frage: Zu welchem Interface gehört die Methode `ADAPT_EVENT` der Exit-Klasse `/SCMTMS/CL_UI_VIEWEXIT_TOR`?
Antwort: `/BOFU/IF_FBI_VIEW_EXITINTF_RUN` (`/BOFU/IF_FBI_VIEW_EXITINTF_RUN~ADAPT_EVENT`).
Erklärung: Darin prüft SAP zuerst HTLB-Events per `CASE iv_eventid` und verteilt dann per `CASE iv_node_key` auf Methoden wie `ROOT_ADAPT_EVENT`, `ITEM_ADAPT_EVENT`, `STOP_ADAPT_EVENT`.
Quelle: U20 Mandant 510 gesehen (Quelltext `/SCMTMS/CL_UI_VIEWEXIT_TOR`, 11.12.2026)
