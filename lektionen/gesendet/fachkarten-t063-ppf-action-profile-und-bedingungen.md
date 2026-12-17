---
bereich: SAP TM > Technik
lektion: T063 PPF: Action Profile und Bedingungen
nummer: T063
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 7.4.2-7.4.3; U20 Mandant 510 (PPFTTTCU)
---

# Lernziel

Nach dieser Lektion kannst du in TM ein PPF-Aktionsprofil mit Aktionsdefinitionen anlegen, einen Processing Type zuordnen und Schedule- und Start-Condition pflegen. Du weißt, welche BAdIs hinter den Bedingungen stehen.

# Das Beispiel

Der Guide baut eine **manuell** auslösbare Aktion: Ein eigenes Formular für Speditionsaufträge (BO `/SCMTMS/TRQ`) soll im Forwarding-UI als Vorschau erscheinen und gedruckt werden.

TM ist im PPF-Customizing als Applikation `/SCMTMS/TRANSPORTATION` registriert. Sie ist der Container für alle PPF-Einstellungen von TM.

Einstieg: Transaktion `SPPFCADM` oder SPRO: Cross-Application Components > Processes and Tools for Enterprise Applications > Reusable Objects and Functions for BOPF Environment > PPF Adapter for Output Management > **Maintain PPF Settings**.

```diagram
Applikation /SCMTMS/TRANSPORTATION wählen
Define Action Profile and Actions : Profil, Definitionen, Processing Type
Condition Configuration (Transportable Conditions) : Schedule und Start Condition
Sichern
```

# Schritt 1: Aktionsprofil

| Feld | Wert im Beispiel |
|---|---|
| Action Profile | `ZENH_TRQ_FWO_PRINT` |
| Category of Object Type | Persistent Class |
| Object Type Name | `/BOFU/CL_PPF_CONTAINER` |
| Context Class | `/BOFU/CL_PPF_CONTEXT` |

# Schritt 2: Aktionsdefinition

Eine **Action Definition** sind die Metadaten einer Geschäftsaufgabe, z. B. "Formular drucken" oder "Servicenachricht senden". Beispiel: `ZENH_TRQ_FWO_PRINT_MAN`.

Die wichtigsten Eigenschaften:

| Eigenschaft | Bedeutung |
|---|---|
| Processing Time | sofort, beim Sichern des Belegs oder später per Selektionsreport |
| Processing Times Not Permitted | unsinnige Zeitpunkte ausschließen, z. B. "sofort" beim Druck |
| Schedule Automatically | gesetzt: automatisch eingeplant, wenn die Schedule Condition erfüllt ist; sonst Arbeitsvorrat zum manuellen Einplanen |
| Delete After Processing | Aktion wird ausgeführt und danach gelöscht |
| Changeable in Dialog | nach automatischer Findung manuell ändern und wiederholen |
| Executable in Dialog | schon während der Bearbeitung ausführbar, auch vor dem Sichern |
| Partner-Dependent | Partnerfindung wird durchgeführt |
| Partner Function | Default-Funktion für die Partnerfindung |

Im Beispiel: Processing Time "Processing using selection report", Rule Type "Conditions Using Business Add In (BAdI)". In U20 steht der Zeitpunkt in `PPFTTTCU-DSPTCHTIME` (1 Selektionsreport, 3 sofort, 4 beim Sichern).

**Action Merging** läuft bei der Aktionsfindung mit. Beispiel: Mit "1 successful action per action definition" wird eine Aktion nach der ersten erfolgreichen Ausführung nicht erneut ausgeführt.

# Schritt 3: Processing Type

Der **Processing Type** ist die technische Umsetzung einer Aktionsdefinition.

