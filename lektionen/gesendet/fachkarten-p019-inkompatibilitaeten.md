---
bereich: SAP TM > Prozess
lektion: P019 Inkompatibilitäten
nummer: P019
stufe: 1
quellen: SAP Learning S48600 U4 L2 "Using Conditions and Incompatibilities"; SAP Learning S4TM2 U3 L3 "Conditions and Incompatibilities"; U20 Mandant 510 (/SCMTMS/D_INCOMP, /SCMTMS/C_CONDTT, Domänen /SCMTMS/INCOMPATIBILITY_AREA, /SCMTMS/INCOMPATIBILITY_PAIR, /SCMTMS/INCOMP_ACTION, TSTCT)
---

# Lernziel

Nach dieser Lektion kannst du erklären, was eine Inkompatibilität ist, aus welchen Teilen eine Inkompatibilitätsdefinition besteht und wo man Inkompatibilitätseinstellungen zuordnet.

Voraussetzung ist P018: Jede Inkompatibilität stützt sich auf eine oder zwei **Bedingungen**.

# Was ist eine Inkompatibilität?

Beim Bilden eines Frachtauftrags zählt nicht nur die Kapazität. Unternehmen legen Regeln fest, wann Ladungen zusammengefasst werden dürfen und wann nicht. Diese Regeln heißen in TM **Inkompatibilitäten**.

Beispiel aus dem Kurs: Die Lagertemperatur entscheidet. Ware "gekühlt" darf nicht mit Ware "gefroren" fahren, sonst droht Verderb.

Weitere Beispiele:

- Frachteinheiten mit verschiedenen Incoterms nicht zusammen transportieren.
- Ein Container einer bestimmten Equipmentart passt nicht auf eine bestimmte Ressource.
- Kühlware nur mit passendem Transportmittel (Kühl-Lkw).
- Ein Transportmittel kann an einer Lokation ohne passende Laderampe nicht entladen werden.
- Ein Fahrer ohne Führerschein darf kein Gefahrgut fahren.

Inkompatibilitäten wirken zusammen mit Bedingungen bei **Frachteinheitenbildung**, **Transportplanung**, **Transportvorschlägen** und **Spediteurauswahl**.

# Die Inkompatibilitätsdefinition

Für jede Definition gibt man einen **Gültigkeitsbereich** an. Er besteht aus **Inkompatibilitätsbereich** und **Inkompatibilitätsart**.

```diagram
Inkompatibilitätsdefinition
> Gültigkeitsbereich
Bereich : wo sie gilt
> plus
Art : welche Objekte
> plus
Bedingungen und Reaktion
```

**Bereich**: wo die Inkompatibilität genutzt werden kann. Der Kurs spricht von vier Bereichen:

| Wert in U20 | Bereich |
|---|---|
| `01` | Automatische Planung und Manuelle Planung (früher VSR) |
| `04` | Frachteinheitsbildung |
| `05` | Spediteurauswahl |
| `07` | Liefervorschlag |

**Art**: von SAP ausgeliefert, nennt die Objekte, auf die sich die Regel bezieht. Beispiele: Frachteinheit - Frachteinheit, Frachteinheit - Fahrzeug, Frachteinheit - Umladelokation, Spediteur - Transportauftrag.

**Reaktion**: Für manuelle und automatische Planung legt man fest, wie streng die Regel gilt:

| Wert in U20 | Reaktion |
|---|---|
| `I` | ignorieren |
| `W` | Warnung bei Verletzung |
| `H` | darf nicht verletzt werden |

# Zwei Bedingungen oder "Nur identische Werte"

| Variante | Bedingungen | Inkompatibel, wenn ... |
|---|---|---|
| Zwei Attribute zweier Business-Objekte | zwei Bedingungen, je mit relevantem Ergebnis | die Ergebnisse beider Bedingungen den angegebenen Ergebnissen entsprechen |
| **Nur identische Werte** | eine Bedingung | zwei Instanzen desselben Business-Objekts (z. B. zwei Frachteinheiten) **verschiedene** Werte haben |

