// "Anik dan Kotak Uang yang Hilang": paper pop-up book, 9:16. Everything is a pure function of t.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clamp, lerp, seg, ss, eio, eo, back, spring, TAU, mulberry, track, env } from './engine/lib.js';
import { cv } from './engine/paper.js';
import { makeBook, coverCanvases, texOf, PG } from './engine/book.js';
import { cutMesh, mats, blobShadow, thread } from './engine/cutmesh.js';
import { makePost } from './engine/post.js';
import * as A from './art.js';
import { skyPage, groundPage } from './pages.js';
import { PALS } from './pals.js';
import * as AY from './art_ayam.js';
import { buildSets, updatePops, RISE, FOLD } from './sets.js';
import { DUR, TURNS, SPREADS } from './story.js';
import { DUR as DURN } from './story2.js';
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
for (let i = 0; i < SPREADS; i++) { PT.push({ sky: texOf(skyPage(PALS[i])), ground: texOf(groundPage(PALS[i])) }); }
const { L: POPS, ex: EX } = buildSets(book);

// ---------- lights ----------
const lampHead = new THREE.Vector3(-.28, .375, .44);
const spot = new THREE.SpotLight('#ffe3bd', 0, 3, .8, .6, 2); spot.position.copy(lampHead); spot.target.position.set(.02, 0, .15); scene.add(spot, spot.target);
const sun = new THREE.DirectionalLight('#fff3e0', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.00008; sun.shadow.normalBias = .0003; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -.26, right: .26, top: .3, bottom: -.2, near: .1, far: 3 }); sun.target.position.set(0, .05, .12); sun.position.set(-.3, .5, .6); scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#d8e6ff', '#c9a27a', .5); scene.add(hemi);
// extra sky above the backdrop page: same material type + lights, solid colour = the page's top colour, so no dark band shows above it
book.back.geometry.computeBoundingBox();
const _bb = book.back.geometry.boundingBox;
const SKYX = PALS.map(P => { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = P.sky[0]; x.fillRect(0, 0, 4, 4); return texOf(c); });
const skyExt = new THREE.Mesh(new THREE.PlaneGeometry(_bb.max.x - _bb.min.x, .7), new THREE.MeshStandardMaterial({ roughness: .92, color: '#ffffff', map: SKYX[0] }));
skyExt.position.set(0, _bb.max.y + .35 - .0006, .0003); skyExt.receiveShadow = true; book.open.add(skyExt);
const MOOD = [
  { sun: '#fff1d6', si: 2.7, hemi: .55, env: .4 },   // 0 pagi panik
  { sun: '#ffe9b0', si: 2.4, hemi: .5, env: .38 },   // 1 selidik
  { sun: '#aab8ff', si: 1.5, hemi: .42, env: .24 },  // 2 malam
  { sun: '#fff1dc', si: 1.7, hemi: .45, env: .3 },   // 3 rekaman (grafit)
  { sun: '#ffc9a8', si: 2.3, hemi: .5, env: .34 },   // 4 senja / malam perangkap
  { sun: '#fff0d8', si: 2.6, hemi: .55, env: .4 },   // 5 terungkap
].map(m => ({ ...m, col: new THREE.Color(m.sun) }));

// ---------- people ----------
const HT = { anik: .056, igit: .0555, dudut: .041, bapak: .064, ibu: .062, pria: .068, gemuk: .062, pakrt: .066 };   // anik = Embul (CAST.embul alias), pakrt = Pak RT
globalThis.FASTCUT = true; globalThis.PK = parseFloat(new URLSearchParams(location.search).get('pk') || '1');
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
    id, root, pivot, body, shadow, h, spec,
    pose(p) {
      const k = JSON.stringify(p, (kk, v) => typeof v === 'number' ? Math.round(v * 24) / 24 : v);
      if (k === key) return; key = k;
      A.drawPerson(c.getContext('2d'), spec, p); tex.needsUpdate = true;
    },
    head(v = new THREE.Vector3()) { return v.set(0, h * .8, 0).applyMatrix4(body.matrixWorld); },
  };
}
const PEOPLE = {}; for (const id of Object.keys(HT)) { PEOPLE[id] = makePerson(id); book.stage.add(PEOPLE[id].root, PEOPLE[id].shadow); PEOPLE[id].root.visible = false; }

