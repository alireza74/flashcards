---
bereich: SAP TM > Technik
lektion: T035 Wiederholung Stufe 1
nummer: T035
stufe: 1
quellen: Lektionen T001-T034 (Karten) mit deren Quellen; keine neuen Fakten
---

# Lernziel

Nach dieser Wiederholung kannst du typische Entwickleranfragen zu TM so beantworten, dass mehrere Bausteine aus Stufe 1 zusammenspielen: Service Manager, Lesen, Ändern, Sichern, Actions, Meldungen, Fehlersuche und CDS-Views.

# So arbeitest du

Lies jede Anfrage und skizziere zuerst selbst die Lösung in 3-5 Punkten: welche Objekte, welche Methoden, in welcher Reihenfolge. Erst dann die Musterlösung öffnen. Jeder Punkt nennt in Klammern die Lektion, aus der er stammt. Wo du danebenlagst, diese Lektion wiederholen.

Faustregel: **Was soll passieren? Über welches Objekt greife ich zu? Welche Aufrufe in welcher Reihenfolge? Woran erkenne ich Fehler?**

# Szenario 1: Stopps zu einer FO-Nummer

:::exam Entwickleranfrage
"Wir brauchen ein kleines Programm: Der Benutzer gibt eine Frachtauftragsnummer ein, das Programm listet die Stopps in der Reihenfolge, in der der Lkw fährt. Wie baust du das?"
:::

:::solution Musterlösung
1. **Service Manager** holen: `/bobf/cl_tra_serv_mgr_factory=>get_service_manager( /scmtms/if_tor_c=>sc_bo_key )` (T014).
2. **Nummer in Schlüssel wandeln:** erst `CONVERSION_EXIT_ALPHA_INPUT`, weil `TOR_ID` mit führenden Nullen gespeichert ist, dann `convert_altern_key` (T018, T025).
3. **Kopf lesen:** `retrieve` auf `ROOT` mit `iv_fill_data = abap_true`; prüfen, ob die Kategorie `/scmtms/if_tor_const=>sc_tor_category-active` = `TO` ist (T016, T025).
4. **Stopps:** `retrieve_by_association` mit `sc_association-root-stop` liefert die Stopps, aber nicht in Fahrtreihenfolge (T017, T025).
5. **Reihenfolge:** `/scmtms/cl_tor_helper_stop=>get_stop_sequence`; die Stopps stehen in `STOP_SEQ`. Vor eigenem Code immer erst nach einer Helper-Klasse suchen (T025, T034).
:::

# Szenario 2: Bezeichnung ändern, mit Testlauf

:::exam Entwickleranfrage
"Ein Report soll bei ausgewählten Frachtaufträgen das Feld `LABELTXT` setzen. Im Testlauf darf nichts gesichert werden. Wie gehst du vor, und woran erkennst du, dass das Sichern scheitert?"
:::

:::solution Musterlösung
1. **Ändern** mit `modify`: Zeile mit `change_mode = sc_modify_update` (`U`), `data` als Referenz auf die Knotendaten und `changed_fields` mit `sc_node_attribute-root-labeltxt`; ohne `changed_fields` wird das Feld nicht übernommen. Hilfsklasse: `/SCMTMS/CL_MOD_HELPER` (T020).
2. `modify` ändert nur den Puffer, nicht die Datenbank (T020).
3. **Sichern** über den Transaction Manager (`get_transaction_manager( )`): `save`; kein eigenes `COMMIT WORK` (T021).
4. **Testlauf:** `cleanup` statt `save`, wie die TM-Standardreports (T021).
5. **Fehler:** `ev_rejected = abap_true`, abweisende BOs in `et_rejecting_bo_key`; `eo_message` vorher auf `IS BOUND` prüfen und mit `check` nach Fehlermeldungen fragen (T021, T023).
:::

# Szenario 3: Action per Programm

:::exam Entwickleranfrage
"Wir wollen Transportanforderungen (BO `/SCMTMS/TRQ`) per Programm bestätigen, so wie der Button im Standard. Vorher soll das Programm prüfen, ob das überhaupt geht. Was brauchst du?"
:::

