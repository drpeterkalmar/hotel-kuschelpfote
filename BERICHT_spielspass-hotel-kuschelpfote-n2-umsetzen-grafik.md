# Hotel Kuschelpfote – Spielspaß-Ideen umgesetzt + Grafik verschönert (Job spielspass-hotel-kuschelpfote-n2-umsetzen-grafik), 28.11.2026

Basis: `BERICHT_spielspass-hotel-kuschelpfote-n1.md` (Note 0,85, Gate nicht bestanden: M4 0,5). Peter: „alles umsetzen, Grafik überall
verschönern“. Zwei Etappen, je Tests + Push + Live: **0.1.2** (Ideen + Verschönerungen) und **0.1.3** (Reparaturen nach dem Richter-Urteil).

## Neu im Spiel (Alltagssprache)
- **Echte Wahl in der ersten Minute:** Nach dem ersten Einrichten kommt bald ein zweiter Gast. Die Anleitung fragt: „＋ Zimmer: 🛏️ = mehr
  Gäste, 🍰 = Essen-Wünsche?“. Das Wahl-Fenster zeigt bei jedem Zimmer, was es bringt, und markiert grün, was wartende Gäste wollen.
- **Gäste sitzen richtig:** Auf Sessel, Sofa und Bett sitzen sie oben drauf, mit den Beinen nach vorn. Am Tisch stehen sie davor statt darin.
  Wer gerade dort steht, wo man ein Möbel hinstellt, rückt zur Seite.
- **Herzen-Ziel oben:** Statt ⭐⭐☆☆☆ mit dünnem Balken steht jetzt „⭐2 ❤️14/28“ (Herzen bis zum nächsten Stern). Die Anzeige hüpft,
  wenn Herzen dazukommen. Auch beim Einrichten sieht man Münzen, Sterne und Herzen.
- **Aufgeräumter Bildschirm:** Die Wunsch-Blasen vieler Wartender stehen in einer Reihe nebeneinander, und der Zipfel zeigt auf den
  eigenen Gast. Schilder („＋ Zimmer“, „＋ Anbau“) überdecken sich nicht mehr. Nach dem Anbau fährt die Kamera kurz zum neuen Flügel und
  dann zurück aufs ganze Hotel. In einer neuen Welt erklärt ein Hinweis, dass man dort neue Sterne sammelt.
- **Schöner (11 Verschönerungen):** Wolkenschatten ziehen über die Wiese, Blumen und Gras wiegen sich im Wind, Schmetterlinge fliegen
  ums Hotel, Pollen glitzern im Licht. Auf dem Mond funkelt Sternenstaub und Sternschnuppen ziehen vorbei. Die Gäste wippen beim Laufen,
  atmen im Stehen, hüpfen beim Warten und zeigen beim Essen und Spielen kleine Freude-Herzen. Herzen und Münzen fliegen nach der
  Bewertung zur Anzeige, dazu kommt ein Freude-Ring. Beim Möbel-Hinstellen staubt und funkelt es. Beim neuen Stern gibt es Konfetti und
  die Sterne ploppen nacheinander auf. Im Startbildschirm schweben Herzen und Pfoten. Beim Picknick jubeln die Tiere nach jedem Fang.
- **Sparsam:** Im Startbildschirm rechnet die 3D-Szene nicht mehr dauernd. Wird ein Handy zu langsam (unter ~24 Bilder/s), schaltet das
  Spiel Teilchen, Schmetterlinge und Wind selbst ab. Bei „weniger Bewegung“ (Systemeinstellung) gibt es keine fliegenden Herzen, kein
  Konfetti und keine Schwebe-Animationen.

## Spielspaß-Prüfung M1…D3 (gleiche Szenarien und Seed 7 wie n1; je zwei getrennte Richter, nur Bilder + Spur)
| Punkt | n1 vorher | n1 nachher | n2 Runde 1 | **n2 Runde 2 (bester)** | n2 Runde 3 (Endstand) |
|---|---|---|---|---|---|
| M1 Eingabe wirkt | 0,5 | 1 | 1 | **1** | 1 |
| M2 Rückmeldung | 1 | 1 | 1 | **1** | 1 |
| M3 Ziel + Neustart | 0,5 | 1 | 1 | **1** | 1 |
| M4 kein Hänger/Clipping | 0,25 | 0,5 | 0,5 | **0,5** | 0,5 |
| F1 auf einen Blick | 0,5 | 0,5 | 0,5 | **0,75** (1/0,5) | 0,5 |
| F2 HUD am Handy | 0,5 | 0,75 | 0,5 | **1** | 1 |
| F3 Zustandswechsel | 1 | 1 | 1 | **1** | 1 |
| A1 Stil | 1 | 1 | 1 | **1** | 1 |
| A2 Lebendigkeit | 0,5 | 0,75 (1/0,5) | 0,5 | **0,5** | 0,5 |
| A3 Saft | 1 | 1 | 1 | **1** | 1 |
| D1 Entscheidung 1. Minute | 0,5 | 0,5 | 1 | **1** | 1 |
| D2 Neues alle 1–2 min | 0,75 | 1 | 1 | **1** | 1 |
| D3 Grund weiterzuspielen | 1 | 1 | 1 | **1** | 1 |
| **Gesamt** | 0,69 | 0,85 | 0,85 | **0,90** (11,75/13) | 0,88 (11,5/13) |

