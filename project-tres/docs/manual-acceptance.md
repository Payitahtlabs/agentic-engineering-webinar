# Manuelle Abnahme — tres

Grundlage: Plan Abschnitt 8 und Spec 2, Beschluss 5. Ohne automatisierte Tests gilt diese
Checkliste als Definition of Done. Stand: Epic 1 und 2 abgeschlossen, Epic 3 in Abnahme.

Legende: `[x]` geprüft und bestanden · `[ ]` offen oder noch nicht abschließend geprüft.

## Epic 1 — Spielkern

- [x] **Startverteilung:** 7 Handkarten pro Spielpartei, 1 offene Startkarte, Startkarte ist
  immer eine Zahlkarte (Sonderkarten werden zurückgelegt und neu gemischt).
- [x] **Passende Karten:** Nur Farbe, Zahl, Symbol oder Wild sind legbar; nicht passende Karten
  werden deaktiviert dargestellt.
- [x] **Skip:** Die nächste Person setzt aus.
- [x] **Reverse:** Richtung dreht sich; bei zwei Spielern setzt die andere Person aus.
- [x] **Draw Two:** Nächste Person erhält eine offene Strafe von 2 Karten.
- [x] **Wild / Wild Draw Four:** Farbwahl-Dialog öffnet, gewählte Farbe gilt sofort.
- [x] **Stapeln:** Draw Two auf Draw Two, Wild Draw Four auf Draw Two, Wild Draw Four auf
  Wild Draw Four; Draw Two auf Wild Draw Four ist gesperrt; Strafen addieren sich.
- [x] **Strafe aufnehmen:** N Karten werden gezogen, Zug endet, Strafe ist erledigt; reicht der
  Nachziehstapel nicht, werden so viele Karten wie möglich gezogen.
- [x] **Ziehen:** Nur ohne passende Karte; eine passende gezogene Karte ist sofort legbar,
  sonst endet der Zug. „Zug beenden“ ist in diesem Fall möglich.
- [x] **Nachmischen:** Leerer Nachziehstapel wird aus dem Ablagestapel ohne oberste Karte neu
  gemischt; ist nichts mehr da, endet der Zug ohne Ziehen.
- [x] **Rundenende:** Wer zuerst 0 Karten hat, gewinnt — auch mit Zieh-Karte als letzter Karte
  (Strafe verfällt). Gewinn-Screen mit „Neue Runde“ und „Spielerzahl ändern“.
- [x] **Neue Runde:** Setzt den Zustand vollständig zurück, gleiche Bot-Anzahl.
- [x] **1–3 Bots:** Vor Spielstart wählbar (Default 2).
- [x] **Bots ohne Cheating:** Bot-Entscheidungen lesen nur die eigene Hand; bei offener Strafe
  wird gestapelt, wenn möglich, sonst die Strafe genommen.
- [x] **Bot-Anzeige:** Rückseitenzahl entspricht dem Kartenzähler (max. 7 Rückseiten als Vorschau),
  Zähler nennt die tatsächliche Anzahl.
- [x] **Gesperrte Aktionen:** „Karte ziehen“ ist ausgegraut, wenn der Zug es nicht erlaubt.
- [x] **Architektur:** Klassische `<script src>`-Einbindung, keine ES-Module, ein zentrales
  `game`-Objekt, Template-Funktionen, Konstanten statt Magic Numbers.

## Epic 2 — Bots, „Tres!“, Accessibility & Design

- [x] **„Tres!“-Ruf:** Button nach der vorletzten Karte, 3-Sekunden-Countdown, Klick = korrekt,
  Ablauf = 2 Strafkarten; beim Auflösen wird die Handkartenzahl geprüft (Ruf verfällt bei
  Abweichung); Bots rufen automatisch.
- [x] **Bot-Heuristik:** Sonderkarten bevorzugen, meistvertretene Farbe halten, Wild-Farbe
  bewusst wählen; Stacken bei offener Strafe (Draw Two vor Wild Draw Four).
- [x] **Bot-Zug-Status:** Statuszeile meldet die letzten beiden Aktionen im Klartext, z. B.
  „Bot 1 legt Rot 7. Bot 2 zieht eine Karte.“
- [x] **Accessibility:** Tastaturbedienung über native Buttons, sichtbarer Fokus,
  `aria-live`-Statuszeile, Farbsymbole zusätzlich zur Farbe, Ablage mit Screenreader-Text,
  Kontrast ≥ 4.5:1, Fokus springt beim Ruf-Fenster auf den „Tres!“-Button.
- [x] **Regel-Overlay:** sechster Block ergänzt („Tres!“: 3 Sekunden, sonst 2 Strafkarten).
- [ ] **Responsive Sichtprüfung:** 375 px, 768 px, Desktop im echten Browser.
- [ ] **Browser-Sichtprüfung:** Tres-Banner, Fokus und Kontraste im echten Browser.

