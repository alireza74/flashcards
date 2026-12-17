---
bereich: SAP TM > Technik > UI
lektion: T087 UI-Erweiterungen transportieren und entfernen
nummer: T087
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 5.5; Anwendung in U20 Mandant 510 gesehen (11.12.2026)
---

# Lernziel

Du weißt, mit welchem Werkzeug man Komponentenkonfigurationen und ihre Personalisierung findet, transportiert und löscht, und woran man erkennt, für wen eine Personalisierung gilt.

# Das Werkzeug

Transportieren und Löschen von UI-Customizing geht über eine Web-Dynpro-Anwendung:

```
http://[server]:[port]/sap/bc/webdynpro/sap/wd_analyze_config_comp
```

Dort findet man Standard- und eigene Komponentenkonfigurationen. Suchen kann man (Feld **Find by**) nach:

| Suche nach | Beispiel |
|---|---|
| Component Name | alle zu `FPM_LIST_UIBB*` |
| Configuration | alle IDs mit `/SCMTMS/WDCC_FRE_ORD*` |
| Author | alle von einem bestimmten Benutzer angelegten |

# Was man mit einem Treffer tun kann

- **Transport:** stößt den Transport an; ein Popup fragt nach dem Transportauftrag.
- **Delete:** löscht die markierte Komponentenkonfiguration.
- **Goto Personalization:** zeigt die Personalisierungseinträge dieser Konfiguration.
- Configuration Editor starten, im **Configuration-** oder **Customizing-Modus**.

```diagram
wd_analyze_config_comp : Find by Configuration
Treffer markieren : z. B. /SCMTMS/WDCC_FRE_ORDER
Goto Personalization : Liste der Personalisierungen
Transport | Delete | Call Customizing Editor
```

# Personalisierung: für alle oder für einen?

In der Liste der Personalisierungen (List of Component Personalizations) gibt es wieder **Transport** und **Delete**, dazu den Link **Call Customizing Editor**.

| User | User Scope | gilt für |
|---|---|---|
| `*` | A | alle Benutzer |
| einzelner Benutzer | U | nur diesen Benutzer |

:::important Erweiterungen des Standards
Hängt man wie in T084 ein eigenes UIBB per Customizing an eine Standardkonfiguration wie `/SCMTMS/WDCC_FRE_ORDER`, findet man diese Erweiterung hier in der Personalisierung der Standardkonfiguration. Dort kann man sie transportieren oder löschen.
:::

# Kurz prüfen

:::quiz
Frage: Was bedeutet ein Personalisierungseintrag mit User `*` und User Scope A?
- [x] Er gilt für alle Benutzer.
- [ ] Er gilt nur für den Administrator.
- [ ] Er ist zum Löschen vorgemerkt.
:::

:::quiz
Frage: Wo findet man ein eigenes List UIBB, das per Customizing in `/SCMTMS/WDCC_FRE_ORDER` eingefügt wurde, um es zu transportieren?
- [ ] nur in `SE09`
- [x] in `wd_analyze_config_comp` unter Goto Personalization der Standardkonfiguration
- [ ] im FPM Configuration Hierarchy Browser im Deep-Copy Mode
:::

## Karte
Frage: Mit welcher Web-Dynpro-Anwendung transportiert oder löscht man UI-Customizing in TM?
Antwort: `wd_analyze_config_comp` (Pfad `/sap/bc/webdynpro/sap/wd_analyze_config_comp`)
Quelle: Enhancement Guide 5.5

## Karte
Frage: Nach welchen 3 Kriterien sucht man in `wd_analyze_config_comp` Komponentenkonfigurationen?
Antwort:
- Component Name
- Configuration
- Author
Quelle: Enhancement Guide 5.5

## Karte
Frage: Was kann man in `wd_analyze_config_comp` mit einer markierten Komponentenkonfiguration tun?
Antwort:
- transportieren
- löschen
- zur Personalisierung navigieren
- Configuration Editor starten
Quelle: Enhancement Guide 5.5

## Karte
Frage: Was passiert in `wd_analyze_config_comp` nach dem Knopf Transport?
Antwort: Ein Popup fragt nach dem Transportauftrag.
Quelle: Enhancement Guide 5.5

## Karte
Frage: Was zeigt Goto Personalization in `wd_analyze_config_comp`?
Antwort: Die Liste der Personalisierungseinträge der markierten Komponentenkonfiguration (List of Component Personalizations).
Quelle: Enhancement Guide 5.5

## Karte
Frage: Welche 3 Funktionen bietet die Liste der Component Personalizations?
Antwort:
- Transport
- Delete
- Call Customizing Editor
Quelle: Enhancement Guide 5.5

## Karte
Frage: Was bedeutet User Scope A bei einem Personalisierungseintrag mit User `*`?
Antwort: Die Personalisierung gilt für alle Benutzer.
Quelle: Enhancement Guide 5.5

## Karte
Frage: Was bedeutet User Scope U bei einem Personalisierungseintrag?
Antwort: Die Personalisierung gilt nur für den eingetragenen Benutzer.
Quelle: Enhancement Guide 5.5

## Karte
Frage: Wie entfernt man die Erweiterung einer Standard-Komponentenkonfiguration um ein eigenes List UIBB?
Antwort: In `wd_analyze_config_comp` die Standardkonfiguration suchen, Goto Personalization, den Eintrag löschen.
Quelle: Enhancement Guide 5.5

## Karte
Frage: In welchen 2 Modi lässt sich der Configuration Editor aus `wd_analyze_config_comp` starten?
Antwort:
- Configuration-Modus (eigene Konfigurationen bearbeiten)
- Customizing-Modus (Standardkonfigurationen anpassen)
Quelle: Enhancement Guide 5.5
