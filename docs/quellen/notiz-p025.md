# Faktennotiz P025 Freight Unit Building: Regeln und Strategien (04.12.2026)

Quellen: Kurs S4TM2 U3 L2 "Creating Freight Units" (Cache s4tm2-u3-l2.txt); S48600 U5 L2 (Cache s48600-u5-l2.txt);
SAP-Hilfe "Logistics Integration Profile for SD, MM, and LE" (loio 97d48bfd0f844230a11c634e0bccbb7b); U20 Mandant 510.

1. Kurs: FUB-Regeln legen fest, wie FUs gebildet werden. Findung in drei Stufen: (1) Bedingung im logistischen
   Integrationsprofil; keine Bedingung oder kein Ergebnis -> (2) FUB-Regel im Profil; keine -> (3) Standardeinstellungen.
2. S4TM2: Beim Bilden gruppiert das System zuerst die Positionen nach: harten Restriktionen (Quell-/Ziellokation, Abhol-/
   Liefertermine); Belegattributen und Verpackungsinformationen; Inkompatibilitaeten.
3. Kurs: FUs entstehen automatisch, wenn fuer den Bedarf Transportrelevanz festgestellt ist (SO, PO, Lieferung, Speditionsauftrag,
   OTR, DTR). Bereits vorhandene FUs zum Bedarf werden beruecksichtigt. Mehrere FUs je nach Split-Menge und Kennzeichen
   "Item Split Allowed". Standardstrategie FUB_AUTO; eigene Strategien moeglich.
4. Kurs: Kritische Menge (critical quantity) Pflicht: primaere Mengeneinheit, nach der eine Position in mehrere FUs
   gesplittet werden kann. Mehrere Planungsmengen (z. B. Gewicht, Volumen): jede fuer Kapazitaetspruefung in der Planung,
   jede wird in die FU kopiert.
5. Kurs: Split-Mengen = maximale Kapazitaet einer FU. FU als Vielfaches der Rundungsmenge. Item Split Allowed: Position wird
   beim Bilden gesplittet, wenn sie die Split-Menge uebersteigt. Mit Equipmenttyp in der Regel: Kapazitaet des Equipments wird
   beruecksichtigt, die zusammengefassten Positionen werden ins Equipment geladen.
6. Kurs Beispiel: 5 t Zement, Chargen max. 500 kg -> Split-Menge 500 kg -> 10 FUs.
7. S48600: Inkompatibilitaeten in der FUB-Regel: z. B. Eiscreme und Ketchup getrennt (Temperatur), Schoko- und Erdbeereis
   gemeinsam; Inkompatibilitaetseinstellungen definieren und der FUB-Regel zuordnen.
8. S4TM2: Process Controller: FU-Bildung per ABAP-Coding an Kundenanforderungen anpassbar.
9. S4TM2 Strategien: Consolidate per Item - je Position eine eigene FU. Consolidate per Request (Compatible Parts) - alle
   Positionen eines Belegs zu einer FU, Kompatibilitaetsregeln gruppieren aehnliche Positionen. Consolidate as Much as
   Possible - nur bei FU-Bildung per Batch-Report; mehrere Transportanforderungen in eine FU, wenn kein anderer Split-Grund.
10. U20: FUB-Regel ist BO, Wurzeltabelle /SCMTMS/D_FUBRT (Paket /SCMTMS/PLN_FUB); Felder u. a. FU_STRATEGY, ITM_SPLIT_ALLOW,
    FUB_PC_STRATEGY, FU_TYPE, CRITICAL_QTY, INCOMP_SET_KEY (Inkompatibilitaetsbereich 04 in der Suchhilfe), Equipment;
    Planungsmengen in /SCMTMS/D_FUBRPQ.
11. U20: Domaene /SCMTMS/FU_STRATEGY: P Consolidate as Much as Possible, I Consolidate per Item, M Consolidate per Request
    (Compatible Parts).
12. U20: Process-Controller-Strategien Service FU_BUILDER (/SCTM/STRATHDT): FUB_AUTO "Automatic Freight Unit Building",
    FUB_DG "Automatic Freight Unit Building with DG check".
13. U20: Regel TM-FUBR-STANDARD: FU_STRATEGY M, ITM_SPLIT_ALLOW X, FUB_PC_STRATEGY FUB_DG, FU_TYPE ZFU1, CRITICAL_QTY GRO_WEI_VAL.
14. U20: FU_TYPE in der FUB-Regel verweist auf /SCMTMS/C_TORTY (Suchhilfe CAT = FU) -> die Regel bestimmt den FU-Typ.

Nicht aufgenommen: Bedeutung von CRITICAL_QTY-Wert GRO_WEI_VAL im Detail (nicht nachgelesen); Felder Paketbildung, Paletten-
schaetzung, Gefahrgut-Adresspunkte; App-Name fuer FUB-Regeln (Hilfe: App "Freight Unit Building Rule", nur aus H3 P023).
