# Faktennotiz T024 Properties (04.12.2026)

Quellen: EG 3.4.1 (eg.txt Z. 2786-2965); U20 Mandant 510; T019 (notiz-t019.md Fakt 7-9).

1. EG: Jeder BO-Knoten hat einen zugehoerigen Property-Knoten mit Property-Informationen fuer Knoten, Knotenattribute,
   Actions, Action-Parameter, Assoziationen und Assoziationsparameter. Name meist wie der Knoten mit Postfix _PROPERTY.
   U20 /SCMTMS/IF_TOR_C sc_node: ROOT und ROOT_PROPERTY (auch ASSIGNMENT_ROOT_PROPERTY, ASSIGNMENT_STOP_PROPERTY ...).
2. EG: Properties steuern z. B. das Verhalten eines Attributs an der Oberflaeche; Read-Only -> nicht eingabebereit;
   Mandatory -> Attribut muss einen Wert haben.
3. EG-Properties: Enabled (nutzbar oder gar nicht), Read-Only (nur anzeigen), Mandatory (muss Wert haben),
   Create-Enabled (neue Instanzen anlegbar, auch per Assoziation), Update-Enabled (aendern), Delete-Enabled (loeschen).
   (EG-Tabelle zu Mandatory-Semantiken spaltenverwuerfelt, nicht uebernommen.)
   Werte in /BOBF/IF_CONF_C: E, R, M, C, U, D (notiz-t019 Fakt 8).
4. EG: Statisch (Designzeit, beim Modellieren) oder dynamisch (Laufzeit). Statische koennen von dynamischen
   ueberstimmt werden ("default property values"); finale statische Properties nicht.
5. EG: Sperrabhaengige dynamische Properties: implizit Read-Only, wenn der Benutzer keine Sperre auf der Entitaet hat.
   Anwendungsspezifische dynamische Properties setzen Property-Determinationen. Property-Knoten tragen die dynamischen
   Properties zur Laufzeit, sind transient. Quellen-Konstanten STA, DYN, LOC, SUB u. a. (notiz-t019 Fakt 9).
6. EG Statische Properties: an Knotenkategorie (Node Category) gebunden; Standard-Knotenkategorie mit gleichem Namen
   wie der Knoten; in TM selten mehrere genutzt, stattdessen Attribute wie TRQ_TYPE, TRQ_CAT am TRQ-Root.
   Pflege in /BOBF/CONF_UI (Knotenkategorien in der Liste der Node Elements).
   U20 TSTCT: /BOBF/CONF_UI und BOBF "BOPF: Business Object Configuration".
7. EG Dynamisch: Enabled -> Entitaet fuer Anfragen nutzbar. Knotenattribute: Read-Only oder Mandatory; Mandatory
   muss vor dem Sichern einen Wert haben, nicht schon beim Anlegen des Knotens.
   Assoziation Create-Enabled: Kind-Instanzen (z. B. Item) werden ueber die Kompositions-Assoziation angelegt;
   steht deren Create-Enabled auf false, ist Anlegen nicht moeglich.
   Knoten Update-/Delete-Enabled. Dynamische Properties werden nicht persistiert.
8. EG: Flag "Sub Tree Properties Used" in der Knotenkonfiguration propagiert Create/Update/Delete-Enabled auf den
   Teilbaum; nicht durch andere dynamische Properties ueberschreibbar.
   U20 /BOBF/IF_LIB_H_SET_PROPERTY Doku set_nodesubtree_*: nur klassische BOPF-BOs, nicht CDS-basierte;
   Voraussetzung: in Tx BOBF am Root Checkbox "Subtree Properties used" (Abschnitt Node Settings).
9. EG Property-Determination: je Knoten mit dynamischen Properties; Property-Knoten als Request Node; keine
   Triggerbedingung; Zeitpunkt Before Retrieve. U20 /BOBF/IF_CONF_C SC_TIME_BEFORE_RETRIEVE = 'B'.
10. EG: Hilfsklasse /BOBF/CL_LIB_H_SET_PROPERTY. U20: "Helper class for use in Property Determinations", FINAL,
    implementiert /BOBF/IF_LIB_H_SET_PROPERTY mit Aliasen; CONSTRUCTOR is_context TYPE /BOBF/S_FRW_CTX_DET,
    io_modify TYPE REF TO /BOBF/IF_FRW_MODIFY. Methoden: set_action_enabled, set_association_create_enabled,
    set_association_enabled, set_attribute_enabled, set_attribute_mandatory, set_attribute_read_only,
    set_node_delete_enabled, set_node_update_enabled, set_nodesubtree_change/create/delete/update_enabled.
11. U20 set_attribute_mandatory/read_only/enabled: iv_attribute_name TYPE string, iv_key TYPE /bobf/conf_key,
    iv_value abap_bool DEFAULT abap_true. set_action_enabled: iv_action_key; set_association_*: iv_association_key.
12. EG-Beispiel: Execute einer Property-Determination am TOR-Root, LABELTXT Pflicht; Helfer mit is_context, io_modify
    aus Execute; Schleife ueber Instanzschluessel, set_attribute_mandatory( iv_attribute_name =
    /scmtms/if_tor_c=>sc_node_attribute-root-labeltxt, iv_key, iv_value = abap_true ).
    U20: LABELTXT als Attributkonstante in /SCMTMS/IF_TOR_C vorhanden.
13. EG: Anwendung: kundeneigene Erweiterungsfelder abhaengig vom Wert eines anderen Attributs (z. B. Status) zur Pflicht machen.

Nicht aufgenommen: EG-Matrix "welche Entitaet welche dynamische Property" (Tabelle verwuerfelt); zwei Mandatory-Semantiken
(Zuordnung im Text unklar); keine konkrete TM-Property-Determination in U20 nachgesehen.
