import React from "react";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import { Episode, epDuration, makeAlign, Over, type Shot, Steps, Svg as SvgBase, Swap } from "../Thanksgiving3/Episode";
import { QMarks, Quill, Speed } from "../Thanksgiving3/Kit";
import { Bubble, V } from "../VP/VKit";
import { CamK, type CK } from "../WHD/WKit";
import { Blast, GunSmoke, NameCardL } from "../AJ/AJ1bParts";
import { A, Crowd as CrowdBase, fc, hs, P } from "../AJ/AJ2Parts";
import { ClockBack, Flash, Ghost, Hearts, INK, Plate, Pr, Riches, type VBgName } from "./VPDKit";
import DATA from "./ep/vpd5.json";

/**
 * "Every US Vice President's Death, Explained", first 5 minutes (VO vpd5 = master 0:00-5:02.2 with the duplicated
 * title reading 21.56-24.76 s cut out, so the title is said once). Cold open, Quill's board beat, Adams, Jefferson,
 * Burr (Part 1 shots re-timed from VPD1), then Clinton, Gerry, Tompkins, Calhoun, Van Buren, R. M. Johnson, Tyler.
 * User round 2: Quill TALKS (he is the narrator: beak on the VO in every talkable pose, shut only while a character
 * speaks his own line); NO headings / captions / labels / stamps: the only on-screen text is each VP's name card, name
 * only; characters talk and change expression with the scene.
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const AL = makeAlign(D);
/** Part 1 shots keep their VPD1 line numbers: vpd1 line 7 (the repeated title) is gone, so i >= 8 -> i - 1. */
const O = (i: number) => (i >= 8 ? i - 1 : i);
const ln = (i: number) => AL.ln(O(i));
const wd = (i: number, w: string) => AL.wd(O(i), w);
/** Part 2 shots use the vpd5 numbering directly. */
const L = AL.ln, Wd = AL.wd;
/** Camera key. User rule: every character keeps ONE small size through the whole film, so camera zooms are flattened
 * to 15 % of what a shot asks for (a 1.36 push-in becomes a 1.05 drift; pull-outs below 1 clamp to 1 in CamK). */
export const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK =>
  ({ at, z: 1 + (z - 1) * ZA, x: 960 + (x - 960) * SS, y: SHY + (y - SHY) * SS, f, ease });
/** Scene shrink: everything placed in a scene (characters, Quill, props, effects) is drawn at SHRINK about the floor
 * line (960, SHY), so a person is ~1/3 of the frame height like the reference clips and the sheets' small figures,
 * while each shot keeps its own layout. */
export const SHRINK = 0.58, SHY = 1015;
/** BASE FRAMING (user round 3, after the 5 reference clips: "too much vacant space on top, zoom in, characters in
 * focus"). Every scene is framed ZB x closer about the floor point (960, SHY): the plate's empty top third (ceiling,
 * sky) is cropped away, the floor stays near the frame bottom (feet always visible), and characters fill ~55-60 % of
 * the frame height like the references' medium shots. Characters and set keep the SAME ratio as before (one size
 * for the whole film); camera keys keep ZA of their push-in (close-ups on expressions, like the references). */
export const ZB = 1.8, ZA = 0.5;
/** total scale of scene content (authored coordinates -> screen, before the camera) */
export const SS = SHRINK * ZB;
/** a rect covering the whole frame from INSIDE the scaled Svg (dim/flash overlays). */
export const FULL = { x: 960 - 960 / SS, y: SHY - SHY / SS, width: 1920 / SS, height: 1080 / SS };
export const Svg: React.FC<React.ComponentProps<typeof SvgBase>> = ({ children, bg, ...p }) => (
  <SvgBase {...p} bg={<g transform={`translate(960 ${SHY}) scale(${ZB}) translate(${-960} ${-SHY})`}>{bg}</g>}>
    <g transform={`translate(960 ${SHY}) scale(${SS}) translate(${-960} ${-SHY})`}>{children}</g>
  </SvgBase>
);
/** Crowds keep their on-screen span (x0..x1 pre-widened against the shrink) and head count, so the smaller figures stand apart (n/SHRINK packed them into one dark smudge). */
/* With the closer base framing (ZB) the figures are ~1.8x bigger on screen than when these crowds were laid out, so
 * the span is kept inside the visible frame (x 220-1700) and the head count is thinned to ~60 % (16 figures had
 * merged into one dark band). */
