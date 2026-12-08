---
bereich: SAP TM > Technik
lektion: T031 Anwendungsprotokoll in TM
nummer: T031
stufe: 1
quellen: U20 Mandant 510 (Transaktionen SLG0/SLG1/SLG2, BALOBJT, BALSUBT, BALHDR, Klasse /SCMTMS/CL_APPLOG_HELPER, Protokoll 00000000000018026773)
---

# Lernziel

Nach dieser Lektion weißt du, unter welchen Protokollobjekten TM ins Anwendungsprotokoll schreibt, wie du TM-Protokolle findest und liest und wie TM-Code über `/SCMTMS/CL_APPLOG_HELPER` protokolliert.

# Transaktionen

| Transaktion | Text in U20 |
|---|---|
| `SLG0` | Anwendungs-Log: Objektpflege |
| `SLG1` | Anwendungs-Log: Protokolle anzeigen |
| `SLG2` | Anwendungs-Log: Protokolle löschen |

Jedes Protokoll gehört zu einem **Objekt** und **Unterobjekt** (Tabellen `BALOBJT`, `BALSUBT`); für TM meist Objekt `/SCMTMS/TMS`.

# TM-Protokollobjekte

| Objekt | Text |
|---|---|
| `/SCMTMS/TMS` | SCM Transportmanagement |
| `/SCMTMS/PLN` | Transportplanung (Unterobjekt `TC` Transport-Cockpit) |
| `/SCMTMS/GENAI` | Anwendungsprotokoll der generativen KI in TM |

Wichtige Unterobjekte von `/SCMTMS/TMS`:

| Unterobjekt | Text |
|---|---|
| `BF` | Sonstiges |
| `BP` | Stapelverarbeitung (Batch) |
| `CHACO` | Änderungsverarbeitung (Change Controller) |
| `FUB` | Frachteinheitenerzeugung |
| `INT` | ERP Integration |
| `PLN` | Transportplanung |
| `OPT_RUN` | Optimiererlauf |
| `SCT` | Untervergabe |
| `TCM` | Transportkosten |
| `DG` | Gefahrgut |
| `EM` | Event Management |
| `TRIG` | Trigger für asynchrone Änderungen von Business-Objekten |

# Ein echtes TM-Protokoll in U20

In `BALHDR` stehen für Objekt `/SCMTMS/TMS` z. B. Protokolle vom 29.11.2026 mit Unterobjekt `PLN`, Programm `SAPMHTTP` und Löschdatum 29.12.2026. Protokoll `00000000000018026773` enthält drei Meldungen:

1. "Dialog: Business-Objekt /SCMTMS/TOR, Benutzer ..., Datum 29.11.2026, Uhrzeit 21:38:04" (Typ S, Detaillevel 1)
2. und 3. Meldungen der Spediteurermittlung zur Freight Order "TM-ON-STREET 3265" (Typ I, Detaillevel 2), jeweils mit `TOR_KEY`.

Die erste Zeile ist typisch: Sie wird beim Anlegen des Protokolls automatisch geschrieben (siehe unten).

# Die Hilfsklasse /SCMTMS/CL_APPLOG_HELPER

"TM Application Log Helper Class", Paket `/SCMTMS/CMN_PRG`. Die ältere Klasse `/SCMTMS/CL_DLVP_APPLOG` ist als "OBSOLETE, use /SCMTMS/CL_APPLOG_HELPER" gekennzeichnet.

Wichtige Methoden (alle statisch):

| Methode | Zweck |
|---|---|
| `INIT_APPLOG_BO` | Protokollkopf anlegen, liefert Handle |
| `ADD_SYMSG2APPLOG_BO` | Systemmeldung (`SYMSG`) anhängen |
| `ADD_FRWMSG2APPLOG_BO` | BOPF-Meldungen (`/BOBF/IF_FRW_MESSAGE`) anhängen |
| `ADD_BAPIRET2APPLOG_BO` | `BAPIRET2`-Tabelle anhängen |
| `ADD_EXCEPTION2APPLOG_BO` | Ausnahme (`CX_ROOT`) anhängen |
| `ADD_TEXT2APPLOG_BO` | Freitext anhängen |
| `FLUSH_APPLOG_QUEUE` | gesammelte Meldungen schreiben, liefert Protokollnummern |
| `APPLOG_DISPLAY` | Protokoll anzeigen |

Konstanten: `SC_AL_OBJ_TM` = `/SCMTMS/TMS` ist Vorschlagswert für das Objekt; Unterobjekte als `SC_AL_SOBJ_*` (z. B. `PLN`, `FUB`, `CHACO`, `INT`).

| Problemklasse | Wert | Detaillevel | Wert |
|---|---|---|---|
| `SC_AL_PROBCLASS_VERY_IMPORTANT` | 1 | `SC_AL_DETLEV_SUMMARY` | 1 |
| `SC_AL_PROBCLASS_IMPORTANT` | 2 | `SC_AL_DETLEV_DEFAULT` | 2 (Vorschlag) |
| `SC_AL_PROBCLASS_MEDIUM` | 3 (Vorschlag) | `SC_AL_DETLEV_DETAIL` | 3 |
| `SC_AL_PROBCLASS_ADD_INFO` | 4 | `SC_AL_DETLEV_TECHNICAL` | 9 |

# Was INIT_APPLOG_BO tut

