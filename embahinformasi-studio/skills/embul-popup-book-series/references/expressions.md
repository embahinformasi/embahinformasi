# Facial expressions (easy lookup for an AI agent)

Picture of every preset on Embul: `assets/sheet_expressions.jpg`. Code: `references/expressions.js` (copy of `EXPR` and `TAG2EXPR` in `source/art.js`). Every character uses the same presets: change only the character spec, never the preset.

## How to use
```js
import * as A from './art.js';
const pose = { ...A.EXPR.panik, armL: .3, foreL: .1 };   // face preset + body pose
A.drawPerson(ctx, A.CAST.embul, pose);                    // draws one paper cut-out person on a 620x960 canvas
```
The face is set by exactly five fields: `mouth`, `eyes`, `brow`, `look`, plus optional `sweat` and `tear`.
- `mouth`: smile, grin (open happy), open (shouting or gasping), o (round surprise), speak (talking, animate with `talk`), worried (wobbly), sad (down curve), flat.
- `eyes`: open, wide (surprise or fear), happy (closed arcs, laughing or content), closed (asleep or blink).
- `brow`: flat, up (raised: surprise, curious, gentle), worried (slanted up in the middle), angry (slanted down).
- `look`: `[x, y]` pupil direction from -1 to 1 (x: +1 looks to the viewer's right, y: +1 looks down).
- `sweat` 0 to 1: sweat drop (nervous, panic). `tear` 0 to 1: tears (crying). `blink` 0 to 1: blink amount.

## Presets (name: when to use)
| Preset | Fields | Use for |
|---|---|---|
| netral | smile, open, flat | default, calm narration, idle |
| senang | smile, happy, flat | pleased, content, thankful |
| tertawa | grin, happy, up | laughing, joke, relief |
| semangat | grin, wide, up | excited, enthusiastic, has an idea, call to action |
| lembut | smile, open, up | gentle, warm, comforting someone |
| bangga | grin, open, up | proud |
| serius | flat, open, flat | serious, deciding, listening hard |
| berpikir | flat, open, up, look up-right | thinking, remembering |
| penasaran | smile, wide, up, look right | curious, noticing a clue |
| misterius | smile, open, angry brow, look right | sly, secret, a suspicion |
| kaget | o, wide, up | shocked, sudden discovery |
| panik | open, wide, worried, sweat | panic, emergency |
| takut | worried, wide, worried, sweat | scared |
| cemas | worried, open, worried | worried, anxious |
| gugup | worried, open, worried, sweat, look aside | nervous, caught off guard, unsure whether to speak |
| sedih | sad, open, worried | sad, hurt, unfairly accused |
| menangis | sad, open, worried, tear | crying |
| kecewa | sad, open, flat, look down | disappointed |
| marah | open, open, angry | angry, shouting |
| kesal | flat, open, angry | annoyed, grumpy, suspicious look |
| bicara | speak, open, flat, `talk` | talking (see below) |
| tidur | flat, closed, flat | asleep, resting |
| santai | smile, closed, flat | relaxed, enjoying quiet, fishing, daydreaming |
| fokus | flat, wide, angry brow, look right | intense focus, waiting for the bite, concentrating, competing |

## Script tag to preset (`TAG2EXPR`)
calm = netral, warm and gentle = lembut, dramatic = cemas, shocked = kaget, panicked = panik, serious = serius, sad = sedih, thinking = berpikir, curious = penasaran, nervous = gugup, mysterious = misterius, excited and enthusiastic = semangat, relaxed = santai, focused = fokus. Unknown tag: use netral and ask the user.

## Rules to keep faces readable in 9:16
1. One preset per sentence or beat. Switch at a sentence boundary (when the subtitle changes), hold at least 0.6 s, ease with a 0.15 s blink when changing.
2. The face carries the feeling, the body supports it: `armL`/`armR` about 1.5 raises an arm (wave, point, cheer), `lean` tilts the body (leaning toward a person), `walk` and `stride` animate walking, `foreL`/`foreR` bend the forearm.
3. Talking: use `bicara` and animate `talk` as `time * 12` (mouth opens and closes). Between lines switch back to the listening face (netral, serius, cemas, or the reaction of the moment).
4. Listeners react, speakers talk: in a two-shot always give the listener a visible reaction preset (not only the speaker).
5. Eyes follow the story: use `look` toward the other person, the clue, or the object (a pointing arm and `look` in the same direction).
6. Blink every 3 to 4 s (`blink` 1 for 0.12 s) in long holds so the paper puppet does not look frozen.
7. Do not invent new mouth or brow names, and do not draw extra face marks. If a feeling is missing, tell the user and add it to `EXPR` in one place so all characters share it.
8. Subtitle color: Embul's own spoken lines in yellow `#ffe27a` with curly quotes, other characters' lines in white-cream unless in a speech bubble (typed bubble for the key adult line).
