# Spielspaß-Prüfung (Methode: ~/.hermes/skills/creative/3d-webgame-vision-loop/references/spielspass-pruefung.md)
# Skript-Spieler für drei Szenario-Gruppen, Handy hoch + quer, echte Fingertipps auf die sichtbaren Knöpfe/Blasen:
#   g1 Einstieg (erste 60 s, mit Anleitung)   g2 Kernschleife (Gast → Zimmer → Herzen, Bauen, Einrichten)
#   g3 Fortschritt/Ende (Sterne, Anbau, Ausflug-Mitmachspiel bis Ende, Mondhotel frei, Neu anfangen)
# Schreibt je Gruppe tests/spass/shots/<gruppe>/trace.json (Takt, Eingabe, Zustand, Ereignisse) + Bilder <gerät>_NN_*.png.
# Fester Seed: Math.random wird vor dem Laden durch einen xorshift-Generator ersetzt (gleiche Gäste/Wünsche je Lauf).
#   python3 tests/spass/spieler.py g1 [g2 g3] [--live] [--seed 7] [--q "&regler=0"] [--tag alt]
import sys, os, time, json, argparse
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from util import *   # noqa: F401,F403  (Server, Session, HOCH, QUER, GPU_ARGS, ROOT, sync_playwright)

LIVE = 'https://drpeterkalmar.github.io/hotel-kuschelpfote/'
SHOTS = os.path.join(ROOT, 'tests', 'spass', 'shots')

SEED_JS = "(() => { let s = %d >>> 0 || 1; Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; })();"
HOOK_JS = """() => { const sim = __game.sim(); if (!sim || sim.__spass) return; sim.__spass = 1; window.__spur = window.__spur || [];
  const t = () => Math.round(performance.now()) / 1000;
  for (const ev of ['arrive', 'checkin', 'rating', 'star', 'floor', 'room', 'placed', 'ausflugGebaut', 'geschenk', 'sparschwein', 'album'])
    sim.on(ev, (d) => window.__spur.push({ t: t(), ev, hearts: d && d.hearts, coins: d && d.coins, stars: d && d.stars, id: d && (d.id || (d.guest && d.guest.id)) })); }"""
SNAP_JS = """() => { const s = __game.state(); const tut = document.getElementById('tut');
  return { mode: s.mode, world: s.world, coins: s.coins, stars: s.stars, hearts: s.hearts, floors: s.floors, happy: s.happy, served: s.served, stuck: s.stuck,
    guests: (s.guests || []).length, queue: (s.guests || []).filter(g => g.st === 'queue' || g.st === 'toQueue').length,
    tut: tut && !tut.classList.contains('hidden') ? (tut.querySelector('.txt')?.childNodes[0]?.textContent || '').slice(0, 60) : null,
    modal: !document.getElementById('modal').classList.contains('hidden') ? (document.querySelector('#modal h2')?.textContent || '').slice(0, 40) : null,
    hud: document.getElementById('hud').classList.contains('hidden') ? null : { coins: document.getElementById('coinN').textContent, stars: document.getElementById('starRow').textContent },
    toasts: [...document.querySelectorAll('#toasts .toast')].map(e => e.textContent.slice(0, 50)) }; }"""
# sichtbares, wirklich treffbares Element (elementFromPoint) – Spieler tippt nur, was er sehen kann
HIT_JS = """(sel) => { for (const e of document.querySelectorAll(sel)) { if (e.style.display === 'none') continue; const r = e.getBoundingClientRect(); if (!r.width) continue;
  const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
  const h = document.elementFromPoint(x, y); if (h && (h === e || e.contains(h))) return { x, y, txt: (e.textContent || '').trim().slice(0, 30) }; } return null; }"""


