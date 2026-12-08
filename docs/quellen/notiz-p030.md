# Faktennotiz P030 Change Controller (05.12.2026)

Quellen: Kurs S4TM2 U3 L7 "Understanding Change Controller" (Cache s4tm2-u3-l7.txt); SAP-Hilfe S/4HANA 2025 FPS02:
H1 "Change Controller" (loio 508864af52dc462f91e0aa884252579a, hilfe-5088.txt);
H2 "Settings for the Change Controller" (loio 6e178ba85938480ab6ca849506bb94ea, hilfe-6e17.txt);
H3 "Objects Delivered by SAP for the Change Controller" (loio 9c0e9410a4ff462ba259010673b64fc1, hilfe-9c0e.txt); U20 Mandant 510.

1. Kurs: Process Controller = Framework fuer eigene Strategien, Methoden und Ablauf. Strategie = kompletter Prozess; ueber einen
   Service legt man den Bereich fest; Methoden = einzelne Prozessschritte. SAP liefert Standardstrategien.
2. Kurs: Strategien in TM fuer: FU-Bildung, Carrier Selection, VSR-Optimierung, manuelle Planung, Change Controller,
   kundeneigene Funktionen.
3. Kurs: Change Controller reagiert auf Aenderungen an Transportanforderungen, fuer die schon Folgebelege existieren. Beispiel
   Mengenaenderung am geplanten Kundenauftrag: Kapazitaetspruefung, bei Ueberlast FUs aus der Planung nehmen; Alert.
4. H1: geprueft werden Frachtauftrag, Freight Unit, Frachtbuchung, Transportation Unit, Service Order (Kurs nennt zusaetzlich
   "Schedule type").
5. H1: reagiert auf: Mengen, Termine, Quell-/Zwischen-/Zielorte, Transport-Service-Level, gemeldete Ausfuehrungsinformation,
   hinzugefuegte oder geloeschte FU/Lokation im Kontext von Speditionsauftrag, Speditionsangebot, OTR, DTR. Kurs: nicht abschliessend.
6. H1/Kurs: Aktionen z. B.: FUs aus dem Plan nehmen, Folgebelege (z. B. FOs) ungueltig machen, Tendering stoppen, stoppen und neu
   starten, Alerts; eigene Aktionen moeglich; Kurs: auch auf eigene Felder reagieren.
7. Kurs/H2: BAdI "Determination of Changes for Change Controller" erweitert die Standardlogik der Aenderungsermittlung
   (Customizing TM > Business Add-Ins (BAdIs) for Transportation Management > Basic Functions > Change Controller).
8. Kurs: Kann eine Strategie wegen Sperre nicht laufen: Hintergrundprogramm /SCMTMS/PROCESS_TRIGGER_BGD verarbeitet erneut.
   U20: Programm vorhanden, "Hintergrundjob zum periodischen Bearbeiten von Triggern", Paket /SCMTMS/BO_TRIGGER.
9. Kurs/H2: Einstellungen in der Belegart (FU-, FO-, FB-, TU-, Service-Order-Art): Default-Aenderungsstrategie,
   Strategiefindungsbedingung, Mengentoleranz-Bedingung, Termintoleranz-Bedingung. Mit Bedingung gilt die gefundene Strategie;
   ohne Bedingung oder ohne Ergebnis die Default-Strategie. Pfade: Freight Order Management > Freight Order/Freight Booking/
   Transportation Unit/Service Order > Define ... Types; Planning > Freight Unit > Define Freight Unit Types.
10. Kurs: Mengentoleranz: ohne Bedingung gilt jede Mengenaenderung als relevant; innerhalb Toleranz Kennzeichen von "Relevant
    Quantity Change Determined" auf "No Relevant Quantity Change Determined"; wirkt auf die Change-Controller-Bedingung derselben Belegart.
11. Kurs: Termintoleranz: ohne Bedingung gilt jede Terminaenderung als kritisch; innerhalb Toleranz "Critical Change" ->
    "Non-Critical Change" oder "No Change".
12. H2: Eigene Strategien dem Change-Controller-Service TOR_CHACO zuordnen; Methoden von SAP oder eigene.
13. H2/H3: weitere Strategietypen: Sichern (TOR_SAVE), Anlegen (TOR_CREATE), Loeschen (TOR_DELETE).
14. H3: synchrone Varianten TOR_CHACOS, TOR_CREA_S, TOR_SAVE_S; TOR_CHACO/TOR_CREATE/TOR_SAVE asynchron in eigenem Task. Sollen
    Determinationen und Validierungen ausgeloest werden: asynchron; sonst synchron fuer Performance. SAP-Strategien nur fuer
    asynchrone Servicetypen geliefert (SAP-Hinweis 1674629).
15. H3 Aenderungsstrategien: DEF_CHACO (Ort -> aus dem Plan; Termin -> Neuterminierung, bei Konflikt FOs fuer Ausfuehrung gesperrt;
    Menge -> Kapazitaetspruefung, bei Ueberlast FOs fuer Ausfuehrung gesperrt); NO_ACTION; REM_CANC (aus dem Plan, Folgebelege
    storniert/geloescht, wenn kein anderer Vorgaenger); RESET_TORS; START_TEND; STOP_TEND; CANCEL_FOR.
16. H3 Anlegen: CARR_SEL, CHARG_TEND, TEND_START, PUBL_CREA. Sichern: CALC_CHARG, SRO_DELETE (leere Service Orders loeschen),
    TOR_CANCEL (FOs ohne Anforderungen stornieren). Loeschen: CANCEL_CAP.
17. H3 Methoden u. a.: CHECK_CAPA, CHACOALERT, TOR_REM_PL, REBUILD_FU (nur ungeplante, unfixierte FUs), REBUILDFUH, UNFIX_TORU/REFIX_TORU.
18. H1: SAP-Strategien sind Vorlagen; sie entfixieren die Belege immer. Wer das nicht will, baut eine eigene Strategie ohne
    UNFIX_TORC, UNFIX_TORS, UNFIX_TORU.
19. H3 Bedingungsarten: /SCMTMS/CC_QUAN_TOL, /SCMTMS/CC_DATE_TOL, /SCMTMS/CC_TOR_STRAT, /SCMTMS/CC_TOR_STR_M (mehrere unabhaengige
    Strategien, Reihenfolge nicht beruecksichtigt).
20. H1: Change Controller laeuft automatisch, wenn die Situation aus dem Customizing eintritt (z. B. Strategie an FU-Art -> bei jeder
    Aenderung einer FU dieser Art).
21. U20: Tabelle /SCMTMS/C_TORTY Felder DEF_CHACO_STRAT, CHACO_CONDITION, TOL_QUAN_CONDIT, TOL_DATE_CONDIT, DEL_CHACO_STRAT,
    SAVE_STRAT, CREATE_STRAT. Mandant 510: FU-Arten 0001, A001 und FO-Arten 1000, 1001, 2000, 4000 ... mit DEF_CHACO_STRAT NO_ACTION,
    ohne Bedingung.

Nicht aufgenommen: "Schedule type" (nur im Kurs, Hilfe nennt es nicht); Change Controller im Tendering (eigene Hilfeseite, nicht
gelesen); Details Process Controller Configuration; Typ 3001 (CAT CO) mit DEF_STRAT (Kategorie nicht geprueft).
