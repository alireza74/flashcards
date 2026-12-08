---
bereich: SAP TM > Technik
lektion: T023 Nachrichtenkonzept: Meldungen in BOPF weiterreichen
nummer: T023
stufe: 1
quellen: EG 3.4.2; U20 Mandant 510 (/BOBF/IF_FRW_MESSAGE, /BOBF/CM_FRW, /SCMTMS/CM_APPLOG_MSG, /SCMTMS/CL_COMMON_HELPER, /BOBF/IF_FRW_ACTION, /BOBF/IF_FRW_DETERMINATION, /BOBF/IF_FRW_VALIDATION, /BOBF/IF_FRW_QUERY)
---

# Lernziel

Nach dieser Lektion weißt du, wie BOPF Meldungen aus Actions, Determinationen, Validierungen und Queries nach oben weiterreicht, und kannst in eigenem Code eine Meldung auf dem empfohlenen Weg in `eo_message` stellen.

# Das Nachrichtenobjekt

BOPF transportiert Meldungen durch den Aufrufstapel mit einem **Nachrichtenobjekt**. Meldungen entstehen zum Beispiel in einer Action, einer Determination, einer Validierung oder einer Query.

Die Schnittstelle jeder dieser Entitäten hat dafür den Exportparameter `eo_message`, eine Referenz auf das Interface `/BOBF/IF_FRW_MESSAGE`. In U20 steht er in den Interfaces `/BOBF/IF_FRW_ACTION` (Methoden `execute` und `prepare`), `/BOBF/IF_FRW_DETERMINATION`, `/BOBF/IF_FRW_VALIDATION` und `/BOBF/IF_FRW_QUERY`.

Laut Doku in `/BOBF/IF_FRW_ACTION` ist `eo_message` der Container für Info-, Warn- und Fehlermeldungen. Bei statischen Actions gilt: Setzt man `ev_static_action_failed` nicht ausdrücklich, wertet BOPF es (bei BOs, die nicht aus CDS generiert sind) als fehlgeschlagen, wenn `eo_message` eine Fehlermeldung enthält.

:::important
Zur Laufzeit können mehrere Nachrichtenobjekte unabhängig voneinander existieren. Nach oben weitergereicht wird nur, was an `eo_message` hängt.
:::

# Was das Interface kann

Auswahl der Methoden von `/BOBF/IF_FRW_MESSAGE`:

| Methode | Zweck |
|---|---|
| `add` | einen anderen Nachrichtencontainer übernehmen |
| `add_cm` | Nachrichteninstanz(en) vom Typ `/BOBF/CM_FRW` anhängen |
| `add_message` | Meldung als `SYMSG`-Struktur anhängen |
| `check` | liefert `ev_error_messages = true`, wenn Fehlermeldungen enthalten sind |
| `get` / `get_messages` | alle bzw. gefilterte Meldungen (z. B. nach Schwere) lesen |

`add_exception` ist als veraltet markiert ("Do not use this method").

# Klassenbasierte Meldungen

Das Konzept beruht auf klassenbasierten Meldungen. Basis ist die abstrakte Klasse `/BOBF/CM_FRW` ("BOPF Message Class"), eine Ausnahmeklasse (erbt von `CX_DYNAMIC_CHECK`). Sie hat unter anderem:

- `severity` mit den Konstanten `co_severity_abend` (A), `co_severity_error` (E), `co_severity_warning` (W), `co_severity_info` (I), `co_severity_success` (S)
- `lifetime` mit `co_lifetime_state` (1) und `co_lifetime_transition` (2, Vorgabe)
- `symptom`

Eigene Meldungsklassen erben von dieser Klasse. TM hat zum Beispiel `/SCMTMS/CM_APPLOG_MSG` ("Application Log Message Class"), die von `/BOBF/CM_FRW` erbt.

Der Enhancement Guide zeigt den direkten Weg:

```abap
CREATE OBJECT lm_applog TYPE /scmtms/cm_applog_msg
  EXPORTING
    symptom            = /scmtms/cm_applog_msg=>sc_symptom_log_ctx
    ms_origin_location = ls_location
    severity           = ls_msg-msgty
    textid             = ls_t100
    mv_attr1           = ls_msg-msgv1
    " ... weitere Attribute
    .
co_message->add_cm( io_message = lm_applog ).
```

:::pitfall
Der Enhancement Guide nennt die Basisklasse `/BOBF/CM_FRM`. Die gibt es in U20 nicht; richtig ist `/BOBF/CM_FRW`.
:::

