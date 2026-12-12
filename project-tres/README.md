# tres — Kartenfarben-Duell

Ein Shedding-Kartenspiel für den Browser: 1 Mensch gegen 1–3 Bots, gespielt mit Farbe,
Zahl und Sonderkarten. Reines HTML/CSS/JS, kein Build, kein Backend.

## Starten

`index.html` einfach im Browser öffnen — es ist kein Server nötig.

Alternativ lokal ausliefern:

```bash
cd project-tres
python3 -m http.server 8000
# http://localhost:8000
```

## Dateien

```
index.html            Startbildschirm, Spielansicht, Overlays
css/styles.css        Filz-Tisch-Design (responsive)
js/cards.js           Kartendaten, Deck, Mischen, Anzeige-Sortierung
js/game.js            Spielzustand und Regeln (ohne DOM)
js/ui.js              HTML-Templates und Rendering
js/main.js            Startfluss, Klick-Handler, Bot-Takt
docs/manual-acceptance.md   Abnahme-Checkliste
docs/adr/             Architektur-Entscheidungen
```

## Status

Epic 1 (Spielkern & Regeln) und Epic 2 („Tres!“-Ruf, Bot-Heuristik, Bot-Zug-Status,
Accessibility-Durchgang, Design-Politur) sind umgesetzt. Epic 3 bleibt offen und startet
später über `/plan-custom-epic`.
