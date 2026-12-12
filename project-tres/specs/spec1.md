# Spec 1 — tres: Stack, Epic-Umfang & Spielerlebnis

## Meta

- **Nummer:** 1
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet, Runde abgeschlossen
- **Quelle:** `projektbeschreibung/tres-plan.md` (roher Plan, von `/plan` erzeugt)

## Ausgangslage

Der Plan `tres-plan.md` beschreibt ein Shedding-Kartenspiel (1 Mensch + 1–3 Bots) mit sehr
präzisen Spielregeln (Matching, Sonderkarten, Stapeln von Draw-Karten, „Tres!“-Ruf, Nachmischen,
Rundenende) und legt Epic 1 (Spiel-Kern) und Epic 2 (Bots, Ruf, Accessibility, Design) fest.
Epic 3 ist bewusst offen. Offene Punkte laut Plan: Stack-Wahl (im Plan an Epic 1 delegiert),
Regel-Anzeige (explizit als Grill-Frage markiert) sowie mehrere nicht spezifizierte UX-Abläufe.

Diese Runde klärt die Wurzel-Entscheidungen, von denen alle weiteren Spec-Inhalte abhängen.

## Design-Tree dieser Runde

### Q1 — Stack

- **Frage:** Reines HTML/CSS/JS (keine ES-Module, ein zentrales `game`-Objekt) statt TypeScript/Angular?
- **Empfehlung des Agents:** Ja — einsteigerfreundlich, kein Backend/Build nötig, passt zum 2–3-Stunden-Rahmen. Verifikation dann per Hand-Checkliste statt Unit-Tests.
- **Antwort des Nutzers:** **Ja, HTML/CSS/JS.**

### Q2 — Epic-3-Umfang

- **Frage:** Härtet diese Spec nur Epic 1 + 2, Epic 3 später separat über `/plan-custom-epic`?
- **Empfehlung des Agents:** Ja — Epic 3 bleibt offen, Leitplanken werden in der Spec festgehalten.
- **Antwort des Nutzers:** **Ja.**

### Q3 — Regel-Anzeige

- **Frage:** „Wie spielt man?“-Button mit ausklappbarem Regel-Overlay (Kurzreferenz der Sonderkarten + Stapel-Regel) und Tooltips je Sonderkarte, automatisch beim ersten Spiel geöffnet?
- **Empfehlung des Agents:** Ja, Overlay automatisch beim ersten Spiel, Tooltips als Stretch.
- **Antwort des Nutzers:** **Ja, aber das Overlay nicht automatisch öffnen — nur über den Button.** Tooltips bleiben Stretch.

### Q4 — „Tres!“-Timing bei automatischen Bots

- **Frage:** Nach dem Legen der vorletzten Karte kurz pausieren (~3 s Countdown) mit sichtbarem „Tres!“-Button, bei Ablauf automatisch 2 Strafkarten?
- **Empfehlung des Agents:** Ja — real bestrafbar, deterministisch testbar, blockiert den Spielfluss nicht.
- **Antwort des Nutzers:** **Ja, 3-Sekunden-Countdown mit Tres!-Button, bei Ablauf 2 Strafkarten.**

### Q5 — Bot-Tempo & Sichtbarkeit

- **Frage:** Bots handeln mit sichtbarer Verzögerung (~800 ms) und klarer Hervorhebung der/des aktiven Spielers?
- **Empfehlung des Agents:** Ja — macht Züge nachvollziehbar, unterstützt `aria-live`.
- **Antwort des Nutzers:** **Ja.**

### Q6 — Geräte

- **Frage:** Voll spielbar auf Handy, Tablet und Desktop (responsives Layout, große Touch-Ziele)?
- **Empfehlung des Agents:** Ja — wird oft am Handy gespielt, günstig von Anfang an mitzudenken.
- **Antwort des Nutzers:** **Ja.**

### Q7 — Visuelle Richtung

- **Frage:** Dunkler „Filz-Tisch“-Look, eigene 4-Farben-Palette, je ein Symbol/Kürzel pro Farbe, klare Karten mit abgerundeten Ecken?
- **Empfehlung des Agents:** Ja — thematisch passend, erfüllt Farbunabhängigkeit, bewusst neutral (keine Mattel-Optik).
- **Antwort des Nutzers:** **Ja.**

