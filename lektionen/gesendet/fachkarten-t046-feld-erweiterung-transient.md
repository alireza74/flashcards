---
bereich: SAP TM > Technik
lektion: T046 Feld-Erweiterung: transient
nummer: T046
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.1, 3.3.4, 3.3.10; U20 Mandant 510 (/BOBF/OBM_NODE, DD02L, DD03L zu /SCMTMS/INCL_EEW_TRQ_ROOT_TR); T045
---

# Lernziel

Nach dieser Lektion weißt du, was ein transientes Zusatzfeld ist, wo man es anlegt, wo es danach steht und wie es zur Laufzeit einen Wert bekommt.

# Transient heißt: nur zur Laufzeit

Ein BOPF-Knoten hat neben der persistenten Struktur eine **transiente Struktur**. Ihre Attribute werden **nicht gespeichert**, sondern nur zur Laufzeit gefüllt und benutzt.

Für Zusatzfelder gilt dasselbe Prinzip wie in T045: Felder, die gespeichert werden sollen, kommen per Append an den **persistenten** Extension Include. Felder, die nur zur Laufzeit gebraucht werden, an den **transienten** Extension Include.

# Anlegen

Die vier Schritte aus T045 bleiben gleich. Nur Schritt 2 unterscheidet sich:

1. `/BOBF/CUST_UI`, Enhancement Object des BO wählen.
2. Knoten doppelklicken, dann Doppelklick auf den **Transient Extension Include**.
3. Über **Append Structure...** ein Append anlegen.
4. Felder eintragen, sichern, aktivieren.

Danach sind die Felder Teil der Knotenstrukturen und Tabellentypen, aber **nicht** der Datenbanktabelle. Wie persistente Felder sind sie in weiteren Erweiterungen nutzbar: Logik, UI, Services.

# In U20 nachsehen

Die TOR-Root hat keinen transienten Extension Include (T045). In `/BOBF/OBM_NODE` hat unter den `/SCMTMS/`-BOs nur ein Knoten einen: die **Root des Transportbedarfs** `/SCMTMS/TRQ`.

| Rolle | Objekt |
|---|---|
| Persistenter Extension Include | `/SCMTMS/INCL_EEW_TRQ_ROOT` |
| Transienter Extension Include | `/SCMTMS/INCL_EEW_TRQ_ROOT_TR` |
| Persistent Structure | `/SCMTMS/S_TRQ_ROOT` |
| Transient Structure | `/SCMTMS/S_TRQ_ROOT_TR` |
| Combined Structure | `/SCMTMS/S_TRQ_ROOT_K` |
| Datenbanktabelle | `/SCMTMS/D_TRQROT` |

Laut `DD03L` steckt `/SCMTMS/INCL_EEW_TRQ_ROOT_TR` in der transienten Struktur und der Combined Structure, aber **nicht** in `/SCMTMS/D_TRQROT`. Genau das meint "nicht persistiert". Ein Append daran gibt es in U20 noch nicht (`DD02L` leer).

# Wie bekommt das Feld einen Wert?

Ein transientes Feld wird nicht geladen, sondern **abgeleitet**. Dafür hat der Guide ein Determination-Muster: **Fill transient attributes of persistent nodes (After Loading)**. Es läuft

- automatisch, **bevor** der Consumer zum ersten Mal auf ein transientes Attribut des Knotens zugreift (erste Ableitung), und
- **nach jeder Änderung** einer Knoteninstanz (Neuberechnung, falls sich das Quellattribut geändert hat).

Beispiel im Guide: Das Volumen einer Freight-Order-Position ergibt sich aus Länge, Breite, Höhe und Menge. Es ist ein transientes Attribut des Item-Knotens und wird per Determination beim Laden berechnet.

:::pitfall
Das Append legt nur das Feld in der Struktur an. Den Wert liefert laut Guide eine Determination; sie ist ein eigener Erweiterungsschritt.
:::

:::pitfall
Nicht jeder Knoten hat einen transienten Extension Include. Vorher in `/BOBF/OBM_NODE` (`EXT_INCL_NAME_T`) nachsehen; bei der TOR-Root ist das Feld leer.
:::

# Quiz

