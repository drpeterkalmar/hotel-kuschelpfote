# Hotel Kuschelpfote – Spielspaß-Prüfung (Job spielspass-hotel-kuschelpfote-n1), 28.11.2026

Methode: `~/.hermes/skills/creative/3d-webgame-vision-loop/references/spielspass-pruefung.md` (drei Szenario-Gruppen,
13 Punkte, Richter getrennt, erst Zahlen dann Begründung). Spieler: `tests/spass/spieler.py` (Playwright, echte Fingertipps
auf sichtbare Knöpfe/Blasen, Handy hoch 412×915 + quer 915×412, GPU/Metal, stumm, fester Seed 7). Richter: je zwei getrennte
Vision-Agenten, die nur die nummerierten Bildbögen + Spur sehen (`tests/spass/shots/<gruppe>/richter/`), keinen Code.
Wertung je Punkt = Mittel der zwei Richter (Abweichung 1 kam nicht vor).

## Ergebnis M1…D3

| Punkt | vorher (R1/R2) | nachher (R1/R2) | |
|---|---|---|---|
| M1 Eingabe wirkt | 0,5 (0,5/0,5) | **1** (1/1) | Neustart + Picknick-Tipps wirken |
| M2 Rückmeldung | 1 | 1 | |
| M3 Ziel + Neustart | 0,5 | **1** | „Neu anfangen“ ging nicht (Frage unsichtbar) |
| M4 kein Hänger/Clipping | 0,25 (0,5/0) | 0,5 | Neustart-Hänger weg; Rest: Gäste in Möbeln beim Benutzen |
| F1 auf einen Blick | 0,5 | 0,5 | |
| F2 HUD am Handy | 0,5 | 0,75 (Ganzspiel 0,5; G2-Runde 3: 1/1) | Weltname hochkant nicht mehr abgeschnitten |
| F3 Zustandswechsel | 1 | 1 | |
| A1 Stil | 1 | 1 | |
| A2 Lebendigkeit | 0,5 | 0,75 (1/0,5) | (nichts geändert; Ausflug jetzt im Bild) |
| A3 Saft | 1 | 1 | |
| D1 Entscheidung 1. Minute | 0,5 | 0,5 | |
| D2 Neues alle 1–2 min | 0,75 (0,5/1) | 1 | |
| D3 Grund weiterzuspielen | 1 | 1 | |
| **Gesamt** | **0,69** (9,0/13) | **0,85** (11,0/13) | |

**Gate (alle M = 1, F ≥ 0,8, Gesamt ≥ 0,7): nicht bestanden** – M4 = 0,5 und Lesbarkeit 0,75. Gesamt ≥ 0,7 ist erreicht.

