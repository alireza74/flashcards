---
bereich: SAP TM > Technik > UI
lektion: T073 FPM: Feeder-Klassen
nummer: T073
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.1.2; U20 Mandant 510 gesehen
---

# Lernziel

Du weißt, was eine Feeder-Klasse für ein GUIBB leistet, welche Methoden im FPM Event Loop wann laufen und warum TM generische Feeder nutzt.

# Wozu eine Feeder-Klasse?

Ein GUIBB weiß nicht, welche Daten es zeigt. Diese anwendungsspezifischen Informationen liefert die Anwendung über eine **Feeder-Klasse**. Sie implementiert ein vordefiniertes Interface mit festen Methoden und Signaturen; so ist die Kommunikation zwischen Anwendung und GUIBB einheitlich.

Mit der Feeder-Klasse

- liefert die Anwendung den **Feldkatalog** für Design Time und Laufzeit,
- liefert sie die **Daten** zur Laufzeit,
- nimmt sie **Änderungen** auf dem UI an (Aufruf der Middleware),
- behandelt sie **Benutzeraktionen** (Events) (Aufruf der Middleware),
- liefert sie **Feldsteuerung** (Sichtbarkeit, Änderbarkeit).

Der UI-Administrator oder -Designer legt dazu Layouts als **Web-Dynpro-Konfiguration** für die Standard-GUIBBs an und setzt sie in einer **Anwendungskonfiguration** zusammen.

:::important Konfiguration statt Modifikation
Traditionell liefert der Entwickler mehrere Web-Dynpro-Komponenten mit festen View-Layouts; kundenspezifische Varianten brauchen dann Modifikationen. Mit FPM passt man die Oberfläche per Konfiguration an. Wo GUIBBs nicht reichen, gibt es zusätzlich **Freestyle-UIBBs**.
:::

# Event Loop und Feeder-Methoden

Benutzeraktionen sind **FPM-Events**. Sie laufen durch ein FPM-Phasenmodell, den **Event Loop**. Darin ruft FPM die Methoden des Feeder-Interfaces, beim Form GUIBB `IF_FPM_GUIBB_FORM`.

| Methode | Wann | Aufgabe |
|---|---|---|
| `INITIALIZE` | beim Anlegen des Formulars, als erste Feeder-Methode | Initialisieren |
| `GET_DEFINITION` | zur Konfiguration | Felder mit Eigenschaften und Actions (FPM-Events) liefern |
| `FLUSH` | als erste Methode in jedem Event Loop | geänderte Daten an andere Komponenten weitergeben |
| `PROCESS_EVENT` | im Event Loop (FPM PROCESS_EVENT) | Event verarbeiten; kann es abbrechen oder verschieben |
| `GET_DATA` | im Event Loop (FPM PROCESS_BEFORE_OUTPUT) | Formulardaten nach der Verarbeitung festlegen |

```diagram
INITIALIZE : beim Anlegen des Formulars
> Benutzer löst FPM-Event aus
FLUSH : geänderte Daten weitergeben
PROCESS_EVENT : Event verarbeiten, ggf. abbrechen
GET_DATA : Daten für die Ausgabe
```

`FLUSH` läuft bei jedem FPM-Event, also auch bei jedem Roundtrip, den das Formular selbst auslöst.

In U20 sieht man die Signaturen im Interface `IF_FPM_GUIBB_FORM`: `INITIALIZE` ist ein Alias auf `IF_FPM_GUIBB~INITIALIZE`; `FLUSH` bekommt `IT_CHANGE_LOG` und `IS_DATA`, `PROCESS_EVENT` bekommt `IO_EVENT` (`CL_FPM_EVENT`) und gibt `EV_RESULT` zurück, `GET_DATA` ändert u. a. `CS_DATA` und `CT_FIELD_USAGE`, `GET_DEFINITION` liefert `EO_FIELD_CATALOG` (`CL_ABAP_STRUCTDESCR`).

# Individuell oder generisch?

Zwei Wege, eine FPM-Anwendung zu bauen:

1. **Individuelle Feeder-Klassen:** jedes GUIBB hat seine eigene Klasse.
2. **Generische Feeder-Klassen:** sie bekommen den Kontext über **Feeder-Parameter**.

TM hat Weg 2 gewählt. Vorteil: Die Feeder sind nur einmal implementiert (hohe Wiederverwendung), und Erweiterungen der Feeder-Logik betreffen weniger Klassen.

In U20 bindet das Interface `/BOFU/IF_FBI_GUIBB_FEEDER` (FBI) sowohl `IF_FPM_GUIBB_FORM` als auch `IF_FPM_GUIBB_LIST` ein; die Klasse `/BOFU/CL_FBI_GUIBB_FEEDER` implementiert `IF_FPM_GUIBB_FORM`. Mehr zu FBI folgt in T075.

# Kurz prüfen

