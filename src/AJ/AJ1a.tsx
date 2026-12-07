import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { makeAlign, Over, Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cap, Quill } from "../Thanksgiving3/Kit";
import { Bubble, type ExprTL, HeadIcon, INK, Label, V, Vein } from "../VP/VKit";
import { CamK, type CK, Rain, Smoke } from "../WHD/WKit";
import { Fly } from "../WHD/WH1Parts";
import { Tag2 } from "../WHD/WH4Parts";
import { AJPlate } from "./AJKit";
import {
  Act2, Badge, Blast, BulletBoard, ChapterCard, Easel, easelFace, FilmTitle, FSpr, Grave, GunSmoke, HeldPistol, Hit, Hulk, LampDefs, NightRiver,
  Baby, Glow, ParentCount, Pointer, pt, RedX, Saber, Slash, Smear, Stars, Streak, Walker, wspd, xAt, XRay, YAct, YearRoll, YHand,
} from "./AJ1aParts";
import DATA from "./ep/aj1.json";

/**
 * "Andrew Jackson, but Only the Unhinged Parts", Part A (VO lines 0-31): the cold open (the duel bullet, the war that
 * was already over, Florida, the cane, Quill's intro, the title, the BULLET COUNT board) and Number 1 "The Angry
 * Orphan" (1767-1781). House style: pack plates per place, 1-frame swaps on the motivating word (+4 f listener),
 * keyframed camera (CamK) landing on words with close-ups on every expression change and impact, captions / cards /
 * tags outside the camera and away from faces, a sound bed in every scene, Quill talking only in his studio.
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln, wd } = makeAlign(D);
const R = 4;
const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
/** sfx frame of word w (line i) inside the shot that starts at line `base` (default: the same line). */
const sx = (i: number, w: string, d = 0, base = i) => Math.round((wd(i, w) - ln(base)) * 30) + d;

const BIRDS: [string, number][] = [["birds", 0.12]];
const ROOM: [string, number][] = [["room", 0.07]];
const PRISON: [string, number][] = [["wind", 0.07]];

// ---- characters (new "video style 8K" pack, aj2_*) and sheet points measured on the NEW PNGs ([px, py] in sheet pixels)
const MOM = "aj2_elizabeth", HUGH = "aj2_hugh", ROB = "aj2_robert";
const DUEL = "aj2_duel", GEN = "aj2_general", PRES = "aj2_president", ACTS = "aj2_actions", LAW = "aj2_lawrence", OFF = "aj2_officer", YTH = "aj2_youth";

// Lines 0-2: the duel-era Jackson on the right of the clearing, facing LEFT (flip) toward Dickinson off-screen left.
// Standing = rig pose 0 (three-quarter) with the pack flintlock hanging from his front hand; aiming = pose 6 flipped.
// Feet stay planted across the swap: legs mid sheet x 270 (pose 0) / 281 (pose 6) at screen x 1317.
const FEETJ = 1317;
const J0 = { x: xAt(DUEL, 0, 700, 270, FEETJ, true), y: 1000, h: 700 };
const J0_FACE = pt(DUEL, 0, J0.x, J0.y, J0.h, 350, 350, true);
const J0_HEART = pt(DUEL, 0, J0.x, J0.y, J0.h, 320, 610, true);
// pose 6 (aiming) is placed so its face lands exactly on pose 0's face (the two drawings share face pixels at equal
// scale): the swap on "aimed" must not jump the face (user: "a jerk in the face, then it settles").
const J6 = { x: J0_FACE[0] + (350 - 457) * (711 / 986), y: J0_FACE[1] + (986 - 350) * (711 / 986), h: 711 };
const J6_FACE = pt(DUEL, 6, J6.x, J6.y, J6.h, 350, 350, true);
const J6_MUZZLE = pt(DUEL, 6, J6.x, J6.y, J6.h, 905, 430, true);
const J6_HEART = pt(DUEL, 6, J6.x, J6.y, J6.h, 351, 627, true);
/** The standing duel Jackson (pose 0, flipped) holding the flintlock down at his side; `blinkAt` forced blinks. */
const JStand: React.FC<{ e?: ExprTL; blinkAt?: number[] }> = ({ e = 0, blinkAt }) => (
  <Act2 c={DUEL} {...J0} flip e={e} blinkAt={blinkAt} noBlink>
    <HeldPistol x={458} y={712} len={300} rot={80} />
  </Act2>
);

// Lines 21-24 (prison): officer feet mid at screen x 605, young Jackson's feet mid at 1320 (both stay put across swaps).
const OFEET = 605, YFEET = 1320;
const O6 = { x: xAt(OFF, 6, 600, 210, OFEET), y: 1030, h: 600 };          // ordering boot polish (pointing at boot)
const O0 = { x: xAt(OFF, 0, 594, 335, OFEET), y: 1030, h: 594 };          // Act (three-quarter, faces right)
const O5 = { x: xAt(OFF, 5, 617, 354, OFEET), y: 1030, h: 617 };          // pointing arm + the vector saber in the fist
const YA = { x: xAt(YTH, 0, 560, 302, YFEET, true), y: 1030, h: 560 };    // Act (faces left)
// raised bandaged palm (after the cut): placed so its face lands on the Act face (skin top-centre measured on both
// drawings: Act head 12 (327,124), pose 6 (364,113), equal scale) - the swap on "cuts" must not jump the face
const YAF = pt(YTH, 0, YA.x, YA.y, YA.h, 327, 124, true);
const Y6 = { x: YAF[0] + (364 - 569) * (574 / 1009), y: YAF[1] + (1009 - 113) * (574 / 1009), h: 574 };
const BOOT = <FSpr c={OFF} p={6} file="tg2/vp/aj2_officer/6__boot.png" {...O6} still />;
/** Officer pose 5 with the saber in his pointing fist (sheet grip 705,478); `keys` = blade angle keys. */
const OSaber: React.FC<{ keys: [number, number][] }> = ({ keys }) => (
  <V c={OFF} p={5} {...O5}><Saber x={705} y={478} len={490} keys={keys} /></V>
);

