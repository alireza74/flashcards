---
bereich: SAP TM > Technik
lektion: T045 Feld-Erweiterung: persistent
nummer: T045
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.4; U20 Mandant 510 (/BOBF/OBM_NODE, DD02L, DD03L zu /SCMTMS/INCL_EEW_TOR_ROOT); T043, T044
---

# Lernziel

Nach dieser Lektion kannst du ein persistentes Zusatzfeld an einem TM-Knoten anlegen und weißt, in welchen DDIC-Objekten es danach auftaucht.

# Wozu Feld-Erweiterungen

Kunden und Partner brauchen oft eigene Felder am BO: um sie zu **speichern**, auf der **UI** einzugeben und anzuzeigen oder per **Services** mit externen Systemen (z. B. ERP) auszutauschen. Grundlage für all das ist die Feld-Erweiterung am BO, angelegt mit der Enhancement Workbench.

Persistent heißt: Das Feld wird auf der Datenbank gespeichert. Transiente Felder (nur zur Laufzeit) folgen in T046.

# Vier Schritte

1. `/BOBF/CUST_UI` starten und das **Enhancement Object** des BO wählen, z. B. `ZENH_TOR` (T044).
2. **Doppelklick auf den Knoten**, z. B. `ROOT`. Rechts stehen die Extension Includes; Feld-Erweiterungen hängen **immer** an einem Extension Include. Für gespeicherte Felder: Doppelklick auf den **persistenten** Extension Include.
3. Im DDIC-Editor (wie SE11) über **Append Structure...** ein neues Append anlegen. Meist reicht **ein** Append für alle Felder; weitere Appends sind möglich, z. B. um Erweiterungen verschiedener Partner zu trennen. Beispiel im Guide: `ZENH_DEMO_TOR_ROOT`.
4. Kurzbeschreibung und Felder eintragen (Komponente, Typisierungsart, Komponententyp), **sichern und aktivieren**.

Danach sind die Felder Teil der Knotenstrukturen, der Tabellentypen und der Datenbanktabelle. Man kann sie in weiteren Erweiterungen nutzen: Logik, UI, Services.

# In U20 nachsehen

Der persistente Extension Include der TOR-Root ist `/SCMTMS/INCL_EEW_TOR_ROOT` (T043). Daran hängen in U20 schon viele Appends (`DD02L`, Tabellenart `APPEND`), z. B.:

| Append | Felder |
|---|---|
| `ZTRAIN_TOR_ROOT_APPEND` | `ZITM_COUNT` (INT8), `ZBSTNK` (Datenelement `BSTNK`, CHAR 20) |
| `ZFLT_ROOT_DEMO_FIELD` | `YY_DEMO_FIELD` bis `YY_DEMO_FIELD_FIVE` (Datenelement `ZENH_DEMO_FIELD`, CHAR 20) |

Auch SAP selbst hängt dort Appends an, z. B. `LMD_S_TOR_ROOT_EXT`.

Wo landen die Felder? Laut `DD03L` stehen `ZBSTNK` und `YY_DEMO_FIELD` in allen drei Objekten:

| Objekt | Rolle |
|---|---|
| `/SCMTMS/S_TOR_ROOT` | Persistent Structure |
| `/SCMTMS/S_TOR_ROOT_K` | Combined Structure |
| `/SCMTMS/D_TORROT` | Datenbanktabelle |

:::pitfall
Das Append gehört an den **Extension Include**, nicht direkt an `/SCMTMS/D_TORROT` oder `/SCMTMS/S_TOR_ROOT`. Nur so erreicht das Feld über den Include Struktur, Combined Structure und Tabelle zugleich.
:::

:::pitfall
Die TOR-Root hat in U20 keinen transienten Extension Include (`EXT_INCL_NAME_T` leer). Den Guide-Schritt "Doppelklick auf den transienten Include" gibt es dort also nicht.
:::

# Quiz

:::quiz
Frage: Woran hängt man ein persistentes Zusatzfeld der TOR-Root?
- [ ] Direkt an `/SCMTMS/D_TORROT`
- [x] Als Append an den Extension Include `/SCMTMS/INCL_EEW_TOR_ROOT`
- [ ] An das Konstanten-Interface `ZIF_ENH_TOR_C`
:::

