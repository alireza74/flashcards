---
bereich: SAP TM > Technik > UI
lektion: T083 Action mit Parameter-Popup
nummer: T083
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.4.5
---

# Lernziel

Du baust eine BOPF-Action mit Parametern, deren Werte der Benutzer vor der Ausführung in einem Popup eingibt - von der Parameterstruktur bis zum Knopf in der Haupt-Toolbar.

# Die vier Bausteine

```diagram
1 Action mit Parameterstruktur : /BOBF/CUST_UI
> Felder der Parameterstruktur
2 Form UIBB für das Popup : Feeder /BOFU/CL_FBI_GUIBB_ACTPRM_FDR
> in die FO-UI einhängen
3 Dialog Box in /SCMTMS/WDCC_FRE_ORDER : Button Sets OK und Cancel
> Action mit Dialog Box verbinden
4 actParamConfig im Application Controller
> Knopf wie in T082
Haupt-Toolbar
```

Dasselbe Muster dient auch als **Bestätigungs-Popup** mit OK und Cancel.

# 1. Action und Parameter

Am ROOT der Freight Order in `/BOBF/CUST_UI`:

| Attribut | Wert |
|---|---|
| Action Name | `ZENH_POPUP_PARAM_ACT` |
| Implementing Class | `ZCL_ENH_A_POPUP_PARAM_ACT` |
| Parameter Structure | `ZENH_S_A_POPUP_PARAM_ACT` |
| Action Cardinality | Multiple Node Instances |
| Extensible | Yes |

Die Parameterstruktur hat `ZENH_COMMENT` (`/SCMTMS/DESCRIPTION`) und `ZENH_WORKS_IND` (Boolean). Für die Struktur eine **Erweiterungskategorie** festlegen, dann aktivieren.

In `EXECUTE` liest die Action die Werte so:

```abap
FIELD-SYMBOLS <fs_parameters> TYPE zenh_s_a_popup_param_act.
ASSIGN is_parameters->* TO <fs_parameters>.
IF <fs_parameters>-zenh_works_ind = abap_true.
  MESSAGE s001(zenh_mess) WITH <fs_parameters>-zenh_comment INTO lv_temp.
ELSE.
  MESSAGE e002(zenh_mess) WITH <fs_parameters>-zenh_comment INTO lv_temp.
ENDIF.
```

Danach legt sie die Nachricht wie in T080 in `EO_MESSAGE`. (Gekürzt; im Guide läuft der Kommentar über `ls_msg-msgv1`.)

# 2. Das Popup-Formular

Mit `configure_component` eine neue Konfiguration anlegen: Component `FPM_FORM_UIBB`, Configuration ID `ZENH_WDCC_POPUP_ACTION`.

- Feeder-Klasse: **`/BOFU/CL_FBI_GUIBB_ACTPRM_FDR`**, der generische Action-Parameter-Feeder des FBI.
- Feeder-Parameter: Business Object `/SCMTMS/TOR`, Node ROOT, Action `ZENH_POPUP_PARAM_ACT`, **Action Parameter UI Structure** `ZENH_S_A_POPUP_PARAM_ACT`.
- Form UIBB Schema: **Element** → **Add Group** (Group Title, Group Type z. B. "Half Width, 1 Column"), dann **Child Element** für die Felder: `ZENH_COMMENT` als Input Field, `ZENH_WORKS_IND` als Check Box.

:::important UI-Struktur gleich Parameterstruktur?
Hier ist die UI-Struktur 1:1 die Parameterstruktur, also passen die Felder direkt. Weicht sie ab, braucht man in den Feeder Class Parameters eine **Action Parameter UI Mapper Class**.
:::

# 3. Die Dialog Box

Mit `customize_component` das Component Customizing zu `FPM_OVP_COMPONENT` / `/SCMTMS/WDCC_FRE_ORDER` öffnen:

1. **Navigation** → **New** → **Dialog Box**; Page ID `ENH_PARAM_ACTION`.
2. Attribute: Dialog Name, **Button Sets** "OK and Cancel (OK is default button)", Tooltips, Action Type "Close Validation-Independent". Der Default-Knopf hat beim Öffnen den Fokus.
3. In der Preview den leeren Abschnitt doppelklicken und das Formular zuordnen: Component `FPM_FORM_UIBB`, Window Name `FORM_WINDOW`, Configuration ID `ZENH_WDCC_POPUP_ACTION`, Rendering Type "Without Panel".

# 4. Action und Dialog Box verbinden

Im Component Customizing des **Application Controllers** (Component `/BOFU/WDC_FBI_CONTROLLER`, Konfiguration `/SCMTMS/WDCC_APPCC`): Bereich **Component-Defined** → **Configuration Context** → Eintrag Tree List, Kontextmenü **Add actParamConfig**:

| Attribut | Wert |
|---|---|
| cfgIndex | nächste freie Nummer |
| Business Object | `/SCMTMS/TOR` |
| Node | ROOT |
| Action | `ZENH_POPUP_PARAM_ACT` |
| Dialog Box ID | `ENH_PARAM_ACTION` |

