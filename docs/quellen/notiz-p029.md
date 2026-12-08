# Faktennotiz P029 Lieferungen ausloesen, anlegen, verwalten (05.12.2026)

Quellen: Kurs S4TM2 U3 L4 "Trigger, Create, and Manage Deliveries" (Cache s4tm2-u3-l4.txt); SAP-Hilfe S/4HANA 2025 FPS02:
H1 "Creation of Deliveries from TM" (loio 6b36bae69da148cda17f154750574b76, hilfe-6b36.txt);
H2 "Creation of Delivery Proposals" (interne TM-Integration, loio 36f56df518d34f95b56582784dc6b056, hilfe-36f5.txt);
H3 "Creation of Delivery Proposals" (External TM System, loio 419c0b5ae50c4819b5e4c7dc69d050eb, hilfe-419c.txt); U20 Mandant 510.

1. Kurs: Auftrag oder Lieferung als Start haengt von Kundenanforderungen ab. Laufen vor dem Transport andere Versandaktivitaeten,
   eher lieferbasiert; werden Waren mit allen Versandaktivitaeten verkauft, ist der Auftrag die Basis. Fortsetzung danach gleich.
2. Kurs: Zwei Szenarien: Order Integration with Delivery Proposal (TM fuehrt), Delivery Integration without Delivery Proposal
   (SD/MM fuehrt Lieferanlage und Konsolidierung).
3. Kurs: Mit Liefervorschlag: Auftrag in SD/MM, Integration in TM, FUs automatisch; nach Planung auf Frachtauftraegen ist das
   Lieferdatum bekannt; zurueck an SD/MM, dort entstehen die Lieferungen. TM schlaegt vor, SD/MM entscheidet, wie angelegt wird.
4. Kurs/H1: Ein Vorschlag besteht aus Gruppen von FUs, die zusammen geliefert werden koennen.
5. Kurs/H2: Datenherkunft: Termine aus Frachtauftrag/Frachtbuchung, ohne diese aus den FUs; Mengen aus den FUs;
   Belegreferenzen (z. B. Auftragsnummer) aus dem Auftrag bzw. der auftragsbasierten Anforderung.
6. Kurs: Lieferprofil optional, aber sinnvoll zur Wiederverwendung; regelt, ob/wie FUs in einen Vorschlag konsolidiert werden
   und welche nicht. Fiori: Profiles and Settings -> Create delivery profile.
7. Kurs: Option "fixieren": nach Uebergabe per Vorschlag kann das Planungsergebnis in TM nicht mehr geaendert werden.
   Inkompatibilitaeten im Lieferprofil verhindern, dass bestimmte FUs/Positionen in einen Vorschlag kommen.
8. Kurs: Nach dem Senden entstehen die Lieferungen; TM erhaelt Status der Lieferanlage.
9. Kurs: Ohne Liefervorschlag: Auftrag loest TM nicht aus; FUs erst nach Lieferanlage; FUs bilden Splits/Konsolidierungen aus
   SD/MM ab; Planung beeinflusst Lieferdatum nicht mehr; Termine in der FU sind harte Restriktionen.
10. H1: Vorschlag basiert auf Planungsergebnis (Konsolidierung, Termine; Ressourcenverfuegbarkeit, Transportdauern). TM kann
    Lieferanlage auch vor der Planung ausloesen.
11. H1: LE legt Aus- oder Anlieferungen an; LE kann weiter splitten (zusaetzliche Splitkriterien), aendert aber die von TM
    vorgeschlagenen Termine nicht und fasst Vorschlaege nicht zusammen.
12. H1: Fixierung erfolgt bei Vorschlagserstellung, wenn das Lieferprofil es verlangt; sonst nicht.
13. H2 Voraussetzungen: FUs zum SD/MM-Auftrag vorhanden; Auftrag nicht liefergesperrt; Lieferung erwartet (Steuerschluessel mit
    TM-relevanten Lieferungen); optional Selektions- und Lieferprofil; fuer Senden aus dem Frachtauftrag: Lieferprofil an der
    Frachtauftragsart (Customizing TM > Freight Order Management > Freight Order > Define Freight Order Types); abweichende
    Ist-Mengen: im Logistics Integration Profile aktivieren.
