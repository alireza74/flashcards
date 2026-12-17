---
bereich: SAP TM > Technik
lektion: T034 TM-Helper-Klassen
nummer: T034
stufe: 1
quellen: Enhancement Guide TM 9.x Kap. 4.6; U20 Mandant 510 (SEOCLASSTX, /SCMTMS/CL_TOR_HELPER_STAGE, Syntaxprüfung); T025, T031
---

# Lernziel

Nach dieser Lektion weißt du, was TM-Helper-Klassen sind, wie du sie findest, warum du sie vor eigenem Code prüfen solltest und worauf du beim Wiederverwenden achtest. Du rufst `/SCMTMS/CL_TOR_HELPER_STAGE=>GET_STAGE` für eine Freight Order auf.

# Was Helper-Klassen sind

Beim Erweitern von TM (BAdIs, implizite Enhancements usw.) tauchen dieselben Aufgaben immer wieder auf. Auch der TM-Standard braucht viele Funktionen mehrfach und in vielen Fällen. Solche **Wiederverwendungsfunktionen** stecken in **Helper-Klassen** (Enhancement Guide 4.6).

# Finden

- Transaktion **SE24**, im Feld Objekttyp `/SCMTMS/*HELPER*` eingeben, **F4**.
- Der Enhancement Guide (TM 9.x) nennt **mehr als 160** Helper-Klassen; die Kurzbeschreibung verrät den Zweck.
- Namenskonvention je Business Object: alles zur TOR (Freight Order, Freight Unit ...) in `/SCMTMS/CL_TOR_HELPER_XXX`.

In U20 (Mandant 510) gibt es allein **46** Klassen `/SCMTMS/CL_TOR_HELPER*` mit englischem Kurztext, z. B.:

| Klasse | Kurztext (U20) |
|---|---|
| `_STAGE` | Helper Methods for Stages |
| `_STOP` | BO TO Helper Class for Stop-Related Tasks |
| `_ROOT`, `_ITEM`, `_STATUS` | Root-, Item-, Status-Related Tasks |
| `_READ` | Helper Class to Read TOR data |
| `_CUST` | Helper class for TOR customizing access |
| `_EVENT` | Events and Execution |
| `_TSP` | Carrier-related Functions |
| `_CHACO` | Chg. Controller Time-Related Tasks |
| `_UI` | Obsolete!! |

Zwei kennst du schon: `/SCMTMS/CL_TOR_HELPER_STOP=>get_stop_sequence` (T025) und `/SCMTMS/CL_APPLOG_HELPER` (T031).

:::pitfall
Der Kurztext lohnt sich: `/SCMTMS/CL_TOR_HELPER_UI` ist in U20 als "Obsolete!!" markiert.
:::

# Warum Helper-Klassen nutzen

1. **Zeit sparen:** Der Standard hat zahlreiche Methoden für genau einen Zweck, die überall in TM verwendet werden.
2. **Ein Weg statt vieler:** Eine Stelle im Code realisiert die Funktion - ein *single point of access*, die Anwendung bleibt konsistent.
3. **Konsistent lesen:** Manche Daten liegen über mehrere Knoten verteilt, z. B. Stopps und Stufen einer FO in **STOP** und **STOP_SUCCESSOR**. Wer das Datenmodell nicht genau kennt, sollte solche Daten nicht selbst zusammensetzen. Die Helper-Methode liest mit derselben Logik wie der Standard.

# Worauf achten

- **Testen und prüfen**, ob die Methode im eigenen Fall wirklich die nötigen Daten liefert.
- Nichts Unnötiges lesen oder aufrufen: "as much as necessary and as few as possible".
- **Performance im eigenen Kontext** prüfen: Eine Methode, die im Standard schnell ist, kann in einem ungünstigen Kontext langsam sein.

# Beispiel: Stufen einer Freight Order

Der Enhancement Guide nennt als Beispiel die Methode "GET_SATGES" von `/SCMTMS/CL_TOR_HELPER_STAGE`. Das ist ein Tippfehler - und auch GET_STAGES gibt es in U20 nicht. Die statische Methode heißt **`GET_STAGE`**.

Wichtige Parameter (U20):

| Richtung | Parameter |
|---|---|
| Importing | `IT_ROOT_KEY` (Root-Keys der FOs) oder `IT_ROOT`, `IT_STOP`, `IT_STOP_SUCC`, `IT_STAGE_KEY`, `IV_STOP_SEQ_TYPE`, `IV_RETRIEVE_FROM_DB`, `IV_EXCLUDE_STATISTICAL_STAGES` (alle optional) |
| Exporting | `ET_STAGE` (Typ `/SCMTMS/T_TOR_STAGE`), `ET_STOP_SEQ`, `ET_STOP_SEQ_D`, `ET_PLN_STAGE`, `ET_PLN_STAGE_D`, `ET_STAGE_OVERVW_D` |

Weitere Methoden der Klasse: `GET_STAGE_ITEMS`, `GET_STAGE_GROUPS`, `GET_STAGES_BY_SRC_DES_STOP`.

```abap
REPORT z_tor_stages.

PARAMETERS p_torid TYPE /scmtms/tor_id DEFAULT '00000000006100002746'.

START-OF-SELECTION.
  " Find the root key of the freight order
  SELECT SINGLE db_key FROM /scmtms/d_torrot
    WHERE tor_id = @p_torid
    INTO @DATA(lv_root_key).
  IF sy-subrc <> 0.
    WRITE / 'Freight order not found'.
    RETURN.
  ENDIF.

  DATA(lt_root_key) = VALUE /bobf/t_frw_key( ( key = lv_root_key ) ).

  " Reuse the standard stage logic instead of reading STOP/STOP_SUCCESSOR yourself
  /scmtms/cl_tor_helper_stage=>get_stage(
    EXPORTING
      it_root_key = lt_root_key
    IMPORTING
      et_stage    = DATA(lt_stage) ).

  WRITE: / 'Number of stages:', lines( lt_stage ).
```

