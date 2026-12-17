# Notiz P099 Luecken schliessen (11.12.2026)

Keine neuen SAP-Fakten. Daten zu schwachen Karten gibt es nur in der App; darum P099 als Anleitung.

App-Funktionen (Quelle: Projekt, gelesen 11.12.2026):
1. Buchseite mit Knopfreihe Testen/Spielen/Statistik/Karten: `docs/Karteikarten-Wissen.md` (Navigation Baustein 2, 10.12.2026); SAP TM ist ein Buch (Tabelle Buch/Regal).
2. Test: Anzahl, Auswahl "Karten" mit Kartei-Box-Faechern; Fach Lernen = `c.state IN (1, 3)` (lernen und neu lernen): `frontend/src/features/flashcards/study/test-mode.ts` `SCOPE_CONDITIONS`.
3. Texte: "Die Lerntermine ändern sich dadurch nicht", Ergebnis "Nicht gewusst", "Nicht gewusste noch einmal testen", "Nicht gewusste neu lernen" ("kommen dann im Lernen bald wieder, wie nach Nochmal"): `frontend/src/core/i18n/de.ts` (test.*).
4. Kartei-Box: Neu, Lernen, Jung (< 21 Tage), Gefestigt (>= 21 Tage); "Nochmal" = vergessen -> neu lernen: `docs/Karteikarten-Wissen.md` Abschnitt 5; de.ts box.*.
5. Spiele nur fuer Vokabeln (de.ts games.intro) -> fuer SAP TM nicht genannt.

Signal -> Loesung (Karten), jeweils aus Musterantworten:
- Kuehlware nie mit Normalware, ausser bewusst im Notfall -> Inkompatibilitaet, automatisch "darf nicht verletzt werden", manuell "Warnung": P019 (P021)
- Lane nur eine Richtung, Leergut zurueck -> zweite Lane: P011, P014 (P021)
- Path Finder findet Weg, Planung nicht -> Inkompatibilitaeten, Gueltigkeiten: P011 (P021)
- Paletten des Lagers nicht verteilen -> HU-Positionen: eine FU je HU: P027 (P032)
- Grosse Mengenaenderung -> DEF_CHACO Kapazitaetspruefung + Ausfuehrungssperre: P030 (P032)
- Achslast -> Ladeplanung, Naeherung: P044 (P050)
- Pausen -> Driving and Working Constraint Profiles im Planungsprofil: P040 (P050)
- Pauschale bis zum Hafen -> Through Rate: P072 (P074)
- Gebuehr ohne Stufe -> mixed Calculation Level: P072 (P074)
- Kostenposition faellt bei abgerechneter FO weg -> Gutschrift (nur hinzufuegen moeglich): P076
- Carrier-Rechnung weicht ab (Enterprise Services) -> Dispute Case: P078