export const Crowd: React.FC<React.ComponentProps<typeof CrowdBase>> = (p) => {
  const a = Math.max(220, Math.min(1700, p.x0)), b = Math.max(220, Math.min(1700, p.x1));
  return <CrowdBase {...p} n={Math.max(1, Math.round(p.n * 0.6))} x0={960 + (a - 960) / SS} x1={960 + (b - 960) / SS} />;
};
const sx = (i: number, w: string, d = 0, base = i) => Math.round((wd(i, w) - ln(base)) * 30) + d;
const sx2 = (i: number, w: string, d = 0, base = i) => Math.round((Wd(i, w) - L(base)) * 30) + d;
/** Quill as the narrator: beak on the VO by default (talk={false} while a character speaks). */
export const Q: React.FC<React.ComponentProps<typeof Quill>> = ({ talk = true, ...p }) => <Quill talk={talk} {...p} />;
/** Group that slides horizontally at vx px/frame from `at` (a carriage rolling along the road). */
export const Roll: React.FC<{ at: number; vx: number; children: React.ReactNode }> = ({ at, vx, children }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${Math.max(0, f - at) * vx} 0)`}>{children}</g>;
};

const ADM = "vd_adams", JEF = "vd_jefferson", BUR = "vd_burr", HJR = "vd_hamjr", JUM = "vd_jumel", KNG = "vd_king", HWL = "vd_hwilson", SHR = "vd_sherman";
export const ROOM: [string, number][] = [["room", 0.07]];
export const BIRDS: [string, number][] = [["birds", 0.08]];
export const NIGHT: [string, number][] = [["night", 0.06]];
export const SK = 0.62;           // scene scale: a person ~640 px tall
export const QH = 430;            // Quill full-body height in a scene (~70 % of a person)

/** Quill's slate (scoreboard poses) centre + size on screen: pose canvas units measured from the PNG. */
const SLATE: Record<string, { c: [number, number]; w: number; h: number; box: [number, number, number, number] }> = {
  scoreboard_facing_left: { c: [977, 1550], w: 464, h: 279, box: [518, 606, 1526, 1884] },
  scoreboard_celebration: { c: [951, 1498], w: 434, h: 264, box: [396, 589, 1648, 1884] },
};
export const slate = (pose: string, x: number, y: number, h: number, flip = false) => {
  const S = SLATE[pose], [bx0, by0, bx1, by1] = S.box, s = h / (by1 - by0), cx = (bx0 + bx1) / 2;
  return { x: x + (flip ? -1 : 1) * (S.c[0] - cx) * s, y: y - (by1 - S.c[1]) * s, w: S.w * s, h: S.h * s };
};

/** SVG group whose opacity ramps from -> to over `frames` starting at `at` (hooks stay inside a component). */
export const Ramp: React.FC<{ at: number; frames: number; from: number; to: number; children: React.ReactNode }> = ({ at, frames, from, to, children }) => {
  const o = interpolate(useCurrentFrame(), [at, at + frames], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <g opacity={o}>{children}</g>;
};
/** Character as a black silhouette (the unnamed lawyer before the reveal). */
export const Sil: React.FC<{ children: React.ReactNode; id: string }> = ({ children, id }) => (
  <g>
    <defs><filter id={`sil-${id}`} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.07  0 0 0 0 0.09  0 0 0 0 0.16  0 0 0 1 0" /></filter></defs>
    <g filter={`url(#sil-${id})`}>{children}</g>
  </g>
);
/** Green tick drawn on over `frames` (the 1912 ballot). */
export const Tick: React.FC<{ x: number; y: number; s: number; at: number; frames?: number }> = ({ x, y, s, at, frames = 6 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, frames], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M -40 0 L -10 34 L 52 -46" fill="none" stroke="#1f9d3a" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />;
};
/** Dashed red arrow with a label between two points (6 days). */
export const Span: React.FC<{ x0: number; x1: number; y: number; at: number; text: string }> = ({ x0, x1, y, at, text }) => {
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
export const PenSign: React.FC<{ x: number; y: number; at: number; w: number }> = ({ x, y, at, w }) => {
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
export const Lock: React.FC<{ x: number; y: number; s: number; at: number }> = ({ x, y, s, at }) => {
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
export const Arrow: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 5], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  return <path transform={`translate(${x} ${y}) scale(${k})`} d="M -22 -40 H 22 V 10 H 52 L 0 66 L -52 10 H -22 Z" fill="#ffd23f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />;
};
/* Set floors (feet y) per plate. */
export const FL = { cuba: 1010, vproom: 1015, cottage: 1020, capitol: 1030, title: 985, parlour: 1015, senate: 1010, road: 1035 };

/** Opening title (user round 4): white Montserrat ExtraBold, thick black outline + drop shadow, each line pops
 * 0.6 -> 1.08 -> 1 in 6 f on its word. Sits in the top band, above Quill's head. */
const TitleLine: React.FC<{ at: number; y: number; size: number; children: React.ReactNode }> = ({ at, y, size, children }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const s = interpolate(f, [0, 3, 6], [0.6, 1.08, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  return (
    <div style={{ position: "absolute", left: 0, width: 1920, top: y, textAlign: "center", fontFamily: "Montserrat",
      fontWeight: 800, fontSize: size, lineHeight: 1, color: "#fff", letterSpacing: 1, transform: `scale(${s})`,
      transformOrigin: "960px 50%", WebkitTextStroke: `${Math.round(size * 0.13)}px #111`, paintOrder: "stroke fill",
      textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>{children}</div>
  );
};
const TitleText: React.FC<{ at1: number; at2: number }> = ({ at1, at2 }) => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <TitleLine at={at1} y={58} size={84}>EVERY US VICE PRESIDENT&apos;S</TitleLine>
    <TitleLine at={at2} y={158} size={128}><span style={{ color: "#ff3b2f" }}>DEATH</span>, EXPLAINED</TitleLine>
  </div>
);

export const SHOTS_P1: Shot[] = [
  // 0-1  One VP took his oath of office in Cuba... and never made it to Washington.  King raises his hand (oath) on the
  // Matanzas porch; the ship waits at sea; on "never" he coughs into his handkerchief, Quill (presenting) turns sad.
  { a: 0, el: (t, dur) => {
    const cu = t(wd(0, "cuba")), ne = t(wd(1, "never"));
    const kx = 1240, y = FL.cuba;
    const kf = fc(KNG, kx, y, SK);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(4, 1.08, 1000, 560, 60, "inOut"), K(ne, 1.35, kf[0] - 140, kf[1] + 120, 10, "inOut")]}>
        <Svg bg={<Plate n="cuba" grade="warm" />}>
          <Pr n="ship" x={1640} y={520} w={150} bob={3} sfx={false} />
          <Pr n="cal_1853" x={1560} y={330} w={200} at={cu} pop />
          <Swap t={ne} a={<P c={KNG} p={6} x={kx} y={y} k={SK} />} b={<P c={KNG} p={5} x={kx} y={y} k={SK} stress />} />
          <Swap t={ne + 4} a={<Q pose="speaking_facing_right" x={640} y={y} h={QH} />} b={<Q pose="pardon_plea" x={640} y={y} h={QH} />} />
        </Svg>
      </CamK>
    </>);
  }, amb: BIRDS, },

  // 2  One collapsed inside the US Capitol.  Henry Wilson writing at his desk; on "collapsed" he is slumped in the
  // armchair; Quill recoils, startled (+4 f).
  { a: ln(2), el: (t, dur) => {
    const co = t(wd(2, "collapsed"));
    const y = FL.vproom;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 980, 560), K(co, 1.22, 1000, 600, 8)]}>
        <Svg bg={<Plate n="vproom" />}>
          <Swap t={co} a={<P c={HWL} p={5} x={1180} y={y} k={SK} />} b={<P c={HWL} p={6} x={1180} y={y} k={SK} />} />
          <Swap t={co + 4} a={<Q pose="speaking_facing_right" x={420} y={y} h={QH} />} b={<Q pose="startled_recoil" x={420} y={y} h={QH} />} />
          <Speed x={560} y={y - 250} at={co + 4} dir={-1} />
        </Svg>
      </CamK>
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
          <Q pose="nervous_side_glance" x={640} y={y} h={QH} at={0} />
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
            <Span x0={1260} x1={1440} y={640} at={el + 4} text="" />
          </>} b={<>
            <Pr n="ballot_1912" x={1250} y={470} w={560} pop at={vo} />
            <Tick x={1090} y={560} s={1.1} at={vo + 8} />
          </>} />
          <Swap t={an + 4} a={<Q pose="speaking_facing_right" x={1640} y={y} h={QH} flip />} b={<Q pose="deadpan_wings_folded" x={1640} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(5, "voted", 8, 4), "scribble", 0.12]] },

  // 6  This is every US vice president's death, explained.  (Spoken once now: the VO's second reading was cut.) No
  // title text (user: no headings): Quill presents on the orange sunburst, talking, then smiles on the last word.
  // User round 4: the title IS shown here, above Quill, on the yellow sunburst (line 1 on "every", line 2 on "death").
  { a: ln(6), el: (t, dur) => {
    const ex = t(wd(6, "explained")), ev = t(wd(6, "every")), de = t(wd(6, "death"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(3, 1.12, 960, 600, 60, "inOut")]}>
        <Svg bg={<Plate n="title" />}>
          <Swap t={ex + 10} a={<Q pose="speaking_facing_right" x={900} y={FL.title} h={QH} />} b={<Q pose="closing_hoo" x={960} y={FL.title} h={QH} />} />
        </Svg>
      </CamK>
      <TitleText at1={ev} at2={de} />
    </>);
  }, amb: ROOM, sfx: [[0, "whoosh", 0.12]] },

  // 8  Fifty of them.  Fifty period silhouettes (three rows) beside Quill, talking.
  { a: ln(8), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.04, 960, 560, 20, "inOut")]}>
      <Svg bg={<Plate n="title" />}>
        <Crowd y={FL.title - 50} x0={1000} x1={1760} n={8} h={250} rows={2} seed={4} />
        <Q pose="speaking_facing_right" x={640} y={FL.title} h={QH} />
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 9  Quick housekeeping.  Quill, wings folded, deadpan (talking); push in.
  { a: ln(9), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.15, 960, 640), K(3, 1.35, 960, 620, 20, "inOut")]}>
      <Svg bg={<Plate n="title" />}>
        <Q pose="deadpan_wings_folded" x={960} y={FL.title} h={QH} talk />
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
          <Q pose="speaking_facing_right" x={640} y={FL.title} h={QH} talk />
        </Svg>
      </CamK>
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
          <Q pose="nervous_side_glance" x={700} y={FL.title} h={QH} talk />
        </Svg>
      </CamK>
    </>);
  }, amb: ROOM },

  // 13-16  So quick, take a guess. / How many VPs died while still in office? / Lock it in. / We'll find out.
  // Quill holds up his slate: "?" -> question marks -> a padlock snaps shut -> he folds his wings.
  { a: ln(13), el: (t, dur) => {
    const ho = t(ln(14)), lo = t(ln(15)), fi = t(ln(16));
    const pose = "scoreboard_facing_left", qx = 820, qy = FL.title, qh = QH;
    const sl = slate(pose, qx, qy, qh);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 960, 600), K(ho, 1.2, 960, 600, 10, "inOut"), K(fi, 1.08, 960, 590, 10, "inOut")]}>
        <Svg bg={<Plate n="title" />}>
          <Pr n="board" x={1400} y={680} w={560} sfx={false} />
          <Pr n="tile_0" x={1400} y={937} w={132} sfx={false} />
          <Swap t={fi} a={<>
            <Q pose={pose} x={qx} y={qy} h={qh} talk />
            {/* slate content: chalk "?" then a padlock */}
            <Swap t={lo} a={<text x={sl.x} y={sl.y + sl.h * 0.3} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={sl.h * 0.9} fill="#efeadb">?</text>}
              b={<Lock x={sl.x} y={sl.y} s={sl.h / 190} at={lo} />} />
            <QMarks x={qx} y={qy - qh - 40} at={t(wd(14, "office"))} />
          </>} b={<Q pose="deadpan_wings_folded" x={qx} y={qy} h={qh} talk />} />
        </Svg>
      </CamK>
    </>);
  }, amb: ROOM, sfx: [[sx(15, "lock", 6, 13), "click", 0.14]] },

  // 17  John Adams.  Parlour; Adams stands right of centre; name card on the left (over empty wall).
  { a: ln(17), el: (t, dur) => {
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(3, 1.1, 1000, 560, 30, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <A c={ADM} x={1400} y={FL.parlour} k={SK} e={0} />
        </Svg>
      </CamK>
      <NameCardL name="John Adams" sub="" />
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
          <Swap t={fi + 4} a={<A c={ADM} x={ax} y={y} k={SK} flip e={0} />} b={<A c={ADM} x={ax} y={y} k={SK} e={5} />} />
          <Q pose="speaking_facing_right" x={620} y={y} h={QH} enter={{ from: "left", frames: 8, dist: 700 }} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 19  John Adams called the vice presidency the most insignificant office ever invented.  Adams at a podium in the
  // Senate SAYS the quote himself (mouth on "the most insignificant office ever invented", angry brows); Quill listens
  // (beak shut while Adams talks), then folds his wings, deadpan.
  { a: ln(19), el: (t, dur) => {
    const mo = t(wd(19, "most")), ins = t(wd(19, "insignificant"));
    const y = FL.senate, ax = 760;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(4, 1.06, 960, 560, 60, "inOut"), K(mo, 1.2, 860, 520, 10, "inOut")]}>
        <Svg bg={<Plate n="senate" />}>
          <A c={ADM} x={ax} y={y} k={SK} e={[[0, 0], [mo, 2]]} talk={[mo, dur]} gesture={10} />
          <Pr n="podium" x={ax + 40} y={y - 175} w={300} sfx={false} />
          <Swap t={mo} a={<Q pose="speaking_facing_right" x={1380} y={y + 20} h={QH} flip />} b={<Swap t={ins + 6} a={<Q pose="nervous_side_glance" x={1380} y={y + 20} h={QH} talk={false} />} b={<Q pose="deadpan_wings_folded" x={1380} y={y + 20} h={QH} talk={false} />} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 20  Then he took the upgrade and became president.  Adams beams outside the Capitol; the big chair pops in; Quill cheers.
  { a: ln(20), el: (t, dur) => {
    const up = t(wd(20, "upgrade")), pr = t(wd(20, "president"));
    const y = FL.capitol;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 580), K(pr, 1.12, 960, 580, 8)]}>
        <Svg bg={<Plate n="capitol" />}>
          <Swap t={up} a={<P c={ADM} p={0} x={800} y={y} k={SK} />} b={<P c={ADM} p={7} x={800} y={y} k={SK} stress />} />
          <Pr n="senate_chair" x={1210} y={y - 150} w={260} at={up} pop />
          <Swap t={pr + 4} a={<Q pose="speaking_facing_right" x={1560} y={y} h={QH} flip />} b={<Q pose="closing_hoo" x={1560} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(20, "president", 0), "ding", 0.1]] },

  // 21  On July 4th, 1826, the fiftieth birthday of the Declaration, Adams died at ninety.  Adams in bed; Quill holds the
  // JULY 4 1826 calendar page on his slate; "50 YEARS" pops on "fiftieth"; on "died" the room dims and Quill turns sad.
  { a: ln(21), el: (t, dur) => {
    const ju = t(wd(21, "july")), di = t(wd(21, "died"));
    const y = FL.parlour, qx = 560, pose = "scoreboard_facing_left";
    const sl = slate(pose, qx, y, QH + 30);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(di, 1.12, 1100, 640, 14, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <P c={ADM} p={6} x={1250} y={y} k={SK} />
          <Swap t={di + 4} a={<>
            <Q pose={pose} x={qx} y={y} h={QH} />
            <Pr n="cal_1826" x={sl.x} y={sl.y - sl.h * 0.15} w={sl.w * 1.08} at={ju} pop />
          </>} b={<Q pose="pardon_plea" x={qx} y={y} h={QH} />} />
          <Ramp at={di} frames={10} from={0} to={0.3}><rect {...FULL} fill="#10131f" /></Ramp>
        </Svg>
      </CamK>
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
          <rect {...FULL} fill="#10131f" opacity={0.3} />
          <Bubble x={1250} y={290} w={900} text="Jefferson still survives." at={je - 2} tail={[1200, 440]} size={54} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 23  Thomas Jefferson.  Jefferson right of centre in the parlour; name card left.
  { a: ln(23), el: (t, dur) => {
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(3, 1.1, 1000, 560, 30, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <A c={JEF} x={1400} y={FL.parlour} k={SK} e={0} />
        </Svg>
      </CamK>
      <NameCardL name="Thomas Jefferson" sub="" />
    </>);
  }, amb: ROOM, sfx: [[0, "pop", 0.1]] },

  // 24  He didn't.  Jefferson turns into a pale floating ghost; Quill recoils, startled.
  { a: ln(24), el: (t, dur) => {
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 1000, 580)]}>
        <Svg bg={<Plate n="parlour" />}>
          <Ghost at={4}><A c={JEF} x={1220} y={y} k={SK} flip e={[[0, 0], [4, 4]]} /></Ghost>
          <Swap t={6} a={<Q pose="speaking_facing_right" x={620} y={y} h={QH} />} b={<Q pose="startled_recoil" x={620} y={y} h={QH} />} />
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
          <ClockBack x={1300} y={470} r={200} at={2} frames={Math.max(20, fv + 14)} />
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
          <Pr n="cal_1826" x={520} y={270} w={260} pop />
          <Pr n="cal_1826" x={1400} y={270} w={260} pop at={3} />
          <A c={ADM} x={520} y={y} k={SK} e={[[0, 0], [an, 4]]} />
          <A c={JEF} x={1400} y={y} k={SK} flip e={[[0, 0], [an + 3, 4]]} at={3} />
          <Q pose="nervous_side_glance" x={960} y={y} h={QH} />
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
          <Q pose="nervous_side_glance" x={700} y={y} h={QH} />
          
        </Svg>
      </CamK>
    </>);
  }, amb: ROOM, sfx: [[sx(28, "sure", 0), "boing", 0.08]] },

  // 29  So that one's a myth.  Quill, wings folded, deadpan; red MYTH stamp lands top-right (away from his face).
  { a: ln(29), el: (t, dur) => {
    const my = t(wd(29, "myth"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 820, 620), K(3, 1.18, 820, 640, 30, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <Q pose="deadpan_wings_folded" x={760} y={FL.parlour} h={QH} />
        </Svg>
      </CamK>
      <QMarks x={1300} y={420} at={my} />
    </>);
  }, amb: ROOM },

  // 30  Aaron Burr.  Burr right of centre outside the Capitol; name card left.
  { a: ln(30), el: (t, dur) => {
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(3, 1.1, 1000, 560, 30, "inOut")]}>
        <Svg bg={<Plate n="capitol" />}>
          <A c={BUR} x={1400} y={FL.capitol} k={SK} e={0} />
        </Svg>
      </CamK>
      <NameCardL name="Aaron Burr" sub="" />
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
          <Q pose="speaking_facing_right" x={700} y={y} h={QH} />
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
          <Swap t={aa + 4} a={<Q pose="speaking_facing_right" x={700} y={y} h={QH} />} b={<Q pose="nervous_side_glance" x={700} y={y} h={QH} />} />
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
          <Q pose="deadpan_wings_folded" x={860} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 34  The sitting vice president who shot Alexander Hamilton in a duel.  Dawn on the road; Burr with his duelling
  // pistol; on "shot" a muzzle blast + smoke; Quill recoils (speed lines). "ALEXANDER HAMILTON, 1804" tag.
  { a: ln(34), el: (t, dur) => {
    const sh = t(wd(34, "shot"));
    const y = FL.road, bx = 760;
    const muz: [number, number] = [bx + 0.36 * hs(BUR, 5, SK), y - 0.1 * hs(BUR, 5, SK)];
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(sh, 1.12, 960, 600, 4)]} shake={[[sh, 6, 10]]}>
        <Svg bg={<Plate n="road" grade="warm" />}>
          <P c={BUR} p={5} x={bx} y={y} k={SK} />
          <Blast x={muz[0]} y={muz[1]} at={sh} s={0.8} />
          <GunSmoke x={muz[0]} y={muz[1]} at={sh + 1} s={0.8} />
          <Swap t={sh + 4} a={<Q pose="speaking_facing_right" x={1500} y={y} h={QH} flip />} b={<Q pose="startled_recoil" x={1500} y={y} h={QH} flip />} />
          <Speed x={1380} y={y - 260} at={sh + 4} />
        </Svg>
      </CamK>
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
          <Q pose="nervous_side_glance" x={620} y={y + 10} h={QH} />
        </Svg>
      </CamK>
    </>);
  }, amb: ROOM },

  // 36  Acquitted.  Burr relieved (pleased); ACQUITTED stamp top-left; Quill folds his wings.
  { a: ln(36), el: (t, dur) => {
    const y = FL.senate;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1050, 600)]}>
        <Svg bg={<Plate n="senate" grade="dim" />}>
          <A c={BUR} x={1260} y={y} k={SK} flip e={[[0, 5]]} />
          <Q pose="deadpan_wings_folded" x={700} y={y + 10} h={QH} />
        </Svg>
      </CamK>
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
            <Q pose="closing_hoo" x={1640} y={y} h={QH} at={ma + 6} />
          </Svg>
        </CamK>],
        [el, <CamK dur={dur} keys={[K(0, 1.75, jf[0] - 300, jf[1] + 70), K(4, 1.8, jf[0] - 290, jf[1] + 60, 30, "inOut")]}>
          <Svg bg={<Plate n="parlour" />}>
            <A c={JUM} x={1240} y={y} k={SK} flip e={5} />
          </Svg>
        </CamK>],
      ]} />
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
          <Q pose="nervous_side_glance" x={560} y={y} h={QH} />
        </Svg>
      </CamK>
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
          <Swap t={na + 4} a={<Q pose="speaking_facing_right" x={300} y={y} h={QH} />} b={<Q pose="pardon_plea" x={300} y={y} h={QH} />} />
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
          <Q pose="deadpan_wings_folded" x={980} y={y} h={QH} />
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
    const di = t(wd(44, "dies"));
    const y = FL.cottage;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(di, 1.12, 900, 600, 20, "inOut")]}>
        <Svg bg={<Plate n="cottage" />}>
          <Ramp at={di} frames={12} from={1} to={0}><P c={BUR} p={4} x={760} y={y} k={SK} /></Ramp>
          <Ramp at={di} frames={12} from={0} to={0.32}><rect {...FULL} fill="#0f1220" /></Ramp>
          <Swap t={di + 4} a={<Q pose="nervous_side_glance" x={1400} y={y} h={QH} />} b={<Q pose="pardon_plea" x={1400} y={y} h={QH} />} />
        </Svg>
      </CamK>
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
          <Swap t={la + 4} a={<Q pose="speaking_facing_right" x={600} y={y} h={QH} />} b={<Q pose="deadpan_wings_folded" x={600} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },
];

