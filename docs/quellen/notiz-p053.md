# Notiz P053 Transportation Units und Service Orders (Sitzung 22, 10.12.2026)

Quellen: K = s4tm2-u8-l1.txt (S4TM2 U8 L1 "Transportation Units and Service Orders"); U = U20 510. Service-Order-Grundlagen bereits P048.

1. TU = Bedarf und Kapazitaet; Aehnlichkeiten mit FU und FO, aber auch Unterschiede. (K)
2. Arten: Trailer Unit, Railcar Unit, Container Unit, Package Unit; dafuer FO-Typen und TU-Typen konfigurieren. (K)
3. TUs haben Stages; Trailer-, Railcar-, Container-Ressourcen zuordenbar; Package Unit = ein oder mehrere Packstuecke mit Packmittel. (K)
4. TUs bewegen sich nicht selbst (brauchen LKW, Lok, Schiff, Flugzeug) -> Zuordnung zu Frachtbeleg -> Bedarf wie FU. (K)
5. Zuordnung direkt (Trailer Unit -> Road FO) oder indirekt (Container Unit -> Trailer Unit -> Road FO). (K)
6. Frachtbeleg nicht in Frachtbeleg; TUs verschachtelbar: FU -> Package Unit -> Container Unit -> Trailer Unit -> Road FO = drei Konsolidierungsstufen. Trailer Unit nicht in Trailer Unit (analog fuer die anderen). (K)
7. Kapazitaet: TU kann mehrere Bedarfe mit unterschiedlichen Quell-/Zielorten buendeln (Trailer A->B->C mit FUs A-B, A-C, B-C). (K)
8. Empfehlung: TUs vermeiden, wenn ohne modellierbar (mehr Planungsentscheidungen, Komplexitaet); fuer viele Szenarien aber zwingend. (K)
9. Anlegen: manuell im Cockpit; VSR-Optimizer: Trailer/Railcar Units aus FU, Container, Package Units; Load Consolidation: Trailer/Container Units aus FU und Package Units; Package Units vom Typ lineare Verteilung aus Road FOs extrahieren; FUB: alle vier, aber reine Bedarfsbelege ohne Konsolidierung. (K)
10. Customizing: TM > Planning > Transportation Unit > Define Transportation Unit (TU-Typ); TU-Kategorie Trailer/Railcar/Container/Package; beim Anlegen nur passende Typen angeboten. (K)
11. Beispiel: Trailer TU1 enthaelt FU1, FU2, eigene Stages; Mover-FO1 deckt eine TU-Stage, Mover-FO2 zwei. (K)
12. U20 /SCMTMS/C_TORTY: Kategorie (Domaene /SCMTMS/TOR_CATEGORY) TU = Transporteinheit, daneben TO Frachtauftrag, BO Frachtbuchung, FU Frachteinheit, SO Serviceauftrag, TC Frachtbelegexemplar fuer Ausschreibung. Feld TU_CAT (Domaene /SCMTMS/TOR_TU_CAT): T Anhaengereinheit, R Waggoneinheit, C Containereinheit, P Verpackungseinheit, O Sendung. Typen: TRLR (T), RC (R), CN (C), PKG (P). (U)
13. Service Order Customizing: Define Item Types for Freight Order Management; Service Order > Define Service Order Types; Basic Functions > General Settings > Define Service Types; Change Controller fuer Reaktion auf Aenderungen. (K)
14. Service Order Type -> erlaubte Service Item Types (Item Types der Kategorie Service); je Service Item Type erlaubte Service Types; System schlaegt Default-Service-Type vor; nicht erlaubter Service Type -> Warnung. (K)
15. Service Order Inhalt zusaetzlich: Transportkosten, Notizen, Anlagen, Aenderungsbelege, Verwaltungsdaten, Output-Management. (K)
