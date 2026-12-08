---
bereich: SAP TM > Technik
lektion: T011 Stopps und Abschnitte eines TOR: Knoten STOP und STOP_SUCCESSOR
nummer: T011
stufe: 1
quellen: U20 Mandant 510 (Tabellen /SCMTMS/D_TORSTP, /SCMTMS/D_TORSTS, /BOBF/OBM_NODE, /BOBF/OBM_ASSOC, /SCMTMS/IF_TOR_C, Festwerte der Stopp-Domänen)
---

# Lernziel

Nach dieser Lektion kannst du die Stopps eines TOR-Belegs in `/SCMTMS/D_TORSTP` lesen, die Abschnitte zwischen den Stopps in `/SCMTMS/D_TORSTS` finden und die Reihenfolge der Stopps richtig bestimmen.

# Kurz zum Prozess

Ein Frachtauftrag (Freight Order) oder eine Frachteinheit (Freight Unit) fährt von Ort zu Ort. Jeder Halt ist ein **Stopp** (Stop). Die Strecke von einem Stopp zum nächsten ist ein **Abschnitt** (Stage). Fachlich kommt das ab P031.

# Zwei Knoten

| Knoten | Tabelle | Inhalt | hängt unter |
|---|---|---|---|
| `STOP` | `/SCMTMS/D_TORSTP` | ein Stopp: Ort, Termine, Rolle | `ROOT` |
| `STOP_SUCCESSOR` | `/SCMTMS/D_TORSTS` | ein Abschnitt: vom Stopp zum Nachfolger-Stopp | `STOP` |

:::important
Der Knoten heißt in U20 **`STOP_SUCCESSOR`**, nicht `STOP_SUCC`. `STOP_SUCC` ist der Name einer **Assoziation** am `ROOT`, die direkt zu allen Abschnitten führt. Auch die Kindknoten heißen `STOP_SUCC_...`, z. B. `STOP_SUCC_BLOCK`.
:::

```diagram
ROOT : /SCMTMS/D_TORROT
> Komposition STOP
STOP : /SCMTMS/D_TORSTP
> Komposition STOP_SUCCESSOR
STOP_SUCCESSOR : /SCMTMS/D_TORSTS
```

Beide Knoten haben die Kardinalität 1:0...n. `STOP` ist **sperrbar**, `STOP_SUCCESSOR` nicht.

# Wichtige Felder von STOP

| Feld | Bedeutung (Text in U20) |
|---|---|
| `STOP_ID` | Stopp (Nummer) |
| `STOP_CAT` | Stopp-Typ |
| `LOG_LOCID` | Lokation |
| `STOP_SEQ_POS` | Stopp-Position in der Stopp-Folge |
| `STOP_ROLE` | Rolle des Stopps |
| `STOP_ORIGIN` | Stopp-Herkunft |
| `REQ_START`, `REQ_END` | Wunschstart- und Wunschendtermin |
| `ACC_START`, `ACC_END` | annehmbarer Start- und Endtermin |
| `PLAN_TRANS_TIME` | Transportplanungsdatum |
| `ASSGN_STOP_KEY` | Schlüssel eines zugeordneten Stopps |

Festwerte in U20:

| Feld | Wert | Text |
|---|---|---|
| `STOP_CAT` | `O` | Stopp mit Änderung der Hauptressource - Ausgang |
| `STOP_CAT` | `I` | Stopp mit Änderung der Hauptressource - Eingang |
| `STOP_CAT` | `S` | Stopp ohne Änderung der Hauptressource |
| `STOP_SEQ_POS` | `F` | Quell-Stopp |
| `STOP_SEQ_POS` | `I` | Zwischenstopp |
| `STOP_SEQ_POS` | `L` | Ziel-Stopp |
| `STOP_ROLE` | `FP` | Frachteinheit: Abhol-Stopp |
| `STOP_ROLE` | `FD` | Frachteinheit: Liefer-Stopp |

# Wichtige Felder von STOP_SUCCESSOR

| Feld | Bedeutung (Text in U20) |
|---|---|
| `PARENT_KEY` | der Stopp, an dem der Abschnitt **beginnt** |
| `SUCC_STOP_KEY` | der Stopp, an dem der Abschnitt **endet** |
| `ROOT_KEY` | der Beleg (`ROOT`) |
| `SUCCESSOR_ID` | Nachfolger |
| `STOP_SUCC_CAT` | Nachfolgertyp: `L` Logistischer Nachfolger, `I` Intralokations-Nachfolger |
| `STAGE_TYPE`, `STAGE_CAT` | Abschnittsart, Abschnittstyp |
| `MOT` | Verkehrszweig |
| `DISTANCE_KM`, `DURATION_NET` | Entfernung und Dauer |

# Beispiele in U20

**Frachteinheit `4100011722`**:

| `STOP_ID` | `STOP_SEQ_POS` | `STOP_ROLE` | `LOG_LOCID` |
|---|---|---|---|
| `10` | `L` Ziel | `FD` Liefer-Stopp | `907` |
| `20` | `F` Quelle | `FP` Abhol-Stopp | `SP_HBAB` |

