// HTML-Ebene über dem 3D: Wunsch-Sprechblasen der wartenden Gäste, Zimmer-Marken (Herz-Vorschau beim Zuweisen,
// „Zimmer bauen", „Bett fehlt"), „+ Etage"-Knopf über dem Dach, Ausflug-Marke, Wertungen beim Abreisen.
import * as THREE from 'three';
import { CFG } from '../config.js';
import { WISHES, ROOM_TYPES } from '../core/catalog.js';
import { allRooms, isGuestRoom, floorPrice, canBuildFloor, starsForFloor, wishMet, getRoom } from '../core/hotel.js';
import { cellCenter, FH, HALF_W, corrPoint, wingLevel } from '../core/layout.js';
import { PET_SCALE } from '../gfx/pets.js';

const v3 = new THREE.Vector3();
export class Overlay {
  constructor(app) {
    this.app = app; this.root = document.getElementById('overlay');
    this.els = new Map(); this.selected = null; this.drag = null;
  }
  reset() { for (const e of this.els.values()) e.remove(); this.els.clear(); this.selected = null; }
  layout() {}
  proj(x, y, z) {
    v3.set(x, y, z).project(this.app.cam);
    return { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight, vis: v3.z < 1 && v3.x > -1.2 && v3.x < 1.2 && v3.y > -1.2 && v3.y < 1.2 };
  }
  el(key, cls, html, onTap) {
    let e = this.els.get(key);
    if (!e) {
      e = document.createElement('div'); e.className = cls; this.root.appendChild(e); this.els.set(key, e);
      if (onTap) {
        e.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); e._down = { x: ev.clientX, y: ev.clientY, t: performance.now(), id: ev.pointerId }; try { e.setPointerCapture(ev.pointerId); } catch (err) { /* Test-Ereignisse */ } });
        e.addEventListener('pointermove', (ev) => { if (e._down && e._drag) e._drag(ev); else if (e._down && Math.hypot(ev.clientX - e._down.x, ev.clientY - e._down.y) > 14 && e._dragStart) { e._dragStart(ev); } });
        e.addEventListener('pointerup', (ev) => { ev.stopPropagation(); const d = e._down; e._down = null; if (e._drag) { const f = e._dragEnd; e._drag = null; f && f(ev); return; } if (d) onTap(ev); });
        e.addEventListener('pointercancel', () => { e._down = null; e._drag = null; });
      }
    }
    if (e._html !== html) { e.innerHTML = html; e._html = html; e._w = 0; e._h = 0; }
    e._seen = true; e.className = cls;
    return e;
  }
  place(e, p, dy = 0) {
    // am Rand ins Bild schieben (Tippziel bleibt ganz sichtbar)
    const hw = (e._w || (e._w = e.offsetWidth || 60)) / 2, hh = e._h || (e._h = e.offsetHeight || 50);
    const rightBar = innerWidth > innerHeight && innerHeight < 560 ? 84 : 0;
    const x = Math.max(hw + 4, Math.min(innerWidth - hw - 4 - rightBar, p.x)), y = Math.max(hh + 4, Math.min(innerHeight - 4, p.y + dy));
    e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`; e.style.display = p.vis ? '' : 'none';
  }
  // Mittelpunkt + Größe, wie place() die Marke hinlegt (geklemmt), ohne Layout zu lesen
  rect(e, p) {
    const w = e._w || (e._w = e.offsetWidth || 60), h = e._h || (e._h = e.offsetHeight || 50);
    const rightBar = innerWidth > innerHeight && innerHeight < 560 ? 84 : 0;
    const x = Math.max(w / 2 + 4, Math.min(innerWidth - w / 2 - 4 - rightBar, p.x)), y = Math.max(h + 4, Math.min(innerHeight - 4, p.y));
    return { x, y: y - h / 2, w, h };
  }
  update() {
    const app = this.app, sim = app.sim; if (!sim) return;
    for (const e of this.els.values()) e._seen = false;
    const inHotel = app.mode === 'hotel';
    if (inHotel) {
      const sel = this.selected !== null ? sim.guests.find((g) => g.id === this.selected && (g.state === 'queue' || g.state === 'toQueue')) : null;
      if (!sel) this.selected = null;
      // Sprechblasen
      const bubs = [];
      for (const g of sim.guests) {
        if (!(g.state === 'queue' || g.state === 'toQueue')) continue;
        const v = app.guestVis.get(g.id); const pos = v ? { x: v.x, y: v.y, z: v.z } : g.pos;
        const h = (app.pets.species[g.species]?.height || 1.6) * PET_SCALE + 0.25;
        const p = this.proj(pos.x, pos.y + h, pos.z);
        const icons = g.wishes.map((w) => `<span class="w">${WISHES[w].icon}</span>`).join('');
        const e = this.el('g' + g.id, 'bub' + (this.selected === g.id ? ' sel' : ''), icons, () => this.selectGuest(g.id));
        e._dragStart = (ev) => this.startBubbleDrag(e, g, ev);
        if (!e._drag) { if (CFG.blasenversatz) bubs.push({ e, p }); else this.place(e, p, -4); }
      }
      if (CFG.blasenreihe) this.bubbleRow(bubs); else {
      // Blasen dicht stehender Gäste nicht übereinander: spätere Ankunft rutscht nach oben (Reihenfolge = Ankunft, kein Springen)
      const done = [];
      for (const b of bubs) {
        const w = b.e._w || (b.e._w = b.e.offsetWidth || 60), hh = b.e._h || (b.e._h = b.e.offsetHeight || 50);
        let dy = -4, dx = 0;
        const hit = (x, y) => done.some((o) => Math.abs(o.x - x) < (o.w + w) / 2 - 6 && Math.abs(o.y - y) < Math.min(o.h, hh) - 6);
        if (false) {
          // n2 blasenreihe: erst seitlich ausweichen (Zipfel zeigt weiter auf den Gast), dann nach oben
          const cand = [w * 0.6, -w * 0.6, w * 1.15, -w * 1.15].map((o) => b.p.x + o).filter((x) => x > w / 2 + 4 && x < innerWidth - w / 2 - 4);
          const x = cand.find((cx) => !hit(cx, b.p.y + dy));
          if (x !== undefined) dx = x - b.p.x;
        }
        if (!dx) for (let k = 0; k < 4; k++) { const y = b.p.y + dy; if (!hit(b.p.x, y)) break; dy -= hh * 0.8; }
        const q = dx ? { ...b.p, x: b.p.x + dx } : b.p;
        const tl = Math.round(Math.max(-w / 2 + 14, Math.min(w / 2 - 14, -dx))); if (b.e._tail !== tl) { b.e._tail = tl; b.e.style.setProperty('--tail', tl + 'px'); }
        this.place(b.e, q, dy); done.push({ x: q.x, y: q.y + dy, w, h: hh });
      }
      }
      // Zimmer-Marken
      const free = new Set(sim.freeGuestRooms().map((r) => r.id)); const marken = [];
      const placeM = (e, p) => {
        if (CFG.markenplatz && p.vis) {   // n2: Schilder nie übereinander (das spätere weicht), kein Layout-Lesen im Takt
          const r = this.rect(e, p); if (marken.some((m) => Math.abs(m.x - r.x) < (m.w + r.w) / 2 && Math.abs(m.y - r.y) < (m.h + r.h) / 2)) p.vis = false; else marken.push(r);
        }
        this.place(e, p); };
      for (const r of allRooms(sim.hotel)) {
        if (wingLevel(r.floor) > (app.level ?? 99)) continue;
        const c = cellCenter(r.floor, r.side, 2.5, 2);
        const p = this.proj(c.x, c.y + 1.2, c.z);
        if (!r.room.type) {
          placeM(this.el('r' + r.id, 'badge build', '<b>＋</b> Zimmer', () => app.screens.roomTypePicker(r.id)), p);
        } else if (sel && r.room.type === 'schlaf') {
          if (free.has(r.id)) {
            const n = sim.previewHearts(sel, r.id);
            placeM(this.el('r' + r.id, 'badge go', '❤️'.repeat(Math.min(5, n)) || '❤️', () => this.assignTo(r.id)), p);
          } else if (!isGuestRoom(r.room)) placeM(this.el('r' + r.id, 'badge need', '🛏️❓', () => app.furnish.open(r.id)), p);
        } else if (!sel && r.room.type === 'schlaf' && !isGuestRoom(r.room)) {
          placeM(this.el('r' + r.id, 'badge need', '🛏️❓', () => app.furnish.open(r.id)), p);
        }
      }
      // + Anbau: Marke auf dem nächsten Bauplatz (hinter dem letzten Flügel bzw. im 1. Stock)
      const top = app.hotelView.topY;
      const can = canBuildFloor(sim.hotel), price = floorPrice(sim.hotel);
      if (sim.hotel.floors.length < 8) {
        const html = can ? `🏗️ <span>＋ Anbau</span> <span style="color:#b07a20">🪙${price}</span>` : `🏗️ 🔒 ⭐${starsForFloor(sim.hotel.floors.length + 1)}`;
        const nw = sim.hotel.floors.length + 1, cp = corrPoint(nw);
        const p = this.proj(cp.x, cp.y + 0.8, cp.z); if ((app.level ?? 99) < wingLevel(nw)) p.vis = false;
        const fe = this.el('floor', 'badge floor', html, () => app.screens.buildFloor());
        if (CFG.markenplatz && p.vis) {
          // n2 markenplatz: klebt die Marke am oberen Rand oder liegt sie auf „＋ Zimmer“, weg damit – der 🏗️-Knopf unten/rechts baut genauso
          const hw = (fe._w || (fe._w = fe.offsetWidth || 120)) / 2, hh = fe._h || (fe._h = fe.offsetHeight || 48);
          const r = this.rect(fe, p); void hw;
          if (p.y < hh + 4 || marken.some((m) => Math.abs(m.x - r.x) < (m.w + r.w) / 2 + 4 && Math.abs(m.y - r.y) < (m.h + r.h) / 2 + 4)) p.vis = false;
        }
        this.place(fe, p);
      }
      // Ausflugsort
      const a = app.world.ausflug;
      if (a) {
        const p = this.proj(a.punkt.x, 2.6, a.punkt.z); if (Math.abs(v3.x) > 0.95) p.vis = false;   // Ort außerhalb des Bilds → keine Marke am Rand
        const html = sim.hotel.ausflug ? `${a.icon} <span>Mitmachen!</span>` : `${a.icon} <span>＋</span> <span style="color:#b07a20">🪙${a.preis}</span>`;
        this.place(this.el('trip', 'badge ' + (sim.hotel.ausflug ? 'go' : 'build'), html, () => app.screens.tripButton()), p);
      }
    }
    for (const [k, e] of this.els) if (!e._seen) { e.remove(); this.els.delete(k); }
  }
  // n2 blasenreihe: Blasen dicht stehender Wartender als Reihe nebeneinander (über dem höchsten Kopf), Zipfel zeigt zum eigenen Gast
  bubbleRow(bubs) {
    const rightBar = innerWidth > innerHeight && innerHeight < 560 ? 84 : 0, gap = 5;
    const it = bubs.map((b) => ({ ...b, w: b.e._w || (b.e._w = b.e.offsetWidth || 60), h: b.e._h || (b.e._h = b.e.offsetHeight || 50) })).sort((a, b) => a.p.x - b.p.x);
    let groups = it.map((b) => [b]);
    const ext = (g) => { const tot = g.reduce((s, b) => s + b.w, 0) + gap * (g.length - 1), cx = g.reduce((s, b) => s + b.p.x, 0) / g.length;
      const x0 = Math.max(4, Math.min(innerWidth - tot - 4 - rightBar, cx - tot / 2)); return { x0, x1: x0 + tot, y: Math.min(...g.map((b) => b.p.y)) - 4, h: Math.max(...g.map((b) => b.h)) }; };
    for (let pass = 0; pass < 6; pass++) {
      let merged = false;
      for (let k = 0; k + 1 < groups.length; k++) { const a = ext(groups[k]), b = ext(groups[k + 1]);
        if (a.x1 + gap > b.x0 && Math.abs(a.y - b.y) < Math.max(a.h, b.h)) { groups.splice(k, 2, [...groups[k], ...groups[k + 1]]); merged = true; break; } }
      if (!merged) break;
    }
    for (const g of groups) {
      const E = ext(g); let x = E.x0;
      for (const b of g) {
        const bx = x + b.w / 2; x += b.w + gap;
        const tl = Math.round(Math.max(-b.w / 2 + 14, Math.min(b.w / 2 - 14, b.p.x - bx))); if (b.e._tail !== tl) { b.e._tail = tl; b.e.style.setProperty('--tail', tl + 'px'); }
        this.place(b.e, { x: bx, y: E.y, vis: b.p.vis }, 0);
      }
    }
  }
  selectGuest(id) {
    const app = this.app;
    if (this.selected === id) { this.selected = null; return; }
    this.selected = id; app.sound.sfx('pop');
    const g = app.sim.guests.find((x) => x.id === id);
    app.tutorial.event('select');
    if (!app.sim.freeGuestRooms().length) {
      const leer = allRooms(app.sim.hotel).some((r) => !r.room.type), unfertig = allRooms(app.sim.hotel).some((r) => r.room.type === 'schlaf' && !isGuestRoom(r.room));
      if (!CFG.vollhinweis || leer) app.screens.toast('🛏️', 'Alle Zimmer sind voll – bau ein neues Schlafzimmer!');
      else if (unfertig) app.screens.toast('🛏️', 'Alle Zimmer sind voll – stell ein Bett ins Zimmer mit 🛏️❓!');
      else app.screens.toast('🏗️', 'Alle Zimmer sind voll – bau einen Anbau 🏗️!');
    }
    void g;
  }
  assignTo(roomId) {
    const app = this.app; if (this.selected === null) return false;
    const r = app.sim.assign(this.selected, roomId);
    if (r.ok) { this.selected = null; return true; }
    app.sound.sfx('nope');
    const msg = { bett: ['🛏️', 'Da fehlt noch ein Bett!'], belegt: ['🙈', 'Das Zimmer ist schon belegt.'], typ: ['🛏️', 'Gäste schlafen nur in Schlafzimmern.'], leer: ['🏗️', 'Hier ist noch kein Zimmer.'] }[r.why];
    if (msg) app.screens.toast(...msg);
    return false;
  }
  startBubbleDrag(e, g, ev) {
    this.selected = g.id;
    e._drag = (mv) => { e.style.transform = `translate(${mv.clientX}px, ${mv.clientY}px) translate(-50%, -110%) scale(1.15)`; };
    e._dragEnd = (up) => { const id = this.app.input.roomAt(up.clientX, up.clientY); if (id) this.assignTo(id); };
    e._drag(ev);
  }
  rating(r) {
    const g = r.guest; const v = this.app.guestVis.get(g.id); const pos = v ? { x: v.x, y: v.y, z: v.z } : g.pos;
    const p = this.proj(pos.x, pos.y + 1.9, pos.z);
    const d = document.createElement('div'); d.className = 'rate';
    d.innerHTML = '❤️'.repeat(r.hearts) + '🤍'.repeat(5 - r.hearts) + `<br><span style="color:#b07a20">+${r.coins} 🪙</span>`;
    d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; d.style.textAlign = 'center';
    this.root.appendChild(d); setTimeout(() => d.remove(), 2700);
  }
}
void ROOM_TYPES; void wishMet; void getRoom; void FH;
