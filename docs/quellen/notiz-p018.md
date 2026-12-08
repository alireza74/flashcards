# Faktennotiz P018 Bedingungen (03.12.2026)

Kurs A = S48600 U4 L2 (s48600-u4-l2.txt), Kurs B = S4TM2 U3 L3 (s4tm2-u3-l3.txt).

1. BRFplus: Werkzeug zum Definieren, Verwalten, Ausfuehren von Geschaeftsregeln; Simulation, Tracing, Transport, XML-Export/-Import. Typische Faelle: Daten validieren, Zustaendigkeiten/Produkte/Lokationen zuordnen, Kosten/Gemeinkosten/Risiken berechnen. (A)
2. TM-Bedingungen nutzen BRFplus; verringern Entwicklungs-/Customizing-Aufwand; wirken als Filter fuer automatische Entscheidungen; bilden Eingabewerte auf Ausgabewerte ab. Beispiele: Produktart, Ressourcenart, ausfuehrende Organisation ermitteln. (B)
3. Bedingungen = logische Pruefungen an Objekten (Transportanforderungen, Frachteinheiten), ob Kriterien erfuellt sind (wahr/falsch). (A, B)
4. Hinweis: TM-Bedingungen beruhen NICHT auf der Konditionstechnik von SAP ERP; keine Konditionstabellen, Zugriffsfolgen, Schemata; SAP liefert vordefinierte Bedingungen(arten). (A)
5. Anwendungen: Frachteinheiten filtern, FUB-Regel ermitteln, Inkompatibilitaeten, Verkaufsorganisation ermitteln, Ratentabellen und Vereinbarungen mit Kalkulationsregeln. (A)
6. Bereiche: Belegartfindung, Auftragsartfindung, Be-/Entladedauern, Inkompatibilitaeten, Druck, Genehmigungen, Toleranzen, kundeneigene Regeln. (A, B)
7. Bedingungsart: legt Bereich fest, in dem die Bedingung beruecksichtigt wird; definiert moegliche Eingabe- und Ausgabewerte; SAP liefert mehrere aus. Eingabewerte ueber Datenzugriffsdefinitionen (welche Daten, woher). (A, B)
8. Herkunft der Bedingung, drei Optionen: Direkter BO-Zugriff (Wert der Datenzugriffsdefinition direkt, keine Auswertung); BRFplus-Entscheidungstabelle (Eingabe in Tabelle ausgewertet, pflegbar in der Bedingungsoberflaeche, am haeufigsten); BRFplus-Ausdruck (logischer Ausdruck). (B; A Text zu Ausdruck fehlerhaft kopiert)
9. Eingabewerte stammen aus: direktem BO-Zugriff (BO-Felder), Data Crawler (benutzerspezifische Felder), Ermittlungsklasse (externe Klassen). (B)
10. Ausgabewerte bestimmt die Bedingungsart; z. B. FUB-Regel als Ergebnis der FUB-Regel-Ermittlung (B), Org-Einheit aus Org-Einheiten-Ermittlung (A).
11. Entscheidungstabelle: von oben nach unten abgearbeitet; erste Zeile mit passenden Eingabewerten -> Ausgabewerte kopiert und im aufrufenden Bereich verarbeitet. (A, B)
12. Beispiel Bedingungsart /SCMTMS/TOR_ORGUNIT: Entscheidungstabelle aus Standard-Datenzugriffsdefinitionen; Org-Einheit nach Quelllokation im Frachtauftrag. (A)
13. Zusaetzliche Felder / eigene Bedingungsarten: neue Datenzugriffsdefinitionen anlegen und Zuordnungen im Customizing erweitern. Bedingungsart je BO (Struktur) und Knoten (Kopf/Position). Bei Definition: Ergebnis in Struktur, eine oder mehrere Bedingungen je Art. Datenzugriffsdefinitionen bestimmen Felder und Reihenfolge. (B)
14. U20 /SCMTMS/C_CONDTY "Condition Type Definition": Felder COND_TYPE Bedingungsart, ENTRY_BO_KEY, ENTRY_BO_NODE, STRUCTURE_OUT Strukturname, FDT_MULTIRESULT "Bedingungsergebnis von BRFplus ist eine Struktur", IS_SINGLETON "Mehrere Bedingungen fuer Bedingungsart zulaessig?". Texte /SCMTMS/C_CONDTT. Verknuepfung Bedingungsart-Datenzugriffsdefinition /SCMTMS/C_CN_DAL.
15. U20 Arten: /SCMTMS/TOR_ORGUNIT "TA-Organisationseinheit ermitteln" (Struktur /SCMTMS/S_TOR_ORGUNITS, Mehrfachergebnis X); /SCMTMS/FUBR "Frachteinheitsbildungsregel ermitteln" (Struktur /SCMTMS/FUBR_ID).
16. U20 Bedingungen /SCMTMS/D_CONDDE (Kopf): CONDITION_ID, CONDITION_TYPE, CONDITION_ORIGIN; Domaene /SCMTMS/CONDITION_ORIGIN: B Direkter Business-Objekt-Zugriff, E BRFplus-Ausdruck, F BRFplus-Entscheidungstabelle. Beispiele: DET_FUBR "Ermittlung FUBR" (/SCMTMS/FUBR, F); PEO-ERMITTLUNG_01 (/SCMTMS/TOR_ORGUNIT, F); CON_VBED "Pruefung Versandbedingung" (/SCMTMS/INC_FU, B).
17. U20 TSTCT: /SCMTMS/WD69A/B/C Bedingung anlegen/bearbeiten/anzeigen; /SCMTMS/WD69W "Bedingungen"; /SCMTMS/C_COND "Customizing: Bedingungen".
