# Notiz T065 Process Controller: Aufbau

EG = Enhancement Guide TM 9.x 4.2 und 4.2.1 (eg.txt Z. 4179-4258). U20 am 11.12.2026 nicht erreichbar.

1. EG 4.2: Das Process Controller Framework (PCF) erlaubt die flexible Definition von Anwendungsprozessen: ein Prozess = Folge von Methoden (einzelne Prozessschritte). Eine solche Methodenfolge heisst Strategy.
2. EG 4.2: Strategien werden im Customizing definiert, von SAP, Partnern und Kunden. Funktionalitaet wird in Methoden gepackt, die man in Strategien einbinden kann.
3. EG 4.2: Partner/Kunden koennen eigene Methoden definieren und zu ganz neuen Strategien kombinieren oder eigene Methoden in SAP-Standardstrategien aufnehmen (Standard erweitern).
4. EG 4.2 Tabelle vordefinierter Services (Auszug, Liste endet mit "..."): COPY_CONTR Copy Control; DDD_DET Distance and Duration Determination; GEO_DET Geo Coordinate Determination; GEO_ROUTE Geo Route Determination; RG_DYNAMIC Dynamic Routing Guide; RG_FIX Fixed Routing Guide; TM_DG TM Dangerous Goods; TM_GT_GRP Customs Groups; TM_INVOICE TM Invoicing; TM_TSPS TM Carrier Selection; TOR_CHACO Change Controller for Changes (Freight Order); TOR_CREATE Change Controller for Creation; TOR_DELETE Change Controller for Deletion; TOR_DSO Direct Shipment Options; TOR_SAVE Change Controller for Saving (Freight Order); VSR TM VSR Optimizer; VSR_INTER VSR Interactive Planning.
5. EG 4.2.1 Service: Definition von Strategien und Methoden, die auf demselben Prozess arbeiten; trennt die Pflege sauber.
6. EG 4.2.1 Method: alle Methoden haben dieselbe Schnittstelle: ein Objekt fuer Parameter und eine Liste voneinander unabhaengiger Requests. Manche Methoden enthalten selbst Funktionalitaet, andere kapseln vorhandene (z. B. EH&S-Pruefung in RGE). Je Prozess ein Method Pool mit allen Methoden, die der Prozess fuer seine Strategien braucht.
7. EG 4.2.1 Strategy: serialisiert eine Auswahl von Methoden aus dem Method Pool in der Reihenfolge, in der der Controller sie ausfuehrt.
8. EG 4.2.1 Parameter: beeinflussen das Verhalten der Methoden, aendern aber nicht die Reihenfolge. Der Controller reicht sie ueber die Schnittstelle an jede Methode. Ein Parameter kann je Methode, je Strategie und sogar je Request unterschiedliche Werte haben.
9. EG 4.2.1 Request: steht fuer die fachlichen Anforderungen an einen Prozess (z. B. beste Route bestimmen). Der Controller gibt die Requests ueber die Schnittstelle an die Methoden weiter; Requests koennen moegliche Loesungen speichern.
10. EG 4.2.1 Application Class: stellt die Methoden des Pools bereit. Ausfuehrung dynamisch, weil die Methodendefinition den Namen der Klasse enthaelt. Ergebnisse gehen mit den Requests an die folgenden Methoden oder werden extern gespeichert, wenn nur die aufrufende Anwendung sie braucht.

Nicht aufgenommen: vollstaendige Serviceliste (EG endet mit "..."); Bedeutung RGE nicht erklaert.
