// Paper-cut art for "Anik": posable people (one rig, six casts) and the village props.
import { mulberry, TAU, clamp, lerp } from './engine/lib.js';
import { cv, finishCut, sh, blob, smoothClosed, smoothOpen, crescent, INK, rr } from './engine/paper.js';
export { hill, cloud, lolliTree, pine, bush, flower, fence, star, bang } from './engine/art_base.js';

export const PPM = 5200, LW = 9, LW2 = 5;

// High-resolution static cut-out. Draw in "design pixels" (PPM=5200 px/m); k = extra resolution multiplier.
export function cutHR(wm, hm, draw, o = {}) {
  const k = o.k ?? 1.7, pad = o.pad ?? 30, dw = Math.ceil(wm * PPM), dh = Math.ceil(hm * PPM);
  const w = Math.ceil((dw + pad * 2) * k), h = Math.ceil((dh + pad * 2) * k);
  const c = cv(w, h), x = c.getContext('2d'); x.scale(k, k); x.translate(pad, pad);
  draw(x, dw, dh);
  const out = o.raw ? c : finishCut(c, (o.border ?? 14) * k, o);
  if (o.tone) toneCanvas(out, o.tone);
  return { c: out, w: w / (PPM * k), h: h / (PPM * k), ax: o.ax ?? .5, ay: o.ay ?? (1 - pad * k / h), pad };
}

// Graphite "memory" look: colour drained to pencil-grey on cream paper (canvas keeps its alpha)
export function toneCanvas(c, mode) {
  if (mode !== 'graphite') return;
  const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const l = .3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2];
    const v = 168 + (l - 150) * .62;                       // compress toward mid pencil-grey
    p[i] = clamp(v + 8, 0, 255); p[i + 1] = clamp(v + 4, 0, 255); p[i + 2] = clamp(v - 6, 0, 255);
  }
  x.putImageData(d, 0, 0);
}

// ---------------------------------------------------------------- PEOPLE
export const PW0 = 620, PH0 = 960, PADX = 240, PADT = 110;   // the figure is laid out in a 620x960 box; the canvas has free room around it so hands, props and big movements are never cut at the edge
export const PW = PW0 + 2 * PADX, PH = PH0 + PADT;   // canvas size. The standing point (feet) is at x = PADX + 310, y = PADT + 900
export const CAST = {
  anik: { skin: '#e3a97a', skinS: '#cc8c5c', hair: '#1f1410', hairS: '#120a07', top: '#2fb8a6', topS: '#1f8f80', bottom: '#2fb8a6', bottomS: '#1f8f80', apron: '#ffb13b', apronS: '#d98a14', shoe: '#7a3d2b', body: 'dress', hat: 'braids', ribbon: '#ffd23f', kid: true },
  nenek: { skin: '#dba37a', skinS: '#c28660', hair: '#2b1a14', hairS: '#1a0f0b', top: '#e8704a', topS: '#c4502d', bottom: '#8a5a33', bottomS: '#6a4222', shoe: '#5a3a28', body: 'kebaya', hat: 'bun', sash: '#f2c14e', sashS: '#d19f2a' },
  bapak: { skin: '#d9a176', skinS: '#c0855a', hair: '#251812', hairS: '#150c08', top: '#3b8fa8', topS: '#2a6e84', bottom: '#8a5a2f', bottomS: '#6a4222', bottom2: '#e8d6a8', shoe: '#4a3a30', body: 'sarong', hat: 'peci', mustache: true },
  ibu: { skin: '#e0ac80', skinS: '#c88f62', hair: '#f08a24', hairS: '#d06c10', top: '#1f9d8f', topS: '#177a6f', bottom: '#e8d9b8', bottomS: '#c9b890', shoe: '#6a4a3a', body: 'tunic', hat: 'jilbab' },
  pria: { skin: '#c98f62', skinS: '#b0754a', hair: '#1f1410', hairS: '#120a07', top: '#c0392b', topS: '#9a2a1f', check: '#7a1d14', bottom: '#33425a', bottomS: '#26324a', shoe: '#3a2c24', body: 'shirt', hat: 'caping', mustache: false },
  dudut: { skin: '#e3a97a', skinS: '#cc8c5c', hair: '#1f1410', hairS: '#120a07', top: '#ffd23f', topS: '#e0aa12', stripe: '#ff8a3c', bottom: '#3b6fb5', bottomS: '#2a5190', shoe: '#c0392b', body: 'shirt', hat: 'curly', kid: true, fat: 1.4 },
  mimi: { skin: '#e0a97d', skinS: '#c78c5f', hair: '#2b1a14', hairS: '#1a0f0b', top: '#d6457f', topS: '#b02f62', bottom: '#3a3f6a', bottomS: '#2a2e52', shoe: '#6a3a4a', body: 'tunic', hat: 'ponytail', ribbon: '#ffd23f' },
  inah: { skin: '#dba37a', skinS: '#c28660', hair: '#7a56c2', hairS: '#5a3d9a', top: '#f2d27a', topS: '#d6b050', bottom: '#5a3d7a', bottomS: '#3f2a5a', shoe: '#5a3a28', body: 'tunic', hat: 'jilbab', fat: 1.1 },
  igit: { skin: '#d9a176', skinS: '#c0855a', hair: '#3a2417', hairS: '#24150d', top: '#e0463a', topS: '#b92f25', stripe: '#ffffff', bottom: '#2f4a7a', bottomS: '#223a64', shoe: '#4a4a4a', body: 'shirt', hat: 'cool', hair: '#1a1a1a', hairS: '#0c0c0c', kid: true },
  pakrt: { skin: '#d9a176', skinS: '#c0855a', hair: '#8a8a8a', hairS: '#6a6a6a', top: '#9a6a34', topS: '#74501f', check: '#5a3a18', bottom: '#3a3a3a', bottomS: '#2a2a2a', shoe: '#3a2c24', body: 'shirt', hat: 'peci', mustache: true, glasses: true, fat: 1.1 },
  anakL: { skin:'#dca076', skinS:'#c3855a', hair:'#1f1410', hairS:'#120a07', top:'#3fa65a', topS:'#2d8043', stripe:'#ffffff', bottom:'#8a6a3a', bottomS:'#6a4f28', shoe:'#3a2c24', body:'shirt', hat:'crop', kid:true },
  anakP: { skin:'#e6b085', skinS:'#cd9366', hair:'#2b1a14', hairS:'#1a0f0b', top:'#a56ad8', topS:'#8248b8', bottom:'#f2d27a', bottomS:'#d6b050', shoe:'#d6457f', body:'dress', hat:'ponytail', ribbon:'#ff8aa8', kid:true },
  balita: { skin:'#e8b890', skinS:'#cf9b70', hair:'#2a1a12', hairS:'#1a0f0a', top:'#7ad0ff', topS:'#4fa8dc', bottom:'#7ad0ff', bottomS:'#4fa8dc', shoe:'#ff8aa8', body:'shirt', hat:'crop', tuft:true, kid:true, baby:true, fat:1.15 },
  icin: { skin:'#c48a5e', skinS:'#a96f45', hair:'#1a1410', hairS:'#0e0a07', top:'#7fb6d6', topS:'#5f96b8', vest:'#7a8a3a', vestS:'#5c6a26', bottom:'#b59a62', bottomS:'#94793f', shoe:'#2f6a3a', hatCol:'#e0c36a', hatBand:'#3a6fb0', body:'shirt', hat:'bucket' },
  gemuk: { skin: '#e6b48a', skinS: '#cd9769', hair: '#2a1a12', hairS: '#1a0f0a', top: '#ffffff', topS: '#dfe6ee', stripe: '#2f6fb5', bottom: '#5b4a3a', bottomS: '#443629', apron: '#f4e9d0', apronS: '#d8c9a8', shoe: '#3a2c24', body: 'shirt', hat: 'bald', mustache: true, fat: 1.32 },
};

// readable aliases (the legacy keys anik / nenek are Embul / Ibu Anti)
CAST.embul = CAST.anik; CAST.ibuAnti = CAST.nenek; CAST.pakRT = CAST.pakrt; CAST.masIcin = CAST.icin;

function limb(a, x0, y0, ang, len, wd, col, colS) {
  a.save(); a.translate(x0, y0); a.rotate(ang);
  rr(a, -wd / 2, -wd * .35, wd, len + wd * .35, wd / 2); sh(a, col, LW2 + 1);
  a.restore();
}
function handFK(sx, sy, side, ang, fore, k = 1) {   // where the hand ends up (drawing coordinates, before the body transform)
  const up = 118 * k, lo = 112 * k, t1 = ang * side, t2 = t1 + fore * side;
  const ex = sx - Math.sin(t1) * (up - 6), ey = sy + Math.cos(t1) * (up - 6);
  return [ex - Math.sin(t2) * (lo + 6), ey + Math.cos(t2) * (lo + 6)];
}
function arm(a, sx, sy, side, ang, fore, sleeve, sleeveS, skin, o = {}) {
  // side: +1 = viewer-left arm (swings -x when ang>0), -1 = viewer-right arm
  const s = side, up = 118 * (o.arm ?? 1), lo = 112 * (o.arm ?? 1), wd = o.wd ?? 44, r = wd * .6;
  a.save(); a.translate(sx, sy); a.rotate(ang * s);
  rr(a, -wd / 2, -wd * .4, wd, up + wd * .4, wd / 2); sh(a, sleeve, LW2 + 1);
  a.translate(0, up - 6); a.rotate(fore * s);
  rr(a, -wd * .42, -wd * .3, wd * .84, lo, wd * .42); sh(a, o.sleeveFull ? sleeve : skin, LW2 + 1);
  if (o.hold) o.hold(a, lo + 6);                                    // the held thing is drawn first, so the fist closes over it
  const hy = lo + 6;
  a.beginPath(); a.ellipse(s * r * .8, hy - r * .15, r * .42, r * .62, -s * .55, 0, TAU); sh(a, skin, LW2 + 1);   // thumb on the inner side
  a.beginPath(); a.arc(0, hy, r, 0, TAU); sh(a, skin, LW2 + 1);                                                  // palm / fist
  if (o.hold) { a.lineCap = 'round'; for (const dy of [-.4, 0, .4]) { a.beginPath(); a.moveTo(-r * .5, hy + r * dy + r * .15); a.lineTo(r * .55, hy + r * dy + r * .15); a.lineWidth = 4; a.strokeStyle = o.skinS || 'rgba(60,30,10,.45)'; a.stroke(); } }   // fingers curled round the handle
  else { a.beginPath(); a.moveTo(-r * .45, hy + r * .55); a.lineTo(r * .45, hy + r * .55); a.lineWidth = 3; a.strokeStyle = o.skinS || 'rgba(60,30,10,.35)'; a.stroke(); }
  a.restore();
}
function leg(a, hx, ang, lift, col, shoe, skin, o = {}) {
  a.save(); a.translate(hx, 640); a.rotate(ang);
  const len = o.len ?? 215 - lift;
  const w = o.w ?? 52; if (!o.hide) { rr(a, -w / 2, -10, w, len, 22); sh(a, o.bare ? skin : col, LW2 + 1); }
  blob(a, 14, len + 4, 54, 30, .03, 5); sh(a, shoe, LW2 + 2);
  a.restore();
}

// ---------------------------------------------------------------- effect marks (paper stickers around the head)
function drawFx(a, kind, cx, hy, t, side, rx) {
  const px = cx + side * (rx + 70), py = hy - 120, bob = Math.sin(t * 6) * 6;
  const txt = (ch, col, size = 150) => { a.save(); a.font = `800 ${size}px Fredoka, sans-serif`; a.textAlign = 'center'; a.textBaseline = 'middle'; a.lineJoin = 'round'; a.lineWidth = 16; a.strokeStyle = '#3a2a1c'; a.strokeText(ch, px, py + bob); a.fillStyle = col; a.fillText(ch, px, py + bob); a.restore(); };
  const star = (x0, y0, r, col) => { a.beginPath(); for (let i = 0; i < 10; i++) { const rr_ = i % 2 ? r * .45 : r, an = -Math.PI / 2 + i * Math.PI / 5; a.lineTo(x0 + Math.cos(an) * rr_, y0 + Math.sin(an) * rr_); } a.closePath(); sh(a, col, 5); };
  const heart = (x0, y0, r, col) => { a.beginPath(); a.moveTo(x0, y0 + r); a.bezierCurveTo(x0 - r * 1.6, y0 - r * .2, x0 - r * .7, y0 - r * 1.3, x0, y0 - r * .4); a.bezierCurveTo(x0 + r * .7, y0 - r * 1.3, x0 + r * 1.6, y0 - r * .2, x0, y0 + r); sh(a, col, 5); };
  if (kind === 'tanya') txt('?', '#ffd23f');
  else if (kind === 'seru') txt('!', '#ff5a4a');
  else if (kind === 'marah') {   // anger vein mark on the forehead corner
    const x0 = cx + side * 96, y0 = hy - 120; a.save(); a.lineWidth = 12; a.lineCap = 'round'; a.strokeStyle = '#d6322a';
    for (const [dx, dy] of [[-18, -18], [18, 18]]) for (const [ex, ey] of [[-20, 20], [20, -20]]) { a.beginPath(); a.arc(x0 + dx * 1.2 + (dx > 0 ? 6 : -6), y0 + dy * 1.2, 20, 0, Math.PI / 2 + (ex + ey > 0 ? 0 : Math.PI)); a.stroke(); break; }
    a.restore();
  }
  else if (kind === 'bintang') { star(cx - rx - 30, hy - 100 + bob, 34, '#ffd23f'); star(cx + rx + 30, hy - 60 - bob, 40, '#ffe27a'); star(cx + 10, hy - rx - 40 + bob, 30, '#ffd23f'); }
  else if (kind === 'hati') { heart(px, py + bob, 30, '#ff5a7a'); heart(px - side * 60, py + 70 - bob, 20, '#ff8aa8'); }
  else if (kind === 'awan') {   // nervous sweat cloud
    for (const [dx, dy, r] of [[0, 0, 34], [44, 8, 28], [-40, 10, 26]]) { a.beginPath(); a.arc(px + dx, py + dy + bob, r, 0, TAU); sh(a, '#dff2ff', 5); }
    for (let i = 0; i < 3; i++) { a.beginPath(); a.moveTo(px - 40 + i * 40, py + 56 + bob); a.quadraticCurveTo(px - 30 + i * 40, py + 92 + bob, px - 40 + i * 40, py + 100 + bob); a.quadraticCurveTo(px - 50 + i * 40, py + 92 + bob, px - 40 + i * 40, py + 56 + bob); sh(a, '#9fd8ff', 4); }
  }
  else if (kind === 'zzz') { a.save(); a.font = '800 70px Fredoka, sans-serif'; a.textAlign = 'center'; a.fillStyle = '#7ab0ff'; a.lineWidth = 10; a.strokeStyle = '#3a2a1c'; for (let i = 0; i < 3; i++) { const sz = 60 + i * 24; a.font = `800 ${sz}px Fredoka, sans-serif`; a.strokeText('Z', px + i * 26 * side, py + 40 - i * 50); a.fillText('Z', px + i * 26 * side, py + 40 - i * 50); } a.restore(); }
  else if (kind === 'garis') {   // speed lines behind a running figure (side = running direction)
    a.save(); a.lineCap = 'round'; a.strokeStyle = '#c9b99a'; a.lineWidth = 12;
    for (let i = 0; i < 4; i++) { const y0 = 420 + i * 120, x0 = cx - side * (190 + (i % 2) * 40); a.beginPath(); a.moveTo(x0, y0); a.lineTo(x0 - side * (80 + (i % 2) * 30), y0); a.stroke(); }
    a.restore();
  }
  else if (kind === 'getar') { a.save(); a.lineCap = 'round'; a.strokeStyle = '#3a2a1c'; a.lineWidth = 10; for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { a.beginPath(); a.arc(cx, hy + 60, rx + 40 + i * 28, sd > 0 ? -.5 : Math.PI - .5, sd > 0 ? .5 : Math.PI + .5); a.stroke(); } a.restore(); }
}

// Seated poses for ANY character: p.sit = 'lantai' (on the floor), 'bangku' (on a bench or chair, legs hang), 'jongkok' (crouching)
function drawSeated(x, S, p) {
  const { sit, ...rest } = p;
  const T = cv(PW, PH), g = T.getContext('2d'), cx = 310, fat = S.fat ?? 1, lap = S.bottom || S.top, lapS = S.bottomS || S.topS;
  drawPerson(g, S, rest);
  x.clearRect(0, 0, PW, PH);
  const down = sit === 'lantai' ? 150 : sit === 'bangku' ? 120 : 190;
  x.save(); x.translate(0, down);
  x.save(); x.beginPath(); x.rect(0, 0, PW, 690 + PADT); x.clip(); x.drawImage(T, 0, 0); x.restore();
  x.translate(PADX, PADT);
  if (sit === 'lantai') {
    x.beginPath(); x.ellipse(cx, 690, 140 * fat + 30, 48, 0, 0, TAU); sh(x, lap, LW2);
    for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(cx + sd * (150 * fat + 40), 722, 54, 28, sd * .25, 0, TAU); sh(x, S.shoe, LW2); }
  } else if (sit === 'bangku') {
    x.beginPath(); x.ellipse(cx, 690, 130 * fat + 20, 44, 0, 0, TAU); sh(x, lap, LW2);
    const bare = S.body === 'dress' || S.body === 'sarong' || S.body === 'kebaya';
    for (const sd of [-1, 1]) { rr(x, cx + sd * 58 - 24, 690, 48, 120, 20); sh(x, bare ? S.skin : lap, LW2); x.beginPath(); x.ellipse(cx + sd * 58 + sd * 10, 818, 40, 22, 0, 0, TAU); sh(x, S.shoe, LW2); }
  } else {   // jongkok: knees up in front, shoes below
    x.beginPath(); x.ellipse(cx, 700, 120 * fat + 20, 40, 0, 0, TAU); sh(x, lap, LW2);
    for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(cx + sd * 84, 712, 52, 46, 0, 0, TAU); sh(x, lap, LW2); x.beginPath(); x.ellipse(cx + sd * 90, 774, 44, 22, 0, 0, TAU); sh(x, S.shoe, LW2); }
  }
  x.restore();
}

