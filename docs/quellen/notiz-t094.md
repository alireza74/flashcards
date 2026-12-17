# Faktennotiz T094 Integration Auftrag/Lieferung -> Freight Unit technisch (11.12.2026)

Quellen: SAP-Hilfe S/4HANA 2025 FPS02: H1 "Internal TM Component Integration" (loio 04474a8485384e3fbfcb346d943b3217);
H2 "Integration of Orders" (loio 1a5aa9c4b7544675abadc7568b38c4a5); H3 "Business Add-Ins for Logistics Integration"
(loio b16f22a0069543938e42e090628483fb); Vorwissen notiz-p022, notiz-p023; U20 Mandant 510 (11.12.2026).

1. H1: TM-Component legt Freight Units direkt fuer Auftraege/Lieferungen an oder aktualisiert sie, die im Customizing als
   TM-relevant definiert sind, sobald der Auftrag/die Lieferung gesichert wird. Fortlaufende Reaktion auf Aenderungen in SD, MM, LE.
2. H1: Integrierbare Auftraege: Kundenauftrag, Kundenretoure, Bestellung, Umlagerungsbestellung, Retourenbestellung,
   Retouren-Umlagerungsbestellung; dazu Lieferplaene (SD, MM, Umlagerung) und JIT-Abrufe (nJIT).
3. H2: Auftrag hat Positionen und Einteilungen; Menge einer Position kann auf mehrere Einteilungen mit verschiedenen
   Lieferdaten verteilt sein. TM legt FUs an, deren Positionen den Einteilungspositionen entsprechen.
4. H2: Je nach logistischem Integrationsprofil: FU automatisch beim Sichern; angeforderte oder bestaetigte Menge;
   FUs fuer vollstaendige Positionen eines teilweise vollstaendigen Verkaufsbelegs. Nur transportrelevante Auftraege bekommen FUs.
5. H2: Planung kann FUs aus verschiedenen Auftragsarten konsolidieren (z. B. Bestellung und Kundenauftrag).
6. notiz-p023 Fakt 4: Embedded ohne TRQ/OTR/DTR, direkt FU. notiz-p022: Steuerschluessel TMS_C_CONTROL, Zuordnung SD TMS_C_SLS;
   notiz-p023 Fakt 13: Profil /SCMTMS/C_LOINT.
7. H3: BAdIs mit Doku im Customizing TM > Integration > Logistics Integration.
8. H3: /SCMTMS/BADI_LI_BTD_CHG - Eingangsdaten des Geschaeftsvorgangsbelegs (BTD) anpassen.
9. H3: /SCMTMS/BADI_LOGINT_CHG_TTRQ - Daten der transienten Transportanforderung anpassen, nachdem die BTD-Daten dorthin gemappt
   wurden (interne Integration).
10. H3: /SCMTMS/BADI_LI_UH_MAP - Daten im Update der Transportanforderung anpassen (LE und EWM), nach dem Mapping.
11. H3: Lieferupdates laufen auf einem von zwei Wegen: je nach Lagerbearbeitungsstatus Freight Unit Builder oder Logistics
    Integration Engine. Wer BADI_LOGINT_CHG_TTRQ implementiert, muss auch BADI_LI_UH_MAP implementieren (und umgekehrt).
12. H3: /SCMTMS/LI_SRCD_CHG - Quelle/Ziel einer FU nach der Ermittlung aendern.
13. H3: /SCMTMS/BADI_LI_TM_LE - Erweiterung der Lieferfunktionen (Images, Updates, Anlage) TM <-> LE-SHP.
14. H3: /SCMTMS/BADI_LI_ERROR_HNDL - Fehlerbehandlung anpassen.
15. U20: BAdIs BADI_LI_BTD_CHG, BADI_LI_SRCDST_CHG, BADI_LI_TM_LE, BADI_LI_UH_MAP, BADI_LOGINT_CHG_TTRQ, BADI_LI_TM_SD_BIL
    im Enhancement Spot /SCMTMS/ES_LOGISTICS_INT, Paket /SCMTMS/LI_COMMON. BADI_LI_ERROR_HNDL in Spot /SCMTMS/ES_LI_ERROR_HNDL.
    Abweichung: Hilfe nennt /SCMTMS/LI_SRCD_CHG, in U20 heisst die BAdI-Definition /SCMTMS/BADI_LI_SRCDST_CHG
    ("BAdI: Aendern der Quelle/des Ziels von Geschaeftsvorgangsbelegen").

Nicht aufgenommen: Methoden der BAdI-Interfaces (nicht gelesen); Mapping-Klassen im Detail.