class Spieler:
    def __init__(self, pw, base, gruppe, geraet, dev, seed, q, tag, browser):
        self.gruppe, self.geraet, self.q, self.tag = gruppe, geraet, q, tag
        self.s = Session(pw, base, dev, browser=browser)
        self.s.ctx.add_init_script(SEED_JS % seed)
        self.dir = os.path.join(SHOTS, gruppe + (('_' + tag) if tag else '')); os.makedirs(self.dir, exist_ok=True)
        self.spur, self.n, self.t0 = [], 0, time.time()

    def snap(self):
        try: return self.s.ev(SNAP_JS)
        except Exception as e: return {'snap_fehler': str(e)[:80]}

    def log(self, eingabe, **kw):
        self.spur.append({'takt': round(time.time() - self.t0, 2), 'eingabe': eingabe, **kw, 'zustand': self.snap()})

    def bild(self, name):
        self.n += 1; p = os.path.join(self.dir, f'{self.geraet}_{self.n:02d}_{name}.png'); self.s.pg.screenshot(path=p)
        self.spur.append({'takt': round(time.time() - self.t0, 2), 'bild': os.path.basename(p)})
        return p

    def burst(self, name, k=3, dt=0.35):
        for i in range(k): self.bild(f'{name}{chr(97 + i)}'); time.sleep(dt)

    def hook(self):
        try: self.s.ev(HOOK_JS)
        except Exception: pass

    def ereignisse(self):
        try: return self.s.ev("(window.__spur || []).splice(0)")
        except Exception: return []

    def find(self, sel): return self.s.ev(HIT_JS, sel)

    def tippe(self, sel, was=None):
        p = self.find(sel)
        if not p: return False
        self.s.tap_xy(p['x'], p['y']); self.log(was or ('tippe ' + sel), ziel=p['txt'], xy=[round(p['x']), round(p['y'])]); return True

    def tippe_text(self, sel, txt, was):
        p = self.s.ev("([sel, txt]) => { for (const e of document.querySelectorAll(sel)) { if (e.style.display === 'none' || !e.textContent.includes(txt)) continue; const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;"
                      " if (!r.width || x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue; const h = document.elementFromPoint(x, y); if (h && (h === e || e.contains(h))) return { x, y, txt: e.textContent.trim().slice(0, 30) }; } return null; }", [sel, txt])
        if not p: return False
        self.s.tap_xy(p['x'], p['y']); self.log(was, ziel=p['txt'], xy=[round(p['x']), round(p['y'])]); return True

    def tippe_xy(self, x, y, was):
        self.s.tap_xy(x, y); self.log(was, xy=[round(x), round(y)])

    def zimmer_tippen(self, rid):
        for c in [(1, 4), (4, 0), (0, 2), (3, 3)]:
            p = self.s.ev(f"__game.cellScreen('{rid}', {c[0]}, {c[1]})")
            if 0 < p['x'] < self.s.pg.viewport_size['width'] and 0 < p['y'] < self.s.pg.viewport_size['height']:
                self.tippe_xy(p['x'], p['y'], f'tippe Zimmer {rid}'); time.sleep(1.4)
                if self.s.ev("__app.mode") == 'furnish': return True
        return False

    def fertig(self):
        ev = self.ereignisse()
        if ev: self.spur.append({'takt': round(time.time() - self.t0, 2), 'ereignisse': ev})
        errs = self.s.errors + (self.s.ev('window.__errors') or [])
        self.spur.append({'takt': round(time.time() - self.t0, 2), 'ende': True, 'fehler': errs[:5], 'zustand': self.snap()})
        self.s.close()
        return errs

    # ---------- Ereignis-Pumpe: Ereignisse sammeln, bei Kern-Ereignissen Burst ----------
    def pumpe(self, burst_on=('rating', 'star', 'floor', 'room'), maxb=99):
        ev = self.ereignisse()
        if ev: self.spur.append({'takt': round(time.time() - self.t0, 2), 'ereignisse': ev})
        hit = [e for e in ev if e['ev'] in burst_on]
        if hit and self.bursts < maxb:
            self.bursts += 1; self.burst(hit[0]['ev'], 2, 0.3)
        return ev


