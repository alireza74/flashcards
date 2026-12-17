---
bereich: SAP TM > Technik > Integration
lektion: T093 Webservices erweitern
nummer: T093
stufe: 3
quellen: Enhancement Guide TM 9.x Kap. 8; U20 Mandant 510 gesehen
---

# Lernziel

Du kennst das Erweiterungskonzept für TM-Enterprise-Services und die Schritte in SLD, ESR und den Backends, um ein zusätzliches Feld von ERP nach TM zu übertragen.

# Konzept

TM integriert sich über **Enterprise Services**: **A2A** innerhalb des Unternehmens, **B2B** über Unternehmensgrenzen. Hat man TM oder angebundene Anwendungen erweitert, erweitert man auch die Services.

SAP empfiehlt, den Standardservice **in einem eigenen Enhancement-Namespace** zu erweitern. Die Erweiterung verweist auf den Standardservice.

- Jedes SAP Enterprise Service kann erweitert werden.
- Das Konzept ist modifikationsfrei.
- Beim Upgrade bleibt die Erweiterung gleich, solange sich der Service nicht oder nur kompatibel ändert. Für eine neue Service-Version entwickelt man eine neue Erweiterung.

## Wo erweitern?

Eine Nachricht hat Message Header, **Business Document** (der fachliche Inhalt als Knotenhierarchie) und optional ein Attachment. Zwei Optionen:

| Option | Bewertung |
|---|---|
| Message Data Type erweitern | möglich |
| Business-Document-Struktur erweitern | **empfohlen**: das Feld kommt an den Knoten, zu dem es fachlich gehört |

:::pitfall Mehrfach verwendete Datentypen
Am besten nur Datentypen erweitern, die nur in einer Nachricht vorkommen. Sonst steckt die Erweiterung auch in anderen Nachrichten, und man muss die BAdIs aller betroffenen Nachrichten implementieren. Die Verwendungen zeigt die Where-used-Liste im ESR.
:::

# Beispiel: Route ID vom Kundenauftrag nach TM

| Seite | Interface |
|---|---|
| ERP (Sender) | `ODP_TransportationRequestSUITERequest_Out` |
| TM (Empfänger) | `IntracompanyTransportationRequestRequest_In` |

Das Attribut kommt an den Kopfknoten TransportationRequest (Datentyp `TranspReqSUITEReqTranspReq`).

```diagram
SLD : Product Version und EnSWCV, Abhängigkeiten zu SWCVs
ESR : EnSWCV importieren, Namespace, Data Type, Data Type Enhancements für TM und ECC
SPROXY in ECC und TM : Enhancement-Proxy-Struktur generieren
BAdI ECC : SHP_BADI_FILL_XI_MESSAGE füllt die Nachricht
BAdI TM : /SCMTMS/TRQ_SE_TPNRQ_REQ übernimmt das Feld
```

## SLD und ESR

Zugang im PI-System über `SXMB_IFR`.

- Eine Kundenerweiterung liegt immer in einer **Nicht-SAP Product Version** mit einer **Enhancement Software Component Version (EnSWCV)**. So bleiben Standard und Erweiterungen getrennt, ebenso Erweiterungen verschiedener Partner.
- Unter Dependencies legt man die **Prerequisite SWCVs** fest, auf denen die EnSWCV aufbaut (im Beispiel SAPTM 1.40 und eine ECC-Version).
- Im ESR: EnSWCV importieren, Namespace anlegen, Data Type für die Route, dann je ein **Data Type Enhancement** für die TM- und die ECC-Seite.

## Backends

:::important Voraussetzung SAP_PROXY_ESR
Der ESR-Inhalt ist in ECC und TM nur sichtbar, wenn die RFC-Verbindung `SAP_PROXY_ESR` (Typ G, HTTP zu externem Server) richtig eingerichtet ist.
:::

In `SPROXY` generiert man in beiden Systemen die **Enhancement-Proxy-Struktur**. Damit werden die DDIC-Darstellung der Nachricht und ihre WSDL automatisch erweitert.

| System | BAdI | Methode |
|---|---|---|
| ECC | `SHP_BADI_FILL_XI_MESSAGE` | `IF_SHP_BADI_FILL_XI_MESSAGE~FILL` |
| TM | `/SCMTMS/TRQ_SE_TPNRQ_REQ` | `CHANGE_MODIFICATION` |

Das TM-BAdI bekommt die Nachricht in `IS_INPUT` und kann die BOPF-Modifikationen für `/SCMTMS/TRQ` vor der Ausführung anpassen, z. B. die Root-Modifikation um das Feld `ZENHROUTE` ergänzen. Dieses Feld muss es am TRQ-Root als Erweiterungsfeld geben; sonst Aktivierungsfehler. Alternative: auf ein vorhandenes Root-Attribut mappen.

# Kurz prüfen

:::quiz
Frage: Welche Erweiterungsoption für eine Service-Nachricht empfiehlt der Enhancement Guide?
- [ ] den Message Header erweitern
- [ ] den Message Data Type erweitern
- [x] die Business-Document-Struktur am fachlich passenden Knoten erweitern
:::

