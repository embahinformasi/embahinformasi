// Desa Konoha in real 3D paper: every asset is a THREE.Group standing on y=0 (centered in x/z), built from thick card-like solids with flat shading and dark paper-cut edge lines.
// Use: import * as V3 from './village3d.js'; scene.add(V3.house(THREE, 'mimi'));  (pass THREE in so the module has no hard dependency)
const C = { leaf: '#4fae52', leaf2: '#7cc86a', leafD: '#3b9142', trunk: '#a8733f', water: '#5fb7e8', rock: '#a9a9b3', snow: '#ffffff', mount: '#4e9a5b', rice: '#b5d94a', wood: '#b9824e', woodTop: '#d9a06a', woodD: '#946238', sand: '#e6c883', edge: '#3a2a1c' };
const mat = (T, col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: .88, metalness: 0, flatShading: true, ...o });
const edged = (T, m, ang = 32) => { m.castShadow = m.receiveShadow = true; m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry, ang), new T.LineBasicMaterial({ color: C.edge }))); return m; };
const box = (T, w, h, d, col, x = 0, y = 0, z = 0, o) => { const m = edged(T, new T.Mesh(new T.BoxGeometry(w, h, d), mat(T, col, o))); m.position.set(x, y + h / 2, z); return m; };
const cyl = (T, rt, rb, h, col, x = 0, y = 0, z = 0, seg = 12, o) => { const m = edged(T, new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat(T, col, o))); m.position.set(x, y + h / 2, z); return m; };
const ball = (T, r, col, x, y, z, sy = 1, det = 1) => { const m = edged(T, new T.Mesh(new T.IcosahedronGeometry(r, det), mat(T, col)), 50); m.scale.y = sy; m.position.set(x, y, z); return m; };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const plane = (T, w, h, tex, x, y, z, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; return m; };
const prism = (T, len, base, h, col, o = .0) => { const s = new T.Shape(); s.moveTo(-base / 2 - o, 0); s.lineTo(base / 2 + o, 0); s.lineTo(0, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); g.translate(0, 0, -len / 2); g.rotateY(Math.PI / 2); return edged(T, new T.Mesh(g, mat(T, col)), 20); };
const stripes = (T, a, b, n = 6) => canvasTex(T, 256, 64, (x, w, h) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(w * i / n, 0, w / n + 1, h); } });
const G = (T) => new T.Group();
// ---------- houses: every building has its OWN design (roof shape, windows, door, extras) ----------
// rt: roof type (tile | thatch | tier | shed | tower)  win: window style (sq2 | round | arch | shutter | grid4 | wide)  dr: door style (plain | arch | double | roller)  porch: 'small' | 'portico'
const HOUSES = {
  antiWarung: { roof: '#e0463a', wall: '#ebcb8d', door: '#3d7fd0', awning: '#e0463a', sign: 'WARUNG IBU ANTI', fence: '#ffffff', rt: 'tile', win: 'shutter', wins: [.6], dx: .79, dr: 'plain' },
  mimi: { roof: '#c8399a', wall: '#f1d9b5', door: '#3d7fd0', fence: '#b9824e', deco: 'chimney', sign: 'RUMAH MIMI', rt: 'tile', dormer: 1, win: 'round', wins: [.16, .72], dx: .43, dr: 'arch' },
  inah: { roof: '#ee5fa8', wall: '#f4f4f0', door: '#3d7fd0', fence: '#ffffff', deco: 'flowers', sign: 'IBU INAH', rt: 'tier', win: 'arch', wins: [.14, .72], dx: .43, dr: 'double' },
  icin: { roof: '#d2a24c', wall: '#d9b98a', door: '#6b8f4e', deco: 'rod', sign: 'MAS ICIN', rt: 'thatch', win: 'round', wins: [.14, .72], dx: .43, dr: 'plain', planks: 1 },
  pakRT: { roof: '#3f6fd0', wall: '#d9dde3', door: '#3f6fd0', sign: 'RT 01', deco: 'mailbox', rt: 'tile', win: 'grid4', wins: [.14, .72], dx: .43, dr: 'plain', porch: 'small' },
  dower: { roof: '#3b82e6', wall: '#e8ecf2', door: '#9aa3b0', sign: 'PAKET', deco: 'parcels', rt: 'shed', win: 'wide', wins: [.2], dx: .52, dr: 'roller' },
  antiRumah: { roof: '#d9573b', wall: '#f6e3c0', door: '#3d7fd0', fence: '#ffffff', sign: 'RUMAH ANTI', rt: 'tile', win: 'shutter', wins: [.14, .72], dx: .43, dr: 'arch' },
  balai: { roof: '#d9473b', wall: '#f2dcc0', door: '#3d7fd0', sign: 'BALAI DESA', deco: 'flag', big: 1, rt: 'tile', win: 'arch', wins: [.12, .24, .66, .78], dx: .43, dr: 'double', porch: 'portico' },
  sd: { roof: '#ec5aa0', wall: '#ffe27a', door: '#3d7fd0', sign: 'SD KONOHA', big: 1, fence: '#ffffff', rt: 'tower', win: 'grid4', wins: [.1, .22, .66, .78], dx: .43, dr: 'arch' },
};
export const houseTypes = Object.keys(HOUSES);
const darker = (T, col, k = .78) => '#' + new T.Color(col).multiplyScalar(k).getHexString();
function drawWin(x, st, cx, W, H, big) {
  const ww = W * (big ? .09 : .14), c = W * cx, wy = H * .32, hh = H * .3, L = c - ww / 2, my = wy + hh / 2;
  x.lineWidth = 8; x.strokeStyle = C.edge; x.fillStyle = '#bfe6ff';
  const bars = (l, t, w, h, v, hz) => { x.beginPath(); if (v) { x.moveTo(l + w / 2, t); x.lineTo(l + w / 2, t + h); } if (hz) { x.moveTo(l, t + h / 2); x.lineTo(l + w, t + h / 2); } x.stroke(); };
  if (st === 'round') { const r = Math.min(ww, hh * 1.1) / 2; x.beginPath(); x.arc(c, my, r, 0, 6.3); x.fill(); x.stroke(); bars(c - r, my - r, r * 2, r * 2, 1, 1); return; }
  if (st === 'arch') { x.beginPath(); x.roundRect(L, wy - H * .05, ww, hh + H * .1, [ww / 2, ww / 2, 8, 8]); x.fill(); x.stroke(); bars(L, wy - H * .05, ww, hh + H * .1, 1, 0); x.beginPath(); x.moveTo(L, my + H * .01); x.lineTo(L + ww, my + H * .01); x.stroke(); return; }
  if (st === 'shutter') { x.fillStyle = '#8a5a2b'; x.beginPath(); x.roundRect(L - ww * .42, wy, ww * .4, hh, 6); x.fill(); x.stroke(); x.beginPath(); x.roundRect(L + ww * 1.02, wy, ww * .4, hh, 6); x.fill(); x.stroke(); x.fillStyle = '#bfe6ff'; x.beginPath(); x.roundRect(L, wy, ww, hh, 8); x.fill(); x.stroke(); bars(L, wy, ww, hh, 1, 0); return; }
  if (st === 'grid4') { x.beginPath(); x.roundRect(L, wy, ww, hh, 6); x.fill(); x.stroke(); bars(L, wy, ww, hh, 1, 1); return; }
  if (st === 'wide') { const w2 = ww * 2.3, l2 = c - w2 / 2; x.beginPath(); x.roundRect(l2, wy, w2, hh, 8); x.fill(); x.stroke(); x.beginPath(); for (let i = 1; i < 4; i++) { x.moveTo(l2 + w2 * i / 4, wy); x.lineTo(l2 + w2 * i / 4, wy + hh); } x.stroke(); x.fillStyle = '#e07a3a'; x.fillRect(l2 - 6, wy + hh, w2 + 12, H * .045); return; }
  x.beginPath(); x.roundRect(L, wy, ww, hh, 8); x.fill(); x.stroke(); bars(L, wy, ww, hh, 1, 0);
}
function drawDoor(x, st, dx, W, H, col) {
  x.lineWidth = 8; x.strokeStyle = C.edge; x.fillStyle = col; const d = W * .14;
  if (st === 'roller') { const w2 = W * .34, l = W * dx; x.fillStyle = '#b4bcc8'; x.beginPath(); x.roundRect(l, H * .3, w2, H * .7, 6); x.fill(); x.stroke(); x.beginPath(); for (let i = 1; i < 8; i++) { x.moveTo(l, H * (.3 + .1 * i)); x.lineTo(l + w2, H * (.3 + .1 * i)); } x.lineWidth = 4; x.stroke(); return; }
  const l = W * dx;
  if (st === 'double') { const w2 = d * 1.5; x.beginPath(); x.roundRect(l - d * .25, H * .26, w2, H * .74, [w2 / 2, w2 / 2, 4, 4]); x.fill(); x.stroke(); x.beginPath(); x.moveTo(l - d * .25 + w2 / 2, H * .26); x.lineTo(l - d * .25 + w2 / 2, H); x.stroke(); x.fillStyle = '#ffd23f'; for (const o of [-.1, .1]) { x.beginPath(); x.arc(l - d * .25 + w2 / 2 + w2 * o, H * .68, 6, 0, 6.3); x.fill(); } return; }
  if (st === 'arch') { x.beginPath(); x.roundRect(l, H * .24, d, H * .76, [d / 2, d / 2, 4, 4]); x.fill(); x.stroke(); }
  else { x.beginPath(); x.roundRect(l, H * .3, d, H * .7, 14); x.fill(); x.stroke(); }
  x.beginPath(); x.arc(l + d * .75, H * .68, 7, 0, 6.3); x.fillStyle = '#ffd23f'; x.fill();
}
function houseBase(T, type = 'mimi', w = .13) {
  const o = HOUSES[type], g = G(T), D = w * .72, wh = w * .4, rh = w * .3;
  if (o.big) w *= 1.25;
  const wallCol = o.wall, ze = D / 2 + D * .08;
  g.add(box(T, w, wh, D, wallCol, 0, 0, 0));
  const slats = (n, dk, thick = .0016) => { const sl = Math.atan2(rh, ze), step = 1 / (n + .2); for (const side of [1, -1]) for (let i = 1; i <= n; i++) { const f = i * step, s2 = box(T, w * 1.13, thick, .0032, dk); s2.position.set(0, wh + rh * (1 - f) + .0012, side * ze * f + side * .0012); s2.rotation.x = side * sl; g.add(s2); } };
  let topY = wh + rh;
  if (o.rt === 'shed') {
    const hh = w * .15, th = Math.atan2(hh, D), len = Math.hypot(hh, D) * 1.16;
    const sh = new T.Shape(); sh.moveTo(-D / 2, 0); sh.lineTo(D / 2, 0); sh.lineTo(D / 2, hh); sh.closePath();
    const wg = new T.ExtrudeGeometry(sh, { depth: w * .98, bevelEnabled: false }); wg.translate(0, 0, -w * .49); wg.rotateY(Math.PI / 2);
    const wm = edged(T, new T.Mesh(wg, mat(T, wallCol)), 20); wm.position.y = wh; g.add(wm);
    const slab = box(T, w * 1.12, .006, len, o.roof, 0, 0, 0); slab.position.set(0, wh + hh / 2 + .004, D * .02); slab.rotation.x = th; g.add(slab);
    for (let i = 1; i < 6; i++) { const sp = (i / 6 - .5) * len * .9, s2 = box(T, w * 1.13, .0014, .003, darker(T, o.roof)); s2.rotation.x = th; s2.position.set(0, wh + hh / 2 + .0075 - sp * Math.sin(th), D * .02 + sp * Math.cos(th)); g.add(s2); }
    topY = wh + hh;
  } else if (o.rt === 'thatch') {
    const r = prism(T, w * 1.14, D, rh * 1.15, o.roof, D * .12); r.position.y = wh; g.add(r);
    const ze2 = D / 2 + D * .12, sl = Math.atan2(rh * 1.15, ze2);
    for (const side of [1, -1]) for (let i = 1; i <= 8; i++) { const f = i / 8.6, s2 = box(T, w * 1.16, .0022, .0026, darker(T, o.roof, .7)); s2.position.set(0, wh + rh * 1.15 * (1 - f) + .0014, side * ze2 * f + side * .0014); s2.rotation.x = side * sl; g.add(s2); }
    const rg = cyl(T, .0055, .0055, w * 1.2, '#8a6a2a', 0, wh + rh * 1.15 - .003, 0, 8); rg.rotation.z = Math.PI / 2; g.add(rg);
    topY = wh + rh * 1.15;
  } else if (o.rt === 'tier') {
    const r = prism(T, w * 1.12, D, rh * .72, o.roof, D * .1); r.position.y = wh; g.add(r); slats(4, darker(T, o.roof));
    const cl = box(T, w * .46, rh * .38, D * .34, wallCol, 0, wh + rh * .72 - .004, 0); g.add(cl);
    const win2 = canvasTex(T, 128, 64, (x, W2, H2) => { x.fillStyle = '#bfe6ff'; x.strokeStyle = C.edge; x.lineWidth = 6; x.beginPath(); x.roundRect(W2 * .2, H2 * .15, W2 * .6, H2 * .7, 8); x.fill(); x.stroke(); }); g.add(plane(T, w * .46, rh * .38, win2, 0, wh + rh * .72 - .004 + rh * .19, D * .17 + .001));
    const r2 = prism(T, w * .62, D * .56, rh * .5, darker(T, o.roof, .9), D * .04); r2.position.y = wh + rh * .72 + rh * .34; g.add(r2);
    g.add(ball(T, .004, '#ffd23f', 0, wh + rh * 1.56 - .002, 0, 1.6, 1)); topY = wh + rh * 1.56;
  } else {
    const r = prism(T, w * 1.12, D, rh, o.roof, D * .08); r.position.y = wh; g.add(r); slats(5, darker(T, o.roof)); g.add(box(T, w * 1.14, w * .018, w * .03, o.roof, 0, wh + rh, 0));
    if (o.rt === 'tower') {
      const tw = w * .2, th2 = w * .26; g.add(box(T, tw, th2, D * .34, wallCol, 0, wh + rh * .55, 0));
      const tr = prism(T, tw * 1.2, D * .4, w * .14, darker(T, o.roof, .9), .002); tr.position.y = wh + rh * .55 + th2; g.add(tr);
      const clk = canvasTex(T, 128, 128, (x) => { x.fillStyle = '#fff8e0'; x.strokeStyle = C.edge; x.lineWidth = 8; x.beginPath(); x.arc(64, 64, 46, 0, 6.3); x.fill(); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(64, 64); x.lineTo(64, 34); x.moveTo(64, 64); x.lineTo(84, 70); x.stroke(); });
      g.add(plane(T, tw * .8, tw * .8, clk, 0, wh + rh * .55 + th2 * .6, D * .17 + .001));
      g.add(cyl(T, .0012, .0012, w * .25, '#d0d0d8', 0, wh + rh * .55 + th2 + w * .14, 0)); const f = box(T, w * .1, w * .035, .001, '#ff3b3b', w * .05, wh + rh * .55 + th2 + w * .14 + w * .17, 0); g.add(f);
      topY = wh + rh * .55 + th2 + w * .14;
    }
    if (o.dormer) {
      const zz = ze * .62, dy = wh + rh * .16, dw = w * .2, dh = w * .13;
      g.add(box(T, dw, dh, ze * .6, wallCol, 0, dy, zz - ze * .3 + .004)); const dr = prism(T, dw * 1.25, ze * .62, w * .08, darker(T, o.roof, .9), .002); dr.position.set(0, dy + dh, zz - ze * .3 + .004); g.add(dr);
      const dwt = canvasTex(T, 128, 128, (x) => { x.fillStyle = '#bfe6ff'; x.strokeStyle = C.edge; x.lineWidth = 8; x.beginPath(); x.roundRect(22, 28, 84, 80, [42, 42, 6, 6]); x.fill(); x.stroke(); x.beginPath(); x.moveTo(64, 28); x.lineTo(64, 108); x.stroke(); }); g.add(plane(T, dw, dh, dwt, 0, dy + dh / 2, zz + ze * .3 + .005));
    }
  }
  const front = canvasTex(T, 512, 256, (x, W, H) => {
    if (o.planks) { x.strokeStyle = 'rgba(90,55,20,.35)'; x.lineWidth = 3; for (let i = 1; i < 16; i++) { x.beginPath(); x.moveTo(W * i / 16, 0); x.lineTo(W * i / 16, H); x.stroke(); } }
    drawDoor(x, o.dr, o.dx, W, H, o.door);
    for (const wx of o.wins) drawWin(x, o.win, wx + (o.big ? .0 : .0) + (o.win === 'wide' ? .0 : .0), W, H, o.big);
  });
  g.add(plane(T, w, wh, front, 0, wh / 2, D / 2 + .0006));
  if (o.porch) {
    const n = o.porch === 'portico' ? 4 : 2, pw = o.porch === 'portico' ? w * .42 : w * .26, pz = D / 2 + w * .1, cx = o.porch === 'portico' ? 0 : (-w / 2 + (o.dx + .07) * w);
    for (let i = 0; i < n; i++) g.add(cyl(T, .0028, .0032, wh * .92, '#f4efe6', cx - pw / 2 + pw * i / (n - 1), 0, pz, 10));
    g.add(box(T, pw + .016, .005, w * .14, o.porch === 'portico' ? '#c9b79a' : darker(T, o.roof, .9), cx, wh * .92, D / 2 + w * .05));
    if (o.porch === 'portico') { const pd = prism(T, pw + .02, w * .14, w * .1, '#e9d9bd', .002); pd.position.set(cx, wh * .92 + .005, D / 2 + w * .05); g.add(pd); }
  }
  if (o.sign) { const t = canvasTex(T, 512, 128, (x, W, H) => { x.fillStyle = '#fff3d0'; x.strokeStyle = C.edge; x.lineWidth = 8; x.beginPath(); x.roundRect(6, 6, W - 12, H - 12, 22); x.fill(); x.stroke(); x.font = '700 64px Fredoka, sans-serif'; { const m = x.measureText(o.sign).width; if (m > W - 50) x.font = '700 ' + Math.floor(64 * (W - 50) / m) + 'px Fredoka, sans-serif'; } x.fillStyle = '#5a3417'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.sign, W / 2, H / 2 + 4); }); g.add(plane(T, w * .44, w * .11, t, type === 'antiWarung' ? -w * .12 : 0, wh - .0075, ze + .003 + (o.porch ? w * .16 : 0))); }
  if (o.awning) { const aw = box(T, w * .6, w * .015, D * .45, '#ffffff', -w * .2, wh * .58, D / 2 + D * .2); aw.material = mat(T, '#ffffff', { map: stripes(T, o.awning, '#ffffff', 7) }); aw.rotation.x = .35; g.add(aw); }
  if (o.fence) { const n = Math.round(w / .012), dX = ((o.dr === 'roller' ? o.dx + .17 : o.dx + .07) - .5) * w, fz = D / 2 + w * .1; for (let i = 0; i < n; i++) { const fx = -w / 2 + w * (i + .5) / n; if (Math.abs(fx - dX) < .0175) continue; g.add(box(T, .004, .014, .003, o.fence, fx, 0, fz)); } const L = dX - .0175 + w / 2, R = w / 2 - dX - .0175; g.add(box(T, L, .003, .003, o.fence, -w / 2 + L / 2, .008, fz), box(T, R, .003, .003, o.fence, w / 2 - R / 2, .008, fz)); for (const sx of [-1, 1]) g.add(box(T, .006, .02, .006, o.fence, dX + sx * .0185, 0, fz)); }
  if (o.deco === 'chimney') { g.add(box(T, w * .07, w * .16, w * .07, '#b8664a', w * .28, wh + rh * .3, 0)); }
  if (o.deco === 'flowers') { const cs = ['#ff6f91', '#ffd23f', '#ffffff', '#ff9a3c']; for (let i = 0; i < 9; i++) g.add(ball(T, .0045, cs[i % 4], -w * .4 + i * w * .1, .006, D / 2 + w * .16, 1, 0)); }
  if (o.deco === 'rod') { const r = cyl(T, .0012, .0018, w * .55, C.wood, w * .55, 0, D / 2); r.rotation.z = -.35; g.add(r); g.add(ball(T, .006, '#5fb7e8', -w * .52, .028, D / 2 + .004, .6, 1)); }
  if (o.deco === 'parcels') { g.add(box(T, .014, .012, .012, '#d9a35a', -w * .45, 0, D / 2 + .012)); g.add(box(T, .011, .009, .01, '#e8b872', -w * .45 + .016, 0, D / 2 + .012)); }
  if (o.deco === 'mailbox') { g.add(cyl(T, .0015, .0015, .022, C.woodD, w * .52, 0, D / 2 + .02)); g.add(box(T, .012, .008, .008, '#ff7a2a', w * .52, .022, D / 2 + .02)); }
  if (o.deco === 'flag') { g.add(cyl(T, .0012, .0012, w * .42, '#d0d0d8', w * .56, 0, D / 2 + w * .08)); const f1 = box(T, w * .12, w * .035, .001, '#ff3b3b', w * .62, w * .42 - w * .07, D / 2 + w * .08), f2 = box(T, w * .12, w * .035, .001, '#ffffff', w * .62, w * .42 - w * .105, D / 2 + w * .08); g.add(f1, f2); }
  return g;
}
export function posRonda(T, w = .12) { const g = G(T); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cyl(T, .003, .003, w * .5, C.woodD, sx * w * .42, 0, sz * w * .28, 8)); g.add(box(T, w * .9, .004, w * .6, C.woodTop, 0, w * .2, 0)); const r = prism(T, w * 1.05, w * .7, w * .28, '#d9473b', w * .06); r.position.y = w * .5; g.add(r); g.add(box(T, w * .8, .006, .012, C.woodD, 0, w * .2 + .004, w * .22)); return g; }
export function pasarStall(T, w = .08, a = '#ffd23f') { const g = G(T); g.add(box(T, w, w * .35, w * .5, C.woodTop, 0, 0, 0)); for (const sx of [-1, 1]) g.add(cyl(T, .002, .002, w * .6, C.woodD, sx * w * .46, 0, -w * .22, 8)); const aw = box(T, w * 1.1, .004, w * .75, '#fff', 0, w * .62, -w * .02); aw.material = mat(T, '#fff', { map: stripes(T, a, '#ffffff', 6) }); aw.rotation.x = -.2; g.add(aw); const cs = ['#ff5b5b', '#ffa43c', '#6fcf6a', '#ffd23f']; for (let i = 0; i < 8; i++) g.add(ball(T, .0075, cs[i % 4], -w * .38 + (i % 4) * w * .25, w * .35 + .007, -w * .1 + (i / 4 | 0) * w * .22, 1, 1)); return g; }
export function kuburan(T, w = .1) { const g = G(T); for (let i = 0; i < 3; i++) { const x = -w * .3 + i * w * .3; g.add(box(T, w * .12, w * .14, .006, '#c9cbd3', x, 0, 0)); const top = cyl(T, w * .06, w * .06, .006, '#c9cbd3', x, w * .14, 0, 12); top.rotation.x = Math.PI / 2; top.position.y = w * .14; g.add(top); } const n = 12; for (let i = 0; i < n; i++) g.add(box(T, .004, .014, .003, '#fff', -w / 2 + w * (i + .5) / n, 0, w * .25)); return g; }
// ---------- plants ----------
export function treeRound(T, h = .12, fall = false) { const g = G(T); g.add(cyl(T, h * .045, h * .06, h * .45, C.trunk, 0, 0, 0, 8)); const c = fall ? '#f0a23a' : C.leaf; g.add(ball(T, h * .24, c, 0, h * .62, 0, .9), ball(T, h * .18, fall ? '#e9922a' : C.leaf2, h * .15, h * .74, h * .06, .9), ball(T, h * .16, c, -h * .16, h * .55, h * .05, .9)); return g; }
export function treePine(T, h = .13) { const g = G(T); g.add(cyl(T, h * .035, h * .045, h * .2, C.trunk, 0, 0, 0, 8)); for (let i = 0; i < 3; i++) { const r = h * (.24 - i * .05), c = edged(T, new T.Mesh(new T.ConeGeometry(r, h * .36, 8), mat(T, i % 2 ? C.leafD : C.leaf)), 40); c.position.y = h * (.28 + i * .22); g.add(c); } return g; }
export function palm(T, h = .14) { const g = G(T); let y = 0; for (let i = 0; i < 6; i++) { const s = cyl(T, h * .026, h * .032, h * .17, C.trunk, Math.sin(i * .22) * h * .07, y, 0, 8); g.add(s); y += h * .15; } for (let i = 0; i < 7; i++) { const f = edged(T, new T.Mesh(new T.ConeGeometry(h * .06, h * .4, 4), mat(T, i % 2 ? C.leaf : C.leafD)), 40); f.position.set(Math.sin(1.5) * h * .07, y, 0); f.rotation.z = Math.PI / 2 - .3 - (i % 2) * .3; f.rotation.y = i / 7 * 6.28; f.translateY(h * .18); g.add(f); } return g; }
export function bambooGrove(T, h = .15) { const g = G(T); [[-.02, .9], [0, 1], [.018, .85], [-.008, .95], [.03, .8]].forEach(([x, k], i) => { const hh = h * k; g.add(cyl(T, .0035, .0035, hh, i % 2 ? '#8fd16a' : '#74c05a', x, 0, (i % 3 - 1) * .008, 8)); for (let j = 1; j < 5; j++) { const r = cyl(T, .0042, .0042, .0015, '#4f9a3c', x, hh * j / 5, (i % 3 - 1) * .008, 8); g.add(r); } g.add(ball(T, .008, C.leaf2, x, hh, (i % 3 - 1) * .008, .5, 0)); }); return g; }
export function bush(T, w = .05) { const g = G(T); g.add(ball(T, w * .35, C.leaf, 0, w * .25, 0, .75), ball(T, w * .25, C.leaf2, w * .3, w * .17, w * .05, .75), ball(T, w * .25, C.leaf, -w * .3, w * .17, 0, .75)); return g; }
export function flowerPatch(T, w = .05) { const g = G(T), cs = ['#ff6f91', '#ffd23f', '#ffffff', '#ff9a3c']; for (let i = 0; i < 9; i++) { const x = -w / 2 + (i % 5) * w / 4, z = (i / 5 | 0) * w * .25 - w * .1; g.add(cyl(T, .0007, .0007, .01, C.leafD, x, 0, z, 5)); g.add(ball(T, .004, cs[i % 4], x, .012, z, 1, 0)); } return g; }
export function rock(T, w = .04) { const g = G(T); const m = edged(T, new T.Mesh(new T.DodecahedronGeometry(w * .5, 0), mat(T, C.rock)), 10); m.scale.set(1, .65, .85); m.position.y = w * .25; g.add(m); return g; }
// ---------- weather ----------
const cloudG = (T, w, col, dark) => { const g = G(T); [[-.3, .0, .26], [0, .08, .34], [.3, .02, .27], [-.08, -.05, .26], [.14, -.04, .24]].forEach(([x, y, r], i) => g.add(ball(T, w * r, i % 2 ? col : dark || col, w * x, w * (y + .2), 0, .7, 2))); return g; };
export function cloud(T, w = .1) { return cloudG(T, w, '#ffffff', '#eef4fb'); }
export function rainCloud(T, w = .1) { return cloudG(T, w, '#8e9bb0', '#7c89a0'); }
export function stormCloud(T, w = .1) { const g = cloudG(T, w, '#5d6578', '#4b5265'); const b = edged(T, new T.Mesh(new T.ConeGeometry(w * .06, w * .25, 4), mat(T, '#ffe14a')), 40); b.position.set(0, -w * .02, w * .1); b.rotation.x = Math.PI; g.add(b); return g; }
export function rain(T, w = .1, h = .1, n = 36) { const g = G(T); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const d = edged(T, new T.Mesh(new T.CapsuleGeometry(.0013, .008, 2, 6), mat(T, C.water)), 90); d.position.set((r() - .5) * w, r() * h, (r() - .5) * w * .5); d.rotation.z = .18; g.add(d); } return g; }
export function puddle(T, w = .04) { const m = edged(T, new T.Mesh(new T.CylinderGeometry(w / 2, w / 2, .0015, 20), mat(T, C.water)), 60); m.position.y = .0008; m.scale.z = .55; const g = G(T); g.add(m); return g; }
export function rainbow(T, w = .2) { const g = G(T), cs = ['#ff5b5b', '#ffa43c', '#ffe14a', '#6fcf6a', '#4fa9ff', '#9b6bff']; cs.forEach((c, i) => { const r = w * (.5 - i * .035), t = edged(T, new T.Mesh(new T.TorusGeometry(r, w * .017, 6, 28, Math.PI), mat(T, c)), 60); g.add(t); }); return g; }
// ---------- landscape ----------
export function mountain(T, w = .3, h = .2) { const g = G(T); const m = edged(T, new T.Mesh(new T.ConeGeometry(w / 2, h, 7, 1), mat(T, C.mount)), 30); m.position.y = h / 2; g.add(m); const cap = edged(T, new T.Mesh(new T.ConeGeometry(w * .17, h * .3, 7, 1), mat(T, C.snow)), 30); cap.position.y = h * .85; g.add(cap); const m2 = edged(T, new T.Mesh(new T.ConeGeometry(w * .3, h * .6, 6, 1), mat(T, '#5aa966')), 30); m2.position.set(w * .3, h * .3, w * .08); g.add(m2); return g; }
export function waterfall(T, w = .09, h = .16) { const g = G(T); for (const [sx, k, col] of [[-.3, 1, C.rock], [.3, .8, '#9a9aa6']]) { const cl = rock(T, w * .3); cl.scale.set(1.15, h * k / (w * .3) * .62, 1.05); cl.position.set(sx * w, h * k * .42, -.005); g.add(cl); const cl2 = rock(T, w * .22); cl2.scale.set(1.1, h * k / (w * .22) * .42, 1); cl2.position.set(sx * w * 1.15, h * k * .28, w * .1); g.add(cl2); } g.add(box(T, w * .26, h * .72, w * .22, '#8a8a96', 0, 0, -w * .06)); const f = box(T, w * .22, h * .9, .006, C.water, 0, h * .02, w * .22, { transparent: true, opacity: .9 }); g.add(f); const p = cyl(T, w * .22, w * .22, .004, '#e9f7ff', 0, 0, w * .26, 14); g.add(p); return g; }
export function riceTerrace(T, w = .2, h = .09) { const g = G(T); for (let i = 0; i < 4; i++) { const t = box(T, w * (1 - i * .16), h * .2, w * .3 * (1 - i * .15), i % 2 ? C.rice : '#c9e26a', 0, i * h * .22, -i * w * .04); g.add(t); } return g; }
export function river(T, w = .4, d = .05) { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.bezierCurveTo(-w * .3, d * 1.2, -w * .1, -d, w * .1, d * .4); s.bezierCurveTo(w * .25, d * 1.2, w * .38, -d * .2, w / 2, d * .3); s.lineTo(w / 2, d * .3 - d * .9); s.bezierCurveTo(w * .38, -d * 1.1, w * .25, d * .3, w * .1, -d * .5); s.bezierCurveTo(-w * .1, -d * 1.9, -w * .3, d * .2, -w / 2, -d * .9); s.closePath(); const g0 = new T.ExtrudeGeometry(s, { depth: .004, bevelEnabled: false }); g0.rotateX(-Math.PI / 2); const m = edged(T, new T.Mesh(g0, mat(T, C.water)), 60); const g = G(T); g.add(m); return g; }
export function bridge(T, w = .12) { const g = G(T), n = 10; for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = (u - .5) * w, y = Math.sin(u * Math.PI) * w * .16; const p = box(T, w / n * 1.05, .004, w * .2, C.woodTop, x, y, 0); p.rotation.z = -Math.cos(u * Math.PI) * .5; g.add(p); if (i % 2 === 0) for (const sz of [-1, 1]) g.add(box(T, .003, .016, .003, C.woodD, x, y + .004, sz * w * .095)); } return g; }
export function dock(T, w = .1) { const g = G(T); g.add(box(T, w, .004, w * .28, C.woodTop, 0, w * .12, 0)); for (let i = 0; i < 4; i++) for (const sz of [-1, 1]) g.add(cyl(T, .0028, .0028, w * .13, C.woodD, -w * .45 + i * w * .3, 0, sz * w * .11, 6)); return g; }
export function pond(T, w = .13) { const g = G(T); const m = edged(T, new T.Mesh(new T.CylinderGeometry(w / 2, w / 2, .004, 24), mat(T, C.water)), 70); m.position.y = .002; m.scale.z = .6; g.add(m); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; g.add(box(T, .004, .013, .004, C.woodTop, Math.cos(a) * w * .5, 0, Math.sin(a) * w * .3)); } [['#ff8a3c', .3], ['#ffd23f', -.2], ['#ff5b5b', .1]].forEach(([c, a], i) => g.add(ball(T, .006, c, Math.cos(a * 6) * w * .25, .005, Math.sin(a * 6) * w * .15, .5, 1))); return g; }
// ---------- props ----------
export function signPost(T, text = 'DESA KONOHA', w = .06) { const g = G(T); g.add(cyl(T, .0025, .0025, w * .8, C.woodD, 0, 0, 0, 6)); const t = canvasTex(T, 512, 160, (x, W, H) => { x.fillStyle = '#fff3d0'; x.strokeStyle = C.edge; x.lineWidth = 9; x.beginPath(); x.roundRect(6, 6, W - 12, H - 12, 24); x.fill(); x.stroke(); x.font = '700 66px Fredoka, sans-serif'; x.fillStyle = '#5a3417'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + 4); }); g.add(box(T, w, w * .28, .004, '#fff3d0', 0, w * .52, 0)); g.add(plane(T, w, w * .28, t, 0, w * .66, .0023)); return g; }
export function lampPost(T, h = .08) { const g = G(T); g.add(cyl(T, .0018, .0022, h, '#555a66', 0, 0, 0, 8)); g.add(ball(T, .006, '#ffe27a', 0, h + .004, 0, 1, 1)); return g; }
export function well(T, w = .035) { const g = G(T); g.add(cyl(T, w * .42, w * .46, w * .5, C.rock, 0, 0, 0, 12)); for (const sx of [-1, 1]) g.add(cyl(T, .0015, .0015, w * .8, C.woodD, sx * w * .38, 0, 0, 6)); const r = prism(T, w * .8, w * .9, w * .3, '#d9473b', .003); r.position.y = w * .8; g.add(r); return g; }
export function flagPole(T, h = .14) { const g = G(T); g.add(cyl(T, .0013, .0015, h, '#d0d0d8', 0, 0, 0, 6)); g.add(box(T, h * .22, h * .06, .001, '#ff3b3b', h * .11, h * .88, 0), box(T, h * .22, h * .06, .001, '#ffffff', h * .11, h * .82, 0)); return g; }
export function fenceRow(T, w = .1, col = '#fff') { const g = G(T), n = Math.round(w / .012); for (let i = 0; i < n; i++) g.add(box(T, .004, .014, .003, col, -w / 2 + w * (i + .5) / n, 0, 0)); g.add(box(T, w, .003, .003, col, 0, .008, 0)); return g; }
export function motorPaket(T) { const g = G(T); for (const x of [-.017, .017]) { const w = edged(T, new T.Mesh(new T.TorusGeometry(.008, .0028, 6, 14), mat(T, '#3a3a44')), 60); w.position.set(x, .01, 0); g.add(w); } g.add(box(T, .034, .006, .008, '#ff7a2a', 0, .012, 0)); g.add(box(T, .008, .012, .007, '#ff7a2a', .012, .018, 0)); g.add(box(T, .014, .013, .012, '#f7c042', -.014, .02, 0)); g.add(cyl(T, .0012, .0012, .012, '#555', .018, .018, 0, 6)); return g; }
export function parcel(T) { const g = G(T); g.add(box(T, .014, .012, .012, '#d9a35a', 0, 0, 0)); g.add(box(T, .0025, .0125, .0125, '#f2d9a0', 0, 0, 0)); return g; }
export function pathTile(T, w = .06) { const m = edged(T, new T.Mesh(new T.CylinderGeometry(w / 2, w / 2, .0015, 14), mat(T, C.sand)), 60); m.position.y = .0008; m.scale.z = .5; const g = G(T); g.add(m); return g; }
// ---------- catalogue + panorama ----------

