# Stand T084-T088 (11.12.2026)

## Gebaut (cards:check ok, nicht gesendet, nicht committet)

| Nr | Datei | Karten | Quiz | Notiz |
|---|---|---|---|---|
| T084 | `lektionen/fachkarten-t084-externe-daten-anzeigen.md` | 13 | 2 | `notiz-t084.md` |
| T085 | `lektionen/fachkarten-t085-eigene-oberflaeche.md` | 14 | 2 | `notiz-t085.md` |
| T086 | `lektionen/fachkarten-t086-fpm-kopieren-menue.md` | 12 | 2 | `notiz-t086.md` |
| T087 | `lektionen/fachkarten-t087-ui-erweiterungen-transport.md` | 10 | 2 | `notiz-t087.md` |
| T088 | `lektionen/fachkarten-t088-queries-erweitern.md` | 14 | 2 | `notiz-t088.md` |

Bereich: T084-T087 `SAP TM > Technik > UI`, T088 `SAP TM > Technik > BOPF`.

## U20 (nachgeprueft 11.12.2026, Mandant 510)

Alle genannten Objekte existieren (Details in den Notizen, Abschnitt U20). Kopfzeilen der Lektionen angepasst.
Abweichungen vom Guide, in Lektion eingearbeitet:
- T084: Methode heisst `CALL_EXIT_METH` (nicht `CALL_EXIT_METHOD`); `MV_CALL_EXIT` und `CALL_EXIT_METH` in Oberklasse `/SCMTMS/CL_UI_CONVERSION`, Aufruf in `MAP_DATA_BO_NODE_TO_UI`. +1 Karte (jetzt 13).
- T088: `SPLIT_SELECTION_PARAMETERS`, `POST_KEY_FILTERING`, `EXTEND_RESULT_DATA` gibt es in U20 nicht; stattdessen `ADAPT_SELECTION_PARAMETERS` und `ADAPT_QUERY_RESULT`. Tabelle und Karte ersetzt. `/SCMTMS/CL_TOR_Q_FO` erbt indirekt ueber `/SCMTMS/CL_TOR_Q_SUPERCLASS`.

Nicht in U20 geprueft: Inhalte der WD-Konfigurationen (Feeder-Parameter, Wires), PFCG-Menue, Verhalten von `wd_analyze_config_comp`.

## EG-Fehler (Details in den Notizen)

- 5.4.6: `btd_tco_txt` doppelt zugewiesen, `btditem_tco_txt` fehlt; `ZENH_S_SERNUM` nicht angelegt; `CALL_EXIT_METHOD` vs. `call_exit_meth`.
- 5.4.7: Schritt 7 "Configuration Name" statt Component Name; erster Wire mit Quelle `FPM_FORM_UIBB_GL2`, obwohl ALTKEY mit `FPM_FORM_UIBB` angelegt.
- 5.4.9: Rolle `/SCMTMS/PROCES_ADMINISTRAOR` (Tippfehler wahrscheinlich).
- 6.1: ZENH_CHNG_DATA / ZENH_ENTRY_DATA / ZEHN_ENTRY_DATE statt ..._DATE; Kommentar "TRQ" statt TOR; QET-Feldtabelle durch PDF-Satz verschoben.

## Nicht aufgenommen

- T084: Tabellendetails (Datenart, Groessenkategorie, Erweiterungskategorie), langer Beispielcode `READ_SERIAL_NUMBERS`.
- T085: Feldlisten der Gruppen und Spalten im Detail, Beschreibungstexte, NetWeaver-/SCN-Links (veraltet).
- T086: Rollenname (Tippfehler, ungeprueft); Ordnertexte im Detail.
- T088: genaue Bedeutung der einzelnen QET-Join-Felder (Tabelle im Text verschoben, Zuordnung unsicher); Testreport-Code.

## Offen

- Senden macht Alireza: im Ordner `frontend` `npm run cards:send`.