// ---------- misc 3D props ----------
const S = book.stage;
const mk = (item, o) => cutMesh(item, o);
const mirror = it => { const c = cv(it.c.width, it.c.height), x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(it.c, 0, 0); return { ...it, c, ax: 1 - it.ax }; };
const exclaim = [0, 1, 2, 3, 4, 5].map(() => mk(A.exclaim()));
const qm = [0, 1, 2, 3, 4, 5].map(() => { const g = new THREE.Group(), m = mk(A.qMark()); const th = thread(.05); th.scale.y = -1; g.add(m, th); return g; });
const idea = mk(A.bang());
const magn = mk(A.magnifier());
const paws = mk(AY.jejakKaki());
const phone = mk(AY.ponselKamera());
const basket = mk(AY.keranjang());
const bait = mk(AY.umpan());
const sandalM = mk(AY.sandal());
const beastItem = A.shadowBeast(); const beastR = mk(beastItem), beastL = mk(mirror(beastItem));
const dogItem = AY.anjing(); const dogR = mk(dogItem), dogL = mk(mirror(dogItem));
const CHK_COL = [['#f4f0e6', '#d8cfbc', '#e3d9c4'], ['#e8a24a', '#c07a28', '#d28c34'], ['#f6e3b4', '#d9c08a', '#e8d29c'], ['#8a5a3a', '#6a3f24', '#7a4c2e'], ['#fafafa', '#d6d6d6', '#e8e8e8']];
const chk = CHK_COL.map(c => { const it = AY.ayam(...c); return [mk(it), mk(mirror(it))]; });
for (const g of [...exclaim, ...qm, idea, magn, paws, phone, basket, bait, sandalM, beastR, beastL, dogR, dogL, ...chk.flat()]) { g.visible = false; S.add(g); }
paws.rotation.x = -Math.PI / 2;
function hung(item, len) { const g = new THREE.Group(), m = mk(item), th1 = thread(len), th2 = thread(len); const w = item.w * .32; th1.position.set(-w, 0, 0); th2.position.set(w, 0, 0); g.add(m, th1, th2); g.userData.m = m; return g; }
const followSign = hung(A.textSign([{ t: 'FOLLOW', size: 120, face: '"Lilita One"', font: '400', col: '#d9483b' }, { t: 'EMBAH', size: 90 }, { t: 'INFORMASI', size: 90 }], .082, .075), .17);
const bellItem = hung(A.bell(), .12);
for (const g of [followSign, bellItem]) { g.visible = false; S.add(g); }

