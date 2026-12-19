// "Embul dituduh... ternyata kucing" (final episode, option A): paper pop-up book, 9:16. Everything is a pure function of t.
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
import { buildSets, updatePops, RISE, FOLD } from './sets.js';
import { DUR, TURNS, SPREADS, PM, KIND } from './story.js';
import { ACTS } from './story2.js';
import { U, F } from './warp.js';
import * as HUD from './hud.js';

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
].map(m => ({ ...m, col: new THREE.Color(m.sun) }));

// ---------- people ----------
const HT = { anik: .056, nenek: .066, bapak: .064, ibu: .062, pria: .068, gemuk: .062, pakrt: .066, inah: .063, mimi: .064, dudut: .041, igit: .055, icin: .067, dower: .066, anakL: .05, anakP: .05, balita: .034 };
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
      const k = JSON.stringify(p, (kk, v) => typeof v === 'number' ? Math.round(v * 24) / 24 : v);
      if (k === key) return; key = k;
      A.drawPerson(c.getContext('2d'), spec, p); tex.needsUpdate = true;
    },
    head(v = new THREE.Vector3()) { return v.set(0, h * .8, 0).applyMatrix4(body.matrixWorld); },
  };
}
// two-person hug sprite (Ibu Anti + Embul)
const PAIR = (() => { const h = HT.nenek, c = cv(1000, A.PH), w = h * 1000 / A.PH0, H2 = h * A.PH / A.PH0, ay = (A.PADT + 900) / A.PH;
  A.drawPair(c.getContext('2d'), A.CAST.nenek, A.CAST.anik, 'peluk', { sa: 1, sb: .85, faceA: A.EXPR.lembut, faceB: A.EXPR.senang });
  const tex = texOf(c), geo = new THREE.PlaneGeometry(w, H2); geo.translate(0, ay * H2 - H2 / 2, 0); const mt = mats(tex, '#efe8da');
  const f = new THREE.Mesh(geo, mt.front), b = new THREE.Mesh(geo, mt.back); f.castShadow = true; f.customDepthMaterial = mt.depth; f.receiveShadow = true; b.receiveShadow = true;
  const body = new THREE.Group(); body.add(f, b); const root = new THREE.Group(), pivot = new THREE.Group(); pivot.add(body); root.add(pivot); root.visible = false; book.stage.add(root); return { root, pivot }; })();
const PEOPLE = {}; for (const id of Object.keys(HT)) { PEOPLE[id] = makePerson(id); book.stage.add(PEOPLE[id].root, PEOPLE[id].shadow); PEOPLE[id].root.visible = false; }


// ---------- misc 3D props ----------
const S = book.stage, SKY = book.sky;
const mk = (item, o) => cutMesh(item, o);
const mirror = it => { const c = cv(it.c.width, it.c.height), x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(it.c, 0, 0); return { ...it, c, ax: 1 - it.ax }; };
const exclaim = mk(A.exclaim()), exclaim2 = mk(A.exclaim());
const qm = [0, 1, 2].map(() => { const g = new THREE.Group(), m = mk(A.qMark()); const th = thread(.05); th.scale.y = -1; g.add(m); g.visible = false; S.add(g); return g; });
for (const e of [exclaim, exclaim2]) { e.visible = false; S.add(e); }
function hung(item, len) { const g = new THREE.Group(), m = mk(item), th1 = thread(len), th2 = thread(len); const w = item.w * .32; th1.position.set(-w, 0, 0); th2.position.set(w, 0, 0); g.add(m, th1, th2); g.userData.m = m; return g; }
const signA = hung(A.bigSign('A', '#2bb5a0', '#1c8c7c', .052), .16);
const signCat = hung(A.textSign([{ t: 'SI PENCURI', size: 100, face: '"Lilita One"', font: '400', col: '#d9483b' }, { t: 'KARDUS', size: 120, face: '"Lilita One"', font: '400', col: '#d9483b' }], .085, .06), .16);
const followSign = hung(A.textSign([{ t: 'FOLLOW', size: 120, face: '"Lilita One"', font: '400', col: '#d9483b' }, { t: 'EMBAH', size: 90 }, { t: 'INFORMASI', size: 90 }], .082, .075), .17);
const bellItem = hung(A.bell(), .12);
const magn = mk(A.magnifier());
const box3 = new THREE.Group(); { const mt = c => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .1 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(.024, .011, .014), mt('#9aa1ae')), lid = new THREE.Mesh(new THREE.BoxGeometry(.0248, .004, .0148), mt('#c9cfda')), lock = new THREE.Mesh(new THREE.BoxGeometry(.004, .004, .001), mt('#e2b040')), hd = new THREE.Mesh(new THREE.TorusGeometry(.003, .0007, 8, 16, Math.PI), mt('#6d7380'));
  body.position.y = .0055; lid.position.y = .013; lock.position.set(0, .0105, .0075); hd.position.y = .015; hd.rotation.z = 0;
  for (const q of [body, lid, lock, hd]) { q.castShadow = true; box3.add(q); } box3.visible = false; S.add(box3); }