export function drawPerson(x, spec, p = {}) {
  if (p.sit && !(spec.baby && p.babyPose)) return drawSeated(x, spec, p);
  // Baby poses: p.babyPose = 'sit' (sitting on the floor) or 'held' (carried in a parent's arm). Only for specs with baby:true.
  if (spec.baby && p.babyPose) {
    const { babyPose, holdCol = '#e8704a', ...rest } = p;
    const T = cv(PW, PH), g = T.getContext('2d');
    drawPerson(g, spec, { ...rest, armL: rest.armL ?? .5, armR: rest.armR ?? .5 });
    x.clearRect(0, 0, PW, PH);
    const cx = 310;
    if (babyPose === 'sit') {
      x.save(); x.translate(0, 130);                                                                      // sit lower so the baby rests on the ground line
      x.save(); x.beginPath(); x.rect(0, 0, PW, 700 + PADT); x.clip(); x.drawImage(T, 0, 0); x.restore(); x.translate(PADX, PADT);         // hide the standing legs
      x.beginPath(); x.ellipse(cx, 690, 150, 46, 0, 0, TAU); sh(x, spec.bottom, LW2);                       // diaper/romper bottom
      for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(cx + sd * 128, 722, 44, 26, sd * .25, 0, TAU); sh(x, spec.shoe, LW2); } // feet stick out to the sides
      x.restore();
    } else {
      x.save(); x.beginPath(); x.rect(0, 0, PW, 740 + PADT); x.clip(); x.drawImage(T, 0, 0); x.restore(); x.save(); x.translate(PADX, PADT);
      x.beginPath(); x.ellipse(cx, 720, 138, 54, 0, 0, TAU); sh(x, spec.bottom, LW2);
      for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(cx + sd * 66, 790, 30, 50, 0, 0, TAU); sh(x, spec.skin, LW2); x.beginPath(); x.ellipse(cx + sd * 66, 826, 38, 20, 0, 0, TAU); sh(x, spec.shoe, LW2); }
      x.beginPath(); x.roundRect(cx - 215, 700, 430, 70, 34); sh(x, holdCol, LW2);                      // the parent's forearm under the baby
      x.restore();
    }
    return;
  }
  const S = spec, { tear = 0, walk = 0, stride = 0, armL = .12, armR = .12, foreL = .15, foreR = .15, mouth = 'smile', eyes = 'open', brow = 'flat', look = [0, 0], blink = 0, lean = 0, sweat = 0, puff = 0, hold = null, holdL = null } = p;
  const { squash = 1, hop = 0, shake = 0, legL = null, legR = null, fx = null, fxT = 0, fxSide = 1, lie = 0, lieDir = 1 } = p;
  x.clearRect(0, 0, PW, PH);
  const W = cv(PW, PH), a = W.getContext('2d'), fat = S.fat ?? 1;
  a.translate(PADX, PADT);   // free room around the figure
  a.save(); a.translate(310 + shake, 900 - hop); a.scale(1 / Math.sqrt(squash), squash); a.rotate(lean); a.translate(-310, -900);
  const cx = 310, hy = 300;
  // ----- hair/hat that sit behind the head
  if (S.hat === 'jilbab') {
    const sc = () => { a.beginPath(); a.moveTo(cx - 175, hy + 20); a.bezierCurveTo(cx - 190, hy - 150, cx - 80, hy - 190, cx, hy - 190); a.bezierCurveTo(cx + 80, hy - 190, cx + 190, hy - 150, cx + 175, hy + 20); a.bezierCurveTo(cx + 200, hy + 130, cx + 190, hy + 210, cx + 140, hy + 250); a.lineTo(cx - 140, hy + 250); a.bezierCurveTo(cx - 190, hy + 210, cx - 200, hy + 130, cx - 175, hy + 20); a.closePath(); };
    crescent(a, sc, S.hairS, 26, 18, S.hair); sc(); sh(a, null, LW + 1);
  }
  if (S.hat === 'braids') {
    for (const sd of [-1, 1]) {
      const bx = cx + sd * 150;
      for (let i = 0; i < 4; i++) { a.beginPath(); a.ellipse(bx + sd * (6 + i * 6) + Math.sin(walk * 2 + i) * stride * 6, hy + 70 + i * 58, 36 - i * 3, 34, sd * .2, 0, TAU); sh(a, S.hair, LW2 + 1); }
      a.beginPath(); a.ellipse(bx + sd * 30, hy + 55, 34, 22, 0, 0, TAU); sh(a, S.ribbon, LW2);
    }
  }
  if (S.hat === 'ponytail') {
    for (let i = 0; i < 4; i++) { a.beginPath(); a.ellipse(cx + 148 + i * 12 + Math.sin(walk * 2 + i) * stride * 8, hy - 30 + i * 52, 32 - i * 5, 42, -.25, 0, TAU); sh(a, S.hair, LW2 + 1); }
    a.beginPath(); a.ellipse(cx + 138, hy - 40, 24, 18, -.3, 0, TAU); sh(a, S.ribbon, LW2);
  }
  if (S.hat === 'bun') { a.beginPath(); a.arc(cx, hy - 150, 62, 0, TAU); sh(a, S.hair, LW + 1); a.beginPath(); a.arc(cx + 8, hy - 156, 22, 3.5, 5.5); a.lineWidth = 5; a.strokeStyle = S.hairS; a.stroke(); }
  // ----- legs
  const sw = Math.sin(walk) * stride;
  const bare = S.body === 'dress' || S.body === 'sarong' || S.body === 'tunicBare';
  const legCol = S.body === 'kebaya' ? S.skin : (S.body === 'tunic' ? S.bottom : (S.body === 'dress' ? S.skin : S.bottom));
  const legLen = S.baby ? 165 : S.kid ? 200 : 215;
  leg(a, cx - 60, legL ?? sw * .55, Math.max(0, -Math.sin(walk)) * stride * 18, legCol, S.shoe, S.skin, { bare: bare, len: legLen, w: S.body === 'shirt' ? 70 : 52 });
  leg(a, cx + 60, legR ?? -sw * .55, Math.max(0, Math.sin(walk)) * stride * 18, legCol, S.shoe, S.skin, { bare: bare, len: legLen, w: S.body === 'shirt' ? 70 : 52 });
  // ----- torso / clothes
  const tw = 128 * fat;
  const shirtP = () => { a.beginPath(); a.moveTo(cx - tw, 430); a.bezierCurveTo(cx - tw * 1.05, 500, cx - tw * 1.1, 580, cx - tw * 1.05, 660); a.lineTo(cx + tw * 1.05, 660); a.bezierCurveTo(cx + tw * 1.1, 580, cx + tw * 1.05, 500, cx + tw, 430); a.quadraticCurveTo(cx, 400, cx - tw, 430); a.closePath(); };
  const armSleeve = S.top;
  if (S.body === 'dress') {
    const dress = () => { a.beginPath(); a.moveTo(cx - 110, 430); a.quadraticCurveTo(cx, 405, cx + 110, 430); a.bezierCurveTo(cx + 120, 520, cx + 175, 640, cx + 190, 735); a.quadraticCurveTo(cx, 765, cx - 190, 735); a.bezierCurveTo(cx - 175, 640, cx - 120, 520, cx - 110, 430); a.closePath(); };
    crescent(a, dress, S.topS, 24, 0, S.top); dress(); sh(a, null, LW);
    const ap = () => { a.beginPath(); a.moveTo(cx - 80, 520); a.lineTo(cx + 80, 520); a.bezierCurveTo(cx + 100, 600, cx + 130, 670, cx + 140, 745); a.quadraticCurveTo(cx, 768, cx - 140, 745); a.bezierCurveTo(cx - 130, 670, cx - 100, 600, cx - 80, 520); a.closePath(); };
    crescent(a, ap, S.apronS, 20, 0, S.apron); ap(); sh(a, null, LW2 + 1);
    rr(a, cx - 46, 620, 92, 64, 14); sh(a, S.apronS, LW2);
    a.beginPath(); a.moveTo(cx - 80, 520); a.lineTo(cx - 70, 448); a.moveTo(cx + 80, 520); a.lineTo(cx + 70, 448); a.lineWidth = 10; a.strokeStyle = S.apron; a.stroke();
  } else if (S.body === 'kebaya') {
    const skirt = () => { a.beginPath(); a.moveTo(cx - 118, 610); a.lineTo(cx + 118, 610); a.bezierCurveTo(cx + 140, 720, cx + 150, 800, cx + 156, 880); a.quadraticCurveTo(cx, 902, cx - 156, 880); a.bezierCurveTo(cx - 150, 800, cx - 140, 720, cx - 118, 610); a.closePath(); };
    crescent(a, skirt, S.bottomS, 24, 0, S.bottom); skirt(); sh(a, null, LW);
    a.save(); skirt(); a.clip(); a.strokeStyle = '#d9b36a'; a.lineWidth = 5;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const px = cx - 130 + i * 52 + (j % 2) * 26, py = 650 + j * 50; a.beginPath(); a.arc(px, py, 14, 0, TAU); a.stroke(); a.beginPath(); a.moveTo(px - 8, py + 18); a.lineTo(px + 8, py + 18); a.stroke(); }
    a.restore();
    const top = () => { a.beginPath(); a.moveTo(cx - 118, 430); a.quadraticCurveTo(cx, 405, cx + 118, 430); a.bezierCurveTo(cx + 128, 520, cx + 124, 580, cx + 122, 640); a.quadraticCurveTo(cx, 660, cx - 122, 640); a.bezierCurveTo(cx - 124, 580, cx - 128, 520, cx - 118, 430); a.closePath(); };
    crescent(a, top, S.topS, 22, 0, S.top); top(); sh(a, null, LW);
    a.beginPath(); a.moveTo(cx, 420); a.lineTo(cx, 650); a.lineWidth = 6; a.strokeStyle = '#f4e3b0'; a.stroke();
    for (let i = 0; i < 4; i++) { a.beginPath(); a.arc(cx, 470 + i * 46, 7, 0, TAU); sh(a, '#f4e3b0', 3); }
  } else if (S.body === 'tunic') {
    const sk = () => { a.beginPath(); a.moveTo(cx - 100, 600); a.lineTo(cx + 100, 600); a.lineTo(cx + 108, 880); a.lineTo(cx - 108, 880); a.closePath(); };
    crescent(a, sk, S.bottomS, 22, 0, S.bottom); sk(); sh(a, null, LW2 + 2);
    const tu = () => { a.beginPath(); a.moveTo(cx - 118, 430); a.quadraticCurveTo(cx, 405, cx + 118, 430); a.bezierCurveTo(cx + 130, 540, cx + 150, 650, cx + 160, 745); a.quadraticCurveTo(cx, 768, cx - 160, 745); a.bezierCurveTo(cx - 150, 650, cx - 130, 540, cx - 118, 430); a.closePath(); };
    crescent(a, tu, S.topS, 24, 0, S.top); tu(); sh(a, null, LW);
    a.beginPath(); a.moveTo(cx - 150, 718); a.quadraticCurveTo(cx, 746, cx + 150, 718); a.lineWidth = 8; a.strokeStyle = '#ffe9a8'; a.stroke();
  } else if (S.body === 'sarong') {
    shirtP(); sh(a, S.top, LW);
    const sg = () => { a.beginPath(); a.moveTo(cx - 128, 620); a.lineTo(cx + 128, 620); a.bezierCurveTo(cx + 140, 700, cx + 150, 760, cx + 158, 800); a.quadraticCurveTo(cx, 820, cx - 158, 800); a.bezierCurveTo(cx - 150, 760, cx - 140, 700, cx - 128, 620); a.closePath(); };
    crescent(a, sg, S.bottomS, 22, 0, S.bottom); sg(); sh(a, null, LW);
    a.save(); sg(); a.clip(); a.strokeStyle = S.bottom2; a.lineWidth = 7; a.globalAlpha = .75;
    for (let i = -4; i < 9; i++) { a.beginPath(); a.moveTo(cx - 170 + i * 38, 610); a.lineTo(cx - 170 + i * 38, 830); a.stroke(); }
    for (let j = 0; j < 6; j++) { a.beginPath(); a.moveTo(cx - 170, 640 + j * 38); a.lineTo(cx + 170, 640 + j * 38); a.stroke(); }
    a.restore();
    const sht = () => { a.beginPath(); a.moveTo(cx - tw, 430); a.quadraticCurveTo(cx, 405, cx + tw, 430); a.bezierCurveTo(cx + tw * 1.08, 520, cx + tw * 1.1, 580, cx + tw * 1.05, 650); a.quadraticCurveTo(cx, 668, cx - tw * 1.05, 650); a.bezierCurveTo(cx - tw * 1.1, 580, cx - tw * 1.08, 520, cx - tw, 430); a.closePath(); };
    crescent(a, sht, S.topS, 22, 0, S.top); sht(); sh(a, null, LW);
    a.beginPath(); a.moveTo(cx, 420); a.lineTo(cx, 650); a.lineWidth = 5; a.strokeStyle = S.topS; a.stroke();
  } else {   // 'shirt' + trousers
    // Only the hip block is drawn here. The trouser legs are the legs themselves (drawn above with the trouser color), so the pants swing with the legs.
    const tr = () => { rr(a, cx - 112 * fat, 600, 224 * fat, 118, 44); };
    crescent(a, tr, S.bottomS, 20, 0, S.bottom); tr(); sh(a, null, LW2 + 2);
    const sht = () => { a.beginPath(); a.moveTo(cx - tw, 430); a.quadraticCurveTo(cx, 405, cx + tw, 430); a.bezierCurveTo(cx + tw * 1.1, 520, cx + tw * 1.16, 590, cx + tw * 1.1, 660); a.quadraticCurveTo(cx, 688, cx - tw * 1.1, 660); a.bezierCurveTo(cx - tw * 1.16, 590, cx - tw * 1.1, 520, cx - tw, 430); a.closePath(); };
    crescent(a, sht, S.topS, 24, 0, S.top); sht(); sh(a, null, LW);
    a.save(); sht(); a.clip();
    if (S.stripe) { a.strokeStyle = S.stripe; a.lineWidth = 16; for (let j = 0; j < 9; j++) { a.beginPath(); a.moveTo(cx - 250, 450 + j * 32); a.lineTo(cx + 250, 450 + j * 32); a.stroke(); } }
    if (S.check) { a.strokeStyle = S.check; a.lineWidth = 9; a.globalAlpha = .6; for (let j = -6; j < 8; j++) { a.beginPath(); a.moveTo(cx - 250 + j * 44, 420); a.lineTo(cx - 250 + j * 44, 700); a.stroke(); } for (let j = 0; j < 8; j++) { a.beginPath(); a.moveTo(cx - 250, 440 + j * 36); a.lineTo(cx + 250, 440 + j * 36); a.stroke(); } a.globalAlpha = 1; }
    a.restore(); sh(a, null, 0);
    if (S.apron) { const ap = () => { a.beginPath(); a.moveTo(cx - 95 * fat, 520); a.lineTo(cx + 95 * fat, 520); a.lineTo(cx + 118 * fat, 700); a.lineTo(cx - 118 * fat, 700); a.closePath(); }; crescent(a, ap, S.apronS, 20, 0, S.apron); ap(); sh(a, null, LW2 + 1); }
    a.beginPath(); a.moveTo(cx, 424); a.lineTo(cx, 660); a.lineWidth = 4; a.strokeStyle = S.topS; a.stroke();
  }
  if (S.sash) {   // selendang diagonally over the shoulder
    const sd = () => { a.beginPath(); a.moveTo(cx - 108, 430); a.lineTo(cx - 48, 428); a.lineTo(cx + 130, 640); a.lineTo(cx + 70, 660); a.closePath(); };
    crescent(a, sd, S.sashS, 16, 0, S.sash); sd(); sh(a, null, LW2 + 1);
  }
  // neck
  rr(a, cx - 34, 392, 68, 60, 20); sh(a, S.skinS, LW2);
  // ----- arms (drawn after torso; the one pointing/waving is on top of everything else except the head)
  const sleeveCol = S.body === 'kebaya' ? S.top : S.top;
  const full = S.body !== 'dress';
  if (S.vest && S.body === 'shirt') {   // fishing vest with pockets
    for (const sd of [-1, 1]) {
      const vp = () => { a.beginPath(); a.moveTo(cx + sd * (tw - 4), 434); a.bezierCurveTo(cx + sd * (tw + 14), 520, cx + sd * (tw + 18), 590, cx + sd * (tw + 12), 664); a.lineTo(cx + sd * 14, 664); a.lineTo(cx + sd * 14, 446); a.quadraticCurveTo(cx + sd * 50, 470, cx + sd * (tw - 4), 434); a.closePath(); };
      crescent(a, vp, S.vestS, 18, 0, S.vest); vp(); sh(a, null, LW2 + 1);
      rr(a, cx + sd * 58 - 34, 560, 68, 62, 10); sh(a, S.vestS, LW2); a.beginPath(); a.moveTo(cx + sd * 58 - 34, 580); a.lineTo(cx + sd * 58 + 34, 580); a.lineWidth = 4; a.strokeStyle = S.vest; a.stroke();
    }
    a.beginPath(); a.moveTo(cx, 446); a.lineTo(cx, 664); a.lineWidth = 6; a.strokeStyle = '#3a3a3a'; a.stroke();
  }
  const armK = S.baby ? .7 : S.kid ? .92 : 1, armArgs = [[1, cx - tw + 12, armL, foreL, holdL], [-1, cx + tw - 12, armR, foreR, hold]];
  const drawArms = () => { for (const [sd, ax, ag, fr, hd] of armArgs) arm(a, ax, 458, sd, ag, fr, sleeveCol, S.topS, S.skin, { sleeveFull: false, arm: armK, hold: hd, skinS: S.skinS }); };
  drawArms();
  // ----- head
  const rx = S.baby ? 205 : S.kid ? 158 : 150, ry = S.baby ? 188 : S.kid ? 146 : 140;
  const head = () => { a.beginPath(); a.ellipse(cx, hy, rx, ry, 0, 0, TAU); };
  // ears
  for (const sd of [-1, 1]) { a.beginPath(); a.ellipse(cx + sd * (rx - 4), hy + 14, 24, 32, 0, 0, TAU); sh(a, S.skin, LW2 + 1); }
  crescent(a, head, S.skinS, 30, 24, S.skin); head(); sh(a, null, LW + 1);
  // ----- hair front / hats
  const hair = (col, colS, fn) => { crescent(a, fn, colS, 20, 14, col); fn(); sh(a, null, LW); };
  if (S.hat === 'braids') {
    hair(S.hair, S.hairS, () => { a.beginPath(); a.moveTo(cx - rx - 6, hy + 20); a.bezierCurveTo(cx - rx - 20, hy - 140, cx - 60, hy - 185, cx, hy - 182); a.bezierCurveTo(cx + 70, hy - 185, cx + rx + 20, hy - 140, cx + rx + 6, hy + 20); a.bezierCurveTo(cx + rx - 10, hy - 60, cx + 70, hy - 100, cx + 20, hy - 70); a.bezierCurveTo(cx - 40, hy - 100, cx - rx + 10, hy - 60, cx - rx - 6, hy + 20); a.closePath(); });
  } else if (S.hat === 'bun' || S.hat === 'ponytail') {
    hair(S.hair, S.hairS, () => { a.beginPath(); a.moveTo(cx - rx - 4, hy + 10); a.bezierCurveTo(cx - rx - 12, hy - 130, cx - 60, hy - 168, cx, hy - 166); a.bezierCurveTo(cx + 70, hy - 168, cx + rx + 12, hy - 130, cx + rx + 4, hy + 10); a.bezierCurveTo(cx + rx - 14, hy - 70, cx + 70, hy - 96, cx, hy - 96); a.bezierCurveTo(cx - 70, hy - 96, cx - rx + 14, hy - 70, cx - rx - 4, hy + 10); a.closePath(); });
  } else if (S.hat === 'peci') {
    hair(S.hair, S.hairS, () => { a.beginPath(); a.moveTo(cx - rx + 4, hy - 20); a.bezierCurveTo(cx - rx, hy - 100, cx - 70, hy - 130, cx, hy - 128); a.bezierCurveTo(cx + 70, hy - 130, cx + rx, hy - 100, cx + rx - 4, hy - 20); a.bezierCurveTo(cx + 80, hy - 70, cx - 80, hy - 70, cx - rx + 4, hy - 20); a.closePath(); });
    const pc = () => { a.beginPath(); a.moveTo(cx - 118, hy - 100); a.lineTo(cx - 106, hy - 196); a.quadraticCurveTo(cx, hy - 216, cx + 106, hy - 196); a.lineTo(cx + 118, hy - 100); a.quadraticCurveTo(cx, hy - 128, cx - 118, hy - 100); a.closePath(); };
    crescent(a, pc, '#111', 18, 10, '#2b2b2b'); pc(); sh(a, null, LW);
    a.beginPath(); a.moveTo(cx - 116, hy - 108); a.quadraticCurveTo(cx, hy - 136, cx + 116, hy - 108); a.lineWidth = 8; a.strokeStyle = '#c9a24a'; a.stroke();
  } else if (S.hat === 'jilbab') {
    const band = () => { a.beginPath(); a.moveTo(cx - rx + 12, hy - 36); a.bezierCurveTo(cx - 90, hy - 128, cx + 90, hy - 128, cx + rx - 12, hy - 36); a.bezierCurveTo(cx + 96, hy - 84, cx - 96, hy - 84, cx - rx + 12, hy - 36); a.closePath(); };
    crescent(a, band, S.hairS, 18, 8, S.hair); band(); sh(a, null, LW);
    a.beginPath(); a.arc(cx + 120, hy + 120, 26, 0, TAU); sh(a, '#ffe08a', LW2);
  } else if (S.hat === 'crop') {
    hair(S.hair, S.hairS, () => { a.beginPath(); a.moveTo(cx - rx + 6, hy - 10); a.bezierCurveTo(cx - rx, hy - 90, cx - 60, hy - 110, cx, hy - 108); a.bezierCurveTo(cx + 60, hy - 110, cx + rx, hy - 90, cx + rx - 6, hy - 10); a.bezierCurveTo(cx + 70, hy - 60, cx - 70, hy - 60, cx - rx + 6, hy - 10); a.closePath(); });
    if (S.tuft) { a.beginPath(); a.ellipse(cx + 14, hy - 124, 24, 34, .35, 0, TAU); sh(a, S.hair, LW2 + 1); }
  } else if (S.hat === 'curly') {
    hair(S.hair, S.hairS, () => { a.beginPath(); a.moveTo(cx - rx + 6, hy - 10); a.bezierCurveTo(cx - rx, hy - 90, cx - 60, hy - 100, cx, hy - 98); a.bezierCurveTo(cx + 60, hy - 100, cx + rx, hy - 90, cx + rx - 6, hy - 10); a.bezierCurveTo(cx + 70, hy - 60, cx - 70, hy - 60, cx - rx + 6, hy - 10); a.closePath(); });
    const curls = [[-rx + 4, -40, 30], [-rx + 20, -84, 32], [-70, -118, 34], [-24, -134, 34], [24, -134, 34], [70, -118, 34], [rx - 20, -84, 32], [rx - 4, -40, 30]];
    for (const [dx, dy, r] of curls) { a.beginPath(); a.arc(cx + dx, hy + dy, r, 0, TAU); sh(a, S.hair, LW2); }
    a.strokeStyle = S.hairS; a.lineWidth = 5; a.lineCap = 'round';
    for (const [dx, dy, r] of curls) { a.beginPath(); a.arc(cx + dx, hy + dy, r * .5, .3, 4.2); a.stroke(); }
  } else if (S.hat === 'cool') {
    hair(S.hair, S.hairS, () => { a.beginPath(); a.moveTo(cx - rx + 4, hy - 10); a.bezierCurveTo(cx - rx - 4, hy - 90, cx - 60, hy - 110, cx, hy - 108); a.bezierCurveTo(cx + 60, hy - 110, cx + rx + 4, hy - 90, cx + rx - 4, hy - 10); a.bezierCurveTo(cx + 70, hy - 66, cx - 70, hy - 60, cx - rx + 4, hy - 10); a.closePath(); });
    const quiff = () => { a.beginPath(); a.moveTo(cx - 110, hy - 70); a.bezierCurveTo(cx - 120, hy - 150, cx - 40, hy - 200, cx + 60, hy - 190); a.bezierCurveTo(cx + 140, hy - 182, cx + 150, hy - 120, cx + 118, hy - 78); a.bezierCurveTo(cx + 70, hy - 112, cx - 40, hy - 104, cx - 110, hy - 70); a.closePath(); };
    crescent(a, quiff, S.hairS, 16, 8, S.hair); quiff(); sh(a, null, LW2);
    a.strokeStyle = S.hairS; a.lineWidth = 5; a.lineCap = 'round';
    for (let i = 0; i < 3; i++) { a.beginPath(); a.moveTo(cx - 70 + i * 40, hy - 100); a.quadraticCurveTo(cx - 40 + i * 44, hy - 160, cx + 10 + i * 40, hy - 170); a.stroke(); }
    a.beginPath(); a.moveTo(cx + 40, hy - 196); a.lineTo(cx + 78, hy - 238); a.lineTo(cx + 96, hy - 186); a.closePath(); sh(a, S.hair, LW2);
    a.beginPath(); a.moveTo(cx - 10, hy - 194); a.lineTo(cx + 12, hy - 236); a.lineTo(cx + 48, hy - 192); a.closePath(); sh(a, S.hair, LW2);
  } else if (S.hat === 'bucket') {
    hair(S.hair, S.hairS, () => { a.beginPath(); a.moveTo(cx - rx + 6, hy - 10); a.bezierCurveTo(cx - rx, hy - 90, cx - 60, hy - 110, cx, hy - 108); a.bezierCurveTo(cx + 60, hy - 110, cx + rx, hy - 90, cx + rx - 6, hy - 10); a.bezierCurveTo(cx + 70, hy - 60, cx - 70, hy - 60, cx - rx + 6, hy - 10); a.closePath(); });
    const crown = () => { a.beginPath(); a.moveTo(cx - 126, hy - 86); a.bezierCurveTo(cx - 132, hy - 200, cx + 132, hy - 200, cx + 126, hy - 86); a.closePath(); };
    const brim = () => { a.beginPath(); a.ellipse(cx, hy - 84, 214, 40, 0, 0, TAU); };
    crescent(a, brim, S.hatCol, 12, 6, S.hatCol); brim(); sh(a, S.hatCol, LW2 + 1);
    crescent(a, crown, S.hatCol, 18, 10, S.hatCol); crown(); sh(a, S.hatCol, LW2 + 1);
    a.save(); crown(); a.clip(); a.beginPath(); a.moveTo(cx - 140, hy - 112); a.quadraticCurveTo(cx, hy - 96, cx + 140, hy - 112); a.lineWidth = 26; a.strokeStyle = S.hatBand; a.stroke(); a.restore();
    crown(); sh(a, null, LW2);
  } else if (S.hat === 'caping') {
    hair(S.hair, S.hairS, () => { a.beginPath(); a.moveTo(cx - rx + 6, hy - 10); a.bezierCurveTo(cx - rx, hy - 90, cx - 60, hy - 110, cx, hy - 108); a.bezierCurveTo(cx + 60, hy - 110, cx + rx, hy - 90, cx + rx - 6, hy - 10); a.bezierCurveTo(cx + 70, hy - 60, cx - 70, hy - 60, cx - rx + 6, hy - 10); a.closePath(); });
    const cone = () => { a.beginPath(); a.moveTo(cx - 255, hy - 82); a.quadraticCurveTo(cx - 100, hy - 70, cx, hy - 250); a.quadraticCurveTo(cx + 100, hy - 70, cx + 255, hy - 82); a.quadraticCurveTo(cx, hy - 28, cx - 255, hy - 82); a.closePath(); };
    crescent(a, cone, '#c79b3c', 20, 14, '#e2bb5c'); cone(); sh(a, null, LW);
    a.save(); cone(); a.clip(); a.strokeStyle = '#b3862d'; a.lineWidth = 4; for (let i = 0; i < 12; i++) { a.beginPath(); a.moveTo(cx, hy - 250); a.quadraticCurveTo(cx - 140 + i * 25, hy - 110, cx - 250 + i * 46, hy - 70); a.stroke(); } a.restore();
  } else if (S.hat === 'bald') {
    for (const sd of [-1, 1]) { a.beginPath(); a.ellipse(cx + sd * 116, hy - 24, 28, 20, sd * .4, 0, TAU); sh(a, S.hair, LW2); }
  }
  // ----- face
  const [lx, ly] = look, ex = 66, ey = hy + 10;
  const eye = (px, sd) => {
    const bl = Math.max(blink, eyes === 'closed' ? 1 : 0);
    a.lineCap = 'round'; a.strokeStyle = INK;
    if (eyes === 'happy') { a.beginPath(); a.moveTo(px - 26, ey + 8); a.quadraticCurveTo(px, ey - 38, px + 26, ey + 8); a.lineWidth = 11; a.stroke(); return; }
    if (bl > .8) { a.beginPath(); a.moveTo(px - 24, ey + 2); a.quadraticCurveTo(px, ey + 16, px + 24, ey + 2); a.lineWidth = 10; a.stroke(); return; }
    const w = eyes === 'wide' ? 1.25 : 1;
    a.beginPath(); a.ellipse(px, ey, 22 * w, (30 * w) * (1 - bl * .85), 0, 0, TAU); sh(a, '#fffdf5', 5);
    a.beginPath(); a.ellipse(px + lx * 9, ey + ly * 9 + 2, 13 * w, 19 * w * (1 - bl * .85), 0, 0, TAU); a.fillStyle = '#2a1812'; a.fill();
    a.beginPath(); a.arc(px + lx * 9 - 4, ey + ly * 9 - 6, 5, 0, TAU); a.fillStyle = '#fff'; a.fill();
  };
  a.beginPath(); a.ellipse(cx - 100, hy + 66, 36, 21, 0, 0, TAU); a.ellipse(cx + 100, hy + 66, 36, 21, 0, 0, TAU); a.fillStyle = 'rgba(235,100,90,.38)'; a.fill();
  eye(cx - ex, -1); eye(cx + ex, 1);
  // brows
  a.lineWidth = 9; a.strokeStyle = S.old ? '#9a948a' : '#2a1812'; a.lineCap = 'round';
  const bro = (px, sd) => {
    let y0 = ey - 52, y1 = ey - 52, dy = 0;
    if (brow === 'worried') { a.beginPath(); a.moveTo(px - sd * 26, ey - 70); a.lineTo(px + sd * 24, ey - 48); a.stroke(); return; }
    if (brow === 'angry') { a.beginPath(); a.moveTo(px - sd * 24, ey - 44); a.lineTo(px + sd * 24, ey - 66); a.stroke(); return; }
    if (brow === 'up') dy = -14;
    a.beginPath(); a.moveTo(px - 24, ey - 54 + dy); a.quadraticCurveTo(px, ey - 66 + dy, px + 24, ey - 54 + dy); a.stroke();
  };
  bro(cx - ex, -1); bro(cx + ex, 1);
  if (S.glasses) { a.lineWidth = 6; a.strokeStyle = '#6a4a3a'; for (const sd of [-1, 1]) { a.beginPath(); a.arc(cx + sd * ex, ey, 40, 0, TAU); a.stroke(); } a.beginPath(); a.moveTo(cx - 26, ey - 2); a.lineTo(cx + 26, ey - 2); a.stroke(); }
  if (S.old) { a.strokeStyle = 'rgba(90,60,40,.4)'; a.lineWidth = 4; for (const sd of [-1, 1]) { a.beginPath(); a.moveTo(cx + sd * 112, hy + 40); a.quadraticCurveTo(cx + sd * 100, hy + 52, cx + sd * 108, hy + 66); a.stroke(); } }
  // nose
  if (!S.kid) { a.beginPath(); a.moveTo(cx - 6, hy + 44); a.quadraticCurveTo(cx + 14, hy + 56, cx, hy + 62); a.lineWidth = 5; a.strokeStyle = S.skinS; a.stroke(); }
  if (S.mustache) { a.beginPath(); a.moveTo(cx - 62, hy + 86); a.quadraticCurveTo(cx - 30, hy + 62, cx, hy + 80); a.quadraticCurveTo(cx + 30, hy + 62, cx + 62, hy + 86); a.quadraticCurveTo(cx + 30, hy + 94, cx, hy + 88); a.quadraticCurveTo(cx - 30, hy + 94, cx - 62, hy + 86); a.closePath(); sh(a, S.hair, LW2); }
  // mouth
  const mx = cx, my = hy + (S.mustache ? 112 : 96);
  a.lineCap = 'round'; a.strokeStyle = INK; a.lineWidth = 8;
  if (mouth === 'smile') { a.beginPath(); a.moveTo(mx - 30, my - 6); a.quadraticCurveTo(mx, my + 26, mx + 30, my - 6); a.stroke(); }
  else if (mouth === 'open' || mouth === 'grin') { const h = mouth === 'grin' ? 42 : 56; a.beginPath(); a.moveTo(mx - 38, my - 8); a.quadraticCurveTo(mx, my + h * 1.5, mx + 38, my - 8); a.closePath(); sh(a, '#8a2a2a', 7); a.save(); a.clip(); a.beginPath(); a.ellipse(mx, my + h * .8, 24, 16, 0, 0, TAU); a.fillStyle = '#ef6f6f'; a.fill(); a.restore(); }
  else if (mouth === 'o') { a.beginPath(); a.ellipse(mx, my + 4, 18, 24, 0, 0, TAU); sh(a, '#8a2a2a', 7); }
  else if (mouth === 'speak') { a.beginPath(); a.ellipse(mx, my + 2, 20, 12 + 8 * (.5 + .5 * Math.sin(walk * 0 + (p.talk || 0))), 0, 0, TAU); sh(a, '#8a2a2a', 6); }
  else if (mouth === 'worried') { a.beginPath(); a.moveTo(mx - 26, my + 12); a.quadraticCurveTo(mx, my - 16, mx + 26, my + 12); a.stroke(); }   // clean frown arc (the old wavy line read as stubble when blurred)
  else if (mouth === 'sad') { a.beginPath(); a.moveTo(mx - 28, my + 12); a.quadraticCurveTo(mx, my - 14, mx + 28, my + 12); a.stroke(); }
  else if (mouth === 'flat') { a.beginPath(); a.moveTo(mx - 28, my + 2); a.lineTo(mx + 28, my - 2); a.stroke(); }
  if (tear > 0) for (const sd of [-1, 1]) { const tx = cx + sd * (ex + 6), ty = ey + 46 + tear * 30; a.beginPath(); a.moveTo(tx, ty - 24); a.quadraticCurveTo(tx + 20, ty + 10, tx, ty + 14); a.quadraticCurveTo(tx - 20, ty + 10, tx, ty - 24); sh(a, '#9fd8ff', 4); }
  // a hand raised to the face or hair is drawn once more on top of the head (the head is drawn after the arms and would hide it)
  for (const [sd, ax, ag, fr] of armArgs) { const [hx2, hy2] = handFK(ax, 458, sd, ag, fr, armK); if (hy2 < 480 && Math.abs(hx2 - cx) < rx + 90) { a.save(); a.beginPath(); a.rect(cx - rx - 100, hy - ry - 160, 2 * rx + 200, 2 * ry + 270); a.clip(); drawArms(); a.restore(); break; } }
  // sweat drop, puff
  if (sweat > 0) { const sy = hy - 40 + sweat * 80; a.beginPath(); a.moveTo(cx + 150, sy - 34); a.quadraticCurveTo(cx + 182, sy + 6, cx + 150, sy + 12); a.quadraticCurveTo(cx + 118, sy + 6, cx + 150, sy - 34); sh(a, '#bfe8ff', 5); }
  a.restore();
  if (fx) drawFx(a, fx, 310, 300, fxT, fxSide, S.kid ? 158 : 150);
  // lie = 0..1: the whole paper figure tips over about its middle and lies on the ground (lieDir +1 = head to the right, -1 = head to the left)
  const done = (img) => {
    if (!(lie > 0)) { x.drawImage(img, 0, 0, PW, PH); return; }
    const th = lieDir * (Math.PI / 2) * lie, sc = 1 - .27 * lie, py = 900 - 250 * lie, dy = 900 - 100 * lie;
    x.save(); x.translate(PADX + 310, PADT + dy); x.rotate(th); x.scale(sc, sc); x.translate(-(PADX + 310), -(PADT + py)); x.drawImage(img, 0, 0, PW, PH); x.restore();
  };
  done(finishCut(W, 16, { grainA: .7 }));
}

