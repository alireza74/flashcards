---
bereich: SAP TM > Technik > Integration
lektion: T096 EWM-Integration technisch
nummer: T096
stufe: 3
quellen: SAP-Hilfe S/4HANA 2025 FPS02 "Internal TM Component Integration", "Prerequisites for Integration Based on EWM TUs", "Business Add-Ins for Logistics Integration", "Advanced Shipping and Receiving"; U20 Mandant 510 gesehen
---

# Lernziel

Du kennst die technischen Voraussetzungen der TM-EWM-Integration am Freight-Order-Typ, die Objekte im Paket `/SCMTMS/LI_EWM_INT` und die Stellen, an denen du den Datenaustausch erweitern kannst.

# Wiederholung

Aus P052/P053: Alle Lager hängen über die **Lieferung** an TM. Zwei Wege zu EWM: auf Basis Freight Order (**ASR**) oder auf Basis Transporteinheit (TU-Integration, Advanced-Lizenz).

Technisch nutzt ASR den **Warehouse Request** mit seinen Handling Units in EWM und die **Freight Units** in TM. So kann TM Vorgängerbelege aktualisieren und Warenbewegungen oder deren Storno auslösen. Der Auslieferprozess läuft **transport-driven** oder **warehouse-driven**.

# Voraussetzungen am Freight-Order-Typ (TU-basiert)

Grundvoraussetzung: Es gibt Lieferungen. Am FO-Typ (TM > Freight Order Management > Freight Order > Define Freight Order Types):

1. **Document Creation Relevance** = "Transportation Activity Creation in EWM"
2. ein **EWM-Integrationsprofil** zuordnen
3. ein **Output-Profil** mit Aktionen für Loading/Appointment-Nachrichten, z. B. `/SCMTMS/TOR`
4. **Stage Sequence Type** "Defined and Linear" oder "Star-Shaped Based on FU Stages"

Für Stornos liefert SAP Event Codes mit Reason Codes:

| Event Code | Reason Code |
|---|---|
| `CANCEL_EXEC_DOC` | `CANCELLED_BY_CARRIER` |
| `CANCEL_STATUS_RESET` | `TM_PLAN_NOT_READY` |
| `CANCEL_UNASSIGN_FUS` | `STOP_CANCELLED` (Loading Appointment abgesagt) |

Eigene Codes sind möglich; je Event-Typ muss ein eigener Code Default sein.

# Objekte im System

Paket `/SCMTMS/LI_EWM_INT` (TM-Logistikintegration - EWM) in U20:

| Objekt | Zweck |
|---|---|
| `/SCMTMS/CL_TM_EWM_INTEGRATION` / `/SCMTMS/CL_EWM_TM_INTEGRATION` | Verarbeitung je Richtung |
| `/SCMTMS/CL_EWM_TM_PROC_MODE` | EWM-Verarbeitungsmodus ermitteln |
| `/SCMTMS/CL_WHR_IMAGE_BUILDER` | Image des Warehouse Request bauen |
| `/SCMTMS/CL_TM_EWM_WHR_COMPARE` | Vergleich TM - Warehouse Request |
| `/SCMTMS/C_LI_EWM` | Integrationsrelevanz EWM (Belegart, Versandbedingung, Lagernummer, Integrationsprofil) |
| `/SCMTMS/C_TDREWM` | Transport-driven-Relevanz (Lagernummer, Belegart) |

Fehler dieser Richtung tragen die Kategorien `LI_TM_WHR` (TM -> EWM) und `LI_WHR_TM` (EWM -> TM), siehe T095.

# Erweitern

- `/SCMTMS/BADI_LI_UH_MAP` gilt für LE **und** EWM: Update der Transportanforderung nach dem Mapping ändern (T094).
- Die Hilfe nennt `/SCMTMS/BADI_LI_TM_EWM` (Extend TM-EWM Interface) für Warehouse-Split-Daten, Image-Erstellung und Vergleichslogik.

:::pitfall BAdI in U20 nicht gefunden
`/SCMTMS/BADI_LI_TM_EWM` war in U20 Mandant 510 unter diesem Namen nicht zu finden. Vor einer Umsetzung im eigenen System per Suche prüfen.
:::

:::quiz
Frage: Welcher Wert gehört bei TU-basierter EWM-Integration ins Feld Document Creation Relevance des FO-Typs?
- [ ] Delivery Creation in LE
- [x] Transportation Activity Creation in EWM
- [ ] Warehouse Request Creation
:::

:::quiz
Frage: Welche Fehlerkategorie bekommt ein fehlgeschlagenes Lieferupdate von EWM nach TM?
- [ ] `LI_TM_WHR`
- [x] `LI_WHR_TM`
- [ ] `LI_DLV_TM`
Erklärung: WHR = Warehouse Request; die Reihenfolge im Namen gibt die Richtung an.
:::

