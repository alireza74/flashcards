---
bereich: SAP TM > Technik
lektion: T042 Änderungsbelege
nummer: T042
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 3.4.5; U20 Mandant 510 (/SCMTMS/C_TORTY, TCDRP, TCDOB, TSTC, /BOFU/I_OBM_CDO, /SCMTMS/CL_GEN_CDO_CB); T041
---

# Lernziel

Nach dieser Lektion weißt du, wie TM Änderungen an Belegen protokolliert, wie BO, Änderungsbelegobjekt und Callback-Klasse zusammenhängen und wie man Änderungen eines Erweiterungsknotens mitprotokolliert.

# Änderungen verfolgen

Für viele TM-Belege lässt sich protokollieren, **was** sich **wann** geändert hat (Feld von Wert A nach Wert B). Eingeschaltet wird das in der **Belegart** im Customizing, z. B. beim Speditionsauftrag oder Frachtauftrag.

In U20 heißt das Feld `CHANGE_LOG` (Datenelement `/SCMTMS/CHANGE_DOC_ACTIVE`, "Track Document Changes"). Es steht in `/SCMTMS/C_TORTY` (Arten für Frachtauftrag, Frachteinheit, Buchung) und `/SCMTMS/C_TRQTY` (Arten für Speditionsauftrag). In Mandant 510 ist es z. B. bei den TOR-Arten `0001`, `1000`, `2000` gesetzt.

:::pitfall
Änderungsbelege kosten Laufzeit und Speicher (T041). Der Guide rät: nur wo wirklich nötig, z. B. zur Fehlersuche, und danach wieder ausschalten, wenn sie sonst niemand braucht.
:::

# Änderungsbelegobjekt (CDO)

Damit ein BO protokolliert wird, gibt es ein **Change Document Object (CDO)**. Es kennt die Datenbanktabellen, in denen das BO seine Daten hält. Änderungen an diesen Tabellen werden über das CDO gesichert.

Wichtige Standard-CDOs:

| CDO | BO | Beleg |
|---|---|---|
| `/SCMTMS/CD_TOR` | `/SCMTMS/TOR` | Frachtauftrag, Frachteinheit, Buchung |
| `/SCMTMS/CD_TRQ` | `/SCMTMS/TRQ` | Speditionsauftrag |
| `/SCMTMS/CD_FAG` | `/SCMTMS/FREIGHTAGREEMENT` | Frachtvereinbarung |
| `/SCMTMS/CD_SFIR` | `/SCMTMS/SUPPFREIGHTINVREQ` | Frachtabrechnungsbeleg |
| `/SCMTMS/CD_CFIR` | `/SCMTMS/CUSTFREIGHTINVREQ` | Speditionsabrechnungsbeleg |
| `/SCMTMS/CD_TTMP` | `/SCMTMS/TENDERINGTEMPLATE` | Ausschreibungsprofil |

In U20 hängen an `/SCMTMS/CD_TOR` (Tabelle `TCDOB`) viele Tabellen, z. B. `/SCMTMS/D_TORROT` (Root), `/SCMTMS/D_TORITE` (Item), `/SCMTMS/D_TORSTP` (Stopp), `/SCMTMS/D_TOREXE` (Execution). Zusätzlich gibt es in U20 `/SCMTMS/CD_TDL` für die Trade Lane.

:::pitfall
Der Guide nennt die Transaktion `SCDO_NEW`. In U20 gibt es sie nicht; die Transaktion heißt `SCDO` (Programm `SAPMSCDO_NEW`).
:::

# BO, CDO und Klasse verbinden

Welches CDO ein BO zur Laufzeit nutzt, ist **Customizing**: SPRO, Cross-Application Components > Reusable Objects and Functions for BOPF Environment. Dort steht je BO das CDO und eine **Callback-Klasse**.

In U20 liegt das in der Tabelle `/BOFU/I_OBM_CDO` ("Änderungsbelegadapter: BO-spezifische Einstellungen", Felder `BO_NAME`, `OBJECTCLAS`, `CDO_CLSNAME`):

| BO | CDO | Klasse |
|---|---|---|
| `/SCMTMS/TOR` | `/SCMTMS/CD_TOR` | `/SCMTMS/CL_TOR_CHANGELOG_CALLB` |
| `/SCMTMS/TRQ` | `/SCMTMS/CD_TRQ` | `/SCMTMS/CL_TRQ_CDO_CB` |

Eine eigene Callback-Klasse soll laut Guide **immer von `/SCMTMS/CL_GEN_CDO_CB` erben**. In U20 tun das beide Klassen oben.

# Beispiel: Erweiterungsknoten mitprotokollieren

Kundenfall aus dem Guide: Ein eigener Subknoten am Speditionsauftrag soll Änderungsbelege bekommen.

1. Subknoten `ZENH_TRQRT_SUB` im Enhancement Workbench anlegen (T047), ggf. vorher ein Enhancement Object für `/SCMTMS/TRQ` (T044).
2. Knoten auf der UI anzeigen (Kap. 5 des Guide).
3. CDO `/SCMTMS/CD_TRQ` in der Transaktion öffnen: Liste der zugeordneten Tabellen.
4. Zeile einfügen: Tabelle des Subknotens `ZENH_D_TRQRTS`, Flag "Int. Table", sichern.
5. Update-Programm des CDO neu generieren ("Generate change document object", F5); Ergebnis unter "Generation information" (F6).
6. Testen: Speditionsauftrag, Eintrag im neuen Reiter anlegen, sichern, ändern, wieder sichern.
7. Reiter "Change Documents" ggf. per Personalisierung einblenden.