# ---------- G1 Einstieg: erste 60 s wie ein neues Kind, Anleitung folgen ----------
def g1(sp):
    s = sp.s
    s.open('?nosw' + sp.q, wait_world=False); s.pg.wait_for_selector('#start .slot input', timeout=20000); time.sleep(0.8)
    sp.t0 = time.time(); sp.log('Start'); sp.bild('start')
    s.pg.fill('#start .slot input[data-i="0"]', 'Emilia'); sp.log('Name eintippen Emilia')
    sp.tippe('#start .slot[data-i="0"] .avs button[data-av="cat"]', 'Tier wählen Katze')
    s.pg.fill('#start .slot input[data-i="0"]', 'Emilia')
    sp.tippe('#start .slot[data-i="0"] .play', 'Los!')
    s.pg.wait_for_function("window.__app.mode === 'hotel'", timeout=30000); sp.hook(); time.sleep(0.5)
    sp.log('Hotel geladen'); sp.bild('anleitung1')
    # Schritt 1: Sprechblase des ersten Gasts
    s.pg.wait_for_selector('#overlay .bub', timeout=30000); time.sleep(0.8); sp.bild('gast_da')
    sp.tippe('#overlay .bub', 'tippe Sprechblase'); time.sleep(0.5); sp.bild('zimmer_herz')
    # Schritt 2: Zimmer mit ❤️
    if not sp.tippe('#overlay .badge.go', 'tippe Zimmer mit Herz'):
        sp.log('KEIN Herz-Zimmer sichtbar')
    time.sleep(0.4); sp.burst('gast_laeuft', 2, 0.6)
    # Schritt 3: Zimmer antippen → Einrichten
    ok = sp.zimmer_tippen('1A'); sp.log('Einrichten offen' if ok else 'Einrichten NICHT offen'); sp.bild('einrichten')
    # Schritt 4: Möbel antippen (stellt automatisch hin; erstes geschenkt). Bevorzugt ein grün markiertes Wunsch-Möbel.
    if ok:
        if not sp.tippe('#cList .item.want', 'tippe Wunsch-Möbel'):
            sp.tippe('#cList .item:not(.locked)', 'tippe Möbel')
        time.sleep(0.35); sp.burst('moebel_hin', 2, 0.3)
        sp.tippe('#fDone', 'tippe Fertig'); time.sleep(1.0)
    sp.bild('anleitung_ende')
    # Rest der 60 s: Anleitung schließen falls „weiter“-Knopf, zuschauen, nächsten Gast bedienen
    while time.time() - sp.t0 < 62:
        sp.pumpe(maxb=2)
        if sp.find('#tut .nx'): sp.tippe('#tut .nx', 'Anleitung OK')
        # n2: Anleitung fragt „＋ Zimmer: Schlafzimmer oder Restaurant?“ → wie ein Kind der Hand folgen und wählen (grün markierte Wahl zuerst)
        tut = (sp.snap().get('tut') or '')
        if '＋ Zimmer' in tut and sp.tippe_text('#overlay .badge.build', 'Zimmer', 'tippe ＋ Zimmer (Anleitung)'):
            time.sleep(0.6); sp.bild('wahl_fenster')
            if sp.tippe('#modal .opt.want:not(.no)', 'wähle grün markiertes Zimmer') or sp.tippe('#modal .opt[data-t="schlaf"]', 'wähle Schlafzimmer'):
                time.sleep(0.4); sp.burst('gebaut', 2, 0.35)
        if sp.find('#overlay .bub') and not sp.find('#overlay .badge.go'):
            sp.tippe('#overlay .bub', 'tippe Sprechblase'); time.sleep(0.4)
            if sp.tippe('#overlay .badge.go', 'tippe Zimmer mit Herz'): sp.bild('zweiter_gast')
        time.sleep(1.5)
    sp.log('60 s vorbei'); sp.bild('nach_60s')


