---
bereich: SAP TM > Technik
lektion: T066 Process Controller: Strategie einrichten
nummer: T066
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 4.2.2
---

# Lernziel

Nach dieser Lektion kannst du für einen vorhandenen PCF-Service eine eigene Strategie anlegen, eine eigene Methode schreiben, sie in den Method Pool und die Strategie aufnehmen und die Strategie einem Frachtauftragstyp zuordnen.

# Das Beispiel

Beim Sichern eines Frachtauftrags sollen automatisch die Frachtkosten berechnet werden. Dafür nutzt der Guide den Standard-Service **`TOR_SAVE`**. Am Frachtauftragstyp kann man eine **Save Strategy** zuordnen, die beim Sichern Folgefunktionen ausführt.

IMG-Pfad für alle Schritte: SAP Transportation Management > SCM Basis > **Process Controller**.

```diagram
Define Strategy : neue Strategie zu TOR_SAVE
Klasse und Methode in SE24 : CALCULATE_CHARGES
Define Methods : Methode in den Method Pool von TOR_SAVE
Assign Methods to a Strategy : Methode in die Strategie
Define Freight Order Types : Strategie am FO-Typ
```

# Schritt 1: Strategie anlegen

**Define Strategy** > Neue Einträge, Strategie zum Service `TOR_SAVE`. Alternativ eine vorhandene Strategie markieren und unter neuem Namen kopieren.

# Schritt 2 und 3: Klasse und Methode

In `SE24` eine Klasse anlegen (Demo: Kundennamensraum, lokales Objekt). Die Methode **`CALCULATE_CHARGES`** braucht festgelegte Parameter, damit PCF sie mit den Daten ausführen kann: `IO_METHPAR` (`REF TO /SCTM/CL_METH_PARAMETER`) und `IT_REQUEST` (`/SCTM/TT_REQUEST`). So ist auch die Standardmethode `CALCULATE_CHARGES` der Klasse `/SCMTMS/CL_CREATE_SAVE_METHODS` deklariert; sie steht im Methodenpool von `TOR_SAVE` als Methode `CALCCHARG`.

Zur Laufzeit bekommt die Methode die Process Controller Requests und führt für alle Frachtaufträge jedes Requests die Aktion `CALC_TRANSPORTATION_CHARGES` aus.

```abap
LOOP AT it_request INTO lo_request.
  lo_tor_save_request = /scmtms/cl_tor_helper_chaco=>cast_request( lo_request ).
  CHECK lo_tor_save_request IS BOUND.
  lo_tor_save_request->mo_tor_srvmgr->do_action(
    EXPORTING iv_act_key = /scmtms/if_tor_c=>sc_action-root-calc_transportation_charges
              it_key     = lo_tor_save_request->mt_tor_key_active
    IMPORTING eo_message = lo_message  et_failed_key = lt_failed_key ).
  APPEND LINES OF lt_failed_key TO lo_tor_save_request->mt_failed_key.
ENDLOOP.
```

Danach hängt der Code die Meldungen mit `/scmtms/cl_common_helper=>msg_helper_add_mo` an `mo_message` des Requests.

| Element | Bedeutung |
|---|---|
| `it_request` | Liste der Requests, Typ `REF TO /SCTM/CL_REQUEST` je Zeile |
| `cast_request` | Cast auf den Change-Controller-Request `/SCMTMS/CL_CHACO_REQUEST` |
| `mo_tor_srvmgr` | Service Manager des TOR im Request |
| `mt_tor_key_active` | Schlüssel der Frachtaufträge |
| `mt_failed_key` | fehlgeschlagene Schlüssel zurück an den Request |

# Schritt 4 und 5: Pool und Strategie

- **Define Methods** > Neue Einträge: Methode dem Method Pool von `TOR_SAVE` zuordnen.
- **Assign Methods to a Strategy** > Neue Einträge: Methode der neuen Strategie zuordnen.

Weitere Methoden: Schritte 3 bis 5 wiederholen. Die Methoden laufen in der Reihenfolge der Strategie.

# Schritt 6: Strategie am Frachtauftragstyp

SAP Transportation Management > Transportation Management > Freight Order Management > Freight Order > **Define Freight Order Types**. Ab dann läuft die Strategie bei jedem Sichern eines Frachtauftrags dieses Typs.

:::exam Merke
Eine Methode muss zwei Mal zugeordnet werden: erst in den **Method Pool** des Service, dann in die **Strategie**.
:::

# Quiz

:::quiz
Frage: Welchen Service nutzt der Guide, um beim Sichern eines Frachtauftrags Kosten zu berechnen?
- [ ] `TOR_CHACO`
- [x] `TOR_SAVE`
- [ ] `TM_INVOICE`
:::

