---
bereich: SAP TM > Technik
lektion: T056 BAdI implementieren
nummer: T056
stufe: 2
quellen: Enhancement Guide TM 9.x Kap. 4.1.2; U20 Mandant 510 (BADI_IMPL, TADIR, ZCL_SCM_TEND_SEND_EMAILS, /SCMTMS/IF_COMMON_BADI)
---

# Lernziel

Nach dieser Lektion kennst du die Schritte, um einen TM-BAdI zu implementieren, und erkennst die Teile einer fertigen Implementierung in U20.

# Zwei Einstiege

In T055 hast du BAdIs gefunden. Implementieren kannst du sie auf zwei Wegen:

1. **IMG**: das zweite Symbol neben dem BAdI-Namen. Darüber springst du auch zu bestehenden Implementierungen.
2. **SE19**: bestehende Erweiterungsimplementierungen bearbeiten oder neue anlegen.

Bis auf das Einstiegsbild sind die Schritte gleich.

# Die Schritte

1. **Enhancement Implementation** (Erweiterungsimplementierung) mit Kurztext angeben. Sie ist der **Container** für alles Weitere.
2. **Paket** wählen und sichern.
3. **BAdI-Implementierung** und **implementierende Klasse** eingeben. Kommst du aus dem IMG, ist die BAdI-Definition schon vorbelegt. Du kannst weitere BAdIs desselben **Enhancement Spots** dazunehmen, z. B. aus `/SCMTMS/TEND` (alle Tendering-BAdIs).
4. Zur **Klasse** navigieren. Ein BAdI kann eine oder mehrere Methoden haben.
5. Die gewünschten **Methoden** implementieren. Tipp: die **Signatur** anzeigen. Sie zeigt, welche Daten hereinkommen und was zurückgegeben werden kann, und führt direkt zu den DDIC-Objekten der Parameter.
6. **Aktivieren**: die Methoden **und** die Enhancement Implementation.

:::pitfall
Beide müssen aktiv sein: Klasse und Enhancement Implementation. Ist nur die Klasse aktiv, läuft die Implementierung nicht.
:::

# Beispiel in U20

Für `/SCMTMS/TEND_SEND_EMAILS` gibt es eine Testimplementierung:

| Teil | Name | Hinweis |
|---|---|---|
| Enhancement Implementation | `ZSCM_IMPL_TEND_SEND_EMAILS` | Objekttyp `ENHO`, "Testerweiterung", Paket `$TMP` |
| BAdI-Implementierung | `ZSCM_TEND_SEND_EMAILS` | in `BADI_IMPL` |
| Klasse | `ZCL_SCM_TEND_SEND_EMAILS` | `FINAL`, Paket `$TMP` |
| Enhancement Spot | `/SCMTMS/TEND` | Objekttyp `ENHS`, "Erweiterungsspot Ausschreibung" |

Die Klasse implementiert drei Interfaces:

- `IF_BADI_INTERFACE`: Kennzeichen jeder BAdI-Klasse.
- `/SCMTMS/IF_EX_TEND_SEND_MAILS`: die eigentlichen BAdI-Methoden, z. B. `DETERMINE_RECIPIENT`, `DETERMINE_SENDER`, `GET_TEXT`, `VALIDATE_TRIGGERS`.
- `/SCMTMS/IF_COMMON_BADI`: Methode `SET_BADI_WORK_MODE`.

`/SCMTMS/IF_COMMON_BADI` definiert drei Konstanten für den Work Mode:

| Konstante | Wert |
|---|---|
| `GC_MODE_STANDARD_LOGIC_ONLY` | `S` |
| `GC_MODE_MODIFY_STAND_RESULTS` | `M` |
| `GC_MODE_CUSTOMER_LOGIC_ONLY` | `C` |

Die Namen passen zu T055: eigenes Verhalten zusätzlich zum Standard oder anstelle des Standards. Wie TM die Modi zur Laufzeit auswertet, ist hier nicht geprüft.

# Quiz

:::quiz
Frage: Wofür dient die Enhancement Implementation?
- [x] Sie ist der Container für die weiteren Implementierungsschritte
- [ ] Sie enthält den Quelltext der BAdI-Methoden
- [ ] Sie ersetzt den Enhancement Spot
:::

:::quiz
Frage: Was muss am Ende aktiv sein?
- [ ] Nur die Methoden der Klasse
- [ ] Nur die Enhancement Implementation
- [x] Die Methoden und die Enhancement Implementation
:::