// =====================================================================
// LIVE HOUSES: same designs, now with lawn, garden, path, steps, flower boxes, lanterns,
// bunting, per-house props and small animations. Call `house.userData.tick(t)` every frame (optional).
// =====================================================================
const LIVE = {
  antiRumah: { fb: '#ff6f91', tree: -1 },
  antiWarung: { fb: '#ff5b5b', tree: 1, smoke: 1 }, mimi: { fb: '#ff6f91', tree: -1, smoke: 1 }, inah: { fb: '#ffd23f', tree: 1 }, icin: { fb: '#ffffff', tree: -1, smoke: 1 },
  pakRT: { fb: '#ff9a3c', tree: 1 }, dower: { tree: -1 }, balai: { tree: 1 }, sd: { tree: -1 },
};
const lampMat = (T) => mat(T, '#ffe27a', { emissive: new T.Color('#ffb73a'), emissiveIntensity: .9 });
const flagTex = (T) => canvasTex(T, 64, 40, (x) => { x.fillStyle = '#ff3b3b'; x.fillRect(0, 0, 64, 20); x.fillStyle = '#ffffff'; x.fillRect(0, 20, 64, 20); });
function waveFlag(T, h, wf, col) { const p = G(T); p.add(cyl(T, .0013, .0015, h, '#d0d0d8', 0, 0, 0, 6)); const f = new T.Mesh(new T.PlaneGeometry(wf, wf * .62, 6, 1), new T.MeshBasicMaterial({ map: flagTex(T), side: T.DoubleSide })); f.position.set(wf / 2 + .001, h - wf * .34, 0); p.add(f); const pos = f.geometry.attributes.position, base = Array.from(pos.array); p.userData.tick = (t) => { for (let i = 0; i < pos.count; i++) { const x = base[i * 3] + wf / 2; pos.setZ(i, Math.sin(t * 5 - x * 120) * .0025 * (x / wf)); } pos.needsUpdate = true; }; return p; }
function bunting(T, x0, x1, y, z, n, cols, sag = .008) { const g = G(T); for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = x0 + (x1 - x0) * u, yy = y - Math.sin(u * Math.PI) * sag; const sh = new T.Shape(); sh.moveTo(-.0045, 0); sh.lineTo(.0045, 0); sh.lineTo(0, -.009); sh.closePath(); const m = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshStandardMaterial({ color: cols[i % cols.length], side: T.DoubleSide, roughness: .9 })); m.position.set(x, yy, z); m.castShadow = true; g.add(m); } const cord = box(T, Math.abs(x1 - x0), .0008, .0008, '#6b4a2a', (x0 + x1) / 2, y - .0004, z); g.add(cord); return g; }
function smokeP(T, x, y, z, n = 4) { const g = G(T), ps = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.IcosahedronGeometry(.007, 1), new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .8, roughness: 1, flatShading: true })); g.add(m); ps.push(m); } g.position.set(x, y, z); g.userData.tick = (t) => { ps.forEach((m, i) => { const u = (t * .22 + i / n) % 1; m.position.set(Math.sin(u * 5 + i) * .004 + u * .012, u * .055, 0); m.scale.setScalar(.5 + u * 1.3); m.material.opacity = .85 * (1 - u); }); }; return g; }
function crate(T, x, y, z, col, fruit) { const g = G(T); g.add(box(T, .024, .011, .015, '#b9824e', x, y, z)); for (let i = 0; i < 6; i++) g.add(ball(T, .0045, fruit[i % fruit.length], x - .008 + (i % 3) * .008, y + .013, z - .003 + (i / 3 | 0) * .006, 1, 1)); return g; }
function potted(T, x, z, col = '#c46a3a', fl = '#ff6f91') { const g = G(T); g.add(cyl(T, .0065, .005, .009, col, x, 0, z, 10)); g.add(ball(T, .0075, C.leaf, x, .013, z, .8)); g.add(ball(T, .0032, fl, x + .003, .019, z + .002, 1, 0), ball(T, .0032, '#ffd23f', x - .003, .017, z + .003, 1, 0)); return g; }