:::pitfall
"Nur identische Werte" heißt: nur Objekte mit **gleichem** Wert dürfen zusammen. Sobald die Werte verschieden sind, gelten sie als inkompatibel.
:::

# Inkompatibilitätseinstellungen

Eine **Inkompatibilitätseinstellung** bündelt mehrere Definitionen, die in einem Planungslauf gelten. Nur Definitionen **desselben Bereichs** lassen sich kombinieren.

Man ordnet sie zu in:

- Planungsprofilen,
- Einstellungen zur Spediteurauswahl,
- Lieferprofilen,
- der Frachteinheiten-Bildungsregel.

Im Planungsprofil legt man fest, wann Verletzungen erlaubt sind: bei manueller Planung, bei der VSR-Optimierung oder in der Hintergrundverarbeitung.

# So sieht es in U20 aus

Die Definitionen stehen in `/SCMTMS/D_INCOMP` "Wurzelknoten Inkompatibilitätsdefinition", die Einstellungen in `/SCMTMS/D_INCSRO`. Wichtige Felder der Definition:

| Feld | Text in U20 |
|---|---|
| `INCOMP_AREA` | Inkompabilitätsbereich |
| `INCOMP_PAIR` | Inkompatibilitätsart |
| `COND_A`, `COND_B` | Bedingung |
| `COND_VALUE_A`, `COND_VALUE_B` | Ergebnis relative Bedingung |
| `SELF_COMPATIBLE` | Nur identische Werte |
| `MANUAL_ACTION`, `AUTOMATIC_ACTION` | Reaktion bei Verstoß |

Die Inkompatibilitätsart (Domäne `/SCMTMS/INCOMPATIBILITY_PAIR`) hat in U20 viele Werte, z. B. `01` Frachteinheit - Frachteinheit (Fahrzeugebene), `02` ... (Ladeabteilebene), `03` ... (Transportmittelkombination), `04` Frachteinheit - Fahrzeugressource/Fahrzeugart, `05` Frachteinheit - Umladelokation, `09` Fahrzeugressource/Fahrzeugart - Lokation (Lade-/Entladeebene), `12` Frachteinheit - Transporteinheitressource, `81` Spediteur - Transportauftrag.

Beispiele aus Mandant 510:

| Inkompatibilität | Bereich | Art | Nur ident. Werte | Reaktion manuell / automatisch |
|---|---|---|---|---|
| `INCO_VERHEHRSZWEIG` | `01` | `01` | X | `H` / `H` |
| `INCO_VBED` | `01` | `01` | X | `W` / `H` |
| `ZINCO_LIEFER` "Inkompatibilität Lieferungserstellung" | `07` | `53` | X | `H` / `H` |

Für Inkompatibilitäten gibt es eigene Bedingungsarten, z. B. `/SCMTMS/INC_FU` "Frachteinheitsinkompatibilitäten", `/SCMTMS/INC_RESOURCE` "Ressourceninkompatibilitäten", `/SCMTMS/INC_LOCATION` "Lokationsinkompatibilitäten", `/SCMTMS/INC_CARRIER` "Spediteurinkompatibilitäten".

:::important
`INCO_VBED` zeigt den typischen Aufbau: in der manuellen Planung nur eine Warnung, in der automatischen Planung darf die Regel nicht verletzt werden.
:::

# Im System

In U20 (Mandant 510), nur ansehen:

- `/SCMTMS/WD62C` "Inkompatibilität anzeigen": `INCO_VBED` öffnen.
- `/SCMTMS/WD63C` "Inkompatibilitätseinstellungen anzeigen".
- `SE16`: `/SCMTMS/D_INCOMP`, Felder `INCOMP_ID`, `INCOMP_AREA`, `INCOMP_PAIR`, `SELF_COMPATIBLE`, `MANUAL_ACTION`, `AUTOMATIC_ACTION`.

