---
bereich: SAP TM > Technik
lektion: T047 Eigener Unterknoten
nummer: T047
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.3.1, 3.3.5; U20 Mandant 510 (/BOBF/OBM_BO, /BOBF/OBM_NODE, /BOBF/OBM_ASSOC, DD03L zu YENH_TOR); T044-T046
---

# Lernziel

Nach dieser Lektion kannst du einen eigenen Unterknoten an einem TM-BO anlegen und kennst die DDIC-Objekte, die dafür entstehen.

# Neue Knoten am BO

Die Enhancement Workbench erlaubt es, ein BO um **zusätzliche Knoten** zu erweitern. Ein **Wizard** führt durch die nötigen Schritte.

# Der Wizard in sechs Schritten

1. **Start:** Enhancement Object öffnen (z. B. `ZENH_TOR`), den Elternknoten wählen (z. B. `ROOT`), Kontextmenü **Create Subnode**.
2. **Name und Beschreibung**, z. B. `ZENH_ROOT_SUBNODE`. Der Name muss im BO eindeutig sein und soll mit dem Namensraum bzw. dem Präfix des Enhancement Object beginnen (z. B. `ZENH_`). So bleiben Knoten verschiedener Erweiterungen desselben BO getrennt. Das Präfix ist vorbelegt.
3. **Erweiterbar?** Flag **Node is extensible** setzen, wenn der neue Knoten selbst erweitert werden soll (Felder, Unterknoten, Actions, Determinations). Dann kann man Namen für einen persistenten und einen transienten Extension Include angeben und beide anlegen: Erweiterungskategorie "Can be enhanced (character-like or numeric)", Kurzbeschreibung, eine **Dummy-Komponente** (technisch nötig, z. B. `ZENH_P_DUMMY` vom Typ `DUMMY`), aktivieren.
4. **Strukturen:** persistente und/oder transiente Struktur anlegen (z. B. `ZENH_S_ROOT_SUBNODE_D` / `_DT`). Persistente Attribute in die persistente Struktur, Laufzeitattribute (per Determination gefüllt) in die transiente. Am Ende jeweils den passenden Extension Include aus Schritt 3 einbinden.
5. **Datenbanktypen:** Namen für Combined Structure, Combined Table Type und DB-Tabelle (z. B. `ZENH_S_ROOT_SUBNODE`, `ZENH_T_ROOT_SUBNODE`, `ZENH_D_ROOT_SUBN`). Den Inhalt **generiert das System**: Attribute beider Strukturen, BOBF-Schlüsselfelder und die Extension Includes.
6. **Complete:** weitere nötige Objekte werden generiert. Der Unterknoten ist dann wie jeder andere Knoten nutzbar; ist er erweiterbar, erweitert man ihn wie einen Standardknoten.

Zum Schluss wird das **Konstanten-Interface** der Erweiterung neu generiert (bei `ZENH_TOR`: `ZIF_ENH_TOR_C`, T044). Es enthält eine eindeutige Konstante für den neuen Knoten, die man für den korrekten Datenzugriff braucht.

# In U20 nachsehen

Von den geprüften TOR- und TRQ-Enhancement-Objects hat nur `YENH_TOR` eigene Knoten. Der Unterknoten `Z_KEK_TEST` hängt direkt an der TOR-Root (`/BOBF/OBM_ASSOC`: Assoziation `Z_KEK_TEST` von `ROOT`, zurück `TO_PARENT` und `TO_ROOT` auf `ROOT`).

| Rolle | Objekt |
|---|---|
| Persistent Structure | `ZST_KEK_TEST` (Feld `TEST`, CHAR10) |
| Combined Structure | `ZST_KEKTEST_TR` |
| Combined Table Type | `ZTT_KEKTEST_TR` |
| Datenbanktabelle | `ZKEKTEST` |

Die Tabelle `ZKEKTEST` enthält `MANDT`, `DB_KEY`, `PARENT_KEY` und per Include die Felder von `ZST_KEK_TEST`. `PARENT_KEY` ist der Schlüssel der direkten Elternknoten-Instanz, hier also der TOR-Root.

`Z_KEK_TEST` ist **nicht** als erweiterbar markiert und hat keine Extension Includes und keine transiente Struktur. Neben ihm stehen in `YENH_TOR` die Knoten `Z_KEK_TEST_PROPERTY` und `Z_KEK_TEST_MESSAGE` (BOPF-Standardstrukturen, ohne DB-Tabelle).

:::pitfall
Ob der neue Knoten selbst erweiterbar ist, entscheidet man im Wizard-Schritt 3. Nur dann gibt man Extension Includes an; ohne sie gibt es keine Feld-Erweiterungen am Knoten.
:::

:::pitfall
Den Inhalt von Combined Structure, Tabellentyp und DB-Tabelle nicht selbst pflegen: Das System generiert ihn aus den Strukturen und Includes.
:::

