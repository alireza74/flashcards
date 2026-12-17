---
bereich: SAP TM > Technik
lektion: T071 Implizite Erweiterungen: Pre-, Post- und Overwrite-Methoden
nummer: T071
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 4.5; U20 Mandant 510 gesehen
---

# Lernziel

Du weißt, welche impliziten Erweiterungsoptionen ABAP bietet, wann man sie vorsichtig einsetzt und wie man eine Pre-, Post- oder Overwrite-Methode an einer TM-Klasse anlegt.

# Was sind implizite Erweiterungen?

Implizite Erweiterungsoptionen gibt es in ABAP-Programmen an festen Stellen, ohne dass SAP sie eigens vorgesehen hat. Beispiele:

- am Ende eines Includes
- am Ende einer Strukturdefinition (`types`, `data`, `constants`, `statics`)
- am Anfang und am Ende einer Methode oder eines Funktionsbausteins
- Ersetzen einer Methodenimplementierung durch eine **Overwrite-Methode**

Sie sind sehr mächtig, weil sie Standardcode verändern. Manchmal sind sie der einzige Weg, z. B. um eine Typ- oder Datendefinition hinzuzufügen. Sonst empfiehlt SAP **BAdIs**, weil diese eine definierte Schnittstelle haben.

:::pitfall Mit Vorsicht einsetzen
- Man braucht Detailwissen über den Anwendungscode, um die richtige Stelle zu finden.
- Methoden ohne stabile Schnittstelle können ihre Signatur ändern. Nutzt eine Pre- oder Post-Methode einen Parameter, der wegfällt, gibt es Probleme.
- Nach Updates kann ein Enhancement-SPAU nötig werden, um Konflikte mit den Enhancement Implementations zu analysieren.
- Kopiert man Standardcode in eine Overwrite-Methode, kommen Änderungen und Korrekturen am Standardteil nicht mehr an.
:::

# Pre, Post, Overwrite

Klassen und Interfaces lassen sich um drei Arten von Methoden erweitern:

| Art | Wann läuft sie? |
|---|---|
| Pre-Methode | vor der Originalimplementierung |
| Post-Methode | nach der Originalimplementierung |
| Overwrite-Methode | statt der Originalimplementierung (ersetzt sie komplett) |

# Schritte am Beispiel

Beispiel des Guides: Pre-Methode an `/SCMTMS/CL_TOR_A_CONFIRM`, Methode `EXECUTE`. Die Schritte gelten für jede Klasse und für alle drei Arten.

```diagram
Klasse anzeigen : SE24, SE80 oder /BOBF/CONF_UI, /BOBF/CUST_UI
Class > Enhance (Shift+F4) : Enhancement Implementation, Kurztext, Paket
Methode in der Methodenliste markieren
Edit > Enhancement Operations > Insert Pre-Method : Zugriff auf private/protected erlauben?
Button in Spalte PreExit anklicken, Code schreiben
Sichern und aktivieren
```

1. **Klasse anzeigen:** mit `SE24`, wenn die Klasse bekannt ist, oder `SE80`. Zu den Klassen von Actions, Determinations und Validations führen `/BOBF/CONF_UI` und `/BOBF/CUST_UI`.
2. **Erweiterungsmodus:** Menü Class > Enhance (Shift+F4). Im ersten Popup Name und Kurztext der Enhancement Implementation (Beispiel `ZENH_DEMO_IMPL_ENH`), im zweiten das Paket (Beispiel `$TMP`).
3. **Methode markieren**, hier `EXECUTE`.
4. **Operation wählen:** Edit > Enhancement Operations > Insert Pre-Method. Im selben Menü gibt es Post- und Overwrite-Methode; die letzten drei Einträge löschen vorhandene Pre-, Post- und Overwrite-Methoden wieder. Danach fragt ein Popup, ob die Erweiterung auf private und protected Komponenten der Originalklasse zugreifen darf.
5. **Button:** In der Methodenliste erscheint ein Button in der Spalte PreExit, PostExit oder OverwriteExit.
6. **Implementieren:** Button anklicken und den Code schreiben.
7. **Sichern und aktivieren** der Enhancement Implementation.

:::important Empfehlung des Guides
Den Erweiterungscode in eigene lokale Klassenmethoden legen und im Enhancement nur deren Aufruf. Das schafft Transparenz für Kunden, Partner und SAP bei Problemanalyse und Support und gibt einen Überblick über den eigenen Code.
:::

# Im System (U20)

Welche Erweiterungen an einer Klasse hängen, zeigen die Tabellen `ENHOBJ` (Erweiterung zu Objekt) und `ENHHEADER` (Feld `ENHTOOLTYPE`).

Beispiel in U20: Die Enhancement Implementation `Z4FLOW_IM_ENH_TRQ_ICPY_DET_SCH` (Paket `Z4FLOW_ENH_IMPLICIT`, Art `HOOK_IMPL`) sitzt am **Anfang** der Methode `DETERMINE_SCHEDULE_LINE` der Klasse `/SCMTMS/CL_TRQ_ICPY_TRQ_REQSRV`. Das ist keine Pre-Methode, sondern die implizite Option "am Anfang einer Methode":

```abap
ENHANCEMENT 1  .
  IF is_root-trq_type = 'ZIBD' ...      " nur eigener TRQ-Typ
    READ TABLE mt_schedule_line_key ... " eigene Suche
    IF sy-subrc = 0.
      ev_key = ...
      RETURN.                           " Standardlogik überspringen
    ENDIF.
  ENDIF.
ENDENHANCEMENT.
```