// ---------- people timeline ----------
const blinkAt = (t, ph = 0) => { const u = ((t + ph) % 3.3) / 3.3; return u > .94 ? Math.sin((u - .94) / .06 * Math.PI) : 0; };
const T = TURNS;
const WIN = (t, a, b, d = .5) => Math.min(back(seg(t, a, a + d), 1.7), 1 - ss(seg(t, b, b + .35)));
const arr = i => T[i - 1][1] - .4, lft = i => T[i][0];   // spread i arrives (rises before the turn ends) / leaves (folds when the turn starts)
// presence windows [a, b, stagger] per person: they pop up with their spread and fold down with it
const PW_ = {
  anik: [[arr(1), lft(1)], [arr(2), lft(2)], [arr(3), lft(3)], [arr(4), lft(4)], [arr(5), 1e9]],
  igit: [[arr(1) + .12, lft(1)], [arr(2) + .1, lft(2)], [arr(3) + .1, lft(3)], [arr(4) + .1, lft(4)], [arr(5) + .15, 1e9]],
  bapak: [[1.6, lft(0)], [59.1, lft(4)], [arr(5) + .2, 1e9]],
  ibu: [[1.8, lft(0)], [59.3, lft(4)], [arr(5) + .3, 1e9]],
  gemuk: [[2.0, lft(0)], [59.5, lft(4)], [arr(5) + .4, 1e9]],
  pria: [[2.2, lft(0)], [59.7, lft(4)], [arr(5) + .5, 1e9]],
  dudut: [[63.3, lft(4)], [arr(5) + .25, 1e9]],
  pakrt: [[101.4, 1e9]],
};
// pose segments [t0, t1, def]: def = { x, z, tx?, tz?, w?: [t0,t1] walk window, p: pose, f: face, d: dir, e: extra params }
const SEG = {
  anik: [
    [14.0, 17.0, { x: -.06, z: .17, tx: -.035, tz: .17, w: [14.0, 15.2], p: 'berdiri', f: 'penasaran', d: 1 }],
    [17.0, 21.9, { x: -.035, z: .17, p: 'menunduk', f: 'penasaran', d: 1 }],
    [21.9, 25.9, { x: -.035, z: .17, p: 'dudukLantai', f: 'kaget', d: 1 }],
    [25.9, 28.0, { x: -.035, z: .17, p: 'lompatGirang', f: 'semangat', d: 1 }],
    [28.0, 33.0, { x: -.035, z: .17, tx: -.01, tz: .17, w: [28.0, 29.5], p: 'berpikirDagu', f: 'semangat', d: 1 }],
    [34.6, 38.6, { x: -.05, z: .18, p: 'dudukLantai', f: 'serius', d: 1 }],
    [40.1, 45.0, { x: -.045, z: .2, p: 'berpikirDagu', f: 'serius', d: 1 }],
    [45.0, 49.7, { x: -.045, z: .2, p: 'tutupMulut', f: 'kaget', d: 1 }],
    [51.2, 54.9, { x: -.01, z: .19, p: 'dudukLantai', f: 'fokus', d: 1 }],
    [54.9, 63.2, { x: -.01, z: .21, p: 'intip', f: 'cemas', d: 1 }],
    [63.2, 68.9, { x: -.03, z: .22, p: 'lompatKaget', f: 'kaget', d: 1 }],
    [70.4, 79.9, { x: -.05, z: .21, p: 'bingung', f: 'penasaran', d: 1 }],
    [79.9, 85.6, { x: -.05, z: .21, p: 'berdiri', f: 'serius', d: 1 }],
    [85.6, 92.5, { x: -.05, z: .21, p: 'menunjuk', f: 'lembut', d: 1 }],
    [92.5, 97.4, { x: -.05, z: .21, p: 'tepuk', f: 'senang', d: 1 }],
    [97.4, 103.5, { x: -.05, z: .21, p: 'tutupMulut', f: 'kaget', d: 1 }],
    [103.5, 107.8, { x: -.05, z: .21, p: 'tertawaTerbahak', f: 'tertawa', d: 1 }],
    [107.8, 115.8, { x: -.01, z: .22, p: 'berpikirDagu', f: 'lembut', d: 1 }],
    [115.8, 120.4, { x: -.01, z: .22, tx: -.055, tz: .22, w: [116.0, 117.4], p: 'tertawaTerbahak', f: 'tertawa', d: 1 }],
    [120.4, 125.4, { x: -.055, z: .22, p: 'menunjuk', f: 'semangat', d: 1 }],
    [125.4, 140, { x: -.055, z: .22, p: 'melambai', f: 'senang', d: 1 }],
  ],
  igit: [
    [14.1, 21.9, { x: -.085, z: .19, tx: -.07, tz: .19, w: [14.1, 15.3], p: 'berdiri', f: 'penasaran', d: 1 }],
    [21.9, 28.0, { x: -.07, z: .19, p: 'tutupMulut', f: 'kaget', d: 1 }],
    [28.0, 33.0, { x: -.07, z: .19, p: 'tepuk', f: 'semangat', d: 1 }],
    [34.6, 35.8, { x: -.08, z: .2, p: 'dudukLantai', f: 'santai', d: 1 }],
    [35.8, 38.6, { x: -.08, z: .2, p: 'tidurBerdiri', d: 1 }],
    [40.1, 45.0, { x: -.08, z: .21, p: 'berdiri', f: 'penasaran', d: 1 }],
    [45.0, 49.7, { x: -.08, z: .21, p: 'gemetar', f: 'takut', d: 1 }],
    [51.2, 63.2, { x: -.065, z: .2, p: 'dudukLantai', f: 'gugup', d: 1 }],
    [63.2, 68.9, { x: -.065, z: .2, p: 'lompatKaget', f: 'kaget', d: 1 }],
    [70.4, 85.6, { x: -.085, z: .22, p: 'bingung', f: 'penasaran', d: 1 }],
    [85.6, 103.5, { x: -.085, z: .22, p: 'tepuk', f: 'senang', d: 1 }],
    [103.5, 140, { x: -.085, z: .22, p: 'tertawaTerbahak', f: 'tertawa', d: 1 }],
  ],
  dudut: [
    [63.4, 68.9, { x: .085, z: .2, p: 'gugupAwan', f: 'gugup', d: -1 }],
    [70.5, 79.9, { x: .07, z: .22, p: 'menunduk', f: 'sedih', d: -1 }],
    [79.9, 85.6, { x: .07, z: .22, p: 'gugupAwan', f: 'gugup', d: -1 }],
    [85.6, 92.5, { x: .07, z: .22, tx: .1, tz: .23, w: [86.0, 88.0], p: 'berdiri', f: 'senang', d: 1 }],
    [92.5, 140, { x: .1, z: .23, p: 'tertawaTerbahak', f: 'tertawa', d: -1 }],
  ],
  bapak: [
    [1.7, 7.0, { x: -.1, z: .17, p: 'lompatKaget', f: 'kaget', d: 1 }],
    [7.0, 12.9, { x: -.1, z: .17, p: 'bingung', f: 'cemas', d: 1 }],
    [59.2, 68.9, { x: -.09, z: .19, p: 'lompatKaget', f: 'kaget', d: 1 }],
    [70.5, 92.5, { x: -.09, z: .19, p: 'berdiri', f: 'lembut', d: 1 }],
    [92.5, 140, { x: -.09, z: .19, p: 'tepuk', f: 'senang', d: 1 }],
  ],
  ibu: [
    [1.9, 7.0, { x: -.06, z: .2, p: 'tutupMulut', f: 'panik', d: 1 }],
    [7.0, 12.9, { x: -.06, z: .2, p: 'gugupAwan', f: 'cemas', d: 1 }],
    [59.4, 68.9, { x: -.075, z: .23, p: 'tutupMulut', f: 'kaget', d: 1 }],
    [70.5, 92.5, { x: -.08, z: .23, p: 'berdiri', f: 'lembut', d: 1 }],
    [92.5, 140, { x: -.08, z: .23, p: 'tepuk', f: 'senang', d: 1 }],
  ],
  gemuk: [
    [2.1, 7.0, { x: .05, z: .2, p: 'lompatKaget', f: 'kaget', d: -1 }],
    [7.0, 12.9, { x: .05, z: .2, p: 'garukKepala', f: 'gugup', d: -1 }],
    [59.6, 68.9, { x: .095, z: .19, p: 'lompatKaget', f: 'kaget', d: -1 }],
    [70.5, 92.5, { x: .1, z: .17, p: 'berdiri', f: 'lembut', d: -1 }],
    [92.5, 140, { x: .1, z: .17, p: 'tertawaTerbahak', f: 'tertawa', d: -1 }],
  ],
  pria: [
    [2.3, 7.0, { x: .095, z: .17, p: 'tutupMulut', f: 'kaget', d: -1 }],
    [7.0, 12.9, { x: .095, z: .17, p: 'bingung', f: 'cemas', d: -1 }],
    [59.8, 68.9, { x: .07, z: .25, p: 'lompatKaget', f: 'kaget', d: 1 }],
    [70.5, 92.5, { x: .085, z: .25, p: 'berdiri', f: 'lembut', d: 1 }],
    [92.5, 140, { x: .085, z: .25, p: 'tepuk', f: 'senang', d: 1 }],
  ],
  pakrt: [
    [101.4, 103.5, { x: -.14, z: .2, tx: -.095, tz: .2, w: [101.4, 103.2], p: 'berdiri', f: 'netral', d: 1 }],
    [103.5, 105.6, { x: -.095, z: .2, p: 'lompatKaget', f: 'kaget', d: 1 }],
    [105.6, 107.8, { x: -.095, z: .2, p: 'marahMarah', f: 'marah', d: 1 }],
    [107.8, 140, { x: -.095, z: .2, p: 'tertawaTerbahak', f: 'tertawa', d: 1 }],
  ],
};
function actor(id, i, t) {
  const q = { vis: false, x: 0, z: .2, k: 0, pose: {}, rz: 0 };
  const win = (PW_[id] || []).find(w => t >= w[0] && t < w[1] + .6); if (!win) return q;
  let s = null; for (const g of SEG[id]) if (g[0] <= t) s = g; if (!s) s = SEG[id][0];
  const d = s[2], spec = PEOPLE[id].spec;
  let x = d.x, z = d.z, moving = false;
  if (d.tx != null) { const u = ss(seg(t, d.w[0], d.w[1])); x = lerp(d.x, d.tx, u); z = lerp(d.z, d.tz, u); moving = u > 0 && u < 1; }
  const dir = d.d || 1;
  const p = moving ? A.pose('jalan', t, spec, d.tx >= d.x ? 1 : -1, d.f) : A.pose(d.p || 'berdiri', t - s[0], spec, dir, d.f);
  q.vis = true; q.x = x; q.z = z; q.k = WIN(t, win[0] + (i % 3) * .08, win[1]);
  q.pose = { ...p, blink: blinkAt(t, i * .7), ...(d.e || {}) };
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
  P.shadow.position.set(q.x, .0006, q.z); P.shadow.scale.set(1.0 * (q.sx || 1), 1, 1); P.shadow.material.opacity = .35 * clamp(q.k * 3);
}