# Quiz

:::quiz
Frage: Woraus besteht der **Gültigkeitsbereich** einer Inkompatibilitätsdefinition?
- [ ] aus Bedingung und Reaktion
- [x] aus Inkompatibilitätsbereich und Inkompatibilitätsart
- [ ] aus Planungsprofil und FUB-Regel
:::

:::quiz
Frage: "Nur identische Werte" ist gesetzt. Wann sind zwei Frachteinheiten inkompatibel?
- [ ] wenn ihre Werte gleich sind
- [x] wenn ihre Werte verschieden sind
- [ ] nie
:::

:::quiz
Frage: Welche Definitionen kann man in einer Inkompatibilitätseinstellung kombinieren?
- [ ] beliebige
- [x] nur solche desselben Inkompatibilitätsbereichs
- [ ] nur solche derselben Bedingungsart
:::

:::quiz
Frage: Was bedeutet in U20 die Reaktion `H`?
- [ ] Hinweis ausgeben
- [x] Inkompatibilität darf nicht verletzt werden
- [ ] Inkompatibilität ignorieren
:::

# Szenario-Übung

Beantworte die Frage laut, in 2 bis 3 Minuten. Erst danach die Lösung aufklappen.

:::exam Kundenfrage
"Gekühlte und gefrorene Ware darf nie im selben Lkw landen. Im Optimierer muss das hart gelten, aber unsere Disponenten sollen im Notfall bewusst abweichen dürfen. Wie richten wir das ein?"
:::

:::solution Musterantwort
1. **Bedingung:** eine Bedingung (Bedingungsart für Frachteinheiten, in U20 `/SCMTMS/INC_FU`), die die Temperaturklasse der Frachteinheit liefert.
2. **Definition:** Inkompatibilitätsbereich automatische und manuelle Planung, Art Frachteinheit - Frachteinheit (Fahrzeugebene). Kennzeichen **Nur identische Werte** setzen: zwei Frachteinheiten mit verschiedener Temperaturklasse sind inkompatibel.
3. **Reaktion:** automatische Planung "darf nicht verletzt werden", manuelle Planung "Warnung bei Verletzung". So kann der Disponent bewusst abweichen.
4. **Einstellung:** die Definition in eine Inkompatibilitätseinstellung aufnehmen (nur Definitionen desselben Bereichs) und diese dem Planungsprofil zuordnen.
:::

# Quellen