:::solution Musterlösung
1. **Action-Schlüssel** aus dem Konstanteninterface: `/scmtms/if_trq_c=>sc_action-root-confirm` (T022).
2. **Parameter:** Struktur und Klasse in `/BOBF/ACT_LIST` (`PARAM_DATA_TYPE` = `/SCMTMS/S_TRQ_A_CONFIRM`, `ACT_CLASS`); `CREATE DATA`, Felder setzen, Referenz an `is_parameters` (T022).
3. **Vorher prüfen** mit `check_action`, ausführen mit `do_action` (T022).
4. **Ergebnis:** `et_failed_key` (Instanzen existieren nicht), Meldungen in `eo_message` (T022, T023).
5. **Sichern** mit `save` des Transaction Managers (T021).
:::

# Szenario 4: Meldung kommt nicht an

:::exam Entwickleranfrage
"Unsere eigene Determination soll eine Fehlermeldung ausgeben, aber der Benutzer sieht nichts. Außerdem wollen wir im Nachhinein sehen, was passiert ist. Wo setzt du an?"
:::

:::solution Musterlösung
1. **Meldungsweg:** Beim Aufrufer kommen nur Meldungen an, die an `eo_message` hängen (T023).
2. **Empfohlen:** `MESSAGE eNNN(klasse) INTO lv_temp.` und `/scmtms/cl_common_helper=>msg_helper_add_symsg( ... CHANGING co_message = eo_message )` (T023).
3. **Debuggen:** Klasse der Determination in `/BOBF/DET_LIST-DET_CLASS`, Breakpoint in `EXECUTE` (T030).
4. **Nicht** `BREAK-POINT` ohne ID im Code lassen; für Tests eine Checkpoint-Gruppe (SAAB) nutzen (T030).
5. **Protokoll:** über `/SCMTMS/CL_APPLOG_HELPER` (`ADD_FRWMSG2APPLOG_BO`, `FLUSH_APPLOG_QUEUE`); ansehen in SLG1 (T031).
:::

# Szenario 5: Auswertung ohne BOPF

:::exam Entwickleranfrage
"Für eine Auswertung brauchen wir alle Frachtaufträge mit Art und Bezeichnung der Art. Wir wollen nicht über BOPF lesen und eine freigegebene Schnittstelle nutzen. Wo liegen die Daten, welchen View nehmen wir?"
:::

:::solution Musterlösung
1. **Tabellen:** Kopf in `/SCMTMS/D_TORROT` (Auslieferungsklasse A), Arten in `/SCMTMS/C_TORTY` (C), Texte in `/SCMTMS/C_TORT_T`; Texttabelle findet man in DD08L mit `FRKART = TEXT` (T032).
2. **View:** `I_TransportationOrder_2` ist für C0 und C1 freigegeben, `I_TransportationOrder` nicht (T033).
3. **Feldnamen** (am Beispiel `I_TransportationOrder`): `tor_id` heißt `TransportationOrder`, `tor_type` `TransportationOrderType` (T033).
4. **Art mit Text:** `I_TransportationOrderType`, Text über `_Text` an `I_TransportationOrderTypeText` (T033).
5. **Berechtigung:** Die DCL `I_TRANSPORTATIONORDER` prüft `T_ADMIN` oder `T_TOR_PUR` und `T_TOR_EXE` (T033).
:::

# Quiz

:::quiz
Frage: `convert_altern_key` findet zur Eingabe `6100002746` keinen Frachtauftrag. Was fehlt am wahrscheinlichsten?
- [ ] ein `retrieve` auf `ROOT`
- [x] `CONVERSION_EXIT_ALPHA_INPUT`, weil `TOR_ID` mit führenden Nullen gespeichert ist
- [ ] ein `COMMIT WORK`
:::

:::quiz
Frage: Nach `save` des Transaction Managers: Was ist noch zu tun, damit die Änderung in der Datenbank steht?
- [ ] `COMMIT WORK`
- [ ] `cleanup`
- [x] nichts; `save` sichert, ein eigenes `COMMIT WORK` ist nicht nötig
:::

# Quellen

Alle Aussagen stammen aus den Karten dieser Lektionen und deren Quellen:

- T014-T022: U20 Mandant 510, Enhancement Guide TM 9.x Kap. 3.2.
- T023: Enhancement Guide 3.4.2, U20. T025: U20 (Leseprogramm, Syntaxprüfung).
- T030: ABAP-Schlüsselwortdokumentation, Enhancement Guide, U20. T031: U20.
- T032, T033: U20 Mandant 510, ABAP-Doku. T034: Enhancement Guide 4.6, U20.