// ---------- shots ----------
// key = [px,py,pz, tx,ty,tz, fov, aperture, focusDist(0 = auto)] ; world metres (stage y is offset by PG)
const P_ = (x, y, z) => [x, y + PG, z];
const sh = (a, b, c, d, e, f, fov = 30, ap = 3, fo = 0) => [...P_(a, b, c), ...P_(d, e, f), fov, ap, fo];
// framing for 9:16: visible half-width at the target = (camZ - tgtZ) * DM * tan(fov/2) * aspect, DM = 1.35, aspect = 9/16.
// fr(cx, halfW, fov, tz) puts the camera so that +-halfW around cx is visible and the ground line sits ~66% down the frame (above the subtitles).
const fr = (cx, hw, fov = 34, tz = .16, ap = 3, fo = 0) => {
  const ty = .569 * hw, pz = tz + hw / (1.35 * Math.tan(fov * Math.PI / 360) * .5625);
  return sh(cx, ty + .012, pz, cx, ty, tz, fov, ap, fo);
};
const SHOTS = [
  { t0: 0, keys: [[0, sh(0, .03, .3, 0, .03, .08, 34, 3.5)], [1.65, fr(0, .125, 36, .12)]] },
  { t0: 1.65, keys: [[1.65, fr(0, .12, 36, .12)], [6.3, fr(-.03, .1, 34, .12, 3.5)]] },
  { t0: 6.3, keys: [[6.3, fr(0, .125, 38, .14)], [12.8, fr(0, .115, 38, .14)]] },
  { t0: 12.9, keys: [[12.9, fr(-.02, .125, 36, .15)], [14.3, fr(-.05, .08, 32, .17)]] },
  { t0: 14.4, keys: [[14.4, fr(-.055, .07, 30, .17, 3.5)], [21.8, fr(-.055, .06, 30, .17, 4)]] },
  { t0: 21.9, keys: [[21.9, fr(-.035, .065, 30, .16, 3.5)], [25.8, fr(-.035, .058, 30, .16, 4)]] },
  { t0: 25.9, keys: [[25.9, fr(-.035, .045, 28, .17, 4)], [27.9, fr(-.035, .038, 26, .17, 4.5)]] },
  { t0: 28.0, keys: [[28.0, fr(-.01, .085, 32, .16)], [33.0, fr(0, .075, 32, .16)]] },
  { t0: 33.1, keys: [[33.1, fr(-.02, .125, 36, .15)], [34.5, fr(-.02, .095, 34, .15)]] },
  { t0: 34.6, keys: [[34.6, fr(-.02, .095, 34, .16, 3.5)], [38.5, fr(-.03, .085, 32, .16, 3.5)]] },
  { t0: 38.6, keys: [[38.6, fr(-.04, .11, 36, .16)], [44.0, fr(-.04, .085, 32, .18)]] },
  { t0: 44.1, keys: [[44.1, fr(-.04, .12, 36, .15)], [49.5, fr(-.04, .105, 34, .15, 3.5)]] },
  { t0: 49.6, keys: [[49.6, fr(-.01, .125, 36, .16)], [54.8, fr(.01, .08, 32, .16, 3.5)]] },
  { t0: 54.9, keys: [[54.9, fr(.0, .085, 32, .16)], [59.0, fr(.005, .07, 30, .16, 3.5)]] },
  { t0: 59.1, keys: [[59.1, fr(0, .125, 40, .17)], [63.0, fr(0, .12, 40, .17)]] },
  { t0: 63.1, keys: [[63.1, fr(.02, .115, 36, .17, 3.5)], [68.8, fr(.02, .105, 36, .17, 3.5)]] },
  { t0: 68.9, keys: [[68.9, fr(0, .125, 38, .17)], [70.3, fr(0, .1, 34, .18)]] },
  { t0: 70.4, keys: [[70.4, fr(.005, .1, 34, .18, 3.5)], [73.7, fr(.01, .09, 32, .18, 3.5)]] },
  { t0: 73.8, keys: [[73.8, fr(.04, .09, 32, .18, 3.5)], [79.8, fr(.08, .085, 32, .18, 3.5)]] },
  { t0: 79.9, keys: [[79.9, fr(.03, .105, 34, .2, 3.5)], [85.5, fr(.035, .1, 34, .2, 3.5)]] },
  { t0: 85.6, keys: [[85.6, fr(.005, .125, 38, .2)], [92.4, fr(.005, .12, 38, .2)]] },
  { t0: 92.5, keys: [[92.5, fr(0, .125, 40, .18)], [97.4, fr(0, .12, 40, .18)]] },
  { t0: 97.5, keys: [[97.5, fr(-.02, .06, 28, .2, 4)], [103.4, fr(-.025, .05, 26, .2, 4.5)]] },
  { t0: 103.5, keys: [[103.5, fr(-.065, .095, 34, .2)], [107.7, fr(-.065, .085, 32, .2)]] },
  { t0: 107.8, keys: [[107.8, fr(-.01, .05, 28, .22, 3.5)], [115.8, fr(-.01, .042, 26, .22, 4.5)]] },
  { t0: 115.9, keys: [[115.9, fr(0, .125, 40, .18)], [120.3, fr(0, .12, 40, .18)]] },
  { t0: 120.4, keys: [[120.4, fr(0, .11, 36, .2)], [125.3, fr(0, .12, 38, .2)]] },
  { t0: 125.4, keys: [[125.4, fr(0, .125, 40, .2)], [127.3, sh(0, .32, .9, 0, .03, .15, 38, 1.5)]] },
];
for (const s of SHOTS) s.f = track(s.keys);
function camAt(t) {
  let s = SHOTS[0]; for (const S_ of SHOTS) if (t >= S_.t0) s = S_;
  const v = s.f(t), DM = s.dm ?? 1.35;
  const tg = new THREE.Vector3(v[3], v[4], v[5]), ps = new THREE.Vector3(v[0], v[1], v[2]); ps.sub(tg).multiplyScalar(DM).add(tg);
  return { pos: ps, tgt: tg, fov: v[6], aper: v[7], focus: v[8] };
}