### Q8 — Bot-Schwierigkeitsgrade

- **Frage:** Wählbare Schwierigkeitsgrade in Epic 2 oder eine Heuristik wie im Plan?
- **Empfehlung des Agents:** Nein, eine Heuristik (YAGNI); ggf. später als Epic-3-Kandidat.
- **Antwort des Nutzers:** **Ja, jetzt nur eine Heuristik.** Schwierigkeitsgrade sind Kandidat für Epic 3, falls Zeit bleibt.

## Beschlüsse

1. **Stack:** HTML/CSS/JS nach den Architektur-Regeln aus Abschnitt 10 des Plans — klassische
   `<script src>`-Einbindung, **keine ES-Module**, ein zentrales `game`-Objekt, Template-Funktionen
   für HTML, keine Magic Numbers/Strings. Kein Build-Schritt, kein Backend.
2. **Epic-Umfang dieser Spec:** Epic 1 + Epic 2 verbindlich. Epic 3 bleibt offen und wird später
   über `/plan-custom-epic` → `/grilling` → `/implement-spec` geplant. Die Leitplanken aus Plan
   Abschnitt 11 gelten sinngemäß.
3. **Regel-Anzeige:** „Wie spielt man?“-Button öffnet ein Regel-Overlay (Kurzreferenz: Matching,
   Sonderkarten-Effekte, Stapel-Regel inkl. „Draw Two nicht auf Wild Draw Four“, Ziehen, „Tres!“).
   **Nicht** automatisch beim Spielstart öffnen. Tooltips pro Sonderkarte sind Stretch (Epic 2).
4. **„Tres!“-Timing:** Nach dem Legen der vorletzten Karte startet ein **3-Sekunden-Countdown** mit
   sichtbarem „Tres!“-Button. Klick innerhalb der 3 s = korrekt gerufen. Ablauf ohne Klick =
   **2 Strafkarten** und der nächste Zug beginnt.
5. **Bot-Tempo:** Bots handeln mit ~800 ms Verzögerung; der/die aktive Spieler:in wird sichtbar
   hervorgehoben; Zustandswechsel werden per `aria-live` angesagt.
6. **Geräte:** Responsives Layout, voll spielbar auf Handy, Tablet, Desktop; Touch-Ziele ausreichend groß.
7. **Visuals:** Dunkler Filz-Tisch-Look; eigene, klar unterscheidbare 4-Farben-Palette mit je einem
   Symbol/Kürzel pro Farbe; neutrale, eigene Kartenoptik (keine Mattel-Übernahme).
8. **Bots:** Genau eine Heuristik wie in Plan Abschnitt 3.5. Keine Schwierigkeitsgrade in Epic 1/2;
   Kandidat für Epic 3.

## Frontier / Nächste Runde

Aus diesen Beschlüssen ergeben sich noch offene Detail-Entscheidungen:

- **Startfluss:** Öffnet die Seite auf einem Startbildschirm (Bot-Anzahl 1–3 wählen + „Spiel starten“)?
  Was macht „Neue Runde“ — gleiche Bot-Anzahl sofort starten oder zurück zum Startbildschirm?
- **Karten-Sortierung:** Wird die eigene Hand automatisch sortiert (z. B. Farbe → Wert, Wild am Ende)
  oder in Ziehreihenfolge angezeigt?
- **Regel-Overlay-Inhalt:** genauer Umfang der Kurzreferenz (Welche Punkte, wie knapp).
- **Countdown-Details:** Verhalten bei Skip/Reverse als vorletzter Karte (gleiche Person ist erneut
  dran) — läuft der Countdown trotzdem, bevor der nächste Zug beginnt?
- **Verifikation ohne Unit-Tests:** Welche manuelle Abnahme-Checkliste gilt als Definition of Done
  (Szenarien für Matching, jede Sonderkarte, Stapeln, Ruf-Strafe, Nachmischen, Rundenende)?

## Änderungsprotokoll

| Spec | Inhalt | Status |
| --- | --- | --- |
| spec1.md | Stack, Epic-Umfang, Regel-Anzeige, Tres-Timing, Bot-Tempo, Geräte, Visuals, Bot-Heuristik | Antworten eingearbeitet |
