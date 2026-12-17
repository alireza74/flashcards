---
bereich: SAP TM > Technik > UI
lektion: T079 Neues Feld im Transportation Cockpit, vom Datenmodell bis zur Anzeige
nummer: T079
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 3.3.4 und 5.4.1; [SAP Community: How to add custom fields to the Transportation Cockpit](https://community.sap.com/t5/supply-chain-management-blog-posts-by-members/how-to-add-custom-fields-to-the-transportation-cockpit/ba-p/13432117)
---

# Lernziel

Du kennst die ganze Kette eines Zusatzfelds: vom Append am BO-Knoten über FBI View und UI-Struktur bis zur Spalte oder zum Feld auf der Oberfläche - und was im Transportation Cockpit anders ist.

# Die Kette im Überblick

```diagram
BO-Knoten : Append am Extension Include (/BOBF/CUST_UI)
> FBI View verbindet Knoten und UI
UI-Struktur : bindet die Extension Includes ein? sonst erweitern
> Feld steht im Feldkatalog
UIBB-Konfiguration : Feld oder Spalte aufnehmen
> sichern, Transportauftrag
Test : ohne Konfigurationsmodus
```

# 1. Datenmodell (EG 3.3.4)

Zusatzfelder am BO sind die Basis, um Daten zu speichern, auf der UI zu zeigen oder per Service mit z. B. ERP auszutauschen. Du legst sie in der BOPF Enhancement Workbench `/BOBF/CUST_UI` an: Enhancement Object wählen, Knoten doppelklicken, **Extension Include** wählen (persistent = Datenbank, transient = nur Laufzeit), im DDIC-Editor **Append Structure...**, Felder eintragen, aktivieren. Details siehe T045.

# 2. Vom UIBB zum BO-Knoten (EG 5.4.1)

1. UI mit URL-Parameter `sap-config-mode = X` starten, **Show Customizable Areas**, Schraubenschlüssel am UIBB. Alternative: technische Hilfe, Link **Component Customizing**.
2. In der Konfiguration unter General Settings **Feeder Class Parameters** öffnen: dort steht die **FBI View**, manchmal auch direkt BO und Knoten.
3. Ist kein Knoten genannt: FBI View anzeigen (z. B. `SE84` → Web Dynpro → Component Configurations). Ihr Kopf nennt BO, Knoten und die **Node-UI-Struktur**.

Beispiel Freight Order, Reiter General Data: Konfiguration `/SCMTMS/WDCC_FRE_ORDER_GEN_GNINF`, FBI View `/SCMTMS/FRE_ORDER_GEN`, BO `/SCMTMS/TOR` Knoten ROOT, UI-Struktur `/SCMTMS/S_UI_FRE_ORDER_GEN`.

# 3. Die UI-Struktur

Die Felder stehen nur dann automatisch im Feldkatalog des UIBB, wenn die UI-Struktur die Extension Includes des Knotens einbindet. Sonst gibt es zwei Wege:

| Weg | Vorteil | Nachteil |
|---|---|---|
| Extension Include des Knotens in die UI-Struktur aufnehmen | einfach | alle späteren Zusatzfelder des Knotens laufen mit (UI-Performance) |
| eigenes Append in der UI-Struktur, nur mit den nötigen Feldern | schlank | Felder einzeln pflegen |

# 4. Anzeige und Texte

Im Form UIBB: **Add Group**, dann **Element** → **Add Element at Next Level**; das Popup zeigt auch die Zusatzfelder. Reihenfolge mit Up/Down, Eigenschaften wie Display Type (z. B. Check Box) oder Tooltip im Bereich darunter.

:::important Label-Texte
Ab NW 7.31 gibt man in der Konfiguration keinen Label-Text mehr direkt ein; er kommt aus dem **Datenelement**. Eigene, übersetzbare Texte: OTR-Text mit `SOTR_EDIT` anlegen und dem Feld in der **FBI View** zuordnen.
:::

Zum Schluss sichern (Transportauftrag) und ohne Konfigurationsmodus testen: Daten eingeben, sichern, Beleg neu öffnen.

# 5. Und im Transportation Cockpit?

Der Enhancement Guide hat kein Cockpit-Beispiel. Ein SAP-Community-Blog zeigt den Weg für die FU-Stufen-Sicht in 6 Schritten:

1. UI-Struktur finden (`SE84`, Web Dynpro → Component Configuration, Suche mit `/SCMTMS/PLN`)
2. UI-Struktur per Append erweitern
3. Web-Dynpro-Konfiguration finden
4. neue Spalten aufnehmen (Component Customizing, **Add Column**; Zusatzfelder stehen am Ende der Liste)
5. View Exit der FBI View finden
6. View Exit erweitern: Felder per Code füllen

Unterschied zum Beispiel aus dem Guide: Die Cockpit-Listen zeigen eine Liste (Spalten statt Gruppe), und im Blog kommt der Feldinhalt nicht aus einem BO-Feld, sondern wird im **View Exit** berechnet.

:::important In U20 nachgesehen
- Die FU-Stufen-Sicht des Cockpits nutzt die FBI View `/SCMTMS/PLN_FU_SHP` (Konfiguration der Komponente `/BOFU/FBI_VIEW`).
- Die UI-Struktur heißt `/SCMTMS/S_UI_PLN_FU_SHP` (der Blog schreibt `/SCMTMS/UI_PLN_FU_SHP`, das gibt es nicht). Sie besteht aus Includes für ROOT, ITEM, STAGE, STOP usw. und hat in U20 schon ein Kunden-Append `YTM_S_UI_PLN_FU_SHP`, also genau den Weg aus dem Blog.
- `/SCMTMS/S_UI_TBI_H_FU` und die Klasse `/SCMTMS/CL_UI_VIEWEXIT_PLN_NEW` gibt es.
- Bei der Freight Order bindet `/SCMTMS/S_UI_FRE_ORDER_GEN` den Include `/SCMTMS/INCL_EEW_TOR_ROOT` ein: Zusatzfelder der TOR-Root stehen dort automatisch im Feldkatalog.
- Die EG-Konfiguration `/SCMTMS/WDCC_FRE_ORDER_GEN_GNINF` gibt es in U20 nicht; die General-Data-Formulare heißen z. B. `/SCMTMS/WDCC_FOR_GEN_GNINF` (`FPM_FORM_UIBB_GL2`).
:::

# Kurz prüfen

:::quiz
Frage: Wann stehen neue Zusatzfelder eines BO-Knotens ohne weiteren Schritt im Feldkatalog des UIBB?
- [ ] immer nach Aktivierung des Appends
- [x] wenn die UI-Struktur der FBI View die Extension Includes des Knotens einbindet
- [ ] erst nach Anlage eines OTR-Texts
- [ ] nur bei transienten Feldern
:::

:::quiz
Frage: Woher kommt ab NW 7.31 der Label-Text eines Zusatzfelds standardmäßig?
- [ ] aus der Konfiguration, direkt eingegeben
- [x] aus dem Datenelement im DDIC
- [ ] aus der Feeder-Klasse
Erklärung: Eigene Texte: OTR-Text mit `SOTR_EDIT`, Zuordnung in der FBI View.
:::

## Karte
Frage: Welche 5 Glieder hat die Kette eines Zusatzfelds vom Datenmodell bis zur Anzeige in TM?
Antwort:
1. Append am Extension Include des BO-Knotens
2. FBI View (verbindet Knoten und UI)
3. Node-UI-Struktur (Feld muss dort ankommen)
4. UIBB-Konfiguration (Feld oder Spalte aufnehmen)
5. sichern und ohne Konfigurationsmodus testen
Quelle: Enhancement Guide 3.3.4, 5.4.1

## Karte
Frage: Wo findet man in einer UIBB-Konfiguration, welche FBI View das UIBB versorgt?
Antwort: Unter General Settings, Knopf **Feeder Class Parameters**.
Erklärung: Dort steht manchmal auch direkt BO und Knoten; dann kann man das Feld gleich am Knoten anlegen.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Was zeigt der Kopf einer FBI View, das man für ein Zusatzfeld braucht?
Antwort: Business Object, Knoten und die Node-UI-Struktur.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Welche FBI View, welcher BO-Knoten und welche UI-Struktur stehen hinter dem Reiter General Data der Freight Order (EG-Beispiel)?
Antwort: FBI View `/SCMTMS/FRE_ORDER_GEN`, `/SCMTMS/TOR` Knoten ROOT, UI-Struktur `/SCMTMS/S_UI_FRE_ORDER_GEN`.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Wann stehen Zusatzfelder eines BO-Knotens automatisch im Feldkatalog des UIBB?
Antwort: Wenn die UI-Struktur der FBI View die Extension Includes des Knotens automatisch einbindet.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Welche 2 Wege gibt es, wenn die UI-Struktur die Zusatzfelder des BO-Knotens nicht enthält?
Antwort:
- Extension Include des Knotens in die UI-Struktur aufnehmen
- eigenes Append in der UI-Struktur nur mit den nötigen Feldern
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Welchen Nachteil hat es, den ganzen Extension Include des BO-Knotens in die UI-Struktur aufzunehmen?
Antwort: Alle späteren Zusatzfelder des Knotens laufen mit, auch wenn das UIBB sie nicht braucht; das kann die UI-Performance belasten.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Woher kommt ab NW 7.31 der Label-Text eines Zusatzfelds auf der FPM-Oberfläche?
Antwort: Aus dem Datenelement (DDIC); direkt in der Konfiguration kann man ihn nicht mehr eingeben.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Wie bekommt ein Zusatzfeld einen eigenen, übersetzbaren Label-Text?
Antwort: OTR-Text mit `SOTR_EDIT` anlegen und dem Feld in der FBI View zuordnen.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Welche 6 Schritte nennt der Community-Blog für Zusatzfelder in der FU-Stufen-Sicht des Transportation Cockpits?
Antwort:
1. UI-Struktur finden
2. UI-Struktur per Append erweitern
3. Web-Dynpro-Konfiguration finden
4. neue Spalten aufnehmen
5. View Exit finden
6. View Exit erweitern (Felder per Code füllen)
Quelle: SAP Community Blog "How to add custom fields to the Transportation Cockpit" (2019)

## Karte
Frage: Wo stehen neue Zusatzfelder, wenn man in einer Listen-Konfiguration (z. B. im Cockpit) **Add Column** wählt?
Antwort: Am Ende der Feldliste; danach Bezeichnung, Länge und Reihenfolge in den Properties anpassen.
Erklärung: Die Änderung liegt im Component Customizing und lässt sich mit "Delete Customizing" wieder entfernen.
Quelle: SAP Community Blog "How to add custom fields to the Transportation Cockpit" (2019)

## Karte
Frage: Wie füllt man im Blog-Beispiel ein Zusatzfeld im Cockpit, das nicht aus einem BO-Feld kommt?
Antwort: Im View Exit der FBI View per Code.
Erklärung: Das Feld steht dann nur in der UI-Struktur (Append), nicht am BO-Knoten.
Quelle: SAP Community Blog "How to add custom fields to the Transportation Cockpit" (2019)

## Karte
Frage: Welche FBI View und welche UI-Struktur stehen hinter der FU-Stufen-Sicht des Transportation Cockpits?
Antwort: FBI View `/SCMTMS/PLN_FU_SHP`, UI-Struktur `/SCMTMS/S_UI_PLN_FU_SHP`.
Erklärung: Der Community-Blog schreibt die Struktur ohne `S_`; in U20 gibt es nur `/SCMTMS/S_UI_PLN_FU_SHP`.
Quelle: U20 Mandant 510 gesehen (WDY_CONFIG_DATA, DD02L, 11.12.2026); SAP Community Blog (2019)

## Karte
Frage: Kommen Zusatzfelder der TOR-Root automatisch in die UI-Struktur `/SCMTMS/S_UI_FRE_ORDER_GEN`?
Antwort: Ja, sie bindet den Extension Include `/SCMTMS/INCL_EEW_TOR_ROOT` ein.
Quelle: U20 Mandant 510 gesehen (DD03L, 11.12.2026)
