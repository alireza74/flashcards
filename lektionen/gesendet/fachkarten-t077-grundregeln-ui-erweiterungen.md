---
bereich: SAP TM > Technik > UI
lektion: T077 Grundregeln für UI-Erweiterungen
nummer: T077
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.3
---

# Lernziel

Du weißt, wie man in SAP TM eine UI-Konfiguration findet, wo man Erweiterungen anlegt, wie sie transportiert und gelöscht werden und welche Voraussetzungen gelten.

# Grundsätze

- Einfache Erweiterungen gehen idealerweise **ohne Coding**. Komplexere brauchen Code, z. B. in Exit-Klassen (T076).
- Jede TM-Oberfläche besteht aus **UIBBs**. Jeder UIBB hat eine Konfiguration, die Kunden und Partner anpassen können.
- Die **Standardkonfiguration bleibt unberührt**. Erweiterungen legt man z. B. im Entwicklungssystem an und transportiert sie weiter. Der Mandant muss Entwicklung und Transport von Konfigurationen erlauben.
- Erweiterungen lassen sich **löschen**. Danach gilt wieder die Standardkonfiguration.

# Weg 1: Technical Help

Ab TM 9.0: Oberfläche starten, im gewünschten Bereich **rechte Maustaste** -> **Technical Help**. Man startet das UI dazu aus dem SAP-Benutzermenü oder aus NWBC.

| Abschnitt | Inhalt |
|---|---|
| Application (Reiter Web Dynpro Application) | Link zur Anwendungskonfiguration |
| Start Component | führende WDCC mit drei Links: Component Configuration, Component Customizing, Personalization |
| Current View | Component Configuration und Component Customizing der markierten Komponente |

:::important Erweitern nur im Component Customizing
Die **Component Configuration** zeigt nur den Standardinhalt. Nur im **Component Customizing** sieht man eigene Erweiterungen, und nur dort legt man sie an.
:::

:::pitfall SICF-Service
In `SICF` muss der Service unter sap > bc > webdynpro > sap > customize_component aktiv sein. Sonst kann man keine UI-Erweiterungen anlegen. Aktivieren lässt man ihn vom Systemadministrator.
:::

# Weg 2: URL-Parameter sap-config-mode

Beim UI aus dem SAP-Menü (standalone) hängt man `&sap-config-mode=X` an die URL. Ein Leerwert statt `X` schaltet den Modus wieder ab. In NWBC funktioniert das laut Guide nicht.

```diagram
UI aus dem Benutzermenü im Browser starten
> &sap-config-mode=X an die URL
Orangefarbener Balken : Customizing Mode
> Show Customizable Areas
Schraubenschlüssel am UIBB anklicken
Configuration Editor für diesen UIBB
```

Ein UIBB kann weitere UIBBs enthalten. Dann navigiert man im Configuration Editor weiter zur gewünschten Unterkonfiguration.

# Erstes Component Customizing anlegen

Ist eine UIBB-Konfiguration noch nicht erweitert, meldet der Editor: **Object Component Customizing xyz does not exist**. Dann:

1. Knopf **New**,
2. Beschreibung eingeben,
3. Transportauftrag zuordnen oder neu anlegen.

| Was | Art | Transport |
|---|---|---|
| Erweiterung einer bestehenden Konfiguration | Customizing (Erweiterung eines Standardobjekts) | Transportauftrag beim Anlegen |
| ganz neuer UIBB (eigene Konfiguration, FBI View ...) | neues Objekt im eigenen Paket | Workbench-Auftrag |

# Werkzeug WD_ANALYZE_CONFIG_COMP

Transportieren und Löschen von Component Customizing geht auch über die Web-Dynpro-Anwendung `WD_ANALYZE_CONFIG_COMP` (`/sap/bc/webdynpro/sap/wd_analyze_config_comp`, Server und Port ergänzen).

- Auswahl nach Component Name, Configuration Name oder Author.
- Beispiele Freight Order: `/SCMTMS/WDCC_FRE_ORD*` für UIBB-Konfigurationen, `/SCMTMS/FRE_ORD_*` für FBI Views.
- Knöpfe **Delete** (nach Bestätigung) und **Transport**.
- **Goto Personalization**: Personalisierungssätze; je Benutzer `User Scope = U`, für alle Benutzer `User = *` und `User Scope = A`.
- **Start Configuration Editor**: Editor im Customizing-Modus.

