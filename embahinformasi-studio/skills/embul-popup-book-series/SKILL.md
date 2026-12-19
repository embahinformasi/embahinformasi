---
name: "embul-popup-book-series"
description: Make Embah Informasi YouTube Shorts (9:16, Paper Pop-up Book style) with a FIXED cast (Embul, Ibu Anti, Dudut, Mimi, Ibu Inah, Igit, Mas Icin, Pak RT, villagers, kids, baby, Mbah Wiryo, Cucu Mbah Wiryo, Embah Informasi, Dower, Bu Sri, Bu Guru Rani, Bidan Lia, Mang Ujang, Kakek Madas) plus 24 facial expressions and 33 poses. Use for any new episode, story or option branch of this series, including village mysteries and farm stories (coop, chickens, Dudut's dog, phone camera, basket trap). Make sure to use this skill whenever the user mentions Embul, Embah Informasi, Igit, Dudut, Pak RT or a paper pop-up book Short, even if they only attach a script and narration audio.
---

# Embul + Ibu Anti: fixed cast for the Embah Informasi pop-up book series

Use this skill for every new story of the channel Embah Informasi in the Paper Pop-up Book style (Lemo-Opuscar). The look of the cast below is LOCKED: reuse it in every episode and do not redesign, recolor or rename them. Build the video with the pipeline of the skill `popup-book-short-9x16` (also described under "Pipeline" here) and the source in `source/`.

## 1. Locked cast
Full table with relations, exact looks and acting notes: `references/characters.md`. Pictures: `assets/sheet_all_characters.jpg`. Exact code: `references/cast_all.js` (same as `CAST` in `source/art.js`).
- **Embul**: main character (girl). Braids with yellow ribbons, teal dress, orange apron. Key `embul`.
- **Ibu Anti**: Embul's mother, owns the warung (sign `WARUNG IBU ANTI`). Bun, terracotta kebaya, yellow sash, batik sarong. Key `ibuAnti`.
- **Dudut**: Embul's little brother (about 5). CURLY hair and a chubby round body, yellow striped T-shirt, blue trousers. Key `dudut`.
- **Mimi**: aunt (bibi), Ibu Anti's younger sister. Ponytail, magenta tunic, navy skirt. Key `mimi`.
- **Ibu Inah**: closest neighbor, Igit's mother. Violet jilbab, mustard tunic. Key `inah`.
- **Igit** (also `igitMancing`, same boy in fishing clothes, for fishing scenes; he can use every pose and expression): Ibu Inah's son, Embul's best friend. Cool black quiff hairstyle, red striped T-shirt. Key `igit`.
- **Mas Icin**: adult man who loves fishing. Straw bucket hat with blue band, olive fishing vest, khaki trousers, green boots. Key `icin` (`masIcin`). Fishing poses and fishing faces (santai, fokus) are in `references/poses.md` and `references/expressions.md`; picture `assets/sheet_mas_icin.jpg`.
- **Dower** (tukang paket / kurir, 25 th): orange rider jacket and helmet, plain parcel badge (never a real brand logo). Key `dower` (`tukangPaket`). Picture `assets/sheet_dower_pose.jpg`.
- **Pak RT** and **warga RT** (crowd): `pakRT`, `bapak`, `ibu`, `pria`, `gemuk`.
- **Anak warga** (small kid extras for crowds, playground, warung): `anakL` (boy), `anakP` (girl), `balita` (baby look: big head, short limbs, smallest; belongs to a villager parent, poses `babyPose: 'sit'` on the floor or `'held'` carried, see `references/characters.md`). Put 1 to 3 of them in every crowd scene.
- **Embah Informasi** (grandfather, ADMIN of the channel): white hair, round glasses, teal shirt with a white lab vest. Key `embah`, 94% height. He is NOT a narrator and has no lines: he makes a silent, absurd background cameo at the start, middle and end of every episode (rules and gag bank: `references/embah_cameo.md`). **Dower** (village package courier): green motorcycle helmet (`hat: 'helm'`), no mustache, ojol look, yellow safety vest over a green jacket, dark trousers, key `dower`, 100% height. Both locked, see `references/characters.md`, picture `assets/sheet_embah_dower.jpg`.
- **Kakek Madas** (garden caretaker and mountain guardian, elderly): long white hair, white mustache, round glasses, navy lurik surjan, batik jarik, dark belt. Key `madas` (`kakekMadas`), 96% height. Uses all 24 expressions and 33 poses. Pictures `assets/sheet_madas_pose.jpg`, `assets/sheet_madas_ekspresi.jpg`. Hair style `hat: 'gondrong'` and the `lurik`/`belt`/`buckle` options of the sarong body are in `source/art.js`.
- The look of every recurring character is LOCKED: reuse it in every episode, never recolor, redesign, rename or rescale (use the heights in `references/characters.md`). Only expression, pose and position change.
- Names in speech, subtitles, signs and audio must match the picture. If a script uses other names, ask for corrected audio.
- **Expressions**: 24 face presets shared by all characters, with a script-tag mapping and rules in `references/expressions.md` (picture: `assets/sheet_expressions.jpg`). Always pick the face from `EXPR` / `TAG2EXPR`, never invent new mouth, eye or brow names.

- **Poses**: 33 body poses with hand placement and effect marks (running, pointing, jumping, slipping, hugging, whispering, sitting and more) in `references/poses.md` (picture: `assets/sheet_poses.jpg`). Use `A.pose(name, t, spec, dir, face)` and `A.drawPair(...)`; never invent pose names. Use the funny acting tips in that file.

- **Mbah Wiryo** (late grandfather, memory spreads only) and **Cucu Mbah Wiryo** (grandson with the wooden box of letters): locked in the episode 'Surat Mbah Wiryo', keys `mbah` and `cucu`, see `references/characters.md`. `CAST.dudutBarefoot` is Dudut without sandals (only when the story needs it).

- **Bu Sri** (other grocery stall owner), **Bu Guru Rani** (teacher), **Bidan Lia** (village midwife), **Mang Ujang** (bakso seller with `gerobakBakso`): locked, keys `sri`, `rani`, `lia`, `ujang`, see `references/characters.md` and `assets/sheet_tokoh_baru.jpg`.
- **Dower is an ojol (ride-hailing) driver in EITHER outfit, both valid, choose per story, never mix inside one episode** (green `A.CAST.dowerHijau`, orange `A.CAST.dower`; `riderSprite(..., {warna:'hijau'|'oranye'})` also colors the scooter; picture `assets/sheet_dower_ojol_dua_seragam.jpg`): use `riderSprite` and the ojol props in `source/props_cameo.js` (scooter, delivery box, phone, food bag, parcel, orderan banner; fictional label only). Picture: `assets/sheet_props_cameo_ojol.jpg`.
- The look of every recurring character is LOCKED: reuse it in every episode, never recolor, redesign, rename or rescale (use the heights in `references/characters.md`). Only expression, pose and position change.
- Names in speech, subtitles, signs and audio must match the picture. If a script uses other names, ask for corrected audio.
- **Expressions**: 24 face presets shared by all characters, with a script-tag mapping and rules in `references/expressions.md` (picture: `assets/sheet_expressions.jpg`). Always pick the face from `EXPR` / `TAG2EXPR`, never invent new mouth, eye or brow names.

- **Poses**: 33 body poses with hand placement and effect marks (running, pointing, jumping, slipping, hugging, whispering, sitting and more) in `references/poses.md` (picture: `assets/sheet_poses.jpg`). Use `A.pose(name, t, spec, dir, face)` and `A.drawPair(...)`; never invent pose names. Use the funny acting tips in that file.

- **Kucing oren** ("Si Pencuri Kardus"), cicak, tumpukan kardus, tutup botol, bekas cakaran: properti tetap dari episode final, lihat `references/props.md` dan `assets/sheet_props_kucing.jpg`.

- **Anjing kecil Dudut, kandang ayam, ayam, ponsel kamera, keranjang perangkap, sandal Pak RT, jejak kaki** (episode ayam): properti tetap, lihat `references/props.md`, kode `source/art_ayam.js`, gambar `assets/sheet_props_ayam.jpg`. Contoh episode lengkap: `source/episode_ayam/` (baca `README.md` di dalamnya).
- **Halaman desa 3D per halaman + hujan + video terbang** (`source/village3d_halaman.js`, `page('peta')`, `tick`): akhir `references/desa.md`.
- **Semua aset desa hidup** (+ `desaKonoha`, `antiRumah`, pasar, kolam, air terjun, sawah, animasi `tick(t)`): bagian akhir `references/desa.md`, contoh `assets/maket_desa_konoha_hidup.jpg` dan `assets/sheet_desa_rumah_3d.jpg`. Versi lama: `source/village3d_lama.js`.

- **Desa Konoha** (peta, lokasi, rumah tiap tokoh, pohon, awan hujan, gunung, sungai, dll): `references/desa.md`, kode `source/village.js`, peta `assets/peta_desa_konoha.png`. Dower (ojol) sudah punya desain tokoh tetap (`dower`).

## 2. Series facts
- Channel: Embah Informasi. Format 9:16 (1080x1920), 30 fps, 1.5 to 3 minutes. Language: Indonesian, light Gen Z tone.
- Interactive cliffhanger shape: hook, setup, incident, accusation or problem, quiet beat, clue, dilemma, Option A vs Option B signs, comment call ("KOMENTAR!"), follow call (different closing line every episode, always ending with the follow ask for Embah Informasi).
- Plant one clue early in the background (in the first episode a shadow of an animal) and replay it in the graphite memory spread. Keep unknown things unidentified to invite comments.
- Option branches (A: Embul looks for proof herself, B: Embul asks villagers) are separate episodes with the same cast. Option A final episode is done (animal = orange cat, example in `source/episode_final/`); Option B is not made yet.
- Episode 2, "Ayam Warga Hilang Satu Per Satu! Embul Punya Siasat!" (127 s, narrator only, culprit = Dudut's little dog, final twist = Pak RT's sandal), is done: `source/episode_ayam/`. It is a closed mystery (no option signs), moral: gather proof before accusing.
- Standalone episodes also exist: 'Surat Mbah Wiryo' (village letters from a dead grandfather, spooky then warm, ends with a funny beat and Dudut losing his sandals; code in `source/episode_wiryo/`) and the pond/bottle episode (`source/episode_kolam_botol_bekas/`).
- Every episode has 3 silent Embah Informasi admin cameos (start, middle, end), each a different absurd gag; see `references/embah_cameo.md` and log used gags in `source/NOTES.md`.
- Closing pattern for standalone episodes: warm moral, one spooky sting if the story fits, one funny beat (Dudut), then the follow call for EMBAH INFORMASI.

## 3. Pipeline (what worked)
1. Inputs: script plus audio. Audio can be one file or one per speaker (Narator, Ibu Anti, Embul). Use the user's audio unchanged (resample/mix only; if a WAV has an invalid header, only rewrite the container, see `references/qa_checklist.md` no. 23). Scripts carry expression tags like `<calm>`: use them for faces and music, never show them in subtitles.
2. Assemble voices into one timeline with `source/tools/build_voice.py` (cut the narrator at the pauses where other voices speak, insert them with 0.25 s padding). Align clauses without ASR: `source/tools/align.py` (pause detection plus dynamic programming); check long dramatic stretches by hand against syllable rates (about 4 to 7 syl/s) and fix them manually.
3. Scene timing: either rewrite `SHOTS` and cues for the new story, or re-time an existing scene file with the monotone time warp in `source/warp.js` (anchors old time to new time per story beat). Subtitles, bubbles and action words use the new timeline (`source/story2.js`); the scene code keeps its own timeline.
4. Subtitles: Fredoka 600, 56 px, cream with dark outline near 77% of height (82% = y 1575 of 1920 also works and keeps text clear of YouTube's bottom UI; keep characters' feet above y 1480); Embul's own lines in yellow `#ffe27a` with curly quotes; Ibu Anti's speech in a typed speech bubble (subtitles hidden while it shows).
5. Look per spread: morning, panic, silence, memory (graphite), doubt, choice (split teal/orange field).
6. Verify with contact sheets before the full render (`source/tools/stills.sh name t1 t2 ...`), avoid empty frames during page turns, widen two-shots for portrait.
7. Audio mix (`source/mix.py`), levels the user approved: voice 1.0, music 0.75 with duck 0.80, foley 0.30 ducked by 0.65 under speech, no noise bed, clock tick 0.05 (0.10 in silences), master about -14 LUFS, peak about -1 dBFS. Music: music box, kalimba, pizzicato, harp, nylon guitar. Silence before reveals.
8. Render: `node core/render/video.mjs <project> --fps 30 --workers 2 --size 1080x1920 --q rs=.67` with `LEMO_ANGLE=swiftshader` when there is no GPU, then `core/render/mux.sh` (needs ffmpeg 7 or newer). Deliver mp4, srt, poster, notes, credits. Upload limit is 30 MB: also make a compressed copy (about 1300 kbps).
9. Slow machine recipe (proved on a 1 core sandbox, 127 s video in about 2 hours): render 12 fps at 720x1280 with `source/episode_ayam/render_frames.mjs` (one persistent page, resumes by skipping finished frames; `?pk=.6` person textures and `FASTCUT` make characters about 4x cheaper to redraw), then encode in 4 segments (`enc_seg.sh`, minterpolate 12 to 30 fps, upscale to 1080x1920), concat and mux with plain ffmpeg (ffmpeg 6 is enough). Re-render only bad frames with `REDO=redo.json`.

## 4. Where to render
- The user's own server (2 core, no GPU, old laptop) is far too slow: the page needs about 3 minutes to become ready and a frame takes 90 to 150 s. Do NOT render video there. Preparing script, subtitles, scene list and audio is fine.
- A cloud sandbox with 2 cores rendered 4200 frames in about 80 minutes. A machine with a GPU is much faster.
- **Lightweight 3D path (1 core, no GPU):** `source/episode_kolam_botol_bekas/` renders the real 3D book through headless Chromium (swiftshader): scale 0.55, direct `R.render` (no DOF/bloom), Lambert for big pages and table, PCF shadows, cached sprites with poses quantized to 4 per second, 15 fps then `-r 30`; 1725 frames in about 35 min in resumable 280 s batches.
- A chat sandbox with 1 core and no GPU: page ready 85 to 130 s, first frame +110 s (shader compile), then 3 to 7 s per frame after the speed options of step 9 (about 11 s before). Background processes survive between commands but are KILLED when the assistant turn ends: keep polling in the same turn (`sleep` <= 295 s per command) and relaunch, the script skips finished frames. Never run `pkill -f <pattern>` inside a command that contains the pattern.
- Always say plainly how long a full render takes before starting it, and never promise an mp4 before frames and encode are done. Deliver a draft mp4 to the output folder as soon as one exists.
- **Fast 2D path (1 core, no GPU, long narration):** `source/episode_wiryo/` (README there) draws the same locked cast with `drawPerson` on a plain canvas in headless Chromium: 3.7 fps, about 19 minutes for 140 s in 5 chunks of 250 s (loop `python r.py video <next> 4192 pN.mp4`, then `ffmpeg -f concat`). Choose it when the video is long or the user does not need the 3D pop-up look; choose the lightweight 3D path above for short 3D videos. Check that the last NEXT equals duration x 30 and never mux with `-shortest` over a short video (the Wiryo ending was cut by 1.6 s once).

## 4b. Audio checks that saved time
- `align.py` fails when pauses are fewer than clauses. Use `source/episode_wiryo/al2.py` (pauses plus syllable rate) and VERIFY by transcribing the chunks between long pauses with sherpa-onnx Whisper small (`pip install sherpa-onnx`; model `sherpa-onnx-whisper-small.tar.bz2` from github.com/k2-fsa/sherpa-onnx releases `asr-models`, int8 files only, `language='id'`; `asr.py` shows how). Write subtitle cues by hand from the chunk boundaries (accuracy about 0.1 to 0.3 s).
- If the audio begins with the title or another line not in the script, ASR shows it. Put the title card over that part.

## 4c. Posting package
When the user asks for title, description and hashtags: YouTube Shorts title under 100 characters ending with `#Shorts`, 2 to 3 short description paragraphs with a comment question and the follow call, 6 to 8 hashtags (always `#Shorts #EmbahInformasi #Embul`). TikTok: one short caption with emoji and a question, 5 to 6 hashtags (`#EmbahInformasi #CeritaEmbul ... #fyp`). Do not claim the story is true.

## 5. Known pitfalls
- BACA `references/qa_checklist.md` dan jalankan pemeriksaan frame sebelum render penuh (daftar masalah tampilan yang sudah pernah terjadi). Nomor 16 sampai 26 baru: rumus bingkai 9:16, pita hitam di atas, kaki terpotong pada `duduk` dan `jongkok` (pakai `dudukLantai`), tokoh saling menutupi, overlay di resolusi non-1080, dan hitungan `ffmpeg -frames:v`.
- Alat: `source/tools/check_top_band.py` (frame dengan pita hitam), `source/tools/contact_sheet.py` (lembar kontak dari frame), `source/tools/pose_sheet.html` (uji tangan dan kaki semua pose dengan batas kanvas).
- Periksa gambar akhir, bukan hanya rencana: ambil frame dari mp4 jadi dan bandingkan durasi dengan audio.
- Props hiding a character (awning, sign, counter): raise the character, keep the sign above the wall.
- Overexposed graphite memory spread: lower sun intensity and darken the tone map.
- Too loud foley masked the voice: keep foley and music well below speech (see levels above).
- Script names must match audio names, otherwise the video says Anik while the picture says Embul.


## Pitfall fixed: trousers must move with the legs
Characters with trousers (body `shirt`: Dudut, Igit, Mas Icin, Pak RT, warga pria, anak laki-laki) must have trouser legs that swing together with the legs when walking, running or slipping. The current `source/art.js` already does this (a hip block plus trouser-colored legs). Never replace it with an older `art.js` that draws the trousers as one static block. Check with `assets/sheet_test_kaki_celana.jpg` (walk, run and slip frames of 6 characters). If an animation shows stiff pants and moving feet, the project is using an old copy of `art.js`: copy the one in `source/` again.

## Pitfalls from episode 'Surat Mbah Wiryo'
- A flying envelope or speech banner covering a face: put it above the heads (y 450 to 520) and check stills of the three busiest shots.
- A big crowd in a memory scene hid the star (Mbah Wiryo): move extras to the sides at y 1460 and scale .85.
- Props drawn before `front()` get hidden by the foreground strip: draw tumpeng, signs, sandals so that their base is above y 1500.
- Memory spreads use the sepia mood and a faded Mbah Wiryo; he never speaks or walks in the present.

## Update 19 Desember 2026 (lihat README.md folder ini)
- Kanvas tokoh sekarang lebih lebar dari kotak 620x960 (`A.PW`, `A.PH` = ukuran penuh; `A.PW0`, `A.PH0` = kotak lama; `A.PADX`, `A.PADT` = ruang tambahan). Bidang 3D tokoh: `w = h * PW / PH0`, `H2 = h * PH / PH0`, `ay = (PADT + 900) / PH`. Tangan, benda, dan lompatan besar tidak terpotong lagi.
- Benda genggam (`withItem`, `A.handPos`), pose baru (`ambruk`, `terpelesetJatuh`, `pingsan`, `jatuhTerduduk`, `larikPanik`, `menguap`, `mundurKaget`, `mengendap`, `joget`, `bersin`, `tersandung`, pose dengan benda), total 52 pose.
- Mulut tokoh bergerak saat dialognya: lihat `SPEAKER` dan `talking()` di `examples/pagar-yang-pindah-sendiri/main.js` (mulut `speak` dengan `talk = waktu * 12`).
- Kakek Madas: tokoh baru, kunci `madas`.
