# Faktennotiz P038 Interaktiv planen 1

Quellen: K1 = S48600 U6 L3 "Planning Interactively" (`s48600-u6-l3.txt`), K2 = S4TM2 U5 L1 "Performing Interactive Planning"
(`s4tm2-u5-l1.txt`), H1 = Hilfe "Manual Planning" 754ad382 (`hilfe-754a.txt`), H2 = Hilfe "Command Line Planning" daae2952 (`hilfe-daae.txt`),
U = U20 510 /SCTM/STRATHDT, /SCTM/STRATM (10.12.2026).

1. Manuelle Planung im Cockpit: Anforderungsbelege (z. B. FUs) Kapazitaeten (z. B. Fahrzeugressourcen) zuordnen; System erzeugt Kapazitaetsbelege (z. B. FOs), die man weiter bearbeitet (Fahrer zuordnen, Ladeplanung). FUs auf Container -> Container Unit, die man einem Freight Booking zuordnen kann. (K2, H1)
2. Planungsstrategie bestimmt Schritte und Reihenfolge; wird im Planungsprofil angegeben. (K2, H1)
3. Manuelle Strategien laut Kurs: VSRI_DEF manuell, VSS_EMBED embedded (beachtet laut Kurs keine im Customizing definierten Terminierungs-Constraints), VSRI_SCH manuell mit anschliessender Terminierung, VSRI_1STEP manuell mit Carrier Selection. Hilfe nennt VSRI_DEF und VSRI_SCH. (K2, H1)
4. U20: VSRI_DEF "Default Interactive Planning Strategy", VSRI_SCH "Interactive Planning and Scheduling", VSRI_1STEP "Interactive Planning and Carrier Selection", Service VSR_INTER; VSS_EMBED "Scheduling (Embedded)", Service VSS_SCH. Methoden: alle drei VSRI_PRE (10), VSRI (20), VSRI_POST (30); VSRI_SCH zusaetzlich VSRI_SCHED (40), VSRI_1STEP zusaetzlich VSRI_TSPS (40). (U)
5. Hinweis Hilfe: Werkzeuge und Pruefungen der manuellen Planung unterstuetzen nur; der Planer bleibt fuer konsistente Ergebnisse verantwortlich. (H1)
6. Voraussetzungen u. a.: Strategie im Planungsprofil; FO-Typen, FB-Typen, TU-Typen im Customizing; Undo/Redo: Customizing "Define Maximum Number of Consecutive Undo and Redo Actions" (Basic Functions > General Settings). (H1)
7. Drag and Drop: FU-Stufe auf Ressource oder Ressource auf FU-Stufe -> neue FO; weitere FU-Stufen auf FO ziehen; FUs zwischen Belegen umhaengen; leere Kapazitaetsbelege (ohne FU) moeglich; zwischen Hierarchieebenen. (K2)
8. Hauptfunktionen Drag and Drop: relative Stoppfolge einer FO/TU aendern, Stopp auf anderes Fahrzeug/FO/TU umhaengen, FO/TU umterminieren, FO/TU einer Ressource (LKW, Trailer) zuordnen. (K2)
9. K1: FU auf Ressource -> neue FO; FU auf Freight Booking -> FU in Booking; FU auf FO -> FO erweitert. Kommandozeile und Buttons zusaetzlich. (K1)
10. Mehrere Fenster (bis drei Bildschirme, je Bildschirm eigenes Layout): Drag and Drop zwischen Fenstern; globale Toolbar (Undo, Redo, Zuordnen, Karte aktualisieren, Optimierung) beruecksichtigt Auswahl aus allen Fenstern; Aenderung in einem Fenster aktualisiert die anderen. (K2)
11. Kommandozeile: mausfreie Planung; Index je Ressource und FU-Stufe, eindeutig im Cockpit (Element-ID, nie doppelt fuer FU und Ressource); Fahrzeuge erhalten niedrige Nummern. Syntax <Quelle> - <Ziel>, mehrere Befehle mit +, Abarbeitung nacheinander nach Enter. Beispiel "5 6 7 - 2". (K2, H2)
12. Voraussetzungen Kommandozeile: im Seitenlayout aktiviert (App "Define Page Layouts for Transportation Cockpit"), Index-Spalte fuer FU-Stufen und Fahrzeuge angezeigt. (K2, H2)
13. Automatische Planung im Cockpit: Transportvorschlaege, Optimierer; Optimierer schreibt Protokoll, auswertbar mit Explanation Tool. (K1)
14. Conversational Planning with AI: im Cockpit eingebettet, vertragliche Voraussetzungen; Befehle getippt oder gesprochen; UI-Aktionen, mehrere Befehle, Planungskontext abrufen; auch Wissen aus einem LLM, Beispiel: Kuehlware nach Berlin auf den kleinsten LKW. Hilfe: Planungsoperationen in natuerlicher Sprache. (K1, H1)
15. Hilfe-Features u. a.: Kapazitaetsbelege aus FUs, aus Ressourcen (auch leer), Ergebnisse manuell ueberschreiben (Fahrzeug, Carrier, Abfahrtsdatum), alternative Transportvorschlaege, Lieferungsvorschlaege, Frachtkosten berechnen, FU-Stufen mit verschiedenen zahlenden Buchungskreisen nicht auf demselben Beleg, Treibhausgasemissionen. (H1)

Nicht aufgenommen: Szenario "John" (Beispieltext), Planung nach Equipment-Typ, lokale TU-Items, Triangulation (nur Verweise ohne Inhalt); Bedeutung der Methoden VSRI_PRE/POST/TSPS (nicht belegt).