export function handPos(spec, p = {}, side = 'R') {   // hand center in canvas pixels of the padded canvas (PW x PH), after lean / shake / hop / squash
  const fat = spec.fat ?? 1, tw = 128 * fat, k = spec.baby ? .7 : spec.kid ? .92 : 1, R = side === 'R';
  const [hx, hy] = R ? handFK(310 + tw - 12, 458, -1, p.armR ?? .12, p.foreR ?? .15, k) : handFK(310 - tw + 12, 458, 1, p.armL ?? .12, p.foreL ?? .15, k);
  const sq = p.squash ?? 1, c = Math.cos(p.lean ?? 0), sn_ = Math.sin(p.lean ?? 0);
  let dx = hx - 310, dy = hy - 900;
  [dx, dy] = [dx * c - dy * sn_, dx * sn_ + dy * c];
  dx /= Math.sqrt(sq); dy *= sq;
  return [PADX + 310 + (p.shake ?? 0) + dx, PADT + 900 - (p.hop ?? 0) + dy];
}

// ---------------------------------------------------------------- PROPS (all take a palette object P)
export function warungWall(P, o = {}) {
  return cutHR(.125, .09, (x, W, H) => {
    // woven bamboo wall
    const wall = () => { x.beginPath(); x.moveTo(6, H); x.lineTo(2, 8); x.lineTo(W - 2, 4); x.lineTo(W - 6, H); x.closePath(); };
    crescent(x, wall, P.wallS, 0, 30, P.wall); wall(); sh(x, null, LW);
    x.save(); wall(); x.clip(); x.strokeStyle = P.wallS; x.lineWidth = 3.5;
    for (let j = -2; j < 28; j++) { x.beginPath(); x.moveTo(0, j * 22); x.lineTo(W, j * 22 + 44); x.stroke(); x.beginPath(); x.moveTo(0, j * 22 + 44); x.lineTo(W, j * 22); x.stroke(); }
    x.restore();
    // shelves with jars (skipped for plain back walls)
    const R = mulberry(5);
    if (!o.plain) for (let s = 0; s < 2; s++) {
      const sy = H * (.34 + s * .3);
      rr(x, W * .08, sy, W * .64, 12, 4); sh(x, P.wood, LW2);
      for (let i = 0; i < 6; i++) {
        const jx = W * (.11 + i * .1) + R() * 6, jw = W * .075, jh = H * (.13 + R() * .04);
        rr(x, jx, sy - jh, jw, jh, 10); sh(x, P.jars[(i + s * 2) % P.jars.length], LW2);
        rr(x, jx + jw * .12, sy - jh - 12, jw * .76, 14, 5); sh(x, '#f2ead8', LW2 - 1);
        x.beginPath(); x.ellipse(jx + jw * .35, sy - jh * .55, 5, jh * .25, .2, 0, TAU); x.fillStyle = 'rgba(255,255,255,.4)'; x.fill();
      }
    }
    // hanging bananas
    if (!o.plain) { x.beginPath(); x.moveTo(W * .82, 6); x.lineTo(W * .82, H * .2); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
    for (let i = 0; i < 5; i++) { x.save(); x.translate(W * .82, H * .2); x.rotate(-.5 + i * .25); x.beginPath(); x.ellipse(0, 44, 12, 48, 0, 0, TAU); sh(x, '#ffd23f', LW2); x.restore(); } }
  }, { ay: 1, ...o });
}
export function awning(P) {
  return cutHR(.145, .034, (x, W, H) => {
    const n = 9, top = () => { x.beginPath(); x.moveTo(0, 6); x.lineTo(W, 6); x.lineTo(W * 1.01, H - 14); x.lineTo(-W * .01, H - 14); x.closePath(); };
    top(); x.fillStyle = P.awn1; x.fill();
    x.save(); top(); x.clip();
    for (let i = 0; i < n; i += 2) { x.fillStyle = P.awn2; x.fillRect(i * W / n, 0, W / n, H); }
    x.restore(); top(); sh(x, null, LW);
    for (let i = 0; i < n; i++) { x.beginPath(); x.arc((i + .5) * W / n, H - 14, W / n / 2, 0, Math.PI); sh(x, i % 2 ? P.awn2 : P.awn1, LW2 + 1); }
  }, { ay: 0 });
}
export function counter(P) {
  return cutHR(.118, .034, (x, W, H) => {
    const b = () => { x.beginPath(); x.moveTo(4, H); x.lineTo(2, 12); x.lineTo(W - 2, 8); x.lineTo(W - 4, H); x.closePath(); };
    crescent(x, b, P.woodS, 0, 22, P.wood); b(); sh(x, null, LW);
    x.save(); b(); x.clip(); x.strokeStyle = P.woodS; x.lineWidth = 3;
    for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(W * i / 6, 0); x.lineTo(W * i / 6, H); x.stroke(); }
    x.restore();
    rr(x, -6, 0, W + 12, 24, 8); sh(x, P.woodTop, LW);
    for (let i = 0; i < 3; i++) { const cx = W * (.2 + i * .3); rr(x, cx - 42, H * .42, 84, H * .38, 8); x.strokeStyle = P.woodS; x.lineWidth = 3; x.stroke(); }   // plain panels (the name is on the sign above)
  }, { ay: 1 });
}
export function counterTop(P) {   // the few things on the counter besides the cash box
  return cutHR(.042, .016, (x, W, H) => {
    for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(W * (.2 + i * .28), H - 40, 38, 30, 0, 0, TAU); sh(x, ['#7cc86a', '#f5a53d', '#e45c5c'][i], LW2); }
  }, { ay: 1 });
}
export function cashBox(P) {
  return cutHR(.026, .018, (x, W, H) => {
    const b = () => rr(x, 4, H * .22, W - 8, H * .78, 12);
    b(); crescent(x, b, '#8a8f9a', 0, 18, '#b6bcc8'); b(); sh(x, null, LW);
    rr(x, 4, 4, W - 8, H * .34, 14); sh(x, '#c9cfda', LW);
    rr(x, W / 2 - 16, H * .36, 32, 30, 6); sh(x, '#e2b040', LW2);
    x.beginPath(); x.arc(W / 2, H * .36 + 14, 5, 0, TAU); x.fillStyle = INK; x.fill();
    x.beginPath(); x.moveTo(W * .12, H * .3); x.lineTo(W * .88, H * .3); x.lineWidth = 4; x.strokeStyle = '#8a8f9a'; x.stroke();
  }, { ay: 1 });
}
export function ghostRect(P) {   // dashed outline of the missing box, drawn on a see-through card
  return cutHR(.026, .018, (x, W, H) => {
    x.setLineDash([22, 14]); x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = P.dustLine; x.beginPath(); x.roundRect(8, H * .22, W - 16, H * .78 - 4, 14); x.stroke();
    x.setLineDash([]); x.font = '700 70px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = P.dustLine; x.fillText('?', W / 2, H * .62);
  }, { ay: 1, raw: true });
}
export function doorFrame(P) {
  return cutHR(.05, .076, (x, W, H) => {
    const fr = () => { x.beginPath(); x.moveTo(0, H); x.lineTo(0, 6); x.quadraticCurveTo(W / 2, -10, W, 6); x.lineTo(W, H); x.closePath(); };
    fr(); sh(x, P.wood, LW);
    const inner = () => { x.beginPath(); x.moveTo(30, H); x.lineTo(30, 40); x.quadraticCurveTo(W / 2, 22, W - 30, 40); x.lineTo(W - 30, H); x.closePath(); };
    inner(); x.fillStyle = '#3a2a24'; x.fill(); sh(x, null, LW2);
    x.save(); inner(); x.clip(); x.fillStyle = 'rgba(255,214,120,.35)'; x.fillRect(30, 60, W - 60, 140); x.restore();
  }, { ay: 1 });
}
export function hangSign(P, text = 'WARUNG IBU ANTI') {
  return cutHR(.09, .028, (x, W, H) => {
    const b = () => { x.beginPath(); x.roundRect(4, 14, W - 8, H - 18, 14); };
    b(); crescent(x, b, P.woodS, 0, 14, P.wood); b(); sh(x, null, LW);
    x.font = '700 70px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff3d0';
    let fs = 70; while (x.measureText(text).width > W * .86 && fs > 20) { fs -= 4; x.font = `700 ${fs}px Fredoka`; }
    x.strokeStyle = '#5a3417'; x.lineWidth = 8; x.lineJoin = 'round'; x.strokeText(text, W / 2, H / 2 + 6); x.fillText(text, W / 2, H / 2 + 6);
    for (const px of [W * .14, W * .86]) { x.beginPath(); x.arc(px, 24, 6, 0, TAU); x.fillStyle = INK; x.fill(); }
  }, { ay: 1 });
}
export function nameTag(text, col = '#fff3d0', ink = '#5a3417') {
  return cutHR(.034, .015, (x, W, H) => {
    const b = () => { x.beginPath(); x.roundRect(4, 14, W - 8, H - 18, 12); };
    b(); sh(x, col, LW); x.font = '700 64px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ink; x.fillText(text, W / 2, H / 2 + 8);
    for (const px of [W * .2, W * .8]) { x.beginPath(); x.arc(px, 22, 5, 0, TAU); x.fillStyle = INK; x.fill(); }
  }, { ay: 0, border: 10 });
}
export function bigSign(letter, col, colS, w = .05) {   // the A / B boards
  return cutHR(w, w * 1.1, (x, W, H) => {
    const b = () => { x.beginPath(); x.roundRect(8, 24, W - 16, H - 28, 26); };
    crescent(x, b, colS, 0, 24, col); b(); sh(x, null, LW);
    b(); x.save(); x.clip(); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 8; x.beginPath(); x.moveTo(30, H * .3); x.lineTo(W - 30, H * .24); x.stroke(); x.restore();
    x.font = `900 ${H * .78}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = INK; x.strokeText(letter, W / 2, H * .58); x.fillStyle = '#fffdf4'; x.fillText(letter, W / 2, H * .58);
    for (const px of [W * .16, W * .84]) { x.beginPath(); x.arc(px, 38, 7, 0, TAU); x.fillStyle = INK; x.fill(); }
  }, { ay: 0 });
}
export function textSign(lines, w, h, col = '#fff3d0', ink = '#5a3417', font = '700') {
  return cutHR(w, h, (x, W, H) => {
    const b = () => { x.beginPath(); x.roundRect(8, 24, W - 16, H - 28, 24); };
    crescent(x, b, '#e6cf9c', 0, 20, col); b(); sh(x, null, LW);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ink;
    const n = lines.length;
    lines.forEach((ln, i) => { let fs = (ln.size || 90); x.font = `${ln.font || font} ${fs}px ${ln.face || 'Fredoka'}`; while (x.measureText(ln.t).width > W * .86 && fs > 16) { fs -= 3; x.font = `${ln.font || font} ${fs}px ${ln.face || 'Fredoka'}`; } x.fillStyle = ln.col || ink; x.fillText(ln.t, W / 2, 24 + (H - 28) * (i + .5) / n + 4); });
    for (const px of [W * .12, W * .88]) { x.beginPath(); x.arc(px, 38, 7, 0, TAU); x.fillStyle = INK; x.fill(); }
  }, { ay: 0 });
}
export function qMark(col = '#ffd23f') {
  return cutHR(.016, .022, (x, W, H) => {
    x.font = `900 ${H * 1.05}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = INK; x.strokeText('?', W / 2, H * .55); x.fillStyle = col; x.fillText('?', W / 2, H * .55);
  }, { ay: 0, border: 10 });
}
export function exclaim(col = '#ff4b3a') {
  return cutHR(.012, .02, (x, W, H) => {
    x.font = `900 ${H * 1.05}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = INK; x.strokeText('!', W / 2, H * .55); x.fillStyle = col; x.fillText('!', W / 2, H * .55);
  }, { ay: 1, border: 10 });
}
export function sunDisk(P, rm = .014, stickm = .09) {
  return cutHR(rm * 2.6, rm * 2.6 + stickm, (x, W, H) => {
    const cx = W / 2, cy = W / 2, r = rm * PPM;
    rr(x, cx - 14, cy, 28, H - cy, 6); sh(x, '#b27a45', LW2 + 1);
    x.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rad = i % 2 ? r * 1.08 : r * 1.28; x.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } x.closePath(); sh(x, '#ffb52e', LW);
    const disk = () => { x.beginPath(); x.arc(cx, cy, r * .9, 0, TAU); };
    crescent(x, disk, '#ffb02a', 26, 26, '#ffd84a'); disk(); sh(x, null, LW);
  }, { ay: 1 });
}
export function paperCloud(P, wm, seed) {
  return cutHR(wm, wm * .55, (x, W, H) => {
    const p = () => { x.beginPath(); x.moveTo(W * .1, H * .9); x.arc(W * .22, H * .66, H * .28, Math.PI * .6, Math.PI * 1.55); x.arc(W * .45, H * .42, H * .38, Math.PI * 1.1, Math.PI * 1.85); x.arc(W * .72, H * .5, H * .32, Math.PI * 1.25, Math.PI * .1); x.arc(W * .82, H * .72, H * .2, Math.PI * 1.6, Math.PI * .5); x.closePath(); };
    crescent(x, p, P.cloudS, 0, -22, P.cloud); p(); sh(x, null, LW);
  }, { ay: 0 });
}
export function palm(P, hm, seed) {   // coconut palm
  return cutHR(hm * .75, hm, (x, W, H) => {
    const R = mulberry(seed);
    x.beginPath(); x.moveTo(W * .48, H); x.quadraticCurveTo(W * .56, H * .55, W * .5, H * .28); x.lineTo(W * .58, H * .28); x.quadraticCurveTo(W * .66, H * .55, W * .62, H); x.closePath(); sh(x, P.trunk, LW);
    for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(W * .54, H * .28); x.lineTo(W * .52, H * .46 - i * 0); x.lineWidth = 0; }
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI + (i + .5) * Math.PI / 7 + (R() - .5) * .15, L = W * (.42 + R() * .12);
      x.save(); x.translate(W * .54, H * .27); x.rotate(a + Math.PI / 2 * 0);
      x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .5, -L * .35 * (a > -Math.PI / 2 ? 1 : 1), L, L * .35); x.quadraticCurveTo(L * .5, -L * .05, 0, 0);
      x.restore();
    }
    // fronds as leaf shapes
    for (let i = 0; i < 7; i++) {
      const ang = -2.9 + i * .47, L = W * (.4 + R() * .1);
      x.save(); x.translate(W * .54, H * .27); x.rotate(ang);
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * .3, -34, L * .7, -30, L, 24); x.bezierCurveTo(L * .7, 4, L * .3, 8, 0, 0); x.closePath(); sh(x, i % 2 ? P.leaf : P.leafS, LW2 + 1);
      x.restore();
    }
    x.beginPath(); x.arc(W * .5, H * .31, 14, 0, TAU); sh(x, '#7a4f2a', LW2); x.beginPath(); x.arc(W * .6, H * .31, 14, 0, TAU); sh(x, '#7a4f2a', LW2);
  }, { ay: 1 });
}
export function hut(P, wm, hm, seed) {   // neighbour hut: thatch roof + bamboo wall
  return cutHR(wm, hm, (x, W, H) => {
    const wall = () => { x.beginPath(); x.moveTo(W * .1, H); x.lineTo(W * .1, H * .45); x.lineTo(W * .9, H * .45); x.lineTo(W * .9, H); x.closePath(); };
    crescent(x, wall, P.wallS, 0, 20, P.wall); wall(); sh(x, null, LW);
    const roof = () => { x.beginPath(); x.moveTo(0, H * .5); x.lineTo(W / 2, 0); x.lineTo(W, H * .5); x.quadraticCurveTo(W / 2, H * .6, 0, H * .5); x.closePath(); };
    crescent(x, roof, P.roofS, 0, 24, P.roof); roof(); sh(x, null, LW);
    rr(x, W * .4, H * .62, W * .2, H * .38, 10); sh(x, P.woodS, LW2 + 1);
    rr(x, W * .66, H * .56, W * .16, H * .16, 8); sh(x, '#ffe9a8', LW2);
  }, { ay: 1 });
}
export function shadowBeast() {   // the unknown animal: a dark blob with a curly tail and two gold eyes
  return cutHR(.03, .022, (x, W, H) => {
    const body = () => { x.beginPath(); x.moveTo(W * .18, H); x.bezierCurveTo(W * .05, H * .7, W * .12, H * .3, W * .4, H * .22); x.bezierCurveTo(W * .62, H * .12, W * .86, H * .35, W * .84, H * .72); x.bezierCurveTo(W * .84, H * .9, W * .74, H, W * .66, H); x.closePath(); };
    body(); sh(x, '#2b2230', LW);
    x.beginPath(); x.moveTo(W * .82, H * .66); x.bezierCurveTo(W * 1.02, H * .56, W * 1.04, H * .22, W * .92, H * .1); x.lineWidth = 22; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); x.lineWidth = 12; x.strokeStyle = '#2b2230'; x.stroke();
    for (const ex of [.36, .56]) { x.beginPath(); x.ellipse(W * ex, H * .48, 17, 22, 0, 0, TAU); sh(x, '#ffd23f', LW2); x.beginPath(); x.ellipse(W * ex + 3, H * .5, 6, 11, 0, 0, TAU); x.fillStyle = INK; x.fill(); }
  }, { ay: 1 });
}
export function magnifier() {
  return cutHR(.022, .03, (x, W, H) => {
    x.beginPath(); x.moveTo(W * .5, H * .5); x.lineTo(W * .88, H * .96); x.lineWidth = 34; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); x.lineWidth = 20; x.strokeStyle = '#8a5a2f'; x.stroke();
    x.beginPath(); x.arc(W * .4, H * .36, W * .34, 0, TAU); sh(x, 'rgba(190,235,255,.75)', LW); x.beginPath(); x.arc(W * .4, H * .36, W * .34, 0, TAU); x.lineWidth = 16; x.strokeStyle = '#e2b040'; x.stroke();
    x.beginPath(); x.arc(W * .3, H * .26, W * .1, 3.3, 4.6); x.lineWidth = 8; x.strokeStyle = 'rgba(255,255,255,.8)'; x.stroke();
  }, { ay: 1 });
}
export function pawBit() {   // generic scuff mark on the ground (no species): three small dust dabs
  return cutHR(.014, .008, (x, W, H) => { for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(W * (.2 + i * .3), H * (.5 + (i % 2) * .15), 14, 9, .3, 0, TAU); x.fillStyle = 'rgba(90,70,50,.55)'; x.fill(); } }, { border: 0, ay: 1, grain: false });
}
export function bell() {
  return cutHR(.02, .022, (x, W, H) => {
    x.beginPath(); x.moveTo(W * .1, H * .86); x.bezierCurveTo(W * .1, H * .5, W * .22, H * .1, W * .5, H * .1); x.bezierCurveTo(W * .78, H * .1, W * .9, H * .5, W * .9, H * .86); x.closePath(); sh(x, '#ffcc33', LW);
    x.beginPath(); x.arc(W * .5, H * .92, 12, 0, TAU); sh(x, '#e2a010', LW2); x.beginPath(); x.arc(W * .5, H * .08, 10, 0, TAU); sh(x, '#e2a010', LW2);
  }, { ay: 1 });
}
export function commentBubble(text, w = .06, h = .036) {
  return cutHR(w, h, (x, W, H) => {
    const b = () => { x.beginPath(); x.roundRect(6, 6, W - 12, H - 40, 40); x.moveTo(W * .26, H - 36); x.lineTo(W * .16, H - 4); x.lineTo(W * .4, H - 36); };
    b(); sh(x, '#ffffff', LW);
    x.font = '700 88px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#d9483b'; x.fillText(text, W / 2, (H - 40) / 2 + 12);
  }, { ay: 1 });
}
export function ribbonMark() {   // bookmark ribbon
  return cutHR(.012, .09, (x, W, H) => { x.beginPath(); x.moveTo(4, 0); x.lineTo(W - 4, 0); x.lineTo(W - 4, H); x.lineTo(W / 2, H - 30); x.lineTo(4, H); x.closePath(); sh(x, '#d9483b', LW2 + 1); }, { ay: 0, border: 8 });
}


// ---------------------------------------------------------------- EXPRESSIONS (face presets; spread into drawPerson's pose: { ...EXPR.panik, armL: .3 })
export const EXPR = {
  netral:    { mouth: 'smile',   eyes: 'open',   brow: 'flat' },
  senang:    { mouth: 'smile',   eyes: 'happy',  brow: 'flat' },
  tertawa:   { mouth: 'grin',    eyes: 'happy',  brow: 'up' },
  semangat:  { mouth: 'grin',    eyes: 'wide',   brow: 'up' },
  lembut:    { mouth: 'smile',   eyes: 'open',   brow: 'up' },
  bangga:    { mouth: 'grin',    eyes: 'open',   brow: 'up' },
  serius:    { mouth: 'flat',    eyes: 'open',   brow: 'flat' },
  berpikir:  { mouth: 'flat',    eyes: 'open',   brow: 'up',      look: [1, -1] },
  penasaran: { mouth: 'smile',   eyes: 'wide',   brow: 'up',      look: [1, -.3] },
  misterius: { mouth: 'smile',   eyes: 'open',   brow: 'angry',   look: [1, 0] },
  kaget:     { mouth: 'o',       eyes: 'wide',   brow: 'up' },
  panik:     { mouth: 'open',    eyes: 'wide',   brow: 'worried', sweat: .5 },
  takut:     { mouth: 'worried', eyes: 'wide',   brow: 'worried', sweat: .3 },
  cemas:     { mouth: 'worried', eyes: 'open',   brow: 'worried' },
  gugup:     { mouth: 'worried', eyes: 'open',   brow: 'worried', sweat: 1, look: [1, 0] },
  sedih:     { mouth: 'sad',     eyes: 'open',   brow: 'worried' },
  menangis:  { mouth: 'sad',     eyes: 'open',   brow: 'worried', tear: 1 },
  kecewa:    { mouth: 'sad',     eyes: 'open',   brow: 'flat',    look: [0, 1] },
  marah:     { mouth: 'open',    eyes: 'open',   brow: 'angry' },
  kesal:     { mouth: 'flat',    eyes: 'open',   brow: 'angry' },
  bicara:    { mouth: 'speak',   eyes: 'open',   brow: 'flat',    talk: 1 },
  tidur:     { mouth: 'flat',    eyes: 'closed', brow: 'flat' },
  santai:    { mouth: 'smile',   eyes: 'closed', brow: 'flat' },
  fokus:     { mouth: 'flat',    eyes: 'wide',   brow: 'angry', look: [1, .2] },
};
// script expression tags -> preset (tags are for the voice actor; use them to choose the face)
export const TAG2EXPR = { calm: 'netral', warm: 'lembut', gentle: 'lembut', dramatic: 'cemas', shocked: 'kaget', panicked: 'panik', serious: 'serius', sad: 'sedih', thinking: 'berpikir', curious: 'penasaran', nervous: 'gugup', mysterious: 'misterius', excited: 'semangat', enthusiastic: 'semangat' };

// ================================================================ POSES (body + effect), each a function of time t in seconds
// Easiest use: A.pose('tutupMulut', t, A.CAST.embul)  -> params for A.drawPerson (face preset + body pose, hands placed correctly for that character)
// Pose functions are (t, dir, spec). dir: +1 = faces or points to the viewer's right, -1 = left.
// Loop poses (jalan, lari, melambai, tepuk, tertawaTerbahak, menangisTersedu, gemetar, lompatGirang, gugupAwan) must be called every frame with the running time t.
const sn = Math.sin, cs = Math.cos;
// Inverse kinematics: angles that put one hand at (tx, ty) in sprite coordinates. side 'L'/'R' = viewer-left/right arm.
export function reach(side, tx, ty, spec = {}) {
  const k = spec.baby ? .7 : spec.kid ? .92 : 1, fat = spec.fat ?? 1, L1 = 112 * k, L2 = 118 * k;
  const sx = side === 'R' ? 310 + 128 * fat - 12 : 310 - 128 * fat + 12, sy = 458;
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); const dm = Math.min(d, L1 + L2 - 1); if (d > dm) { dx *= dm / d; dy *= dm / d; d = dm; }
  const a = (d * d + L1 * L1 - L2 * L2) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), ux = dx / d, uy = dy / d;
  const c = [[sx + ux * a - uy * h, sy + uy * a + ux * h], [sx + ux * a + uy * h, sy + uy * a - ux * h]];
  const out = side === 'R' ? 1 : -1;   // the elbow goes outward and low
  c.sort((p, q) => ((q[0] - 310) * out + q[1] * .3) - ((p[0] - 310) * out + p[1] * .3));
  const [ex, ey] = c[0], p1 = Math.atan2(side === 'R' ? ex - sx : -(ex - sx), ey - sy), p2 = Math.atan2(side === 'R' ? sx + dx - ex : -(sx + dx - ex), sy + dy - ey);
  let fore = p2 - p1; while (fore > Math.PI) fore -= 2 * Math.PI; while (fore < -Math.PI) fore += 2 * Math.PI;
  return side === 'R' ? { armR: p1, foreR: fore } : { armL: p1, foreL: fore };
}
const both = (txL, tyL, txR, tyR, S) => ({ ...reach('L', txL, tyL, S), ...reach('R', txR, tyR, S) });
// ---- fishing props (held in the right hand). Draw in a world-aligned frame so the rod keeps its angle whatever the arm does.
// beta = rod angle from straight up, clockwise (+ = leaning right). bend = how much the tip bows. line = length of the hanging line (0 = none). fish = true hangs a fish on the line.
function rodHold(armSum, o = {}) {
  const { beta = .75, len = 270, bend = 0, line = 190, taut = false, fish = false, lineCol = '#6a6a6a' } = o;
  return (a) => {
    a.save(); a.rotate(armSum); a.rotate(beta);
    const tipX = bend * 60, tipY = -len;
    a.beginPath(); a.moveTo(-10, 34); a.lineTo(-3, tipY); a.quadraticCurveTo(bend * 10, tipY * .6, tipX, tipY + bend * 30); a.lineTo(tipX + 5, tipY + bend * 30); a.quadraticCurveTo(bend * 10 + 8, tipY * .6, 10, 34); a.closePath(); sh(a, '#8a5a2b', 4);
    a.beginPath(); a.arc(20, 30, 15, 0, TAU); sh(a, '#4a4a4a', 4);
    const tx = tipX + 1, ty = tipY + bend * 30;
    a.rotate(-beta);   // net rotation is now zero: +y is straight down on screen (world frame)
    const wx = Math.sin(beta + armSum) * 0, ox = tx, oy = ty;
    // convert tip to world frame
    const cb = Math.cos(beta), sb = Math.sin(beta), wtx = tx * cb - ty * sb, wty = tx * sb + ty * cb;
    if (line > 0) {
      const ex = taut ? wtx + 70 : wtx + 6, ey = wty + line;
      a.beginPath(); a.moveTo(wtx, wty); if (taut) a.lineTo(ex, ey); else a.quadraticCurveTo(wtx + 14, wty + line * .5, ex, ey); a.lineWidth = 4; a.strokeStyle = lineCol; a.stroke();
      if (fish) {
        a.save(); a.translate(ex, ey + 6); a.rotate(.1); a.scale(1.5, 1.5);
        a.beginPath(); a.moveTo(40, 0); a.lineTo(74, -24); a.lineTo(74, 24); a.closePath(); sh(a, '#e8873a', 4);
        a.beginPath(); a.ellipse(0, 0, 46, 24, 0, 0, TAU); sh(a, '#f5a04a', 5);
        a.beginPath(); a.arc(-26, -5, 5, 0, TAU); sh(a, '#222', 2); a.beginPath(); a.arc(-8, 2, 14, -1.2, 1.2); a.lineWidth = 4; a.strokeStyle = '#d6732a'; a.stroke();
        a.restore();
      } else { a.beginPath(); a.arc(ex, ey - 24, 11, 0, TAU); sh(a, '#e0463a', 3); a.beginPath(); a.arc(ex, ey - 24, 11, 0, Math.PI); sh(a, '#fff', 3); a.beginPath(); a.arc(ex, ey + 8, 7, 0, Math.PI * 1.4); a.lineWidth = 4; a.strokeStyle = '#999'; a.stroke(); }
    }
    a.restore();
  };
}
const withRod = (S, tx, ty, o, extra = {}) => { const r = reach('R', tx, ty, S); return { ...r, ...reach('L', tx - 46, ty + 26, S), hold: rodHold(r.armR + r.foreR, o), ...extra }; };
// ---- carried things (right hand). Drawn first and in a world-aligned frame, so the fist closes over the handle and the thing hangs, leans or points the way it would in real life.
// rot = tilt in radians, clockwise (for the flashlight: direction of the beam, 0 = pointing right). Grip point = (0,0).
const E01 = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const ITEM = {
  tongkat: (a, o) => { const len = o.len ?? 340; rr(a, -8, -34, 16, len + 34, 7); sh(a, '#8a5a2b', 5); a.beginPath(); a.arc(0, -36, 17, 0, TAU); sh(a, '#6a3f1c', 5); rr(a, -10, len - 14, 20, 16, 5); sh(a, '#3a2a1c', 4); },
  cangkul: (a, o) => { const len = o.len ?? 380; rr(a, -7, -110, 14, len + 110, 6); sh(a, '#8a5a2b', 5); a.beginPath(); a.moveTo(-7, len - 14); a.lineTo(64, len + 8); a.lineTo(64, len + 70); a.lineTo(38, len + 70); a.lineTo(-7, len + 22); a.closePath(); sh(a, '#9aa0aa', 5); },
  payung: (a, o) => { rr(a, -6, -30, 12, 120, 6); sh(a, '#5a3416', 4); a.beginPath(); a.arc(-14, 92, 14, 0, Math.PI); a.lineWidth = 7; a.strokeStyle = '#5a3416'; a.stroke(); rr(a, -4, -210, 8, 190, 4); sh(a, '#444', 3);
    a.beginPath(); a.moveTo(-170, -205); a.quadraticCurveTo(-120, -340, 0, -350); a.quadraticCurveTo(120, -340, 170, -205); a.quadraticCurveTo(110, -225, 85, -205); a.quadraticCurveTo(45, -225, 0, -205); a.quadraticCurveTo(-45, -225, -85, -205); a.quadraticCurveTo(-110, -225, -170, -205); a.closePath(); sh(a, o.col ?? '#e0463a', 6);
    a.beginPath(); for (const x of [-85, 0, 85]) { a.moveTo(0, -350); a.lineTo(x, -207); } a.lineWidth = 3.5; a.strokeStyle = 'rgba(0,0,0,.35)'; a.stroke(); },
  ember: (a, o) => { a.beginPath(); a.moveTo(-50, 62); a.quadraticCurveTo(0, -78, 50, 62); a.lineWidth = 8; a.strokeStyle = '#555'; a.stroke();
    a.beginPath(); a.moveTo(-60, 62); a.lineTo(60, 62); a.lineTo(46, 176); a.lineTo(-46, 176); a.closePath(); sh(a, o.col ?? '#4a90c8', 5); a.beginPath(); a.ellipse(0, 62, 60, 11, 0, 0, TAU); sh(a, '#7bb4e0', 4); },
  senter: (a, o) => { a.beginPath(); a.moveTo(122, -20); a.lineTo(430, -125); a.lineTo(430, 125); a.lineTo(122, 20); a.closePath(); a.fillStyle = 'rgba(255,240,150,.36)'; a.fill();
    rr(a, -22, -15, 114, 30, 9); sh(a, '#3b4a5a', 5); a.beginPath(); a.moveTo(90, -15); a.lineTo(124, -26); a.lineTo(124, 26); a.lineTo(90, 15); a.closePath(); sh(a, '#c9d2dc', 5); },
  surat: (a, o) => { rr(a, -14, -76, 134, 96, 6); sh(a, '#fffaf0', 5); a.beginPath(); for (let i = 0; i < 4; i++) { a.moveTo(6, -54 + i * 18); a.lineTo(98 - i * 12, -54 + i * 18); } a.lineWidth = 3; a.strokeStyle = '#b8a98a'; a.stroke(); },
  sapu: (a, o) => { rr(a, -6, -130, 12, 460, 5); sh(a, '#a56a2a', 5); a.beginPath(); a.moveTo(-28, 318); a.lineTo(28, 318); a.lineTo(58, 430); a.lineTo(-58, 430); a.closePath(); sh(a, '#d9b45a', 5); a.beginPath(); for (const x of [-30, -10, 10, 30]) { a.moveTo(x * .5, 330); a.lineTo(x * 1.6, 428); } a.lineWidth = 3; a.strokeStyle = 'rgba(90,60,20,.5)'; a.stroke(); },
};
const itemHold = (armSum, kind, o = {}) => (a) => { a.save(); a.rotate(armSum); a.rotate(o.rot ?? 0); ITEM[kind](a, o); a.restore(); };
const withItem = (S, tx, ty, kind, o = {}, extra = {}) => { const r = reach('R', tx, ty, S); return { ...r, hold: itemHold(r.armR + r.foreR, kind, o), ...extra }; };
const withItem2 = (S, tx, ty, kind, o, lx, ly, extra = {}) => ({ ...withItem(S, tx, ty, kind, o, extra), ...reach('L', lx, ly, S) });   // second hand steadies the handle
// Outfit variants: the same character in different clothes. The face, skin, hair color, size and relations never change.
// A.fishingOutfit(spec, overrides) puts a fishing vest and bucket hat on any character. The hat covers the hair; keep the hair color.
export function fishingOutfit(spec, o = {}) {
  return { ...spec, vest: '#f0a020', vestS: '#c98010', hat: 'bucket', hatCol: '#f4efe0', hatBand: '#e0463a', body: spec.body === 'shirt' ? 'shirt' : 'shirt', top: spec.top, topS: spec.topS, shoe: '#f2c230', ...o };
}
CAST.igitMancing = fishingOutfit(CAST.igit, { bottom: '#2f4a7a', bottomS: '#223a64' });   // Igit in fishing clothes: white bucket hat with red band, orange vest, his red striped shirt, yellow boots
export const POSE = {
  berdiri: () => ({}),
  jalan: (t, dir = 1) => { const w = t * 7, b = Math.abs(sn(w)); return { walk: w, stride: .8, armL: .12 + .35 * sn(w), armR: .12 - .35 * sn(w), foreL: .2 + .35 * Math.max(0, sn(w)), foreR: .2 + .35 * Math.max(0, -sn(w)), lean: .03 * dir + .015 * sn(w), hop: 8 * b, squash: 1 - .012 * b }; },   // elbows bend on the forward swing, the body bobs on every step
  lari: (t, dir = 1) => { const w = t * 15, b = Math.abs(sn(w)); return { walk: w, stride: 1.5, armL: .9 + .7 * sn(w), armR: .9 - .7 * sn(w), foreL: 1.35, foreR: 1.35, lean: .24 * dir, shake: -100 * dir, hop: 22 * b, squash: 1 - .05 * b, fx: 'garis', fxSide: dir }; },
  menunjuk: (t, dir = 1) => dir > 0 ? { armR: 1.5, foreR: 0, look: [1, 0], lean: .03, shake: -70 } : { armL: 1.5, foreL: 0, look: [-1, 0], lean: -.03, shake: 70 },
  melambai: (t, dir = 1) => { const o = { armR: 2.7, foreR: .55 * sn(t * 9) }; return dir > 0 ? o : { armL: o.armR, foreL: o.foreR }; },
  tepuk: (t, dir, S) => ({ ...both(310 - 20 - 8 * sn(t * 14), 520, 310 + 20 + 8 * sn(t * 14), 520, S), squash: 1 + .02 * sn(t * 14) }),
  tutupMulut: (t, dir, S) => reach('R', 322, 392, S),
  garukKepala: (t, dir, S) => ({ ...reach('R', 372 + 8 * sn(t * 10), 190, S), look: [-1, -.6] }),
  berpikirDagu: (t, dir, S) => ({ ...reach('R', 340, 418, S), look: [1, -1] }),
  lompatGirang: (t) => { const c = (t * 1.7) % 1, air = c > .22 ? Math.sin(Math.PI * (c - .22) / .78) : 0, crouch = c < .22 ? Math.sin(Math.PI * c / .22) : 0; return { hop: 100 * air, squash: 1 - .13 * crouch + .09 * air, armL: 2.8 - 1.4 * crouch, armR: 2.8 - 1.4 * crouch, foreL: .2, foreR: .2, legL: .35 * air, legR: -.35 * air, fx: air > .85 ? 'bintang' : null, fxT: t }; },   // squat first, then stretch in the air, then land
  lompatKaget: (t) => { const u = Math.min(1, t * 3.4), air = Math.sin(Math.PI * u), land = t > .3 ? Math.exp(-6 * (t - .3)) * Math.sin(28 * (t - .3)) : 0; return { hop: 95 * air, lean: -.14 * (1 - u * .5), shake: 30 + (t < .08 ? 5 * sn(t * 90) : 0), squash: 1 + .08 * air + .1 * land, armL: 2.4, armR: 2.4, foreL: -.4, foreR: -.4, legL: .3 * air, legR: -.2 * air, fx: 'seru', fxT: t }; },   // flinch up, hang, land with a wobble
  terpeleset: (t) => { const u = Math.min(1, t * 2.2), w = t * 16; return { lean: .55 * u, shake: -195 * E01(u * 1.2), hop: 60 * Math.sin(Math.PI * u), armL: 2.6 + .5 * sn(w), armR: 2.4 + .5 * sn(w + 2), foreL: .6 * sn(w + 1), foreR: -.5 * sn(w + 3), legL: -.7, legR: .9, fx: 'bintang', fxT: t }; },   // feet fly out, arms windmill
  menangisTersedu: (t, dir, S) => ({ ...both(262, 336, 358, 336, S), squash: 1 + .03 * sn(t * 16), shake: 3 * sn(t * 16), tear: 1 }),
  tertawaTerbahak: (t, dir, S) => ({ ...both(262, 560, 358, 560, S), lean: -.07 + .03 * sn(t * 14), squash: 1 + .035 * sn(t * 14), hop: 6 * Math.abs(sn(t * 14)) }),
  gemetar: (t) => ({ shake: 8 * sn(t * 45), fx: 'getar', fxT: t }),
  marahMarah: (t) => ({ shake: 4 * sn(t * 40), armL: 1.1, armR: 1.1, foreL: -1.5, foreR: -1.5, fx: 'marah', fxT: t }),
  bingung: (t, dir, S) => ({ ...reach('R', 372, 190, S), look: [-1, -.6], fx: 'tanya', fxT: t }),
  gugupAwan: (t, dir, S) => ({ ...both(296 + 6 * sn(t * 10), 520, 324 - 6 * sn(t * 10), 520, S), fx: 'awan', fxT: t }),
  jatuhCinta: (t, dir, S) => ({ ...both(215, 372, 405, 372, S), fx: 'hati', fxT: t, lean: .05 * sn(t * 3) }),
  tidurBerdiri: (t) => ({ lean: .04 * sn(t * 2), shake: -10, fx: 'zzz', fxT: t }),
  menunduk: () => ({ lean: .25, shake: -80, squash: .93, look: [0, 1] }),
  intip: () => ({ lean: .3, shake: -100, look: [1, 0] }),
  duduk: () => ({ sit: 'bangku' }),
  dudukLantai: () => ({ sit: 'lantai' }),
  jongkok: () => ({ sit: 'jongkok' }),
  // ---- fishing (works for any character; best for Mas Icin). Rod is held in the viewer-right hand.
  memancing: (t, dir, S) => withRod(S, 395, 560, { beta: .75 + .03 * sn(t * 1.5), len: 270, line: 190 }, { shake: -55 }),
  mancingDuduk: (t, dir, S) => withRod(S, 395, 540, { beta: .7, len: 250, line: 70 }, { sit: 'bangku', shake: -55 }),
  melempar: (t, dir, S) => withRod(S, 380, 470, { beta: -.5, len: 270, bend: -.4, line: 0 }, { lean: -.12, shake: -40 }),
  ikanMakan: (t, dir, S) => withRod(S, 400, 520, { beta: .85, len: 260, bend: .8, line: 170, taut: true }, { shake: -60 + 3 * sn(t * 30), fx: 'seru', fxT: t, fxSide: -1 }),
  tarikIkan: (t, dir, S) => withRod(S, 380, 420, { beta: .6, len: 200, bend: 1.0, line: 170, taut: true }, { lean: -.2, shake: -30 + 4 * sn(t * 28), hop: 6 * Math.abs(sn(t * 14)) }),
  pamerIkan: (t, dir, S) => withRod(S, 405, 380, { beta: .1, len: 0.001, line: 150, fish: true, lineCol: 'rgba(0,0,0,0)' }, { lean: .03, shake: -35 }),
  ikanLepas: (t, dir, S) => withRod(S, 395, 500, { beta: .55, len: 250, bend: -.3, line: 170 }, { shake: -55, fx: 'awan', fxT: t, fxSide: -1 }),
  tidurMemancing: (t, dir, S) => withRod(S, 395, 540, { beta: .7, len: 250, line: 70 }, { sit: 'bangku', shake: -55, fx: 'zzz', fxT: t, fxSide: -1 }),
  // ---- carried things
  bawaTongkat: (t, dir, S) => withItem(S, 392, 580, 'tongkat', { rot: .06 }, { shake: -30 }),
  jalanTongkat: (t, dir = 1, S) => { const w = t * 5, b = Math.abs(sn(w)); return { ...withItem(S, 392, 575 + 8 * sn(w), 'tongkat', { rot: .1 + .08 * sn(w) }), walk: w, stride: .6, armL: .12 + .3 * sn(w), foreL: .3, lean: .05 * dir, hop: 5 * b, shake: -30 }; },
  mencangkul: (t, dir, S) => { const c = (t * 1.2) % 1, up = c < .6 ? E01(c / .6) : 1 - E01((c - .6) / .4); return withItem2(S, 410 - 30 * up, 600 - 350 * up, 'cangkul', { rot: .55 - 1.25 * up }, 372 - 30 * up, 640 - 350 * up, { lean: -.1 * up + .1 * (1 - up), squash: 1 + .04 * up - .05 * (c > .6 ? 1 - E01((c - .6) / .12) : 0), shake: -50 }); },
  bawaEmber: (t, dir, S) => withItem(S, 392, 610, 'ember', { rot: .05 * sn(t * 3) }, { shake: -30 }),
  bawaPayung: (t, dir, S) => withItem(S, 404, 500, 'payung', { rot: .5 }, { shake: -30 }),
  senterNyorot: (t, dir, S) => withItem(S, 412, 450, 'senter', { rot: -.28 + .08 * sn(t * 2) }, { look: [1, -.3], shake: -45 }),
  bacaSurat: (t, dir, S) => withItem(S, 372, 500, 'surat', { rot: .05 }, { ...reach('L', 322, 520, S), look: [0, 1], lean: .04, shake: -20 }),
  menyapu: (t, dir, S) => { const w = t * 4.5; return withItem2(S, 400 + 34 * sn(w), 590, 'sapu', { rot: .42 + .22 * sn(w) }, 352 + 30 * sn(w), 470, { lean: .05 * sn(w), shake: -40 }); },
  // ---- funny actions
  mengendap: (t, dir = 1) => { const w = t * 4; return { walk: w, stride: .35, lean: .1 * dir, squash: .9, armL: .5 + .2 * sn(w), armR: .5 - .2 * sn(w), foreL: 1.2, foreR: 1.2, look: [sn(t * 1.6) > 0 ? 1 : -1, -.2], shake: -30 * dir }; },   // tiptoe, looking left and right
  joget: (t) => { const w = t * 9, b = Math.abs(sn(w)); return { hop: 22 * b, squash: 1 - .04 * b, lean: .1 * sn(w), shake: 14 * sn(w), armL: 1.4 + 1.2 * sn(w), armR: 1.4 - 1.2 * sn(w), foreL: .6 * sn(w + 1), foreR: -.6 * sn(w + 1), legL: .3 * sn(w), legR: -.3 * sn(w) }; },
  bersin: (t) => { const c = t % 1.7, u = c < .8 ? E01(c / .8) : 0, j = c >= .8 && c < 1.15 ? Math.sin(Math.PI * (c - .8) / .35) : 0; return { lean: -.16 * u + .3 * j, squash: 1 + .05 * u - .09 * j, armR: 1.5 * u * (1 - j), foreR: -1.9 * u * (1 - j), shake: -30 + 40 * j * sn(c * 80), fx: j > .3 ? 'seru' : null, fxT: t }; },   // slow inhale, then ACHOO
  tersandung: (t) => { const c = (t % 1.4) / 1.4, f = Math.sin(Math.PI * Math.min(1, c * 1.3)); return { lean: .42 * f, shake: -70 * f, armL: .12 + 1.8 * f, armR: .12 + 1.8 * f, foreL: .3 * f, foreR: .3 * f, legL: -.5 * f, legR: .6 * f, hop: 14 * f, fx: f > .8 ? 'seru' : null, fxT: t }; },   // trips forward and catches itself
  // ---- falls and other funny, true-to-life moments
  ambruk: (t, dir = 1) => { const u = E01((t - .3) / .32), hit = t - .62, w = t < .62 ? 1 : Math.exp(-12 * hit), bounce = hit > 0 ? Math.exp(-7 * hit) * Math.abs(sn(16 * hit)) * .09 : 0, a = sn(t * 20), b = sn(t * 20 + 2);
    return { lie: Math.max(0, Math.min(1, u * u) - bounce), lieDir: dir, lean: t < .3 ? .09 * sn(t * 24) * (t / .3) : 0, armL: w * (1.9 + .8 * a) + (1 - w) * .5, armR: w * (1.9 + .8 * b) + (1 - w) * .5, foreL: w * .5 * a, foreR: -w * .5 * b, legL: .25 * u, legR: -.25 * u, fx: t > .62 ? 'bintang' : null, fxT: t }; },   // wobbles, topples, lies flat, bounces once, sees stars
  terpelesetJatuh: (t, dir = 1) => { const u = Math.min(1, t / .45), hit = t - .45, bounce = hit > 0 ? Math.exp(-8 * hit) * Math.abs(sn(16 * hit)) * .08 : 0, a = sn(t * 24), w = t < .45 ? 1 : Math.exp(-12 * hit);
    return { lie: Math.max(0, E01(u) ** 1.4 - bounce), lieDir: dir, hop: u < 1 ? 120 * sn(Math.PI * u) : 0, armL: w * (2.5 + .7 * a) + (1 - w) * .5, armR: w * (2.4 - .7 * a) + (1 - w) * .5, foreL: w * .5 * a, foreR: -w * .5 * a, legL: -.8 * (1 - u * .5), legR: .9 * (1 - u * .5), fx: t > .45 ? 'bintang' : null, fxT: t }; },   // slips on a banana peel: feet fly up, body flips flat, crash
  pingsan: (t, dir = -1) => { const u = E01((t - .2) / 1.0), wob = t < 1.2 ? .08 * sn(t * 5) * Math.min(1, t / .8) : 0;
    return { lie: u, lieDir: dir, lean: wob * (1 - u), armL: .12 + .4 * u, armR: .12 + .4 * u, legL: .15 * u, legR: -.15 * u, fx: u > .98 ? 'zzz' : null, fxT: t, fxSide: -dir }; },   // slow faint: sways, then slides to the ground
  jatuhTerduduk: (t) => { const u = Math.min(1, t / .3), hit = t - .3, k = hit > 0 ? Math.exp(-9 * hit) : 0;
    return { sit: 'lantai', hop: 90 * (1 - E01(u)), squash: 1 - .1 * k * Math.abs(Math.cos(18 * hit)), armL: 1.3 + .3 * (1 - u), armR: 1.3 + .3 * (1 - u), foreL: .2, foreR: .2, fx: t > .3 ? 'bintang' : null, fxT: t }; },   // plops down on the floor, bounces a little
  larikPanik: (t, dir = 1) => { const w = t * 16, b = Math.abs(sn(w)); return { walk: w, stride: 1.5, armL: 2.5 + .6 * sn(w), armR: 2.5 - .6 * sn(w), foreL: .5 * sn(w + 1), foreR: -.5 * sn(w + 1), lean: .18 * dir, shake: -100 * dir, hop: 24 * b, sweat: .5, fx: 'garis', fxSide: dir }; },   // runs with both hands in the air
  menguap: (t) => { const c = (t % 2.4) / 2.4, o = sn(Math.PI * Math.min(1, c / .8)), big = o > .3;
    return { armL: .12 + 2.5 * o, armR: .12 + 2.5 * o, foreL: .1, foreR: .1, lean: -.08 * o, squash: 1 + .05 * o, ...(big ? { mouth: 'o', eyes: 'closed' } : {}) }; },   // big stretch and yawn
  mundurKaget: (t) => { const u = E01(t / .18), k = t > .18 ? Math.exp(-6 * (t - .18)) * sn(26 * (t - .18)) : 0;
    return { lean: -.28 * u + .05 * k, shake: 50 * u, hop: 18 * sn(Math.PI * Math.min(1, t / .25)), armL: .12 + 1.6 * u, armR: .12 + 1.6 * u, foreL: -.5 * u, foreR: -.5 * u, legL: .2 * u, legR: -.15 * u, fx: 'seru', fxT: t }; },   // jerks backwards in fright
  jongkok: () => ({ sit: 'jongkok' }),
};
// Default face for each pose (merge it before the pose so the pose can override).
export const POSE_FACE = { lari: 'panik', menunjuk: 'serius', melambai: 'senang', tepuk: 'senang', tutupMulut: 'kaget', garukKepala: 'gugup', berpikirDagu: 'berpikir', lompatGirang: 'semangat', lompatKaget: 'kaget', terpeleset: 'kaget', menangisTersedu: 'menangis', tertawaTerbahak: 'tertawa', gemetar: 'takut', marahMarah: 'marah', bingung: 'penasaran', gugupAwan: 'gugup', jatuhCinta: 'senang', tidurBerdiri: 'tidur', menunduk: 'lembut', intip: 'penasaran', duduk: 'netral', dudukLantai: 'senang', jongkok: 'penasaran', jalan: 'netral', berdiri: 'netral', memancing: 'santai', mancingDuduk: 'santai', melempar: 'semangat', ikanMakan: 'fokus', tarikIkan: 'fokus', pamerIkan: 'bangga', ikanLepas: 'kecewa', tidurMemancing: 'tidur' };
// One call gives everything for drawPerson: A.drawPerson(ctx, spec, A.pose('lari', t, spec, 1))
Object.assign(POSE_FACE, { ambruk: 'kaget', terpelesetJatuh: 'panik', pingsan: 'tidur', jatuhTerduduk: 'kaget', larikPanik: 'panik', menguap: 'santai', mundurKaget: 'kaget', bawaTongkat: 'netral', jalanTongkat: 'netral', mencangkul: 'serius', bawaEmber: 'netral', bawaPayung: 'senang', senterNyorot: 'misterius', bacaSurat: 'penasaran', menyapu: 'netral', mengendap: 'misterius', joget: 'tertawa', bersin: 'kaget', tersandung: 'panik' });
export function pose(name, t = 0, spec = CAST.embul, dir = 1, face = null) { return { ...(EXPR[face || POSE_FACE[name]] || {}), ...POSE[name](t, dir, spec) }; }

// Two-person poses on a 1000x960 canvas: kind = 'peluk' (hug), 'bisik' (A whispers to B), 'gandeng' (holding hands). B is on the right.
// A.drawPair(ctx, A.CAST.ibuAnti, A.CAST.embul, 'peluk', { sa: 1, sb: .85, faceA: A.EXPR.lembut, faceB: A.EXPR.senang })
export function drawPair(x, SA, SB, kind, o = {}) {
  const { sa = 1, sb = 1, faceA = {}, faceB = {} } = o, CW = 1000;
  x.clearRect(0, 0, CW, PH);
  const A = cv(PW, PH), B = cv(PW, PH);
  let pa = { ...faceA }, pb = { ...faceB }, gap = 330, order = 'AB';
  const ha = (tx, ty) => reach('R', 310 + tx / sa, 900 - ty / sa, SA), hb = (tx, ty) => reach('L', 310 - tx / sb, 900 - ty / sb, SB);   // tx = distance from this person's own center, ty = height above the ground line (screen units)
  if (kind === 'peluk') { gap = 300; pa = { ...pa, ...ha(gap * .62, 480), lean: .05 }; pb = { ...pb, ...hb(gap * .62, 380), lean: -.05 }; order = 'BA'; }
  else if (kind === 'bisik') { gap = 300; pa = { ...pa, ...reach('R', 310 + 130, 392, SA), lean: .1, look: [1, 0] }; pb = { ...pb, lean: -.08, look: [-1, 0] }; order = 'BA'; }
  else if (kind === 'gandeng') { gap = 340; pa = { ...pa, ...ha(gap / 2, 300) }; pb = { ...pb, ...hb(gap / 2, 300) }; order = 'AB'; }
  drawPerson(A.getContext('2d'), SA, pa); drawPerson(B.getContext('2d'), SB, pb);
  const put = (c, cxp, s) => x.drawImage(c, cxp - (PADX + 310) * s, 900 - (PADT + 900) * s, PW * s, PH * s);   // both stand on the ground line y = 900
  for (const w of order) w === 'A' ? put(A, 500 - gap / 2, sa) : put(B, 500 + gap / 2, sb);
}

// ================================================================ EPISODE PROPS: the orange cat, gecko, bottle cap, coin, claw marks, cardboard stack
const CAT = { fur: '#f29a3a', furS: '#d9731d', belly: '#ffe3bf', ear: '#ff9aa6', nose: '#e8737a', eye: '#8fe06a' };
const limb2 = (x, x0, y0, x1, y1, w, col) => { x.save(); x.lineCap = 'round'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineWidth = w + 10; x.strokeStyle = INK; x.stroke(); x.lineWidth = w; x.strokeStyle = col; x.stroke(); x.restore(); };
function catFace(x, cx, cy, r, o = {}) {   // front-facing or 3/4 face on a head of radius r
  const e = o.dx ?? 0;
  for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(cx + sd * r * .95, cy - r * .1); x.lineTo(cx + sd * r * .78, cy - r * 1.45); x.lineTo(cx + sd * r * .12, cy - r * .85); x.closePath(); sh(x, CAT.fur, LW2); x.beginPath(); x.moveTo(cx + sd * r * .78, cy - r * .55); x.lineTo(cx + sd * r * .7, cy - r * 1.08); x.lineTo(cx + sd * r * .34, cy - r * .78); x.closePath(); x.fillStyle = CAT.ear; x.fill(); }
  x.beginPath(); x.ellipse(cx, cy, r, r * .88, 0, 0, TAU); sh(x, CAT.fur, LW2);
  x.beginPath(); x.ellipse(cx, cy + r * .32, r * .52, r * .38, 0, 0, TAU); x.fillStyle = CAT.belly; x.fill();
  for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(cx + i * r * .22, cy - r * .86); x.lineTo(cx + i * r * .2, cy - r * .5); x.lineWidth = 6; x.strokeStyle = CAT.furS; x.stroke(); }
  for (const sd of [-1, 1]) {
    x.beginPath(); x.ellipse(cx + sd * r * .4 + e, cy - r * .06, r * .2, r * .26, 0, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.ellipse(cx + sd * r * .4 + e * 1.4, cy - r * .04, r * .12, r * .2, 0, 0, TAU); x.fillStyle = CAT.eye; x.fill();
    x.beginPath(); x.ellipse(cx + sd * r * .4 + e * 1.4, cy - r * .04, r * .05, r * .16, 0, 0, TAU); x.fillStyle = INK; x.fill();
    x.beginPath(); x.moveTo(cx + sd * r * .38, cy + r * .3); x.lineTo(cx + sd * r * 1.18, cy + r * .2); x.moveTo(cx + sd * r * .38, cy + r * .38); x.lineTo(cx + sd * r * 1.14, cy + r * .5); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
  }
  x.beginPath(); x.moveTo(cx - r * .1, cy + r * .2); x.lineTo(cx + r * .1, cy + r * .2); x.lineTo(cx, cy + r * .32); x.closePath(); sh(x, CAT.nose, 3);
  x.beginPath(); x.moveTo(cx, cy + r * .32); x.quadraticCurveTo(cx - r * .14, cy + r * .5, cx - r * .28, cy + r * .4); x.moveTo(cx, cy + r * .32); x.quadraticCurveTo(cx + r * .14, cy + r * .5, cx + r * .28, cy + r * .4); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
}
export function catSit() {   // sitting, facing us, tail curled round the feet
  return cutHR(.026, .034, (x, W, H) => {
    x.beginPath(); x.moveTo(W * .76, H * .96); x.bezierCurveTo(W * 1.0, H * .96, W * .98, H * .6, W * .86, H * .62); x.lineWidth = 34; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); x.lineWidth = 22; x.strokeStyle = CAT.fur; x.stroke();
    x.beginPath(); x.moveTo(W * .26, H); x.bezierCurveTo(W * .1, H * .78, W * .2, H * .5, W * .5, H * .46); x.bezierCurveTo(W * .8, H * .5, W * .9, H * .78, W * .74, H); x.closePath(); sh(x, CAT.fur, LW);
    x.beginPath(); x.ellipse(W * .5, H * .78, W * .17, H * .19, 0, 0, TAU); x.fillStyle = CAT.belly; x.fill();
    for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(W * (.5 + sd * .12), H * .96, W * .1, H * .055, 0, 0, TAU); sh(x, CAT.belly, LW2); for (let i = -1; i <= 1; i += 2) { x.beginPath(); x.moveTo(W * (.5 + sd * .12) + i * 7, H * .93); x.lineTo(W * (.5 + sd * .12) + i * 7, H * .99); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); } }
    for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(W * (.5 + sd * .27), H * .62); x.quadraticCurveTo(W * (.5 + sd * .32), H * .7, W * (.5 + sd * .3), H * .78); x.lineWidth = 7; x.strokeStyle = CAT.furS; x.stroke(); }
    catFace(x, W * .5, H * .3, W * .27);
  }, { ay: 1 });
}
export function catRun() {   // side view, running to the right, body stretched
  return cutHR(.044, .024, (x, W, H) => {
    x.beginPath(); x.moveTo(W * .2, H * .5); x.bezierCurveTo(W * .02, H * .45, W * .0, H * .12, W * .12, H * .02); x.lineWidth = 30; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); x.lineWidth = 20; x.strokeStyle = CAT.fur; x.stroke();
    limb2(x, W * .3, H * .66, W * .08, H * .92, 24, CAT.furS); limb2(x, W * .4, H * .7, W * .24, H * .96, 24, CAT.fur);
    limb2(x, W * .66, H * .66, W * .92, H * .84, 24, CAT.furS); limb2(x, W * .58, H * .7, W * .8, H * .96, 24, CAT.fur);
    x.beginPath(); x.ellipse(W * .46, H * .5, W * .3, H * .22, -.05, 0, TAU); sh(x, CAT.fur, LW);
    x.beginPath(); x.ellipse(W * .5, H * .62, W * .2, H * .09, 0, 0, Math.PI); x.fillStyle = CAT.belly; x.fill();
    for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(W * (.3 + i * .1), H * .3); x.quadraticCurveTo(W * (.31 + i * .1), H * .4, W * (.29 + i * .1), H * .46); x.lineWidth = 8; x.strokeStyle = CAT.furS; x.stroke(); }
    x.beginPath(); x.ellipse(W * .78, H * .36, H * .22, H * .2, 0, 0, TAU); for (const ex of [.7, .84]) { x.moveTo(W * ex - 10, H * .2); }
    x.beginPath(); x.moveTo(W * .7, H * .24); x.lineTo(W * .72, H * .02); x.lineTo(W * .8, H * .2); x.closePath(); sh(x, CAT.fur, LW2);
    x.beginPath(); x.moveTo(W * .82, H * .2); x.lineTo(W * .9, H * .03); x.lineTo(W * .92, H * .26); x.closePath(); sh(x, CAT.fur, LW2);
    x.beginPath(); x.ellipse(W * .8, H * .36, H * .23, H * .21, 0, 0, TAU); sh(x, CAT.fur, LW2);
    x.beginPath(); x.ellipse(W * .9, H * .42, H * .1, H * .07, 0, 0, TAU); x.fillStyle = CAT.belly; x.fill();
    x.beginPath(); x.ellipse(W * .85, H * .33, 8, 11, 0, 0, TAU); x.fillStyle = CAT.eye; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.ellipse(W * .86, H * .33, 3, 9, 0, 0, TAU); x.fillStyle = INK; x.fill();
    x.beginPath(); x.arc(W * .96, H * .4, 6, 0, TAU); x.fillStyle = CAT.nose; x.fill();
  }, { ay: 1 });
}
export function catLeap() {   // mid-jump, stretched diagonally up to the right
  return cutHR(.04, .032, (x, W, H) => {
    x.beginPath(); x.moveTo(W * .16, H * .78); x.bezierCurveTo(W * .0, H * .84, W * .0, H * .52, W * .1, H * .4); x.lineWidth = 30; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); x.lineWidth = 20; x.strokeStyle = CAT.fur; x.stroke();
    limb2(x, W * .24, H * .72, W * .06, H * .98, 24, CAT.furS); limb2(x, W * .32, H * .74, W * .2, H * 1.0, 24, CAT.fur);
    limb2(x, W * .66, H * .46, W * .9, H * .36, 24, CAT.furS); limb2(x, W * .6, H * .5, W * .88, H * .52, 24, CAT.fur);
    x.save(); x.translate(W * .45, H * .62); x.rotate(-.5); x.beginPath(); x.ellipse(0, 0, W * .3, H * .2, 0, 0, TAU); sh(x, CAT.fur, LW); x.beginPath(); x.ellipse(0, H * .1, W * .2, H * .07, 0, 0, Math.PI); x.fillStyle = CAT.belly; x.fill(); x.restore();
    x.beginPath(); x.moveTo(W * .68, H * .3); x.lineTo(W * .72, H * .06); x.lineTo(W * .8, H * .26); x.closePath(); sh(x, CAT.fur, LW2);
    x.beginPath(); x.moveTo(W * .82, H * .26); x.lineTo(W * .92, H * .08); x.lineTo(W * .94, H * .34); x.closePath(); sh(x, CAT.fur, LW2);
    x.beginPath(); x.ellipse(W * .8, H * .42, H * .2, H * .19, -.2, 0, TAU); sh(x, CAT.fur, LW2);
    x.beginPath(); x.ellipse(W * .85, H * .4, 8, 11, 0, 0, TAU); x.fillStyle = CAT.eye; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.ellipse(W * .86, H * .4, 3, 9, 0, 0, TAU); x.fillStyle = INK; x.fill();
    x.beginPath(); x.arc(W * .95, H * .47, 6, 0, TAU); x.fillStyle = CAT.nose; x.fill();
  }, { ay: 1 });
}
export function catPlay() {   // crouched side view, front paws forward ready to bat the bottle cap
  return cutHR(.036, .024, (x, W, H) => {
    x.beginPath(); x.moveTo(W * .14, H * .62); x.bezierCurveTo(W * .0, H * .6, W * .0, H * .24, W * .14, H * .16); x.lineWidth = 30; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); x.lineWidth = 20; x.strokeStyle = CAT.fur; x.stroke();
    x.beginPath(); x.ellipse(W * .4, H * .66, W * .3, H * .26, 0, 0, TAU); sh(x, CAT.fur, LW);
    x.beginPath(); x.ellipse(W * .26, H * .88, W * .1, H * .1, 0, 0, TAU); sh(x, CAT.furS, LW2);
    for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(W * (.24 + i * .09), H * .42); x.quadraticCurveTo(W * (.25 + i * .09), H * .5, W * (.23 + i * .09), H * .56); x.lineWidth = 8; x.strokeStyle = CAT.furS; x.stroke(); }
    limb2(x, W * .58, H * .8, W * .86, H * .92, 24, CAT.fur);
    x.beginPath(); x.ellipse(W * .9, H * .92, W * .06, H * .07, 0, 0, TAU); sh(x, CAT.belly, LW2);
    x.beginPath(); x.moveTo(W * .56, H * .3); x.lineTo(W * .58, H * .04); x.lineTo(W * .68, H * .26); x.closePath(); sh(x, CAT.fur, LW2);
    x.beginPath(); x.moveTo(W * .72, H * .26); x.lineTo(W * .82, H * .06); x.lineTo(W * .84, H * .34); x.closePath(); sh(x, CAT.fur, LW2);
    x.beginPath(); x.ellipse(W * .7, H * .5, H * .29, H * .27, .1, 0, TAU); sh(x, CAT.fur, LW2);
    x.beginPath(); x.ellipse(W * .78, H * .44, 9, 13, 0, 0, TAU); x.fillStyle = CAT.eye; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.ellipse(W * .79, H * .46, 4, 11, 0, 0, TAU); x.fillStyle = INK; x.fill();
    x.beginPath(); x.ellipse(W * .62, H * .46, 9, 13, 0, 0, TAU); x.fillStyle = CAT.eye; x.fill(); x.stroke(); x.beginPath(); x.ellipse(W * .63, H * .48, 4, 11, 0, 0, TAU); x.fillStyle = INK; x.fill();
    x.beginPath(); x.arc(W * .72, H * .6, 6, 0, TAU); x.fillStyle = CAT.nose; x.fill();
  }, { ay: 1 });
}
export function catInBox() {   // sits in a small open cardboard box, "Si Pencuri Kardus"
  return cutHR(.034, .034, (x, W, H) => {
    catFace(x, W * .5, H * .3, W * .24);
    for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(W * (.5 + sd * .17), H * .66, W * .07, H * .06, 0, 0, TAU); sh(x, CAT.belly, LW2); }
    const box = () => { x.beginPath(); x.moveTo(W * .1, H * .62); x.lineTo(W * .9, H * .62); x.lineTo(W * .96, H * .98); x.lineTo(W * .04, H * .98); x.closePath(); };
    box(); sh(x, '#c9945a', LW);
    x.beginPath(); x.moveTo(W * .1, H * .62); x.lineTo(W * .02, H * .52); x.lineTo(W * .2, H * .56); x.closePath(); sh(x, '#b57f45', LW2);
    x.beginPath(); x.moveTo(W * .9, H * .62); x.lineTo(W * .98, H * .52); x.lineTo(W * .8, H * .56); x.closePath(); sh(x, '#b57f45', LW2);
    x.fillStyle = '#e6c892'; x.fillRect(W * .42, H * .62, W * .16, H * .13); x.fillStyle = INK; x.font = `800 ${H * .08}px Fredoka`; x.textAlign = 'center'; x.fillText('KARDUS', W * .5, H * .9);
  }, { ay: 1 });
}
export function cicak() {   // little gecko
  return cutHR(.016, .008, (x, W, H) => {
    x.beginPath(); x.moveTo(W * .88, H * .52); x.bezierCurveTo(W * 1.05, H * .6, W * 1.04, H * .2, W * .96, H * .12); x.lineWidth = 16; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); x.lineWidth = 9; x.strokeStyle = '#9bcf6a'; x.stroke();
    for (const [lx, ly, ex, ey] of [[.28, .62, .16, .96], [.28, .4, .14, .06], [.64, .62, .74, .96], [.64, .4, .76, .06]]) limb2(x, W * lx, H * ly, W * ex, H * ey, 9, '#7fb653');
    x.beginPath(); x.ellipse(W * .52, H * .52, W * .36, H * .22, 0, 0, TAU); sh(x, '#9bcf6a', LW2);
    x.beginPath(); x.ellipse(W * .16, H * .5, W * .15, H * .2, 0, 0, TAU); sh(x, '#9bcf6a', LW2);
    for (const ey of [.4, .62]) { x.beginPath(); x.arc(W * .13, H * ey, 6, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.arc(W * .12, H * ey, 2.6, 0, TAU); x.fillStyle = INK; x.fill(); }
  }, { ay: .5, border: 8 });
}
export function bottleCap() {   // looks a lot like a coin
  return cutHR(.011, .011, (x, W, H) => {
    x.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = (W / 2) * (i % 2 ? .88 : 1); x.lineTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); } x.closePath(); sh(x, '#c9ccd2', LW2);
    x.beginPath(); x.arc(W / 2, H / 2, W * .3, 0, TAU); sh(x, '#e0e3e8', LW2);
    x.beginPath(); x.arc(W * .42, H * .4, W * .1, 3.3, 4.7); x.lineWidth = 5; x.strokeStyle = '#fff'; x.stroke();
  }, { ay: .5, border: 8 });
}
export function coin() {
  return cutHR(.009, .009, (x, W, H) => {
    x.beginPath(); x.arc(W / 2, H / 2, W / 2, 0, TAU); sh(x, '#f2c230', LW2); x.beginPath(); x.arc(W / 2, H / 2, W * .33, 0, TAU); x.lineWidth = 4; x.strokeStyle = '#c99a14'; x.stroke();
    x.beginPath(); x.arc(W * .36, H * .34, W * .1, 3.3, 4.7); x.lineWidth = 5; x.strokeStyle = '#fff8c8'; x.stroke();
  }, { ay: .5, border: 8 });
}
export function clawMarks() {   // three claw scratches on a pale patch of wood, flat on the floor
  return cutHR(.03, .012, (x, W, H) => {
    rr(x, 2, 2, W - 4, H - 4, 12); sh(x, '#e8c99a', LW2);
    for (let g = 0; g < 2; g++) for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(W * (.12 + g * .45 + i * .06), H * .18); x.quadraticCurveTo(W * (.16 + g * .45 + i * .06), H * .5, W * (.1 + g * .45 + i * .06), H * .84); x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = '#6b4a2b'; x.stroke(); }
  }, { ay: 1, border: 8, grain: false });
}
export function plankCoin() {   // wooden floor boards with a coin stuck between two planks
  return cutHR(.04, .016, (x, W, H) => {
    for (let i = 0; i < 3; i++) { const px = i * W / 3; rr(x, px + 3, 2, W / 3 - 6, H - 4, 8); sh(x, ['#c9945a', '#b8864d', '#d1a068'][i], LW2); for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(px + 14, H * (.25 + k * .26)); x.quadraticCurveTo(px + W / 6, H * (.2 + k * .26), px + W / 3 - 14, H * (.28 + k * .26)); x.lineWidth = 3; x.strokeStyle = 'rgba(90,55,25,.45)'; x.stroke(); } }
    x.save(); x.beginPath(); x.arc(W / 3, H * .5, 17, 0, TAU); sh(x, '#f2c230', LW2); x.beginPath(); x.arc(W / 3 - 5, H * .44, 6, 3.3, 4.7); x.lineWidth = 4; x.strokeStyle = '#fff8c8'; x.stroke(); x.restore();
  }, { ay: 1, border: 8 });
}
export function cardboardStack() {   // three stacked cardboard boxes with a dark hole at the bottom left
  return cutHR(.07, .075, (x, W, H) => {
    const bx = (px, py, w, h, col, lab) => { rr(x, px, py, w, h, 8); sh(x, col, LW); x.fillStyle = '#e6c892'; x.fillRect(px + w * .4, py, w * .2, h * .22); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(px + w * .4, py, w * .2, h * .22); if (lab) { x.fillStyle = INK; x.font = `800 ${h * .16}px Fredoka`; x.textAlign = 'center'; x.fillText(lab, px + w * .5, py + h * .62); } };
    bx(W * .04, H * .5, W * .56, H * .5, '#c9945a', '');
    bx(W * .56, H * .62, W * .4, H * .38, '#b8864d', 'KARDUS');
    bx(W * .16, H * .06, W * .5, H * .46, '#d1a068', 'BARANG');
    x.beginPath(); x.moveTo(W * .08, H); x.quadraticCurveTo(W * .08, H * .72, W * .2, H * .72); x.quadraticCurveTo(W * .32, H * .72, W * .32, H); x.closePath(); sh(x, '#2a1a12', LW);
    x.beginPath(); x.ellipse(W * .2, H * .97, W * .12, H * .025, 0, 0, TAU); x.fillStyle = '#5a3b22'; x.fill();
  }, { ay: 1 });
}
export function sleepZ() { return cutHR(.012, .016, (x, W, H) => { x.font = `900 ${H}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.lineJoin = 'round'; x.strokeStyle = INK; x.strokeText('Z', W / 2, H / 2); x.fillStyle = '#7ab0ff'; x.fillText('Z', W / 2, H / 2); }, { ay: 1, border: 8 }); }
export function heartPaper() { return cutHR(.012, .011, (x, W, H) => { x.beginPath(); x.moveTo(W / 2, H * .96); x.bezierCurveTo(-W * .3, H * .4, W * .2, -H * .2, W / 2, H * .3); x.bezierCurveTo(W * .8, -H * .2, W * 1.3, H * .4, W / 2, H * .96); sh(x, '#ff5a7a', LW2); }, { ay: .5, border: 8 }); }

