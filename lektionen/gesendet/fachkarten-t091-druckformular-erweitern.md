---
bereich: SAP TM > Technik > Ausgabe
lektion: T091 Standard-Druckformular erweitern
nummer: T091
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 7, 7.1-7.2; U20 Mandant 510 gesehen
---

# Lernziel

Du weißt, wie in TM ein Druckformular seine Daten bekommt, und kannst ein Standardformular um ein Feld vom Business Object bis ins Layout erweitern.

# Wie ein TM-Formular entsteht

TM druckt, faxt und mailt Dokumente (z. B. Forwarding Instructions, Air Waybills) über **Output Management**. Die Standardformulare sind PDF-basierte **SAP Interactive Forms**; man findet sie in `SFP` (Form Builder) mit F4 auf `/SCMTMS/*`.

```diagram
Business Object : z. B. /SCMTMS/TRQ
Printing Class : liest die Daten, FILL_PRINTSTRUCTURE
Form Interface : Print Structure IS_PRINTOUT
Formular : Layout im Adobe LiveCycle Designer
> ausgelöst über
Output Management Adapter | PPF
```

Der **Output Management Adapter** für BOPF-BOs automatisiert die Ausgabe (automatisch im Backend oder manuell am UI) und nutzt das **Post Processing Framework (PPF)**.

:::important Standardformular nie ändern
Standardformulare sind nur Vorlagen. Man kopiert sie und ändert die Kopie. Im Beispiel bleiben Form Interface und Printing Class die Standardobjekte.
:::

# Beispiel: drei Felder auf die Forwarding Instructions

Formular `/SCMTMS/FP_FFDOC` (TM Forwarding Instructions), Daten aus der Forwarding Order `/SCMTMS/TRQ`. Vorgehen bottom-up:

1. **BO erweitern:** Erweiterungsfelder am Root (optional; Standardfelder gehen auch).
2. **Formular kopieren:** `SFP` > Form Object > Copy (Ctrl+F5), z. B. `ZENH_FP_FFDOC`, aktivieren. Die Kopie ist sofort in einer Druckkonfiguration nutzbar.
3. **Print Structure erweitern:** `SFP` > Properties > Doppelklick auf das Interface `/SCMTMS/FP_IF_FFDOC` > Interface > Form Interface > Import. Dort steht `IS_PRINTOUT` mit Typ `/SCMTMS/S_PRINT_FFDOC`. In SE11 ein **Append** mit den Feldern anlegen.
4. **Context:** in `SFP` Registerkarte Context die neuen Felder unter `IS_PRINTOUT` per Drag & Drop in den Form-Kontext ziehen.
5. **Daten liefern:** in der Printing Class (siehe unten).
6. **Layout:** in `SFP` Registerkarte Layout im Adobe LiveCycle Designer die Felder aus der Data View ins Layout ziehen; sichern, aktivieren.

## Die Printing Class

Print-Klassen findet man in SE24 mit `/SCMTMS/*PRINT*`; für die Forwarding Instructions ist es `/SCMTMS/CL_PRINTOUT_FWO`. Alle erben von `/SCMTMS/CL_PRINTOUT`:

| Methode | Aufgabe |
|---|---|
| `PRINT_DOCUMENT` | Druck vorbereiten, ruft `FILL_PRINTSTRUCTURE`; aus der Oberklasse übernommen |
| `FILL_PRINTSTRUCTURE` | Druckdaten zur Laufzeit lesen und mappen; von der Unterklasse überschrieben |

Im Beispiel liest `BUFFER_DATA` die Root-Daten samt Erweiterungsfeldern schon über `/SCMTMS/CL_TRQ_HELPER=>READ_NODES`. Es fehlt nur das Mapping in die Print Structure, z. B. per **Post-Exit** an `FILL_PRINTSTRUCTURE`. Wo die Daten noch nicht gelesen werden, ergänzt man das Lesen dort; immer auf Performance achten.

:::pitfall Adobe LiveCycle Designer lokal
Das Layout bearbeitet man nur mit lokal installiertem Adobe LiveCycle Designer (Download und Installation: SAP Note 1522483). `SFP` muss im Bearbeitungsmodus sein.
:::

# Kurz prüfen

:::quiz
Frage: Welche Methode der TM-Printing-Class liest die Druckdaten zur Laufzeit?
- [ ] `PRINT_DOCUMENT`
- [x] `FILL_PRINTSTRUCTURE`
- [ ] `READ_NODES`
Erklärung: `PRINT_DOCUMENT` bereitet den Druck vor und ruft `FILL_PRINTSTRUCTURE`.
:::

