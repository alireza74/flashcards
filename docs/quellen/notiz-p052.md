# Notiz P052 Lagerintegration im Ueberblick (Sitzung 22, 10.12.2026)

Quellen: K1 = s48600-u7-l2.txt (S48600 U7 L2 "Integrating into Warehouse Processes"); K2 = s4tm2-u8-l2.txt (S4TM2 U8 L2 "Warehouse Integration"); U = U20 510.

1. Alle Lagerloesungen sind ueber die Lieferung an TM angebunden. (K1)
2. Bestandsfuehrung: Inventory Management, IM mit Handling Unit Management, Stockroom Management (ehemals LE-WM), EWM. (K1)
3. Ohne Lager: Transportbedarf = Lieferung -> FU -> FO -> Ausfuehrung; HUM optional. (K1)
4. Stockroom Management: kleine bis mittlere Lager, direkt in die LE-Lieferung integriert; fuer Bestandskunden mit LE-WM; Lizenz in S/4HANA Enterprise Management enthalten; keine Innovationen geplant, EWM strategisch; SAP Note 2577428. (K1)
5. EWM fuer komplexe Lager: fahrerlose Transportfahrzeuge, Foerdertechnik, hoher Umschlag. (K1)
6. Zwei Wege TM-EWM: auf Basis Freight Order = ASR (Basislizenz); auf Basis Transporteinheit = EWM-Integration (Advanced-Lizenz). (K1)
7. Advanced: Lieferungen aus TM-Planung auf Kundenauftragsbasis, Ladeplan an EWM, TU in EWM aus der FO. Notes 1984252, 2269324. (K1) Note 1984252: Umfang und Einschraenkungen der direkten Integration. (K2)
8. Klassischer TU-Ablauf (ein Stopp beschrieben, bei mehreren Stopps je Stopp mit EWM-Ladeort wiederholt; Multi-Pick und Multi-Drop nicht unterstuetzt): KA; FU, Planung, FO; Lieferung aus TM ausloesen; Auslieferung an TM (DTR + FU) und EWM (Outbound Delivery Order); Ladeplanstatus Load Plan Finalized -> LoadingAppointmentRequest; EWM legt TU an, ordnet ODOs zu; Lageraktivitaeten, alle ausser Laden vor Ankunft am Tor; WA optional; Abfahrt -> LoadingAppointmentNotification an TM, Lieferung im ERP aktualisiert, DTR aktualisiert; FO Ausfuehrungsstatus In Execution, Cargo-Receipt-Status Shipped, Handling-Status Not Unloaded (Entladung am naechsten Stopp); FO-Ausfuehrung abschliessen. (K1)
9. Geschichte: TM 9.0 ueber ERP-Shipments; ab 9.1 direkt; seit S/4HANA 1709 TM und EWM im selben System. (K2)
10. Szenarien: auftragsbasiert (Kundenauftraege / Bestellungen) und lieferbasiert (Aus-/Anlieferungen). (K2)
11. Lieferbasiert: ODO in EWM gesperrt bis TM-Planung fertig; Ladeanweisung legt TU an und ordnet ODOs zu -> entsperrt, Carrier-Infos aus TM; FO existiert als TU in EWM, gleiche Belegnummer in allen drei Systemen. (K2)
12. Auftragsbasiert: Lieferung aus FU-basierten Vorschlaegen nach Planung, mit vorgeschlagenem Termin; ODOs ohne TU gesperrt; FO-Status Cargo Ready for Loading -> Ladeanweisung an EWM -> TU. WA in EWM aktualisiert Bestand, Lieferungen und FO (fuer spaetere Frachtkostenabrechnung). (K2)
13. TM-Belege in der Lieferung im Belegfluss, Tab TM-Status. (K2)
14. U20: FO-Typ-Feld EWM_INT_PROFILE (Datenelement "EWM-Integrationsprofil"), Wert 1000 z. B. bei 4010, 5010, ZFO. (U)
