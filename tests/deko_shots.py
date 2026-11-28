# Optik-Rundgang (Grafik verschönern, n2): Menü, Hotel Wiese, Lobby nah, Einrichten, Hotel Mond, Picknick, Mondsprung, Sieg (Stern)
# – je Handy hoch + quer, fester Seed, GPU/Metal, stumm. Bilder: tests/shots/deko/<tag>/<szene>_<gerät>.png
#   python3 tests/deko_shots.py vorher            (alter Stand bzw. ?deko=0)
#   python3 tests/deko_shots.py nachher [--q "&deko=0"]
#   python3 tests/deko_shots.py --collage vorher nachher   → tests/shots/deko/vergleich_<szene>.jpg
import sys, os, time, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util import *   # noqa: F401,F403

OUT = os.path.join(ROOT, 'tests', 'shots', 'deko')
SEED_JS = "(() => { let s = 7 >>> 0; Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; })();"
SZENEN = ['menu', 'hotel_wiese', 'lobby', 'einrichten', 'sieg', 'hotel_mond', 'picknick', 'mondsprung']


def rundgang(tag, q):
    d = os.path.join(OUT, tag); os.makedirs(d, exist_ok=True)
    with Server() as srv, sync_playwright() as pw:
        b = pw.chromium.launch(args=GPU_ARGS)
        for gname, dev in [('hoch', HOCH), ('quer', QUER)]:
            s = Session(pw, srv.base, dev, browser=b); s.ctx.add_init_script(SEED_JS)
            shot = lambda n: s.pg.screenshot(path=os.path.join(d, f'{n}_{gname}.png'))
            s.open('?nosw&nodrossel' + q, wait_world=False); s.pg.wait_for_selector('#start .slot input', timeout=20000); time.sleep(1.5); shot('menu')
            s.pg.goto(srv.base + 'index.html?nosw&slot=0&name=Emilia&avatar=cat&tutorial=0&alles=1&nodrossel' + q)
            s.pg.wait_for_function("window.__app && window.__app.mode === 'hotel' && window.__app.frames > 3", timeout=60000)
            s.ev("__game.autoplay(true)"); s.ev("__game.step(260)"); s.ev("__game.closeModal()"); time.sleep(3.0); s.ev("__game.closeModal()")
            s.ev("__game.autoplay(false)"); time.sleep(1.0); shot('hotel_wiese')
            dist = 15 if gname == 'quer' else 21
            s.ev(f"__game.setCam({{dist: {dist}, x: 0.5, z: -0.5}})"); time.sleep(1.8); shot('lobby')
            s.ev("__game.setCam({dist: 24, x: 0, z: -4})"); time.sleep(0.5)
            s.ev("__game.openRoom('1A')"); time.sleep(1.0)
            s.ev("(() => { const f = __app.furnish; f.select(f.room.furniture[0]); })()"); time.sleep(1.4); shot('einrichten')
            s.ev("__game.closeRoom()"); time.sleep(1.0)
            # Sieg: neuer Stern (Feier-Fenster + Funken), Bild kurz danach
            s.ev("__game.sim().emit('star', { stars: Math.max(1, __game.sim().hotel.stars) })"); time.sleep(0.7); shot('sieg')
            s.ev("__game.closeModal()"); time.sleep(0.4)
            s.ev("__game.trip().start()" if False else "__game.startTrip()"); s.pg.wait_for_function("__app.mode === 'trip'", timeout=20000); time.sleep(2.5)
            for _ in range(3): s.ev("__game.trip().game.tapNearest && __game.trip().game.tapNearest()"); time.sleep(0.3)
            time.sleep(0.3); shot('picknick')
            s.ev("__game.trip().t = 999"); time.sleep(1.0); s.ev("__game.closeModal()"); time.sleep(1.0)
            s.ev("__game.enterWorld('mond')"); s.pg.wait_for_function("__app.mode === 'hotel' && __app.world.id === 'mond'", timeout=40000)
            s.ev("__game.autoplay(true)"); s.ev("__game.step(260)"); s.ev("__game.closeModal()"); time.sleep(3.0); s.ev("__game.closeModal()")
            s.ev("__game.autoplay(false)"); time.sleep(1.0); shot('hotel_mond')
            s.ev("__game.sim().buildAusflug()"); time.sleep(0.3); s.ev("__game.closeModal()")
            s.ev("__game.startTrip()"); s.pg.wait_for_function("__app.mode === 'trip'", timeout=20000); time.sleep(2.0)
            s.ev("__game.trip().game.jump()"); time.sleep(2.4); shot('mondsprung')
            errs = s.errors + (s.ev('window.__errors') or [])
            print(gname, 'Fehler:', errs[:4], flush=True)
            s.close()
        b.close()


def collage(a, b):
    from PIL import Image, ImageDraw, ImageFont
    def font(sz):
        for p in ['/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/System/Library/Fonts/Helvetica.ttc']:
            if os.path.exists(p): return ImageFont.truetype(p, sz)
        return ImageFont.load_default()
    for sz in SZENEN:
        tiles = []
        for ger, tw in [('hoch', 300), ('quer', 620)]:
            row = []
            for tag in (a, b):
                p = os.path.join(OUT, tag, f'{sz}_{ger}.png')
                if not os.path.exists(p): continue
                im = Image.open(p).convert('RGB'); im = im.resize((tw, round(im.height * tw / im.width)))
                dr = ImageDraw.Draw(im); dr.rectangle([0, 0, 150, 34], fill=(0, 0, 0)); dr.text((6, 4), tag, fill=(255, 230, 0), font=font(24))
                row.append(im)
            if row: tiles.append(row)
        if not tiles: continue
        W = max(sum(t.width for t in r) + 8 * (len(r) + 1) for r in tiles); H = sum(max(t.height for t in r) for r in tiles) + 8 * (len(tiles) + 1)
        sheet = Image.new('RGB', (W, H), (40, 40, 40)); y = 8
        for r in tiles:
            x = 8
            for t in r: sheet.paste(t, (x, y)); x += t.width + 8
            y += max(t.height for t in r) + 8
        sheet.save(os.path.join(OUT, f'vergleich_{sz}.jpg'), quality=74)
    print('Collagen →', OUT)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('tag', nargs='?', default='vorher'); ap.add_argument('--q', default='')
    ap.add_argument('--collage', nargs=2); a = ap.parse_args()
    if a.collage: collage(*a.collage)
    else: rundgang(a.tag, a.q)