# Kurz prüfen

:::quiz
Frage: Wo legt man eine Erweiterung zu einer Standard-UIBB-Konfiguration an?
- [ ] in der Component Configuration
- [x] im Component Customizing
- [ ] in der Personalization
Erklärung: Die Component Configuration zeigt nur den Standard.
:::

:::quiz
Frage: Was passiert, wenn man eine Erweiterung einer Konfiguration löscht?
- [ ] Die Oberfläche ist leer, bis man neu konfiguriert.
- [x] Die Standardkonfiguration gilt wieder.
- [ ] Die Standardkonfiguration wird mitgelöscht.
:::

## Karte
Frage: Was passiert bei einer UI-Erweiterung in SAP TM mit der Standardkonfiguration des UIBB?
Antwort: Sie bleibt unberührt; die Erweiterung liegt getrennt und kann transportiert oder wieder gelöscht werden.
Quelle: Enhancement Guide 5.3

## Karte
Frage: Wie kommt man ab TM 9.0 von einer laufenden Oberfläche zu ihren Konfigurationen?
Antwort: Rechte Maustaste auf den UI-Bereich -> Technical Help.
Quelle: Enhancement Guide 5.3

## Karte
Frage: Welche 3 Links bietet die Technical Help im Abschnitt Start Component?
Antwort:
- Component Configuration
- Component Customizing
- Personalization
Quelle: Enhancement Guide 5.3

## Karte
Frage: Worin unterscheiden sich Component Configuration und Component Customizing?
Antwort: Die Component Configuration zeigt nur den Standard; nur im Component Customizing sieht man Erweiterungen und legt sie an.
Quelle: Enhancement Guide 5.3

## Karte
Frage: Welcher Service muss in `SICF` aktiv sein, damit man UI-Erweiterungen anlegen kann?
Antwort: Der Service unter sap > bc > webdynpro > sap > customize_component.
Erklärung: Aktivieren lässt man ihn vom Systemadministrator.
Quelle: Enhancement Guide 5.3

## Karte
Frage: Mit welchem URL-Parameter schaltet man eine TM-Oberfläche in den Customizing-Modus?
Antwort: `&sap-config-mode=X`
Erklärung: Leerwert statt `X` schaltet ab; laut Guide nicht für UIs in NWBC.
Quelle: Enhancement Guide 5.3

## Karte
Frage: Woran erkennt man im Customizing-Modus die konfigurierbaren UIBBs?
Antwort: Nach Klick auf Show Customizable Areas tragen sie ein Schraubenschlüssel-Symbol; ein Klick darauf öffnet den Configuration Editor.
Quelle: Enhancement Guide 5.3

## Karte
Frage: Was bedeutet die Meldung "Object Component Customizing xyz does not exist" im Configuration Editor, und was tut man?
Antwort: Die UIBB-Konfiguration ist noch nicht erweitert; man legt das Component Customizing mit New an (Beschreibung, Transportauftrag).
Quelle: Enhancement Guide 5.3

## Karte
Frage: Worin unterscheidet sich die Erweiterung einer bestehenden Konfiguration von einem ganz neuen UIBB?
Antwort:
- Erweiterung: gilt als Customizing eines Standardobjekts
- neuer UIBB (Konfiguration, FBI View ...): neue Objekte im eigenen Paket, Workbench-Auftrag
Quelle: Enhancement Guide 5.3

## Karte
Frage: Mit welcher Web-Dynpro-Anwendung transportiert oder löscht man Component Customizing?
Antwort: `WD_ANALYZE_CONFIG_COMP`
Quelle: Enhancement Guide 5.3

## Karte
Frage: Mit welchem Suchmuster findet man in `WD_ANALYZE_CONFIG_COMP` die UIBB-Konfigurationen bzw. die FBI Views der Freight-Order-UI?
Antwort: `/SCMTMS/WDCC_FRE_ORD*` für UIBB-Konfigurationen, `/SCMTMS/FRE_ORD_*` für FBI Views.
Quelle: Enhancement Guide 5.3

## Karte
Frage: Woran erkennt man in den Personalisierungssätzen, ob ein Satz für einen Benutzer oder für alle gilt?
Antwort: Ein Benutzer: `User` = Benutzername, `User Scope = U`; alle Benutzer: `User = *`, `User Scope = A`.
Quelle: Enhancement Guide 5.3
