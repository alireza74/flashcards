# Faktennotiz T032 Customizing-Tabellen technisch lesen

Quellen: U20 Mandant 510, 10.12.2026 (TABLE_QUERY); AD = ABAP-Doku ABENDDIC_DATABASE_TABLES_DELIVERY (sap-docs offline).

1. DD02T-Texte (E): DD02L "SAP Tables", DD03L "Table Fields", DD08L "R/3 DD: relationship definitions", DD26S "Base tables and foreign key
   relationships for a view", TVDIR "View Directory", VCLSTRUC "View Cluster Object", CUS_ACTOBJ "Customizing Activity - Object Maintenance".
2. DD02L (AS4LOCAL A): /SCMTMS/C_TORTY TRANSP, CONTFLAG C, CLIDEP X; /SCMTMS/C_OP_STR TRANSP, C, CLIDEP leer (mandantenunabhaengig);
   /SCTM/STRATHD, /SCTM/STRATHDT, /SCTM/STRATM TRANSP, CONTFLAG E, CLIDEP X; /SCMTMS/D_TORROT TRANSP, CONTFLAG A, CLIDEP X.
3. AD: Auslieferungsklasse steuert Transport von Tabelleninhalten bei Installation, Upgrade, Mandantenkopie, Transport; SM30 beachtet sie.
   A = Anwendungstabelle (Stamm-/Bewegungsdaten, von Programmen geschrieben); C = Customizing-Tabelle, Daten nur vom Kunden gepflegt;
   E = Systemtabelle, in die Kunden eintragen koennen, Kundennamensraum in TRESC (Programm RDDKOR54); L = lokale Daten, leer ausgeliefert;
   G obsolet (statt dessen C). Mandantenkopie: bei C und E werden mandantenabhaengige Daten kopiert, mandantenunabhaengige nicht; bei A nur mit Kopierprofil-Kennzeichen.
4. DD08L FRKART TEXT: Texttabelle zu /SCMTMS/C_TORTY ist /SCMTMS/C_TORT_T (Feld TYPE); zu /SCTM/STRATHD ist /SCTM/STRATHDT (Felder SERVICE, STRATEGY).
5. DD03L /SCMTMS/C_TORT_T: Schluessel MANDT, LANGU, TYPE; Nichtschluessel DESCR (/SCMTMS/TOR_TYPE_DESC).
6. DD26S: View /SCMTMS/V_TORTYC auf /SCMTMS/C_TORTY + /SCMTMS/C_TORT_T; /SCTM/V_STRAT auf /SCTM/STRATHD + /SCTM/STRATHDT.
   Weitere Views auf C_TORTY u. a. /SCMTMS/V_TORTYT, /SCMTMS/V_TT_SH, /SCMTMS/VSHTTFUB.
7. TVDIR: /SCMTMS/V_TORTYC AREA /SCMTMS/TOR_CUST TYPE 2; /SCTM/V_STRAT, /SCTM/V_STRATM, /SCTM/V_VC_STRHD, /SCTM/V_VC_STRM AREA /SCTM/CTRL_CUST TYPE 1.
   Domaene VIM_MTYPE: 1 = Single-level maintenance, 2 = 2-level maintenance. /SCMTMS/V_TORTYT nicht in TVDIR.
8. CUS_ACTOBJ: ACT_ID /SCMTMS/V_TORTYC, OBJECTNAME /SCMTMS/V_TORTYC, OBJECTTYPE V, TCODE SM30.
9. VCLSTRUC: View-Cluster /SCTM/VC_PC_STRATEGY enthaelt /SCTM/V_VC_STRHD (OBJPOS 05, Vorgaenger /SCTM/V_PRC_SRV) und /SCTM/V_VC_STRM (06, Vorgaenger /SCTM/V_VC_STRHD).
10. DD03L: /SCTM/STRATHD Schluessel MANDT, SERVICE, STRATEGY (+ CRNAM, CRTIMESTP, CHNAM, CHTIMESTP); /SCTM/STRATM Schluessel MANDT, STRATEGY, SEQUENCE, METHOD.
11. /SCTM/STRATHDT (E): ALC_DEF/ALC Load Consolidation; ALP_DEF/ALP Automatic Load Planning; TSPS_DEF/TM_TSPS; VSRI_SCH/VSR_INTER; VSR_1STEP und VSR_DEF/VSR;
    VSR_CHECK/VSR_CHECK; VSS_DEF/VSS_SCH "Scheduling (Optimizer Server)"; VSS_EMBED/VSS_SCH "Scheduling (Embedded)".
12. /SCTM/STRATM: VSR_DEF 10 VSR_PRE, 20 VSR_PRE_DG, 30 VSR_OPT, 40 VSR_POST, 50 VSR_DG_CHK; VSR_1STEP 10 VSR_PRE, 20 VSR_OPT, 30 VSR_POST, 40 VSR_TSPS.
13. Fehler-Hinweis Werkzeug: TABLE_QUERY mit falschem Spaltennamen liefert die Spaltenliste (STRATHDT: MANDT, STRATEGY, SERVICE, LANGU, DESCR).

14. TSTCT (D): SPRO "Customizing - Projekt ausführen", SM34 "Call View Cluster Maintenance", SM30 "Aufruf View-Pflege", SE11 "ABAP Dictionary Pflege", SE16N "Allgemeine Tabellenanzeige".

Nicht aufgenommen: Speichertabellen von Selektions-/Planungsprofil (nicht gesucht).