Zum Schluss den Knopf in der Haupt-Toolbar anlegen wie in T082 und die Action zuordnen. Klick → Popup → OK führt die Action mit den eingegebenen Werten aus, Cancel bricht ab.

:::pitfall Widerspruch im Guide
Für den Application Controller nennt der Text die Konfiguration `/SCMTMS/WDCC_APPCC`, die Tabelle direkt darunter `/SCMTMS/WDCC_FRE_ORDER`. In U20 ist `/SCMTMS/WDCC_APPCC` die Konfiguration von `/BOFU/WDC_FBI_CONTROLLER`; `/SCMTMS/WDCC_FRE_ORDER` ist die Overview Page der FO-UI. Der Text hat also recht, die Tabelle nicht.
:::

# Kurz prüfen

:::quiz
Frage: Welche Feeder-Klasse versorgt das Formular eines Action-Parameter-Popups?
- [ ] `/BOFU/CL_FBI_GUIBB_LIST_ATS`
- [x] `/BOFU/CL_FBI_GUIBB_ACTPRM_FDR`
- [ ] `/BOFU/CL_FBI_CONNECTOR`
:::

:::quiz
Frage: Wo verbindet man die BOPF-Action mit der Dialog Box?
- [ ] in der Feeder-Klasse des Formulars
- [x] im Application Controller über einen actParamConfig-Eintrag
- [ ] im Toolbar Schema der Global Toolbar
:::

## Karte
Frage: Welche 4 Bausteine braucht eine Action mit Parameter-Popup in der FO-UI?
Antwort:
1. BOPF-Action mit Parameterstruktur
2. Form-UIBB-Konfiguration für das Popup
3. Dialog Box in `/SCMTMS/WDCC_FRE_ORDER`
4. actParamConfig im Application Controller (plus Knopf in der Haupt-Toolbar)
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Was muss man für die Parameterstruktur einer Enhancement-Action vor dem Aktivieren festlegen?
Antwort: Eine Erweiterungskategorie.
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Wie kommt die Action-Methode `EXECUTE` an die Werte aus dem Popup?
Antwort: Über `IS_PARAMETERS`: `ASSIGN is_parameters->* TO <fs_parameters>` mit dem Typ der Parameterstruktur.
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Welche Feeder-Klasse nutzt das Formular eines Action-Parameter-Popups?
Antwort: `/BOFU/CL_FBI_GUIBB_ACTPRM_FDR`, der generische Action-Parameter-Feeder des FBI.
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Welche 4 Feeder-Parameter pflegt man für das Popup-Formular der Action `ZENH_POPUP_PARAM_ACT`?
Antwort:
- Business Object `/SCMTMS/TOR`
- Node ROOT
- Action `ZENH_POPUP_PARAM_ACT`
- Action Parameter UI Structure `ZENH_S_A_POPUP_PARAM_ACT`
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Wann braucht ein Action-Parameter-Popup eine Action Parameter UI Mapper Class?
Antwort: Wenn die Action Parameter UI Structure nicht der Parameterstruktur der Action entspricht.
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Wie legt man im Form UIBB Schema eine Feldgruppe mit Feldern an?
Antwort: **Element** → **Add Group**, dann die Gruppe markieren und mit **Child Element** die Felder hinzufügen.
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Wo legt man in der FO-UI-Konfiguration ein neues Popup an?
Antwort: Im Component Customizing von `/SCMTMS/WDCC_FRE_ORDER` (`FPM_OVP_COMPONENT`): Bereich Navigation → New → **Dialog Box**.
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Welches Attribut einer Dialog Box legt fest, welche Knöpfe das Popup hat?
Antwort: **Button Sets**, z. B. "OK and Cancel (OK is default button)".
Erklärung: Der Default-Knopf hat beim Öffnen den Fokus.
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Welche Werte bekommt der Inhalt der Dialog Box für das Parameter-Formular?
Antwort: Component `FPM_FORM_UIBB`, Window Name `FORM_WINDOW`, Configuration ID `ZENH_WDCC_POPUP_ACTION`, Rendering Type "Without Panel".
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Mit welchem Eintrag verbindet man im Application Controller eine Action mit einer Dialog Box?
Antwort: **actParamConfig** (Component-Defined → Configuration Context → Tree List → Kontextmenü "Add actParamConfig").
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Welche Attribute hat ein actParamConfig-Eintrag im Application Controller?
Antwort: cfgIndex, Business Object, Node, Action, Dialog Box ID.
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Wofür eignet sich das Muster der Parameter-Action außer zur Parametereingabe?
Antwort: Als Bestätigungs-Popup mit OK und Cancel vor der Ausführung einer Action.
Quelle: Enhancement Guide 5.4.5

## Karte
Frage: Welche Konfiguration hat der FBI Application Controller (`/BOFU/WDC_FBI_CONTROLLER`) in SAP TM?
Antwort: `/SCMTMS/WDCC_APPCC`
Erklärung: Der Guide nennt in seiner Tabelle `/SCMTMS/WDCC_FRE_ORDER`; das ist aber die Overview Page (`FPM_OVP_COMPONENT`) der FO-UI.
Quelle: U20 Mandant 510 gesehen (WDY_CONFIG_DATA, 11.12.2026); Enhancement Guide 5.4.5
