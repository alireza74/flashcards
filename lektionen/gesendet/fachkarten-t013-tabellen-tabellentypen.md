---
bereich: SAP TM > Technik
lektion: T013 Vom Knoten zur Tabelle: Strukturen, Tabellentypen, /SCMTMS/D_TOR*
nummer: T013
stufe: 1
quellen: U20 Mandant 510 (/BOBF/OBM_NODE, DD03L, DD40L, Tabellentyp /SCMTMS/T_TOR_STOP_K, Tabellen /SCMTMS/D_TORSTP, /SCMTMS/D_TORSTS, /SCMTMS/D_TORPTY, /SCMTMS/D_TORBLK, /SCMTMS/D_TORLCA)
---

# Lernziel

Nach dieser Lektion kannst du zu jedem TOR-Knoten die Datenstruktur, die kombinierte Struktur, den Tabellentyp und die Datenbanktabelle finden. Du weißt, wie sich Struktur und Tabelle unterscheiden.

# Fünf Einträge je Knoten

In T006 hast du das Datenmodell eines Knotens in `BOBX` gesehen. Dieselben Einträge stehen in der Tabelle `/BOBF/OBM_NODE`:

| Feld in `/BOBF/OBM_NODE` | Bedeutung | Beispiel `STOP` |
|---|---|---|
| `DATA_DATA_TYPE` | Datenstruktur (fachliche Felder) | `/SCMTMS/S_TOR_STOP` |
| `DATA_TYPE` | kombinierte Struktur | `/SCMTMS/S_TOR_STOP_K` |
| `DATA_TABLE_TYPE` | Tabellentyp | `/SCMTMS/T_TOR_STOP_K` |
| `DATABASE_TABLE` | Datenbanktabelle | `/SCMTMS/D_TORSTP` |
| `EXT_INCL_NAME` | Erweiterungs-Include | `/SCMTMS/INCL_EEW_TOR_STOP` |

Das Namensmuster ist bei TOR meist gleich (mit einem Kurznamen des Knotens, z. B. `STOP_SUCC` für `STOP_SUCCESSOR`):

```diagram
/SCMTMS/S_TOR_<Kurzname> : Datenstruktur
> plus KEY, PARENT_KEY, ROOT_KEY
/SCMTMS/S_TOR_<Kurzname>_K : kombinierte Struktur
> als Tabelle
/SCMTMS/T_TOR_<Kurzname>_K : Tabellentyp
```

Die Tabelle heißt dagegen kurz: `/SCMTMS/D_TOR` plus meist drei Buchstaben, z. B. `/SCMTMS/D_TORSTP` (Stopp), `/SCMTMS/D_TORSTS` (Stopp-Nachfolger), `/SCMTMS/D_TORITE` (Position).

# Kombinierte Struktur und Tabellentyp

Die kombinierte Struktur `/SCMTMS/S_TOR_STOP_K` beginnt in U20 mit dem Include `/BOBF/S_FRW_KEY_INCL`. Darin stehen `KEY`, `PARENT_KEY` und `ROOT_KEY`. Danach folgt die Datenstruktur `/SCMTMS/S_TOR_STOP`.

Der Tabellentyp `/SCMTMS/T_TOR_STOP_K` hat als Zeilentyp `/SCMTMS/S_TOR_STOP_K`. Er ist eine **sortierte** Tabelle mit **nicht eindeutigem** Schlüssel.

# Die Datenbanktabelle

Die Tabelle sieht am Anfang anders aus als die kombinierte Struktur:

| | kombinierte Struktur `/SCMTMS/S_TOR_STOP_K` | Tabelle `/SCMTMS/D_TORSTP` |
|---|---|---|
| Mandant | - | `MANDT` |
| eigener Schlüssel | `KEY` | `DB_KEY` |
| Elternknoten | `PARENT_KEY` | `PARENT_KEY` |
| ROOT-Instanz | `ROOT_KEY` | fehlt |
| fachliche Felder | Include `/SCMTMS/S_TOR_STOP` | Include `/SCMTMS/S_TOR_STOP` |

:::pitfall
In der Tabelle heißt der Schlüssel `DB_KEY`, in der Struktur `KEY`. Und nicht jede Tabelle hat `ROOT_KEY`: `/SCMTMS/D_TORSTP` (Kind von `ROOT`) hat es nicht, `/SCMTMS/D_TORSTS` (Kind von `STOP`) hat es. Bei Kindern des `ROOT` ist `PARENT_KEY` schon der Beleg.
:::

Primärschlüssel der Tabelle sind nur `MANDT` und `DB_KEY`. `PARENT_KEY` und `ROOT_KEY` sind normale Felder.