:::quiz
Frage: Welche Feeder-Methode ruft FPM als erste in jedem Event Loop?
- [ ] `INITIALIZE`
- [x] `FLUSH`
- [ ] `GET_DATA`
- [ ] `GET_DEFINITION`
Erklärung: `INITIALIZE` läuft beim Anlegen des Formulars, vor dem Event Loop.
:::

:::quiz
Frage: Welchen Weg für Feeder-Klassen hat SAP TM gewählt?
- [ ] je GUIBB eine eigene Feeder-Klasse
- [x] generische Feeder-Klassen mit Feeder-Parametern
- [ ] keine Feeder-Klassen, nur Freestyle-UIBBs
:::

## Karte
Frage: Was ist eine Feeder-Klasse im FPM?
Antwort: Die Klasse, über die die Anwendung einem GUIBB die anwendungsspezifischen Informationen liefert; sie implementiert ein vordefiniertes Interface.
Quelle: Enhancement Guide 5.1.2

## Karte
Frage: Welche 5 Aufgaben erfüllt die Anwendung über eine Feeder-Klasse?
Antwort:
- Feldkatalog liefern (Design Time und Laufzeit)
- Daten zur Laufzeit liefern
- UI-Änderungen annehmen
- Benutzeraktionen (Events) behandeln
- Feldsteuerung liefern (Sichtbarkeit, Änderbarkeit)
Quelle: Enhancement Guide 5.1.2

## Karte
Frage: Welches Interface implementiert eine Feeder-Klasse für das Form GUIBB?
Antwort: `IF_FPM_GUIBB_FORM`
Erklärung: Für das List GUIBB gibt es `IF_FPM_GUIBB_LIST`.
Quelle: Enhancement Guide 5.1.2; U20 Mandant 510

## Karte
Frage: Was ist der FPM Event Loop?
Antwort: Das FPM-Phasenmodell, das jedes FPM-Event (Benutzeraktion) durchläuft; darin ruft FPM die Feeder-Methoden.
Quelle: Enhancement Guide 5.1.2

## Karte
Frage: Wann wird die Feeder-Methode `INITIALIZE` gerufen?
Antwort: Zur Laufzeit beim Anlegen des Formulars, als erste Feeder-Methode, die FPM ruft.
Quelle: Enhancement Guide 5.1.2

## Karte
Frage: Was liefert die Feeder-Methode `GET_DEFINITION`?
Antwort: Die verfügbaren Felder mit ihren Eigenschaften und die Liste der Actions (FPM-Events).
Quelle: Enhancement Guide 5.1.2

## Karte
Frage: Wann läuft die Feeder-Methode `FLUSH`, und wofür nutzt man sie?
Antwort: Als erste Methode in jedem Event Loop; um geänderte Formulardaten an andere Komponenten der Anwendung weiterzugeben.
Quelle: Enhancement Guide 5.1.2

## Karte
Frage: Was kann die Feeder-Methode `PROCESS_EVENT` mit einem FPM-Event tun?
Antwort: Es verarbeiten und es abbrechen oder verschieben.
Quelle: Enhancement Guide 5.1.2

## Karte
Frage: Welches FPM-Event wird an die Feeder-Methode `GET_DATA` weitergereicht, und wozu?
Antwort: PROCESS_BEFORE_OUTPUT; um die Formulardaten nach der Eventverarbeitung festzulegen.
Quelle: Enhancement Guide 5.1.2

## Karte
Frage: In welcher Reihenfolge ruft FPM im Event Loop die Feeder-Methoden `GET_DATA`, `FLUSH` und `PROCESS_EVENT`?
Antwort:
1. `FLUSH`
2. `PROCESS_EVENT`
3. `GET_DATA`
Erklärung: `FLUSH` ist laut Guide die erste Methode im Loop; `GET_DATA` gehört zu PROCESS_BEFORE_OUTPUT, also nach der Verarbeitung.
Quelle: Enhancement Guide 5.1.2

## Karte
Frage: Welchen Weg für Feeder-Klassen nutzt SAP TM, und welchen Vorteil hat er?
Antwort: Generische Feeder-Klassen mit Feeder-Parametern; nur einmal implementiert, Erweiterungen in weniger Klassen.
Quelle: Enhancement Guide 5.1.2

## Karte
Frage: Welche FBI-Klasse implementiert in U20 `IF_FPM_GUIBB_FORM`, und welches FBI-Interface bindet Form und List ein?
Antwort: Klasse `/BOFU/CL_FBI_GUIBB_FEEDER`; Interface `/BOFU/IF_FBI_GUIBB_FEEDER`.
Quelle: U20 Mandant 510 gesehen (SEOMETAREL, 11.12.2026)

## Karte
Frage: Wofür gibt es im FPM Freestyle-UIBBs?
Antwort: Für Zwecke, die die GUIBBs nicht abdecken; sie werden individuell gebaut.
Quelle: Enhancement Guide 5.1.2
