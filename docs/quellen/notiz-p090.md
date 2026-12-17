# Notiz P090 Organisationszuordnung und Nummernkreise (11.12.2026)

Quellen: N1 = SAP-Hilfe S/4HANA 2025 "Define Number Range Intervals for Freight Order Management" (loio c647eaf9ca3a4a1dada5f0b7b1a7abe0);
H2 = "Settings for the Forwarding Order" (loio 0cd3a71d629a435696455f60f7d5e984); W = "Waybill Stock Definition" (loio a3ae1843aa8b4f049e4a194ab8faeaef);
sonst fruehere Notizen. U20 nicht verbunden. Organisationsmodell selbst: P007, FO-Org-Ermittlung: P034, Charges Profile: P069, Forwarding House/Intracompany: P087.

1. N1: Eine Customizing-Aktivitaet fuer die Nummernkreisintervalle von Freight Unit, Freight Order und Freight Booking: Transportation Management > Freight Order Management > Define Number Range Intervals for Freight Order Management.
2. N1: Beim Anlegen bekommt der Beleg eine eindeutige Nummer aus dem Intervall, das der Belegart im Customizing zugeordnet ist.
3. N1: Intervall anlegen: Schluessel hoechstens zwei Zeichen alphanumerisch; Grenzen eingeben; Intervalle duerfen sich nicht ueberschneiden, jede Nummer nur einmal. Danach den Intervallschluessel in der Belegart eintragen.
4. H2: Nummernkreisintervall fuer die IDs der Speditionsauftraege einer Art: Forwarding Order Management > Define Number Range Intervals for Forwarding Order Management.
5. notiz-p077 Fakt 16 / s4tm3-u4-l2: FSD-Nummern: Settlement > Freight Settlement > Define Number Range Intervals for Freight SDs; Nummer aus dem Nummernkreis, der fuer die Belegart vorgesehen ist.
6. notiz-p034 Fakt 8: Nummernkreis ist Inhalt der FO-Art.
7. s48600-u3-l2: Eigener Nummernkreis fuer One-Time Locations: SAP-Hinweis 2981536 (KBA, TM-MD-TN-LOC, gelesen 11.12.2026): Nummernkreisobjekt
   /SCMTMS/OT, Standardintervall 01 (1 bis 999999999999). Der Code sortiert die Intervalle nach Nummernkreisnummer und nimmt das erste. Loesung:
   in SNRO Objekt /SCMTMS/OT neues zweistelliges Intervall, das zuerst sortiert, z. B. "00". Intervalle werden nicht automatisch aufgezeichnet;
   Transport manuell ueber Intervall -> Transportieren.
8. W: Waybill Stocks = Nummernvorraete, um Belegen (Speditionsauftrag, Freight Order, Freight Booking, Freight Unit) Frachtbriefnummern zuzuteilen; App Waybill Number Stocks (Launchpad), fuer alle Verkehrsarten, auch ohne Verkehrsart.
9. W: Voraussetzung Number Stock Types: Transportation Management > Master Data > Waybill Stock > Define Waybill Number Stock Types. Fuer MAWB-Vorraete Airline Codes (Master Data > Business Partners > Define IATA Airline Codes).
10. W: Parcel: Tracking-Number-Vorraete je Kombination Purchasing Organization und Carrier.
11. W: House Waybills: Vorrat fuer Sales Organizations und Ordering Parties; Suchreihenfolge: 1. Kombination Sales Org + Ordering Party, 2. Ordering Party, 3. Sales Organization.
12. W: Speditionsauftrag Luft braucht einen Air Waybill Type, bevor man eine Nummer zieht.
13. W: Master Waybills: Vorrat je Purchasing Organization und Carrier (lokal oder global); MAWB braucht Airline Code, Master B/L See/Land optional SCAC. Nummern koennen an eine Purchasing Organization delegiert werden.
14. W: Kein passender Vorrat: System sucht in PPOME die uebergeordneten Organisationen, bis eine einen Vorrat hat, und nimmt die Nummer von dort.
15. H2: HBL/HAWB-Nummernkreise in den TM-Stammdaten Sales Organizations und Ordering Parties zuordnen; im Speditionsauftrag Nummer eintragen oder aus dem Nummernkreis ziehen; in der Speditionsauftragsart abschaltbar.
16. H2: Speditionsauftragsart gibt Default Sales Organization vor (auch in P089).
17. U20 510 (11.12.2026): /SCMTMS/C_TORTY Feld NR_RANGE (DTEL /SCMTMS/TOR_NUMBERRANGE "Nummernkreisintervall"), dazu NR_RANGE_HBL "HFB Nummernkreisintervall".
    Beispiele: FO-Arten 1000, 2000, YR01 -> FO; FU-Art ZFU1 -> FU; Booking-Art BSEA -> BO.
18. U20 510: /SCMTMS/C_TRQTY Feld NRANGE_INTERVAL ("Nummernkreisintervall im Speditionsauftragsmanagement"), dazu NRANGE_INT_TEMPL (Vorlage-Nummernkreisintervall).
    Beispiele: FWDS -> 04, ZF01 -> 01 (beide CATEGORY 03). ZF01 hat DEFAULT_SALESORG 40000051.