- **External Communication**: Druck eines PDF-Formulars. Reiter Document: Form Name `ZENH_FP_TRQ`, Form Type PDF-Based Forms, Format `/BOFU/PPF_STANDARD`.
- **Method Call**: ruft eine Methode. Der Wert, z. B. `/SCMTMS/TEND_TPNORD_QUO_CRTR` (Tendering Request B2B), ist ein Filterwert des BAdI `EXEC_METHODCALL_PPF`; dessen Methode `EXECUTE` läuft bei Ausführung der Aktion.

# Schritt 4: Bedingungen

Button **Condition Configuration (Transportable Conditions)**, Aktionsprofil wählen, Aktionsdefinitionen in die Liste holen, je Definition beide Reiter pflegen.

| | Schedule Condition | Start Condition |
|---|---|---|
| Frage | wird die Aktion erzeugt und eingeplant? | wird die eingeplante Aktion jetzt ausgeführt? |
| Zeitpunkt | bei der Aktionsfindung | vor der Ausführung |
| Standardwert | `/BOFU/EVAL_SCHEDULE_CONDITION` | `/BOFU/EVAL_START_CONDITION` |
| BAdI | `EVAL_SCHEDCOND_PPF` | `EVAL_STARTCOND_PPF` |
| Methode | `EVALUATE_SCHEDULE_CONDITION` | `EVALUATE_START_CONDITION` |

Der eingetragene Wert ist ein **Filterwert** des BAdIs. Eigene Logik baut man in einer filterspezifischen Klasse. Beide Methoden bekommen `IO_CONTEXT` (z. B. die Belegdaten) und geben `EP_RC` zurück: **0 = erfüllt**, ungleich 0 = nicht erfüllt.

:::important
PPF-Bedingungen beruhen auf BAdIs, nicht direkt auf der BRF+-Condition-Technik. In der BAdI-Implementierung kann man aber eine TM-Condition aufrufen (siehe T060).
:::

# Quiz

:::quiz
Frage: Mit welcher Transaktion pflegt man die PPF-Einstellungen von TM direkt?
- [x] `SPPFCADM`
- [ ] `SAAB`
- [ ] `/SCMTMS/WD69A`
:::

:::quiz
Frage: Welcher Rückgabewert in `EP_RC` bedeutet "Bedingung erfüllt"?
- [x] 0
- [ ] 1
- [ ] `abap_true`
:::

:::quiz
Frage: Was passiert, wenn "Schedule Automatically" nicht gesetzt ist?
- [ ] Die Aktion wird nie ausgeführt
- [x] Die Aktion erscheint im Arbeitsvorrat und wird manuell eingeplant
- [ ] Die Aktion wird sofort ausgeführt
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 7.4.2 "Creating a PPF Action Profile and Action Definitions", 7.4.3 "Creating PPF Conditions".
- U20 Mandant 510: `PPFTTTCU` (gesehen 10.12.2026).

## Karte
Frage: Unter welcher Applikation ist SAP TM im PPF-Customizing registriert?
Antwort: `/SCMTMS/TRANSPORTATION`
Erklärung: Container für alle PPF-Einstellungen von TM.
Quelle: Enhancement Guide 7.4.2

## Karte
Frage: Mit welcher Transaktion pflegt man PPF-Aktionsprofile und Bedingungen?
Antwort: `SPPFCADM`
Erklärung: Alternativ SPRO: ... > PPF Adapter for Output Management > Maintain PPF Settings.
Quelle: Enhancement Guide 7.4.2

## Karte
Frage: Welche Kontextklasse trägt man an einem TM-PPF-Aktionsprofil ein?
Antwort: `/BOFU/CL_PPF_CONTEXT`
Erklärung: Object Type Name im Beispiel `/BOFU/CL_PPF_CONTAINER`, Kategorie Persistent Class.
Quelle: Enhancement Guide 7.4.2

## Karte
Frage: Was ist eine PPF Action Definition?
Antwort: Die Metadaten einer Geschäftsaufgabe, z. B. ein Formular drucken oder eine Servicenachricht senden.
Quelle: Enhancement Guide 7.4.2

