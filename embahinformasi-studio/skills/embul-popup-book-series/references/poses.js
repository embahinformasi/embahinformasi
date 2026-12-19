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
CAST.dowerOjolHijau = CAST.dowerHijau;   // green ojol Dower variant from the Surat Mbah Wiryo chat (both Dower outfits are valid: orange `dower` and green `dowerHijau`, pick per story)
CAST.mbahWiryo = CAST.mbah; CAST.cucuWiryo = CAST.cucu;   // locked in episode 'Surat Mbah Wiryo'
CAST.dudutBarefoot = { ...CAST.dudut, shoe: CAST.dudut.skin };   // Dudut loses his sandals (shoe = skin)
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
