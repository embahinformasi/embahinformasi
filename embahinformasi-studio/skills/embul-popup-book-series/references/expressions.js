export const EXPR = {
  netral:    { mouth: 'smile',   eyes: 'open',   brow: 'flat' },
  senang:    { mouth: 'smile',   eyes: 'happy',  brow: 'flat' },
  tertawa:   { mouth: 'grin',    eyes: 'happy',  brow: 'up' },
  semangat:  { mouth: 'grin',    eyes: 'wide',   brow: 'up' },
  lembut:    { mouth: 'smile',   eyes: 'open',   brow: 'up' },
  bangga:    { mouth: 'grin',    eyes: 'open',   brow: 'up' },
  serius:    { mouth: 'flat',    eyes: 'open',   brow: 'flat' },
  berpikir:  { mouth: 'flat',    eyes: 'open',   brow: 'up',      look: [1, -1] },
  penasaran: { mouth: 'smile',   eyes: 'wide',   brow: 'up',      look: [1, -.3] },
  misterius: { mouth: 'smile',   eyes: 'open',   brow: 'angry',   look: [1, 0] },
  kaget:     { mouth: 'o',       eyes: 'wide',   brow: 'up' },
  panik:     { mouth: 'open',    eyes: 'wide',   brow: 'worried', sweat: .5 },
  takut:     { mouth: 'worried', eyes: 'wide',   brow: 'worried', sweat: .3 },
  cemas:     { mouth: 'worried', eyes: 'open',   brow: 'worried' },
  gugup:     { mouth: 'worried', eyes: 'open',   brow: 'worried', sweat: 1, look: [1, 0] },
  sedih:     { mouth: 'sad',     eyes: 'open',   brow: 'worried' },
  menangis:  { mouth: 'sad',     eyes: 'open',   brow: 'worried', tear: 1 },
  kecewa:    { mouth: 'sad',     eyes: 'open',   brow: 'flat',    look: [0, 1] },
  marah:     { mouth: 'open',    eyes: 'open',   brow: 'angry' },
  kesal:     { mouth: 'flat',    eyes: 'open',   brow: 'angry' },
  bicara:    { mouth: 'speak',   eyes: 'open',   brow: 'flat',    talk: 1 },
  tidur:     { mouth: 'flat',    eyes: 'closed', brow: 'flat' },
  santai:    { mouth: 'smile',   eyes: 'closed', brow: 'flat' },
  fokus:     { mouth: 'flat',    eyes: 'wide',   brow: 'angry', look: [1, .2] },
};
export const TAG2EXPR = { calm: 'netral', warm: 'lembut', gentle: 'lembut', dramatic: 'cemas', shocked: 'kaget', panicked: 'panik', serious: 'serius', sad: 'sedih', thinking: 'berpikir', curious: 'penasaran', nervous: 'gugup', mysterious: 'misterius', excited: 'semangat', enthusiastic: 'semangat' };

// ================================================================ POSES (body + effect), each a function of time t in seconds
// Easiest use: A.pose('tutupMulut', t, A.CAST.embul)  -> params for A.drawPerson (face preset + body pose, hands placed correctly for that character)
// Pose functions are (t, dir, spec). dir: +1 = faces or points to the viewer's right, -1 = left.
// Loop poses (jalan, lari, melambai, tepuk, tertawaTerbahak, menangisTersedu, gemetar, lompatGirang, gugupAwan) must be called every frame with the running time t.
const sn = Math.sin, cs = Math.cos;
