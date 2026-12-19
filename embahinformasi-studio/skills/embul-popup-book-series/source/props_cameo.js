// Props for Embah Informasi gags + Dower (ojol) + Mang Ujang's gerobak. Paper cut-out style, 2D canvas.
// prop(name) -> cached sprite canvas; drawProp(x, name, px, py, {s, rot, anchor:'b'|'c', flip}) places it (default anchor = bottom center).
// All sprites are drawn at "scale 1" = sized for a character whose body height is about 560 px on screen (Embah at s 1).
import { cv, finishCut, sh, rr, blob } from './engine/paper.js';
import { TAU } from './engine/lib.js';
const poly = (g, pts, col, lw = 5) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); sh(g, col, lw); };
const circ = (g, x, y, r, col, lw = 5) => { g.beginPath(); g.arc(x, y, r, 0, TAU); sh(g, col, lw); };
const L = {};
const def = (name, w, h, fn, b = 10) => { L[name] = { w, h, fn, b }; };
// ---- gag props
def('kacaPembesar', 330, 560, g => { g.save(); g.translate(165, 190); rr(g, -17, 150, 34, 220, 14); sh(g, '#8a5a33', 6); g.restore(); circ(g, 165, 170, 150, '#8a5a33', 8); circ(g, 165, 170, 118, '#cfeefa', 5); g.beginPath(); g.arc(165, 170, 96, 3.6, 4.6); g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round'; g.stroke(); });
def('laptop', 330, 230, g => { rr(g, 40, 0, 250, 160, 12); sh(g, '#7d8590', 6); rr(g, 58, 16, 214, 128, 6); sh(g, '#7fd3f2', 4); g.beginPath(); g.moveTo(80, 100); g.lineTo(120, 60); g.lineTo(150, 90); g.lineTo(200, 40); g.lineTo(250, 70); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke(); poly(g, [[10, 175], [320, 175], [290, 222], [40, 222]], '#a3abb5', 6); rr(g, 120, 192, 90, 16, 6); sh(g, '#7d8590', 3); });
def('payung', 520, 640, g => { rr(g, 252, 190, 16, 430, 8); sh(g, '#5a3a28', 6); g.beginPath(); g.arc(260, 610, 24, 0, Math.PI); g.lineWidth = 14; g.strokeStyle = '#5a3a28'; g.stroke(); g.beginPath(); g.moveTo(10, 220); g.quadraticCurveTo(30, 20, 260, 0); g.quadraticCurveTo(490, 20, 510, 220); for (let i = 0; i < 4; i++) g.quadraticCurveTo(510 - (i + .5) * 125, 180, 510 - (i + 1) * 125, 220); g.closePath(); sh(g, '#e0463a', 7); g.save(); g.clip(); g.strokeStyle = '#fff3d0'; g.lineWidth = 10; for (const a of [-170, -85, 0, 85, 170]) { g.beginPath(); g.moveTo(260, 0); g.lineTo(260 + a, 230); g.stroke(); } g.restore(); });
def('tangga', 220, 760, g => { for (const x0 of [10, 160]) { rr(g, x0, 0, 40, 760, 10); sh(g, '#b9884f', 6); } for (let i = 0; i < 9; i++) { rr(g, 40, 60 + i * 80, 130, 24, 6); sh(g, '#d6a56a', 5); } });
def('panci', 300, 220, g => { g.beginPath(); g.moveTo(30, 40); g.lineTo(270, 40); g.lineTo(250, 210); g.lineTo(50, 210); g.closePath(); sh(g, '#aeb6c0', 7); rr(g, 10, 30, 280, 28, 12); sh(g, '#8d95a0', 6); rr(g, -10, 90, 36, 22, 8); sh(g, '#3a3a3a', 5); rr(g, 274, 90, 36, 22, 8); sh(g, '#3a3a3a', 5); circ(g, 150, 18, 18, '#3a3a3a', 5); });
def('bangku', 480, 170, g => { rr(g, 0, 0, 480, 46, 12); sh(g, '#b9884f', 7); for (const x0 of [40, 400]) { rr(g, x0, 40, 40, 128, 8); sh(g, '#8a5a33', 6); } });
def('kardusBesar', 380, 300, g => { rr(g, 0, 40, 380, 260, 10); sh(g, '#c9985a', 7); poly(g, [[0, 40], [60, 0], [320, 0], [380, 40]], '#dcae70'); g.fillStyle = '#e9d9a8'; g.fillRect(150, 40, 80, 260); g.strokeStyle = '#3a2a24'; g.lineWidth = 4; g.strokeRect(150, 40, 80, 260); });
def('penyiram', 360, 300, g => { poly(g, [[190, 80], [330, 10], [350, 40], [215, 130]], '#4aa3d8'); rr(g, 40, 70, 180, 200, 24); sh(g, '#4aa3d8', 7); g.beginPath(); g.arc(130, 70, 70, Math.PI, 0); g.lineWidth = 14; g.strokeStyle = '#2f7fb0'; g.stroke(); rr(g, 330, 0, 24, 54, 8); sh(g, '#2f7fb0', 5); });
def('balon', 280, 640, g => { for (const [x0, y0, c] of [[80, 120, '#e0463a'], [190, 90, '#ffd23f'], [140, 170, '#4aa3d8']]) { g.beginPath(); g.moveTo(140, 600); g.quadraticCurveTo(150, 400, x0, y0 + 90); g.lineWidth = 4; g.strokeStyle = '#3a2a24'; g.stroke(); blob(g, x0, y0, 62, 78, .03, x0); sh(g, c, 6); } });
def('pancingBoot', 120, 560, g => { rr(g, 52, 0, 14, 380, 6); sh(g, '#8a5a33', 5); poly(g, [[40, 400], [90, 400], [100, 540], [150, 560], [150, 600], [30, 600]], '#6a4222'); });
def('pot', 220, 260, g => { poly(g, [[20, 70], [200, 70], [175, 250], [45, 250]], '#c4502d', 7); rr(g, 8, 50, 204, 36, 10); sh(g, '#d86a3f', 6); for (const [x0, y0, r] of [[110, 40, 30], [70, 20, 24], [150, 24, 24]]) { blob(g, x0, y0, r, r * 1.5, .1, x0); sh(g, '#5fae5a', 5); } });
// ---- ojol (Dower). Brand-neutral label "ANTAR CEPAT".
def('hp', 150, 280, g => { rr(g, 0, 0, 150, 280, 24); sh(g, '#2b2f3a', 7); rr(g, 14, 30, 122, 210, 10); sh(g, '#e8f3e2', 4); g.strokeStyle = '#9ac28a'; g.lineWidth = 8; g.beginPath(); g.moveTo(14, 180); g.lineTo(70, 120); g.lineTo(60, 70); g.lineTo(136, 50); g.stroke(); circ(g, 100, 100, 14, '#e0463a', 4); circ(g, 40, 190, 10, '#3a6fb0', 4); });
def('orderanMasuk', 520, 160, g => { rr(g, 0, 0, 520, 160, 34); sh(g, '#2fae5a', 8); circ(g, 70, 80, 36, '#fff', 5); g.font = '700 46px Fredoka'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.lineWidth = 0; g.fillText('ORDERAN MASUK!', 125, 82); });
def('bungkusMakan', 240, 280, g => { g.beginPath(); g.moveTo(20, 60); g.lineTo(220, 60); g.lineTo(200, 270); g.lineTo(40, 270); g.closePath(); sh(g, '#d9b377', 7); poly(g, [[20, 60], [60, 20], [180, 20], [220, 60]], '#c49a5a'); circ(g, 120, 160, 44, '#e0463a', 5); g.font = '700 34px Fredoka'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HOT', 120, 162); for (const x0 of [70, 120, 170]) { g.beginPath(); g.moveTo(x0, 10); g.quadraticCurveTo(x0 - 18, -20, x0, -46); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(); } });
def('paket', 300, 240, g => { rr(g, 0, 30, 300, 210, 8); sh(g, '#d8a868', 7); poly(g, [[0, 30], [50, 0], [250, 0], [300, 30]], '#e8bb7c'); g.fillStyle = '#eef0f2'; g.fillRect(120, 30, 60, 210); g.strokeStyle = '#3a2a24'; g.lineWidth = 4; g.strokeRect(120, 30, 60, 210); rr(g, 190, 120, 90, 66, 6); sh(g, '#fff', 4); g.fillStyle = '#3a2a24'; for (let i = 0; i < 4; i++) g.fillRect(200, 134 + i * 12, 70, 4); });
def('helmCadangan', 240, 220, g => { g.beginPath(); g.moveTo(10, 190); g.bezierCurveTo(0, 20, 240, 20, 230, 190); g.bezierCurveTo(170, 160, 70, 160, 10, 190); g.closePath(); sh(g, '#ff7a1a', 7); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(105, 0, 30, 220); g.restore(); rr(g, 8, 150, 224, 26, 10); sh(g, '#2a2a2a', 4); });
def('boxOjol', 300, 270, g => { rr(g, 0, 0, 300, 270, 22); sh(g, '#2fae5a', 8); g.beginPath(); g.moveTo(10, 70); g.lineTo(290, 70); g.lineWidth = 8; g.strokeStyle = '#1f8a44'; g.stroke(); g.font = '700 42px Fredoka'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('ANTAR', 150, 140); g.fillText('CEPAT', 150, 192); rr(g, 124, 14, 52, 38, 8); sh(g, '#1f8a44', 4); });
def('motorDepan', 480, 600, g => {   // matic scooter, FRONT view, rider sits behind it. Wheel bottom at y=600.
  rr(g, 190, 380, 100, 220, 40); sh(g, '#2a2a2a', 8); rr(g, 218, 410, 44, 160, 20); sh(g, '#c9ced6', 4);
  g.beginPath(); g.moveTo(130, 400); g.quadraticCurveTo(240, 300, 350, 400); g.lineTo(330, 440); g.quadraticCurveTo(240, 380, 150, 440); g.closePath(); sh(g, '#2fae5a', 7);
  g.beginPath(); g.moveTo(90, 130); g.quadraticCurveTo(240, 40, 390, 130); g.lineTo(350, 380); g.quadraticCurveTo(240, 330, 130, 380); g.closePath(); sh(g, '#2fae5a', 8);
  circ(g, 240, 190, 46, '#ffe27a', 6); circ(g, 240, 190, 22, '#fff9d6', 3);
  rr(g, 190, 60, 100, 56, 14); sh(g, '#2a2f3a', 6); rr(g, 204, 72, 72, 30, 6); sh(g, '#7fd3f2', 3);
  g.beginPath(); g.moveTo(10, 70); g.quadraticCurveTo(240, 30, 470, 70); g.lineWidth = 22; g.lineCap = 'round'; g.strokeStyle = '#2a2a2a'; g.stroke();
  for (const sd of [-1, 1]) { rr(g, 240 + sd * 232 - 22, 44, 44, 50, 18); sh(g, '#e8bb7c', 5); g.beginPath(); g.moveTo(240 + sd * 205, 60); g.lineTo(240 + sd * 215, -30); g.lineWidth = 8; g.strokeStyle = '#2a2a2a'; g.stroke(); blob(g, 240 + sd * 215, -50, 36, 26, .04, sd + 3); sh(g, '#c9ced6', 5); } });
def('motorDepanOranye', 480, 600, g => {   // matic scooter, FRONT view, rider sits behind it. Wheel bottom at y=600.
  rr(g, 190, 380, 100, 220, 40); sh(g, '#2a2a2a', 8); rr(g, 218, 410, 44, 160, 20); sh(g, '#c9ced6', 4);
  g.beginPath(); g.moveTo(130, 400); g.quadraticCurveTo(240, 300, 350, 400); g.lineTo(330, 440); g.quadraticCurveTo(240, 380, 150, 440); g.closePath(); sh(g, '#f0561f', 7);
  g.beginPath(); g.moveTo(90, 130); g.quadraticCurveTo(240, 40, 390, 130); g.lineTo(350, 380); g.quadraticCurveTo(240, 330, 130, 380); g.closePath(); sh(g, '#f0561f', 8);
  circ(g, 240, 190, 46, '#ffe27a', 6); circ(g, 240, 190, 22, '#fff9d6', 3);
  rr(g, 190, 60, 100, 56, 14); sh(g, '#2a2f3a', 6); rr(g, 204, 72, 72, 30, 6); sh(g, '#7fd3f2', 3);
  g.beginPath(); g.moveTo(10, 70); g.quadraticCurveTo(240, 30, 470, 70); g.lineWidth = 22; g.lineCap = 'round'; g.strokeStyle = '#2a2a2a'; g.stroke();
  for (const sd of [-1, 1]) { rr(g, 240 + sd * 232 - 22, 44, 44, 50, 18); sh(g, '#e8bb7c', 5); g.beginPath(); g.moveTo(240 + sd * 205, 60); g.lineTo(240 + sd * 215, -30); g.lineWidth = 8; g.strokeStyle = '#2a2a2a'; g.stroke(); blob(g, 240 + sd * 215, -50, 36, 26, .04, sd + 3); sh(g, '#c9ced6', 5); } });
def('boxOjolOranye', 300, 270, g => { rr(g, 0, 0, 300, 270, 22); sh(g, '#f0561f', 8); g.beginPath(); g.moveTo(10, 70); g.lineTo(290, 70); g.lineWidth = 8; g.strokeStyle = '#c23f10'; g.stroke(); g.font = '700 42px Fredoka'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('ANTAR', 150, 140); g.fillText('CEPAT', 150, 192); rr(g, 124, 14, 52, 38, 8); sh(g, '#c23f10', 4); });
// ---- Mang Ujang's cart
def('gerobakBakso', 620, 560, g => { for (const x0 of [60, 480]) { circ(g, x0 + 40, 500, 56, '#3a3a3a', 8); circ(g, x0 + 40, 500, 22, '#c9ced6', 4); } rr(g, 20, 150, 580, 300, 20); sh(g, '#d6322a', 8); rr(g, 50, 190, 520, 140, 14); sh(g, '#fff3d0', 5); g.font = '700 82px Fredoka'; g.fillStyle = '#d6322a'; g.textAlign = 'center'; g.fillText('BAKSO', 310, 295); poly(g, [[0, 150], [60, 60], [560, 60], [620, 150]], '#ffd23f', 8); rr(g, 130, 0, 100, 76, 14); sh(g, '#aeb6c0', 6); circ(g, 400, 36, 36, '#fff', 5); g.beginPath(); g.moveTo(400, 0); g.lineTo(400, 36); g.lineTo(424, 50); g.lineWidth = 5; g.strokeStyle = '#3a2a24'; g.stroke(); });
const cache = {};
export function prop(name) { if (cache[name]) return cache[name]; const d = L[name]; const c = cv(d.w + 60, d.h + 60), g = c.getContext('2d'); g.translate(30, 30); g.lineJoin = 'round'; d.fn(g); return cache[name] = finishCut(c, d.b, { grain: true }); }
export const PROP_NAMES = Object.keys(L);
export function drawProp(x, name, px, py, o = {}) {
  const c = prop(name), s = o.s ?? 1; x.save(); x.translate(px, py); x.rotate(o.rot || 0); x.scale((o.flip ? -1 : 1) * s, s);
  if (o.shadow !== false) { x.shadowColor = 'rgba(40,25,15,.28)'; x.shadowBlur = 14; x.shadowOffsetY = 8; }
  x.drawImage(c, -c.width / 2, o.anchor === 'c' ? -c.height / 2 : -c.height + 30); x.restore();
}
// Dower riding a scooter (front view). Returns a sprite canvas; feet = bottom of the front wheel.
export function riderSprite(A, spec, T = 0, o = {}) {
  const p = A.pose('berdiri', T, spec, 1, o.face || 'senang');
  const t = cv(A.PW, A.PH); A.drawPerson(t.getContext('2d'), spec, p);
  const oranye = o.warna ? o.warna === 'oranye' : (spec === A.CAST.dower), mot = oranye ? 'motorDepanOranye' : 'motorDepan';
  const rs = o.rs ?? .9, ms = o.ms ?? .8, hy = o.handY ?? 545, cut = o.cut ?? 600;   // hy: hand height in the character canvas
  const W = 600, top = 30, motorTop = Math.round(top + hy * rs - 70 * ms), H = motorTop + Math.round(660 * ms), c = cv(W, H), g = c.getContext('2d');
  g.save(); g.translate(W / 2 - A.PW0 * .5 * rs, top); g.scale(rs, rs); g.drawImage(t, A.PADX, A.PADT, A.PW0, cut, 0, 0, A.PW0, cut); g.restore();
  g.save(); g.translate(W / 2 - 270 * ms, motorTop); g.scale(ms, ms); g.drawImage(prop(mot), 0, 0); g.restore();
  return c;   // bottom of canvas = bottom of the front wheel (origin for placing on the ground)
}
