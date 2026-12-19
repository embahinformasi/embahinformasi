// The six spreads. Each spread = a block of pop-up pieces; pieces rise back-to-front when their spread arrives and fold down when it leaves.
import * as THREE from 'three';
import * as A from './art.js';
import { PAL } from './pages.js';
import { cutMesh, thread } from './engine/cutmesh.js';
import { texOf } from './engine/book.js';
import { seg, ss, back } from './engine/lib.js';
import { TURNS, SPREADS, PM, KIND } from './story.js';

export const RISE = [.2], FOLD = [];
for (let i = 1; i < SPREADS; i++) RISE[i] = TURNS[i - 1][1] - .85;
for (let i = 0; i < SPREADS; i++) FOLD[i] = i < TURNS.length ? TURNS[i][0] : 1e9;

function popper(L, spread, parent, item, x, y, z, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const m = cutMesh(item, o); if (o.flip) m.scale.x = -1; if (o.ry) m.rotation.y = o.ry;
  g.add(m); parent.add(g);
  const rec = { g, m, spread, d: o.d ?? 0, dir: o.dir ?? (z > .15 ? -1 : 1), sway: o.sway || 0, ph: o.ph ?? x * 40, pop: o.pop !== false };
  L.push(rec); return rec;
}
export function riseOf(r, t) {
  const t0 = RISE[r.spread] + r.d, tf = FOLD[r.spread] + (.3 - r.g.position.z) * .5;
  const up = r.pop ? back(seg(t, t0, t0 + .5), 1.7) : (t >= t0 ? 1 : 0);
  const dn = 1 - ss(seg(t, tf, tf + .35));
  return Math.min(up, dn);
}
export function updatePops(L, t) {
  for (const r of L) {
    const k = riseOf(r, t);
    r.g.visible = k > .002;
    if (!r.g.visible) continue;
    r.g.rotation.x = r.dir * (Math.PI / 2) * (1 - k);
    if (r.sway) r.m.rotation.z = Math.sin(t * 1.6 + r.ph) * r.sway * k;
  }
}