## Epic 3 — Bot-Schwierigkeitsgrade

- [x] **Auswahl:** Startbildschirm bietet „Bot-Stufe“ mit Leicht / Mittel / Schwer; Default ist
  Mittel; die Auswahl gilt für alle Bots der Runde.
- [x] **Sichtbarkeit:** Im Spiel steht „Bots: <Stufe>“ als statischer Text über der Statuszeile,
  ohne `aria-live`.
- [x] **Leicht:** wählt zufällig unter den legalen Karten und Wild-Farben; stapelt bei offener
  Strafe, sobald möglich, aber nie Wild Draw Four vor einer verfügbaren Draw Two.
- [x] **Mittel:** Verhalten unverändert gegenüber Epic 2 (Vergleich mit der alten Heuristik).
- [x] **Schwer:** greift den nächsten Spieler bei ≤ 2 Karten mit Draw Two/Skip (oder Wild Draw
  Four) an, hält Aktionskarten sonst zurück und stapelt weiterhin Draw Two vor Wild Draw Four.
- [x] **Kein Cheating:** Alle Stufen lesen nur öffentliche Infos — nie fremde Handkarten oder die
  Reihenfolge des Nachziehstapels.
- [x] **„Tres!“:** Bots rufen in allen Stufen weiterhin automatisch und korrekt.
- [x] **Sitzung:** „Neue Runde“ übernimmt die Stufe; „Spielerzahl ändern“ lässt die Auswahl
  stehen; ein Reload setzt wieder auf Mittel (kein `localStorage`) — per Code-Prüfung bestätigt.
- [ ] **Browser-Sichtprüfung:** Startbildschirm mit beiden Reglern, Label im Spielkopf, 375 px.

## Spiel beenden

- [x] **Abbruch:** „Spiel beenden“ im Spielkopf fragt „Runde wirklich abbrechen?“; Bestätigen
  führt zum Startbildschirm und stoppt Bot- sowie „Tres!“-Timer; Abbrechen lässt die Runde laufen
  — per Code-Prüfung bestätigt.
- [ ] **Browser-Sichtprüfung:** Button und Rückfrage im echten Browser, auch bei 375 px.

## Durchgeführte Prüfungen (Epic 1–3)

| Prüfung | Methode | Ergebnis |
| --- | --- | --- |
| Deck-Aufbau (108 Karten, Farbverteilung) | Node-Regelprüfung | bestanden |
| Matching, Sondereffekte, Stapeln, Strafe, Ziehen, Nachmischen, Rundenende | Node-Regelprüfung (13 Szenarien) | bestanden |
| 500 komplett simulierte Runden mit 2–4 Spielern | Node-Simulation | bestanden, Kartenzahl jederzeit 108 |
| Tres-Fenster: Öffnen, Sperren aller Aktionen, Rufen, Timeout-Strafe, Auto-Ruf der Bots | Node-Regelprüfung | bestanden |
| Bot-Heuristik: Sonderkarte vor Zahl, Hauptfarbe halten, Wild-Farbe | Node-Regelprüfung | bestanden |
| Statuszeilen-Grammatik („Du legst …“ / „Bot 1 legt …“) | Node-Regelprüfung | bestanden |
| Tres-Banner: Anzeige, Fokus, Rufen, Timeout, Bot-Status im DOM | jsdom-Durchlauf | bestanden |
| Start → Runde → Gewinner → Neue Runde → Spielerzahl ändern | jsdom-Durchlauf | bestanden |
| Overlays (Regeln, Farbwahl), Karten/DOM-Struktur, keine Skriptfehler | jsdom-Durchlauf | bestanden |
| Visuelle Sichtprüfung im Browser (Layout, Kontraste, 375 px) | — | ausstehend (Sandbox blockiert Browserstart; bitte `index.html` öffnen) |
| Epic 3: Leicht/Mittel/Schwer — legale Züge, Angriffsverhalten, Wild-Farbwahl | Node-Regelprüfung | bestanden |
| Epic 3: Mittel unverändert gegenüber Epic 2 | Node-Vergleich (300 Stichproben) | bestanden |
| Epic 3: Stapel-Regel in allen Stufen (Draw Two vor Draw Four) | Node-Regelprüfung (75 Läufe) | bestanden |
| Epic 3: 360 komplett simulierte Runden (3 Stufen × 1–3 Bots) | Node-Simulation | bestanden, jede Runde terminiert mit Gewinner |
| Epic 3: Startbildschirm, Label im Spielkopf, Sitzungsverhalten | Code-Prüfung | bestanden |
| Epic 3: Visuelle Sichtprüfung im Browser | — | ausstehend (Sandbox blockiert Browserstart) |

> Die Node-Prüfskripte wurden temporär außerhalb des Repositories ausgeführt und bewusst nicht
> eingecheckt (keine automatisierten Tests als Projektbestandteil gefordert).
