# Faktennotiz P023 Auftragsbasierte vs. lieferbasierte Integration (04.12.2026)

Quellen: Kurs S4TM2 U3 L1 (Cache s4tm2-u3-l1.txt), S48600 U5 L1 (Cache s48600-u5-l1.txt); SAP-Hilfe S/4HANA 2025 FPS02:
H1 "Integration with Transportation Management" (Delivery Management, loio 8cf5c567e00b4266a55bf982405b4223);
H2 "Internal TM Component Integration" (loio 04474a8485384e3fbfcb346d943b3217);
H3 "Configuring Integration of Orders and Deliveries" (External TM System, loio 746b06833d8546048fd2653be2f26eb8);
H4 "Logistics Integration Profile for SD, MM, and LE" (loio 97d48bfd0f844230a11c634e0bccbb7b); U20 Mandant 510.

1. H1: Zwei Methoden. Lieferbasiert: erst Lieferungen anlegen, TM plant fuer diese Lieferungen. Auftragsbasiert: TM plant
   zuerst auf Basis der Auftraege und schlaegt dann vor, wann Lieferungen anzulegen sind. Die Wahl bestimmt, wann und wie
   Lieferungen entstehen.
2. H1 lieferbasiert, Ablauf: 1 Kunden-/Bestellung anlegen; 2 Lieferungen per Standard-Lieferabwicklung; 3 System sendet
   Lieferungen an TM; 4 TM legt Freight Units an und plant; 5 TM fuehrt aus und meldet Status zurueck. Lieferungen danach in
   Delivery Management oder TM aenderbar. Funktioniert mit Basic Shipping oder Advanced TM.
3. H1 auftragsbasiert, Ablauf: 1 Auftrag/Bestellung; 2 an TM; 3 TM legt FUs an und plant; 4 TM legt Lieferungen nach
   Planungsergebnis an; 5 Lieferinfos zurueck an TM fuer Ausfuehrung; 6 TM "konsumiert" die auftragsbasierte Planung mit
   den tatsaechlichen Lieferungen. Lieferungen mit Datum und Gruppierung nach Transportrestriktionen (Ressourcen-
   verfuegbarkeit, Transportdauern). Erfordert Lizenz Advanced Transportation Management.
4. H1: Embedded: Auftraege und Lieferungen werden direkt ohne Replikation zu Freight Units, ohne TRQ, OTR oder DTR.
   Side-by-Side: Versand per Webservice-Nachrichten, Replikation; OTR und DTR sind TM-Objekte, in Delivery Management
   nicht sichtbar. Verhalten aus Sicht Delivery Management in beiden Faellen gleich.
5. Kurs S4TM2 U3 L1: Side-by-Side: Replikation erzeugt auftragsbasierte (aus Kundenauftrag, Bestellung, STO, Lieferplan)
   oder lieferbasierte (aus Aus-/Anlieferung) Transportanforderungen; XML-Nachrichten ueber SAP Process Integration oder
   Punkt-zu-Punkt.
6. H2 Vorteile der Auftragsintegration: Planung in TM vor Lieferanlage -> fruehere Prognose kuenftigen Transport- und
   Ressourcenbedarfs; Tendering, Subcontracting und Ausfuehrung auf Basis von Auftraegen; Terminierung von Kundenauftraegen;
   Lieferungen vorschlagen und anlegen nach Datum und Menge des Planungsergebnisses.
7. H2: Lieferintegration: Aus- und Anlieferungen aus LE integrierbar, egal ob TM die Lieferanlage ausgeloest hat; auch wenn der
   zugehoerige Auftrag nicht an TM gesendet wurde.
8. H2: Delivery Proposals: TM kann aus der auftragsbasierten Anforderung einen Lieferungsvorschlag fuer LE erzeugen.
9. H2: Beim Sichern eines integrierten Auftrags/einer Lieferung legt das System Freight Units an oder aktualisiert sie;
   fortlaufende Reaktion auf Aenderungen.
10. H3 (External TM System): OTR-Typen und DTR-Typen im Customizing (Integration > Logistics Integration > External TM System
    Integration > Order-Based/Delivery-Based Transportation Requirement > Define ... Types); bei OTR-Typen relevant: Plan on
    Req/Cnf Qty, Automatic Freight Unit Building, Freight Unit Building Rule, FU Building Rule Condition. Typfindung ueber
    Bedingungen /SCMTMS/OTR_TYPE und /SCMTMS/DTR_TYPE (App Create Condition).
11. H3 Varianten: Auftraege ohne Lieferungen nach TM (Steuerschluessel ohne Lieferkennzeichen); Lieferungen ohne Auftraege
    (Steuerschluessel an Lieferarten, ohne SO-/PO-to-TM).
12. H4: Logistisches Integrationsprofil, gemeinsame Einstellungen: FUB-Regel, Bedingung fuer FUB-Regelfindung, automatische
    FU-Bildung (nach Sichern automatisch oder separat manuell). Auftragsbezogen: Planung auf angeforderte oder bestaetigte
    Mengen; FU-Bildung fuer teilweise vollstaendige Verkaufsbelege; u. a.
13. U20: /SCMTMS/C_LOINT Felder FUB_RULE, FUB_RULE_COND, AUTO_BUILD_FU, PLN_REQ_CNF_QTY (Domaene /SCMTMS/PLN_REQ_CNF_QTY:
    01 Plan on Requested Quantities, 02 Plan on Confirmed Quantities). Profil A001: FUB_RULE TM-FUBR-STANDARD, AUTO_BUILD_FU X,
    PLN_REQ_CNF_QTY 01.

Nicht aufgenommen: Ablauf der "Konsumierung" im Detail (Hilfe nennt nur den Schritt); Inbound-Beispielprozess (nicht gelesen);
Integrationszeitraum fuer Lieferplaene; nJIT; Advanced Shipping and Receiving.