:::quiz
Frage: Was kommt nach "Define Methods" (Method Pool)?
- [ ] Define Strategy
- [x] Assign Methods to a Strategy
- [ ] Define Freight Order Types
Erklärung: Die Strategie wird zuerst angelegt; danach Methode in den Pool, dann in die Strategie, zuletzt Strategie am FO-Typ.
:::

:::quiz
Frage: Wo wird die Save Strategy wirksam?
- [x] am Frachtauftragstyp
- [ ] an der Aktionsdefinition
- [ ] im Benutzerprofil
:::

# Quellen

- Enhancement Guide TM 9.x, 4.2.2 Setting up a Process Controller Strategy

## Karte
Frage: Unter welchem IMG-Pfad richtet man Process-Controller-Strategien ein?
Antwort: SAP Transportation Management > SCM Basis > Process Controller
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: In welcher Reihenfolge richtet man eine eigene PCF-Strategie mit eigener Methode ein (5 Schritte)?
Antwort:
1. Define Strategy
2. Klasse und Methode in `SE24`
3. Define Methods (Method Pool)
4. Assign Methods to a Strategy
5. Strategie am Frachtauftragstyp zuordnen
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: Wozu dient die Save Strategy am Frachtauftragstyp?
Antwort: Sie führt beim Sichern von Frachtaufträgen dieses Typs Folgefunktionen aus.
Erklärung: Sie gehört zum PCF-Service `TOR_SAVE`.
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: Wo ordnet man eine Save Strategy dem Frachtauftragstyp zu?
Antwort: SAP Transportation Management > Transportation Management > Freight Order Management > Freight Order > Define Freight Order Types
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: Mit welcher IMG-Aktivität nimmt man eine neue Methode in den Method Pool eines PCF-Service auf?
Antwort: Define Methods
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: Mit welcher IMG-Aktivität nimmt man eine Methode aus dem Pool in eine Strategie auf?
Antwort: Assign Methods to a Strategy
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: Was macht die Beispielmethode `CALCULATE_CHARGES` für jeden Request?
Antwort: Sie führt für alle Frachtaufträge des Requests die TOR-Aktion `CALC_TRANSPORTATION_CHARGES` aus.
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: Was fehlt, bevor man in `CALCULATE_CHARGES` auf `mo_tor_srvmgr` zugreift?
```abap
LOOP AT it_request INTO lo_request.
  ...
  CHECK lo_tor_save_request IS BOUND.
```
Antwort: `lo_tor_save_request = /scmtms/cl_tor_helper_chaco=>cast_request( lo_request ).`
Erklärung: Cast vom allgemeinen Request `/SCTM/CL_REQUEST` auf den Change-Controller-Request `/SCMTMS/CL_CHACO_REQUEST`.
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: Welches Attribut des Change-Controller-Requests liefert die Schlüssel der Frachtaufträge in `CALCULATE_CHARGES`?
Antwort: `mt_tor_key_active`
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: Wie gibt `CALCULATE_CHARGES` Fehler an den Request zurück?
Antwort:
- fehlgeschlagene Schlüssel an `mt_failed_key` anhängen
- Meldungen mit `/scmtms/cl_common_helper=>msg_helper_add_mo` an `mo_message`
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: In welcher Reihenfolge laufen die Methoden einer PCF-Strategie?
Antwort: In der Reihenfolge, die in der Strategie definiert ist.
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: Wie legt man eine neue PCF-Strategie schnell auf Basis einer vorhandenen an?
Antwort: In Define Strategy die vorhandene Strategie markieren und unter neuem Namen kopieren.
Quelle: Enhancement Guide 4.2.2

## Karte
Frage: In welchem Feld der Tabelle `/SCMTMS/C_TORTY` steht die Save Strategy des Frachtauftragstyps?
Antwort: `SAVE_STRAT`
Erklärung: Daneben `CREATE_STRAT` (Anlegen) und `DEL_CHACO_STRAT` (Löschen).
Quelle: U20 Mandant 510 gesehen (11.12.2026)

## Karte
Frage: Welche 2 Importparameter hat eine PCF-Methode wie `CALCULATE_CHARGES`?
Antwort:
- `IO_METHPAR` Typ `REF TO /SCTM/CL_METH_PARAMETER`
- `IT_REQUEST` Typ `/SCTM/TT_REQUEST`
Erklärung: So deklariert in der Standardklasse `/SCMTMS/CL_CREATE_SAVE_METHODS`; die Methode steht im Pool von `TOR_SAVE` als `CALCCHARG` (Tabelle `/SCTM/METHPOOL`).
Quelle: U20 Mandant 510 gesehen (11.12.2026)
