---
bereich: SAP TM > Technik
lektion: T037 Determinations: Zeitpunkte und Auslöser
nummer: T037
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.10; U20 Mandant 510 (/BOBF/DET_CONF, /BOBF/DET_NET, /BOBF/IF_CONF_C, /BOBF/S_FRW_CTX_DET); T036
---

# Lernziel

Nach dieser Lektion weißt du, was eine Determination auslöst (Request Nodes und Triggerbedingungen), wozu Write Nodes da sind, in welcher Reihenfolge Determinations laufen und wo der Ausführungszeitpunkt technisch steht.

# Auslöser: Request Nodes und Triggerbedingung

Beim Anlegen einer Erweiterungs-Determination fragt der Wizard nach **Request Nodes**. Das gibt es nur für die Muster After Modify und Before Save (T036). Angeboten werden alle Knoten, die per Assoziation mit dem zugeordneten Knoten verbunden sind. Je Request Node wählst du die Triggerbedingung: **Create**, **Update** oder **Delete**. Die Determination läuft, sobald eine Triggerbedingung eines ihrer Request Nodes erfüllt ist.

Beispiel des Guide: Request Node ist der neue Unterknoten mit Create und Update. Die Determination läuft also, wenn Instanzen dieses Unterknotens angelegt oder geändert werden. Wäre zusätzlich `ROOT` mit Update Request Node, liefe sie auch bei jeder Änderung am ROOT.

Für das Muster Before Retrieve wählst du statt Request Nodes den **Transient Node**, dessen Instanzen die Determination pflegt. Property-Determinations haben keine Triggerbedingung; Request Node ist der Property-Knoten (T024).

# Write Nodes

Write Nodes sind alle Knoten, deren Instanzen die Determination anlegt oder ändert. BOPF sperrt sie zum Schreiben, bevor die Determination läuft.

# Reihenfolge

- **Erweiterungs-Determinations laufen erst nach allen Standard-Determinations**, damit die Standardlogik nicht gestört wird.
- Zwischen Erweiterungs-Determinations desselben Musters (nur After Modify und Before Save) kannst du Abhängigkeiten festlegen: eine andere als **Vorgänger** oder **Nachfolger**. Der Wizard-Schritt erscheint nur, wenn es mehrere solche Determinations gibt.
- Legst du B als Vorgänger von A fest, setzt BOPF automatisch A als Nachfolger von B.
- Die Abhängigkeit allein löst nichts aus: Die Triggerbedingung muss trotzdem erfüllt sein.

Technisch stehen die Abhängigkeiten in U20 in `/BOBF/DET_NET` als Paare `DET_KEY_FROM` / `DET_KEY_TO`. Beispiel: Die TOR-Determination `ASGN_ROOT_AM` steht dort in zwei Zeilen als `DET_KEY_FROM`.

:::pitfall
Viele kleine Determinations kosten Laufzeit, weil BOPF jede einzeln verwaltet. Der Guide rät: "as much as necessary and as few as possible". Alles mit gleicher Triggerbedingung und gleichem Zeitpunkt gehört in eine Determination.
:::

# Der Zeitpunkt technisch

Der Ausführungszeitpunkt steht in `/BOBF/DET_CONF-EXEC_TIME` (Felder u. a. `DET_KEY`, `NODE_CAT_KEY`, `EXEC_TIME`). Die Werte sind Konstanten `SC_TIME_*` in `/BOBF/IF_CONF_C`:

| Konstante | Wert |
|---|---|
| `sc_time_after_modify` | `F` |
| `sc_time_before_save` | `H` |
| `sc_time_at_save` | `K` |
| `sc_time_after_loading` | `A` |
| `sc_time_before_retrieve` | `B` |
| `sc_time_after_succ_save` | `I` |
| `sc_time_after_fail_save` | `J` |
| `sc_time_cleanup` | `P` |

Weitere Werte: `G` after validation, `L` before save numbers, `M` before save check, `N` check and determine, `Q` early numbering. `C`, `D`, `E` (after create, update, delete) sind als "deprecated - not used" markiert.

Beispiele der TOR in U20:

| Determination | `EXEC_TIME` |
|---|---|
| `ASGN_ROOT_AM` | `F` |
| `DET_ROOT_BS` | `H` |
| `DET_ROOT_BPD` (Klasse `/SCMTMS/CL_D_BPD_DURING_SAVE`) | `K` |
| `DET_ROOT_AL` | `A` |
| `DET_PROP_ROOT_BR` | `B` |

