import React from "react";
import { staticFile, useCurrentFrame } from "remotion";
import { makeAlign, Over, Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cap, Puff, QMarks, Quill, SImg, Speed, Stamp } from "../Thanksgiving3/Kit";
import { Act, Splat, V } from "../VP/VKit";
import { CamK, type CK } from "../WHD/WKit";
import { Shake, Tag2 } from "../WHD/WH1Parts";
import { Fall } from "../WHD/WH2Parts";
import { AJPlate } from "./AJKit";
import {
  ArrowLabel, Blast, BulletBoard, ChapterCard, ClickTicks, Drip, Grade, GunSmoke, Horse, NameCardL, PistolCase, Rider, Target,
  ThinBody, Wind, XRay, YearCounter, YearFlip, GazetteText, hspeed,
} from "./AJ1bParts";
import DATA from "./ep/aj1.json";

/**
 * Part B: "Number 2: The Duel" (VO lines 32-56) + the 1.4 s tail. Racecourse argument (1806), the Gazette insults,
 * the challenge, the duel clearing at dawn (Dickinson fires first, the bullet stays in Jackson's chest, the half-cock
 * misfire, the re-cock and the shot), Jackson riding home, the bullet through three sheets of his life, Quill's
 * BULLET COUNT board, "A WIN". Every beat lands on a word (`wd`), 2-4 camera moves per shot (CamK), text outside CamK.
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln, wd } = makeAlign(D);
const R = 4;

const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
/** sfx frame of word w (line i) inside the shot that starts at line `base` (default: the same line). */
const sx = (i: number, w: string, d = 0, base = i) => Math.round((wd(i, w) - ln(base)) * 30) + d;

const JD = "aj_jackson_duel", DK = "aj_dickinson";
/** Sheet drawing sizes (px) of the poses used here (bbox = the whole PNG). */
const SZ: Record<string, [number, number]> = {
  [`${JD}/0`]: [454, 906], [`${JD}/1`]: [422, 903], [`${JD}/3`]: [668, 981], [`${JD}/4`]: [816, 947],
  [`${DK}/0`]: [467, 1013], [`${DK}/1`]: [428, 1012], [`${DK}/3`]: [592, 919], [`${DK}/4`]: [692, 927], [`${DK}/5`]: [976, 898], [`${DK}/6`]: [570, 890],
  "aj_jackson_general/0": [469, 965], "aj_jackson_president/0": [442, 957],
};
/** On-screen height of pose p of character c at a common px scale k. */
const hk = (c: string, p: number, k: number) => SZ[`${c}/${p}`][1] * k;
/** Sprite px -> frame px for a sheet drawing placed with feet x,y and height h (flip = mirrored). */
const at = (c: string, p: number, x: number, y: number, h: number, flip = false) => (px: number, py: number): [number, number] => {
  const [W, H] = SZ[`${c}/${p}`];
  const k = h / H;
  return [x + (flip ? -1 : 1) * (px - W / 2) * k, y - (H - py) * k];
};

const BIRDS: [string, number][] = [["birds", 0.12]];
const RACE: [string, number][] = [["birds", 0.12], ["crowd", 0.05]];
const STUDIO: [string, number][] = [["room", 0.07]];   // same studio bed as Part A

/** Jackson's chest wound (a small dark-red hole), in the sprite's own px (pose 3: his left breast). */
const Wound: React.FC<{ x: number; y: number; at?: number }> = ({ x, y, at: a = -1e9 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return <g><circle cx={x} cy={y} r={15} fill="#8e0f1c" stroke="#1d1712" strokeWidth={5} /><circle cx={x + 4} cy={y + 22} r={6} fill="#a8121f" /></g>;
};
/** The coat's lower skirt billowing in the wind (pose 3 drawn again over itself, clipped to the skirt, widened). */
const CoatFlap: React.FC = () => {
  const f = useCurrentFrame();
  const b = 0.012 + 0.014 * (Math.floor(f / 3) % 2) + 0.006 * Math.sin(f / 5);
  return (
    <g>
      <defs><clipPath id="ajb-skirt"><rect x={284} y={690} width={278} height={104} /></clipPath></defs>
      <g clipPath="url(#ajb-skirt)"><g transform={`translate(440 0) scale(${1 + b} 1) translate(-440 0)`}>
        <SImg href={staticFile(`tg2/vp/${JD}/3.png`)} x={0} y={0} width={668} height={981} />
      </g></g>
    </g>
  );
};
/** A flying ball + speed streak (the bullet) from (x0,y) to (x1,y) over `n` frames ending at `t`. */
const Bullet: React.FC<{ x0: number; x1: number; y: number; t: number; n?: number }> = ({ x0, x1, y, t, n = 4 }) => {
  const f = useCurrentFrame();
  if (f < t - n || f >= t) return null;
  const x = x0 + ((x1 - x0) * (f - (t - n) + 1)) / n;
  return (
    <g>
      <path d={`M ${x - 260} ${y - 10} L ${x} ${y} L ${x - 260} ${y + 10} Z`} fill="#fff" stroke="#1d1712" strokeWidth={3} opacity={0.9} />
      <circle cx={x} cy={y} r={11} fill="#8d9199" stroke="#1d1712" strokeWidth={4} />
    </g>
  );
};
/** Moon with a soft glow (night grade). */
const Moon: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g><circle cx={x} cy={y} r={150} fill="#dfe8ff" opacity={0.12} /><circle cx={x} cy={y} r={62} fill="#f4f1dc" stroke="#1d1712" strokeWidth={5} /></g>
);

