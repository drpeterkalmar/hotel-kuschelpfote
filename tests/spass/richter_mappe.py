# Richter-Mappe: Burst-Bilder einer Gruppe als nummerierte Bildbögen (Collagen) + kurze Spur (nur Eingaben/Ereignisse/HUD),
# damit der getrennte Vision-Richter NUR Bilder + Spur sieht (kein Code).
#   python3 tests/spass/richter_mappe.py g1 [g2 g3] [--tag neu]   →  tests/spass/shots/<gruppe>/richter/bogen_<gerät>_N.png + spur.txt
import sys, os, json, glob, argparse
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))


def font(sz):
    for p in ['/System/Library/Fonts/Supplemental/Arial Bold.ttf', '/System/Library/Fonts/Helvetica.ttc']:
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def mappe(gruppe):
    d = os.path.join(HERE, 'shots', gruppe); out = os.path.join(d, 'richter'); os.makedirs(out, exist_ok=True)
    for f in glob.glob(os.path.join(out, '*')): os.remove(f)
    nr = 0; index = []
    for ger in ['hoch', 'quer']:
        files = sorted(glob.glob(os.path.join(d, f'{ger}_*.png')))
        tw = 300 if ger == 'hoch' else 560
        per = 8 if ger == 'hoch' else 6; cols = 4 if ger == 'hoch' else 2
        for b in range(0, len(files), per):
            chunk = files[b:b + per]; tiles = []
            for f in chunk:
                nr += 1; im = Image.open(f).convert('RGB'); im = im.resize((tw, round(im.height * tw / im.width)))
                dr = ImageDraw.Draw(im); dr.rectangle([0, 0, 64, 40], fill=(0, 0, 0)); dr.text((6, 4), f'#{nr}', fill=(255, 255, 0), font=font(30))
                tiles.append(im); index.append(f'#{nr} = {os.path.basename(f)}')
            th = max(t.height for t in tiles); rows = (len(tiles) + cols - 1) // cols
            sheet = Image.new('RGB', (cols * tw + (cols + 1) * 8, rows * th + (rows + 1) * 8), (40, 40, 40))
            for i, t in enumerate(tiles): sheet.paste(t, (8 + (i % cols) * (tw + 8), 8 + (i // cols) * (th + 8)))
            sheet.save(os.path.join(out, f'bogen_{ger}_{b // per + 1}.jpg'), quality=72)
    tr = json.load(open(os.path.join(d, 'trace.json')))
    lines = [f"Gruppe {gruppe}, Seed {tr['seed']}, Regler '{tr['q']}'", 'Bild-Index:'] + index + ['', 'Spur (Takt s | Eingabe | Ziel | Zustand: Modus, Münzen, Herzen, Sterne, Anbauten, wartende Gäste, festhängende Gäste, Anleitung, Fenster, Meldungen):']
    for ger, x in tr['geraete'].items():
        lines.append(f'== {ger} (Abbruch: {x["abbruch"]}, Seitenfehler: {len(x["fehler"])})')
        for e in x['spur']:
            if 'eingabe' in e:
                z = e['zustand']; lines.append(f"{e['takt']:>6} | {e['eingabe']} | {e.get('ziel', '')} | {z.get('mode')}, 🪙{z.get('coins')}, ❤️{z.get('hearts')}, ⭐{z.get('stars')}, 🏗️{z.get('floors')}, warten {z.get('queue')}, hängen {z.get('stuck')}, Anleitung: {z.get('tut')}, Fenster: {z.get('modal')}, Meldungen: {z.get('toasts')}")
            elif 'ereignisse' in e:
                ev = [v['ev'] + (f"({v['hearts']}❤️)" if v.get('hearts') is not None else '') for v in e['ereignisse']]
                if ev: lines.append(f"{e['takt']:>6} | Ereignisse: {', '.join(ev)}")
            elif 'bild' in e:
                lines.append(f"{e['takt']:>6} | Bild {e['bild']}")
    open(os.path.join(out, 'spur.txt'), 'w').write('\n'.join(lines))
    print(gruppe, nr, 'Bilder,', len(glob.glob(os.path.join(out, 'bogen_*'))), 'Bögen')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('gruppen', nargs='+'); a = ap.parse_args()
    for g in a.gruppen: mappe(g)
