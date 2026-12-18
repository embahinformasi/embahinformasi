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
export function house(T, type = 'mimi', w = .13) {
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
  if (o.fence) { const n = Math.round(w / .012); for (let i = 0; i < n; i++) g.add(box(T, .004, .014, .003, o.fence, -w / 2 + w * (i + .5) / n, 0, D / 2 + w * .1 + (o.porch ? .0 : 0))); g.add(box(T, w, .003, .003, o.fence, 0, .008, D / 2 + w * .1)); }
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
export function waterfall(T, w = .14, h = .1) {
  const g = G(T), d = w * .45, cols = ['#8e8e9c', '#a9a9b8', '#9a9aa8'];
  g.add(box(T, w * 1.1, h * .38, d * 1.2, cols[0], 0, 0, 0)); g.add(box(T, w * .95, h * .34, d * 1.05, cols[1], 0, h * .38, -d * .05)); g.add(box(T, w * .8, h * .3, d * .9, cols[2], 0, h * .72, -d * .1));
  g.add(box(T, w * .82, h * .035, d * .95, '#6fcf6a', 0, h * 1.02, -d * .1)); g.add(ball(T, w * .1, C.leaf, -w * .26, h * 1.06, -d * .1, .8, 0)); g.add(ball(T, w * .07, C.leaf2, w * .27, h * 1.05, -d * .05, .8, 0));
  const wat = (ww, hh, y, z) => g.add(box(T, ww, hh, .006, C.water, 0, y, z, { transparent: true, opacity: .92 }));
  wat(w * .24, h * .38, 0, d * .6 + .002); wat(w * .22, h * .34, h * .38, d * .525 + .002); wat(w * .2, h * .32, h * .72, d * .45 + .002);
  const pool = cyl(T, w * .34, w * .36, .004, C.water, 0, 0, d * .6 + w * .22, 16); pool.scale.z = .55; g.add(pool);
  for (let i = 0; i < 5; i++) g.add(ball(T, .005, '#ffffff', (i - 2) * w * .07, .006, d * .6 + w * .08 + (i % 2) * .006, .7, 1));
  return g;
}
export function riceTerrace(T, w = .2, h = .09) {
  const g = G(T), n = 4, th = h * .24;
  for (let i = 0; i < n; i++) {
    const ww = w * (1 - i * .08), dd = w * .34, y = i * th, z = -i * w * .27;
    g.add(box(T, ww, th, dd, '#a9794a', 0, y, z));
    const top = canvasTex(T, 256, 64, (x, W, H) => { x.fillStyle = i % 2 ? '#a9dc55' : '#8fd14f'; x.fillRect(0, 0, W, H); x.strokeStyle = i % 2 ? '#6fb23a' : '#7ac23f'; x.lineWidth = 3; for (let k = 1; k < 8; k++) { x.beginPath(); x.moveTo(0, H * k / 8); x.lineTo(W, H * k / 8); x.stroke(); } });
    const p = new T.Mesh(new T.PlaneGeometry(ww * .94, dd * .86), new T.MeshBasicMaterial({ map: top })); p.rotation.x = -Math.PI / 2; p.position.set(0, y + th + .0008, z); g.add(p);
    g.add(box(T, ww, .003, .004, '#8a5f33', 0, y + th, z + dd / 2 - .002)); g.add(box(T, ww, .003, .004, '#8a5f33', 0, y + th, z - dd / 2 + .002)); g.add(box(T, .004, .003, dd, '#8a5f33', -ww / 2 + .002, y + th, z)); g.add(box(T, .004, .003, dd, '#8a5f33', ww / 2 - .002, y + th, z));
  }
  g.add(box(T, .006, .022, .004, '#c98b4a', w * .3, n * th * .6, -w * .1)); g.add(ball(T, .007, '#f5d68a', w * .3, n * th * .6 + .026, -w * .1, .6, 0));
  return g;
}
export function river(T, w = .4, d = .05) { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.bezierCurveTo(-w * .3, d * 1.2, -w * .1, -d, w * .1, d * .4); s.bezierCurveTo(w * .25, d * 1.2, w * .38, -d * .2, w / 2, d * .3); s.lineTo(w / 2, d * .3 - d * .9); s.bezierCurveTo(w * .38, -d * 1.1, w * .25, d * .3, w * .1, -d * .5); s.bezierCurveTo(-w * .1, -d * 1.9, -w * .3, d * .2, -w / 2, -d * .9); s.closePath(); const g0 = new T.ExtrudeGeometry(s, { depth: .004, bevelEnabled: false }); g0.rotateX(-Math.PI / 2); const m = edged(T, new T.Mesh(g0, mat(T, C.water)), 60); const g = G(T); g.add(m); return g; }
export function bridge(T, w = .12) {
  const g = G(T), n = 14, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([(u - .5) * w, Math.sin(u * Math.PI) * w * .14 + .004]); }
  for (const sz of [-1, 1]) {
    for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy); const r = box(T, len * 1.02, .0035, .003, C.woodD, (x0 + x1) / 2, (y0 + y1) / 2 + .015, sz * w * .105); r.rotation.z = Math.atan2(dy, dx); g.add(r); }
    for (let i = 0; i <= n; i += 2) g.add(box(T, .003, .016, .003, C.woodD, pts[i][0], pts[i][1], sz * w * .105));
  }
  for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy); const p = box(T, len * 1.0, .004, w * .24, i % 2 ? C.woodTop : '#c98f5a', (x0 + x1) / 2, (y0 + y1) / 2 - .002, 0); p.rotation.z = Math.atan2(dy, dx); g.add(p); }
  for (const sx of [-1, 1]) g.add(box(T, w * .06, .008, w * .3, C.rock, sx * (w * .5 + w * .02), 0, 0));
  return g;
}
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
export const CATALOG = ['house:antiWarung', 'house:mimi', 'house:inah', 'house:icin', 'house:pakRT', 'house:dower', 'house:balai', 'house:sd', 'posRonda', 'pasarStall', 'kuburan', 'treeRound', 'treePine', 'palm', 'bambooGrove', 'bush', 'flowerPatch', 'rock', 'cloud', 'rainCloud', 'stormCloud', 'rain', 'puddle', 'rainbow', 'mountain', 'waterfall', 'riceTerrace', 'river', 'bridge', 'dock', 'pond', 'signPost', 'lampPost', 'well', 'flagPole', 'fenceRow', 'motorPaket', 'parcel', 'pathTile'];
export function make(T, name) { if (name.startsWith('house:')) return house(T, name.slice(6)); return ({ posRonda, pasarStall, kuburan, treeRound, treePine, palm, bambooGrove, bush, flowerPatch, rock, cloud, rainCloud, stormCloud, rain, puddle, rainbow, mountain, waterfall, riceTerrace, river, bridge, dock, pond, signPost, lampPost, well, flagPole, fenceRow, motorPaket, parcel, pathTile })[name](T); }
export function catalog(T, cols = 8) { const g = G(T); CATALOG.forEach((n, i) => { const o = make(T, n); o.position.set(((i % cols) - (cols - 1) / 2) * .17, 0, ((i / cols | 0) - 2) * .12 + .12); g.add(o); }); return g; }
