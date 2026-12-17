# Stand T079-T083 (11.12.2026)

## Gebaut (in `lektionen\`, cards:check ok, ungesendet, nicht committet)

| Nr | Datei | Karten | Quiz |
|---|---|---|---|
| T079 | `fachkarten-t079-feld-im-cockpit.md` | 14 | 2 |
| T080 | `fachkarten-t080-action-in-toolbar.md` | 13 | 2 |
| T081 | `fachkarten-t081-reiter-aus-unterknoten.md` | 13 | 2 |
| T082 | `fachkarten-t082-action-haupt-toolbar.md` | 13 | 2 |
| T083 | `fachkarten-t083-action-mit-parameter-popup.md` | 14 | 2 |

Faktennotizen: `docs\quellen\notiz-t079.md` bis `notiz-t083.md` (je Abschnitt "U20").

## U20 Mandant 510 (11.12.2026, nach Neuverbinden)
- `WDY_CONFIG_DATA`: FBI Views (Komponente `/BOFU/FBI_VIEW`): `/SCMTMS/FRE_ORDER_GEN`, `/SCMTMS/TRQ_ITM`, `/SCMTMS/PLN_FU_SHP`, `/SCMTMS/FRE_ORDER_HTLB`. `/SCMTMS/WDCC_FWD_ORDER_ITM` = `FPM_TREE_UIBB`; `/SCMTMS/WDCC_TOR_INIT_SCREEN` = `FPM_FORM_UIBB`; `/SCMTMS/WDCC_FRE_ORDER` = `FPM_OVP_COMPONENT`; `/SCMTMS/WDCC_APPCC` = `/BOFU/WDC_FBI_CONTROLLER`.
- `/SCMTMS/WDCC_FRE_ORDER_GEN_GNINF` (EG) gibt es nicht; `/SCMTMS/WDCC_FRE_ORDER_GEN` = `FPM_COMPOSITE_UIBB`; GNINF-Formulare z. B. `/SCMTMS/WDCC_FOR_GEN_GNINF` (`FPM_FORM_UIBB_GL2`).
- DD03L: `/SCMTMS/S_UI_FRE_ORDER_GEN` bindet `/SCMTMS/INCL_EEW_TOR_ROOT` ein. Cockpit-Struktur heisst `/SCMTMS/S_UI_PLN_FU_SHP` (Blog falsch ohne `S_`), hat Kunden-Append `YTM_S_UI_PLN_FU_SHP`.
- SEOCLASS: `/SCMTMS/CL_UI_VIEWEXIT_TOR`, `/SCMTMS/CL_UI_VIEWEXIT_PLN_NEW`, `/BOFU/CL_FBI_GUIBB_ACTPRM_FDR`, `/BOFU/CL_FBI_GUIBB_LIST_ATS`, `/BOFU/CL_FBI_CONNECTOR` existieren.
- `/SCMTMS/CL_UI_VIEWEXIT_TOR`: `ADAPT_EVENT` = `/BOFU/IF_FBI_VIEW_EXITINTF_RUN~ADAPT_EVENT`, prueft zuerst HTLB-Events, verteilt dann nach `iv_node_key`.
- T083-Widerspruch aufgeloest: Application Controller = `/SCMTMS/WDCC_APPCC` (EG-Text richtig, EG-Tabelle falsch).

## Offen
- Exit-Klassen-Eintrag im Header der FBI Views `/SCMTMS/FRE_ORDER_HTLB` und `/SCMTMS/PLN_FU_SHP` nicht gelesen (nur Existenz der Klassen).
- Welche GNINF-Konfiguration der Reiter General Data der Road-FO heute nutzt, nicht geprueft.

## EG-Fehler
- 5.4.1 verweist fuer Feld-Erweiterungen auf "section 3.4.3" (gemeint 3.3.4).
- 5.4.2: Schritte 4 und 9 fehlen; Items-Reiter "first Form UIBB" genannt, ist Tree UIBB; Beispielcode nutzt TOR-Konstanten (`/SCMTMS/IF_TOR_C`) fuer eine TRQ-Action; Verweis "section 3.3" fuer FBI statt 5.2.
- 5.4.3: Unterknoten mal `ZENH_ROOT_SUBNODE`, mal `ZENH_SUBNODE`; Wire-Tabelle im Text verrutscht (Werte nach Reihenfolge zugeordnet).
- 5.4.4: "see step 4 above" fuer FPM Event ID (steht in Schritt 5); "/SCMTMS/ FRE_ORDER" mit Leerzeichen; Code ist Pseudocode.
- 5.4.5: Application Controller: Text `/SCMTMS/WDCC_APPCC`, Tabelle `/SCMTMS/WDCC_FRE_ORDER`; "From UIBB"; Satz aus Schritt 2 in Schritt 9 kopiert; unbenutzte Variable `lr_act_param` im Code.

## Nicht aufgenommen
- T079: Zuordnung der View-Exit-Klasse `/SCMTMS/CL_UI_VIEWEXIT_PLN_NEW` zur FBI View `/SCMTMS/PLN_FU_SHP` (nur Existenz geprueft); Karte nur zu FBI View und UI-Struktur.
- T079: aus Kartenlimit entfernt: Karte zum Test eines persistenten Zusatzfelds (steht im Lektionstext). T083: Karte "FBI Application Controller = `/BOFU/WDC_FBI_CONTROLLER`" in die U20-Karte zu `/SCMTMS/WDCC_APPCC` aufgegangen.
- T082: mit welcher Erweiterungstechnik Code in `/SCMTMS/CL_UI_VIEWEXIT_TOR~ADAPT_EVENT` kommt (EG sagt es nicht).
- EG-Beispiel-URLs mit SAP-internen Servern.

## Ueberschneidung
T078 (andere Sitzung) behandelt EG 5.4.1 am FO-Reiter General Data. T079 nutzt dieselben EG-Schritte als Kette und fuehrt zum Cockpit; einige Karten koennen sich mit T078 ueberschneiden (FBI View `/SCMTMS/FRE_ORDER_GEN`, zwei Wege der UI-Struktur, OTR-Label). Beim Senden ggf. abgleichen.
