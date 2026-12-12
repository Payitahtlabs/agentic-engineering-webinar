# 0003 - „Tres!“-Ruf als 3-Sekunden-Fenster

## Status
Akzeptiert

## Kontext
Spec 1 und 2 legen fest: Nach dem Legen der vorletzten Karte startet ein 3-Sekunden-Countdown
mit sichtbarem „Tres!“-Button. Ein Klick zählt als korrekt gerufen, ein Ablauf kostet 2
Strafkarten. Der Countdown startet unabhängig davon, wer als Nächstes dran ist (auch bei
Skip/Reverse), Bots rufen automatisch korrekt und ändert sich die Handkarte vorher durch eine
Strafe, verfällt der Ruf. Es gab keine Vorgabe, ob die Pause im Spielzustand oder nur im
UI-Timer lebt.

## Entscheidung
- Der offene Ruf ist Teil des Spielzustands: `state.tres = { playerIndex }` oder `null`.
  Nur die menschliche Person bekommt ein Fenster; Bots rufen beim Erreichen der letzten Karte
  automatisch (Statuszeile: „Bot 1 ruft Tres!“).
- `game.js` stellt `callTres()` und `failTres()` bereit; `failTres()` zieht 2 Strafkarten.
  Alle Aktionen (`playCard`, `drawCard`, `takePenalty`, `endTurnAfterDraw`, Bot-Züge) sind
  gesperrt, solange ein Fenster offen ist. `callTres()` prüft beim Auflösen die aktuelle
  Handkartenzahl und lässt den Ruf verfallen, falls sie nicht mehr 1 ist — eine fremde Strafe
  kann wegen der 3-Sekunden-Sperre nicht vorher dazwischenkommen.
- Der 3-Sekunden-Timer, der Countdown und die Fokus-Setzung auf den „Tres!“-Button liegen in
  `main.js` (UI-Takt). Der Spielzustand bleibt dadurch testbar, ohne auf Timer zu warten.

## Konsequenzen
- Regeln und Ablauf sind ohne Browser prüfbar (Fenster öffnen, blockieren, rufen, Strafkarten).
- Bei Tab-Wechsel oder verzögerten Timern kann der Countdown später ablaufen; das ist für ein
  Workshop-Spiel akzeptabel und verändert keine Regel.
- Epic 3 muss beim Mehrspieler-Modus mehrere gleichzeitige Ruf-Fenster berücksichtigen; die
  Zustandsform ist dafür erweiterbar (Liste statt Einzelobjekt), aktuell bewusst nur eine
  menschliche Person.