export function house(T, type = 'mimi', w = .13, opt = {}) {
  const g = houseBase(T, type, w), o = HOUSES[type], L = LIVE[type] || {}, ticks = [];
  const w0 = w, W = o.big ? w0 * 1.25 : w0, D = w0 * .72, wh = w0 * .4, rh = w0 * .3, zf = D / 2, sx = (u) => (u - .5) * W;
  const doorX = sx(o.dr === 'roller' ? o.dx + .17 : o.dx + .07), doorW = o.dr === 'roller' ? W * .34 : o.dr === 'double' ? W * .21 : W * .14;
  const add = (...a) => a.forEach((m) => g.add(m));
  if (opt.lot !== false) {
    // lawn: oval paper plot with darker rim, so the house sits on its own little island like on the map
    const lawn = cyl(T, W * .98, W * 1.02, .004, '#a8e07a', 0, -.004, D * .18, 40); lawn.scale.z = .88; lawn.receiveShadow = true; add(lawn);
    const rim = cyl(T, W * 1.0, W * 1.04, .0018, '#8fce6a', 0, -.0058, D * .18, 40); rim.scale.z = .9; add(rim);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3; add(ball(T, .0016, i % 2 ? '#ffd23f' : '#ffffff', Math.cos(a) * W * .88, .0006, D * .18 + Math.sin(a) * D * .78, 1, 0)); }
    // stepping-stone path
    for (let i = 0; i < 6; i++) { const st = cyl(T, .0075, .0075, .0018, i % 2 ? '#e6d3a8' : '#d9c28f', doorX + Math.sin(i * 1.7) * .004 + i * .002, 0, zf + .024 + i * .0165, 12); st.scale.z = .7; add(st); }
  }
  // wall base band + corner trims
  const dk = darker(T, o.wall, .72);
  add(box(T, W * 1.012, .011, D * 1.012, dk, 0, 0, 0));
  for (const sx2 of [-1, 1]) for (const sz of [-1, 1]) add(box(T, .0045, wh, .0045, darker(T, o.wall, .85), sx2 * W / 2, 0, sz * D / 2));
  // eaves trim
  if (o.rt !== 'shed') { const ez = D / 2 + D * (o.rt === 'thatch' ? .12 : o.rt === 'tier' ? .1 : .08) + .0015; for (const sz of [-1, 1]) add(box(T, W * 1.14, .004, .0035, '#fff3d6', 0, wh + .0005, sz * ez)); }
  // window sills / flower boxes / shutters on every front window
  if (o.win !== 'wide') for (const wx of o.wins) {
    const x = sx(wx), big = o.big; const bw = big ? .02 : .028;
    add(box(T, bw + .004, .0032, .008, '#fff3d6', x, wh * .335, zf + .0045));
    if (L.fb) { add(box(T, bw, .008, .008, '#8a5a2b', x, wh * .285, zf + .0055)); for (let i = 0; i < 5; i++) add(ball(T, .0033, i % 2 ? L.fb : '#ffd23f', x - bw * .4 + i * bw * .2, wh * .285 + .011, zf + .0055, 1, 0), ball(T, .0026, C.leaf, x - bw * .4 + i * bw * .2 + .002, wh * .285 + .009, zf + .0075, 1, 0)); }
  }
  // door steps, lantern, pots
  add(box(T, doorW * 1.5, .0035, .011, '#cdbb9c', doorX, 0, zf + .0075), box(T, doorW * 1.25, .0035, .007, '#e0d0b2', doorX, .0035, zf + .006));
  const lamp = ball(T, .0046, '#ffe27a', 0, 0, 0, 1.2, 1); lamp.material = lampMat(T); lamp.position.set(doorX + doorW * .9, wh * .66, zf + .006); add(lamp, box(T, .0012, .01, .0012, '#4a3a2a', doorX + doorW * .9, wh * .66 + .004, zf + .006)); ticks.push((t) => { lamp.material.emissiveIntensity = .75 + Math.sin(t * 4) * .2; });
  if (!o.porch && !(o.dr === 'roller')) { add(potted(T, doorX - doorW * 1.05, zf + .012), potted(T, doorX + doorW * 1.25, zf + .012, '#d9a35a', '#ffffff')); }
  // side windows (depth when seen at an angle)
  const sw = canvasTex(T, 128, 128, (x) => { x.fillStyle = '#bfe6ff'; x.strokeStyle = C.edge; x.lineWidth = 8; x.beginPath(); x.roundRect(24, 24, 80, 80, 10); x.fill(); x.stroke(); x.beginPath(); x.moveTo(64, 24); x.lineTo(64, 104); x.moveTo(24, 64); x.lineTo(104, 64); x.stroke(); x.fillStyle = '#ff9fb8'; x.beginPath(); x.moveTo(28, 28); x.lineTo(28, 80); x.lineTo(56, 28); x.fill(); x.beginPath(); x.moveTo(100, 28); x.lineTo(100, 80); x.lineTo(72, 28); x.fill(); });
  for (const s of [-1, 1]) { const p = plane(T, wh * .5, wh * .5, sw, s * (W / 2 + .0007), wh * .55, 0, s * Math.PI / 2); add(p); add(box(T, .003, .003, wh * .52, '#fff3d6', s * (W / 2 + .0015), wh * .27, 0)); }
  // trees + bushes
  const tr = treeRound(T, W * .7, false); tr.position.set((L.tree || 1) * W * .7, 0, -D * .05); add(tr);
  for (const [bx, bz, r] of [[-W * .52, zf + .018, .009], [W * .52, zf + .018, .009], [-W * .5, -zf * .6, .011]]) { add(ball(T, r, C.leaf, bx, r * .8, bz, .8, 1), ball(T, r * .7, C.leaf2, bx + r * .8, r * .55, bz + r * .1, .8, 1)); }
  // chimney smoke
  if (L.smoke) { let cx = W * .28, cy = wh + rh * .55; if (type !== 'mimi') { add(box(T, W * .07, W * .16, W * .07, '#b8664a', cx, wh + rh * .3, -D * .12)); } const sm = smokeP(T, cx, cy + W * .1, type === 'mimi' ? 0 : -D * .12); add(sm); ticks.push(sm.userData.tick); }
  // ------- per house character -------
  if (type === 'antiWarung') {
    add(crate(T, -W * .38, 0, zf + D * .22, '#b9824e', ['#ff5b5b', '#ffa43c', '#6fcf6a']), crate(T, -W * .12, 0, zf + D * .22, '#b9824e', ['#ffd23f', '#ff9a3c']));
    const bs = bunting(T, -W * .5, W * .1, wh * .59 - .0008, zf + D * .42, 7, ['#ffd23f', '#3d7fd0', '#ffffff', '#ff5b5b'], .004); add(bs);
    const bulbs = []; for (let i = 0; i < 7; i++) { const b = ball(T, .0026, '#ffe27a', -W * .48 + i * W * .095, wh * .52, zf + D * .43, 1, 0); b.material = lampMat(T); add(b); bulbs.push(b); } ticks.push((t) => bulbs.forEach((b, i) => { b.material.emissiveIntensity = .6 + .5 * Math.max(0, Math.sin(t * 5 + i)); }));
    const fl = waveFlag(T, W * .36, W * .14); fl.position.set(W * .55, wh * .75, D * .12); add(fl); ticks.push(fl.userData.tick);
    add(box(T, .03, .016, .002, '#2c3e3a', W * .34, .03, zf + .007), plane(T, .03, .016, canvasTex(T, 128, 64, (x) => { x.fillStyle = '#2c3e3a'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#fff'; x.font = '700 22px Fredoka'; x.textAlign = 'center'; x.fillText('BUKA!', 64, 28); x.font = '700 16px Fredoka'; x.fillText('Gorengan', 64, 52); }), W * .34, .03, zf + .0085));
  }
  if (type === 'mimi') {
    const line = G(T); line.position.set(W * .62, 0, D * .02); for (const z of [-D * .38, D * .38]) line.add(cyl(T, .0015, .0015, .042, C.woodD, 0, 0, z, 6)); line.add(box(T, .0012, .0012, D * .76, '#d8d8d8', 0, .04, 0)); const cl = []; ['#ffd23f', '#3d7fd0', '#ff6f91', '#ffffff', '#6fcf6a'].forEach((c, i) => { const p = box(T, .001, .011, .008, c, 0, .029, -D * .3 + i * D * .15); line.add(p); cl.push(p); }); add(line); ticks.push((t) => cl.forEach((p, i) => { p.rotation.x = Math.sin(t * 3 + i) * .18; }));
    add(box(T, .02, .005, .01, '#8a5a2b', -W * .62, .01, zf + .03), box(T, .016, .002, .008, '#c8399a', -W * .62, .0155, zf + .03)); add(cyl(T, .0012, .0012, .01, C.woodD, -W * .64, 0, zf + .03, 5), cyl(T, .0012, .0012, .01, C.woodD, -W * .6, 0, zf + .03, 5));
  }
  if (type === 'inah') {
    const cs = ['#ff6f91', '#ffd23f', '#ffffff', '#ff9a3c', '#c78bff']; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = -W * .46 + i * W * .115 + r * .004, z = zf + .031 + r * .0055; add(cyl(T, .0007, .0007, .008, C.leafD, x, 0, z, 4), ball(T, .0034, cs[(i + r) % 5], x, .0105, z, 1, 0)); }
    const bp = cyl(T, .0015, .0015, .042, C.woodD, -W * .66, 0, zf * .5, 6); add(bp, box(T, .012, .011, .011, '#ff9a3c', -W * .66, .042, zf * .5), cyl(T, 0, .0092, .007, '#d9473b', -W * .66, .053, zf * .5, 4));
    add(box(T, .03, .003, .009, '#b9824e', W * .64, .011, zf * .6), box(T, .003, .011, .008, '#946238', W * .64 - .012, 0, zf * .6), box(T, .003, .011, .008, '#946238', W * .64 + .012, 0, zf * .6));
  }
  if (type === 'icin') {
    const rk = G(T); rk.position.set(-W * .64, 0, zf * .55); for (const z of [-.02, .02]) rk.add(cyl(T, .0018, .0018, .036, C.woodD, 0, 0, z, 6)); rk.add(box(T, .0025, .0025, .044, C.woodD, 0, .035, 0)); const fs = []; for (let i = 0; i < 4; i++) { const f = ball(T, .0048, i % 2 ? '#ff8a3c' : '#6fb7d9', 0, .026, -.015 + i * .01, 1, 1); f.scale.set(.5, 1.4, 1); rk.add(f); fs.push(f); } add(rk); ticks.push((t) => fs.forEach((f, i) => { f.rotation.z = Math.sin(t * 2.4 + i) * .12; }));
    const nt = G(T); nt.position.set(W * .66, 0, zf * .5); for (const z of [-.022, .022]) nt.add(cyl(T, .0015, .0015, .035, C.woodD, 0, 0, z, 6)); const net = new T.Mesh(new T.PlaneGeometry(.042, .026), new T.MeshBasicMaterial({ map: canvasTex(T, 128, 80, (x) => { x.strokeStyle = '#3a6a8a'; x.lineWidth = 3; for (let i = 0; i < 128; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 80); x.stroke(); } for (let j = 0; j < 80; j += 12) { x.beginPath(); x.moveTo(0, j); x.lineTo(128, j); x.stroke(); } }), transparent: true, side: T.DoubleSide })); net.rotation.y = Math.PI / 2; net.position.set(0, .024, 0); nt.add(net); add(nt);
    add(cyl(T, .007, .0055, .012, '#5b9bd5', W * .3, 0, zf + .028, 12), ball(T, .0048, '#ff8a3c', W * .3, .013, zf + .028, .6, 1));
  }
  if (type === 'pakRT') {
    const fl = waveFlag(T, W * .55, W * .17); fl.position.set(-W * .62, 0, zf * .8); add(fl); ticks.push(fl.userData.tick);
    const nb = G(T); nb.position.set(W * .66, 0, zf + .02); nb.add(cyl(T, .0015, .0015, .028, C.woodD, -.01, 0, 0, 6), cyl(T, .0015, .0015, .028, C.woodD, .01, 0, 0, 6), box(T, .03, .02, .003, '#b9824e', 0, .02, 0)); nb.add(plane(T, .026, .016, canvasTex(T, 128, 80, (x) => { x.fillStyle = '#fff8e0'; x.fillRect(0, 0, 128, 80); x.fillStyle = '#3f6fd0'; x.font = '700 18px Fredoka'; x.textAlign = 'center'; x.fillText('RONDA', 64, 22); for (let i = 0; i < 4; i++) { x.fillStyle = ['#ffd23f', '#ff6f91', '#9fd8f5', '#c8f08a'][i]; x.fillRect(10 + i * 28, 34, 22, 28); } }), 0, .02, .0018)); add(nb);
    add(box(T, .03, .003, .009, '#b9824e', -W * .2, .011, zf + .035), box(T, .003, .011, .008, '#946238', -W * .2 - .012, 0, zf + .035), box(T, .003, .011, .008, '#946238', -W * .2 + .012, 0, zf + .035));
  }
  if (type === 'dower') {
    const mp = motorPaket(T); mp.position.set(W * .74, 0, zf + .03); mp.rotation.y = -.5; mp.scale.setScalar(.95); add(mp);
    for (let i = 0; i < 5; i++) add(box(T, .012 + (i % 2) * .004, .01, .011, i % 2 ? '#d9a35a' : '#e8b872', -W * .42 + (i % 3) * .015, (i / 3 | 0) * .01, zf + .018 + (i % 2) * .004));
    const cap = bunting(T, -W * .5, W * .5, wh + .004, zf + .004, 8, ['#ff7a2a', '#ffffff'], .004); add(cap);
  }
  if (type === 'balai') {
    for (let i = 0; i < 3; i++) add(box(T, W * .52 - i * .012, .0035, .012, '#d9cdb4', 0, i * .0035, zf + w0 * .14 + .008 - i * .004));
    const bt = bunting(T, -W * .46, W * .46, wh + .006, zf + .004, 14, ['#ff3b3b', '#ffffff', '#ffd23f', '#3d7fd0'], .008); add(bt);
    const fl = waveFlag(T, W * .5, W * .16); fl.position.set(-W * .72, 0, zf * .5); add(fl); ticks.push(fl.userData.tick);
    for (const sx2 of [-1, 1]) add(cyl(T, .0075, .006, .011, '#c46a3a', sx2 * W * .34, 0, zf + w0 * .2, 10), ball(T, .0085, C.leaf, sx2 * W * .34, .018, zf + w0 * .2, .8, 1));
  }
  if (type === 'sd') {
    const bt = bunting(T, -W * .46, W * .46, wh + .003, zf + .004, 14, ['#ff6f91', '#ffd23f', '#6fcf6a', '#4fa9ff'], .007); add(bt);
    const sl = G(T); sl.position.set(W * .72, 0, zf * .4); sl.add(box(T, .012, .022, .012, '#ff8a3c', 0, 0, -.018)); const ramp = box(T, .012, .003, .036, '#4fa9ff', 0, .022, 0); ramp.rotation.x = .62; ramp.position.set(0, .0105, .0035); sl.add(ramp); for (const x of [-.007, .007]) sl.add(box(T, .0015, .0015, .026, '#f0f0f0', x, .015, -.004)); add(sl);
    const sw2 = G(T); sw2.position.set(-W * .72, 0, zf * .5); for (const x of [-.02, .02]) { const l1 = cyl(T, .0013, .0013, .036, '#d0d0d8', x, 0, -.006, 5); l1.rotation.x = .25; const l2 = cyl(T, .0013, .0013, .036, '#d0d0d8', x, 0, .006, 5); l2.rotation.x = -.25; sw2.add(l1, l2); } sw2.add(box(T, .042, .0022, .0022, '#d0d0d8', 0, .035, 0)); const seat = G(T); seat.position.set(0, .034, 0); seat.add(box(T, .0012, .022, .0012, '#6b4a2a', -.006, -.022, 0), box(T, .0012, .022, .0012, '#6b4a2a', .006, -.022, 0), box(T, .014, .0022, .006, '#ff3b3b', 0, -.024, 0)); sw2.add(seat); add(sw2); ticks.push((t) => { seat.rotation.x = Math.sin(t * 2.2) * .35; });
  }

  if (type === 'antiRumah') {
    const ball1 = ball(T, .0055, '#ff5b5b', W * .62, .006, zf + .04, 1, 1); add(ball1); ticks.push((t) => { ball1.position.y = .006 + Math.abs(Math.sin(t * 4)) * .012; });
    const tri = G(T); tri.position.set(-W * .66, 0, zf + .03); for (const z of [-.008, .008]) { const w1 = edged(T, new T.Mesh(new T.TorusGeometry(.0052, .0014, 6, 12), mat(T, '#3a3a44')), 60); w1.position.set(0, .0055, z * .0); w1.position.x = z; tri.add(w1); } tri.add(box(T, .02, .003, .006, '#ff7a2a', 0, .008, 0), box(T, .002, .012, .002, '#d0d0d8', .009, .008, 0)); add(tri);
    for (let i = 0; i < 2; i++) add(box(T, .005, .002, .009, i ? '#ff8fb0' : '#4fa9ff', doorX - doorW * .5 + i * .007, .0035 + .0035, zf + .016));
    const chime = G(T); chime.position.set(doorX - doorW * 1.3, wh * .86, zf + .012); for (let i = 0; i < 4; i++) chime.add(cyl(T, .0012, .0012, .006 + i * .0015, '#cfd8e8', -.0045 + i * .003, -.012 - i * .0015, 0, 5)); chime.add(cyl(T, .005, .005, .0012, '#b9824e', 0, 0, 0, 8)); add(chime); ticks.push((t) => { chime.rotation.z = Math.sin(t * 2.6) * .16; });
    const chicks = []; for (let i = 0; i < 3; i++) { const ck = G(T); ck.add(ball(T, .0036, '#ffd84a', 0, .004, 0, 1, 1), ball(T, .0026, '#ffd84a', .003, .0075, 0, 1, 1), box(T, .0018, .001, .001, '#ff8a3c', .0058, .0072, 0)); ck.position.set(-W * .3 + i * .017, 0, zf + .06 + (i % 2) * .012); add(ck); chicks.push(ck); } ticks.push((t) => chicks.forEach((c, i) => { c.rotation.z = Math.max(0, Math.sin(t * 6 + i * 2)) * .5; }));
  }
  g.userData.tick = (t) => ticks.forEach((f) => f(t));
  g.userData.live = true; return g;
}
export const houseOriginal = houseBase;

// =====================================================================
// LIVE LANDMARKS + NATURE (all with optional tick(t)). Names ending in "Hidup"/"Live" are the lively versions.
// =====================================================================
const wtex = (T, a, b, rep = [2, 1], waves = 5) => { const t = canvasTex(T, 256, 128, (x, W, H) => { x.fillStyle = a; x.fillRect(0, 0, W, H); x.strokeStyle = b; x.lineWidth = 6; x.lineCap = 'round'; for (let j = 0; j < waves; j++) { const y = H * (j + .5) / waves; x.beginPath(); for (let i = 0; i <= W; i += 8) { const yy = y + Math.sin(i / W * 6.283 * 2 + j) * 7; i ? x.lineTo(i, yy) : x.moveTo(i, yy); } x.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); return t; };
const gather = (g, ticks) => { g.traverse((o) => { if (o !== g && o.userData && o.userData.tick) ticks.push(o.userData.tick); }); };
const finish = (g, ticks) => { g.userData.tick = (t) => ticks.forEach((f) => f(t)); g.userData.live = true; return g; };
const lawn = (T, g, rx, rz, cx = 0, cz = 0, col = '#a8e07a') => { const a = cyl(T, rx, rx * 1.03, .004, col, cx, -.004, cz, 36); a.scale.z = rz / rx; a.receiveShadow = true; const b = cyl(T, rx * 1.02, rx * 1.06, .0018, '#8fce6a', cx, -.0058, cz, 36); b.scale.z = rz / rx; g.add(a, b); };
function fishMesh(T, col) { const f = G(T); const b = ball(T, .0058, col, 0, 0, 0, 1, 1); b.scale.set(1.7, .85, .7); const tl = edged(T, new T.Mesh(new T.ConeGeometry(.0042, .0075, 3), mat(T, col)), 60); tl.rotation.z = -Math.PI / 2; tl.position.set(-.0105, 0, 0); f.add(b, tl, ball(T, .0007, '#2a1c18', .0075, .0018, .0034, 1, 0), ball(T, .0007, '#2a1c18', .0075, .0018, -.0034, 1, 0)); return f; }
function ripple(T) { const m = new T.Mesh(new T.TorusGeometry(.006, .0007, 6, 20), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 })); m.rotation.x = Math.PI / 2; return m; }
function reed(T, h = .03) { const g = G(T); g.add(cyl(T, .0007, .0009, h, '#6fae4a', 0, 0, 0, 5)); g.add(cyl(T, .0021, .0021, h * .22, '#7a4a2a', 0, h * .78, 0, 6)); return g; }

export function pondHidup(T, w = .14) {
  const g = G(T), ticks = []; const wt = wtex(T, '#5fc0ea', '#aee6fb', [2, 1]);
  const m = edged(T, new T.Mesh(new T.CylinderGeometry(w / 2, w / 2, .004, 28), new T.MeshStandardMaterial({ map: wt, roughness: .35, flatShading: true })), 70); m.position.y = .002; m.scale.z = .62; g.add(m); ticks.push((t) => { wt.offset.set(t * .06, Math.sin(t) * .02); });
  const rim = cyl(T, w / 2 * 1.06, w / 2 * 1.06, .006, '#c7a574', 0, 0, 0, 28); rim.scale.z = .66; rim.material.side = T.BackSide; g.add(rim);
  for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; if (a > 1.2 && a < 1.95) continue; g.add(cyl(T, .0028, .0028, .016 + (i % 3) * .003, i % 2 ? '#c9a24c' : '#b8923c', Math.cos(a) * w * .53, 0, Math.sin(a) * w * .33, 6)); }
  for (const [px, pz, r] of [[-.026, -.01, .009], [.022, .012, .007], [.034, -.012, .006]]) { const p = cyl(T, r, r, .0012, '#4fae52', px, .0045, pz, 8); g.add(p); if (r > .006) g.add(ball(T, .0032, '#ff9fc8', px, .0065, pz, .7, 1)); }
  const cols = ['#ff8a3c', '#ffd23f', '#ff5b5b', '#f4f0e6', '#ff8a3c'], fs = []; cols.forEach((c, i) => { const f = fishMesh(T, c); f.position.y = .0055; g.add(f); fs.push([f, w * (.22 + .07 * (i % 3)), w * (.13 + .04 * (i % 3)), .5 + i * .11, i * 1.3]); });
  ticks.push((t) => fs.forEach(([f, rx, rz, sp, ph]) => { const a = t * sp * (ph > 3 ? -1 : 1) + ph, vx = -Math.sin(a) * rx * (ph > 3 ? -1 : 1), vz = Math.cos(a) * rz * (ph > 3 ? -1 : 1); f.position.x = Math.cos(a) * rx; f.position.z = Math.sin(a) * rz; f.rotation.y = Math.atan2(-vz, vx); f.position.y = .0055 + Math.max(0, Math.sin(t * 1.3 + ph * 3) - .92) * .09; }));
  const rps = [0, 1, 2].map((i) => { const r = ripple(T); r.position.set(-w * .2 + i * w * .2, .0046, (i - 1) * w * .1); g.add(r); return r; });
  ticks.push((t) => rps.forEach((r, i) => { const u = (t * .45 + i / 3) % 1; r.scale.setScalar(.4 + u * 3.2); r.material.opacity = .85 * (1 - u); }));
  const dk = dock(T, w * .55); dk.position.set(w * .52, 0, w * .02); dk.rotation.y = -Math.PI / 2 * .0; dk.scale.set(1, 1, 1); g.add(dk);
  const stool = cyl(T, .005, .005, .008, '#b9824e', w * .62, 0, -.012, 8); g.add(stool);
  const rod = cyl(T, .0007, .0009, .05, '#8a5a34', w * .45, .014, -.004, 5); rod.rotation.z = Math.PI / 2 - .55; rod.position.set(w * .45, .036, -.004); g.add(rod);
  const bob = ball(T, .0021, '#ff3b3b', w * .24, .0055, -.004, 1, 1); g.add(bob); ticks.push((t) => { bob.position.y = .0055 + Math.sin(t * 3) * .0016; });
  g.add(cyl(T, .0035, .0028, .007, '#5b9bd5', w * .58, 0, .018, 10));
  return finish(g, ticks);
}
export function kolamMasIcin(T, w = .14) { const g = G(T), ticks = []; lawn(T, g, w * .85, w * .6, w * .08, 0); const p = pondHidup(T, w); g.add(p); const sp = signPost(T, 'KOLAM MAS ICIN', .05); sp.position.set(-w * .55, 0, w * .26); g.add(sp); for (let i = 0; i < 3; i++) { const r = reed(T, .028 + i * .004); r.position.set(-w * .58 + i * .005, 0, -w * .2 + i * .004); g.add(r); ticks.push((t) => { r.rotation.z = Math.sin(t * 1.6 + i) * .09; }); } g.add(bush(T, .04)); g.children.at(-1).position.set(-w * .7, 0, -w * .05); gather(g, ticks); return finish(g, ticks); }