/* ---------------------------------------------------------------------------------------------------------------------
 * PART 2 (VO 1:59.5-4:59): George Clinton, Elbridge Gerry, Daniel Tompkins, John C. Calhoun, Martin Van Buren,
 * Richard Mentor Johnson, John Tyler. New-numbering lines (L / Wd). No on-screen text except each VP's name card.
 * Quill narrates (beak on the VO) in every talkable pose; characters change expression on the motivating word and
 * talk themselves when the line is theirs (Johnson's brag).
 * ------------------------------------------------------------------------------------------------------------------ */
const CLN = "vd_clinton", GRY = "vd_gerry", TMP = "vd_tompkins", CAL = "vd_calhoun", MVB = "vd_vanburen", RMJ = "vd_rmjohnson", TYL = "vd_tyler";
const JQA = "aj2_jqadams", JAX = "aj2_president";

/** VP intro: close on the face (right of centre), the name card on the left over empty wall. Name only. */
const card = (i: number, c: string, name: string, plate: VBgName, floor: number, e: number = 0): Shot => ({
  a: L(i), el: (t, dur) => {
    // figure right of centre (screen x ~1420 after the base framing) so the two-line name never reaches the hair
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(3, 1.1, 1000, 560, 30, "inOut")]}>
        <Svg bg={<Plate n={plate} />}>
          <A c={c} x={1400} y={floor} k={SK} e={e} />
        </Svg>
      </CamK>
      <NameCardL name={name} sub="" />
    </>);
  }, amb: plate === "capitol" || plate === "road" ? BIRDS : ROOM, sfx: [[0, "pop", 0.1]],
});
/** The board with a number tile; `to` slams in on `at` (replacing `from`). */
export const Board: React.FC<{ x: number; y: number; w: number; from: number; to?: number; at?: number }> = ({ x, y, w, from, to, at = 0 }) => {
  const tw = w * 0.236, ty = y + w * 0.458;
  return (<>
    <Pr n="board" x={x} y={y} w={w} sfx={false} />
    {to === undefined ? <Pr n={`tile_${from}`} x={x} y={ty} w={tw} sfx={false} />
      : <Swap t={at} a={<Pr n={`tile_${from}`} x={x} y={ty} w={tw} sfx={false} />} b={<Pr n={`tile_${to}`} x={x} y={ty} w={tw} at={at} drop />} />}
  </>);
};

