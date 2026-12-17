---
bereich: SAP TM > Technik > UI
lektion: T078 Feld auf der Freight-Order-Oberfläche
nummer: T078
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.4.1; U20 Mandant 510 gesehen
---

# Lernziel

Du kannst ein Erweiterungsfeld vom BO-Knoten bis auf den Reiter General Data der Freight-Order-Oberfläche bringen und weißt, wie du dabei UIBB-Konfiguration, FBI View, BO-Knoten und UI-Struktur findest.

# Der Weg im Überblick

Beispiel im Guide: eine neue Gruppe mit 3 Erweiterungsfeldern auf dem Reiter **General Data** der Freight-Order-UI.

```diagram
1-2 UIBB finden : sap-config-mode=X, Schraubenschlüssel
3 Feeder Class Parameters : FBI View oder BO/Knoten
4 FBI View anzeigen : BO, Knoten, UI-Struktur
5 Erweiterungsfelder am Knoten : Append zum Extension Include
6 UI-Struktur prüfen : SE11
7 Gruppe und Felder ins Layout : Form UIBB Schema
8 Label-Texte : DDIC oder OTR
9 Sichern und testen
```

# Schritte 1-4: vom UIBB zum BO-Knoten

1. Freight-Order-UI (Anzeigen) aus dem Benutzermenü starten, `&sap-config-mode=X` an die URL hängen, **Show Customizable Areas**. Alternative in NWBC: Technical Help.
2. Freight Order anzeigen, Reiter **General Data** (ein FORM UIBB), obersten Bereich markieren und den **Schraubenschlüssel** klicken. Der Editor muss im Edit-Modus sein.
3. In der Konfiguration **General Settings** -> **Feeder Class Parameters**. Dort steht der **FBI View** oder direkt **Business Object & Node**. Ist der UIBB direkt einem Knoten zugeordnet, geht es gleich mit Schritt 5 weiter.
4. FBI View anzeigen, um BO und Knoten zu finden: `SE84` > Repository Information System > Web Dynpro > Component Configurations (Name eingeben, F8, markieren, F7, Display Configuration) oder `WD_ANALYZE_CONFIG_COMP`.

| Im Beispiel | Name |
|---|---|
| FBI View | `/SCMTMS/FRE_ORDER_GEN` |
| Business Object, Knoten | `/SCMTMS/TOR`, ROOT |
| Node UI Structure | `/SCMTMS/S_UI_FRE_ORDER_GEN` |

:::pitfall Konfigurationsname aus dem Guide
Der Guide nennt die Form-Konfiguration `/SCMTMS/WDCC_FRE_ORDER_GEN_GNINF`, an anderer Stelle `/SCMTMS/WDCC_FRE_ORDER_GNINF`. In U20 gibt es keinen der beiden Namen. Es gibt `/SCMTMS/WDCC_FRE_ORDER_GEN` (Komponente `FPM_COMPOSITE_UIBB`) und Form-Konfigurationen wie `/SCMTMS/WDCC_FOR_GEN_GNINF` (Komponente `FPM_FORM_UIBB_GL2`). Den richtigen Namen also immer über Schraubenschlüssel oder Technical Help ermitteln.
:::

# Schritte 5-6: Felder im Backend

5. Erweiterungsfelder am Knoten anlegen: eine **Append-Struktur** zum Extension Include, für TOR ROOT `/SCMTMS/INCL_EEW_TOR_ROOT`. Beispiel-Append `ZENH_DEMO_TOR_ROOT` mit `ZENH_ENTRY_DATE` (`/SCMTMS/DATETIME`), `ZENH_PURORG_ID` (`/SCMTMS/PURCH_ORG_ID`) und `ZENH_APPROVED` (`FLAG`).
6. Die UI-Struktur in `SE11` prüfen. Enthält sie das Extension Include schon, stehen die Felder sofort im Feldkatalog des UIBB. Dann geht es mit Schritt 7 weiter.

Fehlt das Include in der UI-Struktur, gibt es zwei Wege:

| Weg | Vorteil | Nachteil |
|---|---|---|
| Extension Include in die UI-Struktur aufnehmen | einfach | möglicher Performance-Overhead durch Felder, die dieser UIBB nicht braucht |
| eigenes Append in der UI-Struktur, nur mit den nötigen Feldern | nur genutzte Felder, kein Overhead durch fremde Erweiterungsfelder | - |

In U20 enthält `/SCMTMS/S_UI_FRE_ORDER_GEN` das Include `/SCMTMS/INCL_EEW_TOR_ROOT` bereits. Schritt 6 ist dort also nicht nötig.

# Schritte 7-9: Layout, Labels, Test