# ---------- G2 Kernschleife: Gäste bedienen, Herzen/Münzen, Zimmer bauen + einrichten (tempo=3, ~150 s) ----------
def g2(sp, dauer=150):
    s = sp.s
    s.open('?nosw&slot=0&name=Livia&avatar=bunny&tutorial=0&tempo=3' + sp.q); sp.hook(); time.sleep(0.5)
    sp.t0 = time.time(); sp.log('Hotel offen'); sp.bild('start')
    last_shot, gebaut, eingerichtet = time.time(), 0, 0
    while time.time() - sp.t0 < dauer:
        sp.pumpe(maxb=6)
        if sp.find('#modal:not(.hidden) .close'):
            sp.bild('fenster'); sp.tippe('#modal .close', 'Fenster zu'); time.sleep(0.4)
        # Gast wartet → Blase → Herz-Zimmer
        if sp.find('#overlay .bub'):
            sp.tippe('#overlay .bub', 'tippe Sprechblase'); time.sleep(0.35)
            if sp.tippe('#overlay .badge.go', 'tippe Zimmer mit Herz'):
                time.sleep(0.3)
            else:
                # kein freies Zimmer: leeres Zimmer bauen (Schlafzimmer), sonst unfertiges einrichten
                if gebaut < 3 and sp.tippe_text('#overlay .badge.build', 'Zimmer', 'tippe ＋ Zimmer'):
                    time.sleep(0.5)
                    if sp.tippe('#modal .opt[data-t="schlaf"]', 'wähle Schlafzimmer'): gebaut += 1; time.sleep(0.5); sp.bild('zimmer_gebaut')
                    else: sp.tippe('#modal .close', 'Fenster zu (zu teuer?)'); sp.bild('zu_teuer')
                elif any('Anbau' in t for t in (sp.snap().get('toasts') or [])) and s.ev("__app.slot.coins") >= 60 and sp.tippe('#bFloor', 'tippe Anbau (Hinweis befolgt)'):
                    time.sleep(1.2); sp.bild('anbau'); s.ev("__game.closeModal()")
                elif sp.find('#overlay .badge.need'):
                    sp.tippe('#overlay .badge.need', 'tippe 🛏️❓ (Bett fehlt)'); time.sleep(1.2)
                    if s.ev("__app.mode") == 'furnish':
                        sp.bild('einrichten')
                        s.ev("document.querySelector('#cTabs button[data-t=\"schlafen\"], #cTabs button')?.click()")
                        if sp.tippe('#cList .item.want', 'tippe Wunsch-Möbel') or sp.tippe('#cList .item:not(.locked):not(.poor)', 'tippe Möbel'):
                            eingerichtet += 1
                        time.sleep(0.4); sp.bild('eingerichtet'); sp.tippe('#fDone', 'tippe Fertig'); time.sleep(0.8)
                else:
                    sp.tippe('#overlay .bub.sel', 'Blase abwählen')
        # Einrichten mit Wunsch: ein belegtes Zimmer bekommt ein grün markiertes Wunsch-Möbel (Kernaktion „Wunsch erfüllen“)
        if eingerichtet < 4 and s.ev("__app.slot.coins") >= 40 and time.time() - sp.t0 > 20 * (eingerichtet + 1):
            rid = s.ev("(__game.sim().guests.find(g => g.room && g.state !== 'leave') || {}).room || null")
            if rid and sp.zimmer_tippen(rid):
                if sp.tippe('#cList .item.want:not(.poor):not(.locked)', 'tippe Wunsch-Möbel (grün)'):
                    eingerichtet += 1; time.sleep(0.3); sp.burst('wunsch_moebel', 2, 0.3)
                sp.tippe('#fDone', 'tippe Fertig'); time.sleep(0.8)
        if time.time() - last_shot > 22: sp.bild('lauf'); last_shot = time.time()
        time.sleep(0.7)
    sp.log('Ende Kernschleife'); sp.bild('ende')