export const SHOTS_P2: Shot[] = [
  // 45  George Clinton.
  card(45, CLN, "George Clinton", "capitol", FL.capitol),

  // 46  But the next guy didn't wait to retire.  The board (still 0) in the VP room; Clinton waits beside it, impatient
  // (angry brows on "wait"); Quill presents, then side-eyes the board on "retire".
  { a: L(46), el: (t, dur) => {
    const wa = t(Wd(46, "wait")), re = t(Wd(46, "retire"));
    const y = FL.vproom;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(re, 1.08, 1000, 560, 12, "inOut")]}>
        <Svg bg={<Plate n="vproom" />}>
          <Board x={1500} y={600} w={520} from={0} />
          <A c={CLN} x={1060} y={y} k={SK} flip e={[[0, 0], [wa, 2]]} />
          <Swap t={re + 4} a={<Q pose="speaking_facing_right" x={480} y={y} h={QH} />} b={<Q pose="nervous_side_glance" x={480} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 47  George Clinton was New York's very first governor.  Clinton, proud (hand on chest) on "governor"; Quill beams.
  { a: L(47), el: (t, dur) => {
    const go = t(Wd(47, "governor"));
    const y = FL.capitol;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(go, 1.1, 900, 560, 10, "inOut")]}>
        <Svg bg={<Plate n="capitol" />}>
          <Swap t={go} a={<A c={CLN} x={800} y={y} k={SK} e={5} />} b={<P c={CLN} p={5} x={800} y={y} k={SK} stress />} />
          <Q pose="speaking_facing_right" x={1450} y={y} h={QH} flip />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS },

  // 48  Twenty-one years in that job, total.  Clinton seated at his desk for the long haul; Quill deadpan.
  { a: L(48), el: (t, dur) => {
    const y = FL.vproom;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 580), K(3, 1.14, 900, 600, 60, "inOut")]}>
        <Svg bg={<Plate n="vproom" />}>
          <P c={CLN} p={4} x={760} y={y} k={SK} />
          <Pr n="lamp" x={1080} y={y - 330} w={110} sfx={false} />
          <Q pose="deadpan_wings_folded" x={1420} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 49  Then he became vice president under two different presidents, Jefferson and Madison.  Senate: Clinton in the
  // middle; Jefferson steps up on "Jefferson"; on "Madison" a gold portrait frame (a period silhouette) pops on the right.
  { a: L(49), el: (t, dur) => {
    const vi = t(Wd(49, "vice")), je = t(Wd(49, "jefferson")), ma = t(Wd(49, "madison"));
    const y = FL.senate;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(je, 1.04, 960, 560, 12, "inOut")]}>
        <Svg bg={<Plate n="senate" />}>
          <A c={CLN} x={960} y={y} k={SK} e={[[0, 0], [vi, 5]]} />
          <Swap t={je} a={null} b={<A c={JEF} x={480} y={y} k={SK} e={0} />} />
          <Swap t={ma} a={null} b={<>
            <Pr n="frame" x={1480} y={480} w={330} at={ma} pop />
            <Sil id="mad"><V c="wh_sil_period" p={1} x={1480} y={590} h={300} /></Sil>
          </>} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 50  And in the spring of 1812, he got sick.  Clinton goes worried and sweaty on "sick", dabbing with a handkerchief;
  // Quill nervous.
  { a: L(50), el: (t, dur) => {
    const si = t(Wd(50, "sick"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(si, 1.14, 1080, 560, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <A c={CLN} x={1180} y={y} k={SK} flip e={[[0, 0], [si, 4]]} sweat={si + 2} />
          <Swap t={si + 4} a={<Q pose="speaking_facing_right" x={560} y={y} h={QH} />} b={<Q pose="nervous_side_glance" x={560} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS },

  // 51  On April 20th, 1812, he died at his lodgings in Washington, at seventy-two.  Clinton sick in bed by lamplight;
  // on "died" the room dims; Quill turns sad (+4 f).
  { a: L(51), el: (t, dur) => {
    const di = t(Wd(51, "died"));
    const y = FL.cottage;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(di, 1.12, 1100, 620, 16, "inOut")]}>
        <Svg bg={<Plate n="cottage" />}>
          <P c={CLN} p={6} x={1180} y={y} k={SK} />
          <Pr n="lamp" x={1640} y={y - 260} w={120} sfx={false} />
          <Ramp at={di} frames={12} from={0} to={0.32}><rect {...FULL} fill="#0f1220" /></Ramp>
          <Swap t={di + 4} a={<Q pose="nervous_side_glance" x={480} y={y} h={QH} />} b={<Q pose="pardon_plea" x={480} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: NIGHT },

  // 52  Still in office.  His empty Senate chair with a funeral wreath; Quill deadpan beside it.
  { a: L(52), el: (t, dur) => {
    const y = FL.senate;
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 1000, 600), K(2, 1.16, 1000, 600, 40, "inOut")]}>
        <Svg bg={<Plate n="senate" grade="dim" />}>
          <Pr n="senate_chair" x={1220} y={y - 200} w={330} sfx={false} />
          <Pr n="wreath" x={1220} y={y - 270} w={200} at={2} pop />
          <Q pose="deadpan_wings_folded" x={720} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 53  One newspaper said his funeral drew the biggest crowd the young capital had ever seen.  The flag-draped casket
  // outside the Capitol; on "biggest" a huge crowd fills in behind; Quill side-eyes it.
  { a: L(53), el: (t, dur) => {
    const fu = t(Wd(53, "funeral")), bi = t(Wd(53, "biggest"));
    const y = FL.capitol;
    return (
      <CamK dur={dur} keys={[K(0, 1.06, 1000, 560), K(bi, 0.98, 960, 540, 14, "inOut")]}>
        <Svg bg={<Plate n="capitol" grade="dim" />}>
          <Swap t={bi} a={<Crowd y={y - 60} x0={1100} x1={1800} n={5} h={250} rows={1} seed={2} />} b={<Crowd y={y - 90} x0={140} x1={1860} n={16} h={250} rows={3} seed={3} />} />
          <Pr n="casket" x={1080} y={y - 110} w={560} at={fu} pop />
          <Swap t={bi + 4} a={<Q pose="speaking_facing_right" x={420} y={y + 10} h={QH} />} b={<Q pose="nervous_side_glance" x={420} y={y + 10} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS },

  // 54  And almost a century later, in 1908, they dug him up and moved him home to Kingston, New York.  The road: a
  // shovel drops in on "dug" (Quill startled); on "moved" the carriage rolls off to the right with the casket.
  { a: L(54), el: (t, dur) => {
    const du = t(Wd(54, "dug")), mo = t(Wd(54, "moved"));
    const y = FL.road;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(du, 1.1, 900, 600, 8), K(mo, 1.0, 960, 560, 14, "inOut")]}>
        <Svg bg={<Plate n="road" />}>
          <Swap t={mo} a={<>
            <Pr n="casket" x={1180} y={y - 90} w={460} sfx={false} />
            <Pr n="shovel" x={1520} y={y - 200} w={190} at={du} drop rot={14} />
          </>} b={<Roll at={mo} vx={14}><Pr n="carriage" x={1200} y={y - 190} w={560} sfx={false} /></Roll>} />
          <Swap t={du + 4} a={<Q pose="speaking_facing_right" x={460} y={y} h={QH} />} b={<Swap t={mo + 4} a={<Q pose="startled_recoil" x={460} y={y} h={QH} />} b={<Q pose="deadpan_wings_folded" x={460} y={y} h={QH} />} />} />
          <Speed x={600} y={y - 260} at={du + 4} dir={-1} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx2(54, "moved", 0), "whoosh", 0.1]] },

  // 55  Making him the first vice president to die in office.  The board: the 1 tile slams over the 0 on "first".
  { a: L(55), el: (t, dur) => {
    const fi = t(Wd(55, "first"));
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 1000, 560), K(fi, 1.14, 1200, 600, 8)]}>
        <Svg bg={<Plate n="title" />}>
          <Board x={1340} y={640} w={720} from={0} to={1} at={fi} />
          <Swap t={fi + 4} a={<Q pose="speaking_facing_right" x={640} y={FL.title} h={QH} />} b={<Q pose="nervous_side_glance" x={640} y={FL.title} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 56  Elbridge Gerry.
  card(56, GRY, "Elbridge Gerry", "parlour", FL.parlour),

  // 57  Then two years later, it happened again.  The board at 1; Quill sweats at it ("again" -> question marks).
  { a: L(57), el: (t, dur) => {
    const ag = t(Wd(57, "again"));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 1100, 600), K(ag, 1.2, 1000, 620, 10, "inOut")]}>
        <Svg bg={<Plate n="title" />}>
          <Board x={1340} y={640} w={720} from={1} />
          <Swap t={ag} a={<Q pose="speaking_facing_right" x={700} y={FL.title} h={QH} />} b={<Q pose="nervous_side_glance" x={700} y={FL.title} h={QH} />} />
          <QMarks x={700} y={FL.title - 520} at={ag + 4} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 58  Elbridge Gerry signed the Declaration of Independence.  Gerry, pleased, beside the ink and quill.
  { a: L(58), el: (t, dur) => {
    const si = t(Wd(58, "signed"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(si, 1.08, 1000, 560, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <A c={GRY} x={1100} y={y} k={SK} flip e={[[0, 0], [si, 5]]} gesture={8} />
          <Pr n="inkquill" x={1460} y={y - 240} w={170} at={si} pop />
          <Q pose="speaking_facing_right" x={560} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 59  And as governor, he signed off on a district map so twisted it looked like a salamander.  Gerry at the easel
  // pointing at the map (his sheet pose); push in to the map on "salamander"; Quill recoils.
  { a: L(59), el: (t, dur) => {
    const mp = t(Wd(59, "map")), sa = t(Wd(59, "salamander"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(sa, 1.25, 1120, 520, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <Swap t={mp} a={<A c={GRY} x={760} y={y} k={SK} e={5} />} b={<P c={GRY} p={5} x={1000} y={y} k={SK} stress />} />
          <Swap t={sa + 4} a={<Q pose="speaking_facing_right" x={300} y={y} h={QH} />} b={<Q pose="startled_recoil" x={300} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 60  That's where we get the word gerrymander.  The salamander map pops up; Gerry, embarrassed (shocked); Quill
  // deadpan, wings folded.
  { a: L(60), el: (t, dur) => {
    const ge = t(Wd(60, "gerrymander"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ge, 1.06, 960, 560, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <Pr n="salamander" x={960} y={380} w={560} pop bob={3} />
          <A c={GRY} x={1460} y={y} k={SK} flip e={[[0, 0], [ge, 3]]} sweat={ge + 4} />
          <Q pose="deadpan_wings_folded" x={480} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 61-62  November 23rd, 1814. / Gerry heads to the Capitol to run the Senate.  The carriage rolls along the road; cut
  // inside on "heads": Gerry seated in the carriage, the Capitol in the window.
  { a: L(61), el: (t, dur) => {
    const he = t(Wd(62, "heads"));
    const y = FL.road;
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
          <Svg bg={<Plate n="road" grade="warm" />}>
            <Roll at={0} vx={6}><Pr n="carriage" x={700} y={y - 190} w={560} sfx={false} bob={2} /></Roll>
            <Q pose="speaking_facing_right" x={1560} y={y} h={QH} flip />
          </Svg>
        </CamK>],
        [he, <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(4, 1.08, 980, 560, 60, "inOut")]}>
          <Svg bg={<Plate n="road" grade="warm" />}>
            <P c={GRY} p={6} x={960} y={y} k={SK} />
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: BIRDS, sfx: [[2, "whoosh", 0.08]] },

  // 63  He has a stroke on the way.  Inside the carriage: a white flash and a jolt on "stroke"; the light drains.
  { a: L(63), el: (t, dur) => {
    const st = t(Wd(63, "stroke"));
    const y = FL.road;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.08, 980, 560), K(st, 1.2, 960, 520, 4)]} shake={[[st, 6, 8]]}>
        <Svg bg={<Plate n="road" grade="warm" />}>
          <P c={GRY} p={6} x={960} y={y} k={SK} />
          <Ramp at={st} frames={14} from={0} to={0.35}><rect {...FULL} fill="#0f1220" /></Ramp>
        </Svg>
      </CamK>
      <Flash at={st} />
    </>);
  }, amb: BIRDS, sfx: [[sx2(63, "stroke", 0), "sub_thump", 0.16]] },

  // 64  He was seventy.  Quill, sad, in the dim parlour.
  { a: L(64), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.2, 900, 620), K(2, 1.28, 900, 640, 40, "inOut")]}>
      <Svg bg={<Plate n="parlour" grade="dim" />}>
        <Q pose="pardon_plea" x={900} y={FL.parlour} h={QH} />
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 65  He's buried in Washington.  The casket with a wreath before the Capitol; Quill sad beside it.
  { a: L(65), el: (t, dur) => {
    const y = FL.capitol;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.06, 960, 580, 40, "inOut")]}>
        <Svg bg={<Plate n="capitol" grade="dim" />}>
          <Pr n="casket" x={1100} y={y - 110} w={560} sfx={false} />
          <Pr n="wreath" x={1100} y={y - 260} w={180} at={4} pop />
          <Q pose="pardon_plea" x={500} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS },

  // 66  The only signer of the Declaration who is.  Gerry's ghost floats up, pleased, by the ink and quill; Quill deadpan.
  { a: L(66), el: (t, dur) => {
    const si = t(Wd(66, "signer"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(si, 1.06, 1000, 560, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" grade="dim" />}>
          <Ghost at={0}><A c={GRY} x={1180} y={y} k={SK} flip e={5} /></Ghost>
          <Pr n="inkquill" x={1560} y={y - 240} w={170} sfx={false} />
          <Q pose="deadpan_wings_folded" x={560} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[0, "whoosh", 0.08]] },

  // 67-69  Two vice presidents. / Two deaths in office. / Sheesh.  Clinton's and Gerry's ghosts either side of the
  // board; the 2 tile slams in on "deaths"; Quill folds his wings on "Sheesh".
  { a: L(67), el: (t, dur) => {
    const de = t(Wd(68, "deaths")), sh = t(L(69));
    const y = FL.title;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(de, 1.08, 1000, 560, 8), K(sh, 1.2, 640, 640, 10, "inOut")]}>
        <Svg bg={<Plate n="title" />}>
          <Board x={900} y={600} w={560} from={1} to={2} at={de} />
          <Ghost at={0}><A c={CLN} x={1340} y={y} k={SK} flip e={4} /></Ghost>
          <Ghost at={4}><A c={GRY} x={1550} y={y} k={SK} flip e={4} /></Ghost>
          <Swap t={sh} a={<Q pose="speaking_facing_right" x={330} y={y} h={QH} />} b={<Q pose="deadpan_wings_folded" x={420} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 70  Daniel Tompkins.
  card(70, TMP, "Daniel Tompkins", "capitol", FL.capitol),

  // 71  Daniel Tompkins borrowed huge sums on his own credit to equip New York's militia in the War of 1812.  The IOUs
  // pop on "borrowed", money flies on "huge"; on "militia" a column of militiamen marches in behind.
  { a: L(71), el: (t, dur) => {
    const bo = t(Wd(71, "borrowed")), hu = t(Wd(71, "huge")), mi = t(Wd(71, "militia"));
    const y = FL.capitol;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(bo, 1.08, 1000, 560, 10, "inOut"), K(mi, 1.0, 960, 540, 14, "inOut")]}>
        <Svg bg={<Plate n="capitol" />}>
          <Swap t={mi} a={null} b={<Crowd y={y - 70} x0={1100} x1={1880} n={7} h={250} rows={2} seed={6} vx={-1.2} at={mi} />} />
          <A c={TMP} x={760} y={y} k={SK} e={[[0, 0], [bo, 5], [mi, 0]]} gesture={10} />
          <Pr n="iou" x={1120} y={y - 420} w={260} at={bo} pop rot={-6} />
          <Riches x={1120} y={y - 520} at={hu} until={mi} />
          <Q pose="speaking_facing_right" x={300} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS },

  // 72  Then spent years tangled in lawsuits over the money.  Tompkins clutching the IOUs, worried; a stack of law books
  // drops in; question marks; Quill nervous.
  { a: L(72), el: (t, dur) => {
    const la = t(Wd(72, "lawsuits")), mo = t(Wd(72, "money"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(la, 1.1, 1000, 580, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <P c={TMP} p={6} x={1000} y={y} k={SK} />
          <Pr n="books" x={1420} y={y - 150} w={270} at={la} drop />
          <QMarks x={1000} y={y - hs(TMP, 6, SK) - 60} at={mo} />
          <Q pose="nervous_side_glance" x={480} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx2(72, "money", 0), "boing", 0.08]] },

  // 73  He left office in March of 1825.  Tompkins turns out his empty pockets; Quill deadpan.
  { a: L(73), el: (t, dur) => {
    const le = t(Wd(73, "left"));
    const y = FL.capitol;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(le, 1.08, 900, 580, 12, "inOut")]}>
        <Svg bg={<Plate n="capitol" />}>
          <Swap t={le} a={<A c={TMP} x={820} y={y} k={SK} e={4} />} b={<P c={TMP} p={5} x={820} y={y} k={SK} stress />} />
          <Q pose="deadpan_wings_folded" x={1400} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS },

  // 74-75  Three months later, he was dead. / He was fifty.  Tompkins seated, fading out as the room dims on "dead";
  // Quill turns sad.
  { a: L(74), el: (t, dur) => {
    const de = t(Wd(74, "dead"));
    const y = FL.cottage;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(de, 1.1, 900, 600, 20, "inOut")]}>
        <Svg bg={<Plate n="cottage" />}>
          <Ramp at={de} frames={14} from={1} to={0}><P c={TMP} p={4} x={760} y={y} k={SK} /></Ramp>
          <Ramp at={de} frames={14} from={0} to={0.32}><rect {...FULL} fill="#0f1220" /></Ramp>
          <Swap t={de + 4} a={<Q pose="nervous_side_glance" x={1380} y={y} h={QH} />} b={<Q pose="pardon_plea" x={1380} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: NIGHT },

  // 76  Sir, you were supposed to get paid back.  Quill turns to Tompkins' ghost (empty pockets, the IOU floating) and
  // tells him so; the ghost looks worried.
  { a: L(76), el: (t, dur) => {
    const pa = t(Wd(76, "paid"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 580), K(pa, 1.14, 1000, 600, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" grade="dim" />}>
          <Ghost at={-20}><P c={TMP} p={5} x={1280} y={y} k={SK} /></Ghost>
          <Pr n="iou" x={1560} y={y - 520} w={200} bob={6} rot={8} sfx={false} />
          <Q pose="speaking_facing_right" x={620} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 77  John C. Calhoun.
  card(77, CAL, "John C. Calhoun", "senate", FL.senate),

  // 78-80  John C. Calhoun served under two presidents too. / John Quincy Adams... / and Andrew Jackson.  Senate:
  // Calhoun centre; JQ Adams steps in left on his name, Jackson right on his; Calhoun looks to each (flip).
  { a: L(78), el: (t, dur) => {
    const jq = t(L(79)), ja = t(L(80));
    const y = FL.senate;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(jq, 1.04, 900, 560, 10, "inOut"), K(ja, 1.04, 1020, 560, 10, "inOut")]}>
        <Svg bg={<Plate n="senate" />}>
          <Swap t={ja} a={<A c={CAL} x={960} y={y} k={SK} flip e={0} />} b={<A c={CAL} x={960} y={y} k={SK} e={0} />} />
          <Swap t={jq} a={null} b={<A c={JQA} x={440} y={y} k={SK} e={0} />} />
          <Swap t={ja} a={null} b={<A c={JAX} x={1480} y={y} k={SK} flip e={0} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 81  And he fell out with Jackson so badly that in 1832, he quit.  Calhoun (arms crossed, furious) vs Jackson (angry,
  // red vein); on "quit" Calhoun storms off (speed lines).
  { a: L(81), el: (t, dur) => {
    const fe = t(Wd(81, "fell")), ba = t(Wd(81, "badly")), qu = t(Wd(81, "quit"));
    const y = FL.senate;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ba, 1.08, 960, 560, 8)]}>
        <Svg bg={<Plate n="senate" />}>
          <Swap t={qu} a={<Swap t={fe} a={<A c={CAL} x={700} y={y} k={SK} e={0} />} b={<P c={CAL} p={5} x={700} y={y} k={SK} stress />} />} b={null} />
          <Speed x={560} y={y - 300} at={qu} dir={-1} frames={5} />
          <A c={JAX} x={1300} y={y} k={SK} flip e={[[0, 0], [fe + 4, 2]]} vein={ba} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx2(81, "quit", 0), "whoosh", 0.12]] },

  // 82  Remember Jackson's two regrets from our last video?  Quill to camera, talking; Jackson, scowling, behind him.
  { a: L(82), el: (t, dur) => {
    const y = FL.title;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 580), K(3, 1.12, 900, 600, 60, "inOut")]}>
        <Svg bg={<Plate n="title" />}>
          <A c={JAX} x={1360} y={y} k={SK} flip e={2} />
          <Q pose="speaking_facing_right" x={700} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 83  Allegedly, one of them was not hanging Calhoun.  Jackson glares (vein) at Calhoun, who goes shocked and sweaty
  // on "hanging"; Quill nervous between them.
  { a: L(83), el: (t, dur) => {
    const ha = t(Wd(83, "hanging"));
    const y = FL.senate;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ha, 1.1, 1100, 560, 8)]}>
        <Svg bg={<Plate n="senate" grade="dim" />}>
          <A c={JAX} x={600} y={y} k={SK} e={2} vein={ha} />
          <A c={CAL} x={1400} y={y} k={SK} flip e={[[0, 0], [ha + 4, 3]]} sweat={ha + 6} />
          <Swap t={ha + 4} a={<Q pose="speaking_facing_right" x={1000} y={y + 20} h={QH} />} b={<Q pose="nervous_side_glance" x={1000} y={y + 20} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx2(83, "hanging", 2), "boing", 0.08]] },

  // 84  Calhoun went back to the Senate.  Calhoun sits down at his Senate seat; Quill presenting.
  { a: L(84), el: (t, dur) => {
    const y = FL.senate;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.06, 1000, 560, 50, "inOut")]}>
        <Svg bg={<Plate n="senate" />}>
          <P c={CAL} p={4} x={1180} y={y} k={SK} />
          <Q pose="speaking_facing_right" x={560} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 85  By March of 1850, he was dying of tuberculosis, too weak to give his own final speech.  Calhoun seated with his
  // speech, coughing into a handkerchief; the room dims; Quill worried.
  { a: L(85), el: (t, dur) => {
    const tu = t(Wd(85, "tuberculosis")), we = t(Wd(85, "weak"));
    const y = FL.senate;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(we, 1.12, 1060, 600, 12, "inOut")]}>
        <Svg bg={<Plate n="senate" grade="dim" />}>
          <A c={CAL} x={1100} y={y} k={SK} flip e={[[0, 0], [tu + 4, 4]]} sweat={we} />
          <Swap t={tu + 4} a={<Q pose="speaking_facing_right" x={480} y={y} h={QH} />} b={<Q pose="nervous_side_glance" x={480} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 86  So another senator read it for him.  A fellow senator (period silhouette) reads at the podium; Calhoun, seated,
  // listens, worried.
  { a: L(86), el: (t, dur) => {
    const re = t(Wd(86, "read"));
    const y = FL.senate;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(re, 1.06, 900, 560, 12, "inOut")]}>
        <Svg bg={<Plate n="senate" />}>
          <V c="wh_sil_period" p={1} x={700} y={y} h={hs(CAL, 0, SK) * 0.98} />
          <Pr n="podium" x={740} y={y - 175} w={300} sfx={false} />
          <P c={CAL} p={4} x={1360} y={y} k={SK} flip />
          <Q pose="nervous_side_glance" x={1760} y={y} h={QH} flip />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 87  He died on March 31st, 1850.  The empty Senate seat with a wreath; Quill sad.
  { a: L(87), el: (t, dur) => {
    const di = t(Wd(87, "died"));
    const y = FL.senate;
    return (
      <CamK dur={dur} keys={[K(0, 1.06, 1000, 580), K(di, 1.12, 1000, 600, 30, "inOut")]}>
        <Svg bg={<Plate n="senate" grade="dim" />}>
          <Pr n="senate_chair" x={1220} y={y - 200} w={330} sfx={false} />
          <Pr n="wreath" x={1220} y={y - 270} w={200} at={di} pop />
          <Q pose="pardon_plea" x={680} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 88  Martin Van Buren.
  card(88, MVB, "Martin Van Buren", "capitol", FL.capitol),

  // 89  Martin Van Buren went from VP to president.  Van Buren beams; the big chair pops in on "president"; Quill cheers.
  { a: L(89), el: (t, dur) => {
    const pr = t(Wd(89, "president"));
    const y = FL.capitol;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(pr, 1.08, 960, 560, 8)]}>
        <Svg bg={<Plate n="capitol" />}>
          <A c={MVB} x={760} y={y} k={SK} e={[[0, 0], [pr, 5]]} gesture={10} />
          <Pr n="senate_chair" x={1180} y={y - 150} w={260} at={pr} pop />
          <Swap t={pr + 4} a={<Q pose="speaking_facing_right" x={1560} y={y} h={QH} flip />} b={<Q pose="closing_hoo" x={1560} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx2(89, "president", 0), "ding", 0.1]] },

  // 90-91  He died at his home in Kinderhook, New York, in 1862. / Seventy-nine.  Van Buren seated at home by the lamp;
  // the room dims and he fades on "died"; Quill sad.
  { a: L(90), el: (t, dur) => {
    const di = t(Wd(90, "died")), ho = t(Wd(90, "home"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ho, 1.08, 960, 580, 20, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <Ramp at={ho} frames={16} from={1} to={0}><P c={MVB} p={4} x={1080} y={y} k={SK} /></Ramp>
          <Pr n="lamp" x={1420} y={y - 260} w={120} sfx={false} />
          <Ramp at={di} frames={16} from={0} to={0.32}><rect {...FULL} fill="#0f1220" /></Ramp>
          <Swap t={di + 4} a={<Q pose="nervous_side_glance" x={520} y={y} h={QH} />} b={<Q pose="pardon_plea" x={520} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: NIGHT },

  // 92  Richard Mentor Johnson.
  card(92, RMJ, "Richard Mentor Johnson", "senate", FL.senate),

  // 93  ...the only vice president picked by the Senate, cause nobody won enough electoral votes.  Johnson holds up the
  // Senate vote tally; question marks on "nobody"; Quill presenting.
  { a: L(93), el: (t, dur) => {
    const se = t(Wd(93, "senate")), no = t(Wd(93, "nobody"));
    const y = FL.senate;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(se, 1.1, 1060, 560, 10, "inOut"), K(no, 1.02, 960, 560, 12, "inOut")]}>
        <Svg bg={<Plate n="senate" />}>
          <Swap t={se} a={<A c={RMJ} x={1160} y={y} k={SK} flip e={0} />} b={<P c={RMJ} p={6} x={1160} y={y} k={SK} stress />} />
          <QMarks x={1160} y={y - hs(RMJ, 6, SK) - 70} at={no} />
          <Q pose="speaking_facing_right" x={540} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 94  He bragged he killed the Shawnee leader Tecumseh.  Johnson SAYS it himself (mouth on the line, pleased), then the
  // thumbs-up brag on "killed"; Quill listens, side-eye.
  { a: L(94), el: (t, dur) => {
    const ki = t(Wd(94, "killed"));
    const y = FL.capitol;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 1000, 560), K(ki, 1.14, 1100, 540, 8)]}>
        <Svg bg={<Plate n="capitol" />}>
          <Swap t={ki} a={<A c={RMJ} x={1160} y={y} k={SK} flip e={5} talk={[0, ki]} gesture={10} />} b={<P c={RMJ} p={5} x={1160} y={y} k={SK} flip stress />} />
          <Q pose="nervous_side_glance" x={520} y={y} h={QH} talk={false} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS },

  // 95  There's no real evidence he did.  Quill, wings folded, deadpan; Johnson caught out (shocked, sweat drop).
  { a: L(95), el: (t, dur) => {
    const ev = t(Wd(95, "evidence"));
    const y = FL.capitol;
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 580), K(ev, 1.12, 960, 600, 10, "inOut")]}>
        <Svg bg={<Plate n="capitol" />}>
          <A c={RMJ} x={1260} y={y} k={SK} flip e={[[0, 5], [ev + 4, 3]]} sweat={ev + 6} />
          <Q pose="deadpan_wings_folded" x={640} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS },

  // 96  He died of a stroke in 1850, right after Kentucky voters sent him back to the state legislature.  A flash on
  // "stroke" and Johnson fades; then the Kentucky crowd cheers him back in (his ghost, pleased); Quill deadpan.
  { a: L(96), el: (t, dur) => {
    const st = t(Wd(96, "stroke")), ke = t(Wd(96, "kentucky"));
    const y = FL.capitol;
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(st, 1.1, 1000, 580, 6), K(ke, 1.0, 960, 560, 14, "inOut")]}>
        <Svg bg={<Plate n="capitol" />}>
          <Swap t={ke} a={null} b={<Crowd y={y - 60} x0={600} x1={1860} n={10} h={250} rows={2} seed={9} hop={16} at={ke} />} />
          <Swap t={ke} a={<Ramp at={st + 4} frames={10} from={1} to={0}><A c={RMJ} x={1160} y={y} k={SK} flip e={[[0, 0], [st, 3]]} /></Ramp>}
            b={<Ghost at={ke}><A c={RMJ} x={1160} y={y} k={SK} flip e={5} /></Ghost>} />
          <Q pose="deadpan_wings_folded" x={420} y={y} h={QH} />
        </Svg>
      </CamK>
      <Flash at={st} />
    </>);
  }, amb: BIRDS, sfx: [[sx2(96, "kentucky", 4), "cheer", 0.1]] },

  // 97  John Tyler.
  card(97, TYL, "John Tyler", "vproom", FL.vproom),

  // 98  John Tyler became the first VP to take over after a president died.  Tyler steps up to the big chair on "take
  // over" (pleased); Quill startled at the first-ever succession.
  { a: L(98), el: (t, dur) => {
    const ta = t(Wd(98, "take")), di = t(Wd(98, "died"));
    const y = FL.senate;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ta, 1.08, 1000, 560, 10, "inOut")]}>
        <Svg bg={<Plate n="senate" />}>
          <Pr n="senate_chair" x={1300} y={y - 200} w={330} sfx={false} />
          <A c={TYL} x={960} y={y} k={SK} e={[[0, 0], [ta, 5]]} gesture={10} />
          <Swap t={di + 4} a={<Q pose="speaking_facing_right" x={440} y={y} h={QH} />} b={<Q pose="nervous_side_glance" x={440} y={y} h={QH} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 99-100  His death is in our presidents video. / So here's the fresh part.  Quill to camera, talking; Tyler beside
  // him; push in on "fresh".
  { a: L(99), el: (t, dur) => {
    const fr = t(Wd(100, "fresh"));
    const y = FL.title;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(fr, 1.14, 860, 600, 10, "inOut")]}>
        <Svg bg={<Plate n="title" />}>
          <A c={TYL} x={1360} y={y} k={SK} flip e={[[0, 0], [fr, 5]]} />
          <Q pose="speaking_facing_right" x={700} y={y} h={QH} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 101-102  Tyler was born in 1790. / And his grandson Harrison Ruffin Tyler...  Tyler holds up the family tree; the
  // big 1790 -> 2025 tree card pops on "grandson"; Quill leans in, nervous.
  { a: L(101), el: (t, dur) => {
    const gr = t(Wd(102, "grandson"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(gr, 1.08, 1060, 520, 10, "inOut")]}>
        <Svg bg={<Plate n="parlour" />}>
          <P c={TYL} p={5} x={760} y={y} k={SK} />
          <Pr n="family_tree" x={1320} y={400} w={560} at={gr} pop />
          <Swap t={gr + 4} a={<Q pose="speaking_facing_right" x={1660} y={y} h={QH} flip />} b={<Q pose="nervous_side_glance" x={1660} y={y} h={QH} flip />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 103  died in May of 2025.  Quill recoils on "2025" (speed lines); Tyler, shocked, beside the tree card.
  { a: L(103), el: (t, dur) => {
    const yr = t(Wd(103, "2025"));
    const y = FL.parlour;
    return (
      <CamK dur={dur} keys={[K(0, 1.06, 1060, 540), K(yr, 1.16, 1100, 520, 6)]}>
        <Svg bg={<Plate n="parlour" />}>
          <A c={TYL} x={760} y={y} k={SK} e={[[0, 0], [yr + 2, 3]]} />
          <Pr n="family_tree" x={1320} y={400} w={560} sfx={false} />
          <Swap t={yr + 4} a={<Q pose="speaking_facing_right" x={1660} y={y} h={QH} flip />} b={<Q pose="startled_recoil" x={1660} y={y} h={QH} flip />} />
          <Speed x={1520} y={y - 260} at={yr + 4} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx2(103, "2025", 4), "boing", 0.08]] },
];

export const SHOTS_V5: Shot[] = [...SHOTS_P1, ...SHOTS_P2];
export const DV5 = D;
export const VPD5_DURATION = epDuration(DV5);
export const VPDeaths5: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={DV5} shots={SHOTS_V5} noAudio={noAudio} />;
void Over; void ClockBack; void INK;
/** For scripts/ae_export (walks the shot list). */
export const SHOTS = SHOTS_V5;
