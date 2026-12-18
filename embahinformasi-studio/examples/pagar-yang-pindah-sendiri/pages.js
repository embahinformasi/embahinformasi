// Page art for each spread: backdrop ("sky") and ground canvases, 2048 x 1396 each
import { mulberry, TAU } from './engine/lib.js';
import { cv, paperFill, INK } from './engine/paper.js';
import { toneCanvas } from './art.js';
const GW = 2048, GH = 1396;
export const PAL = [
  { name: 'pagi', sky: ['#a9ddff', '#fff1c2'], far: ['#cfe9b8', '#b4dba0'], ground: '#ecd488', path: '#dcbc6e', grass: '#a9d98a', grass2: '#8ec672', hill: ['#b5e39a', '#93cc78'], hill2: ['#a3d98a', '#82c26a'], wall: '#ebcb8d', wallS: '#cfa866', wood: '#b9824e', woodS: '#946238', woodTop: '#d9a06a', jars: ['#e6574a', '#59b36a', '#f2b72f', '#5b9bd5'], awn1: '#e0463a', awn2: '#fff6e6', cloud: '#ffffff', cloudS: '#dbe6f0', trunk: '#a8733f', leaf: '#4fae52', leafS: '#3b9142', roof: '#cfae62', roofS: '#a8873a', dustClean: '#e8d295', dustLine: '#a88a50' },
  { name: 'panik', sky: ['#ff9d92', '#ffd1b8'], far: ['#f3a39a', '#e88a8c'], ground: '#f3a99b', path: '#e68e83', grass: '#f0b3a0', grass2: '#e2958a', hill: ['#f2a8a0', '#dd8888'], hill2: ['#eb9b98', '#d27c80'], wall: '#f3b98f', wallS: '#d99468', wood: '#b9704e', woodS: '#8e4e34', woodTop: '#d98a68', jars: ['#d6393c', '#6a9e6b', '#f2b72f', '#7a8fd0'], awn1: '#c82f45', awn2: '#ffe9e0', cloud: '#ffe3da', cloudS: '#f3b9b0', trunk: '#9a5a44', leaf: '#6a9e60', leafS: '#4f8148', roof: '#d09a64', roofS: '#a87244', dustClean: '#f2c9b5', dustLine: '#b27860' },
  { name: 'hening', sky: ['#a9b6ee', '#e0d4f6'], far: ['#b9bde6', '#a5a8d8'], ground: '#bdb8e8', path: '#a9a4dc', grass: '#a8c0e0', grass2: '#8fa9d4', hill: ['#a9bce6', '#8aa0d6'], hill2: ['#b3b2e6', '#9593d6'], wall: '#cdc2e2', wallS: '#aea0cc', wood: '#8f7ab0', woodS: '#6e5a92', woodTop: '#b3a0d2', jars: ['#d06a82', '#6aa6b8', '#e2b85a', '#8a8ad8'], awn1: '#6d68d0', awn2: '#eeeaff', cloud: '#f2eeff', cloudS: '#cfc8ee', trunk: '#7a6a98', leaf: '#6a9ab0', leafS: '#52809a', roof: '#a99ac8', roofS: '#8478a8', dustClean: '#d5cdf0', dustLine: '#8f86b8' },
  { name: 'ingatan', sky: ['#f3ecd9', '#f3ecd9'], far: ['#e4dcc6', '#d6cdb6'], ground: '#f0e8d2', path: '#e6dcc2', grass: '#e2dbc6', grass2: '#d2cab2', hill: ['#e1dac4', '#cfc7ae'], hill2: ['#dad3bc', '#c6bea6'], wall: '#eadfc4', wallS: '#cfc3a4', wood: '#c9bda0', woodS: '#a99d80', woodTop: '#ddd2b6', jars: ['#d0c8b4', '#bdb5a0', '#c9c0aa', '#b4ac98'], awn1: '#c7bfa9', awn2: '#f6f0e0', cloud: '#fbf7ec', cloudS: '#e2dac6', trunk: '#b8ac90', leaf: '#cfc7ae', leafS: '#b5ad94', roof: '#d6cba9', roofS: '#b9ae8e', dustClean: '#ece3cc', dustLine: '#a99d80', tone: 'graphite' },
  { name: 'ragu', sky: ['#e3cf8a', '#f7eebb'], far: ['#d3c98a', '#bdb878'], ground: '#d9c98a', path: '#c8b673', grass: '#bcc680', grass2: '#a5b36a', hill: ['#c3cc86', '#a5b36a'], hill2: ['#cfc684', '#b6ae68'], wall: '#e2cf96', wallS: '#c4ae72', wood: '#a98650', woodS: '#846435', woodTop: '#c8a468', jars: ['#c4574a', '#6a9a5a', '#e0ad32', '#6a8cb8'], awn1: '#b88428', awn2: '#fff4d2', cloud: '#fff8dc', cloudS: '#ead9a0', trunk: '#8a6a3a', leaf: '#7aa050', leafS: '#5f8240', roof: '#bfa45a', roofS: '#9a8040', dustClean: '#e6d8a2', dustLine: '#a68e50' },
  { name: 'pilihan', sky: ['#8fe0d2', '#ffd6a2'], far: ['#a6e3d3', '#f6c58e'], ground: '#a9e4d6', path: '#8fd5c4', grass: '#8fdac8', grass2: '#76c8b4', hill: ['#8fdcc8', '#6cc4ae'], hill2: ['#f4b97c', '#e09a58'], wall: '#f6d6a2', wallS: '#dcb274', wood: '#b9824e', woodS: '#946238', woodTop: '#d9a06a', jars: ['#e6574a', '#59b36a', '#f2b72f', '#5b9bd5'], awn1: '#2bb5a0', awn2: '#fff6e6', cloud: '#ffffff', cloudS: '#dbeee8', trunk: '#a8733f', leaf: '#4fae7a', leafS: '#3b9163', roof: '#d6a85a', roofS: '#b0863a', dustClean: '#f2d6a2', dustLine: '#a88a50' },
  // 6 malam: night stakeout
  { name: 'malam', stars: true, sky: ['#141a46', '#3a4a8e'], far: ['#27346a', '#202c5a'], ground: '#34447a', path: '#2a3868', grass: '#2e4c78', grass2: '#243f66', hill: ['#2c4478', '#233768'], hill2: ['#313e7c', '#28336a'], wall: '#6c72a8', wallS: '#565c90', wood: '#5a4c80', woodS: '#443a64', woodTop: '#74669c', jars: ['#8a4a78', '#4a8aa0', '#b8a050', '#6a6ac0'], awn1: '#4c58b0', awn2: '#c8cef4', cloud: '#7e8ac4', cloudS: '#5f6aa8', trunk: '#4a4470', leaf: '#2f6e7e', leafS: '#255c6a', roof: '#605a94', roofS: '#4a4680', dustClean: '#bcc2ec', dustLine: '#6f76a8' },
  // 7 lampu: still night sky, but the ground is lit warm by the porch lamp
  { name: 'lampu', stars: true, sky: ['#18204e', '#44559a'], far: ['#2c3c74', '#243262'], ground: '#e3cf8e', path: '#d2ba72', grass: '#a8bd78', grass2: '#8fa862', hill: ['#35588a', '#2a4878'], hill2: ['#3a5a8c', '#2e4a7a'], wall: '#f0d6a0', wallS: '#d2b070', wood: '#b9824e', woodS: '#946238', woodTop: '#d9a06a', jars: ['#e6574a', '#59b36a', '#f2b72f', '#5b9bd5'], awn1: '#e0463a', awn2: '#fff6e6', cloud: '#8e9ad0', cloudS: '#6c78b4', trunk: '#8a5f36', leaf: '#4f9a58', leafS: '#3b8046', roof: '#cfae62', roofS: '#a8873a', dustClean: '#f2dca4', dustLine: '#a88a50' },
];
function hills(x, cols, y0, amp, seed, n = 5) {
  const R = mulberry(seed);
  for (let k = 0; k < 2; k++) {
    x.beginPath(); x.moveTo(0, GH);
    const base = y0 + k * 120;
    for (let i = 0; i <= n * 4; i++) { const u = i / (n * 4); x.lineTo(u * GW, base - Math.sin(u * TAU * (1.2 + k * .6) + seed + k) * amp * (.5 + .5 * Math.sin(u * 9 + k)) - R() * 6); }
    x.lineTo(GW, GH); x.closePath(); x.fillStyle = cols[k]; x.fill();
  }
}
export function skyPage(P, variant) {
  const c = cv(GW, GH), x = c.getContext('2d');
  paperFill(x, GW, GH, P.sky[0], 11 + P.name.length, .05);
  const g = x.createLinearGradient(0, 0, 0, GH); g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]);
  x.globalAlpha = .92; x.fillStyle = g; x.fillRect(0, 0, GW, GH); x.globalAlpha = 1;
  if (variant === 'split') { const g2 = x.createLinearGradient(0, 0, GW, 0); g2.addColorStop(0, 'rgba(143,224,210,.9)'); g2.addColorStop(.5, 'rgba(255,240,205,.5)'); g2.addColorStop(1, 'rgba(255,190,120,.9)'); x.fillStyle = g2; x.fillRect(0, 0, GW, GH); }
  hills(x, P.far, GH * .70, 70, 3);
  if (P.stars) { const Rs = mulberry(77); for (let i = 0; i < 70; i++) { const px = Rs() * GW, py = Rs() * GH * .55, r = 3 + Rs() * 5; x.globalAlpha = .55 + Rs() * .4; x.fillStyle = '#fff6c8'; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); } x.globalAlpha = 1; }
  // paper-cut dashes (birds / grain) for texture
  x.strokeStyle = 'rgba(80,60,40,.18)'; x.lineWidth = 5; const R = mulberry(4);
  for (let i = 0; i < 6; i++) { const px = R() * GW, py = GH * (.15 + R() * .25); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 22, py - 18, px + 44, py); x.quadraticCurveTo(px + 66, py - 18, px + 88, py); x.stroke(); }
  if (P.tone) toneCanvas(c, P.tone);
  return c;
}
export function groundPage(P, variant) {
  const c = cv(GW, GH), x = c.getContext('2d');
  paperFill(x, GW, GH, P.ground, 21 + P.name.length, .07);
  const R = mulberry(8 + P.name.length);
  if (variant === 'split') {
    x.fillStyle = '#9fe0d0'; x.fillRect(0, 0, GW / 2, GH); x.fillStyle = '#f8c48d'; x.fillRect(GW / 2, 0, GW / 2, GH);
    // two paths curving toward the front, left toward the magnifier, right toward the crowd
    for (const [col, sx, ex] of [['#7cc9b6', GW * .33, GW * .16], ['#f0a35e', GW * .67, GW * .84]]) {
      x.beginPath(); x.moveTo(sx - 60, 0); x.bezierCurveTo(sx - 60, GH * .4, ex - 120, GH * .55, ex - 130, GH); x.lineTo(ex + 130, GH); x.bezierCurveTo(ex + 120, GH * .55, sx + 60, GH * .4, sx + 60, 0); x.closePath(); x.fillStyle = col; x.fill(); x.lineWidth = 7; x.strokeStyle = 'rgba(60,40,30,.55)'; x.stroke();
    }
    x.beginPath(); x.moveTo(GW / 2, 0); x.lineTo(GW / 2, GH); x.lineWidth = 8; x.setLineDash([28, 18]); x.strokeStyle = 'rgba(60,40,30,.4)'; x.stroke(); x.setLineDash([]);
  } else {
    // dirt road across the front, grass behind
    x.fillStyle = P.grass; x.beginPath(); x.moveTo(0, 0); x.lineTo(GW, 0); x.lineTo(GW, GH * .48); x.bezierCurveTo(GW * .7, GH * .42, GW * .3, GH * .56, 0, GH * .5); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(0, GH * .5); x.bezierCurveTo(GW * .3, GH * .56, GW * .7, GH * .42, GW, GH * .48); x.lineWidth = 8; x.strokeStyle = 'rgba(70,50,30,.35)'; x.stroke();
    x.fillStyle = P.path; x.beginPath(); x.moveTo(0, GH * .66); x.bezierCurveTo(GW * .3, GH * .72, GW * .7, GH * .58, GW, GH * .64); x.lineTo(GW, GH); x.lineTo(0, GH); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(0, GH * .66); x.bezierCurveTo(GW * .3, GH * .72, GW * .7, GH * .58, GW, GH * .64); x.lineWidth = 8; x.strokeStyle = 'rgba(70,50,30,.3)'; x.stroke();
    for (let i = 0; i < 70; i++) { const px = R() * GW, py = GH * (.7 + R() * .3); x.beginPath(); x.ellipse(px, py, 8 + R() * 14, 5 + R() * 8, 0, 0, TAU); x.fillStyle = 'rgba(90,65,40,.22)'; x.fill(); }
    x.strokeStyle = P.grass2; x.lineWidth = 7; x.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const px = R() * GW, py = GH * (.04 + R() * .42); x.beginPath(); x.moveTo(px - 12, py); x.lineTo(px - 6, py - 24); x.moveTo(px, py); x.lineTo(px + 2, py - 32); x.moveTo(px + 12, py); x.lineTo(px + 12, py - 22); x.stroke(); }
  }
  if (P.tone) toneCanvas(c, P.tone);
  return c;
}
// the ground texture maps x∈[-.22,.22] → 0..GW and z∈[0,.30] → GH..0 (z=0 spine at the top)
