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
import { PAL, skyPage, groundPage } from './pages.js';
import { buildSets, updatePops, RISE, FOLD } from './sets.js';
import { DUR, TURNS, SPREADS, CL } from './story.js';
import { DUR as DURN, ACT } from './story2.js';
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
for (let i = 0; i < SPREADS; i++) { const v = i === 5 ? 'split' : undefined; PT.push({ sky: texOf(skyPage(PAL[i], v)), ground: texOf(groundPage(PAL[i], v)) }); }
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
const HT = { anik: .056, nenek: .066, bapak: .064, ibu: .062, pria: .068, gemuk: .062 };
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
const PEOPLE = {}; for (const id of Object.keys(A.CAST)) { PEOPLE[id] = makePerson(id); book.stage.add(PEOPLE[id].root, PEOPLE[id].shadow); PEOPLE[id].root.visible = false; }

// ---------- misc 3D props ----------
const S = book.stage, SKY = book.sky;
const mk = (item, o) => cutMesh(item, o);
const exclaim = mk(A.exclaim()), exclaim2 = mk(A.exclaim()), exclaim3 = mk(A.exclaim());
for (const e of [exclaim, exclaim2, exclaim3]) { e.visible = false; S.add(e); }
const qm = [0, 1, 2, 3, 4, 5, 6].map(() => { const g = new THREE.Group(), m = mk(A.qMark()); const th = thread(.05); th.scale.y = -1; g.add(m, th); g.visible = false; S.add(g); return g; });
const beastItem = A.shadowBeast();
const mirror = it => { const c = cv(it.c.width, it.c.height), x = c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(it.c, 0, 0); return { ...it, c, ax: 1 - it.ax }; };
const beastR = mk(beastItem), beastL = mk(mirror(beastItem)); for (const b of [beastR, beastL]) { b.visible = false; S.add(b); }
const slotStrip = (() => { const it = A.cutHR(.3, .007, (x, W, H) => { A.rrect?.(x); x.fillStyle = '#6f5a46'; x.fillRect(0, 0, W, H); x.lineWidth = 6; x.strokeStyle = '#3a2a24'; x.strokeRect(0, 0, W, H); }, { ay: 1, border: 6 }); const m = mk(it, { shadow: false }); m.rotation.x = -Math.PI / 2; m.position.set(0, .0007, .226); m.visible = false; S.add(m); return m; })();
// signs on strings
function hung(item, len) { const g = new THREE.Group(), m = mk(item), th1 = thread(len), th2 = thread(len); const w = item.w * .32; th1.position.set(-w, 0, 0); th2.position.set(w, 0, 0); g.add(m, th1, th2); g.userData.m = m; return g; }
const signA = hung(A.bigSign('A', '#2bb5a0', '#1c8c7c', .052), .16), signB = hung(A.bigSign('B', '#f08a24', '#c9690e', .052), .16);
const followSign = hung(A.textSign([{ t: 'FOLLOW', size: 120, face: '"Lilita One"', font: '400', col: '#d9483b' }, { t: 'EMBAH', size: 90 }, { t: 'INFORMASI', size: 90 }], .082, .075), .17);
const bellItem = hung(A.bell(), .12);
const cBubble = mk(A.commentBubble('A atau B?', .07, .042));
const magn = mk(A.magnifier());
const pawL = mk(A.pawBit()), pawL2 = mk(A.pawBit());
for (const g of [signA, signB, followSign, bellItem, cBubble, magn, pawL, pawL2]) { g.visible = false; S.add(g); }
const redString = new THREE.Mesh(new THREE.CylinderGeometry(.00055, .00055, 1, 6), new THREE.MeshStandardMaterial({ color: '#d9352b', roughness: .6 })); redString.visible = false; redString.castShadow = true; S.add(redString);
const bookmark = mk(A.ribbonMark()); bookmark.visible = false; S.add(bookmark);
const thought = mk(A.bang ? A.bang() : A.exclaim()); thought.visible = false; S.add(thought);

// ---------- person timeline ----------
const win = (t, a, b, d = .5) => Math.min(back(seg(t, a, a + d), 1.7), 1 - ss(seg(t, b, b + .35)));
const T = TURNS;
const walkPh = d => d / .017 * TAU;
const blinkAt = (t, ph = 0) => { const u = ((t + ph) % 3.3) / 3.3; return u > .94 ? Math.sin((u - .94) / .06 * Math.PI) : 0; };
const talk = (t, a, b, f = 9) => (t > a && t < b) ? Math.sin(t * f * TAU / 2) : 0;