// Quill in the studio (speaking pose: wing tip at 512-space (398, 318), head centre ~(255, 250); feet y1 474, height 326)
const qWing = (x: number, y: number, h: number): [number, number] => [x + (398 - 255.5) * h / 326, y - (474 - 318) * h / 326];
const qFace = (x: number, y: number, h: number): [number, number] => [x, y - (474 - 250) * h / 326];

export const SHOTS_A: Shot[] = [
  // 0-1 "This man was shot in the chest in a duel. / He didn't fall."
  // camera: slow push on the clearing -> jolt + shake on "shot" (offscreen pistol, splat on the chest) -> punch to face +
  // chest on "chest" -> holds, creeping closer on "fall" (deadpan, one blink)
  { a: ln(0), el: (t, dur) => {
    const sh = t(wd(0, "shot")), ch = t(wd(0, "chest")), fa = t(wd(1, "fall")), bl = fa + 10;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 1100, 560), K(2, 1.12, 1250, 600, 18, "inOut"), K(sh, 1.3, 1380, 640, 4), K(ch, 1.75, J0_FACE[0], (J0_FACE[1] + J0_HEART[1]) / 2, 6), K(fa, 1.95, J0_FACE[0], J0_FACE[1] + 90, 24, "inOut")]}
        shake={[[sh, 8, 16]]}>
        <Svg bg={<AJPlate n="duel" />}>
          <JStand blinkAt={[bl]} />
          <Streak x0={-40} y0={J0_HEART[1] - 40} x1={J0_HEART[0]} y1={J0_HEART[1]} at={sh - 2} />
          <Hit x={J0_HEART[0]} y={J0_HEART[1]} at={sh} r={112} stain={19} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(0, "shot", -1), "pistol", 0.45], [sx(0, "chest"), "sub_thump", 0.18]] },
  // 2 "He just aimed, and fired back."
  // camera: opens on the face close-up -> re-frame wide to take in the pistol on "aimed" -> kick + shake on "fired"
  { a: ln(2), el: (t, dur) => {
    const am = t(wd(2, "aimed")), fi = t(wd(2, "fired"));
    return (
      <CamK dur={dur} keys={[K(0, 1.9, J0_FACE[0], J0_FACE[1] + 80), K(am, 1.4, (J6_MUZZLE[0] + J6_FACE[0]) / 2 - 40, 580, 6), K(fi, 1.55, J6_MUZZLE[0] + 60, 560, 4), K(fi + 16, 1.4, 1150, 580, 20, "inOut")]}
        shake={[[fi, 9, 14]]}>
        <Svg bg={<AJPlate n="duel" />}>
          <Swap t={am}
            a={<JStand />}
            b={<V c={DUEL} p={6} {...J6} flip />} />
          <Swap t={am} a={<Hit x={J0_HEART[0]} y={J0_HEART[1]} at={-30} stain={19} />} b={<Hit x={J6_HEART[0]} y={J6_HEART[1]} at={-30} stain={19} />} />
          <GunSmoke x={J6_MUZZLE[0] - 30} y={J6_MUZZLE[1]} at={fi} dir={-1} s={1.1} />
          <Blast x={J6_MUZZLE[0]} y={J6_MUZZLE[1]} at={fi} dir={-1} s={1.1} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(2, "aimed", 1), "click", 0.18], [sx(2, "fired"), "pistol", 0.45]] },
  // 3 "Then he walked around with that bullet inside him for 39 years."
  // camera: tracks him across the Hermitage lawn -> pushes onto the X-ray of the bullet on "bullet" -> pulls back for
  // the year counter on "39"
  { a: ln(3), el: (t, dur) => {
    const bu = t(wd(3, "bullet")), n39 = t(wd(3, "39")), yr = t(wd(3, "years"));
    const h = 560, x0 = 260, y = 1000, v = wspd("vp_aj2_duel", 2, h);
    const chest = pt(DUEL, 2, x0, y, h, 335, 600);
    const at = (f: number) => x0 + v * f;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.25, 520, 700), K(2, 1.25, at(bu) + 120, 700, bu - 2, "inOut"), K(bu, 1.9, chest[0] + v * (bu + 6), chest[1] - 60, 6), K(bu + 8, 1.9, chest[0] + v * (n39 - 4), chest[1] - 60, n39 - bu - 12, "inOut"), K(n39, 1.1, Math.min(1000, at(n39) + 300), 600, 10)]}>
        <Svg bg={<AJPlate n="hermitage" />}>
          <Walker c="vp_aj2_duel" pose={2} x={x0} y={y} h={h} walk={1}>
            <XRay x={chest[0]} y={chest[1]} r={62} at={bu} />
          </Walker>
        </Svg>
      </CamK>
      <Over><YearRoll x={1580} y={200} from={1806} to={1845} a={n39 + 2} b={yr + 10} at={n39} label="BULLET STILL IN" s={0.9} /></Over>
    </>);
  }, amb: BIRDS, sfx: [[sx(3, "bullet"), "pop", 0.12], [sx(3, "39"), "type_tick", 0.12], [sx(3, "39", 8), "type_tick", 0.1], [sx(3, "39", 16), "type_tick", 0.1], [sx(3, "39", 24), "type_tick", 0.1], [sx(3, "years", 10), "ding", 0.16]] },
  // 4 "He also won a war that was already over,"
  // camera: on the general -> close-up on his victory shout on "war" -> pulls back on "already" as the treaty flies in;
  // his face drops to shocked on "over" (+4 f)
  { a: ln(4), el: (t, dur) => {
    const wr = t(wd(4, "war")), al = t(wd(4, "already")), ov = t(wd(4, "over"));
    const G = { x: 600, y: 1010, h: 640 };
    const face = pt(GEN, 0, G.x, G.y, G.h, 340, 330);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 760, 640), K(wr, 1.45, face[0] + 40, face[1] + 60, 6), K(al, 1.0, 960, 540, 6)]} shake={[[0, 6, 4]]}>
        <Svg bg={<AJPlate n="neworleans" />}>
          <Smoke x={250} y={330} s={0.6} color="#8a8478" />
          <Smoke x={1640} y={320} s={0.5} color="#8a8478" />
          <Act2 c={GEN} {...G} e={[[0, 0], [wr, 1], [ov + R, 3]]} noBlink blinkAt={[18]} stress />
          <Fly at={al} frames={9} dx={-880} dy={300} rot={-340} cx={2330} cy={230} ease="out">
            <V c="aj_props2" p={5} x={2330} y={230 + 160} h={320} at={al} />
          </Fly>
        </Svg>
      </CamK>
      <Over><Label x={1450} y={840} text="SIGNED 2 WEEKS EARLIER" at={ov} to={[1450, 700]} size={56} /></Over>
    </>);
  }, amb: [["wind", 0.1]], sfx: [[0, "boom", 0.16], [sx(4, "war"), "cheer", 0.08], [sx(4, "already"), "whoosh", 0.18], [sx(4, "already", 9), "paper", 0.2]] },
  // 5 "invaded a country nobody told him to invade,"
  // camera: the general pointing -> pans to the Florida map as it pops on "country" -> push in on his face on "invade"
  { a: ln(5), el: (t, dur) => {
    const co = t(wd(5, "country")), nb = t(wd(5, "nobody")), inv = t(wd(5, "invade", 1));
    const G = { x: 520, y: 1000, h: 676 };
    const face = pt(GEN, 5, G.x, G.y, G.h, 350, 330);
    return (
      <CamK dur={dur} keys={[K(0, 1.15, 640, 620), K(co, 1.2, 1100, 520, 8), K(nb, 1.15, 1150, 480, 16, "inOut"), K(inv, 1.5, face[0] + 30, face[1] + 70, 5)]}>
        <Svg bg={<AJPlate n="florida" />}>
          <V c={GEN} p={5} {...G} stress />
          {/* the map pops in (S-curve), pinned in the empty upper right */}
          <PopMap at={co} />
        </Svg>
      </CamK>
    );
  }, amb: [["birds", 0.08], ["wind", 0.06]], sfx: [[0, "drums", 0.14], [sx(5, "country"), "paper", 0.2], [Math.round((wd(5, "invade", 1) - ln(5)) * 30) + 1, "sub_thump", 0.18]] },
  // 6 "and beat his own assassin with a walking stick."
  // camera: slow push on the stand-off -> punch + shake on "beat" (cane smear, whack, Lawrence recoils, stars) ->
  // close-up on the reeling assassin -> push onto the cane on "walking stick"
  { a: ln(6), el: (t, dur) => {
    const bt = t(wd(6, "beat")), as = t(wd(6, "assassin")), wk = t(wd(6, "walking"));
    // Lawrence (feet mid x 1420, facing left): pose 6 (puzzled, inspecting the pistol pointed at Jackson) -> Act shocked
    const LW6 = { x: xAt(LAW, 6, 583, 350, 1420, true), y: 1050, h: 583 };
    const LWA = { x: xAt(LAW, 0, 560, 278, 1420, true), y: 1050, h: 560 };
    const lawFace = pt(LAW, 0, LWA.x, LWA.y, LWA.h, 360, 350, true);
    // Jackson: Act angry -> the cane charge (aj2_actions 0), placed so the cane crook lands on Lawrence's head
    const JH = 520, JP = { x: xAt(ACTS, 0, JH, 857, lawFace[0] - 115), y: 1050, h: JH };
    const cane = pt(ACTS, 0, JP.x, JP.y, JP.h, 857, 271);
    const hand = pt(ACTS, 0, JP.x, JP.y, JP.h, 707, 550);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 960, 620), K(2, 1.18, 1060, 640, bt - 4, "inOut"), K(bt, 1.5, 1180, 700, 4), K(as + 2, 1.95, lawFace[0] - 20, lawFace[1] + 30, 6), K(wk, 1.55, (cane[0] + hand[0]) / 2, (cane[1] + hand[1]) / 2, 8)]}
        shake={[[bt, 9, 16]]}>
        <Svg bg={<AJPlate n="capitol" />}>
          <Swap t={bt}
            a={<V c={LAW} p={6} {...LW6} flip stress />}
            b={<Act2 c={LAW} {...LWA} flip e={3} />} />
          <Swap t={bt}
            a={<Act2 c={PRES} x={600} y={1050} h={560} e={2} />}
            b={<V c={ACTS} p={0} {...JP} />} />
          <Smear cx={hand[0] - 40} cy={hand[1] + 40} R={300} a0={-125} a1={-15} at={bt - 1} w={70} />
          <Hit x={lawFace[0] - 60} y={lawFace[1] + 10} at={bt} r={70} />
          <Stars x={lawFace[0]} y={lawFace[1] - 150} at={bt + 3} r={110} frames={dur} />
        </Svg>
      </CamK>
      <Cap text="Richard Lawrence, 1835" pos="top" at={as} />
    </>);
  }, amb: [["wind", 0.1]], sfx: [[sx(6, "beat"), "whack", 0.45], [sx(6, "beat", -2), "swish", 0.25], [sx(6, "stick"), "thud", 0.1]] },
  // 7 "His name was Andrew Jackson, and today, we're only doing the unhinged parts."
  // camera: Quill and the easel portrait -> push to the portrait on "Andrew Jackson" -> back to the two on "today" ->
  // punch-in on Quill on "unhinged"
  { a: ln(7), el: (t, dur) => {
    const aj = t(wd(7, "andrew")), td = t(wd(7, "today")), un = t(wd(7, "unhinged"));
    const Q = { x: 620, y: 1010, h: 480 }, E = { x: 1300, y: 1020, s: 0.95 };
    const ef = easelFace(E.x, E.y, E.s), qf = qFace(Q.x, Q.y, Q.h);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(aj, 1.6, ef[0], ef[1] + 40, 8), K(td, 1.12, 960, 600, 10), K(un, 1.95, qf[0] + 10, qf[1] - 10, 5)]}>
        <Svg bg={<AJPlate n="studio" />}>
          <Easel {...E} />
          <Quill pose="speaking_facing_right" {...Q} talk />
        </Svg>
      </CamK>
      <Cap text="Andrew Jackson, 1767-1845" at={aj} until={td} />
    </>);
  }, amb: ROOM, sfx: [[sx(7, "unhinged"), "sub_thump", 0.16]] },
  // 8 "Andrew Jackson, but only the unhinged parts." (title card)
  // camera: slow push toward Jackson on the dimmed clearing -> nudge in on "unhinged" (his face turns angry, vein).
  // Jackson (bust, facing the title) sits right and low so the title's 1.3x slam never crosses his face.
  { a: ln(8), el: (t, dur) => {
    const bu = t(wd(8, "but")), un = t(wd(8, "unhinged"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(2, 1.06, 1040, 560, un - 4, "inOut"), K(un, 1.14, 1100, 580, 5)]}>
        <Svg bg={<AJPlate n="duel" />} dim={0.58}>
          <Act2 c={DUEL} x={1760} y={1340} h={920} flip e={[[0, 0], [un, 2]]} vein={un + 2} />
        </Svg>
      </CamK>
      <FilmTitle a="ANDREW JACKSON," b="BUT ONLY THE UNHINGED PARTS" at2={bu} />
    </>);
  }, amb: [["wind", 0.05]], sfx: [[0, "whoosh", 0.22], [2, "sub_thump", 0.3], [sx(8, "but"), "sub_thump", 0.2], [sx(8, "unhinged"), "pop", 0.1]] },
  // 9-12 "Quick housekeeping. / Every time Jackson collects a bullet, it goes on the board. / It's currently zero. / It will not stay zero."
  // camera: Quill close on "housekeeping" -> wide for the board -> push to the board on "board" -> punch on the "0"
  // card dropping in on "zero" -> back to Quill, then a slow push to his side-eye
  { a: ln(9), el: (t, dur) => {
    const hk = t(wd(9, "housekeeping")), bul = t(wd(10, "bullet")), bd = t(wd(10, "board")), z0 = t(wd(11, "zero")), l12 = t(ln(12)), nt = t(wd(12, "not"));
    const Q = { x: 520, y: 1010, h: 480 }, B = { x: 1250, y: 1015, w: 760 };
    const qf = qFace(Q.x, Q.y, Q.h);
    const win: [number, number] = [B.x - B.w / 2 + 882 * B.w / 1718, B.y - B.w * 0.36 - 1151 * B.w / 1718 + 717 * B.w / 1718];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(hk, 1.4, qf[0] + 60, qf[1] + 40, 8), K(bul, 1.0, 960, 560, 10), K(bd, 1.5, B.x, win[1] - 20, 8), K(z0, 1.9, win[0], win[1], 5),
        K(l12 + 2, 1.3, 760, 620, 10), K(nt, 1.85, qf[0] + 20, qf[1] + 30, dur - nt - 6, "inOut")]}>
        <Svg bg={<AJPlate n="studio" />}>
          <BulletBoard {...B} n={0} dropAt={z0 - 6} />
          <Steps s={[
            [0, <Quill pose="speaking_facing_right" {...Q} talk />],
            [nt, <Quill pose="nervous_side_glance" {...Q} talk />],
          ]} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(11, "zero", 1, 9), "thud", 0.3], [sx(10, "board", 0, 9), "pop", 0.08]] },
  // 13 "Number 1: The Angry Orphan." (chapter card over the dimmed cabin)
  { a: ln(13), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.1, 1100, 520, dur - 4, "inOut")]}><Svg bg={<AJPlate n="cabin" />} /></CamK>
    <ChapterCard n={1} title="The Angry Orphan" />
  </>), amb: [["birds", 0.08]], sfx: [[0, "whoosh", 0.18], [2, "sub_thump", 0.25]] },
  // 14 "1767, in the Carolina backcountry." (establishing: slow lateral glide across the cabin yard)
  { a: ln(14), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.2, 700, 560), K(1, 1.2, 1220, 540, dur, "inOut")]}><Svg bg={<AJPlate n="cabin" />} /></CamK>
    <Cap text="1767 · Carolina backcountry" />
  </>), amb: BIRDS },
  // 15 "Andrew Jackson is born just after his father dies."
  // camera: gentle push to the mother by the door -> closer on the swaddled baby on "born" -> re-frame left to the new
  // grave on "father"
  { a: ln(15), el: (t, dur) => {
    const bn = t(wd(15, "born")), fa = t(wd(15, "father"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 1000, 560), K(2, 1.2, 1050, 560, bn - 4, "inOut"), K(bn, 1.6, 1110, 520, 6), K(fa, 1.35, 760, 600, 8)]}>
        <Svg bg={<AJPlate n="cabin" zoom={1.7} ox={1260} oy={640} />}>
          <Grave x={640} y={790} s={0.62} at={fa} />
          <V c={MOM} p={7} x={1110} y={712} h={313} flip />
          <Baby x={pt(MOM, 7, 1110, 712, 313, 790, 800, true)[0]} y={pt(MOM, 7, 1110, 712, 313, 790, 800, true)[1]} r={17} at={bn} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(15, "born"), "pop", 0.1], [sx(15, "father"), "thud", 0.14]] },
  // 16 "So he starts life already down one parent." (gag counter 2 -> 1 over the dimmed yard)
  { a: ln(16), el: (t, dur) => {
    const dn = t(wd(16, "down"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.35, 760, 600), K(dn, 1.5, 760, 580, 5)]}>
        <Svg bg={<AJPlate n="cabin" zoom={1.7} ox={1260} oy={640} />} dim={0.6}>
          <Grave x={640} y={790} s={0.62} />
          <V c={MOM} p={4} x={1090} y={712} h={360} flip />
        </Svg>
      </CamK>
      <Over><PopIn2 at={0} x={960} y={520}><ParentCount x={960} y={520} at={dn} /></PopIn2></Over>
    </>);
  }, amb: [["birds", 0.08]], sfx: [[0, "pop", 0.1], [sx(16, "down", 2), "thud", 0.28]] },
  // 17 "Then the Revolution arrives."
  // camera: tracks the redcoat officer marching in past the cabin -> close-up on him on "arrives"
  { a: ln(17), el: (t, dur) => {
    const ar = t(wd(17, "arrives"));
    const h = 440, y = 930, x0 = 280, wk = 1.25, v = wspd("vp_aj2_officer", 2, h) * wk;
    const face = (f: number) => { const p = pt(OFF, 2, x0, y, h, 430, 370); return [p[0] + v * f, p[1]] as [number, number]; };
    return (
      <CamK dur={dur} keys={[K(0, 1.15, 600, 600), K(2, 1.2, face(ar)[0] + 100, 620, ar - 2, "inOut"), K(ar, 1.8, face(ar + 6)[0] + 20, face(ar)[1] + 40, 6)]}>
        <Svg bg={<AJPlate n="cabin" zoom={1.7} ox={1260} oy={640} />}>
          <Smoke x={300} y={420} s={0.55} color="#6b6560" />
          <Smoke x={1700} y={400} s={0.5} color="#6b6560" />
          <Walker c="vp_aj2_officer" pose={2} x={x0} y={y} h={h} walk={wk} />
        </Svg>
      </CamK>
    );
  }, amb: [["birds", 0.06], ["wind", 0.06]], sfx: [[0, "drums", 0.2], [sx(17, "arrives"), "drums", 0.14]] },
  // 18 "His oldest brother Hugh dies after a battle." Hugh himself first (his sheet pose 4: sitting worn out on a
  // stool after the battle, tag on "Hugh"), then a hard cut on "dies" to his grave with the wreath at dusk in the rain (quiet).
  { a: ln(18), el: (t, dur) => {
    const hu = t(wd(18, "hugh")), di = t(wd(18, "dies")), bt = t(wd(18, "battle"));
    const H = { x: 960, y: 1060, h: 660 };
    const [fx, fy] = pt(HUGH, 4, H.x, H.y, H.h, 300, 250);
    return (
      <CamK dur={dur} keys={[K(0, 1.15, fx, fy + 140), K(hu, 1.3, fx, fy + 20, 6), K(di, 1.6, 920, 680, 1), K(di + 1, 1.8, 920, 640, 8), K(bt, 1.6, 960, 700, 30, "inOut")]}>
        <Svg bg={<AJPlate n="cabin" grade="dusk" zoom={2.0} ox={420} oy={700} />}>
          <Swap t={di}
            a={<>
              <V c={HUGH} p={4} {...H} />
              <PopIn2 at={hu} x={fx} y={fy - 300}><g transform={`translate(${fx} ${fy - 300})`}><TagT text="HUGH" /></g></PopIn2>
            </>}
            b={<>
              <Grave x={920} y={960} s={1.6} name="HUGH" />
              <V c="aj_props6" p={10} x={1200} y={975} h={260} />
            </>} />
          <Rain heavy={0.45} groundY={900} />
        </Svg>
      </CamK>
    );
  }, amb: [["rain", 0.12]], sfx: [[sx(18, "battle"), "boom", 0.07]] },
  // 19 "In 1781, Andrew and his brother Robert are captured by the British."
  // camera: tracks the three walking in -> shove + shake on "captured" -> close-up on the officer on "British"
  { a: ln(19), el: (t, dur) => {
    const an = t(wd(19, "andrew")), rb = t(wd(19, "robert")), cp = t(wd(19, "captured")), br = t(wd(19, "british"));
    const stop = cp + 4;
    const AH = 440, vA = wspd("vp_aj2_youth", 2, AH);
    const OH = 520, vO = wspd("vp_aj2_officer", 2, OH);
    const rbH = 425, rbW = 0.7, vR = wspd("vp_aj2_robert", 2, rbH) * rbW;   // Robert walks slower: he stays ahead of Andrew
    const oStop = 430, wO = (oStop + 150) / Math.max(1, vO * stop);
    const aX = 860 - vA * stop, rX = 1200 - vR * stop, oX = -150, y = 1000;
    const of = pt(OFF, 2, oStop, y, OH, 430, 370);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 420, 620), K(2, 1.15, 860, 620, stop - 4, "inOut"), K(cp, 1.3, 980, 660, 4), K(br, 1.85, of[0] + 30, of[1] + 40, 6)]} shake={[[cp + 1, 6, 10]]}>
        <Svg bg={<AJPlate n="prison" />}>
          <Fly at={cp} frames={6} dx={70} dy={0} cx={0} cy={0}>
            <Walker c="vp_aj2_robert" pose={2} x={rX} y={y} h={rbH} walk={rbW} walkUntil={stop} />
            <Walker c="vp_aj2_youth" pose={2} x={aX} y={y} h={AH} walk={1} walkUntil={stop} bodyFile="tg2/rig/vp_aj2_youth/2/body__noscar.png" />
          </Fly>
          <Walker c="vp_aj2_officer" pose={2} x={oX} y={y} h={OH} walk={wO} walkUntil={stop} />
          <Follow v={vA} until={stop} at={an} x={aX} y={y - AH - 40} push={{ at: cp, dx: 70 }} hide={br}><TagT text="ANDREW" /></Follow>
          <Follow v={vR} until={stop} at={rb} x={rX} y={y - rbH - 40} push={{ at: cp, dx: 70 }} hide={br}><TagT text="ROBERT" /></Follow>
        </Svg>
      </CamK>
      <Cap text="1781" pos="top" until={an} />
    </>);
  }, amb: PRISON, sfx: [[sx(19, "captured"), "whoosh", 0.14], [sx(19, "captured", 3), "thud", 0.25]] },
  // 20 "Andrew is 13." (close-up on the defiant face; the scowl hardens on "13")
  { a: ln(20), el: (t, dur) => {
    const n13 = t(wd(20, "13"));
    const Y = { x: 900, y: 1060, h: 720 };
    const [fx, fy] = pt(YTH, 0, Y.x, Y.y, Y.h, 360, 350);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.55, fx, fy + 80), K(n13, 2.05, fx, fy + 30, 5)]}>
        <Svg bg={<AJPlate n="prison" zoom={1.3} ox={960} oy={700} />}>
          <YAct {...Y} e={[[0, 0], [n13, 2]]} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1560} y={300} text="AGE 13" at={n13} size={110} rot={-6} /></Over>
    </>);
  }, amb: PRISON, sfx: [[sx(20, "13"), "pop", 0.14]] },
  // 21 "A British officer orders him to clean his boots."
  // camera: two-shot -> close-up on the officer's order on "orders" -> back to the boot between them on "boots"
  { a: ln(21), el: (t, dur) => {
    const or = t(wd(21, "orders")), bo = t(wd(21, "boots"));
    const of = pt(OFF, 6, O6.x, O6.y, O6.h, 410, 370), boot = pt(OFF, 6, O6.x, O6.y, O6.h, 650, 830);
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 1000, 600), K(or, 2.0, of[0] - 110, of[1] + 40, 5), K(bo, 1.2, 1000, 640, 6)]}>
        <Svg bg={<AJPlate n="prison" />}>
          <V c={OFF} p={6} {...O6} stress />
          <YAct {...YA} flip e={[[0, 0], [bo + R, 2]]} />
        </Svg>
      </CamK>
    );
  }, amb: PRISON, sfx: [[sx(21, "boots"), "thud", 0.12]] },
  // 22 "Andrew says no." (close-up on Andrew -> the shouted "NO." + bubble in a two-shot -> cut to the officer turning
  // outraged +4 f; the boot stays on the floor)
  { a: ln(22), el: (t, dur) => {
    const no = t(wd(22, "no"));
    const yf = pt(YTH, 0, YA.x, YA.y, YA.h, 360, 350, true);
    const of = pt(OFF, 0, O0.x, O0.y, O0.h, 390, 370);
    return (
      <CamK dur={dur} keys={[K(0, 1.9, yf[0] + 70, yf[1] + 40), K(no, 1.2, 1060, 560, 3), K(no + R, 1.95, of[0] + 20, of[1] + 30, 1)]}>
        <Svg bg={<AJPlate n="prison" />}>
          {/* officer: still ordering (pose 6) -> outraged (Act angry) +4 f after the "NO."; the boot stays on the floor */}
          <Swap t={no + R} a={<V c={OFF} p={6} {...O6} />} b={<>{BOOT}<Act2 c={OFF} {...O0} e={2} /></>} />
          {/* Andrew: scowl -> the shouted "NO." (speaking face) on the word -> back to the scowl */}
          <YAct {...YA} flip e={[[0, 2], [no, 1], [no + 14, 2]]} />
          <Bubble x={1500} y={260} w={260} text="NO." at={no} tail={[yf[0] + 70, yf[1] - 130]} shout size={64} />
        </Svg>
      </CamK>
    );
  }, amb: PRISON, sfx: [[sx(22, "no"), "pop", 0.12], [sx(22, "no", R), "sub_thump", 0.14]] },
  // 23 "So the officer swings his sword."
  // camera: on the outraged officer -> close as he draws the saber on "officer" (pose 5 + vector saber, blade raised) ->
  // whip wide as the blade swings down (smear) on "swings" -> close-up on Andrew's shocked face on "sword"
  { a: ln(23), el: (t, dur) => {
    const of = t(wd(23, "officer")), sw = t(wd(23, "swings")), sd = t(wd(23, "sword"));
    const f0 = pt(OFF, 0, O0.x, O0.y, O0.h, 390, 370), f5 = pt(OFF, 5, O5.x, O5.y, O5.h, 400, 360);
    const grip = pt(OFF, 5, O5.x, O5.y, O5.h, 705, 478);
    const yf = pt(YTH, 0, YA.x, YA.y, YA.h, 360, 350, true);
    return (
      <CamK dur={dur} keys={[K(0, 1.95, f0[0] + 20, f0[1] + 30), K(of, 1.7, f5[0] + 60, f5[1] + 60, 4), K(sw, 1.1, 1000, 600, 4), K(sd, 2.0, yf[0], yf[1] + 30, 4)]} shake={[[sw + 2, 6, 8]]}>
        <Svg bg={<AJPlate n="prison" />}>
          {BOOT}
          {/* outraged officer -> draws the saber on "officer" (pose 5, blade raised) -> swings it down on "swings" */}
          <Swap t={of} a={<Act2 c={OFF} {...O0} e={2} />} b={<OSaber keys={[[0, -72], [sw - 1, 4]]} />} />
          <YAct {...YA} flip e={[[0, 2], [sw + R, 3]]} />
          <Smear cx={grip[0]} cy={grip[1]} R={300} a0={-78} a1={8} at={sw} w={80} />
        </Svg>
      </CamK>
    );
  }, amb: PRISON, sfx: [[sx(23, "swings"), "swish", 0.4]] },
  // 24 "It cuts Andrew's hand to the bone and gashes his head."
  // camera: punch + shake on "cuts" (blade down, red slash, Andrew swaps to the raised bandaged palm) -> close on the hand on "hand" ->
  // jolt on "bone" -> close on the head on "gashes" (red slash, the scar appears)
  { a: ln(24), el: (t, dur) => {
    const ct = t(wd(24, "cuts")), hd = t(wd(24, "hand")), bn = t(wd(24, "bone")), gs = t(wd(24, "gashes"));
    const hand = pt(YTH, 6, Y6.x, Y6.y, Y6.h, 737, 433, true), face = pt(YTH, 6, Y6.x, Y6.y, Y6.h, 400, 360, true), scar = pt(YTH, 6, Y6.x, Y6.y, Y6.h, 342, 215, true);
    return (
      <CamK dur={dur} keys={[K(0, 1.3, 1100, 600), K(ct, 1.45, 1150, 640, 3), K(hd, 2.0, hand[0], hand[1] - 20, 6), K(bn, 2.25, hand[0], hand[1] - 10, 3), K(gs, 2.1, face[0], face[1] - 20, 4)]}
        shake={[[ct, 8, 14], [bn, 5, 8], [gs, 8, 12]]}>
        <Svg bg={<AJPlate n="prison" />}>
          {BOOT}
          {/* the saber: raised -> cuts down onto the raised hand on "cuts" -> raised again -> slashes at the head on "gashes" */}
          <OSaber keys={[[0, -72], [ct - 2, 3], [gs - 7, -82], [gs - 2, -14]]} />
          {/* Andrew: shocked (scar-free) -> the bandaged palm raised from the cut on (still scar-free) -> the scar from "gashes" */}
          <Steps s={[[0, <YAct {...YA} flip e={3} />], [ct, <YHand {...Y6} flip />], [gs + 1, <YHand {...Y6} flip scar />]]} />
          <Slash x={hand[0] - 10} y={hand[1] - 20} at={ct} len={330} rot={-35} />
          <Slash x={scar[0]} y={scar[1]} at={gs} len={240} rot={-25} />
        </Svg>
      </CamK>
    );
  }, amb: PRISON, sfx: [[sx(24, "cuts"), "slash", 0.45], [sx(24, "bone"), "wood_crack", 0.14], [sx(24, "gashes"), "slash", 0.4]] },
  // 25 "He keeps that scar for life." (close-up on the head, creeping onto the scar on "scar")
  { a: ln(25), el: (t, dur) => {
    const sc = t(wd(25, "scar"));
    const A = { x: 960, y: 1080, h: 760 };
    const face = pt(YTH, 0, A.x, A.y, A.h, 360, 350), scar = pt(YTH, 0, A.x, A.y, A.h, 314, 199);
    return (
      <CamK dur={dur} keys={[K(0, 1.9, face[0], face[1] + 20), K(sc, 2.6, scar[0] + 40, scar[1] + 30, 10, "inOut")]}>
        <Svg bg={<AJPlate n="prison" grade="dark" zoom={1.3} ox={960} oy={600} />}>
          <Act2 c={YTH} {...A} e={0} />
        </Svg>
      </CamK>
    );
  }, amb: PRISON, sfx: [[sx(25, "scar"), "ding", 0.06]] },
  // 26 "And he keeps the grudge even longer." (angry face + vein on "grudge", slow push)
  { a: ln(26), el: (t, dur) => {
    const gr = t(wd(26, "grudge")), lg = t(wd(26, "longer"));
    const A = { x: 960, y: 1080, h: 760 };
    const [fx, fy] = pt(YTH, 0, A.x, A.y, A.h, 360, 350);
    return (
      <CamK dur={dur} keys={[K(0, 1.6, fx, fy + 60), K(gr, 1.95, fx, fy + 30, 5), K(lg, 2.25, fx, fy + 20, dur - lg, "inOut")]}>
        <Svg bg={<AJPlate n="prison" grade="dark" zoom={1.3} ox={960} oy={600} />}>
          <Act2 c={YTH} {...A} e={[[0, 0], [gr, 2]]} vein={gr + 2} />
          <AngerTint at={gr} />
        </Svg>
      </CamK>
    );
  }, amb: PRISON, sfx: [[sx(26, "grudge"), "sub_thump", 0.2]] },
  // 27 "Robert dies of smallpox." (dim prison: the boy under the blanket on the straw bed; the wreath on "dies"; quiet)
  { a: ln(27), el: (t, dur) => {
    const di = t(wd(27, "dies"));
    return (
      <CamK dur={dur} keys={[K(0, 1.6, 380, 720), K(2, 1.9, 380, 730, dur - 4, "inOut")]}>
        <Svg bg={<AJPlate n="prison" grade="night" />}>
          <V c={ROB} p={7} x={430} y={790} h={225} />
          <V c="aj_props6" p={10} x={780} y={880} h={170} at={di} />
        </Svg>
      </CamK>
    );
  }, amb: [["night", 0.07]] },
  // 28 "Then his mother dies too, of cholera, after going to help relatives held on a British prison ship."
  // camera: tracks the mother's lantern along the night bank -> close on the lamp as it dies on "dies" -> pulls back to
  // the river on "help" -> pushes onto the prison hulk on "prison ship"
  { a: ln(28), el: (t, dur) => {
    const di = t(wd(28, "dies")), hp = t(wd(28, "help")), ps = t(wd(28, "prison"));
    const h = 340, y = 950, x0 = 120, v = wspd("vp_aj2_elizabeth", 5, h);
    const stop = di + 10;
    const mx = x0 + v * stop;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.4, x0 + 140, 800), K(2, 1.4, mx + 40, 800, di - 2, "inOut"), K(di, 1.75, mx + 40, 810, 6), K(hp, 1.0, 960, 540, 30, "inOut"), K(ps, 1.6, 1400, 560, 10)]}>
        <Svg bg={<NightRiver />}>
          <LampDefs />
          <Hulk x={1400} y={620} s={0.85} />
          {/* the mother carrying linen and a water bowl to the sick relatives; her warm light dies on "dies", then she fades */}
          <FadeG at={di + 14} frames={30}>
            <Glow x={(f) => x0 + v * Math.min(f, stop) + 40} y={y - h * 0.55} r={h * 0.9} out={di} />
            <Walker c="vp_aj2_elizabeth" pose={5} x={x0} y={y} h={h} walk={1} walkUntil={stop} />
          </FadeG>
        </Svg>
      </CamK>
      <Cap text="British prison ship" pos="top" at={ps} />
    </>);
  }, amb: [["night", 0.08], ["wind", 0.05]] },
  // 29 "By 14, Andrew Jackson has no family left." (dusk yard: Andrew alone on a stool, pose 4; slow pull-back)
  { a: ln(29), el: (t, dur) => {
    const nf = t(wd(29, "no"));
    const A = { x: 1180, y: 930, h: 370 };
    const face = pt(YTH, 4, A.x, A.y, A.h, 400, 370);
    return (<>
      <CamK dur={dur} keys={[K(0, 2.0, face[0] - 40, face[1] + 40), K(4, 1.0, 960, 540, nf + 20, "inOut")]} drift={0}>
        <Svg bg={<AJPlate n="cabin" grade="dusk" zoom={1.7} ox={1260} oy={640} />}>
          <V c={YTH} p={4} {...A} />
        </Svg>
      </CamK>
      <Cap text="Age 14" pos="top" />
    </>);
  }, amb: [["night", 0.06], ["wind", 0.05]] },
  // 30 "Just a scar, a temper, and a deep hatred of the British." (three icons pop on their words; X on "British")
  { a: ln(30), el: (t, dur) => {
    const sc = t(wd(30, "scar")), tp = t(wd(30, "temper")), ht = t(wd(30, "hatred")), br = t(wd(30, "british"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(sc, 1.12, 700, 520, 6), K(tp, 1.12, 960, 520, 6), K(ht, 1.12, 1220, 520, 6), K(br, 1.08, 980, 500, 4)]} drift={0.02}>
        <Svg bg={<AJPlate n="cabin" grade="dusk" />} dim={0.62}>
          <Badge x={420} y={470} r={165} at={sc} label="A SCAR">
            <V c="aj_props1" p={3} x={0} y={70} h={150} />
            <path d="M -70 -60 L 60 -20 M -40 -90 L -10 -10 M 10 -85 L 40 -5" stroke="#d8363a" strokeWidth={14} strokeLinecap="round" />
          </Badge>
          <Badge x={960} y={470} r={165} at={tp} label="A TEMPER">
            <HeadIcon c={YTH} e={2} x={0} y={10} size={250} />
            <Vein x={85} y={-80} at={tp + 6} s={1.3} />
          </Badge>
          <Badge x={1500} y={470} r={165} at={ht} label="HATRED OF THE BRITISH">
            <V c={OFF} p={11} x={0} y={128} h={250} />
          </Badge>
          <RedX x={1500} y={470} h={300} at={br} />
        </Svg>
      </CamK>
    );
  }, amb: [["wind", 0.06]], sfx: [[sx(30, "scar"), "pop", 0.12], [sx(30, "temper"), "pop", 0.12], [sx(30, "hatred"), "pop", 0.12], [sx(30, "british"), "sub_thump", 0.26]] },
  // 31 "Remember that last one. It comes back." (studio: Quill points at the pinned "hatred of the British" icon)
  // camera: Quill + the cork board -> push to the board on "last" -> closer on the X'd officer on "comes back"
  { a: ln(31), el: (t, dur) => {
    const la = t(wd(31, "last")), cm = t(wd(31, "comes"));
    const Q = { x: 980, y: 1012, h: 500 };
    const wing = qWing(Q.x, Q.y, Q.h);
    const H: [number, number] = [1762, 300];
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 1150, 560), K(la, 1.3, 1300, 520, 8), K(cm, 1.42, 1234, 520, 6)]}>
        <Svg bg={<AJPlate n="studio" />}>
          <Pinned x={1385} y={300} r={85} at={-10} label="SCAR"><V c="aj_props1" p={3} x={0} y={34} h={70} /></Pinned>
          <Pinned x={1562} y={300} r={85} at={-10} label="TEMPER"><HeadIcon c={YTH} e={2} x={0} y={4} size={120} /></Pinned>
          <Pinned x={H[0]} y={H[1]} r={85} at={-10} label="BRITISH"><V c={OFF} p={11} x={0} y={62} h={120} /></Pinned>
          <RedX x={H[0]} y={H[1]} h={150} at={-10} />
          <Pointer x0={wing[0] - 6} y0={wing[1] + 4} x1={H[0] - 52} y1={H[1] + 70} />
          <Quill pose="speaking_facing_right" {...Q} talk />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(31, "comes"), "sub_thump", 0.16]] },
];

