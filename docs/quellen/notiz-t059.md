# Notiz T059 Condition Types und Conditions anlegen

EG = Enhancement Guide TM 9.x 4.3.3-4.3.5 (eg.txt Z. 5441-5601). U20 = Mandant 510, 10.12.2026.

1. EG 4.3.3: Kunden/Partner koennen eigene Condition Types anlegen. SPRO: ... > Basic Functions > Conditions > Define Condition Types, Neue Eintraege.
2. EG 4.3.3 Felder (Beispiel /SCMTMS/FUBR): Condition Type, Description, "Only one condition allowed for this condition type" (gesetzt: nur eine einzige Condition dieses Typs), "Result is a structure" (gesetzt: Ergebnis ist Struktur statt Einzelattribut; Strukturname in Result DDIC Type), Result DDIC Type /SCMTMS/FUBR_ID, Business Object /SCMTMS/TRQ, BO Node Name ITEM (Knoten, dessen Schluessel Input der Condition sind).
3. U20 /SCMTMS/C_CONDTY: Felder IS_SINGLETON ("Mehrere Bedingungen fuer Bedingungsart zulaessig?"), FDT_MULTIRESULT ("Bedingungsergebnis von BRFplus ist eine Struktur"), STRUCTURE_OUT, ENTRY_BO_KEY, ENTRY_BO_NODE (Feldtexte aus notiz-p018 Fakt 14). /SCMTMS/FUBR: STRUCTURE_OUT /SCMTMS/FUBR_ID, IS_SINGLETON leer, FDT_MULTIRESULT leer.
4. EG 4.3.4: DADs einem Condition Type zuordnen; die zugeordneten DADs sind der Pool moeglicher Eingabedaten. SPRO: ... > Conditions > Assign Condition Type to Data Access Definition; Neue Eintraege, je DAD wiederholen, sichern. Beispiel /SCMTMS/FUBR: /SCMTMS/TRQ_TYPE, /SCMTMS/TRQ_ITEM_PRD.
5. U20: Zuordnung in /SCMTMS/C_CN_DAL; /SCMTMS/FUBR hat 12 DADs (notiz-t057 Fakt 13).
6. EG 4.3.5: Voraussetzung sind passende Condition Types und DADs. Transaktionen im Benutzermenue: Application Administration > General Settings > Conditions.
7. EG 4.3.5 Schritte: (1) Create Condition; (2) Condition-ID, Beschreibung, Condition Type, Origin of Condition (Beispiel DEMO_FUBR_COND, /SCMTMS/FUBR, BRFplus Decision Table); (3) Button Data Access Definition: Teilmenge der dem Typ zugeordneten DADs als Input waehlen; (4) Entscheidungstabelle pflegen (Input-Spalten je DAD, Output-Spalten laut Condition Type; Beispiel Art FWO + Produkt DIT-PROD-10-1 -> FUB-Regel A-FUBR-01); (5) sichern, Condition ist nutzbar.
8. EG 4.3.5 Origin: Direct Business Object Access (Input wird direkt als Output uebernommen); Condition based on BRFplus Decision Table (Default; Mapping Input -> Output in Entscheidungstabelle); Condition based on BRFplus Expression (logischer Ausdruck, Ergebnis Ja/Nein).
9. EG 4.3.5: Beispiel-Condition im Customizing der Speditionsauftragsart nutzbar; FUB-Regel wird beim Anlegen ermittelt. Wird eine FUB-Regel im Speditionsauftrag-UI eingegeben, uebersteuert sie die Condition.
10. U20 (notiz-p018 Fakt 16-17): /SCMTMS/D_CONDDE Kopf, CONDITION_ORIGIN B/E/F; Transaktionen /SCMTMS/WD69A/B/C Bedingung anlegen/bearbeiten/anzeigen.
11. U20 /SCMTMS/D_CONDDE fuer /SCMTMS/FUBR: DET_FUBR "Ermittlung FUBR" (ORIGIN F, BRFplus-GUIDs FDT_APPL_GUID, FDT_FUNC_GUID, FDT_EXPR_GUID gefuellt, COND_INACTIVE leer), FUBR_TU "FUBR fuer TU-Bildung" (F).
12. U20 /SCMTMS/D_CNDDO "Data Object Data": Schluessel CONDITION_ID, DB_KEY; Felder DAD (Fremdschluessel /SCMTMS/C_DAD), DEC_TAB_POS, DOBJ_ID, gleiche Zugriffs-Includes wie C_DAD. DET_FUBR: 3 Eintraege, einer mit DAD /SCMTMS/TRQ_ITEM_PRD (DEC_TAB_POS 30), zwei mit leerem DAD.

Nicht aufgenommen: Bedeutung der Eintraege ohne DAD in D_CNDDO; Inhalt der BRFplus-Entscheidungstabelle DET_FUBR; Benutzermenue-Pfad in S/4 nicht geprueft; Kap. 4.3.6 Simulation, 4.3.7 Aufruf im Code (Lehrplan T060).