for (const g of [signA, signCat, followSign, bellItem, magn]) { g.visible = false; S.add(g); }
// ---- cat, gecko, cap, claws, coin, box
const itm = {};
const reg = (name, it, mir) => { itm[name] = { it, R: mk(it), L: mir ? mk(mirror(it)) : null }; for (const k of ['R', 'L']) if (itm[name][k]) { itm[name][k].visible = false; S.add(itm[name][k]); } };
reg('sit', A.catSit()); reg('run', A.catRun(), 1); reg('leap', A.catLeap(), 1); reg('play', A.catPlay(), 1); reg('box', A.catInBox());
reg('gecko', A.cicak(), 1); reg('cap', A.bottleCap()); reg('claw', A.clawMarks()); reg('plank', A.plankCoin()); reg('cbox', A.cashBox(PAL[0]));
reg('zz', A.sleepZ()); reg('heart', A.heartPaper());
const place = (name, dir, on, x, yb, z, o = {}) => {   // yb = bottom y; dir -1 uses the mirrored sprite
  const e = itm[name], m = (dir < 0 && e.L) ? e.L : e.R, other = m === e.R ? e.L : e.R; if (other) other.visible = false;
  m.visible = on; if (!on) return;
  const sc = (o.sc ?? 1) * (['sit','run','leap','play','box'].includes(name) ? .7 : 1); m.scale.setScalar(sc); m.position.set(x, yb + (1 - e.it.ay) * e.it.h * sc, z); m.rotation.z = o.rz || 0; m.rotation.x = o.rx || 0;
};
const hideAll = () => { for (const k in itm) for (const s of ['R', 'L']) if (itm[k][s]) itm[k][s].visible = false; };

