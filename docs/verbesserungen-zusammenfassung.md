# Karteikarten-App: geplante Verbesserungen (Zusammenfassung zur Analyse)

Stand 15.12.2026. Ausfuehrliche Liste mit allen Belegen: `docs/verbesserungen.md`.
Umgesetzt ist noch nichts. Jeder Punkt wird erst nach Freigabe gebaut, mit Plan vorher.

## Die App in Kuerze

- Lern-App mit Karteikarten, Einzelnutzer. Laeuft als Web-App (Cloudflare Pages) auch auf dem iPhone, dazu Android.
- Technik: Expo/React Native, lokale SQLite-Datenbank auf dem Geraet (expo-sqlite) als Hauptquelle, eigener
  Offline-Abgleich mit Supabase (Warteschlange `sync_outbox`, neuere Aenderung gewinnt, Lernhistorie nur anfuegen).
- Lernlogik: FSRS ueber die Bibliothek ts-fsrs 6.0.1 (Modell FSRS-7), Lernschritte 1 min / 10 min, Zielquote 90 %,
  Lerntag beginnt um 4 Uhr. Knoepfe beim Lernen: Nochmal / Gewusst / Einfach (oder 4 Knoepfe mit Schwer).
- Struktur: Bibliothek mit Abteilung > Regal > Buch > Kapitel > Abschnitt; Buchzustaende "Lerne ich gerade",
  "Pausiert", "Im Regal". Tabs: Schreibtisch, Bibliothek, Statistik, Profil.
- Inhalte: 200 SAP-TM-Lektionen (Karten erst nach dem Lesen der Lektion frei) und Deutsch-Wortschatz B2-C2
  als Vokabelkarten mit Feldern (Artikel, Plural, Beispiel usw.). Dazu Test-Modus und Spiele (Artikel-Spiel).

## Geplante Verbesserungen (nach Prioritaet)

| Nr. | Thema | Problem | Vorschlag | Nutzen | Aufwand |
|---|---|---|---|---|---|
| 1 | Abgleich | Vom Server abgelehnte Aenderungen werden nie erneut gesendet, nur eine Dauermeldung ohne Aktion | Knopf "Erneut senden", Fehlertext anzeigen, ggf. automatisch nach App-Update | hoch | klein bis mittel |
| 2 | Lernlogik | Falsche Antwort im Spiel/Test setzt die Karte auf "Nochmal"; bei neuen Karten zaehlt das gegen das Tageslimit neuer Karten. Test/Spiel filtern keine gesperrten Lektionskarten | Entscheidung offen: (a) neue Karten nicht auf Nochmal setzen, (b) setzen, aber nicht aufs Limit zaehlen, (c) so lassen | hoch | klein |
| 3 | Performance | Kein Index auf `review_logs.reviewed_at`; Lernstapel und Statistik lesen bei jedem Aufbau die ganze Lernhistorie | lokaler Index (nur Geraet) | mittel | klein |
| 4 | Lernmethodik | Zielquote, Lernschritte, Hoechstabstand und Knopfzahl (Schwer) sind gespeichert, aber in der App nicht einstellbar | Bereich "Fortgeschritten" in den Buch-Einstellungen, keine Migration | mittel bis hoch | mittel |
| 5 | Lernmethodik | Keine Erkennung hartnaeckiger Karten (Leech, z. B. 8-mal vergessen), obwohl `lapses` gezaehlt wird | Filter "oft vergessen", Hinweis beim Lernen, optional aussetzen | mittel | klein bis mittel |
| 6 | Lernmethodik | FSRS rechnet mit Standardgewichten, nicht mit der eigenen Lernhistorie | spaeter Parameter aus der Historie berechnen; Werkzeug, Mindestmenge, Lizenz vorher pruefen | erst mit genug Historie | gross |
| 7 | Texte | Offline-Hinweis sagt "Aenderungen koennen nicht gespeichert werden", obwohl offline lokal gespeichert wird | Text "Offline - wird abgeglichen, sobald wieder Netz da ist" | mittel | klein |
| 8 | Texte | Einfuehrungsseiten sind noch Platzhalter der Basis-App | 3 Seiten: Schreibtisch/Bibliothek, Lernen, Offline/Abgleich | gering | klein |
| 9 | Code | Fehler beim Lernen/Test/Spiel werden ohne Protokoll verschluckt | ins vorhandene Fehlerprotokoll schreiben | mittel | klein |
| 10 | Code | Standardwerte der Lerneinstellungen an mehreren Stellen doppelt | eine Quelle (`DEFAULT_CONFIG`) | gering | klein |
| 11 | Code | Ungenutzte Datei der Basis (`core/home/home-screen.tsx`) | entfernen | gering | klein |
| 12 | Code | Grosse Bildschirmdateien (400-590 Zeilen) | Teile auslagern, wenn ohnehin daran gearbeitet wird | gering | mittel |
| 13 | Performance | Jede Schreibaktion laedt alle lokalen Abfragen neu | erst messen, dann entscheiden | unbekannt | mittel |

## Offene Fragen fuer die Analyse

1. Reihenfolge: Passt die Prioritaet (Daten zuerst, dann Lernlogik, dann Texte/Code)?
2. Punkt 2: Welche Variante a/b/c ist lernmethodisch richtig? Soll eine falsche Antwort im Spiel
   (Wiedererkennen per Auswahl) ueberhaupt den FSRS-Zustand aendern, oder nur eine Freitext-Antwort?
3. Punkt 4: Welche Zielquote je Inhalt ist sinnvoll (SAP-Fachwissen vs. Vokabeln)? Sollen Lernschritte frei
   einstellbar sein oder nur aus Vorgaben waehlbar?
4. Punkt 5: Was soll mit einer hartnaeckigen Karte passieren: nur markieren, aussetzen oder zum Umformulieren
   vorschlagen?
5. Punkt 6: Ab wie vielen Bewertungen lohnt eigene FSRS-Optimierung, und mit welchem freien Werkzeug?
6. Fehlt etwas Wichtiges in Uebersicht/Navigation, Datenmodell oder Lernmethodik?
