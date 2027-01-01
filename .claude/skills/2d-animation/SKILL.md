---
name: 2d-animation
description: 2D cartoon history-explainer animation for this Remotion repo, in the house style measured from the user's reference film (18 clips frame by frame, then all 277 clips) ("Every Presidential Last" style), with Quill the owl playing the reference's "Flappy" mascot role. Use when the user asks to make or fix animated scenes or episodes, characters, expressions, talking/walking/war/slapstick animation, archive photo shots, maps, charts, timelines, captions, name cards, LAST stamps, FX or SFX; when they send character sheets or layered character packs to cut or rig; when they want historical figures as caricatures; or when they ask to analyze a reference animation. Triggers: "2d animation", "make chapter/scene/episode", "character sheet", "rig", "flappy", "Quill", "stamp", "map", "archive", "analyze this animation", Drive/video links to study.
---

# 2D Animation: house style + production pipeline

This repo is a **Remotion** project (`src/Root.tsx`, 1920×1080 @ 30 fps).
- **Preview:** `npx remotion studio src/index.ts --port 3000`.
- **Render:** `npx remotion render src/index.ts <Id> out/<name>.mp4`.
- **Fonts:** come from `src/fonts.ts` (Montserrat 800, Oswald 700, bundled in `public/fonts`). Google Fonts is blocked in the cloud sandbox.

**Before building anything, read the references:**
| File | What it holds |
|---|---|
| `references/style-bible.md` | **The house style.** Measured frame by frame from the 18 reference clips: acting, expressions, talk/walk/war/slapstick timing, entrances, camera, Flappy→Quill, text, the LAST stamp, maps/charts/timelines, transitions, FX library, archive treatment, backgrounds, sound. Every recipe has frame counts. Look up the section for the beat you're building and match it exactly |
| `references/clip-notes.md` | The raw per-clip observations (timestamps, frame numbers) behind the bible. Open it to see how a specific effect was used in context |
| `references/character-style-guide.md` | The user's own character sheets: likeness caricatures, proportions, Quill's design |
| `references/production-spec.md` | **The evidence-backed production playbook** from the frame-by-frame study of the 13 reference clips (every frame indexed, every rule cited as clip:frames). Top-10 rules, rig, acting timing, mascot roles, backgrounds and lighting recipes, the LAST stamp table, camera, maps, graphics, FX, sound, quick timing table. **Read §0 before any scene.** Per-clip reports: `reference_analysis/NN/analysis.md` |
| `references/full-film-study.md` | **The whole reference film, all 277 clips**: chapter skeleton and lengths, clip index by president, techniques the older files lack (relight on a word, delayed face, quad split screen, telling violence in the dim, line-up pan, icon timeline), and where the film differs from the user's rules |
| `references/character-performance.md` | Likeness lock, acting order, who may move their mouth, prop contact, Quill's asides, scene forms, act/hold test and cue sheet (from the user's uploaded `presidential-character-animation` skill, checked against the clips) |

## The style in one screen (details and frame counts in style-bible.md)

- **Motion:** everything moves on 1s (fire on 2s). Every shot slowly pushes or pans. Expressions, mouths and poses are **1-frame swaps**; violent actions are **FX smears plus a swap to the result**, never animated in-betweens. Comedy is **deadpan**.
- **Talking:** only the speaker's mouth moves, in **3–5-frame open/closed holds** with 2 closed variants. The mouth is closed in pauses and the brows are locked. Listeners hold and react **about 4 frames after** each beat.
- **Expressions:**
  - Sweat drops (worry), tears, red anger vein, red "?" marks, pink blush.
  - "X X" eyes plus a spirit whoosh (death); a grey-purple tint on one character (sulking).
  - Shocked: huge round eyes with tiny pupils.
- **Walking:** 16-frame stride with a 2–3% body bob and no lip movement. Tracking walks scroll the background; crowds walk in 2–3 depth rows.
- **War:**
  - Armies are grids of duplicated sprites.
  - Red jagged muzzle blasts (2–3 f) and impacts (2–4 f); a red spiky splat (4–5 f) when someone is shot.
  - Ducking uses white speed lines (3 f). Pull-back reveals take 9 f.
- **Slapstick:** a red crescent smear (6 f) for a kick or punch, then a 1-frame swap to fallen with **legs flailing every frame**. The get-up is a 1-frame swap.
- **Camera:** emphasis push-ins of 4–12 f land on the gag; reveal pans of about 36 f; a 5 f re-frame to a close-up before a stamp.
- **Quill = Flappy:** in story scenes **Quill's beak stays closed**. He is the small (70–80% height) reactor, peeker, presenter (glasses plus pointer), companion and skeptic, often cropped in the bottom-left foreground. His signatures are the sweat drop and the side-eye. He lip-syncs **only** when narrating to camera in his studio.
- **Text:**
  - **Captions:** white Montserrat ExtraBold caps with a thin black outline and a shadow, **hard on/off**, swapped in place. Dates and places bottom-centre, years top-centre.
  - **Name cards:** the shot darkened about 70%, 1–2 s, then a hard cut back.
  - **Bubbles:** pop in 4 f with **typewriter text at about 15 characters/second**; shout bubbles are spiky.
- **LAST stamp:**
  - **Entry:** frame 0 at about 3× size, settling to a corner in **5–6 frames, ease-out**, rotated −3 to −15°.
  - **Background:** darkens about 40% over 6–8 f *after* landing; the character reacts about 4 f later.
  - **Variants:** red ink with no box on light scenes; white ink with a translucent dark box on dark scenes.
  - **Sound and exit:** a sub-bass thump on landing; it holds or fades out over 4–6 f.
- **Graphics:**
  - **Maps:** mottled blue water, beige land with white coastline rings, red target fill or a colour cross-fade fill, pins and waving flag icons, sprite armies marching, an 18 f zoom into a region.
  - **Charts:** red-up and blue-down zig-zag arrows drawing on in 10–12 f.
  - **Money:** stacks dropping in 8 f.
  - **Timelines:** head icons on a dark-teal plate, popping in over 7 f with overshoot.
  - **Placement:** over the **dimmed location backdrop**.
- **Archive:** portraits in a small centred box on black; engravings full-frame with a thick black vignette. Sepia or black-and-white, grain, scratches and flicker, always a slow push. Occasionally **cartoon eyes and mouth are composited on the photo** to make it talk. Cut hard from archive to cartoon.
- **Backgrounds:** painted, softer and more detailed than the characters, with **heavy motivated lighting** (candle glow, moonlight, light beams, spotlights). Vehicles are more detailed than the characters.
- **Sound:** −16 to −17.5 LUFS, near mono, one narrator. The music bed sits about 18 dB under the VO and never goes silent, except a drop-out just before a reveal. Each SFX lands on the visual's frame:
  - **Sub-bass thump:** stamp, kick or punch.
  - **Gunshot:** boom plus crack.
  - **Engulfed in fire:** a fire whoomp.
  - **Vehicle crash-in:** rumble plus whoosh.
  - **Deadpan gags:** no SFX at all.

## User production rules (from review feedback — always apply)

1. **Voiceover sync:** time every beat to WORD starts, never to estimated sentence midpoints.
   - Run `python3 -I .claude/skills/2d-animation/scripts/align_words.py <vo> <lines.txt> <out.json>`.
   - It pins sentences to real pauses, measured against the local noise floor (VO files can carry a quiet bed). The fit is tempo-free (script syllables vs detected syllable peaks), and internal "." pauses count. Words are mapped by syllable clock.
   - Check two or three landmarks by hand: chapter headings, and the longest pauses.
   - Numbers must be read with punctuation stripped ("1789." is 6 syllables).
