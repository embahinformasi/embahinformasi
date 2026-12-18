// The six spreads. Each spread = a block of pop-up pieces; pieces rise back-to-front when their spread arrives and fold down when it leaves.
import * as THREE from 'three';
import * as A from './art.js';
import * as V from './village.js';
import * as V3 from './village3d.js';
import { PAL } from './pages.js';
import { cutMesh, thread } from './engine/cutmesh.js';
import { texOf } from './engine/book.js';
import { seg, ss, back } from './engine/lib.js';
import { TURNS, SPREADS, PM, KIND } from './story.js';

export const RISE = [.2], FOLD = [];
for (let i = 1; i < SPREADS; i++) RISE[i] = TURNS[i - 1][1] - .85;
for (let i = 0; i < SPREADS; i++) FOLD[i] = i < TURNS.length ? TURNS[i][0] : 1e9;
export const HOUSE_W = .17, HOUSE_X = -.03, DOOR_X = .031;   // the 3D house of Ibu Anti on the 'rumah' spreads (door position checked in stills)

function popper(L, spread, parent, item, x, y, z, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const m = cutMesh(item, o); if (o.flip) m.scale.x = -1; if (o.ry) m.rotation.y = o.ry;
  g.add(m); parent.add(g);
  const rec = { g, m, spread, d: o.d ?? 0, dir: o.dir ?? (z > .15 ? -1 : 1), sway: o.sway || 0, ph: o.ph ?? x * 40, pop: o.pop !== false };
  L.push(rec); return rec;
}
function popper3(L, spread, parent, grp, x, y, z, o = {}) {   // a real 3D asset from village3d.js
  const g = new THREE.Group(); g.position.set(x, y, z); if (o.ry) grp.rotation.y = o.ry; g.add(grp); parent.add(g);
  const rec = { g, m: grp, spread, d: o.d ?? 0, dir: o.dir ?? -1, sway: 0, ph: 0, pop: true };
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
  const L = [], ex = { moon: [], ghost: [] };
  const S = book.stage;
  const dz = z => (.3 - z) * .8;
  for (let sp = 0; sp < SPREADS; sp++) {
    const P = PAL[PM[sp]], tone = P.tone, kind = KIND[sp], night = !!P.stars;
    const o = z => ({ d: dz(z) });
    // ---- scenery common to all spreads
    const H1 = A.hill(.24, .075, P.hill[0], P.hill[1], 11 + sp, { bumps: 2 }), H2 = A.hill(.26, .085, P.hill2[0], P.hill2[1], 12 + sp, { bumps: 3 });
    popper(L, sp, S, H1, -.12, 0, .014, o(.014)); popper(L, sp, S, H2, .1, 0, .017, o(.017));
    const palmL = A.palm(P, .15, 3 + sp), palmR = A.palm(P, .125, 8 + sp);
    popper(L, sp, S, palmL, -.195, 0, .06, { ...o(.06), sway: .02 });
    popper(L, sp, S, palmR, .185, 0, .066, { ...o(.066), sway: .02 });
    // ---- the village
    if (kind === 'rumah') {
      const h = popper3(L, sp, S, V3.house(THREE, 'antiWarung', HOUSE_W), HOUSE_X, 0, .05, o(.05)); (ex.house ??= [])[sp] = h;
      popper3(L, sp, S, V3.treeRound(THREE, .1), -.062, 0, .175, o(.175));
      if (sp !== 2 || true) { const gh = popper(L, sp, S, A.fenceGhost(.1), -.115, .0004, .15, { ...o(.15), pop: true, dir: 1 }); gh.m.rotation.x = -Math.PI / 2; ex.ghost[sp] = gh; }
      if (sp === 2) popper3(L, sp, S, V3.bush(THREE, .09), -.105, 0, .262, o(.262));
    }
    if (kind === 'kandang') {
      popper3(L, sp, S, V3.house(THREE, 'antiWarung', .17), -.125, 0, .035, o(.035));
      popper(L, sp, S, A.kandang(), .118, 0, .075, o(.075));
      popper3(L, sp, S, V3.treeRound(THREE, .12), .035, 0, .06, o(.06));
    }
    if (kind === 'tiang') {
      popper3(L, sp, S, V3.house(THREE, 'antiWarung', .15), -.135, 0, .04, o(.04));
      popper3(L, sp, S, V3.house(THREE, 'pakRT', .15), .125, 0, .045, o(.045));
      popper3(L, sp, S, V3.signPost(THREE, 'DESA KONOHA', .075), -.015, 0, .075, o(.075));
    }
    // ---- clouds hanging on threads (backdrop)
    const cl = A.paperCloud(P, .07, 1 + sp);
    const cg = new THREE.Group(); cg.position.set(-.07, .27, .012); const cm = cutMesh(cl); cg.add(cm);
    for (const sx of [-.015, .015]) { const th = thread(.03); th.position.set(sx, .0, 0); th.rotation.x = 0; th.scale.y = -1; cg.add(th); }
    book.sky.add(cg); ex['cloud' + sp] = cg; cg.userData.spread = sp;
    // ---- the moon (night spreads), hung on a string
    if (night) {
      const mo = V.moon(.017), mg = new THREE.Group(); mg.position.set(.075, .275, .0125); mg.add(cutMesh(mo));
      const th = thread(.035); th.position.set(0, .0, 0); th.scale.y = -1; mg.add(th);
      book.sky.add(mg); ex.moon[sp] = mg;
    }
    if (sp === 0) {
      const sun = A.sunDisk(P, .016, .1); const sm = popper(L, sp, S, sun, .075, -.12, .012, { pop: false, d: 0 }); sm.g.rotation.x = 0; ex.sun = sm;
    }
    // foreground bits at the edges
    const fl = A.bush(.03, .016, P.hill[0], P.hill[1], 50 + sp);
    popper(L, sp, S, fl, -.185, 0, .27, { ...o(.27), sway: .03 }); popper(L, sp, S, fl, .185, 0, .275, { ...o(.275), sway: .03, flip: true });
  }
  return { L, ex };
}
