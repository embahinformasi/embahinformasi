# Cast of the Embah Informasi pop-up book series (LOCKED designs)

Picture: `assets/sheet_all_characters.jpg`. Exact colors and drawing options: `references/cast_all.js` (copy of `CAST` in `source/art.js`). Use the readable aliases in new code: `CAST.embul`, `CAST.ibuAnti`, `CAST.dudut`, `CAST.mimi`, `CAST.inah`, `CAST.igit`, `CAST.pakRT`. (`CAST.anik` and `CAST.nenek` are the old key names of Embul and Ibu Anti.)

Main characters never change colors, outfits, hair or proportions in any story. Only expression, pose and position change.

| Name | Role and relations | Look (locked) | Code key | Height (scene units, Embul = .056) |
|---|---|---|---|---|
| Embul | Main character, girl about 9 to 10. Daughter of Ibu Anti, older sister of Dudut, niece of Mimi, best friend of Igit. Curious, hard-working, kind, brave but sometimes unsure. | Dark hair in two long braids with yellow ribbons, teal dress `#2fb8a6`, orange apron `#ffb13b` with a pocket, brown shoes, tan skin `#e3a97a`. | `embul` (`anik`) | .056 |
| Ibu Anti | Embul's mother, runs the warung (sign `WARUNG IBU ANTI`). Gentle, patient, protective. | Dark hair in a bun, terracotta kebaya `#e8704a`, diagonal yellow sash `#f2c14e`, brown batik sarong with circle pattern, brown shoes. No glasses, no gray hair. | `ibuAnti` (`nenek`) | .066 |
| Dudut | Embul's little brother, about 5. Cheeky, lively, cries and laughs easily, copies Embul. | CURLY black hair (small round curls all around the head, `hat: 'curly'`), CHUBBY round body (`fat: 1.4`, wider than every other child), yellow T-shirt with orange stripes `#ffd23f` / `#ff8a3c`, blue trousers `#3b6fb5`, red shoes. Smaller than Embul. | `dudut` | .043 |
| Mimi | Aunt (bibi), Ibu Anti's younger sister, about 25. Playful, supportive, a bit dramatic. | Dark hair in a ponytail with a yellow ribbon, magenta tunic `#d6457f`, dark navy skirt `#3a3f6a`. | `mimi` | .064 |
| Ibu Inah | Closest neighbor and Ibu Anti's friend, Igit's mother. Warm, chatty, notices everything. | Violet jilbab `#7a56c2` with a small yellow pin, mustard tunic `#f2d27a`, purple skirt `#5a3d7a`, slightly round (`fat: 1.1`). | `inah` | .063 |
| Igit | Ibu Inah's son, Embul's best friend, same age. Loyal, funny, easily scared but shows up when needed. | COOL hair: black swept-up pompadour quiff with two spikes on top (`hat: 'cool'`), red T-shirt with white stripes `#e0463a`, navy trousers `#2f4a7a`, gray shoes. | `igit` | .056 |
| Pak RT | Head of the neighborhood (RT), calm authority, calls meetings. | Gray hair under a black peci, round glasses, gray mustache, brown check shirt `#9a6a34`, dark trousers, slightly round. | `pakRT` | .066 |
| Mas Icin | Adult man of the village (about 30), fishing enthusiast. Lives for fishing: always has a rod, goes to the river or pond at dawn, boasts about his catch, sometimes naps with the rod. Easygoing, friendly, a little lazy, loves telling fish stories to Embul and Igit. Close with Pak RT and the warga. | Straw fishing bucket hat with blue band, black short hair, light-blue shirt under an olive FISHING VEST with two pockets, khaki trousers, green rubber boots, tan skin `#c48a5e`. No mustache, no glasses. (`hat: 'bucket'`, `vest`) | `icin` (`masIcin`) | 102% (adult) |
| Dower | Tukang paket / kurir (25 th), antar paket keliling desa dengan motor oranye. Ramah, cepat, suka bercanda, sering buru-buru. Rumahnya di selatan desa (atap biru, pintu rolling). | Helm oranye bergaris putih dengan visor gelap, jaket kurir oranye dengan pita reflektif dan lencana paket polos (TANPA logo atau tulisan merek asli), celana hitam, sepatu hitam, kulit sawo `#c98f62`. (`hat: 'helmet'`, `jacket: true`) | `dower` (`tukangPaket`) | 100% (adult, tinggi `.066`) |
| Warga RT (crowd) | Villagers who react: gossip, point, help. Use 3 to 6 at a time in different combinations. | Fixed extras: `bapak` (peci, teal shirt, sarong, mustache), `ibu` (orange jilbab, teal tunic), `pria` (caping hat, red check shirt), `gemuk` (bald, mustache, white shirt with blue stripe, cream apron). | `bapak`, `ibu`, `pria`, `gemuk` | .062 to .068 |
| Anak warga (extras kecil) | Children of the RT who play, watch and follow Embul's group. Use them in crowds, playground, warung, meeting scenes so the village has kids, not only adults. | `anakL` boy: green shirt with white stripes, brown trousers, short hair. `anakP` girl: ponytail with pink ribbon, purple top, yellow skirt, pink shoes. `balita` BABY/toddler: very big round head, short body, tiny arms and legs (`baby: true`), light-blue romper, one tuft of hair, pink shoes, smallest of all; always sits near or is held by a parent, never acts alone. All three have `kid: true`. | `anakL`, `anakP`, `balita` | anakL .050, anakP .050, balita .036 |
| Mbah Wiryo | Late grandfather of the village (died 7 years ago). Appears ONLY in memory spreads (sepia/graphite tone), photos and ghostly lanterns, never as a living present-day character. Kind, proud of the village bridge. | White hair (`hat: 'crop'`), white mustache, sage-green shirt `#6f7f5a`, maroon sarong `#7a2f36`, dark brown shoes, `old: true`, tan skin `#cf9a72`. | `mbah` (`mbahWiryo`) | 97% |
| Cucu Mbah Wiryo | Grandson of Mbah Wiryo, young man back from the city. Calm, polite, carries the old wooden box of letters. | Short black hair with a small tuft, slate-blue shirt `#5b6b8c`, brown trousers `#6b4a33`, black shoes, tan skin `#d9a176`. No glasses, no mustache. | `cucu` (`cucuWiryo`) | 101% |
| Embah Informasi | ADMIN of the channel (not a narrator). Silent cameo: appears at the start, middle and end of an episode doing something absurd in the background, never speaks, never narrates, never joins the plot. See `references/embah_cameo.md`. | White hair (`hat: 'crop'`), round glasses, no mustache, teal shirt under a white LAB VEST with two pockets, navy trousers `#3f4f6b`, brown shoes, `old: true`, tan skin `#d9a176`. | `embah` | 94% |
| Dower (versi hijau, ojol) | Package courier (tukang paket) of the village, about 25. Fast, friendly, always in a hurry, brings parcels and news to the warung. | GREEN motorcycle helmet with a white center stripe and dark chin strap (`hat: 'helm'`), black mustache, green jacket sleeves under a yellow SAFETY VEST with two pockets, dark gray trousers, brown shoes, darker skin `#b9805a`. Redesigned because the first version looked like Igit. | `dowerHijau` | 100% |
| Bu Sri | Owner of the other grocery stall (warung kelontong) across the lane, friendly rival of Ibu Anti, loves gossip about prices. Older, plump. | Gray hair in a bun, round glasses, rose-red tunic `#c94a63`, dark green skirt, cream apron, `fat: 1.2`. | `sri` | 95% |
| Bu Guru Rani | Village school teacher. Neat, patient, likes asking quiz questions. | Dusty teal jilbab `#4f7f8a`, round glasses, khaki PNS-style tunic `#c8a24a`, brown skirt. | `rani` | 96% |
| Bidan Lia | Village midwife and health worker. Calm, caring, first to arrive when someone is sick. | White jilbab, pink scrub tunic `#f4a6c0`, white skirt, white shoes. | `lia` | 96% |
| Mang Ujang | Meatball (bakso) seller who pushes a red cart (`gerobakBakso`) and taps his bowl. Cheerful, jokes a lot. | Short black hair with a tuft, black mustache, white shirt under a red apron `#d6322a`, navy trousers, black shoes, `fat: .9`. | `ujang` | 100% |
| Kakek Madas | Elderly caretaker of the village garden (kebun) and guardian of the mountain (gunung). Calm, wise, watchful, speaks softly, knows every path and every old story of the mountain. Use him for garden, mountain, forest and mystery stories. | Long (gondrong) white hair hanging past the shoulders, white mustache, round glasses, tan skin with age lines, traditional Javanese dress: dark navy surjan jacket with fine light lurik stripes `#26304f`, brown sogan batik jarik (cloth) `#7a4a22` with cream pattern, dark belt (stagen) with a small gold buckle, dark brown sandals. No hat, no blangkon. | `madas` (`kakekMadas`) | 96% |

