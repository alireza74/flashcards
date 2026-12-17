---
bereich: SAP TM > Technik
lektion: T051 Eigene Konsistenz-Validation
nummer: T051
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.9; U20 Mandant 510 (/BOBF/VAL_LIST, DD07T, /BOBF/OBM_NODE, SEOMETAREL); T049
---

# Lernziel

Nach dieser Lektion kannst du eine eigene Konsistenz-Validation an einem TM-Knoten anlegen, ihre Auslöser und ihre Wirkung festlegen und sie in U20 finden.

# Was eine Konsistenz-Validation tut

Eine **Konsistenz-Validation** prüft, ob eine Menge von Instanzen eines Knotens konsistent ist. Ihre Implementierung gibt die **fehlerhaften Schlüssel** (failed keys) aller übergebenen Instanzen zurück, die inkonsistent sind.

Eigene Konsistenz-Validations kann man an **erweiterbare Standardknoten** und an **neue Unterknoten** hängen.

Abgrenzung zu T049: Eine Action-Validation prüft, ob eine Action laufen darf. Eine Konsistenz-Validation prüft die **Daten** eines Knotens, ausgelöst durch Änderungen.

# Der Wizard

1. Enhancement Object öffnen, Knoten wählen, Kontextmenü **Create Consistency Validation**. Beispiel im Guide: Unterknoten `ZENH_ROOT_SUBNODE` der Freight Order in `ZENH_TOR`.
2. **Name und Beschreibung**, z. B. `ZENH_DEMO_CONSVAL_BS`.
3. **Implementierungsklasse**, z. B. `ZCL_ENH_V_DEMO_VAL_BS`. Sie muss `/BOBF/IF_FRW_VALIDATION` implementieren.
4. **Request Nodes** pflegen (siehe unten).
5. **Impact** pflegen (siehe unten).
6. **Complete**.
7. Logik in der Implementierungsklasse programmieren.

# Request Nodes: wann sie läuft

Die Validation läuft **automatisch**, sobald eine Triggerbedingung eines ihrer Request Nodes erfüllt ist. Der Wizard zeigt alle Knoten, die per **Assoziation** mit dem Knoten verbunden sind. Je Knoten setzt man das Häkchen "Request Node" und wählt **Create**, **Update** oder **Delete**.

Beispiel: `ZENH_ROOT_SUBNODE` mit Create und Update. Die Validation läuft also, wenn Instanzen dieses Knotens angelegt oder geändert werden. Wäre zusätzlich `ROOT` mit Update Request Node, liefe sie auch beim Ändern der Root.

# Impact: was bei Fehler passiert

| Impact | Wirkung | U20 `VAL_IMPACT` |
|---|---|---|
| Return messages | Standard: Meldungen für inkonsistente Instanzen an den Aufrufer | `0` |
| Return messages and prevent saving | Inkonsistenz muss vor dem Sichern behoben werden | `1` |
| Return messages and set a consistency status | nur wenn das Basisobjekt einen Konsistenzstatus hat; Status wird bei Fehler automatisch auf inkonsistent gesetzt | `2` |

# Reihenfolge

Validations laufen **immer nach Determinations**: Erst berechnen oder leiten Determinations Daten ab, dann prüft die Validation die so entstandenen Daten (Determinations: T052).

# In U20 nachsehen

Validations stehen in `/BOBF/VAL_LIST`; Konsistenz-Validations haben `VAL_CAT` = `2`. Beispiel aus U20 im Enhancement Object `ZENH_TOR`:

| Feld | Wert |
|---|---|
| `VAL_NAME` | `ZENH_V_DEL_STOP` |
| Knoten | `STOP` von `/SCMTMS/TOR` |
| `VAL_CLASS` | `YCL_ENH_V_CONS_STOP_DEL` |
| `EXTENSION` | `X` |

Die Klasse erbt von `/SCMTMS/CL_TOR_V_NODE_SUPER`. Ein anderes Z-Beispiel (`ZCL_BE_V_TEST_VAL`) erbt von `/BOBF/CL_LIB_V_SUPERCL_SIMPLE`, die `/BOBF/IF_FRW_VALIDATION` implementiert.

