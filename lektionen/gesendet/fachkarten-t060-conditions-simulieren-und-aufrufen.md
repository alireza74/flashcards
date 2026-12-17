---
bereich: SAP TM > Technik
lektion: T060 Conditions simulieren und im Code aufrufen
nummer: T060
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 4.3.6-4.3.7; SAP-Hilfe S/4HANA 2025 FPS02 "Condition", "Definition of Conditions"; U20 Mandant 510 (/SCMTMS/CL_COND_OL)
---

# Lernziel

Nach dieser Lektion kannst du eine Condition vor dem Einsatz simulieren, in BRF+ ihren Status prüfen und eine Condition aus eigenem ABAP-Code mit `/SCMTMS/CL_COND_OL=>PROC_CONDITIONS` aufrufen.

# Warum simulieren?

Eine neue Condition soll erst geprüft werden, bevor sie produktiv wirkt. Die Simulation zeigt, ob sie fachlich das Erwartete liefert, und verhindert so Inkonsistenzen und falsche Ergebnisse.

Wichtig dabei: Die Entscheidungstabelle wird **von oben nach unten** abgearbeitet. Die erste Zeile, deren Werte passen, liefert die Ausgabe. Die Reihenfolge der Zeilen zählt also - genau das prüft man mit einer Simulation.

# Weg 1: in der Conditions-Oberfläche

Seit TM 9.0 startet man die Simulation direkt aus der Conditions-Oberfläche.

```diagram
Start Simulation : Hauptbild der Condition
Continue : letzte aktive Version oder Version zu Datum/Uhrzeit
Eingabewerte eingeben : z. B. eine Kombination aus der Entscheidungstabelle
Execute
Ergebnis : z. B. gefundene FUB-Regel
```

Im Beispiel des Guides liefert die Condition für Produkt und Speditionsauftragsart die passende FUB-Regel.

# Weg 2: direkt in BRF+

BRF+ ist das technische Framework hinter den TM-Conditions. Die TM-Oberfläche bindet für die Simulation nur die BRF+-Bildteile ein; die Schritte sind dieselben.

1. Transaktion `BRF+` starten.
2. Reiter **Repository**, Auswahl **Show: My Applications**. Die Condition liegt als **Function** in einer BRF+-Application.
3. Im Teilbaum **Functions** die Condition doppelklicken (Beispiel `DEMO_FUBR_COND`).
4. Status **Active** mit grüner Ampel: Condition ist aktiv und nutzbar. Sonst **Activate** drücken.
5. **Start Simulation**: Die Eingabefelder entsprechen den Inputs der Condition, also ihren DADs.

:::important
Erst die aktive Condition ist laut Guide bereit zum Simulieren oder Ausführen.
:::

# Condition im Code aufrufen

Die Klasse `/SCMTMS/CL_COND_OL` kapselt den BRF+-Aufruf. Ihre Methode `PROC_CONDITIONS` (public, statisch) nimmt BO-Instanzschlüssel und Condition-IDs und gibt je Instanz das Ergebnis zurück.

Kern des Beispielreports `ZREP_COND_TEST` aus dem Guide:

```abap
ls_bo_inst_key-key = '4D08C62BC9015E16E10000000A421A6A'. " TRQ-Instanz
APPEND ls_bo_inst_key TO lt_bo_inst_key.
ls_condition_id-condition_id = 'DEMO_FUBR_COND'.
APPEND ls_condition_id TO lt_condition_id.
CALL METHOD /scmtms/cl_cond_ol=>proc_conditions
  EXPORTING it_boinst_key  = lt_bo_inst_key
            it_cond_id     = lt_condition_id
            iv_do_not_return_no_hits = abap_true
  IMPORTING et_bokey_cond_result = lt_cond_result
  CHANGING  co_message     = co_message.
```

| Parameter | Typ |
|---|---|
| `IT_BOINST_KEY` | `/BOBF/T_FRW_KEY` |
| `IT_COND_ID` | `/SCMTMS/T_CONDITION_ID` |
| `ET_BOKEY_COND_RESULT` | `/SCMTMS/T_BOID_COND_RESULT` |
| `CO_MESSAGE` | `REF TO /BOBF/IF_FRW_MESSAGE` |

