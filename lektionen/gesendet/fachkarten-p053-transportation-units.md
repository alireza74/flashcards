---
bereich: SAP TM > Prozess
lektion: P053 Transportation Units und Service Orders
nummer: P053
stufe: 3
quellen: SAP Learning S4TM2 U8 L1 "Transportation Units and Service Orders"; U20 Mandant 510
---

# Lernziel

Nach dieser Lektion kannst du erklären, warum eine Transportation Unit zugleich Bedarf und Kapazität ist, wie TUs verschachtelt und angelegt werden, wo man TU-Typen einstellt und wie Service Order Types, Service Item Types und Service Types zusammenhängen.

# Was ist eine Transportation Unit

Eine **Transportation Unit (TU)** steht zwischen Freight Unit und Freight Order: Sie ähnelt beiden, unterscheidet sich aber auch von beiden. Es gibt vier Arten:

| TU | Ressource / Inhalt |
|---|---|
| Trailer Unit | Trailer-Ressource zuordenbar |
| Railcar Unit | Waggon-Ressource zuordenbar |
| Container Unit | Container-Ressource zuordenbar |
| Package Unit | ein oder mehrere Packstücke, je mit Packmittel |

TUs haben wie Frachtbelege eigene **Stages**, also einen eigenen Weg durchs Netz.

# Bedarf und Kapazität

**Bedarf:** Eine TU bewegt sich nicht selbst. Sie braucht LKW, Lok, Schiff oder Flugzeug und muss deshalb einem Frachtbeleg zugeordnet werden, wie eine Freight Unit. Die Zuordnung geht direkt (Trailer Unit an Road FO) oder indirekt (Container Unit an Trailer Unit, diese an Road FO).

**Kapazität:** Eine TU kann mehrere Bedarfe bündeln, auch mit **unterschiedlichen Quell- und Zielorten**. Beispiel: Ein Trailer fährt A -> B -> C und liefert drei FUs: A-B, A-C und B-C.

**Verschachtelung:** Ein Frachtbeleg kann keinem anderen Frachtbeleg zugeordnet werden, TUs dagegen untereinander schon:

FU -> Package Unit -> Container Unit -> Trailer Unit -> Road FO

Das sind drei Konsolidierungsstufen zwischen FU und FO.

:::pitfall
Gleiche Arten lassen sich nicht ineinander schachteln: keine Trailer Unit in einer Trailer Unit, analog für Railcar, Container und Package Units.
:::

**Beispiel Mover:** Trailer TU1 enthält FU1 und FU2 und hat eigene Stages. Mover-FO1 deckt eine TU-Stage ab, Mover-FO2 zwei.

:::tip
SAP empfiehlt, auf TUs zu verzichten, wenn sich das Geschäft ohne sie abbilden lässt: Sie bringen mehr Planungsentscheidungen und Komplexität. Für viele Szenarien sind sie aber die einzige Möglichkeit.
:::

# TUs anlegen

| Weg | Was entsteht |
|---|---|
| manuelle Planung im Transportation Cockpit | TUs manuell anlegen |
| VSR-Optimizer | Trailer und Railcar Units aus FUs, Container und Package Units |
| Load Consolidation | Trailer und Container Units aus FUs und Package Units |
| Extraktion aus Road FOs | Package Units vom Verteiltyp "linear" |
| Freight Unit Building | alle vier Arten, aber nur als **reine Bedarfsbelege ohne Konsolidierung** |

# Customizing der TU

TU-Typen: *Transportation Management > Planning > Transportation Unit > Define Transportation Unit*. Wichtigste Einstellung ist die **TU-Kategorie** (Trailer, Railcar, Container, Package); beim Anlegen bietet das System nur die passenden Typen an. Für Truck-und-Trailer-Szenarien braucht man Freight Order Types **und** TU-Typen.

In U20 liegen TU-Typen in derselben Tabelle wie die Freight Order Types (/SCMTMS/C_TORTY) mit Kategorie **TU** (Transporteinheit). Das Feld TU-Kategorie kennt dort T Anhängereinheit, R Waggoneinheit, C Containereinheit, P Verpackungseinheit und O Sendung; Beispiele sind die Typen TRLR, RC, CN und PKG.

# Service Orders: Typen im Zusammenspiel

Wozu Service Orders dienen und wie man sie anlegt, steht in P048. Hier geht es um das Customizing:

1. *Freight Order Management > Service Order > Define Service Order Types*: je Service Order Type die erlaubten **Service Item Types**. Das müssen Item Types der Kategorie **Service** sein.
2. *Freight Order Management > Define Item Types for Freight Order Management*: je Service Item Type die erlaubten **Service Types**.
3. *Basic Functions > General Settings > Define Service Types*: die Service Types selbst.

Beim Anlegen wählt man einen erlaubten Item Type; das System schlägt den **Default-Service-Type** vor. Ein Service Type, der für diesen Item Type nicht erlaubt ist, führt zu einer **Warnung**. Über den **Change Controller** legt man fest, wie das System auf Änderungen reagiert.

Neben Kopf, Positionen und Belegfluss enthält eine Service Order auch Transportkosten, Notizen, Anlagen, Änderungsbelege, Verwaltungsdaten und Output-Management-Daten.

# Quiz

:::quiz
Frage: Warum ist eine Trailer Unit ein Bedarf?
- [x] Sie bewegt sich nicht selbst und muss einem Frachtbeleg zugeordnet werden
- [ ] Sie hat keine eigenen Stages
- [ ] Sie kann keine Freight Units aufnehmen
:::

