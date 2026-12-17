# Notiz P048 Service Orders (Sitzung 18, 10.12.2026)

Quellen: K = s48600-u6-l8.txt (S48600 U6 L8 "Creating Service Orders"); H1 = hilfe-8971.txt (Creating Service Orders, 2025.002);
H2 = hilfe-f26b.txt (Creation and Editing of Service Orders, 2025.002). U20 nicht erreichbar.

1. Typische Leistungen zu FO/FB-Positionen: Container reinigen, begasen (Fumigation), Sicherheitsleistungen, Dokumentation. (K)
2. Fuehrt der Carrier des Frachtbelegs die Leistung aus -> Service Item im Beleg; fuehrt ein Dritter aus -> eigene Service Order. (K)
3. Service Items auf jeder Ebene der Positionshierarchie, je nach Bezug: Begasung unter dem Container, Etikettieren auf Paket- oder Produktebene. (K)
4. Service Order: Leistungen erfassen und verfolgen, Kosten berechnen, Abrechnung ermoeglichen fuer Leistungen zu einzelnen Positionen oder zum ganzen Frachtbeleg, wenn ein Dritter (nicht der Carrier) ausfuehrt. (K)
5. Zwei Wege: aus Frachtbeleg oder -position (auch Service Items ohne Bezug ueber Aktion Add Service ohne markierte Position); standalone ohne Bezug ueber Create Service Order mit Service Order Type. (K)
6. Inhalt: Service Provider, Service Order Type, Status; Positionen mit Link auf FB/FO und Ursprungspositions-IDs (nur bei Erstellung aus Beleg), Ort und Zeitraum der Ausfuehrung; Belegfluss. (K)
7. Aus Freight Booking: Button Create Service Order oben fuer das ganze Booking; fuer einzelne Positionen im Tab Items markieren und dort Create Service Order. Keine kombinierte SO fuer Booking und Positionen. (H1)
8. Standalone: App Create Service Order. System zieht laut Customizing Service Order Type, Einkaufsorganisation und -typ, Nummer. Aus Booking: leeres Service Item je Booking bzw. Position. (H1)
9. Ablauf: Service Provider und Leistungen eintragen (verfuegbar je nach Service Types, die im Customizing Booking bzw. Item-Kategorien zugeordnet sind), Ort und Zeit, Kosten berechnen, Kosten verteilen, pruefen, sichern, Provider informieren (Output Management), nach Ausfuehrung Freight Settlement Document als Basis fuer Rechnungspruefung. (H1)
10. Wird das Freight Booking storniert, storniert das System alle zugehoerigen Service Orders. (H1)
11. Customizing: Service Types (z. B. Zollabfertigung, Containerreinigung, Siegelpruefung) unter Basic Functions > General Settings > Define Service Types; Freight Order Management > Service Order: Service Order Types mit Default-Typ; Default-Typ auch im FB-Typ bzw. FO-Typ zuordenbar; welche Services fuer FB/FO und Positionen moeglich sind. (H2)
12. Anzeige: Tab Service Orders in FB/FO (alle SOs zum Beleg und zu Positionen), ausserdem im Details-Bereich des Tabs Items je Position. Apps Service Orders, Edit Service Order. (H2)
13. Kostenverteilung: LSP kann verteilte Kosten aus der SO mit externen Kunden und internen Organisationen abrechnen; nur fuer Service Item mit Bezug auf eine logistische Position aus ERP-Position oder Forwarding Order. (H2)
