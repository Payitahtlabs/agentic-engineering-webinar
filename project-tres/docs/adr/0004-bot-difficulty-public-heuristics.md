# 0004 - Bot-Schwierigkeitsgrade als öffentliche Heuristiken

## Status
Akzeptiert

## Kontext
Spec 3 verlangt drei wählbare Bot-Stufen (Leicht, Mittel, Schwer). „Mittel" muss exakt das
Epic-2-Verhalten behalten, „Leicht" soll erkennbar schwächer spielen, „Schwer" gezielt angreifen.
Der Plan verbietet eine Cheating-KI (kein Blick in fremde Hände) und macht das Stapeln bei offener
Strafe mit „Draw Two vor Wild Draw Four" verbindlich. Es gab keine Vorgabe, wie die Stufe in den
bestehenden, zentralen Heuristik-Code passt.

## Entscheidung
- Die Stufe liegt als `state.difficulty` im Spielzustand (`easy | medium | hard`, Default `medium`)
  und wird über `createGame(botCount, difficulty)` gesetzt. Sie gilt für alle Bots einer Runde.
- `chooseBotCard` verteilt auf drei kleine, voneinander unabhängige Heuristik-Funktionen:
  `chooseMediumBotCard` (unveränderter Epic-2-Code), `chooseHardBotCard` und eine Zufallswahl für
  `easy`. Die Wild-Farbwahl läuft über `chooseBotColor` (leicht: zufällig, sonst häufigste eigene
  Farbe).
- „Schwer" nutzt ausschließlich öffentliche Informationen: eigene Hand, Handkartenanzahl der
  Gegner, oberste Karte, aktuelle Farbe, Richtung, offene Strafe. Es greift den nächsten Spieler
  mit ≤ 2 Karten per Draw Two/Skip an, hält Aktionskarten sonst zurück und spart Wild Draw Four
  für aussichtslose Hände oder einen fast gewonnenen Gegner auf.
- Die Plan-Regel zum Stapeln bleibt in allen Stufen bindend: `chooseStackCard` stapelt, wenn
  möglich, und wählt nur unter gleich starken Karten (leicht zufällig, sonst die kleinste).

## Konsequenzen
- „Mittel" bleibt die Referenz: der Code der Epic-2-Heuristik wurde nur umbenannt, nicht geändert.
- Neue Stufen lassen sich später als weitere Heuristik-Funktion ergänzen, ohne Regeln anzufassen.
- „Leicht" ist bewusst nicht deterministisch (Zufall); Abnahme und Fehlersuche prüfen daher
  Eigenschaften (legale Züge, Stapel-Reihenfolge) statt konkreter Karten.
- Die Stufe wird nicht persistiert; sie lebt nur in der Sitzung und im Runden-Zustand.
