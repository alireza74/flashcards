# Notiz P066 Ratentabellen 2 (11.12.2026)

Quelle: K = s4tm3-u2-l4.txt (S4TM3 U2 L4 "Maintaining Rate Tables"), Z. 154-275. Z. 66-153 gehoeren zu P065
(Objekt, Templates, Definition vs. Pflege, Aufbau, Excel-Ablauf in 4 Schritten) - hier nicht wiederholen.

1. Stammdatenpflege oft geschichtet; Beispiel LSP in neuer Trade Lane: carrier-spezifische und carrier-neutrale Raten, teils unvollstaendige Ratendaten. (K Z. 155)
2. Generische Raten werden hochgeladen, wo Skalenwerte fehlen; carrier-spezifische und carrier-neutrale Raten in derselben Ratentabelle; gibt es keine carrier-spezifische Rate, wird ueblicherweise die carrier-neutrale genommen. (K Z. 156)
3. Beispiele: 1) weder Zielzone noch Carrier angegeben -> generischer Eintrag fuer Zone 1; 2) Carrier nicht angegeben -> Eintrag fuer Quell- und Zielzone; 3) Raten fuer alle drei Skalen angegeben. (K Z. 158-160)
4. Flag No Value Allowed erlaubt Raten, die ueber mehrere Dimensionen generisch sind; Prioritaet von der letzten zur ersten Dimensionsskala; nur fuer "same-scale" verfuegbar. (K Z. 162)
5. Approval Workflow: neue/geaenderte Raten muessen ggf. von einem Senior Rate Administrator genehmigt werden; aktivierbar je Ratentabellentyp; statt Freigabe fordert der Rate Administrator die Genehmigung an; Status des Gueltigkeitsintervalls "Awaiting Approval"; SAP Business Workflow loest Genehmigungsaufgabe aus, Manager wird benachrichtigt; nach Genehmigung wird das Gueltigkeitsintervall freigegeben; Voraussetzung: Organisationsmodell gepflegt. (K Z. 164)
6. Excel: grosse Ratentabelle mit oder ohne Skalenpositionen in Excel pflegen und hochladen; alternativ leere Referenz-Ratentabelle mit Gueltigkeiten in TM anlegen, herunterladen, in Excel pflegen, hochladen. (K Z. 166-167)
7. Vier Download-Optionen: Raten aller Gueltigkeiten (ohne Skalenbereiche); Raten einer Gueltigkeit mit ausgewaehlten Skalenbereichen; Raten mehrerer Gueltigkeiten (ohne Skalenbereiche); Raten der aktuellen Gueltigkeit mit Skalenbereichen. Nicht-numerische Skalenpositionen in Excel sichtbar. (K Z. 169-174)
8. Upload aller Raten und Skalenpositionen moeglich; System liefert Liste der angelegten und der nicht angelegten Ratentabellen. (K Z. 175-176)
9. Massenanlage: mehrere Ratentabellen in Excel mit Rate Table Templates anlegen und hochladen; Report /SCMTMS/TCC_RATE_MASS_CREATE laedt die Excel-Vorlage herunter und laedt die Daten hoch. (K Z. 178)
10. Excel-Vorlage je Zeile: Art der Namensbildung (System, Name der Vorlage, eigener Name); eigener Name -> Spalte Rate Table, System haengt Nummer an; Rate Table Template (Pflicht); Anzahl (ohne Angabe 1). Ergebnisliste angelegt/nicht angelegt. (K Z. 181-186)
11. SMC3: externes Ratenmanagement; in den USA RateWare von SMC3 fuer LTL-Raten nach Industriestandard; Integration statt Replikation spart Pflegeaufwand; kombinierbar mit Zuschlaegen, Mindestkosten, carrier-spezifischen Rabatten in TM. (K Z. 188)
12. SMC3 technisch per Web Services; SAP Note 1636870 beschreibt die Konfiguration. (K Z. 189)
13. Im Kalkulationsblatt Berechnungsmethode an der Kostenposition; Standard-Methode CALL_SMC3; View-Cluster /SCMTMS/VC_SMC3 fuer Grundkonfiguration und Zuordnung SMC3-Parameter zu Berechnungsbasen. (K Z. 190)
14. External Ref. Number im Kopf der Freight Agreement muss die SMC3-Contract-ID enthalten, wenn Raten eines bestimmten Vertrags berechnet werden sollen. (K Z. 191)
15. Massenpflege: Rate um Prozent oder Betrag erhoehen/senken; Skalenbereich (z. B. Quellort) angeben; nur Skalenbereiche, die in einer bestehenden Gueltigkeit vorhanden sind; Aenderung je Berechnungsart der Skalenposition (absolut, relativ, beides) unterschiedlich moeglich. (K Z. 195-199)
16. Gueltigkeiten: eine, mehrere oder alle aendern; neue Gueltigkeit innerhalb oder ausserhalb bestehender Zeitraeume anlegen; Standard: Raten, Berechnungsregeln und Skalenpositionen der letzten Gueltigkeit werden uebernommen; Status Released kann automatisch gesetzt werden. (K Z. 201-206)
17. Integration: in die Ratentabellenpflege, in die Query des Master Data Cockpit, per Batch-Report; Programm /SCMTMS/RATE_MASS_UPDATE aendert eine oder mehrere Ratentabellen gleichzeitig. (K Z. 208-211)
18. Master Data Cockpit: Fiori Launchpad Charge Management -> Charge Management-Worklist -> Master Data Cockpit; Ratentabellen fuer Forwarding-, Freight- und Internal Agreements; Query je Vereinbarungsart, Suche z. B. Purchasing Org und Carrier. (K Z. 212-214)
19. Zeile mit Ratentabelle und Kalkulationsblatt + Update Rates/Calculation Sheet Amounts -> Funktion Update Rates, Ratentabelle automatisch in den Kriterien; Zeile mit Ratentabelle und andere Zeile nur mit Kalkulationsblatt -> Update Rates und Update Calculation Sheet Amounts auf einem Bild. (K Z. 215-216)
20. Beispiel: Gueltigkeit 01.01.-31.12.2021, NYC->PHI 100, NYC->CHI 120, NYC->SFO 340 USD; Update neue Gueltigkeit 01.12.-31.12.2021, Quelle NYC, Ziel PHI, CHI, +10 %; Ergebnis: alte Gueltigkeit 01.01.-01.11.2021 unveraendert, neue Gueltigkeit PHI 110, CHI 132, SFO 340 (nicht in den Kriterien). (K Z. 219-275)

U20 Mandant 510 (11.12.2026, Nachtrag):
21. /SCMTMS/TCC_RATE_MASS_CREATE = Programm "Massenerstellung von Tarifpreistabellen", /SCMTMS/RATE_MASS_UPDATE = Programm "Tarifpreise ändern", beide Paket /SCMTMS/FE_TCC_CONF. (U20 TADIR)
22. View-Cluster /SCMTMS/VC_SMC3 vorhanden (VCLDIR), Tabellen (VCLSTRUC): /SCMTMS/C_SMC3PA "Allgemeine Parameter für SMC3-Aufruf" (Pos. 01), /SCMTMS/C_SMC3CH "Mapping-Tabelle für SMC3-Kostenarten" (02), /SCMTMS/C_SMC3AC "Zusätzliches für SMC3" (03). (U20)
23. /SCMTMS/C_CALMCL (Berechnungsmethode - Klassen-Customizing): CALL_SMC3 = Berechnungsmethodentyp 6, Klasse /SCMTMS/CL_TCC_GET_RATE_SMC3. (U20)