## Karte
Frage: Welche 3 Processing Times kann eine PPF-Aktionsdefinition haben?
Antwort:
- sofort
- beim Sichern des Belegs
- später per Selektionsreport
Quelle: Enhancement Guide 7.4.2; U20 `PPFTTTCU-DSPTCHTIME`

## Karte
Frage: Was bewirkt "Schedule Automatically" an einer PPF-Aktionsdefinition?
Antwort: Gesetzt: Die Aktion wird automatisch eingeplant, wenn die Schedule Condition erfüllt ist. Sonst erscheint sie im Arbeitsvorrat zum manuellen Einplanen.
Quelle: Enhancement Guide 7.4.2

## Karte
Frage: Worin unterscheiden sich "Changeable in Dialog" und "Executable in Dialog"?
Antwort:
- Changeable: nach automatischer Findung manuell ändern und wiederholen
- Executable: schon während der Bearbeitung ausführbar, auch vor dem Sichern
Quelle: Enhancement Guide 7.4.2

## Karte
Frage: Was ist der Processing Type einer PPF-Aktionsdefinition?
Antwort: Die technische Umsetzung der Aktion, z. B. External Communication (Formulardruck) oder Method Call.
Quelle: Enhancement Guide 7.4.2

## Karte
Frage: Welches BAdI steckt hinter dem PPF-Processing-Type "Method Call"?
Antwort: `EXEC_METHODCALL_PPF`, Methode `EXECUTE`
Erklärung: Der eingetragene Wert (z. B. `/SCMTMS/TEND_TPNORD_QUO_CRTR`) ist ein Filterwert dieses BAdIs.
Quelle: Enhancement Guide 7.4.2

## Karte
Frage: Welches BAdI und welche Methode prüfen die PPF-Schedule-Condition?
Antwort: BAdI `EVAL_SCHEDCOND_PPF`, Methode `EVALUATE_SCHEDULE_CONDITION`
Erklärung: Standardfilterwert `/BOFU/EVAL_SCHEDULE_CONDITION`.
Quelle: Enhancement Guide 7.4.3

## Karte
Frage: Welches BAdI und welche Methode prüfen die PPF-Start-Condition?
Antwort: BAdI `EVAL_STARTCOND_PPF`, Methode `EVALUATE_START_CONDITION`
Erklärung: Standardfilterwert `/BOFU/EVAL_START_CONDITION`.
Quelle: Enhancement Guide 7.4.3

## Karte
Frage: Welche Parameter haben die PPF-Bedingungsmethoden, und was bedeutet das Ergebnis?
Antwort:
- Import `IO_CONTEXT`: Daten, z. B. der Beleg
- Export `EP_RC`: 0 = erfüllt, ungleich 0 = nicht erfüllt
Quelle: Enhancement Guide 7.4.3

## Karte
Frage: Beruhen PPF-Bedingungen in TM auf der BRF+-Condition-Technik?
Antwort: Nein, vor allem auf BAdIs. BRF+-Conditions kann man aber in den BAdI-Implementierungen aufrufen.
Quelle: Enhancement Guide 7.4.3

## Karte
Frage: Welche Interfaces gehören zu den PPF-BAdIs `EVAL_SCHEDCOND_PPF`, `EVAL_STARTCOND_PPF` und `EXEC_METHODCALL_PPF`?
Antwort:
- `IF_EX_EVAL_SCHEDCOND_PPF`
- `IF_EX_EVAL_STARTCOND_PPF`
- `IF_EX_EXEC_METHODCALL_PPF`
Erklärung: Es sind klassische, filterabhängige BAdIs (Tabelle `SXS_ATTR`, Pakete laut TADIR `SPPF_DET` bzw. `SPPF_MEDIA`). Die Bedingungsmethoden bekommen u. a. `IO_CONTEXT` (`CL_CONTEXT_PPF`) und `FLT_VAL` und liefern `EP_RC`.
Quelle: U20 Mandant 510 gesehen (11.12.2026)
