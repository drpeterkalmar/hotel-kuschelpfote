// n2 „Saft“ in der HTML-Ebene (?deko=0 = aus): Herzen/Münzen fliegen zur Anzeige, Konfetti beim neuen Stern.
// Nur wenige DOM-Elemente mit CSS-Übergängen (Grafikkarte), nach ≤ 2,6 s wieder weg. „Weniger Bewegung“ → nichts davon.
import { CFG, REDUCED } from '../config.js';

const on = () => CFG.deko && !REDUCED;
const layer = () => document.getElementById('ui');

// n Symbole von (x,y) zum Ziel-Element fliegen lassen; am Ziel kurzer Hüpfer
export function flyTo(x, y, targetId, icon, n = 3, delay = 0) {
  if (!on()) return;
  const tgt = document.getElementById(targetId); if (!tgt || tgt.offsetParent === null) return;
  if (!document.getElementById('modal').classList.contains('hidden')) return;   // nie über ein Fenster (Stern-Titel blieb sonst verdeckt)
  const r = tgt.getBoundingClientRect(), tx = r.left + Math.min(28, r.width / 2), ty = r.top + r.height / 2;
  for (let i = 0; i < n; i++) {
    const e = document.createElement('div'); e.className = 'fly'; e.textContent = icon;
    const ox = (Math.random() - 0.5) * 50, oy = (Math.random() - 0.5) * 30;
    e.style.transform = `translate(${x + ox}px, ${y + oy}px) scale(0.6)`; e.style.opacity = '0';
    layer().appendChild(e);
    const d = delay + i * 110;
    setTimeout(() => { e.style.opacity = '1'; e.style.transform = `translate(${x + ox}px, ${y + oy - 26}px) scale(1.15)`; }, d + 20);
    setTimeout(() => { e.classList.add('go'); e.style.transform = `translate(${tx}px, ${ty}px) scale(0.55)`; }, d + 300);
    setTimeout(() => { e.remove(); tgt.classList.remove('bump'); void tgt.offsetWidth; tgt.classList.add('bump'); }, d + 1000);
  }
}

// Konfetti-Regen über dem Bildschirm (neuer Stern / Welt frei)
export function konfetti(n = 36) {
  if (!on()) return;
  const cols = ['#ff8fab', '#ffd24a', '#8fd6ff', '#a9e3b4', '#c8b6f2', '#ffb48f'];
  const box = document.createElement('div'); box.className = 'konfetti';
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    const side = i % 2 ? 1 : -1; p.style.left = (side < 0 ? 2 + Math.random() * 16 : 82 + Math.random() * 16) + '%'; p.style.background = cols[i % cols.length];   // von den Seiten: Fenstertitel bleibt lesbar
    p.style.animationDelay = (Math.random() * 0.25).toFixed(2) + 's'; p.style.animationDuration = (1.6 + Math.random() * 0.9).toFixed(2) + 's';
    p.style.setProperty('--dx', (-side * (40 + Math.random() * 110)).toFixed(0) + 'px'); p.style.setProperty('--rot', (360 + Math.random() * 540).toFixed(0) + 'deg');
    if (i % 3 === 0) p.style.borderRadius = '50%';
    box.appendChild(p);
  }
  layer().appendChild(box); setTimeout(() => box.remove(), 3200);
}
