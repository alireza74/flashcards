# Notiz T056 BAdI implementieren

EG = Enhancement Guide TM 9.x 4.1.2 (eg.txt Z. 4117-4178). U20 = Mandant 510, 10.12.2026.

1. EG 4.1.2: Implementierung direkt aus dem IMG starten oder mit SE19 (bestehende Enhancement-Implementierungen bearbeiten oder neue anlegen). Ausser dem Einstiegsbild sind die Schritte gleich.
2. EG 4.1.2: Im IMG das zweite Symbol neben dem BAdI-Namen; damit auch Navigation zu bestehenden Implementierungen.
3. EG 4.1.2 Schritt 1: Enhancement Implementation (Erweiterungsimplementierung) und Kurztext angeben; sie ist der Container fuer die folgenden Implementierungsschritte.
4. EG 4.1.2 Schritt 2: Paket waehlen und sichern.
5. EG 4.1.2: Dann BAdI-Implementierung und implementierende Klasse eingeben. Aus dem IMG ist die BAdI-Definition vorbelegt; optional weitere/andere BAdI-Definitionen desselben Enhancement Spots waehlbar (Beispiel Spot /SCMTMS/TEND = alle Tendering-BAdIs).
6. EG 4.1.2 Schritt 3: Ein BAdI kann eine oder mehrere Methoden haben; zur implementierenden Klasse navigieren.
7. EG 4.1.2 Schritt 4: Gewuenschte Methoden implementieren; Signatur anzeigen hilft (welche Daten kommen herein, was kann zurueckgegeben werden); aus der Signatur direkte Navigation zu den DDIC-Objekten der Parameter.
8. EG 4.1.2: Zum Schluss aktivieren: Methodenimplementierungen UND Enhancement Implementation; beide muessen aktiv sein.
9. U20 BADI_IMPL: /SCMTMS/TEND_SEND_EMAILS, POS 1, ENHNAME ZSCM_IMPL_TEND_SEND_EMAILS, BADI_IMPL ZSCM_TEND_SEND_EMAILS, CLASS_NAME ZCL_SCM_TEND_SEND_EMAILS, IS_DEFAULT leer.
10. U20 TADIR: ZSCM_IMPL_TEND_SEND_EMAILS Objekttyp ENHO/XHB, Beschreibung "Testerweiterung /SCMTMS/TEND_SEND_EMAILS", Paket $TMP; Klasse ZCL_SCM_TEND_SEND_EMAILS (CLAS/OC, $TMP); /SCMTMS/TEND ist ENHS/XSB "Erweiterungsspot Ausschreibung"; ausserdem IMG-Hinweis CUS0/IMG /SCMTMS/TEND "Hinweise zur Implementierung" im Paket /SCMTMS/IMG.
11. U20 Klasse ZCL_SCM_TEND_SEND_EMAILS: PUBLIC FINAL CREATE PUBLIC; Interfaces /SCMTMS/IF_COMMON_BADI, /SCMTMS/IF_EX_TEND_SEND_MAILS, IF_BADI_INTERFACE; 8 Methoden: SET_BADI_WORK_MODE (aus IF_COMMON_BADI) und BUNDLE, CREATE_TRIGGER_AFTER_COMMIT, DETERMINE_RECIPIENT, DETERMINE_SENDER, GET_TEXT, REPLACE_TEXT_SYMBOL, VALIDATE_TRIGGERS.
12. U20 Interface /SCMTMS/IF_COMMON_BADI: Methode SET_BADI_WORK_MODE (CHANGING CV_WORK_MODE, CT_WORK_MODE, Typ /SCMTMS/BADI_WORK_MODE); Konstanten GC_MODE_STANDARD_LOGIC_ONLY 'S', GC_MODE_MODIFY_STAND_RESULTS 'M', GC_MODE_CUSTOMER_LOGIC_ONLY 'C'.

Nicht aufgenommen: Wirkung der Work-Modes S/M/C zur Laufzeit (nur Konstantennamen belegt, Aufrufer nicht gelesen); Bedeutung IS_DEFAULT; Methodensignaturen von IF_EX_TEND_SEND_MAILS; Inhalt der Methoden in der Z-Klasse; IMG-Pfad in U20.