Zur Laufzeit bekommt `EXECUTE` den Zeitpunkt im Kontext: `is_ctx-exectime` (Struktur `/BOBF/S_FRW_CTX_DET`, außerdem u. a. `BO_KEY`, `NODE_KEY`, `DET_KEY`).

# Quiz

:::quiz
Frage: Für welche Muster pflegt man Request Nodes mit Triggerbedingung?
- [x] After Modify und Before Save
- [ ] After Loading und Before Retrieve
- [ ] alle Muster
:::

:::quiz
Frage: Eine eigene After-Modify-Determination soll nach einer Standard-Determination laufen. Was ist zu tun?
- [ ] die Standard-Determination als Vorgänger eintragen
- [x] nichts; Erweiterungs-Determinations laufen ohnehin nach allen Standard-Determinations
- [ ] Before Save wählen
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.10, Wizard-Schritte 5-8 und Performance-Hinweis.
- U20 Mandant 510: `/BOBF/DET_CONF`, `/BOBF/DET_NET`, `/BOBF/DET_LIST`, `/BOBF/IF_CONF_C`, Struktur `/BOBF/S_FRW_CTX_DET`.
- T024 Properties, T036 Determinations: Arten.

## Karte
Frage: Was legt man mit Request Nodes einer Determination fest?
Antwort: Welche Knoten sie auslösen, je Knoten mit Triggerbedingung Create, Update oder Delete.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Für welche Muster gibt es Request Nodes, und was wählt man bei Before Retrieve?
Antwort: Nur für After Modify und Before Save; bei Before Retrieve den Transient Node.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Welche Knoten bietet der Wizard als Request Nodes an?
Antwort: Alle Knoten, die per Assoziation mit dem zugeordneten Knoten verbunden sind.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wozu dienen Write Nodes einer Determination?
Antwort: Sie nennen die Knoten, deren Instanzen die Determination anlegt oder ändert; BOPF sperrt sie vor der Ausführung zum Schreiben.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wann laufen Erweiterungs-Determinations im Verhältnis zum Standard?
Antwort: Erst nach allen Standard-Determinations.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Zwischen welchen Determinations kann man Vorgänger und Nachfolger festlegen?
Antwort: Zwischen Erweiterungs-Determinations desselben Musters, nur After Modify oder Before Save.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Reicht eine Vorgänger-Beziehung, damit eine Determination läuft?
Antwort: Nein. Ihre Triggerbedingung muss trotzdem erfüllt sein.
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wie bündelt man Erweiterungslogik in Determinations?
Antwort: Alles mit gleicher Triggerbedingung und gleichem Zeitpunkt in eine Determination; "as much as necessary and as few as possible".
Quelle: Enhancement Guide 3.3.10

## Karte
Frage: Wo steht in U20 der Ausführungszeitpunkt einer Determination, und wo die Abhängigkeiten?
Antwort: Zeitpunkt in `/BOBF/DET_CONF-EXEC_TIME`; Abhängigkeiten in `/BOBF/DET_NET` (`DET_KEY_FROM`, `DET_KEY_TO`).
Quelle: U20 Mandant 510

## Karte
Frage: Welche Werte haben `sc_time_after_modify`, `sc_time_before_save` und `sc_time_at_save`?
Antwort: `F`, `H` und `K`.
Quelle: U20 Mandant 510, `/BOBF/IF_CONF_C`

## Karte
Frage: Welche `SC_TIME_*`-Werte sind in U20 als "deprecated - not used" markiert?
Antwort: `C` after create, `D` after update, `E` after delete.
Quelle: U20 Mandant 510, `/BOBF/IF_CONF_C`

## Karte
Frage: Woran erkennt der Code in `EXECUTE`, zu welchem Zeitpunkt er gerade läuft?
Antwort: An `is_ctx-exectime` (Struktur `/BOBF/S_FRW_CTX_DET`).
Quelle: U20 Mandant 510, `/BOBF/S_FRW_CTX_DET`

## Karte
Frage: Welchen `EXEC_TIME` haben die TOR-Determinations `ASGN_ROOT_AM`, `DET_ROOT_BS` und `DET_ROOT_AL`?
Antwort: `F` (After Modify), `H` (Before Save), `A` (After Loading).
Quelle: U20 Mandant 510, `/BOBF/DET_LIST`, `/BOBF/DET_CONF`