- Ohne Unterobjekt nimmt die Methode `BF`.
- Modus `B` im Hintergrund, sonst `D`.
- **Aufbewahrung:** `IV_RETENTION_DAYS` Vorschlag **30** -> Löschdatum = heute + 30 Tage; mit `IV_SET_RETENTION_DAY_MAX` 31.12.9999. Das passt zu den U20-Protokollen (29.11. -> 29.12.).
- Erste Meldung aus Nachrichtenklasse `/SCMTMS/APPLOG`: "Dialog:" bzw. "Batch:" mit Business-Objekt, Benutzer, Datum, Uhrzeit (Detaillevel 1).
- **Zwei Schreibwege**, gesteuert über `IV_USE_BAL` (Vorschlag `abap_false`):
  - `abap_false`: Kopf und Meldungen werden per BOPF-Modify in das Anwendungsprotokoll-BO geschrieben (Konstanteninterface `/BOFU/IF_BAL_APPLICATION_LOG_C`, Knoten `HEADER` und `LOG_MESSAGE`); das Handle kommt aus dem Kopf.
  - `abap_true`: direkt mit den Bausteinen `BAL_LOG_CREATE` und `BAL_LOG_MSG_ADD`.

:::pitfall
Über `INIT_APPLOG_BO` angelegte TM-Protokolle bekommen ohne weitere Angabe ein Löschdatum 30 Tage nach Anlage.
:::

# Quiz

:::quiz
Frage: Unter welchem Protokollobjekt schreibt TM standardmäßig?
- [x] /SCMTMS/TMS
- [ ] /SCMTMS/TOR
- [ ] BALOBJ
:::

:::quiz
Frage: Welches Unterobjekt nimmt INIT_APPLOG_BO, wenn keines übergeben wird?
- [ ] PLN
- [x] BF
- [ ] INT
:::

:::quiz
Frage: Was bewirkt IV_USE_BAL = abap_true?
- [ ] Das Protokoll wird nicht gespeichert.
- [x] Das Protokoll wird direkt mit BAL_LOG_CREATE und BAL_LOG_MSG_ADD geschrieben statt über das BOPF-Anwendungsprotokoll-BO.
- [ ] Das Protokoll verfällt nie.
:::

# Quellen

- U20 Mandant 510: Transaktionen `SLG0`, `SLG1`, `SLG2`; Tabellen `BALOBJT`, `BALSUBT`, `BALHDR`; Klasse `/SCMTMS/CL_APPLOG_HELPER` (Konstanten, Methode `INIT_APPLOG_BO`); Protokoll `00000000000018026773`, gelesen am 05.12.2026.

## Karte
Frage: Welche Transaktionen gehören zum Anwendungs-Log?
Antwort: SLG0 Objektpflege, SLG1 Protokolle anzeigen, SLG2 Protokolle löschen.
Quelle: U20 510

## Karte
Frage: Welche drei TM-Protokollobjekte gibt es in U20?
Antwort: /SCMTMS/TMS (SCM Transportmanagement), /SCMTMS/PLN (Transportplanung), /SCMTMS/GENAI (generative KI).
Quelle: U20 510, BALOBJT

## Karte
Frage: Unter welchem Unterobjekt von /SCMTMS/TMS protokolliert der Change Controller?
Antwort: CHACO (Änderungsverarbeitung).
Quelle: U20 510, BALSUBT

## Karte
Frage: Welche Unterobjekte stehen für FU-Bildung, ERP-Integration und Optimiererlauf?
Antwort: FUB, INT, OPT_RUN.
Quelle: U20 510, BALSUBT

## Karte
Frage: Welche Klasse nutzt TM-Code zum Protokollieren?
Antwort: /SCMTMS/CL_APPLOG_HELPER (TM Application Log Helper Class).
Quelle: U20 510

## Karte
Frage: Mit welcher Methode hängt man BOPF-Meldungen an ein TM-Protokoll an?
Antwort: /SCMTMS/CL_APPLOG_HELPER=>ADD_FRWMSG2APPLOG_BO (IO_MESSAGE vom Typ /BOBF/IF_FRW_MESSAGE).
Quelle: U20 510

## Karte
Frage: Welche Methode schreibt gesammelte Meldungen und liefert die Protokollnummern?
Antwort: FLUSH_APPLOG_QUEUE (ET_APPLOGNO).
Quelle: U20 510

## Karte
Frage: Welche Vorschlagswerte haben Problemklasse und Detaillevel im TM-Helper?
Antwort: Problemklasse 3 (SC_AL_PROBCLASS_MEDIUM), Detaillevel 2 (SC_AL_DETLEV_DEFAULT).
Quelle: U20 510

## Karte
Frage: Wie lange werden TM-Protokolle per Vorschlag aufbewahrt?
Antwort: 30 Tage (IV_RETENTION_DAYS); mit IV_SET_RETENTION_DAY_MAX bis 31.12.9999.
Quelle: U20 510, INIT_APPLOG_BO

## Karte
Frage: Was steht in der ersten Meldung eines TM-Protokolls?
Antwort: "Dialog:" bzw. "Batch:" mit Business-Objekt, Benutzer, Datum und Uhrzeit; Nachrichtenklasse /SCMTMS/APPLOG, Detaillevel 1.
Quelle: U20 510, INIT_APPLOG_BO und Protokoll 18026773

## Karte
Frage: Welche zwei Schreibwege kennt INIT_APPLOG_BO?
Antwort: IV_USE_BAL = false: BOPF-Modify ins Anwendungsprotokoll-BO (/BOFU/IF_BAL_APPLICATION_LOG_C); true: direkt BAL_LOG_CREATE/BAL_LOG_MSG_ADD.
Quelle: U20 510, INIT_APPLOG_BO

## Karte
Frage: Welche Klasse ist für TM-Protokolle veraltet?
Antwort: /SCMTMS/CL_DLVP_APPLOG ("OBSOLETE, use /SCMTMS/CL_APPLOG_HELPER").
Quelle: U20 510