:::quiz
Frage: Welche RFC-Verbindung braucht ein Backend, um ESR-Inhalt in `SPROXY` zu sehen?
- [x] `SAP_PROXY_ESR` (Typ G)
- [ ] `SAP_PROXY_SLD` (Typ 3)
- [ ] `SXMB_IFR` (Typ H)
Erklärung: `SXMB_IFR` ist die Transaktion im PI-System für SLD und ESR.
:::

## Karte
Frage: Was unterscheidet A2A- und B2B-Services in TM?
Antwort:
- A2A: Integration mit Komponenten und Anwendungen innerhalb des Unternehmens
- B2B: Kommunikation über Unternehmensgrenzen
Quelle: Enhancement Guide 8

## Karte
Frage: Welches Vorgehen empfiehlt SAP, um ein Enterprise Service zu erweitern?
Antwort: Den Standardservice in einem eigenen Enhancement-Namespace erweitern; die Erweiterung verweist auf den Standardservice.
Quelle: Enhancement Guide 8

## Karte
Frage: Was passiert beim Upgrade mit einer Service-Erweiterung?
Antwort: Sie bleibt unverändert, solange sich der Service nicht oder nur kompatibel ändert; für eine neue Service-Version entwickelt man eine neue Erweiterung.
Quelle: Enhancement Guide 8

## Karte
Frage: Welche 2 Optionen gibt es, eine Service-Nachricht zu erweitern, und welche ist empfohlen?
Antwort:
- Message Data Type erweitern
- Business-Document-Struktur erweitern (empfohlen)
Erklärung: Das Feld kommt so an den Knoten, zu dem es fachlich gehört.
Quelle: Enhancement Guide 8.1

## Karte
Frage: Warum soll man möglichst nur ESR-Datentypen erweitern, die in nur einer Nachricht verwendet werden?
Antwort: Sonst landet die Erweiterung auch in anderen Nachrichten, und man muss die BAdIs aller betroffenen Nachrichten implementieren.
Erklärung: Verwendungen zeigt die Where-used-Liste im ESR.
Quelle: Enhancement Guide 8.1

## Karte
Frage: In welchen 3 Bereichen erweitert man ein Enterprise Service, in welcher Reihenfolge?
Antwort:
1. System Landscape Directory (SLD)
2. Enterprise Service Repository (ESR)
3. Backend-Systeme (ECC und TM)
Quelle: Enhancement Guide 8.1.2

## Karte
Frage: Was ist eine EnSWCV, und wozu dient sie?
Antwort: Enhancement Software Component Version in einer Nicht-SAP Product Version; sie trennt Kundenerweiterungen vom Standard und Erweiterungen verschiedener Partner voneinander.
Quelle: Enhancement Guide 8.2

## Karte
Frage: Was legt man im SLD unter Dependencies einer EnSWCV fest?
Antwort: Die Prerequisite SWCVs, auf denen die Erweiterung aufbaut (z. B. SAPTM 1.40 und die ECC-Version).
Quelle: Enhancement Guide 8.2.2

## Karte
Frage: Mit welcher Transaktion generiert man im Backend die Enhancement-Proxy-Struktur, und welche RFC-Verbindung ist Voraussetzung?
Antwort: `SPROXY`; RFC-Verbindung `SAP_PROXY_ESR` (Typ G).
Quelle: Enhancement Guide 8.4, 8.4.1

## Karte
Frage: Was wird durch das Generieren der Enhancement-Proxy-Struktur automatisch erweitert?
Antwort: Die DDIC-Darstellung des Service Message Data Type und die WSDL der Nachricht.
Quelle: Enhancement Guide 8.4

## Karte
Frage: Welches BAdI füllt im ERP-TM-Beispiel auf ECC-Seite die zusätzlichen Nachrichtenfelder?
Antwort: `SHP_BADI_FILL_XI_MESSAGE`, Methode `IF_SHP_BADI_FILL_XI_MESSAGE~FILL`.
Quelle: Enhancement Guide 8.4.3

## Karte
Frage: Welches BAdI übernimmt in TM erweiterte Felder aus `IntracompanyTransportationRequestRequest_In`, und mit welcher Methode?
Antwort: `/SCMTMS/TRQ_SE_TPNRQ_REQ`, Methode `CHANGE_MODIFICATION`.
Erklärung: IMG: Business Add-Ins (BAdIs) for Transportation Management > Integration > Enterprise Services > Forwarding Order Management > Forwarding Order > BAdI for TransportationRequestRequest_In.
Quelle: Enhancement Guide 8.4.4

## Karte
Frage: Warum gibt die TM-BAdI-Implementierung im Beispiel einen Aktivierungsfehler, solange der TRQ-Root nicht erweitert ist?
Antwort: Das Feld `ZENHROUTE`, das die Methode in der Root-Modifikation füllt, existiert am TRQ-Root noch nicht.
Erklärung: Lösung: Erweiterungsfeld anlegen oder auf ein vorhandenes Root-Attribut mappen.
Quelle: Enhancement Guide 8.4.4