Der Abschnitt hängt am Stopp `20` (`PARENT_KEY`) und zeigt mit `SUCC_STOP_KEY` auf Stopp `10`. `DISTANCE_KM` = `33.905981`, `MOT` = `01`.

```diagram
Stopp 20 : SP_HBAB, Quelle (F)
> STOP_SUCCESSOR: PARENT_KEY -> SUCC_STOP_KEY
Stopp 10 : 907, Ziel (L)
```

:::pitfall
Die `STOP_ID` sagt **nichts** über die Reihenfolge. Bei der Frachteinheit `4100011722` ist Stopp `10` das Ziel und Stopp `20` die Quelle. Die Reihenfolge steht in `STOP_SEQ_POS` und in den Abschnitten (`STOP_SUCCESSOR`).
:::

Die Stopps der Frachteinheit haben ein `ASSGN_STOP_KEY`. Es zeigt in U20 auf die Stopps `10` und `110` des Frachtauftrags `6100002746`.

**Frachtauftrag `6100001693`**: zwei Stopps ohne Lokation (`LOG_LOCID` leer): `10` mit `O`/`F`, `20` mit `I`/`L`. Ein Abschnitt von `10` nach `20`.

# Assoziationen rund um die Stopps

| Assoziation | von | nach |
|---|---|---|
| `STOP` | `ROOT` | alle Stopps |
| `STOP_SUCC` | `ROOT` | alle Abschnitte |
| `STOP_FIRST`, `STOP_LAST` | `ROOT` | erster bzw. letzter Stopp (1:1) |
| `STOP_SUCCESSOR` | `STOP` | Abschnitte ab diesem Stopp |
| `NEXT_STOP` | `STOP_SUCCESSOR` | Ziel-Stopp des Abschnitts |
| `ITEM_TR_LOADED_AT_STOP` | `STOP` | Positionen, die hier geladen werden (laut Name) |
| `ITEM_TR_UNLOADED_AT_STOP` | `STOP` | Positionen, die hier entladen werden (laut Name) |

Die Konstanten stehen in `/SCMTMS/IF_TOR_C`, z. B. `SC_ASSOCIATION-ROOT-STOP_FIRST` oder `SC_ASSOCIATION-STOP-STOP_SUCCESSOR`.

# Im System

In U20 (Mandant 510):

- `SE16`: `/SCMTMS/D_TORROT` mit `TOR_ID` = `4100011722` - `DB_KEY` notieren.
- `SE16`: `/SCMTMS/D_TORSTP` mit `PARENT_KEY` = diesem `DB_KEY` - zwei Stopps; `STOP_ID` und `STOP_SEQ_POS` vergleichen.
- `SE16`: `/SCMTMS/D_TORSTS` mit `ROOT_KEY` = demselben `DB_KEY` - ein Abschnitt; `PARENT_KEY` und `SUCC_STOP_KEY` den Stopps zuordnen.
- `BOBX`: `/SCMTMS/TOR` - unter `STOP` den Knoten `STOP_SUCCESSOR` suchen.

# Quiz

:::quiz
Frage: In welcher Tabelle liegen die **Abschnitte** eines TOR-Belegs?
- [ ] `/SCMTMS/D_TORSTP`
- [x] `/SCMTMS/D_TORSTS`
- [ ] `/SCMTMS/D_TORITE`
:::

:::quiz
Frage: Unter welchem Knoten hängt `STOP_SUCCESSOR`?
- [ ] `ROOT`
- [x] `STOP`
- [ ] `ITEM_TR`
Erklärung: Die Komposition `STOP_SUCCESSOR` geht vom Knoten `STOP` aus. Der `PARENT_KEY` eines Abschnitts ist darum ein Stopp.
:::

:::quiz
Frage: Woran erkennt man den **ersten** Stopp eines TOR sicher?
- [ ] an der kleinsten `STOP_ID`
- [x] an `STOP_SEQ_POS` = `F`
- [ ] an `STOP_CAT` = `I`
:::

# Quellen

- U20 Mandant 510, gesehen am 03.12.2026: `/BOBF/OBM_NODE` (Knoten `STOP`, `STOP_SUCCESSOR`: Tabellen, sperrbar), `/BOBF/OBM_ASSOC` (Kompositionen, Assoziationen, Kardinalitäten), `DD03L`/`DD04T` zu `/SCMTMS/D_TORSTP` und `/SCMTMS/D_TORSTS`, Festwerte (`DD07T`) zu `/SCMTMS/STOP_CATEGORY`, `/SCMTMS/STOP_SEQ_POS`, `/SCMTMS/TOR_STOP_ROLE`, `/SCMTMS/TOR_STOP_SUCC_CAT`, Interface `/SCMTMS/IF_TOR_C`, Frachteinheit `4100011722`, Frachtaufträge `6100001693` und `6100002746`.

