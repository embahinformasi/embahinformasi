// "Pagar yang Pindah Sendiri" (Embul, Igit, Dudut dan kambing Pak RT): paper pop-up book, 9:16. Everything is a pure function of t.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clamp, lerp, seg, ss, eio, eo, back, spring, TAU, mulberry, track, env } from './engine/lib.js';
import { cv } from './engine/paper.js';
import { makeBook, coverCanvases, texOf, PG } from './engine/book.js';
import { cutMesh, mats, blobShadow, thread } from './engine/cutmesh.js';
import { makePost } from './engine/post.js';
import * as A from './art.js';
import { PAL, skyPage, groundPage } from './pages.js';
import { buildSets, updatePops, RISE, FOLD, HOUSE_X, DOOR_X } from './sets.js';
import { DUR, TURNS, SPREADS, PM, KIND } from './story.js';
import { ACTS, SUBS } from './story2.js';
import * as HUD from './hud.js';
import * as V3 from './village3d.js';

const W = innerWidth, H = innerHeight;
const Q = new URLSearchParams(location.search), RS = parseFloat(Q.get('rs') || '.67');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const ov = document.getElementById('ov'); ov.width = W; ov.height = H; const OX = ov.getContext('2d');
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, .004, 30);
const post = makePost(renderer, scene, cam, Math.round(W * RS), Math.round(H * RS));

await Promise.all(['500 40px Fredoka', '600 40px Fredoka', '700 40px Fredoka', '40px "Lilita One"', 'italic 40px "Lilita One"'].map(f => document.fonts.load(f, 'AaBb?!…')));

