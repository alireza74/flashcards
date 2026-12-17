---
bereich: SAP TM > Technik > Integration
lektion: T094 Integration Auftrag/Lieferung -> Freight Unit technisch
nummer: T094
stufe: 3
quellen: SAP-Hilfe S/4HANA 2025 FPS02 "Internal TM Component Integration", "Integration of Orders", "Business Add-Ins for Logistics Integration"; U20 Mandant 510 gesehen
---

# Lernziel

Du weißt, wann im eingebetteten TM aus einem Auftrag oder einer Lieferung eine Freight Unit entsteht und an welchen BAdIs du diesen Weg erweitern kannst.

# Vom Sichern zur Freight Unit

Aus P022/P023 bekannt: Der **Steuerschlüssel** (`TMS_C_CONTROL`) entscheidet, ob ein Beleg integriert wird; das **logistische Integrationsprofil** (`/SCMTMS/C_LOINT`) steuert die FU-Bildung. Im eingebetteten TM gibt es keine OTR/DTR: Auftrag oder Lieferung werden direkt zu Freight Units.

TM legt die Freight Units an oder aktualisiert sie, **sobald der Auftrag oder die Lieferung gesichert wird**. Jede spätere Änderung in SD, MM oder LE wird ebenso weitergereicht.

```diagram
Auftrag sichern : SD/MM, Positionen mit Einteilungen
> transportrelevant?
Freight Unit : Positionen = Einteilungspositionen
Planung : FUs aus verschiedenen Auftragsarten konsolidierbar
```

- Eine Position kann auf mehrere **Einteilungen** mit verschiedenen Lieferdaten verteilt sein. Die FU-Positionen entsprechen den Einteilungspositionen.
- Das Integrationsprofil bestimmt: automatisch beim Sichern oder nicht, angeforderte oder bestätigte Menge, FUs für vollständige Positionen eines nur teilweise vollständigen Verkaufsbelegs.
- Nur **transportrelevante** Aufträge bekommen Freight Units.

Integrierbar sind Kundenauftrag, Kundenretoure, Bestellung, Umlagerungsbestellung, Retourenbestellung, Retouren-Umlagerungsbestellung, dazu Lieferpläne und JIT-Abrufe.

# BAdIs der Logistikintegration

Die BAdIs samt Doku liegen im Customizing unter **TM > Integration > Logistics Integration**. In U20 stecken die meisten im Enhancement Spot `/SCMTMS/ES_LOGISTICS_INT` (Paket `/SCMTMS/LI_COMMON`).

| BAdI | Wofür |
|---|---|
| `/SCMTMS/BADI_LI_BTD_CHG` | Eingangsdaten des Geschäftsvorgangsbelegs (BTD) anpassen |
| `/SCMTMS/BADI_LOGINT_CHG_TTRQ` | transiente Transportanforderung nach dem Mapping ändern |
| `/SCMTMS/BADI_LI_UH_MAP` | Update der Transportanforderung (LE und EWM) nach dem Mapping ändern |
| `/SCMTMS/BADI_LI_SRCDST_CHG` | Quelle/Ziel der FU nach der Ermittlung ändern |
| `/SCMTMS/BADI_LI_TM_LE` | Lieferfunktionen TM - LE erweitern (Image, Update, Anlage) |
| `/SCMTMS/BADI_LI_ERROR_HNDL` | Fehlerbehandlung anpassen (T095) |

:::pitfall Zwei Wege für Lieferupdates
Ein Lieferupdate läuft je nach **Lagerbearbeitungsstatus** entweder über den **Freight Unit Builder** oder über die **Logistics Integration Engine**. Wer `/SCMTMS/BADI_LOGINT_CHG_TTRQ` implementiert, muss darum auch `/SCMTMS/BADI_LI_UH_MAP` implementieren - sonst greift die Änderung nur auf einem Weg.
:::

:::important Name in Hilfe und System
Die Hilfe nennt für Quelle/Ziel `/SCMTMS/LI_SRCD_CHG`. In U20 heißt die BAdI-Definition `/SCMTMS/BADI_LI_SRCDST_CHG`. Im System suchen, nicht abschreiben.
:::

:::quiz
Frage: Wann legt das eingebettete TM die Freight Unit zu einem transportrelevanten Kundenauftrag an?
- [ ] erst bei der Lieferanlage
- [x] beim Sichern des Auftrags (bei automatischer FU-Bildung)
- [ ] erst nach einem OTR-Lauf
Erklärung: Im eingebetteten TM gibt es keine OTR; die FU entsteht direkt beim Sichern.
:::

:::quiz
Frage: Du implementierst `/SCMTMS/BADI_LOGINT_CHG_TTRQ`. Was musst du zusätzlich tun?
- [ ] nichts, es deckt alle Lieferupdates ab
- [x] auch `/SCMTMS/BADI_LI_UH_MAP` implementieren
- [ ] den Steuerschlüssel umstellen
Erklärung: Lieferupdates laufen je nach Lagerstatus über FU Builder oder Logistics Integration Engine.
:::

