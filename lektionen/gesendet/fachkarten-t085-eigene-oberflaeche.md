---
bereich: SAP TM > Technik > UI
lektion: T085 Einfache eigene Oberfläche
nummer: T085
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.4.7; Objekte in U20 Mandant 510 gesehen (11.12.2026)
---

# Lernziel

Du kennst die Schritte, mit denen man auf einem BOPF-BO (hier Freight Order `/SCMTMS/TOR`) eine kleine FPM-Oberfläche ohne eigenen Code baut, und die FBI-Feeder-Klassen, die man dafür nimmt.

# Warum geht das ohne Code?

TM baut seine Oberflächen mit **FPM** für Web Dynpro ABAP. Die Verbindung zur Anwendung machen Feeder-Klassen; `GET_DEFINITION` liefert den Feldkatalog, `GET_DATA` zur Laufzeit die Daten.

**FBI** liefert dafür fertige, generische Feeder-Klassen. Damit lässt sich eine neue UI auf einem bestehenden BOPF-BO **ohne eigenen Code** bauen. Komplexere UIs brauchen ggf. Code, z. B. in der Exit-Klasse eines FBI View.

# Die Grundschritte

```diagram
Web-Dynpro-Anwendung ZENH_TOR_UI : FPM_OVP_COMPONENT
Anwendungskonfiguration ZENH_TOR_UI
Komponentenkonfiguration ZENH_WDCC_TOR_UI : trägt den Inhalt
Application Controller : /BOFU/WDC_FBI_CONTROLLER
Seiten INIT | MAIN
UIBBs + Wires
```

1. In **SE80** eine Web-Dynpro-Anwendung `ZENH_TOR_UI` mit Komponente **`FPM_OVP_COMPONENT`**, Interface View `FPM_WINDOW`, Plug `DEFAULT` anlegen.
2. Per Kontextmenü **Create/Change Configuration** die Anwendungskonfiguration anlegen.
3. Ihr eine Komponentenkonfiguration (WDCC) `ZENH_WDCC_TOR_UI` zuordnen; sie trägt den ganzen Inhalt der UI.
4. Unter **Floorplan Settings > Application Controller Settings**: Komponente `/BOFU/WDC_FBI_CONTROLLER`, Konfiguration `/SCMTMS/WDCC_APPCC`.
5. Unter Navigation zwei Seiten: **INIT** (Initial Page) und **MAIN** (Main Page).

Ein UIBB, das man einfügt, existiert zunächst nur als Name. Seine Konfiguration legt man über das **Schraubenschlüssel-Symbol** in der Vorschau an (oder Configure UIBB).

:::pitfall Transport
Der Guide legt alles in `$TMP` an. Wer die UI transportieren will, nimmt ein Paket, das bei jedem Schritt einen Transportauftrag verlangt.
:::

# Die FBI-Feeder im Beispiel

| UIBB | Seite | Feeder-Klasse | Parameter |
|---|---|---|---|
| Belegnummer eingeben | INIT | `/BOFU/CL_FBI_GUIBB_ALTKEY_FDR` | ROOT, Alternative Key `TOR_ID` |
| Bootstrap | INIT | `/BOFU/CL_FBI_GUIBB_BOOTSTRAP` | ROOT, URL und Preselection Key Provider |
| Kopfdaten, Partner | MAIN | `/BOFU/CL_FBI_GUIBB_FORM` | ROOT, Handles Toolbar |
| Positionen | MAIN | `/BOFU/CL_FBI_GUIBB_LIST` | Knoten `ITEM_TR`, Handles Toolbar |

Alle Wires nutzen Port Type Collection, Port Identifier CO und den Connector **`/BOFU/CL_FBI_CONNECTOR`**. Das Eingabe-UIBB liefert an das Bootstrap-UIBB, das Bootstrap-UIBB an den FBI-Controller und an alle UIBBs der Main Page. Für die Positionsliste steht im Wire zusätzlich die Source Node Association `ITEM_TR`.

Am Feld `TOR_ID` auf der Initial Page setzt man die FPM Event ID **`FPM_LEAVE_INITIAL_SCREEN`**: Dann reicht ENTER im Feld, ohne Knopf Continue.

Getestet wird mit dem Knopf **Test** in der Anwendungskonfiguration.

# Bearbeiten und Sichern

- In der **Global Toolbar** der Main Page fügt man die Standardfunktionen **Save** (`FPM_SAVE`) und **Edit** (`FPM_EDIT`) ein.
- Im Edit Mode sind nur Felder mit Display Type **Input Field** eingabebereit; **Text View** bleibt reine Anzeige.
- Neu hinzugefügte Listenspalten sind zunächst Text View.
- In die Toolbar der Liste kommen die FBI-Actions **`FBI_CREATE`** und **`FBI_DELETE`**, um Positionen im Edit Mode anzulegen und zu löschen.