# ---------- G3 Fortschritt/Ende: Sterne + Anbau + Ausflug bis Ergebnis + Mond frei + Neustart ----------
def g3(sp):
    s = sp.s
    s.open('?nosw&slot=0&name=Alessia&avatar=chick&tutorial=0&tempo=8' + sp.q); sp.hook(); time.sleep(0.5)
    sp.t0 = time.time(); sp.log('Hotel offen'); sp.bild('start')
    # Zeitraffer-Helfer: der Autopilot spielt die Routine (bedienen, bauen), der Spieler tippt alle Fenster selbst.
    s.ev("__game.autoplay(true)"); sp.log('Autopilot an (Routine im Zeitraffer)')
    seen = set(); trip_done = False
    while time.time() - sp.t0 < 260:
        ev = sp.pumpe(burst_on=('star', 'floor', 'ausflugGebaut'), maxb=6)
        st = sp.snap()
        if st.get('modal'):
            h = st['modal']
            if h not in seen: seen.add(h); sp.bild('fenster')
            if 'Mondhotel' in s.ev("document.querySelector('#modal .card')?.textContent || ''") and sp.find('#modal .go'):
                sp.burst('mond_frei', 2, 0.3)
                s.ev("__game.autoplay(false)")
                sp.tippe('#modal .go', 'tippe Hinfliegen (Mond)')
                s.pg.wait_for_function("window.__app.mode === 'hotel' && __app.world.id === 'mond'", timeout=40000); time.sleep(1.2)
                sp.hook(); sp.burst('mondhotel', 2, 0.5); break
            sp.tippe('#modal .close', 'Fenster zu'); time.sleep(0.3)
        # Ausflug einmal selbst mitspielen, sobald gebaut
        if not trip_done and s.ev("__game.sim().hotel.ausflug") and s.ev("__app.mode") == 'hotel':
            s.ev("__game.timeScale(0)"); time.sleep(0.3)   # Hotel kurz anhalten, damit kein Stern-Fenster das Ausflug-Fenster ersetzt
            if sp.tippe('#bTrip', 'tippe Ausflug') and (time.sleep(0.5) or True) and sp.tippe('#modal .yes', 'tippe Mitmachen'):
                s.pg.wait_for_function("window.__app.mode === 'trip'", timeout=20000); s.ev("__game.timeScale(1)"); time.sleep(2.0); sp.bild('ausflug_start')
                for i in range(10):
                    p = s.ev("(() => { const g = __game.trip().game; return g.debug(); })()")
                    s.ev("__game.trip().game.tapNearest()"); sp.log('tippe Schmetterling/Leckerei', trip=p); time.sleep(0.5)
                    if i in (2, 6): sp.bild('ausflug_tippen')
                s.ev("__game.trip().t = 999"); time.sleep(1.0); sp.burst('ausflug_ende', 2, 0.4)
                sp.tippe('#modal .close', 'tippe Zum Hotel'); time.sleep(1.5); sp.log('zurück im Hotel'); sp.hook()
            trip_done = True; s.ev("__game.timeScale(1)")
        time.sleep(1.0)
    # Neustart: Menü → Spielstand wechseln → Neu anfangen → Ja → frischer Start
    s.ev("__game.autoplay(false)")
    sp.tippe('#bMenu', 'tippe Menü'); time.sleep(0.5); sp.bild('menu')
    sp.tippe('#modal .slots', 'tippe Spielstand wechseln'); time.sleep(0.8); sp.bild('start_mit_stand')
    sp.tippe('#start .slot[data-i="0"] .del', 'tippe Neu anfangen'); time.sleep(0.6); sp.bild('wirklich_loeschen')
    if not sp.tippe('#modal .yes', 'tippe Ja'):
        sp.log('FEHLER: Ja-Knopf der Frage „neu anfangen?“ nicht sichtbar/treffbar → Neustart unmöglich'); sp.bild('kein_ja'); return
    time.sleep(0.6); sp.bild('slot_leer')
    s.pg.fill('#start .slot input[data-i="0"]', 'Alessia'); sp.tippe('#start .slot[data-i="0"] .play', 'Los! (neu)')
    s.pg.wait_for_function("window.__app.mode === 'hotel'", timeout=30000); time.sleep(1.0)
    sp.log('Neustart geladen'); sp.bild('neustart')


def run(gruppen, live, seed, q, tag):
    out = {}
    ctxm = None if live else Server()
    srv = ctxm.__enter__() if ctxm else None
    base = LIVE if live else srv.base
    try:
        with sync_playwright() as pw:
            for gr in gruppen:
                b = pw.chromium.launch(args=GPU_ARGS)   # ein Browser je Gruppe, danach zu (8 GB)
                res = {'gruppe': gr, 'quelle': base, 'seed': seed, 'q': q, 'geraete': {}}
                for gname, dev in [('hoch', HOCH), ('quer', QUER)]:
                    sp = Spieler(pw, base, gr, gname, dev, seed, q, tag, b); sp.bursts = 0
                    t = time.time()
                    try: {'g1': g1, 'g2': g2, 'g3': g3}[gr](sp); fehler_abbruch = None
                    except Exception as e: fehler_abbruch = repr(e)[:300]; sp.log('ABBRUCH', fehler=fehler_abbruch); sp.bild('abbruch')
                    errs = sp.fertig()
                    res['geraete'][gname] = {'sek': round(time.time() - t), 'abbruch': fehler_abbruch, 'fehler': errs[:5], 'spur': sp.spur}
                    print(gr, gname, 'abbruch' if fehler_abbruch else 'ok', fehler_abbruch or '', 'fehler:', errs[:3], flush=True)
                b.close()
                d = os.path.join(SHOTS, gr + (('_' + tag) if tag else ''))
                with open(os.path.join(d, 'trace.json'), 'w') as f: json.dump(res, f, ensure_ascii=False, indent=1)
                out[gr] = res
    finally:
        if ctxm: ctxm.__exit__(None, None, None)
    return out


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('gruppen', nargs='+'); ap.add_argument('--live', action='store_true')
    ap.add_argument('--seed', type=int, default=7); ap.add_argument('--q', default=''); ap.add_argument('--tag', default='')
    a = ap.parse_args()
    r = run(a.gruppen, a.live, a.seed, a.q, a.tag)
    bad = [g for g, x in r.items() for d in x['geraete'].values() if d['abbruch'] or d['fehler']]
    sys.exit(1 if bad else 0)