:::quiz
Frage: Welche TUs entstehen durch Freight Unit Building?
- [ ] Nur Package Units
- [x] Alle vier Arten, aber als reine Bedarfsbelege ohne Konsolidierung
- [ ] Keine; FUB erzeugt nur Freight Units
:::

:::quiz
Frage: Was passiert, wenn man in einer Service Order einen für den Item Type nicht erlaubten Service Type wählt?
- [ ] Fehlermeldung, Sichern unmöglich
- [x] Warnung
- [ ] Das System ändert den Item Type
:::

# Szenario-Übung

:::exam Kundenfrage
"Wir fahren Sattelauflieger im Begegnungsverkehr: Eine Zugmaschine bringt den Trailer zum Umschlagpunkt, eine andere holt ihn weiter. Unterwegs liefert der Trailer an mehrere Kunden. Außerdem wollen wir bei der Reinigung der Trailer nur bestimmte Leistungsarten zulassen."
:::

:::solution Musterantwort
1. **Trailer Unit:** Der Trailer ist Bedarf (wird von Zugmaschinen bewegt) und Kapazität (bündelt FUs mit verschiedenen Quell- und Zielorten).
2. **Mover:** je Zugmaschinen-Abschnitt eine Road FO, die eine oder mehrere TU-Stages abdeckt.
3. **Anlegen:** manuell im Cockpit, per VSR-Optimizer oder Load Consolidation; FUB-TUs nur als Bedarf ohne Konsolidierung.
4. **Customizing:** TU-Typ mit Kategorie Trailer (Define Transportation Unit) plus passende Freight Order Types.
5. **Reinigung:** Service Order Type mit erlaubtem Service Item Type, diesem nur die gewünschten Service Types zuordnen; andere lösen eine Warnung aus.
:::

# Quellen

- SAP Learning, Kurs S4TM2, Unit 8, Lektion "Transportation Units and Service Orders", gelesen am 10.12.2026.
- U20 Mandant 510: /SCMTMS/C_TORTY (Felder CAT, TU_CAT), Domänen /SCMTMS/TOR_CATEGORY und /SCMTMS/TOR_TU_CAT, geprüft am 10.12.2026.

## Karte
Frage: Welche vier Arten von Transportation Units gibt es?
Antwort: Trailer Unit, Railcar Unit, Container Unit, Package Unit.
Quelle: SAP Learning S4TM2 U8 L1

## Karte
Frage: Warum ist eine TU zugleich Bedarf und Kapazität?
Antwort: Bedarf, weil sie einem Frachtbeleg zugeordnet werden muss; Kapazität, weil sie mehrere Bedarfe (auch mit verschiedenen Quell-/Zielorten) bündeln kann.
Quelle: SAP Learning S4TM2 U8 L1

## Karte
Frage: Was enthält eine Package Unit?
Antwort: Ein oder mehrere Packstücke, jedes mit zugeordnetem Packmittel.
Quelle: SAP Learning S4TM2 U8 L1

## Karte
Frage: Wie sieht eine maximale TU-Verschachtelung bis zur Road FO aus?
Antwort: FU -> Package Unit -> Container Unit -> Trailer Unit -> Road FO, also drei Konsolidierungsstufen.
Quelle: SAP Learning S4TM2 U8 L1

## Karte
Frage: Welche Schachtelung ist bei TUs nicht erlaubt?
Antwort: Eine TU in eine TU gleicher Art, z. B. Trailer Unit in Trailer Unit; auch Frachtbeleg in Frachtbeleg geht nicht.
Quelle: SAP Learning S4TM2 U8 L1

## Karte
Frage: Was empfiehlt SAP zum Einsatz von TUs?
Antwort: TUs vermeiden, wenn das Geschäft ohne sie abbildbar ist, weil sie die Planung komplexer machen.
Quelle: SAP Learning S4TM2 U8 L1

## Karte
Frage: Welche TUs erzeugen VSR-Optimizer und Load Consolidation?
Antwort: VSR-Optimizer: Trailer und Railcar Units; Load Consolidation: Trailer und Container Units.
Quelle: SAP Learning S4TM2 U8 L1

## Karte
Frage: Was ist bei TUs aus Freight Unit Building anders?
Antwort: Sie sind reine Bedarfsbelege und erlauben keine Konsolidierung.
Quelle: SAP Learning S4TM2 U8 L1

## Karte
Frage: Wo definiert man TU-Typen und was ist die wichtigste Einstellung?
Antwort: TM > Planning > Transportation Unit > Define Transportation Unit; die TU-Kategorie (Trailer, Railcar, Container, Package).
Quelle: SAP Learning S4TM2 U8 L1

## Karte
Frage: Wo stehen TU-Typen in der Tabelle und mit welcher Kategorie?
Antwort: In /SCMTMS/C_TORTY mit Kategorie TU; Feld TU_CAT u. a. T Anhängereinheit, R Waggoneinheit, C Containereinheit, P Verpackungseinheit.
Quelle: U20 Mandant 510 /SCMTMS/C_TORTY

## Karte
Frage: Wie hängen Service Order Type, Service Item Type und Service Type zusammen?
Antwort: Service Order Type erlaubt bestimmte Service Item Types (Kategorie Service); jeder Service Item Type erlaubt bestimmte Service Types.
Quelle: SAP Learning S4TM2 U8 L1

## Karte
Frage: Was passiert bei einem nicht erlaubten Service Type in der Service Order?
Antwort: Das System gibt eine Warnung aus; vorgeschlagen wird der Default-Service-Type des Item Types.
Quelle: SAP Learning S4TM2 U8 L1
