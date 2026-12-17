# Stand T074-T078 (11.12.2026)

## Gebaut (in `lektionen\`, ungesendet, cards:check ok)

| Lektion | Datei | Karten | Quiz |
|---|---|---|---|
| T074 FPM Wire-Modell | `fachkarten-t074-fpm-wire-modell.md` | 11 | 2 |
| T075 FBI View, Instanz, Controller | `fachkarten-t075-fbi-view-instanz-controller.md` | 14 | 2 |
| T076 FBI Conversion- und Exit-Klassen | `fachkarten-t076-fbi-conversion-exit-klassen.md` | 15 | 2 |
| T077 Grundregeln UI-Erweiterungen | `fachkarten-t077-grundregeln-ui-erweiterungen.md` | 12 | 2 |
| T078 Feld auf der FO-Oberflaeche | `fachkarten-t078-feld-freight-order-ui.md` | 13 | 2 |

Faktennotizen: `docs\quellen\notiz-t074.md` bis `notiz-t078.md`.

## U20-Funde (Mandant 510)

- `WDY_CONFIG_DATA`: FBI View `/SCMTMS/FRE_ORDER_GEN` existiert (Komponente `/BOFU/FBI_VIEW`).
- `/SCMTMS/WDCC_FRE_ORDER_GEN_GNINF` und `/SCMTMS/WDCC_FRE_ORDER_GNINF` existieren nicht. Vorhanden: `/SCMTMS/WDCC_FRE_ORDER_GEN` (`FPM_COMPOSITE_UIBB`), `/SCMTMS/WDCC_FOR_GEN_GNINF` u. a. (`FPM_FORM_UIBB_GL2`).
- `DD03L`: `/SCMTMS/S_UI_FRE_ORDER_GEN` enthaelt `.INCLUDE /SCMTMS/INCL_EEW_TOR_ROOT` -> Schritt 6 (UI-Struktur erweitern) in U20 nicht noetig.
- `TSTC`: `SOTR_EDIT`, `SE84` vorhanden.
- `SEOCOMPO`: Methode heisst `ADAPT_DND_DEFINITION`; RUN-Interface hat zusaetzlich `ADAPT_QUICKVIEW_KEY`, `ADAPT_NEEDS_CONFIRMATION`. `/SCMTMS/CL_UI_CONVERSION` hat `BUILD_MAP_TABLE`.
- `SEOMETAREL`: `/SCMTMS/CL_UI_VIEWEXIT_CMN` implementiert EXIT_INTF und EXITINTF_DEF, nicht RUN (in T076 aufgenommen).
- T074, T075, T077 nur aus dem EG (U20 war zuerst nicht verbunden).

## EG-Fehler / Auffaelligkeiten

- 5.2.5: RUN-Interface `/BOFU/IF_FBI_VIEW_EXITINTF_RUN` heisst im Text ebenfalls "Definition Interface".
- 5.2.5: `ADAPT_DND_DEFINITON` ist Tippfehler, richtig `ADAPT_DND_DEFINITION` (U20).
- 5.3: SICF-Pfad "customize:component" (in der Lektion als customize_component geschrieben).
- 5.4.1: Konfigurationsname zweimal verschieden (GEN_GNINF / GNINF), keiner in U20.
- 5.4.1: Verweis "section 2.3" fuer FBI View (gemeint 5.2), "section 5.4" fuer `WD_ANALYZE_CONFIG_COMP` (gemeint 5.3).

## Nicht aufgenommen

- Beispiel-Server-URL aus EG 5.3 (internes SAP-System).
- Bedeutung der Outport-Arten Lead Selection/Selection/Collection (im EG nicht erklaert).
- Welche Form-Konfiguration in U20 auf dem FO-Reiter General Data liegt (nicht geprueft).

## Offen

- Senden (`cards:send`) macht Alireza.