## Karte
Frage: In welchen Tabellen liegen die Knoten `STOP` und `STOP_SUCCESSOR` von `/SCMTMS/TOR`?
Antwort:
- `STOP`: `/SCMTMS/D_TORSTP`
- `STOP_SUCCESSOR`: `/SCMTMS/D_TORSTS`
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE`

## Karte
Frage: Unter welchem Knoten hängen `STOP` und `STOP_SUCCESSOR` im BO `/SCMTMS/TOR`?
Antwort: `STOP` hängt unter `ROOT`, `STOP_SUCCESSOR` hängt unter `STOP`.
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_ASSOC` (Kompositionen)

## Karte
Frage: Was ist `STOP_SUCC` im BO `/SCMTMS/TOR`?
Antwort: Eine Assoziation am `ROOT`, die zu allen Abschnitten (Knoten `STOP_SUCCESSOR`) führt. Einen Knoten mit dem Namen `STOP_SUCC` gibt es nicht.
Quelle: U20 Mandant 510, `/BOBF/OBM_ASSOC`, `/SCMTMS/IF_TOR_C`

## Karte
Frage: Welche zwei Felder in `/SCMTMS/D_TORSTS` geben Start- und Ziel-Stopp eines Abschnitts an?
Antwort:
- `PARENT_KEY`: Stopp, an dem der Abschnitt beginnt
- `SUCC_STOP_KEY`: Stopp, an dem der Abschnitt endet
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORSTS`

## Karte
Frage: Was bedeuten die Werte von `STOP_SEQ_POS` (`F`, `I`, `L`)?
Antwort:
- `F`: Quell-Stopp
- `I`: Zwischenstopp
- `L`: Ziel-Stopp
Quelle: U20 Mandant 510, Festwerte zu `/SCMTMS/STOP_SEQ_POS`

## Karte
Frage: Was bedeuten die Stopp-Typen (`STOP_CAT`) `O`, `I` und `S`?
Antwort:
- `O`: Stopp mit Änderung der Hauptressource - Ausgang
- `I`: Stopp mit Änderung der Hauptressource - Eingang
- `S`: Stopp ohne Änderung der Hauptressource
Quelle: U20 Mandant 510, Festwerte zu `/SCMTMS/STOP_CATEGORY`

## Karte
Frage: Was bedeuten die Stopp-Rollen `FP` und `FD`?
Antwort:
- `FP`: Frachteinheit: Abhol-Stopp
- `FD`: Frachteinheit: Liefer-Stopp
Quelle: U20 Mandant 510, Festwerte zu `/SCMTMS/TOR_STOP_ROLE`

## Karte
Frage: Warum darf man die Reihenfolge der Stopps nicht aus `STOP_ID` ablesen?
Antwort: Die Nummer folgt nicht der Fahrt. Bei der Frachteinheit `4100011722` ist Stopp `10` das Ziel und Stopp `20` die Quelle. Maßgeblich sind `STOP_SEQ_POS` und die Abschnitte.
Quelle: U20 Mandant 510, Tabellen `/SCMTMS/D_TORSTP`, `/SCMTMS/D_TORSTS`

## Karte
Frage: Welche Stopps hat in U20 die Frachteinheit `4100011722`?
Antwort:
- Stopp `20`: `SP_HBAB`, Quelle (`F`), Rolle `FP`
- Stopp `10`: `907`, Ziel (`L`), Rolle `FD`
Quelle: U20 Mandant 510, Tabelle `/SCMTMS/D_TORSTP`

## Karte
Frage: Welcher der Knoten `STOP` und `STOP_SUCCESSOR` ist sperrbar?
Antwort: Nur `STOP`. `STOP_SUCCESSOR` ist nicht sperrbar.
Quelle: U20 Mandant 510, Tabelle `/BOBF/OBM_NODE` (Feld `LOCKABLE`)

## Karte
Frage: Mit welchen Assoziationen kommt man vom `ROOT` eines TOR direkt zum ersten und zum letzten Stopp?
Antwort: `STOP_FIRST` und `STOP_LAST` (je 1:1).
Quelle: U20 Mandant 510, `/BOBF/OBM_ASSOC`, `/SCMTMS/IF_TOR_C`

## Karte
Frage: Mit welchen Assoziationen kommt man von einem Stopp zu den Positionen, die dort geladen oder entladen werden?
Antwort: `ITEM_TR_LOADED_AT_STOP` und `ITEM_TR_UNLOADED_AT_STOP`.
Quelle: U20 Mandant 510, `/BOBF/OBM_ASSOC`, `/SCMTMS/IF_TOR_C`

## Karte
Frage: Was bedeutet `STOP_SUCC_CAT` = `L` in `/SCMTMS/D_TORSTS`?
Antwort: Logistischer Nachfolger. (`I` = Intralokations-Nachfolger, Verbindung von Eingangs- und Ausgangsstopp an einer Lokation.)
Quelle: U20 Mandant 510, Festwerte zu `/SCMTMS/TOR_STOP_SUCC_CAT`
