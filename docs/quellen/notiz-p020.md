# Faktennotiz P020 Scenario Builder (04.12.2026)

Quellen: Kurs S48600 U4 L3 "Scenario Builder" (Cache s48600-u4-l3.txt, 3 min);
SAP-Hilfe "Scenario Builder" (Feature-Beschreibung, loio 2bef48c9f5d148cf8e1c6d6d471530f0); U20 Mandant 510.

1. Kurs: Werkzeug, um schnell Stamm- und Bewegungsdaten fuer Tests, Demos und Schulungen anzulegen.
2. Kurs/Hilfe: Administratoren legen Szenariovorlagen (scenario templates) an, mit allen Daten fuer ein Szenario in TM:
   Systemobjekte und Customizing-Daten.
3. Kurs/Hilfe: Tester durchsuchen die Vorlagen und erzeugen ihre eigene Kopie der Szenariodaten; keine Unsicherheit
   mehr, welche Daten noetig sind, weniger Vorbereitungszeit.
4. Kurs Key Features: Customizing + Systemobjekte in eine Vorlage; Vorlagen unbegrenzt wiederverwendbar (Hilfe: "used
   indefinitely"); persoenliche Kopie je Benutzer, mehrere Benutzer gleichzeitig ohne Konflikte, gut fuer Gruppentests
   und Workshops; Vorlagen exportieren/teilen; Hilfe: herunterladen, lokal bearbeiten, wieder hochladen.
5. Kurs Note: nur fuer Demo, Test, Proof of Concept; nicht fuer produktiven Betrieb.
6. Kurs: Persoenliche Praefixe (z. B. Initialen, Benutzer-ID) -> jeder Benutzer eigene Version der Daten, gleichzeitig nutzbar.
7. Kurs: Mit Beispieldaten: System erzeugt Beispieldaten, man erhaelt Excel-Dateien in diesem Format.
   Ohne Beispieldaten: leere Excel-Dateien zum Selbstbefuellen.
8. Kurs unterstuetzte Stammdaten: Lokationen, Transportzonen, Umschlagslokationszuordnungen, Fahrplaene, Transportation
   Lanes, Fahrzeugressourcen, Standardrouten, Geschaeftspartner (nur TM-spezifische Daten), Materialien (nur TM-spezifische Daten).
9. Kurs Konfigurationsobjekte: FUB-Regeln, Selektionsprofile, Terminierungseinstellungen, Optimierereinstellungen,
   Planungsprofile, Kapazitaetsauswahleinstellungen, Customizing (BC-Sets), Reportvarianten.
10. Hilfe: Komponente TM-BF-SB; verfuegbar ab SAP S/4HANA 1709 FPS01; Aufruf: im Launchpad App "Scenario Builder".
11. U20: Paket /SCMTMS/SCENARIO_BUILDER (Text "TM Scenario Builder"); Report /SCMTMS/SB_SCENARIO_BUILDER ("Scenario Builder");
    Transaktion /SCMTMS/SB_REPORT ("Scenario-Builder-Programm", Report /SCMTMS/SB_SCENARIO_BUILDER);
    Transaktion /SCMTMS/SB_BC_SET ("Scenario Builder: BC-Set anlegen"); Gateway-Projekt /SCMTMS/SCENARIO_BUILDER.

Nicht belegt: Fiori-App-ID, Bedienschritte im Einzelnen (Simulation nicht gelesen), Funktion des Reports im Detail.