// ---------- events for the mixer (narration timeline) ----------
const EV = [];
EV.push({ t: .05, type: 'creak', d: 1.3 }, { t: 1.25, type: 'thump' });
for (const r of POPS) EV.push({ t: RISE[r.spread] + r.d + .12, type: 'pop', s: r.spread });
for (const [a, b] of TURNS) EV.push({ t: a + .15, type: 'page', d: b - a });
EV.push({ t: 2.9, type: 'tab', d: 1.5 },
  { t: 2.95, type: 'tink' }, { t: 3.85, type: 'tink' }, { t: 4.75, type: 'tink' }, { t: 5.55, type: 'tink' }, { t: 6.45, type: 'tink' },
  { t: 22.3, type: 'bang' }, { t: 26.2, type: 'ding' }, { t: 30.6, type: 'drop' }, { t: 35.0, type: 'tap' },
  { t: 46.2, type: 'snap' }, { t: 52.0, type: 'drop' }, { t: 56.85, type: 'bang' }, { t: 59.3, type: 'bang' }, { t: 64.0, type: 'pop2' },
  { t: 74.0, type: 'tap' }, { t: 74.5, type: 'tap' }, { t: 75.0, type: 'tap' }, { t: 101.2, type: 'tink' }, { t: 103.7, type: 'bang' },
  { t: 120.7, type: 'signdrop' }, { t: 121.5, type: 'bell' });
window.EV = EV.map(e => ({ ...e, t: +e.t.toFixed(3) }));