2. **Characters face each other** in every dialogue or two-shot. Know each pose's facing and `flip` the listener toward the speaker.
3. **Expressions and poses change with the script:** swap the pose on the motivating word (`Swap t={word}`). The listener reacts about 4 frames later. Never hold one pose through a story turn.
4. **Stick-figure limbs for every character** (the user's sheets).
   - Rig each pose with `python3 -I .claude/skills/2d-animation/scripts/autorig_sticks.py public tg2/Poses <rig.json> [chars]`.
   - It splits the drawing into body + free arm/leg layers with joint pivots. Limbs touching the body twice (prop in hand, hand on hip) stay fixed.
   - `Rig` (src/Thanksgiving3/Kit.tsx) rotates limbs only about their joints, so **nothing detaches**.
5. **Walk = reference walk:**
   - Legs swing ±17° about the hip on a 32-frame cycle (16-frame step).
   - The body dips L·(1−cos θ) so the planted foot stays on the ground, and travel speed equals stride per 16 frames (no foot sliding).
   - Arms swing opposite, with a 2° lean.
   - Walk only where the script moves someone (arrivals, exits, travel); otherwise stand.
6. **Arms move a little where needed:** a small lift on stressed words (`gesture` 8–12°) while a character is the subject. Otherwise keep only the breathing idle.
7. **Sound:**
   - SFX are quiet: 0.10–0.25 linear, with the stamp thump at 0.3 at most.
   - **No synthesized music bed:** it sounded like a game. Add music only if the user supplies a track.

8. **Characters always use their own pose sprites** at normal (small) scale. Never use the `Reusable_Bodies` costume templates or oversized head-swap bodies. If a needed character or pose is missing, use the nearest existing pose or an archive photo.
9. **Text never covers a face.** Speech bubbles sit above the speaker's head (bubble bottom at least 80 px above the hair), with the tail pointing to the mouth. Captions stay in the bottom or top bands.
10. **No blank shots.** Every graphic or plate shot shows its main element by frame 2. Only extra items may pop in on later words.
11. **Archive, not drawn scrolls.** Letters, proclamations, amendments, newspapers and portraits use real public-domain scans via the `Arch` component (Kit.tsx: sepia/grain/scratches/flicker/vignette, slow push).
   - Find them with `python3 -I .claude/skills/2d-animation/scripts/arch_search.py "query"`.
   - Download with `python3 -I .claude/skills/2d-animation/scripts/fetch_archive.py public/tg2/archive name="File:Title.jpg" ...`.
   - The downloader takes originals and resizes them locally, because thumbnails redirect to the blocked `thumb.wikimedia.org`. It throttles to avoid HTTP 429; it is slow (about 30 s per file).
   - Sources and licences are written to `public/tg2/archive/CREDITS.txt`.
   - Drawn scrolls only when no scan exists.
12. **One composition per VO file.** Use `Episode` (src/Thanksgiving3/Episode.tsx): `ep/<k>.json` holds the env, stresses, lines and words. Write shots with `ln(i)` and `wd(i, "word")`, so every cut lands on a word. A shot ends where the next begins.
13. **SFX and GFX are built in. Do not add them twice.** `Cap` pops at 0.06, `Card` whooshes at 0.12, and `Stamp` thumps (`sub_thump` at at+5, 0.3). `Spr`/`Rig` with `enter` draw speed-line wedges. Add per-shot `sfx` only for story beats (cheer, ding, boing, whoosh on flights). Use quiet levels of ≤0.15.
14. **No repeated look.** Rotate Quill's studio with `<B.Studio v={k%4} />`, which changes the wall, curtain, prop and portrait. Never put a character in a shot without a script reason (no random turkeys). Use every expression the sheet/zip provides at least once, on the line its scene guide names.
15. **Ending:** at "Happy Thanksgiving", show Quill's happy pose (`closing_hoo`) on `HappyThanksgiving` (Bg2: sunset, bunting, pumpkins, falling leaves) with a cheer. Keep that background for the sign-off only.
16. **Final delivery:** `ThanksgivingFinal` (src/Thanksgiving3/Final.tsx) chains every part with `Series`. For 4K, render each part with `--scale=2 --crf=18`, `ffmpeg concat -c copy`, then loudnorm I=-16 (see out/final/render.sh pattern). Run it detached (`nohup setsid`), because 4K takes hours.
17. **Verify every VO before building on it. Never trust syllable estimates.** First transcribe the start of each file (`pocketsphinx`; `pip install pocketsphinx` bundles an English model) and confirm which chapters it really holds. A file named for one chapter can start at another: "ch7_9" was actually ch8–10, and that shifted whole chapters. Time lines with `scripts/force_align.py ep.json vo.mp3 out.json`, which does real forced alignment. Where the read differs from the script, use `RANGE=` sub-ranges plus `scripts/asr_anchor.py` anchors, combined by `scripts/build_ep.py`. Narrators skip chapter numbers and "Ending."; the aligner drops them (`SKIP_LINES` for other unspoken lines). Old hand-timed comps get a `warp.json` time map instead of a rewrite.
18. **Review script vs picture before rendering.** Render one still per shot at its middle and contact-sheet each still with the line being spoken at that moment. Fix any shot whose picture doesn't fit its line. A turkey (or any recurring prop) appears only when the line is about it: audit with a regex over the shot code against the line text.
19. **No cut-off art.** Some pack sprites are cropped flat at an edge (the treehouse tree was cut straight across the top). Audit with a longest-opaque-run check on each sprite's bbox edges (>70 px = cut). Complete the art in the sprite's own style (ink-outlined canopy, same sampled colours), save over the PNG, and update `sprites.json` bbox (and the shot's `h` so the scale stays right). Never let a sprite's cut edge show inside the frame.
20. **Captions go where the space is.** If the subject fills the lower half (bathtub, crate, desk), use `pos="top"`. A caption may never sit on the character or prop.
21. **Animals walk too.** A "walks" pose must move its legs, never slide. Split quadruped walk sprites into body + 4 leg layers (pivot at the belly, see `rig.json` `rebecca/walks_on_leash`), alternate sides L/R/L/R for a trot, and animate with `Rig walk={1}` (travel = stride, so feet don't slide). Face the direction of travel.
22. **SFX are automatic on visual events.** `Kit.tsx` `AutoSfx` plays: `whoosh` on `enter` (Spr/Rig), `thud` on `drop` landing, `pop` on `Tag`/`PopIn`, `paper` on `Note`, `boing` on `QMarks`, unless the shot already lists an sfx within ±5 frames (no doubles; the shot's `sfx` is passed via `ShotCtx`). Only add per-shot `sfx` for story beats with no visual component.
23. **Upload-safe delivery encode.** The 4K master is `yuvj420p` (full range) and plain x264 at 4K picks level 6.0; many players can't decode that and show leftover blocks from the previous scene (a green lawn patch over the next shot). Final encode: `-vf scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p -profile:v high -level:v 5.1 -x264-params keyint=60:min-keyint=1:scenecut=40:ref=4` plus bt709 tags, 2-pass, ~3100k for a 16.5-min film under 400 MiB. **The send limit is below 460 MiB (a 460 MiB file was refused; 384 MiB went through): always aim for <=370 MiB.** Size the video bitrate as `370*8388.6/duration_s - 200` kbps (11.5 min -> 4000k), 2-pass from the crf master (`out/whfull/shrink.sh`), then decode-check and crop-check a rain/detail shot. Check with ffprobe (`level=51`, `pix_fmt=yuv420p`). When only a few shots change, delete just their 600-frame chunks (plus `audio.wav` if sound changed) and rerun `run.sh`.
24. **Coverage check first, and say it up front.** Before building anything, list every chapter heading in the script and map each one to the VO file (and timestamp) that holds it, using ASR on each file's opening and at each heading. Tell the user in your first reply, plainly and at the top, which chapters have **no** voiceover yet ("Chapter 7, Harding, is missing: please send it"), and do it again before every final render. Never deliver a "complete" video with a chapter silently missing. To add a late chapter: align it into its own `ep/<k>.json` (`force_align.py`; build `env` and `stress` like `ep/h.json`), write a `Ch<n>.tsx` Episode, insert it in `Final.tsx`, then splice instead of re-rendering everything: re-render only from the 600-frame chunk where it is inserted through the end of the new chapter, reuse the old chunks after it, and re-render the audio.

25. **Flat single-sheet packs (VP project, `src/VP/`).** Sheets are one PNG per character on a smudgy low-alpha backdrop, layout: 0 front, 1 three-quarter (faces right), 2 side, 3 blank head, 4 torso, 5..11 script poses, six expression heads (neutral/talk/angry/shocked/sad/happy), mouth bits, limbs, props.
   - `sheet_detect.py <sheet> <scratch>/vpcut/<NN_Name>` numbers every part (`_boxes.png`); read the boxes before naming parts.
   - `sheet_export.py <scratch> public/tg2/vp` cuts all parts (alpha ≥45 kept only inside each part, 3× Lanczos + crisp edge) to `vp/<character>/<n>.png` and writes `vp_sprites.json`. Heads drawn touching come out as one strip: `sheet_split_heads.py ... NN_Name:<idx>` gives `head0..5`.
   - Talking/expression swaps: `head_fit.py vp_heads.json <char>:<body>:<heads>` (ink template match) then `head_less.py <char>:<body>:<neutral>` (body without its own head, so tufts/hair never double). `VKit.Quill` lip-syncs this way.
   - Walks: `RIG_SCALE=3 autorig_sticks.py public tg2/vpsel src/VP/vprig.json` on copies named `vp_<char>/<n>.png`; use `<Rig c="vp_<char>" pose="1" walk>`. Match a walk's travel to where the next pose stands (no jumps).
   - Studio for non-Thanksgiving films: `<B.Studio art="whitehouse" />` (no turkey portrait). 1920s Avenue has cars: never use it before 1900.

26. **VO envelope is 0..9.** `mouthAt()` treats a 3-5 f block averaging ≥3 as voiced, so `ep/<k>.json` `env` must be integers 0..9 (`scripts/ep_env.py` writes it). A 0..1 envelope silently keeps every talking mouth/beak shut: after building an ep, check `sum(env>=3)/len ≈ 0.7`.
27. **Editable project export.** Every finished part also gets an After Effects package (`scripts/ae_export`): a `.jsx` that rebuilds the comp with native layers (backgrounds, each character pose, rig limbs with walk expressions, captions/labels as text, camera nulls, VO and each SFX). Keep it saved; hand it over only when the user asks.

28. **Quill is the same mascot in every video.** Always the original Thanksgiving Quill: `Kit.Quill` with the poses in `public/tg2/Poses/quill` (speaking_facing_right, nervous_side_glance, deadpan_wings_folded, startled_recoil, scoreboard_*, pardon_plea, closing_hoo, blink). Never use an owl drawn on a new project's character sheet (the VP pack's green-vest "Quill" was rejected), even if the pack names it Quill. Peeks: `nervous_side_glance` cropped bottom-left (it already has sweat drops; don't add more).

29. **Head swaps must never show a double outline.** A swapped expression head is never pixel-identical to the head drawn on the body, and it bobs/tilts while acting, so erasing only the neutral head's silhouette leaves arcs of the old outline beside the ears, over the hair and at the jaw. Always build headless bodies with `scripts/head_less.py <vp_heads.json> <vp_sprites.json> <vprig.json> public <char>:0:<all six heads>`: it erases everything above the chin cut plus the dilated union of ALL the character's heads, for both the sprite body and the rigged body, and FAILs if any body ink is left in the head band. Never ship with a FAIL. Then contact-sheet every actor x every expression (+ blink) on a light background and look at it before rendering.
30. **Check the double outline at full size before rendering.** Render a 1080p still of each actor shot and crop the head at 2x: any arc of outline outside the head (beside the ears, over the hair, at the jaw) means the headless body is stale. Re-run `head_less.py` after ANY head re-fit or new expression head.
31. **Eyes must stay right.** Generated blinks (`make_blinks.py`) skip glasses automatically (a lens ring around the eye); never hand-add blinks to glasses-wearers. Some sheet expression heads are mis-drawn (Theodore Roosevelt happy head 19 and pose 13 have a squinted, wrong eye): check the actor contact sheet and remap a bad head in `VKit.HEAD` instead of using it. A character whose head fit is poor (fit score < 0.4, e.g. Washington) is never an `Act`; use his pose sprites.
32. **Full film = one continuous voiceover.** Parts are timed against slices of the master VO; the full film places every part at its offset in the master file and plays the master once (Episode `noAudio`), so there are no gaps or double pauses at part joins.

33. **ALWAYS: every body part stays attached in every frame (the user's #1 rule; a floating head went out across a whole film).** Before ANY render that has swapped heads or rigged limbs, run all three and never render with a FAIL:
   - `head_attach.py <vp_heads.json> public <char>:0:<neutral,...>` places every expression head with its CHIN on the neutral head's chin (+3 % into the collar), then checks the neck columns from chin to collar have no transparent row. Heads used to be scaled and aligned by their top, so an open-mouth head ended above the collar.
   - `head_less.py ... <char>:0:<all heads>` erases the old head only inside the heads' columns and only down to the neutral chin (the collar is never cut), drops detached fragments (old hair ribbons, outline slivers) and keeps every limb pivot's pixels.
   - `check_vp_rig.py src/VP/vprig.json public` checks every limb pivot is on the body ink (both the body and the headless body), so limbs rotating about it can never detach.
   Order: head_fit, then head_attach --nocheck, then head_less, then head_attach (check), then check_vp_rig. Then look at the all-actors x all-expressions contact sheet AND a 1080p crop of the neck of a few rendered frames. In code: the head never translates on its own (no separate head bob); it only tilts about the chin. Walkers use a rigged `Act`/`Rig` (legs move), never a sliding sprite.

34. **FACE SWAP, NEVER HEAD SWAP (supersedes the head-swap parts of rules 25, 29, 30, 33).** Pasting a separately drawn expression head on a body always looked stuck-on for some characters (different outline, hair and jaw than the body's own head), even when the chin overlapped the collar. Now every expression is BAKED into the character's own sheet drawing with `scripts/face_swap.py <vp_heads.json> <vprig.json> public src/VP/faces.json <char>:0:<neutral,talk,angry,shock,sad,happy>`:
   - the head outline, hair, ears, glasses, beard and neck stay pixel-identical to the PNG (the script FAILs if anything outside the head interior changes);
   - only the facial FEATURES (brows, eyes, nose, mouth, cheek lines) are erased and replaced with the expression head's features, fitted by features to the body's own face;
   - it writes full-body sprites and rig bodies per expression (+ blink); `VKit.Act` swaps the WHOLE body image per frame. No head layer exists at render time, so nothing can float, double or separate.
   After running it, contact-sheet every actor in every expression against the original PNG and look at it before rendering.
35. **Never compromise the animation or the expressions to fix a technical problem.** Expression changes on the motivating words, talking mouths, blinks, breathing, gestures, walks, reactions (sweat, tears, vein, sulk) and pose swaps all stay exactly as directed. A fix changes how a part is built, never what the scene performs.
36. **No white lines or specks around faces. WATCH THE FINISHED VIDEO AT FULL SIZE BEFORE SENDING.** A film went out with white specks and lines just inside every face outline (Tyler, Jefferson, Harrison). I had only checked a downscaled contact sheet, which hides them. Causes and the rules now in `face_swap.py`:
   - The sheet drawings have a **pale anti-alias fringe just inside every outline**. Pasting "non-skin" pixels copied that fringe and paper-white specks onto the face, and nearest-pixel erasing smeared it. Rule: **paste ink only.** Copy dark pixels (sum < 300; components smaller than 0.025 % of the head area are dropped). Copy closed shapes inside them (teeth, eye whites) and coloured features (blush) only inside the SAFE area. Blend the edges by darkness. **A face pixel is never made lighter by a paste.**
   - **SAFE area** = face skin eroded by 3 % of head height. Near the outline, only the old feature's dark line (+2 px) may be erased, and only dark ink may be pasted; the drawn outline and its fringe are never touched.
   - Erase old features with **inpaint plus a slight blur** (not nearest-pixel copies, which leave blotches), then remove any leftover small dark dots (old mouth ends) inside SAFE.
   - **No ghosts of the old features.** The sheets draw every feature with a pale halo a few px wide. After erasing, that halo stayed as faint light outlines of the old brows, eyes and nose, which read as blotchy skin once the face is scaled up in the video (Andrew Johnson, Fillmore). The halo is only 2–4 levels lighter, too faint to threshold. So the whole area around the old features (old features dilated by 4 % of head height, inside SAFE) is refilled from the clean skin *around* it (inpaint, then blur), with a feathered edge. **Audit:** view each face at 5x contrast (`(px - mean skin) * 5`). No outline of an old feature may be visible.
   - **WHITE-SPECK check** (exit 1): outside SAFE, a pixel may only get darker, except where an old feature line was erased. `face_swap.py` must print `BAD 0`.
   - **Before sending ANY video:** extract frames from the FINAL encoded file at every actor shot and crop each face at 2x at full resolution, then look for specks, lines, leftover dots, ghost outlines or blotches of the old features, double outlines and gaps at the neck. Run `scripts/final_face_audit.py <final.mp4> <dir> 6`: it finds faces by skin colour and grids the native-4K crops. A full-frame thumbnail is not a check.

37. **Match the 13 reference clips (production-spec.md). The pilot `src/VP/Pilot.tsx` is the worked example.** The user rejected a film built from ~3 generic sets with everyone standing centred. Every scene now follows the spec:
   - **One painted plate per real place, built from photos of that place** (find public-domain references first, e.g. Wikimedia Commons / LoC; note licences). 4-7 depth layers, mood by grade and light (cool blue night, a single warm lamp pool, dusk with the BG dimmed for graphics). Background line work is thinner and warmer than character ink. Put plates in a `PilotBg.tsx`-style file: one component per place, plus **foreground occluders** (desk, table, blanket, card table with silhouettes, chair) drawn AFTER the characters.
   - **Never reuse one room for different places.** Reuse a set only for the same place (callbacks at the exact earlier framing) or a mood change of the same place.
   - **Vary shot sizes and staging:** establishing wides, medium two-shots facing each other, close-ups, inserts (telegram, portrait, map), characters doing physical things (shove + fling, sit up in bed, oath). Not a row of centred standing figures.
   - **Quill is in the scene** (witness, presenter beside the subject, on the rug, behind the desk, holding the scoreboard), full figure, never a giant cropped corner head.
   - **Fewer labels.** Use bottom captions (date/place/name), name cards on the dimmed establishing plate (no face under the text), stamps and full-scene gags instead of sticky-note tags.
   - **Timing:** 1-frame swaps on the motivating word, listener +4 f; talk = fixed mouth loop; one continuous camera move per shot plus fast make-room moves; stamp 3x -> 1x in 5-6 f at a fixed tilt in the empty half; icons pop 0 -> 1 over 11 f on an S-curve and exit by falling.
   - **Bodies:** lying / sitting / in-bed poses use the WHOLE sheet drawing (rotated, or behind a foreground occluder with a clip hidden under a sheet fold), never a head on its own.
   - **Check:** stills at every beat, then the final file at 1 fps plus `final_face_audit.py` (the skin-colour face finder misses faces under heavy lamp grades: check those by eye).
38. **Studying a new reference clip:** use `scripts/ref_analysis/` (`prep.py` decodes every frame + metrics + sheets + waveform onsets, `vo.py` offline ASR words, `validate.py` checks a clip folder, `manifest.py`, `AGENT_BRIEF.md` for one analyst per clip). Subagents cannot write `.md` reports (a hook blocks it): they return the report between `===BEGIN analysis.md===` / `===END analysis.md===` and the lead saves it with `save_handback.py`.
39. **Stamps never pass over a face, not even for one frame.** The full film went to render with every `Stamp` flying in from frame centre at 3x, so for 3-5 frames it swept across the speaker's face (Andrew Johnson's "IMPEACHED"). `Stamp` (Thanksgiving3/Kit.tsx) now defaults to `contain`: it slams in place from 2.2x and is clipped to its own corner of the frame (its final box, extended to the frame edges away from centre). Put `x,y` in the empty half, away from faces. Check the slam frames (at, at+2, at+4), not only the landed stamp: contact sheets at 1 fps miss them. The post-stamp dim over the whole frame is reference style and stays.
40. **New flat-sheet packs (White House Disasters, `src/WHD/`): the pipeline in four commands.** Generated sheets print a grey caption under every drawing ("Front (neutral)") that is almost as dark as the line work, so `sheet_detect.py` merged it into the parts.
   - `sheet_strip_labels.py <sheet> <clean.png> --check vis.png` removes caption text by SHAPE (rows of >=3 letter-sized pieces, plus every small piece inside a caption row's height band); then `sheet_detect.py <clean.png> <scratch>/cut/<NN_Name>` and read `_boxes.png`.
   - `sheet_export_one.py <clean.png> <parts.json> <key> public` cuts one sheet and MERGES into vp_sprites.json (`sheet_export.py` rewrites the whole file). Prefix a new film's keys (`wh_andrew_jackson`) so they never collide with an older film's character of the same name.
   - `bash scripts/vp_char.sh <key> <neutral,talk,angry,shock,sad,happy>` = head_fit + autorig pose 0 (merged into vprig.json) + face_swap; then add the key to `VKit.HEAD`. Check the contact sheet of every expression AND the 5x-contrast crop: glasses+moustache faces (TR) can come out blank, darker skin can keep ghosts (Paul Jennings), a beard can catch a mouth blot (Lincoln shocked). Remap or drop a bad face (no `Act` for that character: use its sheet action poses, which carry their own expressions).
   - Plate grades (night/dusk/warm): use plain tinted overlay rects. `mix-blend-mode` on SVG children did NOT apply in renders, so a "night" scene stayed daytime. Check one graded still against the raw plate.
   - Disk: every `bundle()` leaves ~0.8 GB in /tmp. `_stills.mjs` now deletes its bundle when done; brief agents to delete theirs. Check `df -h /` before a 4K render (it needs ~3 GB free for a 5-minute piece).
   - `force_align.py`: words missing from the dictionary at the END of a file (British "traumatised") are now timed from the previous word instead of crashing.

41. **Round-2 feedback on the White House film (always apply):**
   - **Feet on the ground.** Feet on a walkable surface of the plate (floor, lawn, street, step tread) at the right depth scale; never on a wall, ledge, plinth or in the air (Jackson stood on the Capitol's side wall). Look at the feet in every still.
   - **Seated = at the room's own table.** A sheet pose with its own little table/chair (redcoat 5) in front of a painted table looks like stuck-on furniture. Seat characters behind the plate's own table edge / chair backs: draw them, then redraw that part of the plate in front with `WKit.PlateFG` (plate clipped to a polygon). Reference: desk/table-edge and chair-back occluders (production-spec §4).
   - **Everyone walks properly**, silhouettes and animals included: rigged legs (`Act walk`, or `Rig c="vp_<key>" pose=<side/action pose> walk`), facing the direction of travel. Never translate a static drawing across the frame (only carried, flung or blown).
   - **Quill's beak (round 3: vector, HD).** Raster beak pastes (enlarged or swapped open-beak crops) showed cut edges and specks at 4K and were rejected. `scripts/quill_hd.py` rebuilds every Quill pose at 2048 px (`crisp_up.py`, originals in `Poses/quill_512`), writes `<pose>__nobeak.png` (beak erased to the face cream, lens rings and glasses bridge protected) and `quill_beak.json` (beak top centre, half width, length, tilt, stroke, colours per pose). `Kit.Quill` draws `Kit.QuillBeak` over it in the pose's 512-unit space: closed = the pose's own shape, open 0.55..1 by VO level = lower jaw drops, dark-red mouth + tongue + jaw band under the upper mandible. Check `QuillBeakTest` (every pose x closed/half/open) at 4K before rendering.
   - **Rain.** `WKit.Rain` (inside `Storm`): 3 depth layers of falling slanted streaks + ground splash rings + wet grade, drawn after the characters. A handful of faint lines does not read as rain.
   - **NO inserted pauses after chapter headings (round 3).** A 2 s silent gap after "Disaster number N" (`scripts/vo_gap.py`) was tried and rejected as not subtle: keep the narrator's own timing. Revert with the `ep/<k>_nogap.json` + original VO.
   - **Characters and Quill at full 4K quality (round 3).** Sheet cut-outs are ~3x Lanczos and Quill's poses were 512 px, so at 4K the outlines looked soft. `scripts/hd_chars.sh wh_` writes 2x `crisp_up.py` copies of every character/rig PNG to `public/tg2/hd/` + `hd_manifest.json`; `Kit.SImg` swaps to the HD copy automatically (same drawing box). Re-run it after any new cut, head swap or rig layer. `crisp_up.py` = premultiplied Lanczos, fills keep their exact colour (sampled >=2.6 px inside the line, past the source's light AA ring), ink re-sharpened by a steep smoothstep, alpha edge hardened unless the art has soft alpha (smoke/glow).

42. **Loose marks never land on a neighbour's face.** Sheet poses often carry free-floating "excitement" ticks, sweat or motion lines beside the head (redcoat 5/6 have three). In a crowd/table row the near character's ticks fall on the far character's face and read as extra eyebrows (shipped in the 8-diner ending of the White House film, caught by `final_face_audit.py`). Any pose used in an overlapping row: strip every connected ink component except the body (`scipy.ndimage.label` on alpha>20, keep the largest, originals saved as `<pose>__withlines.png`). Derived "closed-mouth" frames (e.g. `5_seated_chew`) must not show a lighter repaint patch round the mouth: refill it by normalized-convolution of the surrounding skin (exclude hair: b>140) and check a 4x crop before rendering.

43. **Round-4 feedback (White House film): seats, close-ups, sound. Always apply.**
   - **Seated in the plate's OWN chairs, never on the table.** A torso-only seated sprite whose waist cut sits inside the
     tablecloth reads as "standing on the table". Measure the plate's chairs (gridded 3x crop) and put the hips on the
     chair cushion just outside the table edge, height = ~1.7 x that chair's back height, lap behind the redrawn cloth
     (`WH4Parts.dinerRow(ys)`: seat ys 627/653/682/716/762 on the dining plate). Look at every seated character's waist.
   - **Camera = close-ups on every expression and action (`WKit.CamK`).** Keyframed camera: `keys` [{at, z, x, y, f}]
     centred on a frame point, ease-out pushes of 4-10 f landing on the motivating WORD, `shake` on impacts, clamped to
     the picture; text (Cap/Card/Stamp) stays outside. In every story shot: push in on the face (z 1.6-2.1) when the
     expression swaps, punch in + shake on the impact, pull back to reveal; Quill punch-ins on punchlines. 2-4 moves per
     shot, held between. Worked example: WH1 line 31 (face+horse close-up, slam on the fall, riderless horse bolts:
     `wh_gleig/horse` = pose 8 with the rider removed).
   - **Sound world in every scene.** Shot `sfx` one-shots now ring out past the cut; shot `amb` beds (`amb_<name>.wav`)
     merge across consecutive shots into one loop. Library in `public/tg2/sfx`: recorded beds/one-shots from Commons
     (`scripts/sfx_fetch.py search|fetch`, then `scripts/prep_sfx.py`; credits in `sfx/raw/CREDITS.txt`; Commons
     rate-limits hard: one file per call, 20 s apart) + procedural ones (`scripts/synth_sfx.py`: cracks, impacts, crash,
     boom, tornado, gust, sizzle, crumble, engine, siren, clang, piano crash, applause, stampede, fire/night/rain/crowd
     beds, and fallbacks for every recorded name so a render never 404s). Levels: beds 0.08-0.22, big hits 0.4-0.6.
   - **Check every close-up against everything in the shot, not just the face it targets.** A punch-in on an impact
     can crop a DIFFERENT character's face at the frame edge (torch soldier at the burning house, the commissioner during
     the debris punch) or leave a silhouette's head as a blob on the bottom edge. Rule: at every key, each visible
     character's face is fully in or fully out; a speech bubble the close-up would cut is hidden (`Steps` swap to `<></>`)
     before the reaction close-up. Catch it with a 1 fps contact sheet of the finished film, not only per-key stills.
   - **Whole-film audio runs out of disk with hundreds of sfx** (Remotion writes a full-length temp wav per asset):
     `out/whfull/render.mjs` renders audio in 3000-frame slices (sample-exact at 30 fps/48 kHz) and concats them.

44. **Andrew Jackson pack (`src/AJ/`, keys `aj_*`): sheets with cream caption PLAQUES and big expression heads.**
   - `sheet_strip_labels.py` only removes bare grey captions. Cream plaques with dark text (and plaques touching a
     drawing) need `scripts/sheet_clean_plaques.py <orig> <stripped> <clean> <vis>` after it. Look at the vis and at a
     light/dark montage of every part (`scripts/part_montage.py <key> <out>`): no plaque or glyph may stay on a part.
   - `scripts/sheet_export_parts.py <clean> <parts.json> <spec.json> <key> public`: like sheet_export_one (same cut,
     merges into vp_sprites.json) but with an explicit part order, no neighbour pulled in where boxes overlap, and
     splits of one detected part into several items (number cards).
   - Expression heads drawn ~2x the body's head: `head_fit.py` falls back to a 0.30-0.70 scale search.
   - Expression heads turned three-quarter on a front body lose the far eye in face_swap: build mouth-only hybrids
     `scripts/head_mouth_hybrid.py <key> <neutral> <X,...> <check.png>` (= `<X>m` heads: neutral eyes/brows + head
     X's mouth) and map them in `VKit.HEAD`. A character whose NEUTRAL head is three-quarter gets no Act (sheet poses
     only: the 1781 British officer).
   - face_swap can paint skin blots on hair beside the forehead: `scripts/face_offface_fix.py <key>` restores any
     changed pixels outside the face from the original. Check with `scripts/face_contact.py <key> <heads> <out>`.
   - Extra rigs: `scripts/rig_poses.sh <key> <n,...>`. Only rig poses with two separate legs (a one-leg or
     merged-feet profile must never walk).
   - Story continuity in the drawings: young Jackson's sheet draws his sword scar in every pose. Shots before the
     wound use scar-free copies (`__noscar`). Check every sheet for marks that belong to a later moment.
   - No script came with this VO: transcribe with pocketsphinx (offline; Hugging Face model downloads are refused in
     this environment), rebuild the sentences from the history, and confirm with `force_align.py` (each line's start
     must match the recogniser). Period SFX added to `synth_sfx.py`: pistol, click, swish, slash, whack, drums,
     amb_birds.
   - Shot `sfx` names must exist as `public/tg2/sfx/<name>.wav` and `amb` beds as `amb_<name>.wav`. A missing name is a
     404 that stops the render: grep every name in a new episode against the folder before previewing.
   - An X-ray / cutaway graphic must say what it shows: a striped disc read as a globe. Keep the background detail faint
     and the subject bright, give it a pulsing ring, and put a label tag on the side AWAY from the face.
   - Never put a `grade` inside a moving group (`Scroll`, pans): the tint covers only 1920x1080 of plate space and
     leaves a hard seam as the plate scrolls. Draw the plate ungraded in the group and the tint rect outside it.
   - Hits on a wide shot need r >= 110 to read. A red stamp on a dusk plate is faint, so use the dark (white-ink) variant.

45. **Grid packs on WHITE (the Jackson "video style 8K" pack, keys `aj2_*`): 4x4 cells, captions under each cell.**
   - `scripts/sheet_grid_cut.py <sheet> <key> public [scale]` cuts the 16 cells. White goes by flood fill from the
     cell border (enclosed whites stay), the fringe gets alpha. Numbering: 0 = three-quarter right, the Act body;
     1 = front; 2 = profile; 3 = walk drawing; 4 = sit; 5 = point; 6 = story action; 7 = lying; heads 8 neutral,
     9 speak, 10 pleased, 11 angry, 12 shocked, 13 worried, 14 strained, 15 blink.
     It writes `_offsets.json` (each crop's origin in its cell). A sheet drawn smaller (the General) is cut at 1x,
     then `crisp_up.py` 2x, never plain Lanczos.
   - **Full-head expressions, not face_swap, when the pack's heads are one drawing on a shared grid.** face_swap
     lost the far eye of three-quarter faces and left a hair-coloured blot. `scripts/aj2_char.sh <key>` runs
     head_fit, the pose-0 rig, then `aj2_heads.py`. That script places the neutral head by outline correlation and
     every head at its grid offset. It peels the heads' pale sticker rim, then erases the body's own head per
     expression:
     - under the head;
     - a band above that head's jaw line;
     - old hair below/behind it (pack hair colours);
     - old skin just right of the new face;
     - thin outline leftovers.
     It keeps the neck, collar and shoulders below the jaw. The neutral is the pack head too, so the outline never
     jumps between expressions.
   - Check every expression on light AND dark backgrounds at full size. A long chin over a shoulder (the 1781
     officer) can keep a stray line: map that head away in `VKit.HEAD`.
   - The pack's own owl sheet is not Quill: always `Kit.Quill`.
   - **Neck holes (found after a whole recast was built on them).** The erase opened the collar/cravat under every
     new jaw, so the background showed through the neck in every expression shot. Three causes, all fixed in
     `aj2_heads.py`:
     - a cream collar counted as "old skin" by RGB distance (skin must also be warm: r-g > half the skin's r-g);
     - a brown coat counted as "old hair" (hair is only erased above the chin's lowest row);
     - enclosed holes left anyway are composited over the original body (`fill_holes`).
     Check a neck crop of EVERY character x EVERY expression on a saturated blue background (not the scene
     background, which hides holes of a similar colour) before anyone builds shots on them.
   - **The pack draws a pale sticker rim around every drawing.** On dark scenes it showed as a white halo, and the
     HD upscale turned it into a crisp light line with hair-coloured flecks. Run `scripts/peel_rim.py 3 <pngs>`
     on every cut PNG (4 for a sheet cut at 1x and upscaled) BEFORE `hd_chars.sh`.
   - **`crisp_up.py` used to repaint dark fills as ink:** a navy coat (38,40,53) went black in every 4K frame. It
     now drops "ink" regions much thicker than the outline. Compare an HD copy with the base PNG side by side on
     every new pack.
   - A hand-on-hip arm loop on a white sheet stays white (the flood fill can't reach it): find enclosed near-white
     regions bounded by ink and the body and make them transparent (officer pose 6).
   - The General's sheet is drawn at half size: its art is soft when magnified. Keep his close-ups at about 1.5x
     zoom, not 1.8x.
   - **Bundle with `symlinkPublicDir: true`** (`_stills.mjs`, every `render.mjs`). A copied `public/` is now 2 GB
     per bundle, and a 4K render crashed with "Page crashed!" on a full disk.

## Attachment rule: nothing floats (every character, body part and prop)

Every body part must stay visibly connected to its parent in **every frame**: at rest, at the extremes of every motion, and in every in-between.
- **Arms:** start at a shoulder joint placed **inside** the torso silhouette (at least 4 units in from the edge) and are drawn **behind** the torso. An arm crossing in front of the body uses `front: true` and still starts from that joint.
- **Hands:** **glued to the arm's end, especially while talking or gesturing.**
  - Each hand declares its wrist anchor (the pixel on the ink where the fingers converge), its finger direction and its exact PNG size: `{ file, size, anchor, dir }`.
  - The puppet pins the anchor to the forearm's end and continues the forearm's curve tangent. Never place a hand by bounding box or a guessed offset.
  - Never show a hand whose arm is hidden.
- **Legs:** start at hip joints inside the torso, above the hem, and end exactly on the ground line. Feet attach to the ankle end.
- **Head:** overlaps the collar (the chin below the torso top), with no gap and no neck unless the sheet draws one. Tilt rotates around the chin pivot.
- **Props:** parented to the hand that holds them; never placed independently. Wings, tails, hats and glasses are anchored to their parent.
- **Joints:** rotate; parts never translate apart. Squash and bob apply to the whole parent group.

**Enforce it:**
1. Run `python3 -I .claude/skills/2d-animation/scripts/check_rig.py <RIG>` (sheet rigs) or `check_layer_rig.py` (layered packs, Mode D) after any rig or pose change, and fix every FAIL.
2. Check the extreme angles of any custom motion.
3. Render full-resolution stills and zoom into the shoulders, hips, wrists and neck before the full render.

## Live preview before rendering (always)

1. Run `npx remotion studio src/index.ts --port 3000` in the background and call `report_preview_port` with port 3000 (name "studio").
2. Also render a **half-resolution preview** (`--scale=0.5 --crf=28`) and send it with `SendUserFile`, because the Studio may not open in the app.
3. Render 1080p **only after the user approves** the preview. Normalise the audio to −16 LUFS (`ffmpeg -c:v copy -af loudnorm=I=-16:TP=-1.5:LRA=9`).

## Mode D: episode from script + voiceover + layered character packs (the production pipeline)

Used for "Every President's Thanksgiving" (`src/Thanksgiving/`, composition `ThanksgivingCh1to3`). Repeat it for later chapters.

1. **Inputs.**
   - Read the script (`.docx`: unzip, read the text of `word/document.xml`).
   - Note the VO files and their durations.
   - Unzip the character pack into the scratchpad. Each character has `Cutouts/` (finished poses, heads, torso) and `Puppet_Layers/` (`Rig_*.png` plus `Positions_720px.csv`); props are in `Shared_Props/`.
   - Copy only the PNGs and the CSV into `public/<project>/<character>/`. Never commit PSDs or 8K sheets.
2. **VO → timings** (no ASR here).
   - Write one script line per sentence for each audio file, then run `python3 -I .claude/skills/2d-animation/scripts/align_script.py <audio> <lines.txt> <out.json>`.
   - It outputs sentence times (±0.5 s; tell the user) and `<out>.env.json`, a 100 Hz loudness envelope for mouth timing.
   - Trim chapter starts with ffmpeg `-ss` at the heading's pause.
3. **Rig metadata.**
   - Run `python3 -I .claude/skills/2d-animation/scripts/layer_rig_meta.py public/<project> src/<Project>/rigmeta.json`.
   - The CSV positions are only proposals. `LayerPuppet` re-lays the parts so the chin overlaps the collar, shoulders sit 12 px inside the torso edge and hips sit under the hem, with each limb a nested joint chain.
4. **Attachment check.**
   - Run `python3 -I .claude/skills/2d-animation/scripts/check_layer_rig.py public/<project> src/<Project>/rigmeta.json src/<Project>/LayerPuppet.tsx`. Every character must be OK for every `ARMS` preset.
   - Held props come from the finished pose cutouts.
5. **Shot list.**
   - One entry per script sentence in `SHOTS` (`{ a, b, el, sfx }`, global seconds).
   - Build every beat from the matching style-bible recipe: name card on chapter headings, captions, stamps on the "last" punchlines, maps and archives for history beats, Flappy-style Quill beats, and an FX plus SFX on every action.
   - **Characters:**
     - The shot's subject is a `LayerPuppet` with `speak`.
     - Finished pose cutouts are only for 1–3 s action beats.
     - `QuillPuppet` has its beak closed in story scenes and lip-syncs only on narration-to-camera shots.
6. **Backgrounds** (`src/Thanksgiving/Backgrounds.tsx`): painted SVG sets.
   - **Interiors:** Studio, Chamber, Study (`sepia`), EditorOffice, LincolnOffice, Prison.
   - **Exteriors:** FederalHall, Chapel, Hills, Village.
   - **Plate:** PlateBg.
   - **Extending them:** add sets in the bible's lighting-heavy painted style.
7. **Review.**
   - Render a quarter-scale draft and pull one mid-frame per shot into contact sheets.
   - Fix overlaps and overflowing text.
   - Zoom into the joints at full resolution.
   - Do the **live preview** (above) before the 1080p render.

### Pose-swap packs (sprites + head swaps + bodies + tags): current build `src/Thanksgiving3/`, composition `ThanksgivingFull` (cold open + ch 1–3)
- **Import:** `python3 -I .claude/skills/2d-animation/scripts/import_pose_pack.py <pack> public/tg2 src/<Project>`. It writes:
  - `sprites.json`: the drawing's bounding box per sprite, for feet registration.
  - Quill `__open` / `__closed` beak variants of his talking poses, for lip-sync swaps.
  - `boards.json`: the scoreboard's chalkboard rectangle.
  - A copy of the pack's `Scene_Guide.md`. **Follow its performance order per beat.**
- **Measure collars:** measure body collars and head chins into `collars.json` (see `Thanksgiving2/index.tsx` `HB`), so the chin sits just inside the collar.
- **Animate with `Kit.tsx`:**
  - **`Spr`** draws a pose swap with the feet registered, plus breathing and a **rise-and-settle on VO stresses** (`stress`). It also handles `enter`, `walk`, `drop` and `shake`.
  - **`Quill`** has a closed beak unless `talk`, and supports `blinkHold`.
  - **Text, camera and FX:** `Cap` (hard on/off), `Card` (70% darken), `Stamp` (bible §5), `Cam` (push plus `punch`), `QMarks`, `Cheer`, `Speed`, `Puff`, `Note` (typewriter text), `Tag`, `PopIn`.
- **Supporting cast:** use the old layered pack's cutouts (`OLD/...` keys) when the new pack lacks someone (the debtor, the delegates).

## Mode C: characters (sheets, rigs, likeness)

**C1. The user provides a character sheet** (preferred; sheets are canon and are never redrawn):
1. Save it to `public/characters/sheets/<name>.<ext>`.
2. Run `python3 -I .claude/skills/2d-animation/scripts/extract_parts.py detect <sheet> public/characters/<name> --min 400`, then read `_boxes.png`.
3. Write `parts.json` with standard names: `pose_*`, `head_neutral|head_speaking|head_reaction`, `torso_*`, `hand_relaxed|open|point|grip`, `prop_*`. Then run `extract_parts.py cut <sheet> public/characters/<name> parts.json`.
4. Review the parts as a montage on a coloured background.
5. Add a `RigDef` in `src/rig/characters.ts`:
   - Measure on a gridded `pose_front`, and measure the hand wrist anchors on a 5× gridded zoom.
   - Run `check_rig.py` until it reports OK.
   - Render `HandTest` and `RigTest` and compare with the sheet.
6. Animate with `<SheetPuppet>` (`src/rig/SheetPuppet.tsx`). Gerald Ford is rigged (`GERALD_FORD`). Nixon, Kissinger, the courtroom set and the original Quill sheet have `_boxes.png` ready.

**C2. No sheet: build the likeness from reference.**
- **References:** find public-domain portraits (official portraits, Wikimedia Commons). If the image host is blocked, propose the host via the environment tools or ask the user for photos.
- **Exaggerate:** pick 4–6 likeness keys and exaggerate them 20–40% on the house head template.
- **Draw and approve:** draw as layered SVG, render a turnaround still and get approval.
- **Be honest:** these are approximate. For exact matches ask for a sheet. Caricature public figures respectfully only.

## Mode A: analyze a new reference video

1. **Get the files.**
   - **Uploads:** copy them into a fresh scratchpad folder.
   - **Drive links:** `curl -sSL -o <dir>/video.mp4 "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"` (Drive hosts are allowed in the "2d animation" environment).
2. **Overview:** `bash .claude/skills/2d-animation/scripts/analyze_video.sh <video> <outdir> [step_s]` gives cuts, timestamped contact sheets, motion stats, loudness and a spectrogram. Use 4 fps sheets (`step_s` 0.25) for short clips. Read **every** sheet.
3. **Frame level:**
   - Run `scripts/frame_strip.sh <video> <start> <dur> <out.png> [crop]` on every distinct technique: talk, walk, entrance, gag, FX, stamp, map move, chart, transition.
   - It shows every frame plus per-frame change: 0 means a held frame, a spike means a swap or cut, constant means a pan or scroll, alternating high/low means animation on 2s.
4. **Sound per beat:** compare band energy (30–150 / 150–600 / 600–3000 / 3000+ Hz) 0.5 s before and 0.4 s after each visual beat, plus loudness (`ebur128`), stereo side/mid and the noise floor in pauses.
5. **Write it up:**
   - Add raw notes per clip to `references/clip-notes.md`.
   - Fold new or changed techniques into `references/style-bible.md` with frame counts.
   - Update the summary above if a core rule changes.
   - State the limits (resolution, audio measured not heard).
   - Commit and push.

## Reusable code

| Area | Where |
|---|---|
| Layered puppets | `src/Thanksgiving/LayerPuppet.tsx`: `LayerPuppet` (`speak`, `fall`, `walk`, `ARMS` presets, expression heads), `QuillPuppet`, `mouthAt`, `TalkContext` |
| Sheet puppets | `src/rig/SheetPuppet.tsx`, `src/rig/characters.ts` |
| Hand-built SVG puppets | `src/EmuWar/Characters.tsx` (`Person`, `Emu`) |
| Camera, cards, stamp, bubbles | `src/EmuWar/Scenery.tsx`: `Camera` (push/pan/shake), `NameCard`, `Caption`, `StampCard`, `SpeechBubble`, `MuzzleFlash`, `DustPuffs` |
| Graphics | `src/Thanksgiving/Graphics.tsx`: proclamation, calendar, book, pie, church/state, state grid, scoreboard, letter stack, war split, bubbles |
| Backgrounds | `src/Thanksgiving/Backgrounds.tsx` |
| SFX | `python3 -I .claude/skills/2d-animation/scripts/make_sfx.py <dir> <seconds>`: whoosh, thud, pop, gunburst, squawk, boing, sad_trombone, paper, scribble, ding, music_bed |
| Character QC | `scripts/qc_char.py`, `qc_pinholes.py`, `qc_edgewhite.py`, `qc_blinks.py`, `qc_blink_specks.py`, `check_vp_rig.py` (rule 50) |
| 4K render + audit | `scripts/render_chunks.mjs` (SUB/CONC pieces, resumable), `render_stills.mjs`, `qc_fbf.py`, `final_face_audit.py` (rules 23, 50) |

46. **4K sharpness = VECTOR character art (user feedback: "faces are so blur, people won't watch").** Pack drawings are
    only ~1000 px per figure and ~450 px per head (and the "8K" sheets are themselves enlarged generated art), so a
    4K close-up magnifies them 2-4x. Bitmap upscales (Lanczos, `crisp_up.py` HD copies) give soft, wobbly outlines
    with a grey rim. Fix:
    - `scripts/vec_chars.sh <prefix> [jobs]` runs `scripts/vec_char.py` on every PNG under `vp/<prefix>*` and
      `rig/vp_<prefix>*` -> `public/tg2/vec/<same path>.svg` + `src/Thanksgiving3/vec_manifest.json`; `Kit.SImg`
      prefers the vector copy (same drawing box, so nothing else changes). Re-run after ANY sprite/rig/head change
      (only stale files are redone). ~2 s per file per core.
    - vec_char: black ink (near-black core + its anti-aliased edge measured against the local fill, only within 3 px
      of the core) and the alpha silhouette are traced (vtracer binary splines at 4x); colour fills stay a smooth
      embedded bitmap with ink and the pale ringing halo replaced by the nearest clean fill. Dark garments (a region
      far wider than a line) stay fill; only true black inside them is ink. Brown hair must never count as ink.
    - Check at 4x on a blue background: hair colour kept, coat shading kept, no pale rim outside the outline.
    - FILLS ARE VECTOR TOO (round 2: "face is still blur"): a bitmap fill, even at 2x, shows the generator's blotchy
      watercolour smear and soft halos inside the face at 4K. vec_char now flattens the cleaned fill (2x mean shift,
      bilateral) and traces it as stacked flat colour shapes (vtracer color, layer_difference 7, speckle 28, at 1x:
      spline-smoothed, half the size). Keep skin and pale hair apart (a high layer_difference merged the President's
      face into his white hair); fill pixels where ink meets the silhouette edge are ink-dark (no red fringe on the
      officer's stick legs). `FILL=bitmap` keeps the old mode.
    - Low-quality preview first (720p), full 4K only after the user approves.
47. **Family sheets (Elizabeth / Hugh / Robert, a 4x4 grid with a different row layout): `ROWS="y0,y1;..."
    sheet_grid_cut.py` (bands measured from the sheet's row profile, each ending above its captions).** Their
    expression heads do NOT sit on the body (aj2_char.sh left a neck gap: the head floats above the collar), so the
    family has NO Act: use the sheet's own poses (V / Walker: walking poses 2 and 5 rigged with rig_poses.sh, 4 sit,
    7 kneel/lying). Never a silhouette when the user has sent the character. The newborn is `Baby` over Elizabeth's
    pose-7 linen.
48. **No face jump on a pose swap (user: "a jerk in the face, then it settles").** When a shot swaps one drawing of a
    character for another (stand -> aim, Act -> gesture pose), place the new drawing so its FACE lands where the old
    face was (measure the skin top-centre / eye point on both drawings at equal scale), never by feet alignment alone;
    let the camera re-frame smoothly afterwards. Characters face their partner from the first frame: never start a
    two-shot facing away and flip on the swap. Audit: render frame t-1 and t of EVERY Swap/Steps and compare faces.
49. **Character art from a sheet = `scripts/aj_hq.py` (round 3, supersedes rule 46's vector tracing for grid packs).**
    User: "white outlines around all characters, not properly cut, head not fully shown, hands not cut, chin outline
    missing, expression change not smooth - use another tool to pick characters from the sheet". Causes: the "8K"
    sheets are enlarged + 128-colour palettised (soft blocky lines), the old cut kept the sheet's pale AA rim, the
    expression bodies pasted whole sheet heads that are SEPARATE drawings (different jaw/hair: old jaw strokes beside
    the chin, clipped hair, a head that changed shape on every expression cut), and vector posterising. Now:
    - `OLD=<backup of vp/<key>, rig/vp_<key>, + the 4 json> CACHE=<dir> [ROWS=..] [D=3] python3 -I aj_hq.py <sheet> <key>`
      rebuilds a character IN PLACE (same names, same drawing boxes, same meta), ~5 min (SR cached).
    - Poses: `scripts/sr_cartoon.py` (Real-ESRGAN anime 6B ONNX, auto-downloaded from Hugging Face into
      `models/`, gitignored): shrink 4x, model x4, resize, model x4 -> D px per sheet px. Then the OUTLINE CUT: the
      background is flooded from the border through non-ink pixels so it stops at the black line; the outside AA band
      becomes ink colour with alpha from darkness (a white rim cannot survive), enclosed sheet-white holes are cleared
      where the old cut had them, specks dropped. `dehalo` replaces the pale halo the model leaves beside inner lines.
    - Expressions = FACE TRANSPLANT: the body keeps its own head (outline, hair, ears, jaw, collar); only the face
      interior (eyes, brows, nose, mouth, scar) of sheet head K is registered onto the body's face region (mask IoU,
      cv2 correlation) and pasted. Blinks: pupils (found by an opening wider than a brow stroke; only the best-matched
      PAIR, a nose hook can pass as a third blob) are painted out and a lid ARC is DRAWN in K's stroke width (pasting
      the blink head's lid strokes dragged its brow / nose bits along: stray ticks, double nose lines). Where the eye
      hangs from the brow, the brow's lower edge is fitted from the columns beside the pupil and only pixels below it
      are erased (else the brow gets a skin-coloured bite). Zoom 2x on every *__blink head the film uses.
      ANGRY heads (11) whose pupils hang off a hooked brow end still get nicks: their blink entries are removed from
      `faces.json` (aj2 youth / duel / officer / general: a glare holds without blinking). Re-running aj_hq re-adds
      them, so remove them again after any rerun. A head drawn without the scar gets the body's scar (template
      matched), `__noscar` copies remove exactly that scar. Rig layers are re-cut from the new pose with the old masks.
    - QC every character: `scripts/qc_sheet.py <out.png> <h> <pngs>` (magenta background, prints light-edge %, must be
      ~0) and look at poses, every 0_hK / blink / noscar, rig layers; then `check_vp_rig.py` 0 FAIL.
    - Remove the key from `vec_manifest.json` / `hd_manifest.json` so Kit.SImg uses the new PNG, not a stale copy.
    - `scripts/qc_char.py <key> <outdir>` writes poses / faces (every 0_h*, head crops) / rigs (re-assembled body +
      limbs) on magenta and flags RIM (> 2 % light edge) and CLIPPED edges. Look at every sheet AND zoom (4x nearest)
      into any pose whose log line shows `leak > 0`: an open outline (officer's chin) is closed from the old alpha, so
      check that the new ink edge is smooth (it is Gaussian-smoothed in the leak zone) and that there are no
      pinholes (tiny transparent spots inside the ink show the background: `cut()` now fills enclosed holes
      <= (2D)^2). Known harmless: a sheet head's own brow touching the face outline.
    - Transplant limit: a K head whose forehead is taller than the body's can paint skin into a NOTCH of the body's
      hairline (face-region closing bridges it). Check the hairline on every 0_hK the film uses; unused heads may
      keep it (duel h12).
    - Squinted "><" eyes at the face edge (general h9, the TALK head, on screen all the time): the far "<" runs into
      the face outline, so the lighter skin inside it was no hole and fell outside the face region -> the transplant
      left a blank skin DISC cutting the eye. `face_region` now adds small skin-ish pockets wholly beside the face.
      After the blink step run `scripts/qc_blink_specks.py [--fix] public/tg2/vp/<key>/0_h*__blink.png
      public/tg2/rig/vp_<key>/0/body_h*__blink.png`: a tiny dark blob in a blink head that was part of a bigger pupil
      in the open head is an erase leftover (--fix fills it with the ring colour).
    - Manual touch-ups made after aj_hq (pinhole fill, white slivers in finger / armpit gaps made transparent, the
      officer pose-2 chin stroke) are LOST if that key is re-run without QUICK=1; QUICK=1 keeps poses, rebuilds heads
      + rigs from them. Render 4K stills of every flagged timestamp and crop the characters at 100 % before a render.

50. **Character QC kit + crash-proof 4K render (AJ round 3; the user: "watch frame by frame before sending, you are
    wasting my credits").** Run all of these on every character the film uses, BEFORE any full render:
    - `scripts/qc_char.py <key> <dir>`: poses / faces / rigs on magenta; RIM and CLIPPED must be absent. LOOK at each.
    - `scripts/qc_pinholes.py [--fix] <pngs>`: enclosed transparent holes in the ink (the background shows through).
    - `scripts/qc_edgewhite.py [--fix] [R=6] <pngs>`: sheet-white pixels next to the outside. White slivers sit in
      narrow gaps (between fingers, armpit, boot and brush) and survive the outline flood; --fix makes them
      transparent. Report must be empty.
    - `scripts/qc_blinks.py <out.png> <keys>`: open eye strip above its blink, for every blink head; zoom 2x. Remove
      blink entries from `src/VP/faces.json` for any head that still shows a nick (angry 11 heads).
    - `scripts/qc_blink_specks.py`, then `check_vp_rig.py` (0 FAIL).
    - `COMP=<id> node scripts/render_stills.mjs <dir> <frames>` (repo root): 4K stills of every timestamp the user
      flagged; crop each character at 100 % and look before the full render.
    Full render = `scripts/render_chunks.mjs` (copy to the repo root, wrapped in a run.sh with 3 retries, concat,
    audio, loudnorm; see out/ajfull/run.sh). The re-cut art is ~3x denser, and a 600-frame chunk crashed Chrome
    ("Page crashed!", 3 retries) on one close-up even at concurrency 2, though every still of it rendered alone. Use
    `SUB=150` (each 150-frame piece gets a fresh browser, pieces resume, joined with -c copy) and `CONC=1` for a
    piece that still crashes. Each crash leaves a 48 MB `/tmp/remotion-webpack-bundle-*`: delete the stale ones
    (keep the newest while a render runs) or the disk fills (it reached 124 MB free). Keep >= 500 MB free before
    a render and >= art size + 300 MB before committing new art.
    After the render: every-3rd-frame contact sheets of every chunk (ffmpeg select + drawtext frame number + tile 6x7)
    and read ALL of them; `scripts/qc_fbf.py <mp4> <ep.json> <out.json>` (jumps inside shots: runs of 3-8 flagged
    frames are camera moves; a single-frame spike inside a shot is a bug); ffprobe level 51 / yuv420p / frame count;
    ebur128 ~ -16 LUFS; full-res crops of 2-3 character close-ups. Send only after all of that.

**Bringing existing code up to the bible** (do it when the feature is next used, and check against style-bible.md §11):
- `StampCard`: 3 f → **5–6 f** ease-out, ink variants, darken *after* landing, optional fade-out.
- `Caption`: spring pop → **hard on/off** with a thin black outline.
- `NameCard`: 58% → **about 70%** darkening.
- `LayerPuppet` talking: arms out and open with small adjustments (current wobble OK), listeners frozen except on beats; `fall` → 1-frame swap to fallen plus flailing.
- `QuillPuppet`: add closed-beak story mode, glasses, pointer, sunglasses, sweat drop and side-eye swaps.
- **New FX components:** smear, splat, speed lines, sparks, flames on 2s, smoke, puffs, "?", anger vein, X-eyes.
- **New graphics:** map, region zoom, chart arrow, money stack, timeline.
- **SFX kit:** sub-thump, boom plus crack, fire whoomp, crash-in, typewriter.

51. **Long films in parts (AJ Parts 2-4) — staging rules learned while building them.**
   - **Name cards sit on the LEFT** (`NameCardL`: no dimmer, text from x 110 to ~800, centred vertically). Whoever is
     named is on the right half when the card shows, and nobody else's face is under the text: cut to a solo shot of the
     named person (`Swap t={wd(i,"name")}` to a close CamK) when a two-shot would put the other actor under the card.
     Keep the sub line short (≤ 26 characters at 48 px) so it ends before the frame centre.
   - **Crowds entering with `vx` must be on screen by the shot's 70 % point**: start them ≤ 700 px off-frame at
     13-15 px/frame, not 1200 px at 7 (they never arrived in the still).
   - **Aligner ties**: two consecutive names can come back with the SAME start time (Choctaw/Creek, both 110.32 s);
     print each list line's words before timing pops to them and offset the earlier one by hand (`d: -12`).
   - **One VO, many parts** (rule 32): slice offsets are measured, not assumed: cross-correlate the first 6 s of each
     slice against the master (ffmpeg -> numpy, 8 kHz) — 168.0 / 337.6 / 472.8 s for AJ. `AJFull.tsx` plays every
     part `noAudio` at its offset plus the master once. Episode JSON `vo` is the bare key ("aj2"), not a path.
   - **Disk-lean delivery for a long film**: render each 600-frame chunk at 4K crf 18 and 2-pass encode it straight
     to the delivery bitrate (`out/ajall/render.mjs`, KBPS = 370*8388.6/duration - 200, minus a safety margin), so the
     concat is the deliverable; loudnorm the audio straight to AAC (the full-film wav is 125 MB). Re-encode already
     delivered chunks of an unchanged part instead of re-rendering them.
   - **Never run a still/render batch while `aj_hq.py` is re-cutting a character the shots use**: it rewrites
     vp_sprites / faces / vprig per character and the bundle sees a half-written state ("reading '10'", 404 body_h10).
     Render stills for the shots whose characters are finished, the rest after the batch.
   - **Serious chapters** (Removal): no gags, no comic SFX (pop/boing/thud), no Quill peeks; Quill deadpan in a dimmed
     studio; maps, a teal timeline, silhouette families walking in rain; numbers as plain white text.
   - **A re-cut character must leave vec_manifest/hd_manifest.** `Kit.SImg` swaps any PNG listed in
     `vec_manifest.json` for its old `tg2/vec/*.svg` (and `hd_manifest.json` for `tg2/hd/*`), so after `aj_hq.py`
     re-cuts a character, its new PNGs are NOT what renders: the stale SVG is fitted into the new meta box (Peggy pose 6
     came out shrunken, with a sheet scrap beside her). After every re-cut, drop that character's entries from both
     manifests and check for stale copies: any listed file whose PNG is newer than its vec/hd copy is a bug.
   - **Sheet scraps**: a pose cut near another drawing can carry a detached piece of the neighbour at the canvas edge.
     Scan every pose PNG with connected components (any piece >1500 px with a gap from the main figure, or touching the
     edge) and crop it out (update vp_sprites meta); props with intended separate pieces (confetti, shards) are fine.
   - **Text vs faces, checked on stills**: name cards and left labels go over empty space only (cut to a solo close-up
     with the named person right of centre); tags sit beside the head, never on the hair; a top-centre year caption
     needs the head top >= 150 px (lower the character, not just the camera).
   - **No black lead-in at part joins**: Episode shows nothing before the first shot's `a`, and `ln(0)` is the first
     word (~0.2 s in), so a part placed mid-film opens with ~6 black frames. Every part's first shot uses `a: 0`
     (t() stays correct). Check a rendered join with signalstats YAVG (black = 16) before encoding the rest.
   - **Every SFX file must exist before the render.** A missing `public/tg2/sfx/<name>.wav` only fails at the audio pass
     (404 after hours of video): before any full render, list every sfx/amb name in the shot code and check each file
     exists (`amb: "x"` maps to `amb_x.wav`). A missing one gets a real or synthesized replacement (ffmpeg aevalsrc), committed.

52. **Mascot as a full character + new-pack staging (VP Deaths Part 1; the user: "use quill in more places as full
    character, not just half body, with expression according to scene").**
    - Quill stands on the set's floor in most story shots at ~70 % of a person (`QH = 430` with people at `k = 0.62`),
      never only cropped. Each shot names his pose for the beat and swaps it 4 f after the motivating word: presenter
      `speaking_facing_right` (flip to face whoever he presents) -> `startled_recoil` (gunshot, collapse, ghost),
      `nervous_side_glance` (trial, divorce, "wait till you hear"), `pardon_plea` (deaths, sad news),
      `deadpan_wings_folded` (myth, irony, "people voted for him anyway"), `closing_hoo` (good news, title),
      `scoreboard_*` holding a prop or chalk symbol on his slate (`slate()` maps the slate's canvas box to the screen).
    - Beak closed in story shots; `talk` only on his own to-camera lines.
    - **Speed lines trail the recoil**: `Speed` draws from x backwards; put x on the side away from the motion
      (`dir={-1}` when he recoils left) so the streaks never cross his face.
    - **Never flip a pose whose prop has lettering** (decree, poster, ballot, "DIVORCE" papers): the flip mirrors the
      text. Keep it unflipped and re-frame the camera/name card around it; flip only text-free poses.
    - **Head transplant quality gate**: `aj2_char` prints `outline corr` per character. Below ~0.3 (Adams 0.225) the
      transplanted faces show an outline seam through the hair; Jefferson (0.32) a dashed hairline. Look at
      `qc_char` faces at full size; for a failing character use only his pose sprites (`P`), never `A`; keep `A` only
      where the seam can't read (ghost filter, small).
    - **SVG-only parts go inside `<Svg>`**: `YearFlip`, `Tick`, `Span`, `Arrow`, `Lock`, `Tag2` return `<g>`; placed
      outside the Svg they silently render nothing. Only HTML overlays (`Cap`, `Stamp`, `PStamp`, `TopLabel`,
      `NameCardL`, `Counter`) live outside the camera.
    - **Labels that must stay readable go outside the camera** (`TopLabel`): a `Tag2` near the frame edge is pushed
      off-screen by a push-in ("ALEXANDER HAMILTON, 1804" lost its year). Props in a push-in shot sit inside the
      final zoomed window (check `(svg - centre) * zoom + 960` for each prop corner).
    - **Bubble over a lying/seated character**: one line (wide bubble), bottom >= 80 px above the hair AFTER the
      camera zoom, tail stopping just above the head. A bubble must belong to a speaker; a doubted quote is a
      `TopLabel` (`"Jefferson still survives"?`), not a bubble pointing at nothing.
    - **Stamps need >= 30 f of hold before the cut**: land the exact stamp ~10 f after the last word and move the next
      shot's cut to a later word of its line (`a: wd(45, "got")`) if the hold is short.
    - **Stamp variant on busy painted sets**: `variant="red"` with no box disappears on wood/cream walls; use
      `"dark"` there, or the pack's exact stamp PNG (`PStamp`).
    - **Short parts**: the size formula overshoots for a 2-min part (25 Mbps). Use ~12 Mbps 2-pass with
      `-maxrate 20000k -bufsize 40000k` (still High@5.1 yuv420p tv range): ~185 MB.

53. **Half-painted sprites on the first frame (render race).** `onload` fires before a large PNG is fully decoded, so the
    first frame a new pose appears could be captured with only its top rows painted (Quill showed as a head cut off at the
    neck, 1 frame, VPD1 f816). `SImg` (Kit.tsx) now waits for `im.decode()` and a short paint pass before
    `continueRender`. In the frame-by-frame audit, look at every shot's **first frame** at full size: a character that is
    cropped, missing or smaller than on the next frame is this bug. Confirm with `npx remotion still ... --frame=N`
    (correct there = a race, not a layout bug) and re-render the chunk.
    - A prop that `drop`s into a slot **below** another prop falls through it for 1-2 frames: use `pop` there.
    - **Expression swaps race too, even for cached files** (VPD5 f3895: on Clinton's swap to `pleased` the body layer was blank for 1 frame, only the rig legs showed). `SImg` now also holds the frame until its own new `<image>` element fires `load` plus two animation frames (8 s fail-safe). Run `spikes.py` on every chunk as it lands (`watch_chunks.sh` pattern): a `spike` line is a 1-frame glitch; look at it, fix, delete that chunk, and resume.
54. **AE export: check the package, not just that it built.** `ae_export` once "succeeded" with 5 layers because the
    walker did not know `WKit.CamK`, `AJ2Parts.P/A` or `ActF` and silently skipped everything inside the camera. Shot
    bodies (`el`) must not call hooks (`useCurrentFrame()`): put frame math in a small component (`Ramp`). After every
    export run `replay_check.py <pkg> <stills> out.png <frames>` on 6-9 frames and look: characters, camera and
    plates must match the render. Images are scaled from file pixels to drawing units (HD 3x/4x files).
55. **VP Deaths round-2 feedback (always apply): "you didn't add Quill talking, don't add headings, only say the VP name, the cold open repeats, mind the characters talking and expressions."**
   - **Quill narrates, so Quill talks.** In every shot where the VO is the narrator, Quill lip-syncs (`talk` on speaking_facing_right, deadpan_wings_folded, nervous_side_glance, scoreboard_*, pardon_plea). Rule 52's "beak shut in story scenes" applies only while a *character* speaks his own line (then Quill is a listener, `talk={false}`). Wrap Quill as `const Q = ({talk=true,...p}) => <Quill talk={talk} {...p}/>` so it is the default. startled_recoil / closing_hoo / blink cannot talk: keep them to short reaction beats.
   - **No headings unless the user asks.** No Cap / TopLabel / Tag / Stamp / Counter / YearFlip / title text. The only on-screen text is the name card with the NAME only (`sub=""`). Drawn prop lettering (boards, calendars, IOUs, decrees) and a speech bubble for a quoted last line are fine. Replace a would-be label with a prop or an action (a senate chair pops instead of "VP -> PRESIDENT"; question marks instead of "MYTH").
   - **Characters talk on their own lines.** When the narrator quotes or paraphrases a character ("he told the Senate...", "he bragged..."), that character speaks with `A talk={[from,to]}` + `gesture`, Quill turns listener. Each story beat changes the expression (`e` timeline) on the motivating word: angry on the insult, shocked on the reveal, worried on the illness, pleased on the win.
   - **Check the VO for repeated readings.** A narrator often reads the title twice (cold open + title card). Transcribe the first minute, cut the duplicate from the master (ffmpeg atrim/concat at the silence), then re-align; never build shots on a VO you haven't listened to.
   - **Crowds read as people, not a blob:** `Crowd` with n <= 8-10 per row, 1-2 rows, and keep x1 inside the frame after the camera push (a 1.16 push on x1=1820 cut the crowd).
   - **Props above small actors:** a calendar or card next to a k=0.36-0.4 actor sits with its bottom >= 60 px above the hair (y ~ 270 for a parlour floor line).
   - **After aj_hq, run `scripts/fix_face_outline.py <key>`** (back up the 0_h*.png and rig body_h*.png first: it overwrites in place) to restore outline strokes lost by the face transplant (hairline, the cheek/ear edge). Then compare a head crop before/after per character and revert any character where it ADDED marks (Gerry: a brow fragment beside the eye; Tompkins: a notch at the jaw). Keep it only where it closed a broken outline (Adams, Jefferson, Clinton).
   - **Check grid-cut padding:** a pose sprite whose canvas keeps a neighbour cell's strip (Gerry pose 0/2) shifts the placement; crop it and update `vp_sprites.json`.
   - **Three-quarter heads blink with BOTH eyes.** When make_blinks logs "1 eye blobs found" (Tyler: the far eye is a thin sliver beside the nose), run `scripts/blink_far.py public/tg2/vp/<key> 0` and `scripts/blink_far.py public/tg2/rig/vp_<key>/0 body` (back up the *blink* files first). It paints out the far eye in every blink frame and draws a matching lid curve. Check a crop of every expression's blink.
56. **VP Deaths full film: staging rules learned in the full review (always apply).**
   - **Never flip a pose with lettering** (a JUNE 4 calendar, a "FARM REPORT", signs, any text drawn on a prop). Flipping mirrors the text. Stage the character on the left, unflipped, facing right, and put Quill on the right with `flip: true`. Grep `flip` against every pose that carries lettering before you render.
   - **A pose that already holds a prop owns that prop.** Don't also place the same `Pr` (Morton's pose 5 has its own cake, so the extra `cake96` made two cakes). Check each sheet's action poses (charsheet) before staging the shot.
   - **Keep a flipped Quill at x <= ~1420-1560, and centre the push-in camera near 960.** A 1.1 push centred off-centre (e.g. 840-900) crops a Quill at 1540 on the right edge. Unflipped Quill on the left stays at x >= ~300 for the same reason.
   - **Missing characters:** `has(c)` requires both the pose sprite and the neutral head fit (`vp_heads.json` `vp/<c>/0|8`). A half-cut character otherwise renders broken-image placeholders. Characters without a sheet fall back to `wh_sil_period` silhouettes; tell the user the list before every final render.
   - **Batch-cut sheets sequentially** (`cut4.sh`, about 10-15 min each, logs `DONE <key>`). After each batch: charsheet plus padcheck plus a grep of the cut log for `leak [1-9]` or `1 eye blobs`. Then render the mid-frame still of every shot using those characters (find them by parsing `sh(N` / `card(N` blocks for the character constants) and review the contact sheets.
   - `_rstills.mjs` takes frames as separate arguments (`node _rstills.mjs <dir> 6573 7006 ...`), not comma-separated.

57. **Clean cutouts, exactly as drawn, one small size (user review of the full VP Deaths film).** The user saw hollow hands with the floor showing through ("red spaces"), white blobs filling the gap between an arm and the body ("white spaces"), wrong eyes, oversized characters, and size jumps on pose or expression swaps.
   - **Cause:** on the 8K VP sheets the shirts, hands and cuffs are the same white as the paper (palette index of the paper colour). A plain border flood fill leaks through 1-3 px outline breaks and empties a hand, and a loop of arm and hip keeps paper as white. `aj_hq.py` recolouring then made the art look unclean.
   - **Cut with `scripts/sheet_clean_cut.py`** (rembg `isnet-anime` installed via `pip install --no-cache-dir "rembg[cpu]"`, model from GitHub releases). It seals outline breaks before the flood fill, regrows geodesically, asks the model about each enclosed white region (keep shirts/hands, drop limb gaps), drops anything not attached to the figure (sheet titles), and never recolours. Always pass `ROWS=$(python3 -I tools/rows.py sheet)`. Then `aj2_char.sh <key>` only; **never run `aj_hq.py` on these packs.** Batch script pattern: `scratchpad/vpd/cut6.sh` (resumable, marker per character).
   - **Rembg alone is not enough:** it fills the gaps between legs and under chairs. Use it only to classify enclosed regions; the sealed outside flood fill decides everything connected to the border.
   - **Use the sheet's own heads** (neutral, speaking, pleased, angry, shocked, worried, strained, and its Blink head 15). No generated eyes or blinks.
   - **One small size for the whole film.** VPD scenes draw all content at `SHRINK = 0.58` about the floor line (`Svg` wrapper in VPD5.tsx), so a person is about 1/3 of the frame height. Camera keys are flattened to 15 % of the requested zoom (`K`). Crowds keep their screen span through the wrapper. All poses of one sheet share one pixel scale (`sheet_grid_cut` meta = image size), so pose and expression swaps never change size.
   - **Check before rendering:** composite each cut part on magenta and look for magenta inside hands, collars and shirts, and for white between limbs. Compare against the sheet.
   - **No pale rim.** The sheets anti-alias the ink into white paper, leaving a 2-4 px opaque light edge around every character (white outline on dark/red scenes, white notches in arm gaps). `scripts/defringe.py` (RIM=10, now called by `sheet_clean_cut.py`) turns every light pixel reachable from outside without crossing ink back into ink coverage and drops ink-less paper specks. Check on a dark red background at 3x zoom.
   - **Expression heads are aligned by silhouette, not by grid offset.** Cell offsets differ between cells (Humphrey's heads came out 50-160 px off, leaving a sliver of the old outline beside the face). `aj2_heads.py` now starts each head from its own box (same size as the neutral head) and refines by silhouette IoU (prints `LOW` below 0.85: look at that character's contact sheet).
   - **No old-outline arc beside a swapped head.** When the sheet head sits 30+ px off the body's own head (Dawes, Quayle), a 5-6 px arc of the old hair outline survived beside the face. `aj2_heads.py` `strip()` now (a) removes ink thinner than 17 px (soft edge included) within 0.30 x head height of the erase and above the chin, and (b) drops any detached piece lying wholly above the chin that is under 8 % of the body. Check every character on dark red (`qchead.py`) after any head rebuild.

58. **ALWAYS use the user's Google Drive for characters, and frame like the references (VP Deaths round 3; user: "use my
    drive for characters, always remember"; "half cut legs, blur characters, too much vacant space on top, zoom in").**
    - **Drive first.** Before calling any character "missing", search the user's Drive (Google Drive connector
      `search_files`, e.g. `'<project folder id>' in ancestors`) and read the pack README/Asset_Index. The VP pack
      (`VP_Deaths_Flappy_Style_Production_Assets`, zips `VP_Deaths_Characters_Part_01..07`) holds ALL 50 VPs plus Lincoln,
      Cleveland, McKinley, Wilson, Eleanor Roosevelt, Butler, John Coolidge Sr, Mason, H. R. Tyler and White Plume; only
      Part 01 had been downloaded, so 18 characters were wrongly shown as silhouettes. Download a Drive file with
      `curl -sSL -o f.zip "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"`.
      The packs' "8K" PNGs are enlargements of 1536x1024 originals (README says so): cut from the 8K sheet, never
      super-resolve or redraw the user's art (anime SR thickens lines and drops texture: rejected for plates too).
    - **Base framing = medium shot.** `VPD5.Svg` zooms every scene ZB = 1.8 about the floor point (960, SHY): the plate's
      empty top third is cropped, feet stay near the frame bottom, people fill ~55-62 % of the frame height (references:
      60-85 %). Characters and set keep one ratio (one size for the whole film); camera keys keep ZA = 0.5 of their
      push-in, with targets mapped through the scene scale (`K`). Name-card figures stand at x ~1400 (screen ~1420).
      Crowds are thinned to 60 % and kept inside x 220-1700 (`Crowd` wrapper) or they merge into a dark band.
      At this size the cut sprites (~1000 px) are shown at ~1.1-1.3x on 4K: check a 100 % crop of a face; it must be crisp.
    - **Leg gap = stale `__fill` bodies.** `ActF` drew `body_h*__fill.png` (an old, differently sized cut) for re-cut
      characters: the coat floated above the legs. Expression bodies with `_rbox` in faces.json are used as they are.
    - **Clipped heads.** `aj2_heads.py` now PADS the sprite and rig canvases to hold every expression head (91 heads had been
      cut flat at the canvas edge): sprite meta = original drawing box inside the padded image, rig body box =
      faces.json `_rbox` (Rig `bodyBox`). `REUSE=1` reuses the earlier neutral placement (2 min instead of 7).
    - **JSON safety.** Scripts that rewrite the shared json (faces / vp_sprites / vp_heads / vprig) write a temp file and
      rename it, and re-read right before writing: a crash inside `json.dump` (numpy int64) truncated faces.json and
      broke every later character. Cast numpy numbers to int/float before dumping; `set -o pipefail` in batch scripts
      (a `| tail` hid the failure and marked characters DONE). A character counts as present (`has()`) only when its
      faces.json entry exists: a render started mid-cut crashed on a half-cut character.
    - **Audit the framing of the WHOLE film after any framing change:** one 0.25-scale still every 3 s, labelled contact
      sheets, and fix every shot where a face or body is cut at the frame edge by a push-in (figures authored at
      x >= 1650 or <= 250 are the usual cases). Send 4K samples with 100 % crops and get approval before the full render.

59. **Round-4 feedback on VP Deaths (user: "you missed eye blinks, use full face movements ... for next we will divide
    in parts and work in good quality ... quality same as Agent Flappy ... all characters must be in high quality").**
    - **Future films are made IN PARTS** (a few minutes each), each finished at full quality and approved before the next.
      In every part: blinks on every visible character all the way through (not only early scenes), talking mouths on
      the character's own lines, an expression change on each story beat, gestures. Never let the last third of a
      film drift into static stand-and-hold shots. The bar is the user's "Agent Flappy" reference.
    - **Paper-white gaps in action poses.** Sheet action poses (Dawes at the piano, pose 6) keep the paper colour in
      closed gaps between arms, body, legs and props. Find enclosed near-white components that are not shirt/keys/sheet
      music, make them transparent, then fade the 3 px ring around them (alpha by darkness). Check on a dark background.
    - **Three-quarter jaw leftovers beside the neck.** When a front head replaces a three-quarter one, the old jaw curl
      can survive beside the collar and the chin can float above the collar with background showing (Woodrow Wilson).
      Erase the curl and build a NECK: skin only in the columns under the chin, a short ink line on the open side, the
      rest left transparent. Never fill past the chin (that made a skin wedge) and never fill the gap with coat black.
    - **Props are never behind or touching a head.** A `Pr` book or lamp placed near a character ended up behind his
      head (Coolidge Sr.). Use the sheet's own action pose that holds the prop (Coolidge Sr. 6 = NOTARY BOOK,
      5 = paper + kerosene lamp on a table; Calvin 7 = raised hand for the oath), and check background details
      (andiron knobs, lamp tops) don't poke out beside a face.
    - **Blinks keep glasses.** A sheet Blink head drawn without glasses makes the glasses vanish on every blink. Rebuild
      the blink from the open frame: `scripts/glasses_blink.py <open.png> <blink.png> ...` (lens interiors refilled
      with skin + a drawn closed-lid arc). Check every glasses wearer's blink at 2x.
    - **Title text only when asked.** The user asked for the title on the yellow opening sunburst: `TitleText` in
      VPD5.tsx (Montserrat 800, white, thick black stroke, the word DEATH in red, each line pops on its spoken word),
      in the top band above Quill, outside the camera so the push-in never crops it.

60. **US States film round 2 (user: "use MY characters, you didn't use motion graphics, expressions not exaggerated like
    Agent Flappy; when you say a state's name show that state like our backgrounds + its name; how Quill must appear").**
    Worked example: `src/USD/USD1.tsx`, `USD2.tsx`, kit `src/USD/MG.tsx`, fx in `src/USD/VChar.tsx`.
    - **The user's own characters only, as drawn.** No recoloured stand-ins (`recolor` suit swaps were rejected): extras
      rotate through the pack's own generic characters (`LEG(i)`). Read each character's poses on a cast sheet
      (`USDCast` comp) before staging: pose 4 props differ per person (cane, pistol, phone, oil can, NEWS paper).
    - **State title on every state name** (`StateTitle`): the state's real outline (us-atlas counties-10m + d3-geo,
      `tools/usd_geo.mjs` -> `src/USD/geo.json`, cities added there) as beige land with county lines and white coast
      rings on mottled blue water, a red pin dropping on the city, an eased push toward the pin, the name in big white
      outlined Montserrat at the top, date/year as a bottom caption. Quill rotates `point` (presenter + pointer),
      `peek` (bottom-left, sweating), `side` (deadpan), `none` for serious chapters.
    - **Motion graphics kit (MG.tsx), use several per part:** USMap filling red, Chart easel with a red zig-zag arrow
      (Quill presents with `Pointer`), Battle screen (Pokemon-style HP boxes, menu, typewriter text, Block3D attack word
      placed AWAY from the opponent's head), spiky shout / round speech `Bubble` (typewriter), Tally boards, CalCount,
      archive photos (`Arch`), `Name` cards (name only, over empty space), date/year `Cap`s used sparingly.
    - **Exaggerated Flappy expressions = `fx` on VChar**: shock (huge eyes, tiny pupils), squint, xeyes, wide; shout
      (huge mouth, flaps with talk), gasp, grin, cry (tear streams), tongue, frown; sweat, vein, qm, blush, gloom; sulk
      (grey-purple tint), tremble. Change them on the motivating word, with a 1.6-2.0 push-in on the face.
    - **Quill roles in story shots:** small peek from the bottom-left of a close-up (`Peek`), companion beside the
      character, presenter with pointer at a chart/map, deadpan side-eye, startled recoil, pardon plea for sad beats,
      the counter slate (`Counter` shows halves as ½).
    - **Checks that caught real problems:** a push-in cut a speech bubble / battle text box / a face at the frame edge
      (compute `(x - cx) * z + 960` for every face and bubble at every key); name cards over other people's faces (bring
      the others in AFTER the card, or frame the named person solo); walkers move only ~4 px/frame at PH 560, so a
      walk-in from off-screen never arrives: start them with `from(endX, w)`; gavels / props visible before their beat
      float in outdoor sets (show them from `at - 8`); lying bodies at FY+30 fall below the frame (use FY-40).
    - ImageMagick cannot rasterise the plate SVGs: preview plates with Playwright (gridded, at the shot's IN/OUT zoom).
61. **US States Parts 3-4: staging checks that caught real bugs before the preview.**
    - **Measure plate coordinates on a full-size gridded plate, never on a 1/3-scale contact-sheet tile.** The deathbed
      framing was computed from thumbnail coordinates and showed only floor. Bed plates 59_ky / 66_al: `Plate z 1.3,
      cx 960, cy 700`; the patient lies `rot -90` with feet at (1110, 340), h 520 (head on the pillow), then a blanket
      drawn over the body, merging into the plate's own bed cover.
    - **Props never sit in front of the Studio flag pole** (a calendar, a gavel or a teapot read as hanging on it): use
      `Studio flag={false}` whenever a prop stands in the right half.
    - **Crowds: >= 220 px between walkers**, at most 6-7 per row. Faces then read as people, not a blob.
    - **Vehicles: windshields and pillars stay clear of riders' faces** in every close-up. Check the zoomed still.
    - **A "snap to the window" camera move inside a car shot cropped two faces at the frame edge.** Cut to a separate
      plate-only close-up instead (`Steps`: wide -> window CU -> back to the car).
    - **Long numbers on a tally board are squeezed to fit their half** (`Tally` uses `textLength` above 3 characters);
      round numbers ("191K") when the VO doesn't read them.
    - **"angry" + "shout" on some generic packs reads as a grin** (police officer, state trooper): in serious beats use
      `angry` + `squint` only.

62. **US States Part 5: checks that caught real bugs in the stills.**
    - **`Bubble` x / y are the bubble's CENTRE**, not its top-left. A quote placed at y 50 was cut off by the frame top.
      Bottom edge = y + h/2; keep it >= 80 px above the speaker's hair.
    - **Muzzle flashes go in front of the shooters, not on them.** Pack guardsmen and police have no rifles; a flash
      drawn at chest height on a figure reads as that figure being shot. Put a column of flashes beside the line,
      on the side facing the target.
    - **Casualty / count icons sit on a light card** (`#f4f1ea`, ink border). Dark icons on a dimmed plate disappeared.
      One `Figures` per count: a second, smaller `Figures` laid over it is centred differently and piles up in the
      middle. Use tint order instead (later tints win).
    - **Vehicles enter from the side whose edge their tail won't cross.** A helicopter facing left that stops near the
      right edge had its tail cut; flip it and fly it in from the left.
    - **The studio flag sits behind props**: turn it off (`flag={false}`) when a paper, calendar or portrait goes on
      the right half.
    - **Check every pose number against the sheet before using it**: pose 5 is "Reaction" (hands on head), not an
      oath. New pose-4 props with lettering: Mose Norman (VOTE), the newspaper editor (NEWS), the Kent State student,
      the Black voter, the civil rights marcher and the poll voter (VOTE). Never flip them.
63. **Characters are never drawn semi-transparent** (except ghosts and intended fade-outs). A crowd wrapped in
    `<g opacity={0.92}>` (USD Part 4, Omaha mob) let the building windows show through every face; at half-res preview
    it was invisible, at 4K it was obvious. Grep `<g opacity` over the shot code before every 4K render and check one
    100 % crop of every crowd shot. A prop drawn in front of a character standing behind it (a ballot box over the
    legs) must come AFTER that character in the draw order.
64. **4K delivery of a film in parts (US States, 5 parts x ~5 min; all five passed first time except one chunk).**
    - Start it detached from the repo root: `PREFIX=<CompPrefix> NAME=<File> OUTDIR=out/<dir> PARTS="1 2 3 4 5" nohup setsid
      bash .claude/skills/2d-animation/scripts/parts4k.sh > out/<dir>/run.log 2>&1 &`, plus
      `nohup setsid bash .claude/skills/2d-animation/scripts/watch_spikes.sh out/<dir> &`. About 2-2.5 h per 5-min
      part; each part is ~255-310 MiB at maxrate 9 Mbps (under the 370 MiB send limit), High@5.1 yuv420p, -16 LUFS.
    - Send each part as soon as it passes QC; don't wait for the whole batch. Wait with a polling loop on `DONE P<n>`
      in run.log (`timeout 590 bash -c 'until grep -q ...; do sleep 30; done'`); a long background waiter can time out
      before a part ends, so re-arm it.
    - QC per part before sending: ffprobe (3840x2160, level 51, yuv420p, frame count = comp length), ebur128 about
      -16 LUFS, `spikes.log` clean for every chunk of that part, a contact sheet every 2 s of the whole part (read ALL of
      them against the approved preview), 100 % crops of 2-3 close-ups, and a 100 % crop of every crowd shot
      (rule 63). Faces at the frame edge are fine only while a walker is entering; a held face cut by the edge is a bug.
    - A flaw in one shot = fix the code, move only that 600-frame chunk to `p<P>/old/`, rerun with `ONLY=<k> PARTS=<P>`
      (re-concat and re-mux are automatic, ~15 min instead of 2 h), then commit the code fix.
65. **The full film and the user's `presidential-character-animation` skill (Dec 2026).** The user sent all 277 clips and a second
    skill file and asked for both to be merged. Details: `full-film-study.md`, `character-performance.md`. Apply in every new film:
    - **Chapter skeleton:** hook shot -> name card = the same shot dimmed and *still acting* (1-2 s) -> it resumes -> date/place ->
      2-6 beats -> make room -> stamp -> next hook. Median chapter 28 s; strong stories 60-80 s, thin ones 10-15 s.
    - **At least three of these per part, each on a motivating word:** relight (loser grey-purple, winner in a light wedge), delayed face
      (~24 f after the bad thing lands), everyone-but-one dimmed, pile-up pull-back, line-up pan, quad split screen, icon timeline with
      talking heads, Quill in the subject's costume or metaphor, a small pay-off action after the stamp.
    - **Violent or tragic event:** play it dimmed (~25 %) behind a still Quill (212), or on a near-black plate. No foreground splat, no gag.
    - **Before a new cast is used:** likeness line-up with names hidden, then an 8-15 s act/hold test with the camera locked.
    - **Maps:** always real geography. People-led films get at most 2-3 map scenes; place-led films (US States) follow rule 60.
    - **The user's rules beat the film:** blinks stay although the film has none, Quill talks although the eagle doesn't, name text and
      stamps stay off faces, text stays Montserrat ExtraBold caps.
    - Tools for a numbered clip pack: `scripts/ref_analysis/film_metrics.py`, `film_sheets.py`, `film_strip.py`.

66. **Worked example of rule 65: `src/VPD/Sample40.tsx` (composition `Sample40`, 41.7 s) + plates `Sample40Bg.tsx`.** Reuse its pieces:
    - `Speaker`: one lectern for the whole film (cut from the sheet's oration pose), the Act behind it, and a 1-frame swap to the
      arms-wide drawing with the face on the same spot (rule 48). The Act's own legs are clipped at the hem and one leg reaches the floor.
    - `Tower` / `Clock` / `Days` / `Asleep` (pile-up pull-back), `Beam` (all dark but one soft cone), `Rise` (ghost pay-off after the
      stamp), `PanX` (line-up pan, plate slower than the people), `Tied` (head-and-number board), `Backs` + `Placard` (audience from behind).
    - **A set must already hold the furniture a later pose brings with it** (the collapse pose sits on a chair: the chair stands on stage from the first gym shot).
    - **While a character lip-syncs use `e` 0, 1 or 5 only.** The open mouth uses the neutral talk head, so 2 / 4 flicker between a frown and a neutral face.
    - **Quill blinks**: `Lids` in that file (3 frames, once every 6-8 s: rule 69, drawn from measured eye and lens geometry; add a pose by measuring its eyes).
    - `scripts/limb_gaps.py list|clear` finds and clears the paper-white between limbs. Re-check poses 4 of `vd_nixon`, `vd_lbj` and
      `vd_humphrey` before use: they still have it. `vd_humphrey` and `vd_mondale` (all expressions) still show an old jaw curl and a neck gap: fix before any Act.
    - A mask that ramps from frame 0 needs `at={-1}`, or the shot's first frame is fully lit.
    - **Colour in the final encode:** Remotion writes BT.601 (`bt470bg`) colour. Tagging the encode bt709 without converting turns reds
      orange and teals blue (the 4K US-state parts have this mild shift). Always convert (`in_color_matrix=bt601:out_color_matrix=bt709`,
      now in rule 23 and `render_chunks.mjs`) and compare 3-4 frames of the final file with the raw render: mean difference per channel < 4.

67. **SVG puppets from generated sheets (`src/HATE/`, "Vice Presidents Who Secretly Hated Their President").** The user
    asked for SVG art. SVG files supplied in a pack can be rough auto-traces: open one at 4x before using it. If it is
    rough, rebuild clean SVGs from the pack's own PNG sheet (same drawing, never a redesign):
    - **THE FACE IS ALWAYS THE SHEET'S OWN DRAWN HEAD (user, after the first cut: "characters are not looking good ...
      their eyes, and their faces are not good").** The first build ignored the four drawn expression heads and built brows,
      goggle eyes and mouths in code on flattened skin. Never synthesise a brow, an eye or a mouth, and never flatten the
      drawing's own shading.
    - **"TOO SHARP, DOESN'T LOOK HAND DRAWN" (user, on the drawn-head version).** Side by side with the sheet, tracing the
      ink to vector gave razor edges, evened out the line, wiped the soft paint texture, turned skin pinker and left a pale
      rim beside the lines. For the user's NEW sheets do NOT trace or super-resolve: cut the PNG as it is (soft edge,
      line wobble and paint kept), and use SVG only for props. Check each head beside the sheet at the same size before
      any shot. This pack's heads were only ~250 px tall (its 8K file is an enlargement), shown at ~700 px: measure the
      real drawing size first and tell the user if heads are under ~1000 px. Test ONE character, get a yes, then the rest.
    - Pipeline: `sheet_svg.py up` (super-resolved master) -> `svg_puppets/parts.py` (3 poses + 4 heads: 3 neutral,
      4 happy, 5 angry, 6 worried) -> `svg_puppets/pup.sh` (only its limb layers `arm*/leg*.svg` and joints are used now) ->
      `svg_puppets/meta.py` -> **`sheet_heads.py`** (`svg_puppets/heads_all.sh`, spec in `heads_spec.json`, eye / mouth
      pieces found by `heads_auto.py`) -> `heads_merge.py` into `src/HATE/chars.json`.
      `sheet_heads.py` writes each whole head (vector outline + ink over the drawing's own colour), a headless torso per
      pose with the collar closed, and small patches cut from the SAME head: blink, closed / half / open mouth.
      Heads are laid on the pose by silhouette overlap with the chin pinned; one tilt for all heads of a pose.
    - Faults to look for in its sheets: a patch's rectangle showing as a thin line (patches fade over their own border:
      never a hard edge, never black under them); old outline arcs or whiskers beside the collar; the old hair ribbon
      showing under the new one; striped collar fill (`paint` in the spec: a polygon + colour, or null = cut away); a head
      cut in half by its glasses; an angry blink that bites the brow (`noblink`).
    - `HC.tsx` acts them: expression -> drawn head, 1-frame swap with a small squash about the chin (the head never slides),
      silent mouth = as drawn for the first beat, then shut; talk, blink, walk, gesture, sweat / vein / tears. View the
      `HateCast` sheet (silent AND talking) for every new character at full size on a dark red background, next to the
      user's own sheet. `HKit.tsx` holds the vector props (Hate-O-Meter, trapdoor, bars, columns, bank, map, stamps).
    - **Staging faults found in the still review (check each of these first):** a push-in that cuts the OTHER person's
      face (at zoom z the frame shows 1920/z px: either fit both faces, or go close enough to leave the other out);
      actors standing ON a plate's foreground table or behind a desk that hides the face (redraw the desk with `FG`,
      raise the actor); microphones painted into the plate showing beside the actor's shoulders; coins, letters or
      papers whose arc crosses a face (draw them behind the actor, or route them below / above); a label wider than its
      plate; the light beam missing on a shot's first frame (`Beam at={-30}`); `Q` must pass its children on.
    - `wd()` throws when the word is not in the line, and numbers are digits there ("1796", "4"): check every
      `wd(i,"word")` against `ep/<k>.json` with a script before the first still.
    - Review order that worked: a still every 1.5 s -> fix -> frames a-1 / a / a+1 of every cut -> full-size stills.
    - **Faults only the full-film sheet showed (every 12th frame of the raw render):** Quill at x 260-330 held half-cut
      after a push-in (for a small push keep the camera centre x <= ~880; for a close-up leave him fully out); a year
      caption (outside the camera) landing on a forehead when the camera pushes in (end it on the push word); heads
      touching the top edge on vote columns (`unit` <= ~5.8 for 71-73 votes). Check each shot at its LAST zoom + drift.
    - **Re-framing after a head change:** new heads can be taller than the old ones, so re-check every push-in for a cropped
      crown, every title / door sign above a head, and faces inside screens or panels (keep z <= ~1.45 on these heads).
    - **Fixing shots after a full render:** render only those ranges (`--frames=a-b --muted` to `patch/a-b.mp4`), then
      `scripts/splice/splice_encode.py` (trim + concat by frame number) and `splice_check.py` (every patch must match).
      Do not splice with `overlay` + `enable`: it silently kept the old picture. Always look at the changed shots in the
      final file, not only in the stills.
    - 1080p delivery: crf 17 with `-maxrate 8500k` = 308 MiB for 5 min; crf 16 without a cap gave 543 MiB (too big to send).

68. **HAND-DRAWN packs: keep the pen (`src/HATE/`, third build; scripts in `scripts/hand_puppets/`).** The user re-drew the whole
    pack as wobbly felt-pen art because the traced version was "too sharp". How it is built now:
    - `hand_up.py` = 4x master of the ORIGINAL png: half plain enlargement + half cartoon SR for the ink line only; the fill
      colour comes from the drawing itself right up to the line (the SR model paints a pale glow beside every stroke: if a
      light ring or a faint double line shows inside a fill, that colour step is broken). Never use the pack's
      `Scalable.svg` / character `8K.png` (dashed outlines, black specks) - open them at 3x and look before believing them.
      Loose lettering and rules on the sheet are dropped automatically (pieces with ink but no colour).
    - Nothing is traced: `sheet_heads.py` / `sheet_puppet.py` write WebP layers (`public/hate/hc/`, `ext: "webp"` in chars.json).
      Order: `all.sh` -> `parts.py` -> `auto.py` -> `fix.json` (corrected eye / mouth numbers, ribbon points) -> `spec.py` ->
      `build.sh <Char>` -> `merge.py <Char...>`; plates and props: `install.py`. SR with `SR_THREADS=1`, 3 jobs side by side.
    - Hands drawn as a blob count as body unless only the big pieces are the core (arms then never move): check the printed
      `limbs [...]` shows armL / armR for every standing pose.
    - **Everything on screen must look drawn by the same hand:** graphics built in code (doors, columns, cups, tickets, bars)
      go inside `<Hand>` (small displacement + 1 px softening; `Pop` does it itself). Put `<HandDefs />` once in the Svg.
    - A re-drawn pack usually keeps each plate's layout: put old and new plates side by side first; if they match, the
      staging, foreground cut-outs and camera keys carry over and only the art is swapped.
69. **EYES ACT ON EVERY CHARACTER, ALL THE TIME (user: "eye blink and eye expressions are important, add that as well").** Worked
    example `src/HATE/HC.tsx` (`acting`, `Eyes`), `src/HATE/acting.ts` (blink clock) and `src/HATE/Quill.tsx`.
    - `sheet_heads.py` cuts the drawing's OWN pupils (`l`, `r`), brows (`p`, `q`) and a lid arc in its pen width (`k`) out of every
      sheet head and paints them out of the head; the puppet puts them back as loose layers. Nothing is redrawn, so eyes can
      move without the face changing hand. `room` = how far a pupil may travel before it meets the nose, brow or face edge.
    - **Blink clock: ONE blink per character every 6-8 s (user: "don't make eye blink too often, keep them once in 6 to 8 sec").**
      The clock runs over the whole film (not per shot), single blinks only, never two people on the same frame: 1 f half, 3 f
      shut, 1 f half. The same clock drives Quill. Never go back to the old 2 s clock. A blink may also hide every change of expression (except into shock, where the eyes pop open).
    - **Gaze:** held, then a 2-frame jump. Neutral / happy look at the partner with side glances, worried eyes dart every 19 f,
      sad eyes sink, angry eyes lock on, shock stares dead ahead and trembles.
    - **Shape:** shock = pupils 1.26-1.5x and brows up; worried 1.1x; angry flat and brows down on stressed words; smug half
      lid + one raised brow; talking = both brows lift on stressed words. Every change starts with a take (big, settles in 11 f).
    - Quill's eyes are drawn over his pose (`G` in Quill.tsx holds pupils, lens circles and the lid line per pose): same blink
      clock, glances, wider on stress. A new pose needs its numbers there first or he will not blink.
    - **Pupil touching a brow (angry heads):** give both pupil centres as `pt` in `fix.json`; if the brow still shows a notch when the
      eye moves, use `at` for that head (eyes stay in the drawing, no blink): a glare holds. Look at `eyes.py <out> <Chars>`
      (rest / shut / right / left / wide / narrow for every head) before any render.
    - **New plates move the foreground edges:** re-measure every `FG` polygon on a grid of the new plate (a strip of wall showed
      above the desk; Burr sank behind the bench). No lone hand may stick in at the edge of a close-up: `Hide` the actor
      while the camera is in, or bring the whole actor into frame.
    - Stop a render by the pid of its `node .../remotion` process, and check it is gone before starting the next one: two at once
      halve the speed and write the same file.
70. **Two last checks on a finished film (both found faults that every-12th-frame contact sheets had missed).**
    - **Edge strips:** left and right 240 px of a frame every 42 f side by side (ffmpeg crop + hstack + tile, 60 pairs per sheet):
      any hand, hair or sweat drop alone at an edge while the camera is in = wrap that actor in `Hide` for the push-in.
    - **Collars:** crop chin to waist of every character x pose on a flat pink ground. `sheet_heads.py` fills the collar with a
      hull that can swell out beside a three-quarter chin (Clinton pose 1: a white scrap on the shoulder). Cut it with `paint`
      in `fix.json` (ink band first, then `null` outside it), and list ALL poses of that character there.
    - Repair by re-rendering only the changed shots (`--frames=a-b --muted`) and splicing them in one ffmpeg `concat` filter.
71. **THE BODY ACTS, AND EVERY PART STAYS ON (user: "animation is not up to the mark", "body parts must be attached to body,
    properly").** v3 of the VP film had living eyes on dead bodies: two arm drawings per man, no elbow, props floating beside people.
    Frame strips of the reference beside ours showed it at once; do that comparison BEFORE calling a film finished. Worked example
    `src/HATE/Body.tsx` + `HC.tsx`, frames 0-1259 of `Hate1`; gesture sheet = composition `ActTest`.
    - **Arms are jointed:** the sheets draw limbs as plain pen strokes, so `Body.tsx` draws them in the same pen: shoulder, elbow,
      wrist, fixed bone lengths, a hand per gesture (rest / open / point / fist). They never stretch.
    - **Gestures are two letters, back arm + front arm:** D down, H hip, N behind the back, S spread, U thrown up, G palm up, P point
      at partner, I finger up, F shake fist, V clenched, O stop, W wave, T heart, X folded, M rub hands, C chin, K cheeks, B forehead,
      R hold paper, L write. `act={[[frame, "HP"], ...]}`; with no `act` the director picks from feeling + voice. **Hand-direct
      every speaking shot, a new gesture on the motivating word, 2-4 per shot**; the director is only for bit parts.
    - **Timing:** wind-up 1 f, travel 3 f, past the mark, settled by 7 f, then HOLD with small life. Never keep one pose > ~2 s in a
      close-up; give the last pose a second beat.
    - **The whole figure moves:** lean from the hips per feeling, weight from foot to foot, a hop on shock / joy, head tilt. The feet
      stay planted (the legs shear to follow the hips).
    - **More faces:** `shock` = white saucer eyes, `ouch` / `laugh` = "> <", `side` = narrow side-eye. Use `side` for doubt and spite.
    - **Props live in the hand:** `hold={{ b, f }}`, drawn under the fingers and upright. Nothing hovers beside a person. People face
      what they react to (Nixon faces the television).
    - **Behind a lectern or desk** raise the actor until the shoulders and both hands show, else the acting is lost.
    - **Attachment is measured, not eyeballed:** `python3 .claude/skills/2d-animation/scripts/hand_puppets/joints.py --write` after any
      new or re-cut character: shoulders rooted >= 14 px inside the coat (`limb.sh`), hips inside the hem, chin resting in the collar
      at every head and tilt (the puppet seats the head 8 px deep plus 0.9 px per degree; tilt capped at 14). Must print `0 FAIL`;
      then look at `ActTest` for every character.
    - **How an arm crosses the body:** upper arm BEHIND the coat (it grows out of the shoulder), elbow locked just OUTSIDE the coat edge
      (`limb.el` / `eh`, measured by joints.py), only the forearm in front. An arm that starts on top of the cloth, or a forearm whose
      elbow lies inside a wide coat, looks stuck on (seen on Adams and Jefferson at full size, invisible on a contact sheet).
    - Forearms folded over a dark coat get a thin grey edge on their inner part (`fold`, X / T / M only); a full edge reads as a pale rim.
    - **Old face for one frame:** an image whose React key stays the same while its file changes is not awaited, so a frame can keep the
      previous expression (4 frames in the 42 s test). `SImg` now keys itself by file. After every render run
      `scripts/glitch_frames.py <new.mp4> [<old.mp4>]` and look at each listed frame (talking mouths are listed too, that is normal).
    - **Bodies touch their furniture:** the foreground polygon starts exactly at the wood's top edge (a strip of curtain showed between
      suit and lectern), and a knocked-down man lies ON the floor with a shadow, not at waist height.
    - Quill acts with his body too (`Quill.tsx`): leans into stressed words, rocks, hops on a new pose (`popAt`). Change his pose with
      the line (side glance on bad news, scoreboard on the number).
    - Before a long render: a 15-45 s test with speaker, listener, a held prop and a physical action, approved by the user.
72. **BODIES EXACTLY AS ON THE USER'S SHEET; CALM ACTING (user: "the head looks detached from body, arms are long till foot, keep them
    according to sheets", "in the first scene you gave too many unnecessary expressions, make it according to scene").**
    - **Order after any re-cut:** `seat.py --write`, then `joints.py --write` (0 FAIL), then the all-characters `ActTest` pages.
      `seat.py` measures from the sheet: arm length shoulder to finger tip (218-310 px, never a guess: the old arms were ~385), its
      hanging direction and pen width; it writes `torsoc.webp` (torso without old arm stubs and collar corner spikes) and finds each
      head's seat (`fit.dx/dy`) so the jaw sits in the collar with no gap at tilts -8/0/8.
    - Hands of a standing man end at the coat hem. Gestures scale with his own arm (`reach`), never beyond it. A prop that needs a
      longer arm uses the sheet's own holding pose (Jefferson writing = pose 2), not a stretched arm.
    - Not too deep either: collar, cravat or tie stays visible under the chin (dy weight 13).
    - Compare every character with their sheet side by side BEFORE rendering, not only one hero character.
    - **Expressions follow the line.** Default: one expression per beat, arms down, blinks and small head moves. Change the face only
      when the line gives that person a reason, at most 1-2 changes per shot; never happy -> side -> shock -> grin inside one sentence.
      A deadpan man stays deadpan (Eisenhower: neutral all through, one look aside to think, one shrug on "I don't remember").
      Sweat, vein and shiver only on the peak beat. Listeners listen.
    - Shorter arms / lower heads move everything that was placed by eye: re-check ropes, tables, seats, trophies, close-up framing
      (one still every ~2 s of the whole film) after any body change.
    - **Idle motion eases from the previous value to the next, never from 0.** `hash(cycle) * ease(phase)` snaps the head to 0 for one frame
      at every cycle start: a 4 px twitch every 47 frames on every character. Run `glitch_frames.py` (then `where_changes.py <mp4> <out.png> f1 f2 ..`) on a finished range before
      rendering the rest, and look at where each spike is (only a scripted `shiver` may alternate frame by frame).
    - Walking hands stay visible beside the coat at mid-stride; hair never touches the frame top in a close-up; code-drawn props
      (`Hand` filter) stay as sharp as the characters when the camera is close; smoke is one solid outlined puff, not see-through circles.
73. **ADDING MANY CHARACTERS AND MANY MINUTES TO A HAND-DRAWN FILM (HATE parts 2-4).**
    - Cutting order: `parts.py` -> `split.py` (two heads drawn touching: smooth cut, the cut edge inked) -> `auto.py` (eye / mouth guesses)
      -> `fix.json` by hand -> `spec.py` -> `build.sh` -> `merge.py` -> `joints.py --write` -> `seat.py --write` -> `joints.py --write`
      (0 FAIL; the first joints run gives new arms their shoulder, which seat needs).
    - READ every `<Char>.p.png` check sheet. Seen there: a second head behind the new one = a pose whose face is cut in two by its
      glasses (give the pose `"at": [x, y]`, a point on the half with the chin) or a bonnet in several pieces (`"add"` a point on each);
      a mouth hidden by a moustache = `nom` / `{"poly": ..}`; a head drawn facing left among right-facing ones = mirror the cut PNG.
    - Scenes: `mk(D).sh(line | [line, "word"], amb, sfx, (w, d) => ..)` and the shared pieces in `src/HATE/Set.tsx`; every cue is a spoken word.
      Check all words, sfx, amb, props and plates by script before the first still.
    - `COMP=<id> N=45 node sweep.mjs <dir>` (copy to the repo root as `_rsweep.mjs`) renders one small frame every 1.5 s of a whole part in about a
      minute; `sweep_sheet.py` puts them on contact sheets with the words being spoken. Look at ALL of them before the full render.

74. **Finishing a long hand-drawn film (VPs who hated, parts 2-4): what the contact sheets caught.**
   - **Blinks: one per 6-8 s for every character and Quill** (user), never two people at once (`acting.ts closedAt`).
   - **Close-ups go through `cn()` / `cu()`** (Set.tsx): they never let the camera sit so low that the hair (`crown()`, the tallest head) leaves the frame.
   - **People at the sides of a push** (Hate-O-Meter, toasts, map shots) are hidden from the FIRST frame of the push to the end of the pull-back, or the push is dropped to 1.0-1.05: no half faces at the edge.
   - **Podiums**: actor y = 795, k = 0.62 behind plate 24 (shoulders and tie visible). At the rostrum the FG polygon must reach the frame bottom, or coat and legs show under the desk.
   - **Lettered prop in a flipped actor's hand**: counter-flip it (`scale(-1 1)`), else PARDON / BRITAIN print backwards.
   - **Names**: `NameC` and `Ticket` shrink long words (EISENHOWER, ROCKEFELLER). Year captions stay clear of the hair: lower or shrink the actor.
   - **Cloud / sheet pictures** clip their people to the shape: no legs hanging out.
   - **Nothing in a mouth.** Garner's sheet draws a cigar in his mouth on every head; on screen it read as "a brown stick attached to his mouth throughout" and the user rejected it. `hand_puppets/no_cigar.py <pristine h dir> <out h dir>` paints it out (skin + the head's own mouth line). Check every sheet for things in mouths and remove them; no fist or prop resting on lips or chin either.
   - Render with `scripts/render_full.mjs` (copy to the root as `_rfull.mjs`): one bundle, resumable 1500-frame ranges; `AUDIO=1` gives the sfx-only wavs that are laid under the ONE master voiceover.

75. **FEET ON THE REAL FLOOR, NO LOOSE FURNITURE (user, 16 screenshots of the finished film: "characters are standing on furniture, in senate on desks, chairs appear in senate and character is placed"). Always apply.**
   - The user's plates are full rooms: desks, benches, sofas and plinths fill the bottom third, exactly where a full-figure actor's feet land (y ~ 1000). Never place an actor before looking at what is painted under the feet. Either stand them BEHIND the piece (redraw it in front with `FG` + a polygon) or open the floor.
   - `hand_puppets/open_floor.py <bg dir> <out dir> [plates]` repaints 01 02 04 07 08 10 11 17 18 20 24 27 with open floor as `<n>f.jpg` (same colours, line and grain, the user's originals untouched); `plate(n)` in HKit uses them. A new plate gets the same treatment before its first shot. On plate 10 keep people at x >= 440 (column base).
   - **No chairs or other loose props dropped into a painted room**: use what the room has, a light beam, a drawn sheet, or a thought `Cloud` (`Crown`). Vote columns: the man stands on the floor BEHIND a low vote box (`Column`), never on top; votes on a painted podium are `Rosette`s.
   - **Foreground polygons follow the object's own outline** (a loose polygon round the hotel telephone cut a patch of sofa out of the coat). View the object at 4x with a grid and trace it.
   - No seams in repainted floors: one fill from wall to wall, ink line on every edge; look at the plate at 150 %.
   - **Every sweep is read three times: faces, then FEET, then PROPS / MOUTHS.** The faulty film passed every face check because nobody looked at the feet.
   - **Nothing in the plate may touch a head like a prop.** On ranch plate 12 the porch-roof tip ended just behind Garner's ear at x = 620 and read as a stick stuck to his head: keep him at x <= 560 (the roof reads as a roof) or >= 1040. Check roof tips, poles and lamps beside every head.
   - 4K: `SCALE=2 PRESET=veryfast STEP=300 CONC=3 node _rfull.mjs <dir> ...`, two jobs with their own folders on 4 cores; the delivery encode is separate (High@5.1, 2-pass).

76. **YouTube thumbnail = three comic panels (user's reference, worked example `src/HATE/Thumb3.tsx`, comp `HateThumb3`).**
    - Three framed vertical scenes with thick black dividers. Each has ONE big figure (face about half the panel), a real
      set behind it, one telling prop at the front (wanted poster + pistol, rope, TV) and a caption of 3-4 words in
      Luckiest Guy, pure white with a thick black outline, on two lines at the top. The third caption sits on a tilted black card.
    - Pick the three strangest TRUE beats of the film and check each caption against the script lines. Never show a
      false score or a claim the film contradicts (the film says JFK told his staff to respect LBJ).
    - `Cel` (hard shadow down the right side) gives the figures comic depth. Draw thin props outside it: their offset
      alpha leaves nicks on the face. Lettering goes above `Svg`'s vignette or the white turns grey.
    - Feet on the floor and no covered faces here too. Check at 320 px wide and at 100 % in 4K; export 1280x720 JPG + 4K PNG.

77. **Thumbnail round 2 (user: "looking too crowded, make it good, like the image i showed"): supersedes the staging and art of
    the rule above. Worked example `src/HATE/Thumb4.tsx`, comp `HateThumb4`.**
    - ONE person + ONE prop per panel (Burr + smoking pistol, Jackson + rope loop, Nixon + dead bulb), a plain two-colour
      background, and an EMPTY top quarter that holds the caption. No second character, poster, TV, veins or sweat.
    - The art is detailed comic drawing, not the film's puppets: FLUX.1-schnell on this machine (`scripts/flux/run.sh`, free,
      Apache-2.0, ~4 min per 640x1088 picture; needs 11 GB of disk). Prompt opener that gives the look: "Bold comic book
      illustration with thick clean black ink outlines, flat cel shading with crisp dark shadows, fine ink wrinkle lines on
      the face, vivid saturated colors, editorial cartoon style". Describe the likeness, one prop, a plain background.
    - Draw 2-4 seeds per panel and choose. Usual faults: hair too high (open the top by repeating the first row,
      `example_cleanup.py`), scribbled fake signatures, background lines running into a prop, blobs at line ends, wrong-era guns.
    - Enlarge 4x with `sr_cartoon.x4`, then check faces at 100 % in 4K and the whole at 320 px.

78. **"Presidents Who Almost Died in Battle" (`src/PB/`, comp `Pb1`, 0:00-3:04): new pack on the hand-drawn puppet kit.**
    - Kit: `src/PB/PKit.tsx` (riders, soldier columns, bullets, holes, muzzle flashes, score board, date tag, measure marks) on top
      of `HATE/HC`, `Set`, `HKit`. Shots end where the next line begins; the ep JSON is `src/PB/ep/pb1.json`. Next part starts at
      "Robert gets sick" (after line 53).
    - Cloth sleeves: `sleeves.py <Char..>` after merge.py. Then joints, seat, joints, `keep_old.py` (puts back every older character that
      the joint pass changed), and LAST `NF=<dir> neckfix.py --write`: erases left-over bits of the old head (a second ponytail),
      paints a real neck where a head tilts away, and closes raw cut edges at the collar with the sheet's black line.
      `neck_check.sh <n..>` (comp CastTest) shows every neck at 4K size: LOOK at it before building shots; small sheets hide this.
    - Horses and marching redcoats are rigs cut by `pb_props.py`: a round "ball joint" at each hip + the body cut 9 px wider, keep
      only the largest component, so legs never leave flecks or gaps. A rider is HC `legs={false}` on the saddle.
    - Bullets pass ABOVE the hair or at chest height BEHIND the people. A streak at face height reads as something in the mouth or nose.
    - A general marches IN FRONT of his column: rows drawn first, the lead person last, no soldier under him (extra legs) and no
      musket across his face.
    - `w(line, "word")` finds the FIRST match, and "different" matches "differently": pass the occurrence `w(6, "different", 1)`.
    - Hide Quill (`Hide from/to`) before any push-in that would crop him; hide the date tag before a close-up.
    - Counter rule from the script: Washington 04, stays 04 for Monroe ("DID NOT MISS"), no counter and no jokes for Jackson.
    - Scars belong to a moment: `Andrew_Jackson_Boy` (no scar) before the sword, `Andrew_Jackson_1781` after it.
    - Check with a sweep every 20 frames (`COMP=Pb1 N=20 SCALE=0.35 node _rsweep.mjs <dir>`, about 4 min for 3 min of film), then
      `sweep_sheet.py <dir> 20` (30 per sheet, time labels).
    - **Look at every face of the FINAL file at 100 %, not only the contact sheets.** Two faults passed every small sheet here:
      a second jaw behind Riker's bent head (the torso layer still had the old face) and pale gaps in young Jackson's hair.
      Bent action poses (kneeling, lying, head far down) use the sheet drawing exactly as it is: `PKit.Whole f=".../body.webp"`.
      `hairfix.py <pz_dir>` puts the real hairline back when a hair strand was cut as the "eyebrow" layer: suspect any `p`/`q`
      box in chars.json wider than 230 px, taller than 115 px, or more than 150 px above the eye.
    - `ffmpeg` inside a `while read` loop eats the list: always `-nostdin`, or the crops come from the wrong frames.

79. **Corrected character sheets ("V2": compact torso, thin black line arms and legs, twig fingers) for a film that already exists.**
    - Same cut pipeline, but NO `sleeves.py`, `neckfix.py` or `hairfix.py`: the arms on the sheet are plain black lines. Touching
      figures on a sheet are parted first with `v2_gapsplit.py` / `v2_prep.py`. Last step `keep_old.py <re-cut names>`.
    - `fix.json` keys: `"hold": [polygon..]` keeps a thin arm or prop beside the head exactly as drawn in an action pose (the head
      cleaner ate Braddock's pointing arm and the officer's sword arm); a `paint` colour with 4 numbers `[r,g,b,255]` is a solid patch
      (closes a neck gap), 3 numbers only tints, `null` erases.
    - **Raw collar edges:** the torso is patched where the old jaw was, and the end of that patch can stick out beside the chin (a pale
      wedge, a black spike). `collar_compare.py out.png <Char>:0:x0:y0:x1:y1` puts sheet and torso side by side on a grid; paint the
      spike `null` and redraw the line in black. Look at the collar of EVERY character at 4K.
    - **Everything measured on the old drawing is wrong after a sheet change:** holes and red rings on the coat, portrait crops on
      cards, sweat drops, foreground cut-outs of a plate (LOG). Re-measure each with `grid.py`, then a full-size still of every shot.
    - Muted new plates keep the old floors within a few px: measure the shift old -> new before moving anybody.
    - After every re-cut list the `p`/`q` brow boxes again: V2 Jackson had a hair strand cut as the brow in heads 4 and 6 (pale line in
      the hair, seen only at 100 % in the FINISHED file). `hairfix.py <pz_dir> Char:head ..` repairs named heads. Run it last.
    - A pole, spire or branch of the background may not rise out of a head in a close-up: move the person sideways.

80. **ARMIES ARE CHARACTERS (user: "do proper animation of army men and all others"). "Battle", first 7 min, comp `Pb7`.**
    - Every soldier comes from the pack's own soldier sheet and is a puppet: `src/PB/Army.tsx` `Sol` with
      `acts={[[0,"march"],[h,"aim"],[h+8,"fire"],[h+34,"aim"],[t,"fall"]]}`; whole lines with `Ranks`. March = legs swing and the ground
      covered equals the stride; run = jogging or sheet run pose; aim = sheet kneeling pose; fire = flash 2-3 f, recoil, smoke puff; fall =
      tips over, dust, arms loose. Never a whole sheet drawing with several men on it (Braddock + two redcoats looked frozen).
    - **Muzzle reach:** the barrel ends 290-376 px ahead of the man's x at k 0.4, 470 px at k 0.5. Keep the next man, horse or face outside
      that, or the flash lands on him. Fallen men tip backwards over the man behind: `low` keeps the loose arm off his face.
    - Stagger a line: different start frames, step phases and fall frames; never everybody in the same frame.
    - **Horses:** gallop rig only while moving; the frame the horse stops, swap to the standing drawing (no horse frozen in mid-stride).
      A rider standing in the stirrups shows both legs. A ball that passes under a rider is drawn behind him.
    - A letter or paper held against the chest vanishes behind a long beard: hold it out in front (`HE`).
    - A bearded sheet head without a talking mouth needs the mouth window cut in the beard; Monroe has no angry head (use `n`).
    - Big number + small word below it: leave 0.7 x the number's font size between the two baselines, or they touch.
    - Check order: whole-film sweep every 20 frames -> fix list -> stills of ONLY the touched moments -> 4K face crops
      (`scripts/faces_png.py <stills dir> <out dir>`: every skin blob near 1:1) -> full render -> every face of the finished file at 100 %.
    - Frozen-horse check on the finished contact sheets (every 11th frame): the same mid-stride legs in 3+ neighbouring pictures = bug
      (Owen, Grant on the boat). Swap to the standing drawing of the SAME horse colour; a stumbling drawing rocks with `Totter`.
    - Impact on metal or a head = `blast` (yellow spark). The `hit` prop is a brown dirt splat, only for the ground.
    - Make the small copies and contact sheets from the 300-frame chunks BEFORE the long encode; redo only the chunks that change.
    - A row marching BEHIND a big foreground character passes its ribbon over soldiers' eyes and its fist over their chins
      (Washington + Braddock). March the row in, halt it at x positions with clear space around each foreground figure
      (Sol acts march -> stand, x = target - n * marchV), and check a 100 % crop of the soldiers' faces, not only the leads'.

81. **DIFFERENT PEOPLE MUST HAVE DIFFERENT FACES ("the characters still looking same"): the V4 pack, whole-head puppets.**
    - Before building with ANY pack put the leads side by side at the same height and look honestly at face outline, nose, eyes, hair
      colour and hair line. Three presidents from one template = tell the user at once, before the render, not after it.
    - V4 heads (long face, ear, own eye drawing) are NOT cut into loose pupils and brows. `scripts/hand_puppets/v4_heads.py` +
      `v4_build.sh <char>` keep each expression head WHOLE and add small patches of the same sheet drawing (closed `k`, half `h`,
      gaze `r`/`l`, brows up `u`, mouths `c/m/o`); `HC` shows one patch at a time (`H.v4`). Nothing of the face is redrawn.
    - `v4_build.sh` deletes the old one-off pose folders: grep the film for `p={n}`, `Sheet n=`, `Pr n=` of the old pack and restage those
      shots with pose 0 + a prop (raft + man = `RaftMan`, scabbard, plank, blanket), or an old face comes back for one shot.
    - Things drawn ON a coat (holes, rings) are placed with `coat(char, u, v)` (fractions of the coat), never by fixed coordinates.
    - Soldiers without a kneeling drawing aim standing: `act="JQ"` (J = hand at the trigger, Q = hand under the barrel); the barrel must
      touch the front hand, checked on a 4K crop. A raised fist next to a levelled musket looks like a mistake.
    - `asleep` on `HC` keeps the eyes closed (ill, sleeping). A sad face lying on its side reads as angry; closed eyes do not.
    - A scar or wound stays in every later scene (young Jackson after the sword cut = `AJ81`, not `BOY`).
    - **Battle staging, found only on the every-10th-frame sheets (check these on stills before a full render):**
      a cannon always has a gunner; bullets (`Ball`) are drawn BEFORE the men, so they pass behind faces; mixed rows are drawn in one
      list sorted by floor line, or a back man's hand lands on a front man's face; an army enters from off-screen inside `<On at>`, or
      its shadows lie on the ground before it comes; a man who falls keeps head and body in the frame (`Sol lift`, larger x); a prop held in the hand
      starts at the hand and leads AWAY from the beard; a horse close-up shows the hooves or is cut clearly at the body.
    - Never delete a finished piece while a render runs: the running job would redo it with its OLD bundle. Wait for its `ALL`
      line, then delete the piece and start the next pass.
    - **Never cut anyone at the ankles.** A medium close-up has two legal framings only: the whole figure (hair to feet, picture bottom kept:
      `lo(at, z, x)`, z <= ~1.2) or a tight one that ends inside the coat (z >= 1.5). `cu()` in `src/PB/PKit.tsx` enforces both; use it (not
      `Set.tsx`'s) in new films. Check with one still every 45 frames of the whole film, looking only at the bottom edge.
82. **"CHARACTERS WERE TOO STIFF, AND NOT LOOKING GOOD": V5/V6 hand-drawn sheets and the living body (`src/HATE/V5.tsx`, `HC5`).**
    - A new sheet is cut with `scripts/hand_puppets/v6/`: `build.py` (parts from the 1:1 sheet, never from a traced SVG or an `8K`
      enlargement), `gaps.py` (paper left between limbs), `elbow.py`, then `put.py` (installs in `public/hate/hc` + `chars.json`).
      Soft edge, line wobble and paint grain stay exactly as drawn; the face is always the sheet's own head.
    - **What made people look stiff:** one act string for a whole shot froze both arms, the knees never bent, and nothing followed
      through. Now every gesture letter also moves the body (`BODY`: lean, drop, hip, shoulders, knees), weight shifts from leg to leg, and
      `direct({live})` changes a calm stance to a sibling stance every 1.5-3 s (`NEXT` in `Body.tsx`), never within 20 frames of a
      directed act. Riders shift too, and a standing horse breathes (`breathe` in `PKit.tsx`).
    - **Life goes into body and arms, not the face:** expressions still change only on the motivating line, a blink every 6-8 s.
    - A close-up of a rider or a two-shot: look for elbows that show behind a head with the hand hidden (T, B with a beard): use E, H or S.
    - A person who "lost his hat" while his drawing still wears it = cut to the hat alone. Never two hats.
    - A raised single finger (`I`) reads as a rude sign at film size: use G (open palm) or F (fist).
    - A helper never stands in front of the face of the person he helps; a gun never crosses a letter someone is reading.
    - Check order that finds everything in ~10 minutes: half-size draft of the whole film in two processes
      (`SCALE=0.5 CONC=2 node _rfull.mjs`), `v6/pair.sh` (every 9th frame, film frame numbers on each picture), fix, stills, then 4K.

83. **Moving features must come off the face WHOLE (V6 full-size check).** On three-quarter heads the far eye is drawn touching the
    nose line or a brow. The cutter took a bite of that line along with the eye, so each glance tore the nose (both Washingtons,
    Jackson 1815, Braddock, King George). Before any 4K render of a new pack:
    - `hand_puppets/v6/eyechk.py <dir>` (every head at 4 gazes) and `browchk.py <prefix>` (brows raised / lowered): look at every
      sheet. The nose, the brow and the outline must stay complete when the eye or brow moves, and no leftover arc may stay behind.
    - Fix with `eyefix.py`: give the line its ink back in the base head, make the eye its own full oval, wipe leftovers to skin,
      update `E` and `eyes` in chars.json. Measure with `eyegrid.py`. Never fix it by freezing the gaze.
    - A hair lock can be mistaken for a brow (Virginia_Provincial head 5): bake it back into the head and drop its `B` entry.
    - Stop a render with `kill` and then CHECK it is gone (`pgrep`): `_rfull.mjs` ignores SIGTERM and restarts its browser.
84. **Nothing crosses a face: look at the WHOLE film every 2 s at 640 px or larger, before the 4K render.** Small contact sheets hid
    a pointing hand on a soldier's cheek, a raised finger over a man marching past, a bayonet over Monroe's cheek, a hand over a lying
    man's eyes, a letter behind a rifle barrel, and lettering over an arm.
    - `P` (point) reaches 312 units forward: never use it when somebody stands within ~400 px in front; use `V`, `H` or `T`.
    - `Ranks` with `flip` draws right to left, so each musket passes BEHIND the next man's head.
    - Whoever drags or tends a lying person is drawn before them, with the hands hidden behind the head, never over the face.
    - A slide or jump lifts the rider: go back to zoom 1.0 before it starts, or the head leaves the frame.

85. **Collars and joints, checked at 100 % (battle film V6).**
   - The strip of cloth behind the chin continues each column of the drawing exactly as it is just below the seam
     (`hand_puppets/v6/build.py`; `nd` = how deep below the seam the colour is taken, `fy` = no gold stripe above a shoulder
     board). A flat "median colour" filler left stepped yellow/white fragments under every beard and chin.
   - Never rotate a limb that was cut out of a body along a polygon: the cut opens into shards. `horse_twist.py` splits the
     drawing by its own ink lines and turns every leg by a TWIST about the hip (0 inside the joint, full one thigh further
     down), baked per 2 degrees into `public/hate/pr/run`. Lines run unbroken from belly to hoof.
   - Before a full render, crop necks, shoulders, hips and animal legs at 100 % from a 4K still, on moving frames too.

86. **Flicker check on every render PIECE before the encode, and what it caught (battle film, V6).**
   - Run `scripts/glitch_frames.py` on each piece as it lands, not only on the finished film (it saves a whole encode). Any
     spike inside a shot must be explained: diff two neighbouring frames and look at WHAT moved.
   - **A random seed must never come from an animated value.** `HC5` seeded its idle, glance and arm offsets from `x`; a
     rider on a standing horse has an `x` that breathes, so the whole rider trembled by a few pixels on every frame. The
     rider now passes a fixed seed position (`ride[2]`).
   - **Look at arms at 100 % in every shot**: a hand over the forehead ("B") on a tall-headed character ends behind the
     neck; a hanging arm of a lying body sticks up through the blanket; an arm behind a raft tube shows only as pieces; a
     raised arm of a fallen man must not cross the face of someone behind him; a sword grip sits IN the hand, not past the
     fingertips.
   - **Swapping a rider for the same person on foot:** `Rider down={d}` stays visible until frame d + 9, so the next drawing
     starts at d + 10, or the person appears twice for one frame. The dust cloud is drawn AFTER the person, and a short
     `Slide` carries them from the rider's last position to the next one (no jump, no cut-off waist).
   - **Top-edge check on the finished film:** scan the first pixel rows for near-black runs (character ink). It finds every
     close-up where hair, a hat or a wig touches the frame top.
87. **Battle film, full 18:42 (user: "use svg for characters, heads are not set perfectly, walking is like limping, add horse riding sound, complete video").**
   - **All character parts are SVG** (`public/hate/hc/<char>/0/t.svg`, `h/*.svg`): torso and every expression head are traced from the
     user's own sheet and stay on the sheet's own chin-to-collar offset. Never re-seat a head by eye.
   - **Walk without a limp:** both legs run the SAME curve half a cycle apart, the body dips twice per cycle by the same amount, travel
     per step = stride. Check with a strip of every 4th frame (`Strip5`, `Army5`); left and right steps must mirror each other.
   - **Hoof sound is automatic** on every `Rider`/`Gal` that moves (walk / trot / gallop by `gait`; `scripts/hoof_sfx.py`). It is
     played as plain 210-frame clips end to end: a looping `<Audio>` has to load its length first and hangs stills.
   - **Fast stills:** `COMP=<id> SCALE=.5 N=3 node _rq.mjs <absdir> f1 f2 ...` (`scripts/fast_stills.mjs`; one bundle, 3 browsers,
     ~60 frames in 50 s). View every line at .3 and .72 of its length, not only one point per line.
   - **A page error leaves a stale or missing still:** a wrong anchor word in `w(i, "word")` throws for the WHOLE film. Before any still,
     check every `[line, "word"]` and `w(line, "word")` against `ep/<k>.json` words ("anti-aircraft" starts with "anti").
   - **Board with many taped notes:** `PKit2.Board3` (board on top, one strip per item below it), never tags laid over the tape.
   - **Things held must touch the holder:** paddle shafts reach the hands, a towing strap ends in the teeth with its last piece drawn
     OVER the jaw, a fire never sits where a hand hangs, a hit star sits beside the head, never on the face.
   - **Bearded characters: look at the coat under the beard.** The torso behind the head is filled in by smearing colours upward; under a
     beard that smear can show (yellow streaks at the collar of Thomas and Garfield). View every torso SVG on its own and paint the visible
     band in the plain coat colour, closing the shoulder boards with an ink line.
   - **A rider who stops:** swap the galloping horse for a standing one (`hwhite`, `hbrown`...) on the stop frame, never freeze a mid-stride leg.
   - **Smoke at a battle line** goes BEHIND the ranks (draw it first), never over the front soldiers' faces or a horse's head.
   - **Necks must be inked and flat.** The cloth under the chin was grown behind the head and blurred, so some collars faded out with no
     outline (Madison, Holmes, the sailors). `scripts/neck_finish.py` (working copies in tb/ and ras/) flattens that strip to the coat's
     own colours and inks its two sides. Check with `Cast5`: one still per character, cropped at the neck, BEFORE the full render.
   - **Four people in a row:** a raised hand must not land on the neighbour's face; give the crowded one a hand-on-chest pose (`HT`).
   - **One-second preview of the whole rest BEFORE the 4K pass** (`_rq.mjs`, quarter size, 1 still per second, ~5 min for 400 s): it showed a
     broken-image icon (prop name that did not exist: grep every `n="…"` against `public/hate/pr`), bullets drawn over a face (draw them
     BEHIND the person), bodies whose cut waist showed above the water line, signs and cards pushed out of the top by a zoom.
   - **Read the finished 4K pieces every 12 frames, then list EVERY faulty piece and render them in one last pass** (`redo.txt`). What that
     pass found, so check it at still stage: a bubble, stamp or card cut by the camera push (test its corners at the LAST zoom key); a flame,
     prop or neighbour's hand right behind or on a head (sailor "on fire"); bombs that appear in front of the plane (draw them before it and
     start them at the belly); hair on the top edge in a close-up; a faller whose first position is above the frame (start with the head in view).
   - **A camera or position edit can cross a piece border.** If the shot starts in the piece before, re-render that piece too, or the picture
     jumps at the join.
   - **Standing props pop from their feet** (`Pop y={floor}` with the art above it), never from their middle: they hang in the air for 5 frames.
   - **Encoding a long film (> 12 min) for delivery:** 2-pass at 4K took over an hour; `scripts/encode_long_4k.sh` (edit the paths and the
     piece count) does one CRF pass in 4 segments at preset fast, corrects the CRF after each, and joins them with the audio: 18:42 in 43 min,
     372 MB, High@5.1. Compare one 100 % face crop against a CRF 21 encode before the full run (CRF 31 looked the same, only the paper grain
     is a little softer).
88. **"What If America Had Lost Every War It Won" (`src/WW/`, comp `Ww1`, first 3:16; kit `WKit.tsx`).** Checks that found faults, in this order:
   - **SVG eyes:** `scripts/svg_eyes/eyes.cjs` (run from `<scratch>/eye`, needs `list.txt` for the fixers) shows every head at 4 gazes + brows up / down straight
     from the SVG layers (the webp `eyechk.py` cannot read SVG packs). A pupil cut away from a nose or brow line comes out bitten: `round.py` replaces it by
     a pen oval of the same size and tilt; `base.py` gives the nose / brow its ink back and wipes leftovers. Do it BEFORE staging.
   - **Paper with a heading = `Page`** (the heading always fits inside the sheet). `Sheet` with a big `fs` pushes it over the top edge.
   - **Pushes with Quill or standing people use `lo`** (keeps the picture's bottom edge), so feet are never cut. Two-shots push at most 1.15.
   - **Stamps start at 1.3x and drop from above**, never 2x: a big slam covered two heads for 3 frames.
   - **A counter must not show a wrong number while it waits:** hide the number (`num`) until the word, never "0" on a full map.
   - **The same generic character twice in one shot reads as twins** (two sailors, two court redcoats). Only soldiers in a battle line may repeat;
     elsewhere use another character of the pack, or Quill.
   - Muzzle flashes sit on the painted cannon's muzzle, never on the deck. Dust in a yard shot: `s` <= .8.
   - **Quill alone on an empty wall stands in the middle** (`C(0, 1.16-1.18, 960, 610, 1)`), never beside the empty half.
   - **Swap a paper in place** (plain group, no pop) when signatures or marks stay on screen, or they hang in the air for 5 frames.
   - **A raised tool goes through the air, not the head:** look at every 2nd frame of the swing at 4K; the `HU` arm needs the tool tilted at most
     -40, and the person far enough from the target that the BLADE hits it (not the handle, not beyond it).
   - **Speech bubbles use `WKit.Say`** (box and tail are one outline). HKit `Bubble` draws a broken line when the mouth is level with the box.
   - **Fixing after the 4K pass:** `again.sh` pattern: delete only the faulty pieces, re-render them, scan them, then encode.
89. **"NO EYE BLINKS, NO EXPRESSIONS, KEEP THEM EXACTLY ACCORDING TO THE SCENES" (feedback on the first 3:16; full 15:59 = comp `WwFull`, `Ww1`..`Ww5`).**
   - **A blink must be seen, not only exist:** 7 frames (half, 5 shut, half). Every shot of 1.5-2 s or more has one blink of its main character, in the calm
     part of the line; longer shots one per person about every 5.5 s; never two people at once. `src/WW/Blink.tsx` `mkw(DATA)` plans them, Quill included.
   - **A face starts IN the scene's mood.** `[0, "n"]` is what made the faces look empty: every `P` / `Go` / `Sol` starts with the emotion the line gives him
     (threatened = worried, attacker = angry, winner = smug / happy, loser = sad, busy man = side), and changes on the motivating word only.
     Before the render list every `e="n"` and `[0, "n"]` and replace each one; `"n"` stays only for a man who truly feels nothing.
   - **Faces change hard enough to read at phone size:** brows, lids and mouth all move (`src/HATE/WFace.tsx`, `acting.ts`). Check on 340 px wide stills.
   - **Whole-film preview = one still every 40 frames at .4** (`_rq.mjs`, N=4, ~12 min for 16 min) + `scripts/still_sheet.py <dir> <out> 7 340 70 from-to`.
     Read its log for `ERR`: a wrong prop value (`fx` must be `[[frame, ["sweat"]], ...]`) throws only on ITS frames and would stop the 4K render hours later.
   - `scripts/check_anchors.py Ww1 Ww2 ...` checks every `w(line, "word")`, sfx and prop name against the episode file: must print `bad 0`.
   - **Agents with a badge, telegram, newspaper or any lettering stand on the side they face unflipped**; move the partner, not the lettering.
   - **A man at a painted desk** = drawn before an `FG` polygon of that desk; the props on the desk (cash, phone) after it.
   - **Solid one-piece bodies (Kaiser, Wilson, Japanese officer)**: whole figure or cut at the waist / coat, never at the boots: push with z <= 1.3 and the
     bottom edge kept (`y = 1056 - 540 / z`).
   - **Serious lines stay serious** (slavery, Civil War, Red Cloud, Holocaust): dim plate, still camera, no pop, no SFX gag, Quill deadpan or absent.
90. **Bake full-frame noise filters; clean every head at 100 % (Lost Every War).**
   - A live full-frame `feTurbulence` (the `Finish` paper grain) cost ~0.6 s of every 4K frame: two thirds of the whole
     render time. It is now one baked picture (`public/tg2/grain4k.webp`, same multiply blend and opacity; the mean
     difference from the live filter is 0.4 of 255 levels). Never add a live turbulence / blur over the full frame. Before a long
     render, time 24 frames at 4K with and without each overlay. Pieces: x264 `veryfast`, crf 15 (they are re-encoded).
   - Look at every head SVG on a flat colour (not only in scenes): tracing can leave a brown smudge beside a cheek line
     (Washington 4 and 6). Delete those small paths from the SVG. Then look at `WFaces` (every character x 12 expressions).
91. **Close-ups and hiding behind things (Lost Every War, full-film check).**
   - `cu(...)` with z >= 1.5 cuts a standing character at the belt: keep `cu`/`C` on a standing full figure at z <= 1.25 (or use `lo`). Scan every `cu(` and `C(` key with z > 1.25 before a 4K render and look at a still after the push lands.
   - A character hiding behind a wall shows head, neck AND shoulders (a head alone with its chin cut at the wall reads as a detached head). Clip along the wall's own painted top edge (coping, pillar caps, slope), measured on a gridded crop, never with a flat line across the bricks (`BehindWall` in `src/WW/Kit2.tsx`).
92. **Skin stays skin on seated / prop-holding drawings (Lost Every War, final-file check).**
   - Recolouring a letter or newspaper to paper also coloured the NECK that touched it (Wilson with the casualty letter, the corporal with the newspaper): a cream neck under a peach face. After any fill or recolour on a body SVG, render it alone on flat blue and compare neck, hands and face colour. Fix: a skin polygon inserted above the flat patch and below the ink group, edges hidden under the ink lines.
   - The full-size face sheet from the FINAL file (one still every 2.5 s, 840 px crop per person per shot) is what caught it: always run it before sending, and also look at the whole frame of every seated close-up.