// ---------------------------------------------------------------------------------------------- small local pieces
/** The Florida map (pack aj_props2/4) popping in (S-curve, 11 f) in the empty upper right of the plaza. */
function PopMap({ at }: { at: number }) {
  return <PopIn2 at={at} x={1400} y={440}><V c="aj_props2" p={4} x={1400} y={440 + 215} h={430} /></PopIn2>;
}
/** Group pop-in about x,y (0 -> 1 over 11 f with overshoot). */
function PopIn2({ at, x, y, children }: { at: number; x: number; y: number; children: React.ReactNode }) {
  return <PopScale at={at} x={x} y={y}>{children}</PopScale>;
}
const PopScale: React.FC<{ at: number; x: number; y: number; children: React.ReactNode }> = ({ at, x, y, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 11], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  return <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>{children}</g>;
};
/** A label that rides along with a walker (constant speed v from frame 0 until `until`, plus a shove). */
const Follow: React.FC<{ v: number; until: number; at: number; x: number; y: number; push?: { at: number; dx: number }; hide?: number; children: React.ReactNode }> = ({ v, until, at, x, y, push, hide = 1e9, children }) => {
  const f = useCurrentFrame();
  if (f < at || f >= hide) return null;
  const p = push ? push.dx * interpolate(f - push.at, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 0;
  const s = interpolate(f - at, [0, 6], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });
  return <g transform={`translate(${x + v * Math.min(f, until) + p} ${y}) scale(${s})`}>{children}</g>;
};
const TagT: React.FC<{ text: string }> = ({ text }) => (
  <text textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={46} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">{text}</text>
);
/** Warm red anger tint creeping in over the frame edges. */
const AngerTint: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = interpolate(f - at, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <g opacity={o}>
      <defs><radialGradient id="aj-anger" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#8a1010" stopOpacity={0} /><stop offset="1" stopColor="#8a1010" stopOpacity={0.55} /></radialGradient></defs>
      <rect width={1920} height={1080} fill="url(#aj-anger)" />
    </g>
  );
};
/** Fade a group out (the mother is gone after her lamp dies). */
const FadeG: React.FC<{ at: number; frames: number; children: React.ReactNode }> = ({ at, frames, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f - at, [0, frames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return o > 0 ? <g opacity={o}>{children}</g> : null;
};
/** Icon pinned to the studio cork board: small badge, red pin, label under. */
const Pinned: React.FC<{ x: number; y: number; r: number; at: number; label: string; children: React.ReactNode }> = ({ x, y, r, label, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 4} cx={5} cy={7} fill="#000" opacity={0.25} />
    <circle r={r} fill="#f3ecd8" stroke={INK} strokeWidth={6} />
    {children}
    <circle cx={0} cy={-r + 6} r={11} fill="#d8363a" stroke={INK} strokeWidth={4} />
    <text y={r + 34} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={30} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">{label}</text>
  </g>
);