Geprüft mit der Syntaxprüfung in U20 (Mandant 510), ohne Fehler. Nicht im System angelegt und nicht ausgeführt.

# Quiz

:::quiz
Frage: Wie findet man TM-Helper-Klassen am schnellsten?
- [x] SE24, Objekttyp /SCMTMS/*HELPER*, F4
- [ ] SE80, Paket /SCMTMS/HELPER
- [ ] BOBX, Knoten HELPER
:::

:::quiz
Frage: Warum sollte man Stufen einer FO nicht selbst aus den Knoten lesen?
- [ ] Die Knoten sind gesperrt.
- [x] Stopps und Stufen liegen verteilt in STOP und STOP_SUCCESSOR; die Helper-Methode liest konsistent wie der Standard.
- [ ] Die Daten liegen nur im Puffer.
:::

:::quiz
Frage: Wie heißt die Methode für Stufen in /SCMTMS/CL_TOR_HELPER_STAGE in U20?
- [ ] GET_SATGES
- [ ] GET_STAGES
- [x] GET_STAGE
:::

# Quellen

- SAP Transportation Management 9.x Enhancement Guide (2017), Kapitel 4.6 "Helper Classes provided by SAP TM", 4.6.1, 4.6.2.
- U20 Mandant 510, gesehen am 10.12.2026: SEOCLASSTX (`/SCMTMS/CL_TOR_HELPER%`), Klasse `/SCMTMS/CL_TOR_HELPER_STAGE` (Deklaration `GET_STAGE`), Syntaxprüfung des Programms.
- T025 Leseprogramm FO mit Stopps, T031 Anwendungsprotokoll.

## Karte
Frage: Was sind TM-Helper-Klassen?
Antwort: Klassen mit Wiederverwendungsfunktionen, die der TM-Standard und Erweiterungen immer wieder brauchen.
Quelle: Enhancement Guide 4.6

## Karte
Frage: Wie findet man TM-Helper-Klassen?
Antwort: SE24, Objekttyp /SCMTMS/*HELPER*, F4; die Kurzbeschreibung zeigt den Zweck.
Quelle: Enhancement Guide 4.6.1

## Karte
Frage: Nach welcher Namenskonvention heißen Helper-Klassen zur TOR?
Antwort: /SCMTMS/CL_TOR_HELPER_XXX, z. B. _STAGE, _STOP, _ROOT, _ITEM, _STATUS.
Quelle: Enhancement Guide 4.6.1; U20 510 SEOCLASSTX

## Karte
Frage: Wie viele Helper-Klassen nennt der Enhancement Guide, und wie viele /SCMTMS/CL_TOR_HELPER* hat U20?
Antwort: Mehr als 160 (TM 9.x); in U20 46 TOR-Helper mit englischem Kurztext.
Quelle: Enhancement Guide 4.6.1; U20 510 SEOCLASSTX

## Karte
Frage: Welche drei Gründe nennt der Enhancement Guide für Helper-Klassen?
Antwort: Entwicklungszeit sparen, ein einziger Weg für eine Funktion (single point of access), konsistente Datenbeschaffung.
Quelle: Enhancement Guide 4.6.2

## Karte
Frage: In welchen Knoten liegen Stopps und Stufen einer Freight Order?
Antwort: In STOP und STOP_SUCCESSOR der TOR.
Quelle: Enhancement Guide 4.6.2

## Karte
Frage: Worauf achtet man beim Wiederverwenden einer Helper-Methode?
Antwort: Testen, ob sie die nötigen Daten liefert; nichts Unnötiges lesen ("as much as necessary, as few as possible"); Performance im eigenen Kontext prüfen.
Quelle: Enhancement Guide 4.6.2

## Karte
Frage: Welche Klasse und Methode liefern die Stufen von Freight Orders?
Antwort: /SCMTMS/CL_TOR_HELPER_STAGE=>GET_STAGE (statisch).
Quelle: U20 510 /SCMTMS/CL_TOR_HELPER_STAGE

## Karte
Frage: Welchen Fehler hat der Enhancement Guide beim Stufen-Beispiel?
Antwort: Er schreibt "GET_SATGES"; in U20 heißt die Methode GET_STAGE (GET_STAGES gibt es nicht).
Quelle: Enhancement Guide 4.6.2; U20 510

## Karte
Frage: Mit welchem Parameter übergibt man GET_STAGE die Freight Orders, und was liefert ET_STAGE?
Antwort: IT_ROOT_KEY (Root-Keys, Typ /BOBF/T_FRW_KEY); ET_STAGE ist eine Tabelle vom Typ /SCMTMS/T_TOR_STAGE.
Quelle: U20 510 /SCMTMS/CL_TOR_HELPER_STAGE

## Karte
Frage: Welche TM-Helper-Klasse ist in U20 als obsolet markiert?
Antwort: /SCMTMS/CL_TOR_HELPER_UI ("Obsolete!!").
Quelle: U20 510 SEOCLASSTX

## Karte
Frage: Welche Helper-Methode liefert die Stoppfolge einer FO (aus T025)?
Antwort: /SCMTMS/CL_TOR_HELPER_STOP=>get_stop_sequence.
Quelle: T025; U20 510