// ---------- helpers ----------
const win = (t, a, b, d = .5) => Math.min(back(seg(t, a, a + d), 1.7), 1 - ss(seg(t, b, b + .35)));
const T = TURNS;
const walkPh = d => d / .017 * TAU;
const blinkAt = (t, ph = 0) => { const u = ((t + ph) % 3.3) / 3.3; return u > .94 ? Math.sin((u - .94) / .06 * Math.PI) : 0; };
const CASTKEY = { embul: 'anik', ibuAnti: 'nenek', pakRT: 'pakrt' };
// pose builder: preset pose + face, extra overrides
const PS = (id, name, face, o = {}, dir = 1) => t => ({ ...A.pose(name, t, A.CAST[CASTKEY[id] || id], dir, face), blink: blinkAt(t, id.length * .37), ...o });
const arms = (up, fore, face, o = {}) => t => ({ ...(A.EXPR[face] || {}), armL: up, armR: up, foreL: fore, foreR: fore, blink: blinkAt(t), ...o });
const crossed = face => arms(.3, -2.1, face);
const STAND = face => PS('x', 'berdiri', face);
// seg = {a, b, x0, x1, z, p: t=>pose, y}
const sg = (a, b, x0, x1, z, p, o = {}) => ({ a, b, x0, x1, z, p, ...o });
const IDLE = (a, b, x, z, p, o) => sg(a, b, x, x, z, p, o);
const WALK = (a, b, x0, x1, z, face = 'netral') => sg(a, b, x0, x1, z, t => ({ ...A.EXPR[face], walk: walkPh(Math.abs(lerp(x0, x1, ss(seg(t, a, b))) - x0)), stride: .85, armL: .12, armR: .12 }), { walk: true });
// entries: [id, spread, d (pop delay), segs]
const ENT = [];
const add = (id, sp, d, segs) => ENT.push({ id, sp, d, segs });
const doubters = sp => {
  add('bapak', sp, .05, [IDLE(0, 1e9, -.095, .19, crossed('kesal'))]);
  add('ibu', sp, .1, [IDLE(0, 1e9, -.058, .21, crossed('cemas'))]);
  add('pria', sp, .15, [IDLE(0, 1e9, .09, .19, crossed('kesal'))]);
  add('gemuk', sp, .2, [IDLE(0, 1e9, .122, .21, crossed('cemas'))]);
  add('pakrt', sp, .25, [IDLE(0, 1e9, .062, .225, crossed('serius'))]);
};
// ---- spread 0: recap in the warung (0-28)
add('nenek', 0, 0, [IDLE(0, 14, -.008, .104, PS('nenek', 'berdiri', 'cemas', { armL: .12 }), { y: .027 }), IDLE(14, 99, -.008, .104, PS('nenek', 'berdiri', 'sedih'), { y: .03 })]);
add('anik', 0, .1, [
  IDLE(0, 11.3, .03, .175, PS('embul', 'berdiri', 'fokus')),
  IDLE(11.3, 14.2, .03, .175, PS('embul', 'melambai', 'semangat')),
  IDLE(14.2, 17.4, .03, .175, PS('embul', 'bingung', 'penasaran')),
  IDLE(17.4, 21.5, .03, .175, PS('embul', 'berpikirDagu', 'berpikir')),
  WALK(21.5, 24.0, .03, -.03, .175, 'fokus'),
  IDLE(24.0, 99, -.03, .175, PS('embul', 'berdiri', 'fokus')),
]);
doubters(0);
// ---- spread 1: graphite memory (28.8-38.5)
add('anik', 1, 0, [IDLE(0, 33, -.05, .19, PS('embul', 'berpikirDagu', 'berpikir')), IDLE(33, 36.5, -.05, .19, PS('embul', 'berdiri', 'penasaran', { look: [1, 0] })), IDLE(36.5, 99, -.05, .19, PS('embul', 'bingung', 'penasaran'))]);
add('nenek', 1, .1, [IDLE(0, 99, -.008, .104, PS('nenek', 'berdiri', 'sedih'), { y: .027 })]);
// ---- spread 2: searching (39.8-61.9)
add('nenek', 2, 0, [IDLE(0, 99, -.008, .104, PS('nenek', 'berdiri', 'cemas'), { y: .027 })]);
add('bapak', 2, .2, [IDLE(0, 99, -.1, .22, crossed('kesal'))]);
add('pria', 2, .25, [IDLE(0, 99, .11, .22, crossed('kesal'))]);
add('anik', 2, .1, [
  WALK(0, 41.5, -.12, -.03, .185, 'serius'),
  IDLE(41.5, 44.6, -.03, .185, PS('embul', 'menunduk', 'serius')),
  IDLE(44.6, 47.4, -.03, .185, PS('embul', 'garukKepala', 'gugup')),
  IDLE(47.4, 52.1, -.03, .185, PS('embul', 'jongkok', 'penasaran')),
  IDLE(52.1, 54.6, -.03, .185, PS('embul', 'lompatKaget', 'kaget')),
  IDLE(54.6, 56.9, -.03, .185, PS('embul', 'jongkok', 'penasaran')),
  IDLE(56.9, 58.8, -.03, .185, PS('embul', 'menunjuk', 'semangat', {}, 1)),
  WALK(58.8, 61.6, -.03, .15, .185, 'serius'),
]);
// ---- spread 3: behind the warung (63.1-82.2)
add('anik', 3, 0, [
  WALK(0, 67.8, -.13, -.01, .17, 'serius'),
  IDLE(67.8, 69.4, -.01, .17, PS('embul', 'berdiri', 'gugup')),
  IDLE(69.4, 72.5, -.01, .17, PS('embul', 'intip', 'penasaran')),
  IDLE(72.5, 74.4, -.01, .17, PS('embul', 'intip', 'kaget')),
  IDLE(74.4, 76.4, -.01, .17, PS('embul', 'lompatKaget', 'kaget')),
  IDLE(76.4, 78.4, -.01, .17, PS('embul', 'jongkok', 'lembut')),
  WALK(78.4, 82.1, -.01, .13, .17, 'senang'),
]);
// ---- spread 4: silence (83.5-86.4)
add('anik', 4, 0, [IDLE(0, 99, 0, .19, arms(2.4, .3, 'bangga'))]);
add('nenek', 4, .1, [IDLE(0, 99, -.008, .104, PS('nenek', 'tutupMulut', 'kaget'), { y: .027 })]);
for (const [id, x, z, f] of [['bapak', -.095, .19, 'kaget'], ['ibu', -.058, .21, 'takut'], ['pria', .09, .19, 'kaget'], ['gemuk', .122, .21, 'gugup'], ['pakrt', .062, .225, 'kaget']]) add(id, 4, .15, [IDLE(0, 99, x, z, PS(id, 'gugupAwan', f))]);
// ---- spread 5: graphite explanation (87.7-99.4): just the story props
// ---- spread 6: bright warung (100.6-164.6)
add('nenek', 6, 0, [
  IDLE(0, 102.5, -.008, .104, PS('nenek', 'berdiri', 'lembut'), { y: .027 }),
  IDLE(102.5, 104.4, -.008, .104, PS('nenek', 'lompatKaget', 'kaget'), { y: .027 }),
  IDLE(104.4, 115, -.008, .104, PS('nenek', 'berdiri', 'penasaran'), { y: .027 }),
  IDLE(115, 119, -.008, .104, PS('nenek', 'tertawaTerbahak', 'tertawa'), { y: .027 }),
  IDLE(119, 124.5, -.008, .104, PS('nenek', 'tutupMulut', 'lembut'), { y: .027, hide: true }),
  IDLE(124.5, 141, -.008, .104, PS('nenek', 'berdiri', 'senang'), { y: .027 }),
  IDLE(141, 148, -.008, .104, PS('nenek', 'tepuk', 'semangat'), { y: .027 }),
  IDLE(148, 165, -.008, .104, PS('nenek', 'berdiri', 'lembut'), { y: .027 }),
]);
add('anik', 6, .1, [
  IDLE(0, 103.6, 0, .19, arms(1.0, -.6, 'bangga')),
  IDLE(103.6, 105, 0, .19, PS('embul', 'lompatKaget', 'kaget')),
  IDLE(105, 108.4, 0, .19, PS('embul', 'berdiri', 'penasaran')),
  IDLE(108.4, 115, 0, .19, PS('embul', 'menunjuk', 'tertawa', {}, -1)),
  IDLE(115, 119.5, 0, .19, PS('embul', 'tertawaTerbahak', 'tertawa')),
  IDLE(119.5, 124.8, -.03, .19, PS('embul', 'tepuk', 'lembut'), { hide: true }),
  IDLE(124.8, 128.4, 0, .19, PS('embul', 'lompatGirang', 'semangat')),
  IDLE(128.4, 148, 0, .19, PS('embul', 'berdiri', 'bangga')),
  IDLE(148, 158.5, 0, .19, PS('embul', 'berdiri', 'bangga', { armL: 2.4, armR: .12, foreL: .2 })),
  IDLE(158.5, 165, 0, .19, PS('embul', 'berdiri', 'senang')),
]);
const crowd6 = (id, x, z, d, f) => add(id, 6, d, [
  IDLE(0, 102.5, x, z, crossed(f)), IDLE(102.5, 104.6, x, z, PS(id, 'lompatKaget', 'kaget')), IDLE(104.6, 115, x, z, PS(id, 'berdiri', 'penasaran')),
  IDLE(115, 119.5, x, z, PS(id, 'tertawaTerbahak', 'tertawa')), IDLE(119.5, 128.4, x, z, PS(id, 'berdiri', 'lembut')), IDLE(128.4, 133.3, x, z, PS(id, 'menunduk', 'sedih')),
  IDLE(133.3, 165, x, z, PS(id, 'berdiri', 'senang')),
]);
crowd6('bapak', -.095, .19, .2, 'kesal'); crowd6('ibu', -.058, .21, .25, 'cemas'); crowd6('pria', .09, .19, .3, 'kesal'); crowd6('gemuk', .122, .21, .35, 'cemas'); crowd6('pakrt', .062, .225, .4, 'serius');
add('dudut', 6, .2, [WALK(0, 148.8, -.16, -.065, .22, 'semangat'), IDLE(148.8, 165, -.065, .22, PS('dudut', 'lompatGirang', 'semangat'))]);
add('igit', 6, .2, [WALK(0, 149.4, .17, .06, .245, 'senang'), IDLE(149.4, 165, .06, .245, PS('igit', 'melambai', 'senang'), {})]);
add('inah', 6, .3, [IDLE(0, 165, -.125, .235, PS('inah', 'berdiri', 'lembut'))]);
// ---- spread 7: finale lineup (165.9-178)
{ const L = [['anik', 0, .22, 'melambai', 'semangat'], ['dudut', -.036, .23, 'lompatGirang', 'semangat'], ['igit', .036, .23, 'melambai', 'senang'], ['nenek', -.072, .19, 'melambai', 'senang'], ['mimi', .072, .19, 'melambai', 'senang'], ['inah', -.1, .15, 'melambai', 'lembut'], ['pakrt', .1, .15, 'melambai', 'senang'], ['anakL', -.03, .15, 'melambai', 'senang'], ['anakP', .03, .15, 'melambai', 'senang'], ['bapak', -.125, .12, 'melambai', 'senang'], ['ibu', .125, .12, 'melambai', 'senang']];
  L.forEach(([id, x, z, pn, f], i) => add(id, 7, i * .08, [IDLE(0, 1e9, x, z, PS(id, pn, f))]));
  add('balita', 7, .5, [IDLE(0, 1e9, -.002, .26, t => ({ ...A.EXPR.senang, babyPose: 'sit', armL: .5, armR: .5 }))]); }
