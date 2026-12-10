import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Episode, epDuration, makeAlign, Over, type Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cap, QMarks, Quill, Speed, Stamp } from "../Thanksgiving3/Kit";
import { Bubble } from "../VP/VKit";
import { CamK, type CK } from "../WHD/WKit";
import { Tag2 } from "../WHD/WH1Parts";
import { Blast, GunSmoke, NameCardL, YearFlip } from "../AJ/AJ1bParts";
import { A, fc, hs, P, TopLabel } from "../AJ/AJ2Parts";
import { ClockBack, Counter, Flash, Ghost, Hearts, INK, Plate, Pr, PStamp, Riches, Title } from "./VPDKit";
import DATA from "./ep/vpd1.json";

/**
 * "Every US Vice President's Death, Explained", Part 1 (master VO 0:00-2:02.45): cold open (four hooks), Quill's
 * title beat (counter at 0, "take a guess"), John Adams, Thomas Jefferson, Aaron Burr. Every beat lands on a word.
 * QUILL IS A FULL CHARACTER IN THE SCENES (user: "not just half body, with expression according to scene"): he stands
 * on the floor of the set at ~70 % of a person's height and changes pose on the motivating word (+4 f as a listener).
 * Beak closed in story scenes; he talks only in his own title-beat lines (21.6-43.0 s).
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln, wd } = makeAlign(D);
const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
const sx = (i: number, w: string, d = 0, base = i) => Math.round((wd(i, w) - ln(base)) * 30) + d;

const ADM = "vd_adams", JEF = "vd_jefferson", BUR = "vd_burr", HJR = "vd_hamjr", JUM = "vd_jumel", KNG = "vd_king", HWL = "vd_hwilson", SHR = "vd_sherman";
const ROOM: [string, number][] = [["room", 0.07]];
const BIRDS: [string, number][] = [["birds", 0.08]];
const NIGHT: [string, number][] = [["night", 0.06]];
const SK = 0.62;           // scene scale: a person ~640 px tall
const QH = 430;            // Quill full-body height in a scene (~70 % of a person)

/** Quill's slate (scoreboard poses) centre + size on screen: pose canvas units measured from the PNG. */
const SLATE: Record<string, { c: [number, number]; w: number; h: number; box: [number, number, number, number] }> = {
  scoreboard_facing_left: { c: [977, 1550], w: 464, h: 279, box: [518, 606, 1526, 1884] },
  scoreboard_celebration: { c: [951, 1498], w: 434, h: 264, box: [396, 589, 1648, 1884] },
};
const slate = (pose: string, x: number, y: number, h: number, flip = false) => {
  const S = SLATE[pose], [bx0, by0, bx1, by1] = S.box, s = h / (by1 - by0), cx = (bx0 + bx1) / 2;
  return { x: x + (flip ? -1 : 1) * (S.c[0] - cx) * s, y: y - (by1 - S.c[1]) * s, w: S.w * s, h: S.h * s };
};

