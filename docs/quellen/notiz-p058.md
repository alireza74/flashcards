# Notiz P058 Discrepancy Management (Sitzung 24, 10.12.2026)

Quellen: S = s4tm2-u8-l6.txt (S4TM2 U8 L6 "Discrepancy Management"); U = U20 510.

1. Ist-Menge oft vorher nicht genau bekannt (z. B. Schuettgut); bei Ausfuehrungsbeginn Ist-Menge erfassen = Discrepancy Handling. Abweichungen koennen Fahrzeugwahl oder Frachtkosten aendern; mit dem Versender klaeren, bevor es weitergeht. (S)
2. Ablauf: Mengen im Forwarding Order, FUs daraus, Planung, Ausfuehrung; Frachtfuehrer prueft Ist- gegen Sollmengen, meldet dem Spediteur; dieser erfasst Ist-Mengen in den Positionen der FO. (S)
3. Zwei Arten: Mengenabweichungen (Menge, Bruttogewicht, Volumen kleiner oder groesser; unerwartete Fracht) und andere Abweichungen (beschaedigt, Dokumente fehlen, nicht deklariertes Gefahrgut, Verpackung beschaedigt, ueberdimensional/hochwertig, andere Equipment-/Packstueckart). (S)
4. Customizing: Transportation Management > Freight Order Management > Define Discrepancy Profile: Diskrepanzarten mit vordefinierten Ereignissen und Unterkategorien; je Ereignis eine Standardart; untere/obere Toleranz. Diskrepanzprofile mit Arten je Stoppkategorie; Profil an FO-, FB-, TU-Typ. (S)
5. Erfassen: Mengenabweichung im Tab Items von FO/FB/TU, Istwerte im Tab Quantities der Positionsdetails; andere Abweichungen im Tab Discrepancies; Anlagen (Spalte Attachments) und Notizen (Note/Notes). (S)
6. FUs mit Diskrepanz koennen aus FO/FB/TU ausgeplant werden (Beleg oder Transportation Cockpit); Diskrepanz und Sperren bleiben an der FU, verschwinden in FO/FB/TU; Rest kann weiter. (S)
7. Sperren: offene Diskrepanz sperrt Folgestufen automatisch; FU: weitere Planung und Ausfuehrung gesperrt; FO/FB/TU: Ausfuehrungs- und Fakturierungssperre. Ankreuzfeld im Beleg verhindert Sperre. (S)
8. Bei offenen Diskrepanzen kein Status Freight Ready for (Un-)Loading; keine Wareneingangsbuchung, Cargo-Receipt-Status nicht setzbar. (S)
9. Daten koennen aus SAP EWM an TM gesendet und automatisch oder manuell uebernommen werden. Kundenservice/Disponent klaert mit Auftraggeber: Auftragsdaten an Istdaten anpassen oder Nachlieferung planen. (S)
10. Unterstuetzende Funktionen: Profil mit Unterkategorien, POWL fuer Diskrepanzen, Ist-Daten in Forwarding Order kopieren, FWO nach Ausfuehrungsbeginn aendern, lokale Positionen FWO/FU zuordnen, manueller FU-Split nach Ausfuehrungsbeginn, manuelle Korrekturen (z. B. nach EWM). (S)
11. Resolve: fuer alle Arten ausser Missing Cargo, wenn Quantity Update = Split Predecessor Document; Missing Cargo dann: Resolve missing cargo (retain FU item) oder (delete FU item); Resolve unexpected cargo (assign FWO item) nur Unterkategorie Unexpected Cargo. Undo Resolve: Status Resolved, nicht Missing Cargo (ausser Quantity Update nicht Split Predecessor Document). (S)
12. U20 /SCMTMS/C_DSCTY (Diskrepanzarten): Felder ASSOC_EVENT (z. B. GEN_DISCRP, REPORT_QUANTITY), DFLT_DSCR_TYPE, NO_BLOCK (leer = fuehrt zu Sperre, X = keine Sperre), LOW_/UP_TLR_LIMIT, DSC_SUBCAT. Beispiele: 1000 ohne Unterkategorie, NO_BLOCK X; 2000 REPORT_QUANTITY, 01. Profiltexte /SCMTMS/C_DSCPRT. (U)
13. Domaene /SCMTMS/DISCREPANCY_SUBCATEGOR: 01 Fehlende Fracht, 02 Unerwartete Fracht, 03 Beschaedigte Fracht, 04 Gefahrgut, 05 Ueberdimensionierte Fracht, 06 Hochwertige Gueter, 07 Stapelbare Fracht, 08 Andere Equipment-/Packstueckart, 09 Unverzollte Ware, 10 Zu klaeren, 51 Mehr Gewicht/Volumen, 52 Weniger Gewicht/Volumen. (U)

Nicht aufgenommen: Tabelle der Profilzuordnung an FO-Typ (in /SCMTMS/S_TOR_SETTINGS nicht gefunden, offen); Feldname des Ankreuzfelds im Beleg (Kandidat DISCR_NO_BLOCK in /SCMTMS/S_TOR_ITEM_EXEC, Bedeutung nicht geprueft); Bedeutung der Unterkategorien 51/52 im Kurs nicht erklaert.
