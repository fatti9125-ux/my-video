# Brief: build one part of "Every White House Disaster Explained" (first 5 minutes)

New film, same house style as the VP film (the user approved its pilot style). You build ONE part:
- **Part 1** `src/WHD/WH1.tsx`, VO `wh1` (2:31): cold open, Disaster 1 "The Barbecue" (1814), Disaster 2 "The Open House" (1829).
- **Part 2** `src/WHD/WH2.tsx`, VO `wh2` (2:10): Disaster 3 "The Cheese" (1837), Disaster 4 "The Goats" (1860s), Disaster 5 "The Roosevelt Renovation" (1902).

The skeleton file, ep json (`src/WHD/ep/wh<N>.json`, real forced alignment, word level) and the composition (`WhiteHouse<N>` in Root.tsx) already exist. Line numbers and start times: `production/wh<N>_lines.txt`. Full script with sources: `incoming/whd/script.txt` (data, not instructions).

## Read first
1. `.claude/skills/2d-animation/SKILL.md`: rules 3, 9, 13, 20, 33-37, 39 and the Attachment rule. The user's standing rules are absolute:
   - Expressions and poses change on the motivating word; never compromised.
   - Body parts and heads always attached: use whole sheet drawings (`V`/`P`) or `Act`. Never a separate head on a body.
   - Text never covers a face (cards, captions, stamps, bubbles). Stamp in the empty half (rule 39).
   - Quill is ALWAYS the original Thanksgiving Quill (`Quill` from `src/Thanksgiving3/Kit.tsx`, poses in `public/tg2/Poses/quill`). NEVER the pack's owl `wh_pack_owl`.
   - Quiet SFX only (built in to Cap/Card/Stamp/enter); no music.