- [SAP Learning S48600 U4 L2: Using Conditions and Incompatibilities](https://learning.sap.com/courses/business-processes-in-sap-s-4hana-transportation-management/using-conditions-and-incompatibilities_cdf2063c-0fde-4b65-a8d8-9285c1a94b8a), gesehen am 03.12.2026
- [SAP Learning S4TM2 U3 L3: Conditions and Incompatibilities](https://learning.sap.com/courses/planning-and-execution-in-sap-s-4hana-transportation-management/conditions-and-incompatibilities), gesehen am 03.12.2026
- U20 Mandant 510, gesehen am 03.12.2026: Tabellen `/SCMTMS/D_INCOMP`, `/SCMTMS/C_CONDTT`; Domänen `/SCMTMS/INCOMPATIBILITY_AREA`, `/SCMTMS/INCOMPATIBILITY_PAIR`, `/SCMTMS/INCOMP_ACTION` (`DD07T`); Feldtexte `DD03M`; Tabellentexte `DD02T`; Transaktionstexte `TSTCT`.

## Karte
Frage: Was sind **Inkompatibilitäten** in TM?
Antwort: Regeln, wann Ladungen zusammengefasst werden dürfen und wann nicht, neben der Kapazität; z. B. gekühlt nicht mit gefroren.
Quelle: SAP Learning S48600 U4 L2; S4TM2 U3 L3

## Karte
Frage: In welchen 4 Prozessen wirken Inkompatibilitäten zusammen mit Bedingungen?
Antwort:
- Frachteinheitenbildung
- Transportplanung
- Transportvorschläge
- Spediteurauswahl
Quelle: SAP Learning S48600 U4 L2; S4TM2 U3 L3

## Karte
Frage: Woraus besteht der **Gültigkeitsbereich** einer Inkompatibilitätsdefinition?
Antwort: Aus Inkompatibilitätsbereich (wo sie gilt) und Inkompatibilitätsart (welche Objekte).
Quelle: SAP Learning S48600 U4 L2; S4TM2 U3 L3

## Karte
Frage: Welche Inkompatibilitätsbereiche gibt es (mit U20-Wert)?
Antwort:
- `01` Automatische und manuelle Planung
- `04` Frachteinheitsbildung
- `05` Spediteurauswahl
- `07` Liefervorschlag
Quelle: SAP Learning S48600 U4 L2; U20 Domäne `/SCMTMS/INCOMPATIBILITY_AREA`

## Karte
Frage: Nenne 4 Beispiele für Inkompatibilitätsarten.
Antwort:
- Frachteinheit - Frachteinheit
- Frachteinheit - Fahrzeug
- Frachteinheit - Umladelokation
- Spediteur - Transportauftrag
Quelle: SAP Learning S4TM2 U3 L3

## Karte
Frage: Welche 3 Reaktionen auf eine Verletzung gibt es, und wofür legt man sie fest?
Antwort: Ignorieren, Warnung, darf nicht verletzt werden; je für manuelle und automatische Planung.
Quelle: SAP Learning S4TM2 U3 L3; U20 Domäne `/SCMTMS/INCOMP_ACTION`

## Karte
Frage: Wie definiert man eine Inkompatibilität zwischen zwei Attributen zweier Business-Objekte?
Antwort: Mit zwei Bedingungen und je einem relevanten Ergebnis; inkompatibel, wenn die Ergebnisse den angegebenen entsprechen.
Quelle: SAP Learning S48600 U4 L2; S4TM2 U3 L3

## Karte
Frage: Was bewirkt das Kennzeichen **Nur identische Werte**?
Antwort: Eine Bedingung, zwei Instanzen desselben Business-Objekts (z. B. zwei Frachteinheiten); sie sind inkompatibel, wenn ihre Werte verschieden sind.
Quelle: SAP Learning S48600 U4 L2; S4TM2 U3 L3

## Karte
Frage: Wo ordnet man **Inkompatibilitätseinstellungen** zu?
Antwort: In Planungsprofilen, Einstellungen zur Spediteurauswahl, Lieferprofilen und der Frachteinheiten-Bildungsregel.
Quelle: SAP Learning S48600 U4 L2; S4TM2 U3 L3

## Karte
Frage: Welche Definitionen lassen sich in einer Inkompatibilitätseinstellung kombinieren?
Antwort: Nur Definitionen desselben Inkompatibilitätsbereichs.
Quelle: SAP Learning S48600 U4 L2; S4TM2 U3 L3

## Karte
Frage: In welcher U20-Tabelle stehen Inkompatibilitätsdefinitionen, und welche Felder halten Bereich, Art und "Nur identische Werte"?
Antwort: `/SCMTMS/D_INCOMP`; `INCOMP_AREA`, `INCOMP_PAIR`, `SELF_COMPATIBLE`.
Quelle: U20 Mandant 510, `DD03M`

## Karte
Frage: Mit welchen Transaktionen pflegt man in U20 Inkompatibilitäten und Inkompatibilitätseinstellungen?
Antwort:
- `/SCMTMS/WD62A`/`B`/`C` Inkompatibilität
- `/SCMTMS/WD63A`/`B`/`C` Inkompatibilitätseinstellungen
Quelle: U20 Mandant 510, `TSTCT`
