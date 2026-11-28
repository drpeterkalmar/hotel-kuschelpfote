# 🐾 Hotel Kuschelpfote

Ein niedliches Hotel-Aufbauspiel mit Tier-Gästen – gebaut für Alessia, Emilia und Livia.
Handy zuerst (hoch und quer), läuft auch am Computer. Spielen: **https://drpeterkalmar.github.io/hotel-kuschelpfote/**
(„Zum Startbildschirm hinzufügen" → läuft wie eine App, auch offline).

## Spielidee
- Das Hotel liegt in einer **3D-Draufsicht** (schräg von oben, wie Sims/Two Point Hotel, aber niedlich): Lobby vorn, ein Gang nach
  hinten mit Zimmern links und rechts. Das Hotel wächst **in die Fläche** (🏗️ Anbau = neuer Flügel mit zwei Zimmern), ab dem
  5. Anbau entsteht ein 1. Stock (Aufzug am Gang-Anfang, Etagen-Knöpfe ▲/▼). Wände zur Kamera hin senken sich automatisch ab,
  damit man immer in die Zimmer sieht; keine Decken.
- **Kamera:** ein Finger = verschieben, zwei Finger = zoomen, drehen (rastet auf 45° ein) und kippen; Knöpfe ⟲ ⟳.
  Am Computer: Maus ziehen = verschieben, rechte Maustaste = drehen/kippen, Rad = zoomen, Q/E = drehen, R/F = kippen.
- **Gäste** reisen an (Blumen-Zug bzw. Mond-Shuttle), warten fröhlich in der Lobby und zeigen ihre **Wünsche als Bilder**
  (🛏️ weiches Bett, 🌸 Blumen, 🍰 Kuchen, 🛁 Baden …). Gast antippen → Zimmer mit ❤️ antippen → der Gast läuft hin (Aufzug!),
  benutzt die Möbel (essen, tanzen, schlafen), reist ab und gibt **1–5 Herzen + Münzen**.
- **Einrichten** (in derselben Ansicht – die Kamera fliegt aufs Zimmer, das Raster erscheint): Zimmer antippen → Möbel aus der Leiste ins Zimmer ziehen (grün = passt), antippen = drehen, umfärben,
  wegnehmen, Rückgängig. Tapete wechseln. Wegnehmen gibt das Geld zurück.
- **Bauen**: Anbauten (🏗️), Zimmer-Typen (Schlafzimmer, Restaurant, Bad & Spa, Spielzimmer), Ausflugsort.
- **Sterne**: Herzen bringen Hotel-Sterne → neue Möbel, mehr Etagen und neue Welten.
- **Ausflüge mit Mitmach-Spiel** (45 s, man kann nicht verlieren): Blumenpicknick (Schmetterlinge und Leckereien antippen)
  und Mond-Ausflug im Raumanzug (Tippen = riesiger Mondsprung, ~5 s in der Luft, Mondsteine und Sternenstaub sammeln).
- **Welten**: Blumenwiese (Start mit kurzer Bild-Anleitung) und **Mondhotel** (1/6 Schwerkraft: Gäste hüpfen in langsamen,
  hohen Bögen). Ski-Resort, Beach-Resort, Unterwasserhotel und Kreuzfahrtschiff kommen in Teil 2.
- **Sammelalbum** mit allen 24 Tieren, **3 Spielstände** (jede Tochter ihren eigenen, mit Tier-Bild), Speichern automatisch.
- Kein Verlieren, keine Strafen, kein Zeitdruck.

## URL-Schalter (zum Ausprobieren)
| Schalter | Wirkung |
|---|---|
| `?alles=1` | alles frei (Welten, Möbel, Etagen), Münzen unbegrenzt |
| `?geld=500` | Startmünzen eines **neuen** Spielstands |
| `?tempo=3` | Spielzeit 3× schneller |
| `?schwerkraft=0.1667` | Mond-Schwerkraft als Anteil von g (Standard 1/6; `1` = Erde) |
| `?welt=mond` | direkt in eine Welt (wenn freigeschaltet oder mit `alles=1`) |
| `?tutorial=0` | Anleitung aus |
| `?ton=0` | Ton aus |
| `?slot=0&name=Test` | Spielstand direkt öffnen (für Tests) |
| `?nosw` | ohne Service-Worker (Entwicklung) |
| `?startfrage=0` | alt: „Neu anfangen?“-Frage unsichtbar hinter dem Startbildschirm (Spielspaß-Prüfung 28.11.) |
| `?hudkurz=0` | alt: Weltname oben rechts auch hochkant ausgeschrieben (wurde abgeschnitten) |
| `?kamerazurueck=0` | alt: nach „Fertig“ beim Einrichten bleibt die Kamera beim Zimmer (Hotel halb aus dem Bild) |
| `?wunschreiter=0` | alt: Katalog öffnet immer auf „Schlafen“, Reiter ohne grüne Wunsch-Markierung |
| `?blasenversatz=0` | alt: Wunschblasen dicht stehender Gäste übereinander |
| `?wandabstand=0` | alt: Gäste ragen im Zimmer halb in die Wand |
| `?vollhinweis=0` | alt: „Alle Zimmer voll“ sagt immer „Schlafzimmer bauen“, auch wenn nur ein Anbau hilft |
| `?erstewahl=0` | alt: kein früher 2. Gast, keine Anleitungs-Frage „Schlafzimmer oder Restaurant?“, Wahl-Fenster ohne Hinweis (n2, 28.11.) |
| `?sitzen=0` | alt: Gäste stehen beim Benutzen im Sessel/Tisch statt darauf zu sitzen bzw. davor zu stehen |
| `?herzziel=0` | alt: Sterne als ⭐⭐☆☆☆ mit dünnem Balken statt „⭐2 ❤️14/28“ |
| `?blasenreihe=0` | alt: Blasen vieler Wartender nur nach oben versetzt (hochkant gedrängt) |
| `?anbaukamera=0` | alt: nach dem Anbau bleibt die Kamera beim neuen Flügel (Wartende aus dem Bild) |
| `?einrichtmuenzen=0` | alt: beim Einrichten keine Münz-Anzeige |
| `?weltsterne=0` | alt: kein Hinweis, dass eine neue Welt eigene Sterne sammelt |
| `?markenplatz=0` | alt: „＋ Anbau“-/„＋ Zimmer“-Schilder dürfen sich am Rand überdecken (quer) |
| `?deko=0` | alter Look (ohne Wolkenschatten, Wind, Schmetterlinge, Pollen/Sternenstaub, Sternschnuppen, Wippen, fliegende Herzen/Münzen, Freude-Ring, Möbel-Staub, Konfetti, Startbild-Animation) |
| `?dekoaus=wolken,wind,falter,pollen,stern,wippen` | einzelne Verschönerungen aus |
| `?nodrossel` | Auto-Drosselung der Deko aus (sonst: unter ~24 Bildern/s fallen Teilchen/Schmetterlinge/Wind weg) |

Beispiel: `…/hotel-kuschelpfote/?alles=1&welt=mond`

## Technik
three.js r186 ohne Build (ES-Module, Import-Map), eigener Grundriss (Wände je Blickrichtung abgesenkt) mit gebackener Umgebungsverdeckung,
instanzierte Möbel/Tiere (wenige Draw-Calls), weiche Kontaktschatten, Bloom + Pastell-Grading, PWA mit Service-Worker
(Version = Inhalts-Hash, im Menü sichtbar). Ton wird im Browser erzeugt (iPhone: `audioSession = 'ambient'`, Lautlos-Schalter wird respektiert).

```
src/core/      Spiel-Logik ohne Grafik (Hotel, Wegfindung, Gäste, Wünsche, Wirtschaft, Speichern, Autopilot) – Node-getestet
src/worlds/    eine Datei je Welt (nur Daten) + index.js
src/excursions/ ein Mitmach-Spiel je Ausflug
src/gfx/       Renderer/Nachbearbeitung, Hotel-Grundriss (hotel.js), Kulissen (env_<welt>.js), Tiere, Partikel
src/game/      Kamera, Eingabe, Einrichten, Ausflug-System, Anleitung
src/ui/        Sprechblasen/Marken, Fenster und Bildschirme
tools/         Asset-Pipeline (build_assets.mjs), Service-Worker (update_sw.py), Tier-Bilder (thumbs.html)
tests/         Node-Tests, Browser-Tests (Playwright), Mess-Gate
```

### Neue Welt hinzufügen in 5 Schritten
1. `src/worlds/<welt>.js` anlegen (Vorlage `mond.js`): Name, Gäste + Wunsch-Listen, Fahrzeug, Physik (`schwerkraft`),
   Look (Himmel, Licht, Farben, Dachform), Lobby-Deko, Ausflug (`modul`, Preis, Ort), Musik (Tonleiter, Tempo, Klang),
   Freischaltung (`frei: { welt, sterne }`).
2. In `src/worlds/index.js` eintragen (und aus `SOON` entfernen).
3. Kulisse `src/gfx/env_<umgebung>.js` mit `build(ctx)` → `{ group, lights, setAusflug(on), update(dt, t, vehicle) }`
   (Vorlagen `env_wiese.js`, `env_mond.js`); in `src/main.js` beim dynamischen Import ergänzen.
4. Mitmach-Spiel `src/excursions/<modul>.js` mit `create(ctx)` → `{ scene, cam, update, down, up, debug }`
   (Vorlagen `picknick.js`, `mondsprung.js`).
5. Welt-Möbel/Modelle in `tools/asset_list.mjs` ergänzen (Katalog-Einträge mit `welt: '<id>'` in `src/core/catalog.js`),
   `node tools/build_assets.mjs`, dann `python3 tools/update_sw.py` und die Tests.

## Tests
```
npm install                      # nur für die Asset-Pipeline
node tests/node/run_all.mjs      # Logik inkl. Gate 1 (Autopilot 10 Spielminuten, 5 Seeds), Speichern/Migration, Wegfindung
python3 tests/test_play.py       # Bedienung mit echten Touch-Gesten, hoch + quer, Tippziele ≥ 48 px
python3 tests/gate1_browser.py   # Gate 1 über die echte Spielschleife
python3 tests/trip_shots.py      # Ausflüge + Burst-Fotos vom Mondsprung (Flugzeit/Höhe)
python3 tests/vision_shots.py    # Bilder für die Optik-Prüfung
python3 tests/perf_gate.py --szenen tests/perf_szenen.json --stand X   # Mess-Gate Mittelklasse-Android
python3 tests/test_pwa.py [URL]  # Service-Worker, Version, offline
python3 tests/deko_shots.py vorher|nachher [--q "&deko=0"]; python3 tests/deko_shots.py --collage vorher nachher   # Optik-Rundgang
python3 tests/mess_sitzen.py     # Messgröße „Sitzen statt Stecken“ (Abstand Körper–Möbel, Sitzhaltung)
python3 tests/spass/spieler.py g1 g2 g3 [--tag neu] [--live] [--q "&nodrossel"]   # Spielspaß-Prüfung: Skript-Spieler, Spuren + Bilder (tests/spass/)
python3 tests/spass/richter_mappe.py g1 …                       # Bildbögen + Spur für den getrennten Vision-Richter
```

## Credits & Lizenzen
- 3D-Modelle: **Kenney** (www.kenney.nl) – Cube Pets, Furniture Kit, Space Kit, Nature Kit, Food Kit – alle **CC0**.
  Details: [assets/LICENSES.md](assets/LICENSES.md). Danke, Kenney!
- three.js: MIT-Lizenz.
- Gebäude, Rezeption, Aufzug, Raumanzug, Blumen-Zug, Töne und Musik: selbst gebaut bzw. im Spiel erzeugt.
