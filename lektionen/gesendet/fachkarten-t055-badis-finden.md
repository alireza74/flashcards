---
bereich: SAP TM > Technik
lektion: T055 BAdIs in TM finden
nummer: T055
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 4.1, 4.1.1 (Ausblick 4.1.2); U20 Mandant 510 (BADI_MAIN, BADI_SPOT, BADI_IMPL)
---

# Lernziel

Nach dieser Lektion weißt du, was ein BAdI ist, wo du TM-BAdIs findest und wie du in U20 siehst, welche BAdIs schon implementiert sind.

# Was ein BAdI ist

Ein **BAdI** (Business Add-In) ist das objektorientierte Plug-in-Konzept von SAP für ABAP. Es dient der **geplanten Erweiterbarkeit**: Der Entwickler der Standardsoftware sieht vorher, dass andere das Verhalten an bestimmten Stellen ändern oder erweitern wollen, und baut dort einen BAdI ein.

Mit einem BAdI hängt man eigenes Verhalten ein, entweder **zusätzlich** zum Standard oder **anstelle** des Standards.

Abgrenzung zu T046-T054: Dort erweitert man BOPF-Objekte (Knoten, Actions, Determinations ...). Ein BAdI ist ein fester Einstiegspunkt, den SAP selbst im Code vorgesehen hat.

# Wo man TM-BAdIs findet

Laut Guide gibt es in SAP TM **mehr als 170 BAdIs** in allen Anwendungsbereichen. Zwei Wege:

1. **IMG** (SPRO): SAP Transportation Management > Transportation Management > **Business Add-Ins (BAdIs) for Transportation Management**.
2. **SE18**: im Feld BAdI Name per F4-Hilfe nach `/SCMTMS/*` suchen.

Aus dem IMG kann man direkt implementieren und zu bestehenden Implementierungen springen (T056).

# In U20 nachsehen

Drei Tabellen helfen, ohne SE18 einen Überblick zu bekommen:

| Tabelle | Inhalt | Beispiel |
|---|---|---|
| `BADI_MAIN` | BAdI-Definitionen mit Interface | `/SCMTMS/TOR_HEADER_CHECK`, Interface `/SCMTMS/IF_TOR_HDR_CHECK` |
| `BADI_SPOT` | Zuordnung BAdI zu Enhancement Spot | `/SCMTMS/TEND_UPDATE_TOR` im Spot `/SCMTMS/TEND` |
| `BADI_IMPL` | Implementierungen mit Klasse | `/SCMTMS/TEND_SEND_EMAILS` -> `ZCL_SCM_TEND_SEND_EMAILS` |

In U20 liefert `BADI_MAIN` mit `/SCMTMS/*` deutlich mehr als die 170 BAdIs des Guides. Beispiele nach Thema:

- **Freight Order** (TOR): `/SCMTMS/TOR_HEADER_CHECK`, `/SCMTMS/TOR_HEADER_MODIFY`, `/SCMTMS/TOR_ITEM_CHECK`.
- **Planung**: `/SCMTMS/FUB_CORE` (Freight Unit Building), `/SCMTMS/PLN_PRE_PROC`, `/SCMTMS/PLN_POST_PROC`.
- **Tendering**: Spot `/SCMTMS/TEND` mit 11 BAdIs, u. a. `/SCMTMS/TEND_SEND_EMAILS`, `/SCMTMS/TEND_EVALUATE_RESPONSE`, `/SCMTMS/TEND_UPDATE_TOR`.

Kundenimplementierungen in U20 (aus `BADI_IMPL`):

| BAdI | Enhancement-Implementierung | Klasse |
|---|---|---|
| `/SCMTMS/TEND_SEND_EMAILS` | `ZSCM_IMPL_TEND_SEND_EMAILS` | `ZCL_SCM_TEND_SEND_EMAILS` |
| `/SCMTMS/FUB_CORE` | `Z4FLOW_ENH_IM_PLN_FUB_CORE` | `ZCL_4FLOW_IM_FUB_CORE` |
| `/SCMTMS/PLN_PRE_PROC` | `ZCHB_PLN_OPT_PRE_PROC` | `ZCL_CHB_PLN_OPT_PRE_PROC` |

:::pitfall
Vor einer neuen Implementierung in `BADI_IMPL` prüfen, ob es für den BAdI schon eine Kundenimplementierung gibt.
:::

:::pitfall
Die Zahl "mehr als 170" stammt aus dem Guide für TM 9.x. Im aktuellen System sind es deutlich mehr.
:::

# Quiz

