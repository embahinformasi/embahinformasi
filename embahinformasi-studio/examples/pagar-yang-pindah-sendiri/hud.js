// 2D overlay (1080x1920): narration subtitles, Nenek's typed speech bubble, action words
import { SUBS, BUB, BUB_TYPE } from './story2.js';
import { clamp, seg, back, ss, lerp, TAU } from './engine/lib.js';
const INK = '#3a2a24';
export const CPS_AT = t => t;   // placeholder (typing is mapped to speech below)

function wrap(x, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
export function subAt(t) { for (const s of SUBS) if (t >= s[0] && t < s[1]) return s; return null; }

export function drawSubs(x, t, W, H) {
  const hidden = BUB.some(b => t >= b[1] - .1 && t <= b[2] + .6);   // the bubble carries those words
  for (const [t0, t1, text, who] of SUBS) {
    const a = Math.min(seg(t, t0 - .02, t0 + .12), 1 - seg(t, t1 - .18, t1));
    if (a <= 0 || hidden) continue;
    x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
    x.font = '600 56px Fredoka'; const lines = wrap(x, text, W - 170);
    const lh = 66, base = H * .775 - (lines.length - 1) * lh * .5;
    x.shadowColor = 'rgba(30,18,10,.45)'; x.shadowBlur = 18; x.shadowOffsetY = 4;
    lines.forEach((l, i) => { const y = base + i * lh; x.lineWidth = 13; x.strokeStyle = 'rgba(40,26,18,.9)'; x.strokeText(l, W / 2, y); });
    x.shadowBlur = 0; x.shadowOffsetY = 0;
    lines.forEach((l, i) => { const y = base + i * lh; x.lineWidth = 13; x.strokeStyle = 'rgba(40,26,18,.9)'; x.strokeText(l, W / 2, y); x.fillStyle = ({ E: '#ffe27a', I: '#ffb9a8', G: '#a8e0ff', D: '#b9f0a8' })[who] || '#fff6e0'; x.fillText(l, W / 2, y); });
    x.restore();
  }
}
// typed characters for the bubble: "Anik, Nak…" with the first line of speech, the rest after the pause
export function typed(t, who) {
  const [, t0, t1, text] = BUB.find(b => b[0] === who);
  const first = BUB_TYPE.first.length, n = text.length;
  const a = clamp((t - BUB_TYPE.a[0]) / (BUB_TYPE.a[1] - BUB_TYPE.a[0])) * first;
  const b = clamp((t - BUB_TYPE.b[0]) / (BUB_TYPE.b[1] - BUB_TYPE.b[0])) * (n - first);
  return Math.floor(a + b);
}
export function drawBubble(x, t, an, W, H) {
  for (const b of BUB) {
    const [who, t0, t1, text] = b;
    if (t < t0 - .05 || t > t1 + .3 || !an) continue;
    const kin = back(seg(t, t0, t0 + .25), 2.2), kout = 1 - ss(seg(t, t1, t1 + .25)), k = kin * kout; if (k <= 0) continue;
    const n = typed(t, who);
    x.save(); x.font = '600 54px Fredoka';
    const lines = wrap(x, text, 700), lh = 66, bw = 800, bh = lines.length * lh + 70;
    const bx = clamp(an[0] - bw / 2, 40, W - bw - 40), by = clamp(an[1] - bh - 120, 90, 900);
    const tx = clamp(an[0], bx + 80, bx + bw - 80);
    x.translate(tx, by + bh); x.scale(k, k); x.translate(-tx, -(by + bh)); x.globalAlpha = clamp(kout * 1.5);
    x.fillStyle = 'rgba(40,25,15,.22)'; x.beginPath(); x.roundRect(bx + 8, by + 14, bw, bh, 50); x.fill();
    const tail = () => { x.moveTo(tx - 34, by + bh - 2); x.lineTo(lerp(tx, an[0], .6), Math.min(an[1] - 16, by + bh + 74)); x.lineTo(tx + 26, by + bh - 2); };
    x.beginPath(); x.roundRect(bx, by, bw, bh, 50); tail(); x.fillStyle = '#fffdf8'; x.fill();
    x.lineWidth = 7; x.strokeStyle = INK; x.lineJoin = 'round'; x.beginPath(); x.roundRect(bx, by, bw, bh, 50); x.stroke();
    x.beginPath(); tail(); x.stroke(); x.fillStyle = '#fffdf8'; x.fillRect(tx - 30, by + bh - 10, 54, 12);
    x.fillStyle = '#241814'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    let used = 0;
    lines.forEach((l, i) => { const take = clamp(n - used, 0, l.length + 1); used += l.length + 1; x.fillText(l.slice(0, Math.min(l.length, take)), bx + 50, by + 66 + i * lh); });
    x.restore();
  }
}
// Action word like a game rating: pops, holds, fades
export function drawAction(x, t, a, W) {
  const { t0, text, p, cols = ['#fff35a', '#ff9a2e'], size = 150 } = a;
  const k = back(seg(t, t0, t0 + .25), 2.4) * (1 - seg(t, t0 + 1.55, t0 + 2.0)); if (k <= 0) return;
  x.save(); x.translate(p[0], p[1]); x.rotate(-.07); x.scale(k, k);
  x.font = `italic 900 ${size}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  { const fit = Math.min(1, W * .84 / (x.measureText(text).width + 70)); x.scale(fit, fit); }   // never run off the screen
  x.save(); x.globalAlpha = .55; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU, l0 = size * .95, l1 = size * (1.5 + (i % 2) * .25); x.beginPath(); x.moveTo(Math.cos(an) * l0 * 1.5, Math.sin(an) * l0 * .8); x.lineTo(Math.cos(an) * l1 * 1.5, Math.sin(an) * l1 * .8); x.lineWidth = 12; x.strokeStyle = cols[0]; x.lineCap = 'round'; x.stroke(); } x.restore();
  x.lineWidth = 34; x.strokeStyle = INK; x.strokeText(text, 0, 0);
  x.lineWidth = 18; x.strokeStyle = '#fffdf4'; x.strokeText(text, 0, 0);
  const g = x.createLinearGradient(0, -size * .5, 0, size * .5); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); x.fillStyle = g; x.fillText(text, 0, 0);
  x.restore();
}
