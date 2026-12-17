# Notiz T036 Determinations: Arten (und Grundlage T037)

EG = Enhancement Guide TM 9.x, Kap. 3.3.10 (eg.txt Z. 2299-2506). U20 = Mandant 510, 10.12.2026.

1. EG: Determination berechnet v. a. Daten, die aus anderen Attributen ableitbar sind; bestimmende und bestimmte Attribute im selben oder in verschiedenen Knoten. Auch Werte ohne Abhängigkeit, die beim Anlegen/Ändern automatisch gesetzt werden müssen, z. B. IDs.
2. EG: einem BO-Knoten zugeordnet, interne ändernde Geschäftslogik; BOPF führt sie automatisch aus, sobald die Triggerbedingung erfüllt ist. Wann geprüft wird, hängt vom Muster ab. Änderungen als Auslöser: Anlegen, Ändern, Löschen, Laden.
3. EG: Abhängigkeiten: Determination als Vorgänger oder Nachfolger einer anderen.
4. EG nennt "four supported determination patterns", zählt aber A-E (fünf) auf -> EG-Fehler; Lektion: fünf.
5. A After Modify: Trigger am Ende jedes Modify-Roundtrips (ein Modify-Core-Service-Aufruf) und nach jeder Action. Beispiel: neue ITEM-Instanz -> Gesamtmenge am ROOT sofort neu. Bei zeitaufwendiger Logik ohne Sofortbedarf Before Save empfohlen.
6. B Before Save: geprüft, wenn die ganze Transaktion gesichert wird; wertet alle Änderungen der Transaktion aus; kann bei gescheitertem Sichern mehrfach laufen; für zeitaufwendige Determinations empfohlen. Beispiel: XML je geänderter Rechnung.
7. C After Loading: füllt transiente Attribute persistenter Knoten; läuft vor dem ersten Zugriff auf ein transientes Attribut und nach jeder Änderung einer Instanz. Beispiel: Volumen eines FO-Items aus Länge, Breite, Höhe, Menge.
8. D Before Retrieve: vor jedem Zugriff auf den zugeordneten transienten Knoten; legt Instanzen transienter Knoten an, ändert, löscht sie; muss konsistenten Zustand sicherstellen. Beispiel: Zahlungsoptionen im Forwarding Settlement.
9. E Create Properties: dynamische Properties; überstimmt statische, wenn nicht final. Beispiel: nach Abrechnung UPDATE_ENABLED am ITEM der Forwarding Order false.
10. EG: Implementierungsklasse muss /BOBF/IF_FRW_DETERMINATION implementieren.
11. U20 /BOBF/IF_FRW_DETERMINATION: Methoden CHECK_DELTA (DEFAULT IGNORE), CHECK (DEFAULT IGNORE), EXECUTE. CHECK/CHECK_DELTA: is_ctx, io_read, CHANGING ct_key (kann um Instanzen ohne Bedarf reduziert werden). EXECUTE: is_ctx (/BOBF/S_FRW_CTX_DET), it_key, io_read, io_modify; EXPORTING eo_message, et_failed_key.
12. U20 /BOBF/IF_CONF_C: SC_DETPATTERN_* (Domäne-Typ /BOBF/CONF_DET_PATTERN): AFTER_MODIFY M, BEFORE_SAVE B, FILL_TRANS_ATTR A, SET_TRANS_NODE T, CREATE_PROPERTY P, außerdem DRAW_NUMBERS N, DRAW_NUMBERS_ERL E, DURING_SAVE I, AFTER_SUCC_SAVE S, AFTER_FAIL_SAVE F, AFTER_CLEANUP C (11).
13. U20 /BOBF/IF_CONF_C SC_DETCAT_*: ADMIN_DATA A, AUTHORITY C, PERSISTENT P, TRANSIENT T (DD07T: Admin Data, Authority Check, Persistent, Transient).
14. U20 /BOBF/DET_LIST Felder u. a. DET_KEY, DET_NAME, NODE_KEY, BO_KEY, DET_CAT, DET_PATTERN, DET_CLASS, EXTENSION. Bei TOR-Determinations ist DET_PATTERN leer (geprüft 15 ROOT-Determinations).
15. U20 TOR (BO_KEY 80E0ED0A0C021DEE8CE07DB4266D17C4) Beispiele: ASGN_ROOT_AM P /SCMTMS/CL_TOR_D_ASGN_ROOT_AM; DET_ROOT_BS P /SCMTMS/CL_TOR_D_ROOT_BS; DET_ROOT_BPD P /SCMTMS/CL_D_BPD_DURING_SAVE; DET_PROP_ROOT_BR T /SCMTMS/CL_TOR_D_PROPERTY_BR; DET_ROOT_AL T /SCMTMS/CL_TOR_D_ROOT_AL; DET_ROOT_FILL_SUMMARY T /SCMTMS/CL_TOR_D_ROOT_BR.

