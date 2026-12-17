---
bereich: SAP TM > Technik > UI
lektion: T086 FPM-Anwendung kopieren, Einbindung ins Menü
nummer: T086
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.4.8-5.4.9; Anwendung in U20 Mandant 510 gesehen (11.12.2026)
---

# Lernziel

Du kannst eine ganze FPM-Anwendung mit dem FPM Configuration Hierarchy Browser per Deep Copy kopieren und eine Web-Dynpro-Anwendung über `PFCG` ins NWBC-Menü einer Rolle hängen.

# FPM Configuration Hierarchy Browser

Eine FPM-Anwendung besteht aus einer Anwendungskonfiguration und einer Hierarchie von Komponentenkonfigurationen darunter. Der **FPM Configuration Hierarchy Browser** ist selbst eine Web-Dynpro-Anwendung:

```
http://[server]:[port]/sap/bc/webdynpro/sap/fpm_cfg_hierarchy_browser
```

Man gibt die ID einer Anwendungskonfiguration ein (z. B. `ZENH_TOR_UI` aus T085) und bekommt zwei Modi:

- **Browser Mode:** durch die Hierarchie blättern; jede Komponentenkonfiguration ist per Link erreichbar. Gut für den Überblick, welche Konfigurationen eine Anwendung ausmachen.
- **Deep-Copy Mode:** die Hierarchie tief kopieren. Die Kopie ist wieder eine lauffähige FPM-Anwendung.

# Deep Copy

1. **Deep-Copy Mode** einschalten.
2. Mit **Change Affixes** Präfix und Postfix für die neuen IDs festlegen (Vorschlag: Postfix `CP`). Keine Ziel-ID darf schon existieren.
3. In der Spalte **Copy** je Komponentenkonfiguration entscheiden, ob sie kopiert wird.
4. **Start Deep-Copy**, dann Paket und ggf. Transportauftrag angeben.

Ergebnis im Beispiel: neue Anwendungskonfiguration `ZENH_TOR_UI_CP` mit allen kopierten Unterkonfigurationen.

:::pitfall Anwendung oder Konfiguration?
Kopiert wird **nicht die Web-Dynpro-Anwendung**, sondern die **Anwendungskonfiguration**. Das Ergebnis ist eine zweite, alternative Konfiguration derselben Anwendung. Wer eine eigene Anwendung will, legt sie wie in T085 an und ordnet ihr die Kopie als Anwendungskonfiguration zu.
:::

# Anwendung ins NWBC-Menü hängen

Benutzer starten eine Anwendung nicht aus `SE80`. Man nimmt sie ins Menü der Rolle auf, mit der der Benutzer die TM-UI im **NWBC** startet.

```diagram
NWBC : Rolle ablesen
PFCG : Rolle ändern, Reiter Menu
Ordner anlegen : Create Folder, ggf. Unterordner
Insert Node : Web Dynpro Application
NWBC : mit der Rolle starten
```

1. In Transaktion **`NWBC`** ablesen, mit welcher Rolle man die TM-UI startet.
2. In **`PFCG`** diese Rolle im Ändern-Modus öffnen, Reiter **Menu**.
3. Unter Role Menu mit **Create Folder** einen Ordner anlegen, darunter bei Bedarf einen Unterordner.
4. Je Ordner unter **Other Node Details** z. B. Folder Option **As Service Map** setzen. Eine Service Map zeigt die Einträge der nächsten Navigationsebene als Übersicht. Single Top Level gibt es nur beim obersten Ordner.
5. Im Ordner **Insert Node > Web Dynpro Application**: Anwendung `ZENH_TOR_UI`, Application Configuration `ZENH_TOR_UI`, Protokoll HTTPS.
6. Unter Other Node Details der Anwendung z. B. Visibility **Visible**, Launch Application **Standard**.
7. `NWBC` mit der Rolle starten; die Anwendung startet wie jede Standardanwendung.

:::important Bestehender oder neuer Bereich
Die Anwendung kann in einem bestehenden Funktionsbereich des Menüs landen oder, wie im Beispiel, in einem eigenen neuen Ordner.
:::

# Kurz prüfen

