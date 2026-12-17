# Notiz T046 Feld-Erweiterung transient

EG = Enhancement Guide TM 9.x. U20 = Mandant 510, 10.12.2026.

1. EG 3.3.1 (eg.txt Z. 1711-1713): Transient Structure enthaelt die transienten Attribute eines Knotens: nicht persistiert, nur zur Laufzeit gefuellt und benutzt.
2. EG 3.3.1 (Z. 1724-1728): Persistente Erweiterungsfelder kommen per Append an den Extension Include; Felder, die nur zur Laufzeit relevant sind, in den entsprechenden transienten Extension Include.
3. EG 3.3.4 (Z. 1884-1885): Schritt 2: Doppelklick auf den Transient Extension Include, um Felder anzulegen, die nur zur Laufzeit benutzt und nicht auf der DB gespeichert werden. Schritte 1, 3, 4 wie persistent (T045).
4. EG 3.3.4 (Z. 1909-1914): Nach den vier Schritten sind die Felder Teil von Knotenstrukturen, Tabellentypen und der DB-Tabelle (letzteres nur bei persistentem Include). Transiente und persistente Felder sind in weiteren Erweiterungen nutzbar (Logik, UI, Services).
5. EG 3.3.10 (Z. 2358-2365): Determination-Muster "Fill transient attributes of persistent nodes (After Loading)": laeuft automatisch, bevor der Consumer erstmals auf ein transientes Attribut des Knotens zugreift (initiale Ableitung), und nach jeder Aenderung einer Knoteninstanz (Neuberechnung, wenn sich das Quellattribut geaendert hat). Diese Determinations leiten Werte transienter Attribute ab.
6. EG 3.3.10 (Z. 2367-2371): Beispiel: Volumen einer Freight-Order-Position aus Laenge, Breite, Hoehe und Menge; Volumen ist transientes Attribut des Item-Knotens, per Determination beim Laden berechnet.
7. U20 /BOBF/OBM_NODE: einziger /SCMTMS/-Knoten mit EXT_INCL_NAME_T ist /SCMTMS/TRQ ROOT: EXT_INCL_NAME /SCMTMS/INCL_EEW_TRQ_ROOT, EXT_INCL_NAME_T /SCMTMS/INCL_EEW_TRQ_ROOT_TR, DATA_DATA_TYPE /SCMTMS/S_TRQ_ROOT, DATA_DATA_TYPE_T /SCMTMS/S_TRQ_ROOT_TR, DATA_TYPE /SCMTMS/S_TRQ_ROOT_K, DATABASE_TABLE /SCMTMS/D_TRQROT, DATA_TABLE_TYPE /SCMTMS/T_TRQ_ROOT_K. TOR ROOT: kein transienter Include (T045).
8. U20 DD03L (aktiv): /SCMTMS/INCL_EEW_TRQ_ROOT_TR ist per .INCLUDE in /SCMTMS/S_TRQ_ROOT_TR und /SCMTMS/S_TRQ_ROOT_K eingebunden (dazu generierte /FBI/-Strukturen), nicht in /SCMTMS/D_TRQROT.
9. U20 DD02L: kein aktives Append mit SQLTAB /SCMTMS/INCL_EEW_TRQ_ROOT_TR (leer).

Nicht aufgenommen: Bedeutung der /FBI/ABIF...-Strukturen (nicht geprueft); Feld TRANSIENT in /BOBF/OBM_NODE (Knotenflag, nicht Thema); Implementierung der Determination; UI-Anzeige transienter Felder (Kap. 5).