# Erweiterungen in der Tabelle

In `/SCMTMS/D_TORSTP` stecken in U20:

- das Erweiterungs-Include `/SCMTMS/INCL_EEW_TOR_STOP` (Feld `EEW_TOR_STOP`, Typ `DUMMY`),
- Append-Strukturen, z. B. `YTM_S_TOR_STOP_EXT` (Y-Namensraum) mit Feldern wie `YY_STOP_TYPE`.

# Mehrere Knoten, eine Tabelle

Einige Knoten teilen sich eine Tabelle. Dann hat die Tabelle ein zusätzliches Schlüsselfeld **`NODE_KEY`**: Es enthält den Knotenschlüssel, zu dem die Zeile gehört.

| Tabelle | Knoten |
|---|---|
| `/SCMTMS/D_TORPTY` | `PARTY`, `ITEMPARTY` |
| `/SCMTMS/D_TORBLK` | `BLOCK`, `STOP_BLOCK`, `STOP_SUCC_BLOCK` |
| `/SCMTMS/D_TORLCA` | `LCADDRESS`, `PARTYLCADDRESS` |

Beispiel: Zeilen mit `NODE_KEY` = `80E0ED0A0DD11DEEA0D448872F169C9B` gehören zum Knoten `PARTY`. Genau dieser Wert steht in `/SCMTMS/IF_TOR_C` unter `SC_NODE-PARTY`.

:::important
Wer `/SCMTMS/D_TORPTY` direkt liest, muss nach `NODE_KEY` filtern. Sonst mischt er Kopf- und Positionspartner.
:::

# Beispiel in U20

Frachtauftrag `6100001693`, Weg vom Kopf zum Abschnitt:

```diagram
/SCMTMS/D_TORROT : DB_KEY ...243439DF
> PARENT_KEY
/SCMTMS/D_TORSTP : Stopp 10, DB_KEY ...243479DF
> PARENT_KEY
/SCMTMS/D_TORSTS : Abschnitt, ROOT_KEY ...243439DF
```

# Im System

In U20 (Mandant 510):

- `SE16`: `/BOBF/OBM_NODE` mit `DATABASE_TABLE` = `/SCMTMS/D_TORSTP` - die anderen Einträge des Knotens ablesen.
- `SE11`: Tabelle `/SCMTMS/D_TORSTP` und Struktur `/SCMTMS/S_TOR_STOP_K` nebeneinander öffnen und die ersten Felder vergleichen.
- `SE11`: Tabellentyp `/SCMTMS/T_TOR_STOP_K` - Zeilentyp und Zugriffsart.
- `SE11`: Tabelle `/SCMTMS/D_TORPTY` - Schlüsselfelder `MANDT`, `NODE_KEY`, `DB_KEY`.

# Quiz

:::quiz
Frage: Welches Feld in `/BOBF/OBM_NODE` enthält die **kombinierte Struktur** eines Knotens?
- [ ] `DATA_DATA_TYPE`
- [x] `DATA_TYPE`
- [ ] `DATA_TABLE_TYPE`
:::

:::quiz
Frage: Wie heißt in `/SCMTMS/D_TORSTP` das Feld, das in der kombinierten Struktur `KEY` heißt?
- [ ] `NODE_KEY`
- [ ] `ROOT_KEY`
- [x] `DB_KEY`
:::

:::quiz
Frage: Wozu dient das Feld `NODE_KEY` in `/SCMTMS/D_TORPTY`?
- [x] Es sagt, zu welchem Knoten (`PARTY` oder `ITEMPARTY`) eine Zeile gehört.
- [ ] Es verweist auf den `ROOT`.
- [ ] Es ist die Partnernummer.
:::

# Quellen

- U20 Mandant 510, gesehen am 03.12.2026: `/BOBF/OBM_NODE` (Felder `DATA_TYPE`, `DATA_DATA_TYPE`, `DATA_TABLE_TYPE`, `DATABASE_TABLE`, `EXT_INCL_NAME` aller TOR-Knoten), `DD03L` zu `/SCMTMS/D_TORSTP`, `/SCMTMS/D_TORSTS`, `/SCMTMS/S_TOR_STOP_K`, `/SCMTMS/D_TORPTY`, `/SCMTMS/D_TORBLK`, `/SCMTMS/D_TORLCA`, `DD40L` und Tabellentyp `/SCMTMS/T_TOR_STOP_K`, Daten in `/SCMTMS/D_TORPTY`, `/SCMTMS/IF_TOR_C`, Frachtauftrag `6100001693`.