Eine zweite Erweiterung, `Z_KEK_TEST` an `/SCMTMS/CL_CMN_HELPER_SERVICE`, hat die Art `CLASENH` (Klassenerweiterung).

# Kurz prüfen

:::quiz
Frage: Was macht eine Overwrite-Methode?
- [ ] Sie läuft nach der Originalmethode.
- [x] Sie ersetzt die komplette Originalimplementierung zur Laufzeit.
- [ ] Sie ändert nur die Signatur der Methode.
:::

:::quiz
Frage: Was empfiehlt SAP statt impliziter Erweiterungen, wo es möglich ist?
- [ ] Modifikationen am Standardcode
- [x] BAdIs, weil sie eine definierte Schnittstelle haben
- [ ] Overwrite-Methoden mit kopiertem Standardcode
:::

## Karte
Frage: Welche 4 impliziten Erweiterungsoptionen nennt der Enhancement Guide als Beispiele?
Antwort:
- am Ende eines Includes
- am Ende einer Strukturdefinition (types, data, constants, statics)
- am Anfang und am Ende einer Methode oder eines Funktionsbausteins
- Ersetzen einer Methodenimplementierung durch eine Overwrite-Methode
Quelle: Enhancement Guide 4.5

## Karte
Frage: Warum empfiehlt SAP, wo möglich, BAdIs statt impliziter Erweiterungen?
Antwort: BAdIs haben eine definierte Schnittstelle.
Erklärung: Implizite Erweiterungen sind manchmal der einzige Weg, z. B. für eine zusätzliche Typ- oder Datendefinition.
Quelle: Enhancement Guide 4.5

## Karte
Frage: Worin unterscheiden sich Pre-, Post- und Overwrite-Methode?
Antwort:
- Pre: läuft vor der Originalimplementierung
- Post: läuft nach der Originalimplementierung
- Overwrite: ersetzt die Originalimplementierung komplett
Quelle: Enhancement Guide 4.5.2

## Karte
Frage: Welches Risiko hat eine Pre- oder Post-Methode an einer Methode ohne stabile Schnittstelle?
Antwort: Die Signatur kann sich ändern; fällt ein genutzter Parameter weg, bricht die Erweiterung.
Quelle: Enhancement Guide 4.5.1

## Karte
Frage: Was verliert man, wenn man Standardcode in eine Overwrite-Methode kopiert und anpasst?
Antwort: Spätere Änderungen und Korrekturen von SAP am Standardteil.
Quelle: Enhancement Guide 4.5.1

## Karte
Frage: Was kann nach Updates bei impliziten Erweiterungen nötig werden?
Antwort: Ein Enhancement-SPAU, um Konflikte mit den Enhancement Implementations zu analysieren.
Quelle: Enhancement Guide 4.5.1

## Karte
Frage: Mit welchem Menüpunkt schaltet man eine Klasse in den Erweiterungsmodus?
Antwort: Class > Enhance (Shift+F4)
Erklärung: Danach Enhancement Implementation mit Kurztext und Paket angeben.
Quelle: Enhancement Guide 4.5.2

## Karte
Frage: Über welchen Menüpfad legt man eine Pre-Methode an einer markierten Methode an?
Antwort: Edit > Enhancement Operations > Insert Pre-Method
Erklärung: Im selben Menü Post- und Overwrite-Methode sowie das Löschen vorhandener Pre-, Post- und Overwrite-Methoden.
Quelle: Enhancement Guide 4.5.2

## Karte
Frage: Was fragt das Popup nach der Wahl einer Enhancement Operation (Pre, Post, Overwrite)?
Antwort: Ob die Erweiterung auf private und protected Komponenten der Originalklasse zugreifen darf.
Quelle: Enhancement Guide 4.5.2

## Karte
Frage: Wo springt man in den Code einer angelegten Pre-, Post- oder Overwrite-Methode?
Antwort: Über den Button in der Spalte PreExit, PostExit oder OverwriteExit der Methodenliste.
Quelle: Enhancement Guide 4.5.2

## Karte
Frage: Wie soll man den Code in impliziten Erweiterungen laut Guide organisieren?
Antwort: In eigenen lokalen Klassenmethoden; im Enhancement steht nur deren Aufruf.
Erklärung: Mehr Transparenz bei Problemanalyse und Support, besserer Überblick über eigenen Code.
Quelle: Enhancement Guide 4.5.2

## Karte
Frage: In welchen 2 Tabellen sieht man, welche Erweiterungen an einer Klasse hängen und welcher Art sie sind?
Antwort:
- `ENHOBJ`: Enhancement Implementation zu Objekt (z. B. Klasse, Methode)
- `ENHHEADER`: Art in `ENHTOOLTYPE` (z. B. `HOOK_IMPL`, `CLASENH`)
Quelle: U20 Mandant 510 gesehen (11.12.2026)

## Karte
Frage: Was macht die implizite Erweiterung `Z4FLOW_IM_ENH_TRQ_ICPY_DET_SCH` in U20?
Antwort: Sie sitzt am Anfang von `DETERMINE_SCHEDULE_LINE` der Klasse `/SCMTMS/CL_TRQ_ICPY_TRQ_REQSRV` und verlässt für TRQ-Typ `ZIBD` bei Treffer die Methode mit `RETURN`.
Erklärung: Art `HOOK_IMPL`, also die Option "Anfang einer Methode", keine Pre-Methode.
Quelle: U20 Mandant 510 gesehen (ENHO, 11.12.2026)
