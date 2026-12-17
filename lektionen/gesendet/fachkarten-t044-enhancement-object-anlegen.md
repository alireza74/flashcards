---
bereich: SAP TM > Technik
lektion: T044 Enhancement Object anlegen
nummer: T044
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.2-3.3.3; U20 Mandant 510 (/BOBF/OBM_BO, /BOBF/OBM_OBJ, ZIF_ENH_TOR_C, Paket /BOBF/FRAMEWORK); T043
---

# Lernziel

Nach dieser Lektion kannst du ein Enhancement Object anlegen, kennst die Namensregeln und weißt, was die Wizards der Workbench für dich generieren und wofür das Konstanten-Interface des Enhancement Object da ist.

# Warum zuerst ein Enhancement Object

Wer ein Standard-TM-BO erweitern will, legt **zuerst** ein Enhancement Object an (T043). Es ist ein Container, keine Kopie. Vorteil: Korrekturen und Anpassungen, die SAP am Standard-BO liefert (Code, Metamodell), sind immer sofort wirksam, weil zur Laufzeit weiter das Standard-BO läuft.

# Der Wizard

1. Transaktion `/BOBF/CUST_UI`, BO wählen, z. B. Frachtauftrag `/SCMTMS/TOR`.
2. Rechtsklick > **Create Enhancement**.
3. Erste Wizard-Seite: Continue.
4. Felder füllen:

| Feld | Bedeutung | Beispiel |
|---|---|---|
| Enhancement Name | Name der Erweiterung | `ENH_TOR` |
| Description | Beschreibung | Enhancement Object for TOR BO |
| Namespace | steht vorn im technischen Namen | `Z` (Kundennamensraum) |
| Prefix | optional, zwischen Namespace und Name | leer |

5. Continue: Vorschlag **Technical Name** `ZENH_TOR` und **Constants Interface** `ZIF_ENH_TOR_C`; beide änderbar.
6. Continue: festlegen, ob das Enhancement Object **selbst weiter erweitert** werden darf (nested enhancements).
7. Mit Back jederzeit zurück; **Complete** legt das Enhancement Object an.

In U20 gibt es genau dieses Enhancement Object: `ZENH_TOR` zum Super-BO `/SCMTMS/TOR` (`/BOBF/OBM_BO`), Konstanten-Interface `ZIF_ENH_TOR_C` (`/BOBF/OBM_OBJ`).

# Regeln für alle Erweiterungs-Wizards

**Implementierungsklasse:** Actions, Determinations, Validations usw. brauchen eine Klasse mit der Logik. Der Wizard schlägt einen Namen nach BOPF-Konvention vor und legt die Klasse mit dem passenden Interface an. **Implementieren musst du sie selbst.** Man kann auch eine vorhandene Klasse angeben, wenn sie das BOPF-Interface implementiert; der Wizard überschreibt sie nicht.

Die Interfaces liegen in U20 im Paket `/BOBF/FRAMEWORK`:

| Erweiterung | Interface |
|---|---|
| Action | `/BOBF/IF_FRW_ACTION` |
| Determination | `/BOBF/IF_FRW_DETERMINATION` |
| Validation | `/BOBF/IF_FRW_VALIDATION` |
| Query | `/BOBF/IF_FRW_QUERY` |

**Namen:** Jede Erweiterung soll mit Namespace bzw. Prefix des Enhancement Object beginnen, im Beispiel `ZENH_`. So bleiben Erweiterungen verschiedener Partner sauber getrennt. Der Wizard trägt den Anfang vor; du ergänzt einen sprechenden Namen.

**Generierung:** Beim Abschließen generiert das System die nötigen Objekte, zeigt die Erweiterung im Entity Browser und generiert das **Konstanten-Interface** neu, mit einer eindeutigen Konstante für die neue Erweiterung.

**Löschen:** Zu jedem Create-Wizard gibt es einen **Delete-Wizard**; er prüft die Vorbedingungen fürs Löschen.

# Das Konstanten-Interface

Jedes Enhancement Object hat sein **eigenes** Konstanten-Interface. Konstanten für Standard-Entitäten stehen im Standard-Interface (TOR: `/SCMTMS/IF_TOR_C`), Konstanten für deine Erweiterungen und Erweiterungsknoten im Interface des Enhancement Object. Im Code musst du deine Elemente **über dieses Interface** ansprechen.

In U20 enthält `ZIF_ENH_TOR_C` z. B.:

- `SC_BO_NAME` = `ZENH_TOR`
- `SC_VALIDATION-STOP-ZENH_V_DEL_STOP` (die Validation aus T039)
- `SC_DETERMINATION-STOP-ZDET_STOP_SEQ`, `SC_DETERMINATION-ROOT-ZTM_TOR_DEL_UPD`

