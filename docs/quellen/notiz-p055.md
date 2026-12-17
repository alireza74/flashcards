# Notiz P055 Be- und Entladen von Freight Orders (Sitzung 22, 10.12.2026)

Quellen: K = s48600-u7-l3.txt (S48600 U7 L3 "Loading and Unloading Freight Orders"); U = U20 510.

1. App Load or Unload Freight Orders im ASR-Prozess: Lieferungen in EWM und Inventory Management; Lade-/Entladepunkte und Tore Aus-/Anlieferungen zu- und abordnen; Anlieferung bereit fuer Lagerbearbeitung kennzeichnen; Ankunft am / Abfahrt vom Tor; geladen/entladen; auf Stoppebene geladen bzw. vollstaendig entladen; Bereitstellungszone, -gruppe, -platz auf Produkt- und Stoppebene; WA oder WE buchen; Lade-/Entladeaktivitaeten eines einzelnen Lagerbesuchs. (K)
2. WA einer Auslieferung ausloesbar, sobald die Ausfuehrung der FO beginnt; Steuerung ueber Ereignisse Loading Begin, Loading End, Departure; nur FO der ersten Stage; zusaetzlich muessen alle kommissionierrelevanten Positionen kommissioniert sein. (K)
3. WE einer Anlieferung ausloesbar, wenn die FO-Ausfuehrung endet; Ereignisse Arrival at Destination, Unloading Start, Unloading End; nur FO der letzten Stage. (K)
4. Intelligent Goods Receipt (S/4HANA Cloud Private Edition): Document Information Extraction mit generativer KI liest Lieferdokumente an der Consignment Order (Kopf, Positionen, Referenzen). (K)
5. Ablauf: PDF anhaengen; Extract Attachment Data (CO fuer Planung gesperrt); Status in DIE pruefen; CO aktualisieren (keine Erfolgsmeldung von DIE); Vergleich mit Systemdaten; Abweichung -> Tab Document Errors, Fehler loeschen und weiter; Sperre aufgehoben; System ermittelt Bedarfsbelege. (K)
6. U20 /SCMTMS/C_TORTY: Feld GOODS_ISSUE_EVENT (Datenelement "Erwartetes Ereignis fuer Buchung von Warenausgang"), z. B. FO-Typ YR01 = LOAD_END; Feld GOODS_RECEIPT_EVENT, z. B. ZLFE = EP_ARRIVAL. (U)
