# Notiz P086 Sonderfunktionen im Frachteinkauf (11.12.2026)

Quelle: `s4tm3-u6-l4.txt` (S4TM3 U6 L4 understanding-special-functions-in-freight-procurement). Comparison Cockpit, Restriktionen, Award: in P085.

1. Endergebnis des SFP: optimale Erzeugung von Freight Agreements; der Optimizer hilft, optimale Geschaeftsanteile (business shares) je Request Item festzulegen.
2. Der Optimizer schlaegt Target Shares vor; daraus wird der geschaetzte Gesamtaufwand (estimated total spend) je Frachtfuehrer und Request Item berechnet.
3. Spend-Schaetzung geht auch getrennt von der Target-Share-Ermittlung; Target Shares koennen manuell ueberschrieben werden, um den Spend je Frachtfuehrer und Item zu simulieren.
4. Fiori: Contract Management > Create/Edit Freight Agreement RFQ Master.
5. Target Share Strategies schraenken die Optimizer-Berechnung ein; Strategien enthalten Conditions (Restriktionen). SPRO: Transportation Management > Master Data > Agreement RFQs and Quotations > Define Target Share Strategies.
6. Condition-Parameter je Condition: Incumbent (Kennzeichen), Maximum business share, Minimum business share, Maximum number of carriers, Minimum number of carriers.
7. In der RFQ-Art legt man fest, ob der Optimizer ein Item oder alle Items verarbeitet; sie enthaelt die Zuordnung Agreement-Art zu Freight-Agreement-RFQ-Art.
8. Target-Share-Optimierung beruecksichtigt Ratentabellenwerte, indem eine simulierte Freight Order angelegt und berechnet wird.
9. Wiederholbar fuer viele Szenarien mit verschiedenen Strategien oder Conditions; weitere Strategie mit Insert; dieselbe Strategie mehrfach mit verschiedenen Strategy Versions; Conditions mit Insert > Conditions.
10. Run Optimizer berechnet Target Shares je Frachtfuehrer; Simulate Estimate Spend berechnet den Spend je Frachtfuehrer und Strategie.
11. Strategy Spend Comparison Graph vergleicht Geschaeftsanteile und Gesamt-Spend der Strategieversionen; Optimierung, Simulation und Vergleich je RFQ-Item oder fuer den ganzen RFQ.
12. Nach Analyse: Accept Preferred Strategy; RFQ-Status wird Awarded.
13. Target Rates: Verlader will Antworten nur in akzeptablem Bereich; er kann Zielraten in Ratentabellen und Calculation Sheet beim Veroeffentlichen des RFQ dem Frachtfuehrer zeigen.
14. Target Rates stehen im Abschnitt Agreement RFQ Calculation Sheet Items und in der Ratentabelle des Items; je Kostenzeile Zielwert mit Toleranzbereich.
15. Target Rate = maximal akzeptable Rate fuer die Transportleistung. Checkbox Publish Target Rate: Frachtfuehrer sieht die Zielrate beim Veroeffentlichen des Einzel-RFQ. Customizing: Transportation Management > Master Data > Agreement RFQs and Quotations > Define Freight Agreement RFQ Types.
16. Bonus-Malus: Leistungsdaten des Frachtfuehrers beeinflussen den Einkauf; gute Leistung im Vorjahr -> Bonus, Optimizer gibt hoeheren Target Share; schlechte -> Malus (Strafe), kleinerer Target Share.
17. Leistungskennzahlen (carrier performance scores) kommen aus SAP BW.
18. Kennzeichen in der Customizing-Aktivitaet Define Target Share Strategies aktiviert Bonus-Malus.
19. BAdI im Bereich Freight Agreement RFQ (Komponente TM-FRA-RFQ): Logik, um Frachtfuehrer fuer vergangene Leistung in einer Trade Lane im Optimizer zu belohnen oder zu bestrafen; Optimizer beruecksichtigt erst Strategy Conditions und Restriktionen, dann Bonus/Malus. Beispiel: Historie von Verspaetungen -> 10 % Zusatzkosten auf die angebotenen Kosten. Methode GET_BONUS_MALUS_VALUE. (BAdI-Name im Kurs nicht genannt.)
20. Bonus-Malus-Werte im Carrier-Bereich des Freight RFQ; im Optimizer-Lauf fuer das Carrier Ranking im Comparison Cockpit beruecksichtigt; sie aendern Target Share und Rangposition.
21. U20 510 (11.12.2026): BAdI-Definition /SCMTMS/SET_BONUS_MALUS "BAdI: Bonus-/Malus-Wert aus SAP NetWeaver BW", Spot /SCMTMS/ES_RFQ, Paket /SCMTMS/FO_FRGHT_AGREEMNT_BO;
    Interface /SCMTMS/IF_EX_BONUS_MALUS mit Methode GET_BONUS_MALUS_VALUE; Standard-Implementierung /SCMTMS/EI_SET_BONUS_MALUS, Klasse /SCMTMS/CL_SET_BONUS_MALUS.
    Datenelement /SCMTMS/ENABLE_BONUS_MALUS "Bonus/Malus aktivieren".