Ergebnis: Der Reiter zeigt alle Änderungen, auch die des Erweiterungsknotens, mit Knotenname, Änderungsbelegnummer, Feld, altem und neuem Wert, Datum und Zeit.

:::pitfall
Standard-CDOs und die Customizing-Einträge sind SAP-Objekte; sie zu ändern kann im System verboten sein. Alternative laut Guide: ein **eigenes CDO** für das Standard-BO mit allen Standard-Tabellen plus den Tabellen der Erweiterungsknoten, dazu eigene Klasse und Zuordnung im Customizing.
:::

# Quiz

:::quiz
Frage: Wo legt man fest, ob ein Frachtauftrag Änderungen protokolliert?
- [x] In der Frachtauftragsart (Feld "Track Document Changes")
- [ ] Im Enhancement Workbench
- [ ] In der Transaktion SCDO
:::

:::quiz
Frage: Von welcher Klasse soll eine eigene CDO-Callback-Klasse erben?
- [ ] `/BOFU/CL_LIB_D_ADMIN_DATA`
- [x] `/SCMTMS/CL_GEN_CDO_CB`
- [ ] `/SCMTMS/CL_TRQ_CDO_CB`
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 3.4.5 "Change Document Adapter Enhancements".
- U20 Mandant 510: Tabellen `/SCMTMS/C_TORTY`, `/SCMTMS/C_TRQTY`, `TCDRP`, `TCDOB`, `TSTC`, `/BOFU/I_OBM_CDO`; Klassen `/SCMTMS/CL_TRQ_CDO_CB`, `/SCMTMS/CL_TOR_CHANGELOG_CALLB`.
- T041 Performance mit BOPF.

## Karte
Frage: Wo schaltet man in TM das Protokollieren von Belegänderungen ein?
Antwort: In der Belegart im Customizing, z. B. Frachtauftrags- oder Speditionsauftragsart.
Quelle: Enhancement Guide 3.4.5

## Karte
Frage: Wie heißt das Feld für Änderungsprotokolle in den TOR- und TRQ-Arten in U20?
Antwort: `CHANGE_LOG`, Datenelement `/SCMTMS/CHANGE_DOC_ACTIVE` "Track Document Changes".
Quelle: U20 Mandant 510 (/SCMTMS/C_TORTY, /SCMTMS/C_TRQTY)

## Karte
Frage: Was rät der Guide wegen der Performance zu Änderungsbelegen?
Antwort: Nur wo nötig, z. B. zur Fehlersuche, und danach wieder ausschalten, wenn sie sonst niemand braucht.
Quelle: Enhancement Guide 3.4.5

## Karte
Frage: Was ist ein Change Document Object (CDO)?
Antwort: Die Definition, welche Datenbanktabellen eines BO protokolliert werden; Änderungen werden über das CDO gesichert.
Quelle: Enhancement Guide 3.4.5

## Karte
Frage: Welches CDO gehört zur TOR, welches zum Speditionsauftrag?
Antwort: `/SCMTMS/CD_TOR` bzw. `/SCMTMS/CD_TRQ`.
Quelle: Enhancement Guide 3.4.5; U20 Mandant 510 (/BOFU/I_OBM_CDO)

## Karte
Frage: In welcher Transaktion pflegt man CDOs in U20?
Antwort: `SCDO` (Programm `SAPMSCDO_NEW`); `SCDO_NEW` aus dem Guide gibt es in U20 nicht.
Quelle: U20 Mandant 510 (TSTC); Enhancement Guide 3.4.5

## Karte
Frage: Wo ist festgelegt, welches CDO und welche Klasse ein BOPF-BO nutzt?
Antwort: Customizing "Reusable Objects and Functions for BOPF Environment"; in U20 Tabelle `/BOFU/I_OBM_CDO`.
Quelle: Enhancement Guide 3.4.5; U20 Mandant 510

## Karte
Frage: Welche Callback-Klasse nutzt die TOR für Änderungsbelege?
Antwort: `/SCMTMS/CL_TOR_CHANGELOG_CALLB`.
Quelle: U20 Mandant 510 (/BOFU/I_OBM_CDO)

## Karte
Frage: Von welcher Klasse soll eine eigene CDO-Callback-Klasse erben?
Antwort: `/SCMTMS/CL_GEN_CDO_CB`.
Quelle: Enhancement Guide 3.4.5; U20 Mandant 510

## Karte
Frage: Welche zwei Schritte im CDO braucht man, damit ein Erweiterungsknoten protokolliert wird?
Antwort: Knotentabelle als Zeile einfügen (Flag "Int. Table") und das Update-Programm des CDO neu generieren (F5).
Quelle: Enhancement Guide 3.4.5

## Karte
Frage: Was zeigt der Reiter "Change Documents" je Änderung?
Antwort: Knotenname, Änderungsbelegnummer, Feld, alten und neuen Wert, Datum und Zeit; auch für Erweiterungsknoten.
Quelle: Enhancement Guide 3.4.5

## Karte
Frage: Welche Alternative nennt der Guide, wenn man das Standard-CDO nicht ändern darf?
Antwort: Eigenes CDO mit allen Standard-Tabellen plus Erweiterungstabellen, eigene Klasse und Zuordnung im Customizing.
Quelle: Enhancement Guide 3.4.5