export function riverHidup(T, w = .4, d = .05) { const g = river(T, w, d), ticks = []; const wt = wtex(T, '#5fb7e8', '#b9ecff', [4, 4], 4), m = g.children[0]; m.material = new T.MeshStandardMaterial({ map: wt, roughness: .35, flatShading: true }); ticks.push((t) => { wt.offset.set(-t * .22, 0); }); for (let i = 0; i < 5; i++) { const r = rock(T, .016 + (i % 3) * .005); r.position.set(-w * .4 + i * w * .2, 0, (i % 2 ? 1 : -1) * d * (.95 + .1 * (i % 3))); g.add(r); } for (let i = 0; i < 6; i++) { const rd = reed(T, .026 + (i % 3) * .005); rd.position.set(-w * .42 + i * w * .17, 0, (i % 2 ? 1 : -1) * d * 1.15); g.add(rd); ticks.push((t) => { rd.rotation.z = Math.sin(t * 1.7 + i) * .1; }); } return finish(g, ticks); }
export function tempatMancing(T, w = .3) {
  const g = G(T), ticks = []; lawn(T, g, w * .62, w * .4, 0, .01, '#a8e07a'); const rv = riverHidup(T, w * 1.2, .035); rv.position.set(0, .0008, -.02); g.add(rv); ticks.push(rv.userData.tick);
  const br = bridge(T, w * .3); br.position.set(w * .14, .001, -.02); br.rotation.y = Math.PI / 2; g.add(br);
  const dk = dock(T, w * .34); dk.position.set(-w * .22, 0, .012); dk.rotation.y = Math.PI / 2 - .2; g.add(dk);
  const rod = cyl(T, .0008, .0011, .06, '#8a5a34', -w * .2, .014, .045, 5); rod.rotation.x = -.9; rod.position.set(-w * .22, .03, .03); g.add(rod); const bob = ball(T, .0023, '#ff3b3b', -w * .22, .004, -.026, 1, 1); g.add(bob); ticks.push((t) => { bob.position.y = .0043 + Math.sin(t * 3.1) * .0017; });
  g.add(cyl(T, .0055, .0055, .008, '#b9824e', -w * .36, 0, .035, 8), cyl(T, .0035, .0028, .007, '#5b9bd5', -w * .3, 0, .05, 10));
  const duck = (x, z, ph) => { const d = G(T); d.add(ball(T, .0055, '#ffe14a', 0, .004, 0, .8, 1), ball(T, .0035, '#ffe14a', .005, .0095, 0, 1, 1), box(T, .003, .0012, .002, '#ff8a3c', .0095, .0092, 0)); d.position.set(x, .003, z); g.add(d); ticks.push((t) => { d.position.y = .003 + Math.sin(t * 2.4 + ph) * .0012; d.position.x = x + Math.sin(t * .5 + ph) * .02; d.rotation.y = Math.cos(t * .5 + ph) > 0 ? 0 : Math.PI; }); }; duck(w * .02, -.03, 0); duck(w * .06, -.012, 2);
  const sp = signPost(T, 'TEMPAT MANCING', .06); sp.position.set(-w * .5, 0, .06); g.add(sp); return finish(g, ticks);
}