:::pitfall
Ohne Request Node mit passender Bedingung läuft die Validation nie. Prüfen, welche Änderung (Create, Update, Delete) an welchem Knoten sie auslösen soll.
:::

:::pitfall
"Set a consistency status" geht nur, wenn das Basisobjekt einen Konsistenzstatus hat.
:::

# Quiz

:::quiz
Frage: Was gibt die Implementierung einer Konsistenz-Validation zurück?
- [x] Die Schlüssel der inkonsistenten Instanzen (failed keys)
- [ ] Die korrigierten Daten
- [ ] Einen neuen Knoten
:::

:::quiz
Frage: Welcher Impact verhindert das Sichern bei Inkonsistenz?
- [ ] Return messages
- [x] Return messages and prevent saving
- [ ] Return messages and set a consistency status
:::

:::quiz
Frage: In welcher Reihenfolge laufen Determinations und Validations?
- [x] Erst Determinations, dann Validations
- [ ] Erst Validations, dann Determinations
- [ ] Gleichzeitig
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.9 "Creating Consistency Validations".
- U20 Mandant 510: `/BOBF/VAL_LIST` (`VAL_CAT` 2, `ZENH_TOR`), `DD07T` zu `/BOBF/CONF_VALIDATION_IMPACT`, `/BOBF/OBM_NODE`, `SEOMETAREL`.
- T049 Eigene Action-Validation.

## Karte
Frage: Was prüft eine Konsistenz-Validation?
Antwort: Ob eine Menge von Instanzen eines Knotens konsistent ist; sie gibt die Schlüssel der inkonsistenten Instanzen zurück.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: An welche Knoten kann man eigene Konsistenz-Validations hängen?
Antwort: An erweiterbare Standardknoten und an neue Unterknoten.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Welches Interface implementiert die Klasse einer Konsistenz-Validation?
Antwort: `/BOBF/IF_FRW_VALIDATION`.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Wie startet man den Wizard für eine Konsistenz-Validation?
Antwort: Im Enhancement Object den Knoten wählen, Kontextmenü "Create Consistency Validation".
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Wann läuft eine Konsistenz-Validation?
Antwort: Automatisch, sobald eine Triggerbedingung (Create, Update oder Delete) eines ihrer Request Nodes erfüllt ist.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Welche Knoten bietet der Wizard als Request Nodes an?
Antwort: Alle Knoten, die per Assoziation mit dem Knoten der Validation verbunden sind.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Welche drei Impacts kann eine Konsistenz-Validation haben?
Antwort: Return messages; Return messages and prevent saving; Return messages and set a consistency status.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Was ist der Standard-Impact einer Konsistenz-Validation?
Antwort: Return messages: Meldungen für inkonsistente Instanzen an den Aufrufer.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Wann kann man den Impact "set a consistency status" nutzen?
Antwort: Nur wenn das Basisobjekt einen Konsistenzstatus hat; bei Fehler wird er automatisch auf inkonsistent gesetzt.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Laufen Validations vor oder nach Determinations?
Antwort: Immer danach: erst leiten Determinations Daten ab, dann prüfen Validations die aktuellen Daten.
Quelle: Enhancement Guide 3.3.9

## Karte
Frage: Woran erkennt man Konsistenz-Validations in `/BOBF/VAL_LIST`, und welches Feld hält den Impact?
Antwort: `VAL_CAT` = `2`; Impact in `VAL_IMPACT` (0 Messages, 1 Sichern verhindern, 2 Konsistenzstatus).
Quelle: U20 Mandant 510 (/BOBF/VAL_LIST, DD07T)

## Karte
Frage: Nenne eine Kunden-Konsistenz-Validation an der Freight Order in U20.
Antwort: `ZENH_V_DEL_STOP` in `ZENH_TOR` am Knoten `STOP`, Klasse `YCL_ENH_V_CONS_STOP_DEL`.
Quelle: U20 Mandant 510 (/BOBF/VAL_LIST)
