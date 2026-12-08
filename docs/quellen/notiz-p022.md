# Faktennotiz P022 Transportrelevanz von Auftraegen und Lieferungen (04.12.2026)

Quellen: Kurs S48600 U5 L1 "Defining Transportation Relevance" (Cache s48600-u5-l1.txt); Kurs S4TM2 U3 L1
"Defining Transportation Relevance for Orders and Deliveries" (Cache s4tm2-u3-l1.txt); SAP-Hilfe S/4HANA 2025 FPS02:
"Configuring Integration of Orders and Deliveries" (Internal TM Component, loio 5599d775534b46bdbeafef17abf9b65c),
"Internal TM Component Integration" (loio 04474a8485384e3fbfcb346d943b3217); U20 Mandant 510.

1. Kurs U5 L1: Anlegen einer Transportanforderung ist das Ereignis, das den TM-Prozess startet; ausgeloest durch
   transportrelevante Positionen eines Ausgangsbelegs (z. B. Kundenauftrag, Lieferung). Wie, haengt vom Deployment ab.
2. Kurs: Ausloesende Belege: Kundenauftraege, Kundenretouren, Bestellungen, Umlagerungsbestellungen, Retouren-
   Umlagerungsbestellungen, Verkaufs-Lieferplaene, MM-Lieferplaene, Auslieferungen, Anlieferungen.
3. Kurs: Drei Startpunkte: LSP (Speditionsauftrag, Speditionsangebot als Transportanforderung; manuell im TM-UI oder EDI);
   Side-by-Side (Replikation, auftragsbasierte oder lieferbasierte Anforderung); Embedded (kein eigener Anforderungsbeleg,
   Freight Unit ist Startobjekt, direkt aus dem Ursprungsbeleg).
4. Kurs U5 L1: Belege aus SD, MM, LE lassen sich integrieren. Einstellungen: Integration ueber Steuerschluessel aktivieren;
   logistisches Integrationsprofil anlegen; Profil der Belegart zuordnen. (S4TM2 U3 L1 nennt dieselben drei Schritte.)
5. Hilfe: Customizing TM > Integration > Logistics Integration > Internal TM Component Integration:
   Define Control Keys for Document Integration - Steuerschluessel bestimmen, welche Belege einer Belegkette in TM
   integriert werden; beliebig viele; Integrationsmodus internes TM-Component oder externes TM-System.
6. Hilfe: Activate Integration of Sales Documents: Steuerschluessel je Kombination Verkaufsbelegart, Verkaufsbereich
   (VkOrg, Vertriebsweg, Sparte), Versandbedingung. Steuerschluessel entscheidet, ob Verkaufsbeleg und zugehoerige
   Auslieferung integriert werden. Beim Anlegen erhaelt der Beleg den Steuerschluessel (Parameter TM_CONTROL_KEY),
   ebenso alle relevanten Folgebelege (z. B. Auslieferung).
7. Hilfe: Activate Integration of Purchasing Documents: Steuerschluessel je Belegart, Einkaufsorganisation, Einkaeufergruppe;
   Bestellungen, Umlagerungsbestellungen, Retouren, Lieferplaene.
8. Hilfe: Activate Integration of Delivery Documents: Steuerschluessel je Versandstelle, Lieferart, Versandbedingung.
   Lieferung erbt sonst den Steuerschluessel vom Vorgaenger (Auftrag/Bestellung); dann wird diese Einstellung ignoriert.
   Noetig nur, wenn die Lieferung integriert werden soll, der Auftrag aber nicht.
9. Hilfe: Determine Transport-Driven Process Relevance for Deliveries: im transportgetriebenen Prozess ist die Lieferung
   fuer die Lagerausfuehrung gesperrt, solange geplant wird; Freigabe hebt die Sperre auf.
10. Hilfe "Internal TM Component Integration": Transportrelevanz fuer Verkaufs-, Einkaufs- und Lieferbelege definierbar.
11. U20: Tabelle TMS_C_CONTROL "Integration Control", Schluessel TM_CTRL_KEY; Felder INT_MODE (Domaene TMS_INTEGRATION_MODE:
    leer = External TM System, I = Internal TM Component), SLS_TO_TM_IND, PUR_TO_TM_IND, OD_TO_TM_IND, ID_TO_TM_IND u. a.
    Beispiel 0052: INT_MODE I, SLS_TO_TM_IND X, OD_TO_TM_IND X. Schluessel 0001-0015 mit INT_MODE leer.
12. U20: Tabelle TMS_C_SLS "Determination of Integration Relevance SD": Schluessel VKORG, VTWEG, SPART, AUART, VSBED;
    Felder TM_CTRL_KEY, LOGINT_PROFILE. Beispiel 0001/01/01/TA/01 -> 0052, Profil A001.
    Weitere Tabellen: TMS_C_PUR (Relevance PUR), TMS_C_SHP (Relevance SHP), Paket INT_TM_ERP_BASICS.
13. Kurs U5 L1: Incoterms (ICC) regeln Aufgaben, Kosten, Risiken; manche verlangen einen Incoterm-Ort. Incoterm-Ort ist eine
    TM-Stammdatenlokation, nutzbar fuers Routing. Feld Incoterms (Teil 2) per App "Assign Location to Incoterm Location"
    auf eine TM-Lokation abbilden; fuer Stufenbildung nutzbar.
14. Kurs: Feld "Incoterm Location Stage Building" im logistischen Integrationsprofil. Ohne Incoterm oder ohne Kennzeichen
    "Incoterm Location" am Incoterm: nur eine Stufe Quelle -> Ziel. Regeln: initial = zwei aktive Stufen (Default);
    01 Quelle->Incoterm-Ort Typ 1 (eine Stufe); 02 Typ 2 (aktive Stufe Quelle->Ort + nicht planungsrelevante Ort->Ziel);
    03 Ort->Ziel Typ 1 (eine Stufe; z. B. Empfaenger plant nur ab Incoterm-Ort); 04 Typ 2 (aktive Ort->Ziel + nicht
    planungsrelevante Quelle->Ort); 05 zwei aktive Stufen.
15. U20: Feld INC_LOC_STAGE_RULE in /SCMTMS/S_LOGINT_PRF_SETTINGS, Domaene /SCMTMS/INC_LOC_STAGE_RULE mit Werten leer, 01-05
    (Texte wie Kurs; leer = "Two Active Stages - Type 1", 05 = "Two Active Stages - Type 2").

Nicht aufgenommen: Incoterm-Liste des Kurses (enthaelt veraltete Incoterms DES/DEQ/DAF/DDU, Kursstand unklar);
Lieferplan-Zeitraum-Regelgruppen; Textartenzuordnung; erweiterte Stufenbildungsvariante (Hilfe) -> P023/spaeter.