## Karte
Frage: Zu welchem Zeitpunkt legt das eingebettete TM Freight Units zu integrierten Aufträgen und Lieferungen an oder aktualisiert sie?
Antwort: Sobald der Auftrag oder die Lieferung gesichert wird.
Erklärung: Voraussetzung: Beleg ist im Customizing TM-relevant. Spätere Änderungen in SD, MM oder LE werden ebenso weitergereicht.
Quelle: SAP-Hilfe "Internal TM Component Integration"

## Karte
Frage: Welchen Teilen des SD/MM-Auftrags entsprechen die Positionen der Freight Unit?
Antwort: Den Einteilungspositionen (Schedule Lines) des Auftrags.
Erklärung: Eine Position kann auf mehrere Einteilungen mit verschiedenen Lieferdaten verteilt sein.
Quelle: SAP-Hilfe "Integration of Orders"

## Karte
Frage: Welche 3 Dinge zur FU-Bildung aus Aufträgen steuert das logistische Integrationsprofil laut SAP-Hilfe "Integration of Orders"?
Antwort:
- FU automatisch beim Sichern bilden
- angeforderte oder bestätigte Menge verwenden
- FUs für vollständige Positionen eines teilweise vollständigen Verkaufsbelegs
Quelle: SAP-Hilfe "Integration of Orders"

## Karte
Frage: Kann die TM-Planung Freight Units aus einer Bestellung und einem Kundenauftrag gemeinsam konsolidieren?
Antwort: Ja, FUs aus verschiedenen Auftragsarten lassen sich in der Planung konsolidieren.
Quelle: SAP-Hilfe "Integration of Orders"

## Karte
Frage: Wo findet man die BAdIs der TM-Logistikintegration samt Dokumentation?
Antwort: Customizing TM > Integration > Logistics Integration
Erklärung: In U20 liegen die meisten im Enhancement Spot `/SCMTMS/ES_LOGISTICS_INT`, Paket `/SCMTMS/LI_COMMON`.
Quelle: SAP-Hilfe "Business Add-Ins for Logistics Integration"; U20 Mandant 510 gesehen

## Karte
Frage: Mit welchem BAdI passt man die Eingangsdaten eines Geschäftsvorgangsbelegs (BTD) an, bevor TM sie verarbeitet?
Antwort: `/SCMTMS/BADI_LI_BTD_CHG`
Quelle: SAP-Hilfe "Business Add-Ins for Logistics Integration"; U20 Mandant 510 gesehen

## Karte
Frage: Wofür ist das BAdI `/SCMTMS/BADI_LOGINT_CHG_TTRQ`?
Antwort: Daten der transienten Transportanforderung ändern, nachdem die BTD-Daten dorthin gemappt wurden (interne Integration).
Quelle: SAP-Hilfe "Business Add-Ins for Logistics Integration"

## Karte
Frage: Wofür ist das BAdI `/SCMTMS/BADI_LI_UH_MAP`?
Antwort: Daten im Update der Transportanforderung (LE und EWM) nach dem Mapping ändern.
Quelle: SAP-Hilfe "Business Add-Ins for Logistics Integration"

## Karte
Frage: Warum muss man `/SCMTMS/BADI_LOGINT_CHG_TTRQ` und `/SCMTMS/BADI_LI_UH_MAP` immer zusammen implementieren?
Antwort: Lieferupdates laufen je nach Lagerbearbeitungsstatus über den Freight Unit Builder oder die Logistics Integration Engine; jedes BAdI deckt nur einen Weg ab.
Quelle: SAP-Hilfe "Business Add-Ins for Logistics Integration"

## Karte
Frage: Mit welchem BAdI ändert man Quelle und Ziel einer Freight Unit nach der Ermittlung, und wie heißt es in U20?
Antwort: Hilfe: `/SCMTMS/LI_SRCD_CHG`; in U20 heißt die BAdI-Definition `/SCMTMS/BADI_LI_SRCDST_CHG`.
Quelle: SAP-Hilfe "Business Add-Ins for Logistics Integration"; U20 Mandant 510 gesehen

## Karte
Frage: Welches BAdI erweitert die Lieferfunktionen (Image, Update, Anlage) zwischen TM und LE-SHP?
Antwort: `/SCMTMS/BADI_LI_TM_LE`
Quelle: SAP-Hilfe "Business Add-Ins for Logistics Integration"; U20 Mandant 510 gesehen

## Karte
Frage: Welche 6 Auftragsarten aus SD und MM kann man in das eingebettete TM integrieren?
Antwort:
- Kundenauftrag
- Kundenretoure
- Bestellung
- Umlagerungsbestellung
- Retourenbestellung
- Retouren-Umlagerungsbestellung
Erklärung: Dazu Lieferpläne (SD, MM, Umlagerung) und JIT-Abrufe aus nJIT.
Quelle: SAP-Hilfe "Internal TM Component Integration"