:::quiz
Frage: In welchen Objekten steht der transiente Include der TRQ-Root in U20?
- [x] `/SCMTMS/S_TRQ_ROOT_TR` und `/SCMTMS/S_TRQ_ROOT_K`
- [ ] `/SCMTMS/S_TRQ_ROOT_TR` und `/SCMTMS/D_TRQROT`
- [ ] Nur in `/SCMTMS/D_TRQROT`
:::

:::quiz
Frage: Wann läuft eine Determination vom Typ "After Loading" für transiente Attribute?
- [ ] Nur beim Sichern
- [x] Vor dem ersten Zugriff auf das transiente Attribut und nach jeder Änderung der Knoteninstanz
- [ ] Nur beim Anlegen der Instanz
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.1 "Overview", 3.3.4 "Creating Field Extensions", 3.3.10 "Creating Determinations".
- U20 Mandant 510: `/BOBF/OBM_NODE` (`EXT_INCL_NAME_T`, `/SCMTMS/TRQ` `ROOT`), `DD03L` und `DD02L` zu `/SCMTMS/INCL_EEW_TRQ_ROOT_TR`.
- T045 Feld-Erweiterung persistent.

## Karte
Frage: Was unterscheidet ein transientes von einem persistenten Erweiterungsfeld?
Antwort: Es wird nicht auf der Datenbank gespeichert, sondern nur zur Laufzeit gefüllt und benutzt.
Quelle: Enhancement Guide 3.3.1

## Karte
Frage: An welchen Include hängt man ein reines Laufzeitfeld?
Antwort: Per Append an den transienten Extension Include des Knotens.
Quelle: Enhancement Guide 3.3.1, 3.3.4

## Karte
Frage: Welcher Schritt unterscheidet das Anlegen eines transienten Feldes vom persistenten?
Antwort: Schritt 2: Doppelklick auf den Transient Extension Include statt auf den persistenten.
Quelle: Enhancement Guide 3.3.4

## Karte
Frage: Wo steht ein transientes Erweiterungsfeld nach der Aktivierung, wo nicht?
Antwort: In den Knotenstrukturen und Tabellentypen, nicht in der Datenbanktabelle.
Quelle: Enhancement Guide 3.3.4

## Karte
Frage: Welcher `/SCMTMS/`-Knoten hat in U20 einen transienten Extension Include?
Antwort: Die Root des Transportbedarfs `/SCMTMS/TRQ`, Include `/SCMTMS/INCL_EEW_TRQ_ROOT_TR`.
Quelle: U20 Mandant 510 (/BOBF/OBM_NODE)

## Karte
Frage: In welchem Feld von `/BOBF/OBM_NODE` steht der transiente Extension Include?
Antwort: `EXT_INCL_NAME_T` (persistent: `EXT_INCL_NAME`).
Quelle: U20 Mandant 510 (/BOBF/OBM_NODE)

## Karte
Frage: Wie heißen transiente Struktur und Combined Structure der TRQ-Root?
Antwort: `/SCMTMS/S_TRQ_ROOT_TR` und `/SCMTMS/S_TRQ_ROOT_K`.
Quelle: U20 Mandant 510 (/BOBF/OBM_NODE)

## Karte
Frage: Woran sieht man in U20, dass `/SCMTMS/INCL_EEW_TRQ_ROOT_TR` nicht persistiert wird?
Antwort: Laut `DD03L` steckt er in `/SCMTMS/S_TRQ_ROOT_TR` und `/SCMTMS/S_TRQ_ROOT_K`, nicht in der Tabelle `/SCMTMS/D_TRQROT`.
Quelle: U20 Mandant 510 (DD03L)

## Karte
Frage: Mit welchem Determination-Muster füllt man transiente Attribute persistenter Knoten?
Antwort: Fill transient attributes of persistent nodes (After Loading).
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wann läuft die After-Loading-Determination für transiente Attribute?
Antwort: Vor dem ersten Zugriff des Consumers auf ein transientes Attribut und nach jeder Änderung einer Knoteninstanz.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Welches Beispiel nennt der Guide für ein transientes Attribut?
Antwort: Volumen einer Freight-Order-Position aus Länge, Breite, Höhe und Menge, per Determination beim Laden berechnet.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Hat die TOR-Root in U20 einen transienten Extension Include?
Antwort: Nein, `EXT_INCL_NAME_T` ist leer; die TRQ-Root hat einen.
Quelle: U20 Mandant 510 (/BOBF/OBM_NODE)
