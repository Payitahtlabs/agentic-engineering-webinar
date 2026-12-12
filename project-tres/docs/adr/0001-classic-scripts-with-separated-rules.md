# 0001 - Klassische Skripte mit getrennter Spiellogik

## Status
Akzeptiert

## Kontext
Die Spec schreibt für Epic 1/2 reines HTML/CSS/JS ohne ES-Module vor. Gleichzeitig soll der
Spielkern (Matching, Sonderkarten, Stapeln, Nachmischen, Rundenende) nachvollziehbar und
prüfbar bleiben, obwohl keine automatisierten Tests gefordert sind. Es standen zur Wahl:
eine einzige große Datei, mehrere Skripte mit Spiellogik direkt am DOM, oder mehrere Skripte
mit einer DOM-freien Regel-Datei.

## Entscheidung
Vier klassisch eingebundene Skripte in fester Reihenfolge:

- `js/cards.js` – Kartendaten, Deck-Aufbau, Mischen, Anzeige-Sortierung
- `js/game.js` – kompletter Spielzustand und alle Regeln, **ohne DOM-Zugriff**
- `js/ui.js` – Template-Funktionen, die HTML-Strings zurückgeben und Mount-Punkte füllen
- `js/main.js` – Startbildschirm, Klick-Verdrahtung, Bot-Takt und Overlays

Der Zustand liegt in einem `game`-Objekt, das von `game.js`-Funktionen mutiert wird. Die UI
liest ausschließlich daraus. Inline-`onclick`-Attribute rufen globale Handler in `main.js` auf,
wie in der Spec vorgesehen; `addEventListener` wird nur für statische Elemente (Start, Overlays,
Escape) genutzt.

## Konsequenzen
- Regeln lassen sich ohne Browser in Node prüfen (Deck, Züge, Stapeln, 500 simulierte Runden
  wurden so verifiziert).
- DOM und Regeln sind getrennt, obwohl beides im selben globalen Namensraum lebt.
- Ohne Module können Namen kollidieren; die Dateien bleiben deshalb klein und thematisch klar.
- Epic 3 (z. B. Multiplayer) kann `game.js` als einzige Regelquelle weiterverwenden, muss aber
  die globale Einbindung berücksichtigen.