// ---------- render ----------
const tmpV = new THREE.Vector3();
const hang = (g, t, t0, y0, yTop, swingA = .25, k = 6) => {   // a card dropping on strings and swinging
  const u = t - t0; g.visible = u > 0;
  if (!g.visible) return;
  const drop = clamp(u / .22);
  g.position.y = yTop + (1 - eo(drop)) * .12;
  g.rotation.z = Math.sin(u * k) * swingA * Math.exp(-u * 1.4) * (u > .15 ? 1 : 0);
};
const popIcon = (e, t, t0, x, y, z, life = 1.6) => { const u = t - t0, on = u > 0 && u < life; e.visible = on; if (on) { e.position.set(x, y, z); e.scale.setScalar(back(seg(t, t0, t0 + .22), 2.4) * (1 - seg(t, t0 + life - .3, t0 + life))); e.rotation.z = Math.sin(u * 20) * .1 * (1 - seg(u, 0, .8)); } };
const CHX = [-.065, -.045, -.025, -.005, .015];
function chickenState(i, t) {
  const bob = (ph = 0) => Math.abs(Math.sin(t * 6 + i * 1.7 + ph)) * .0016;
  if (t < 13.5) {                                    // spread 0: in the coop, vanishing one by one
    const tv = [2.9, 3.8, 4.7, 5.5, 6.4][i], u = seg(t, tv, tv + .35);
    if (t > tv + .36 || t < 1.7) return null;
    return { x: CHX[i], y: .004 + (t < tv ? bob() : Math.sin(u * Math.PI) * .012), z: .105, f: 0, k: t < tv ? back(seg(t, 1.7 + i * .1, 2.2 + i * .1), 1.7) : 1 - ss(u) };
  }
  if (t >= 44 && t < 49.7 && i === 1) {              // spread 3: the recording; the beast carries this one off
    const grab = t > 46.9, bx = beastX(t);
    return { x: grab ? bx + .012 : -.02, y: grab ? .013 : .004, z: grab ? .16 : .105, f: grab ? 1 : 0, k: 1 };
  }
  if (t >= 70.3) {                                    // spread 5: with the dog, in the garden corner, back in the coop
    const a = back(seg(t, 70.5 + i * .08, 70.9 + i * .08), 1.7);
    const x0 = .01 + i * .017, z0 = .185, x1 = .075 + i * .009, z1 = .17 + (i % 2) * .02, x2 = -.065 + i * .02, z2 = .105;
    const m1 = ss(seg(t, 74 + i * .1, 77.4 + i * .1)), m2 = ss(seg(t, 88 + i * .1, 91.4 + i * .1));
    const x = lerp(lerp(x0, x1, m1), x2, m2), z = lerp(lerp(z0, z1, m1), z2, m2);
    const mv = (m1 > 0 && m1 < 1) || (m2 > 0 && m2 < 1);
    return { x, y: .0035 + (mv ? Math.abs(Math.sin(t * 11 + i)) * .004 : bob()), z, f: (m2 > 0 && m2 < 1) ? 1 : 0, k: a };
  }
  return null;
}
function beastX(t) { return t < 46.7 ? lerp(-.14, 0, ss(seg(t, 45.3, 46.7))) : lerp(0, -.14, ss(seg(t, 46.95, 49.5))); }
function dogState(t) {
  if (t >= 63.9 && t < 68.9) return { x: .033, z: .15, f: 0, k: back(seg(t, 63.9, 64.4), 1.7), hop: Math.abs(Math.sin(t * 7)) * .002 };
  if (t < 70.3) return null;
  let x, z, f = 0, hop = 0;
  if (t < 74) { x = .02; z = .17; }
  else if (t < 77.5) { const u = ss(seg(t, 74, 77.5)); x = lerp(.02, .1, u); z = lerp(.17, .19, u); hop = Math.abs(Math.sin(t * 11)) * .0035; }
  else if (t < 92) { x = .1; z = .19; f = 1; }
  else if (t < 94) { const u = ss(seg(t, 92, 94)); x = lerp(.1, .045, u); z = lerp(.19, .2, u); f = 1; hop = Math.sin(u * Math.PI) * .002; }
  else if (t < 97.4) { x = .045; z = .2; f = 1; }
  else if (t < 101) { const u = ss(seg(t, 97.4, 101)); x = lerp(.045, -.02, u); z = .2; f = 1; hop = Math.abs(Math.sin(t * 9)) * .002; }
  else { x = -.02; z = .2; f = 1; hop = Math.abs(Math.sin(t * 5)) * .0012; }
  return { x, z, f, k: back(seg(t, 70.4, 70.9), 1.7), hop };
}
window.render = function (tn) {
  const t = U(tn);
  book.setOpen(lerp(1.0, Math.PI / 2, eio(seg(t, 0, 1.3))));
  let spread = 0; for (let i = 0; i < TURNS.length; i++) if (t >= TURNS[i][0] + .3) spread = i + 1;
  let turning = -1; for (let i = 0; i < TURNS.length; i++) if (t >= TURNS[i][0] + .3 && t < TURNS[i][1] - .15) turning = i;
  book.groundMat.map = PT[spread].ground; book.groundMat.needsUpdate = true;
  const skyIdx = turning >= 0 ? turning : spread; book.backMat.map = PT[skyIdx].sky; book.backMat.needsUpdate = true; skyExt.material.map = SKYX[skyIdx]; skyExt.material.needsUpdate = true;
  if (turning >= 0) {
    const a = TURNS[turning][0] + .3, b = TURNS[turning][1] - .15;
    book.leafFront.material.map = PT[turning].ground; book.leafBack.material.map = PT[turning + 1].sky;
    book.leafFront.material.emissiveMap = book.leafFront.material.map; book.leafBack.material.emissiveMap = book.leafBack.material.map;
    book.leafFront.material.needsUpdate = book.leafBack.material.needsUpdate = true;
    book.setLeaf(eio(seg(t, a, b)));
  } else book.setLeaf(0);
  updatePops(POPS, t);
  const still = turning < 0;
  // clouds on the backdrop (one per spread)
  for (let i = 0; i < SPREADS; i++) {
    const g = EX['cloud' + i]; if (!g) continue;
    const vis = (i === spread && turning < 0) || (turning >= 0 && i === turning);
    g.visible = vis; if (!vis) continue;
    g.position.set(-.08 + Math.sin(t * .8 + i) * .004 + i * .02, .27, .0125); g.rotation.z = Math.sin(t * .9 + i) * .03;
  }
  // sun on a stick (spread 0): rises behind the hills, drops when the page turns
  if (EX.sun) { const up = back(seg(t, 1.6, 3.6), 1.2), dn = ss(seg(t, T[0][0] + .1, T[0][0] + .8)); EX.sun.g.visible = t > 1.5 && t < T[0][0] + 1; EX.sun.g.position.y = lerp(-.145, -.003, up) - dn * .15 + Math.sin(t * 1.3) * .0015; EX.sun.m.rotation.z = Math.sin(t * 1.2) * .03; }
  // the coop wobbles when the villagers are baffled (spread 0)
  if (EX.coop[0]) EX.coop[0].m.rotation.z = Math.sin(t * 17) * .008 * seg(t, 6.4, 6.7) * (1 - seg(t, 8.5, 9));
  // people
  sun.castShadow = !(window.DBG && window.DBG.noShadow);
  if (!(window.DBG && window.DBG.noPeople)) Object.keys(PEOPLE).forEach((id, i) => applyPerson(PEOPLE[id], actor(id, i, t)));
  // chickens
  chk.forEach(([r, l], i) => {
    const c = still ? chickenState(i, t) : null;
    r.visible = l.visible = false; if (!c || c.k < .01) return;
    const m = c.f ? l : r; m.visible = true; m.position.set(c.x, c.y, c.z); m.scale.setScalar(c.k * 1.25);
  });
  // dog
  { const d = still ? dogState(t) : null; dogR.visible = dogL.visible = false;
    if (d && d.k > .01) { const m = d.f ? dogL : dogR; m.visible = true; m.position.set(d.x, (d.hop || 0), d.z); m.scale.setScalar(d.k); m.rotation.z = Math.sin(t * 14) * .03;
      const sOn = t > 101.18; sandalM.visible = sOn && t >= 101.18; if (sOn) { sandalM.position.set(d.x + (d.f ? -.016 : .016), (d.hop || 0) + .004, d.z + .001); sandalM.scale.setScalar(back(seg(t, 101.18, 101.5), 2)); sandalM.rotation.z = d.f ? .5 : -.5; } }
    else sandalM.visible = false; }
  // the shadow animal on the phone recording (spread 3, grey page)
  { const on = still && spread === 3 && t > 45.2 && t < 49.6, bx = beastX(t), faceL = t > 46.8; beastR.visible = beastL.visible = false;
    if (on) { const b = faceL ? beastL : beastR; b.visible = true; b.position.set(bx, .0007 + Math.abs(Math.sin(t * 10)) * .0025, .16); b.scale.setScalar(.8); } }
  // magnifier (spread 1), paw prints (spreads 1, 2), phone camera, basket trap + bait
  { const on = still && spread === 1 && t > 14.5; magn.visible = on; if (on) { const k = back(seg(t, 14.5, 15.0), 1.7); magn.position.set(-.006, 0, .215); magn.scale.setScalar(k * .8); magn.rotation.z = Math.sin(t * 2.4) * .06 - .1; } }
  { const on = still && ((spread === 1 && t > 21.95) || spread === 2); paws.visible = on; if (on) { paws.position.set(.0, .0006, .15); paws.scale.setScalar(back(seg(t, 21.95, 22.4), 1.7) * (spread === 2 ? 1 : 1)); } }
  { const s1 = spread === 1 && t > 30.6, s2 = spread === 2, s3 = spread === 3 && t < 46.5; phone.visible = still && (s1 || s2 || s3);
    if (phone.visible) { if (s3) { phone.position.set(.0, 0, .24); phone.scale.setScalar(1.9); } else { phone.position.set(.052, 0, .125); phone.scale.setScalar(back(seg(t, 30.6, 31.0), 1.8)); } phone.rotation.z = Math.sin(t * 1.5) * .02; } }
  { const on = still && spread === 4 && t > 51.8 && t < 65.2; basket.visible = on;
    if (on) { const prop = 1 - ss(seg(t, 56.8, 57.05)), lift = ss(seg(t, 63.7, 64.3)), shake = (t > 57.3 && t < 63.7) ? Math.sin(t * 28) * .035 : 0;
      basket.position.set(.033, lift * .03, .15); basket.scale.setScalar(back(seg(t, 51.8, 52.3), 1.7) * (1 - ss(seg(t, 64.6, 65.2)))); basket.rotation.z = prop * .5 + shake;
      bait.visible = t > 52.8 && t < 56.8; bait.position.set(.052, 0, .165); bait.scale.setScalar(back(seg(t, 52.8, 53.2), 1.7)); }
    else bait.visible = false; }
  // icons
  popIcon(exclaim[0], t, 22.3, -.012, .06, .17); popIcon(exclaim[1], t, 46.2, -.06, .075, .21); popIcon(exclaim[2], t, 59.3, -.02, .088, .2, 1.8);
  popIcon(exclaim[3], t, 59.9, .09, .09, .2, 1.5); popIcon(exclaim[4], t, 103.8, -.115, .092, .2, 1.8); popIcon(exclaim[5], t, 63.5, .1, .068, .2, 1.4);
  for (const e of exclaim) if (!still) e.visible = false;
  idea.visible = still && t > 26.2 && t < 27.9; if (idea.visible) { idea.position.set(-.035, .075 + Math.sin(t * 6) * .002, .17); idea.scale.setScalar(back(seg(t, 26.2, 26.5), 2.2) * (1 - seg(t, 27.6, 27.9))); }
  qm.forEach((g, i) => {
    let on = false;
    if (i < 3 && spread === 0 && t > 9 && t < 12.8) { const t0 = 9 + i * .4; on = t > t0; if (on) { hang(g, t, t0, 0, .098 + (i % 2) * .008, .3); g.position.x = [-.1, .05, .095][i]; g.position.z = [.17, .2, .17][i]; g.scale.setScalar(1); } }
    if (i === 3 && spread === 5 && t > 95.4 && t < 97.4) { on = true; hang(g, t, 95.4, 0, .06, .3); g.position.x = .0; g.position.z = .2; g.scale.setScalar(1); }
    g.visible = on && still;
  });
  followSign.position.x = .025; followSign.position.z = .21; hang(followSign, t, 120.7, 0, .1, .28);
  bellItem.position.x = .06; bellItem.position.z = .205; hang(bellItem, t, 121.5, 0, .112, .7, 11);
  // ---- lights per spread (blended over the page turn)
  let m0 = MOOD[spread], m1 = MOOD[spread], mix = 0;
  if (turning >= 0) { m0 = MOOD[turning]; m1 = MOOD[turning + 1]; mix = ss(seg(t, TURNS[turning][0], TURNS[turning][1])); }
  const inBook = seg(t, .1, 1.0), night = spread === 4 ? ss(seg(t, 54.9, 55.9)) : 0;
  sun.color.copy(m0.col).lerp(m1.col, mix).lerp(new THREE.Color('#8fa0ff'), night * .7); sun.intensity = lerp(m0.si, m1.si, mix) * (.4 + .6 * inBook) * (1 - night * .5);
  hemi.intensity = lerp(m0.hemi, m1.hemi, mix) * (1 - night * .3); scene.environmentIntensity = lerp(m0.env, m1.env, mix) * (1 - night * .3);
  spot.intensity = .9;
  // ---- camera
  const C = camAt(t);
  cam.position.copy(C.pos); cam.fov = C.fov; cam.lookAt(C.tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  post.dof.focus = C.focus > .001 ? C.focus : C.pos.distanceTo(C.tgt); post.dof.aper = C.aper * RS; post.dof.maxCoc = 14 * RS;
  post.vig.uniforms.fade.value = 1 - (1 - seg(t, 0, .35)) * .9; post.vig.uniforms.warm.value = .12; post.vig.uniforms.amt.value = .32;
  post.bloom.strength = .2;
  scene.updateMatrixWorld(true);
  post.composer.render();
  // ---- overlay: action words and narration subtitles
  OX.clearRect(0, 0, W, H); OX.save(); OX.scale(W / 1080, H / 1920);
  HUD.drawBubble(OX, tn, null, 1080, 1920);
  HUD.drawAction(OX, tn, { t0: 2.7, text: 'HILANG!', p: [1080 * .5, 1920 * .3], cols: ['#ff8a7a', '#d9352b'] }, 1080);
  HUD.drawAction(OX, tn, { t0: 22.2, text: 'JEJAK!', p: [1080 * .5, 1920 * .3], cols: ['#ffe27a', '#e09a20'] }, 1080);
  HUD.drawAction(OX, tn, { t0: 26.1, text: 'IDE!', p: [1080 * .5, 1920 * .3], cols: ['#fff35a', '#ff9a2e'] }, 1080);
  HUD.drawAction(OX, tn, { t0: 59.2, text: 'KAGET!', p: [1080 * .5, 1920 * .3], cols: ['#ff8a7a', '#d9352b'] }, 1080);
  HUD.drawAction(OX, tn, { t0: 65.0, text: 'ANJING?!', p: [1080 * .5, 1920 * .3], cols: ['#a8f0ff', '#2fa8e0'], size: 130 }, 1080);
  HUD.drawAction(OX, tn, { t0: 103.6, text: 'WADUH!', p: [1080 * .5, 1920 * .3], cols: ['#fff35a', '#ff9a2e'] }, 1080);
  HUD.drawSubs(OX, tn, 1080, 1920);
  OX.restore();
};
window.DUR = DURN;
window.render(0);
window.READY = true;
