# Lektionen (Eingang)

Hier landen die Kartendateien aus den Lektionen (`fachkarten-JJJJ-MM-TT-<lektion>.md`).
Format und Prompt: `docs/fachkarten-prompt.md`.

Senden (im Ordner `frontend`):

```
npm run cards:send
```

Das Skript zeigt zuerst, was es tun wuerde (neue Bereiche, neue Karten, uebersprungene Duplikate),
fragt nach und verschiebt gesendete Dateien nach `gesendet/`.

Vorher pruefen (ohne Anmeldung): `npm run cards:check -- ../lektionen/<datei>.md`.

Bilder (nur eigene Screenshots, png/jpg/webp, hoechstens 2 MB) liegen in `bilder/` und werden in der Lektion
mit `![Bildunterschrift](bilder/name.png)` eingebunden.