:::quiz
Frage: Wie viele Appends braucht man für eigene Felder an einem Knoten mindestens?
- [x] Eines; weitere sind möglich, z. B. je Partner
- [ ] Eines je Feld
- [ ] Eines je Tabelle (Struktur, Combined, DB)
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.4 "Creating Field Extensions".
- U20 Mandant 510: `/BOBF/OBM_NODE` (TOR `ROOT`), `DD02L` und `DD03L` zu `ZTRAIN_TOR_ROOT_APPEND`, `ZFLT_ROOT_DEMO_FIELD`, `/SCMTMS/S_TOR_ROOT`, `/SCMTMS/S_TOR_ROOT_K`, `/SCMTMS/D_TORROT`.
- T043 Enhancement Workbench im Überblick, T044 Enhancement Object anlegen.

## Karte
Frage: Wofür brauchen Kunden und Partner Feld-Erweiterungen an TM-BOs?
Antwort: Felder speichern, auf der UI eingeben/anzeigen, per Services mit externen Systemen (z. B. ERP) austauschen.
Quelle: Enhancement Guide 3.3.4

## Karte
Frage: Was ist der Unterschied zwischen persistentem und transientem Erweiterungsfeld?
Antwort: Persistent wird auf der Datenbank gespeichert, transient nur zur Laufzeit benutzt.
Quelle: Enhancement Guide 3.3.4

## Karte
Frage: Welche vier Schritte braucht ein persistentes Zusatzfeld laut Guide?
Antwort: Enhancement Object in `/BOBF/CUST_UI` wählen, Knoten doppelklicken, am persistenten Extension Include ein Append anlegen, Felder eintragen und aktivieren.
Quelle: Enhancement Guide 3.3.4

## Karte
Frage: Woran sind Feld-Erweiterungen in BOPF immer zugeordnet?
Antwort: An einen Extension Include des Knotens (persistent oder transient).
Quelle: Enhancement Guide 3.3.4

## Karte
Frage: Wie viele Appends braucht man für die eigenen Felder eines Knotens?
Antwort: Meist eines für alle Felder; weitere sind möglich, z. B. um Partner zu trennen.
Quelle: Enhancement Guide 3.3.4

## Karte
Frage: Mit welchem Menüpunkt legt man im DDIC-Editor das Append an?
Antwort: Append Structure...
Quelle: Enhancement Guide 3.3.4

## Karte
Frage: Wo stehen die Felder nach Aktivierung des Appends am persistenten Include?
Antwort: In den Knotenstrukturen, den Tabellentypen und der Datenbanktabelle.
Quelle: Enhancement Guide 3.3.4

## Karte
Frage: Wie heißt der persistente Extension Include der TOR-Root?
Antwort: `/SCMTMS/INCL_EEW_TOR_ROOT`.
Quelle: U20 Mandant 510 (/BOBF/OBM_NODE)

## Karte
Frage: Wie erkennt man in `DD02L` ein Append am TOR-Root-Include?
Antwort: Tabellenart `APPEND`, Feld `SQLTAB` = `/SCMTMS/INCL_EEW_TOR_ROOT`.
Quelle: U20 Mandant 510 (DD02L)

## Karte
Frage: In welchen drei DDIC-Objekten steht das Append-Feld `ZBSTNK` in U20?
Antwort: `/SCMTMS/S_TOR_ROOT`, `/SCMTMS/S_TOR_ROOT_K` und `/SCMTMS/D_TORROT`.
Quelle: U20 Mandant 510 (DD03L)

## Karte
Frage: Warum hängt man das Append an den Extension Include und nicht direkt an die DB-Tabelle?
Antwort: Der Include steckt in Struktur und Tabelle; so erreicht das Feld alle Knotenobjekte zugleich.
Quelle: Enhancement Guide 3.3.1, 3.3.4; U20 Mandant 510

## Karte
Frage: Hat die TOR-Root in U20 einen transienten Extension Include?
Antwort: Nein, `EXT_INCL_NAME_T` ist leer.
Quelle: U20 Mandant 510 (/BOBF/OBM_NODE)
