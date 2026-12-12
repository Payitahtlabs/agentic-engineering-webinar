# Spec 3 — tres: Bot-Schwierigkeitsgrade (Epic 3)

## Meta

- **Nummer:** 3
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet, Frontier leer
- **Quelle:** `projektbeschreibung/tres-plan.md` (Epic 3, Abschnitt 7.2) sowie `project-tres/specs/spec1.md` und `spec2.md`

## Ausgangslage

Epic 1 (Spielkern) und Epic 2 (Bots, „Tres!", Accessibility, Design) sind umgesetzt und gemergt.
Epic 3 war im Plan bewusst offen. Aus den im Plan genannten Optionen (Multiplayer, Statistik,
Bot-Schwierigkeitsgrade, Sound) wurde **Bot-Schwierigkeitsgrade** gewählt — das Feature ist rein
browser-lokal, braucht keine neuen Ressourcen und passt in den Zeitrahmen.

Die Statistik über Runden (Siege/Niederlagen) wurde **bewusst auf ein späteres Epic verschoben**.
Grund: `backend/db.json` ist leer und der json-server läuft nur lokal — auf dem FTP-Deployment bei
All-Inkl gäbe es keine Statistik, und zwei Features plus Review passen nicht in die verfügbare Stunde.

Bestehender Stand, an den die Stufen andocken:

- `js/game.js` enthält die Bot-Heuristik zentral (`chooseBotCard`, `pickBotColor`, `playBotTurn`).
- `createGame(botCount)` erzeugt den Runden-Zustand; `main.js` startet Runden und wiederholt Bot-Züge.
- Der Startbildschirm hat bereits ein segmented control für die Bot-Anzahl (`index.html`, `#bot-count-options`).
- `docs/manual-acceptance.md` ist die einzige Abnahmeform; es gibt kein Testframework.

## Ausgangslage der Teilnehmerin / des Teilnehmers

- **Stack:** Frontend fast abgeschlossen, Backend kommt als Nächstes.
- **Kenntnisstand:** Deployment per FTP (All-Inkl) bereits gemacht; Docker und n8n genutzt; eine
  kleine GitHub Action geschrieben; Supabase/Firebase genutzt, aber **keinen eigenen Server**
  eingerichtet; APIs genutzt, aber **nicht selbst gebaut**.
- **Ressourcen:** Statischer Webspace per FTP; für dieses Feature ist **kein** zusätzlicher Dienst,
  keine Datenbank und kein Backend nötig.
- **Zeit:** ca. **1 Stunde** inklusive Review.
- **Gewählte Option:** A — nur Bot-Schwierigkeitsgrade; Statistik als späteres Epic.

## Design-Tree dieser Runde

### Q1 — Semantik der drei Stufen

- **Frage:** Was unterscheidet leicht/mittel/schwer konkret?
  - **Leicht:** spielt irgendeine legale Karte (zufällige Auswahl), wählt bei Wild eine zufällige
    Farbe, stapelt bei offener Strafe, sobald sie kann.
  - **Mittel:** exakt die heutige Epic-2-Heuristik, unverändert (Referenzstufe).
  - **Schwer:** wie Mittel, plus gezieltes Angreifen: Draw-Two/Skip bevorzugt gegen den Gegner mit
    wenigen Handkarten, sonst zurückhalten; Wild Draw Four nur, wenn keine andere Karte passt oder
    der nächste Gegner nur noch 1–2 Karten hat.
- **Empfehlung des Agents:** genau diese drei Stufen.
- **Antwort des Nutzers:** **Ja zu allem.** (Die ursprünglich vorgeschlagene Stapel-Variante für
  „Schwer" wurde in Q12 wieder verworfen.)

### Q2 — Vorausgewählte Stufe

- **Frage:** Welche Stufe ist auf dem Startbildschirm vorausgewählt?
- **Empfehlung des Agents:** **Mittel** — vertrautes Epic-2-Verhalten als Default.
- **Antwort des Nutzers:** **Ja.** **Ergänzung:** Die gewählte Stufe soll im Spiel sichtbar sein
  (z. B. „Bots: Schwer" neben der Statuszeile).

### Q3 — Eine Stufe für alle Bots oder pro Bot?

- **Frage:** Eine gemeinsame Stufe für alle Bots oder pro Bot wählbar?
- **Empfehlung des Agents:** eine gemeinsame Stufe — Pro-Bot-Auswahl sprengt den Zeitrahmen.
- **Antwort des Nutzers:** **Ja.**

### Q4 — Öffentliche Infos für „Schwer"

- **Frage:** Darf „Schwer" öffentliche Infos nutzen (Handkartenanzahl, oberste Karte, Farbe,
  Richtung, offene Strafe), aber nie fremde Hände oder die Stapelreihenfolge?
- **Empfehlung des Agents:** ja, ausschließlich öffentliche Infos.
- **Antwort des Nutzers:** **Ja.**

### Q5 — „Tres!"-Verhalten der Bots

- **Frage:** Ändert die Stufe das automatische, korrekte „Tres!"-Rufen der Bots?
- **Empfehlung des Agents:** nein — in allen Stufen unverändert.
- **Antwort des Nutzers:** **Ja.**

### Q6 — Abnahme

- **Frage:** Manuelle Abnahme-Checkliste pro Stufe erweitern, kein neues Test-Setup?
- **Empfehlung des Agents:** ja, pro Stufe 2–3 prüfbare Punkte.
- **Antwort des Nutzers:** **Ja.**

### Q7 — Auswahl-UI

- **Frage:** Zweites segmented control „Bot-Stufe" (Leicht / Mittel / Schwer) unter dem Bot-Picker,
  als native Radio-Gruppe mit Legende?
- **Empfehlung des Agents:** ja, gleiche Bauart wie die Bot-Anzahl.
- **Antwort des Nutzers:** **Ja.**

### Q8 — Sichtbarkeit im Spiel

- **Frage:** Wo genau steht die Stufe, ohne dass `aria-live` sie bei jedem Zug vorliest?
- **Empfehlung des Agents:** statische Zeile „Bots: Mittel" **über** der Statuszeile, ohne `aria-live`.
- **Antwort des Nutzers:** **Ja.**

### Q9 — Verhalten bei „Neue Runde" und „Spielerzahl ändern"

- **Frage:** Bleibt die Stufe innerhalb der Sitzung erhalten, ohne Persistenz über Reloads?
- **Empfehlung des Agents:** „Neue Runde" behält Stufe; „Spielerzahl ändern" behält die Auswahl;
  Reload setzt auf Mittel; kein `localStorage`.
- **Antwort des Nutzers:** **Ja.**

### Q10 — Wechsel während der Runde

- **Frage:** Kann die Stufe mitten in einer laufenden Runde gewechselt werden?
- **Empfehlung des Agents:** nein — nur auf dem Startbildschirm.
- **Antwort des Nutzers:** **Ja.**

### Q11 — Accessibility der Stufen-Auswahl

- **Frage:** Sichtbare Legende, Text-Label im Spiel, Stufe nicht nur über Farbe unterscheidbar?
- **Empfehlung des Agents:** ja; die bestehende Accessibility aus Epic 2 trägt.
- **Antwort des Nutzers:** **Ja.**

### Q12 — Stapel-Reihenfolge vs. Plan-Leitplanke

- **Frage:** Die Plan-Regel 3.5 verlangt verbindlich: Bots stapeln immer, wenn möglich, und
  **Draw Two vor Wild Draw Four**. Darf die Stufe diese Reihenfolge ändern?
  - **Option A:** Plan-Regel bleibt in allen Stufen bindend; „Schwer" unterscheidet sich nur durch
    das gezielte Angreifen; „Leicht" wählt zufällig unter gleichwertigen stapelbaren Karten.
  - **Option B:** Stufe darf die Stapelwahl variieren (Leicht zufällig, Schwer höchste Karte);
    bewusste Lockerung einer Must-have-Regel, festzuhalten als ADR.
- **Empfehlung des Agents:** Option A — Plan-Leitplanke unangetastet.
- **Antwort des Nutzers:** **Option A.**

## Beschlüsse

### Bot-Verhalten

- **Leicht**
  - wählt zufällig aus den legalen Karten;
  - wählt bei Wild eine zufällige der vier Farben;
  - stapelt bei offener Strafe, sobald möglich; wählt zufällig unter **gleichwertigen** stapelbaren
    Karten (+2 vor +4 bleibt bindend);
  - spielt nur legale Züge und respektiert alle Regeln aus Epic 1.
- **Mittel**
  - unverändertes Epic-2-Verhalten: Sonderkarten zuerst (Draw Two → Skip → Reverse), dann Zahl in der
    Mehrheitsfarbe, Wild zuletzt; Wild-Farbe = häufigste eigene Farbe; stapelt die kleinste passende
    Draw-Karte.
  - Diese Stufe ist die Referenz: an ihrem Verhalten darf sich durch Epic 3 **nichts** ändern.
- **Schwer**
  - wie Mittel, zusätzlich **gezieltes Angreifen**: Draw-Two/Skip werden bevorzugt, wenn der
    betroffene Gegner wenige Handkarten hat (öffentliche Info); sonst hält der Bot sie zurück;
  - Wild Draw Four nur, wenn keine andere Karte passt oder der nächste Gegner nur noch 1–2 Karten hat;
  - nutzt ausschließlich öffentliche Infos: eigene Hand, Handkarten**anzahl** der Gegner, oberste
    Karte, aktuelle Farbe, Richtung, offene Strafe. **Nie** fremde Handkarten oder die Reihenfolge
    des Nachziehstapels.
- **Alle Stufen:** „Tres!"-Rufen bleibt automatisch und korrekt wie in Epic 2. Die Plan-Regel
  „stapeln, wenn möglich, Draw Two vor Wild Draw Four" gilt unverändert.

### Auswahl, Zustand & UI

- Startbildschirm: zweites segmented control **„Bot-Stufe"** mit Legende und nativen Radio-Buttons
  (Leicht / Mittel / Schwer), direkt unter dem Bot-Picker; **Default: Mittel**.
- Die Stufe ist Teil des Runden-Zustands (`createGame(botCount, difficulty)`) und gilt für **alle**
  Bots der Runde.
- Im Spiel: statisches Label **„Bots: <Stufe>"** über der Statuszeile, ohne `aria-live`.
- „Neue Runde" übernimmt Bot-Anzahl **und** Stufe; „Spielerzahl ändern" kehrt zum Startbildschirm
  zurück, die zuletzt gewählte Stufe bleibt vorausgewählt.
- Kein Wechsel während einer laufenden Runde; keine Persistenz über Seiten-Reloads oder Besuche
  (kein `localStorage`).
- Accessibility: sichtbare Legende, Text-Label, Stufe nicht ausschließlich über Farbe.

### Abnahme

- `docs/manual-acceptance.md` wird um prüfbare Punkte pro Stufe erweitert:
  - Leicht: legt erkennbar zufällig, bleibt regelkonform, stapelt wenn möglich;
  - Mittel: Verhalten unverändert gegenüber Epic 2;
  - Schwer: greift Gegner mit wenigen Karten bevorzugt an, spielt Wild Draw Four nicht leichtfertig,
    stapelt weiterhin +2 vor +4;
  - UI: Stufe im Startbildschirm wählbar, Default Mittel, Label im Spiel sichtbar;
  - Sitzung: „Neue Runde" behält die Stufe, „Spielerzahl ändern" behält die Auswahl, Reload → Mittel;
  - bestehende Abnahme aus Epic 1/2 läuft weiter durch.
- Kein neues Test-Framework, keine automatisierten Tests.

### Nicht Teil dieses Epics

- Statistik über Runden (Siege/Niederlagen) — verschoben auf ein späteres Epic.
- Pro-Bot-Stufen, Stufenwechsel während der Runde, Persistenz der Stufe.
- Änderungen an Spielregeln, Stapel-Reihenfolge, „Tres!"-Mechanik oder am Kartendesign.
- Multiplayer, Sound, neue Assets.

### ADR-Kandidat

- Falls die Umsetzung die Stufen als austauschbare Heuristik-Funktionen mit ausschließlich
  öffentlichen Infos strukturiert, wird das als ADR dokumentiert (Entscheidung während
  `/implement-spec`, nicht erfragt).

## Frontier / Nächste Runde

**Leer.** Alle Zweige sind entschieden; die Spec ist bereit für `/implement-spec`.

## Änderungsprotokoll

| Spec | Inhalt | Status |
| --- | --- | --- |
| 1 | Stack, Epic-Umfang, Regel-Anzeige, „Tres!"-Timing | Abgeschlossen |
| 2 | Abläufe, Sortierung, Regel-Overlay, Abnahme | Abgeschlossen |
| 3 | Epic 3: Bot-Schwierigkeitsgrade (Leicht/Mittel/Schwer) | Antworten eingearbeitet, Frontier leer |