## Karte
Frage: Welche fünf Aufrufe braucht ein Programm "FO-Nummer -> Stopps in Fahrtreihenfolge"?
Antwort: `get_service_manager`, `convert_altern_key`, `retrieve` auf `ROOT`, `retrieve_by_association` mit `sc_association-root-stop`, `get_stop_sequence`.
Quelle: T025 (U20 Mandant 510)

## Karte
Frage: Warum reicht `retrieve_by_association` für die Stoppliste eines Lkw nicht?
Antwort: Es liefert die Stopps nicht in Fahrtreihenfolge; die liefert `/scmtms/cl_tor_helper_stop=>get_stop_sequence`.
Quelle: T025 (U20 Mandant 510)

## Karte
Frage: Was muss vor `convert_altern_key` mit einer eingegebenen FO-Nummer passieren?
Antwort: `CONVERSION_EXIT_ALPHA_INPUT`, weil `TOR_ID` mit führenden Nullen gespeichert ist.
Quelle: T018, T025 (U20 Mandant 510)

## Karte
Frage: Was braucht eine `modify`-Zeile, damit eine Änderung an `LABELTXT` übernommen wird?
Antwort: `change_mode = sc_modify_update`, `data` als Referenz auf die Knotendaten und `changed_fields` mit `sc_node_attribute-root-labeltxt`.
Quelle: T020 (U20 Mandant 510)

## Karte
Frage: Testlauf im Änderungsreport: womit endet er, und womit der Echtlauf?
Antwort: Testlauf mit `cleanup`, Echtlauf mit `save` des Transaction Managers, ohne eigenes `COMMIT WORK`.
Quelle: T021 (U20 Mandant 510, Enhancement Guide)

## Karte
Frage: Woran erkennt man, dass `save` gescheitert ist, und was prüft man vor dem Lesen der Meldungen?
Antwort: `ev_rejected = abap_true`, abweisende BOs in `et_rejecting_bo_key`; `eo_message` auf `IS BOUND` prüfen.
Quelle: T021 (U20 Mandant 510)

## Karte
Frage: Wo findet man Parameterstruktur und Klasse einer Action, und womit prüft man vorab, ob sie ausführbar ist?
Antwort: `/BOBF/ACT_LIST` (`PARAM_DATA_TYPE`, `ACT_CLASS`); vorab `check_action`, ausführen mit `do_action`.
Quelle: T022 (U20 Mandant 510)

## Karte
Frage: Eine Meldung aus der eigenen Determination kommt beim Benutzer nicht an. Was ist die erste Prüfung?
Antwort: Hängt sie an `eo_message`? Nur diese Meldungen kommen beim Aufrufer an.
Quelle: T023 (Enhancement Guide 3.4.2)

## Karte
Frage: Wie gibt man in BOPF-Code eine Meldung empfohlen nach oben?
Antwort: `MESSAGE ... INTO lv_temp.` und `/scmtms/cl_common_helper=>msg_helper_add_symsg( ... CHANGING co_message = eo_message )`.
Quelle: T023 (Enhancement Guide 3.4.2, U20)

## Karte
Frage: Wo setzt man den Breakpoint für eine eigene Determination, und woher kennt man die Klasse?
Antwort: In `EXECUTE` der Klasse; Klasse in `/BOBF/DET_LIST-DET_CLASS`.
Quelle: T030 (U20 Mandant 510)

## Karte
Frage: Mit welcher Klasse protokolliert TM-Code, und wo sieht man das Protokoll an?
Antwort: `/SCMTMS/CL_APPLOG_HELPER` (u. a. `ADD_FRWMSG2APPLOG_BO`, `FLUSH_APPLOG_QUEUE`); Anzeige in SLG1.
Quelle: T031 (U20 Mandant 510)

## Karte
Frage: Welcher TOR-Kopf-View ist freigegeben, und wie heißt `tor_id` in `I_TransportationOrder`?
Antwort: `I_TransportationOrder_2` (C0/C1 freigegeben); `tor_id` heißt `TransportationOrder`.
Quelle: T033 (U20 Mandant 510)