## Für T037
16. U20 /BOBF/DET_CONF: DET_KEY, CONF_KEY, NODE_CAT_KEY, EXEC_TIME (/BOBF/CONF_EXECTIME).
17. U20 EXEC_TIME der Beispiele: ASGN_ROOT_AM F, DET_ROOT_BS H, DET_ROOT_BPD K, DET_PROP_ROOT_BR B, DET_ROOT_AL A.
18. U20 SC_TIME_*: AFTER_MODIFY F, BEFORE_SAVE H, AT_SAVE K, BEFORE_RETRIEVE B, AFTER_LOADING A, AFTER_VALIDATION G, AFTER_SUCC_SAVE I, AFTER_FAIL_SAVE J, BEFORE_SAVE_NUMBERS L, BEFORE_SAVE_CHECK M, CHECK_AND_DETERMINE N, CLEANUP P, EARLY_NUMBERING Q; AFTER_CREATE C, AFTER_UPDATE D, AFTER_DELETE E "deprecated - not used".
19. U20 /BOBF/S_FRW_CTX_DET (is_ctx) Felder u. a. BO_KEY, NODE_KEY, ROOT_NODE_KEY, DET_KEY, EXECTIME.
20. U20 /BOBF/DET_NET: NET_KEY, BO_KEY, DET_KEY_FROM, DET_KEY_TO (Paare von Determinations). ASGN_ROOT_AM hat 2 Zeilen als FROM, 0 als TO.
21. EG Wizard: Kontextmenü des Knotens im Enhancement Object -> Create Determination; Name+Beschreibung (ZENH_DEMO_DET_AM), Klasse (ZCL_ENH_D_DEMO_DET_AM), Muster per Radio-Button.
22. EG: Request Nodes nur für Muster A und B; Auswahl aus per Assoziation verbundenen Knoten; Triggerbedingung Create/Update/Delete; Beispiel Subnode Create+Update.
23. EG: Transient Node nur für Muster D. Write Nodes: Knoten, die die Determination anlegt/ändert; werden vor Ausführung zum Schreiben gesperrt.
24. EG: Erweiterungs-Determinations laufen erst nach allen Standard-Determinations. Abhängigkeiten nur zwischen Erweiterungs-Determinations desselben Musters (nur A und B); Wizard-Schritt nur, wenn mehrere solche existieren. Vorgänger setzen -> BOPF setzt automatisch die Gegenrichtung (Nachfolger). Triggerbedingung muss trotzdem erfüllt sein.
25. EG Hinweis: "as much as necessary and as few as possible"; Logik mit gleicher Triggerbedingung und gleichem Zeitpunkt in einer Determination bündeln (Overhead vieler Determinations).
26. T024: Property-Determination: Request Node = Property-Knoten, keine Triggerbedingung, Zeitpunkt Before Retrieve; sc_time_before_retrieve = B.

Nicht aufgenommen: Ablage der Request Nodes/Trigger in U20 (keine Tabelle gefunden); Richtung FROM/TO in DET_NET (Vorgänger oder Nachfolger) nicht geklärt; Domäne /BOBF/CONF_DET_PATTERN_ADT ohne Festwerte; Namensendungen _AM/_BS/_AL/_BR nur als Beobachtung an 5 Beispielen, nicht als Regel.