## Reparaturen (nur Mechanik/Lesbarkeit, je mit Regler `?name=0` = alt)
| # | Was | Warum (Beleg) | Regler | Datei |
|---|---|---|---|---|
| 1 | „Spielstand neu anfangen?“-Frage liegt über dem Startbildschirm | Frage öffnete sich unsichtbar dahinter (z-index 20 < 30) → Neustart unmöglich (G3 vorher #24–#26, beide Richter) | `startfrage` | screens.js, style.css |
| 2 | Welt-Anzeige oben rechts hochkant nur als Symbol | „Blumenw…“/„Mondhot…“ abgeschnitten (G1 #2, G3 #20) | `hudkurz` | screens.js, style.css |
| 3 | Nach „Fertig“ beim Einrichten Kamera zurück zur Ansicht von vorher | Hotel stand hochkant halb aus dem Bild, „＋ Zimmer“ und Gäste unerreichbar; Skript-Spieler baute deshalb nie ein 2. Zimmer (G2 vorher hoch) | `kamerazurueck` | furnish.js |
| 4 | Katalog-Reiter mit Wunsch-Möbeln grün markiert, Katalog öffnet dort | Wunsch (🍰, 🛋️) lag in einem anderen Reiter; Anleitung „Grün = passt“ zeigte nichts Grünes, Hand zeigte auf Nachttisch → 0 Herzen (G1 vorher #8–#10). Nachher: 🥕 → Karotten-Tisch, erste 5-❤️-Wertungen in G2 | `wunschreiter` | furnish.js, style.css |
| 5 | Wunschblasen dicht stehender Gäste versetzt (spätere Ankunft rutscht nach oben) | Blasen überdeckten sich quer (G2 vorher #32–#35) | `blasenversatz` | overlay.js |
| 6 | Gäste im Zimmer mit 0,5 m Wandabstand (nur Darstellung) | Körper ragte halb in die Wand (G2 neu #10, #53). Gemessen: min. Abstand 0,40 → 0,50 m, 48 → 0 Stichproben unter 0,45 m; Richter-Runde 2 meldet keine Wand mehr | `wandabstand` | main.js |
| 7 | „Alle Zimmer voll“ nennt den passenden Weg (Zimmer bauen / Bett stellen / Anbau) | Hinweis sagte „Schlafzimmer bauen“, obwohl kein Bauplatz frei war (G2 neu2 #28–#29) → G2-Runde 3: Spieler folgt dem Hinweis, baut 2 Anbauten; F2 0,5 → 1 | `vollhinweis` | overlay.js |

Jede Reparatur: dieselbe Gruppe neu gefahren und gerichtet, kein Punkt fiel (G2: 3 Runden, Grenze erreicht).
Nebenbei: `tests/test_play.py` war wackelig (tippte die noch wandernde Blase) und prüfte „Möbel kostet Münzen“, obwohl
seit Peters Regel vom 28.10. das erste Möbel geschenkt ist – beides angepasst, sonst nichts an Peters Wünschen geändert.

Gates: `node tests/node/run_all.mjs` grün; `tests/test_play.py` hoch + quer grün (alle Tippziele ≥ 48 px); Rauchtest hoch/quer/
Desktop 0 Fehler; Gate 1 im Browser bestanden (29 glückliche Gäste, 4 Anbauten, 4 Sterne, 0 hängend, 0 Fehler).
Alle Spieler-Läufe nachher: 0 Seitenfehler, 0 Abbrüche.

Version **0.1.1**, Build/Service-Worker `bac121ddc8`, live (siehe unten).

## Offene rote Punkte
- **M4 0,5:** Gäste stehen beim Benutzen sichtbar in Tisch/Sessel (G2 neu3 #17, #25, #37); Richter werten das als Clipping.
  Kein Hänger, keine falschen Zähler. Nicht mehr repariert (3 Runden G2 erreicht).
- **F1 0,5:** hochkant drängen sich die Blasen von 3–4 Wartenden trotz Versatz (schmale Lobby); quer fährt die Kamera nach
  dem Anbau zum neuen Flügel, wartende Gäste unten aus dem Bild (G2 neu3 #39–#41).
- **F2:** Im Einrichten fehlt die Münz-/Stern-Leiste (bewusst, Platz für Katalog) – Richter vermissen sie; Herzen nur als Balken.
- Mondhotel zeigt eigene Sterne/Herzen (startet bei 0) – Absicht, aber Richter lasen es als Zählerfehler.

## Ideen für die nächste Version (Optik/Tiefe – nicht gebaut, keine freie Hand)
1. **D1 – erste Wahl in Minute 1:** zweiter Gast erscheint, während das einzige Zimmer belegt ist, und die Anleitung bietet
   „＋ Zimmer: Schlafzimmer oder Restaurant?“ an. Messgröße: G1-Spur zeigt vor 60 s eine Bau-Entscheidung; Richter D1 ≥ 0,75.
2. **A2/M4 – Sitzen statt Stecken:** Gäste setzen sich beim Benutzen sichtbar *auf* Sessel/Stuhl (Sitzhöhe + kleiner Versatz) statt
   im Möbel zu stehen. Messgröße: G2-Richter nennen 0 „Figur im Möbel“, M4 → 1.
3. **D3/F2 – Herzen-Zähler im HUD mit Ziel:** „❤️ 14 / 28 bis ⭐⭐“ statt nur dünnem Balken, plus kurzer Hüpfer beim Füllen.
   Messgröße: beide Richter lesen den Stern-Fortschritt aus einem Bild ab (F2 = 1 in allen Gruppen).

## Belege
- Spieler/Spuren/Bögen: `tests/spass/shots/{g1,g2,g3}` (vorher), `{g1_neu,g2_neu2,g2_neu3,g3_neu}` (nachher); Rohbilder nur lokal.
- Richter-Anleitung: `tests/spass/richter_prompt.md`, `richter_prompt_g2.md`. Spielnotizen: `tests/spass/spielnotizen.md`.

## Live
https://drpeterkalmar.github.io/hotel-kuschelpfote/ – HTTP 200; ausgeliefert `src/build.js` = `bac121ddc8`, `sw.js` VERSION =
`bac121ddc8`, `src/config.js` enthält die neuen Regler. G3 gegen die Live-Seite gefahren (hoch + quer): Stern → Mondhotel →
Menü → Neu anfangen → Ja → frischer Start klappt, 0 Seitenfehler (`tests/spass/shots/g3_live/trace.json`).
Hinweis: installierte App einmal schließen und neu öffnen, dann lädt die neue Version.

SPASS-ERGEBNIS: spiel=hotel-kuschelpfote vorher=0.69 nachher=0.85 gate=nein version=0.1.1 reparaturen=7

## Abschluss
Hotel Kuschelpfote ist nach der neuen Spielspaß-Methode geprüft: Note 0,69 vorher, 0,85 nachher (Ziel 0,7).
Echter Fehler behoben: „Neu anfangen“ ging nicht, weil die Sicherheitsfrage unsichtbar hinter dem Startbild lag.
Dazu 6 Lesbarkeits-Fixes am Handy, z. B. ist das Hotel nach dem Einrichten wieder ganz im Bild, gewünschte Möbel sind grün markiert und der Hinweis „Zimmer voll“ sagt jetzt, was hilft.
Version 0.1.1 ist live, alle Tests sind grün und 0 Fehler hoch und quer.
Die strenge Freigabe ist noch nicht ganz erreicht: Gäste stehen beim Benutzen sichtbar „in“ Tisch oder Sessel, und bei vielen wartenden Gästen wird es hochkant eng.
Ideen für später, nicht gebaut: eine echte Wahl in der ersten Minute, Gäste setzen sich auf Möbel, Herzen-Zähler mit Ziel.