7. In der Konfiguration **Add Group** (Beispiel: Text "Demo Enhancement Group", Zeile 13, Spalte A bis H). Dann im Abschnitt **Form UIBB Schema** -> **Element** -> **Add Element at Next Level**, die Erweiterungsfelder im Popup markieren, OK. Die Reihenfolge ändert man mit **Up**/**Down**, die Eigenschaften im unteren Bereich, z. B. Display Type **Check Box** und Tooltip für das Flag.
8. **Label-Texte**: Ab NW 7.31 gibt man in der Konfiguration keinen Label-Text mehr direkt ein (in NW 7.02 ging das). Das Label kommt aus dem **Datenelement** (DDIC). Eigene, übersetzbare Labels legt man als **OTR-Texte** mit `SOTR_EDIT` an und ordnet sie im FBI View den Erweiterungsfeldern zu.
9. **Save**, ggf. Transportauftrag wählen. Test: Customizing-Modus aus (`sap-config-mode` leer), Freight Order anzeigen, Gruppe prüfen, im Ändern-Modus Werte eingeben, sichern, UI schließen und erneut öffnen. Die Werte müssen gespeichert sein.

# Kurz prüfen

:::quiz
Frage: Wo sieht man in der UIBB-Konfiguration, welcher FBI View dem UIBB zugeordnet ist?
- [ ] im Form UIBB Schema
- [x] unter General Settings -> Feeder Class Parameters
- [ ] in der Personalization
:::

:::quiz
Frage: Wie bekommt ein Erweiterungsfeld ab NW 7.31 ein eigenes, übersetzbares Label?
- [ ] Label-Text direkt in der UIBB-Konfiguration eingeben
- [x] OTR-Text mit `SOTR_EDIT` anlegen und im FBI View dem Feld zuordnen
- [ ] Label in der Personalization setzen
Erklärung: Ohne eigenes Label kommt der Text aus dem Datenelement.
:::

## Karte
Frage: Wo findet man in einer FPM-UIBB-Konfiguration von SAP TM den zugeordneten FBI View?
Antwort: Unter General Settings -> Feeder Class Parameters.
Erklärung: Dort steht ggf. auch direkt Business Object & Node.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Wann kann man bei einer UI-Felderweiterung den FBI View überspringen?
Antwort: Wenn der UIBB in den Feeder Class Parameters direkt einem BO-Knoten zugeordnet ist; dann legt man die Felder gleich an diesem Knoten an.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Zu welchem BO, welchem Knoten und welcher UI-Struktur gehört der FBI View `/SCMTMS/FRE_ORDER_GEN`?
Antwort: BO `/SCMTMS/TOR`, Knoten ROOT, UI-Struktur `/SCMTMS/S_UI_FRE_ORDER_GEN`.
Quelle: Enhancement Guide 5.4.1; U20 Mandant 510 gesehen (`WDY_CONFIG_DATA`: Komponente `/BOFU/FBI_VIEW`)

## Karte
Frage: Wie zeigt man einen FBI View mit `SE84` an?
Antwort: Repository Information System > Web Dynpro > Component Configurations; Namen eingeben, F8, Eintrag markieren, F7, Display Configuration.
Erklärung: Alternative: `WD_ANALYZE_CONFIG_COMP`.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Zu welchem Extension Include legt man ein Append an, um Felder am ROOT der Freight Order (`/SCMTMS/TOR`) zu ergänzen?
Antwort: `/SCMTMS/INCL_EEW_TOR_ROOT`
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Wann stehen neue Erweiterungsfelder ohne weiteren Schritt im Feldkatalog eines TM-UIBB?
Antwort: Wenn die UI-Struktur des FBI View das Extension Include des BO-Knotens enthält.
Erklärung: In U20 enthält `/SCMTMS/S_UI_FRE_ORDER_GEN` das Include `/SCMTMS/INCL_EEW_TOR_ROOT`.
Quelle: Enhancement Guide 5.4.1; U20 Mandant 510 gesehen (`DD03L`)

## Karte
Frage: Welche 2 Wege gibt es, wenn die UI-Struktur das Extension Include nicht enthält?
Antwort:
- Extension Include in die UI-Struktur aufnehmen (einfach, aber möglicher Performance-Overhead)
- eigenes Append in der UI-Struktur nur mit den nötigen Feldern
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Warum kann es die UI-Performance belasten, das ganze Extension Include in die UI-Struktur aufzunehmen?
Antwort: Weil dann auch Erweiterungsfelder für andere Zwecke in der Struktur landen und zur Laufzeit Overhead erzeugen, obwohl dieser UIBB sie nicht braucht.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Wie bringt man Erweiterungsfelder in eine neue Gruppe eines Form UIBB?
Antwort: Add Group; dann im Form UIBB Schema Element -> Add Element at Next Level, Felder im Popup markieren, OK.
Erklärung: Reihenfolge mit Up/Down, Eigenschaften im unteren Bereich.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Woher kommt ab NW 7.31 das Label eines Erweiterungsfelds im FPM-Formular, wenn man nichts weiter tut?
Antwort: Aus dem Datenelement des Felds (DDIC).
Erklärung: In NW 7.02 konnte man den Label-Text direkt in der Konfiguration eingeben.
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Mit welcher Transaktion legt man eigene, übersetzbare Label-Texte für Erweiterungsfelder an, und wo ordnet man sie zu?
Antwort: `SOTR_EDIT` (OTR-Texte); zuordnen im FBI View des UIBB.
Quelle: Enhancement Guide 5.4.1; U20 Mandant 510 gesehen (`TSTC`)

## Karte
Frage: Wie testet man eine neue Feldgruppe auf der Freight-Order-UI?
Antwort:
1. Customizing-Modus aus (`sap-config-mode` leer)
2. Freight Order anzeigen, Gruppe prüfen
3. im Ändern-Modus Werte eingeben, sichern
4. UI schließen, neu öffnen, Werte prüfen
Quelle: Enhancement Guide 5.4.1

## Karte
Frage: Warum soll man die Form-Konfiguration für den Freight-Order-Reiter General Data nicht aus dem Enhancement Guide abschreiben?
Antwort: Der Guide nennt zwei verschiedene Namen, und in U20 gibt es keinen davon; den Namen über Schraubenschlüssel oder Technical Help ermitteln.
Quelle: Enhancement Guide 5.4.1; U20 Mandant 510 gesehen (`WDY_CONFIG_DATA`)