14. H2: Hintergrund: Programm /SCMTMS/DLV_BATCH, Selektionskriterien oder Selektionsprofile, optional Lieferprofil; legt
    Vorschlaege und Lieferungen an. Voraussetzung: fuer die FUs noch kein Vorschlag (auch keiner mit fehlgeschlagener Lieferung).
    H3 (Side-by-Side): wurde fuer eine FU schon ein Vorschlag gemacht ohne DTR, nur interaktiv neu.
15. H2 interaktiv: App Delivery Proposal Builder (Profile -> Belegliste -> Vorschlaege, vor Anlage pruefbar); App Freight Orders -
    Worklist, Drucktaste Create Deliveries (Liste der FUs, Auswahl); Transportation Cockpit nach Planung, Drucktaste Create
    Delivery Proposals. H3: im Frachtauftrag Follow Up > Send Delivery Proposals to ERP, ohne Pruefung, nach Lieferprofil der
    Frachtauftragsart.
16. H2 Konsolidierung: je Vorschlag nur ein Frachtauftrag/eine Frachtbuchung; FUs verschiedener Auftraege koennen zusammen,
    wenn sie im selben FO liegen; FUs eines Auftrags auf mehreren FOs -> mehrere Lieferungen. Auftragskombination nicht erlaubt
    -> nicht mit anderen Auftraegen. Gleich sein muessen: Quell- und Zielort, Incoterms, Versandbedingungen, Belegart,
    Start- und Zielstopp (wenn geplant).
17. H2: Ungeplant (kein FO) -> Vorschlaege nach Lieferprofil.
18. H2 Einteilungen: LE verbraucht Einteilungen chronologisch; TM schlaegt keine Lieferung fuer eine Einteilung vor, solange eine
    fruehere Einteilung derselben Position nicht vorgeschlagen ist; solche FUs werden ausgeschlossen.
19. H2 Sperren: Lieferprofil kann FUs/FOs mit Planungs- und/oder Ausfuehrungssperre ausschliessen; FO-Sperren nur geprueft, wenn
    im FO-Kontext gestartet (FO-POWL, FO-UI, FO-Selektionsprofil im Report), sonst nur FU-Sperren.
20. H2 Schuettgut: Ist-Volumen/-Gewicht im Frachtauftrag erfasst; weicht es ab, Vorschlag mit Ist-Mengen; keine FU-Splits.
21. U20: Programm /SCMTMS/DLV_BATCH "Lieferungen in ERP anlegen", gleichnamige Transaktion "Liefervorschlagserstellungs-Programm",
    Paket /SCMTMS/BATCH.
22. U20: Struktur /SCMTMS/S_DLVPROF_ROOT (Paket /SCMTMS/PLN_DLV): FIX_PLN_RESULTS, INC_SET_UUID (Inkompatibilitaetsbereich 07),
    DLV_CREATION, FLTR_BLOCKED_FOR_PLN, FLTR_BLOCKED_FOR_EXE, AGGR_ORDITEMS, INCL_RETURN_ITEM, PACKAGE_TRANSFER.
23. U20: Domaene /SCMTMS/DLV_CREATION "Delivery Creation Prior to Planning": 01 je Freight Unit, 02 je Auftragsposition, 03 je Auftrag.

Nicht aufgenommen: BOM-Regeln (H2, Spezialfall); Belegehierarchien mit Transportation Units (H2, lang); Bedeutung von AGGR_ORDITEMS,
INCL_RETURN_ITEM, PACKAGE_TRANSFER (nur Feldnamen, keine Doku gelesen); Hilfe "Delivery Profile" nicht gelesen.
