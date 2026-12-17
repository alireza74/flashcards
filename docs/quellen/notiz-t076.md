# Notiz T076 FBI Conversion- und Exit-Klassen

Quelle: Enhancement Guide TM 9.x, Kap. 5.2.4-5.2.5 (`eg.txt` Z. 6889-6980). U20 in dieser Sitzung nicht verbunden; Namen nicht im System geprueft.

1. Conversion-Klasse: wird gerufen, wenn Daten von der BO-Schicht zum UI gehen (technische Attribute -> Klartext) und wenn Daten vom UI zur BO-Schicht gehen (Klartext -> technisch). (EG 5.2.4)
2. Konvertiert wird direkt nach dem Lesen der Daten und kurz vor dem Senden von Aenderungen an den Puffer. (EG 5.2.4)
3. Die Conversion-Klasse wird in der FBI-View-Definition angegeben. (EG 5.2.4)
4. Conversion-Klassen erben immer von `/SCMTMS/CL_UI_CONVERSION`. (EG 5.2.4)
5. Jede Redefinition muss ihre eigene Mapping-Tabelle in Methode `BUILD_MAP_TABLE` definieren. (EG 5.2.4)
6. Die Superklasse enthaelt generische (bidirektionale) Mapping-Regeln auf Basis von Namenskonventionen. (EG 5.2.4)
7. Datum-Zeit: Attribut FIELD vom Typ TIMESTAMP wird automatisch in Datum/Zeit/Zeitzone zerlegt, wenn die UI-Struktur FIELD_D, FIELD_T, FIELD_TZ enthaelt. (EG 5.2.4)
8. Datum-Zeit als String: FIELD (TIMESTAMP) -> String, wenn die UI-Struktur FIELD_TTT (formatiertes Datum) enthaelt. (EG 5.2.4)
9. Alternative Key Conversion: fremder Instanzschluessel -> lesbare fremde ID; nutzt z. B. BO-Key, Knotenname und den Alternativschluessel aus den Knoten-Metadaten. (EG 5.2.4)
10. Code-List-Konvertierung: BO-Code X des Attributs FIELD -> lesbarer UI-Codewert, wenn die UI-Struktur FIELD_TXT enthaelt. (EG 5.2.4)
11. Exit-Klasse: fuer Faelle, die eine spezifischere Implementierung als die generischen Feeder brauchen; wird in der FBI-View-Definition angegeben. (EG 5.2.5)
12. Exit-Klassen sind das empfohlene Mittel, die Standard-FBI-Verarbeitung an Kunden- und Partnerbedarf anzupassen. (EG 5.2.5)
13. Exit-Klassen erben von `/SCMTMS/CL_UI_VIEWEXIT_CMN`. (EG 5.2.5)
14. Core Interface `/BOFU/IF_FBI_VIEW_EXIT_INTF`: ohne Methoden; wird implementiert, damit FBI ein Objekt der Klasse instanziieren kann. (EG 5.2.5)
15. `/BOFU/IF_FBI_VIEW_EXITINTF_DEF`: beeinflusst die "einmaligen" FPM-Phasen Initialization und Get Definition; optional. Methoden: `ADAPT_FIELDS` (Feldkatalog), `ADAPT_ACTIONS` (Action-Katalog), `ADAPT_DND_DEFINITON` (Drag & Drop; Schreibweise so im EG). (EG 5.2.5)
16. `/BOFU/IF_FBI_VIEW_EXITINTF_RUN`: beeinflusst die Verarbeitung von Benutzeraktionen bei jedem Roundtrip; optional. (EG 5.2.5)
17. RUN-Methoden: `ADAPT_CHANGE_LOG` (Bildschirmaenderungen vor Umwandlung in BO-Modifikationen), `ADAPT_EVENT` (jedes Event abfangen; Action-Behandlung fuer eigene Event-IDs), `ADAPT_MESSAGES` (Nachrichten aus Modify und DO_ACTION), `ADAPT_DATA` (Daten vor Uebergabe an FPM), `ADAPT_FIELD_PROPERTIES` (Feldeigenschaften), `ADAPT_ACTION_PROPERTIES` (enabled/disabled der Actions), `ADAPT_SELECTION` (markierte Zeilen in Liste und Baum). (EG 5.2.5)
18. In `ADAPT_DATA` liegen die Daten im verketteten Format (alle Related Views plus Referenzfelder); Zugriff auf Komponenten daher mit `ASSIGN COMPONENT`. (EG 5.2.5)
19. In `ADAPT_FIELD_PROPERTIES` werden die Werte auf Spaltenebene mit den Properties aus den Referenzfeldern gemischt. (EG 5.2.5)

EG-Auffaelligkeit: Das RUN-Interface heisst im EG ebenfalls "Definition Interface", beschreibt aber Laufzeit (jeder Roundtrip). Methodenname `ADAPT_DND_DEFINITON` nicht in U20 geprueft (moeglicher Tippfehler).

## U20 Mandant 510 (11.12.2026)

20. `SEOCOMPO`: DEF-Methoden `ADAPT_FIELDS`, `ADAPT_ACTIONS`, `ADAPT_DND_DEFINITION` (EG-Schreibweise DEFINITON ist Tippfehler). RUN-Methoden: `ADAPT_CHANGE_LOG`, `ADAPT_EVENT`, `ADAPT_MESSAGES`, `ADAPT_DATA`, `ADAPT_FIELD_PROPERTIES`, `ADAPT_ACTION_PROPERTIES`, `ADAPT_SELECTION`, zusaetzlich `ADAPT_QUICKVIEW_KEY`, `ADAPT_NEEDS_CONFIRMATION`. (U20)
21. `/SCMTMS/CL_UI_CONVERSION` hat Methode `BUILD_MAP_TABLE`. (U20)
22. `SEOMETAREL`: `/SCMTMS/CL_UI_VIEWEXIT_CMN` implementiert `/BOFU/IF_FBI_VIEW_EXIT_INTF` und `/BOFU/IF_FBI_VIEW_EXITINTF_DEF` (nicht RUN). (U20)