Hair and clothes options in `drawPerson`: `body` = dress, kebaya, tunic, sarong, shirt; `hat` = bucket (Mas Icin's fishing hat), braids, bun, ponytail, crop (with optional `tuft`), curly (Dudut), cool (Igit's quiff), peci, jilbab, caping, bald, gondrong (long white hair, Kakek Madas); the `sarong` body also takes `lurik` (stripe color on the jacket), `belt` and `buckle`; flags `vest` (fishing vest), `kid`, `baby` (big head, short limbs), `fat`, `mustache`, `glasses`, `old`, `stripe`, `check`, `apron`, `sash`, `ribbon`.

## Outfit variants (same person, different clothes)
A character keeps face, skin, hair color, size and personality in every outfit. Only the clothes change, and only when the story needs it (a hobby, a festival, a trip).
- **Igit in fishing clothes** (`CAST.igitMancing`): white bucket hat with a red band, orange fishing vest over his red shirt (red sleeves stay visible), navy trousers, yellow boots. Same height as Igit (83%). Use it whenever Igit goes fishing with Mas Icin or Embul. His normal look (`CAST.igit`, cool quiff hair, red striped shirt) is used everywhere else. Pictures: `assets/sheet_igit_mancing.jpg` and `assets/sheet_igit_poses.jpg`.
- **Any character can fish**: `A.fishingOutfit(A.CAST.embul)` returns the character wearing the same fishing vest and hat (colors adjustable with a second argument). Name the result `CAST.<name>Mancing` and follow the same rule: only clothes change.
- Igit can use ALL expressions (24) and ALL poses (33) in either outfit, just like every other character.