for (const e of ENT) e.b = 1e9;
const ids = Object.keys(HT);
function personQ(e, t) {
  let s = e.segs[0]; for (const g of e.segs) if (t >= g.a) s = g;
  const u = clamp((t - s.a) / Math.max(.001, s.b - s.a));
  const x = s.walk ? lerp(s.x0, s.x1, ss(u)) : s.x0;
  const q = { vis: !s.hide, x, z: s.z, y: s.y || 0, k: 1, pose: s.p(t), rz: 0, jump: 0 };
  return q;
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

// ---- village cast (preview mode cast=1): characters stand on the village page (page coords u,v -> stage coords; sprites scaled to fit the small houses)
const VW = 1.15, VD = 1.45, VS = .62;
const vpos = (u, v) => [(u - .5) * VW, (v - .5) * VD + .12];
const VCAST = [
  ['nenek', .43, .545, null, 'berdiri', 'senang'], ['anik', .485, .55, null, 'melambai', 'senang'], ['dudut', .53, .535, null, 'lompatGirang', 'semangat'],
  ['inah', .7, .62, null, 'berdiri', 'lembut'], ['igit', .75, .625, null, 'melambai', 'senang'], ['mimi', .16, .59, null, 'berdiri', 'senang'],
  ['icin', .15, .76, null, 'berdiri', 'fokus'], ['pakrt', .5, .72, null, 'menunjuk', 'serius'],
  ['dower', .26, .86, [.3, .54], 'jalan', 'senang'],
];
const vcast = t => { const out = {}; for (const [id, u, v, mv, pose, face] of VCAST) { let uu = u, vv = v; if (mv) { const k = clamp((t % 14) / 14); uu = lerp(mv[0], mv[1], ss(k)); vv = v - (uu - u) * .06; } const [x, z] = vpos(uu, vv); out[id] = { vis: true, x, z, y: 0, k: 1, pose: PS(id, pose, face)(t), rz: 0, jump: 0, sx: VS, sy: VS }; } return out; };

const SCAST = { warung: [['nenek', -.05, .12, 'berdiri', 'senang'], ['anik', .02, .13, 'melambai', 'senang'], ['dudut', .07, .11, 'lompatGirang', 'semangat']], mimi: [['mimi', .04, .125, 'melambai', 'senang']], inah: [['inah', -.04, .125, 'berdiri', 'lembut'], ['igit', .04, .13, 'melambai', 'senang']], icin: [['icin', .05, .12, 'berdiri', 'fokus']], rt: [['pakrt', .04, .125, 'menunjuk', 'serius']], dower: [['dower', 0, .13, 'jalan', 'senang']], balai: [['bapak', -.05, .12, 'berdiri', 'netral'], ['ibu', .05, .12, 'tepuk', 'senang']], sd: [['anakL', -.05, .13, 'melambai', 'senang'], ['anakP', .05, .13, 'lompatGirang', 'senang'], ['balita', 0, .15, 'berdiri', 'senang']] };
const storyAt = t => { const out = {}; SNAMES.forEach((n, i) => { const u = t - i * SP, k = Math.min(back(seg(u, 0, .5), 1.5), 1 - ss(seg(u, SP - .3, SP))); STORY[i].visible = k > .003; STORY[i].scale.set(1, Math.max(.001, k), 1); if (k <= .003) return; for (const [id, dx, dz, pose, face] of SCAST[n]) { let x = dx; if (n === 'dower') x = lerp(-.1, .1, clamp(u / (SP - .3))); out[id] = { vis: true, x, z: .12 + dz - .02, y: 0, k, pose: PS(id, pose, face)(t), rz: 0, jump: 0, sx: .62, sy: .62 }; } }); return out; };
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

// ---------- cat track ----------
const arc = (u, h) => 4 * h * u * (1 - u);
function catAt(t) {   // {name, dir, x, y, z, rz, sc} or null
  const L = lerp;
  if (t >= 32.6 && t < 36.4) { const u = (t - 32.6) / 3.8; return { name: 'run', dir: 1, x: L(-.16, .16, u), y: Math.abs(Math.sin(t * 14)) * .002, z: .245 }; }
  if (t >= 88.0 && t < 90.3) { const u = (t - 88) / 2.3; return { name: 'run', dir: 1, x: L(-.16, -.03, u), y: Math.abs(Math.sin(t * 14)) * .002, z: .15 }; }
  if (t >= 90.3 && t < 91.3) { const u = (t - 90.3); return { name: 'leap', dir: 1, x: L(-.03, .03, u), y: .0 + arc(u, .01) + u * .034, z: L(.15, .12, u) }; }
  if (t >= 91.3 && t < 93.4) return { name: 'play', dir: 1, x: .03, y: .0335, z: .12, rz: Math.sin(t * 8) * .06 * (t > 92.6 ? 1 : 0) };
  if (t >= 93.4 && t < 95.4) { const u = (t - 93.4) / 2; return { name: 'run', dir: 1, x: L(.03, .16, u * u), y: L(.0335, 0, clamp(u * 3)) + Math.abs(Math.sin(t * 14)) * .002 * u, z: L(.12, .15, u) }; }
  if (t >= 102.6 && t < 108.2) { const k = back(seg(t, 102.6, 103.3), 1.6); return { name: 'sit', dir: 1, x: L(.09, .05, ss(seg(t, 102.6, 103.8))), y: 0, z: .245, sc: k }; }
  if (t >= 108.2 && t < 119.8) { const u = (t - 108.2) / 11.6; return { name: 'play', dir: -1, x: L(.05, .015, ss(clamp(u * 2))) + Math.sin(t * 3) * .003 * (u > .5 ? 1 : 0), y: 0, z: .245, rz: Math.sin(t * 6) * .04 }; }
  if (t >= 119.8 && t < 133.5) return { name: 'sit', dir: 1, x: .05, y: 0, z: .245 };
  if (t >= 133.5 && t < 141) return { name: 'box', dir: 1, x: -.065, y: 0, z: .25, sc: back(seg(t, 133.5, 134.2), 1.5) };
  if (t >= 141 && t < 143.8) { const u = ss((t - 141) / 2.8); return { name: 'run', dir: 1, x: L(-.065, .035, u), y: Math.abs(Math.sin(t * 14)) * .002 * (1 - u), z: L(.25, .165, u) }; }
  if (t >= 143.8 && t < 158.2) return { name: 'sit', dir: 1, x: .035, y: 0, z: .165, rz: Math.sin(t * 2) * .02 };
  if (t >= 158.2 && t < 164.9) return { name: 'sit', dir: 1, x: .07, y: 0, z: .245, sc: 1 + .0 };
  if (t >= 166.2) return { name: 'sit', dir: 1, x: .06, y: 0, z: .26 };
  return null;
}
const SZ = [158.2, 164.9];

// ---------- shots ----------
const P_ = (x, y, z) => [x, y + PG, z];
const sh = (a, b, c, d, e, f, fov = 30, ap = 3, fo = 0) => [...P_(a, b, c), ...P_(d, e, f), fov, ap, fo];
const SHOTS = [
  { t0: 0, keys: [[0, sh(0, .03, .3, 0, .03, .08, 34, 3.5)], [1.65, sh(0, .07, .42, 0, .05, .09, 34, 3)]] },
  { t0: 1.65, keys: [[1.65, sh(0, .06, .45, 0, .06, .1, 32, 3)], [11.4, sh(.0, .055, .4, .0, .05, .13, 32, 3)]] },
  { t0: 11.4, keys: [[11.4, sh(.03, .046, .34, .03, .046, .17, 28, 3.5)], [21.4, sh(.0, .046, .36, .0, .046, .17, 28, 3.5)]] },
  { t0: 21.5, keys: [[21.5, sh(.0, .05, .38, .0, .046, .16, 30, 3.5)], [27.4, sh(-.02, .05, .34, -.02, .046, .14, 30, 3.5)]] },
  { t0: 27.5, keys: [[27.5, sh(-.04, .05, .38, -.04, .046, .17, 30, 3)], [32.5, sh(-.04, .05, .36, -.03, .046, .19, 30, 3)], [38.4, sh(.0, .05, .4, .0, .04, .2, 34, 3)]] },
  { t0: 38.5, keys: [[38.5, sh(-.06, .05, .4, -.06, .045, .17, 30, 3.5)], [46.4, sh(-.04, .05, .34, -.03, .045, .17, 28, 4)]] },
  { t0: 46.5, keys: [[46.5, sh(-.04, .045, .42, -.03, .035, .19, 34, 3.5, .23)], [56.8, sh(-.03, .04, .4, -.03, .035, .19, 34, 3.5, .21)]] },
  { t0: 56.9, keys: [[56.9, sh(-.03, .05, .4, -.02, .045, .18, 30, 3)], [61.6, sh(.04, .05, .4, .06, .045, .18, 32, 3)]] },
  { t0: 61.7, keys: [[61.7, sh(0, .1, .5, 0, .04, .15, 34, 3)], [63.0, sh(0, .06, .42, 0, .04, .15, 32, 3)]] },
  { t0: 63.1, keys: [[63.1, sh(-.03, .055, .44, 0, .04, .14, 32, 3)], [69.3, sh(0, .05, .38, .015, .04, .14, 30, 3)]] },
  { t0: 69.4, keys: [[69.4, sh(.0, .03, .32, .02, .016, .12, 28, 3.5, .21)], [76.4, sh(.0, .035, .34, .02, .02, .12, 28, 3.5, .22)]] },
  { t0: 76.5, keys: [[76.5, sh(.02, .055, .44, .02, .045, .15, 32, 3)], [82.1, sh(.04, .055, .44, .05, .045, .15, 32, 3)]] },
  { t0: 83.5, keys: [[83.5, sh(0, .06, .4, 0, .055, .19, 30, 3)], [86.4, sh(0, .062, .36, 0, .06, .19, 28, 3)]] },
  { t0: 87.7, keys: [[87.7, sh(.0, .06, .44, .0, .04, .12, 32, 3)], [90.2, sh(.0, .05, .36, .01, .04, .12, 28, 3.5)], [95.2, sh(.03, .045, .34, .04, .02, .13, 28, 3.5)], [99.3, sh(.02, .06, .42, .02, .04, .14, 32, 3)]] },
  { t0: 100.6, keys: [[100.6, sh(0, .055, .46, 0, .05, .15, 34, 3)], [109.9, sh(.02, .05, .42, .03, .04, .17, 32, 3)]] },
  { t0: 110, keys: [[110, sh(.03, .05, .4, .03, .035, .22, 32, 3.5)], [119.6, sh(.02, .05, .4, .02, .04, .22, 32, 3.5)]] },
  { t0: 119.7, keys: [[119.7, sh(0, .05, .38, 0, .05, .16, 30, 3.5)], [128.2, sh(0, .05, .4, 0, .05, .17, 30, 3.5)]] },
  { t0: 128.3, keys: [[128.3, sh(0, .055, .46, 0, .05, .17, 34, 3)], [133.3, sh(0, .055, .42, 0, .05, .17, 34, 3)]] },
  { t0: 133.4, keys: [[133.4, sh(-.04, .045, .42, -.05, .035, .25, 30, 4)], [140.9, sh(-.04, .05, .42, -.05, .04, .25, 30, 4)]] },
  { t0: 141, keys: [[141, sh(0, .05, .4, .01, .04, .15, 32, 3)], [147.8, sh(.0, .05, .4, .02, .04, .17, 32, 3)]] },
  { t0: 147.9, keys: [[147.9, sh(0, .05, .44, 0, .05, .19, 34, 3.5)], [158.1, sh(0, .05, .4, 0, .05, .19, 32, 3.5)]] },
  { t0: 158.2, keys: [[158.2, sh(.07, .035, .34, .07, .03, .24, 24, 4.5)], [165.0, sh(.07, .035, .32, .07, .03, .24, 24, 4.5)]] },
  { t0: 165.1, keys: [[165.1, sh(0, .075, .64, 0, .045, .19, 38, 3)], [177.9, sh(0, .07, .58, 0, .045, .19, 38, 3)]] },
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
EV.push({ t: 1.0, type: 'signdrop' }, { t: 21.6, type: 'swish' }, { t: 17.9, type: 'tink' },
  { t: 33.0, type: 'swish' }, { t: 49.5, type: 'ding' }, { t: 52.0, type: 'tink' }, { t: 52.1, type: 'snap' },
  { t: 74.4, type: 'snap' }, { t: 74.6, type: 'bang' }, { t: 77.2, type: 'thump' }, { t: 83.6, type: 'tink' },
  { t: 88.2, type: 'swish' }, { t: 90.4, type: 'swish' }, { t: 91.4, type: 'tap' }, { t: 92.7, type: 'thump' }, { t: 93.5, type: 'bang' }, { t: 93.9, type: 'tink' },
  { t: 103.0, type: 'pop2' }, { t: 103.8, type: 'snap' }, { t: 125.0, type: 'pop2' }, { t: 120.2, type: 'ding' },
  { t: 137.0, type: 'signdrop' }, { t: 141.4, type: 'ding' }, { t: 141.9, type: 'ding' }, { t: 143.4, type: 'tap' },
  { t: 173.3, type: 'signdrop' }, { t: 174.1, type: 'bell' });
for (let k = 0; k < 9; k++) EV.push({ t: 109 + k * 1.15, type: 'tink' });
for (let k = 0; k < 6; k++) EV.push({ t: 115.7 + k * .9, type: 'tap2' });
window.EV = EV.map(e => ({ ...e, t: +e.t.toFixed(3) }));

// ---------- render ----------
const V3 = Q.get('v3d') ? await import('./village3d_halaman.js') : null;
const SNAMES = ['warung', 'mimi', 'inah', 'icin', 'rt', 'dower', 'balai', 'sd'], SP = 2.6; let STORY = null;
let V3o = null; if (V3) { const o = V3o = Q.get('v3d') === 'story' ? (() => { const g = new THREE.Group(); STORY = SNAMES.map(n => { const p = V3.make(THREE, 'page:' + n, { rain: true }); p.visible = false; g.add(p); return p; }); return g; })() : Q.get('v3d') === 'catalog' ? V3.catalog(THREE) : V3.make(THREE, Q.get('v3d'), { rain: !!Q.get('rain'), fall: !!Q.get('fall') }); o.position.set(0, .0, .12); const ps = +(Q.get('ps') || 1); o.scale.setScalar(ps); book.stage.add(o); }
const tmpV = new THREE.Vector3();
const hang = (g, t, t0, yTop, swingA = .25, k = 6, t1 = 1e9) => {
  const u = t - t0; g.visible = u > 0 && t < t1;
  if (!g.visible) return;
  const drop = clamp(u / .22);
  g.position.y = yTop + (1 - eo(drop)) * .12;
  g.rotation.z = Math.sin(u * k) * swingA * Math.exp(-u * 1.4) * (u > .15 ? 1 : 0);
};
const exc = (e, t, t0, x, y, z, life = 1.6) => { const u = t - t0, on = u > 0 && u < life; e.visible = on; if (on) { e.position.set(x, y, z); e.scale.setScalar(back(seg(t, t0, t0 + .22), 2.4) * (1 - seg(t, t0 + life - .3, t0 + life))); e.rotation.z = Math.sin(u * 20) * .1 * (1 - seg(u, 0, .8)); } };
window.render = function (tn) {
  const t = tn;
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
  updatePops(POPS, t); if (V3) { for (const p of POPS) p.g.visible = false; V3.tick(V3o, t); }
  for (let i = 0; i < SPREADS; i++) {
    const g = EX['cloud' + i]; if (!g) continue;
    const vis = (i === spread && turning < 0) || (turning >= 0 && i === turning);
    g.visible = vis; if (!vis) continue;
    g.position.set(-.08 + Math.sin(t * .8 + i) * .004 + i * .02, .27, .0125); g.rotation.z = Math.sin(t * .9 + i) * .03;
  }
  if (EX.sun) { const up = back(seg(t, .6, 2.4), 1.2), dn = ss(seg(t, T[0][0] + .1, T[0][0] + .8)); EX.sun.g.visible = t < T[0][0] + 1; EX.sun.g.position.y = lerp(-.145, -.003, up) - dn * .15 + Math.sin(t * 1.3) * .0015; EX.sun.m.rotation.z = Math.sin(t * 1.2) * .03; }
  for (let i = 0; i < SPREADS; i++) if (EX.sign[i]) EX.sign[i].rotation.z = Math.sin(t * 1.7 + i) * .012;
  // cash box flip-slats: f=1 ghost, f=0 box
  const sf = { 0: 1, 1: 0, 2: 1, 4: 1, 6: t < 120.2 ? 1 : 1 - ss(seg(t, 120.0, 120.4)) };
  const present = turning < 0 && spread !== 5 && (sf[spread] ?? 1) < .5;
  for (let i = 0; i < SPREADS; i++) if (EX.slat[i]) { EX.slat[i].visible = i !== 5 && !(present && i === spread); EX.slat[i].rotation.y = Math.PI * (sf[i] ?? 1); }
  box3.visible = present; if (present) box3.position.set(.033, .0366, .129);
  // people
  const PQ = STORY ? storyAt(t) : (V3 && Q.get('cast')) ? vcast(t) : (Q.get('nopeople') || V3) ? {} : peopleAt(t); if (V3 && Q.get('nosky')) { book.root.traverse(o => { if (o.isMesh) { let p = o, inSt = false; while (p) { if (p === book.stage) { inSt = true; break; } p = p.parent; } if (!inSt) o.visible = false; } }); }
  for (const id of ids) { if (PQ[id]) applyPerson(PEOPLE[id], PQ[id]); else PEOPLE[id].root.visible = PEOPLE[id].shadow.visible = false; }
  { const k = t > 119.8 && t < 125 ? back(seg(t, 119.8, 120.3), 1.7) * (1 - ss(seg(t, 124.4, 124.8))) : 0;
    PAIR.root.visible = k > .003; if (k > .003) { PAIR.root.position.set(-.02, 0, .19); PAIR.pivot.rotation.set(-(Math.PI / 2) * (1 - k), 0, 0); PAIR.root.rotation.z = Math.sin(t * 5) * .012; } }
  // props
  hideAll();
  const cat = catAt(t);
  if (cat) place(cat.name, cat.dir, true, cat.x, cat.y, cat.z, cat);
  // cat shadow-free; sleepZ & hearts near the cat at the end
  if (t > 160.5 && t < 164.9) { place('zz', 1, true, .07 + .012, .03 + ((t * .8) % 1) * .01, .25); }
  if (t > 143.8 && t < 158) { place('heart', 1, Math.sin(t * 2) > .2, .05, .032 + ((t * .6) % 1) * .01, .17); }
  // gecko on the wall (spread 5)
  if (t > 87.9 && t < 92.2) { const u = seg(t, 88.2, 90.0); place('gecko', 1, true, lerp(-.045, .04, ss(u)), .046 + Math.sin(t * 5) * .001, .1, { sc: 2.0 }); }
  // bottle cap rolling and hopping
  if (t > 108.2 && t < 119.8) { const u = (t - 108.2) / 11.6; place('cap', 1, true, lerp(.065, -.02, ss(u)) + Math.sin(t * 3) * .006, Math.abs(Math.sin(t * 4)) * .006, .247, { sc: .6, rz: t * 6 }); }
  // claw marks and the coin between planks (spread 2)
  if (t > 49.4 && t < 61.8) { const k = back(seg(t, 49.4, 49.9), 1.8) * (1 - ss(seg(t, 61.2, 61.8))); place('claw', 1, k > .01, -.075, 0, .2, { sc: 1.5 * k }); }
  if (t > 52.0 && t < 61.8) { const k = back(seg(t, 52, 52.5), 1.8) * (1 - ss(seg(t, 61.2, 61.8))); place('plank', 1, k > .01, .0, 0, .2, { sc: 1.5 * k }); }
  // the cash box
  { let on = false, x = 0, y = 0, z = .19, rz = 0, sc = 1;
    const eq = PQ.anik;
    if (t > 72.6 && t < 76.4) { on = true; x = .031; y = .004; z = .108; }
    else if (t >= 76.4 && t < 83.5) { on = true; const u = ss(seg(t, 76.4, 78.4)); x = lerp(.031, eq ? eq.x + .012 : 0, u); y = lerp(.004, .03, u); z = lerp(.108, .182, u); }
    else if (t >= 83.5 && t < 86.4) { on = true; x = 0; y = .06; z = .19; rz = Math.sin(t * 3) * .02; }
    else if (t >= 87.7 && t < 92.7) { on = true; x = .033; y = .0335; z = .1205; if (t > 91.9) rz = Math.sin(t * 20) * .02; }
    else if (t >= 92.7 && t < 94.2) { on = true; const u = (t - 92.7) / 1.5; x = lerp(.033, .06, u); y = lerp(.0335, 0, u * u); z = lerp(.12, .15, u); rz = u * 1.2; }
    else if (t >= 100.6 && t < 120.0) { on = true; x = (eq ? eq.x : 0) + .02; y = .006; z = .192; sc = .7; }
    place('cbox', 1, on, x, y, z, { rz, sc });
  }
  magn.visible = t > 21.6 && t < 27.5 && !!PQ.anik;
  if (magn.visible) { magn.position.set(PQ.anik.x + .016, .042, .19); magn.scale.setScalar(.62); magn.rotation.z = Math.sin(t * 3) * .05; }
  // "!" and "?" cards
  exc(exclaim, t, 52.1, -.03, .095, .2, 1.6); exc(exclaim2, t, 74.45, -.01, .085, .17, 1.4);
  qm.forEach((g, i) => { const t0 = 14.5 + i * .25, on = t > t0 && t < 17.3; g.visible = on; if (on) { const u = t - t0; g.position.set(.03 + (i - 1) * .024, .085 + Math.sin(u * 3 + i) * .003, .175); g.scale.setScalar(.6 * back(seg(t, t0, t0 + .3), 2) * (1 - seg(t, 16.8, 17.3))); g.rotation.z = Math.sin(u * 5 + i) * .15; } });
  // hung signs
  signA.position.set(-.07, 0, .085); signA.scale.setScalar(.7); hang(signA, t, 1.0, .115, .3, 6, 9.0);
  signCat.position.set(-.085, 0, .1); signCat.scale.setScalar(.6); hang(signCat, t, 137.0, .105, .3, 6, 164.6);
  followSign.position.set(-.005, 0, .24); hang(followSign, t, 173.3, .1, .28);
  bellItem.position.set(.065, 0, .24); hang(bellItem, t, 174.0, .112, .7, 11);
  // lights
  let m0 = MOOD[PM[spread]], m1 = m0, mix = 0;
  if (turning >= 0) { m0 = MOOD[PM[turning]]; m1 = MOOD[PM[turning + 1]]; mix = ss(seg(t, TURNS[turning][0], TURNS[turning][1])); }
  const inBook = seg(t, .1, 1.0);
  sun.color.copy(m0.col).lerp(m1.col, mix); sun.intensity = lerp(m0.si, m1.si, mix) * (.4 + .6 * inBook);
  hemi.intensity = lerp(m0.hemi, m1.hemi, mix); scene.environmentIntensity = lerp(m0.env, m1.env, mix);
  spot.intensity = .9;
  const C = camAt(t); if (Q.get('cam')) { const c = Q.get('cam').split(',').map(Number); C.pos.set(c[0], c[1], c[2]); C.tgt.set(c[3], c[4], c[5]); C.fov = c[6]; C.aper = 0; C.focus = 0; }
  if (STORY) { const i = clamp(Math.floor(t / SP), 0, SNAMES.length - 1), u = t - i * SP; C.pos.set(0, .075, .78 - .05 * clamp(u / SP)); C.tgt.set(0, .12, .2); C.fov = 40; C.aper = 0; C.focus = 0; }
  if (Q.get('fly')) { const K = [[0, 0, 2.3, 1.9, 0, 0, .12, 40], [2.5, 0, .9, 1.1, 0, 0, .3, 40], [4.5, .05, .1, .52, -.05, .04, .19, 40], [7, .35, .1, .62, .25, .04, .3, 40], [9.5, .1, .12, .76, 0, .04, .4, 40], [12, 0, .12, 1.02, -.1, .04, .65, 40], [14, 0, 1.5, 1.7, 0, 0, .2, 40]]; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = ss(seg(t, a[0], b[0])); const v = a.slice(1).map((x, j) => x + (b[j + 1] - x) * u); C.pos.set(v[0], v[1], v[2]); C.tgt.set(v[3], v[4], v[5]); C.fov = v[6]; C.aper = 0; C.focus = 0; }

  cam.position.copy(C.pos); cam.fov = C.fov; cam.lookAt(C.tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  post.dof.focus = C.focus > .001 ? C.focus : C.pos.distanceTo(C.tgt); post.dof.aper = C.aper * RS; post.dof.maxCoc = 14 * RS;
  post.vig.uniforms.fade.value = 1 - (1 - seg(t, 0, .35)) * .9 - seg(t, DURX - .3, DURX) * .6; post.vig.uniforms.warm.value = .12; post.vig.uniforms.amt.value = .32;
  post.bloom.strength = .2;
  if (V3) { if (EX.sun) EX.sun.g.visible = false; for (const g of [...qm, exclaim, exclaim2, signA, signCat, followSign, bellItem, magn, box3]) g.visible = false; hideAll(); }
  scene.updateMatrixWorld(true);
  post.composer.render();
  OX.clearRect(0, 0, W, H);
  if (!V3) for (const a of ACTS) HUD.drawAction(OX, tn, { t0: a[0], text: a[1], p: [W * a[5], H * a[6]], cols: [a[2], a[3]], size: a[4] }, W);
  if (!V3) HUD.drawSubs(OX, tn, W, H);
};
const DURX = Q.get('v3d') === 'story' ? SNAMES.length * SP : Q.get('fly') ? 14 : DUR; window.DUR = DURX;
window.render(0);
window.READY = true;