:::quiz
Frage: Was entsteht bei einer Deep Copy von `ZENH_TOR_UI` im FPM Configuration Hierarchy Browser?
- [ ] eine neue Web-Dynpro-Anwendung `ZENH_TOR_UI_CP`
- [x] eine alternative Anwendungskonfiguration derselben Anwendung
- [ ] eine Personalisierung der Standardkonfiguration
:::

:::quiz
Frage: Mit welcher Transaktion hängt man eine Web-Dynpro-Anwendung in das NWBC-Menü einer Rolle?
- [ ] `SE80`
- [ ] `NWBC`
- [x] `PFCG`
Erklärung: In `NWBC` liest man nur ab, welche Rolle man nutzt.
:::

## Karte
Frage: Welche 2 Dinge kann der FPM Configuration Hierarchy Browser?
Antwort:
- die Hierarchie der Komponentenkonfigurationen einer FPM-Anwendung anzeigen (Browser Mode)
- eine Deep Copy dieser Hierarchie anlegen (Deep-Copy Mode)
Quelle: Enhancement Guide 5.4.8

## Karte
Frage: Unter welchem Pfad startet man den FPM Configuration Hierarchy Browser?
Antwort: `/sap/bc/webdynpro/sap/fpm_cfg_hierarchy_browser`
Quelle: Enhancement Guide 5.4.8

## Karte
Frage: Was gibt man auf dem Einstiegsbild des FPM Configuration Hierarchy Browser ein?
Antwort: Die ID einer Anwendungskonfiguration (z. B. `ZENH_TOR_UI`).
Quelle: Enhancement Guide 5.4.8

## Karte
Frage: Wozu dient Change Affixes im Deep-Copy Mode?
Antwort: Präfix und Postfix für die IDs der kopierten Komponentenkonfigurationen festlegen (Vorschlag: Postfix `CP`).
Erklärung: Keine Ziel-ID darf schon existieren.
Quelle: Enhancement Guide 5.4.8

## Karte
Frage: Wie schließt man im Deep-Copy Mode eine Komponentenkonfiguration vom Kopieren aus?
Antwort: In der Spalte Copy das Flag zurücksetzen.
Quelle: Enhancement Guide 5.4.8

## Karte
Frage: In welcher Reihenfolge läuft eine Deep Copy im FPM Configuration Hierarchy Browser?
Antwort:
1. Deep-Copy Mode einschalten
2. Change Affixes festlegen
3. in der Spalte Copy wählen
4. Start Deep-Copy, Paket und ggf. Transportauftrag angeben
Quelle: Enhancement Guide 5.4.8

## Karte
Frage: Was kopiert die Deep Copy genau: die Web-Dynpro-Anwendung oder die Anwendungskonfiguration?
Antwort: Die Anwendungskonfiguration; das Ergebnis ist eine alternative Konfiguration derselben Anwendung.
Quelle: Enhancement Guide 5.4.8

## Karte
Frage: Wie bekommt die Deep-Copy-Kopie eine eigene Web-Dynpro-Anwendung?
Antwort: Neue Anwendung anlegen (wie in 5.4.7) und ihr die Kopie (z. B. `ZENH_TOR_UI_CP`) als Anwendungskonfiguration zuordnen.
Quelle: Enhancement Guide 5.4.8

## Karte
Frage: Mit welcher Transaktion nimmt man eine eigene Web-Dynpro-Anwendung ins NWBC-Menü einer Rolle auf?
Antwort: `PFCG`, Reiter Menu der Rolle
Quelle: Enhancement Guide 5.4.9

## Karte
Frage: Wofür ist die Transaktion `NWBC` beim Einbinden einer eigenen Anwendung?
Antwort: Ablesen, mit welcher Rolle man die TM-UI startet; am Ende die Anwendung mit dieser Rolle starten.
Quelle: Enhancement Guide 5.4.9

## Karte
Frage: Welchen Knotentyp wählt man in `PFCG` unter Insert Node für eine FPM-Anwendung, und welche Angaben braucht er?
Antwort: Web Dynpro Application; Anwendung, Beschreibung, Application Configuration, Protokoll HTTPS.
Quelle: Enhancement Guide 5.4.9

## Karte
Frage: Was bewirkt die Folder Option "As Service Map" bei einem Ordner im Rollenmenü?
Antwort: Der Ordner zeigt im NWBC eine Übersicht mit den Einträgen der nächsten Navigationsebene.
Quelle: Enhancement Guide 5.4.9
