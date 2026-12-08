# Faktennotiz P014 Transportation Lanes (03.12.2026)

Kurs A = S48600 U3 L4 (s48600-u3-l4.txt), Kurs B = S4TM2 U2 L2 (s4tm2-u2-l2.txt).

1. Lane = Beziehung zwischen zwei Lokationen, zwei Zonen oder Lokation/Zone; drueckt direkte Erreichbarkeit fuer ein bestimmtes Transportmittel aus. Frachtfuehrer optional zuordenbar. (A, B Z.138)
2. Zonen als Start/Ziel reduzieren Zahl der Lanes erheblich. (A, B Z.139)
3. Lane zeigt nur in eine Richtung; Gegenrichtung = eigene Lane. (A, B Z.140)
4. Lane steuert: welche Lokation an welche Ware weiterleiten kann; welches Transportmittel; welcher Frachtfuehrer ein Fahrzeug stellen kann. (A)
5. Typisch auf Zonenebene gepflegt; definiert durch Start/Ziel, Richtung, verfuegbare Transportmittel, optional Frachtfuehrer je Transportmittel. Pflege einzeln oder Massenpflege. (A)
6. Anlagearten: Tr.Lane (Start/Ziel), Intra-Zone-Lane (eine Zone), Lokations-Lane (eine Lokation), Massenpflege (Anlegen durch Kopieren einer Lane). (A)
7. Transportmittel-Zuordnung: Attribute wie Dauer, Distanz, Kosten. (A)
8. Frachtfuehrer-Zuordnung ueber das Transportmittel; Attribute je Kombination: Transportkosten, Prioritaet, Geschaeftsanteil (share of business), Kapazitaet fuer Transportallokation. (A)
9. Mindestens ein Transportmittel noetig; fuer automatische Frachtfuehrerauswahl muessen Frachtfuehrer an Transportmitteln haengen. (A, Note)
10. Trade Lane: Verkehrsart/Transportmittel, Richtung mit Orientierung (Inbound, Outbound, From, To, Within, Along), Start, Ziel; abstrakte Klassifikation, keine Verbindung zwischen Netzknoten. Kein direkter Link zur Transportation Lane; ersetzt sie nicht. Beispiele: Hamburg -> New York, innerhalb Deutschland, alle, die Bayern verlassen. Hierarchie und Ueberlappung moeglich. Heute eigenes Stammdatenobjekt mit Arbeitsvorrat und Verwendungsnachweis. (A, B Z.141-146)
11. DDD: Lane speichert Distanz und Dauer je Transportmittel. Standard: Luftlinie mit Erdkruemmung plus transportmittelspezifischer Abweichungsfaktor. Genauer: externes GIS. Zwei Optionen: Shortest Distance Calculation, Precise Distance Calculation (GIS). Hinweise 1685381, 2711181. (A)
12. Ohne GIS: Durchschnittsgeschwindigkeit am Transportmittel + Distanz der Lane -> Dauer; Distanzfaktor = Verhaeltnis Luftlinie zu gefahrener Strecke. (B Z.186-188)
13. U20 TSTCT: /SCMTMS/TL5 "Transportbeziehungen definieren"; /SAPAPO/TR_CD_TLANE "Aenderungsbelege Transportbeziehung". Deutscher Systembegriff: Transportbeziehung.
14. U20 DD02T: /SAPAPO/TRM "Transportmittel fuer Tranportbeziehungen", /SAPAPO/TRMCARR "Transportdienstleister an Transportbeziehungen".
15. U20 DD03M Feldtexte: TRM LOCFR/LOCTO Lokations-ID, TTYPE Transportmittel, DIST TranspDistanz, DURAT Transportdauer, USAGE_CARRSEL "Relevant fuer TDL-Auswahl"; TRMCARR PARTNER Geschaeftspartner, CARRPRIO "Prioritaet TDL", BUSNSSHARE Geschaeftsanteil, CARRCOST "Kosten des Trsp.-dienstl.".
16. U20 Daten: Lane SP_A001 (1003) -> ZIP_ZONE_1 (1005), TTYPE 0001 "Lastwagen", Frachtfuehrer 0017386001; SP_A001 -> DE NORD mit zwei Transportmitteln Z020 "Container Anhaenger" und Z002 "Motorwagen WB" (zwei Zeilen in /SAPAPO/TRM). LOCFR/LOCTO sind LOCIDs aus /SAPAPO/LOC.
