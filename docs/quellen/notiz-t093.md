# Notiz T093 Webservices erweitern

Quelle: `eg.txt` 8 (Z. 13708-14757). S4TM6 nicht verfuegbar. U20 bei Bau nicht erreichbar (Timeout).

## EG 8 Einleitung
1. TM nutzt Enterprise Services fuer Prozessintegration: A2A (innerhalb des Unternehmens) und B2B (ueber Unternehmensgrenzen). Standard deckt die haeufigsten Faelle ab (Kerninhalt der BOs).
2. Erweiterung noetig, wenn Kunden/Partner TM oder integrierte Anwendungen erweitert haben und das in Services abbilden wollen.
3. Von SAP empfohlen: Standardservice in eigenem Enhancement-Namespace erweitern; Erweiterung verweist auf den Standardservice.
4. Jedes SAP Enterprise Service kann erweitert werden; modifikationsfrei; Erweiterungsstruktur und Backend-Implementierung aendern sich beim Upgrade nicht, wenn der Service sich nicht oder kompatibel aendert; fuer neue Service-Version neue Erweiterung entwickeln.

## 8.1
5. Nachricht: Message Header, Business Document, optional Attachment. Business Document = Knotenhierarchie, eigentlicher fachlicher Inhalt.
6. Zwei Optionen: (a) Message Data Type erweitern (Enhancement Data Type an Message Data Type), (b) Business-Document-Struktur erweitern = empfohlen; Erweiterung dort, wo sie semantisch hingehoert (z. B. zusaetzliche Partei am bestehenden Party-Knoten). Eigener Enhancement-Knoten moeglich, wenn semantisch kein passender Knoten.
7. So wenige Knoten wie moeglich, so viele wie noetig; lieber Attribut an bestehendem Knoten.
8. Datentypen modelliert im Enterprise Service Repository (ESR); erweiterbar, wenn explizite ESR-Datentyp-Darstellung.
9. Empfohlen: nur Datentypen erweitern, die nur in einer Nachricht verwendet werden; sonst Erweiterung auch in anderen Nachrichten, dann BAdIs aller betroffenen Nachrichten implementieren. Where-used-Liste im ESR.

## 8.1.1 Beispiel
10. Sales Order Integration ERP -> TM: Route ID vom ERP-Kundenauftrag zum TM-Transportation-Request.
11. Sender: Outbound Interface `ODP_TransportationRequestSUITERequest_Out` (Operation Send Sales Order to Transportation Management System). Empfaenger: Inbound Interface `IntracompanyTransportationRequestRequest_In` (Import Order from SAP ERP). Nachrichtentyp `TransportationRequestSUITERequest`.
12. Attribut Route als direktes Unterelement des Knotens TransportationRequest, Datentyp `TranspReqSUITEReqTranspReq` (Kopfebene).

## 8.1.2 Schritte
13. SLD: Product und Software Component anlegen; Abhaengigkeiten EnSWCV zu SWCV definieren.
14. ESR: EnSWCV importieren; Namespace anlegen; Enhancement Data Type; Data Type Enhancement fuer TM; fuer ERP (ECC).
15. Backend: Enhancement-Proxy-Struktur in ECC generieren + Outbound per BAdI; in TM generieren + Inbound per BAdI.
16. Im PI-System `SXMB_IFR` fuer Zugang zu SLD und ESR; Backend: `SPROXY` und BAdI-Transaktionen.

## 8.2 SLD
17. Kundenerweiterung immer in einer Nicht-SAP Product Version mit Enhancement Software Component Version (EnSWCV); trennt Standard von Erweiterungen und Erweiterungen verschiedener Partner voneinander.
18. Beispiel-EnSWCV `PIZENHHPTMCOMPONENT`.
19. Registerkarte Dependencies: Prerequisite SWCVs definieren; Beispiel SAPTM 1.40 (TM 9.3) und ECC-Version (ESA ...).

## 8.3 ESR
20. EnSWCV aus SLD ins ESR importieren; Namespace anlegen (Beispiel `http://zenhhptm.com/xi/enhancement`), ueber Change Lists aktivieren.
21. Data Type (Route) im Namespace; Data Type Enhancement fuer TM-Seite (Empfaenger) und fuer ECC-Seite (Sender) zum Typ `TranspReqSUITEReqTranspReq` (SAP-Namespace `http://sap.com/xi/TMS/Global`).

## 8.4 Backend
22. In beiden Systemen Proxy-Struktur fuer die Erweiterung generieren; DDIC-Darstellung des Service Message Data Type und WSDL werden (automatisch) erweitert.
23. Voraussetzung: RFC-Verbindung `SAP_PROXY_ESR`, Typ G (HTTP zu externem Server), damit ESR-Inhalt im Backend sichtbar.
24. `SPROXY`: EnSWCV > Data Type Enhancements, z. B. `ZENHPECC` > Generate (Wizard).
25. ECC-BAdI `SHP_BADI_FILL_XI_MESSAGE` (SE18), Methode `IF_SHP_BADI_FILL_XI_MESSAGE~FILL`; BAdI hat Beispielimplementierung fuer TM.
26. TM-BAdI `/SCMTMS/TRQ_SE_TPNRQ_REQ`; IMG: ... Business Add-Ins (BAdIs) for Transportation Management > Integration > Enterprise Services > Forwarding Order Management > Forwarding Order > BAdI for TransportationRequestRequest_In. Methode `CHANGE_MODIFICATION`.
27. Methode bekommt Nachrichtendaten in `IS_INPUT` inkl. Erweiterung; Daten werden in BOPF-Modifikationen fuer `/SCMTMS/TRQ` umgesetzt; Methode kann Modifikationen vor Ausfuehrung anpassen/ergaenzen (Root-Modifikation um `ZENHROUTE`).
28. Ohne Erweiterungsfeld `ZENHROUTE` am TRQ-Root Aktivierungsfehler; entweder Feld als Erweiterungsfeld anlegen oder auf vorhandenes Root-Attribut mappen.

## EG-Unstimmigkeiten
- 8.4.1 Pfad schreibt `PIZENHHPTMCOMPOMENT` (Tippfehler).
- 8.1.2: "System Landscape Dictionary" statt Directory.
- Typname einmal `TranspReqSUITEReqTransReq` statt `...TranspReq`.