# Der empfohlene Weg

Der direkte Weg hat laut Enhancement Guide zwei Nachteile: viele Zeilen für eine einfache Meldung, und der **Verwendungsnachweis** findet nicht, wo eine bestimmte Meldung ausgegeben wird. Empfohlen ist darum:

```abap
DATA lv_temp TYPE c.

IF <fs_parameters>-success = abap_true.
  MESSAGE s002(zenh_messages) INTO lv_temp.
ELSE.
  MESSAGE e003(zenh_messages) INTO lv_temp.
ENDIF.

/scmtms/cl_common_helper=>msg_helper_add_symsg(
  EXPORTING
    iv_key      = /scmtms/if_tor_c=>sc_bo_key
    iv_node_key = /scmtms/if_tor_c=>sc_node-root
  CHANGING
    co_message  = eo_message ).
```

So funktioniert es:

1. `MESSAGE ... INTO lv_temp` mit einer klassischen Nachrichtenklasse (SE91). Durch `INTO` wird nichts angezeigt, aber alle Felder `SY-MSG*` (Typ, Nummer, Variablen) sind gefüllt.
2. `MSG_HELPER_ADD_SYMSG` macht aus den `SY-MSG*`-Feldern eine BOPF-Meldung und hängt sie an das übergebene Nachrichtenobjekt, hier direkt `eo_message`.

Die Methode ist eine öffentliche statische Methode. In U20 sind alle Importparameter optional (u. a. `iv_bopf_location_key`, `iv_key`, `iv_node_key`, `iv_attribute`, `iv_detlevel`, `iv_probclass`, `iv_bo_key`), `co_message` ist ein Changing-Parameter. Intern ruft sie `/SCMTMS/CL_MSG_HELPER=>MSG_HELPER_ADD_SYMSG` auf.

Vorteile laut Enhancement Guide: weniger Aufwand, lesbarer Code, und der Verwendungsnachweis findet jede Stelle, an der die Meldung ausgegeben wird. Für Kunden- und Partnercode ist das der Standardweg für Meldungen, die bis zur Oberfläche durchgereicht werden sollen.

# Im System

- `SE24`: `/BOBF/IF_FRW_MESSAGE` (Methoden), `/BOBF/CM_FRW` (Konstanten `CO_SEVERITY_*`), `/SCMTMS/CM_APPLOG_MSG` (Oberklasse).
- `SE24`: `/SCMTMS/CL_COMMON_HELPER`, Methode `MSG_HELPER_ADD_SYMSG` (Signatur).
- `SE24`: `/BOBF/IF_FRW_ACTION`, Methode `EXECUTE`, Parameter `EO_MESSAGE`.

# Quiz

:::quiz
Frage: Über welchen Parameter reicht eine Action ihre Meldungen an den Aufrufer weiter?
- [x] `eo_message` (Referenz auf `/BOBF/IF_FRW_MESSAGE`)
- [ ] `et_failed_key`
- [ ] `is_parameters`
:::

:::quiz
Frage: Warum empfiehlt der Enhancement Guide `MESSAGE ... INTO` plus `MSG_HELPER_ADD_SYMSG` statt `CREATE OBJECT` einer Meldungsklasse?
- [ ] weil `CREATE OBJECT` in Actions verboten ist
- [x] weniger Code, und der Verwendungsnachweis findet die Meldung
- [ ] weil klassenbasierte Meldungen nicht an der Oberfläche ankommen
:::

:::quiz
Frage: Was bewirkt `MESSAGE e003(zenh_messages) INTO lv_temp`?
- [ ] zeigt die Meldung als Popup an
- [ ] bricht die Action ab
- [x] zeigt nichts an, füllt aber die Felder `SY-MSG*`
:::

# Quellen

- Enhancement Guide SAP TM 9.x (2017), Abschnitt 3.4.2 "Message Concept".
- U20 Mandant 510, gesehen am 04.12.2026: Interfaces `/BOBF/IF_FRW_MESSAGE`, `/BOBF/IF_FRW_ACTION`, `/BOBF/IF_FRW_DETERMINATION`, `/BOBF/IF_FRW_VALIDATION`, `/BOBF/IF_FRW_QUERY`; Klassen `/BOBF/CM_FRW`, `/SCMTMS/CM_APPLOG_MSG`, `/SCMTMS/CL_COMMON_HELPER` (Methode `MSG_HELPER_ADD_SYMSG`). `/BOBF/CM_FRM` nicht vorhanden.

