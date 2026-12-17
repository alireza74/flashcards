---
bereich: SAP TM > Technik > UI
lektion: T072 FPM: UI-Bausteine (UIBB)
nummer: T072
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5, 5.1, 5.1.1; U20 Mandant 510 gesehen
---

# Lernziel

Du weißt, womit das TM-UI gebaut ist, was UIBBs und GUIBBs sind und welche GUIBBs TM nutzt.

# FPM und FBI

Das TM-UI ist mit zwei Frameworks gebaut: dem **Floor Plan Manager (FPM)** und der **FPM BOBF Integration (FBI)**. Beide erlauben es, ein UI per **Konfiguration** zu erweitern, statt zusätzlichen Code zu schreiben. Die Beispiele des Guides beziehen sich auf das Freight-Order-UI; die Prinzipien gelten für jedes TM-UI.

TM nutzt FPM seit Release 8.0. FPM ist eine **Web-Dynpro-ABAP**-Anwendung: ein Framework für neue Web-Dynpro-ABAP-Oberflächen nach den SAP UI-Richtlinien. Es setzt einzelne **User Interface Building Blocks (UIBBs)** modifikationsfrei zu einer Anwendung zusammen. Das gibt allen Anwendungen eine einheitliche Struktur und ein einheitliches Bedienverhalten.

# GUIBBs

Statt jede Oberfläche als eigene Web-Dynpro-Anwendung zu bauen, liefert FPM vordefinierte **Generic UI Building Blocks (GUIBBs)**, aus denen man UIBBs baut.

| GUIBB | Komponente | Zeigt | Feeder-Klasse |
|---|---|---|---|
| Overview Page | `FPM_OVP_COMPONENT` | Grundlayout: Titelleiste, Toolbar, ein oder mehrere UIBBs | - |
| Form | `FPM_FORM_UIBB` | flache Struktur als Eingabefelder | form-kompatibel |
| List | `FPM_LIST_UIBB` | interne Tabelle | list-kompatibel |
| Tree | `FPM_TREE_UIBB` | interne Tabelle als Hierarchie | tree-kompatibel |
| Tabbed | `FPM_TABBED_UIBB` | Registerleiste mit weiteren UIBBs, optional Master-UIBB darüber | keine |

:::pitfall Tabbed GUIBB
Das Tabbed GUIBB wird manchmal für Layout-Zwecke missbraucht, für die es nicht gedacht ist.
:::

# Wie ein GUIBB arbeitet

- Die Anwendung liefert nur **Daten** und eine **Layout-Konfiguration**; das Rendering übernimmt das Framework.
- Die Konfiguration (Feldattribute, Position, Layout) entsteht in einer Design-Time-Anwendung (Web-Anwendung).
- Erst zur **Laufzeit** erzeugt das GUIBB aus der Konfiguration automatisch die konkrete Anzeige.

```diagram
Design Time : Anwendung legt Daten und Konfiguration fest
> Laufzeit
GUIBB : liest Konfiguration, erzeugt die Anzeige
```

:::important Warum das für Erweiterungen zählt
Weil sich Kompositionen ändern lassen, ohne den Anwendungscode zu ändern, sind Kunden-Erweiterungen am UI modifikationsfrei möglich.
:::

In U20 liegen `FPM_OVP_COMPONENT` und `FPM_TABBED_UIBB` als Web-Dynpro-Komponenten (`WDYN`) im Paket `APB_FPM_CORE`, `FPM_FORM_UIBB`, `FPM_LIST_UIBB` und `FPM_TREE_UIBB` im Paket `APB_FPM_GUIBB`.

# Kurz prüfen

:::quiz
Frage: Welches GUIBB braucht keine Feeder-Klasse?
- [ ] Form GUIBB
- [ ] List GUIBB
- [x] Tabbed GUIBB
- [ ] Tree GUIBB
:::

:::quiz
Frage: Wer rendert die Oberfläche eines GUIBB?
- [ ] die Anwendung mit eigenem View-Code
- [x] das Framework, aus der Konfiguration zur Laufzeit
- [ ] der Benutzer per Personalisierung
:::

## Karte
Frage: Mit welchen 2 Frameworks ist das UI von SAP TM gebaut?
Antwort:
- Floor Plan Manager (FPM)
- FPM BOBF Integration (FBI)
Quelle: Enhancement Guide 5

## Karte
Frage: Auf welcher Technik beruht der Floor Plan Manager (FPM)?
Antwort: Web Dynpro ABAP
Quelle: Enhancement Guide 5.1

## Karte
Frage: Was ist ein UIBB im Floor Plan Manager?
Antwort: Ein User Interface Building Block: ein anwendungsspezifischer View, den FPM mit anderen zu einer Anwendung zusammensetzt.
Quelle: Enhancement Guide 5.1, 5.1.1

## Karte
Frage: Was ist ein GUIBB?
Antwort: Ein Generic UI Building Block: ein von FPM vordefinierter, wiederverwendbarer Baustein, aus dem man UIBBs baut.
Quelle: Enhancement Guide 5.1.1

## Karte
Frage: Welche 5 GUIBBs nutzt das TM-UI laut Enhancement Guide?
Antwort:
- Overview Page `FPM_OVP_COMPONENT`
- Form GUIBB `FPM_FORM_UIBB`
- List GUIBB `FPM_LIST_UIBB`
- Tree GUIBB `FPM_TREE_UIBB`
- Tabbed GUIBB `FPM_TABBED_UIBB`
Quelle: Enhancement Guide 5.1.1

## Karte
Frage: Wofür ist die Overview Page `FPM_OVP_COMPONENT`?
Antwort: Sie legt das Grundlayout fest: Titelleiste, Toolbar und ein oder mehrere UIBBs.
Quelle: Enhancement Guide 5.1.1

## Karte
Frage: Was zeigt das Form GUIBB `FPM_FORM_UIBB`, und was braucht es?
Antwort: Eine flache Struktur als Eingabefelder; es braucht eine form-kompatible Feeder-Klasse.
Quelle: Enhancement Guide 5.1.1

## Karte
Frage: Worin unterscheiden sich List GUIBB und Tree GUIBB?
Antwort:
- List `FPM_LIST_UIBB`: interne Tabelle als Liste, list-kompatibler Feeder
- Tree `FPM_TREE_UIBB`: interne Tabelle hierarchisch, tree-kompatibler Feeder
Quelle: Enhancement Guide 5.1.1

## Karte
Frage: Was zeigt das Tabbed GUIBB `FPM_TABBED_UIBB`, und braucht es eine Feeder-Klasse?
Antwort: Eine Registerleiste mit weiteren UIBBs, optional mit Master-UIBB darüber; keine Feeder-Klasse.
Quelle: Enhancement Guide 5.1.1

## Karte
Frage: Was liefert die Anwendung einem GUIBB, und was übernimmt das Framework?
Antwort: Die Anwendung liefert Daten und Layout-Konfiguration; das Framework rendert.
Quelle: Enhancement Guide 5.1.1

## Karte
Frage: Wann erzeugt ein GUIBB die konkrete Anzeige der Daten?
Antwort: Erst zur Laufzeit, automatisch aus der Konfiguration der Design Time.
Quelle: Enhancement Guide 5.1.1

## Karte
Frage: Warum sind UI-Erweiterungen mit FPM-GUIBBs modifikationsfrei?
Antwort: Kompositionen werden per Konfiguration geändert, ohne den Anwendungscode zu ändern.
Quelle: Enhancement Guide 5, 5.1.1
