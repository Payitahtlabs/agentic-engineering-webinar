# Spec 2 — tres: Abläufe, Sortierung, Regel-Overlay & Abnahme

## Meta

- **Nummer:** 2
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet, Frontier leer
- **Quelle:** `project-tres/specs/spec1.md`

## Ausgangslage

Spec 1 hat Stack (HTML/CSS/JS), Epic-Umfang (1 + 2), Regel-Anzeige, „Tres!“-Countdown,
Bot-Tempo, Geräte und Visuals beschlossen. Offen blieben Details, die von diesen Entscheidungen
abhängen: Startfluss, Hand-Anzeige, Overlay-Umfang, Countdown-Eckfälle und die Abnahme ohne
automatisierte Tests. Diese Runde schließt sie.

## Design-Tree dieser Runde

### Q1 — Startfluss & „Neue Runde“

- **Frage:** Startbildschirm mit Bot-Anzahl (1–3) + „Spiel starten“; „Neue Runde“ startet sofort mit gleicher Bot-Anzahl, plus Link „Spielerzahl ändern“ zurück zum Startbildschirm?
- **Empfehlung des Agents:** Ja — Bot-Anzahl vor Rundenstart wählbar, direkter Neustart bequem.
- **Antwort des Nutzers:** **Ja.**

### Q2 — Sortierung der eigenen Hand

- **Frage:** Hand automatisch nach Farbe (rot → gelb → grün → blau → wild) und Wert sortiert anzeigen, neu gezogene Karten einsortieren; reine Anzeige-Sortierung?
- **Empfehlung des Agents:** Ja — Lesbarkeit, keine Regeländerung.
- **Antwort des Nutzers:** **Ja.**

### Q3 — Umfang des Regel-Overlays

- **Frage:** Knappe Kurzreferenz in 6 Blöcken (Ziel, Passen, Sonderkarten, Stapeln inkl. Verbot, Ziehen, „Tres!“) als Bullet-Liste statt vollständiger Regelprosa?
- **Empfehlung des Agents:** Ja — Sonderfälle reichen, lange Prosa wird nicht gelesen.
- **Antwort des Nutzers:** **Ja.**

### Q4 — Countdown-Eckfälle

- **Frage:** Countdown startet nach jedem Legen der vorletzten Karte sofort (auch bei Skip/Reverse, sodass dieselbe Person erneut dran ist); Klick auf „Tres!“ geht sofort in den nächsten Zug über; Ruf-Verfall bei Handänderung durch Strafe bleibt?
- **Empfehlung des Agents:** Ja — deterministisch, kein Sonderfall-Code.
- **Antwort des Nutzers:** **Ja.**

### Q5 — Abnahme ohne Unit-Tests

- **Frage:** Manuelle Abnahme-Checkliste, die die Akzeptanzkriterien aus Plan Abschnitt 8 in Durchspiel-Szenarien übersetzt; Agent dokumentiert jede Prüfung als bestanden?
- **Empfehlung des Agents:** Ja — einzige belastbare Verifikation ohne Tests.
- **Antwort des Nutzers:** **Ja.**

## Beschlüsse

1. **Startfluss:** Startbildschirm mit Titel, Bot-Anzahl-Auswahl (1/2/3, Default 2) und „Spiel starten“.
   Gewinn-Screen bietet „Neue Runde“ (gleiche Bot-Anzahl, Zustand komplett zurückgesetzt) und
   „Spielerzahl ändern“ (zurück zum Startbildschirm).
2. **Hand-Anzeige:** Eigene Hand wird nach Farbe (rot → gelb → grün → blau → wild) und dann nach Wert
   sortiert dargestellt; gezogene Karten werden einsortiert. Das ist ausschließlich Anzeige-Logik —
   der Spielzustand (Hand-Array) bleibt in Ziehreihenfolge.
3. **Regel-Overlay:** „Wie spielt man?“-Button öffnet ein Overlay mit sechs Blöcken als Bullet-Liste:
   Ziel, Passen (Farbe/Zahl/Symbol), Sonderkarten-Effekte, Stapeln (inkl. „Draw Two nicht auf Wild
   Draw Four“, Strafen addieren sich), Ziehen (nur ohne passende Karte), „Tres!“ (3 s, sonst 2 Strafkarten).
   Kein automatisches Öffnen beim Spielstart. Tooltips pro Sonderkarte bleiben Stretch.
4. **„Tres!“-Countdown:** Startet unmittelbar nach dem Legen der vorletzten Karte, unabhängig davon,
   wer danach am Zug ist (auch bei Skip/Reverse). Klick auf „Tres!“ beendet die Pause sofort. Ablauf
   der 3 s ohne Klick zieht 2 Strafkarten und der nächste Zug beginnt. Ändert sich die Handkartenzahl
   vorher durch eine Strafe, verfällt der Ruf (wie Plan 3.6).
5. **Abnahme (Definition of Done):** Manuelle Abnahme-Checkliste im Projekt (aus Plan Abschnitt 8)
   mit konkreten Szenarien:
   - Startverteilung (7 Karten je Spielpartei, Startkarte ist Zahlkarte)
   - Nur passende Karten legbar (Farbe/Zahl/Symbol/Wild), nicht-passende deaktiviert
   - Skip, Reverse (inkl. 2-Spieler-Fall), Draw Two wirken korrekt
   - Wild / Wild Draw Four öffnen Farbwahl, gewählte Farbe gilt
   - Stapeln: gleiche/höhere Strafe farbunabhängig, Draw Two nicht auf Wild Draw Four, Strafen addieren
   - Strafe aufnehmen + aussetzen
   - Ziehen nur ohne passende Karte; passende gezogene Karte sofort spielbar, sonst Zugende
   - Nachziehstapel leer → Ablage neu mischen; nichts mehr da → Zug endet ohne Ziehen
   - „Tres!“: Ruf innerhalb 3 s, Vergessen → 2 Strafkarten, Verfall bei Strafe
   - Gewinn bei 0 Karten (auch letzte Karte = Draw-Karte), „Neue Runde“ setzt sauber zurück
   - 1–3 Bots wählbar; Bots nutzen nur ihre eigene Hand und stapeln bei offener Strafe
   - Accessibility: Farbsymbole, Tastaturbedienung, `aria-live`, Kontrast 4.5:1
   - Responsive auf Handy/Tablet/Desktop
   Der Agent dokumentiert jede Prüfung (bestanden/fehlgeschlagen) im Epic-Review und im Changelog.

## Frontier / Nächste Runde

**Leer.** Alle Entscheidungen, die den Umfang, die Abläufe und die Abnahme von Epic 1 + 2 betreffen,
sind getroffen. Verbleibende Details (konkrete Dateiaufteilung, Farbwerte, exakte Animationen,
Template-Funktionsnamen) sind Implementierungsdetails und werden während `/implement-spec` entschieden
und bei Bedarf als ADR festgehalten.

Epic 3 bleibt außerhalb dieser Spec; es startet später mit `/plan-custom-epic`.

## Änderungsprotokoll

| Spec | Inhalt | Status |
| --- | --- | --- |
| spec1.md | Stack, Epic-Umfang, Regel-Anzeige, Tres-Timing, Bot-Tempo, Geräte, Visuals, Bot-Heuristik | Antworten eingearbeitet |
| spec2.md | Startfluss, Hand-Sortierung, Overlay-Umfang, Countdown-Eckfälle, Abnahme-Checkliste | Antworten eingearbeitet, Frontier leer |