export function buildSets(book) {
  const L = [], ex = { slat: [], sign: [], awn: [], wall: [], counter: [], door: [] };
  const S = book.stage;
  const dz = z => (.3 - z) * .8;
  for (let sp = 0; sp < SPREADS; sp++) {
    const P = PAL[PM[sp]], tone = P.tone, kind = KIND[sp];
    const o = z => ({ d: dz(z) });
    // ---- scenery common to all spreads
    const H1 = A.hill(.24, .075, P.hill[0], P.hill[1], 11 + sp, { bumps: 2 }), H2 = A.hill(.26, .085, P.hill2[0], P.hill2[1], 12 + sp, { bumps: 3 });
    if (tone) { A.toneCanvas(H1.c, tone); A.toneCanvas(H2.c, tone); }
    popper(L, sp, S, H1, -.12, 0, .014, o(.014)); popper(L, sp, S, H2, .1, 0, .017, o(.017));
    const palmL = A.palm(P, .15, 3 + sp), palmR = A.palm(P, .125, 8 + sp);
    if (tone) { A.toneCanvas(palmL.c, tone); A.toneCanvas(palmR.c, tone); }
    popper(L, sp, S, palmL, -.145, 0, .05, { ...o(.05), sway: .02 });
    popper(L, sp, S, palmR, .158, 0, .056, { ...o(.056), sway: .02 });
    if (kind !== 'akhir') {
      const hutL = A.hut(P, .075, .06, 2 + sp, { tone }); if (tone) A.toneCanvas(hutL.c, tone);
      popper(L, sp, S, hutL, -.118, 0, .052, o(.052));
    }
    // ---- the warung (spreads 0-4)
    if (kind === 'belakang') {   // behind the warung: plain back wall, cardboard stack with the little hole
      const z0 = .082; const wall = A.warungWall(P, { tone, plain: true }); popper(L, sp, S, wall, 0, 0, z0, o(z0)); ex.wall[sp] = L[L.length - 1];
      const stack = A.cardboardStack(); if (tone) A.toneCanvas(stack.c, tone); popper(L, sp, S, stack, .052, 0, .104, o(.104)); ex.stack = L[L.length - 1];
    }
    if (kind === 'warung') {
      const z0 = .082;
      const wall = A.warungWall(P, { tone }); popper(L, sp, S, wall, 0, 0, z0, o(z0));
      ex.wall[sp] = L[L.length - 1];
      const awn = A.awning(P); if (tone) A.toneCanvas(awn.c, tone);
      const awnG = new THREE.Group(); awnG.position.set(0, .0925, .002); awnG.rotation.x = -1.32; awnG.add(cutMesh(awn));
      ex.wall[sp].g.add(awnG);
      const sign = A.hangSign(P); if (tone) A.toneCanvas(sign.c, tone);
      const signG = new THREE.Group(); signG.position.set(0, .0895, .0012); const sm = cutMesh(sign); signG.add(sm);
      ex.wall[sp].g.add(signG); ex.sign[sp] = signG;
      const ctr = A.counter(P); if (tone) A.toneCanvas(ctr.c, tone);
      popper(L, sp, S, ctr, 0, 0, .122, o(.122)); ex.counter[sp] = L[L.length - 1];
      const top = A.counterTop(P); if (tone) A.toneCanvas(top.c, tone);
      const topP = popper(L, sp, S, top, -.058, .0335, .121, o(.122)); topP.g.rotation.y = 0;
      // ---- 3D diorama: side walls, plank floor, corner posts, thick counter slab (children of the wall piece, so they fold with it)
      { const mkTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); if (tone) A.toneCanvas(c, tone); return texOf(c); };
        const bamboo = mkTex(256, 256, (x, w, h) => { x.fillStyle = P.wall; x.fillRect(0, 0, w, h); x.strokeStyle = P.wallS; x.lineWidth = 3; for (let j = -2; j < 12; j++) { x.beginPath(); x.moveTo(0, j * 24); x.lineTo(w, j * 24 + 48); x.stroke(); x.beginPath(); x.moveTo(0, j * 24 + 48); x.lineTo(w, j * 24); x.stroke(); } });
        const planks = mkTex(256, 256, (x, w, h) => { const cs = [P.wood, P.woodTop, P.wood, P.woodTop]; for (let i = 0; i < 8; i++) { x.fillStyle = cs[i % 4]; x.fillRect(0, i * 32, w, 32); x.strokeStyle = P.woodS; x.lineWidth = 3; x.strokeRect(0, i * 32, w, 32); } });
        const std = (map, col) => new THREE.MeshStandardMaterial({ map, color: col || '#ffffff', roughness: .85, side: THREE.DoubleSide });
        const D = new THREE.Group(); D.userData.dio = true;
        for (const sx of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(.082, .088), std(bamboo)); sw.rotation.y = -sx * Math.PI / 2; sw.position.set(sx * .0625, .044, .041); sw.castShadow = sw.receiveShadow = true; D.add(sw);
          const post = new THREE.Mesh(new THREE.BoxGeometry(.004, .09, .004), std(planks)); post.position.set(sx * .0625, .045, .082); post.castShadow = true; D.add(post); }
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(.125, .082), std(planks)); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .0006, .041); fl.receiveShadow = true; D.add(fl);
        const slab = new THREE.Mesh(new THREE.BoxGeometry(.12, .0035, .034), std(planks)); slab.position.set(0, .0345, .04 + .0); slab.castShadow = slab.receiveShadow = true; D.add(slab);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(.13, .004, .004), std(planks)); beam.position.set(0, .0885, .082); beam.castShadow = true; D.add(beam);
        // shelf with real jars, thatch roof slab
        const roofTex = mkTex(256, 128, (x, w, h) => { x.fillStyle = P.roof; x.fillRect(0, 0, w, h); x.strokeStyle = P.roofS; x.lineWidth = 4; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 - 10, h); x.stroke(); } });
        const roof = new THREE.Mesh(new THREE.BoxGeometry(.142, .003, .075), std(roofTex)); roof.position.set(0, .094, .036); roof.rotation.x = .18; roof.castShadow = true; D.add(roof);
        ex.wall[sp].g.add(D); }
      const door = A.doorFrame(P); if (tone) A.toneCanvas(door.c, tone);
      popper(L, sp, S, door, .089, 0, .078, o(.078)); ex.door[sp] = L[L.length - 1];
      // cash box on a flip-slat: front = box, back = dashed ghost
      const slat = new THREE.Group();
      const box = A.cashBox(P); if (tone) A.toneCanvas(box.c, tone);
      const bm = cutMesh(box), gh = A.ghostRect(P), gm = cutMesh(gh, { shadow: false }); gm.rotation.y = Math.PI;
      slat.add(bm, gm); ex.slat[sp] = slat;
      const sg = new THREE.Group(); sg.position.set(.033, .0335, .1205); sg.add(slat); S.add(sg);
      L.push({ g: sg, m: slat, spread: sp, d: dz(.122) + .15, dir: 1, sway: 0, ph: 0, pop: true });
    }
    // ---- clouds hanging on threads (backdrop)
    const cl = A.paperCloud(P, .07, 1 + sp); if (tone) A.toneCanvas(cl.c, tone);
    const cg = new THREE.Group(); cg.position.set(-.07, .27, .012); const cm = cutMesh(cl); cg.add(cm);
    for (const sx of [-.015, .015]) { const th = thread(.03); th.position.set(sx, .0, 0); th.rotation.x = 0; th.scale.y = -1; cg.add(th); }
    book.sky.add(cg); ex['cloud' + sp] = cg; cg.userData.spread = sp;
    // ---- spread-specific extras
    if (sp === 0) {
      const sun = A.sunDisk(P, .016, .1); const sm = popper(L, sp, S, sun, .075, -.12, .012, { pop: false, d: 0 }); sm.g.rotation.x = 0; ex.sun = sm;
    }
    if (kind === 'akhir') {
      // paper tent between the two ways
      const tent = A.hill(.04, .05, '#fff3dc', '#e8d6b0', 30, { bumps: 1 }); popper(L, sp, S, tent, 0, 0, .1, { d: .1 });
      const hutR = A.hut(P, .075, .06, 9); popper(L, sp, S, hutR, .12, 0, .06, o(.06));
      const hutL2 = A.hut(P, .075, .06, 10); popper(L, sp, S, hutL2, -.1, 0, .07, o(.07));
    }
    // foreground bits at the edges
    const fl = A.bush(.03, .016, P.hill[0], P.hill[1], 50 + sp); if (tone) A.toneCanvas(fl.c, tone);
    popper(L, sp, S, fl, -.17, 0, .26, { ...o(.26), sway: .03 }); popper(L, sp, S, fl, .17, 0, .27, { ...o(.27), sway: .03, flip: true });
  }
  return { L, ex };
}
