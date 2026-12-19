// New paper-cut props for "Ayam Warga Hilang": coop, chickens, dog, phone camera, basket trap, sandal, paw prints.
import { mulberry, TAU } from './engine/lib.js';
import { sh, crescent, INK, rr } from './engine/paper.js';
import { cutHR, LW, LW2 } from './art.js';

export function kandang(P, o = {}) {   // wooden chicken coop with wire front, open door and a slanted roof
  return cutHR(.105, .072, (x, W, H) => {
    const body = () => { x.beginPath(); x.moveTo(8, H); x.lineTo(8, H * .34); x.lineTo(W - 8, H * .34); x.lineTo(W - 8, H); x.closePath(); };
    crescent(x, body, P.woodS, 0, 26, P.wood); body(); sh(x, null, LW);
    // dark inside + wire mesh
    rr(x, W * .1, H * .46, W * .58, H * .46, 10); sh(x, '#5a4030', LW2);
    x.save(); rr(x, W * .1, H * .46, W * .58, H * .46, 10); x.clip(); x.strokeStyle = 'rgba(235,235,225,.75)'; x.lineWidth = 3.5;
    for (let i = -10; i < 22; i++) { x.beginPath(); x.moveTo(W * .1 + i * 26, H * .44); x.lineTo(W * .1 + i * 26 + 150, H); x.stroke(); x.beginPath(); x.moveTo(W * .1 + i * 26 + 150, H * .44); x.lineTo(W * .1 + i * 26, H); x.stroke(); }
    x.restore();
    rr(x, W * .1, H * .46, W * .58, H * .46, 10); sh(x, null, LW2);
    // little door (open) on the right
    rr(x, W * .74, H * .5, W * .2, H * .42, 8); sh(x, '#3e2c22', LW2);
    x.beginPath(); x.moveTo(W * .74, H * .5); x.lineTo(W * .66, H * .56); x.lineTo(W * .66, H * .94); x.lineTo(W * .74, H * .92); x.closePath(); sh(x, P.woodTop, LW2);
    // roof
    const roof = () => { x.beginPath(); x.moveTo(-6, H * .38); x.lineTo(W * .5, 6); x.lineTo(W + 6, H * .38); x.closePath(); };
    crescent(x, roof, P.roofS, 0, 22, P.roof); roof(); sh(x, null, LW);
    x.strokeStyle = P.roofS; x.lineWidth = 4; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(W * (.5 - i * .09), H * (.38 - i * .052)); x.lineTo(W * (.5 + i * .09), H * (.38 - i * .052)); x.stroke(); }
    // ramp + feet
    x.beginPath(); x.moveTo(W * .74, H * .93); x.lineTo(W * .98, H); x.lineTo(W * .74, H); x.closePath(); sh(x, P.woodTop, LW2);
  }, { ay: 1, ...o });
}
export function ayam(body = '#f4f0e6', shade = '#d8cfbc', wing = '#e3d9c4') {   // one chicken, faces right
  return cutHR(.017, .016, (x, W, H) => {
    const b = () => { x.beginPath(); x.ellipse(W * .46, H * .62, W * .34, H * .28, 0, 0, TAU); };
    b(); crescent(x, b, shade, 0, 12, body); b(); sh(x, null, LW2);
    x.beginPath(); x.moveTo(W * .16, H * .52); x.quadraticCurveTo(W * .02, H * .3, W * .1, H * .14); x.quadraticCurveTo(W * .2, H * .32, W * .3, H * .46); x.closePath(); sh(x, wing, LW2);   // tail
    x.beginPath(); x.ellipse(W * .46, H * .66, W * .16, H * .13, .3, 0, TAU); sh(x, wing, LW2);                                                                             // wing
    x.beginPath(); x.arc(W * .8, H * .32, W * .17, 0, TAU); sh(x, body, LW2);                                                                                               // head
    x.beginPath(); x.moveTo(W * .94, H * .3); x.lineTo(W * 1.04, H * .36); x.lineTo(W * .94, H * .42); x.closePath(); sh(x, '#f2a62b', LW2 - 1);                               // beak
    x.beginPath(); x.arc(W * .74, H * .1, W * .06, 0, TAU); x.arc(W * .82, H * .08, W * .06, 0, TAU); x.fillStyle = '#e03a30'; x.fill();                                    // comb
    x.beginPath(); x.arc(W * .84, H * .3, 4, 0, TAU); x.fillStyle = INK; x.fill();
    x.lineCap = 'round'; x.strokeStyle = '#f2a62b'; x.lineWidth = 6; for (const lx of [.4, .56]) { x.beginPath(); x.moveTo(W * lx, H * .86); x.lineTo(W * lx, H); x.stroke(); }
  }, { ay: 1 });
}
export function anjing() {   // small brown dog, tongue out, floppy ears, faces right
  return cutHR(.032, .026, (x, W, H) => {
    const b = () => { x.beginPath(); x.ellipse(W * .46, H * .62, W * .34, H * .22, 0, 0, TAU); };
    b(); crescent(x, b, '#a87038', 0, 14, '#d29a5e'); b(); sh(x, null, LW);
    x.beginPath(); x.moveTo(W * .14, H * .56); x.quadraticCurveTo(W * -.04, H * .3, W * .08, H * .12); x.lineWidth = 20; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); x.lineWidth = 11; x.strokeStyle = '#d29a5e'; x.stroke();   // wagging tail
    x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 17; for (const lx of [.3, .46, .62]) { x.beginPath(); x.moveTo(W * lx, H * .8); x.lineTo(W * lx, H * .98); x.stroke(); }
    x.strokeStyle = '#d29a5e'; x.lineWidth = 9; for (const lx of [.3, .46, .62]) { x.beginPath(); x.moveTo(W * lx, H * .8); x.lineTo(W * lx, H * .98); x.stroke(); }
    x.beginPath(); x.ellipse(W * .74, H * .34, W * .2, H * .24, 0, 0, TAU); sh(x, '#d29a5e', LW);                                   // head
    x.beginPath(); x.ellipse(W * .88, H * .42, W * .12, H * .12, 0, 0, TAU); sh(x, '#f3dcb8', LW2);                                 // muzzle
    x.beginPath(); x.arc(W * .96, H * .38, 6, 0, TAU); x.fillStyle = INK; x.fill();                                                  // nose
    x.beginPath(); x.ellipse(W * .9, H * .55, 6, 11, 0, 0, TAU); sh(x, '#ee6f86', LW2 - 2);                                          // tongue
    x.beginPath(); x.ellipse(W * .6, H * .26, W * .08, H * .2, .3, 0, TAU); sh(x, '#8a5a2a', LW2);                                  // floppy ear
    x.beginPath(); x.arc(W * .78, H * .28, 5, 0, TAU); x.fillStyle = INK; x.fill();                                                  // eye
  }, { ay: 1 });
}
export function ponselKamera() {   // old phone propped on a stick, red REC dot
  return cutHR(.016, .036, (x, W, H) => {
    x.beginPath(); x.moveTo(W * .5, H * .5); x.lineTo(W * .5, H); x.lineWidth = 22; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); x.lineWidth = 12; x.strokeStyle = '#8a5a2f'; x.stroke();
    rr(x, W * .08, 4, W * .84, H * .5, 12); sh(x, '#2e3340', LW);
    rr(x, W * .18, H * .08, W * .64, H * .3, 6); sh(x, '#7ec8e8', LW2 - 1);
    x.beginPath(); x.arc(W * .5, H * .46, 6, 0, TAU); sh(x, '#aab', 3);
    x.beginPath(); x.arc(W * .8, H * .1, 8, 0, TAU); sh(x, '#ff3b30', LW2 - 2);
  }, { ay: 1 });
}
export function keranjang() {   // wicker basket (used as the observation trap), mouth down, prop stick
  return cutHR(.03, .026, (x, W, H) => {
    const b = () => { x.beginPath(); x.moveTo(W * .04, H); x.bezierCurveTo(W * .02, H * .3, W * .24, 0, W * .5, 0); x.bezierCurveTo(W * .76, 0, W * .98, H * .3, W * .96, H); x.closePath(); };
    crescent(x, b, '#b8863c', 0, 16, '#e0b060'); b(); sh(x, null, LW);
    x.save(); b(); x.clip(); x.strokeStyle = '#a0702c'; x.lineWidth = 4;
    for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, H * (i / 9)); x.quadraticCurveTo(W / 2, H * (i / 9) - 14, W, H * (i / 9)); x.stroke(); }
    for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(W * .5, 0); x.quadraticCurveTo(W * (.5 + (i - 4) * .15), H * .5, W * (.5 + (i - 4) * .2), H); x.stroke(); }
    x.restore();
    x.beginPath(); x.arc(W * .5, 4, 14, Math.PI, 0); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); x.lineWidth = 5; x.strokeStyle = '#8a5a2f'; x.stroke();   // handle
  }, { ay: 1 });
}
export function umpan() {   // bait: a small bowl of food
  return cutHR(.012, .008, (x, W, H) => { x.beginPath(); x.moveTo(W * .05, H * .3); x.quadraticCurveTo(W * .5, H * 1.2, W * .95, H * .3); x.closePath(); sh(x, '#e8704a', LW2 - 1); for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(W * (.3 + i * .14), H * .22, 6, 0, TAU); x.fillStyle = '#f2c14e'; x.fill(); } }, { ay: 1 });
}
export function sandal() {   // flip-flop belonging to Pak RT
  return cutHR(.014, .0075, (x, W, H) => {
    x.beginPath(); x.ellipse(W * .5, H * .6, W * .46, H * .34, 0, 0, TAU); sh(x, '#2a6fb0', LW);
    x.beginPath(); x.moveTo(W * .42, H * .5); x.lineTo(W * .26, H * .1); x.lineTo(W * .6, H * .1); x.closePath(); sh(x, '#f2c14e', LW2 - 1);
  }, { ay: 1 });
}
export function jejakKaki() {   // small paw prints along the ground
  return cutHR(.024, .01, (x, W, H) => {
    const paw = (cx, cy, s) => { x.fillStyle = 'rgba(70,45,30,.7)'; x.beginPath(); x.ellipse(cx, cy + 4 * s, 9 * s, 7 * s, 0, 0, TAU); x.fill(); for (const [dx, dy] of [[-9, -6], [-3, -11], [4, -11], [10, -6]]) { x.beginPath(); x.ellipse(cx + dx * s, cy + dy * s, 3.6 * s, 4.4 * s, 0, 0, TAU); x.fill(); } };
    paw(W * .12, H * .62, 1.2); paw(W * .38, H * .35, 1.2); paw(W * .62, H * .66, 1.2); paw(W * .88, H * .38, 1.2);
  }, { border: 0, ay: 1, grain: false });
}