// ---- staging constants (frame px) ----
// duel two-shot: Dickinson left aiming right, Jackson right facing him, ~25 paces apart on the clearing grass
const TS = { k: 0.5, dx: 420, jx: 1520, y: 905 };
const d5 = at(DK, 5, TS.dx, TS.y, hk(DK, 5, TS.k));
const j3 = at(JD, 3, TS.jx, TS.y, hk(JD, 3, TS.k));
const D_MUZ = d5(975, 250);
// Jackson medium (lines 47, 48, 50): aiming pose 4 flipped (faces left), right of frame
const JM = { x: 1200, y: 1060, k: 0.917 };
const j4m = at(JD, 4, JM.x, JM.y, hk(JD, 4, JM.k), true);
const J4M_MUZ = j4m(805, 290), J4M_HAM = j4m(560, 272), J4M_FACE = j4m(270, 250);

export const SHOTS_B: Shot[] = [
  // 32 Number 2: The Duel.  Chapter card over the dimmed duel clearing (two tiny duellists far apart at the bottom, below the title).
  { a: ln(32), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.12, 960, 600, 50, "inOut")]}>
      <Svg bg={<AJPlate n="duel" />}>
        <Grade color="#7a3410" o={0.1} />
        <V c={DK} p={5} x={430} y={1010} h={hk(DK, 5, 0.3)} />
        <V c={JD} p={3} x={1490} y={1010} h={hk(JD, 3, 0.3)} />
      </Svg>
    </CamK>
    <ChapterCard n={2} title="The Duel" />
  </>), amb: BIRDS, sfx: [[0, "whoosh", 0.12], [2, "sub_thump", 0.22]] },

  // 33 Fast forward to 1806.  Tear-off calendar over the racecourse: 1781 -> 1806 on "forward".."1806", push in on it.
  { a: ln(33), el: (t, dur) => {
    const fw = t(wd(33, "forward")), yr = t(wd(33, "1806"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(fw, 1.08, 1100, 520, 14), K(yr, 1.4, 1320, 470, 6)]}>
        <Svg bg={<AJPlate n="racecourse" />} dim={0.18}>
          <YearFlip x={1320} y={300} s={0.82} from={1781} to={1806} at={fw - 2} end={yr} />
          <Speed x={1080} y={480} at={fw - 2} frames={yr - fw + 4} dir={1} />
        </Svg>
      </CamK>
    );
  }, amb: RACE, sfx: [[sx(33, "forward", -2), "whoosh", 0.16], [sx(33, "forward", 4), "paper", 0.12], [sx(33, "forward", 14), "paper", 0.12], [sx(33, "1806"), "ding", 0.16]] },

  // 34 Jackson is a rich Tennessee planter now, and he gets into an argument about a horse race.
  // camera: close on Jackson (smug on "rich") -> two-shot on "and" -> tighter on both on "argument" (both flare up) ->
  // pull back on "horse race" to reveal the race thundering past behind them
  { a: ln(34), el: (t, dur) => {
    const rich = t(wd(34, "rich")), and = t(wd(34, "and")), arg = t(wd(34, "argument")), hr = t(wd(34, "horse"));
    const k = 0.706;
    const hv = hspeed(420, 10, 26);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.7, 560, 600), K(and, 1.25, 960, 620, 12, "inOut"), K(arg, 1.45, 970, 600, 6), K(hr, 1.0, 960, 540, 10)]}>
        <Svg bg={<AJPlate n="racecourse" />}>
          <Horse x={1060 - hv * hr} y={830} h={420} flip cycle={10} amp={26} dust />
          <Horse x={1420 - hv * hr} y={845} h={430} flip cycle={10} amp={26} from={3} dust />
          <Act c={JD} x={560} y={1040} h={hk(JD, 0, k)} e={[[0, 0], [rich, 5], [arg, 2]]} talk={[arg + 2, dur]} gesture={10} vein={arg + 3} />
          <Swap t={arg + R} a={<Act c={DK} x={1380} y={1040} h={hk(DK, 0, k)} e={0} />}
            b={<V c={DK} p={4} x={1380} y={1040} h={hk(DK, 4, k)} flip stress />} />
        </Svg>
      </CamK>
      <Cap text="Nashville, Tennessee" at={t(wd(34, "tennessee"))} until={and} />
    </>);
  }, amb: RACE, sfx: [[sx(34, "and", -20), "gallop", 0.14], [sx(34, "argument"), "gallop", 0.18], [sx(34, "horse"), "gallop", 0.22], [sx(34, "horse", 6), "neigh", 0.14], [sx(34, "race"), "cheer", 0.1]] },

  // 35 Of course it's a horse race.  Quill at the rail (story mode: beak closed), deadpan; a horse trots past behind him;
  // side-eye to camera on "race" with a punch-in.
  { a: ln(35), el: (t, dur) => {
    const co = t(wd(35, "course")), ra = t(wd(35, "race"));
    return (
      <CamK dur={dur} keys={[K(0, 1.25, 900, 640), K(co, 1.5, 900, 690, 20, "inOut"), K(ra, 2.0, 905, 660, 5)]}>
        <Svg bg={<AJPlate n="racecourse" />}>
          <Horse x={1560 - hspeed(220, 10, 26) * ra} y={760} h={220} flip cycle={10} amp={26} dust />
          <Swap t={ra} a={<Quill pose="deadpan_wings_folded" x={900} y={860} h={300} />} b={<Quill pose="nervous_side_glance" x={900} y={860} h={300} />} />
        </Svg>
      </CamK>
    );
  }, amb: RACE, sfx: [[sx(35, "horse", -10), "gallop", 0.16]] },

  // 36 A lawyer named Charles Dickinson calls him a worthless scoundrel, a poltroon, and a coward, in print.
  // Name card (left half) over the dimmed racecourse with Dickinson reading on the right -> insert: the Nashville Gazette,
  // each insult typing on its word with the camera on that line -> "in print": the paper lifts and SLAPS down.
  { a: ln(36), el: (t, dur) => {
    const calls = t(wd(36, "calls")), wo = t(wd(36, "worthless")), po = t(wd(36, "poltroon")), cw = t(wd(36, "coward")), inn = t(wd(36, "in")), pr = t(wd(36, "print"));
    const GZ = { x: 960, y: 1060, h: 1000 };
    const g = (px: number, py: number): [number, number] => [GZ.x + (px - 534) * (GZ.h / 809), GZ.y - (809 - py) * (GZ.h / 809)];
    const L1 = g(580, 545), L2 = g(580, 627), L3 = g(580, 709);
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(36, "charles")), 1.12, 1250, 560, 30, "inOut")]}>
          <Svg bg={<><AJPlate n="racecourse" /><rect width={1920} height={1080} fill="#0b0f14" opacity={0.62} /></>}>
            <V c={DK} p={3} x={1440} y={1040} h={hk(DK, 3, 0.75)} stress />
          </Svg>
        </CamK>],
        [calls, <CamK dur={dur} keys={[K(0, 1.0), K(wo, 1.45, L1[0], L1[1], 6), K(po, 1.45, L2[0], L2[1], 5), K(cw, 1.45, L3[0], L3[1], 4), K(inn, 1.0, 960, 540, 5)]} shake={[[pr, 8, 12]]}>
          <Svg bg={<rect width={1920} height={1080} fill="#2a2018" />}>
            <PaperSlap lift={inn} slam={pr}>
              <V c="aj_props1" p={9} x={GZ.x} y={GZ.y} h={GZ.h}>
                <GazetteText lines={[[wo, "Worthless scoundrel"], [po, "Poltroon"], [cw, "Coward"]]} />
              </V>
            </PaperSlap>
          </Svg>
        </CamK>],
      ]} />
      <NameCardL name="Charles Dickinson" sub="Tennessee lawyer" until={calls} />
    </>);
  }, amb: RACE, sfx: [[sx(36, "calls"), "paper", 0.2], [sx(36, "worthless"), "type_tick", 0.15], [sx(36, "poltroon"), "type_tick", 0.15], [sx(36, "coward", 2), "type_tick", 0.15],
    [sx(36, "in"), "whoosh", 0.12], [sx(36, "print"), "thud", 0.4], [sx(36, "print"), "paper", 0.15]] },

  // 37 So Jackson challenges him to a duel.  Close on Jackson: anger + vein + arms up on "challenges" (punch + shake) ->
  // the dueling pistol case on the track: it snaps open on "duel".
  { a: ln(37), el: (t, dur) => {
    const ch = t(wd(37, "challenges")), hm = t(wd(37, "him")), du = t(wd(37, "duel"));
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.5, 760, 620), K(ch, 1.85, 760, 590, 5)]} shake={[[ch, 6, 8]]}>
          <Svg bg={<AJPlate n="racecourse" zoom={1.2} ox={760} oy={900} />}>
            <Act c={JD} x={760} y={1060} h={hk(JD, 0, 0.75)} e={[[0, 0], [ch, 2]]} talk={[ch, dur]} gesture={16} stress vein={ch + 2} />
          </Svg>
        </CamK>],
        [hm, <CamK dur={dur} keys={[K(0, 1.05, 960, 600), K(du, 1.3, 960, 640, 6)]}>
          <Svg bg={<AJPlate n="racecourse" zoom={2.2} ox={960} oy={1080} />}>
            <PistolCase x={960} y={960} h={560} openAt={du} />
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: RACE, sfx: [[sx(37, "challenges"), "sub_thump", 0.2], [sx(37, "duel"), "click", 0.35], [sx(37, "duel", 3), "ding", 0.14]] },

  // 38 May 30th, 1806. Kentucky.  Duel clearing at dawn, slow lateral glide; the two duellists far apart; caption.
  { a: ln(38), el: (t, dur) => {
    const ky = t(wd(38, "kentucky"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.3, 640, 560), K(2, 1.15, 1200, 560, 80, "inOut")]}>
        <Svg bg={<AJPlate n="duel" />}>
          <Grade color="#7a3410" o={0.13} />
          <V c={DK} p={1} x={560} y={800} h={hk(DK, 1, 0.3)} />
          <V c={JD} p={3} x={1360} y={800} h={hk(JD, 3, 0.3)} />
        </Svg>
      </CamK>
      <Cap text="May 30, 1806" until={ky} />
      <Cap text="May 30, 1806 · Kentucky" at={ky} />
    </>);
  }, amb: [["birds", 0.14], ["wind", 0.05]] },

  // 39 Dickinson is known as one of the best shots around.  Dickinson aiming; two practice shots hit a target's bullseye
  // ("best", "shots"); tag BEST SHOT; camera: wide -> face + arm -> include the target on the shots -> onto the bullseye.
  { a: ln(39), el: (t, dur) => {
    const kn = t(wd(39, "known")), be = t(wd(39, "best")), sh = t(wd(39, "shots")), ar = t(wd(39, "around"));
    const p = { x: 640, y: 1000, h: hk(DK, 5, 0.78) };
    const muz = at(DK, 5, p.x, p.y, p.h)(975, 250);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(kn, 1.5, 700, 520, 14, "inOut"), K(be, 1.2, 1100, 560, 6), K(ar, 1.8, 1560, 600, 8)]} shake={[[be, 5, 6], [sh, 5, 6]]}>
        <Svg bg={<AJPlate n="duel" zoom={1.15} ox={960} oy={700} />}>
          <Target x={1560} y={880} s={0.8} holes={[[be + 2, 6, -8], [sh + 2, -10, 6]]} />
          <V c={DK} p={5} x={p.x} y={p.y} h={p.h} />
          <Blast x={muz[0]} y={muz[1]} at={be} s={0.7} />
          <Blast x={muz[0]} y={muz[1]} at={sh} s={0.7} />
          <GunSmoke x={muz[0]} y={muz[1]} at={be} s={0.7} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1400} y={190} text="BEST SHOT" at={be} size={96} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: BIRDS, sfx: [[sx(39, "best"), "pistol", 0.3], [sx(39, "shots"), "pistol", 0.25], [sx(39, "around"), "ding", 0.1]] },

  // 40 So Jackson's plan is simple.  Jackson close-up, calm; small pushes on "plan" and "simple".
  { a: ln(40), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.6, 900, 610), K(t(wd(40, "plan")), 1.78, 900, 590, 8), K(t(wd(40, "simple")), 1.85, 900, 585, 10)]}>
      <Svg bg={<AJPlate n="duel" zoom={1.25} ox={900} oy={700} />}>
        <Grade color="#7a3410" o={0.08} />
        <Act c={JD} x={900} y={1080} h={hk(JD, 0, 0.773)} e={0} />
      </Svg>
    </CamK>
  ), amb: BIRDS },

  // 41 Let him shoot first.  Push in further; a smug half-smile on "first"; Quill peeks in bottom-left (sweating).
  { a: ln(41), el: (t, dur) => {
    const sh = t(wd(41, "shoot")), fi = t(wd(41, "first"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.85, 900, 585), K(sh, 2.25, 900, 570, 8), K(fi, 2.35, 905, 565, 6)]}>
        <Svg bg={<AJPlate n="duel" zoom={1.25} ox={900} oy={700} />}>
          <Grade color="#7a3410" o={0.08} />
          <Act c={JD} x={900} y={1080} h={hk(JD, 0, 0.773)} e={[[0, 0], [fi, 5]]} />
        </Svg>
      </CamK>
      <Over><Quill pose="nervous_side_glance" x={250} y={1150} h={440} at={sh} enter={{ from: "bottom", frames: 5 }} /></Over>
    </>);
  }, amb: BIRDS },

  // 42 He wears a baggy coat to hide where his body actually is.  Jackson standing steadfast, coat flapping in the
  // wind; push onto the coat on "baggy"; the dashed thin body draws on inside it on "body", "ACTUAL JACKSON" arrow on "actually".
  { a: ln(42), el: (t, dur) => {
    const bg = t(wd(42, "baggy")), bo = t(wd(42, "body")), ac = t(wd(42, "actually"));
    const p = { x: 880, y: 1040, h: hk(JD, 3, 0.897) };
    const s = at(JD, 3, p.x, p.y, p.h);
    const tip = s(470, 560);
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(bg, 1.35, 1000, 580, 10), K(ac, 1.2, 1180, 600, 8)]}>
        <Svg bg={<AJPlate n="duel" zoom={1.2} ox={960} oy={760} />}>
          <Grade color="#7a3410" o={0.06} />
          <Wind y={700} n={4} />
          <V c={JD} p={3} x={p.x} y={p.y} h={p.h}>
            <CoatFlap />
            <ThinBody at={bo} x={432} top={400} bot={782} w={118} />
          </V>
          <ArrowLabel x={1560} y={560} to={[tip[0] + 18, tip[1]]} text={["ACTUAL", "JACKSON"]} at={ac} size={70} />
        </Svg>
      </CamK>
    );
  }, amb: [["birds", 0.1], ["wind", 0.1]], sfx: [[sx(42, "baggy"), "gust", 0.14], [sx(42, "body"), "scribble", 0.12]] },

  // 43 Dickinson fires.  Two-shot ~25 paces: muzzle blast + smoke on "fires", punch toward the shooter + shake.
  { a: ln(43), el: (t, dur) => {
    const fi = t(wd(43, "fires"));
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 600), K(fi, 1.12, 940, 590, 3)]} shake={[[fi, 8, 10]]}>
        <Svg bg={<AJPlate n="duel" />}>
          <Grade color="#7a3410" o={0.08} />
          <V c={DK} p={5} x={TS.dx} y={TS.y} h={hk(DK, 5, TS.k)} />
          <V c={JD} p={3} x={TS.jx} y={TS.y} h={hk(JD, 3, TS.k)} />
          <Blast x={D_MUZ[0]} y={D_MUZ[1]} at={fi} s={0.8} />
          <GunSmoke x={D_MUZ[0]} y={D_MUZ[1]} at={fi} s={0.7} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(43, "fires"), "pistol", 0.45]] },

  // 44 The bullet hits Jackson in the chest, near his heart.  The ball streaks in, red splat on his chest on "hits"
  // (punch + shake), close-up on face + chest on "chest"; he does not move. BULLET COUNT board (top corner) flips 0 -> 1 on "heart".
  { a: ln(44), el: (t, dur) => {
    const hi = t(wd(44, "hits")), ch = t(wd(44, "chest")), he = t(wd(44, "heart"));
    const p = { x: 760, y: 1060, h: hk(JD, 3, 0.917) };
    const heart = at(JD, 3, p.x, p.y, p.h)(520, 545);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(hi, 1.35, 900, 560, 4), K(ch, 1.9, 910, 520, 6), K(he, 2.0, 912, 515, 10)]} shake={[[hi, 10, 14]]}>
        <Svg bg={<AJPlate n="duel" zoom={1.2} ox={760} oy={760} />}>
          <Grade color="#7a3410" o={0.06} />
          <V c={JD} p={3} x={p.x} y={p.y} h={p.h}><Wound x={520} y={545} at={hi} /></V>
          <Bullet x0={-100} x1={heart[0]} y={heart[1]} t={hi} />
          <Splat x={heart[0]} y={heart[1]} at={hi} r={80} />
        </Svg>
      </CamK>
      <Over><BulletBoard x={1650} y={330} w={420} n={1} from={0} flipAt={he} /></Over>
    </>);
  }, amb: BIRDS, sfx: [[sx(44, "hits", -4), "whoosh", 0.12], [sx(44, "hits"), "thud", 0.35], [sx(44, "hits"), "sub_thump", 0.3], [sx(44, "heart"), "ding", 0.2]] },

  // 45 And Jackson just stands there.  Wide two-shot, smoke still drifting from Dickinson's pistol; Dickinson recoils in
  // shock (+4 f after "stands") in a close-up; whip back to Jackson, deadpan, standing, on "there".
  { a: ln(45), el: (t, dur) => {
    const st = t(wd(45, "stands")), th = t(wd(45, "there"));
    const d6 = at(DK, 6, TS.dx, TS.y, hk(DK, 6, TS.k));
    const dFace = d6(250, 230), jFace = j3(480, 260);
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(5, 1.1, 1250, 560, 30, "inOut"), K(st + R, 1.9, dFace[0] + 40, dFace[1] + 40, 4), K(th, 1.75, jFace[0] - 40, jFace[1] + 80, 5)]}>
        <Svg bg={<AJPlate n="duel" />}>
          <Grade color="#7a3410" o={0.08} />
          <Swap t={st + R} a={<V c={DK} p={5} x={TS.dx} y={TS.y} h={hk(DK, 5, TS.k)} />} b={<V c={DK} p={6} x={TS.dx} y={TS.y} h={hk(DK, 6, TS.k)} />} />
          <V c={JD} p={3} x={TS.jx} y={TS.y} h={hk(JD, 3, TS.k)}><Wound x={520} y={545} /></V>
          <GunSmoke x={D_MUZ[0]} y={D_MUZ[1]} at={-28} s={0.7} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(45, "stands", R), "boing", 0.08]] },

  // 46 Blood is running down into his shoe.  Insert on his legs: a red drip runs from the coat down his left leg into
  // the shoe; camera tilts down with it and pushes onto the shoe.
  { a: ln(46), el: (t, dur) => {
    const ru = t(wd(46, "running")), sh = t(wd(46, "shoe"));
    return (
      <CamK dur={dur} keys={[K(0, 1.25, 1150, 560), K(ru, 1.3, 1250, 720, 30, "inOut"), K(sh, 1.75, 1310, 880, 6)]}>
        <Svg bg={<AJPlate n="duel" zoom={2.6} ox={960} oy={1080} />}>
          <Grade color="#7a3410" o={0.06} />
          <V c={JD} p={3} x={900} y={1000} h={2200}>
            <Wound x={520} y={545} />
            <Drip x={506} y0={786} x2={506} y1={953} at={ru} end={sh} w={7} />
          </V>
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(46, "shoe"), "pop", 0.06]] },

  // 47 He raises his pistol.  Swap to the aiming pose on "raises" (facing Dickinson, left); re-frame to include the pistol.
  { a: ln(47), el: (t, dur) => {
    const ra = t(wd(47, "raises"));
    return (
      <CamK dur={dur} keys={[K(0, 1.6, 1300, 520), K(ra, 1.3, 1080, 520, 5), K(t(wd(47, "pistol")), 1.42, 1010, 480, 10)]}>
        <Svg bg={<AJPlate n="duel" zoom={1.2} ox={1200} oy={760} />}>
          <Grade color="#7a3410" o={0.06} />
          <Swap t={ra} a={<V c={JD} p={3} x={JM.x} y={JM.y} h={hk(JD, 3, JM.k)}><Wound x={520} y={545} /></V>}
            b={<V c={JD} p={4} x={JM.x} y={JM.y} h={hk(JD, 4, JM.k)} flip><Wound x={210} y={520} /></V>} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(47, "raises"), "swish", 0.14]] },

  // 48 It doesn't fire.  Click + red "?" over the pistol (push onto the gun) -> cut: Dickinson close-up, shocked, then relief.
  { a: ln(48), el: (t, dur) => {
    const fi = t(wd(48, "fire")), cut = fi + 9;
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.42, 1010, 480), K(fi, 1.6, 980, 450, 4)]} shake={[[fi, 4, 5]]}>
          <Svg bg={<AJPlate n="duel" zoom={1.2} ox={1200} oy={760} />}>
            <Grade color="#7a3410" o={0.06} />
            <V c={JD} p={4} x={JM.x} y={JM.y} h={hk(JD, 4, JM.k)} flip><Wound x={210} y={520} /></V>
            <ClickTicks x={J4M_HAM[0]} y={J4M_HAM[1]} at={fi} s={0.8} />
            <QMarks x={J4M_MUZ[0] + 40} y={J4M_MUZ[1] - 110} at={fi + 2} spread={90} size={130} />
          </Svg>
        </CamK>],
        [cut, <CamK dur={dur} keys={[K(0, 1.75, 960, 520), K(cut + R, 1.85, 960, 510, 6)]}>
          <Svg bg={<AJPlate n="duel" zoom={1.3} ox={700} oy={760} />}>
            <Grade color="#7a3410" o={0.06} />
            <Act c={DK} x={960} y={1080} h={hk(DK, 0, 0.77)} e={[[0, 3], [cut + R, 5]]} />
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: BIRDS, sfx: [[sx(48, "fire"), "click", 0.4], [sx(48, "fire", 13), "gust", 0.06]] },

  // 49 It's stuck at half cock.  Insert: the pistol lock at half cock, jiggled on "stuck"; push onto the hammer, tag HALF COCK.
  { a: ln(49), el: (t, dur) => {
    const st = t(wd(49, "stuck")), ha = t(wd(49, "half"));
    const p = { x: 960, y: 860, h: 520 };
    const ham: [number, number] = [p.x + (585 - 881) * (p.h / 669), p.y - (669 - 110) * (p.h / 669)];
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(st, 1.3, 820, 540, 8), K(ha, 1.9, ham[0] + 60, ham[1] + 80, 6)]}>
        <Svg bg={<AJPlate n="duel" zoom={1.6} ox={960} oy={900} />} dim={0.5}>
          <Shake at={st} until={st + 10} amp={5}><V c="aj_props1" p={6} x={p.x} y={p.y} h={p.h} /></Shake>
          <ClickTicks x={ham[0] + 30} y={ham[1] - 10} at={st} s={1.1} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1420} y={260} text="HALF COCK" at={ha} size={110} color="#f2c94c" rot={-6} /></Over>
    </>);
  }, amb: BIRDS, sfx: [[sx(49, "stuck"), "click", 0.25], [sx(49, "stuck", 6), "click", 0.2], [sx(49, "half"), "pop", 0.12]] },

  // 50 So he re-cocks it, aims again,  Click on "re-cocks" (push onto the hammer, a jolt) -> cut: Dickinson's worried
  // face, sweat on "aims", push in on "again".
  { a: ln(50), el: (t, dur) => {
    const rc = t(wd(50, "re-cocks")), ai = t(wd(50, "aims")), ag = t(wd(50, "again"));
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.42, 1050, 480), K(rc, 1.85, J4M_HAM[0], J4M_HAM[1] + 40, 5), K(t(wd(50, "it")), 1.45, 1150, 470, 10)]} shake={[[rc, 4, 5]]}>
          <Svg bg={<AJPlate n="duel" zoom={1.2} ox={1200} oy={760} />}>
            <Grade color="#7a3410" o={0.06} />
            <V c={JD} p={4} x={JM.x} y={JM.y} h={hk(JD, 4, JM.k)} flip><Wound x={210} y={520} /></V>
            <ClickTicks x={J4M_HAM[0]} y={J4M_HAM[1]} at={rc} s={0.8} />
          </Svg>
        </CamK>],
        [ai, <CamK dur={dur} keys={[K(0, 1.6, 960, 540), K(ai + 2, 1.7, 960, 530, 6), K(ag, 2.0, 965, 500, 8)]}>
          <Svg bg={<AJPlate n="duel" zoom={1.3} ox={700} oy={760} />}>
            <Grade color="#7a3410" o={0.06} />
            <Act c={DK} x={960} y={1080} h={hk(DK, 0, 0.77)} e={4} sweat={ai + R} />
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: BIRDS, sfx: [[sx(50, "re-cocks"), "click", 0.4]] },

  // 51 and fires.  Jackson's blast + smoke on "fires"; red splat on Dickinson, swap to the recoil pose, punch + shake;
  // he keels over backwards onto the grass (dust puff), camera follows him down.
  { a: ln(51), el: (t, dur) => {
    const fi = t(wd(51, "fires"));
    const k = 0.55;
    const jx = 1450, y = 905, dx = 430;
    const muz = at(JD, 4, jx, y, hk(JD, 4, k), true)(805, 290);
    const chest = at(DK, 0, dx, y, hk(DK, 0, k))(233, 560);
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(fi, 1.12, 1100, 560, 2), K(fi + 3, 1.6, dx + 60, 640, 4), K(fi + 14, 1.35, dx + 120, 760, 10)]} shake={[[fi, 6, 10], [fi + 3, 8, 12]]}>
        <Svg bg={<AJPlate n="duel" />}>
          <Grade color="#7a3410" o={0.08} />
          <V c={JD} p={4} x={jx} y={y} h={hk(JD, 4, k)} flip><Wound x={210} y={520} /></V>
          <Swap t={fi + 3} a={<Act c={DK} x={dx} y={y} h={hk(DK, 0, k)} e={4} />}
            b={<Fall at={fi + 7} px={dx} py={y} ang={-84} frames={6}><V c={DK} p={6} x={dx} y={y} h={hk(DK, 6, k)} /></Fall>} />
          <Bullet x0={muz[0]} x1={chest[0] + 20} y={chest[1]} t={fi + 3} n={2} />
          <Splat x={chest[0]} y={chest[1]} at={fi + 3} r={60} />
          <Blast x={muz[0]} y={muz[1]} at={fi} s={0.6} dir={-1} />
          <GunSmoke x={muz[0]} y={muz[1]} at={fi} dir={-1} s={0.6} />
          <Puff x={dx - 240} y={y + 4} at={fi + 12} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(51, "fires"), "pistol", 0.45], [sx(51, "fires", 2), "sub_thump", 0.25], [sx(51, "fires", 12), "thud", 0.3]] },

  // 52 Dickinson dies that night.  The clearing at night, empty but for a coffin; a wreath drops against it on "dies";
  // slow push; night bed.
  { a: ln(52), el: (t, dur) => {
    const di = t(wd(52, "dies"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 600), K(2, 1.22, 960, 760, 60, "inOut")]}>
        <Svg bg={<><AJPlate n="duel" grade="night" /><Moon x={1300} y={190} /></>}>
          <V c="aj_props6" p={9} x={960} y={905} h={250} />
          <V c="aj_props6" p={10} x={700} y={925} h={200} at={di} drop={{ frames: 7, height: 520 }} />
        </Svg>
      </CamK>
    );
  }, amb: [["night", 0.08]] },

  // 53 Jackson rides home with a bullet in his chest.  Tracking shot at dusk: the rigged horse trots in place while the
  // racecourse scrolls past; Jackson seated in the saddle; the X-ray circle pops on his chest on "bullet" (push in).
  { a: ln(53), el: (t, dur) => {
    const ri = t(wd(53, "rides")), bu = t(wd(53, "bullet")), ch = t(wd(53, "chest"));
    const v = hspeed(560, 22, 15);
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ri, 1.15, 920, 500, 20, "inOut"), K(bu, 1.85, 913, 330, 6), K(ch, 2.0, 913, 345, 8)]}>
        <Svg bg={<><Scroll v={v}><AJPlate n="racecourse" zoom={1.6} ox={0} oy={1080} /></Scroll><rect width={1920} height={1080} fill="#7a3410" opacity={0.28} /></>}>
          <Horse x={900} y={905} h={560} flip cycle={22} amp={15} move={0} saddle rider={
            <Rider reins={[845, 775]}><XRay x={228} y={482} r={78} at={bu} /></Rider>} />
        </Svg>
      </CamK>
    );
  }, amb: [["birds", 0.08], ["wind", 0.05]], sfx: [[0, "gallop", 0.14], [sx(53, "rides"), "neigh", 0.1], [sx(53, "bullet"), "pop", 0.12]] },

  // 54 It stays there for the rest of his life.  At the Hermitage: duel-era -> General -> President swap in place as the
  // years count 1806 -> 1845; the X-ray bullet never moves. Push in, final push on "life".
  { a: ln(54), el: (t, dur) => {
    const st = t(wd(54, "stays")), li = t(wd(54, "life"));
    const yf = (y: number) => Math.round(st + ((y - 1806) / 39) * (li - st));
    const g1 = yf(1815), g2 = yf(1829);
    const C: [number, number] = [960, 560], k = 0.85;
    const pose = (c: string, chest: [number, number]) => {
      const [W, H] = SZ[`${c}/0`];
      return <V c={c} p={0} x={C[0] - (chest[0] - W / 2) * k} y={C[1] + (H - chest[1]) * k} h={H * k}><XRay x={chest[0]} y={chest[1]} r={62} /></V>;
    };
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(st, 1.25, 960, 520, 20, "inOut"), K(li, 1.5, 960, 500, 6)]}>
        <Svg bg={<AJPlate n="hermitage" />}>
          <Steps s={[[0, pose(JD, [268, 545])], [g1, pose("aj_jackson_general", [280, 575])], [g2, pose("aj_jackson_president", [258, 565])]]} />
          <PopFlash t={[g1, g2]} x={C[0]} y={C[1] - 120} />
        </Svg>
      </CamK>
      <Over><YearCounter x={1610} y={150} from={1806} to={1845} at={st} end={li} /></Over>
    </>);
  }, amb: BIRDS, sfx: [[sx(54, "stays"), "type_tick", 0.12], [Math.round(((1815 - 1806) / 39) * (wd(54, "life") - wd(54, "stays")) * 30 + sx(54, "stays")), "whoosh", 0.12],
    [Math.round(((1829 - 1806) / 39) * (wd(54, "life") - wd(54, "stays")) * 30 + sx(54, "stays")), "whoosh", 0.12], [sx(54, "life"), "ding", 0.15]] },

  // 55 Most people would call that a near-death experience.  Studio: Quill (talking) beside the BULLET COUNT board
  // showing 1; push onto the board on "call", punch onto Quill's side-eye on "near-death".
  { a: ln(55), el: (t, dur) => {
    const ca = t(wd(55, "call")), nd = t(wd(55, "near-death"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ca, 1.35, 1330, 680, 10), K(nd, 1.75, 640, 690, 5)]}>
        <Svg bg={<AJPlate n="studio" />}>
          <BulletBoard x={1360} y={1010} w={760} n={1} />
          <Swap t={nd} a={<Quill pose="speaking_facing_right" x={620} y={1010} h={470} talk />} b={<Quill pose="nervous_side_glance" x={620} y={1010} h={470} talk />} />
        </Svg>
      </CamK>
    );
  }, amb: STUDIO },

  // 56 Jackson called it a win.  (+1.4 s tail) Jackson's pleased face close-up; push before the stamp; smile + "A WIN"
  // stamp (contain, right half, never over the face) on "win"; hold to the end.
  { a: ln(56), el: (t, dur) => {
    const ca = t(wd(56, "called")), wi = t(wd(56, "win"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.35, 800, 540), K(ca, 1.9, 890, 480, 6), K(wi + 20, 1.95, 895, 478, 40, "inOut")]}>
        <Svg bg={<AJPlate n="duel" zoom={1.2} ox={640} oy={760} />}>
          <Grade color="#7a3410" o={0.06} />
          <Act c={JD} x={640} y={1080} h={hk(JD, 0, 0.883)} e={[[0, 0], [wi, 5]]} gesture={8} stress />
        </Svg>
      </CamK>
      <Stamp lines={["A WIN"]} at={wi} x={1400} y={500} rot={-8} variant="dark" />
    </>);
  }, amb: BIRDS },
];

/** The paper lifts toward camera from `lift` and slams down flat at `slam` (4 f), the "in print" slap. */
function PaperSlap({ lift, slam, children }: { lift: number; slam: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  let s = 1;
  if (f >= lift && f < slam) s = 1 + 0.16 * Math.min(1, (f - lift) / Math.max(1, slam - lift));
  else if (f >= slam) s = 1 + 0.16 * Math.max(0, 1 - (f - slam) / 3);
  return <g transform={`translate(960 600) scale(${s}) translate(-960 -600)`}>{children}</g>;
}

/** The background plate scrolls left at v px/frame (tracking shot: the horse trots in place). */
function Scroll({ v, children }: { v: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  return <g transform={`translate(${-v * f} 0)`}>{children}</g>;
}

/** A white flash ring on the 1-frame sheet swaps (time passes). */
function PopFlash({ t, x, y }: { t: number[]; x: number; y: number }) {
  const f = useCurrentFrame();
  const d = t.map((a) => f - a).find((q) => q >= 0 && q < 5);
  if (d === undefined) return null;
  return <circle cx={x} cy={y} r={260 + d * 60} fill="none" stroke="#fff" strokeWidth={14 - d * 2.5} opacity={1 - d / 5} />;
}