# Kurz prüfen

:::quiz
Frage: Welche Feeder-Klasse nimmt man für ein Form UIBB, das Daten des ROOT-Knotens von `/SCMTMS/TOR` zeigt?
- [ ] `/BOFU/CL_FBI_GUIBB_BOOTSTRAP`
- [x] `/BOFU/CL_FBI_GUIBB_FORM`
- [ ] `/BOFU/CL_FBI_GUIBB_LIST`
:::

:::quiz
Frage: Ein Feld lässt sich im Edit Mode nicht ändern. Woran liegt das am wahrscheinlichsten?
- [x] Display Type ist Text View
- [ ] Der Wire hat keine Source Node Association
- [ ] Die FPM Event ID fehlt
Erklärung: Text View bleibt laut Guide auch im Edit Mode reine Anzeige.
:::

## Karte
Frage: Warum kann man in TM eine neue FPM-UI auf einem BOPF-BO ohne eigenen Code bauen?
Antwort: FBI liefert fertige, generische Feeder-Klassen, die man nur konfiguriert.
Erklärung: Komplexere UIs brauchen ggf. Code, z. B. in der Exit-Klasse eines FBI View.
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Welche Komponente bekommt die Web-Dynpro-Anwendung der eigenen TM-UI im Enhancement-Guide-Beispiel?
Antwort: `FPM_OVP_COMPONENT` (Interface View `FPM_WINDOW`, Plug `DEFAULT`)
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Was trägt man in einer eigenen TM-UI unter Floorplan Settings > Application Controller Settings ein?
Antwort: Komponente `/BOFU/WDC_FBI_CONTROLLER`, Konfiguration `/SCMTMS/WDCC_APPCC`.
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Welche 2 Seiten legt man unter Navigation für die eigene Freight-Order-UI an?
Antwort:
- `INIT` (Initial Page)
- `MAIN` (Main Page)
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Wie legt man die Konfiguration eines gerade eingefügten UIBB an, die noch nicht existiert?
Antwort: In der Vorschau über das Schraubenschlüssel-Symbol (oder Knopf Configure UIBB).
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Welche FBI-Feeder-Klasse nimmt man für das Eingabefeld der Belegnummer auf der Initial Page?
Antwort: `/BOFU/CL_FBI_GUIBB_ALTKEY_FDR` (Knoten ROOT, Alternative Key `TOR_ID`)
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Wofür steht die Feeder-Klasse `/BOFU/CL_FBI_GUIBB_BOOTSTRAP` in der eigenen TM-UI?
Antwort: Für die Bootstrap-Konfiguration auf der Initial Page; Parameter u. a. URL Key Provider `/BOFU/CL_FBI_URL_KEYPROVIDER` und Preselection Key Provider `/BOFU/CL_FBI_PRSEL_KEYPROVIDER`.
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Welche FPM Event ID setzt man am Feld `TOR_ID`, damit ENTER zur Main Page führt?
Antwort: `FPM_LEAVE_INITIAL_SCREEN`
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Welche Feeder-Klassen nimmt man für Form und List UIBBs auf der Main Page der eigenen TM-UI?
Antwort: Form: `/BOFU/CL_FBI_GUIBB_FORM`; List: `/BOFU/CL_FBI_GUIBB_LIST`.
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Welche Connector-Klasse steht in den Wires der eigenen FBI-Oberfläche?
Antwort: `/BOFU/CL_FBI_CONNECTOR` (Port Type Collection, Port Identifier CO)
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Was braucht der Wire zur Positionsliste zusätzlich zu den Angaben der Form-Wires?
Antwort: Source Node Association `ITEM_TR`.
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Welche 2 Standardfunktionen fügt man in die Global Toolbar ein, um einen Beleg zu ändern und zu sichern?
Antwort:
- Edit (`FPM_EDIT`)
- Save (`FPM_SAVE`)
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Worin unterscheiden sich Display Type Text View und Input Field im Edit Mode?
Antwort: Input Field ist eingabebereit, Text View bleibt reine Anzeige.
Erklärung: Neu hinzugefügte Listenspalten sind zunächst Text View.
Quelle: Enhancement Guide 5.4.7

## Karte
Frage: Mit welchen FBI-Actions legt man in einer Liste Positionen an und löscht sie?
Antwort: `FBI_CREATE` und `FBI_DELETE`
Quelle: Enhancement Guide 5.4.7
