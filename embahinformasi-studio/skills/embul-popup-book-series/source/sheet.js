import * as AA from './art.js';
// the figure canvas now has free room around the 620x960 box; this sheet tool works on the box, so crop it out
const A = {
  ...AA, PW: AA.PW0, PH: AA.PH0,
  drawPerson(g, spec, p) { const t = cv(AA.PW, AA.PH); AA.drawPerson(t.getContext('2d'), spec, p); g.drawImage(t, AA.PADX, AA.PADT, AA.PW0, AA.PH0, 0, 0, AA.PW0, AA.PH0); },
  drawPair(g, ...r) { const t = cv(1000, AA.PH); AA.drawPair(t.getContext('2d'), ...r); g.drawImage(t, 0, AA.PADT, 1000, AA.PH0, 0, 0, 1000, AA.PH0); },
};
import { cv } from './engine/paper.js';
import * as V from './village.js';
import { riderSprite } from './props_cameo.js';
await Promise.all(['700 40px Fredoka','900 40px "Lilita One"'].map(f => document.fonts.load(f, 'Aa?!')));
const W = innerWidth, H = innerHeight, ov = document.getElementById('ov'); ov.width = W; ov.height = H;
const x = ov.getContext('2d'); const mode = new URLSearchParams(location.search).get('sheet');
const P = { wall:'#e9c98a', wallS:'#cfa866', wood:'#b9824e', woodS:'#946238', woodTop:'#d9a06a', jars:['#e6574a','#59b36a','#f2b72f','#5b9bd5'], awn1:'#e0463a', awn2:'#fff6e6', dustClean:'#d9c08a', dustLine:'#9a7a4a', cloud:'#fff', cloudS:'#dbe6f0', trunk:'#a8733f', leaf:'#4fae52', leafS:'#3b9142', roof:'#c9a85a', roofS:'#a8873a' };
window.render = () => {
  x.fillStyle = '#efe3c8'; x.fillRect(0, 0, W, H);
  if (mode === 'desa' || mode === 'desa2') {
    const all = mode === 'desa' ? V.houseTypes.map(t => ['rumah:' + t, () => V.house(t, t === 'balai' || t === 'sd' ? .16 : .13)]).concat([['posRonda', () => V.posRonda()], ['pasarStall', () => V.pasarStall()], ['kuburan', () => V.kuburan()], ['motorPaket', () => V.motorPaket()], ['parcel', () => V.parcel()], ['signPost', () => V.signPost()], ['lampPost', () => V.lampPost()], ['well', () => V.well()], ['flagPole', () => V.flagPole()], ['fenceRow', () => V.fenceRow()], ['pathTile', () => V.pathTile()]])
      : ['treeRound', 'treePine', 'bambooGrove', 'bushRound', 'flowerPatch', 'rock', 'rainCloud', 'stormCloud', 'rainSheet', 'rainDrop', 'puddle', 'rainbow', 'moon', 'mountain', 'waterfall', 'riceTerrace', 'riverPatch', 'bridge', 'dock', 'pond'].map(n => [n, () => V[n]()]);
    const cols = 5, rows = Math.ceil(all.length / cols), cw = W / cols, ch = H / rows;
    x.font = '700 24px Fredoka'; x.textAlign = 'center'; x.fillStyle = '#3a2a1c';
    all.forEach(([n, f], i) => { const it = f(), col = i % cols, row = (i / cols) | 0; const s = Math.min((cw * .86) / it.c.width, (ch * .72) / it.c.height); const dw = it.c.width * s, dh = it.c.height * s; x.fillStyle = '#d7c9a6'; x.fillRect(col * cw + 6, row * ch + 6, cw - 12, ch - 12); x.drawImage(it.c, col * cw + (cw - dw) / 2, row * ch + 14 + (ch * .72 - dh) / 2, dw, dh); x.fillStyle = '#3a2a1c'; x.fillText(n, col * cw + cw / 2, row * ch + ch - 18); });
    return;
  }
  if (mode === 'panorama') {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a9ddff'); g.addColorStop(.45, '#fff1c2'); g.addColorStop(.46, '#a9d98a'); g.addColorStop(1, '#8ec672'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const put = (it, fx, fy, sc = 1, flip) => { const dw = it.w * W * sc, dh = it.h * W * sc; x.save(); x.translate(W * fx, H * fy); if (flip) x.scale(-1, 1); x.drawImage(it.c, -dw * it.ax, -dh * it.ay, dw, dh); x.restore(); };
    put(V.mountain(.5, .3), .22, .46, 1.0); put(V.waterfall(), .82, .46, 1.0); put(V.rainCloud(.14), .12, .05, 1); put(V.rainCloud(.1), .6, .09, 1); put(V.rainbow(.3), .55, .5, 1);
    put(V.riceTerrace(.3, .14), .3, .5, 1); put(V.bambooGrove(.1, .2), .9, .5, 1); put(V.bambooGrove(.08, .16), .97, .52, 1);
    put(V.treeRound(.13, 1), .05, .52, 1); put(V.treePine(.15), .5, .5, 1);
    put(V.posRonda(), .78, .56, 1); put(V.house('mimi'), .12, .62, 1); put(V.house('antiWarung'), .33, .6, 1.1); put(V.pasarStall(.1), .52, .6, 1); put(V.house('inah'), .68, .66, 1);
    put(V.house('balai', .17), .5, .72, 1.1); put(V.flagPole(.12), .59, .72, 1);
    put(V.house('pakRT'), .17, .76, 1); put(V.house('sd', .18), .84, .78, 1.05); put(V.kuburan(.12), .96, .66, 1);
    put(V.riverPatch(.5, .06), .3, .9, 1.3); put(V.bridge(.14), .3, .93, 1); put(V.pond(.16), .1, .84, 1); put(V.house('icin'), .06, .79, 1); put(V.dock(.11), .2, .88, 1);
    put(V.house('dower'), .58, .88, 1); put(V.motorPaket(), .68, .93, 1); put(V.signPost(), .92, .93, 1); put(V.treeRound(.14, 3), .46, .96, 1); put(V.bushRound(), .75, .96, 1); put(V.flowerPatch(), .8, .97, 1);
    return;
  }
  if (mode === 'props') {
    const items = ['catSit', 'catRun', 'catLeap', 'catPlay', 'catInBox', 'cicak', 'bottleCap', 'coin', 'clawMarks', 'plankCoin', 'cardboardStack', 'heartPaper'], cols = 4, rows = 3, cw = W / cols, ch = H / rows;
    x.font = '700 26px Fredoka'; x.textAlign = 'center'; x.fillStyle = '#3a2a1c';
    items.forEach((n, i) => { const it = A[n](), col = i % cols, row = (i / cols) | 0; const s = Math.min((cw * .8) / it.c.width, (ch * .7) / it.c.height) ; const dw = it.c.width * s, dh = it.c.height * s; x.drawImage(it.c, col * cw + (cw - dw) / 2, row * ch + (ch - dh) / 2 - 10, dw, dh); x.fillText(n, col * cw + cw / 2, row * ch + ch - 14); });
    return;
  }
  if (mode === 'kaki') {
    x.font = '700 26px Fredoka'; x.textAlign = 'center'; x.fillStyle = '#3a2a1c';
    const who = ['dudut', 'igit', 'icin', 'pakrt', 'pria', 'embul'], poses = ['jalan', 'jalan', 'lari', 'lari', 'terpeleset'], tms = [.22, .67, .0, .2, .31];
    const cols = poses.length, rows = who.length, cw = W / cols, ch = H / rows;
    who.forEach((w, r) => poses.forEach((n, c) => { const cc = cv(A.PW, A.PH), g = cc.getContext('2d'); A.drawPerson(g, A.CAST[w], A.pose(n, tms[c], A.CAST[w], 1)); const dh = ch * .9, dw = dh * A.PW / A.PH; x.drawImage(cc, c * cw + (cw - dw) / 2, r * ch, dw, dh); if (r === 0) x.fillText(n + ' ' + tms[c], c * cw + cw / 2, 24); }));
    return;
  }
  if (mode === 'icin') {
    x.font = '700 28px Fredoka'; x.textAlign = 'center'; x.fillStyle = '#3a2a1c';
    const names = ['berdiri', 'memancing', 'melempar', 'ikanMakan', 'tarikIkan', 'pamerIkan', 'ikanLepas', 'mancingDuduk', 'tidurMemancing', 'tertawaTerbahak', 'menunjuk', 'tutupMulut', 'lompatGirang', 'terpeleset', 'garukKepala', 'bingung'], cols = 8, rows = Math.ceil(names.length / cols), cw = W / cols, ch = H / rows;
    names.forEach((n, i) => { const c = cv(A.PW, A.PH), g = c.getContext('2d'); const WHO = new URLSearchParams(location.search).get('who') || 'icin'; A.drawPerson(g, A.CAST[WHO], A.pose(n, .31, A.CAST[WHO], 1)); const col = i % cols, row = (i / cols) | 0, dh = ch * .8, dw = dh * A.PW / A.PH; x.drawImage(c, col * cw + (cw - dw) / 2, row * ch + 4, dw, dh); x.fillText(n, col * cw + cw / 2, row * ch + ch - 12); });
    return;
  }
  if (mode === 'pose') {
    x.font = '700 28px Fredoka'; x.textAlign = 'center'; x.fillStyle = '#3a2a1c';
    const names = Object.keys(A.POSE), cols = 7, rows = Math.ceil((names.length + 3) / cols), cw = W / cols, ch = H / (rows + 0);
    const tt = .31;
    names.forEach((n, i) => {
      const c = cv(A.PW, A.PH), g = c.getContext('2d');
      A.drawPerson(g, A.CAST.embul, A.pose(n, tt, A.CAST.embul, 1));
      const col = i % cols, row = (i / cols) | 0, dh = ch * .78, dw = dh * A.PW / A.PH;
      x.drawImage(c, col * cw + (cw - dw) / 2, row * ch + 4, dw, dh);
      x.fillText(n, col * cw + cw / 2, row * ch + ch - 14);
    });
    [['peluk', 'Ibu Anti + Embul', 'ibuAnti', 'embul', .98, .85, 'lembut', 'senang'], ['bisik', 'Ibu Inah + Ibu', 'inah', 'ibu', .95, .94, 'misterius', 'kaget'], ['gandeng', 'Embul + Dudut', 'embul', 'dudut', .85, .62, 'senang', 'tertawa']].forEach(([k, label, a1, b1, sa, sb, fa, fb], j) => {
      const i = names.length + j, c = cv(1000, A.PH), g = c.getContext('2d');
      A.drawPair(g, A.CAST[a1], A.CAST[b1], k, { sa, sb, faceA: A.EXPR[fa], faceB: A.EXPR[fb] });
      const col = i % cols, row = (i / cols) | 0, dh = ch * .78, dw = dh * 1000 / A.PH;
      x.drawImage(c, col * cw + (cw - dw) / 2, row * ch + 4, dw, dh);
      x.fillText(k, col * cw + cw / 2, row * ch + ch - 14);
    });
    return;
  }
  if (mode === 'ojol') {
    x.font = '700 34px Fredoka'; x.textAlign = 'center'; x.fillStyle = '#3a2a1c';
    x.fillText('Dower ojol: dua seragam, satu orang (pilih per cerita)', W / 2, 54);
    [['dowerHijau', 'hijau', 'Seragam HIJAU (dowerHijau)'], ['dower', 'oranye', 'Seragam ORANYE (dower)']].forEach(([k, w, label], i) => {
      const spec = A.CAST[k], hw = W / 2, cx = hw * i + hw / 2;
      const p = cv(A.PW, A.PH); A.drawPerson(p.getContext('2d'), spec, { mouth: 'smile' });
      const ph = H * .36, pw = ph * A.PW / A.PH; x.drawImage(p, cx - pw / 2, 90, pw, ph);
      const r = riderSprite(A, spec, 0, { warna: w }), rh = H * .42, rw = rh * r.width / r.height; x.drawImage(r, cx - rw / 2, H * .5, rw, rh);
      x.fillText(label, cx, H - 24);
    });
    return;
  }
  if (mode === 'cast' || mode === 'expr') {
    x.font = '700 30px Fredoka'; x.textAlign = 'center'; x.fillStyle = '#3a2a1c';
    const items = mode === 'cast'
      ? [['embul','Embul'],['ibuAnti','Ibu Anti'],['dudut','Dudut'],['mimi','Mimi'],['inah','Ibu Inah'],['igit','Igit'],['pakrt','Pak RT'],['bapak','Warga: bapak'],['ibu','Warga: ibu'],['pria','Warga: pria'],['icin','Mas Icin'],['madas','Kakek Madas'],['dower','Dower (kurir paket)'],['gemuk','Warga: gemuk'],['anakL','Anak laki-laki'],['anakP','Anak perempuan'],['balita','Balita'],['balita','Balita duduk'],['balita','Balita digendong']].map(([k, n]) => [A.CAST[k], n === 'Balita duduk' ? { babyPose: 'sit' } : n === 'Balita digendong' ? { babyPose: 'held' } : {}, n])
      : Object.keys(A.EXPR).map(k => [A.CAST.embul, A.EXPR[k], k]);
    const REL = { 'Embul': .85, 'Ibu Anti': 1, 'Dudut': .62, 'Mimi': .97, 'Ibu Inah': .95, 'Igit': .83, 'Pak RT': 1, 'Warga: bapak': .97, 'Warga: ibu': .94, 'Warga: pria': 1.03, 'Warga: gemuk': .94, 'Mas Icin': 1.02, 'Kakek Madas': .96, 'Anak laki-laki': .76, 'Anak perempuan': .76, 'Balita': .5, 'Balita duduk': .5, 'Balita digendong': .5 };
    const cols = 6, cw = W / cols, ch = mode === 'cast' ? H / 3 : H / 4;
    items.forEach(([spec, pose, name], i) => {
      const c = cv(A.PW, A.PH), g = c.getContext('2d'); A.drawPerson(g, spec, { mouth: 'smile', ...pose });
      const col = i % cols, row = (i / cols) | 0, sc = mode === 'cast' ? (REL[name] ?? .9) : 1;
      const dw = mode === 'cast' ? cw * .8 * sc : cw * 1.15, dh = dw * A.PH / A.PW;
      if (mode === 'cast') { const baseY = row * ch + ch - 40; x.drawImage(c, col * cw + (cw - dw) / 2, baseY - dh * .94, dw, dh); }
      else { const hw = cw * .78, hh = hw * 520 / A.PW; x.drawImage(c, 0, 90, A.PW, 520, col * cw + (cw - hw) / 2, row * ch + 14, hw, hh); }
      x.fillText(name, col * cw + cw / 2, row * ch + ch - (mode === 'cast' ? 8 : 18));
    });
    return;
  }
  if (mode === 'people') {
    const poses = [
      {}, { armL: 1.5, foreL: .1, mouth: 'worried', brow: 'worried', sweat: .5, look: [1, 0] },
    ];
    const names = Object.keys(A.CAST);
    names.forEach((n, i) => poses.forEach((p, j) => {
      const c = cv(A.PW, A.PH), cx = c.getContext('2d'); A.drawPerson(cx, A.CAST[n], { walk: j * 1.2, stride: j, mouth: 'smile', ...p, armR: j ? 1.55 : .12 });
      x.drawImage(c, j * 520 + 20, i * 310 + 10, 330, 330 * A.PH / A.PW * .9, );
    }));
  } else {
    let cx = 20, cy = 20, rowH = 0;
    const put = (it, s = 1) => { const w = it.c.width * s, h = it.c.height * s; if (cx + w > W - 10) { cx = 20; cy += rowH + 14; rowH = 0; } x.drawImage(it.c, cx, cy, w, h); cx += w + 14; rowH = Math.max(rowH, h); };
    put(A.warungWall(P), .75); put(A.awning(P), .75); put(A.counter(P), .75); put(A.cashBox(P), 1.5); put(A.doorFrame(P), 1.2); put(A.hangSign(P), 1);
    put(A.bigSign('A', '#2bb5a0', '#1c8c7c'), 1); put(A.bigSign('B', '#f08a24', '#c9690e'), 1); put(A.nameTag('ANIK'), 1.2); put(A.shadowBeast(), 1.6);
    put(A.palm(P, .16, 3), .8); put(A.hut(P, .1, .08, 2), .8); put(A.magnifier(), 1.5); put(A.qMark(), 2); put(A.exclaim(), 2); put(A.bell(), 2); put(A.commentBubble('A atau B?'), 1);
    put(A.sunDisk(P), .8); put(A.paperCloud(P, .06, 1), .8);
    put(A.textSign([{ t: 'FOLLOW', size: 120 }, { t: 'EMBAH INFORMASI', size: 90 }], .09, .05), 1);
  }
};
window.DUR = 1; window.READY = true;
