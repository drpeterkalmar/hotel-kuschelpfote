# n2 Messgröße Idee „Sitzen statt Stecken“: wie tief ragen Gäste beim Benutzen in Möbel? (Darstellung, Autopilot, gleiche Sim)
#   python3 tests/mess_sitzen.py   → je Variante (sitzen=0 / 1): Stichproben stehend am Möbel, min. Abstand Körpermitte–Möbelkante,
#   Anteil < 0,45 m (Körper sichtbar im Möbel), Sitz-Stichproben mit Sitzhaltung
import sys, os, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util import *
JS = """() => { const out = []; const sim = __game.sim(); const SZ = (m) => __game.app.sizes(m);
  for (const g of sim.guests) { if (g.state !== 'use' || !g.act) continue; const v = __app.guestVis.get(g.id); if (!v) continue;
    const r = __app.furnRect(g.act.room, g.act.uid); if (!r) continue;
    const nx = Math.max(r.x0, Math.min(r.x1, v.x)), nz = Math.max(r.z0, Math.min(r.z1, v.z));
    out.push({ onto: !!g.onto, use: g.act.use, d: Math.hypot(v.x - nx, v.z - nz), sit: !!__app.pets.pets.get(g.id)?.sat }); }
  return out; }"""
res = {}
with Server() as srv, sync_playwright() as pw:
    b = pw.chromium.launch(args=GPU_ARGS)
    for var in ['0', '1']:
        s = Session(pw, srv.base, HOCH, browser=b); s.ctx.add_init_script("(() => { let s = 7; Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; })();")
        s.open(f'?nosw&slot=0&name=M&tutorial=0&alles=1&sitzen={var}')
        s.ev("__game.autoplay(true)"); s.ev("__game.step(120)"); s.ev("__game.closeModal()")
        smp = []
        for i in range(160):
            s.ev("__game.step(1.0)"); s.frames(2); s.ev("__game.closeModal()")
            smp += s.ev(JS)
        st = [x for x in smp if not x['onto']]; si = [x for x in smp if x['onto'] and x['use'] == 'sitzen']
        res['sitzen=' + var] = {'stehend_n': len(st), 'stehend_min_m': round(min([x['d'] for x in st] or [0]), 2), 'stehend_unter_045': sum(x['d'] < 0.45 for x in st),
                                'sitzend_n': len(si), 'sitzend_mit_haltung': sum(x['sit'] for x in si), 'fehler': s.errors[:3]}
        print(var, res['sitzen=' + var], flush=True); s.close()
    b.close()
json.dump(res, open(os.path.join(ROOT, 'tests', 'perf', '2026-11-28_n2_sitzen.json'), 'w'), indent=1)
