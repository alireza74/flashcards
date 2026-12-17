# Notiz T057 Conditions technisch: Customizing

EG = Enhancement Guide TM 9.x 4.3, 4.3.1 (eg.txt Z. 5061-5124). U20 = Mandant 510, 10.12.2026. Prozesssicht: P018 (notiz-p018.md).

1. EG 4.3: Conditions beeinflussen die Geschaeftslogik; dienen als Filter und zur automatischen Entscheidungsfindung in vielen Bereichen von TM.
2. EG 4.3: Conditions nutzen Eingabewerte (z. B. Attribute der TM-BOs) und bilden sie auf Ausgabewerte ab. Ausgabe: Boolean (BO-Instanz auswaehlen ja/nein), einfacher Wert (z. B. ID eines Geschaeftspartners) oder Menge von Ausgabewerten.
3. EG 4.3: Beispiel: Im Customizing der Speditionsauftragsart eine Condition, die die FUB-Regel ermittelt (z. B. nach Quell- und Ziellokation); aehnlich eine Condition fuer die Verkaufsorganisation.
4. EG 4.3.1: Condition Type (Bedingungsart) definiert moegliche Eingabewerte und die Ausgabe der Conditions dieses Typs. Eingabewerte werden durch Data Access Definitions (DAD, Datenzugriffsdefinitionen) definiert.
5. EG 4.3.1: DAD definiert, wie der Inhalt der Eingabewerte zur Laufzeit gelesen wird: generischer Zugriff auf BO/Knoten/Attribut (konfigurierbar) oder spezielle Klassenmethode (Implementierung noetig).
6. EG 4.3.1: Einer Condition Type werden eine oder mehrere DADs zugeordnet; beim Anlegen einer Condition wird der Input aus diesen DADs aufgebaut.
7. EG 4.3.1: Ausgabe: Einzelwert (Boolean, Produkt-ID) oder ganze Struktur mit mehreren Attributen.
8. EG 4.3.1 Beispiel: Condition Type /SCMTMS/FUBR ermittelt FUB-Regeln fuer Speditionsauftraege; DADs /SCMTMS/TRQ (Speditionsauftragsart) und /SCMTMS/TRQ_ITEM_PRD (Produkt-ID der Position); Ausgabe FUB-Regel-ID. Conditions koennen Art, Produkt oder beides nutzen. Condition wird der Speditionsauftragsart im Customizing zugeordnet.
9. EG 4.3.1: SAP liefert Condition Types und DADs aus; Kunden/Partner koennen eigene definieren. SPRO: SAP Transportation Management > Transportation Management > Basic Functions > Conditions.
10. U20 /SCMTMS/C_CONDTY (Paket /SCMTMS/CONDITION): Schluessel COND_TYPE; Felder STRUCTURE_OUT, ENTRY_BO_KEY, ENTRY_BO_NODE, FDT_MULTIRESULT, IS_SINGLETON (Bedeutungen der Felder siehe notiz-p018 Fakt 14). Texte /SCMTMS/C_CONDTT.
11. U20 /SCMTMS/FUBR: STRUCTURE_OUT /SCMTMS/FUBR_ID; Text D "Frachteinheitsbildungsregel ermitteln", E "Determine Freight Unit Building Rule"; FDT_MULTIRESULT leer.
12. U20 /SCMTMS/C_CN_DAL "Link between the Condition type and the data access definition": Schluessel CONDITION_TYPE, DAD (Fremdschluessel auf /SCMTMS/C_DAD); weitere Felder DEF_DAD, DEF_DEC_TAB_POS, SIMPLIFIED_UI_RELEVANCE.
13. U20 /SCMTMS/FUBR hat 12 DADs, u. a. /SCMTMS/TRQ_TYPE, /SCMTMS/TRQ_ITEM_PRD, /SCMTMS/TRQ_ITEM_WEI, /SCMTMS/TRQ_ITEM_VOL, /SCMTMS/TRQ_ITEM_SLO, /SCMTMS/TRQ_ITEM_DLO, /SCMTMS/TRQ_ITCT_SHC; DEF_DAD X bei TRQ_TYPE, TRQ_ITEM_WEI, TRQ_ITCT_SHC. EG-Name /SCMTMS/TRQ heisst in U20 /SCMTMS/TRQ_TYPE (DAD liest /SCMTMS/TRQ ROOT TRQ_TYPE).
14. U20 Kunden-Condition-Types (nicht /SCMTMS/): u. a. ZTAO_COND_TYPE "Taos Bedingungsart" (STRUCTURE_OUT ZTAO_S_COND_VALUES, FDT_MULTIRESULT X), Z/SCMTMS/INC_RES_01; SAP-Arten ohne Praefix z. B. TCM_RATE "Kostenberechn.-Tarifpreistab. ermitteln" (/SCMTMS/TC_RATETABLE_ID), TCM_CALC (BOOLE_D), LMD_FORM_DET (TFPNAME).

Nicht aufgenommen: Bedeutung DEF_DAD, DEF_DEC_TAB_POS, SIMPLIFIED_UI_RELEVANCE (nicht belegt); Tabelle der Zuordnung Condition -> Speditionsauftragsart nicht geprueft; Bedeutung des fehlenden /SCMTMS/-Praefix bei TCM_*/LMD_*.
