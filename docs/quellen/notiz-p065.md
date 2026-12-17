# Notiz P065 Ratentabellen 1 (11.12.2026)

Quellen: F = s4tm3-u2-l4.txt (S4TM3 U2 L4 "Maintaining Rate Tables", Z. 66-153, Aufteilung mit P066 laut Notiz aufteilung-p065-p066.md);
C = s48600-u8-l1.txt (S48600 U8 L1, Abschnitt Rate Tables). U20 beim Bau nicht erreichbar; Nachtrag U20 510 unten (soweit geprueft).

1. Rate Table = Gruppe von Preisen fuer Transportleistungen, wie eine Preisliste; Raten nach Gueltigkeitszeitraum. Eigenes Business Object /SCMTMS/TC_RATES, in mehreren Calculation Sheets verwendbar. (F)
2. Bis 14 Dimensionen moeglich, aber nicht empfohlen; Dimensionen reduzieren z. B. mit Rate Table Determination Rule (welche Rate Table fuer die aktuelle Charge-Zeile). (F)
3. Rate Table manuell oder per Rate Table Template (vordefinierte Scales, Calculation Rules, Gueltigkeiten); grosse Rate Tables auch per Excel. (F)
4. Rate Table Templates im Customizing (transportierbar): Transportation Management > Basic Functions > Charge Calculation > Basic Settings > Templates > Define Rate Table Templates. Stammdaten-Vorlagen: ohne Customizing-Berechtigung, nicht transportierbar; Charge Management Worklist mit eigenen Queries. (F)
5. Customizing-Template Pflichtangaben: Template-Name, Charge Type oder mehrere Charge Types erlauben, Charge Usage, Waehrung. Template-Scales: Dimension Number (Reihenfolge der Eingabe-Scales), Scale Template, Calculation Base Code. Calculation Rule (optional, in Validity-Tabelle): Calculation Base, Unit of Measure, Quantity. Stammdaten-Template zusaetzlich Scale Items und Werte nicht-numerischer Scales. (F)
6. Fiori: Charge Management > Create Rate Table Definition; Charge Management > Maintain Rate Table. In Maintain Rate Table keine Scale-Definition. Verschiedene Nutzer: Definition vs. Pflege der Raten. (F)
7. Tab General Data: Rate Table (ID eindeutig, sonst inkonsistente Raten); Charge Usage (Kunde berechnen oder vom Frachtfuehrer berechnet; Forwarding Agreement, Freight Agreement und Calculation Sheet haben dasselbe Attribut); Charge Type (Rate Table wird einer Calculation-Sheet-Zeile nur bei gleichem Charge Type zugeordnet; Suchfeld). (F)
8. Tab Scales: Dimension (je Dimension, nach der die Rate gesucht wird, z. B. Zielort und Gewicht); Scale; Calculation Base je Scale; Minimum/Maximum Value (Ankreuzfeld; Rate x Calculation Rule = Betrag; liegt Ergebnis unter Minimum bzw. ueber Maximum, wird Minimum bzw. Maximum berechnet); Rel. Calc. Method (spezielle Berechnungsmethode wie Break Weight oder Clipping auf Ebene Charge-Zeile; diese Zeile beruecksichtigt dann nur so markierte Rate Tables). (F)
9. Tab Dates and Values: Valid From/To (Gueltigkeit), Rounding Profile (ob und wie Betrag gerundet). (F)
10. Tab Calculation Rules: Werte, mit denen die Einzelrate multipliziert wird; mehrere Regeln -> Rate mit jeder multipliziert. Relative Scale Items Only bei mindestens einer Regel ankreuzen, wenn eine relative Scale unter den Dimensionen ist. (F)
11. Rate Values: einzeln pflegen oder Excel. Empfohlen: 1. leere Rate Table in TM anlegen, 2. als xlsx herunterladen, 3. in Excel Raten pflegen, 4. speichern und hochladen. (F)
12. Raten wiederverwendbar in mehreren Calculation Sheets; Import/Export per Excel. Beispiele: Gewicht/Volumen, Volumen-Berechnung (Sperrigkeitsfaktor), Entfernung, Freight of all kinds und Warenraten, Ort-zu-Ort/PLZ/Bundesland, nach Equipment (Containertyp/-groesse) oder Packklasse, Handling (Terminal, Cross-Docking, Laden/Entladen, Leergut, Dokumente, AMS Filing, Kanalgebuehr, Sicherheitszuschlag). (C)

U20 510 (11.12.2026, Nachtrag):
13. BO /SCMTMS/TC_RATES in /BOBF/OBM_OBJ vorhanden (OBJCAT 3). (U)