// ---------- the real room ----------
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
scene.background = new THREE.Color('#1d1612');
const tl = new THREE.TextureLoader();
const wt = n => { const t = tl.load(`assets/walnut_${n}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 1.4); t.anisotropy = 8; return t; };
const wdiff = wt('diff'); wdiff.colorSpace = THREE.SRGBColorSpace;
const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, .04, 1.7), new THREE.MeshStandardMaterial({ map: wdiff, normalMap: wt('nor'), roughnessMap: wt('rough'), color: '#c9a88a', envMapIntensity: .7 }));
desk.position.set(0, -.02, .25); desk.receiveShadow = true; scene.add(desk);
const gl = new GLTFLoader();
async function prop(name, x, z, s, ry) {
  const m = (await gl.loadAsync(`assets/${name}/${name}.gltf`)).scene;
  m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = ry;
  m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  scene.add(m); return m;
}
const lamp = await prop('desk_lamp_arm_01', -.347, .51, .55, -.76);
lamp.traverse(o => { if (o.isMesh && o.material.name.includes('light')) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ffd9a0'); o.material.emissiveIntensity = 6; } });
const tea = await prop('tea_set_01', 0, 0, 1, 0);
{
  const keep = { tea_set_01_cup_small_01: [.36, .5, 2.2], tea_set_01_saucer_circular_04: [.36, .5, 0], tea_set_01_teapot_01: [.52, .2, .5], tea_set_01_teapot_01_lid: [.52, .2, .5] };
  const dead = [];
  tea.traverse(o => { if (o.name.startsWith('tea_set_01_')) { const k = keep[o.name]; if (!k) dead.push(o); else { o.position.x = k[0]; o.position.z = k[1]; o.rotation.y = k[2]; } } });
  dead.forEach(o => o.parent.remove(o));
}
{ // pencil
  const g = new THREE.Group(), mk = (geo, col, met = 0) => new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: .5, metalness: met }));
  const body = mk(new THREE.CylinderGeometry(.0038, .0038, .15, 6), '#f2b632'), wood = mk(new THREE.CylinderGeometry(.0038, .0008, .018, 6), '#e8c79a'), lead = mk(new THREE.CylinderGeometry(.0008, .0001, .004, 6), '#333');
  wood.position.y = .084; lead.position.y = .095; g.add(body, wood, lead); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  g.rotation.set(0, .5, Math.PI / 2); g.position.set(-.1, .0038, .5); scene.add(g);
}
// fairy-light bokeh in the dark room beyond the desk
{ const R = mulberry(5), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, 1.2) });
  for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.006, 8, 6), m); s.position.set(-1.1 + R() * 2.2, .25 + R() * .5, -.9 - R() * .6); scene.add(s); } }

// ---------- the book ----------
const book = makeBook(coverCanvases(() => {})); scene.add(book.root);
const PG_ = PG, wp = (x, y, z) => [x, y + PG_, z];
const PT = [];
for (let i = 0; i < SPREADS; i++) { const v = KIND[i] === 'akhir' ? 'split' : undefined, Pp = PAL[PM[i]]; PT.push({ sky: texOf(skyPage(Pp, v)), ground: texOf(groundPage(Pp, v)) }); }
const { L: POPS, ex: EX } = buildSets(book);

// ---------- lights ----------
const lampHead = new THREE.Vector3(-.28, .375, .44);
const spot = new THREE.SpotLight('#ffe3bd', 0, 3, .8, .6, 2); spot.position.copy(lampHead); spot.target.position.set(.02, 0, .15); scene.add(spot, spot.target);
const sun = new THREE.DirectionalLight('#fff3e0', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.00008; sun.shadow.normalBias = .0003; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -.26, right: .26, top: .3, bottom: -.2, near: .1, far: 3 }); sun.target.position.set(0, .05, .12); sun.position.set(-.3, .5, .6); scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#d8e6ff', '#c9a27a', .5); scene.add(hemi);
const MOOD = [
  { sun: '#fff1d6', si: 2.7, hemi: .55, env: .4 },   // pagi
  { sun: '#ffd2c4', si: 2.5, hemi: .5, env: .35 },   // panik
  { sun: '#cfd6ff', si: 2.0, hemi: .5, env: .3 },    // hening
  { sun: '#fff1dc', si: 1.7, hemi: .45, env: .3 },   // ingatan
  { sun: '#ffe9b0', si: 2.4, hemi: .5, env: .38 },   // ragu
  { sun: '#fff0d8', si: 2.6, hemi: .55, env: .4 },   // pilihan
  { sun: '#8fa0ff', si: .95, hemi: .3, env: .16 },   // malam
  { sun: '#ffd9a0', si: 1.8, hemi: .42, env: .24 },   // lampu
].map(m => ({ ...m, col: new THREE.Color(m.sun) }));

// ---------- lip-sync: a character's mouth moves while one of their own lines (SUBS, who != N) plays ----------
const SPEAKER = { anik: 'E', nenek: 'I', igit: 'G', dudut: 'D' };      // CAST key -> who letter in SUBS (narrator N has no face on screen)
const TALKS = SUBS.filter(c => c[3] !== 'N');
let NOW = 0;                                                            // current render time, set in window.render
const talking = (id, t) => { const w = SPEAKER[id]; return !!w && TALKS.some(([a, b, , who]) => who === w && t >= a - .05 && t <= b + .1); };

// ---------- people ----------
const HT = { anik: .056, nenek: .066, bapak: .064, ibu: .062, pria: .068, gemuk: .062, pakrt: .066, inah: .063, mimi: .064, dudut: .041, igit: .055, icin: .067, anakL: .05, anakP: .05, balita: .034 };
function makePerson(id) {
  const spec = A.CAST[id], h = HT[id], c = cv(A.PW, A.PH), w = h * A.PW / A.PH0, H2 = h * A.PH / A.PH0, ay = (A.PADT + 900) / A.PH;   // the canvas has free room around the 620x960 figure box; same pixel scale as before
  A.drawPerson(c.getContext('2d'), spec, {});
  const tex = texOf(c), geo = new THREE.PlaneGeometry(w, H2); geo.translate(0, ay * H2 - H2 / 2, 0);
  const m = mats(tex, '#efe8da');
  const f = new THREE.Mesh(geo, m.front), b = new THREE.Mesh(geo, m.back);
  f.castShadow = true; f.customDepthMaterial = m.depth; f.receiveShadow = true; b.receiveShadow = true;
  const body = new THREE.Group(); body.add(f, b);
  const root = new THREE.Group(), pivot = new THREE.Group(); pivot.add(body); root.add(pivot);
  const shadow = blobShadow(h * .3, .35);
  let key = '';
  return {
    id, root, pivot, body, shadow, h,
    pose(p) {
      if (talking(id, NOW)) p = { ...p, mouth: 'speak', talk: NOW * 12 };   // open and close the mouth (talk = time * 12)
      const k = JSON.stringify(p, (kk, v) => typeof v === 'number' ? Math.round(v * 24) / 24 : v);
      if (k === key) return; key = k;
      A.drawPerson(c.getContext('2d'), spec, p); tex.needsUpdate = true;
    },
    head(v = new THREE.Vector3()) { return v.set(0, h * .8, 0).applyMatrix4(body.matrixWorld); },
  };
}
const PEOPLE = {}; for (const id of Object.keys(HT)) { PEOPLE[id] = makePerson(id); book.stage.add(PEOPLE[id].root, PEOPLE[id].shadow); PEOPLE[id].root.visible = false; }

// ---------- misc 3D props ----------
const S = book.stage, SKY = book.sky;
const mk = (item, o) => cutMesh(item, o);
const mirror = it => { const c = cv(it.c.width, it.c.height), x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(it.c, 0, 0); return { ...it, c, ax: 1 - it.ax }; };
const EXC = [0, 1, 2, 3].map(() => { const e = mk(A.exclaim()); e.visible = false; S.add(e); return e; });
function hung(item, len) { const g = new THREE.Group(), m = mk(item), th1 = thread(len), th2 = thread(len); const w = item.w * .32; th1.position.set(-w, 0, 0); th2.position.set(w, 0, 0); g.add(m, th1, th2); g.userData.m = m; g.visible = false; S.add(g); return g; }
const LIL = (t, col = '#d9483b', size = 110) => ({ t, size, face: '"Lilita One"', font: '400', col });
const signThief = hung(A.textSign([{ t: 'BUKAN', size: 80, col: '#d9483b' }, { t: 'PENCURI', size: 100 }], .06, .05), .15);
const signGhost = hung(A.textSign([{ t: 'BUKAN', size: 80, col: '#d9483b' }, { t: 'HANTU', size: 100 }], .06, .05), .17);
const signMonster = hung(A.textSign([{ t: 'BUKAN', size: 80, col: '#d9483b' }, { t: 'MAKHLUK', size: 84 }, { t: 'MISTERIUS', size: 84 }], .07, .062), .15);
const signGoat = hung(A.textSign([LIL('KAMBING'), LIL('PAK RT')], .075, .055), .12);
const signMine = hung(A.textSign([{ t: 'TEMPAT GARUKAN', size: 70 }, LIL('PRIBADIKU!', '#d9483b', 96)], .088, .052), .11);
const followSign = hung(A.textSign([{ t: 'FOLLOW', size: 120, face: '"Lilita One"', font: '400', col: '#d9483b' }, { t: 'EMBAH', size: 90 }, { t: 'INFORMASI', size: 90 }], .082, .075), .17);
const bellItem = hung(A.bell(), .12);
// ---- the fence of Ibu Anti (real 3D, built from card-like pieces) ----
const FENCE = (() => {
  const g = new THREE.Group(), mt = new THREE.MeshStandardMaterial({ color: '#fbf8ef', roughness: .9, flatShading: true }), ed = new THREE.LineBasicMaterial({ color: '#3a2a1c' });
  const add = (geo, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mt); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), ed)); g.add(m); };
  const N = 9, sp = .0118;
  for (let i = 0; i < N; i++) { const x = (i - (N - 1) / 2) * sp; add(new THREE.BoxGeometry(.0078, .032, .0028), x, .016, 0); add(new THREE.ConeGeometry(.0056, .007, 4), x, .0355, 0, Math.PI / 4); }
  add(new THREE.BoxGeometry(N * sp, .0035, .0024), 0, .01, -.0027); add(new THREE.BoxGeometry(N * sp, .0035, .0024), 0, .023, -.0027);
  g.visible = false; S.add(g); return g;
})();
// ---- the porch lamp that Dudut switches on ----
const LAMP = (() => {
  const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: '#4a4f5c', roughness: .7 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.0022, .0028, .07, 8), dark); post.position.y = .035; post.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(.016, .004, .016), dark); head.position.y = .075; head.castShadow = true;
  const bm = new THREE.MeshStandardMaterial({ color: '#cfd4de', emissive: new THREE.Color('#ffd27a'), emissiveIntensity: 0, roughness: .4 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.0065, 12, 10), bm); bulb.position.y = .069;
  const pl = new THREE.PointLight('#ffd9a0', 0, .5, 2); pl.position.set(0, .075, .015);
  g.add(post, head, bulb, pl); g.visible = false; S.add(g); g.userData = { bm, pl }; return g;
})();
// ---- cut-out items: goat (3 faces), clue head, posts, bulb, hearts ----
const itm = {};
const reg = (name, it, mir) => { itm[name] = { it, R: mk(it), L: mir ? mk(mirror(it)) : null }; for (const k of ['R', 'L']) if (itm[name][k]) { itm[name][k].visible = false; S.add(itm[name][k]); } };
reg('goat', A.goatStand(), 1); reg('goatShock', A.goatShock(), 1); reg('goatScratch', A.goatScratch(), 1); reg('goatPeek', A.goatPeek(), 1);
reg('post', A.tiangGaruk()); reg('pole', A.tiangListrik()); reg('bulb', A.bulbIdea()); reg('heart', A.heartPaper());
const place = (name, dir, on, x, yb, z, o = {}) => {   // yb = bottom y; dir -1 uses the mirrored sprite
  const e = itm[name], m = (dir < 0 && e.L) ? e.L : e.R, other = m === e.R ? e.L : e.R; if (other) other.visible = false;
  m.visible = on; if (!on) return;
  const sc = o.sc ?? 1; m.scale.setScalar(sc); m.position.set(x, yb + (1 - e.it.ay) * e.it.h * sc, z); m.rotation.z = o.rz || 0; m.rotation.x = o.rx || 0;
};
const hideAll = () => { for (const k in itm) for (const s of ['R', 'L']) if (itm[k][s]) itm[k][s].visible = false; };

// ---------- helpers ----------
const T = TURNS;
const walkPh = d => d / .017 * TAU;
const blinkAt = (t, ph = 0) => { const u = ((t + ph) % 3.3) / 3.3; return u > .94 ? Math.sin((u - .94) / .06 * Math.PI) : 0; };
const CASTKEY = { embul: 'anik', ibuAnti: 'nenek', pakRT: 'pakrt' };
// pose builder: preset pose + face, extra overrides
const PS = (id, name, face, o = {}, dir = 1) => t => ({ ...A.pose(name, t, A.CAST[CASTKEY[id] || id], dir, face), blink: blinkAt(t, id.length * .37), ...o });
const PSL = (a, id, name, face, o = {}, dir = 1) => t => ({ ...A.pose(name, Math.max(0, t - a), A.CAST[CASTKEY[id] || id], dir, face), blink: blinkAt(t, id.length * .37), ...o });   // local time: for one-shot poses (jumps)
const arms = (up, fore, face, o = {}) => t => ({ ...(A.EXPR[face] || {}), armL: up, armR: up, foreL: fore, foreR: fore, blink: blinkAt(t), ...o });
const crossed = face => arms(.3, -2.1, face);
const sg = (a, b, x0, x1, z, p, o = {}) => ({ a, b, x0, x1, z, p, ...o });
const IDLE = (a, b, x, z, p, o) => sg(a, b, x, x, z, p, o);
const WALK = (a, b, x0, x1, z, face = 'netral', stride = .85) => sg(a, b, x0, x1, z, t => ({ ...A.EXPR[face], walk: walkPh(Math.abs(lerp(x0, x1, ss(seg(t, a, b))) - x0)), stride, armL: .12, armR: .12 }), { walk: true });
const ENT = [];
const add = (id, sp, d, segs) => ENT.push({ id, sp, d, segs });
const RSP = sp => RISE[sp];
// ---- spread 0: the fence walks, Ibu Anti watches (0-19.3)
add('nenek', 0, 2.6, [
  IDLE(0, 6.0, .085, .2, PS('nenek', 'berdiri', 'netral')),
  IDLE(6.0, 8.3, .085, .2, PS('nenek', 'bingung', 'penasaran')),
  IDLE(8.3, 11.8, .085, .2, PS('nenek', 'garukKepala', 'gugup')),
  IDLE(11.8, 15.0, .085, .2, PS('nenek', 'berdiri', 'cemas')),
  IDLE(15.0, 16.6, .085, .2, PS('nenek', 'berdiri', 'takut')),
  IDLE(16.6, 18.4, .085, .2, PSL(16.6, 'nenek', 'lompatKaget', 'kaget')),
  IDLE(18.4, 99, .085, .2, PS('nenek', 'marahMarah', 'marah')),
]);
// ---- spread 1: Ibu Anti shouts, the three detectives arrive (20.5-41.7)
add('nenek', 1, .2, [
  IDLE(0, 25.0, .085, .205, PS('nenek', 'marahMarah', 'marah')),
  IDLE(25.0, 99, .085, .205, crossed('cemas')),
]);
add('anik', 1, 25.3 - RSP(1), [
  WALK(25.3, 28.2, -.18, -.03, .21, 'serius'),
  IDLE(28.2, 30.7, -.03, .21, PS('embul', 'berdiri', 'serius')),
  IDLE(30.7, 34.3, -.03, .21, arms(1.0, -.6, 'bangga')),
  IDLE(34.3, 99, -.03, .21, PS('embul', 'berdiri', 'penasaran')),
]);
add('igit', 1, 25.8 - RSP(1), [
  WALK(25.8, 29.0, -.2, -.095, .235, 'netral'),
  IDLE(29.0, 34.3, -.095, .235, PS('igit', 'berdiri', 'cemas')),
  IDLE(34.3, 37.8, -.095, .235, PS('igit', 'gugupAwan', 'gugup')),
  IDLE(37.8, 99, -.095, .235, PS('igit', 'tutupMulut', 'tertawa')),
]);
add('dudut', 1, 26.3 - RSP(1), [
  WALK(26.3, 29.5, -.22, -.062, .245, 'senang'),
  IDLE(29.5, 37.9, -.062, .245, PS('dudut', 'berdiri', 'netral')),
  IDLE(37.9, 41.0, -.062, .245, PS('dudut', 'menunjuk', 'tertawa', {}, 1)),
  IDLE(41.0, 99, -.062, .245, PS('dudut', 'tepuk', 'tertawa')),
]);
// ---- spread 2: the night stakeout behind the bush (42.9-62.9)
add('anik', 2, .15, [
  IDLE(0, 49.4, -.04, .212, PS('embul', 'jongkok', 'fokus')),
  IDLE(49.4, 52.0, -.04, .212, PS('embul', 'jongkok', 'kaget')),
  IDLE(52.0, 56.9, -.04, .212, PS('embul', 'jongkok', 'fokus')),
  IDLE(56.9, 59.9, -.04, .212, PS('embul', 'menunjuk', 'fokus', {}, 1)),
  WALK(60.3, 62.6, -.04, -.01, .212, 'semangat', 1.3),
]);
add('igit', 2, .25, [
  IDLE(0, 49.4, -.078, .232, PS('igit', 'jongkok', 'takut')),
  IDLE(49.4, 58.9, -.078, .232, PS('igit', 'jongkok', 'gugup')),
  WALK(59.0, 62.6, -.078, .085, .23, 'serius', 1.3),
]);
add('dudut', 2, .35, [
  IDLE(0, 49.4, -.005, .24, PS('dudut', 'jongkok', 'penasaran')),
  IDLE(49.4, 60.2, -.005, .24, PS('dudut', 'jongkok', 'takut')),
  WALK(60.3, 62.7, -.005, .02, .235, 'semangat', 1.3),
]);
// ---- spread 3: the lamp is on - it is only a goat (64.1-98.4)
add('anik', 3, .15, [
  IDLE(0, 65.4, -.022, .212, PS('embul', 'intip', 'penasaran')),
  IDLE(65.4, 67.4, -.022, .212, PSL(65.4, 'embul', 'lompatKaget', 'kaget')),
  IDLE(67.4, 72.6, -.022, .212, PS('embul', 'gugupAwan', 'kaget')),
  IDLE(72.6, 74.6, -.022, .212, PSL(72.6, 'embul', 'lompatKaget', 'kaget')),
  IDLE(74.6, 82.4, -.022, .212, PS('embul', 'berpikirDagu', 'penasaran')),
  IDLE(82.4, 90.6, -.022, .212, PS('embul', 'menunjuk', 'tertawa', {}, 1)),
  IDLE(90.6, 99, -.022, .212, PS('embul', 'tertawaTerbahak', 'tertawa')),
]);
add('igit', 3, .25, [
  IDLE(0, 65.4, -.082, .234, PS('igit', 'intip', 'gugup')),
  IDLE(65.4, 67.4, -.082, .234, PSL(65.4, 'igit', 'lompatKaget', 'kaget')),
  IDLE(67.4, 76.6, -.082, .234, PS('igit', 'gugupAwan', 'gugup')),
  IDLE(76.6, 90.6, -.082, .234, PS('igit', 'garukKepala', 'gugup')),
  IDLE(90.6, 99, -.082, .234, PS('igit', 'tutupMulut', 'tertawa')),
]);
add('dudut', 3, .35, [
  IDLE(0, 65.4, -.048, .245, PS('dudut', 'intip', 'takut')),
  IDLE(65.4, 67.4, -.048, .245, PSL(65.4, 'dudut', 'lompatKaget', 'kaget')),
  IDLE(67.4, 76.6, -.048, .245, PS('dudut', 'gemetar', 'takut')),
  IDLE(76.6, 90.7, -.048, .245, PS('dudut', 'menunjuk', 'tertawa', {}, 1)),
  IDLE(90.7, 92.0, -.048, .245, PSL(90.7, 'dudut', 'lompatKaget', 'kaget')),
  IDLE(92.0, 93.1, -.048, .245, PS('dudut', 'menunjuk', 'kaget', {}, 1)),
  IDLE(93.1, 99, -.048, .245, PS('dudut', 'tertawaTerbahak', 'tertawa')),
]);
add('nenek', 3, 94.0 - RSP(3), [
  WALK(94.0, 95.2, .19, .125, .2, 'marah'),
  IDLE(95.2, 99, .125, .2, PS('nenek', 'marahMarah', 'marah')),
]);
// ---- spread 4: Embul's idea, the scratching post (99.6-113.4)
add('anik', 4, .1, [
  IDLE(0, 99.9, -.005, .212, PS('embul', 'berdiri', 'berpikir')),
  IDLE(99.9, 101.3, -.005, .212, PS('embul', 'lompatGirang', 'semangat')),
  IDLE(101.3, 104.5, -.005, .212, PS('embul', 'menunjuk', 'semangat', {}, 1)),
  IDLE(104.5, 108.4, -.005, .212, PS('embul', 'berdiri', 'bangga')),
  IDLE(108.4, 114, -.005, .212, PS('embul', 'melambai', 'senang')),
]);
add('igit', 4, .2, [
  IDLE(0, 101.5, -.06, .235, PS('igit', 'berdiri', 'penasaran')),
  IDLE(101.5, 104.4, -.06, .235, PS('igit', 'tepuk', 'semangat')),
  IDLE(104.4, 114, -.06, .235, PS('igit', 'berdiri', 'senang')),
]);
add('dudut', 4, .3, [
  IDLE(0, 101.5, .018, .245, PS('dudut', 'berdiri', 'penasaran')),
  IDLE(101.5, 104.4, .018, .245, PS('dudut', 'lompatGirang', 'semangat')),
  IDLE(104.4, 114, .018, .245, PS('dudut', 'tertawaTerbahak', 'tertawa')),
]);
add('pakrt', 4, .4, [
  IDLE(0, 104.5, .135, .17, PS('pakrt', 'berpikirDagu', 'berpikir')),
  IDLE(104.5, 108.4, .135, .17, PS('pakrt', 'berdiri', 'penasaran', { look: [-1, 0] })),
  IDLE(108.4, 114, .135, .17, PS('pakrt', 'tepuk', 'senang')),
]);
add('nenek', 4, .5, [
  IDLE(0, 108.4, -.105, .19, PS('nenek', 'berdiri', 'lembut')),
  IDLE(108.4, 114, -.105, .19, PS('nenek', 'melambai', 'senang')),
]);
// ---- spread 5: the new problem, an electric pole (114.6-128.6)
add('anik', 5, .1, [
  IDLE(0, 117.1, -.055, .205, PS('embul', 'berdiri', 'penasaran', { look: [1, 0] })),
  IDLE(117.1, 119.0, -.055, .205, PSL(117.1, 'embul', 'lompatKaget', 'kaget')),
  IDLE(119.0, 120.7, -.055, .205, PS('embul', 'tutupMulut', 'kaget')),
  IDLE(120.7, 124.7, -.055, .205, PS('embul', 'tertawaTerbahak', 'tertawa')),
  IDLE(124.7, 129, -.055, .205, PS('embul', 'melambai', 'senang')),
]);
add('igit', 5, .2, [
  IDLE(0, 117.1, -.105, .23, PS('igit', 'berdiri', 'penasaran')),
  IDLE(117.1, 120.7, -.105, .23, PS('igit', 'gugupAwan', 'kaget')),
  IDLE(120.7, 124.7, -.105, .23, PS('igit', 'tertawaTerbahak', 'tertawa')),
  IDLE(124.7, 129, -.105, .23, PS('igit', 'melambai', 'senang')),
]);
add('dudut', 5, .3, [
  IDLE(0, 117.1, -.012, .24, PS('dudut', 'berdiri', 'penasaran')),
  IDLE(117.1, 118.4, -.012, .24, PSL(117.1, 'dudut', 'lompatKaget', 'kaget')),
  IDLE(118.4, 120.7, -.012, .24, PS('dudut', 'menunjuk', 'tertawa', {}, 1)),
  IDLE(120.7, 124.7, -.012, .24, PS('dudut', 'tertawaTerbahak', 'tertawa')),
  IDLE(124.7, 129, -.012, .24, PS('dudut', 'lompatGirang', 'semangat')),
]);
add('pakrt', 5, .4, [
  IDLE(0, 117.1, .1, .185, PS('pakrt', 'berdiri', 'cemas')),
  IDLE(117.1, 121.0, .1, .185, PS('pakrt', 'gugupAwan', 'gugup')),
  IDLE(121.0, 124.7, .1, .185, PS('pakrt', 'garukKepala', 'gugup')),
  IDLE(124.7, 129, .1, .185, PS('pakrt', 'melambai', 'senang')),
]);
add('nenek', 5, .5, [
  IDLE(0, 117.1, .15, .2, PS('nenek', 'berdiri', 'lembut')),
  IDLE(117.1, 120.7, .15, .2, PS('nenek', 'tutupMulut', 'kaget')),
  IDLE(120.7, 124.7, .15, .2, PS('nenek', 'tertawaTerbahak', 'tertawa')),
  IDLE(124.7, 129, .15, .2, PS('nenek', 'melambai', 'senang')),
]);
add('balita', 5, .6, [IDLE(0, 129, .068, .255, t => ({ ...A.EXPR.tertawa, babyPose: 'sit', armL: .5, armR: .5 }))]);
const ids = Object.keys(HT);
function personQ(e, t) {
  let s = e.segs[0]; for (const g of e.segs) if (t >= g.a) s = g;
  const u = clamp((t - s.a) / Math.max(.001, s.b - s.a));
  const x = s.walk ? lerp(s.x0, s.x1, ss(u)) : s.x0;
  return { vis: !s.hide, x, z: s.z, y: s.y || 0, k: 1, pose: s.p(t), rz: 0, jump: 0 };
}
function applyPerson(P, q) {
  P.root.visible = P.shadow.visible = q.vis && q.k > .003;
  if (!P.root.visible) return;
  P.pose(q.pose);
  P.root.position.set(q.x, 0, q.z); P.root.scale.set(1, 1, 1);
  P.pivot.rotation.set(-(Math.PI / 2) * (1 - q.k), 0, q.rz || 0);
  P.pivot.scale.set(q.sx || 1, q.sy || 1, 1);
  P.body.position.y = (q.jump || 0) + (q.y || 0);
  P.shadow.position.set(q.x, .0006, q.z); P.shadow.material.opacity = .35 * clamp(q.k * 3);
}
const peopleAt = t => {
  const out = {};
  for (const e of ENT) {
    const t0 = RISE[e.sp] + e.d, tf = (e.sp < TURNS.length ? TURNS[e.sp][0] : 1e9) + (.3 - e.segs[0].z) * .5;
    if (t < t0 - .05 || t > tf + .5) continue;
    const q = personQ(e, t);
    const up = back(seg(t, t0, t0 + .5), 1.7), dn = 1 - ss(seg(t, tf, tf + .35));
    q.k = Math.min(up, dn);
    out[e.id] = q;
  }
  return out;
};

// ---------- tracks: fence, goat, post, pole ----------
const pw = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1], b = K[i]; return lerp(a[1], b[1], ss((t - a[0]) / (b[0] - a[0]))); } return K[K.length - 1][1]; };
const D0 = DOOR_X;
const FXK = [[0, -.115], [6.2, -.115], [6.7, -.107], [9.5, -.107], [11.0, -.077], [12.8, -.077], [14.2, -.04], [16.6, -.04], [18.4, D0], [52.1, D0], [52.5, D0 + .005], [53.7, D0 + .005], [54.1, D0 + .011], [54.8, D0 + .011], [56.9, D0 + .024], [76.7, D0 + .024], [82.3, D0 + .04], [99, D0 + .04]];
const fenceX = t => pw(t, FXK);
const fenceMoving = t => Math.abs(fenceX(t + .08) - fenceX(t - .08)) > .0004;
function fenceAt(t) {   // {x, z, rz, k}
  if (t < 99) { const k = back(seg(t, .9, 1.4), 1.7) * (1 - ss(seg(t, 98.4, 98.8))); const mv = fenceMoving(t) ? 1 : 0; return { x: fenceX(t), z: .15, rz: mv * Math.sin(t * 17) * .035, k, dy: mv * Math.abs(Math.sin(t * 11)) * .0016 }; }
  return { x: -.152, z: .125, rz: 0, k: back(seg(t, 100.4, 100.9), 1.7) * (1 - ss(seg(t, 113.4, 113.8))), dy: 0 };
}
const bounce = (t, f = 14) => Math.abs(Math.sin(t * f)) * .0022;
function goatAt(t) {   // {name, dir, x, y, z, rz, sc} or null
  const fold = k => k;
  if (t >= 52.3 && t < 57.3) return { name: 'goatPeek', dir: 1, x: fenceX(t) + .001, y: .0118, z: .1385, sc: back(seg(t, 52.3, 52.8), 1.7) * (1 - ss(seg(t, 56.9, 57.3))) * (1 - .0) };
  if (t >= 72.5 && t < 98.8) {
    const k = back(seg(t, 72.5, 73.1), 1.7) * (1 - ss(seg(t, 98.4, 98.8)));
    const fx = fenceX(t);
    let o;
    if (t < 76.5) o = { name: 'goatShock', dir: -1, x: fx + .004, y: 0, z: .176, rz: Math.sin(t * 30) * .02 * (t < 74 ? 1 : 0) };
    else if (t < 82.5) o = { name: 'goatScratch', dir: -1, x: fx + .004 + Math.sin(t * 4.6) * .006, y: 0, z: .176, rz: Math.sin(t * 4.6) * .05 };
    else if (t < 85.2) { const u = ss(seg(t, 82.6, 85.2)); o = { name: 'goat', dir: 1, x: lerp(fx + .004, .175, u), y: bounce(t) * (u > .02 && u < .98 ? 1 : 0), z: .176 }; }
    else if (t < 86.6) o = { name: 'goat', dir: -1, x: .175, y: 0, z: .176, rz: Math.sin(t * 9) * .02 };
    else if (t < 88.0) { const u = ss(seg(t, 86.6, 88.0)); o = { name: 'goat', dir: -1, x: lerp(.175, fx + .004, u), y: bounce(t) * (u > .02 && u < .98 ? 1 : 0), z: .176 }; }
    else if (t < 95.6 || t >= 96.9) o = { name: 'goatScratch', dir: -1, x: fx + .004 + Math.sin(t * 4.6) * .006, y: 0, z: .176, rz: Math.sin(t * 4.6) * .05 };
    else o = { name: 'goatShock', dir: -1, x: fx + .004, y: 0, z: .176, rz: Math.sin(t * 30) * .02 };
    o.sc = k; return o;
  }
  if (t >= 104.6 && t < 113.9) {
    const k = back(seg(t, 104.6, 105.0), 1.5) * (1 - ss(seg(t, 113.4, 113.8)));
    if (t < 106.0) { const u = ss(seg(t, 104.6, 106.0)); return { name: 'goat', dir: -1, x: lerp(.2, .1, u), y: bounce(t) * (u > .02 && u < .98 ? 1 : 0), z: .185, sc: k }; }
    return { name: 'goatScratch', dir: -1, x: .097 + Math.sin(t * 4.6) * .004, y: 0, z: .185, rz: Math.sin(t * 4.6) * .045, sc: k };
  }
  if (t >= 114.9) {
    const k = back(seg(t, 114.9, 115.4), 1.6);
    if (t < 117.1) return { name: 'goat', dir: 1, x: -.002, y: 0, z: .152, sc: k, rz: Math.sin(t * 2.5) * .02 };
    return { name: 'goatScratch', dir: 1, x: -.002 + Math.sin(t * 5.2) * .004, y: 0, z: .152, sc: k, rz: Math.sin(t * 5.2) * .05 };
  }
  return null;
}

// ---------- shots ----------
const P_ = (x, y, z) => [x, y + PG, z];
const wide = (x = 0, z = .78, fov = 36) => sh(x, .11, z - .05, x, .03, .14, fov, 3);
const sh = (a, b, c, d, e, f, fov = 30, ap = 3, fo = 0) => [...P_(a, b, c), ...P_(d, e, f), fov, ap, fo];
const cs = (x, z = .4, ty = .045, tz = .17, fov = 32, y = .05, ap = 3) => sh(x, y, z, x, ty, tz, fov, ap);   // centred shot
const SHOTS = [
  { t0: 0, keys: [[0, sh(0, .12, .9, 0, .04, .1, 36, 3.5)], [1.65, wide(-.02)]] },
  { t0: 1.65, keys: [[1.65, wide(-.02)], [8.2, wide(-.04, .74)]] },
  { t0: 8.25, keys: [[8.25, sh(-.075, .065, .62, -.075, .05, .14, 34, 3)], [11.7, sh(-.065, .065, .62, -.065, .05, .14, 34, 3)]] },
  { t0: 11.75, keys: [[11.75, sh(-.03, .065, .62, -.03, .05, .14, 34, 3)], [14.9, sh(-.005, .065, .62, -.005, .05, .14, 34, 3)]] },
  { t0: 14.95, keys: [[14.95, sh(.02, .065, .62, .02, .05, .14, 34, 3)], [19.25, sh(.035, .065, .56, .035, .05, .14, 34, 3)]] },
  { t0: 19.3, keys: [[19.3, wide(0, .78)], [20.4, wide(0, .74)]] },
  { t0: 20.5, keys: [[20.5, sh(.045, .06, .5, .045, .045, .16, 32, 3)], [25.2, sh(.05, .06, .5, .05, .045, .16, 32, 3)]] },
  { t0: 25.25, keys: [[25.25, wide(-.015, .66)], [30.6, wide(-.025, .62)]] },
  { t0: 30.7, keys: [[30.7, cs(-.03, .38, .05, .2, 30)], [34.2, cs(-.035, .38, .05, .2, 30)]] },
  { t0: 34.25, keys: [[34.25, cs(-.095, .38, .05, .2, 30)], [37.8, cs(-.09, .38, .05, .2, 30)]] },
  { t0: 37.85, keys: [[37.85, cs(-.06, .36, .045, .2, 30)], [41.6, wide(-.02, .6)]] },
  { t0: 41.7, keys: [[41.7, wide(0, .78)], [42.85, wide(0, .74)]] },
  { t0: 42.9, keys: [[42.9, wide(0, .74)], [49.4, wide(-.03, .62)]] },
  { t0: 49.45, keys: [[49.45, sh(-.03, .06, .56, -.03, .045, .16, 34, 3)], [56.8, sh(-.01, .06, .56, -.01, .045, .16, 34, 3)]] },
  { t0: 56.9, keys: [[56.9, cs(-.05, .4, .045, .2, 30, .045)], [62.8, wide(-.01, .6)]] },
  { t0: 62.9, keys: [[62.9, wide(0, .78)], [64.0, wide(0, .72)]] },
  { t0: 64.1, keys: [[64.1, sh(-.04, .06, .5, -.04, .045, .2, 34, 3)], [66.8, sh(-.03, .07, .62, -.03, .055, .2, 36, 3)], [72.4, sh(-.015, .08, .68, -.015, .06, .2, 37, 3)]] },
  { t0: 72.45, keys: [[72.45, sh(.035, .075, .6, .035, .06, .17, 36, 3)], [76.4, sh(.04, .075, .6, .04, .06, .17, 36, 3)]] },
  { t0: 76.45, keys: [[76.45, cs(.06, .4, .04, .17, 32)], [82.4, cs(.065, .38, .04, .17, 32)]] },
  { t0: 82.45, keys: [[82.45, wide(.04, .66)], [90.5, wide(.04, .64)]] },
  { t0: 90.6, keys: [[90.6, cs(-.04, .36, .045, .2, 30)], [94.8, cs(-.03, .36, .045, .2, 30)]] },
  { t0: 94.85, keys: [[94.85, sh(.06, .06, .52, .06, .045, .17, 34, 3)], [98.3, sh(.07, .06, .5, .07, .045, .17, 34, 3)]] },
  { t0: 98.4, keys: [[98.4, wide(0, .78)], [99.5, wide(0, .74)]] },
  { t0: 99.6, keys: [[99.6, cs(-.01, .42, .05, .2, 31)], [101.2, cs(.0, .42, .05, .2, 31)]] },
  { t0: 101.25, keys: [[101.25, sh(.05, .06, .5, .05, .045, .18, 34, 3)], [104.5, sh(.05, .06, .5, .05, .045, .18, 34, 3)]] },
  { t0: 104.55, keys: [[104.55, cs(.07, .4, .04, .18, 32)], [108.3, cs(.075, .4, .04, .18, 32)]] },
  { t0: 108.35, keys: [[108.35, wide(.01, .74, 38)], [113.3, wide(-.07, .68, 38)]] },
  { t0: 113.4, keys: [[113.4, wide(0, .78)], [114.5, wide(0, .76)]] },
  { t0: 114.6, keys: [[114.6, wide(.01, .78, 38)], [116.9, wide(.01, .7, 38)]] },
  { t0: 117.0, keys: [[117.0, cs(.0, .44, .06, .15, 34, .07)], [120.5, cs(.0, .46, .06, .15, 34, .07)]] },
  { t0: 120.55, keys: [[120.55, wide(.0, .74, 38)], [124.6, wide(.0, .7, 38)]] },
  { t0: 124.65, keys: [[124.65, wide(0, .7, 38)], [128.5, wide(0, .8, 38)]] },
];
for (const s of SHOTS) s.f = track(s.keys);
function camAt(t) {
  let s = SHOTS[0]; for (const S_ of SHOTS) if (t >= S_.t0) s = S_;
  const v = s.f(t), DM = s.dm ?? 1.35; if (Q.get('camx')) { v[0] += parseFloat(Q.get('camx')); }
  const tg = new THREE.Vector3(v[3], v[4], v[5]), ps = new THREE.Vector3(v[0], v[1], v[2]); ps.sub(tg).multiplyScalar(DM).add(tg);
  return { pos: ps, tgt: tg, fov: v[6], aper: v[7], focus: v[8] };
}

// ---------- events for the mixer ----------
const EV = [];
EV.push({ t: .05, type: 'creak', d: 1.3 }, { t: 1.25, type: 'thump' });
for (const r of POPS) EV.push({ t: RISE[r.spread] + r.d + .12, type: 'pop', s: r.spread });
for (const [a, b] of TURNS) EV.push({ t: a + .15, type: 'page', d: b - a });
EV.push({ t: 9.7, type: 'creak', d: .9 }, { t: 12.95, type: 'creak', d: .9 }, { t: 16.8, type: 'creak', d: 1.3 }, { t: 17.55, type: 'bang' },
  { t: 20.1, type: 'swish' }, { t: 25.4, type: 'tap' }, { t: 52.2, type: 'creak', d: .8 }, { t: 53.85, type: 'creak', d: .8 }, { t: 54.9, type: 'creak', d: 1.6 },
  { t: 49.5, type: 'tink' }, { t: 63.25, type: 'snap' }, { t: 63.3, type: 'ding' }, { t: 65.5, type: 'bang' },
  { t: 67.4, type: 'signdrop' }, { t: 69.2, type: 'signdrop' }, { t: 70.5, type: 'signdrop' }, { t: 72.7, type: 'bleat' }, { t: 73.5, type: 'signdrop' },
  { t: 76.9, type: 'bleat' }, { t: 85.3, type: 'bleat' }, { t: 88.1, type: 'signdrop' }, { t: 90.7, type: 'swish' }, { t: 95.7, type: 'bleat' }, { t: 94.1, type: 'tap' },
  { t: 99.9, type: 'ding' }, { t: 102.0, type: 'drop' }, { t: 102.3, type: 'thump' }, { t: 105.8, type: 'bleat' }, { t: 114.9, type: 'pop2' }, { t: 115.6, type: 'bleat' },
  { t: 117.3, type: 'zap' }, { t: 121.0, type: 'ding' }, { t: 124.9, type: 'signdrop' }, { t: 125.5, type: 'bell' });
for (const [a, b, st] of [[76.9, 82.3, .42], [88.3, 95.5, .42], [97.0, 98.3, .42], [106.4, 113.0, .42], [117.2, 124.0, .38]]) for (let t = a; t < b; t += st) EV.push({ t: +t.toFixed(2), type: 'rub' });
window.EV = EV.map(e => ({ ...e, t: +e.t.toFixed(3) }));

// ---------- render ----------
const tmpV = new THREE.Vector3();
const hang = (g, t, t0, yTop, swingA = .25, k = 6, t1 = 1e9) => {
  const u = t - t0; g.visible = u > 0 && t < t1;
  if (!g.visible) return;
  const drop = clamp(u / .22), out = ss(seg(t, t1 - .25, t1));
  g.position.y = yTop + (1 - eo(drop)) * .12 + out * .12;
  g.rotation.z = Math.sin(u * k) * swingA * Math.exp(-u * 1.4) * (u > .15 ? 1 : 0);
};
const exc = (e, t, t0, x, y, z, life = 1.6) => { const u = t - t0, on = u > 0 && u < life; e.visible = on; if (on) { e.position.set(x, y, z); e.scale.setScalar(back(seg(t, t0, t0 + .22), 2.4) * (1 - seg(t, t0 + life - .3, t0 + life))); e.rotation.z = Math.sin(u * 20) * .1 * (1 - seg(u, 0, .8)); } };
window.render = function (tn) {
  const t = tn; NOW = t;
  book.setOpen(lerp(1.0, Math.PI / 2, eio(seg(t, 0, 1.3))));
  let spread = 0; for (let i = 0; i < TURNS.length; i++) if (t >= TURNS[i][0] + .3) spread = i + 1;
  let turning = -1; for (let i = 0; i < TURNS.length; i++) if (t >= TURNS[i][0] + .3 && t < TURNS[i][1] - .15) turning = i;
  book.groundMat.map = PT[spread].ground; book.groundMat.needsUpdate = true;
  const skyIdx = turning >= 0 ? turning : spread; book.backMat.map = PT[skyIdx].sky; book.backMat.needsUpdate = true;
  if (turning >= 0) {
    const a = TURNS[turning][0] + .3, b = TURNS[turning][1] - .15;
    book.leafFront.material.map = PT[turning].ground; book.leafBack.material.map = PT[turning + 1].sky;
    book.leafFront.material.emissiveMap = book.leafFront.material.map; book.leafBack.material.emissiveMap = book.leafBack.material.map;
    book.leafFront.material.needsUpdate = book.leafBack.material.needsUpdate = true;
    book.setLeaf(eio(seg(t, a, b)));
  } else book.setLeaf(0);
  updatePops(POPS, t);
  for (let i = 0; i < SPREADS; i++) {
    const vis = (i === spread && turning < 0) || (turning >= 0 && i === turning);
    const g = EX['cloud' + i]; if (g) { g.visible = vis; if (vis) { g.position.set(-.08 + Math.sin(t * .8 + i) * .004 + i * .02, .27, .0125); g.rotation.z = Math.sin(t * .9 + i) * .03; } }
    const mo = EX.moon[i]; if (mo) { mo.visible = vis; if (vis) mo.rotation.z = Math.sin(t * .7 + i) * .03; }
  }
  if (EX.sun) { const up = back(seg(t, .6, 2.4), 1.2), dn = ss(seg(t, T[0][0] + .1, T[0][0] + .8)); EX.sun.g.visible = t < T[0][0] + 1; EX.sun.g.position.y = lerp(-.145, -.003, up) - dn * .15 + Math.sin(t * 1.3) * .0015; EX.sun.m.rotation.z = Math.sin(t * 1.2) * .03; }
  // people
  const PQ = Q.get('nopeople') ? {} : peopleAt(t);
  for (const id of ids) { if (PQ[id]) applyPerson(PEOPLE[id], PQ[id]); else PEOPLE[id].root.visible = PEOPLE[id].shadow.visible = false; }
  // fence
  { const f = fenceAt(t), on = f.k > .003; FENCE.visible = on; if (on) { FENCE.position.set(f.x, f.dy, f.z); FENCE.scale.set(1, Math.max(.001, f.k), 1); FENCE.rotation.z = f.rz; } }
  // porch lamp (night spreads); the bulb lights up when the page turns to the lit spread
  { const k = back(seg(t, RISE[2] + .4, RISE[2] + .9), 1.5) * (1 - ss(seg(t, 98.4, 98.8))), on = t >= 63.3 && t < 98.6; LAMP.visible = k > .003; LAMP.position.set(.112, 0, .15); LAMP.scale.setScalar(Math.max(.001, k));
    const fl = (t > 62.7 && t < 63.3) ? (Math.sin(t * 60) > 0 ? 1 : 0) : 1; LAMP.userData.bm.emissiveIntensity = (on || (t > 62.7 && t < 63.3 && fl)) ? 5 : .15; LAMP.userData.pl.intensity = on ? .045 : 0; }
  // items
  hideAll();
  const gt = goatAt(t);
  if (gt) { place(gt.name, gt.dir, gt.sc > .01, gt.x, gt.y, gt.z, gt); }
  if (gt && gt.name === 'goatScratch' && gt.sc > .9) { const u = (t * .7) % 1; place('heart', 1, true, gt.x + (gt.dir < 0 ? -.016 : .016) + Math.sin(t * 3) * .004, .05 + u * .022, gt.z + .004, { sc: .9 * (1 - u * .6) }); }
  { const on = t >= 101.9 && t < 113.9; if (on) { const k = (1 - seg(t, 113.4, 113.8)), u = seg(t, 101.9, 102.35); place('post', 1, true, .052, .11 * (1 - eo(u)) + (u < 1 ? 0 : Math.max(0, Math.sin(seg(t, 102.35, 102.7) * Math.PI)) * .004), .183, { sc: k, rz: t > 102.3 && t < 103 ? Math.sin((t - 102.3) * 40) * .02 * (1 - (t - 102.3) / .7) : 0 }); } }
  { const on = t >= 114.9; if (on) { const k = back(seg(t, 114.9, 115.4), 1.6), sw = t > 117.1 && t < 120.6 ? Math.sin(t * 11) * .038 * (1 - seg(t, 119.6, 120.6) * .7) : Math.sin(t * 2) * .003; place('pole', 1, true, .03, 0, .125, { sc: k, rz: sw }); } }
  if (t > 99.9 && t < 101.6) { const k = back(seg(t, 99.9, 100.2), 2) * (1 - seg(t, 101.2, 101.6)); const eq = PQ.anik; place('bulb', 1, k > .01 && !!eq, (eq ? eq.x : 0) + .004, .066 + Math.sin(t * 6) * .0012, .218, { sc: k * 1.2, rz: Math.sin(t * 8) * .08 }); }
  // "!" cards
  exc(EXC[0], t, 17.5, DOOR_X, .095, .17, 1.5); exc(EXC[1], t, 65.5, -.05, .092, .225, 1.5); exc(EXC[2], t, 72.9, fenceX(t) + .004, .085, .2, 1.4); exc(EXC[3], t, 117.3, .03, .12, .14, 1.4);
  // hung signs
  signThief.position.set(-.095, 0, .21); hang(signThief, t, 67.4, .118, .3, 6, 72.5);
  signGhost.position.set(-.017, 0, .215); hang(signGhost, t, 69.2, .122, .3, 6, 72.5);
  signMonster.position.set(.066, 0, .21); hang(signMonster, t, 70.5, .118, .3, 6, 72.5);
  signGoat.position.set(.06, 0, .2); hang(signGoat, t, 73.5, .13, .3, 6, 76.6);
  signMine.position.set(.075, 0, .2); hang(signMine, t, 88.1, .12, .28, 6, 95.3);
  followSign.position.set(-.005, 0, .16); hang(followSign, t, 124.9, .15, .28);
  bellItem.position.set(.062, 0, .16); hang(bellItem, t, 125.5, .152, .7, 11);
  // lights
  let m0 = MOOD[PM[spread]], m1 = m0, mix = 0;
  if (turning >= 0) { m0 = MOOD[PM[turning]]; m1 = MOOD[PM[turning + 1]]; mix = ss(seg(t, TURNS[turning][0], TURNS[turning][1])); }
  const inBook = seg(t, .1, 1.0);
  sun.color.copy(m0.col).lerp(m1.col, mix); sun.intensity = lerp(m0.si, m1.si, mix) * (.4 + .6 * inBook);
  hemi.intensity = lerp(m0.hemi, m1.hemi, mix); scene.environmentIntensity = lerp(m0.env, m1.env, mix);
  spot.intensity = .9;
  const C = camAt(t); if (Q.get('cam')) { const c = Q.get('cam').split(',').map(Number); C.pos.set(c[0], c[1], c[2]); C.tgt.set(c[3], c[4], c[5]); C.fov = c[6]; C.aper = 0; C.focus = 0; }
  cam.position.copy(C.pos); cam.fov = C.fov; cam.lookAt(C.tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  post.dof.focus = C.focus > .001 ? C.focus : C.pos.distanceTo(C.tgt); post.dof.aper = C.aper * RS; post.dof.maxCoc = 14 * RS;
  post.vig.uniforms.fade.value = 1 - (1 - seg(t, 0, .35)) * .9 - seg(t, DUR - .3, DUR) * .0; post.vig.uniforms.warm.value = .12; post.vig.uniforms.amt.value = .32;
  post.bloom.strength = .2;
  scene.updateMatrixWorld(true);
  post.composer.render();
  OX.clearRect(0, 0, W, H);
  for (const a of ACTS) HUD.drawAction(OX, tn, { t0: a[0], text: a[1], p: [W * a[5], H * a[6]], cols: [a[2], a[3]], size: a[4] }, W);
  HUD.drawSubs(OX, tn, W, H);
};
window.DUR = DUR;
window.render(0);
window.READY = true;