:::pitfall
Die Namensregel ist eine Empfehlung, kein Zwang: In U20 heißen manche Erweiterungen von `ZENH_TOR` z. B. `YTM_DET_CUST_FIELDS` oder `DET_HRO_LOKATIONS_ID`.
:::

# Quiz

:::quiz
Frage: Welchen technischen Namen schlägt der Wizard bei Namespace `Z`, leerem Prefix und Name `ENH_TOR` vor?
- [x] `ZENH_TOR`
- [ ] `Z_ENH_TOR`
- [ ] `ENH_TOR_Z`
:::

:::quiz
Frage: Was passiert, wenn du im Wizard eine schon vorhandene Implementierungsklasse angibst?
- [ ] Der Wizard überschreibt sie mit einer leeren Klasse.
- [x] Sie bleibt erhalten; sie muss das passende BOPF-Interface implementieren.
- [ ] Der Wizard bricht ab.
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.2 "First step: Creating an Enhancement Object", 3.3.3 "General remarks on creating enhancements".
- U20 Mandant 510: Tabellen `/BOBF/OBM_BO`, `/BOBF/OBM_OBJ`; Interface `ZIF_ENH_TOR_C`; Interfaces im Paket `/BOBF/FRAMEWORK`.
- T039 Konsistenz-Validations, T043 Enhancement Workbench im Überblick.

## Karte
Frage: Warum bekommt man beim Enhancement Object weiterhin SAP-Korrekturen am Standard-BO?
Antwort: Es ist nur ein Container für Erweiterungen; zur Laufzeit läuft weiter das Standard-BO.
Quelle: Enhancement Guide 3.3.2

## Karte
Frage: Wie startet man das Anlegen eines Enhancement Object?
Antwort: `/BOBF/CUST_UI`, BO wählen, Rechtsklick > Create Enhancement.
Quelle: Enhancement Guide 3.3.2

## Karte
Frage: Welche vier Felder füllt man im Wizard für das Enhancement Object?
Antwort: Enhancement Name, Description, Namespace, Prefix (optional).
Quelle: Enhancement Guide 3.3.2

## Karte
Frage: Was schlägt der Wizard nach den Eingaben vor?
Antwort: Technical Name (z. B. `ZENH_TOR`) und Constants Interface (z. B. `ZIF_ENH_TOR_C`); beide änderbar.
Quelle: Enhancement Guide 3.3.2; U20 Mandant 510

## Karte
Frage: Was legt man im letzten Wizard-Schritt vor Complete fest?
Antwort: Ob das Enhancement Object selbst weiter erweitert werden darf.
Quelle: Enhancement Guide 3.3.2

## Karte
Frage: Was macht der Wizard mit der Implementierungsklasse, und was bleibt zu tun?
Antwort: Er legt sie mit passendem BOPF-Interface an; die Logik implementiert man selbst.
Quelle: Enhancement Guide 3.3.3

## Karte
Frage: Welches Interface braucht eine eigene Validation-Klasse?
Antwort: `/BOBF/IF_FRW_VALIDATION` (Action: `/BOBF/IF_FRW_ACTION`).
Quelle: Enhancement Guide 3.3.3; U20 Mandant 510

## Karte
Frage: Womit soll der Name einer Erweiterung beginnen, und warum?
Antwort: Mit Namespace bzw. Prefix des Enhancement Object (z. B. `ZENH_`), damit Erweiterungen verschiedener Partner getrennt bleiben.
Quelle: Enhancement Guide 3.3.3

## Karte
Frage: Was generiert das System beim Abschließen eines Erweiterungs-Wizards?
Antwort: Die nötigen Objekte, ggf. die Implementierungsklasse, und das Konstanten-Interface neu mit einer Konstante für die Erweiterung.
Quelle: Enhancement Guide 3.3.3

## Karte
Frage: Wie löscht man eine Erweiterung der Workbench?
Antwort: Mit dem zugehörigen Delete-Wizard; er prüft die Vorbedingungen.
Quelle: Enhancement Guide 3.3.3

## Karte
Frage: Über welches Interface spricht man Elemente eines Erweiterungsknotens im Code an?
Antwort: Über das Konstanten-Interface des Enhancement Object, nicht über das Standard-Interface.
Quelle: Enhancement Guide 3.3.3

## Karte
Frage: Wo steht in U20 die Konstante der Validation `ZENH_V_DEL_STOP`?
Antwort: In `ZIF_ENH_TOR_C`, `SC_VALIDATION-STOP-ZENH_V_DEL_STOP`.
Quelle: U20 Mandant 510
