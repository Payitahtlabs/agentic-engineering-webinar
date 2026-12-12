# Manuelle Abnahme — tres

Grundlage: Plan Abschnitt 8 und Spec 2, Beschluss 5. Ohne automatisierte Tests gilt diese
Checkliste als Definition of Done. Stand: Epic 1 abgeschlossen, Epic 2 noch offen.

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

## Durchgeführte Prüfungen (Epic 1 + 2)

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

> Die Node-Prüfskripte wurden temporär außerhalb des Repositories ausgeführt und bewusst nicht
> eingecheckt (keine automatisierten Tests als Projektbestandteil gefordert).
