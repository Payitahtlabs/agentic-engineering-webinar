# 0002 - Minimaler Bot in Epic 1, Ausbau in Epic 2

## Status
Akzeptiert

## Kontext
Der Epic-Zuschnitt legt den Spielkern (Epic 1) und Bots samt „Tres!“-Ruf (Epic 2) getrennt fest.
Ohne Gegner lässt sich Epic 1 aber nicht durchspielen oder manuell abnehmen, und die
Stapel-Regel braucht einen Gegenüber, das auf offene Strafen reagiert.

## Entscheidung
Epic 1 enthält bereits einen vollständig spielbaren, aber bewusst einfachen Bot:

- Er spielt die erste legale Karte in seiner Hand.
- Bei offener Strafe stapelt er, wenn möglich (Draw Two vor Wild Draw Four), sonst nimmt er
  die Strafe auf.
- Bei Wild wählt er die Farbe, die in seiner eigenen Hand am häufigsten vorkommt.
- Er sieht ausschließlich die eigene Hand.

Die im Plan beschriebene Fein-Heuristik (Sonderkarten bevorzugen, Farbe halten, Zieh-Abläufe)
sowie der „Tres!“-Ruf, die Accessibility-Abnahme und die Design-Politur bleiben Epic 2.

## Konsequenzen
- Epic 1 ist end-to-end spielbar und wird durch einen vollständigen jsdom-Rundendurchlauf geprüft.
- Epic 2 kann die Bot-Entscheidung ersetzen, ohne die Spielregeln anzufassen.
- Die Trennung `game.js` (Regeln) ↔ `main.js` (Bot-Takt) bleibt erhalten.
