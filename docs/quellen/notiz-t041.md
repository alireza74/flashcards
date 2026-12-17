# Notiz T041 Performance mit BOPF

EG = Enhancement Guide TM 9.x 3.4.3 (eg.txt Z. 3076-3188). U20 = Mandant 510, 10.12.2026.

1. EG: Die meisten Performance-Probleme in BOPF kommen nicht vom Framework, sondern von Code, der BOPF kritisch oder suboptimal nutzt.
2. EG Massendaten: BOPF kann Massenverarbeitung; BOPF-Code muss ausschließlich Massenaufrufe nutzen. Ideal: Anzahl der BOPF-Methodenaufrufe unabhängig von der Anzahl der Knoteninstanzen.
3. EG Negativbeispiel: LOOP AT it_key, je Schlüssel eine lt_key mit einer Zeile, io_read->retrieve im Loop. Überlastet das Framework mit unnötigen Aufrufen, verlangsamt dramatisch. Gilt nicht nur für Retrieve, sondern auch für RetrieveByAssociation, Query und Action.
4. EG Richtig: einmal io_read->retrieve mit allen Schlüsseln (it_key), danach LOOP über die zurückgegebenen Daten. Grundprinzip: Retrieve, RetrieveByAssociation, Query, Action oder Convert (Convert Alternative Key) zuerst mit allen relevanten Schlüsseln, erst danach die Daten im Loop verarbeiten.
5. EG Determinations/Validations werden nicht explizit gerufen, sondern vom Framework je nach Zeitpunkt und Trigger ausgeführt.
6. EG Regeln: so viele wie nötig, so wenige wie möglich; jeder Aufruf erzeugt Overhead (Laufzeit, Speicher). Nach Zeitpunkt bündeln, möglichst eine Determination und eine Validation je Zeitpunkt. Beispiel: statt je Attribut eine After-Modify-Determination eine einzige für alle Attribute. So in TM-Standard seit TM 8.0 nach Performancetests. Ausnahmen z. B. Bibliotheks-Determinations DET_DRAW_NUMBER und DET_ADMIN_DATA. Vor einer zweiten Determination/Validation zum selben Zeitpunkt andere Möglichkeiten prüfen.
7. EG: genau eine Consistency- und eine Action-Validation je BO-Knoten; nicht je Prüfaspekt bzw. je Action eine eigene.
8. EG Property Determinations: Dynamische Properties nur durch Property Determinations auf Before Retrieve. Diese dürfen nur Daten des Property-Knotens ändern. Alte Properties vorher nicht löschen; Einträge im Puffer werden automatisch aktualisiert.
9. U20 /BOBF/IF_FRW_READ: Methoden RETRIEVE (iv_node, it_key TYPE /BOBF/T_FRW_KEY, iv_fill_data DEFAULT abap_true, it_requested_attributes; et_data, et_failed_key), RETRIEVE_BY_ASSOCIATION (iv_node, it_key, iv_association, iv_fill_data DEFAULT abap_false), CONVERT_ALTERN_KEY (it_key INDEX TABLE), GET_ROOT_KEY, COMPARE. Doku zu IT_REQUESTED_ATTRIBUTES: BOPF liest immer alle Attribute.
10. U20 /BOBF/IF_TRA_SERVICE_MANAGER: RETRIEVE, RETRIEVE_BY_ASSOCIATION, DO_ACTION (it_key OPTIONAL), CONVERT_ALTERN_KEY, CHECK_CONSISTENCY, MODIFY (it_modification), QUERY (it_filter_key OPTIONAL) u. a. - alle Schlüssel als Tabellen.
11. U20 /BOBF/DET_LIST: DET_ADMIN_DATA, DET_CAT P, Klasse /BOFU/CL_LIB_D_ADMIN_DATA, bei TOR (BO_KEY 80E0ED0A0C021DEE8CE07DB4266D17C4) dreimal (verschiedene Knoten) und bei weiteren BOs. DET_DRAW_NUMBER, DET_CAT P, Klasse /SCMTMS/CL_BS_VD_DRAW_NUMBER (anderes BO).
12. U20 (T036): Property-Determination der TOR DET_PROP_ROOT_BR, EXEC_TIME B = Before Retrieve.

Nicht aufgenommen: Zahl der Determinations je Zeitpunkt bei der TOR (nicht ausgezählt); welches BO DET_DRAW_NUMBER nutzt; ob TM-Standard die Regel "eine Consistency-Validation je Knoten" überall einhält (nicht geprüft); Leistungsmessung/Werkzeuge (nicht im EG 3.4.3).
