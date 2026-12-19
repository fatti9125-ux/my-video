import React from "react";
import { interpolate, useCurrentFrame, Easing } from "remotion";
import { Episode, epDuration, makeAlign, type Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Arch, QMarks, Speed } from "../Thanksgiving3/Kit";
import { CamK, type CK } from "../WHD/WKit";
import { MONTSERRAT } from "../fonts";
import { type Ex, type ExTL, type FXTL, walkX } from "./VChar";
import {
  Ballot, BallotBox, Bars, Burst, C, Cal, Chair, CL, Clock, Counter, Doc, Fade, Fire, Gavel, GavelHit, Glow, Ice, INK, Money, MoneyBag,
  Move, Name, Paper, PH, Plate, type PlateN, Pop, PriceTag, Q, QH, Smoke, STATES, Sweat, Tile, Vein, Vig,
} from "./UKit";
import DATA from "./ep/usd1.json";
import { Battle, Block3D, Bubble, Cap, Chart, cityAt, NameCard, Pointer, StateShape, Title, USMap, usCentroid, Water } from "./MG";
import { AbsoluteFill } from "remotion";

/**
 * "Every US State's Darkest Political Moment", PART 1 (master VO 0:00-5:05.3): the Wilmington cold open, Quill's
 * intro and counter, then Colorado, North Dakota, Maine, Rhode Island, New Hampshire, Nevada, Massachusetts,
 * Oklahoma, Arizona and Montana. Characters: the user's vector US States pack (VChar: expressions swap the pack's own
 * Head_* features, talking mouths, blinks, head tilt, gestures, walks). Quill (the original Kit.Quill) narrates and
 * talks; no headings or captions; name cards carry the name only; the counter is Quill's chalk slate (the VO says it).
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const AL = makeAlign(D);
const ln = AL.ln, wd = AL.wd;
const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
const FY = 1010, QY = 1018;

const WAD = "alfred_moore_waddell", RS = "red_shirt_militia", ED = "black_newspaper_editor", ADA = "alva_adams", PEA = "james_peabody",
  MCD = "jesse_mcdonald", LAN = "william_langer", CHA = "joshua_chamberlain", DOR = "thomas_dorr", WYM = "louis_wyman", DUR = "john_durkin",
  PIT = "key_pittman", GER = "elbridge_gerry", WAL = "jack_walton", MEC = "evan_mecham", CLK = "william_a_clark", NG = "national_guardsman",
  JDG = "court_judge", VOT = "voter_at_polls", AG = "federal_agent", BV = "black_voter", FAR = "depression_farmer", MIN = "coal_miner",
  SET = "wagon_train_settler";
/** generic officials / legislators: the user's own pack characters as drawn (no recolours), alternating */
const LEG = (i: number) => [AG, JDG, ED][((i % 3) + 3) % 3];

/* interiors are framed closer about the floor (people ~55 % of frame height) */
const IN = { z: 1.25, cy: 1000 }, OUT = { z: 1.15, cy: 1080 };
const P: React.FC<{ n: PlateN; z?: number; cx?: number; cy?: number; grade?: "warm" | "night" | "dusk" | "fire" | "cold" | "sepia" | "dim"; children?: React.ReactNode }> = (p) => <Plate {...p} />;

/** walk in/out then stand: pose 2 while walking (flipped when walking left), `end` pose after. */
export const Walker: React.FC<{ c: string; x: number; y?: number; h?: number; w: [number, number]; dir: 1 | -1; end?: number; e?: ExTL; recolor?: Record<string, string>; talk?: [number, number]; gesture?: number; flipEnd?: boolean; fx?: FXTL }> =
  ({ c, x, y = FY, h = PH, w, dir, end = 1, e, recolor, talk, gesture, flipEnd, fx }) => {
    const f = useCurrentFrame();
    if (f < w[1]) return <C c={c} pose={2} x={x} y={y} h={h} walk={w} dir={dir} flip={dir < 0} e={e} recolor={recolor} fx={fx} />;
    return <C c={c} pose={end} x={x + walkX(w[1], w, h, dir)} y={y} h={h} flip={flipEnd} e={e} recolor={recolor} talk={talk} gesture={gesture} fx={fx} />;
  };
/** where a walker ends */
export const wEnd = (x: number, w: [number, number], dir: 1 | -1, h = PH) => x + walkX(w[1], w, h, dir);