// ================================================================ EPISODE PROPS 2: Kambing Pak RT, kandang, tiang garuk, tiang listrik, bohlam ide
const GOAT = { fur: '#f7f2e8', furS: '#ddd2bb', patch: '#b98a5c', horn: '#e0b457', hornS: '#b88a2c', hoof: '#6b4a2b', ear: '#eaa59c', eye: '#ffd54a', collar: '#e0463a', bell: '#f2c230' };
const curveStroke = (x, pts, w, col) => { x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; for (const [lw, c] of [[w + 10, INK], [w, col]]) { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i + 1 < pts.length; i += 2) x.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); x.lineWidth = lw; x.strokeStyle = c; x.stroke(); } x.restore(); };
function goatDraw(x, W, H, o = {}) {   // side view, faces right
  // tail
  x.beginPath(); x.moveTo(W * .17, H * .5); x.lineTo(W * .08, H * .34); x.lineTo(W * .2, H * .42); x.closePath(); sh(x, GOAT.fur, LW2);
  const leg = (lx, col, dx = 0) => { limb2(x, W * lx, H * .62, W * (lx + dx), H * .9, 19, col); x.beginPath(); x.ellipse(W * (lx + dx), H * .93, W * .035, H * .04, 0, 0, TAU); sh(x, GOAT.hoof, LW2); };
  leg(.28, GOAT.furS, o.lift ? -.09 : 0); leg(.68, GOAT.furS); leg(.2, GOAT.fur, o.lift ? -.05 : 0); leg(.78, GOAT.fur);
  x.beginPath(); x.ellipse(W * .46, H * .55, W * .33, H * .25, -.04, 0, TAU); sh(x, GOAT.fur, LW);
  x.save(); x.clip(); x.beginPath(); x.ellipse(W * .42, H * .5, W * .09, H * .1, .3, 0, TAU); x.fillStyle = GOAT.patch; x.fill(); x.beginPath(); x.ellipse(W * .62, H * .66, W * .07, H * .07, 0, 0, TAU); x.fillStyle = GOAT.patch; x.fill(); x.restore();
  for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(W * (.24 + i * .09), H * .72); x.quadraticCurveTo(W * (.25 + i * .09), H * .77, W * (.23 + i * .09), H * .8); x.lineWidth = 6; x.strokeStyle = GOAT.furS; x.stroke(); }
  const hy = o.low ? .36 : .3;
  limb2(x, W * .64, H * .5, W * .79, H * (hy + .04), H * .2, GOAT.fur);
  // collar + bell
  curveStroke(x, [[W * .7, H * .5], [W * .72, H * .45], [W * .76, H * .43]], 13, GOAT.collar); x.beginPath(); x.arc(W * .72, H * .52, 11, 0, TAU); sh(x, GOAT.bell, LW2);
  // horns
  for (const [a, b] of [[.78, .8], [.86, .88]]) curveStroke(x, [[W * a, H * (hy - .1)], [W * (a - .04), H * (hy - .3)], [W * (a - .1), H * (hy - .3)]], 13, GOAT.horn);
  // ear
  x.save(); x.translate(W * .72, H * (hy - .02)); x.rotate(-.5); x.beginPath(); x.ellipse(0, 0, W * .07, H * .045, 0, 0, TAU); sh(x, GOAT.fur, LW2); x.beginPath(); x.ellipse(0, 0, W * .04, H * .022, 0, 0, TAU); x.fillStyle = GOAT.ear; x.fill(); x.restore();
  // head and snout
  x.beginPath(); x.ellipse(W * .82, H * hy, W * .11, H * .15, .15, 0, TAU); sh(x, GOAT.fur, LW);
  x.beginPath(); x.ellipse(W * .92, H * (hy + .09), W * .07, H * .08, .2, 0, TAU); sh(x, GOAT.furS, LW2);
  x.beginPath(); x.arc(W * .97, H * (hy + .06), 6, 0, TAU); x.fillStyle = '#7a4a3a'; x.fill();
  if (o.mouth === 'open') { x.beginPath(); x.ellipse(W * .93, H * (hy + .13), W * .035, H * .035, .2, 0, TAU); sh(x, '#5a1f1f', 3); x.beginPath(); x.ellipse(W * .93, H * (hy + .145), W * .02, H * .015, 0, 0, TAU); x.fillStyle = '#ff8a8a'; x.fill(); }
  else { x.beginPath(); x.moveTo(W * .88, H * (hy + .13)); x.quadraticCurveTo(W * .92, H * (hy + .15), W * .96, H * (hy + .12)); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); }
  // beard
  x.beginPath(); x.moveTo(W * .88, H * (hy + .15)); x.lineTo(W * .87, H * (hy + .27)); x.lineTo(W * .93, H * (hy + .16)); x.closePath(); sh(x, GOAT.furS, LW2);
  // eye
  if (o.bliss) { x.beginPath(); x.arc(W * .85, H * (hy - .01), 11, Math.PI * 1.1, Math.PI * 1.9); x.lineWidth = 6; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke(); }
  else { x.beginPath(); x.ellipse(W * .85, H * (hy - .02), 11, o.wide ? 12 : 9, 0, 0, TAU); x.fillStyle = GOAT.eye; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.ellipse(W * .853, H * (hy - .02), 7, 3.2, 0, 0, TAU); x.fillStyle = INK; x.fill(); }
  if (o.blush) { x.beginPath(); x.ellipse(W * .8, H * (hy + .07), 10, 6, 0, 0, TAU); x.fillStyle = 'rgba(255,120,120,.5)'; x.fill(); }
}
export function goatStand() { return cutHR(.074, .056, (x, W, H) => goatDraw(x, W, H, { wide: true }), { ay: 1 }); }
export function goatShock() { return cutHR(.074, .056, (x, W, H) => goatDraw(x, W, H, { wide: true, mouth: 'open' }), { ay: 1 }); }
export function goatScratch() { return cutHR(.074, .056, (x, W, H) => goatDraw(x, W, H, { bliss: true, lift: true, blush: true, mouth: 'open' }), { ay: 1 }); }
export function goatPeek() {   // night clue: only a dark head with horns and two gold eyes
  return cutHR(.032, .03, (x, W, H) => {
    const D = '#24284a';
    for (const [a, b] of [[.34, .2], [.66, .8]]) curveStroke(x, [[W * a, H * .42], [W * (a + (b < .5 ? -.12 : .12)), H * .02], [W * (a + (b < .5 ? -.2 : .2)), H * .08]], 12, D);
    x.beginPath(); x.ellipse(W * .5, H * .66, W * .3, H * .3, 0, 0, TAU); sh(x, D, LW);
    for (const ex of [.38, .62]) { x.beginPath(); x.ellipse(W * ex, H * .6, 11, 13, 0, 0, TAU); x.fillStyle = '#ffd54a'; x.fill(); x.beginPath(); x.ellipse(W * ex, H * .6, 6, 3, 0, 0, TAU); x.fillStyle = '#24284a'; x.fill(); }
  }, { ay: 1, border: 8 });
}
export function kandang() {
  return cutHR(.1, .075, (x, W, H) => {
    const back = () => { x.beginPath(); x.moveTo(W * .1, H); x.lineTo(W * .1, H * .42); x.lineTo(W * .9, H * .42); x.lineTo(W * .9, H); x.closePath(); };
    back(); sh(x, '#6b4a2b', LW);
    for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(W * (.1 + i * .1), H * .42); x.lineTo(W * (.1 + i * .1), H); x.lineWidth = 4; x.strokeStyle = '#4a321c'; x.stroke(); }
    x.beginPath(); x.ellipse(W * .5, H * .97, W * .3, H * .06, 0, 0, TAU); sh(x, '#e6c35a', LW2);   // hay
    const roof = () => { x.beginPath(); x.moveTo(0, H * .5); x.lineTo(W / 2, 0); x.lineTo(W, H * .5); x.quadraticCurveTo(W / 2, H * .58, 0, H * .5); x.closePath(); };
    roof(); sh(x, '#cfae62', LW); x.save(); roof(); x.clip(); for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(W * i / 14, 0); x.lineTo(W * i / 14 - 20, H * .55); x.lineWidth = 4; x.strokeStyle = '#a8873a'; x.stroke(); } x.restore();
    for (const px of [.06, .94]) { rr(x, W * px - 9, H * .44, 18, H * .56, 4); sh(x, '#b9824e', LW2); }
    rr(x, W * .08, H * .78, W * .84, 14, 4); sh(x, '#d9a06a', LW2);
    rr(x, W * .3, H * .55, W * .4, H * .14, 8); sh(x, '#fff3d0', LW2); x.fillStyle = '#5a3417'; x.font = '700 40px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('KANDANG', W * .5, H * .62);
  }, { ay: 1 });
}
export function tiangGaruk() {   // the special scratching post: wood pole with a coconut-fibre brush and a rope
  return cutHR(.034, .075, (x, W, H) => {
    x.beginPath(); x.ellipse(W * .5, H * .97, W * .42, H * .03, 0, 0, TAU); sh(x, '#9b6a3a', LW2);
    rr(x, W * .34, H * .04, W * .32, H * .94, 10); sh(x, '#b9824e', LW);
    for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(W * .38, H * (.1 + i * .06)); x.quadraticCurveTo(W * .5, H * (.12 + i * .06), W * .62, H * (.1 + i * .06)); x.lineWidth = 3; x.strokeStyle = '#946238'; x.stroke(); }
    rr(x, W * .22, H * .3, W * .56, H * .3, 12); sh(x, '#7a5230', LW);
    for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(W * (.26 + i * .042), H * .32); x.lineTo(W * (.24 + i * .042), H * .58); x.lineWidth = 4; x.strokeStyle = i % 2 ? '#a9784a' : '#4a321c'; x.stroke(); }
    for (const ty of [.3, .6]) { x.beginPath(); x.moveTo(W * .2, H * ty); x.lineTo(W * .8, H * ty); x.lineWidth = 12; x.strokeStyle = INK; x.stroke(); x.lineWidth = 7; x.strokeStyle = '#e6c892'; x.stroke(); }
    rr(x, W * .28, H * .7, W * .44, H * .12, 6); sh(x, '#fff3d0', LW2); x.fillStyle = '#d9483b'; x.font = '800 30px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GARUK', W * .5, H * .765);
  }, { ay: 1 });
}
export function tiangListrik() {
  return cutHR(.11, .16, (x, W, H) => {
    // wires first (behind)
    for (const [y0, y1] of [[.12, .22], [.15, .26]]) for (const side of [0, 1]) { x.beginPath(); x.moveTo(side ? W * .56 : W * .44, H * y0); x.quadraticCurveTo(side ? W * .8 : W * .2, H * y1 + 10, side ? W : 0, H * (y0 + .02)); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); }
    x.beginPath(); x.moveTo(W * .5, H); x.lineTo(W * .46, H * .04); x.lineTo(W * .54, H * .04); x.lineTo(W * .58, H); x.closePath(); sh(x, '#8a6a46', LW);
    for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(W * .49, H * (.18 + i * .12)); x.lineTo(W * .55, H * (.2 + i * .12)); x.lineWidth = 3; x.strokeStyle = '#5a4128'; x.stroke(); }
    rr(x, W * .22, H * .08, W * .56, H * .035, 5); sh(x, '#6d4f30', LW2);
    for (const px of [.28, .5, .72]) { rr(x, W * px - 6, H * .04, 12, H * .05, 4); sh(x, '#7fd0e8', LW2); }
    x.beginPath(); x.moveTo(W * .5, H * .12); x.lineTo(W * .5, H * .2); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.arc(W * .5, H * .225, 15, 0, TAU); sh(x, '#ffe27a', LW2);
    rr(x, W * .6, H * .5, W * .14, H * .1, 6); sh(x, '#ffd23f', LW2); x.fillStyle = INK; x.font = '900 34px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('⚡', W * .67, H * .553);
  }, { ay: 1 });
}
export function bulbIdea() {
  return cutHR(.024, .03, (x, W, H) => {
    for (let i = 0; i < 9; i++) { const a = -Math.PI + (i / 8) * Math.PI, r0 = W * .42, r1 = W * .58; x.beginPath(); x.moveTo(W * .5 + Math.cos(a) * r0, H * .4 + Math.sin(a) * r0); x.lineTo(W * .5 + Math.cos(a) * r1, H * .4 + Math.sin(a) * r1); x.lineWidth = 7; x.lineCap = 'round'; x.strokeStyle = '#ffb21f'; x.stroke(); }
    x.beginPath(); x.arc(W * .5, H * .4, W * .3, 0, TAU); sh(x, '#fff35a', LW); x.beginPath(); x.arc(W * .4, H * .32, W * .08, 3.3, 4.7); x.lineWidth = 6; x.strokeStyle = '#fff'; x.stroke();
    rr(x, W * .38, H * .68, W * .24, H * .14, 5); sh(x, '#b9b9c4', LW2); rr(x, W * .42, H * .82, W * .16, H * .1, 5); sh(x, '#8f8f9c', LW2);
  }, { ay: .5, border: 8 });
}
export function fenceGhost(wm = .1) {   // dashed outline of where the fence used to stand (lies flat on the ground)
  return cutHR(wm, .018, (x, W, H) => { rr(x, 4, 4, W - 8, H - 8, 10); x.fillStyle = 'rgba(255,255,255,.28)'; x.fill(); x.setLineDash([26, 18]); x.lineWidth = 7; x.strokeStyle = 'rgba(70,45,25,.7)'; x.lineCap = 'round'; x.stroke(); x.setLineDash([]); }, { ay: 0, border: 0, grain: false });
}
