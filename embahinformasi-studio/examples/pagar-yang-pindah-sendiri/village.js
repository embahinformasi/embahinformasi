// Village assets for the Embul series (Desa Konoha): trees, weather, landscape, one house per character, public buildings, props.
// Same paper-cut style as art.js. Every asset is a cutHR item (anchor ay:1 = bottom centre unless noted). Sizes are in scene metres (person ~.06, warung ~.125).
import { TAU, mulberry } from './engine/lib.js';
import { sh, crescent, INK, rr } from './engine/paper.js';
import { cutHR, LW, LW2 } from './art.js';
const G = { leaf: '#4fae52', leafS: '#3b9142', leaf2: '#7cc86a', trunk: '#a8733f', trunkS: '#7a4f2a', water: '#5fb7e8', waterS: '#3f93c9', foam: '#e9f7ff', rock: '#a9a9b3', rockS: '#7d7d8a', snow: '#ffffff', mount: '#4e9a5b', mountS: '#377a46', rice: '#b5d94a', riceS: '#8fb82e', sand: '#e6c883', wood: '#b9824e', woodS: '#946238', woodTop: '#d9a06a' };
const blobs = (x, cs, fill, hi, shade) => {   // union of circles: one outline around all of them
  x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = LW * 2;
  for (const [cx, cy, r] of cs) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); }
  x.fillStyle = fill; for (const [cx, cy, r] of cs) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }
  if (shade) { x.fillStyle = shade; for (const [cx, cy, r] of cs) { x.beginPath(); x.arc(cx + r * .12, cy + r * .28, r * .72, .15, Math.PI - .15); x.fill(); } x.fillStyle = fill; for (const [cx, cy, r] of cs) { x.beginPath(); x.arc(cx - r * .1, cy - r * .05, r * .8, 0, TAU); x.fill(); } }
  if (hi) { x.fillStyle = hi; for (const [cx, cy, r] of cs) { x.beginPath(); x.ellipse(cx - r * .35, cy - r * .4, r * .28, r * .16, -.6, 0, TAU); x.fill(); } }
};
// ---------- trees and plants ----------
export function treeRound(hm = .12, seed = 1, fall = false) {
  return cutHR(hm * .78, hm, (x, W, H) => {
    const c = fall ? '#f0a23a' : G.leaf, s = fall ? '#d17f22' : G.leafS;
    x.beginPath(); x.moveTo(W * .44, H); x.quadraticCurveTo(W * .47, H * .7, W * .42, H * .5); x.lineTo(W * .58, H * .5); x.quadraticCurveTo(W * .53, H * .7, W * .56, H); x.closePath(); sh(x, G.trunk, LW);
    blobs(x, [[W * .3, H * .42, W * .22], [W * .7, H * .42, W * .22], [W * .5, H * .26, W * .27], [W * .5, H * .5, W * .26], [W * .32, H * .6, W * .17], [W * .68, H * .6, W * .17]], c, '#ffffff55', s);
  }, { ay: 1 });
}
export function treePine(hm = .13) {
  return cutHR(hm * .6, hm, (x, W, H) => {
    rr(x, W * .44, H * .8, W * .12, H * .2, 6); sh(x, G.trunk, LW);
    for (let i = 0; i < 3; i++) { const y0 = H * (.05 + i * .22), y1 = y0 + H * .42, w = W * (.38 + i * .1); x.beginPath(); x.moveTo(W * .5, y0); x.lineTo(W * .5 + w, y1); x.lineTo(W * .5 - w, y1); x.closePath(); sh(x, i % 2 ? G.leafS : G.leaf, LW); }
  }, { ay: 1 });
}
export function bambooGrove(wm = .08, hm = .15) {
  return cutHR(wm, hm, (x, W, H) => {
    [[.2, .85], [.38, 1], [.55, .9], [.72, 1], [.88, .8]].forEach(([fx, fh], i) => {
      const w = W * .11, x0 = W * fx - w / 2, top = H * (1 - fh * .98);
      rr(x, x0, top, w, H - top, 8); sh(x, i % 2 ? '#8fd16a' : '#74c05a', LW2 + 1);
      for (let k = 1; k < 6; k++) { const yy = top + (H - top) * k / 6; x.beginPath(); x.moveTo(x0 - 3, yy); x.lineTo(x0 + w + 3, yy); x.lineWidth = LW2; x.strokeStyle = INK; x.stroke(); }
      for (let k = 0; k < 2; k++) { x.save(); x.translate(x0 + w / 2, top + k * 36); x.rotate(k ? .9 : -.9); x.beginPath(); x.ellipse(0, -34, 12, 38, 0, 0, TAU); sh(x, G.leaf2, LW2); x.restore(); }
    });
  }, { ay: 1 });
}
export function bushRound(wm = .05) { return cutHR(wm, wm * .6, (x, W, H) => blobs(x, [[W * .25, H * .62, H * .32], [W * .5, H * .45, H * .42], [W * .75, H * .62, H * .32]], G.leaf, '#ffffff55', G.leafS), { ay: 1 }); }
export function flowerPatch(wm = .05) {
  return cutHR(wm, wm * .5, (x, W, H) => {
    const cols = ['#ff6f91', '#ffd23f', '#ffffff', '#ff9a3c'];
    for (let i = 0; i < 7; i++) { const fx = W * (.1 + i * .13), fy = H * (.5 + (i % 3) * .14); x.beginPath(); x.moveTo(fx, H); x.lineTo(fx, fy); x.lineWidth = LW2; x.strokeStyle = G.leafS; x.stroke();
      for (let p = 0; p < 5; p++) { x.beginPath(); x.ellipse(fx + Math.cos(p * 1.26) * 15, fy + Math.sin(p * 1.26) * 15, 11, 11, 0, 0, TAU); sh(x, cols[i % 4], LW2 - 1); } x.beginPath(); x.arc(fx, fy, 8, 0, TAU); sh(x, '#ffb000', LW2 - 1); }
  }, { ay: 1 });
}
export function rock(wm = .04) { return cutHR(wm, wm * .65, (x, W, H) => { const p = () => { x.beginPath(); x.moveTo(W * .02, H); x.bezierCurveTo(W * -.04, H * .5, W * .2, H * .04, W * .5, H * .06); x.bezierCurveTo(W * .82, H * .06, W * 1.06, H * .5, W * .98, H); x.closePath(); }; crescent(x, p, G.rockS, 0, 20, G.rock); p(); sh(x, null, LW); }, { ay: 1 }); }
// ---------- weather ----------
const cloudCircles = (W, H) => [[W * .22, H * .66, H * .26], [W * .42, H * .42, H * .34], [W * .66, H * .5, H * .3], [W * .82, H * .68, H * .22], [W * .5, H * .7, H * .27]];
export function rainCloud(wm = .1) { return cutHR(wm, wm * .5, (x, W, H) => blobs(x, cloudCircles(W, H), '#8e9bb0', '#ffffff44', '#6d7a90'), { ay: 0 }); }
export function stormCloud(wm = .1) { return cutHR(wm, wm * .6, (x, W, H) => { blobs(x, cloudCircles(W, H * .8), '#5d6578', '#ffffff22', '#444c5e'); x.beginPath(); x.moveTo(W * .52, H * .62); x.lineTo(W * .42, H * .84); x.lineTo(W * .5, H * .84); x.lineTo(W * .4, H); x.lineTo(W * .6, H * .76); x.lineTo(W * .52, H * .76); x.lineTo(W * .6, H * .62); x.closePath(); sh(x, '#ffe14a', LW2); }, { ay: 0 }); }
export function rainDrop() { return cutHR(.004, .009, (x, W, H) => { x.beginPath(); x.moveTo(W / 2, 0); x.bezierCurveTo(W * 1.1, H * .55, W * .95, H, W / 2, H); x.bezierCurveTo(W * .05, H, -W * .1, H * .55, W / 2, 0); x.closePath(); sh(x, G.water, LW2 - 1); }, { ay: .5, border: 3 }); }
export function rainSheet(wm = .12, hm = .12) {   // a curtain of slanted drops; tile or scroll it
  return cutHR(wm, hm, (x, W, H) => { x.lineCap = 'round'; const R = mulberry(7); for (let i = 0; i < 30; i++) { const fx = R() * W, fy = R() * H * .85, L = H * .13; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx - L * .25, fy + L); x.lineWidth = 15; x.strokeStyle = INK; x.stroke(); x.lineWidth = 8; x.strokeStyle = G.water; x.stroke(); } }, { raw: true, ay: .5 });
}
export function puddle(wm = .04) { return cutHR(wm, wm * .3, (x, W, H) => { x.beginPath(); x.ellipse(W / 2, H / 2, W * .48, H * .42, 0, 0, TAU); sh(x, G.water, LW2); x.beginPath(); x.ellipse(W * .5, H * .5, W * .22, H * .16, 0, 0, TAU); x.lineWidth = 4; x.strokeStyle = G.foam; x.stroke(); }, { ay: .5 }); }
export function rainbow(wm = .2) { return cutHR(wm, wm * .55, (x, W, H) => { const cs = ['#ff5b5b', '#ffa43c', '#ffe14a', '#6fcf6a', '#4fa9ff', '#9b6bff']; x.lineCap = 'butt'; cs.forEach((c, i) => { x.beginPath(); x.arc(W / 2, H, W * .48 - i * W * .045, Math.PI, 0); x.lineWidth = W * .05; x.strokeStyle = INK; x.stroke(); }); cs.forEach((c, i) => { x.beginPath(); x.arc(W / 2, H, W * .48 - i * W * .045, Math.PI, 0); x.lineWidth = W * .04; x.strokeStyle = c; x.stroke(); }); }, { ay: 1 }); }
export function moon(rm = .012) { return cutHR(rm * 2.4, rm * 2.4, (x, W, H) => { x.beginPath(); x.arc(W * .5, H * .5, W * .4, 0, TAU); sh(x, '#fff3b0', LW); x.beginPath(); x.arc(W * .66, H * .42, W * .33, 0, TAU); x.fillStyle = '#ffffff'; x.globalCompositeOperation = 'destination-out'; x.fill(); }, { ay: .5 }); }
// ---------- landscape ----------
export function mountain(wm = .24, hm = .18) {
  return cutHR(wm, hm, (x, W, H) => {
    const p = () => { x.beginPath(); x.moveTo(0, H); x.lineTo(W * .32, H * .3); x.lineTo(W * .46, H * .08); x.lineTo(W * .6, H * .26); x.lineTo(W * .78, H * .5); x.lineTo(W, H); x.closePath(); };
    crescent(x, p, G.mountS, 40, 0, G.mount); p(); sh(x, null, LW);
    x.beginPath(); x.moveTo(W * .46, H * .08); x.lineTo(W * .36, H * .26); x.lineTo(W * .41, H * .24); x.lineTo(W * .45, H * .31); x.lineTo(W * .5, H * .25); x.lineTo(W * .55, H * .31); x.lineTo(W * .6, H * .26); x.closePath(); sh(x, G.snow, LW2 + 1);
  }, { ay: 1 });
}
export function waterfall(wm = .09, hm = .16) {
  return cutHR(wm, hm, (x, W, H) => {
    const rk = (x0, w, y0) => { x.beginPath(); x.moveTo(x0, H); x.lineTo(x0 + w * .1, y0); x.lineTo(x0 + w * .9, y0 + 20); x.lineTo(x0 + w, H); x.closePath(); sh(x, G.rock, LW); };
    rk(0, W * .42, H * .1); rk(W * .58, W * .42, H * .18);
    x.beginPath(); x.moveTo(W * .36, H * .1); x.lineTo(W * .64, H * .12); x.lineTo(W * .66, H * .86); x.lineTo(W * .34, H * .86); x.closePath(); sh(x, G.water, LW2 + 1);
    for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(W * (.4 + i * .06), H * .16); x.lineTo(W * (.4 + i * .06), H * (.56 + i * .05)); x.lineWidth = 7; x.strokeStyle = G.foam; x.stroke(); }
    x.beginPath(); x.ellipse(W * .5, H * .9, W * .3, H * .07, 0, 0, TAU); sh(x, G.foam, LW2);
  }, { ay: 1 });
}
export function riceTerrace(wm = .2, hm = .09) {
  return cutHR(wm, hm, (x, W, H) => {
    for (let i = 0; i < 4; i++) { const y0 = H * (.05 + i * .24), p = () => { x.beginPath(); x.moveTo(W * (.12 - i * .03), y0 + H * .2); x.quadraticCurveTo(W * .5, y0 - H * .08, W * (.88 + i * .03), y0 + H * .2); x.lineTo(W * (.9 + i * .03), y0 + H * .27); x.quadraticCurveTo(W * .5, y0 + H * .05, W * (.1 - i * .03), y0 + H * .27); x.closePath(); }; p(); sh(x, i % 2 ? G.rice : '#c9e26a', LW2 + 1);
      x.save(); p(); x.clip(); x.strokeStyle = G.riceS; x.lineWidth = 4; for (let k = 0; k < 24; k++) { x.beginPath(); x.moveTo(W * k / 24, y0 - 10); x.lineTo(W * k / 24 - 14, y0 + H * .3); x.stroke(); } x.restore(); }
  }, { ay: 1 });
}
export function riverPatch(wm = .16, hm = .035) { return cutHR(wm, hm, (x, W, H) => { const p = () => { x.beginPath(); x.moveTo(0, H * .5); x.bezierCurveTo(W * .25, H * -.1, W * .4, H * 1.1, W * .6, H * .45); x.bezierCurveTo(W * .75, H * .1, W * .9, H * .6, W, H * .4); x.lineTo(W, H * .9); x.bezierCurveTo(W * .9, H * 1.1, W * .75, H * .5, W * .6, H * .95); x.bezierCurveTo(W * .4, H * 1.4, W * .25, H * .5, 0, H * .95); x.closePath(); }; crescent(x, p, G.waterS, 0, 14, G.water); p(); sh(x, null, LW2 + 1); }, { ay: .5 }); }
export function bridge(wm = .1) {
  return cutHR(wm, wm * .42, (x, W, H) => {
    x.beginPath(); x.moveTo(0, H * .8); x.quadraticCurveTo(W / 2, -H * .1, W, H * .8); x.lineTo(W, H); x.quadraticCurveTo(W / 2, H * .15, 0, H); x.closePath(); sh(x, G.woodTop, LW);
    for (let i = 1; i < 9; i++) { const fx = W * i / 9, fy = H * (.8 - 1.8 * (fx / W) * (1 - fx / W) * .95); x.beginPath(); x.moveTo(fx, fy + H * .14); x.lineTo(fx, fy - H * .1); x.lineWidth = LW2 + 2; x.strokeStyle = INK; x.stroke(); }
    x.beginPath(); x.moveTo(0, H * .62); x.quadraticCurveTo(W / 2, -H * .32, W, H * .62); x.lineWidth = LW2 + 3; x.strokeStyle = INK; x.stroke(); x.lineWidth = LW2; x.strokeStyle = G.wood; x.stroke();
  }, { ay: 1 });
}
export function dock(wm = .1) { return cutHR(wm, wm * .3, (x, W, H) => { for (let i = 0; i < 4; i++) { rr(x, W * (.06 + i * .3), H * .35, W * .06, H * .65, 4); sh(x, G.woodS, LW2); } rr(x, 0, H * .15, W, H * .24, 6); sh(x, G.woodTop, LW); for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(W * i / 9, H * .15); x.lineTo(W * i / 9, H * .39); x.lineWidth = 4; x.strokeStyle = G.woodS; x.stroke(); } }, { ay: 1 }); }
export function pond(wm = .13) {
  return cutHR(wm, wm * .5, (x, W, H) => {
    const p = () => { x.beginPath(); x.ellipse(W / 2, H * .55, W * .46, H * .38, 0, 0, TAU); };
    crescent(x, p, G.waterS, 0, 26, G.water); p(); sh(x, null, LW);
    [[.3, .5, .9], [.55, .62, -.7], [.68, .44, .4]].forEach(([fx, fy, a], i) => { x.save(); x.translate(W * fx, H * fy); x.rotate(a); x.beginPath(); x.ellipse(0, 0, 26, 12, 0, 0, TAU); sh(x, ['#ff8a3c', '#ffd23f', '#ff5b5b'][i], LW2 - 1); x.beginPath(); x.moveTo(-24, 0); x.lineTo(-44, -12); x.lineTo(-44, 12); x.closePath(); sh(x, ['#ff8a3c', '#ffd23f', '#ff5b5b'][i], LW2 - 1); x.restore(); });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, fx = W / 2 + Math.cos(a) * W * .49, fy = H * .55 + Math.sin(a) * H * .41; if (Math.sin(a) > -.2) { rr(x, fx - 6, fy - 34, 12, 40, 3); sh(x, G.woodTop, LW2 - 1); } }
  }, { ay: .5 });
}
// ---------- houses (one per character + public buildings) ----------
function houseDraw(o) {
  return (x, W, H) => {
    const { roof, roofS, wall, wallS, door = '#4a8fd8', win = '#bfe6ff' } = o;
    const wt = H * .44, wp = () => { x.beginPath(); x.moveTo(W * .08, H); x.lineTo(W * .08, wt); x.lineTo(W * .92, wt); x.lineTo(W * .92, H); x.closePath(); };
    crescent(x, wp, wallS, 0, 22, wall); wp(); sh(x, null, LW);
    const rp = () => { x.beginPath(); x.moveTo(W * -.02, H * .5); x.lineTo(W * .16, H * .08); x.lineTo(W * .84, H * .08); x.lineTo(W * 1.02, H * .5); x.closePath(); };
    crescent(x, rp, roofS, 0, 26, roof); rp(); sh(x, null, LW);
    x.save(); rp(); x.clip(); x.strokeStyle = roofS; x.lineWidth = 4; for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(0, H * (.08 + k * .1)); x.lineTo(W, H * (.08 + k * .1)); x.stroke(); } x.restore();
    if (o.chimney) { rr(x, W * .7, H * -.0, W * .08, H * .16, 4); sh(x, '#b8664a', LW2); }
    const dx = o.doorX ?? .44; rr(x, W * dx, H * .62, W * .13, H * .38, 10); sh(x, door, LW2 + 1); x.beginPath(); x.arc(W * (dx + .1), H * .82, 6, 0, TAU); sh(x, '#ffd23f', 2);
    for (const wx of o.wins ?? [.16, .7]) { rr(x, W * wx, H * .58, W * .14, H * .17, 6); sh(x, win, LW2); x.beginPath(); x.moveTo(W * (wx + .07), H * .58); x.lineTo(W * (wx + .07), H * .75); x.moveTo(W * wx, H * .665); x.lineTo(W * (wx + .14), H * .665); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); }
    if (o.awning) { const a0 = o.awning[0], a1 = o.awning[1], n = 7; x.beginPath(); x.moveTo(W * a0, H * .5); x.lineTo(W * a1, H * .5); x.lineTo(W * (a1 + .02), H * .62); x.lineTo(W * (a0 - .02), H * .62); x.closePath(); sh(x, '#ffffff', LW2); x.save(); x.beginPath(); x.moveTo(W * a0, H * .5); x.lineTo(W * a1, H * .5); x.lineTo(W * (a1 + .02), H * .62); x.lineTo(W * (a0 - .02), H * .62); x.closePath(); x.clip(); for (let i = 0; i < n; i += 2) { x.fillStyle = o.awnCol || '#e0463a'; x.fillRect(W * (a0 + (a1 - a0) * i / n) - 6, H * .5, W * (a1 - a0) / n, H * .14); } x.restore(); }
    if (o.flag) { x.beginPath(); x.moveTo(W * .5, H * .08); x.lineTo(W * .5, -H * .18); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.rect(W * .5, -H * .18, W * .12, H * .05); sh(x, '#ff3b3b', 3); x.beginPath(); x.rect(W * .5, -H * .13, W * .12, H * .05); sh(x, '#ffffff', 3); }
    if (o.sign) { rr(x, W * (o.signX ?? .3), H * .46, W * .4, H * .1, 8); sh(x, '#fff3d0', LW2); x.font = `700 ${H * .075}px Fredoka`; x.fillStyle = '#5a3417'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.sign, W * ((o.signX ?? .3) + .2), H * .51); }
    if (o.fence) { const n = 12; for (let i = 0; i < n; i++) { rr(x, W * (-.02 + i * 1.04 / n), H * .9, W * .04, H * .1, 3); sh(x, o.fence, LW2 - 1); } x.beginPath(); x.moveTo(W * -.02, H * .94); x.lineTo(W * 1.02, H * .94); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4; x.strokeStyle = o.fence; x.stroke(); }
  };
}
const HOUSES = {
  antiWarung: { roof: '#e0463a', roofS: '#b8332b', wall: '#ebcb8d', wallS: '#cfa866', door: '#3d7fd0', awning: [.08, .5], sign: 'WARUNG', signX: .54, wins: [.64], doorX: .76, fence: '#ffffff' },
  mimi: { roof: '#c8399a', roofS: '#9b2a77', wall: '#f1d9b5', wallS: '#d6b98d', fence: '#b9824e', deco: 'chimney' },
  inah: { roof: '#ee5fa8', roofS: '#c4417f', wall: '#f4f4f0', wallS: '#d5d5cf', fence: '#ffffff', door: '#4a8fd8', deco: 'flowers' },
  icin: { roof: '#f29a2e', roofS: '#c97613', wall: '#e9e6df', wallS: '#c9c6bd', deco: 'rod' },
  pakRT: { roof: '#3f6fd0', roofS: '#2b4fa0', wall: '#d9dde3', wallS: '#b6bcc6', door: '#3f6fd0', sign: 'RT 01', signX: .3, deco: 'mailbox' },
  dower: { roof: '#3b82e6', roofS: '#2a62b8', wall: '#e8ecf2', wallS: '#c4cad6', sign: 'PAKET', signX: .3, deco: 'parcels' },
  balai: { roof: '#d9473b', roofS: '#ac322a', wall: '#f2dcc0', wallS: '#d1b898', flag: 1, door: '#4a8fd8', wins: [.14, .24, .62, .72], doorX: .435, sign: 'BALAI DESA', signX: .3 },
  sd: { roof: '#ec5aa0', roofS: '#c23c7e', wall: '#ffe27a', wallS: '#e0bd3f', flag: 1, sign: 'SD KONOHA', signX: .3, fence: '#ffffff', door: '#4a8fd8' },
};
export const houseTypes = Object.keys(HOUSES);
export function house(type = 'mimi', wm = .13) {
  const o = HOUSES[type], ex = o.flag ? .2 : 0, draw = houseDraw(o);
  return cutHR(wm, wm * (.82 + ex), (x, W, H) => { const e = ex ? H * ex / (.82 + ex) : 0; x.translate(0, e); draw(x, W, H - e); decoDraw(x, W, H - e, o); }, { ay: 1 });
}
function decoDraw(x, W, H, o) {   // small signature items so every house is recognisable
  if (o.deco === 'flowers') { const cs = ['#ff6f91', '#ffd23f', '#ffffff', '#ff9a3c']; for (let i = 0; i < 9; i++) { const fx = W * (.12 + i * .09), fy = H * .93; x.beginPath(); x.moveTo(fx, H); x.lineTo(fx, fy); x.lineWidth = 5; x.strokeStyle = '#3b9142'; x.stroke(); x.beginPath(); x.arc(fx, fy - 6, 12, 0, TAU); sh(x, cs[i % 4], LW2 - 1); } }
  if (o.deco === 'rod') { x.beginPath(); x.moveTo(W * .97, H); x.lineTo(W * 1.06, H * .5); x.lineWidth = 10; x.strokeStyle = INK; x.stroke(); x.lineWidth = 5; x.strokeStyle = '#b9824e'; x.stroke(); x.beginPath(); x.moveTo(W * 1.06, H * .5); x.lineTo(W * 1.0, H * .72); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); x.save(); x.translate(W * .06, H * .72); x.beginPath(); x.ellipse(0, 0, 30, 14, 0, 0, TAU); sh(x, '#5fb7e8', LW2 - 1); x.beginPath(); x.moveTo(-28, 0); x.lineTo(-48, -12); x.lineTo(-48, 12); x.closePath(); sh(x, '#5fb7e8', LW2 - 1); x.restore(); }
  if (o.deco === 'parcels') { [[.02, 1], [.1, .9]].forEach(([fx, sc], i) => { rr(x, W * fx, H * (.9 - i * .06), W * .09 * sc, H * .1 + i * H * .06, 5); sh(x, '#d9a35a', LW2 - 1); x.beginPath(); x.moveTo(W * (fx + .045 * sc), H * (.9 - i * .06)); x.lineTo(W * (fx + .045 * sc), H); x.lineWidth = 5; x.strokeStyle = '#f2d9a0'; x.stroke(); }); }
  if (o.deco === 'chimney') { rr(x, W * .72, H * .0, W * .08, H * .16, 4); sh(x, '#b8664a', LW2); x.beginPath(); x.ellipse(W * .78, H * -.03, 18, 10, 0, 0, TAU); x.fillStyle = '#ffffffcc'; x.fill(); for (const [fx, c] of [[.18, '#ff6f91'], [.7, '#ffd23f']]) { rr(x, W * fx, H * .76, W * .14, H * .05, 3); sh(x, '#b9824e', LW2 - 1); for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(W * (fx + .03 + k * .04), H * .75, 8, 0, TAU); sh(x, c, 3); } } }
  if (o.deco === 'mailbox') { rr(x, W * .84, H * .8, W * .1, H * .08, 4); sh(x, '#ff7a2a', LW2 - 1); rr(x, W * .885, H * .88, W * .014, H * .12, 2); sh(x, G.woodS, 3); }
}
export function posRonda(wm = .12) {
  return cutHR(wm, wm * .8, (x, W, H) => {
    for (const fx of [.1, .86]) { rr(x, W * fx, H * .35, W * .05, H * .65, 4); sh(x, G.woodS, LW2); }
    rr(x, W * .08, H * .62, W * .84, H * .06, 4); sh(x, G.woodTop, LW2);
    for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(W * (.12 + i * .1), H * .68); x.lineTo(W * (.12 + i * .1), H * .75); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); }
    const rp = () => { x.beginPath(); x.moveTo(0, H * .42); x.lineTo(W * .18, H * .02); x.lineTo(W * .82, H * .02); x.lineTo(W, H * .42); x.closePath(); }; crescent(x, rp, '#ac322a', 0, 24, '#d9473b'); rp(); sh(x, null, LW);
    x.beginPath(); x.arc(W * .5, H * .54, 22, 0, TAU); sh(x, '#d4a35a', LW2); x.beginPath(); x.moveTo(W * .5, H * .54 - 22); x.lineTo(W * .5, H * .4); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
  }, { ay: 1 });
}
export function pasarStall(wm = .08, awn1 = '#ffd23f', awn2 = '#ffffff') {
  return cutHR(wm, wm * .8, (x, W, H) => {
    rr(x, W * .08, H * .5, W * .84, H * .5, 8); sh(x, G.woodTop, LW);
    for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(W * (.16 + (i % 5) * .17), H * (.58 + (i / 5 | 0) * .1), 20, 0, TAU); sh(x, ['#ff5b5b', '#ffa43c', '#6fcf6a', '#ffd23f', '#ff7ab0'][i % 5], LW2 - 1); }
    const n = 6, p = () => { x.beginPath(); x.moveTo(0, H * .46); x.lineTo(W * .08, H * .06); x.lineTo(W * .92, H * .06); x.lineTo(W, H * .46); x.closePath(); }; p(); sh(x, awn2, LW); x.save(); p(); x.clip(); for (let i = 0; i < n; i += 2) { x.fillStyle = awn1; x.fillRect(W * i / n, 0, W / n, H * .5); } x.restore();
    for (let i = 0; i < n; i++) { x.beginPath(); x.arc(W * (i + .5) / n, H * .46, W / n / 2, 0, Math.PI); sh(x, i % 2 ? awn2 : awn1, LW2); }
  }, { ay: 1 });
}
export function kuburan(wm = .1) {
  return cutHR(wm, wm * .55, (x, W, H) => {
    [[.2, .55], [.45, .4], [.7, .55]].forEach(([fx, fy]) => { const w = W * .12; x.beginPath(); x.moveTo(W * fx - w / 2, H * (fy + .4)); x.lineTo(W * fx - w / 2, H * fy + w / 2); x.arc(W * fx, H * fy + w / 2, w / 2, Math.PI, 0); x.lineTo(W * fx + w / 2, H * (fy + .4)); x.closePath(); sh(x, '#c9cbd3', LW2); x.beginPath(); x.moveTo(W * fx, H * fy + 10); x.lineTo(W * fx, H * fy + 40); x.moveTo(W * fx - 10, H * fy + 20); x.lineTo(W * fx + 10, H * fy + 20); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); });
    for (let i = 0; i < 12; i++) { rr(x, W * (i / 12), H * .86, W * .045, H * .14, 3); sh(x, '#ffffff', LW2 - 1); } x.beginPath(); x.moveTo(0, H * .92); x.lineTo(W, H * .92); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
  }, { ay: 1 });
}
// ---------- props ----------
export function motorPaket() {
  return cutHR(.05, .042, (x, W, H) => {
    for (const fx of [.22, .78]) { x.beginPath(); x.arc(W * fx, H * .8, H * .19, 0, TAU); sh(x, '#3a3a44', LW); x.beginPath(); x.arc(W * fx, H * .8, H * .07, 0, TAU); sh(x, '#d9d9e2', LW2); }
    x.beginPath(); x.moveTo(W * .2, H * .8); x.lineTo(W * .36, H * .5); x.lineTo(W * .66, H * .5); x.lineTo(W * .78, H * .8); x.lineWidth = 12; x.strokeStyle = INK; x.stroke(); x.lineWidth = 6; x.strokeStyle = '#ff7a2a'; x.stroke();
    rr(x, W * .38, H * .42, W * .3, H * .1, 6); sh(x, '#ff5b2a', LW2); rr(x, W * .72, H * .26, W * .05, H * .3, 4); sh(x, '#555', LW2); rr(x, W * .66, H * .2, W * .16, H * .06, 4); sh(x, '#555', LW2);
    rr(x, W * .02, H * .1, W * .34, H * .42, 8); sh(x, '#f7c042', LW); x.font = `900 ${H * .1}px "Lilita One"`; x.fillStyle = '#7a4f2a'; x.textAlign = 'center'; x.fillText('PAKET', W * .19, H * .36);
  }, { ay: 1 });
}
export function parcel() { return cutHR(.014, .012, (x, W, H) => { rr(x, 0, 0, W, H, 6); sh(x, '#d9a35a', LW2); x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.lineWidth = 6; x.strokeStyle = '#f2d9a0'; x.stroke(); }, { ay: 1 }); }
export function flagPole(hm = .14) { return cutHR(hm * .4, hm, (x, W, H) => { rr(x, W * .08, 0, 12, H, 4); sh(x, '#d0d0d8', LW2); x.beginPath(); x.rect(W * .08 + 12, H * .02, W * .6, H * .1); sh(x, '#ff3b3b', LW2); x.beginPath(); x.rect(W * .08 + 12, H * .12, W * .6, H * .1); sh(x, '#ffffff', LW2); }, { ay: 1 }); }
export function signPost(text = 'DESA KONOHA', wm = .06) { return cutHR(wm, wm * .8, (x, W, H) => { rr(x, W * .46, H * .3, W * .08, H * .7, 4); sh(x, G.woodS, LW2); rr(x, W * .04, H * .02, W * .92, H * .36, 10); sh(x, '#fff3d0', LW2 + 1); x.font = `700 ${H * .15}px Fredoka`; x.fillStyle = '#5a3417'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H * .2); }, { ay: 1 }); }
export function lampPost(hm = .08) { return cutHR(hm * .3, hm, (x, W, H) => { rr(x, W * .44, H * .2, W * .12, H * .8, 4); sh(x, '#555a66', LW2); rr(x, W * .22, 0, W * .56, H * .22, 10); sh(x, '#ffe27a', LW2); }, { ay: 1 }); }
export function well(wm = .035) { return cutHR(wm, wm * 1.1, (x, W, H) => { rr(x, W * .1, H * .5, W * .8, H * .5, 8); sh(x, G.rock, LW); for (const fx of [.14, .8]) { rr(x, W * fx, H * .1, W * .06, H * .45, 4); sh(x, G.woodS, LW2); } x.beginPath(); x.moveTo(W * .1, H * .12); x.lineTo(W * .5, 0); x.lineTo(W * .9, H * .12); x.closePath(); sh(x, '#d9473b', LW2); }, { ay: 1 }); }
export function fenceRow(wm = .1, col = '#ffffff') { return cutHR(wm, wm * .16, (x, W, H) => { const n = Math.round(wm / .01); for (let i = 0; i < n; i++) { rr(x, W * i / n, 0, W / n * .6, H, 3); sh(x, col, LW2 - 1); } x.beginPath(); x.moveTo(0, H * .4); x.lineTo(W, H * .4); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4; x.strokeStyle = col; x.stroke(); }, { ay: 1 }); }
export function pathTile(wm = .06) { return cutHR(wm, wm * .3, (x, W, H) => { x.beginPath(); x.ellipse(W / 2, H / 2, W * .48, H * .44, 0, 0, TAU); sh(x, G.sand, LW2); for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(W * (.2 + i * .12), H * (.4 + (i % 2) * .2), 5, 0, TAU); x.fillStyle = '#c9a85f'; x.fill(); } }, { ay: .5 }); }
export const VILLAGE = ['treeRound', 'treePine', 'bambooGrove', 'bushRound', 'flowerPatch', 'rock', 'rainCloud', 'stormCloud', 'rainSheet', 'rainDrop', 'puddle', 'rainbow', 'moon', 'mountain', 'waterfall', 'riceTerrace', 'riverPatch', 'bridge', 'dock', 'pond', 'posRonda', 'pasarStall', 'kuburan', 'motorPaket', 'parcel', 'flagPole', 'signPost', 'lampPost', 'well', 'fenceRow', 'pathTile'];
