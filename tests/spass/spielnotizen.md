# Spielnotizen für den nächsten Spieler-Lauf (Hotel Kuschelpfote)

Stand 28.11.2026, Lauf `spielspass-hotel-kuschelpfote-n1`. Erst lesen, dann `tests/spass/spieler.py` fahren.
Was der vorige Lauf tatsächlich getan hat, steht in `shots/<gruppe>/trace.json` – hier nur Hinweise.

## Bestätigt (gesehen in Spur + Bildern)
- Erster Gast kommt nach ~3 s Spielzeit, steht aber erst nach ~15–20 s echt an der Theke (Zug, Laufweg). **Blase erst
  antippen, wenn der Gast steht** (`state === 'queue'`) – eine wandernde Blase verfehlt der Skript-Tipp (G1 quer, Versuch 1;
  alter `test_play.py` war deshalb wackelig).
- Anleitung: 6 Schritte, wartet jeweils auf die passende Handlung; Schritt 6 hat „👍 OK“ (`#tut .nx`). `#tut .sk` =
  Überspringen – nicht versehentlich tippen.
- Das erste Möbel ist geschenkt (`sim.geschenk`), danach kosten Möbel 5–16 🪙. Wunsch-Möbel sind grün umrandet
  (`#cList .item.want`), seit n1-Spielspaß auch der Reiter (`#cTabs button.want`), und der Katalog öffnet auf dem Wunsch-Reiter.
- Ein Gast mit erfülltem Wunsch gibt 5 ❤️ (+49 🪙), ohne 2 ❤️ (+28 🪙). Erster Stern bei 8 Herzen (~150 s bei `tempo=3`).
- Im 1. Flügel gibt es zwei Zimmer (1A fertig, 1B leer). Sind beide belegt, hilft nur 🏗️ Anbau (50 🪙). Die Meldung sagt
  jetzt den richtigen Weg (Zimmer / Bett / Anbau).
- `.badge.build` ist auch die Ausflug-Marke (🧺 + 120)! Für „＋ Zimmer“ nach Text filtern (`tippe_text`).
- Ausflug: vor dem Tipp auf 🧺 die Hotelzeit kurz anhalten (`__game.timeScale(0)`), sonst ersetzt ein Stern-Fenster das
  Ausflug-Fenster; im Ausflug Zeit wieder auf 1 (sonst kommen keine Schmetterlinge, `open: 0`).
- Mondhotel öffnet bei 3 ⭐ (Fenster mit „🚀 Hinfliegen“). Herzen/Sterne zählen je Welt – im Mond startet die Anzeige bei 0
  (Startbildschirm summiert alle Welten). Richter hielten das für einen Zählerfehler: ist Absicht, aber erklärungsbedürftig.
- Neu anfangen: Menü ☰ → „Spielstand wechseln“ → „🗑️ Neu anfangen“ → Frage „Ja“. Vor n1-Spielspaß lag die Frage
  unsichtbar hinter dem Startbildschirm (Neustart unmöglich).

## Unbestätigt / für den nächsten Lauf
- Seed: `Math.random` wird ersetzt, trotzdem weichen Gast-Wünsche zwischen Läufen ab (Zufall hängt an der Bildrate).
  Für echte Gleichheit bräuchte die Sim einen eigenen Seed (`opts.rng`) per URL – nicht gebaut (kein Feature-Auftrag).
- Gäste stehen beim Benutzen in/auf Möbeln (Tisch, Sessel) – Richter werten das als „Figur im Möbel“ (M4 0,5). Ob ein
  Sitz-Versatz reicht, nicht geprüft.
- Viele wartende Gäste hochkant: Blasen drängen sich trotz Versatz (Lobby ist schmal) – nächster Lauf: G2 hoch mit 4 Wartenden
  gezielt fotografieren.
- Querformat nach Anbau: Kamera fährt zum neuen Flügel, wartende Gäste unten aus dem Bild (G2 neu3 #39–#41).
- D1 (echte Entscheidung in der ersten Minute) bleibt schwach – die Anleitung ist linear.

## Stand 28.11.2026, Lauf `spielspass-hotel-kuschelpfote-n2-umsetzen-grafik` (Runden n2, n2b, n2c)
- **Immer `--q "&nodrossel"` mitgeben:** Der Test-Browser (direkt per Playwright gestartet) läuft am Mac nur mit ~15 Bildern/s
  (Zeitgeber-Drosselung). Dann schaltet die Auto-Drosselung nach 3 s Schmetterlinge/Pollen/Wind ab – die Richter sehen weniger Leben
  als ein echtes Handy. Runde n2 lief noch ohne den Schalter.
- G1: Nach „Fertig“ fragt die Anleitung „Noch ein Gast! Tippe ＋ Zimmer …“; der Spieler tippt „＋ Zimmer“ und nimmt die grün markierte
  Wahl, sonst Schlafzimmer. Bau-Entscheidung kam in allen Läufen nach 40–46 s, der 2. Gast zieht danach ins neue Zimmer.
- G3: Die Münzen springen im Zeitraffer, weil der Autopilot nebenher kauft (z. B. 36 → 30 nach dem Ausflug). Richter lesen das als
  Zählerfehler. Nächster Lauf: Autopilot während Ausflug und Stern-Fenster anhalten (`__game.autoplay(false)`), danach wieder an.
- Richter werten Gäste im Einrichten-Blick (Nahansicht) streng: Figur am Türrahmen/auf dem Bett = „in Möbel/Wand“. Sitzen auf Sessel und
  Bett wird teils als „steckt im Bett“ gelesen.
- Hochkant mit 4 Wartenden: Blasen stehen jetzt in einer Reihe; Richter bemängeln trotzdem die dicht stehenden Figuren (Warteplätze
  1,2 m auseinander, Tiere ~1 m breit).