/** Quill's studio: the pack's light-blue narrator studio dressed with a floor, a flag and a soft spotlight. */
export const Studio: React.FC<{ dark?: number; flag?: boolean; children?: React.ReactNode }> = ({ dark = 0, flag = true, children }) => (
  <g>
    <P n="70_gen" />
    <rect x={0} y={860} width={1920} height={220} fill="#8fb4cc" />
    <rect x={0} y={856} width={1920} height={10} fill="#6f93ab" />
    <Glow x={960} y={520} r={760} c="#ffffff" o={0.35} id="studio" />
    {/* flag on the back wall */}
    {flag && <g transform="translate(1260 210)">
      <rect x={-10} y={-20} width={14} height={640} fill="#8a6a3c" stroke={INK} strokeWidth={4} />
      <circle cx={-3} cy={-26} r={14} fill="#e0b85a" stroke={INK} strokeWidth={4} />
      <g transform="translate(4 0)">
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={0} y={i * 2 * 26} width={420} height={26} fill="#c8372d" />)}
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={0} y={(i * 2 + 1) * 26} width={420} height={26} fill="#f6f0e3" />)}
        <rect x={0} y={0} width={180} height={182} fill="#2f4a7a" />
        {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={20 + (i % 5) * 35} cy={22 + Math.floor(i / 5) * 42} r={6} fill="#f6f0e3" />)}
        <rect x={0} y={0} width={420} height={338} fill="none" stroke={INK} strokeWidth={5} />
      </g>
    </g>}
    {children}
    {dark > 0 && <rect width={1920} height={1080} fill="#0b0f14" opacity={dark} />}
  </g>
);
/** dims the frame from `at` over 8 f */
export const DimAt: React.FC<{ at: number; to?: number }> = ({ at, to = 0.45 }) => {
  const o = interpolate(useCurrentFrame(), [at, at + 8], [0, to], CL);
  return <rect width={1920} height={1080} fill="#0b0f14" opacity={o} />;
};
/** archive-style wobble for "legend" (sepia + slight sway) */
const Legend: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <g transform={`rotate(${Math.sin(f / 14) * 0.6} 960 540)`}>{children}<rect width={1920} height={1080} fill="#8a6a3c" opacity={0.22} /></g>;
};
/** chalky tally board on a stand (two names + numbers) */
/** long tally numbers are squeezed to fit their half of the board */
const fitW = (v: string) => (v.length > 3 ? { textLength: 138, lengthAdjust: "spacingAndGlyphs" as const } : {});
export const Tally: React.FC<{ x: number; y: number; a: string; b: string; na: string; nb: string; win?: "a" | "b" }> = ({ x, y, a, b, na, nb, win }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-8} y={0} width={16} height={260} fill="#6b4226" stroke={INK} strokeWidth={4} />
    <rect x={-170} y={-170} width={340} height={190} rx={8} fill="#2f4a3a" stroke="#6b4226" strokeWidth={14} />
    <g fontFamily={MONTSERRAT} fontWeight={800} fill="#f4f1ea" textAnchor="middle">
      <text x={-80} y={-118} fontSize={30}>{a}</text><text x={80} y={-118} fontSize={30}>{b}</text>
      <text x={-80} y={-36} fontSize={66} fill={win === "a" ? "#ffe27a" : "#f4f1ea"} {...fitW(na)}>{na}</text>
      <text x={80} y={-36} fontSize={66} fill={win === "b" ? "#ffe27a" : "#f4f1ea"} {...fitW(nb)}>{nb}</text>
      <line x1={0} y1={-150} x2={0} y2={0} stroke="#f4f1ea" strokeWidth={4} opacity={0.6} />
    </g>
  </g>
);
/** stacked barricade of office furniture (bottom-centre origin) */
export const Barricade: React.FC = () => (
  <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <rect x={-260} y={-150} width={520} height={150} rx={6} fill="#6b4a33" />
    <rect x={-240} y={-130} width={150} height={110} fill="#5a3d2a" />
    <rect x={90} y={-130} width={150} height={110} fill="#5a3d2a" />
    <g transform="translate(-120 -150) rotate(-12)"><rect x={-70} y={-150} width={140} height={150} rx={8} fill="#7a5238" /><rect x={-50} y={-130} width={100} height={36} fill="#5a3d2a" /><rect x={-50} y={-80} width={100} height={36} fill="#5a3d2a" /></g>
    <g transform="translate(130 -150) rotate(14)"><rect x={-60} y={-120} width={120} height={30} rx={6} fill="#8a6a3c" /><rect x={-54} y={-92} width={14} height={92} fill="#6b4a33" /><rect x={40} y={-92} width={14} height={92} fill="#6b4a33" /></g>
    <g transform="translate(20 -300) rotate(-6)"><rect x={-90} y={-26} width={180} height={52} rx={6} fill="#a07a52" /></g>
  </g>
);
/** framed portrait with a silhouette head (for "four governors") */
export const Frame: React.FC<{ c?: string }> = ({ c = "#3b3a44" }) => (
  <g>
    <rect x={-70} y={-90} width={140} height={180} rx={6} fill="#d8b46a" stroke={INK} strokeWidth={5} />
    <rect x={-54} y={-74} width={108} height={148} fill="#e8dcc0" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={-18} r={28} fill={c} /><path d="M-44 74 C-40 26 40 26 44 74 Z" fill={c} />
  </g>
);
/** the district map morphing into a salamander (Gerry, 1812) */
const Salamander: React.FC<{ at: number; legs: number }> = ({ at, legs }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 40], [0, 1], { ...CL, easing: Easing.inOut(Easing.cubic) });
  const L = (a: number, b: number) => a + (b - a) * p;
  // a plain block district -> a long twisting body (same number of points so the path morphs)
  const A = [[-300, -120], [-100, -120], [100, -120], [300, -120], [300, 0], [300, 120], [100, 120], [-100, 120], [-300, 120], [-300, 0]];
  const B = [[-330, -40], [-120, -150], [120, -70], [330, -150], [360, -60], [300, 40], [120, 30], [-80, 110], [-330, 60], [-380, 10]];
  const pts = A.map((a, i) => [L(a[0], B[i][0]), L(a[1], B[i][1])]);
  const d = "M" + pts.map((q) => q.join(" ")).join(" L") + " Z";
  const show = f >= legs;
  return (
    <g>
      <rect x={-470} y={-270} width={940} height={540} rx={10} fill="#efe3c4" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={-470 + i * 190} y1={-270} x2={-470 + i * 190 + 60} y2={270} stroke="#d9c9a3" strokeWidth={4} />)}
      {show && [[-260, 40, 1], [-200, -40, -1], [160, 30, 1], [230, -100, -1]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(1 ${s})`}><path d="M0 0 L-30 60 L-50 70 M-30 60 L-14 78" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" /></g>
      ))}
      <path d={d} fill="#9bbf7a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {show && <g>
        <path d="M330 -150 L420 -200 L440 -150 L400 -120 Z" fill="#9bbf7a" stroke={INK} strokeWidth={6} />
        <circle cx={415} cy={-168} r={10} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={418} cy={-166} r={4} fill={INK} />
        <path d="M-380 10 Q-450 40 -440 110 Q-420 60 -360 40" fill="#9bbf7a" stroke={INK} strokeWidth={6} />
        <path d="M200 -180 l20 -40 l20 40 M260 -190 l25 -40 l18 44" fill="#c8372d" stroke={INK} strokeWidth={4} />
      </g>}
    </g>
  );
};

/** STATE TITLE (user: "when the VO names a state, show that state like our backgrounds + its name"): the state map in
 * the flat painted style (mottled water, beige land, county lines), a red pin dropping on the city at `pinT`, the
 * camera easing in toward the pin, the state name in big white outlined caps and the date bottom-centre. */
export const StateTitle: React.FC<{ st: string; pin?: string; pinT?: number; date?: string; dateT?: number; dur: number; q?: "point" | "peek" | "side" | "none"; fillT?: number }> =
  ({ st, pin, pinT = 10, date, dateT = 0, dur, q = "point", fillT }) => {
    const [px, py] = pin ? cityAt(st, pin, 960, 640, 1180, 640) : [960, 640];
    return (<>
      <CamK dur={dur} drift={0.02} keys={[K(0, 1.0, 960, 560), K(pinT + 8, 1.18, (px + 960) / 2, (py + 600) / 2, 26, "inOut")]}>
        <Svg bg={<Water id={`w-${st}`} />}>
          <StateShape st={st} cx={960} cy={640} w={1180} h={640} pin={pin} pinAt={pinT} fillAt={fillT} />
        </Svg>
      </CamK>
      <AbsoluteFill><svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Title text={STATE_NAME[st]} y={126} at={0} />
        {q === "point" && <Q pose="speaking_facing_right" x={250} y={1110} h={340}><Pointer a={-34} len={150} /></Q>}
        {q === "peek" && <Q pose="nervous_side_glance" x={170} y={1190} h={420} talk={false} />}
        {q === "side" && <Q pose="deadpan_wings_folded" x={1700} y={1100} h={330} />}
      </svg></AbsoluteFill>
      {date && <Cap text={date} at={dateT} />}
    </>);
  };
export const STATE_NAME: Record<string, string> = { nc: "NORTH CAROLINA", co: "COLORADO", nd: "NORTH DAKOTA", me: "MAINE", ri: "RHODE ISLAND", nh: "NEW HAMPSHIRE",
  nv: "NEVADA", ma: "MASSACHUSETTS", ok: "OKLAHOMA", az: "ARIZONA", mt: "MONTANA", ny: "NEW YORK", ct: "CONNECTICUT", nm: "NEW MEXICO", wy: "WYOMING",
  md: "MARYLAND", il: "ILLINOIS", ak: "ALASKA", wi: "WISCONSIN", sc: "SOUTH CAROLINA", nj: "NEW JERSEY", tn: "TENNESSEE", id: "IDAHO", ky: "KENTUCKY",
  la: "LOUISIANA", ca: "CALIFORNIA", tx: "TEXAS", ks: "KANSAS", mo: "MISSOURI", wa: "WASHINGTON", wv: "WEST VIRGINIA",
  in: "INDIANA", mi: "MICHIGAN", ga: "GEORGIA", ne: "NEBRASKA", ia: "IOWA", mn: "MINNESOTA", ut: "UTAH", sd: "SOUTH DAKOTA", or: "OREGON", vt: "VERMONT",
  ar: "ARKANSAS", va: "VIRGINIA", al: "ALABAMA", ms: "MISSISSIPPI", oh: "OHIO", de: "DELAWARE", pa: "PENNSYLVANIA", fl: "FLORIDA", hi: "HAWAII" };
/** small Quill peeking up from the bottom-left corner of a close-up (outside the camera, rises in 5 f) */
export const Peek: React.FC<{ at: number; until?: number; pose?: string; x?: number }> = ({ at, until, pose = "nervous_side_glance", x = 150 }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  const dy = interpolate(f - at, [0, 5], [260, 0], { ...CL, easing: Easing.out(Easing.cubic) });
  return <AbsoluteFill><svg viewBox="0 0 1920 1080" width={1920} height={1080}><Q pose={pose} x={x} y={1215 + dy} h={430} talk={false} /></svg></AbsoluteFill>;
};

/** states west to east (the US map fills in this order) */
export const US_ORDER = ["wa", "or", "ca", "ak", "hi", "id", "nv", "az", "ut", "mt", "wy", "co", "nm", "nd", "sd", "ne", "ks", "ok", "tx", "mn", "ia", "mo", "ar", "la",
  "wi", "il", "ms", "mi", "in", "ky", "tn", "al", "oh", "ga", "fl", "wv", "sc", "nc", "va", "pa", "md", "de", "nj", "ny", "ct", "ri", "vt", "nh", "ma", "me"];
const ROOM: [string, number][] = [["room", 0.08]];
const BIRDS: [string, number][] = [["birds", 0.07]];
const WIND: [string, number][] = [["wind", 0.06]];
const CROWD: [string, number][] = [["crowd", 0.1]];
const FIRE: [string, number][] = [["fire", 0.16]];
const sx = (i: number, w: string, base: number, d = 0, n = 0) => Math.round((wd(i, w, n) - ln(base)) * 30) + d;

/* ================================================================================================= SHOTS */
export const SHOTS_USD1: Shot[] = [
  // 0  November 10th, 1898, Wilmington, North Carolina.  STATE TITLE: North Carolina, the pin drops on Wilmington.
  { a: 0, el: (t, dur) => <StateTitle st="nc" pin="wilmington" pinT={t(wd(0, "wilmington"))} date="NOVEMBER 10, 1898" dateT={4} dur={dur} q="peek" />,
    amb: WIND, sfx: [[sx(0, "wilmington", 0, 7), "thud", 0.1]] },

  // 0-1  November 10th, 1898, Wilmington, North Carolina. As many as 2,000 armed men...  The Daily Record's street,
  // daylight: the editor at the office door; on "armed" the Red Shirts march in from the left; he turns, worried.
  { a: ln(1), el: (t, dur) => {
    const ar = t(wd(1, "armed")), ma = t(wd(2, "marched"));
    const w: [number, number] = [0, dur];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ma - 10, 1.12, 960, 560, 30, "inOut")]}>
        <Svg bg={<P n="51_nc" {...OUT} />}>
          <C c={ED} pose={1} x={1360} y={FY} e={[[0, "neutral"], [ar + 8, "worried"], [ma + 4, "surprised"]]} fx={[[ar + 8, "sweat"], [ma + 4, "shock sweat"]]} />
          {[0, 1, 2, 3, 4].map((i) => <Walker key={i} c={RS} x={-120 - i * 170 + (i % 2) * 40} y={FY - (i % 2) * 24} h={PH - (i % 2) * 30} w={w} dir={1} e="angry" />)}
          <Q pose="nervous_side_glance" x={1600} y={QY} at={ma + 4} />
        </Svg>
      </CamK>
    );
  }, amb: CROWD, sfx: [[0, "drums", 0.06]] },

  // 2  ...and burned it.  The painted Wilmington fire plate: flames on 2s, smoke, the Red Shirts watching (profile).
  { a: wd(2, "burned"), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.18, 700, 520), K(2, 1.05, 760, 540, 40, "inOut")]} shake={[[0, 8, 6]]}>
      <Svg bg={<P n="fire_nc" z={1.06} />}>
        <Fire x={250} y={470} s={1.1} /><Fire x={470} y={430} s={0.9} seed={7} /><Fire x={150} y={700} s={1.2} seed={3} />
        <Smoke x={300} y={300} s={1.4} /><Smoke x={520} y={260} s={1.1} />
        <Glow x={300} y={600} r={700} c="#ff8a3c" o={0.35} id="fire" flicker />
        {[0, 1, 2].map((i) => <C key={i} c={RS} pose={6} x={1000 + i * 260} y={FY + i * 10} flip e="angry" />)}
      </Svg>
    </CamK>
  ), amb: FIRE, sfx: [[0, "boom", 0.3]] },

  // 3-4  By late afternoon, the city's elected government has been forced out.  The mayor's chamber: two elected
  // officials at the bench; Red Shirts stride in; on "forced" the officials walk out (left), worried.
  { a: ln(3), el: (t, dur) => {
    const fo = t(wd(4, "forced"));
    const w: [number, number] = [fo, dur];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(fo, 1.06, 900, 580, 10)]}>
        <Svg bg={<P n="53_nc" {...IN} grade="warm" />}>
          <Pop x={960} y={300} s={0.9}><Clock h0={3.6} h1={4.3} f0={0} f1={dur} r={70} /></Pop>
          <Swap t={fo} a={<>
            <C c={LEG(0)} pose={1} x={760} y={FY} e={[[0, "neutral"], [8, "worried"]]} />
            <C c={BV} pose={1} x={1020} y={FY} e={[[0, "neutral"], [12, "worried"]]} />
          </>} b={<>
            <Walker c={LEG(0)} x={760} w={w} dir={-1} e="worried" fx="sweat" />
            <Walker c={BV} x={1020} w={[w[0] + 6, w[1]]} dir={-1} e="worried" fx="sweat" />
          </>} />
          <C c={RS} pose={3} x={1400} y={FY} e="angry" talk={[0, fo]} gesture={6} fx={[[fo, "shout vein"]]} />
          <C c={RS} pose={1} x={1640} y={FY + 6} e="angry" />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 5-6  And the man who led the mob?  He's the new mayor.  Waddell walks in to the bench; on "mayor" he turns
  // pleased (push in to his face); name card on "new".  Quill peeks, side-eye.
  { a: ln(5), el: (t, dur) => {
    const ma = t(wd(6, "mayor")), nw = t(wd(6, "new"));
    const w: [number, number] = [0, Math.max(10, ma - 6)];
    const xe = wEnd(1600, w, -1);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ma, 2.3, xe, FY - PH * 0.78, 6)]}>
        <Svg bg={<P n="53_nc" {...IN} grade="warm" />}>
          <Walker c={WAD} x={1600} w={w} dir={-1} end={1} e={[[0, "solemn"], [ma, "pleased"]]} fx={[[ma, "grin squint"]]} />
        </Svg>
      </CamK>
      <Name name="Alfred Moore Waddell" at={nw} until={ma} />
      <Peek at={ma + 4} />
    </>);
  }, amb: ROOM },

  // 7-8  It's often called the only successful coup in American history.  Quill in the dimmed studio, solemn
  // (pardon_plea), the fire still glowing in a framed picture behind him.
  { a: ln(7), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(4, 1.12, 900, 560, dur - 4, "inOut")]}>
      <Svg bg={<Studio dark={0.35} flag={false} />}>
        <g transform="translate(1360 380)">
          <rect x={-250} y={-150} width={500} height={300} rx={8} fill="#d8b46a" stroke={INK} strokeWidth={6} />
          <svg x={-232} y={-132} width={464} height={264} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><P n="fire_nc" /></svg>
          <rect x={-232} y={-132} width={464} height={264} fill="#5a3a22" opacity={0.18} />
        </g>
        <Q pose="pardon_plea" x={640} y={QY} />
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 9-10  And it's not the only overthrow on this list.  Every state has one.  Studio: Quill presents; on "every"
  // the 50 state tiles pop onto the wall, row by row.
  { a: ln(9), el: (t, dur) => {
    const ev = t(wd(10, "every"));
    return (
      <CamK dur={dur} keys={[K(0, 1.06, 960, 540), K(ev, 1.0, 960, 540, 10)]}>
        <Svg bg={<USMap red={US_ORDER.map((s, i) => [s, ev + Math.round(i * 0.9)] as [string, number])} />}>
          <Q pose="speaking_facing_right" x={300} y={1100} h={360}><Pointer a={-30} len={150} /></Q>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(10, "every", 9, 2), "pop", 0.12]] },

  // 11-13  50 states, 50 dark political moments, starting with the ridiculous and ending somewhere much worse.
  // The tiles go dark one by one; Quill deadpan on "ridiculous", then the studio dims on "worse" (pardon_plea).
  { a: ln(11), el: (t, dur) => {
    const da = t(wd(11, "dark")), ri = t(wd(12, "ridiculous")), wo = t(wd(13, "worse"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(wo, 1.18, 760, 560, 10)]}>
        <Svg bg={<Studio flag={false} />}>
          {STATES.map((s, i) => <g key={s} transform={`translate(${760 + (i % 10) * 108} ${130 + Math.floor(i / 10) * 108})`}><Swap t={da + i} a={<Tile t={s} c={i % 3 ? "#3c5a8a" : "#c8372d"} />} b={<Tile t={s} c="#2a2730" />} /></g>)}
          <Steps s={[[0, <Q key="a" pose="speaking_facing_right" x={380} y={QY} />], [ri + 4, <Q key="b" pose="deadpan_wings_folded" x={380} y={QY} />], [wo + 4, <Q key="c" pose="pardon_plea" x={380} y={QY} />]]} />
          <DimAt at={wo} to={0.4} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 14  I'm Quill and we're keeping score.  Quill's hoo on "Quill", then he holds up his slate (0) on "score".
  { a: ln(14), el: (t, dur) => {
    const qu = t(wd(14, "quill")), sc = t(wd(14, "score"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(sc, 1.12, 960, 600, 8)]}>
        <Svg bg={<Studio />}>
          <Steps s={[[0, <Q key="a" pose="speaking_facing_right" x={900} y={QY} h={440} />], [qu + 2, <Q key="b" pose="closing_hoo" x={900} y={QY} h={440} talk={false} />],
            [sc, <Counter key="c" x={900} y={QY} h={440} from={0} to={0} at={0} />]]} />
          <Burst x={900} y={560} at={sc} r={150} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(14, "score", 14), "ding", 0.1]] },

  // 15-17  Every time a governor gets impeached, removed, convicted or shot, this counter goes up.  Quill with the
  // slate; an icon pops beside it on each word (gavel, empty chair, bars, burst), the 0 bounces on "up".
  { a: ln(15), el: (t, dur) => {
    const im = t(wd(15, "impeached")), re = t(wd(16, "removed")), co = t(wd(16, "convicted")), sh = t(wd(16, "shot")), up = t(wd(17, "up"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<Studio />}>
          <Counter x={1240} y={QY} h={440} from={0} to={0} at={up} />
          <Pop at={im} x={340} y={330} s={1.1} rot={-20}><Gavel /></Pop>
          <Pop at={re} x={620} y={460} s={0.9}><g transform="rotate(-18)"><Chair /></g></Pop>
          <Pop at={co} x={380} y={690} s={1}><g transform="translate(-110 -120)"><Bars x0={0} x1={220} y0={0} y1={240} at={-999} /></g></Pop>
          <Pop at={sh} x={690} y={760}><circle r={60} fill="#c8372d" stroke={INK} strokeWidth={5} /><circle r={30} fill="#f6f0e3" stroke={INK} strokeWidth={4} /><circle r={10} fill="#c8372d" /></Pop>
          <Burst x={690} y={760} at={sh} r={90} c="#ff5a3c" />
          <Burst x={1160} y={560} at={up} r={130} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(15, "impeached", 15), "whack", 0.14], [sx(16, "shot", 15), "pistol", 0.12], [sx(17, "up", 15), "ding", 0.1]] },

  /* ------------------------------------------------------------------------------------------- COLORADO */
  // 18  Colorado, March 16th, 1905.  STATE TITLE.
  { a: ln(18), el: (t, dur) => <StateTitle st="co" pin="denver" pinT={t(wd(18, "march")) - 2} date="MARCH 16, 1905" dateT={t(wd(18, "march"))} dur={dur} q="point" />, amb: WIND },

  // 18-19  Colorado, March 16th, 1905.  Colorado has three governors in one day.  The painted statehouse chamber;
  // on "three" the three governors pop in a row (Adams, Peabody, McDonald); Quill deadpan on "day".
  { a: ln(19), el: (t, dur) => {
    const th = t(wd(19, "three")), go = t(wd(19, "governors")), da = t(wd(19, "day"));
    return (
      <CamK dur={dur} keys={[K(0, 1.15, 960, 420), K(th - 12, 1.0, 960, 540, 12, "inOut")]}>
        <Svg bg={<P n="chamber_co" z={1.12} />}>
          <Glow x={960} y={300} r={620} c="#ffe3a0" o={0.3} id="co" />
          <C c={ADA} x={620} y={FY} at={th} e={[[0, "pleased"]]} />
          <C c={PEA} x={960} y={FY} at={go} e="neutral" />
          <C c={MCD} x={1300} y={FY} at={go + 8} e={[[0, "neutral"], [da + 4, "surprised"]]} fx={[[da + 4, "wide"]]} />
          <Swap t={da + 4} a={<Q pose="speaking_facing_right" x={340} y={QY} />} b={<Q pose="deadpan_wings_folded" x={340} y={QY} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(19, "three", 18), "pop", 0.1], [sx(19, "governors", 18), "pop", 0.1], [sx(19, "governors", 18, 8), "pop", 0.1]] },

  // 20  Democrat Alva Adams wins the 1904 election.  Adams points, the ballot box fills; on "wins" he beams.
  { a: ln(20), el: (t, dur) => {
    const al = t(wd(20, "alva")), wi = t(wd(20, "wins"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(wi, 1.35, 1180, 520, 8)]}>
        <Svg bg={<P n="chamber_co" z={1.12} />}>
          <Pop x={720} y={870} s={1.6}><BallotBox /></Pop>
          {[0, 1, 2].map((i) => <Pop key={i} at={4 + i * 6} x={700 + i * 20} y={740} drop s={0.8}><Ballot /></Pop>)}
          <C c={ADA} pose={3} x={1200} y={FY} flip e={[[0, "neutral"], [wi, "pleased"]]} gesture={8} fx={[[wi, "grin blush"]]} />
          <Burst x={1200} y={430} at={wi} r={140} />
        </Svg>
      </CamK>
      <Name name="Alva Adams" at={al} side="left" until={wi} />
    </>);
  }, amb: ROOM, sfx: [[sx(20, "wins", 20), "cheer", 0.08]] },

  // 21-22  Investigators find fraud on both sides, so the legislature makes a deal.  Adams (left) and Peabody
  // (right) face each other; ballots pop between them and get red X's on "fraud"; both worried; gavel on "deal".
  { a: ln(21), el: (t, dur) => {
    const fr = t(wd(21, "fraud")), bo = t(wd(21, "both")), de = t(wd(22, "deal"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(de, 1.15, 960, 520, 8)]}>
        <Svg bg={<P n="chamber_co" z={1.12} />}>
          <C c={ADA} x={520} y={FY} pose={3} e={[[0, "neutral"], [fr + 4, "surprised"], [de + 4, "worried"]]} fx={[[fr + 4, "shock"], [de + 4, "frown sweat"]]} />
          <C c={PEA} x={1400} y={FY} pose={3} flip e={[[0, "neutral"], [bo + 4, "surprised"], [de + 4, "worried"]]} fx={[[bo + 4, "shock"], [de + 4, "frown sweat"]]} />
          {[[860, 380], [1060, 380]].map(([x, y], i) => (
            <Pop key={i} at={fr - 4 + i * 6} x={x} y={y} s={1.2}><Ballot />
              <Swap t={fr + 6 + i * 6} a={null} b={<path d="M-40 -50 L40 50 M40 -50 L-40 50" stroke="#d8262b" strokeWidth={12} strokeLinecap="round" />} />
            </Pop>
          ))}
          <Pop at={de - 8} x={960} y={720} s={1.1}><GavelHit x={0} y={0} at={8} /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(22, "deal", 21), "whack", 0.16]] },

  // 23  Adams is out.  Adams turns and walks off left, solemn.
  { a: ln(23), el: (t, dur) => {
    const ou = t(wd(23, "out"));
    return (
      <CamK dur={dur} keys={[K(0, 1.2, 760, 520), K(ou, 1.05, 700, 540, 20)]}>
        <Svg bg={<P n="chamber_co" z={1.12} />}>
          <Walker c={ADA} x={820} w={[ou - 4, dur]} dir={-1} e="solemn" fx={[[ou - 4, "sulk gloom frown"]]} />
          <Q pose="deadpan_wings_folded" x={1180} y={QY} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 24-25  Republican James Peabody is back in, if he resigns within 24 hours.  Peabody strides in from the right,
  // pleased; the clock pops on "resigns" and its hands sweep a full day by "hours".
  { a: ln(24), el: (t, dur) => {
    const ja = t(wd(24, "james")), re = t(wd(25, "resigns")), ho = t(wd(25, "hours"));
    const w: [number, number] = [0, Math.max(12, ja + 4)];
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(re, 1.2, 1100, 460, 10)]}>
        <Svg bg={<P n="chamber_co" z={1.12} />}>
          <Walker c={PEA} x={1500} w={w} dir={-1} end={1} e={[[0, "pleased"], [re + 4, "worried"]]} fx={[[re + 4, "shock sweat"]]} />
          <Pop at={re} x={1500} y={330} s={1.2}><Clock h0={0} h1={24} f0={re + 4} f1={ho + 10} /></Pop>
        </Svg>
      </CamK>
      <Name name="James Peabody" at={ja} until={re} />
    </>);
  }, amb: ROOM, sfx: [[sx(25, "resigns", 24), "click", 0.1]] },

  // 26  He resigns immediately.  Peabody's hands fly up (reaction pose), surprised, then he hurries off right.
  { a: ln(26), el: (t, dur) => {
    const im = t(wd(26, "immediately"));
    return (
      <CamK dur={dur} keys={[K(0, 1.3, 1100, 480), K(im, 1.05, 1100, 540, 10)]}>
        <Svg bg={<P n="chamber_co" z={1.12} />}>
          <Swap t={im + 6} a={<C c={PEA} pose={5} x={1100} y={FY} e="surprised" fx="gasp sweat tremble" />} b={<Walker c={PEA} x={1100} w={[im + 6, dur + 60]} dir={1} e="surprised" fx="gasp sweat" />} />
          <Speed x={1000} y={560} at={im + 6} dir={-1} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(26, "immediately", 26, 6), "whoosh", 0.1]] },

  // 27-28  Lieutenant Governor Jesse McDonald becomes governor number three before the day is over.  McDonald in
  // the warm sunset light, pleased on "three"; the clock shows evening; Quill deadpan.
  { a: ln(27), el: (t, dur) => {
    const je = t(wd(27, "jesse")), th = t(wd(28, "three")), ov = t(wd(28, "over"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(th, 1.2, 1050, 520, 8)]}>
        <Svg bg={<P n="chamber_co" z={1.12} grade="dusk" />}>
          <Glow x={1500} y={300} r={700} c="#ffb35a" o={0.4} id="sun" />
          <C c={MCD} pose={3} x={1240} y={FY} flip e={[[0, "neutral"], [th, "pleased"]]} gesture={8} fx={[[th, "grin"]]} />
          <Pop at={ov - 6} x={1600} y={330} s={0.9}><Clock h0={11.5} h1={11.9} f0={ov - 6} f1={dur} /></Pop>
          <Q pose="deadpan_wings_folded" x={560} y={QY} at={th} />
        </Svg>
      </CamK>
      <Name name="Jesse McDonald" at={je} until={th} />
    </>);
  }, amb: ROOM },

  // 29  Counter, two.  Quill in the chamber holds up the slate; 0 -> 2.
  { a: ln(29), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="chamber_co" z={1.12} />}>
        <C c={MCD} x={600} y={FY} e="pleased" />
        <Counter x={1200} y={QY} h={440} from={0} to={2} at={t(wd(29, "two"))} />
      </Svg>
    </CamK>
  ), amb: ROOM, sfx: [[sx(29, "two", 29), "ding", 0.12]] },

  /* ------------------------------------------------------------------------------------------- NORTH DAKOTA */
  // 30-31  North Dakota. North Dakota, 1934.  The governor's office; Langer at the window, the camera settles in.
  { a: ln(30), el: (t, dur) => <StateTitle st="nd" pin="bismarck" pinT={t(wd(31, "1934")) - 6} date="1934" dateT={t(wd(31, "1934"))} dur={dur} q="side" />, amb: WIND },

  // 32-34  Governor William Langer is convicted over a scheme squeezing state workers for his party newspaper and
  // removed.  Langer holds his paper; the judge's gavel on "convicted" (Langer shocked); state workers with
  // empty pockets on "workers"; angry on "removed".
  { a: ln(32), el: (t, dur) => {
    const wi = t(wd(32, "william")), cv = t(wd(32, "convicted")), wk = t(wd(33, "workers")), ne = t(wd(34, "newspaper")), rm = t(wd(34, "removed"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(cv, 2.2, 1250, FY - PH * 0.78, 5), K(wk, 1.0, 960, 540, 12), K(rm, 2.0, 1250, FY - PH * 0.74, 5)]}>
        <Svg bg={<P n="02_nd" {...IN} />}>
          <C c={LAN} pose={4} x={1250} y={FY} e={[[0, "neutral"], [cv, "surprised"], [wk, "pleased"], [rm, "angry"]]} fx={[[cv, "shock sweat"], [wk, "grin squint"], [rm, "shout vein"]]} talk={[rm, dur]} />
          <Pop at={cv - 8} x={1600} y={820}><GavelHit x={0} y={0} at={8} /></Pop>
          {[0, 1, 2].map((i) => <C key={i} c={LEG(i + 1)} x={340 + i * 190} y={FY} h={PH * 0.9} at={wk - 4} e={[[0, "worried"]]} fx="sweat" />)}
          {[0, 1, 2].map((i) => (
            <Move key={i} f0={wk + 20 + i * 3} f1={ne + 8 + i * 3} dx={1480 - (430 + i * 190)} dy={70 - i * 90}>
              <Pop at={wk + 6 + i * 4} x={430 + i * 190} y={790}><MoneyBag s={0.9} /></Pop>
            </Move>
          ))}
          
        </Svg>
      </CamK>
      <Name name="William Langer" at={wi} until={cv} />
      <Peek at={cv + 3} until={wk} />
    </>);
  }, amb: ROOM, sfx: [[sx(32, "convicted", 32), "whack", 0.16]] },

  // 35-36  So he barricades himself in his office and declares martial law.  Langer behind a heap of furniture,
  // shouting (talks, points); guardsmen pop in on "martial".
  { a: ln(35), el: (t, dur) => {
    const ba = t(wd(35, "barricades")), de = t(wd(36, "declares")), mt = t(wd(36, "martial"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(de, 1.2, 1060, 480, 8)]} shake={[[ba + 4, 8, 5]]}>
        <Svg bg={<P n="02_nd" {...IN} />}>
          <C c={LAN} pose={3} x={1100} y={FY - 40} e={[[0, "angry"]]} talk={[de, dur]} gesture={10} fx={[[0, "vein"], [de, "shout vein"]]} />
          <Bubble x={1180} y={180} w={520} h={170} text="MARTIAL LAW!" tx={1110} ty={340} at={mt} spiky red size={64} />
          <Pop at={ba} x={1060} y={FY + 30} drop s={1.05}><Barricade /></Pop>
          {[0, 1].map((i) => <Walker key={i} c={NG} x={-130 - i * 150} w={[mt - 30, dur]} dir={1} e="solemn" />)}
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(35, "barricades", 35, 8), "crash", 0.16]] },

  // 37  Four governors in seven months.  Four portraits pop on the wall; the calendar flips to 7 MONTHS; Quill deadpan.
  { a: ln(37), el: (t, dur) => {
    const fo = t(wd(37, "four")), se = t(wd(37, "seven"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="02_nd" {...IN} />}>
          {[0, 1, 2, 3].map((i) => <Pop key={i} at={fo + i * 5} x={520 + i * 220} y={330}><Frame c={["#3b3a44", "#4a3b2f", "#2f4a3a", "#55565e"][i]} /></Pop>)}
          <Pop at={se} x={1500} y={330}><Cal big="7" small="MONTHS" /></Pop>
          <Q pose="speaking_facing_right" x={300} y={QY} h={380}><Pointer a={-48} len={160} /></Q>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(37, "four", 37), "pop", 0.1]] },

  // 38-39  Later, his conviction was overturned and he was elected governor again.  Langer pleased, the bars flip
  // away; a ballot pops; Quill side-eye.
  { a: ln(38), el: (t, dur) => {
    const ov = t(wd(38, "overturned")), el = t(wd(39, "elected"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(el, 1.3, 1100, 470, 8)]}>
        <Svg bg={<P n="02_nd" {...IN} />}>
          <C c={LAN} pose={3} x={1100} y={FY} flip e={[[0, "solemn"], [ov, "surprised"], [el, "pleased"]]} gesture={8} talk={[el + 6, dur]} fx={[[ov, "wide"], [el, "grin"]]} />
          <Pop at={el} x={760} y={420} s={1.3} rot={-8}><Ballot /></Pop>
          <Burst x={1100} y={420} at={el} r={150} />
          <Q pose="nervous_side_glance" x={1520} y={QY} at={0} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(39, "elected", 38), "cheer", 0.08]] },

  // 40  Counter, three.
  { a: ln(40), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="02_nd" {...IN} />}>
        <C c={LAN} x={620} y={FY} e="pleased" />
        <Counter x={1240} y={QY} h={440} from={2} to={3} at={t(wd(40, "three"))} />
      </Svg>
    </CamK>
  ), amb: ROOM, sfx: [[sx(40, "three", 40), "ding", 0.12]] },

  /* ------------------------------------------------------------------------------------------- MAINE */
  // 41  Maine, Maine, 1880.  STATE TITLE.
  { a: ln(41), el: (t, dur) => <StateTitle st="me" pin="augusta" pinT={t(wd(41, "maine", 1))} date="1880" dateT={t(wd(41, "1880"))} dur={dur} q="peek" />, amb: WIND },

  // 41-44  Maine, Maine, 1880.  The outgoing governor's council throws out enough Republican votes to flip the
  // legislature.  Cold-spring State House; three councillors at the ballot box toss ballots over their shoulders.
  { a: ln(42), el: (t, dur) => {
    const co = t(wd(42, "council")), th = t(wd(43, "throws")), fl = t(wd(44, "flip"));
    return (
      <CamK dur={dur} keys={[K(0, 1.15, 960, 380), K(co - 6, 1.0, 960, 540, 14, "inOut"), K(fl, 1.12, 960, 560, 10)]}>
        <Svg bg={<P n="03_me" {...OUT} grade="cold" />}>
          {[0, 1, 2].map((i) => <C key={i} c={LEG(i)} pose={i === 1 ? 3 : 1} x={620 + i * 340} y={FY} at={co + i * 3} e={[[0, "neutral"], [th, "pleased"]]} fx={[[th, i === 1 ? "grin squint" : "tongue"]]} />)}
          {/* box drawn after the councillors so it hides the legs of the one standing behind it */}
          <Pop at={co} x={960} y={950} s={1.2}><BallotBox /></Pop>
          {Array.from({ length: 8 }, (_, i) => <BallotFly key={i} at={th + i * 4} x={960} y={860} dx={(i % 2 ? 1 : -1) * (300 + i * 40)} />)}
          <Swap t={fl} a={null} b={<Pop at={fl} x={1640} y={300}><Cal big="FLIP" small="HOUSE" red /></Pop>} />
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(43, "throws", 41), "paper", 0.12]] },

  // 45  Armed men gather at the state house.  Angry townsmen walk in from both sides and gather on the steps.
  { a: ln(45), el: (t, dur) => {
    const ga = t(wd(45, "gather"));
    const w: [number, number] = [0, ga + 16];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ga, 1.1, 960, 580, 10)]}>
        <Svg bg={<P n="03_me" {...OUT} grade="cold" />}>
          {[[MIN, -1], [SET, -1], [FAR, -1]].map(([c, _], i) => <Walker key={`l${i}`} c={c as string} x={380 - i * 150} y={FY - (i % 2) * 18} w={w} dir={1} e="angry" />)}
          {[BV, ED].map((c, i) => <Walker key={`r${i}`} c={c} x={1540 + i * 150} y={FY - ((i + 1) % 2) * 18} w={w} dir={-1} e="angry" fx={i === 0 ? [[ga + 6, "vein"]] : undefined} />)}
          <Vein x={700} y={430} at={ga + 6} />
        </Svg>
      </CamK>
    );
  }, amb: CROWD },

  // 46-48  Civil War hero Joshua Chamberlain keeps the peace for 12 days until the state's top court sorts it out.
  // Chamberlain between the two groups, talking, arms out; the calendar counts to 12; the judge's gavel on "sorts".
  { a: ln(46), el: (t, dur) => {
    const jo = t(wd(46, "joshua")), pe = t(wd(47, "peace")), tw = t(wd(47, "12")), so = t(wd(48, "sorts"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.35, 1020, 470), K(pe, 1.0, 960, 540, 1), K(so, 1.1, 1000, 540, 8)]}>
        <Svg bg={<P n="03_me" {...OUT} grade="cold" />}>
          <C c={MIN} x={320} y={FY - 18} at={pe} e={[[0, "angry"], [pe + 6, "neutral"]]} />
          <C c={SET} x={520} y={FY} at={pe} e={[[0, "angry"], [pe + 10, "neutral"]]} />
          <C c={CHA} pose={5} x={1180} y={FY} e={[[0, "solemn"], [pe, "neutral"]]} talk={[jo, so]} fx={[[pe, "sweat"]]} />
          <C c={FAR} x={1560} y={FY - 18} flip at={pe} e={[[0, "angry"], [pe + 8, "neutral"]]} />
          <Pop at={tw - 6} x={1180} y={210} s={0.85}><CalCount at={tw - 6} to={12} f1={tw + 8} /></Pop>
          <Pop at={so - 8} x={1640} y={720} s={0.9}><GavelHit x={0} y={0} at={8} /></Pop>
        </Svg>
      </CamK>
      <Name name="Joshua Chamberlain" at={jo} until={pe} side="left" />
    </>);
  }, amb: WIND, sfx: [[sx(48, "sorts", 46), "whack", 0.16]] },

  /* ------------------------------------------------------------------------------------------- RHODE ISLAND */
  // 49  Rhode Island, Rhode Island, 1842.  STATE TITLE.
  { a: ln(49), el: (t, dur) => <StateTitle st="ri" pin="providence" pinT={t(wd(49, "rhode", 1))} date="1842" dateT={t(wd(49, "1842"))} dur={dur} q="point" />, amb: WIND },

  // 49-50  Rhode Island, Rhode Island, 1842.  You still need land to vote.  The meeting hall; a landless farmer
  // brings his ballot, the official holds up a land deed and shakes his head; the farmer turns worried.
  { a: ln(50), el: (t, dur) => {
    const la = t(wd(50, "land")), vo = t(wd(50, "vote"));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 960, 450), K(la - 10, 1.0, 960, 540, 14, "inOut"), K(vo, 1.2, 900, 520, 8)]}>
        <Svg bg={<P n="04_ri" {...IN} grade="warm" />}>
          <Glow x={960} y={360} r={560} c="#ffd27a" o={0.35} id="ri" flicker />
          <Pop x={960} y={930}><BallotBox /></Pop>
          <C c={FAR} pose={4} x={640} y={FY} e={[[0, "pleased"], [vo + 4, "worried"]]} fx={[[vo + 4, "cry"]]} />
          <C c={LEG(2)} pose={1} x={1300} y={FY} flip e={[[0, "neutral"], [la, "angry"]]} />
          <Pop at={la} x={1080} y={420} s={1.1}><Doc /></Pop>
          <Pop at={vo + 4} x={640} y={330}><path d="M-40 -40 L40 40 M40 -40 L-40 40" stroke="#d8262b" strokeWidth={14} strokeLinecap="round" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 51-52  So reformers hold their own election and pick Thomas Dorr as governor.  Reformers cheer; Dorr steps up,
  // pleased; name card on "Thomas".
  { a: ln(51), el: (t, dur) => {
    const ow = t(wd(51, "own")), th = t(wd(52, "thomas")), go = t(wd(52, "governor"));
    return (<>
      <Steps s={[[0, (
        <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ow, 1.1, 900, 560, 10)]}>
          <Svg bg={<P n="04_ri" {...IN} grade="warm" />}>
            <Glow x={960} y={360} r={560} c="#ffd27a" o={0.35} id="ri2" flicker />
            {[[FAR, 420], [MIN, 640], [SET, 1360]].map(([c, x], i) => <C key={i} c={c as string} pose={i === 1 ? 5 : 1} x={x as number} flip={i === 2} y={FY - (i % 2) * 14} e={[[0, "neutral"], [ow + i * 3, "pleased"]]} />)}
            <Pop at={ow} x={980} y={930}><BallotBox /></Pop>
            {[0, 1, 2].map((i) => <Pop key={i} at={ow + 6 + i * 5} x={960 + i * 16} y={820} drop s={0.6}><Ballot /></Pop>)}
          </Svg>
        </CamK>
      )], [th, (
        <CamK dur={dur} keys={[K(th, 1.25, 1180, 520), K(go, 1.35, 1200, 500, 10)]}>
          <Svg bg={<P n="04_ri" {...IN} grade="warm" />}>
            <Glow x={1200} y={400} r={520} c="#ffd27a" o={0.4} id="ri3" flicker />
            <C c={DOR} pose={1} x={1320} y={FY} e={[[0, "neutral"], [go, "pleased"]]} fx={[[go, "grin blush"]]} />
            <Burst x={1320} y={440} at={go} r={150} />
          </Svg>
        </CamK>
      )]]} />
      <Name name="Thomas Dorr" at={th} side="left" />
    </>);
  }, amb: CROWD, sfx: [[sx(51, "own", 51), "cheer", 0.08]] },

  // 53  Two governors.  Dorr (left) and the charter governor (right) face off, angry; Quill deadpan between them.
  { a: ln(53), el: (t, dur) => {
    const tw = t(wd(53, "two"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="04_ri" {...IN} grade="warm" />}>
          <C c={DOR} pose={3} x={520} y={FY} e={[[0, "angry"]]} fx="shout vein" talk={[0, 40]} />
          <C c={LEG(1)} pose={3} x={1400} y={FY} flip e={[[0, "angry"]]} fx="shout vein" talk={[6, 46]} />
          <Q pose="deadpan_wings_folded" x={960} y={QY} h={360} />
          <Burst x={960} y={460} at={tw} r={110} c="#ff5a3c" />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 54-55  Dorr loses, is convicted of treason against Rhode Island, and gets life.  Dorr worried -> shocked on
  // "convicted" (gavel); the bars slam down on "life".
  { a: ln(54), el: (t, dur) => {
    const lo = t(wd(54, "loses")), cv = t(wd(54, "convicted")), li = t(wd(55, "life"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(cv, 1.2, 900, 520, 8), K(li, 1.3, 900, 500, 6)]} shake={[[li + 5, 8, 6]]}>
        <Svg bg={<P n="04_ri" {...IN} grade="dim" />}>
          <C c={DOR} pose={1} x={820} y={FY} e={[[0, "neutral"], [lo, "worried"], [cv, "surprised"], [li + 5, "solemn"]]} fx={[[lo, "sweat"], [cv, "shock sweat"], [li + 5, "cry"]]} />
          <C c={JDG} pose={3} x={1500} y={FY} flip e="angry" />
          <Pop at={cv - 8} x={1180} y={800} s={0.9}><GavelHit x={0} y={0} at={8} /></Pop>
          <Bars x0={560} x1={1080} y0={160} y1={1080} at={li} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(54, "convicted", 54), "whack", 0.16], [sx(55, "life", 54, 5), "clang", 0.2]] },

  // 56  He's out in about a year.  The bars lift; Dorr walks out, pleased; the calendar says 1 YEAR.
  { a: ln(56), el: (t, dur) => {
    const ou = t(wd(56, "out")), ye = t(wd(56, "year"));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 900, 520)]}>
        <Svg bg={<P n="04_ri" {...IN} />}>
          <Walker c={DOR} x={820} w={[ou, dur + 30]} dir={1} e="pleased" fx="grin" />
          <Q pose="deadpan_wings_folded" x={1450} y={QY} />
          <Move f0={0} f1={ou} dy={-1100}><Bars x0={560} x1={1080} y0={160} y1={1080} at={-99} /></Move>
          <Pop at={ye} x={1500} y={330}><Cal big="1" small="YEAR" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 57  Counter, four.
  { a: ln(57), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="04_ri" {...IN} />}>
        <C c={DOR} x={620} y={FY} e="pleased" />
        <Counter x={1240} y={QY} h={440} from={3} to={4} at={t(wd(57, "four"))} />
      </Svg>
    </CamK>
  ), amb: ROOM, sfx: [[sx(57, "four", 57), "ding", 0.12]] },

  /* ------------------------------------------------------------------------------------------- NEW HAMPSHIRE */
  // 58  New Hampshire, New Hampshire, 1974.  STATE TITLE.
  { a: ln(58), el: (t, dur) => <StateTitle st="nh" pin="concord" pinT={t(wd(58, "new", 1))} date="1974" dateT={t(wd(58, "1974"))} dur={dur} q="side" />, amb: WIND },

  // 58-59  New Hampshire, 1974.  The closest Senate race in American history.  The recount room: Wyman (left) and
  // Durkin (right) holding their VOTE cards, the tally board between them.
  { a: ln(59), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.15, 960, 420), K(4, 1.0, 960, 540, 30, "inOut")]}>
      <Svg bg={<P n="05_nh" {...IN} />}>
        <Tally x={960} y={700} a="WYMAN" b="DURKIN" na="?" nb="?" />
        <C c={WYM} pose={4} x={480} y={FY} e={[[0, "neutral"], [t(wd(59, "closest")), "worried"]]} />
        <C c={DUR} pose={1} x={1460} y={FY} flip e={[[0, "neutral"], [t(wd(59, "closest")) + 4, "worried"]]} />
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 60  Wyman by 355.  Push in on Wyman, pleased; the board shows 355; name card right.
  { a: ln(60), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.4, 620, 500), K(2, 1.45, 600, 500, dur - 2, "inOut")]}>
      <Svg bg={<P n="05_nh" {...IN} />}>
        <Pop at={4} x={250} y={420}><Sign txt="+355" /></Pop>
        <C c={WYM} pose={4} x={480} y={FY} e={[[0, "pleased"]]} fx="grin" />
        <C c={DUR} pose={1} x={1460} y={FY} flip e="worried" />
      </Svg>
    </CamK>
    <Name name="Louis Wyman" at={0} side="right" />
  </>), amb: ROOM },

  // 61  Recount, Durkin by 10.  Push across to Durkin, pleased; board 10; name card left.
  { a: ln(61), el: (t, dur) => {
    const du = t(wd(61, "durkin"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(du - 6, 1.45, 1340, 500, 8)]}>
        <Svg bg={<P n="05_nh" {...IN} />}>
          <Swap t={du - 6} a={<Tally x={960} y={700} a="WYMAN" b="DURKIN" na="" nb="..." />} b={<Pop at={du + 2} x={1720} y={420}><Sign txt="+10" /></Pop>} />
          <C c={WYM} pose={4} x={480} y={FY} until={du} e={[[0, "pleased"], [du - 4, "surprised"]]} fx={[[du - 4, "shock"]]} />
          <C c={DUR} pose={1} x={1460} y={FY} flip e={[[0, "worried"], [du, "pleased"]]} fx={[[du, "grin"]]} />
        </Svg>
      </CamK>
      <Name name="John Durkin" at={du + 2} side="left" />
    </>);
  }, amb: ROOM, sfx: [[sx(61, "recount", 61), "paper", 0.1]] },

  // 62  Another count, Wyman by two.  Wide: Wyman pleased, Durkin angry; the board flips to +2 for Wyman.
  // 62  Another count, Wyman by two.  Studio: Quill (glasses + pointer) at the whiteboard; the red zig-zag of the
  // recounts draws on (Wyman +355, Durkin +10, Wyman +2); Quill sweats on "two".
  { a: ln(62), el: (t, dur) => {
    const tw = t(wd(62, "two"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(tw, 1.12, 1100, 520, 8)]}>
        <Svg bg={<Studio flag={false} />}>
          <Chart x={1180} y={430} w={900} h={560} pts={[[0, 0.92], [0.5, 0.12], [1, 0.5]]} labels={["WYMAN +355", "DURKIN +10", "WYMAN +2"]} title="WHO WON?" at={-30} frames={Math.max(10, tw)} />
          <Swap t={tw + 4} a={<Q pose="speaking_facing_right" x={360} y={QY} h={400}><Pointer a={-26} len={170} /></Q>} b={<Q pose="nervous_side_glance" x={360} y={QY} h={400} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(62, "another", 62), "scribble", 0.1]] },

  // 63-64  The Senate argues for six weeks, then declares the seat vacant.  The Senate committee room: senators argue
  // (talking, angry), the calendar flips 1..6 WEEKS; on "vacant" everyone gone, one empty chair in a spotlight.
  { a: ln(63), el: (t, dur) => {
    const ar = t(wd(63, "argues")), si = t(wd(63, "six")), va = t(wd(64, "vacant"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(va, 1.25, 960, 560, 8)]}>
        <Svg bg={<P n="62_mt" {...IN} />}>
          <Swap t={va} a={<>
            {[0, 1, 2, 3].map((i) => <C key={i} c={LEG(i)} pose={i % 2 ? 3 : 1} x={420 + i * 360} y={FY - (i % 2) * 10} flip={i % 2 === 1} e="angry" talk={[ar + i * 7, va]} gesture={6} fx={i % 2 ? "shout vein" : "shout"} />)}
            <Pop at={si - 4} x={960} y={250} s={0.85}><CalCount at={si - 4} to={6} f1={si + 10} small="WEEKS" /></Pop>
          </>} b={<>
            <rect width={1920} height={1080} fill="#0b0f14" opacity={0.45} />
            <Glow x={960} y={700} r={330} c="#fff6d8" o={0.7} id="spot" />
            <g transform="translate(960 900) scale(1.3)"><Chair /></g>
          </>} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(64, "vacant", 63), "sub_thump", 0.25]] },

  // 65-66  The fix for a two-vote election?  Another election.  Studio: Quill deadpan beside a ballot box; ballots
  // drop in again on "another".
  { a: ln(65), el: (t, dur) => {
    const an = t(wd(66, "another"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(an, 1.15, 960, 560, 8)]}>
        <Svg bg={<Studio flag={false} />}>
          <Pop x={1260} y={930} s={1.3}><BallotBox /></Pop>
          {[0, 1, 2, 3].map((i) => <Pop key={i} at={an + i * 5} x={1240 + i * 12} y={800} drop s={0.7}><Ballot /></Pop>)}
          <Swap t={an} a={<Q pose="speaking_facing_right" x={700} y={QY} />} b={<Q pose="deadpan_wings_folded" x={700} y={QY} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(66, "another", 65, 8), "paper", 0.1]] },

  /* ------------------------------------------------------------------------------------------- NEVADA */
  // 67  Nevada, Nevada, 1940.  STATE TITLE.
  { a: ln(67), el: (t, dur) => <StateTitle st="nv" pin="reno" pinT={t(wd(67, "nevada", 1))} date="1940" dateT={t(wd(67, "1940"))} dur={dur} q="point" />, amb: WIND },

  // 67-68  Nevada, 1940.  Senator Key Pittman has a heart attack the day before the election.  The hospital room;
  // Pittman clutches his chest (reaction pose) on "heart": worried -> surprised; a red heart pulse.
  { a: ln(68), el: (t, dur) => {
    const ke = t(wd(68, "key")), he = t(wd(68, "heart"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(he, 2.1, 760, FY - PH * 0.76, 5)]} shake={[[he + 2, 8, 5]]}>
        <Svg bg={<P n="06_nv" {...IN} />}>
          <Swap t={he} a={<C c={PIT} pose={1} x={760} y={FY} e="neutral" />} b={<C c={PIT} pose={5} x={760} y={FY} e="surprised" fx="shock gasp sweat tremble" />} />
          <Pop at={he + 2} x={860} y={600} s={0.9}><path d="M0 30 C-60 -10 -40 -60 0 -30 C40 -60 60 -10 0 30 Z" fill="#d8262b" stroke={INK} strokeWidth={5} /></Pop>
          <Q pose="startled_recoil" x={1500} y={QY} at={he + 4} talk={false} />
        </Svg>
      </CamK>
      <Name name="Key Pittman" at={ke} until={he} side="right" />
      <Peek at={he + 4} pose="startled_recoil" />
    </>);
  }, amb: ROOM, sfx: [[sx(68, "heart", 67), "sub_thump", 0.22]] },

  // 69-70  ...wins, and dies five days later.  Pittman in the hospital bed; WIN pops on "wins"; on "dies" his eyes
  // close, the room dims; Quill pardon_plea.
  { a: ln(69), el: (t, dur) => {
    const el = t(wd(69, "election")), wi = t(wd(70, "wins")), di = t(wd(70, "dies"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(di, 1.15, 900, 480, 10)]}>
        <Svg bg={<P n="06_nv" {...IN} />}>
          <Swap t={di} a={<C c={PIT} pose={1} x={BED.fx} y={BED.y} h={BED.h} rot={-90} e={[[0, "worried"], [wi, "pleased"]]} fx={[[0, "sweat"], [wi, "grin"]]} />}
            b={<C c={PIT} pose={1} x={BED.fx} y={BED.y} h={BED.h} rot={-90} e="solemn" blinkNow />} />
          <Blanket />
          <Pop at={el} x={1350} y={220} s={0.9} until={wi}><Cal big="NOV 4" small="1940" /></Pop>
          <Pop at={wi} x={1350} y={220} s={1}><g><rect x={-120} y={-60} width={240} height={120} rx={14} fill="#3a8a3a" stroke={INK} strokeWidth={5} /><text y={22} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={64} fill="#fff">WIN</text></g></Pop>
          <DimAt at={di} to={0.35} />
          <Swap t={di + 4} a={<Q pose="speaking_facing_right" x={480} y={QY} />} b={<Q pose="pardon_plea" x={480} y={QY} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(70, "dies", 69), "sub_thump", 0.2]] },

  // 71-73  Legend says he was already dead, kept on ice in a bathtub until the votes were counted.  Sepia "legend":
  // Pittman (eyes shut) in the bathtub, ice cubes drop in on "ice", ballots stack up beside on "counted".
  { a: ln(71), el: (t, dur) => {
    const ic = t(wd(72, "ice")), ba = t(wd(72, "bathtub")), co = t(wd(73, "counted"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ba, 1.3, 960, 560, 10)]}>
        <Svg bg={<Legend><P n="63_nv" {...IN} /></Legend>}>
          <Legend>
            <g clipPath="url(#tubclip)">
              <C c={PIT} pose={1} x={960} y={770} h={PH} e="solemn" fx="xeyes tongue" />
            </g>
            <defs><clipPath id="tubclip"><rect x={0} y={0} width={1920} height={470} /></clipPath></defs>
            {Array.from({ length: 7 }, (_, i) => <Pop key={i} at={ic + i * 3} x={660 + i * 95 + (i > 2 ? 130 : 0)} y={478 - (i % 2) * 12} drop s={1}><Ice r={i * 17} /></Pop>)}
            {[0, 1, 2, 3, 4].map((i) => <Pop key={i} at={co + i * 3} x={1560} y={900 - i * 24} drop s={0.6}><g transform="rotate(90)"><Ballot tick={false} /></g></Pop>)}
            <QMarks x={1250} y={330} at={t(wd(71, "legend"))} />
          </Legend>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(72, "ice", 71), "glass", 0.12]] },

  // 74-75  Historians say dying, not dead.  Great story, though.  A historian (the judge with his book) wags his
  // finger; Quill deadpan, then hoots on "great".
  { a: ln(74), el: (t, dur) => {
    const dy = t(wd(74, "dying")), gr = t(wd(75, "great"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(gr, 1.18, 760, 560, 8)]}>
        <Svg bg={<Studio />}>
          <C c={JDG} pose={4} x={1300} y={FY} flip={false} e={[[0, "neutral"], [dy, "solemn"]]} talk={[dy, gr]} fx={[[dy, "squint"]]} />
          <Bubble x={1300} y={190} w={560} h={150} text="DYING. NOT DEAD." tx={1290} ty={330} at={dy} until={gr} size={52} />
          <Steps s={[[0, <Q key="a" pose="deadpan_wings_folded" x={620} y={QY} />], [gr + 2, <Q key="b" pose="closing_hoo" x={620} y={QY} talk={false} />]]} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  /* ------------------------------------------------------------------------------------------- MASSACHUSETTS */
  // 76  Massachusetts, Massachusetts, 1812.  STATE TITLE (Boston).
  { a: ln(76), el: (t, dur) => <StateTitle st="ma" pin="boston" pinT={t(wd(76, "massachusetts", 1))} date="1812" dateT={t(wd(76, "1812"))} dur={dur} q="side" />, amb: WIND },

  // 76-77  Massachusetts, 1812.  Governor Elbridge Gerry signs a redistricting bill.  Gerry at his desk with the
  // district map; pen scratches on "signs".
  { a: ln(77), el: (t, dur) => {
    const el = t(wd(77, "elbridge")), si = t(wd(77, "signs"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 960, 420), K(el - 10, 1.0, 960, 540, 12), K(si, 1.3, 1220, 500, 8)]}>
        <Svg bg={<P n="07_ma" {...IN} grade="warm" />}>
          <Glow x={1250} y={500} r={420} c="#ffd27a" o={0.35} id="ma" flicker />
          <C c={GER} pose={4} x={1200} y={FY} e={[[0, "neutral"], [si, "pleased"]]} fx={[[si, "grin squint"]]} />
          <Pop at={si} x={1420} y={560} s={0.9}><Doc /></Pop>
        </Svg>
      </CamK>
      <Name name="Elbridge Gerry" at={el} until={si} />
    </>);
  }, amb: ROOM, sfx: [[sx(77, "signs", 76), "scribble", 0.12]] },

  // 78-79  ...that twists one state Senate district into the shape of a salamander.  Insert: the district map
  // twists; legs, head and eye pop on "salamander".
  { a: ln(78), el: (t, dur) => {
    const tw = t(wd(78, "twists")), sa = t(wd(79, "salamander"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(sa, 1.12, 960, 540, 8)]}>
        <Svg bg={<P n="07_ma" {...IN} grade="dim" />}>
          <g transform="translate(960 520)"><Salamander at={tw} legs={sa} /></g>
          <Q pose="nervous_side_glance" x={1620} y={QY} h={340} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(79, "salamander", 78), "boing", 0.1]] },

  // 80  A cartoon calls it the Gerrymander.  The real 1812 Boston Gazette cartoon (archive treatment).
  { a: ln(80), el: (t, dur) => <Arch src="gerrymander" dur={dur} mode="doc" focus={[50, 50]} zoom={[1, 1.1]} />, amb: ROOM, sfx: [[0, "paper", 0.1]] },

  // 81-82  Gerry later becomes vice president.  The word never left.  Gerry pleased; then the map-salamander
  // creeps back into frame and stays; Quill deadpan.
  { a: ln(81), el: (t, dur) => {
    const vi = t(wd(81, "vice")), ne = t(wd(82, "never"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(vi, 1.25, 700, 500, 8), K(ne, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="07_ma" {...IN} />}>
          <C c={GER} pose={3} x={700} y={FY} e={[[0, "neutral"], [vi, "pleased"]]} gesture={8} fx={[[vi, "grin blush"]]} />
          <Pop at={vi + 2} x={1150} y={830} s={0.8}><Chair c="#2f4a7a" /></Pop>
          <Pop at={ne} x={1350} y={300} s={0.45}><Salamander at={-99} legs={-99} /></Pop>
          <Q pose="deadpan_wings_folded" x={1650} y={QY} at={ne} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  /* ------------------------------------------------------------------------------------------- OKLAHOMA */
  // 83  Oklahoma, Oklahoma, 1923.  STATE TITLE.
  { a: ln(83), el: (t, dur) => <StateTitle st="ok" pin="okc" pinT={t(wd(83, "oklahoma", 1))} date="1923" dateT={t(wd(83, "1923"))} dur={dur} q="peek" />, amb: WIND },

  // 83-85  Oklahoma, 1923.  Governor Jack Walton declares martial law to fight the Ku Klux Klan.  The capitol;
  // Walton points and shouts (talking, angry); guardsmen march in on "martial"; a newspaper about the Klan pops.
  { a: ln(84), el: (t, dur) => {
    const ja = t(wd(84, "jack")), de = t(wd(84, "declares")), ma = t(wd(84, "martial")), kl = t(wd(85, "klan"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 960, 420), K(ja - 8, 1.0, 960, 540, 12), K(de, 1.25, 1200, 480, 8), K(ma + 10, 1.0, 960, 540, 14)]}>
        <Svg bg={<P n="08_ok" {...OUT} />}>
          <C c={WAL} pose={3} x={1240} y={FY} flip e={[[0, "neutral"], [de, "angry"]]} talk={[de, dur]} gesture={10} fx={[[de, "shout vein"]]} />
          {[0, 1].map((i) => <Walker key={i} c={NG} x={-130 - i * 150} w={[ma - 20, dur]} dir={1} e="solemn" />)}
          <Pop at={kl} x={560} y={330} s={1}><Paper title="KLAN" w={220} /></Pop>
        </Svg>
      </CamK>
      <Name name="Jack Walton" at={ja} until={de} />
    </>);
  }, amb: WIND, sfx: [[sx(84, "martial", 83), "drums", 0.08]] },

  // 86-87  ...then uses it to try to stop the legislature from meeting to impeach him.  Guardsmen block the
  // capitol door; legislators walk up and stop, worried; Walton smug.
  { a: ln(86), el: (t, dur) => {
    const st = t(wd(86, "stop")), im = t(wd(87, "impeach"));
    const w: [number, number] = [0, st + 10];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(im, 1.12, 1400, 520, 8)]}>
        <Svg bg={<P n="08_ok" {...OUT} />}>
          {[0, 1, 2].map((i) => <C key={i} c={NG} pose={1} x={820 + i * 150} y={FY - 30} h={PH * 0.95} e="solemn" />)}
          {[0, 1].map((i) => <Walker key={i} c={LEG(i)} x={400 - i * 160} w={w} dir={1} e={[[0, "neutral"], [st + 10, "worried"]]} fx={[[st + 10, "sweat"]]} />)}
          <C c={WAL} pose={1} x={1520} y={FY} flip e={[[0, "pleased"], [im + 4, "pleased"]]} fx={[[0, "grin"], [im + 4, "grin squint"]]} />
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 88  They meet anyway, removed, 41 to nothing.  Inside: the legislators vote; the tally board 41 - 0; Walton
  // shocked on "removed".
  // 88  They meet anyway, removed, 41 to nothing.  THE BATTLE SCREEN (reference: Jackson vs DEBT): the legislature
  // (bottom-left) vs Walton (top-right); "LEGISLATURE used IMPEACH!", Walton's HP drains to 0, he faints (X eyes).
  { a: ln(88), el: (t, dur) => {
    const re = t(wd(88, "removed")), fo = t(wd(88, "41"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]} shake={[[re + 2, 8, 7]]}>
        <Svg bg={<rect width={1920} height={1080} fill="#cfe9c4" />}>
          <Battle a="LEGISLATURE" b="JACK WALTON" hpA={[[0, 1]]} hpB={[[0, 1], [re + 2, 0.02]]} menuAt={0} menuUntil={re} menuName="MEET"
            text={[[0, "What will the\nLEGISLATURE do?"], [re, "LEGISLATURE used IMPEACH!\nIt's super effective!"], [fo, "41 to 0...\nJACK WALTON fainted!"]]}>
            {[0, 1, 2].map((i) => <C key={i} c={LEG(i)} pose={i === 1 ? 3 : 1} x={330 + i * 190} y={1010 + (i % 2) * 10} h={480} e="angry" fx={[[re, "shout"]]} />)}
            <Swap t={fo} a={<C c={WAL} pose={1} x={1420} y={610} h={420} flip e={[[0, "pleased"], [re, "surprised"]]} fx={[[0, "grin"], [re + 2, "shock sweat tremble"]]} />}
              b={<C c={WAL} pose={1} x={1420} y={610} h={420} flip rot={-70} e="solemn" fx="xeyes" />} />
            <Swap t={re} a={null} b={<Block3D text="IMPEACH!" x={1300} y={330} size={130} />} />
          </Battle>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(88, "removed", 88), "sub_thump", 0.25], [sx(88, "41", 88), "boing", 0.1]] },

  // 89  Counter, five.
  { a: ln(89), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="08_ok" {...OUT} />}>
        <C c={WAL} x={620} y={FY} e="solemn" />
        <Counter x={1240} y={QY} h={440} from={4} to={5} at={t(wd(89, "five"))} />
      </Svg>
    </CamK>
  ), amb: WIND, sfx: [[sx(89, "five", 89), "ding", 0.12]] },

  /* ------------------------------------------------------------------------------------------- ARIZONA */
  // 90  Arizona, Arizona, 1988.  STATE TITLE.
  { a: ln(90), el: (t, dur) => <StateTitle st="az" pin="phoenix" pinT={t(wd(90, "arizona", 1))} date="1988" dateT={t(wd(90, "1988"))} dur={dur} q="point" />, amb: WIND },

  // 90-92  Arizona, 1988.  Governor Evan Mecham is impeached and removed for obstructing justice and misusing state
  // money.  The desert capitol plaza; gavel on "impeached", Mecham shocked; papers on "justice", money bag on "money".
  { a: ln(91), el: (t, dur) => {
    const ev = t(wd(91, "evan")), im = t(wd(91, "impeached")), ju = t(wd(92, "justice")), mo = t(wd(92, "money"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 960, 420), K(ev - 8, 1.0, 960, 540, 12), K(im, 2.1, 1200, FY - PH * 0.77, 5), K(ju, 1.0, 960, 540, 12)]}>
        <Svg bg={<P n="09_az" {...OUT} grade="warm" />}>
          <C c={MEC} pose={1} x={1200} y={FY} e={[[0, "neutral"], [im, "surprised"], [ju, "worried"]]} fx={[[im, "shock gasp"], [ju, "frown sweat"]]} />
          <Pop at={im - 8} x={1560} y={800}><GavelHit x={0} y={0} at={8} /></Pop>
          <Pop at={ju} x={600} y={420} s={1.1}><Doc /></Pop>
          <Pop at={mo} x={800} y={780} s={1.2}><MoneyBag /></Pop>
        </Svg>
      </CamK>
      <Name name="Evan Mecham" at={ev} until={im} />
      <Peek at={im + 4} until={ju} />
    </>);
  }, amb: WIND, sfx: [[sx(91, "impeached", 90), "whack", 0.16]] },

  // 93  The first governor removed that way in nearly 60 years.  The calendar flies back 60 years; Quill presents.
  { a: ln(93), el: (t, dur) => {
    const si = t(wd(93, "60"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="09_az" {...OUT} grade="warm" />}>
          <C c={MEC} pose={1} x={1450} y={FY} e="solemn" />
          <Pop at={4} x={900} y={330}><CalCount at={4} to={60} f1={si + 4} small="YEARS" /></Pop>
          <Q pose="speaking_facing_right" x={420} y={QY} h={400}><Pointer a={-40} len={170} /></Q>
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 94-95  A recall election was already scheduled.  Impeachment got there first.  The ballot box walks... no: the
  // recall ballot box sits waiting; the gavel slams down in front of it first; Quill deadpan.
  { a: ln(94), el: (t, dur) => {
    const re = t(wd(94, "recall")), fi = t(wd(95, "first"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(fi, 1.2, 1000, 600, 6)]}>
        <Svg bg={<P n="09_az" {...OUT} grade="warm" />}>
          <Pop at={re} x={1300} y={930} s={1.2}><BallotBox /></Pop>
          <Pop at={re + 6} x={1300} y={330}><Cal big="MAY 17" small="RECALL" /></Pop>
          <Pop at={fi - 8} x={820} y={830} s={1.3}><GavelHit x={0} y={0} at={8} /></Pop>
          <Q pose="deadpan_wings_folded" x={480} y={QY} at={0} />
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(95, "first", 94), "whack", 0.16]] },

  // 96  Counter, six.
  { a: ln(96), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="09_az" {...OUT} grade="warm" />}>
        <C c={MEC} x={620} y={FY} e="worried" fx="sulk gloom frown" />
        <Counter x={1240} y={QY} h={440} from={5} to={6} at={t(wd(96, "six"))} />
      </Svg>
    </CamK>
  ), amb: WIND, sfx: [[sx(96, "six", 96), "ding", 0.12]] },

  /* ------------------------------------------------------------------------------------------- MONTANA */
  // 97-98  Montana, so far, nobody has died.  That changes soon, but first, money.  Studio: Quill pardon_plea on
  // "died", nervous side-glance on "soon", a money stack drops on "money".
  { a: ln(97), el: (t, dur) => {
    const di = t(wd(97, "died")), so = t(wd(98, "soon")), mo = t(wd(98, "money"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(so, 1.2, 760, 560, 8), K(mo, 1.0, 960, 540, 8)]}>
        <Svg bg={<Studio flag={false} />}>
          <StateShape st="mt" cx={1340} cy={380} w={640} h={340} />
          <Steps s={[[0, <Q key="a" pose="speaking_facing_right" x={700} y={QY} />], [di + 4, <Q key="b" pose="pardon_plea" x={700} y={QY} />], [so + 4, <Q key="c" pose="nervous_side_glance" x={700} y={QY} />]]} />
          <Pop at={mo} x={1300} y={980} drop s={1.6}><Money n={7} /></Pop>
          <Pop at={mo + 6} x={1480} y={980} drop s={1.2}><Money n={4} /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(98, "money", 97, 8), "thud", 0.14]] },

  // 99-101  Montana, 1899.  William A. Clark is one of the richest men in America, copper money.  The painted copper
  // mine; Clark holds his cash, pleased; money stacks drop on "richest"; copper glints on "copper".
  // 99  Montana, 1899.  STATE TITLE (Helena).
  { a: ln(99), el: (t, dur) => <StateTitle st="mt" pin="helena" pinT={t(wd(99, "montana")) + 6} date="1899" dateT={t(wd(99, "1899"))} dur={dur} q="side" />, amb: WIND },

  { a: ln(100), el: (t, dur) => {
    const wi = t(wd(100, "william")), ri = t(wd(100, "richest")), cu = t(wd(101, "copper"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 760, 420), K(wi - 8, 1.0, 960, 540, 14), K(ri, 1.3, 1200, 500, 8)]}>
        <Svg bg={<P n="mine_mt" z={1.08} />}>
          <Glow x={1300} y={240} r={600} c="#fff3c4" o={0.25} id="mt" />
          <C c={CLK} pose={4} x={1200} y={FY} e={[[0, "neutral"], [ri, "pleased"]]} fx={[[ri, "grin squint"]]} />
          {[0, 1, 2].map((i) => <Pop key={i} at={ri + i * 5} x={1560 + i * 110} y={FY} drop s={1}><Money n={4 + i * 2} /></Pop>)}
          {[0, 1, 2].map((i) => <Burst key={i} x={300 + i * 200} y={760 + (i % 2) * 40} at={cu + i * 4} r={40} c="#ffb35a" />)}
        </Svg>
      </CamK>
      <Name name="William A. Clark" at={wi} until={ri} />
    </>);
  }, amb: BIRDS, sfx: [[sx(100, "richest", 99), "thud", 0.12]] },

  // 102  He wants one more thing, a seat in the US Senate.  Clark points at a red Senate chair that pops up.
  { a: ln(102), el: (t, dur) => {
    const se = t(wd(102, "seat"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(se, 1.12, 1100, 560, 8)]}>
        <Svg bg={<P n="mine_mt" z={1.08} />}>
          <C c={CLK} pose={3} x={760} y={FY} e={[[0, "pleased"]]} talk={[0, se]} gesture={8} fx={[[se, "grin blush"]]} />
          <Pop at={se} x={1350} y={960} s={1.3}><Chair /></Pop>
          <Glow x={1350} y={760} r={260} c="#fff6d8" o={0.5} id="seat" />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(102, "seat", 102), "ding", 0.1]] },

  // 103-104  Back then, state legislatures picked senators, not voters, so Clark doesn't need voters.  Montana town:
  // legislators (left) and voters (right); on "not voters" the voters go grey and walk off.
  { a: ln(103), el: (t, dur) => {
    const le = t(wd(103, "legislatures")), nv = t(wd(103, "voters")), ne = t(wd(104, "need"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="10_mt" {...OUT} />}>
          {[0, 1, 2].map((i) => <C key={i} c={LEG(i)} x={300 + i * 210} y={FY - (i % 2) * 14} at={i * 3} e={[[0, "neutral"], [le, "pleased"]]} />)}
          <Swap t={ne} a={<>
            <C c={VOT} pose={4} x={1300} y={FY} at={nv - 4} e={[[0, "neutral"], [nv + 6, "worried"]]} />
            <C c={FAR} x={1560} y={FY - 14} at={nv - 2} e={[[0, "neutral"], [nv + 8, "worried"]]} />
          </>} b={<>
            <Walker c={VOT} x={1300} w={[ne, dur + 40]} dir={1} e="solemn" />
            <Walker c={FAR} x={1560} y={FY - 14} w={[ne + 4, dur + 40]} dir={1} e="solemn" />
          </>} />
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 105-106  He needs legislators, and legislators, it turned out, had prices.  Clark walks along the row of
  // legislators; price tags drop onto each on "prices"; they grin.
  { a: ln(105), el: (t, dur) => {
    const pr = t(wd(106, "prices"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(pr, 1.15, 820, 520, 8)]}>
        <Svg bg={<P n="10_mt" {...OUT} />}>
          {[0, 1, 2, 3].map((i) => <C key={i} c={LEG(i)} x={300 + i * 240} y={FY - (i % 2) * 14} e={[[0, "neutral"], [pr + i * 3, "pleased"]]} fx={[[pr + i * 3, "grin"]]} />)}
          {[0, 1, 2, 3].map((i) => <Pop key={i} at={pr + i * 3} x={360 + i * 240} y={740 - (i % 2) * 14} drop><PriceTag txt={["$500", "$1,000", "$5,000", "$10,000"][i]} /></Pop>)}
          <C c={CLK} pose={4} x={1450} y={FY} flip={false} e={[[0, "pleased"]]} />
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(106, "prices", 105), "ding", 0.1]] },

  // 107  A Senate committee heard 96 witnesses.  The Senate committee room; witnesses file past the bench.
  { a: ln(107), el: (t, dur) => {
    const wi = t(wd(107, "witnesses"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="62_mt" {...IN} />}>
          {[0, 1, 2, 3].map((i) => <Walker key={i} c={[MIN, SET, FAR, JDG][i]} x={620 - i * 210} y={FY - (i % 2) * 12} w={[0, dur + 30]} dir={1} e="worried" fx="sweat" />)}
          <Pop at={wi} x={1580} y={300}><CalCount at={wi} to={96} f1={wi + 24} small="WITNESSES" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 108-109  Alleged bribes ranged from a couple of hundred dollars to as much as a hundred thousand.  A tiny stack
  // on "hundred", a tower slams down on "thousand".
  { a: ln(108), el: (t, dur) => {
    const hu = t(wd(108, "hundred")), th = t(wd(109, "thousand"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(th, 1.1, 1100, 560, 8)]} shake={[[th + 8, 8, 6]]}>
        <Svg bg={<P n="62_mt" {...IN} grade="dim" />}>
          <C c={CLK} pose={1} x={860} y={FY} e={[[0, "worried"], [th + 8, "surprised"]]} fx={[[0, "sweat"], [th + 8, "shock sweat"]]} />
          <Pop at={hu} x={560} y={FY} drop s={1.7}><Money n={2} /></Pop>
          <Pop at={hu + 4} x={560} y={780} s={1.5}><PriceTag txt="$200" /></Pop>
          <Pop at={th} x={1250} y={FY} drop s={2.3}><Money n={16} /></Pop>
          <Pop at={th + 8} x={1250} y={300} s={1.7}><PriceTag txt="$100,000" /></Pop>
          <Q pose="nervous_side_glance" x={1700} y={QY} h={340} at={th + 10} talk={false} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(109, "thousand", 108, 8), "thud", 0.2]] },

  // 110-111  The verdict was unanimous.  Clark should not keep the seat.  The senators all raise their hands;
  // Clark shocked; the red chair slides away from him.
  { a: ln(110), el: (t, dur) => {
    const un = t(wd(110, "unanimous")), no = t(wd(111, "not"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(no, 2.0, 1380, FY - PH * 0.76, 5)]}>
        <Svg bg={<P n="62_mt" {...IN} />}>
          {[0, 1, 2].map((i) => <Swap key={i} t={un + i * 2} a={<C c={LEG(i)} x={360 + i * 190} y={FY - (i % 2) * 12} e="solemn" />} b={<C c={LEG(i)} pose={5} x={360 + i * 190} y={FY - (i % 2) * 12} e="solemn" />} />)}
          <Move f0={no} f1={no + 14} dx={500}><g transform="translate(1100 960) scale(1.1)"><Chair /></g></Move>
          <C c={CLK} pose={1} x={1380} y={FY} flip e={[[0, "neutral"], [no, "surprised"]]} fx={[[no, "shock gasp"]]} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(111, "not", 110), "swish", 0.12]] },

  // 112  So Clark resigns, and that's when it gets impressive.  Clark throws up his hands (resigns) -> then a sly
  // smile; Quill side-eye on "impressive".
  { a: ln(112), el: (t, dur) => {
    const re = t(wd(112, "resigns")), im = t(wd(112, "impressive"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(im, 1.2, 900, 600, 8)]}>
        <Svg bg={<P n="62_mt" {...IN} />}>
          <Swap t={re} a={<C c={CLK} pose={1} x={760} y={FY} e="angry" />} b={<C c={CLK} pose={5} x={760} y={FY} e={[[0, "solemn"], [im - re, "pleased"]]} fx={[[0, "sulk"], [im - re, "grin squint"]]} />} />
          <Swap t={im + 4} a={<Q pose="speaking_facing_right" x={1250} y={QY} flip />} b={<Q pose="nervous_side_glance" x={1250} y={QY} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 113-114  Montana's governor happens to be out of state, so the acting governor fills the empty seat with Clark.
  // The governor walks off with his bag; the acting governor signs the appointment, hands it to Clark (pleased).
  { a: ln(113), el: (t, dur) => {
    const ou = t(wd(113, "out")), ac = t(wd(114, "acting")), fi = t(wd(114, "fills"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(fi, 1.2, 1100, 520, 10)]}>
        <Svg bg={<P n="10_mt" {...OUT} />}>
          <Swap t={fi + 4} a={<Walker c={LEG(0)} x={1400} w={[0, dur + 30]} dir={1} e="pleased" />} b={null} />
          <C c={LEG(1)} pose={3} x={820} y={FY} e={[[0, "neutral"], [ac, "pleased"]]} fx={[[ac, "grin"]]} />
          <Q pose="nervous_side_glance" x={330} y={QY} h={340} at={fi} />
          <Pop at={fi} x={1060} y={520} s={1}><Doc /></Pop>
          <C c={CLK} pose={1} x={1320} y={FY} flip at={ac} e={[[0, "neutral"], [fi + 4, "pleased"]]} />
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(114, "fills", 113), "scribble", 0.1]] },

  // 115-116  The real governor rushes back and names someone else.  The Senate just sets both papers aside.  The
  // governor hurries back, angry, with his own paper; then the two papers slide into a Senate drawer.
  { a: ln(115), el: (t, dur) => {
    const ru = t(wd(115, "rushes")), na = t(wd(115, "names")), se = t(wd(116, "senate")), as = t(wd(116, "aside"));
    return (
      <Steps s={[[0, (
        <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
          <Svg bg={<P n="10_mt" {...OUT} />}>
            <Walker c={LEG(0)} x={1900} w={[0, na]} dir={-1} e="angry" end={1} flipEnd fx="vein" />
            <Pop at={na} x={1060} y={520} s={1}><Doc seal={false} /></Pop>
            <C c={CLK} pose={1} x={600} y={FY} e={[[0, "pleased"], [na + 4, "surprised"]]} fx={[[na + 4, "wide qm"]]} />
          </Svg>
        </CamK>
      )], [se, (
        <CamK dur={dur} keys={[K(0, 1.1, 960, 520)]}>
          <Svg bg={<P n="62_mt" {...IN} />}>
            <Move f0={as - 6} f1={as + 10} dx={-700}><Pop x={860} y={520} s={1.2}><Doc /></Pop><Pop x={1060} y={520} s={1.2}><Doc seal={false} /></Pop></Move>
            <C c={LEG(2)} pose={3} x={1450} y={FY} flip e="solemn" />
          </Svg>
        </CamK>
      )]]} />
    );
  }, amb: WIND, sfx: [[sx(116, "aside", 115), "swish", 0.12]] },

  // 117-118  A year later, a new legislature elects Clark anyway.  This time, nobody objects.  Calendar 1900 -> 1901;
  // Clark beside his Senate chair, pleased; the senators stay silent (neutral); Quill deadpan.
  { a: ln(117), el: (t, dur) => {
    const ye = t(wd(117, "year")), el = t(wd(117, "elects")), no = t(wd(118, "nobody"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(el, 1.2, 1000, 520, 8)]}>
        <Svg bg={<P n="62_mt" {...IN} />}>
          <Pop at={ye} x={600} y={300}><Swap t={ye + 10} a={<Cal big="1900" small="JAN" />} b={<Cal big="1901" small="JAN" />} /></Pop>
          <g transform="translate(1200 960)"><Chair /></g>
          <C c={CLK} pose={3} x={980} y={FY} e={[[0, "neutral"], [el, "pleased"]]} gesture={8} fx={[[el, "grin blush"]]} />
          {[0, 1].map((i) => <C key={i} c={LEG(i + 2)} x={340 + i * 200} y={FY - (i % 2) * 12} at={no - 4} e="neutral" />)}
          <Q pose="deadpan_wings_folded" x={1520} y={QY} at={no} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 119-120  Scandals like his are a big reason the 17th Amendment let voters pick senators directly.  Voters line up
  // with their ballots, pleased; the ballot box fills.
  { a: ln(119), el: (t, dur) => {
    const se = t(wd(119, "scandals")), am = t(wd(120, "amendment")), vo = t(wd(120, "voters"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(vo, 1.12, 900, 560, 12)]}>
        <Svg bg={<P n="10_mt" {...OUT} />}>
          <Pop at={am} x={1500} y={320} s={1}><Doc /></Pop>
          <Pop x={1250} y={900} s={1.2}><BallotBox /></Pop>
          {[VOT, FAR, BV, SET].map((c, i) => <C key={c} c={c} pose={c === VOT ? 4 : 1} x={300 + i * 230} y={FY - (i % 2) * 14} at={vo + i * 3} e={[[0, "pleased"]]} />)}
          {[0, 1, 2].map((i) => <Pop key={i} at={vo + 12 + i * 5} x={1240 + i * 10} y={790} drop s={0.6}><Ballot /></Pop>)}
          <Q pose="speaking_facing_right" x={1600} y={QY} h={340} flip at={se} />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS, sfx: [[sx(120, "voters", 119, 12), "paper", 0.1]] },
];

/* ---------------------------------------------------------------------------------------- small helpers */
/** a small chalk number sign on a stick (bottom of the stick at y + 230) */
function Sign({ txt }: { txt: string }) {
  return (
    <g>
      <rect x={-8} y={40} width={16} height={190} fill="#6b4226" stroke={INK} strokeWidth={4} />
      <rect x={-120} y={-70} width={240} height={120} rx={10} fill="#2f4a3a" stroke="#6b4226" strokeWidth={12} />
      <text y={12} textAnchor="middle" dominantBaseline="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={txt.length > 3 ? 62 : 72} fill="#ffe27a">{txt}</text>
    </g>
  );
}
/** a ballot thrown over the shoulder: arcs from (x, y) by dx and spins */
function BallotFly({ at, x, y, dx }: { at: number; x: number; y: number; dx: number }) {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 30) return null;
  const p = f / 30;
  return <g transform={`translate(${x + dx * p} ${y - 520 * p + 600 * p * p}) rotate(${f * 18 * Math.sign(dx)}) scale(0.6)`}><Ballot tick={false} /></g>;
}
/** calendar that counts 1 -> `to` between at and f1 */
function CalCount({ at, to, f1, small = "DAYS" }: { at: number; to: number; f1: number; small?: string }) {
  const f = useCurrentFrame();
  const n = Math.max(1, Math.round(interpolate(f, [at, f1], [1, to], CL)));
  return <Cal big={String(n)} small={small} />;
}
/** Pittman lying in the hospital plate's own bed (feet at fx, head on the pillow to the left); a blanket is drawn in
 * front from the chest down. Measured on the IN-framed 06_nv plate. */
const BED = { fx: 1210, y: 380, h: 500, x0: 930, x1: 1320, top: 300 };
function Blanket() {
  const { x0, x1, top, y } = BED;
  return (
    <g>
      <path d={`M${x0} ${top + 8} Q${(x0 + x1) / 2} ${top - 10} ${x1} ${top + 4} L${x1 + 6} ${y + 62} L${x0 - 6} ${y + 62} Z`} fill="#e9e4d8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${x0 + 30} ${top + 30} Q${(x0 + x1) / 2} ${top + 14} ${x1 - 30} ${top + 28}`} fill="none" stroke="#c9c2b2" strokeWidth={5} />
    </g>
  );
}


export const DUSD1 = D;
export const USD1_DURATION = epDuration(D);
export const USDPart1: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS_USD1} noAudio={noAudio} />;
