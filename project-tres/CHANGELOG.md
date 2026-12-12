# Changelog — tres

## [2026-12-12]

- Epic 1 umgesetzt: komplettes Kartenspiel-Duell im Browser.
- Startbildschirm mit Auswahl von 1–3 Bots (Default 2) und „Neue Runde“ / „Spielerzahl ändern“.
- Kartenlegen nach Farbe, Zahl oder Symbol inkl. Wild/Wild Draw Four mit Farbwahl.
- Sonderkarten: Aussetzen, Richtungswechsel, Zieh zwei, Wild Draw Four.
- Stapelregel für Zieh-Karten mit aufaddierten Strafen und „Draw Two nicht auf Wild Draw Four“.
- Karten ziehen nur ohne passende Karte; Nachmischen des Ablagestapels; Rundenende mit Gewinn-Screen.
- 1–3 Bots mit legalen Zügen, Stapel-Verhalten und Farbwahl nur aus eigener Hand.
- Regel-Overlay „Wie spielt man?“ und handfreundliches, responsives Filz-Tisch-Design.
- Automatische Anzeige-Sortierung der eigenen Hand nach Farbe und Wert.
- Klare Bot-Kartenrückseiten ohne doppelt wirkende Innenkante; gesperrter „Karte ziehen“-Button ist sichtbar ausgegraut.
- „Tres!“-Ruf: Nach der vorletzten Karte läuft ein 3-Sekunden-Countdown mit prominentem Ruf-Button; vergessen kostet 2 Strafkarten.
- Bots spielen taktischer (Sonderkarten zuerst, eigene Hauptfarbe halten, Zieh-Karten stapeln) und rufen „Tres!“ automatisch.
- Statuszeile meldet die letzten beiden Züge im Klartext, z. B. „Bot 1 legt Rot 7. Bot 2 zieht eine Karte.“
- Accessibility: Tastaturbedienung, `aria-live`-Ansagen, sichtbarer Fokus, Farbsymbole, Kontrast und eine beschriftete Ablage.
- Design-Politur für Tres-Banner, Buttons, Overlays und mobile Ansicht.

## [2026-12-12] — Epic 3

- Drei Bot-Schwierigkeitsgrade (Leicht, Mittel, Schwer) auf dem Startbildschirm wählbar, Default Mittel.
- Leicht spielt zufällig, Mittel verhält sich wie bisher, Schwer greift Gegner mit wenigen Karten gezielt an.
- Die gewählte Stufe steht während der Partie im Spielkopf und bleibt bei „Neue Runde“ erhalten.
- Die Stapel-Regel (Zieh zwei vor Farbwahl + zieh vier) gilt in allen Stufen unverändert.
- Schmale Bildschirme (375 px) scrollen nicht mehr seitlich; die Handkartenanzeige bleibt vollständig sichtbar.

## [2026-12-12] — Spiel beenden

- „Spiel beenden“ im Spielkopf bricht die laufende Runde nach einer Bestätigung ab und kehrt zum Startbildschirm zurück.
- Beim Abbruch werden laufende Bot- und „Tres!“-Timer gestoppt.
- Spielkopf-Politur: Statuszeile auf Desktop wieder mittig; die beiden Header-Buttons stehen auf schmalen Bildschirmen kompakt nebeneinander.