In U20 hat die Methode außerdem `IV_COND_ID` als Import und löst `/SCMTMS/CX_COND_PROCESSING` aus.

Voraussetzung im Beispiel: Die Condition ist der Speditionsauftragsart zugeordnet (siehe T059).

# Debuggen

Wer sehen will, wie eine Condition zur Laufzeit läuft, setzt einen Breakpoint in `PROC_CONDITIONS`. Von dort ruft die Methode weitere Methoden derselben Klasse auf; dort setzt man weitere Breakpoints. Der Beispielreport hat dafür `BREAK-POINT` vor und nach dem Aufruf.

# Quiz

:::quiz
Frage: Welche Methode ruft man, um eine Condition aus eigenem Code auszuführen?
- [ ] `/SCMTMS/CL_COND_OL=>SIMULATE`
- [x] `/SCMTMS/CL_COND_OL=>PROC_CONDITIONS`
- [ ] `/BOBF/IF_TRA_SERVICE_MANAGER~DO_ACTION`
:::

:::quiz
Frage: Woran erkennt man in BRF+, dass eine Condition nutzbar ist?
- [x] Status Active mit grüner Ampel
- [ ] Eintrag in `/SCMTMS/C_CN_DAL`
- [ ] Origin `F` in `/SCMTMS/D_CONDDE`
:::

:::quiz
Frage: In welcher Reihenfolge wird eine Entscheidungstabelle ausgewertet?
- [ ] Alle Zeilen, das Ergebnis wird summiert
- [x] Von oben nach unten, die erste passende Zeile gilt
- [ ] Von unten nach oben, die letzte passende Zeile gilt
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 4.3.6 "Simulating Conditions", 4.3.7 "Implementing a condition call in your coding".
- SAP-Hilfe S/4HANA 2025 FPS02: "Condition", "Definition of Conditions".
- U20 Mandant 510: Signatur `/SCMTMS/CL_COND_OL=>PROC_CONDITIONS` (gesehen 05.12.2026).

## Karte
Frage: Warum simuliert man eine neue TM-Condition vor dem Einsatz?
Antwort: Um zu prüfen, ob sie fachlich das erwartete Ergebnis liefert, bevor sie produktiv wirkt.
Erklärung: Das beugt Inkonsistenzen und unerwünschten Ergebnissen vor.
Quelle: Enhancement Guide 4.3.6

## Karte
Frage: Wo startet man seit TM 9.0 die Simulation einer Condition?
Antwort: Direkt in der Conditions-Oberfläche, Button **Start Simulation**.
Erklärung: Die TM-Oberfläche bindet die BRF+-Bildteile für die Simulation ein.
Quelle: Enhancement Guide 4.3.6

## Karte
Frage: In welcher Reihenfolge läuft die Simulation einer Condition in der Conditions-Oberfläche ab?
Antwort:
1. Start Simulation
2. Continue (Version wählen)
3. Eingabewerte eingeben
4. Execute
5. Ergebnis ansehen
Quelle: Enhancement Guide 4.3.6

## Karte
Frage: Welche Wahl bietet der Schritt "Continue" bei der Condition-Simulation meist?
Antwort: Letzte aktive Version der Condition oder Version zu einem bestimmten Datum/Uhrzeit.
Quelle: Enhancement Guide 4.3.6

## Karte
Frage: Als welches BRF+-Objekt findet man eine TM-Condition in Transaktion `BRF+`?
Antwort: Als **Function** in einer BRF+-Application (Teilbaum Functions).
Erklärung: Reiter Repository, Auswahl "Show: My Applications".
Quelle: Enhancement Guide 4.3.6

## Karte
Frage: Woran erkennt man in BRF+, dass eine TM-Condition aktiv und nutzbar ist?
Antwort: Status **Active** mit grüner Ampel.
Erklärung: Sonst mit Button Activate aktivieren.
Quelle: Enhancement Guide 4.3.6