## Relative height (MUST follow in every scene)
Adult Ibu Anti or Pak RT = 100%. Draw every character at its percentage of that height, standing on the same ground line. A sprite is always drawn on the same canvas size, so you MUST scale it down for children, otherwise the baby looks as tall as an adult.
| Character | % of adult height |
|---|---|
| Ibu Anti, Pak RT, warga pria | 100 |
| Mas Icin | 102 |
| Kakek Madas | 96 |
| Mimi, bapak, Ibu Inah, ibu, gemuk | 94 to 97 |
| Embul | 85 |
| Igit | 83 |
| Anak laki-laki, anak perempuan | 76 |
| Dudut | 62 |
| Balita (baby) | 50 (about waist height of an adult; often sitting or held) |
Rule: baby < Dudut < kid extras < Igit < Embul < adults. Check `assets/sheet_all_characters.jpg` for the right proportions.

## Balita (baby) poses: belongs to the villagers (warga) with young children
The baby is not a main character. It appears as the child of an ordinary villager parent (warga bapak or warga ibu), or with Ibu Inah or Mimi. Never alone, never walking around.
```js
A.drawPerson(ctx, A.CAST.balita, { babyPose: 'sit',  ...A.EXPR.tertawa });                   // sitting on the floor next to a parent
A.drawPerson(ctx, A.CAST.balita, { babyPose: 'held', holdCol: A.CAST.ibu.top, ...A.EXPR.menangis }); // carried: place it at the parent's chest, over the parent's bent arm; holdCol = the parent's sleeve color
```
- `sit`: drawn on the ground line, feet stick out sideways. Use for a baby sitting on a mat or the warung floor while the parent talks.
- `held`: legs dangle. Draw the baby sprite in front of the parent at chest height; `holdCol` draws a forearm in the parent's sleeve color under the baby.
- Faces for a baby: tertawa, menangis, penasaran, tidur (asleep on the parent's shoulder), kaget. Rarely serius or marah.
- In a crowd of villagers, give 1 or 2 parents a baby (one sitting, one held) so the village feels alive.

## Rules for new people
- A new named recurring character: design once in `CAST` with a palette that is clearly different from the cast above, add it to this table, lock it.
- Background villagers may be new combinations of the existing `body` and `hat` types with new colors, but never use the main characters' color combinations.
- Group scenes: keep heights as in the table, children smaller than adults, balita smallest, then Dudut.

## Typical acting per character (for choosing expressions)
- Kakek Madas: netral and lembut as his default, serius or misterius when he warns about the mountain, tertawa softly, bicara when he tells old stories.
- Embul: netral, senang, penasaran, berpikir, cemas, gugup, sedih; semangat when she gets an idea.
- Ibu Anti: lembut, cemas, panik when something goes wrong, serius when deciding.
- Dudut: tertawa, menangis, kaget, penasaran; usually the one who laughs or cries loudly.
- Mimi: semangat, kaget, tertawa, gugup; exaggerates reactions.
- Ibu Inah: lembut, penasaran, cemas, serius; gossips with a sidelong look (`look: [1, 0]`).
- Igit: tertawa, semangat, takut, gugup, bangga when he helps.
- Pak RT: serius, berpikir, lembut; rarely panics.
- Anak warga: copy the nearest main child's mood but smaller (kaget, penasaran, tertawa, takut); balita often tertawa, menangis or penasaran, usually next to a parent (Ibu Inah, Mimi or a villager).
- Mas Icin: santai while fishing, fokus when the fish bites, semangat when casting, bangga with a big catch, kecewa when it gets away; tertawa when telling stories. Poses in `references/poses.md` section Fishing.
- Crowd: kaget, marah or kesal when accusing, cemas, then lembut or senang when the truth comes out.

## Hewan dan benda milik tokoh (tetap)
- **Anjing kecil Dudut**: bulu cokelat muda, lidah terjulur, ekor melengkung (`AY.anjing()` di `source/art_ayam.js`, gambar `assets/sheet_props_ayam.jpg`). Dudut memberi makan anjingnya; anjing itu suka 'bermain' dengan ayam, bukan memangsa. Kucing oren (episode lain) dan anjing ini tidak pernah bertukar warna.
- **Sandal jepit Pak RT**: biru dengan tali kuning (`AY.sandal()`).

- **Dower**: desain terkunci (jaket dan helm kurir oranye; flag `jacket` dan topi `helmet` di `drawPerson`). Gambar `assets/sheet_dower_pose.jpg`. Jangan pernah menggambar logo atau nama merek kurir asli; lencana dada hanya ikon paket polos.

## Variant: Dudut without sandals
`CAST.dudutBarefoot` (shoe color = skin). Use it only when the story says Dudut loses his shoes or sandals (episode 'Surat Mbah Wiryo'). Draw the lost red sandals as separate props on the ground.

Picture of the four newest characters, Dower on his scooter and the ojol props: `assets/sheet_tokoh_baru.jpg`.

- **Dower ojol punya DUA seragam sah (satu orang, pilih per cerita)**: HIJAU = `A.CAST.dowerHijau` (helm `helm`, rompi kuning) dan ORANYE = `A.CAST.dower` (helm + jaket kurir oranye). Motor dan boks ikut warna: `riderSprite(A, spec, T, {warna:'hijau'|'oranye'})` (otomatis oranye kalau spec = `dower`), prop `motorDepan`/`boxOjol` (hijau) dan `motorDepanOranye`/`boxOjolOranye`. Dalam satu episode jangan campur warna. Gambar `assets/sheet_dower_ojol_dua_seragam.jpg`. Tanpa logo atau nama merek asli.
