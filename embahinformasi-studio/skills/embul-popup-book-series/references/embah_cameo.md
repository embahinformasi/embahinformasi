# Embah Informasi: channel admin cameo (silent)

Embah Informasi is the admin of the channel. He is NOT a narrator and has NO lines. The narrator voice in every episode stays the user's own audio.

## Rules
- Appears 3 times per episode: **start** (first 1 to 3 s, near the title or hook), **middle** (a beat in a quiet moment or transition), **end** (next to or behind the follow card).
- Always a background player: small, at the edge or behind the main action, 60 to 80% of normal size is fine, never covers the cast or a subtitle, never on the same spot twice.
- No speech, no subtitle, no speech bubble, no sound line from him. Only a tiny foley (boing, plop, tick) at 0.2 or lower is allowed.
- He never takes part in the story and no character reacts to him, except as a joke at the very end (one villager glancing at him).
- The gag must be absurd and harmless, 1 to 3 seconds, easy to read without words, and different in every episode and at each of the three appearances.
- Use only locked poses and faces (`CAST.embah`; poses from `references/poses.md`, faces from `references/expressions.md`): e.g. `jalan`, `melambai`, `duduk`, `lompatGirang`, `menunjuk`, `tutupMulut`, `intip`, `gemetar`.
- Do not reveal the same joke twice. Keep a list of used gags in `source/NOTES.md`.
- Optional comment hook: end with a small text "Embah muncul berapa kali?" only if the user wants it.

## Gag bank (pick new ones, add more)
1. Walks across the far hill carrying a giant magnifying glass, looks at the sun, walks off.
2. Sits on a bench (`duduk`) holding a laptop upside down.
3. Peeks (`intip`) from behind a tree, bush or the warung sign.
4. Waters a plant with a tiny cup, then waters the wall.
5. Balances on one leg on a fence, falls slowly behind it.
6. Rides a cardboard box like a sled on the grass.
7. Carries a long ladder and walks in circles.
8. Stands with an umbrella while the sky is clear.
9. Fishing with a rod at the roadside, catches a boot.
10. Bows at a flower, waves at a cloud.
11. Puts a cooking pot (`panci`) on his head as a hat.
12. Hides inside the pile of parcels or cardboard.

## Lessons from the first episode (Surat Mbah Wiryo)
- Gags used: (start) Embah stands on top of the title card looking at the title through the giant magnifier; (middle) Embah sits on a bench in the foreground with a laptop held upside down; (end) Embah waves with a cooking pot on his head between Embul and Dudut. Do not reuse these.
- Draw the cameo AFTER the cast when it is in the foreground (y 1520 to 1540, above the foreground strip at 1590), or he gets hidden behind the cast and the box. Behind the cast only works for a gag in a clear gap.
- Keep him out of the bottom 15% of the frame (YouTube UI) except his feet.
- The prop must be readable at small scale: big, high contrast (magnifier, laptop, pot work well).

## Implementation
Props: `references/props.md` (cameo props). `who('embah', x, T, {pose, face, s: .7, y: groundLine})` in `source/episode_wiryo/scene.js` style scenes. Draw him BEFORE the foreground strip so the cut-out paper edge stays consistent. Check stills of the three appearance moments in the contact sheet.