export function posRondaHidup(T, w = .12) {
  const g = G(T), ticks = []; lawn(T, g, w * .85, w * .62, 0, w * .08); g.add(posRonda(T, w));
  for (let i = 0; i < 3; i++) g.add(box(T, w * .22 - i * .004, .004, .012, '#cdbb9c', -w * .2, i * .004, w * .36 + (2 - i) * .008 + .01));
  const kt = G(T); kt.position.set(w * .36, w * .47, w * .3); kt.add(cyl(T, .0007, .0007, w * .15, '#6b4a2a', -.006, -w * .15, 0, 4), cyl(T, .0007, .0007, w * .15, '#6b4a2a', .006, -w * .15, 0, 4)); const dr = cyl(T, .0065, .0065, w * .12, '#8a5a2b', 0, -w * .27, 0, 10); dr.rotation.z = Math.PI / 2; kt.add(dr); kt.add(box(T, w * .1, .0015, .003, '#4a2a12', 0, -w * .27 + .005, .0065)); g.add(kt); ticks.push((t) => { kt.rotation.z = Math.sin(t * 2.2) * .13; });
  const lp = ball(T, .0052, '#ffe27a', 0, 0, 0, 1.2, 1); lp.material = lampMat(T); lp.position.set(-w * .3, w * .44, w * .3); g.add(lp, cyl(T, .0007, .0007, .012, '#4a3a2a', -w * .3, w * .44 + .004, w * .3, 4)); ticks.push((t) => { lp.material.emissiveIntensity = .7 + Math.sin(t * 6.1) * .25 + Math.sin(t * 2.3) * .1; });
  g.add(box(T, w * .5, .004, .012, '#b9824e', 0, w * .2 + .014, -w * .2), box(T, .004, .012, .01, '#946238', -w * .22, w * .2 + .004, -w * .2), box(T, .004, .012, .01, '#946238', w * .22, w * .2 + .004, -w * .2));
  const hat = G(T); hat.position.set(w * .1, w * .2 + .004, w * .1); hat.add(cyl(T, .007, .007, .0015, '#e0c070', 0, 0, 0, 12), cyl(T, 0, .006, .006, '#e0c070', 0, .0015, 0, 12)); g.add(hat);
  const pl = plane(T, w * .5, w * .13, canvasTex(T, 256, 64, (x, W, H) => { x.fillStyle = '#fff3d0'; x.strokeStyle = C.edge; x.lineWidth = 8; x.beginPath(); x.roundRect(5, 5, W - 10, H - 10, 14); x.fill(); x.stroke(); x.font = '700 34px Fredoka'; x.fillStyle = '#5a3417'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POS RONDA', W / 2, H / 2 + 2); }), 0, w * .34, w * .31); g.add(pl);
  const bs = bush(T, .045); bs.position.set(-w * .62, 0, w * .2); g.add(bs); const tr = treeRound(T, w * .9); tr.position.set(w * .68, 0, -w * .1); g.add(tr); return finish(g, ticks);
}

export function pasarDesa(T, w = .2) {
  const g = G(T), ticks = []; lawn(T, g, w * .92, w * .6, 0, w * .06, '#e8d9a8');
  const defs = [[-w * .4, -w * .08, '#ffd23f', 'BUAH', ['#ff5b5b', '#ffa43c', '#6fcf6a', '#ffd23f']], [0, w * .08, '#3d7fd0', 'SAYUR', ['#6fcf6a', '#ff8a3c', '#9be36a', '#c78bff']], [w * .4, -w * .06, '#e0463a', 'IKAN', ['#9fd8f5', '#ff8a3c', '#f4f0e6']]];
  defs.forEach(([x, z, col, name, goods], k) => { const st = pasarStall(T, w * .36, col); st.position.set(x, 0, z); g.add(st); const sw = w * .36;
    for (let i = 0; i < 4; i++) { const c = crate(T, x - sw * .3 + i * sw * .2, 0, z + sw * .42, '#b9824e', goods); c.scale.setScalar(.8); g.add(c); }
    const sg = plane(T, sw * .55, sw * .16, canvasTex(T, 128, 40, (xx, W2, H2) => { xx.fillStyle = '#fff3d0'; xx.strokeStyle = C.edge; xx.lineWidth = 6; xx.beginPath(); xx.roundRect(4, 4, W2 - 8, H2 - 8, 10); xx.fill(); xx.stroke(); xx.font = '700 24px Fredoka'; xx.fillStyle = '#5a3417'; xx.textAlign = 'center'; xx.textBaseline = 'middle'; xx.fillText(name, W2 / 2, H2 / 2 + 1); }), x, sw * .19, z + sw * .27); g.add(sg);
    const hang = []; for (let i = 0; i < 4; i++) { const hg = G(T); hg.position.set(x - sw * .38 + i * sw * .25, sw * .7, z + sw * .3); hg.add(cyl(T, .0006, .0006, .012, '#6b4a2a', 0, -.012, 0, 4), ball(T, .0042, goods[i % goods.length], 0, -.016, 0, 1.2, 1)); g.add(hg); hang.push(hg); }
    ticks.push((t) => hang.forEach((h, i) => { h.rotation.z = Math.sin(t * 2.5 + i + k) * .14; }));
    const bl = ball(T, .0028, '#ffe27a', x, sw * .66, z + sw * .35, 1, 0); bl.material = lampMat(T); g.add(bl); ticks.push((t) => { bl.material.emissiveIntensity = .6 + .5 * Math.max(0, Math.sin(t * 4 + k)); });
  });
  const bs = bunting(T, -w * .5, w * .5, w * .27, -w * .22, 14, ['#ffd23f', '#3d7fd0', '#e0463a', '#ffffff'], .012); g.add(bs);
  for (let i = 0; i < 3; i++) { const bk = cyl(T, .007, .0055, .008, '#c9a24c', -w * .08 + i * .016, 0, w * .3, 10); g.add(bk, ball(T, .0055, ['#ff5b5b', '#6fcf6a', '#ffd23f'][i], -w * .08 + i * .016, .01, w * .3, .7, 1)); }
  const tr = treeRound(T, w * .6); tr.position.set(-w * .82, 0, -w * .15); g.add(tr); return finish(g, ticks);
}

export function kuburanHidup(T, w = .1) {
  const g = G(T), ticks = []; lawn(T, g, w * .75, w * .5, 0, 0, '#9ccf7e'); g.add(kuburan(T, w)); g.scale.setScalar(1.5);
  for (let i = 0; i < 3; i++) { const x = -w * .3 + i * w * .3; for (let k = 0; k < 4; k++) g.add(ball(T, .0026, ['#ffffff', '#ffd23f', '#ff6f91', '#ffffff'][k], x - .006 + k * .004, .0022, w * .08 + (k % 2) * .004, 1, 0)); const cd = ball(T, .0022, '#ffe27a', x + .008, .004, w * .1, 1.4, 1); cd.material = lampMat(T); g.add(cd); ticks.push((t) => { cd.material.emissiveIntensity = .6 + Math.sin(t * 7 + i * 2) * .3; cd.scale.y = 1.2 + Math.sin(t * 9 + i) * .25; }); }
  const kb = G(T); kb.position.set(w * .46, 0, -w * .12); kb.add(cyl(T, .0035, .0045, .03, '#8a6a4a', 0, 0, 0, 6)); const cn = G(T); cn.position.y = .034; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; cn.add(ball(T, .0085, i % 2 ? '#fffaf0' : '#fff0f4', Math.cos(a) * .011, .004 * (i % 2), Math.sin(a) * .011, .6, 1)); } cn.add(ball(T, .007, '#4fae52', 0, -.004, 0, .7, 1), ball(T, .0035, '#ffd23f', 0, .006, 0, 1, 0)); kb.add(cn); g.add(kb); ticks.push((t) => { cn.rotation.z = Math.sin(t * 1.4) * .05; });
  const pet = []; for (let i = 0; i < 5; i++) { const p = ball(T, .0016, '#fffaf0', 0, 0, 0, .4, 0); g.add(p); pet.push(p); } ticks.push((t) => pet.forEach((p, i) => { const u = (t * .12 + i / 5) % 1; p.position.set(w * .46 + Math.sin(u * 6 + i) * .01 - u * .05, .034 * (1 - u), -w * .12 + Math.cos(u * 5 + i) * .01 + u * .03); }));
  for (const sx of [-1, 1]) g.add(box(T, .005, .022, .005, '#ffffff', sx * .014, 0, w * .26)); return finish(g, ticks);
}

export function pohonHidup(T, h = .12, kind = 'round') {
  const g = G(T), ticks = []; g.add(cyl(T, h * .04, h * .055, h * .42, C.trunk, 0, 0, 0, 8)); const can = G(T); can.position.y = h * .4;
  if (kind === 'pine') { for (let i = 0; i < 3; i++) { const r = h * (.24 - i * .05), c = edged(T, new T.Mesh(new T.ConeGeometry(r, h * .34, 8), mat(T, i % 2 ? C.leafD : C.leaf)), 40); c.position.y = h * (.1 + i * .17); can.add(c); } }
  else if (kind === 'palm') { for (let i = 0; i < 7; i++) { const f = edged(T, new T.Mesh(new T.ConeGeometry(h * .05, h * .36, 4), mat(T, i % 2 ? C.leaf : C.leafD)), 40); f.position.set(0, h * .12, 0); f.rotation.z = Math.PI / 2 - .35 - (i % 2) * .3; f.rotation.y = i / 7 * 6.28; f.translateY(h * .16); can.add(f); } can.add(ball(T, h * .03, '#8a5a2a', h * .02, h * .1, 0, 1, 1)); }
  else { can.add(ball(T, h * .24, C.leaf, 0, h * .22, 0, .9), ball(T, h * .18, C.leaf2, h * .15, h * .33, h * .06, .9), ball(T, h * .16, C.leaf, -h * .16, h * .14, h * .05, .9)); const lv = []; for (let i = 0; i < 3; i++) { const l = ball(T, h * .018, '#9be36a', 0, 0, 0, .3, 0); g.add(l); lv.push(l); } ticks.push((t) => lv.forEach((l, i) => { const u = (t * .17 + i / 3) % 1; l.position.set(Math.sin(u * 7 + i * 2) * h * .12 + h * .1, h * .55 * (1 - u), Math.cos(u * 5 + i) * h * .1); l.rotation.set(u * 9, u * 5, 0); })); }
  g.add(can); const ph = Math.random() * 6; ticks.push((t) => { can.rotation.z = Math.sin(t * 1.5 + ph) * .035; can.rotation.x = Math.cos(t * 1.1 + ph) * .02; }); return finish(g, ticks);
}
export function cloudHidup(T, w = .1, rain = false) { const g = G(T), ticks = []; const c = rain ? rainCloud(T, w) : cloud(T, w); g.add(c); ticks.push((t) => { c.position.x = Math.sin(t * .3) * w * .25; c.position.y = Math.sin(t * .8) * w * .03; }); if (rain) { const r = rain === true ? null : null; } return finish(g, ticks); }
export function matahari(T, r = .035) { const g = G(T), ticks = []; const disc = edged(T, new T.Mesh(new T.CylinderGeometry(r, r, .006, 24), new T.MeshStandardMaterial({ color: '#ffd84a', emissive: new T.Color('#ffb73a'), emissiveIntensity: .6, flatShading: true })), 60); disc.rotation.x = Math.PI / 2; g.add(disc); const rays = G(T); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = edged(T, new T.Mesh(new T.ConeGeometry(r * .2, r * .5, 3), mat(T, '#ffb73a')), 60); c.position.set(Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4, 0); c.rotation.z = a - Math.PI / 2; rays.add(c); } g.add(rays); ticks.push((t) => { rays.rotation.z = t * .3; const s = 1 + Math.sin(t * 2) * .03; disc.scale.set(s, 1, s); }); return finish(g, ticks); }

export function gunungHidup(T, w = .3, h = .2) {
  const g = G(T), ticks = []; g.add(mountain(T, w, h));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .4, p = pohonHidup(T, h * .22, 'pine'); p.position.set(Math.cos(a) * w * .36, 0, Math.sin(a) * w * .2 + w * .12); g.add(p); ticks.push(p.userData.tick); }
  const cl = cloudHidup(T, w * .3); cl.position.set(0, h * .62, w * .22); g.add(cl); ticks.push(cl.userData.tick);
  const birds = [0, 1, 2].map((i) => { const b = G(T); for (const s of [-1, 1]) { const wg = box(T, .012, .0012, .004, '#3a3a44', s * .006, 0, 0); b.add(wg); } g.add(b); return b; }); ticks.push((t) => birds.forEach((b, i) => { const a = t * .5 + i * 2.1; b.position.set(Math.cos(a) * w * .45, h * (.78 + i * .06), Math.sin(a) * w * .25 + w * .12); b.rotation.y = -a; b.children.forEach((wg, k) => { wg.rotation.z = (k ? -1 : 1) * Math.sin(t * 12 + i) * .5; }); })); return finish(g, ticks);
}
export function airTerjunHidup(T, w = .09, h = .16) {
  const g = G(T), ticks = []; lawn(T, g, w * .9, w * .75, 0, w * .35, '#a8e07a'); for (const [sx, k, col] of [[-.3, 1, C.rock], [.3, .8, '#9a9aa6']]) { const cl = rock(T, w * .3); cl.scale.set(1.15, h * k / (w * .3) * .62, 1.05); cl.position.set(sx * w, h * k * .42, -.005); g.add(cl); const cl2 = rock(T, w * .22); cl2.scale.set(1.1, h * k / (w * .22) * .42, 1); cl2.position.set(sx * w * 1.15, h * k * .28, w * .1); g.add(cl2); } g.add(box(T, w * .26, h * .72, w * .22, '#8a8a96', 0, 0, -w * .06));
  const ft = wtex(T, '#6cc0f0', '#eaf9ff', [1, 3], 3); ft.rotation = Math.PI / 2; const sheet = new T.Mesh(new T.PlaneGeometry(w * .22, h * .72), new T.MeshStandardMaterial({ map: ft, transparent: true, opacity: .92, roughness: .3 })); sheet.position.set(0, h * .38, w * .06); sheet.castShadow = true; g.add(sheet); ticks.push((t) => { ft.offset.set(0, -t * .9); });
  const pool = cyl(T, w * .34, w * .34, .004, '#4db3e6', 0, 0, w * .38, 20); pool.scale.z = .7; const pt = wtex(T, '#4db3e6', '#bfeeff', [1, 1], 3); pool.material = new T.MeshStandardMaterial({ map: pt, roughness: .3 }); g.add(pool); ticks.push((t) => { pt.offset.set(t * .1, t * .05); });
  const mist = []; for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.IcosahedronGeometry(.008, 1), new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .6, roughness: 1, flatShading: true })); g.add(m); mist.push(m); } ticks.push((t) => mist.forEach((m, i) => { const u = (t * .4 + i / 6) % 1; m.position.set(Math.sin(i * 2.1) * w * .16, .006 + u * .05, w * .3); m.scale.setScalar(.6 + u); m.material.opacity = .6 * (1 - u); }));
  const rbs = rainbow(T, w * 1.6); rbs.position.set(0, h * .1, w * .6); rbs.scale.setScalar(.5); rbs.children.forEach((c) => { c.material.transparent = true; c.material.opacity = .65; }); g.add(rbs);
  for (let i = 0; i < 4; i++) { const r = rock(T, .014 + (i % 2) * .006); r.position.set(-w * .36 + i * w * .24, 0, w * .56 + (i % 2) * .01); g.add(r); } return finish(g, ticks);
}
export function sawahHidup(T, w = .2, h = .09) {
  const g = G(T), ticks = []; g.add(riceTerrace(T, w, h)); const rows = [];
  for (let t2 = 0; t2 < 4; t2++) { const tw = w * (1 - t2 * .16), td = w * .3 * (1 - t2 * .15), y = (t2 + 1) * h * .22 - .0002 + (t2 === 0 ? 0 : 0), z = -t2 * w * .04; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const pl = G(T); pl.position.set(-tw * .42 + i * tw * .105, y, z - td * .32 + r * td * .3); const c1 = edged(T, new T.Mesh(new T.ConeGeometry(.0022, .011, 4), mat(T, '#7fbf3a')), 60); c1.position.y = .0055; const c2 = edged(T, new T.Mesh(new T.ConeGeometry(.0015, .009, 4), mat(T, '#c6dd4a')), 60); c2.position.set(.0016, .0045, 0); pl.add(c1, c2); g.add(pl); rows.push([pl, i + r + t2 * 2]); } }
  ticks.push((t) => rows.forEach(([p, k]) => { p.rotation.z = Math.sin(t * 2 - k * .5) * .22; }));
  const sc = G(T); sc.position.set(w * .3, h * .22 + .0002, w * .02); sc.add(cyl(T, .0011, .0011, .03, C.woodD, 0, 0, 0, 5)); const arm = box(T, .03, .0015, .0015, C.woodD, 0, .02, 0); sc.add(arm, ball(T, .0045, '#f0d9a0', 0, .033, 0, 1, 1), cyl(T, .0075, .0075, .0012, '#e0c070', 0, .037, 0, 10), cyl(T, 0, .006, .006, '#e0c070', 0, .0382, 0, 10), box(T, .01, .014, .003, '#e0463a', 0, .012, 0)); g.add(sc); ticks.push((t) => { sc.rotation.z = Math.sin(t * 1.8) * .05; arm.rotation.z = Math.sin(t * 2.4) * .12; });
  const hut = G(T); hut.position.set(-w * .32, h * .44, -w * .1); for (const sx of [-1, 1]) for (const sz of [-1, 1]) hut.add(cyl(T, .0015, .0015, .018, C.woodD, sx * .009, 0, sz * .008, 5)); hut.add(box(T, .02, .0015, .019, C.woodTop, 0, .018, 0)); const hr = prism(T, .024, .022, .01, '#d2a24c', .002); hr.position.y = .0195; hut.add(hr); g.add(hut);
  const bd = [0, 1].map((i) => { const b = G(T); for (const s of [-1, 1]) b.add(box(T, .008, .001, .003, '#fff', s * .004, 0, 0)); g.add(b); return b; }); ticks.push((t) => bd.forEach((b, i) => { const a = t * .7 + i * 3; b.position.set(Math.cos(a) * w * .4, h * 1.25 + Math.sin(a * 2) * .005, Math.sin(a) * w * .15 + .03); b.rotation.y = -a; b.children.forEach((q, k) => { q.rotation.z = (k ? -1 : 1) * Math.sin(t * 14 + i) * .6; }); }));
  return finish(g, ticks);
}
export function bambuHidup(T, h = .15) {
  const g = G(T), ticks = []; lawn(T, g, h * .45, h * .3, 0, 0, '#96d070');
  [[-.034, 0, .95], [.0, .012, 1.05], [.032, -.004, .85]].forEach(([x, z, k], i) => { const b = bambooGrove(T, h * k); b.position.set(x, 0, z); g.add(b); const ph = i * 1.7; ticks.push((t) => { b.rotation.z = Math.sin(t * 1.2 + ph) * .035; b.rotation.x = Math.cos(t * .9 + ph) * .02; }); });
  const ff = []; for (let i = 0; i < 6; i++) { const f = ball(T, .0017, '#e8ff7a', 0, 0, 0, 1, 0); f.material = lampMat(T); g.add(f); ff.push(f); } ticks.push((t) => ff.forEach((f, i) => { f.position.set(Math.sin(t * .6 + i * 2) * h * .3, h * .18 + Math.sin(t * .9 + i) * h * .08, Math.cos(t * .5 + i * 3) * h * .18); f.material.emissiveIntensity = .3 + Math.max(0, Math.sin(t * 3 + i * 2)) * 1.1; }));
  const r = rock(T, .03); r.position.set(.05, 0, .03); g.add(r); const fl = flowerPatch(T, .05); fl.position.set(-.05, 0, .035); g.add(fl); return finish(g, ticks);
}

