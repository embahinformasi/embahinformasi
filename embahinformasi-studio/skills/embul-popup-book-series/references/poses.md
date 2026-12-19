# Poses (body, hands, effects) for every character

Picture of all poses on Embul: `assets/sheet_poses.jpg`. Code: `references/poses.js` (end of `source/art.js`). Faces are separate (`references/expressions.md`); a pose already includes a good default face.

## One-line use
```js
import * as A from './art.js';
A.drawPerson(ctx, A.CAST.dudut, A.pose('lari', t, A.CAST.dudut, 1));          // pose + default face; t = running time in seconds
A.drawPerson(ctx, A.CAST.igit,  A.pose('tutupMulut', t, A.CAST.igit, 1, 'tertawa')); // 5th argument replaces the default face
```
`A.pose(name, t, spec, dir, face)`: `t` is seconds (call every frame for loops), `spec` is the character (so hands land correctly on small kids and round bodies), `dir` is +1 for facing/pointing viewer-right and -1 for left, `face` is an optional face preset name.

## The poses
| Pose | Looks like | Default face | Use for |
|---|---|---|---|
| berdiri | standing | netral | idle |
| jalan | walking cycle | netral | moving between places |
| lari | running, leaning, speed lines | panik | fleeing, chasing, late, scared |
| menunjuk | one arm straight out | serius | accusing, showing, "there!" |
| melambai | waving hand | senang | greeting, goodbye |
| tepuk | clapping hands | senang | applause, celebration |
| tutupMulut | hand over mouth | kaget | gasp, secret, holding laughter, gossip |
| garukKepala | scratching head | gugup | confused, embarrassed |
| berpikirDagu | hand on chin | berpikir | thinking, deciding |
| lompatGirang | joyful jump with stars | semangat | big happiness, winning |
| lompatKaget | jump back, arms up, "!" | kaget | scare, sudden surprise |
| terpeleset | slipping and falling, stars | kaget | funny accidents (banana-peel moment) |
| menangisTersedu | hands at eyes, shaking | menangis | sobbing |
| tertawaTerbahak | hands on belly, body bouncing | tertawa | laughing out loud |
| gemetar | trembling with shake lines | takut | scared, cold |
| marahMarah | fists on hips, anger mark, shaking | marah | angry |
| bingung | hand on head with "?" | penasaran | does not understand |
| gugupAwan | hands wringing, sweat cloud | gugup | nervous, caught |
| jatuhCinta | hands on cheeks, hearts | senang | shy, touched, love |
| tidurBerdiri | swaying with Z Z Z | tidur | sleepy, dreaming |
| menunduk | leaning forward, looking down | lembut | bowing to a child, looking at the ground |
| intip | leaning, peeking sideways | penasaran | peeking around a corner or wall |
| duduk | seated on a bench or chair, legs hang | netral | sitting at the warung bench |
| dudukLantai | seated on the floor, feet out | senang | sitting on a mat |
| jongkok | crouching | penasaran | looking at a clue, playing at ground level |

## Fishing (rod in the viewer-right hand; for Mas Icin, but any character can fish)
| Pose | Looks like | Default face | Use for |
|---|---|---|---|
| memancing | standing, rod raised, line and red-white float hanging | santai | waiting calmly |
| mancingDuduk | sitting on a bench with the rod | santai | long wait by the pond |
| melempar | rod swung back, about to cast | semangat | casting the line |
| ikanMakan | rod bows, line taut, "!" | fokus | the fish bites |
| tarikIkan | leaning back, rod bent hard, shaking | fokus | reeling in a big fish |
| pamerIkan | arm raised with a fish hanging | bangga | showing the catch |
| ikanLepas | rod limp, empty hook, sweat cloud | kecewa | the fish got away |
| tidurMemancing | sitting with the rod, Z Z Z | tidur | napping while fishing |
Picture of Mas Icin in these poses and others: `assets/sheet_mas_icin.jpg`. Igit does the same poses in his fishing outfit: `A.drawPerson(ctx, A.CAST.igitMancing, A.pose('ikanMakan', t, A.CAST.igitMancing))` (picture `assets/sheet_igit_mancing.jpg`; in normal clothes `assets/sheet_igit_poses.jpg`). Draw him at 83% height. Typical Mas Icin story beats: melempar, memancing (santai), ikanMakan, tarikIkan, then either pamerIkan (bangga) or ikanLepas (kecewa); funny version: terpeleset into the water or tidurMemancing while a child finds the fish.
Props: the rod, line, float and fish are drawn by the pose itself, no extra code. A fish on the hook only appears in `pamerIkan`.

## Pairs (two characters in one picture, canvas 1000x960)
```js
A.drawPair(ctx, A.CAST.ibuAnti, A.CAST.embul, 'peluk',   { sa: .98, sb: .85, faceA: A.EXPR.lembut,    faceB: A.EXPR.senang });  // hug
A.drawPair(ctx, A.CAST.inah,    A.CAST.ibu,   'bisik',   { sa: .95, sb: .94, faceA: A.EXPR.misterius, faceB: A.EXPR.kaget });   // whisper, gossip
A.drawPair(ctx, A.CAST.embul,   A.CAST.dudut, 'gandeng', { sa: .85, sb: .62, faceA: A.EXPR.senang,    faceB: A.EXPR.tertawa }); // holding hands
```
`sa` and `sb` are the height percentages from `references/characters.md` divided by 100 (Embul .85, Dudut .62...). Character A stands on the left, B on the right; swap them to change sides.

## Effect marks (the `fx` field, already built into the poses)
`tanya` (?), `seru` (!), `marah` (anger mark), `bintang` (stars), `hati` (hearts), `awan` (sweat cloud), `zzz`, `garis` (speed lines), `getar` (shake lines). You can add one to any pose: `{ ...A.pose('berdiri', t, spec), fx: 'tanya', fxT: t }`.

## Extra controls (advanced, all optional in `drawPerson`)
`hop` (lift off the ground, px), `squash` (1 = normal, below 1 flat and wide, above 1 tall and thin, for bounce), `shake` (x jitter or shift, px), `legL`/`legR` (leg angle), `lean` (tilt), `sit` ('lantai', 'bangku', 'jongkok'), `babyPose` ('sit', 'held', balita only).

## Acting tips (funny and alive)
1. Pose first, then face: pick the pose for the action and let the face show the feeling. Hold each pose at least 0.6 s.
2. Anticipation: before a jump or run, squash for 0.15 s (`squash` .88), then stretch (`squash` 1.12) in the air, then squash again on landing.
3. Exaggerate kids: Dudut loops `tertawaTerbahak` or `menangisTersedu` louder and longer than adults. Mimi overreacts (`lompatKaget`, `tutupMulut`).
4. Reaction shots: when someone does a big action, cut to a neighbor with `tutupMulut`, `bingung` or `gemetar`.
5. Comedy beats: `terpeleset` right after a serious moment, `garukKepala` after a silly answer, `tidurBerdiri` when someone talks too long.
6. Poses that reach the edge (menunjuk, lari, terpeleset) are already shifted left or right with `shake` so they do not get cut off. Keep the sprite inside the frame when placing it.
7. Never invent new pose or effect names. If a pose is missing, tell the user and add it to `POSE` in one place so everyone shares it.