## Karte
Frage: Welche fünf Einträge beschreiben in `/BOBF/OBM_NODE` das Datenmodell eines Knotens?
Antwort:
- `DATA_DATA_TYPE`: Datenstruktur
- `DATA_TYPE`: kombinierte Struktur
- `DATA_TABLE_TYPE`: Tabellentyp
- `DATABASE_TABLE`: Datenbanktabelle
- `EXT_INCL_NAME`: Erweiterungs-Include
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`

## Karte
Frage: Wie heißen Datenstruktur, kombinierte Struktur, Tabellentyp und Tabelle des TOR-Knotens `STOP`?
Antwort:
- `/SCMTMS/S_TOR_STOP`
- `/SCMTMS/S_TOR_STOP_K`
- `/SCMTMS/T_TOR_STOP_K`
- `/SCMTMS/D_TORSTP`
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`

## Karte
Frage: Welches Include liefert in `/SCMTMS/S_TOR_STOP_K` die Felder `KEY`, `PARENT_KEY` und `ROOT_KEY`?
Antwort: `/BOBF/S_FRW_KEY_INCL`
Quelle: U20 Mandant 510, `DD03L` zu `/SCMTMS/S_TOR_STOP_K`

## Karte
Frage: Welchen Zeilentyp und welche Zugriffsart hat der Tabellentyp `/SCMTMS/T_TOR_STOP_K`?
Antwort: Zeilentyp `/SCMTMS/S_TOR_STOP_K`; sortierte Tabelle mit nicht eindeutigem Schlüssel.
Quelle: U20 Mandant 510, Tabellentyp `/SCMTMS/T_TOR_STOP_K`

## Karte
Frage: Wie heißt der eigene Schlüssel einer Instanz in der Datenbanktabelle und wie in der kombinierten Struktur?
Antwort: Tabelle: `DB_KEY`; kombinierte Struktur: `KEY`.
Quelle: U20 Mandant 510, `DD03L` zu `/SCMTMS/D_TORSTP` und `/SCMTMS/S_TOR_STOP_K`

## Karte
Frage: Welche der Tabellen `/SCMTMS/D_TORSTP` und `/SCMTMS/D_TORSTS` hat ein Feld `ROOT_KEY`?
Antwort: Nur `/SCMTMS/D_TORSTS` (Knoten `STOP_SUCCESSOR`, Kind von `STOP`). In `/SCMTMS/D_TORSTP` (Kind von `ROOT`) zeigt schon `PARENT_KEY` auf den Beleg.
Quelle: U20 Mandant 510, `DD03L`, `/BOBF/OBM_ASSOC`

## Karte
Frage: Welche Felder bilden den Primärschlüssel von `/SCMTMS/D_TORSTP`?
Antwort: `MANDT` und `DB_KEY`.
Quelle: U20 Mandant 510, `DD03L` (Feld `KEYFLAG`)

## Karte
Frage: Was bedeutet das Schlüsselfeld `NODE_KEY` in Tabellen wie `/SCMTMS/D_TORPTY`?
Antwort: Mehrere Knoten teilen sich die Tabelle; `NODE_KEY` enthält den Knotenschlüssel, zu dem die Zeile gehört (z. B. `PARTY` oder `ITEMPARTY`).
Quelle: U20 Mandant 510, `DD03L`, Daten in `/SCMTMS/D_TORPTY`, `/SCMTMS/IF_TOR_C`

## Karte
Frage: Welche TOR-Knoten teilen sich die Tabellen `/SCMTMS/D_TORPTY` und `/SCMTMS/D_TORBLK`?
Antwort:
- `/SCMTMS/D_TORPTY`: `PARTY`, `ITEMPARTY`
- `/SCMTMS/D_TORBLK`: `BLOCK`, `STOP_BLOCK`, `STOP_SUCC_BLOCK`
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`

## Karte
Frage: Welche Erweiterungen enthält die Tabelle `/SCMTMS/D_TORSTP` in U20?
Antwort: Das Erweiterungs-Include `/SCMTMS/INCL_EEW_TOR_STOP` und Append-Strukturen, z. B. `YTM_S_TOR_STOP_EXT` mit Feldern wie `YY_STOP_TYPE`.
Quelle: U20 Mandant 510, `DD03L` zu `/SCMTMS/D_TORSTP`

## Karte
Frage: Nach welchem Muster heißen beim BO `/SCMTMS/TOR` kombinierte Struktur und Tabellentyp eines Knotens?
Antwort: meist `/SCMTMS/S_TOR_<Kurzname>_K` und `/SCMTMS/T_TOR_<Kurzname>_K`, z. B. `/SCMTMS/S_TOR_ROOT_K` und `/SCMTMS/T_TOR_ROOT_K`.
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`