// ---- NENEK
function nenek(t) {
  const q = { vis: false, x: -.008, z: .104, y: .016, k: 1, pose: {}, rz: 0 };
  const bl = blinkAt(t, .3);
  if (t < T[0][0] + .3) {                         // behind the counter, spread 0
    q.vis = true; q.k = win(t, 1.55, T[0][0] + .0);
    const wave = seg(t, 3.0, 3.3) * (1 - seg(t, 4.5, 4.8));
    const wz = t > 14.9 ? seg(t, 14.96, 16.3) : 0;      // senses something
    q.pose = { armR: lerp(.1, 2.3, wave) + Math.sin(t * 9) * .35 * wave, foreR: wave * -.5 + Math.sin(t * 9) * .3 * wave, mouth: 'smile', eyes: wave > .5 ? 'happy' : 'open', blink: bl, look: [t > 17 ? .6 : 0, 0], brow: t > 17.1 ? 'worried' : 'flat' };
    if (t > 19.95) { q.pose = { armL: 2.4, armR: 2.4, foreL: .3, foreR: .3, mouth: 'o', eyes: 'wide', brow: 'worried', look: [.6, 0] }; q.rz = Math.sin(t * 40) * .02 * (1 - seg(t, 20.4, 21.5)); }
  } else if (t < T[1][0] + .3) {                  // spread 1: panic
    q.vis = true; q.k = win(t, T[0][1] - .5, T[1][0]);
    q.pose = { armL: 2.1, armR: 2.1, foreL: .5, foreR: .5, mouth: t > 24.4 ? 'worried' : 'open', eyes: 'wide', brow: 'worried', look: [.8, .2], blink: bl };
    q.rz = Math.sin(t * 30) * .02 * (1 - seg(t, 24.2, 25));
    if (t > 28.9) { q.pose.armL = .8; q.pose.armR = .8; q.pose.foreL = -1.6; q.pose.foreR = -1.6; q.pose.mouth = 'worried'; }
  } else if (t < T[2][0] + .3) {                  // spread 2: walks in from the left
    q.vis = true; q.k = win(t, T[1][1] - .3, T[2][0]);
    const w = ss(seg(t, 37.55, 40.3)); const x0 = -.13, x1 = -.032;
    q.x = lerp(x0, x1, w); q.z = .17; q.y = 0;
    const moving = w > 0 && w < 1;
    const ph = walkPh((q.x - x0));
    const reach = seg(t, 40.3, 41.3);
    q.pose = { walk: ph, stride: moving ? .8 : 0, armL: .12, armR: lerp(.12, 1.05, reach), foreR: lerp(.15, -.35, reach), mouth: t > 40.5 && t < 45.4 ? (talk(t, 40.5, 45.4) > .2 ? 'speak' : 'smile') : 'smile', talk: t * 12, eyes: 'open', brow: 'worried', look: [.9, 0], blink: bl };
    if (t > 45.5) { q.pose.mouth = 'smile'; q.pose.brow = 'worried'; }
  }
  return q;
}
// ---- ANIK
function anik(t) {
  const q = { vis: true, x: .03, z: .165, k: 1, pose: {}, sx: 1, sy: 1, rz: 0, jump: 0 };
  const bl = blinkAt(t);
  if (t < T[0][0] + .3) {                        // spread 0
    if (t < 6.0) { q.vis = false; return q; }
    q.k = win(t, 5.95, T[0][0]);
    const w = ss(seg(t, 6.0, 7.9)); const x0 = .17;
    q.x = lerp(x0, .045, w); const moving = w > 0 && w < 1;
    q.pose = { walk: walkPh(x0 - q.x), stride: moving ? 1 : 0, armL: .12, armR: .12, mouth: 'smile', blink: bl, look: [-.3, 0] };
    if (t >= 8.6 && t < 11.4) {                  // helps: sweeps, then lines up jars
      const m = seg(t, 8.6, 9.3), sw = Math.sin((t - 9.3) * 7);
      q.x = lerp(.045, -.02, ss(m)); q.pose = { walk: walkPh(.045 - q.x) * 1, stride: (m > 0 && m < 1) ? 1 : 0, armR: .9 + sw * .35, foreR: -.3, armL: .15, mouth: 'smile', blink: bl, look: [-.4, -.1] };
      q.rz = sw * .02;
    }
    if (t >= 11.4 && t < 14.9) {                 // proud
      const y = seg(t, 12.3, 12.8); q.x = -.02; q.jump = Math.abs(Math.sin(seg(t, 12.6, 13.4) * Math.PI)) * .006 * (1 - seg(t, 13.4, 13.5));
      q.pose = { armL: lerp(.12, 2.5, y), armR: lerp(.12, 2.5, y), foreL: .3 * y, foreR: .3 * y, mouth: 'grin', eyes: y > .5 ? 'happy' : 'open', blink: bl };
    }
    if (t >= 14.9 && t < 19.9) { q.x = -.02; q.pose = { armL: .12, armR: .12, mouth: t > 17 ? 'flat' : 'smile', brow: t > 17 ? 'worried' : 'flat', look: [-.6, .1], blink: bl }; }
    if (t >= 19.95) { q.x = -.02; q.pose = { armL: 2.2, armR: 2.2, foreL: .3, foreR: .3, mouth: 'o', eyes: 'wide', brow: 'worried', look: [-.4, 0] }; q.rz = Math.sin(t * 40) * .02 * (1 - seg(t, 20.4, 21.6)); }
  } else if (t < T[1][0] + .3) {                 // spread 1: by the door, accused
    q.x = .078; q.z = .15; q.k = win(t, T[0][1] - .4, T[1][0]);
    const acc = seg(t, 28.95, 30.2), sh = seg(t, 29.6, 31.0);
    q.pose = { armL: .35, armR: .35, foreL: -1.5, foreR: -1.5, mouth: 'worried', eyes: 'wide', brow: 'worried', look: [-.7, 0], blink: bl, sweat: t > 29.6 ? 1 - ((t - 29.6) * 1.2 % 1) : 0 };
    q.sy = 1 - acc * .07; q.sx = 1 + acc * .03; q.rz = Math.sin(t * 25) * .012 * acc;
  } else if (t < T[2][0] + .3) {                 // spread 2: alone, then Nenek comes
    q.x = .02; q.z = .17; q.k = win(t, T[1][1] - .3, T[2][0]);
    const shake = seg(t, 35.0, 35.3) * (1 - seg(t, 36.5, 36.8)), emp = seg(t, 35.1, 35.6) * (1 - seg(t, 36.8, 37.2));
    q.pose = { armL: lerp(.12, .6, emp), armR: lerp(.12, .6, emp), foreL: emp * .3, foreR: emp * .3, mouth: t < 37 ? 'sad' : 'worried', brow: 'worried', eyes: 'open', look: [Math.sin(t * 7) * shake - (t > 37.5 ? .7 : 0), t > 41.5 ? .5 : 0], blink: bl };
    if (t > 46.3) { q.pose.look = [.0, -.2]; q.pose.mouth = 'worried'; }
    if (t > 47.6) { q.pose.eyes = 'wide'; q.pose.mouth = 'o'; q.pose.brow = 'up'; q.pose.look = [.3, -.4]; }
  } else if (t < T[4][0] + .3) {                 // spread 4: small, in front of the doubters
    q.vis = t > T[3][1] - .2; q.x = -.04; q.z = .25; q.k = win(t, T[3][1] - .2, T[4][0]);
    q.pose = { armL: .12, armR: .12, mouth: 'worried', brow: 'worried', look: [.8, 0], blink: bl };
  } else {                                       // spread 5: at the fork
    q.x = 0; q.z = .205; q.k = win(t, T[4][1] - .3, 1e9);
    const lookAround = t < 80.3 ? Math.sin(t * 1.4) : 0;
    q.pose = { armL: .12, armR: .12, mouth: t > 83 ? 'smile' : 'worried', brow: t > 83 ? 'up' : 'worried', look: [t > 80.4 ? 0 : lookAround * .9, t > 80.4 ? .1 : 0], blink: bl };
    if (t > 83.3) { q.pose.armR = 2.4; q.pose.foreR = .2; q.pose.mouth = 'grin'; }
  }
  return q;
}
// ---- villagers
const V = ['bapak', 'ibu', 'pria', 'gemuk'];
function villager(id, i, t) {
  const q = { vis: false, x: 0, z: .19, k: 1, pose: {}, rz: 0 };
  const bl = blinkAt(t, i * .7);
  const side = id === 'gemuk' ? -1 : 1;   // gemuk points left, others point right
  if (t >= T[0][1] - .2 && t < T[1][0] + .6) {            // spread 1
    const X = [-.092, -.058, -.024, .132][i], Z = [.17, .2, .17, .2][i];
    q.vis = true; q.x = X; q.z = Z; q.k = win(t, T[0][1] - .1 + i * .12, T[1][0] + i * .1);
    const panic = 1 - seg(t, 24.2 + i * .1, 24.9 + i * .1);
    const point = seg(t, 28.95 + i * .45, 29.25 + i * .45);
    q.pose = { armL: 2.4 * panic, armR: 2.4 * panic, foreL: .4 * panic, foreR: .4 * panic, mouth: (point > 0 || panic > 0) ? (Math.sin(t * 14 + i) > 0 ? 'open' : 'grin') : 'flat', eyes: panic > .5 ? 'wide' : 'open', brow: 'angry', look: [side * (1 - panic) * .9, 0], blink: bl };
    if (point > 0) { if (side > 0) { q.pose.armR = lerp(.12, 1.52, back(point, 2)); q.pose.foreR = 0; } else { q.pose.armL = lerp(.12, 1.52, back(point, 2)); q.pose.foreL = 0; } }
    q.rz = Math.sin(t * 28 + i * 2) * .025 * panic + (point > 0 && point < 1 ? Math.sin(point * Math.PI) * .05 * -side : 0);
  } else if (t >= T[3][1] - .1 && t < T[4][0] + .6) {     // spread 4: doubters, arms crossed
    const X = [-.1, -.055, -.012, .07][i], Z = [.16, .2, .16, .19][i];
    q.vis = true; q.x = X; q.z = Z; q.k = win(t, T[3][1] + .1 + i * .1, T[4][0] + i * .08);
    q.pose = { armL: .3, armR: .3, foreL: -2.1, foreR: -2.1, mouth: 'flat', brow: 'worried', eyes: 'open', look: [side * .6, 0], blink: bl };
    if (i % 2) q.pose.mouth = 'sad';
  } else if (t >= T[4][1] - .3) {                         // spread 5: the helpers on the right
    const X = [.03, .062, .095, .118][i], Z = [.19, .215, .195, .24][i];
    q.vis = true; q.x = X; q.z = Z; q.k = win(t, T[4][1] + .1 + i * .12, 1e9);
    const wv = Math.sin(t * 7 + i * 1.3);
    q.pose = { armL: t > 70 ? 2.2 + wv * .3 : .12, armR: .12, foreL: .3, mouth: 'smile', eyes: 'happy', brow: 'up', look: [-.5, 0], blink: bl };
    if (t < 70) { q.pose.armL = .12; q.pose.mouth = 'flat'; q.pose.eyes = 'open'; q.pose.brow = 'flat'; }
  }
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
const SHOTS = [
  { t0: 0, keys: [[0, sh(0, .03, .3, 0, .03, .08, 34, 3.5)], [1.65, sh(0, .07, .42, 0, .05, .09, 34, 3)]] },
  { t0: 1.65, keys: [[1.65, sh(0, .06, .45, 0, .06, .1, 32, 3)], [5.6, sh(-.004, .052, .33, -.004, .052, .1, 32, 3)]] },
  { t0: 5.9, keys: [[5.9, sh(.03, .045, .36, .03, .045, .15, 30, 3)], [8.4, sh(.0, .045, .36, .0, .045, .15, 30, 3)]] },
  { t0: 8.5, keys: [[8.5, sh(.1, .04, .4, .03, .04, .15, 28, 3.5)], [11.4, sh(-.03, .04, .4, -.04, .04, .15, 28, 3.5)]] },
  { t0: 11.4, keys: [[11.4, sh(-.02, .04, .34, -.02, .04, .165, 26, 4)], [14.8, sh(-.02, .042, .3, -.02, .042, .165, 26, 4)]] },
  { t0: 14.85, keys: [[14.85, sh(.0, .05, .42, .0, .05, .12, 32, 3)], [17.1, sh(.0, .05, .34, .01, .045, .12, 32, 3)], [19.6, sh(.03, .042, .26, .033, .042, .121, 26, 4.5, .15)]] },
  { t0: 19.65, keys: [[19.65, sh(.033, .04, .26, .033, .04, .121, 24, 5, .14)], [22.0, sh(.033, .04, .26, .033, .04, .121, 24, 5, .14)]] },
  { t0: 22.0, keys: [[22.0, sh(0, .14, .6, 0, .045, .13, 34, 3)], [24.4, sh(0, .07, .42, -.01, .045, .15, 32, 3)], [26.5, sh(.03, .06, .38, .04, .045, .15, 32, 3)], [28.7, sh(.05, .06, .36, .065, .045, .15, 32, 3)]] },
  { t0: 28.8, keys: [[28.8, sh(-.05, .05, .38, -.05, .045, .18, 32, 3)], [30.7, sh(-.045, .05, .34, -.04, .045, .18, 32, 3)]] },
  { t0: 30.7, keys: [[30.7, sh(-.03, .04, .31, .075, .042, .15, 28, 4, .2)], [32.4, sh(-.01, .04, .27, .075, .042, .15, 26, 4.5, .16)]] },
  { t0: 32.5, keys: [[32.5, sh(.02, .05, .36, .02, .045, .17, 30, 3)], [37.4, sh(.02, .05, .34, .02, .045, .17, 30, 3)]] },
  { t0: 37.5, keys: [[37.5, sh(-.1, .045, .36, -.1, .042, .17, 28, 3.5)], [40.4, sh(-.03, .045, .4, -.03, .042, .17, 30, 3.5)], [41.4, sh(-.008, .047, .42, -.008, .045, .17, 30, 3.5)], [46.2, sh(-.006, .048, .36, -.006, .046, .17, 30, 4.5)]] },
  { t0: 46.3, keys: [[46.3, sh(.0, .05, .36, .0, .046, .17, 30, 4)], [47.6, sh(.0, .052, .34, .0, .047, .17, 30, 5)], [49.0, sh(.02, .056, .32, .02, .048, .17, 30, 4.5)]] },
  { t0: 49.1, keys: [[49.1, sh(0, .1, .5, 0, .05, .1, 34, 3)], [52.1, sh(0, .07, .4, 0, .05, .1, 32, 3)]] },
  { t0: 52.2, keys: [[52.2, sh(-.06, .03, .5, -.03, .035, .22, 30, 3.5, .3)], [56.9, sh(.0, .035, .46, .0, .035, .2, 30, 4, .28)]] },
  { t0: 57.0, keys: [[57.0, sh(-.05, .06, .42, -.02, .045, .17, 36, 3)], [61.9, sh(-.03, .055, .38, -.02, .045, .17, 36, 3)]] },
  { t0: 62.0, keys: [[62.0, sh(0, .03, .35, 0, .05, .15, 32, 3)], [64.6, sh(0, .5, .35, 0, 0, .15, 34, 2)]] },
  { t0: 64.7, dm: 1, keys: [[64.7, sh(-.045, .24, .5, -.04, .02, .18, 30, 2.5)], [69.8, sh(-.045, .22, .46, -.04, .02, .18, 30, 2.5)]] },
  { t0: 69.9, dm: 1, keys: [[69.9, sh(.07, .24, .5, .07, .02, .2, 30, 2.5)], [74.7, sh(.07, .22, .46, .07, .02, .2, 30, 2.5)]] },
  { t0: 74.85, keys: [[74.85, sh(-.01, .08, .5, -.045, .06, .14, 40, 3)], [80.2, sh(0, .075, .5, 0, .06, .14, 42, 3)]] },
  { t0: 80.3, keys: [[80.3, sh(0, .05, .36, 0, .045, .2, 28, 4.5)], [83.0, sh(0, .048, .32, 0, .045, .2, 28, 5)]] },
  { t0: 83.1, keys: [[83.1, sh(0, .06, .38, 0, .06, .2, 30, 3)], [85.6, sh(0, .062, .38, 0, .062, .2, 30, 3)]] },
  { t0: 85.65, keys: [[85.65, sh(0, .07, .42, 0, .07, .2, 32, 3)], [89.2, sh(0, .12, .5, 0, .06, .15, 36, 2.5)], [90, sh(0, .32, .9, 0, .03, .15, 38, 1.5)]] },
];
for (const s of SHOTS) s.f = track(s.keys);
function camAt(t) {
  let s = SHOTS[0]; for (const S_ of SHOTS) if (t >= S_.t0) s = S_;
  const v = s.f(t), DM = s.dm ?? 1.35;
  const tg = new THREE.Vector3(v[3], v[4], v[5]), ps = new THREE.Vector3(v[0], v[1], v[2]); ps.sub(tg).multiplyScalar(DM).add(tg);
  return { pos: ps, tgt: tg, fov: v[6], aper: v[7], focus: v[8] };
}

// ---------- events for the mixer ----------
const EV = [];
EV.push({ t: .05, type: 'creak', d: 1.3 }, { t: 1.25, type: 'thump' });
for (const r of POPS) EV.push({ t: RISE[r.spread] + r.d + .12, type: 'pop', s: r.spread });
for (const [a, b] of TURNS) EV.push({ t: a + .15, type: 'page', d: b - a });
// the rest of the events are generated by render() code paths below and appended once
const EVX = [
  { t: 2.9, type: 'tab', d: 1.9 }, { t: 8.9, type: 'tab', d: .7 },        // sun pull-tab, beast whoosh
  { t: 6.4, type: 'tap' }, { t: 6.8, type: 'tap' }, { t: 7.2, type: 'tap' }, { t: 7.6, type: 'tap' },
  { t: 7.95, type: 'drop' }, { t: 12.8, type: 'ding' }, { t: 14.97, type: 'swish' },
  { t: 19.98, type: 'snap' }, { t: 20.35, type: 'bang' }, { t: 23.0, type: 'bang' }, { t: 23.25, type: 'bang' },
  { t: 25.4, type: 'tink' }, { t: 26.0, type: 'tink' }, { t: 26.6, type: 'tink' },
  { t: 28.97, type: 'tap2' }, { t: 29.42, type: 'tap2' }, { t: 29.87, type: 'tap2' }, { t: 30.32, type: 'tap2' },
  { t: 38.3, type: 'tap' }, { t: 38.9, type: 'tap' }, { t: 39.5, type: 'tap' },
  { t: 41.0, type: 'blipstart' }, { t: 46.45, type: 'note' }, { t: 46.9, type: 'tink' },
  { t: 53.9, type: 'tab', d: 1.6 }, { t: 55.7, type: 'tink' },
  { t: 59.3, type: 'tink' }, { t: 59.75, type: 'tink' }, { t: 60.2, type: 'tink' }, { t: 60.65, type: 'tink' },
  { t: 75.05, type: 'signdrop' }, { t: 77.82, type: 'signdrop' }, { t: 83.4, type: 'pop2' }, { t: 85.95, type: 'signdrop' }, { t: 86.7, type: 'bell' },
];
EV.push(...EVX);
window.EV = EV.map(e => { const t1 = F(e.t); const o = { ...e, t: +t1.toFixed(3) }; if (e.d) o.d = +(F(e.t + e.d) - t1).toFixed(3); return o; });

// ---------- render ----------
const tmpV = new THREE.Vector3();
const toScreen = v => { const p = v.clone().project(cam); return [(p.x * .5 + .5) * W, (-p.y * .5 + .5) * H]; };
const hang = (g, t, t0, y0, yTop, swingA = .25, k = 6) => {   // a card dropping on strings and swinging
  const u = t - t0; g.visible = u > 0;
  if (!g.visible) return;
  const drop = clamp(u / .22), fall = 1 - drop * drop;     // quick drop
  const bounce = spring(Math.max(0, u - .2), 8, .28);
  g.position.y = yTop + (1 - Math.min(1, drop)) * .1 * (1 - drop) * 0 + (1 - eo(drop)) * .12;
  g.rotation.z = Math.sin(u * k) * swingA * Math.exp(-u * 1.4) * (u > .15 ? 1 : 0);
};
window.render = function (tn) {
  const t = U(tn);   // scene timeline (Anik timing) <- narration timeline
  // book + pages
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
  // clouds on the backdrop (one per spread)
  for (let i = 0; i < SPREADS; i++) {
    const g = EX['cloud' + i]; if (!g) continue;
    const vis = (i === spread && turning < 0) || (turning >= 0 && i === turning);
    g.visible = vis; if (!vis) continue;
    const sw = Math.sin(t * .8 + i) * .004;
    if (i === 0) { const c = eio(seg(t, 14.96, 16.5)); g.position.set(lerp(-.1, .075, c) + sw, lerp(.27, .165, c), .0125); g.rotation.z = Math.sin(t * .9) * .03 * (1 - c); }
    else { g.position.set(-.08 + sw + i * .02, .27, .0125); g.rotation.z = Math.sin(t * .9 + i) * .03; }
  }
  // sun on a stick (spread 0), dims when the cloud covers it
  if (EX.sun) { const up = back(seg(t, 2.6, 4.6), 1.2), dn = ss(seg(t, T[0][0] + .1, T[0][0] + .8)); EX.sun.g.visible = t > 2.5 && t < T[0][0] + 1; EX.sun.g.position.y = lerp(-.145, -.003, up) - dn * .15 + Math.sin(t * 1.3) * .0015; EX.sun.m.rotation.z = Math.sin(t * 1.2) * .03; }
  // awning signs sway
  for (let i = 0; i <= 4; i++) if (EX.sign[i]) EX.sign[i].rotation.z = Math.sin(t * 1.7 + i) * .012 * (1 + (i === 1 ? 1.5 : 0));
  // cash box / ghost flip-slats
  for (let i = 0; i <= 4; i++) if (EX.slat[i]) { let f = 1; if (i === 0) f = ss(seg(t, 19.95, 20.3)); if (i === 3) f = 0; EX.slat[i].rotation.y = Math.PI * f; }
  // people
  if (Q.get('dbg')) { const n = nenek(t); console.warn('NENEK', JSON.stringify({ vis: n.vis, k: n.k, x: n.x, z: n.z }), PEOPLE.nenek.root.visible, JSON.stringify(PEOPLE.nenek.root.position)); }
  applyPerson(PEOPLE.nenek, nenek(t)); applyPerson(PEOPLE.anik, anik(t));
  V.forEach((id, i) => applyPerson(PEOPLE[id], villager(id, i, t)));
  // "!" cards: box gone (above counter), panic
  const exc = (e, t0, x, y, z, life = 1.6) => { const u = t - t0, on = u > 0 && u < life; e.visible = on; if (on) { e.position.set(x, y, z); e.scale.setScalar(back(seg(t, t0, t0 + .22), 2.4) * (1 - seg(t, t0 + life - .3, t0 + life))); e.rotation.z = Math.sin(u * 20) * .1 * (1 - seg(u, 0, .8)); } };
  exc(exclaim, 20.35, .02, .085, .13); exc(exclaim2, 23.05, -.03, .09, .19, 1.4); exc(exclaim3, 23.3, -.085, .09, .2, 1.2);
  // red string from the box to Anik: "closest to the door"
  { const g = seg(t, 25.0, 27.0) * (1 - seg(t, 32.4, 32.9)); redString.visible = g > 0 && t < T[1][0] + .8;
    if (redString.visible) { const a = new THREE.Vector3(.033, .0345, .122), b = new THREE.Vector3(.078, .034, .15), p = a.clone().lerp(b, ss(g)), d = p.clone().sub(a), len = Math.max(.0001, d.length());
      redString.position.copy(a).add(p).multiplyScalar(.5); redString.scale.set(1, len, 1); redString.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); } }
  // question marks over Anik (spread 2) and over the doubters (spread 4)
  qm.forEach((g, i) => {
    let on = false;
    if (i < 3 && t > 46.5 && t < 48.9) { const u = t - 46.5, ang = u * 4 + i * TAU / 3, k = back(seg(t, 46.5 + i * .12, 46.9 + i * .12), 2) * (1 - seg(t, 48.4, 48.9)); on = k > 0.01; if (on) { g.position.set(.02 + Math.cos(ang) * .028, .06 + Math.sin(u * 3 + i) * .003, .17 + Math.sin(ang) * .01); g.scale.setScalar(k); g.rotation.z = Math.sin(u * 5 + i) * .15; } }
    if (i >= 3 && t > 58.9 && t < T[4][0] + .4) { const j = i - 3, t0 = 59.25 + j * .45; if (t > t0) { const X = [-.1, -.055, -.012, .07][j]; on = true; hang(g, t, t0, 0, .104 + (j % 2) * .008, .3); g.position.x = X; g.position.z = [.16, .2, .16, .19][j]; g.scale.setScalar(1 - seg(t, T[4][0], T[4][0] + .3)); } }
    g.visible = on;
  });
  // the unknown animal: foreground pass (spread 0, out of focus), then the memory pass (spread 3)
  { let vis = false, x = 0, face = 'R', sc = 1;
    if (t > 9.2 && t < 10.0) { vis = true; x = lerp(-.14, .14, seg(t, 9.25, 9.95)); }
    if (t > T[2][1] - .2 && t < T[4][0] + .2) {
      const k = seg(t, 53.55, 55.35), pk = back(seg(t, 53.4, 53.7), 1.5);
      if (t >= 53.4) { vis = pk > .01; x = lerp(-.13, .012, eo(k)); face = t > 55.75 ? 'L' : 'R'; sc = pk; }
    }
    const b = face === 'R' ? beastR : beastL, o = face === 'R' ? beastL : beastR; o.visible = false;
    b.visible = vis; if (vis) { b.position.set(x, .0007, .226); const hop = t > 53.7 && t < 55.35 ? Math.abs(Math.sin(t * 9)) * .0025 * (1 - eo(seg(t, 53.55, 55.35))) : 0; b.position.y += hop; b.scale.set(sc * .72, sc * .72 * (t > 56.1 && t < 56.22 ? .78 : 1), 1); }
    slotStrip.visible = t > 53.3 && t < T[3][1] + .2 || (t > 9.1 && t < 10.1);
    slotStrip.position.set(0, .0007, .226);
  }
  // spread 5: magnifier + scuff marks, signs
  { const on = t > T[4][1] && t < 91; magn.visible = pawL.visible = pawL2.visible = on;
    if (on) { const k = back(seg(t, 64.2, 64.7), 1.7); magn.position.set(-.07, 0, .19); magn.scale.setScalar(k); magn.rotation.z = Math.sin(t * 2.4) * .06 + (t > 65 ? -.12 : 0); pawL.position.set(-.082, .0006, .15); pawL.rotation.x = -Math.PI / 2; pawL2.position.set(-.055, .0006, .17); pawL2.rotation.x = -Math.PI / 2; pawL.scale.setScalar(k); pawL2.scale.setScalar(k); } }
  signA.position.x = -.058; signA.position.z = .13; signB.position.x = .058; signB.position.z = .13;
  hang(signA, t, 75.0, 0, .105, .3); hang(signB, t, 77.8, 0, .105, .3);
  followSign.position.x = -.005; followSign.position.z = .21; hang(followSign, t, 85.9, 0, .1, .28);
  bellItem.position.x = .06; bellItem.position.z = .205; hang(bellItem, t, 86.6, 0, .112, .7, 11);
  { const u = t - 83.4, on = u > 0; cBubble.visible = on; if (on) { cBubble.position.set(.0, .082 + Math.sin(t * 2.2) * .002, .215); cBubble.scale.setScalar(back(seg(t, 83.4, 83.75), 2.2)); cBubble.rotation.z = Math.sin(t * 2) * .04; } }
  bookmark.visible = false; thought.visible = false;
  // ---- lights per spread (blended over the page turn)
  let m0 = MOOD[spread], m1 = MOOD[spread], mix = 0;
  if (turning >= 0) { m0 = MOOD[turning]; m1 = MOOD[turning + 1]; mix = ss(seg(t, TURNS[turning][0], TURNS[turning][1])); }
  const inBook = seg(t, .1, 1.0);
  sun.color.copy(m0.col).lerp(m1.col, mix); sun.intensity = lerp(m0.si, m1.si, mix) * (.4 + .6 * inBook);
  hemi.intensity = lerp(m0.hemi, m1.hemi, mix); scene.environmentIntensity = lerp(m0.env, m1.env, mix);
  spot.intensity = .9 + (t > 14.9 && t < 16.8 ? -.3 : 0);
  // ---- camera
  const C = camAt(t);
  cam.position.copy(C.pos); cam.fov = C.fov; cam.lookAt(C.tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  post.dof.focus = C.focus > .001 ? C.focus : C.pos.distanceTo(C.tgt); post.dof.aper = C.aper * RS; post.dof.maxCoc = 14 * RS;
  post.vig.uniforms.fade.value = 1 - (1 - seg(t, 0, .35)) * .9 - seg(t, DUR - .3, DUR) * .0; post.vig.uniforms.warm.value = .12; post.vig.uniforms.amt.value = .32;
  post.bloom.strength = .2;
  scene.updateMatrixWorld(true);
  post.composer.render();
  // ---- overlay
  OX.clearRect(0, 0, W, H);
  const nen = PEOPLE.nenek; let an = null; if (nen.root.visible) an = toScreen(nen.head(tmpV));
  HUD.drawBubble(OX, tn, an, W, H);
  HUD.drawAction(OX, tn, { t0: ACT.rajin, text: 'RAJIN!', p: [W * .5, H * .3], cols: ['#fff35a', '#ff9a2e'] }, W);
  HUD.drawAction(OX, tn, { t0: ACT.komentar, text: 'KOMENTAR!', p: [W * .5, H * .3], cols: ['#a8f0ff', '#2fa8e0'], size: 140 }, W);
  HUD.drawSubs(OX, tn, W, H);
};
window.DUR = DURN;
window.render(0);
window.READY = true;