## Karte
Frage: Wie transportiert BOPF Meldungen durch den Aufrufstapel?
Antwort: Mit einem Nachrichtenobjekt, Interface `/BOBF/IF_FRW_MESSAGE`, das über den Parameter `eo_message` zurückgegeben wird.
Quelle: EG 3.4.2; U20 Mandant 510, `/BOBF/IF_FRW_ACTION`

## Karte
Frage: In welchen vier BOPF-Entitäten nennt der Enhancement Guide den Parameter `eo_message`?
Antwort: Action, Determination, Validierung, Query.
Quelle: EG 3.4.2; U20 Mandant 510, `/BOBF/IF_FRW_ACTION`, `_DETERMINATION`, `_VALIDATION`, `_QUERY`

## Karte
Frage: Es gibt zur Laufzeit mehrere Nachrichtenobjekte. Welche Meldungen kommen beim Aufrufer an?
Antwort: Nur die, die an `eo_message` hängen.
Quelle: EG 3.4.2

## Karte
Frage: Von welcher Klasse erben BOPF-Meldungsklassen, und von welcher Klasse erbt diese?
Antwort: Von `/BOBF/CM_FRW` (abstrakt); sie erbt von `CX_DYNAMIC_CHECK`.
Quelle: U20 Mandant 510, `/BOBF/CM_FRW`

## Karte
Frage: Welchen falschen Klassennamen nennt der Enhancement Guide für die BOPF-Meldungsbasisklasse?
Antwort: `/BOBF/CM_FRM`; in U20 heißt sie `/BOBF/CM_FRW`.
Quelle: EG 3.4.2; U20 Mandant 510

## Karte
Frage: Welche fünf Schweregrad-Konstanten hat `/BOBF/CM_FRW`?
Antwort: `co_severity_abend` A, `co_severity_error` E, `co_severity_warning` W, `co_severity_info` I, `co_severity_success` S.
Quelle: U20 Mandant 510, `/BOBF/CM_FRW`

## Karte
Frage: Welche TM-Meldungsklasse zeigt der Enhancement Guide im Beispiel, und wovon erbt sie?
Antwort: `/SCMTMS/CM_APPLOG_MSG` (Application Log Message Class), erbt von `/BOBF/CM_FRW`.
Quelle: EG 3.4.2; U20 Mandant 510

## Karte
Frage: Mit welcher Methode hängt man eine Meldungsinstanz an ein Nachrichtenobjekt?
Antwort: `add_cm( io_message = ... )` von `/BOBF/IF_FRW_MESSAGE`.
Quelle: EG 3.4.2; U20 Mandant 510, `/BOBF/IF_FRW_MESSAGE`

## Karte
Frage: Welche Methode von `/BOBF/IF_FRW_MESSAGE` sagt, ob Fehlermeldungen enthalten sind?
Antwort: `check` (Export `ev_error_messages`).
Quelle: U20 Mandant 510, `/BOBF/IF_FRW_MESSAGE`

## Karte
Frage: Welche zwei Nachteile hat laut Enhancement Guide das direkte `CREATE OBJECT` einer Meldungsklasse?
Antwort: Viele Zeilen für eine einfache Meldung, und der Verwendungsnachweis findet die Stelle der Meldung nicht.
Quelle: EG 3.4.2

## Karte
Frage: Was ist der empfohlene Weg, in einer Action eine Meldung nach oben zu geben?
Antwort: `MESSAGE eNNN(klasse) INTO lv_temp.` und dann `/scmtms/cl_common_helper=>msg_helper_add_symsg( ... CHANGING co_message = eo_message )`.
Quelle: EG 3.4.2; U20 Mandant 510, `/SCMTMS/CL_COMMON_HELPER`

## Karte
Frage: Wozu dient `INTO lv_temp` bei `MESSAGE` im BOPF-Code?
Antwort: Die Meldung wird nicht angezeigt, aber alle Felder `SY-MSG*` werden gefüllt.
Quelle: EG 3.4.2

## Karte
Frage: Was macht `MSG_HELPER_ADD_SYMSG`, und welcher Parameter nimmt das Nachrichtenobjekt?
Antwort: Wandelt die `SY-MSG*`-Felder in eine BOPF-Meldung und hängt sie an; Parameter `co_message` (Changing).
Quelle: EG 3.4.2; U20 Mandant 510, `/SCMTMS/CL_COMMON_HELPER`
