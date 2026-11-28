// Alle Balancing- und Gefühlswerte an einer Stelle, mit URL-Override für Peter (A/B ohne Neubau).
//   ?geld=500      Startmünzen eines neuen Spielstands
//   ?tempo=3       Spielzeit läuft 3× schneller (Anreise, Aufenthalt, Laufen)
//   ?alles=1       alles freigeschaltet (Welten, Möbel, Etagen) – zum Testen
//   ?schwerkraft=  Mond-Schwerkraft als Bruchteil von g (Standard 1/6 ≈ 0.1667)
//   ?ton=0         Ton aus   ?tutorial=0  Tutorial überspringen   ?welt=mond  direkt in eine Welt
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams('');
export const URLQ = Q;
const num = (k, d) => { const v = Q.get(k); return v !== null && v !== '' && isFinite(+v) ? +v : d; };

export const CFG = {
  startGeld: num('geld', 140),
  tempo: Math.max(0.1, num('tempo', 1)),
  alles: Q.get('alles') === '1',
  schwerkraft: num('schwerkraft', 1 / 6),      // Anteil von g auf dem Mond
  g: 9.81,
  ton: Q.get('ton') !== '0',
  tutorial: Q.get('tutorial') !== '0',
  // Spielspaß-Prüfung 28.11. (Reparaturen Mechanik/Lesbarkeit, je ?name=0 = alter Stand):
  startfrage: Q.get('startfrage') !== '0',        // „Neu anfangen?“-Frage liegt über dem Startbildschirm (vorher unsichtbar dahinter)
  hudkurz: Q.get('hudkurz') !== '0',              // Handy hoch: Welt-Anzeige oben nur als Symbol (vorher Name abgeschnitten)
  kamerazurueck: Q.get('kamerazurueck') !== '0',  // nach „Fertig“ beim Einrichten zurück zur Ansicht von vorher (vorher Hotel halb aus dem Bild)
  wunschreiter: Q.get('wunschreiter') !== '0',    // Katalog-Reiter mit gewünschten Möbeln grün markiert + öffnet dort
  blasenversatz: Q.get('blasenversatz') !== '0',  // Wunschblasen dicht stehender Gäste versetzt statt übereinander
  wandabstand: Q.get('wandabstand') !== '0',      // Gäste ragen im Zimmer nicht mehr halb in die Wand (nur Darstellung)
  vollhinweis: Q.get('vollhinweis') !== '0',      // „Alle Zimmer voll“ nennt den passenden Weg (Zimmer / Bett / Anbau) statt immer „Schlafzimmer bauen“
  // n2 (28.11.): Spielspaß-Ideen + offene Punkte, je ?name=0 = alter Stand
  erstewahl: Q.get('erstewahl') !== '0',          // D1: 2. Gast kommt früh, Anleitung bietet „Schlafzimmer oder Restaurant?“, Wahl-Fenster zeigt, was es bringt
  sitzen: Q.get('sitzen') !== '0',                // A2/M4: Gäste sitzen sichtbar AUF Sessel/Sofa (Sitzhöhe, Beine vorn) und stehen nicht im Tisch
  herzziel: Q.get('herzziel') !== '0',            // D3/F2: HUD „⭐2 ❤️14/28“ statt nur dünnem Balken, Hüpfer beim Füllen
  blasenreihe: Q.get('blasenreihe') !== '0',      // F1: Blasen dicht stehender Wartender als Reihe nebeneinander, Zipfel zeigt auf den Gast
  anbaukamera: Q.get('anbaukamera') !== '0',      // F1: nach dem Anbau kurz zum neuen Flügel, dann zurück (Wartende bleiben im Bild)
  einrichtmuenzen: Q.get('einrichtmuenzen') !== '0', // F2: Münzen auch beim Einrichten sichtbar
  weltsterne: Q.get('weltsterne') !== '0',        // F2: erste Ankunft in neuer Welt erklärt „hier eigene Sterne“
  markenplatz: Q.get('markenplatz') !== '0',      // F2: „＋ Anbau“-Marke weg, wenn sie am Bildrand klebt oder „＋ Zimmer“ verdeckt (🏗️-Knopf bleibt)
  // Grafik verschönern (n2): ?deko=0 = alter Look; einzelne Teile zusätzlich abschaltbar
  deko: Q.get('deko') !== '0',
  dekoAus: new Set((Q.get('dekoaus') || '').split(',').filter(Boolean)),   // einzelne Teile aus: wolken,wind,falter,pollen,stern,wippen
};
// reduzierte Bewegung (Betriebssystem-Einstellung): keine fliegenden Herzen/Konfetti/Schwebe-Teilchen
export const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const BAL = {
  // Etagen: Preis der n-ten zusätzlichen Etage (n = 0 → erste neue Etage)
  etagePreis: [50, 140, 260, 420, 620, 880, 1200, 1600],
  maxEtagen: 8,
  zimmerPreis: { schlaf: 25, restaurant: 60, spa: 60, spiel: 50 },
  ausflugPreis: 120,
  // Gäste
  anreiseAbstand: [14, 24],      // Sekunden zwischen zwei Ankünften (Zufall im Bereich)
  ersteAnreise: 3,
  maxWartend: 4,                 // so viele Gäste warten höchstens in der Lobby (dann kommt einfach keiner mehr)
  aufenthalt: [38, 52],          // Sekunden im Zimmer
  laufTempo: 1.6,                // m/s
  liftTempo: 2.2,
  besuchDauer: 6,                // s je Möbel-/Einrichtungsbesuch
  ausflugDauer: 16,
  // Wertung → Münzen
  grundMuenzen: 14,
  muenzenJeHerz: 7,
  // Hotel-Sterne nach gesammelten Herzen
  sterneHerzen: [8, 28, 60, 110, 180],
  weltFrei: { mond: 3 },          // Sterne in der Blumenwiese, um die nächste Welt zu öffnen
  minigameMuenzen: 2,            // je gesammeltem Stein/Blume
  // Nie pleite (Peter 28.10.: Tutorial verlangte ein Möbel, aber kein Geld): fällt das Geld unter den Bett-Preis,
  // schenkt das Sparschwein nach kurzer Zeit Münzen nach – höchstens einmal je Pause.
  sparschweinUnter: 12, sparschwein: 30, sparschweinNach: 3, sparschweinPause: 60,
};

export function setConfig(o) { Object.assign(CFG, o); }
export function setBal(o) { Object.assign(BAL, o); }