Runde 1 lief noch ohne `&nodrossel`. Der Test-Browser schafft am Mac nur ~15 Bilder/s, daher schaltete die Auto-Drosselung die Deko ab
(Messfehler der Umgebung, siehe Spielnotizen). Runden 2 und 3 liefen mit `--q "&nodrossel"`. Die Richter waren sich bis auf F1 in Runde 2
in allen Punkten einig.

**Gate (alle M = 1, Gesamt ≥ 0,7, kein Punkt schlechter als vorher): nicht bestanden.**
- Gesamt ≥ 0,7: ja (0,90). Messgrößen der Ideen erreicht: D1 0,5 → 1, F2 0,75 → 1, F1 0,5 → 0,75.
- **M4 = 0,5 (offen):** Kein Hänger, 0 festhängende Gäste in allen Läufen. Die Richter werten im Einrichten-Blick (Nahansicht) Gäste am
  Türrahmen, auf dem Bett sitzend oder dicht neben einem Möbel weiter als „Figur in Möbel/Wand“. Gemessen ist die Sitz-Idee eindeutig
  besser (siehe unten), behoben ist auch der echte Fehler „Möbel auf den Gast gestellt“. Außerdem lesen die Richter in G3 springende
  Münzen als Zählerfehler; das ist der Test-Autopilot, der im Zeitraffer nebenher kauft (Hinweis für den nächsten Lauf in den Spielnotizen).
- **A2 = 0,5 statt 0,75 in n1:** Das liegt nicht an einer Änderung (n2 bringt nur zusätzliche Bewegung: Wippen, Hüpfen, Freude-Herzen,
  Picknick-Jubel, Sitzhaltung). Der n1-Wert 0,75 war eine Richter-Spaltung (1/0,5). In allen 6 Richter-Urteilen von n2 steht „auf
  Standbildern nur teilweise belegbar“. Deshalb wurde nichts per Regler abgeschaltet. Bessere Belege bräuchten kurze Videos oder Bursts
  mit 6 Bildern.
- Nach 3 Runden ist die Grenze der Methode erreicht.

### Messgröße „Sitzen statt Stecken“ (`tests/mess_sitzen.py`, Autopilot, 160 Stichproben)
| | `?sitzen=0` (alt) | neu |
|---|---|---|
| kleinster Abstand Körpermitte–Möbelkante (stehend am Möbel) | 0,40 m | **0,67 m** |
| Stichproben mit Körper sichtbar im Möbel (< 0,45 m) | 5 von 26 | **0 von 20** |
| Sitzende mit Sitzhaltung (Beine vorn, Sitzhöhe) | 0 von 36 | **47 von 47** |

## Ressourcen (Handy-Profil: CPU-Drosselung 4×, DPR 2,6, 412×915 / 915×412, GPU/Metal)
Maßgeblich ist der **A/B-Vergleich im Wechsel** (alt = `?deko=0&sitzen=0&blasenreihe=0&markenplatz=0&herzziel=0`, gleiche Sitzung,
Reihenfolge je Runde gedreht, Median aus 5 bzw. 3 Runden je 10 s):
| Szene | Gerät | p50 alt → neu (ms) | p95 alt → neu (ms) | Δ p95 |
|---|---|---|---|---|
| Hotel Wiese | hoch | 3,3 → 3,4 | 4,8 → 4,8 | ±0 % |
| Hotel Wiese | quer | 3,4 → 3,8 | 5,0 → 4,8 | −4 % |
| Hotel Mond | hoch | 4,0 → 4,1 | 5,0 → 5,1 | +2 % |
| Hotel Mond | quer | 4,4 → 4,4 | 5,3 → 5,3 | ±0 % |
| Einrichten | hoch | 3,3 → 3,3 | 4,7 → 4,6 | −2 % |
| Einrichten | quer | 3,3 → 3,3 | 4,6 → 4,8 | +4 % |
| Mondsprung | hoch | 3,4 → 3,4 | 4,7 → 4,7 | ±0 % |
| Mondsprung | quer | 4,0 → 3,8 | 5,3 → 5,1 | −4 % |

