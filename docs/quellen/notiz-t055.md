# Notiz T055 BAdIs in TM finden

EG = Enhancement Guide TM 9.x 4.1, 4.1.1 (eg.txt Z. 4096-4116; 4.1.2 nur als Ausblick). U20 = Mandant 510, 10.12.2026.

1. EG 4.1: BAdI = objektorientiertes Plug-in-Konzept von SAP fuer ABAP; Mechanismus fuer geplante Erweiterbarkeit: der Entwickler der Standardsoftware sieht vorher, dass andere das Verhalten an bestimmten Stellen aendern/erweitern wollen. Eigenes Verhalten additiv oder als Ersatz des Standards.
2. EG 4.1.1: In SAP TM mehr als 170 BAdIs in allen Anwendungsbereichen (Stand Guide TM 9.x).
3. EG 4.1.1: Im IMG (SPRO) unter SAP Transportation Management > Transportation Management > Business Add-Ins (BAdIs) for Transportation Management.
4. EG 4.1.1: Alternativ SE18, F4-Hilfe im Feld BAdI Name, Suche nach /SCMTMS/*.
5. EG 4.1.2 (Ausblick, T056): Implementierung aus dem IMG (zweites Symbol neben dem BAdI-Namen, auch Navigation zu bestehenden Implementierungen) oder SE19; Beispiel Enhancement Spot /SCMTMS/TEND enthaelt alle Tendering-BAdIs.
6. U20 BADI_MAIN (Felder BADI_NAME, INTERFACE_NAME, SINGLE_USE, ...): BADI_NAME LIKE /SCMTMS/% liefert deutlich mehr als 170 Eintraege (unter Zeilenlimit 500, nicht gekuerzt; genaue Zahl nicht gezaehlt). Beispiele: /SCMTMS/TOR_HEADER_CHECK (Interface /SCMTMS/IF_TOR_HDR_CHECK, SINGLE_USE leer), /SCMTMS/TEND_UPDATE_TOR (/SCMTMS/IF_EX_TEND_UPDATE_TOR, SINGLE_USE X); weitere u. a. /SCMTMS/TOR_HEADER_MODIFY, /SCMTMS/TOR_ITEM_CHECK, /SCMTMS/FUB_CORE, /SCMTMS/PLN_PRE_PROC, /SCMTMS/PLN_POST_PROC, /SCMTMS/DETERMINE_BUPA, viele *_SE_* (Service-Schnittstellen).
7. U20 BADI_SPOT (BADI_NAME, ENHSPOTNAME): Enhancement Spot /SCMTMS/TEND mit 11 BAdIs, u. a. /SCMTMS/TEND_SEND_EMAILS, /SCMTMS/TEND_UPDATE_TOR, /SCMTMS/TEND_EVALUATE_RESPONSE, /SCMTMS/TEND_RESTART.
8. U20 BADI_IMPL (BADI_NAME, ENHNAME, BADI_IMPL, CLASS_NAME): Kundenimplementierungen, z. B. /SCMTMS/TEND_SEND_EMAILS -> Enhancement-Implementierung ZSCM_IMPL_TEND_SEND_EMAILS, BAdI-Impl. ZSCM_TEND_SEND_EMAILS, Klasse ZCL_SCM_TEND_SEND_EMAILS; /SCMTMS/FUB_CORE -> Z4FLOW_ENH_IM_PLN_FUB_CORE / Z4FLOW_BADI_IM_FUB_CORE / ZCL_4FLOW_IM_FUB_CORE; /SCMTMS/PLN_PRE_PROC -> ZCHB_PLN_OPT_PRE_PROC.

Nicht aufgenommen: IMG-Pfad nicht in U20 nachgesehen (Bezeichnung im S/4-IMG evtl. anders); genaue BAdI-Anzahl; Bedeutung SINGLE_USE (Mehrfachnutzung) nicht aus U20-Domaene belegt; klassische BAdIs (SXS_ATTR) nicht geprueft; Implementierungsschritte 4.1.2 (T056).