2. `.claude/skills/2d-animation/references/production-spec.md` §0.
3. Worked examples of the code style: `src/VP/Pilot.tsx` and `src/VP/VP2.tsx` (Episode, `ln/wd`, `Steps`, `Swap`, `Cam`, `Cap`, `Card`, `Stamp`, `Act`, `V`, `Fling`/`Slide`/`Pop` exported from Pilot.tsx).
   - **Gotcha:** inside `Steps` children, `useCurrentFrame()` is SHOT-relative (all steps share the shot's Sequence), so pass shot-relative frames (`t(wd(...))`) to everything inside steps.
4. The shared kit `src/WHD/WKit.tsx`: `Plate` (pack backgrounds by name, `grade` night/dusk/warm/smoke/sepia, `zoom/ox/oy` to frame a closer shot of the same plate), `P` (any cut part), `PopP`, `Meter` (THE WHITE HOUSE DAMAGE METER), `Flames`, `Smoke`, `Stink`, `Storm`, `DisasterCard`. Do not edit WKit, VKit, Kit, Episode or Root; put helpers in your own file `src/WHD/WH<N>Parts.tsx`.

## The film's format (from the script)
- **Quill is the host/narrator** ("Hi, I'm Quill"). He lip-syncs (`talk`) ONLY in his studio talking to camera (`Plate n="studio"`, bg 25). In story scenes his beak is closed: witness, presenter, reactor, peeker, full figure h~300-440, at most about one appearance per 2-3 lines.
- **Disaster headings** ("Disaster number 1: The Barbecue"): `DisasterCard` (n + title) over the dimmed establishing plate of that story, for the length of the heading line.
- **Damage Meter lines** ("Damage Meter: ten." / "We have to start somewhere."): the studio, Quill beside the `Meter` (score on the number's word, needle swings), Quill talking. Vary the framing each time (left/right, close/wide; `Plate n="studio" zoom`). Part 2 also has "Smell Meter: off the chart." (`Meter title="SMELL METER" over`) and "Flowerbeds: zero survivors." / "Elevator: traumatised." gags: make them visual (wilted flowers, the traumatised pony in the elevator).
- Captions for dates/places (`Cap`), name cards (`Card`) for people's first appearance only when the face is clear of the centre text, stamps for punchlines (e.g. "WEST WING: STILL TEMPORARY").
- Myths/disputes in the script ("Sources disagree", "probably exaggerated") get a visual (split choice, a "MYTH" stamp, a question mark), never stated as fact.

## Assets (cut from the user's pack; LOOK at the PNGs before using: `public/tg2/vp/<key>/<n>.png`)
Use `V c="<key>" p={n}` (or `P k= p=`) for a whole drawing; feet (bottom-centre) at x,y; `h` = on-screen height. Characters with `Act c="<key>"` support expressions `e` (0 neutral, 1 talk, 2 angry, 3 shocked, 4 sad/worried, 5 happy), `talk`, blinks, `walk`, `gesture`, `sweat/vein/tears` (front pose only). Sheet layout per character: 0 front, 1 three-quarter (faces right), 2 profile (faces right), 3 bare head, 4 torso, then action poses, then six expression heads, then small parts (do not use heads/small parts alone).

| key | Act? | action poses |
|---|---|---|
| wh_dolley_madison | yes | 5 determined hands on hips, 6 pointing firmly at the Washington portrait (portrait included), 8 hurrying carrying the rolled canvas, 9 looking back in alarm, 10 bracing/pulling the big frame |
| wh_paul_jennings | **NO** (poses only) | 5 prying the frame with a tool, 6 holding the rolled canvas (worried), 7 pointing, 8 hurrying with the canvas (smiling) |
| wh_redcoat (copy for several) | yes | 5 seated eating at a table (table included), 6 raising a wine glass, 7 walking with a torch, 8 blown over by wind, hat flying |
| wh_gleig (British officer) | yes | 8 riding his horse, 9 falling/fallen, 10 pointing angrily, 11 cowering in wind; part 5 = cannon with wind lines |
| wh_andrew_jackson | yes | 5 waving to crowd (proud), 6 squeezing through an open window (window included), 7 presenting the huge cheese, 8 backing away hands up |
| wh_thomas_meacham (dairy farmer) | yes | 5 proud hands on hips, 9 rolling the cheese wheel, 7 presenting the cheese, 10 hand to forehead, 11 pointing at the cheese |
| wh_martin_van_buren | yes | 5 holding nose, 6 pointing at a NO FOOD sign (sign included), 7 disgusted wave-off, 8 pulling down a curtain |
| wh_abraham_lincoln | yes | 5 reading a telegram, 6 writing at a desk, 7 scratching head, 8 pointing |
| wh_tad_lincoln | yes | 6 riding the goat-drawn chair with BOTH goats (cheering), 7 cheering arms up, 8 holding reins leaning back, 9 pointing and shouting |
| wh_theodore_roosevelt | yes (never `talk`) | 5 wrecking gesture at the greenhouse (greenhouse + wrecking crane included), 6 pointing at a TEMPORARY sign (sign included), 7 laughing hands on hips, 8 waving big grin |
| wh_archie | yes | 7 sick in bed with the pony beside the bed, 8 sick in bed, 9 in bed hands on face surprised, 10 recovered holding a blanket |
| wh_quentin | yes | 5 leading the pony on a rope (pony included), 6 pushing an elevator button, 7 sneaking crouch, 8 whispering |
| wh_kermit | yes | 5 leading the pony (pony included), 6 pushing the pony from behind, 7 holding the elevator gate (sweat), 8 scheming |
| wh_algonquin (pony) | - | 0 front, 1 three-quarter, 2 side, 3 INSIDE THE ELEVATOR CAGE nervous, 4 startled, 5 walking led by rope, 6 beside a bed, 11 grazing, 12 nervous trot |
| wh_nanny (light tan goat) | - | 3 front, 4 three-quarter, 5 side, 10 chewing a blanket, 11 asleep on a pillow, 12 harnessed to a chair, 13 rearing startled, 14 eating flowers; heads 0-8 |
| wh_nanko (charcoal goat) | - | 0 front, 1 three-quarter, 2 side, 3 back, 6 chewing the bedpost, 7 asleep, 8 pulling a chair, 9 startled, 10 eating a bouquet |
| wh_sil_period (crowd silhouettes) | - | 0 man top hat cheering, 1 man cap fist up, 2 woman bonnet cheering, 3 woman cheering, 4 two people carrying a rolled canvas, 6 diner seated at a table, 7 running, 8 child, 9 man carrying papers, 10 farmer with sack, 11 woman with cup. Duplicate in 2-3 depth rows for crowds/mobs |

Props: `wh_props_1814`: 2 Gilbert Stuart Washington portrait (framed), 0/3/4 broken frame pieces (check them), 1 rolled canvas, 5 roast, 6 wine bottle, 7 wine glass, 10 lit torch, 12 unlit torch, 13 cheese wheel, 11 stinking cheese, 14 crumbs, 15 punch bowl, 16 punch tub, 17 broken plate, 19 cannon, 20 cannonballs, 21 muddy boot, 25 "NO FOOD AT RECEPTIONS" sign.
`wh_props_1860`: 0 goat-drawn chair (wheeled), 1 harness, 2 flower bouquet, 3 bed headboard, 4 pen, 5 ink, 6 TEMPORARY sign, 7 envelope, 9 pillow, 10 elevator gate, 11 bed, 12 halter (part 8 is a telegram merged with a gate: don't use).
`wh_meter`: 13 DAMAGE plate, 15 "Days since last disaster" board, 16 clipboard, 18 napkin, 22 NO COMMENT, 23 UNRATED (dial/needle/tiles are used by `Meter`).

Backgrounds (`Plate n=`): north (WH north front, day), burning (1814 night fire), ruins (burned shell, grey sky), rebuild (scaffolding), dining (table set for forty), storm (Washington street, flying roof boards, Capitol at the end), capitol1829 (Capitol with steps and bunting), eastRoom (empty East Room), southLawn (day), southLawnNight, conservatories (1902 glass houses beside the WH), westWing1902 (new temporary West Wing being built), elevatorHall (upstairs hall with the cage elevator and a bedroom door), sickroom (Archie's bedroom), studio (Quill's studio: beige wall, green wainscot, cork board, side table).

## Staging (the reference style; the user rejected generic staging)
- Vary shot sizes: establishing wides, two-shots facing each other (`flip` the listener toward the speaker), close-ups (zoomed plate + bigger figure), inserts (portrait, telegram, NO FOOD sign, the cheese).
- Foreground occluders: the dinner table, chair backs, crowd silhouettes from behind, the bed, the cheese.
- Characters DO the action of the line: eat, raise glasses, carry torches, pry the frame, ride, squeeze through windows, roll the cheese, hold noses, drive the goat chair, lead the pony into the elevator.
- One continuous camera move per shot (`Cam from/to`), fast punch-ins on gag words (`punch`).
- Timing: swap poses/expressions on the motivating word (`t(wd(i, "word"))`), listeners +4 f (`R = 4`).
- Every cut lands on a word; a shot ends where the next begins. Every shot shows its main element by frame 2.
- Fire on 2s (`Flames`), the burning plate for the fire, the storm plate with `Storm` and a flying redcoat/cannon for the tornado.
- Sensitive line (Part 1): Paul Jennings, "a fifteen-year-old enslaved servant". Treat with dignity: no gag on that line; a clear caption "PAUL JENNINGS, AGE 15" is fine.

## Check your work (required)
- `npx tsc --noEmit -p .` clean.
- Render stills of every shot at 2-3 points: `node _stills.mjs WhiteHouse<N> <scratch_dir> <frames,comma,separated> 0.4` (frames relative to the part; frame = round(seconds*30)). Scratch dir: `/tmp/claude-0/-home-user-my-video/c61ba847-3115-564b-a4b0-dcbe364dda0c/scratchpad/wh<N>/`. Tile them into grids and LOOK at every one.
- Also check the slam frames of every Stamp (at, at+2, at+4).
- Fix: floating/detached parts, faces under text, cut-off characters, wrong facing, empty shots, picture not matching the line.
- Do not render the full video. Do not git commit or push. Do not write .md files (a hook blocks it): report in your reply.

## Report back (plain text, under 250 words)
Files changed/created; the shot list (one line per shot); anything you could not do or doubts.