## Karte
Frage: Welche beiden Belege verbindet ASR technisch zwischen EWM und TM?
Antwort: Den Warehouse Request (mit Handling Units) in EWM und die Freight Units in TM.
Erklärung: So kann TM Vorgängerbelege aktualisieren und Warenbewegungen oder deren Storno auslösen.
Quelle: SAP-Hilfe "Internal TM Component Integration"

## Karte
Frage: In welchen 2 Varianten läuft der Auslieferprozess in Advanced Shipping and Receiving?
Antwort:
- transport-driven
- warehouse-driven
Quelle: SAP-Hilfe "Advanced Shipping and Receiving"

## Karte
Frage: Welche 4 Einstellungen am Freight-Order-Typ braucht die TU-basierte TM-EWM-Integration?
Antwort:
- Document Creation Relevance "Transportation Activity Creation in EWM"
- EWM-Integrationsprofil
- Output-Profil mit Loading/Appointment-Aktionen, z. B. `/SCMTMS/TOR`
- Stage Sequence Type "Defined and Linear" oder "Star-Shaped Based on FU Stages"
Quelle: SAP-Hilfe "Prerequisites for Integration Based on EWM TUs"

## Karte
Frage: Welche Grundvoraussetzung nennt SAP für die TM-EWM-Integration?
Antwort: Es werden Lieferungen verwendet.
Quelle: SAP-Hilfe "Prerequisites for Integration Based on EWM TUs"

## Karte
Frage: Welche 3 Event Codes liefert SAP für Stornos in der TM-EWM-Integration?
Antwort:
- `CANCEL_EXEC_DOC` Ausführungsbeleg stornieren
- `CANCEL_STATUS_RESET` stornieren und Cargo-Ausführungsstatus zurücksetzen
- `CANCEL_UNASSIGN_FUS` stornieren und FUs des aktuellen Stopps entfernen
Erklärung: Reason Codes dazu: `CANCELLED_BY_CARRIER`, `TM_PLAN_NOT_READY`, `STOP_CANCELLED`.
Quelle: SAP-Hilfe "Prerequisites for Integration Based on EWM TUs"

## Karte
Frage: Was muss man bei eigenen Event Codes für die TM-EWM-Integration beachten?
Antwort: Je Event-Typ muss mindestens ein eigener Code als Default-Code gesetzt sein.
Quelle: SAP-Hilfe "Prerequisites for Integration Based on EWM TUs"

## Karte
Frage: Welche Einstellung braucht man zusätzlich, wenn TM mit einem externen Logistiksystem direkt an EWM angebunden ist?
Antwort: Im DTR-Typ das Feld "Dir. EWM Int. Active" auf Direct EWM Integration setzen.
Quelle: SAP-Hilfe "Prerequisites for Integration Based on EWM TUs"

## Karte
Frage: In welchem Paket liegen die TM-Klassen für die EWM-Integration?
Antwort: `/SCMTMS/LI_EWM_INT` (TM-Logistikintegration - EWM)
Quelle: U20 Mandant 510 gesehen

## Karte
Frage: Welche Klasse ermittelt den EWM-Verarbeitungsmodus der direkten EWM-Integration?
Antwort: `/SCMTMS/CL_EWM_TM_PROC_MODE`
Quelle: U20 Mandant 510 gesehen

## Karte
Frage: Welche Tabelle bestimmt die EWM-Integrationsrelevanz, und nach welchen Feldern?
Antwort: `/SCMTMS/C_LI_EWM` mit Belegart (`DOCTYPE`), Versandbedingung (`VSBED`), Lagernummer (`LGNUM`) und Integrationsprofil (`LOGINT_PROFILE`)
Quelle: U20 Mandant 510 gesehen

## Karte
Frage: Was unterscheidet die Fehlerkategorien `LI_TM_WHR` und `LI_WHR_TM`?
Antwort:
- `LI_TM_WHR`: Lieferupdate von TM nach EWM
- `LI_WHR_TM`: Lieferupdate von EWM nach TM
Quelle: U20 Mandant 510, Domäne `/SCMTMS/LI_ERROR_CAT`

## Karte
Frage: Welches BAdI nennt die SAP-Hilfe für Warehouse-Split-Daten, Image-Erstellung und Vergleichslogik im Austausch TM -> EWM?
Antwort: `/SCMTMS/BADI_LI_TM_EWM` (Extend TM-EWM Interface)
Erklärung: In U20 Mandant 510 unter diesem Namen nicht gefunden; im eigenen System prüfen.
Quelle: SAP-Hilfe "Business Add-Ins for Logistics Integration"
