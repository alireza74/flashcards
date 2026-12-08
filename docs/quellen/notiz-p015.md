# Faktennotiz P015 Standardrouten und Fahrplaene (03.12.2026)

Kurs A = S48600 U3 L5 (s48600-u3-l5.txt), Kurs B = S4TM2 U2 L4 (s4tm2-u2-l4.txt).

1. Default Route = Folge von Lokationen von Start zu Ziel (einzelne Lokationen oder ganze Zonen); Blaupause, lenkt den Fluss durchs Netz. (A)
2. Kann Reihenfolge von Umschlaglokationen fuer intermodale Transporte vorgeben; bei Lkw-mit-Anhaenger-Szenarien mit dynamischem Umkoppeln die Reihenfolge der An-/Abkoppelorte. (A)
3. Je Stufe der Route: Verkehrsart, Frachtfuehrer, Fahrplan u. a. angebbar. (A)
4. Default Route = Stoppfolge fuer eine Start-/Ziel-Kombination; nutzbar statt Umschlagketten bei Kundenauftraegen und Lieferungen, Speditionsauftraegen, Speditionsangeboten; manuell aenderbar, wenn gewuenschte Route vom Vorschlag abweicht. Fiori: Master Data -> Define Default Routes. (B)
5. Schedule = Folge von Stopps (Haefen, Flughaefen, Gateways), gueltig fuer Zeitraum; Schiff/Lkw/Flugzeug wiederkehrend auf ganzer Folge oder Teil. Abhaengig von Transitdauer, Cut-off-Zeiten, Aufenthaltsdauer. (A)
6. Pflege je Geschaeftspartner/Frachtfuehrer; Lade-/Entladepunkte. (A, B)
7. Gateway-Fahrplaene: fuer Hubs wie CFS (Konsolidierung/Dekonsolidierung); Referenz auf Carrier-Fahrplan je Stufe uebernimmt Abfahrtsregeln und Reisen. Arten: Road Gateway Schedule (zwei Gateways per Strasse), Sailing Schedule (zwei Ocean-Gateways, Lade-/Loeschhaefen), Master Flight Schedule (Airport-Gateways, Anschlussfluege durch Referenz auf mehrere Carrier-Flugplaene). (A)
8. Carrier-Fahrplaene: Stoppfolgen nicht zwingend mit Gateways; Abfahrtsregeln -> Abfahrten automatisch unter Beachtung Transitdauer und Cut-off. Arten: Ocean Carrier Schedule (Schiff), Carrier Flight Schedule (Flugzeug, auch Anschlussfluege mit mehreren Stufen/Frachtfuehrern), Road Schedule (Lkw). (A, B)
9. Gateway direkt = A nach B ohne Wechsel der Verkehrsart (Bsp. GW Nuernberg -> GW Hamburg per Lkw); indirekt = mit Wechsel (GW Hamburg -> GW Kapstadt per Lkw und See). (B)
10. Gateway = Hub, an dem Fracht konsolidiert und dekonsolidiert wird. (B)
11. Fahrplanart (schedule type) definiert ueber Kombination Verkehrsart, Gateway, direkt, Referenz. In der Art: begrenzte Kapazitaeten, Transportkosten. (B)
12. Mehrstopp-Fahrplan in beliebiger Teilfolge nutzbar (nicht ab erstem bis letztem Stopp). (B)
13. Upload: FB /SCMTMS/BAPI_SCHEDULE_SAVEMULT (See, Luft, Strasse); Report /SCMTMS/SCH_UPLOAD (Luft, Tabelle/CSV). Loeschen: FB /SCMTMS/BAPI_SCHEDULE_DELMULTI oder Report /SCMTMS/SCH_DELETION. (B)
14. Vier Wege fuer Fahrplanabfahrten: manuell fuer ein Datum; aus Abfahrtsregeln (z. B. jeden Montag 12 Uhr); Upload-Report /SCMTMS/SCH_UPLOAD; FB /SCMTMS/BAPI_SCHEDULE_SAVEMULT. (B)
15. Luft/See: Partner mieten Platz an gemeinsam genutzten Anlagen; mehr Wettbewerb und Regulierung -> weniger Flexibilitaet als Strasse -> strukturierte Planung mit Fahrplaenen. (B)
16. U20 TSTCT: /SCMTMS/WD82A/B/C Fahrplan anlegen/bearbeiten/anzeigen; /SCMTMS/WD83A/B/C Standardroute anlegen/bearbeiten/anzeigen; /SCMTMS/SCH_TYPE "Customizing fuer Fahrplanart definieren"; /SCMTMS/SCH_CRT_DEP "Anlegen von Fahrplanabfahrt"; /SCMTMS/SCH_UPLOAD "Fahrplan-Upload"; /SCMTMS/SCH_DELETION "Fahrplan-Loeschreport".
17. U20 /SCMTMS/C_SCHTY "Fahrplanarten definieren": Feld CAT "Fahrplantyp" (Domaene /SCMTMS/SCH_CAT: S Fahrplan, D Standardroute), MOT Verkehrszweig, CONSOLIDATION "Fahrplan verwendet Gateway", CONS_DIRECT "Direkt", REFERENCE "Referenz zu anderem Fahrplan", USE_CAPA "Kapazitaeten verwend.", USE_COSTS "Transportkosten verwenden", TOR_TYPE Belegart.
18. U20 Arten: 1000 S/03 (See), 1100 S/05 (Luft), 1200 S/01 (Strasse), 1300 S/02 (Bahn), 2000 S/03 Gateway, 2100 S/03 Gateway+Referenz, 2200 S/01 Gateway+Direkt, 2500 S/05 Gateway, 2600 S/05 Gateway+Referenz, 3000 D/01 (Standardroute). TVTRT: 01 Strasse, 02 Bahn, 03 See, 05 Luft.
19. U20 Daten /SCMTMS/D_SCHROT ("Stamm"; Feld SCH_CAT): Fahrplaene Art 1200 und ZFH1 (Strasse), Standardrouten Art 3000, ZSR1, ZASR, ZDR1. Weitere Tabellen: D_SCHLOC "Lokationsreihenfolge", D_SCHDEP "Abfahrten", D_SCHDPS "Abfahrtsregelabschnitt".
20. TADIR/TFDIR: Reports und Funktionsbausteine aus 13 vorhanden.