// -------- whole village (like the map), all lively --------
export function desaKonoha(T) {
  const g = G(T), ticks = [], X = (u) => (u - .5) * 1.18, Z = (v) => (v - .5) * 1.0;
  const base = box(T, 1.34, .008, 1.14, '#9ddb6b', 0, -.008, 0); base.children.forEach(() => { }); g.add(base);
  const put = (o, u, v, ry = 0, s = 1) => { o.position.set(X(u), 0, Z(v)); o.rotation.y = ry; o.scale.multiplyScalar(s); g.add(o); if (o.userData.tick) ticks.push(o.userData.tick); return o; };
  const rv = riverHidup(T, 1.15, .045); rv.rotation.y = 1.15; put(rv, .5, .55); const rv2 = riverHidup(T, .8, .035); put(rv2, .27, .93, .12);
  const pts = [[.5, .36], [.5, .46], [.47, .58], [.46, .72], [.45, .9], [.3, .5], [.17, .48], [.68, .48], [.72, .55], [.3, .33], [.2, .32], [.6, .22]]; pts.forEach(([u, v]) => { const p = pathTile(T, .075); p.position.set(X(u), 0, Z(v)); g.add(p); });
  put(gunungHidup(T, .5, .3), .3, .0, 0); put(airTerjunHidup(T, .16, .26), .86, .1); put(sawahHidup(T, .3, .12), .1, .16); put(bambuHidup(T, .2), .9, .3);
  put(posRondaHidup(T, .13), .6, .17); put(pasarDesa(T, .26), .18, .32); put(kuburanHidup(T, .14), .75, .32);
  put(house(T, 'antiRumah'), .56, .28); put(house(T, 'antiWarung'), .43, .36); put(house(T, 'mimi'), .2, .45); put(house(T, 'inah'), .74, .45); put(house(T, 'balai', .13), .47, .52); put(house(T, 'sd', .13), .73, .62);
  put(house(T, 'icin'), .15, .66); put(kolamMasIcin(T, .16), .16, .76); put(house(T, 'pakRT'), .6, .72); put(house(T, 'dower'), .36, .8); put(tempatMancing(T, .26), .12, .89);
  put(signPost(T, 'DESA KONOHA', .08), .34, .97);
  [[.28, .58, 'round'], [.38, .62, 'pine'], [.9, .5, 'pine'], [.88, .62, 'round'], [.8, .78, 'round'], [.55, .9, 'palm'], [.7, .88, 'pine'], [.62, .08, 'pine'], [.4, .12, 'round'], [.93, .8, 'palm'], [.06, .52, 'round'], [.05, .38, 'round'], [.88, .92, 'round']].forEach(([u, v, k], i) => put(pohonHidup(T, .14 + (i % 3) * .015, k), u, v));
  const sn2 = matahari(T, .05); sn2.position.set(.55, .62, -.5); g.add(sn2); ticks.push(sn2.userData.tick); [[-.35, .55, -.4], [.1, .7, -.5], [.4, .6, -.45]].forEach(([x, y, z]) => { const c = cloudHidup(T, .2); c.position.set(x, y, z); g.add(c); ticks.push(c.userData.tick); });
  return finish(g, ticks);
}
const LIVEMAP = { pondHidup, kolamMasIcin, riverHidup, tempatMancing, posRondaHidup, pasarDesa, kuburanHidup, pohonHidup, cloudHidup, matahari, gunungHidup, airTerjunHidup, sawahHidup, bambuHidup, desaKonoha, signPost, lampPost, well, flagPole, fenceRow, motorPaket, parcel, pathTile, bridge, dock, bush, flowerPatch, rock, rainCloud, stormCloud, rain, puddle, rainbow, pasarStall, kuburan, posRonda };
export const CATALOG = ['house:antiRumah', 'house:antiWarung', 'house:mimi', 'house:inah', 'house:icin', 'house:pakRT', 'house:dower', 'house:balai', 'house:sd', 'posRondaHidup', 'pasarDesa', 'kuburanHidup', 'kolamMasIcin', 'tempatMancing', 'riverHidup', 'pohonHidup', 'cloudHidup', 'matahari', 'gunungHidup', 'airTerjunHidup', 'sawahHidup', 'bambuHidup', 'desaKonoha', 'signPost', 'lampPost', 'well', 'flagPole', 'fenceRow', 'motorPaket', 'parcel', 'pathTile', 'bridge', 'dock', 'bush', 'flowerPatch', 'rock', 'rainCloud', 'stormCloud', 'rain', 'puddle', 'rainbow'];
export function make(T, name) { if (name.startsWith('house:')) return house(T, name.slice(6)); const aliases = { posRonda: 'posRondaHidup', pond: 'kolamMasIcin', river: 'riverHidup', treeRound: 'pohonHidup', treePine: (T2) => pohonHidup(T2, .13, 'pine'), palm: (T2) => pohonHidup(T2, .14, 'palm'), bambooGrove: 'bambuHidup', mountain: 'gunungHidup', waterfall: 'airTerjunHidup', riceTerrace: 'sawahHidup', cloud: 'cloudHidup', pasarStall: 'pasarDesa', kuburan: 'kuburanHidup' }; const a = aliases[name]; if (typeof a === 'function') return a(T); const f = LIVEMAP[a || name] || LIVEMAP[name]; return f(T); }
export function catalog(T, cols = 8) { const g = G(T); CATALOG.forEach((n, i) => { const o = make(T, n); o.position.set(((i % cols) - (cols - 1) / 2) * .3, 0, ((i / cols | 0) - 2) * .25 + .12); g.add(o); }); return g; }
