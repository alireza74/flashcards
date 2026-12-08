# Faktennotiz P019 Inkompatibilitaeten (03.12.2026)

Kurs A = S48600 U4 L2, Kurs B = S4TM2 U3 L3.

1. Inkompatibilitaeten: Regeln, wann Ladungen in einem Frachtauftrag zusammengefasst werden duerfen und wann nicht; neben Kapazitaet viele Faktoren. Beispiel: gekuehlt nicht mit gefroren (Temperatur als Attribut). (A, B)
2. Beispiele: FE mit verschiedenen Incoterms nicht zusammen; Container bestimmter Equipmentart passt nicht auf bestimmte Ressource; Kuehlware nur mit passendem Transportmittel; Transportmittel nicht an Lokation ohne passende Laderampe entladbar; Seitenentladung nur wo moeglich; Fahrer ohne Fuehrerschein kein Gefahrgut/Lkw. (A)
3. Wirken mit Bedingungen bei FE-Bildung, Transportplanung, Transportvorschlaegen, Spediteurauswahl. (A, B)
4. Inkompatibilitaetsdefinition: Gueltigkeitsbereich = Inkompatibilitaetsbereich + Inkompatibilitaetsart. (A, B)
5. Bereiche (Kurs: "vier"): automatische und manuelle Planung (frueher VSR), FE-Bildung, Spediteurauswahl, Liefervorschlaege. (B; A nennt sie mit Nummern 01, 04, 05, 07)
6. Arten von SAP geliefert, nennen die Objekte: FE-FE, FE-Fahrzeug, FE-Umladelokation, Spediteur-Transportauftrag. (A, B)
7. Reaktion fuer manuelle und automatische Planung: ignorieren, Warnung, darf nicht verletzt werden. (A, B)
8. Zwischen zwei Attributen zweier BOs: zwei Bedingungen + relevante Ergebnisse; inkompatibel, wenn Bedingungsergebnisse passen. (A, B)
9. "Nur identische Werte": eine Bedingung, zwei Instanzen desselben BO (z. B. zwei FE); inkompatibel, wenn Werte verschieden. (A, B)
10. Inkompatibilitaetseinstellungen: pflegbar in Planungsprofilen, Spediteurauswahleinstellungen, Lieferprofilen, FUB-Regel. Planungsprofile: wann Verletzung erlaubt (manuell, VSR, Hintergrund). Einstellungen buendeln mehrere Definitionen; nur gleicher Bereich kombinierbar. (A, B)
11. U20 /SCMTMS/D_INCOMP "Wurzelknoten Inkompatibilitaetsdefinition": INCOMP_ID, INCOMP_AREA "Inkompabilitaetsbereich", INCOMP_PAIR "Inkompatibilitaetsart", COND_A/COND_B "Bedingung", COND_VALUE_A/B "Ergebnis relative Bedingung", SELF_COMPATIBLE "Nur identische Werte", MANUAL_ACTION/AUTOMATIC_ACTION "Reaktion bei Verstoss", EQUI_RES_VALIDITY "Gilt fuer Fahrzeugarten oder Fahrzeugressourcen". Einstellungen: /SCMTMS/D_INCSRO "Wurzelknoten Inkompatibilitaetseinstellungen".
12. U20 Domaene /SCMTMS/INCOMPATIBILITY_AREA: 01 Automatische Planung und Manuelle Planung, 04 Frachteinheitsbildung, 05 Spediteurauswahl, 07 Liefervorschlag.
13. U20 Domaene /SCMTMS/INCOMP_ACTION: I ignorieren, W Warnung bei Verletzung, H nicht verletzen.
14. U20 Domaene /SCMTMS/INCOMPATIBILITY_PAIR (Auszug): 01 FE-FE (Fahrzeugebene), 02 FE-FE (Ladeabteilebene), 03 FE-FE (Transportmittelkombination), 04 FE-Fahrzeugressource/Fahrzeugart, 05 FE-Umladelokation, 06 FE-Ladeabteil, 07 Fahrzeug-Fahrzeug, 08 Fahrzeug-Lokation (Aufenthaltsebene), 09 Fahrzeug-Lokation (Lade-/Entladeebene), 10 Fahrzeug-/TM-Kombination-Lokation, 11 FE-Frachtbuchung, 12 FE-Transporteinheitressource, 28 FE-Fahrer, 53 FE-FE, 81 Spediteur-Transportauftrag, 82 TA-TA, 51/52 Transportanfragekopf/-position.
15. U20 Bedingungsarten fuer Inkompatibilitaeten (/SCMTMS/C_CONDTT): /SCMTMS/INC_FU Frachteinheit, INC_RESOURCE Ressource, INC_RES_COMP Ressourcenladeabteil, INC_RES_MTR Ressourcen-TM-Komb., INC_LOCATION Lokation, INC_CARRIER Spediteur, INC_DRIVER Fahrer, INC_TBO Frachtbuchung, INC_TO Transportation Order, INC_TU Transporteinheit.
16. U20 Daten: INCO_VERHEHRSZWEIG (Bereich 01, Art 01, nur identische Werte X, manuell H, automatisch H); INCO_VBED (01/01, X, manuell W, automatisch H); ZINCO_LIEFER "Inkompatibilitaet Lieferungserstellung" (07/53, X, H/H); Z_INK_SERVGRD "Inkompatibilitaet Servicegrad_Container" (01/12).
17. U20 TSTCT: /SCMTMS/WD62A/B/C Inkompatibilitaet anlegen/bearbeiten/anzeigen; /SCMTMS/WD63A/B/C Inkompatibilitaetseinstellungen anlegen/bearbeiten/anzeigen.