## Karte
Frage: Welche Eingabefelder zeigt die BRF+-Simulation einer TM-Condition?
Antwort: Die Inputs der Condition, also die Felder ihrer zugeordneten Data Access Definitions.
Quelle: Enhancement Guide 4.3.6

## Karte
Frage: Wie wertet TM eine BRFplus-Entscheidungstabelle einer Condition aus?
Antwort: Von oben nach unten; die erste Zeile, deren Werte passen, liefert die Ausgabe.
Erklärung: Darum ist die Reihenfolge der Zeilen wichtig.
Quelle: SAP-Hilfe "Definition of Conditions", "Condition"

## Karte
Frage: Welche Klasse kapselt in TM den BRF+-Aufruf einer Condition?
Antwort: `/SCMTMS/CL_COND_OL`
Quelle: Enhancement Guide 4.3.7

## Karte
Frage: Mit welcher Methode führt man eine TM-Condition aus eigenem Code aus?
Antwort: `/SCMTMS/CL_COND_OL=>PROC_CONDITIONS` (statische Methode)
Quelle: Enhancement Guide 4.3.7; U20 Mandant 510

## Karte
Frage: Was fehlt im Aufruf, damit `PROC_CONDITIONS` weiß, welche Condition laufen soll?
```abap
CALL METHOD /scmtms/cl_cond_ol=>proc_conditions
  EXPORTING it_boinst_key = lt_bo_inst_key
            ...
  IMPORTING et_bokey_cond_result = lt_cond_result
  CHANGING  co_message = co_message.
```
Antwort: `it_cond_id = lt_condition_id` - Tabelle der Condition-IDs (`/SCMTMS/T_CONDITION_ID`).
Quelle: Enhancement Guide 4.3.7

## Karte
Frage: In welchem Parameter liefert `PROC_CONDITIONS` das Ergebnis und mit welchem Typ?
Antwort: `ET_BOKEY_COND_RESULT`, Typ `/SCMTMS/T_BOID_COND_RESULT`
Quelle: Enhancement Guide 4.3.7

## Karte
Frage: Wo setzt man einen Breakpoint, um die Ausführung einer TM-Condition zu sehen?
Antwort: In Methode `PROC_CONDITIONS` der Klasse `/SCMTMS/CL_COND_OL`.
Erklärung: Von dort weiter in die aufgerufenen Methoden derselben Klasse.
Quelle: Enhancement Guide 4.3.7

## Karte
Frage: Welche Pushbuttons der Condition-Pflege dienen zum Transport und zum Zurücksetzen von BRFplus-Daten?
Antwort:
- **Transport**: Conditions transportieren
- **Reset BRFplus**: in BRFplus geänderte Datenobjekte zurücksetzen
Quelle: SAP-Hilfe "Condition" (S/4HANA 2025 FPS02)

## Karte
Frage: Welche Felder hat eine Zeile des Ergebnisses von `PROC_CONDITIONS` (Struktur `/SCMTMS/S_BOID_COND_RESULT`), die wichtigsten 4?
Antwort:
- `BOINSTKEY` Schlüssel der BO-Instanz
- `COND_ID` Condition-ID
- `RESULT_SINGLE` Einzelergebnis
- `MULTI_DATA_TAB` mehrere Ergebnisse
Erklärung: Dazu `COND_KEY`, `RESULT_REFERENCE` und `NO_DATA_OBJ_MAINTAINED`. Die Tabelle `/SCMTMS/T_BOID_COND_RESULT` ist sortiert.
Quelle: U20 Mandant 510 gesehen (11.12.2026)

## Karte
Frage: Welchen Default hat der Parameter `IV_DO_NOT_RETURN_NO_HITS` von `/SCMTMS/CL_COND_OL=>PROC_CONDITIONS`?
Antwort: `ABAP_TRUE`
Erklärung: Daneben gibt es den optionalen Import `IV_RETURN_VALUE_NO_HIT`. Was beide genau bewirken, ist in den Quellen nicht beschrieben.
Quelle: U20 Mandant 510 gesehen (11.12.2026)