:::quiz
Frage: Welche Transaktion nutzt man statt des IMG zum Implementieren?
- [ ] SE18
- [x] SE19
- [ ] SE80 nur mit Spot
:::

# Quellen

- Enhancement Guide TM 9.x, Kap. 4.1.2 "Implementing a BAdI".
- U20 Mandant 510: `BADI_IMPL`, TADIR (`ZSCM_IMPL_TEND_SEND_EMAILS`, `/SCMTMS/TEND`), Klasse `ZCL_SCM_TEND_SEND_EMAILS`, Interface `/SCMTMS/IF_COMMON_BADI`.

## Karte
Frage: Auf welchen zwei Wegen startet man eine BAdI-Implementierung in TM?
Antwort: Direkt aus dem IMG (zweites Symbol neben dem BAdI-Namen) oder mit SE19.
Quelle: Enhancement Guide 4.1.2

## Karte
Frage: Was ist der erste Schritt einer BAdI-Implementierung aus dem IMG?
Antwort: Eine Enhancement Implementation mit Kurztext angeben; sie ist der Container für die weiteren Schritte.
Quelle: Enhancement Guide 4.1.2

## Karte
Frage: Was fragt das System nach der Enhancement Implementation ab?
Antwort: Das Paket, in dem die Implementierung gespeichert wird.
Quelle: Enhancement Guide 4.1.2

## Karte
Frage: Welche zwei Namen gibt man danach ein?
Antwort: Die BAdI-Implementierung und die implementierende Klasse.
Quelle: Enhancement Guide 4.1.2

## Karte
Frage: Kann eine Enhancement Implementation mehrere BAdIs enthalten?
Antwort: Ja, man kann weitere BAdI-Definitionen desselben Enhancement Spots wählen, z. B. aus `/SCMTMS/TEND`.
Quelle: Enhancement Guide 4.1.2

## Karte
Frage: Warum lohnt es sich, beim Implementieren die Methodensignatur anzuzeigen?
Antwort: Sie zeigt Eingangs- und Rückgabedaten und führt direkt zu den DDIC-Objekten der Parameter.
Quelle: Enhancement Guide 4.1.2

## Karte
Frage: Was muss aktiviert werden, damit eine BAdI-Implementierung läuft?
Antwort: Die Methodenimplementierungen und die Enhancement Implementation; beide müssen aktiv sein.
Quelle: Enhancement Guide 4.1.2

## Karte
Frage: Welcher Objekttyp ist eine Enhancement Implementation wie `ZSCM_IMPL_TEND_SEND_EMAILS` in U20?
Antwort: `ENHO` (in U20 "Testerweiterung /SCMTMS/TEND_SEND_EMAILS", Paket `$TMP`).
Quelle: U20 Mandant 510 (TADIR)

## Karte
Frage: Welcher Objekttyp ist der Enhancement Spot `/SCMTMS/TEND`?
Antwort: `ENHS`, Beschreibung "Erweiterungsspot Ausschreibung".
Quelle: U20 Mandant 510 (TADIR)

## Karte
Frage: Welche drei Interfaces implementiert die Klasse `ZCL_SCM_TEND_SEND_EMAILS`?
Antwort: `IF_BADI_INTERFACE`, `/SCMTMS/IF_EX_TEND_SEND_MAILS` und `/SCMTMS/IF_COMMON_BADI`.
Quelle: U20 Mandant 510 (ZCL_SCM_TEND_SEND_EMAILS)

## Karte
Frage: Nenne zwei Methoden des BAdI-Interfaces `/SCMTMS/IF_EX_TEND_SEND_MAILS`.
Antwort: Z. B. `DETERMINE_RECIPIENT` und `DETERMINE_SENDER` (weitere: `GET_TEXT`, `VALIDATE_TRIGGERS`, `BUNDLE`).
Quelle: U20 Mandant 510 (ZCL_SCM_TEND_SEND_EMAILS)

## Karte
Frage: Welche Methode und welche Work-Mode-Werte hat `/SCMTMS/IF_COMMON_BADI`?
Antwort: `SET_BADI_WORK_MODE`; Konstanten `S` (Standard Logic Only), `M` (Modify Standard Results), `C` (Customer Logic Only).
Quelle: U20 Mandant 510 (/SCMTMS/IF_COMMON_BADI)
