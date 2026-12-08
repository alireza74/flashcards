# Faktennotiz T025 Leseprogramm Freight Order mit Stopps

U20 Mandant 510, gesehen am 04.12.2026. Vorwissen aus T011, T014-T018 (gesendet, dort belegt).

1. `/SCMTMS/IF_TOR_C`: `sc_association-root-stop` = 80E0ED0A0DD11DDE9AC6879DC66DD63C; `sc_node-root` = 80E0ED0A0C021DDE8CE07DB5DFAD0818; `sc_node-stop` = 80E0ED0A0DD11DEE9AC6879D4BCC18DC; `sc_alternative_key-root-tor_id` existiert; Assoziationen `STOP_FIRST`, `STOP_LAST`, `STOP_SUCC` am ROOT.
2. `/BOBF/OBM_ASSOC`: `STOP` (ROOT -> STOP) ASSOC_TYPE C, ASSOC_CAT N, CARDINALITY 3; `STOP_FIRST`/`STOP_LAST` ROOT -> STOP, ASSOC_TYPE A, CARDINALITY 2 (T011: 1:1).
3. `/SCMTMS/CL_TOR_HELPER_STOP=>get_stops_for_root` (IT_ROOT_KEYS -> ET_STOP, ET_OUTBOUND_STOP, ET_INBOUND_STOP, alle `/SCMTMS/T_TOR_STOP_K`): holt Service Manager mit `sc_bo_key`, ruft `retrieve_by_association` (ROOT, `sc_association-root-stop`, `iv_fill_data = abap_true`), teilt nach `stop_cat` = `/scmtms/if_tor_const=>sc_tor_stop_cat-outbound` / `-inbound`.
4. `/SCMTMS/IF_TOR_CONST`: `sc_tor_stop_cat-inbound` = 'I', `-outbound` = 'O', `-same_resource` = 'S'; `sc_tor_category-active` = 'TO' (Kommentar "Freight Orders"), `-booking` = 'BO'.
5. `get_stop_sequence` (statisch): IMPORTING it_root_key, it_root, it_stop, it_stop_succ (alle optional), iv_before_image, iv_enrich_stop_data, iv_retrieve_from_db; EXPORTING et_stop_seq_d TYPE /SCMTMS/T_PLN_STOP_SEQ_D.
6. `/SCMTMS/S_PLN_STOP_SEQ_D`: ROOT_KEY, SEQ_ID, STOP_SEQ (/SCMTMS/T_PLN_STOP_SEQ), STOP_MAP.
7. `/SCMTMS/S_PLN_STOP_SEQ`: ROOT_KEY, SEQ_NUM, (Includes), STOP_ID, STOP_CAT, LOG_LOC_UUID, LOG_LOCID ...; Feld `stop_key` wird in get_first_last_stop_of_tor gelesen.
8. `get_first_last_stop_of_tor`: ruft `get_stop_sequence` nur mit `it_root_key`; erster Stopp = Zeile 1 von `stop_seq`, letzter Stopp = letzte Zeile.
9. `/SCMTMS/D_TORROT`: TOR_ID 00000000006100002746 -> DB_KEY 005056AB7BFC1FD0B08E9D222BC79A15, TOR_CAT TO, TOR_TYPE ZFOM. Datenelement TOR_ID = /SCMTMS/TOR_ID.
10. `/SCMTMS/D_TORSTP` mit PARENT_KEY = dieser DB_KEY: 14 Stopps, Rueckgabe der DB unsortiert (30, 130, 100, ...). STOP_ID 10: O/F SP_HBAB; 140: I/L SP_HBAB; Zwischenstopps 20-130 I bzw. O mit STOP_SEQ_POS I, Lokationen 740, 860, 680, 527, 907, 800 je als Ein- und Ausgangsstopp. STOP_ROLE leer.
11. Datenelemente D_TORSTP: STOP_ID /SCMTMS/STOP_ID, LOG_LOCID /SCMTMS/LOCATION_ID, STOP_SEQ_POS /SCMTMS/STOP_SEQ_POS, PARENT_KEY /BOBF/CONF_KEY.

Nicht aufgenommen: Kardinalitaets-Codes 2/3 als Zahl (Domaenenwerte nicht geprueft), Inhalt STOP_MAP, Programm nicht in U20 angelegt/syntaxgeprueft (keine Schreibrechte genutzt).