/** SVG group whose opacity ramps from -> to over `frames` starting at `at` (hooks stay inside a component). */
const Ramp: React.FC<{ at: number; frames: number; from: number; to: number; children: React.ReactNode }> = ({ at, frames, from, to, children }) => {
  const o = interpolate(useCurrentFrame(), [at, at + frames], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <g opacity={o}>{children}</g>;
};
/** Character as a black silhouette (the unnamed lawyer before the reveal). */
const Sil: React.FC<{ children: React.ReactNode; id: string }> = ({ children, id }) => (
  <g>
    <defs><filter id={`sil-${id}`} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.07  0 0 0 0 0.09  0 0 0 0 0.16  0 0 0 1 0" /></filter></defs>
    <g filter={`url(#sil-${id})`}>{children}</g>
  </g>
);
/** Green tick drawn on over `frames` (the 1912 ballot). */
const Tick: React.FC<{ x: number; y: number; s: number; at: number; frames?: number }> = ({ x, y, s, at, frames = 6 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, frames], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M -40 0 L -10 34 L 52 -46" fill="none" stroke="#1f9d3a" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />;
};
/** Dashed red arrow with a label between two points (6 days). */
const Span: React.FC<{ x0: number; x1: number; y: number; at: number; text: string }> = ({ x0, x1, y, at, text }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const xe = x0 + (x1 - x0) * p;
  return (
    <g>
      <line x1={x0} y1={y} x2={xe} y2={y} stroke="#e8322a" strokeWidth={12} strokeDasharray="28 14" />
      {p >= 1 && <path d={`M ${x1 - 30} ${y - 26} L ${x1 + 8} ${y} L ${x1 - 30} ${y + 26}`} fill="none" stroke="#e8322a" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />}
      {p >= 1 && <text x={(x0 + x1) / 2} y={y - 34} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={64} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">{text}</text>}
    </g>
  );
};
/** A quill pen scratching a signature on the decree (moves on 2s). */
const PenSign: React.FC<{ x: number; y: number; at: number; w: number }> = ({ x, y, at, w }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const t = f - at, p = Math.min(1, t / 24), st = Math.floor(t / 2) * 2;
  const px = x + p * w, py = y + Math.sin(st * 0.9) * 14;
  const path = Array.from({ length: Math.max(2, Math.floor(p * 24)) }, (_, i) => `${i ? "L" : "M"} ${x + (i / 24) * w} ${y + Math.sin(i * 1.8) * 16}`).join(" ");
  return (
    <g>
      <path d={path} fill="none" stroke="#1d2a5a" strokeWidth={7} strokeLinecap="round" />
      <g transform={`translate(${px} ${py}) rotate(-38)`}>
        <path d="M 0 0 L 10 -40 C 20 -120 60 -190 120 -230 C 110 -160 80 -80 22 -36 Z" fill="#f7f2e4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 6 -20 C 40 -90 80 -160 116 -222" fill="none" stroke={INK} strokeWidth={4} />
        <path d="M 0 0 L 10 -40" stroke="#1d2a5a" strokeWidth={8} strokeLinecap="round" />
      </g>
    </g>
  );
};
/** Padlock icon (lock it in). */
const Lock: React.FC<{ x: number; y: number; s: number; at: number }> = ({ x, y, s, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 4], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  const shut = f - at > 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`}>
      <path d={`M -34 -10 V ${shut ? -48 : -70} A 34 34 0 0 1 34 ${shut ? -48 : -70} V -10`} fill="none" stroke="#e8e2d0" strokeWidth={14} />
      <rect x={-56} y={-14} width={112} height={88} rx={14} fill="#f2c94c" stroke={INK} strokeWidth={8} />
      <circle cx={0} cy={22} r={12} fill={INK} />
    </g>
  );
};

/** Gold down arrow (VP -> PRESIDENT). */
const Arrow: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 5], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  return <path transform={`translate(${x} ${y}) scale(${k})`} d="M -22 -40 H 22 V 10 H 52 L 0 66 L -52 10 H -22 Z" fill="#ffd23f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />;
};
/* Set floors (feet y) per plate. */
const FL = { cuba: 1010, vproom: 1015, cottage: 1020, capitol: 1030, title: 985, parlour: 1015, senate: 1010, road: 1035 };

export const SHOTS_V1: Shot[] = [
  // 0-1  One VP took his oath of office in Cuba... and never made it to Washington.  King raises his hand (oath) on the
  // Matanzas porch; the ship waits at sea; on "never" he coughs into his handkerchief, Quill (presenting) turns sad.
  { a: 0, el: (t, dur) => {
    const cu = t(wd(0, "cuba")), ne = t(wd(1, "never")), wa = t(wd(1, "washington"));
    const kx = 1240, y = FL.cuba;
    const kf = fc(KNG, kx, y, SK);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(4, 1.08, 1000, 560, 60, "inOut"), K(ne, 1.35, kf[0] - 140, kf[1] + 120, 10, "inOut")]}>
        <Svg bg={<Plate n="cuba" grade="warm" />}>
          <Pr n="ship" x={1640} y={520} w={150} bob={3} sfx={false} />
          <Pr n="cal_1853" x={1560} y={330} w={200} at={cu} pop />
          <Swap t={ne} a={<P c={KNG} p={6} x={kx} y={y} k={SK} />} b={<P c={KNG} p={5} x={kx} y={y} k={SK} stress />} />
          <Swap t={ne + 4} a={<Quill pose="speaking_facing_right" x={640} y={y} h={QH} />} b={<Quill pose="pardon_plea" x={640} y={y} h={QH} />} />
        </Svg>
      </CamK>
      <Cap text="Matanzas, Cuba" at={cu} until={wa + 10} />
    </>);
  }, amb: BIRDS, },

  // 2  One collapsed inside the US Capitol.  Henry Wilson writing at his desk; on "collapsed" he is slumped in the
  // armchair; Quill recoils, startled (+4 f).
  { a: ln(2), el: (t, dur) => {
    const co = t(wd(2, "collapsed")), ca = t(wd(2, "capitol"));
    const y = FL.vproom;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 980, 560), K(co, 1.22, 1000, 600, 8)]}>
        <Svg bg={<Plate n="vproom" />}>
          <Swap t={co} a={<P c={HWL} p={5} x={1180} y={y} k={SK} />} b={<P c={HWL} p={6} x={1180} y={y} k={SK} />} />
          <Swap t={co + 4} a={<Quill pose="speaking_facing_right" x={420} y={y} h={QH} />} b={<Quill pose="startled_recoil" x={420} y={y} h={QH} />} />
          <Speed x={560} y={y - 250} at={co + 4} dir={-1} />
        </Svg>
      </CamK>
      <Cap text="The US Capitol" at={ca} />
    </>);
  }, amb: ROOM, sfx: [[sx(2, "collapsed", 1), "thud", 0.14]] },

  // 3  One died on the very same day his divorce became final.  Burr holds the divorce decree (shocked); Quill beside
  // him glances nervously; the decree's date pops large on "final".
  { a: ln(3), el: (t, dur) => {
    const dv = t(wd(3, "divorce")), fi = t(wd(3, "final"));
    const y = FL.cottage;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(dv, 1.18, 1060, 600, 10, "inOut")]}>
        <Svg bg={<Plate n="cottage" />}>
          <P c={BUR} p={6} x={1120} y={y} k={SK} />
          <Quill pose="nervous_side_glance" x={640} y={y} h={QH} at={0} />
          <Pr n="divorce" x={1560} y={470} w={330} at={fi} pop rot={6} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 4-5  And one died six days before the election... and people voted for him anyway.  Sherman with his campaign
  // poster; OCT 30 -> NOV 5 1912 calendars with "6 DAYS"; the 1912 ballot gets a tick next to SHERMAN; Quill deadpan.
  { a: ln(4), el: (t, dur) => {
    const si = t(wd(4, "six")), el = t(wd(4, "election")), vo = t(wd(5, "voted")), an = t(wd(5, "anyway"));
    const y = FL.capitol;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(vo, 1.15, 1150, 560, 10, "inOut")]}>
        <Svg bg={<Plate n="capitol" />}>
          <P c={SHR} p={5} x={560} y={y} k={SK} />
          <Swap t={vo} a={<>
            <Pr n="cal_oct30_1912" x={1120} y={420} w={260} at={si} pop />
            <Pr n="cal_nov5_1912" x={1580} y={420} w={260} at={el} pop />
            <Span x0={1260} x1={1440} y={640} at={el + 4} text="6 DAYS" />
          </>} b={<>
            <Pr n="ballot_1912" x={1250} y={470} w={560} pop at={vo} />
            <Tick x={1090} y={560} s={1.1} at={vo + 8} />
          </>} />
          <Swap t={an + 4} a={<Quill pose="speaking_facing_right" x={1640} y={y} h={QH} flip />} b={<Quill pose="deadpan_wings_folded" x={1640} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(5, "voted", 8, 4), "scribble", 0.12]] },

  // 6-7  This is every US VP's death, explained. / (Quill) Every US VP's Death, Explained.  Title on the orange
  // sunburst; Quill smiles under it, then presents the title himself (beak on the VO).
  { a: ln(6), el: (t, dur) => {
    const q = t(ln(7));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(q, 1.06, 960, 560, 40, "inOut")]}>
        <Svg bg={<Plate n="title" />}>
          <Swap t={q} a={<Quill pose="closing_hoo" x={960} y={FL.title} h={420} />} b={<Quill pose="speaking_facing_right" x={900} y={FL.title} h={420} talk />} />
        </Svg>
      </CamK>
      <Title lines={[["Every US Vice President's", 92], ["Death, Explained", 132]]} y={210} />
    </>);
  }, amb: ROOM, sfx: [[0, "whoosh", 0.12], [2, "sub_thump", 0.2]] },

  // 8  Fifty of them.  Big "50" beside Quill (talking).
  { a: ln(8), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.1, 900, 600), K(2, 1.16, 900, 600, 20, "inOut")]}>
      <Svg bg={<Plate n="title" />}>
        <Quill pose="speaking_facing_right" x={700} y={FL.title} h={460} talk />
        <Tag2 x={1300} y={560} text="50" at={2} size={300} />
        <Tag2 x={1300} y={680} text="VICE PRESIDENTS" at={6} size={70} color="#ffd23f" />
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 9  Quick housekeeping.  Quill, wings folded, deadpan (talking); push in.
  { a: ln(9), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.15, 960, 640), K(3, 1.35, 960, 620, 20, "inOut")]}>
      <Svg bg={<Plate n="title" />}>
        <Quill pose="deadpan_wings_folded" x={960} y={FL.title} h={460} talk />
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 10-11  Every time a VP dies while still in the job, it goes on the board. / It's at zero.  The wooden board drops
  // in beside Quill on "board"; the 0 tile slams into its slot on "zero"; the counter pops in top-right.
  { a: ln(10), el: (t, dur) => {
    const bo = t(wd(10, "board")), ze = t(wd(11, "zero"));
    const bx = 1340, by = 640;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 900, 580), K(bo, 1.0, 1000, 540, 10, "inOut"), K(ze, 1.14, 1180, 560, 8)]}>
        <Svg bg={<Plate n="title" />}>
          <Pr n="board" x={bx} y={by} w={720} at={bo} drop />
          <Pr n="tile_0" x={bx} y={by + 330} w={170} at={ze} pop />
          <Quill pose="speaking_facing_right" x={640} y={FL.title} h={460} talk />
        </Svg>
      </CamK>
      <Counter n={0} at={ze + 6} />
    </>);
  }, amb: ROOM },

  // 12  It will not stay at zero.  Quill side-glances at the board, nervous (talking).
  { a: ln(12), el: (t, dur) => {
    const bx = 1340, by = 640;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.14, 1100, 600), K(3, 1.24, 1000, 640, 24, "inOut")]}>
        <Svg bg={<Plate n="title" />}>
          <Pr n="board" x={bx} y={by} w={720} sfx={false} />
          <Pr n="tile_0" x={bx} y={by + 330} w={170} sfx={false} />
          <Quill pose="nervous_side_glance" x={700} y={FL.title} h={460} talk />
        </Svg>
      </CamK>
      <Counter n={0} />
    </>);
  }, amb: ROOM },

  // 13-16  So quick, take a guess. / How many VPs died while still in office? / Lock it in. / We'll find out.
  // Quill holds up his slate: "?" -> question marks -> a padlock snaps shut -> he folds his wings.
  { a: ln(13), el: (t, dur) => {
    const ho = t(ln(14)), lo = t(ln(15)), fi = t(ln(16));
    const pose = "scoreboard_facing_left", qx = 820, qy = FL.title, qh = 480;
    const sl = slate(pose, qx, qy, qh);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 960, 600), K(ho, 1.2, 960, 600, 10, "inOut"), K(fi, 1.08, 960, 590, 10, "inOut")]}>
        <Svg bg={<Plate n="title" />}>
          <Pr n="board" x={1400} y={680} w={560} sfx={false} />
          <Pr n="tile_0" x={1400} y={937} w={132} sfx={false} />
          <Swap t={fi} a={<>
            <Quill pose={pose} x={qx} y={qy} h={qh} talk />
            {/* slate content: chalk "?" then a padlock */}
            <Swap t={lo} a={<text x={sl.x} y={sl.y + sl.h * 0.3} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={sl.h * 0.9} fill="#efeadb">?</text>}
              b={<Lock x={sl.x} y={sl.y} s={sl.h / 190} at={lo} />} />
            <QMarks x={qx} y={qy - qh - 40} at={t(wd(14, "office"))} />
          </>} b={<Quill pose="deadpan_wings_folded" x={qx} y={qy} h={qh} talk />} />
        </Svg>
      </CamK>
      <Counter n={0} />
    </>);
  }, amb: ROOM, sfx: [[sx(15, "lock", 6, 13), "click", 0.14]] },

  // 17  John Adams.  Parlour; Adams stands right of centre; name card on the left (over empty wall).
  { a: ln(17), el: (t, dur) => {
    const af = fc(ADM, 1300, FL.parlour, SK);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.3, af[0] - 260, af[1] + 140), K(3, 1.36, af[0] - 250, af[1] + 130, 30, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <P c={ADM} p={0} x={1300} y={FL.parlour} k={SK} />
        </Svg>
      </CamK>
      <NameCardL name="John Adams" sub="VP no. 1 (1789-1797)" />
    </>);
  }, amb: ROOM, sfx: [[0, "pop", 0.1]] },

  // 18  Let's start with the first one.  Quill walks... (no rig) slides in from the left and presents Adams; Adams turns
  // to him; a "#1" tag pops over Adams.
  { a: ln(18), el: (t, dur) => {
    const fi = t(wd(18, "first"));
    const ax = 1250, y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 580), K(fi, 1.12, 1000, 580, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <Swap t={fi + 4} a={<P c={ADM} p={0} x={ax} y={y} k={SK} flip />} b={<P c={ADM} p={1} x={ax} y={y} k={SK} />} />
          <Quill pose="speaking_facing_right" x={620} y={y} h={QH} enter={{ from: "left", frames: 8, dist: 700 }} />
          <Tag2 x={ax} y={y - hs(ADM, 0, SK) - 40} text="#1" at={fi} size={110} color="#ffd23f" />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 19  Adams called the vice presidency the most insignificant office ever invented.  Adams orates at the podium in
  // the Senate; the quote card appears top-left on "insignificant"; Quill (foreground right) folds his wings, deadpan.
  { a: ln(19), el: (t, dur) => {
    const ins = t(wd(19, "insignificant")), inv = t(wd(19, "invented"));
    const y = FL.senate;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(4, 1.06, 960, 560, 90, "inOut"), K(ins, 1.12, 900, 560, 10, "inOut")]}>
        <Svg bg={<Plate n="senate" />}>
          <P c={ADM} p={5} x={760} y={y} k={SK} stress />
          <Swap t={ins + 4} a={<Quill pose="speaking_facing_right" x={1380} y={y + 20} h={QH} flip />} b={<Quill pose="deadpan_wings_folded" x={1380} y={y + 20} h={QH} />} />
        </Svg>
      </CamK>
      <TopLabel x={1320} y={190} text={`"The most insignificant`} at={ins} size={56} />
      <TopLabel x={1320} y={260} text={`office ever invented"`} at={inv} size={56} />
    </>);
  }, amb: ROOM },

  // 20  Then he took the upgrade and became president.  Adams beams outside the Capitol; VP -> PRESIDENT; Quill cheers.
  { a: ln(20), el: (t, dur) => {
    const up = t(wd(20, "upgrade")), pr = t(wd(20, "president"));
    const y = FL.capitol;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 580), K(pr, 1.12, 960, 580, 8)]}>
        <Svg bg={<Plate n="capitol" />}>
          <Swap t={up} a={<P c={ADM} p={0} x={800} y={y} k={SK} />} b={<P c={ADM} p={7} x={800} y={y} k={SK} stress />} />
          <Tag2 x={1290} y={240} text="VP" at={up - 2} size={90} />
          <Arrow x={1290} y={330} at={up + 2} />
          <Tag2 x={1290} y={480} text="PRESIDENT" at={pr} size={96} color="#ffd23f" />
          <Swap t={pr + 4} a={<Quill pose="speaking_facing_right" x={1560} y={y} h={QH} flip />} b={<Quill pose="closing_hoo" x={1560} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(20, "president", 0), "ding", 0.1]] },

  // 21  On July 4th, 1826, the fiftieth birthday of the Declaration, Adams died at ninety.  Adams in bed; Quill holds the
  // JULY 4 1826 calendar page on his slate; "50 YEARS" pops on "fiftieth"; on "died" the room dims and Quill turns sad.
  { a: ln(21), el: (t, dur) => {
    const ju = t(wd(21, "july")), fi = t(wd(21, "fiftieth")), di = t(wd(21, "died")), ni = t(wd(21, "ninety"));
    const y = FL.parlour, qx = 560, pose = "scoreboard_facing_left";
    const sl = slate(pose, qx, y, QH + 30);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(di, 1.12, 1100, 640, 14, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <P c={ADM} p={6} x={1250} y={y} k={SK} />
          <Swap t={di + 4} a={<>
            <Quill pose={pose} x={qx} y={y} h={QH + 30} />
            <Pr n="cal_1826" x={sl.x} y={sl.y - sl.h * 0.15} w={sl.w * 1.08} at={ju} pop />
          </>} b={<Quill pose="pardon_plea" x={qx} y={y} h={QH + 10} />} />
          <Tag2 x={980} y={330} text="THE DECLARATION TURNS 50" at={fi} size={58} color="#ffd23f" />
          <Ramp at={di} frames={10} from={0} to={0.3}><rect width={1920} height={1080} fill="#10131f" /></Ramp>
        </Svg>
      </CamK>
      <Cap text="Died at 90" at={ni} />
    </>);
  }, amb: ROOM },

  // 22  His legendary last words were "Jefferson still survives."  Close on Adams in bed; the bubble types his line.
  { a: ln(22), el: (t, dur) => {
    const je = t(wd(22, "jefferson"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.08, 1180, 680), K(3, 1.12, 1180, 675, 40, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <P c={ADM} p={6} x={1250} y={y} k={SK} />
          <rect width={1920} height={1080} fill="#10131f" opacity={0.3} />
          <Bubble x={1250} y={290} w={900} text="Jefferson still survives." at={je - 2} tail={[1200, 440]} size={54} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 23  Thomas Jefferson.  Jefferson right of centre in the parlour; name card left.
  { a: ln(23), el: (t, dur) => {
    const jf = fc(JEF, 1300, FL.parlour, SK);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.3, jf[0] - 260, jf[1] + 140), K(3, 1.36, jf[0] - 250, jf[1] + 130, 30, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <P c={JEF} p={0} x={1300} y={FL.parlour} k={SK} />
        </Svg>
      </CamK>
      <NameCardL name="Thomas Jefferson" sub="VP no. 2 (1797-1801)" />
    </>);
  }, amb: ROOM, sfx: [[0, "pop", 0.1]] },

  // 24  He didn't.  Jefferson turns into a pale floating ghost; Quill recoils, startled.
  { a: ln(24), el: (t, dur) => {
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 1000, 580)]}>
        <Svg bg={<Plate n="parlour" />}>
          <Ghost at={4}><A c={JEF} x={1220} y={y} k={SK} flip e={[[0, 0], [4, 4]]} /></Ghost>
          <Swap t={6} a={<Quill pose="speaking_facing_right" x={620} y={y} h={QH} />} b={<Quill pose="startled_recoil" x={620} y={y} h={QH} />} />
          <Speed x={800} y={y - 260} at={6} dir={-1} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[4, "whoosh", 0.1]] },

  // 25  Jefferson had died about five hours earlier.  The clock spins BACK five hours beside the ghost.
  { a: ln(25), el: (t, dur) => {
    const fv = t(wd(25, "five"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(fv, 1.08, 1000, 520, 12, "inOut")]}>
        <Svg bg={<Plate n="parlour" grade="dim" />}>
          <Ghost at={-30}><A c={JEF} x={640} y={y} k={SK} e={4} /></Ghost>
          <ClockBack x={1300} y={470} r={200} at={2} frames={Math.max(20, fv + 14)} label="5 HOURS EARLIER" />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(25, "five", 0), "type_tick", 0.12]] },

  // 26-27  Same day. Same anniversary.  Two JULY 4 1826 pages side by side, ADAMS / JEFFERSON; "50 YEARS" on
  // "anniversary"; Quill between them, nervous.
  { a: ln(26), el: (t, dur) => {
    const an = t(wd(27, "anniversary"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(an, 1.05, 960, 520, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" grade="dim" />}>
          <Pr n="cal_1826" x={520} y={420} w={330} pop />
          <Pr n="cal_1826" x={1400} y={420} w={330} pop at={3} />
          <Tag2 x={520} y={680} text="ADAMS" at={0} size={64} />
          <Tag2 x={1400} y={680} text="JEFFERSON" at={3} size={64} />
          <Tag2 x={960} y={200} text="DECLARATION: 50 YEARS" at={an} size={66} color="#ffd23f" />
          <Quill pose="nervous_side_glance" x={960} y={y} h={QH - 30} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 28  And historians aren't even sure Adams said it.  A stack of history books; question marks; Quill side-eyes.
  { a: ln(28), el: (t, dur) => {
    const hi = t(wd(28, "historians")), su = t(wd(28, "sure"));
    const y = FL.parlour;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 960, 580), K(su, 1.12, 1000, 580, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <Pr n="books" x={1180} y={y - 180} w={330} at={hi} drop />
          <QMarks x={1180} y={y - 430} at={su} />
          <Quill pose="nervous_side_glance" x={700} y={y} h={QH} />
          
        </Svg>
      </CamK>
      <TopLabel x={960} y={150} text={`"Jefferson still survives"?`} at={0} size={66} />
    </>);
  }, amb: ROOM, sfx: [[sx(28, "sure", 0), "boing", 0.08]] },

  // 29  So that one's a myth.  Quill, wings folded, deadpan; red MYTH stamp lands top-right (away from his face).
  { a: ln(29), el: (t, dur) => {
    const my = t(wd(29, "myth"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 820, 620), K(3, 1.18, 820, 640, 30, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <Quill pose="deadpan_wings_folded" x={760} y={FL.parlour} h={QH + 20} />
        </Svg>
      </CamK>
      <Stamp lines={["MYTH"]} at={my} x={1400} y={300} variant="dark" rot={-10} darken={false} />
    </>);
  }, amb: ROOM },

  // 30  Aaron Burr.  Burr right of centre outside the Capitol; name card left.
  { a: ln(30), el: (t, dur) => {
    const bf = fc(BUR, 1320, FL.capitol, SK);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.3, bf[0] - 260, bf[1] + 140), K(3, 1.36, bf[0] - 250, bf[1] + 130, 30, "inOut")]}>
        <Svg bg={<Plate n="capitol" />}>
          <A c={BUR} x={1320} y={FL.capitol} k={SK} e={0} />
        </Svg>
      </CamK>
      <NameCardL name="Aaron Burr" sub="VP no. 3 (1801-1805)" />
    </>);
  }, amb: BIRDS, sfx: [[0, "pop", 0.1]] },

  // 31  But if you think that's a weird coincidence...  Quill presents the two July 4 pages (side by side on the wall).
  { a: ln(31), el: (t, dur) => {
    const we = t(wd(31, "weird"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(we, 1.06, 1000, 560, 12, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <Pr n="cal_1826" x={1200} y={430} w={260} sfx={false} />
          <Pr n="cal_1826" x={1530} y={430} w={260} sfx={false} />
          <Quill pose="speaking_facing_right" x={700} y={y} h={QH} />
          <QMarks x={1360} y={230} at={we} size={90} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 32  wait till you hear Aaron Burr's.  Burr slides in from the right, smug; Quill glances at him, nervous.
  { a: ln(32), el: (t, dur) => {
    const aa = t(wd(32, "aaron"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(aa, 1.1, 1060, 580, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <Swap t={aa} a={null} b={<P c={BUR} p={0} x={1380} y={y} k={SK} flip enter={{ from: "right", frames: 8, dist: 800 }} />} />
          <Swap t={aa + 4} a={<Quill pose="speaking_facing_right" x={700} y={y} h={QH} />} b={<Quill pose="nervous_side_glance" x={700} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(32, "aaron", 0), "whoosh", 0.12]] },

  // 33  Yes, that Burr.  Close on Burr, smug (pleased); Quill deadpan at the edge.
  { a: ln(33), el: (t, dur) => {
    const y = FL.parlour, bf = fc(BUR, 1380, y, SK, true);
    return (
      <CamK dur={dur} keys={[K(0, 1.45, bf[0] - 120, bf[1] + 200), K(3, 1.5, bf[0] - 110, bf[1] + 190, 30, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <A c={BUR} x={1380} y={y} k={SK} flip e={[[0, 5]]} />
          <Quill pose="deadpan_wings_folded" x={860} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 34  The sitting vice president who shot Alexander Hamilton in a duel.  Dawn on the road; Burr with his duelling
  // pistol; on "shot" a muzzle blast + smoke; Quill recoils (speed lines). "ALEXANDER HAMILTON, 1804" tag.
  { a: ln(34), el: (t, dur) => {
    const si = t(wd(34, "sitting")), sh = t(wd(34, "shot")), al = t(wd(34, "alexander"));
    const y = FL.road, bx = 760;
    const muz: [number, number] = [bx + 0.36 * hs(BUR, 5, SK), y - 0.1 * hs(BUR, 5, SK)];
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(sh, 1.12, 960, 600, 4)]} shake={[[sh, 6, 10]]}>
        <Svg bg={<Plate n="road" grade="warm" />}>
          <P c={BUR} p={5} x={bx} y={y} k={SK} />
          <Blast x={muz[0]} y={muz[1]} at={sh} s={0.8} />
          <GunSmoke x={muz[0]} y={muz[1]} at={sh + 1} s={0.8} />
          <Swap t={sh + 4} a={<Quill pose="speaking_facing_right" x={1500} y={y} h={QH} flip />} b={<Quill pose="startled_recoil" x={1500} y={y} h={QH} flip />} />
          <Speed x={1380} y={y - 260} at={sh + 4} />
        </Svg>
      </CamK>
      <Cap text="Sitting vice president" at={si} until={sh} />
      <TopLabel x={960} y={150} text="Alexander Hamilton, 1804" at={al} size={66} />
    </>);
  }, amb: BIRDS, sfx: [[sx(34, "shot", 0), "pistol", 0.2]] },

  // 35  Three years later, he was tried for treason.  Senate chamber dimmed (the trial); Burr worried; TREASON TRIAL
  // 1807 label; Quill nervous at the side.
  { a: ln(35), el: (t, dur) => {
    const tr = t(wd(35, "tried")), ts = t(wd(35, "treason"));
    const y = FL.senate, bf = fc(BUR, 1100, y, SK, true);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(ts, 1.25, bf[0] - 120, bf[1] + 120, 10, "inOut")]}>
        <Svg bg={<Plate n="senate" grade="dim" />}>
          <A c={BUR} x={1100} y={y} k={SK} flip e={[[0, 0], [tr + 4, 4]]} sweat={ts + 4} />
          <Quill pose="nervous_side_glance" x={620} y={y + 10} h={QH} />
        </Svg>
      </CamK>
      <TopLabel x={960} y={150} text="Treason trial, 1807" at={ts} size={66} />
    </>);
  }, amb: ROOM },

  // 36  Acquitted.  Burr relieved (pleased); ACQUITTED stamp top-left; Quill folds his wings.
  { a: ln(36), el: (t, dur) => {
    const y = FL.senate;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1050, 600)]}>
        <Svg bg={<Plate n="senate" grade="dim" />}>
          <A c={BUR} x={1260} y={y} k={SK} flip e={[[0, 5]]} />
          <Quill pose="deadpan_wings_folded" x={700} y={y + 10} h={QH} />
        </Svg>
      </CamK>
      <Stamp lines={["ACQUITTED"]} at={1} x={560} y={250} variant="dark" rot={-8} darken={false} />
    </>);
  }, amb: ROOM },

  // 37  In 1833, Burr marries a rich widow named Eliza Jumel.  Parlour: Burr and Jumel face each other, hearts on
  // "marries", dollar signs on "rich"; hard cut to a solo Jumel close-up for her name card.
  { a: ln(37), el: (t, dur) => {
    const ma = t(wd(37, "marries")), ri = t(wd(37, "rich")), el = t(wd(37, "eliza"));
    const y = FL.parlour, jf = fc(JUM, 1240, y, SK, true);
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ma, 1.08, 960, 580, 10, "inOut")]}>
          <Svg bg={<Plate n="parlour" />}>
            <A c={BUR} x={700} y={y} k={SK} e={[[0, 0], [ma + 4, 5]]} />
            <A c={JUM} x={1240} y={y} k={SK} flip e={[[0, 0], [ma + 6, 5]]} />
            <Hearts x={970} y={360} at={ma} />
            <Riches x={1240} y={300} at={ri} />
            <Quill pose="closing_hoo" x={1640} y={y} h={QH - 40} at={ma + 6} />
          </Svg>
        </CamK>],
        [el, <CamK dur={dur} keys={[K(0, 1.75, jf[0] - 300, jf[1] + 70), K(4, 1.8, jf[0] - 290, jf[1] + 60, 30, "inOut")]}>
          <Svg bg={<Plate n="parlour" />}>
            <A c={JUM} x={1240} y={y} k={SK} flip e={5} />
          </Svg>
        </CamK>],
      ]} />
      <TopLabel x={960} y={140} text="1833" at={0} until={el} size={72} />
      <NameCardL name="Eliza Jumel" sub="a very rich widow" at={el} />
    </>);
  }, amb: ROOM, sfx: [[sx(37, "marries", 0), "ding", 0.08]] },

  // 38  Four months later, she wants out.  Jumel points at the door, determined; Burr shocked; Quill nervous.
  { a: ln(38), el: (t, dur) => {
    const ou = t(wd(38, "out"));
    const y = FL.parlour;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ou, 1.08, 960, 580, 8)]}>
        <Svg bg={<Plate n="parlour" />}>
          <A c={BUR} x={1160} y={y} k={SK} e={[[0, 0], [ou + 4, 3]]} />
          <Swap t={ou} a={<A c={JUM} x={1560} y={y} k={SK} flip e={2} />} b={<P c={JUM} p={6} x={1540} y={y} k={SK} flip />} />
          <Quill pose="nervous_side_glance" x={560} y={y} h={QH} />
        </Svg>
      </CamK>
      <TopLabel x={960} y={140} text="4 months later" at={0} size={64} />
    </>);
  }, amb: ROOM },

  // 39-40  So she hires a divorce lawyer. / The lawyer's name?  Jumel with the decree; the lawyer is a silhouette at the
  // door; Quill leans in, pleading-curious; question marks over the silhouette.
  { a: ln(39), el: (t, dur) => {
    const la = t(wd(39, "lawyer")), na = t(wd(40, "name"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(la, 1.06, 1060, 560, 10, "inOut"), K(na, 1.18, 1300, 560, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <P c={JUM} p={5} x={760} y={y} k={SK} />
          <Swap t={la} a={null} b={<Sil id="hjr"><P c={HJR} p={0} x={1420} y={y} k={SK} flip enter={{ from: "right", frames: 10, dist: 600 }} /></Sil>} />
          <QMarks x={1420} y={y - hs(HJR, 0, SK) - 30} at={na} />
          <Swap t={na + 4} a={<Quill pose="speaking_facing_right" x={300} y={y} h={QH - 20} />} b={<Quill pose="pardon_plea" x={300} y={y} h={QH - 20} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(39, "lawyer", 0), "whoosh", 0.1]] },

  // 41  Alexander Hamilton Junior.  Flash: the silhouette is Hamilton Jr, smugly handing over the papers; name card left.
  { a: ln(41), el: (t, dur) => {
    const y = FL.parlour, hf = fc(HJR, 1330, y, SK);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.25, 1200, hf[1] + 160), K(3, 1.3, 1205, hf[1] + 155, 40, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <P c={HJR} p={5} x={1330} y={y} k={SK} />
        </Svg>
      </CamK>
      <Flash at={0} />
      <NameCardL name="Alexander Hamilton Jr." sub="son of the man Burr shot" at={2} />
    </>);
  }, amb: ROOM, sfx: [[0, "sub_thump", 0.2]] },

  // 42  The divorce drags on for years.  Burr sits, worn out; Hamilton Jr reads the papers; the year flips 1834 -> 1836;
  // Quill in the middle, wings folded, waiting.
  { a: ln(42), el: (t, dur) => {
    const dr = t(wd(42, "drags"));
    const y = FL.parlour;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(4, 1.05, 960, 560, 50, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <P c={BUR} p={4} x={560} y={y} k={SK} />
          <P c={HJR} p={6} x={1400} y={y} k={SK} flip />
          <Quill pose="deadpan_wings_folded" x={980} y={y} h={QH - 30} />
          <YearFlip x={960} y={70} s={0.42} from={1834} to={1836} at={dr} end={dur - 4} />
        </Svg>
      </CamK>
    </>);
  }, amb: ROOM, sfx: [[sx(42, "drags", 0), "paper", 0.1]] },

  // 43  And on September 14th, 1836, a judge finally signs it.  The decree fills the frame; a quill pen signs on "signs".
  { a: ln(43), el: (t, dur) => {
    const sg = t(wd(43, "signs"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(2, 1.06, 960, 560, 60, "inOut")]}>
        <Svg bg={<Plate n="parlour" grade="dim" />}>
          <Pr n="divorce" x={960} y={560} w={640} pop />
          <PenSign x={800} y={840} at={sg - 4} w={300} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(43, "signs", -4), "scribble", 0.14]] },

  // 44  That same day, Aaron Burr dies on Staten Island, at eighty.  Plain death beat (no gag): the Staten Island
  // cottage; Burr seated by the bed; on "dies" the room dims and he is gone; Quill sad; then the exact stamp lands.
  { a: ln(44), el: (t, dur) => {
    const di = t(wd(44, "dies")), st = t(wd(44, "staten")), ei = t(wd(44, "eighty"));
    const y = FL.cottage;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(di, 1.12, 900, 600, 20, "inOut")]}>
        <Svg bg={<Plate n="cottage" />}>
          <Ramp at={di} frames={12} from={1} to={0}><P c={BUR} p={4} x={760} y={y} k={SK} /></Ramp>
          <Ramp at={di} frames={12} from={0} to={0.32}><rect width={1920} height={1080} fill="#0f1220" /></Ramp>
          <Swap t={di + 4} a={<Quill pose="nervous_side_glance" x={1400} y={y} h={QH} />} b={<Quill pose="pardon_plea" x={1400} y={y} h={QH} />} />
        </Svg>
      </CamK>
      <Cap text="Staten Island, 1836, age 80" at={st} until={ei + 10} />
      <PStamp n={1} at={ei + 10} x={960} y={200} w={1100} rot={-4} />
    </>);
  }, amb: NIGHT },

  // 45  The Hamiltons got the last word after all.  Hamilton Jr, pleased, with a speaking gesture; Quill side-eye deadpan.
  { a: wd(45, "got"), el: (t, dur) => {
    const la = t(wd(45, "last"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 580), K(la, 1.14, 1000, 600, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <P c={HJR} p={7} x={1200} y={y} k={SK} flip />
          <Swap t={la + 4} a={<Quill pose="speaking_facing_right" x={600} y={y} h={QH} />} b={<Quill pose="deadpan_wings_folded" x={600} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },
];

export const DV1 = DATA as unknown as Parameters<typeof makeAlign>[0];
export const VPD1_DURATION = epDuration(DV1);
export const VPDeaths1: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={DV1} shots={SHOTS_V1} noAudio={noAudio} />;
void Over; void Counter;
/** For scripts/ae_export (walks the shot list). */
export const SHOTS = SHOTS_V1;