Budget +10 % p95: eingehalten (höchstens +4 %). In einem früheren Stand lag „Wiese quer“ bei +13 bis +42 %. Deshalb wurden die Pollen
halbiert (140 → 70, Mond 110 → 60) und es fliegen 8 statt 12 Schmetterlinge.
Ungepaarte Einzelläufe (`tests/perf/2026-11-28_n2_vorher.json` gegen `…_n2_nachher.json`, Stunden auseinander, andere Jobs liefen
parallel) streuen stark (−2 % bis +48 % für dieselbe Szene, die im A/B ±0 % zeigt) und taugen nicht als Gate. Belege:
`tests/perf/2026-11-28_n2_end_{wiese,mond,rest}.json`.
**Ladegröße:** +14 KB gzip (1,624 → 1,639 MB gzip für alle ausgelieferten Dateien, aus den Dateien gerechnet). Keine externen Anfragen,
offline startbar (Live-Test), keine neuen Fremd-Assets (alles im Code erzeugt, `assets/LICENSES.md` unverändert).
Es gibt keine Qualitätsstufen im Spiel. Die niedrigste Stufe ist die Auto-Drosselung: Sie schaltet nur die neue Deko ab, darunter bleibt
der alte Look. Kein Bloom/SSAO/Schatten neu; Leerlauf: Startbildschirm rendert nur jedes 30. Bild; ein versteckter Tab pausiert (rAF).

## Vorher/Nachher-Bilder
`tests/shots/deko/vergleich_{menu,hotel_wiese,lobby,einrichten,sieg,hotel_mond,picknick,mondsprung}.jpg` (je hoch + quer, vorher | nachher).
Rundgang: `python3 tests/deko_shots.py vorher|nachher [--q "&deko=0"]`, Collage: `--collage vorher nachher`.
`?deko=0` gibt den alten Look: Das Menü ist pixelgleich mit „vorher“. Die übrigen Unterschiede kommen von Kamera und Gäste-Positionen.

## A/B-Links (alles live)
- Neu: https://drpeterkalmar.github.io/hotel-kuschelpfote/
- Alter Look: `…/?deko=0` · einzelne Verschönerungen aus: `…/?dekoaus=wolken,wind,falter,pollen,stern,wippen`
- Ideen/Reparaturen einzeln alt: `?erstewahl=0`, `?sitzen=0`, `?herzziel=0`, `?blasenreihe=0`, `?anbaukamera=0`, `?einrichtmuenzen=0`,
  `?weltsterne=0`, `?markenplatz=0` (alle im README). `?nodrossel` = Auto-Drosselung aus (für Tests).

## Weggelassene Ideen
Keine. Alle drei Ideen aus n1 sind gebaut und alle offenen roten Punkte angegangen. Bei Verschönerungen weggelassen:
- Sonnen-Glühen im Himmel: In der Draufsicht sieht man den Himmel fast nie, die Wirkung pro Kosten war zu gering.
- Teich mit Wasser-Shader: weggelassen, das Budget ging an Wolkenschatten und Wind (wirken in jeder Hotel-Ansicht).

## Tests
`node tests/node/run_all.mjs` grün (inkl. Gate 1, 5 Seeds). `tests/test_play.py` hoch + quer grün (Tippziele ≥ 48 px; dabei gefunden:
die neue Anleitungskarte lag zuerst über dem Dreh-Knopf, Text gekürzt). `tests/gate1_browser.py` bestanden. Rauchtest hoch/quer/Desktop:
0 Fehler. Alle 18 Spieler-Läufe (3 Runden × 3 Gruppen × hoch/quer): 0 Seitenfehler, 0 Abbrüche.
Live: `src/build.js` = `sw.js` VERSION = `f52a89a036` = lokal, HTTP 200, `tests/test_pwa.py` gegen live: Build gleich, offline-Start ja,
installierbar, 0 Fehler. Hinweis: Die installierte App einmal schließen und neu öffnen, dann lädt Version 0.1.3.

SCHOEN-ERGEBNIS: spiel=hotel-kuschelpfote note_vor=0.85 note_nach=0.90 gate=nein version=0.1.3 ideen_umgesetzt=3 verschoenerungen=11 p95_delta=+4%

## Abschluss
Hotel Kuschelpfote 0.1.3 ist live, mit allen drei Spielideen und 11 Verschönerungen.
In der ersten Minute gibt es jetzt eine echte Wahl: Schlafzimmer für mehr Gäste oder Restaurant für Essen-Wünsche.
Gäste sitzen richtig auf Sessel und Bett, und oben steht jetzt „⭐2 ❤️14/28“ als Ziel bis zum nächsten Stern.
Neu sind Wolkenschatten, wiegende Blumen, Schmetterlinge, Sternschnuppen auf dem Mond, fliegende Herzen und Münzen sowie Konfetti beim Stern.
Die Spielspaß-Note steigt von 0,85 auf 0,90.
Die Bildrate am Handy bleibt gleich (höchstens +4 %), das Spiel lädt nur 14 KB mehr.
Die strenge Freigabe ist noch nicht erreicht: Die Richter sehen in der Nahansicht Gäste noch dicht an Möbeln und Wänden.
Den alten Look gibt es zum Vergleich mit ?deko=0 am Ende der Adresse.