# Quiz

:::quiz
Frage: Was erzeugt das System im Wizard-Schritt "Datenbanktypen" selbst?
- [ ] Nur die DB-Tabelle
- [x] Den Inhalt von Combined Structure, Combined Table Type und DB-Tabelle
- [ ] Die persistente Struktur mit den Fachfeldern
:::

:::quiz
Frage: Wozu braucht ein Extension Include eines neuen Unterknotens eine Dummy-Komponente?
- [x] Aus technischen Gründen, damit der Include angelegt werden kann
- [ ] Als Schlüsselfeld der DB-Tabelle
- [ ] Für die Konstante im Konstanten-Interface
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.3.1 "Overview", 3.3.5 "Creating Subnodes".
- U20 Mandant 510: `/BOBF/OBM_BO` (Enhancement Objects zu `/SCMTMS/TOR`), `/BOBF/OBM_NODE` und `/BOBF/OBM_ASSOC` zu `YENH_TOR`, `DD03L` zu `ZKEKTEST`.
- T044 Enhancement Object anlegen, T045/T046 Feld-Erweiterungen.

## Karte
Frage: Womit legt man in der Enhancement Workbench einen neuen Unterknoten an?
Antwort: Mit einem Wizard: Elternknoten im Enhancement Object wählen, Kontextmenü Create Subnode.
Quelle: Enhancement Guide 3.3.5

## Karte
Frage: Womit soll der Name eines neuen Unterknotens beginnen und warum?
Antwort: Mit Namensraum bzw. Präfix des Enhancement Object (z. B. `ZENH_`), damit Knoten verschiedener Erweiterungen desselben BO getrennt bleiben.
Quelle: Enhancement Guide 3.3.5

## Karte
Frage: Wofür setzt man im Wizard das Flag "Node is extensible"?
Antwort: Damit der neue Knoten selbst erweitert werden kann (Felder, Unterknoten, Actions, Determinations); dann gibt man Extension Includes an.
Quelle: Enhancement Guide 3.3.5

## Karte
Frage: Welche Erweiterungskategorie bekommen Extension Includes und Strukturen eines neuen Unterknotens?
Antwort: "Can be enhanced (character-like or numeric)".
Quelle: Enhancement Guide 3.3.5

## Karte
Frage: Warum bekommt ein neuer Extension Include eine Dummy-Komponente?
Antwort: Aus technischen Gründen; Beispiel `ZENH_P_DUMMY` vom Typ `DUMMY`.
Quelle: Enhancement Guide 3.3.5

## Karte
Frage: Was bindet man am Ende der persistenten Struktur eines neuen Unterknotens ein?
Antwort: Den persistenten Extension Include aus dem vorigen Schritt, damit spätere Feld-Erweiterungen möglich sind.
Quelle: Enhancement Guide 3.3.5

## Karte
Frage: Welche drei Datenbanktypen benennt man im Wizard, und wer füllt sie?
Antwort: Combined Structure, Combined Table Type, DB-Tabelle; den Inhalt generiert das System.
Quelle: Enhancement Guide 3.3.5

## Karte
Frage: Was enthält die generierte Combined Structure eines neuen Unterknotens?
Antwort: Attribute der persistenten und transienten Struktur, BOBF-Schlüsselattribute und die Extension Includes.
Quelle: Enhancement Guide 3.3.5

## Karte
Frage: Was passiert nach "Complete" mit dem Konstanten-Interface der Erweiterung?
Antwort: Es wird neu generiert und enthält eine eindeutige Konstante für den neuen Knoten, nötig für den Datenzugriff.
Quelle: Enhancement Guide 3.3.5

## Karte
Frage: Welches TOR-Enhancement-Object hat in U20 einen eigenen Unterknoten, und wie heißt er?
Antwort: `YENH_TOR` mit `Z_KEK_TEST` direkt unter der TOR-Root.
Quelle: U20 Mandant 510 (/BOBF/OBM_NODE, /BOBF/OBM_ASSOC)

## Karte
Frage: Welche Felder hat die DB-Tabelle `ZKEKTEST` des Unterknotens `Z_KEK_TEST`?
Antwort: `MANDT`, `DB_KEY`, `PARENT_KEY` und per Include `TEST` aus `ZST_KEK_TEST`.
Quelle: U20 Mandant 510 (DD03L)

## Karte
Frage: Woran sieht man in `/BOBF/OBM_ASSOC`, dass `Z_KEK_TEST` direkt unter der TOR-Root hängt?
Antwort: `TO_PARENT` und `TO_ROOT` von `Z_KEK_TEST` zeigen beide auf den Knoten `ROOT` von `/SCMTMS/TOR`.
Quelle: U20 Mandant 510 (/BOBF/OBM_ASSOC)
