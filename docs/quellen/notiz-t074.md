# Notiz T074 FPM Wire-Modell

Quelle: Enhancement Guide TM 9.x, Kap. 5.1.3 (`eg.txt` Z. 6738-6772). U20 in dieser Sitzung nicht verbunden.

1. Das Wire-Modell dient dazu, eine lauffaehige FPM-Anwendung rein per Konfiguration (oder mit minimalem Coding) zu bauen. (EG 5.1.3)
2. Die Laufzeit-Abhaengigkeiten zwischen UIBBs werden durch Konfigurationseinheiten namens "Wires" festgelegt. (EG 5.1.3)
3. Wires beruhen auf wiederverwendbaren Connector-Klassen, die die Semantik der Abhaengigkeit implementieren. (EG 5.1.3)
4. Hauptanwendungsfall: Objektmodelle mit generischen Zugriffsschnittstellen wie BOPF. (EG 5.1.3)
5. Ein Wire steuert die Abhaengigkeit zwischen zwei UIBBs: Er bestimmt den Dateninhalt des Ziel-UIBB abhaengig von Benutzeraktionen, die den "Outport" des Quell-UIBB aendern. (EG 5.1.3)
6. Outport-Arten: Lead Selection, Selection, Collection. (EG 5.1.3)
7. Beispiel: Aendert sich die Lead Selection in einer Liste von Forwarding-Order-Positionen, kann sich der Inhalt einer zweiten Liste mit den Positionsdetails aendern. (EG 5.1.3)
8. Anwendungsbereiche/Objektmodelle definieren eigene Namensraeume, in denen ihre Connector-Klassen und Feeder-Modellklassen wiederverwendet werden. (EG 5.1.3)
9. Sie muessen typischerweise eine Transaction-Handler-Klasse liefern, die Transaktionsereignisse wie "save", "modify", "check" und die globale Nachrichtenbehandlung verwaltet. (EG 5.1.3)
10. Wires werden auf Ebene der Floorplan-Konfiguration definiert. (EG 5.1.3)
11. Je Modell-UIBB der Floorplan-Konfiguration kann ein Quell-UIBB mit Outport angegeben werden; dazu muessen eine Connector-Klasse und ggf. Connector-Parameter gepflegt werden. (EG 5.1.3)
12. Modell-UIBBs in Composite Components (Tabbed Components) koennen ebenfalls verdrahtet werden. (EG 5.1.3)
13. Fuer bessere Wiederverwendung koennen Tabbed Components ein eigenes (intrinsisches) Wiring haben. (EG 5.1.3)
14. Eine Tabbed Component kann ein Modell-UIBB als "Wire Plug" festlegen (meist das Master-UIBB); es ist der Einstiegspunkt fuer das Wiring von der umgebenden Floorplan-Komponente aus. (EG 5.1.3)
15. Ist ein Wire Plug konfiguriert, kann von aussen nur das Wire-Plug-UIBB verdrahtet werden. (EG 5.1.3)
16. Ein Beispiel fuer einen Wire steht in Kap. 5.4.3 (neuer Reiter auf Basis eines Erweiterungs-Unterknotens, Lehrplan T081). (EG 5.1.3)