:::quiz
Frage: Wo nimmt man neue Felder für ein kopiertes Standardformular auf?
- [ ] direkt im Layout des Adobe LiveCycle Designer
- [x] per Append an der DDIC-Struktur der Print Structure (`IS_PRINTOUT`)
- [ ] im Standardformular `/SCMTMS/FP_FFDOC`
:::

## Karte
Frage: Mit welcher Transaktion bearbeitet man TM-Druckformulare (SAP Interactive Forms)?
Antwort: `SFP` (Form Builder)
Erklärung: Standardformulare per F4 mit `/SCMTMS/*` suchen.
Quelle: Enhancement Guide 7

## Karte
Frage: Welche Bausteine bringen in TM die Daten eines Business Objects auf ein PDF-Formular?
Antwort:
- Printing Class liest die Daten
- Form Interface mit der Print Structure
- Formular mit Layout (Adobe LiveCycle Designer)
Quelle: Enhancement Guide 7

## Karte
Frage: Welches Framework nutzt der TM Output Management Adapter für BOPF-BOs, um Ausgaben zu erzeugen und zu verarbeiten?
Antwort: Das Post Processing Framework (PPF).
Quelle: Enhancement Guide 7

## Karte
Frage: Warum soll man ein TM-Standardformular nicht direkt ändern?
Antwort: Standardformulare sind nur Vorlagen; man kopiert sie und ändert die Kopie.
Quelle: Enhancement Guide 7.1

## Karte
Frage: Welches Standardformular sind die TM Forwarding Instructions?
Antwort: `/SCMTMS/FP_FFDOC`
Erklärung: Daten aus der Forwarding Order `/SCMTMS/TRQ`; Interface `/SCMTMS/FP_IF_FFDOC`.
Quelle: Enhancement Guide 7.1

## Karte
Frage: Wie kopiert man in `SFP` ein Formular?
Antwort: Menü Form Object > Copy (Ctrl+F5), neuen Namen und Paket angeben, dann aktivieren.
Quelle: Enhancement Guide 7.1.2

## Karte
Frage: Wie findet man die DDIC-Struktur der Print Structure eines TM-Formulars?
Antwort: `SFP` > Properties > Doppelklick auf das Interface > Interface > Form Interface > Import; Typ des Parameters `IS_PRINTOUT`.
Erklärung: Für `/SCMTMS/FP_FFDOC` ist es `/SCMTMS/S_PRINT_FFDOC`.
Quelle: Enhancement Guide 7.1.3

## Karte
Frage: Was ist nach dem Append an der Print Structure in `SFP` noch nötig, bevor man das Layout anpasst?
Antwort: In der Registerkarte Context die neuen Felder unter `IS_PRINTOUT` per Drag & Drop in den Form-Kontext ziehen, sichern und aktivieren.
Quelle: Enhancement Guide 7.1.3

## Karte
Frage: Von welcher Oberklasse erben alle TM-Print-Klassen, und welche 2 Methoden hat sie?
Antwort: `/SCMTMS/CL_PRINTOUT` mit `PRINT_DOCUMENT` und `FILL_PRINTSTRUCTURE`.
Quelle: Enhancement Guide 7.1.4

## Karte
Frage: Was tun `PRINT_DOCUMENT` und `FILL_PRINTSTRUCTURE` in einer TM-Print-Klasse?
Antwort:
- `PRINT_DOCUMENT`: Druck vorbereiten, `FILL_PRINTSTRUCTURE` rufen
- `FILL_PRINTSTRUCTURE`: Druckdaten zur Laufzeit lesen und mappen (von der Unterklasse überschrieben)
Quelle: Enhancement Guide 7.1.4

## Karte
Frage: Welche Print-Klasse liefert die Daten für `/SCMTMS/FP_FFDOC`?
Antwort: `/SCMTMS/CL_PRINTOUT_FWO`
Erklärung: Print-Klassen findet man in SE24 mit `/SCMTMS/*PRINT*`.
Quelle: Enhancement Guide 7.1.4

## Karte
Frage: Wie bringt man im Beispiel des Enhancement Guide neue BO-Felder in die Print Structure, ohne die Standard-Print-Klasse zu kopieren?
Antwort: Per Post-Exit an `FILL_PRINTSTRUCTURE` die Werte in die Felder der Print Structure mappen.
Erklärung: `BUFFER_DATA` liest die Root-Daten samt Erweiterungsfeldern schon über `/SCMTMS/CL_TRQ_HELPER=>READ_NODES`.
Quelle: Enhancement Guide 7.1.4

## Karte
Frage: Welches Werkzeug braucht man lokal, um das Layout eines TM-PDF-Formulars zu ändern, und welche SAP Note beschreibt die Installation?
Antwort: Adobe LiveCycle Designer; SAP Note 1522483.
Quelle: Enhancement Guide 7.2.1