:::quiz
Frage: Wofür ist ein BAdI gedacht?
- [x] Geplante Erweiterbarkeit an Stellen, die SAP dafür vorgesehen hat
- [ ] Ändern von SAP-Quelltext ohne Vorgabe
- [ ] Anlegen eigener BOPF-Knoten
:::

:::quiz
Frage: Wie sucht man in SE18 nach TM-BAdIs?
- [ ] Nach `Z*`
- [x] Per F4-Hilfe im Feld BAdI Name nach `/SCMTMS/*`
- [ ] Über `/BOBF/CONF_UI`
:::

:::quiz
Frage: Welche Tabelle zeigt, welcher Klasse eine BAdI-Implementierung zugeordnet ist?
- [ ] `BADI_SPOT`
- [ ] `BADI_MAIN`
- [x] `BADI_IMPL`
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 4.1 "BAdIs", 4.1.1 "Where and how to find BAdIs related to TM", Ausblick 4.1.2.
- U20 Mandant 510: `BADI_MAIN`, `BADI_SPOT` (`/SCMTMS/TEND`), `BADI_IMPL` (Kundenimplementierungen).

## Karte
Frage: Was ist ein BAdI?
Antwort: Das objektorientierte Plug-in-Konzept von SAP für ABAP, ein Mechanismus für geplante Erweiterbarkeit.
Quelle: Enhancement Guide 4.1

## Karte
Frage: Was bedeutet "geplante Erweiterbarkeit" bei BAdIs?
Antwort: Der Entwickler der Standardsoftware sieht vorher, dass andere das Verhalten an bestimmten Stellen ändern oder erweitern wollen.
Quelle: Enhancement Guide 4.1

## Karte
Frage: Auf welche zwei Arten kann ein BAdI eigenes Verhalten einbringen?
Antwort: Zusätzlich zum Standardverhalten oder als dessen Ersatz.
Quelle: Enhancement Guide 4.1

## Karte
Frage: Wie viele BAdIs nennt der Enhancement Guide für SAP TM?
Antwort: Mehr als 170, in allen Anwendungsbereichen.
Quelle: Enhancement Guide 4.1.1

## Karte
Frage: Wo findet man die TM-BAdIs im IMG?
Antwort: SAP Transportation Management > Transportation Management > Business Add-Ins (BAdIs) for Transportation Management.
Quelle: Enhancement Guide 4.1.1

## Karte
Frage: Wie findet man TM-BAdIs in SE18?
Antwort: Im Feld BAdI Name per F4-Hilfe nach `/SCMTMS/*` suchen.
Quelle: Enhancement Guide 4.1.1

## Karte
Frage: Was kann man im IMG direkt am BAdI-Eintrag tun?
Antwort: Eine Implementierung starten und zu bestehenden Implementierungen navigieren.
Quelle: Enhancement Guide 4.1.2

## Karte
Frage: Welche Tabelle enthält BAdI-Definitionen mit ihrem Interface?
Antwort: `BADI_MAIN`, z. B. `/SCMTMS/TOR_HEADER_CHECK` mit `/SCMTMS/IF_TOR_HDR_CHECK`.
Quelle: U20 Mandant 510 (BADI_MAIN)

## Karte
Frage: Welche Tabelle ordnet BAdIs ihrem Enhancement Spot zu?
Antwort: `BADI_SPOT`, z. B. `/SCMTMS/TEND_UPDATE_TOR` im Spot `/SCMTMS/TEND`.
Quelle: U20 Mandant 510 (BADI_SPOT)

## Karte
Frage: Welcher Enhancement Spot enthält die Tendering-BAdIs?
Antwort: `/SCMTMS/TEND` (in U20 11 BAdIs, u. a. `TEND_SEND_EMAILS`, `TEND_EVALUATE_RESPONSE`).
Quelle: Enhancement Guide 4.1.2; U20 Mandant 510 (BADI_SPOT)

## Karte
Frage: Wo sieht man Kundenimplementierungen von TM-BAdIs mit Klasse?
Antwort: In `BADI_IMPL` (Felder `ENHNAME`, `BADI_IMPL`, `CLASS_NAME`).
Quelle: U20 Mandant 510 (BADI_IMPL)

## Karte
Frage: Nenne eine Kundenimplementierung eines Tendering-BAdIs in U20.
Antwort: `/SCMTMS/TEND_SEND_EMAILS` mit Enhancement-Implementierung `ZSCM_IMPL_TEND_SEND_EMAILS`, Klasse `ZCL_SCM_TEND_SEND_EMAILS`.
Quelle: U20 Mandant 510 (BADI_IMPL)
