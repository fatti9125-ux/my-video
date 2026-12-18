import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Episode, epDuration, makeAlign, type Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { CamK, type CK } from "../WHD/WKit";
import { MONTSERRAT } from "../fonts";
import { Ballot, BallotBox, Bars, C, Cal, CL, Clock, Counter, Doc, Fire, Glow, INK, Name, Paper, PH, Plate, type PlateN, Pop, Smoke, STATES, Tile } from "./UKit";
import DATA from "./ep/usd5.json";
import { Bubble, Pointer, StateShape, USMap, Water, cityAt, usCentroid } from "./MG";
import { DimAt, StateTitle, Studio, Walker, wEnd } from "./USD1";
import { At, Big, FadeOut, Flash, from, GH, Muzzle, Plaque, Q2, Row, Trace, XSlash, Year } from "./Kit3";

/**
 * "Every US State's Darkest Political Moment", PART 5 (master VO 18:59.0 to the end): Mississippi, Ohio, Delaware,
 * Pennsylvania, then the three states where the vote was erased by force (Florida / Ocoee, Hawaii, North Carolina /
 * Wilmington 1898), the final scoreboard and the sign-off. The whole part is serious: no gags, no comic SFX, Quill only
 * deadpan / pardon_plea / presenter. Killings are never shown: empty places, dimmed light, fading figures, icons.
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const AL = makeAlign(D);
const ln = AL.ln, wd = AL.wd;
const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
const FY = 1010, QY = 1018;
const sx = (i: number, w: string, base: number, d = 0, n = 0) => Math.round((wd(i, w, n) - ln(base)) * 30) + d;

const CHA = "james_chaney", GOO = "andrew_goodman", SCH = "michael_schwerner", BLG = "black_legion_member", PO = "police_officer",
  NG = "national_guardsman", KSS = "kent_state_student", LRG = "little_rock_student_girl", CRM = "civil_rights_marcher", MLK = "martin_luther_king_jr",
  AG = "federal_agent", JDG = "court_judge", BV = "black_voter", ED = "black_newspaper_editor", MOS = "mose_norman", JUL = "july_perry",
  FAR = "depression_farmer", SET = "wagon_train_settler", MIN = "coal_miner", QLL = "queen_liliuokalani", HSP = "hawaiian_supporter",
  JLS = "john_l_stevens", MAR = "marines_and_sailors", CLE = "grover_cleveland", DOLE = "sanford_dole", WAD = "alfred_moore_waddell", RS = "red_shirt_militia";
/** a second Black official: the voter's suit recoloured grey with a red tie */
const BV2: Record<string, string> = { "#7a6852": "#4b5160", "#38446b": "#8c2f2f" };

const IN = { z: 1.25, cy: 1000 }, OUT = { z: 1.15, cy: 1080 };
type Grade = "warm" | "night" | "dusk" | "fire" | "cold" | "sepia" | "dim";
const P: React.FC<{ n: PlateN; z?: number; cx?: number; cy?: number; grade?: Grade; children?: React.ReactNode }> = (p) => <Plate {...p} />;
const ROOM: [string, number][] = [["room", 0.08]];
const WIND: [string, number][] = [["wind", 0.06]];
const CROWD: [string, number][] = [["crowd", 0.08]];
const NIGHT: [string, number][] = [["night", 0.08]];
const FIRE: [string, number][] = [["fire", 0.1]];
const BIRDS: [string, number][] = [["birds", 0.06]];

/* ---------------------------------------------------------------- props for this part (flat ink style) */
/** Philadelphia police helicopter, side view, facing LEFT; rotor on 2s */
const Heli: React.FC = () => {
  const r = Math.floor(useCurrentFrame() / 2) % 2 === 0;
  return (
    <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
      <rect x={130} y={-44} width={230} height={24} fill="#2f4a7a" />
      <path d="M346 -92 L382 -92 L372 -18 L346 -18 Z" fill="#2f4a7a" />
      <path d="M-150 -14 Q-150 -92 -60 -98 L60 -98 Q134 -92 144 -40 L144 4 Q144 32 104 32 L-110 32 Q-150 32 -150 -14 Z" fill="#2f4a7a" />
      <path d="M-138 -30 Q-130 -84 -66 -88 L-66 -26 Z" fill="#bfe0ee" />
      <rect x={-34} y={-40} width={120} height={14} fill="#f6f0e3" strokeWidth={3} />
      <rect x={-8} y={-124} width={16} height={28} fill="#2b2726" />
      <line x1={r ? -270 : -190} y1={-126} x2={r ? 270 : 190} y2={-126} strokeWidth={10} />
      <line x1={-110} y1={56} x2={120} y2={56} strokeWidth={8} /><line x1={-60} y1={32} x2={-60} y2={56} /><line x1={70} y1={32} x2={70} y2={56} />
    </g>
  );
};
/** a satchel charge falling (small, no text) */
const Satchel: React.FC = () => (
  <g stroke={INK} strokeWidth={5} strokeLinejoin="round"><rect x={-40} y={-30} width={80} height={60} rx={8} fill="#6b5a3c" /><path d="M-24 -30 Q0 -64 24 -30" fill="none" /></g>
);
/** a gold crown (centre origin) */
const Crown: React.FC = () => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d="M-110 50 L-120 -50 L-60 0 L0 -80 L60 0 L120 -50 L110 50 Z" fill="#e8b93a" />
    <rect x={-112} y={40} width={224} height={34} rx={6} fill="#d39a2a" />
    {[-60, 0, 60].map((x) => <circle key={x} cx={x} cy={57} r={9} fill="#c8372d" strokeWidth={3} />)}
  </g>
);
/** a sugar sack (centre origin) */
const Sack: React.FC = () => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d="M-70 80 Q-90 -20 -50 -70 L50 -70 Q90 -20 70 80 Z" fill="#e8dcc0" />
    <path d="M-50 -70 Q0 -96 50 -70" fill="none" />
    <text y={20} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={30} fill="#6b4a33" stroke="none">SUGAR</text>
  </g>
);
/** 1890s US flag on a pole (bottom origin), waving */
const USFlag: React.FC<{ s?: number }> = ({ s = 1 }) => {
  const f = useCurrentFrame();
  const w = Math.sin(f / 6) * 8;
  return (
    <g transform={`scale(${s})`} stroke={INK} strokeWidth={4}>
      <rect x={-6} y={-420} width={12} height={420} fill="#8a6a3c" />
      <g transform={`translate(6 -410) skewY(${w * 0.3})`}>
        {Array.from({ length: 7 }, (_, i) => <rect key={i} x={0} y={i * 2 * 18} width={260} height={18} fill="#c8372d" stroke="none" />)}
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={0} y={(i * 2 + 1) * 18} width={260} height={18} fill="#f6f0e3" stroke="none" />)}
        <rect x={0} y={0} width={110} height={126} fill="#2f4a7a" stroke="none" />
        <rect x={0} y={0} width={260} height={234} fill="none" />
      </g>
    </g>
  );
};
/** a pair of handcuffs (centre origin) */
const Cuffs: React.FC = () => (
  <g fill="none" strokeLinecap="round">
    {[-95, 95].map((x) => <g key={x}><circle cx={x} cy={20} r={62} stroke={INK} strokeWidth={26} /><circle cx={x} cy={20} r={62} stroke="#b9bec6" strokeWidth={14} />
      <rect x={x - 30} y={-62} width={60} height={34} rx={8} fill="#9aa0aa" stroke={INK} strokeWidth={5} /></g>)}
    {[-30, 0, 30].map((x) => <g key={x}><ellipse cx={x} cy={-50} rx={18} ry={11} stroke={INK} strokeWidth={14} /><ellipse cx={x} cy={-50} rx={18} ry={11} stroke="#b9bec6" strokeWidth={6} /></g>)}
  </g>
);
/** a simple comment speech icon (centre origin) */
const CommentIcon: React.FC = () => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d="M-120 -80 H120 Q140 -80 140 -60 V40 Q140 60 120 60 H-40 L-90 110 L-80 60 H-120 Q-140 60 -140 40 V-60 Q-140 -80 -120 -80 Z" fill="#f6f0e3" />
    {[-60, 0, 60].map((x) => <circle key={x} cx={x} cy={-10} r={14} fill="#3c5a8a" strokeWidth={3} />)}
  </g>
);
/** framed portrait with a silhouette head (next time: VPs vs presidents) */
const Portrait: React.FC<{ c?: string; flip?: boolean }> = ({ c = "#3b3a44", flip }) => (
  <g transform={flip ? "scale(-1 1)" : undefined}>
    <rect x={-120} y={-150} width={240} height={300} rx={8} fill="#d8b46a" stroke={INK} strokeWidth={6} />
    <rect x={-96} y={-126} width={192} height={252} fill="#e8dcc0" stroke={INK} strokeWidth={4} />
    <circle cx={8} cy={-30} r={50} fill={c} /><path d="M-76 126 C-70 44 84 44 90 126 Z" fill={c} />
    <circle cx={44} cy={-38} r={8} fill="#e8dcc0" />
  </g>
);

/** n person icons in rows of `cols`: grey by default; each tint [count, at, colour] colours the first `count` icons
 * (staggered 2 f), `kids` marks the last n icons smaller (children), `late` = [index, at] icons from index on appear
 * (faint) from `at`. */
function Figures({ x, y, n, cols, gap = 76, s = 1, tint = [], kids = 0, late }: { x: number; y: number; n: number; cols: number; gap?: number; s?: number;
  tint?: [number, number, string][]; kids?: number; late?: [number, number] }) {
  const f = useCurrentFrame();
  const rows = Math.ceil(n / cols);
  return (
    <g transform={`translate(${x - ((Math.min(n, cols) - 1) * gap * s) / 2} ${y - ((rows - 1) * gap * s) / 2}) scale(${s})`}>
      {Array.from({ length: n }, (_, i) => {
        if (late && i >= late[0] && f < late[1] + (i - late[0])) return null;
        let c = "#b9b4aa";
        for (const [cnt, at, col] of tint) if (i < cnt && f >= at + i * 2) c = col;
        const k = i >= n - kids ? 0.72 : 1, op = late && i >= late[0] ? 0.55 : 1;
        return <g key={i} transform={`translate(${(i % cols) * gap} ${Math.floor(i / cols) * gap + (1 - k) * 22}) scale(${k})`} opacity={op}>
          <circle cx={0} cy={-14} r={12} fill={c} stroke={INK} strokeWidth={3} />
          <path d="M-18 24 Q-18 -1 0 -1 Q18 -1 18 24 Z" fill={c} stroke={INK} strokeWidth={3} /></g>;
      })}
    </g>
  );
}
/** n little row houses in rows of `cols`; each goes dark (burned) from `at` on, staggered by 1 f */
function Houses({ x, y, n, cols, at, gap = 92 }: { x: number; y: number; n: number; cols: number; at: number; gap?: number }) {
  const f = useCurrentFrame();
  const rows = Math.ceil(n / cols);
  return (
    <g transform={`translate(${x - ((cols - 1) * gap) / 2} ${y - ((rows - 1) * gap) / 2})`}>
      {Array.from({ length: n }, (_, i) => {
        const burnt = f >= at + i;
        return <g key={i} transform={`translate(${(i % cols) * gap} ${Math.floor(i / cols) * gap})`} stroke={INK} strokeWidth={3} strokeLinejoin="round">
          <rect x={-30} y={-26} width={60} height={56} fill={burnt ? "#3a3533" : "#b5654a"} />
          <rect x={-34} y={-34} width={68} height={10} fill={burnt ? "#2b2726" : "#8a4a3a"} />
          <rect x={-8} y={4} width={16} height={26} fill={burnt ? "#1f1c1b" : "#5a3d2a"} />
          {!burnt && <rect x={-22} y={-16} width={12} height={12} fill="#bfe0ee" strokeWidth={2} />}
          {!burnt && <rect x={10} y={-16} width={12} height={12} fill="#bfe0ee" strokeWidth={2} />}
        </g>;
      })}
    </g>
  );
}
/** calendar counting from y0 to y1 */
function YearCount({ at, f1, y0, y1, small = "YEAR" }: { at: number; f1: number; y0: number; y1: number; small?: string }) {
  const f = useCurrentFrame();
  return <Cal big={String(Math.round(interpolate(f, [at, f1], [y0, y1], CL)))} small={small} />;
}
function CalCount({ at, to, f1, small = "YEARS" }: { at: number; to: number; f1: number; small?: string }) {
  const f = useCurrentFrame();
  return <Cal big={String(Math.max(1, Math.round(interpolate(f, [at, f1], [1, to], CL))))} small={small} />;
}
/** the four darkest moments as state tiles (outro); grey from `grey` */
const FOUR = ["NC", "HI", "FL", "WA"];
function Tiles4({ x, y, at, grey }: { x: number; y: number; at: number; grey?: number }) {
  const f = useCurrentFrame();
  return <g transform={`translate(${x} ${y})`}>{FOUR.map((s, i) => {
    const o = grey === undefined ? 1 : interpolate(f, [grey + i * 4, grey + i * 4 + 14], [1, 0.25], CL);
    return <g key={s} transform={`translate(${(i - 1.5) * 150} 0)`} opacity={o}><Pop at={at + i * 4} x={0} y={0} s={1.2}><Tile t={s} c="#c8372d" /></Pop></g>;
  })}</g>;
}

/* ================================================================================================= SHOTS */
export const SHOTS_USD5: Shot[] = [
  /* ------------------------------------------------------------------------------------------- MISSISSIPPI */
  // 0  Mississippi, Mississippi, 1964.  STATE TITLE (Philadelphia, MS).
  { a: 0, el: (t, dur) => <StateTitle st="ms" pin="philadelphia" pinT={t(wd(0, "mississippi", 1))} date="1964" dateT={t(wd(0, "1964"))} dur={dur} q="none" />, amb: WIND },

  // 1-2  Civil rights workers James Chaney, Andrew Goodman and Michael Schwerner are jailed by a deputy sheriff.
  // The three stand on the right of the jail corridor; a name card on each name; on "jailed" the bars slam down and
  // the deputy steps in on the left.
  { a: ln(1), el: (t, dur) => {
    const ja = t(wd(1, "james")), an = t(wd(1, "andrew")), mi = t(wd(2, "michael")), jl = t(wd(2, "jailed")), de = t(wd(2, "deputy"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.06, 1300, 560), K(jl, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="44_ms" {...IN} />}>
          {[CHA, GOO, SCH].map((c, i) => <C key={c} c={c} pose={1} x={[1130, 1400, 1670][i]} y={FY - (i % 2) * 10}
            e={[[0, "neutral"], [jl + 4 + i * 2, "worried"]]} fx={[[jl + 4 + i * 2, "sweat"]]} />)}
          <Bars x0={1000} x1={1820} y0={300} y1={FY + 20} at={jl} />
          <At at={de}><C c={PO} pose={3} x={560} y={FY} e="angry" fx="squint" /></At>
          <At at={de}><Pop at={de} x={560} y={330} s={0.75}><Plaque t="DEPUTY" c="#5b2a2a" /></Pop></At>
        </Svg>
      </CamK>
      <Name name="James Chaney" at={ja} until={an} />
      <Name name="Andrew Goodman" at={an} until={mi} />
      <Name name="Michael Schwerner" at={mi} until={de - 2} />
    </>);
  }, amb: ROOM, sfx: [[sx(2, "jailed", 1), "clang", 0.15]] },

  // 3  released after dark and handed to the Klan.  Night: the cell is empty, the three walk out left past the
  // deputy; on "Klan" the corridor goes dark and robed figures fill the doorway; the three fade.
  { a: ln(3), el: (t, dur) => {
    const re = t(wd(3, "released")), kl = t(wd(3, "klan"));
    const w: [number, number] = [re, kl];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(kl, 1.08, 900, 540, 12)]}>
        <Svg bg={<P n="44_ms" {...IN} grade="night" />}>
          <C c={PO} pose={1} x={1500} y={FY} e="solemn" fx="squint" />
          <FadeOut at={kl + 6} frames={20}>{[CHA, GOO, SCH].map((c, i) => <Walker key={c} c={c} x={1180 - i * 200} y={FY - (i % 2) * 10} w={w} dir={-1} e="worried" fx="sweat" />)}</FadeOut>
          <At at={kl}><Row cs={[BLG]} xs={[700, 880, 1060]} y={FY - 120} h={PH * 0.8} e="angry" fx="squint" /></At>
          <DimAt at={kl} to={0.3} />
        </Svg>
      </CamK>
    );
  }, amb: NIGHT },

  // 4  Seven men are convicted of federal civil rights crimes.  Seven robed men in a row behind bars; the gavel; 7.
  { a: ln(4), el: (t, dur) => {
    const se = t(wd(4, "seven")), cv = t(wd(4, "convicted"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<Studio dark={0.15} flag={false} />}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <C key={i} c={BLG} pose={1} x={560 + i * 140} y={FY - (i % 2) * 14} h={PH * (i % 2 ? 0.92 : 1)} e={[[0, "angry"], [cv + 4, "worried"]]} fx={[[cv + 4, "sweat"]]} />)}
          <Bars x0={470} x1={1500} y0={300} y1={FY + 20} at={cv + 6} />
          <GH x={1700} y={460} at={cv} s={1} />
        </Svg>
      </CamK>
      <Big text="7" at={se} y={150} size={170} />
    </>);
  }, amb: ROOM, sfx: [[sx(4, "convicted", 4), "sub_thump", 0.2], [sx(4, "convicted", 4, 6), "clang", 0.12]] },

  // 5  No state charge comes until 2005.  Quill deadpan in the dim studio; the calendar runs 1964 -> 2005.
  { a: ln(5), el: (t, dur) => {
    const un = t(wd(5, "until")), yr = t(wd(5, "2005"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(yr, 1.08, 1060, 520, 10)]}>
        <Svg bg={<Studio dark={0.35} flag={false} />}>
          <Q2 pose="deadpan_wings_folded" x={600} y={QY} h={440} />
          <Pop x={1300} y={480} s={1.5}><YearCount at={un - 20} f1={yr + 2} y0={1964} y1={2005} /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  /* ------------------------------------------------------------------------------------------- OHIO */
  // 6  Ohio, Ohio, May 4th, 1970.  STATE TITLE (Kent).
  { a: ln(6), el: (t, dur) => <StateTitle st="oh" pin="kent" pinT={t(wd(6, "ohio", 1))} date="MAY 4, 1970" dateT={t(wd(6, "may"))} dur={dur} q="none" />, amb: WIND },

  // 7-8  National guardsmen at Kent State fire 67 shots in 13 seconds at students protesting the Vietnam War.
  // The campus lawn: guardsmen on the right, the protesting students far left; on "fire" muzzle flashes along the
  // line (camera shake); 67 on "67"; a clock sweeps 13 seconds; the students duck, shocked.
  { a: ln(7), el: (t, dur) => {
    const fi = t(wd(7, "fire")), sx7 = t(wd(7, "67")), se = t(wd(8, "13")), st = t(wd(8, "students"));
    const shots = Array.from({ length: 12 }, (_, i) => fi + i * 5 + (i % 3));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(st, 1.06, 760, 560, 12)]} shake={shots.slice(0, 6).map((s) => [s, 4, 3] as [number, number, number])}>
        <Svg bg={<P n="45_oh" {...IN} />}>
          {[0, 1, 2, 3].map((i) => <C key={i} c={[KSS, LRG, CRM, KSS][i]} pose={i === 1 ? 3 : 1} x={220 + i * 170} y={FY - (i % 2) * 14}
            e={[[0, "angry"], [fi + 4, "surprised"]]} fx={[[fi + 4 + i, "shock sweat"]]} />)}
          {[0, 1, 2, 3].map((i) => <C key={i} c={NG} pose={1} x={1140 + i * 180} y={FY - (i % 2) * 14} e="solemn" fx="squint" />)}
          {shots.map((s, i) => <Muzzle key={i} x={1000 - (i % 2) * 40} y={FY - PH * 0.28 - (i % 4) * 70} at={s} r={62} />)}
        </Svg>
      </CamK>
      <Big text="67" at={sx7} until={se} y={150} size={150} />
      <Big text="13 SECONDS" at={se} y={150} size={110} />
    </>);
  }, amb: CROWD, sfx: [[sx(7, "fire", 7), "gunburst", 0.35], [sx(7, "fire", 7, 18), "gunburst", 0.25]] },

  // 9  Four are killed, nine wounded.  The empty lawn dimmed; thirteen figure icons: four go dark, nine go red.
  { a: ln(9), el: (t, dur) => {
    const fo = t(wd(9, "four")), ni = t(wd(9, "nine"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="45_oh" {...IN} grade="dim" />}>
          <rect x={210} y={400} width={1500} height={320} rx={24} fill="#f4f1ea" opacity={0.9} stroke={INK} strokeWidth={6} />
          <Figures x={960} y={570} n={13} cols={13} gap={88} s={1.3} tint={[[13, ni, "#b5654a"], [4, fo, "#2b2726"]]} />
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 10-11  At least two of the dead weren't even part of the protest.  Two students walking to class along the path
  // with their books; on "protest" they fade out of the light.
  { a: ln(10), el: (t, dur) => {
    const tw = t(wd(10, "two")), pr = t(wd(11, "protest"));
    const w: [number, number] = [0, pr];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(tw, 1.08, 1000, 560, 12)]}>
        <Svg bg={<P n="45_oh" {...IN} grade="dim" />}>
          <FadeOut at={pr} frames={20}>
            <Walker c={KSS} x={480} w={w} dir={1} e="neutral" />
            <Walker c={LRG} x={300} y={FY - 14} h={PH * 0.95} w={w} dir={1} e="neutral" />
          </FadeOut>
          <Q2 pose="pardon_plea" x={1600} y={QY} h={380} talk />
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  /* ------------------------------------------------------------------------------------------- DELAWARE */
  // 12  Delaware, Delaware, 1968.  STATE TITLE (Wilmington, DE).
  { a: ln(12), el: (t, dur) => <StateTitle st="de" pin="wilmington" pinT={t(wd(12, "delaware", 1))} date="1968" dateT={t(wd(12, "1968"))} dur={dur} q="none" />, amb: WIND },

  // 13  After riots following Dr. King's assassination,  Dr King in a soft light (name card); on "assassination"
  // he fades and the light goes out.
  { a: ln(13), el: (t, dur) => {
    const ki = t(wd(13, "dr")), as = t(wd(13, "assassination"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.06, 1200, 560), K(as, 1.12, 1250, 580, 14)]}>
        <Svg bg={<Studio dark={0.55} flag={false} />}>
          <FadeOut at={as + 6} frames={18}><Glow x={1350} y={640} r={380} c="#fff3c4" o={0.4} id="mlk5" /><C c={MLK} pose={1} x={1350} y={FY} e="solemn" /></FadeOut>
        </Svg>
      </CamK>
      <Name name="Martin Luther King Jr." at={ki} until={as + 6} />
    </>);
  }, amb: ROOM },

  // 14  the governor sends the National Guard into Wilmington  The governor points (GOVERNOR plaque); on
  // "national" the guardsmen march into the Wilmington street.
  { a: ln(14), el: (t, dur) => {
    const se = t(wd(14, "sends")), na = t(wd(14, "national"));
    const w: [number, number] = [na, dur + 20];
    return (
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.1, 1150, 560)]}>
          <Svg bg={<Studio dark={0.3} flag />}>
            <C c={AG} pose={3} x={1200} y={FY} e={[[0, "solemn"], [se, "angry"]]} talk={[0, na]} gesture={8} />
            <Pop at={2} x={1200} y={330} s={0.8}><Plaque t="GOVERNOR" /></Pop>
          </Svg>
        </CamK>],
        [na, <CamK key="b" dur={dur} keys={[K(na, 1.0, 960, 540)]}>
          <Svg bg={<P n="46_de" {...IN} />}>
            {[0, 1, 2, 3, 4].map((i) => <Walker key={i} c={NG} x={300 - i * 230} y={FY - (i % 2) * 20} h={PH * (i % 2 ? 0.94 : 1)} w={w} dir={1} e="solemn" />)}
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: WIND },

  // 15  and keeps them there for about nine months.  Guardsmen posted along the street; Black residents on the
  // right, worried; a month calendar counts to 9.
  { a: ln(15), el: (t, dur) => {
    const ke = t(wd(15, "keeps")), mo = t(wd(15, "months"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="46_de" {...IN} />}>
          <Row cs={[NG]} xs={[300, 500, 700]} e="solemn" fx="squint" />
          <Row cs={[BV, ED]} xs={[1400, 1620]} flip e="worried" fx="sweat" />
          <Pop at={ke} x={1050} y={330} s={1}><CalCount at={ke} to={9} f1={mo + 4} small="MONTHS" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 16  They leave the day a new governor is sworn in.  The guardsmen walk out (right); cut to the new governor
  // raising his hand for the oath (NEW GOVERNOR plaque).
  { a: ln(16), el: (t, dur) => {
    const le = t(wd(16, "leave")), ne = t(wd(16, "new")), sw = t(wd(16, "sworn"));
    const w: [number, number] = [le, ne + 10];
    return (
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540)]}>
          <Svg bg={<P n="46_de" {...IN} />}>
            {[0, 1, 2].map((i) => <Walker key={i} c={NG} x={700 - i * 200} y={FY - (i % 2) * 14} w={w} dir={1} e="solemn" />)}
          </Svg>
        </CamK>],
        [ne, <CamK key="b" dur={dur} keys={[K(ne, 1.08, 1000, 560), K(sw, 1.14, 1000, 540, 10)]}>
          <Svg bg={<Studio flag />}>
            <C c={JDG} pose={1} x={1000} y={FY} e="solemn" talk={[sw - 6, sw + 20]} />
            <Pop at={ne} x={1000} y={300} s={0.75}><Plaque t="NEW GOVERNOR" /></Pop>
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: ROOM },

  /* ------------------------------------------------------------------------------------------- PENNSYLVANIA */
  // 17  Pennsylvania, Pennsylvania, 1985.  STATE TITLE (Philadelphia).
  { a: ln(17), el: (t, dur) => <StateTitle st="pa" pin="philadelphia" pinT={t(wd(17, "pennsylvania", 1))} date="1985" dateT={t(wd(17, "1985"))} dur={dur} q="none" />, amb: WIND },

  // 18-19  Philadelphia police drop a bomb on a row house held by a radical group called MOVE.  The row-house street:
  // police on the left; a police helicopter flies in over the roofs; the satchel falls on "bomb" (flash, smoke,
  // shake); a MOVE sign pops on the house.
  { a: ln(18), el: (t, dur) => {
    const po = t(wd(18, "police")), dr = t(wd(18, "drop")), bo = t(wd(18, "bomb")), mv = t(wd(19, "move"));
    const land = bo + 14;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(land, 1.06, 1200, 520, 6)]} shake={[[land, 10, 6]]}>
        <Svg bg={<P n="68_pa" {...IN} />}>
          <Row cs={[PO]} xs={[240, 420]} e="solemn" fx="squint" at={po} step={4} />
          <HeliPath f0={0} f1={dr} x0={-500} x1={1560} y={190} />
          <FallingSatchel at={bo} x={1600} y0={240} y1={320} />
          <At at={land}><Smoke x={1640} y={220} s={1.3} n={6} c="#3b3633" /><Fire x={1640} y={320} s={0.8} seed={4} /></At>
          <Flash at={land} o={0.8} />
          <Pop at={mv} x={1660} y={500} s={0.85}><Plaque t="MOVE" c="#5b2a2a" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[0, "heli", 0.12], [sx(18, "bomb", 18, 14), "boom", 0.45]] },

  // 20  Officials let the fire burn.  The burning row: officials stand and watch, arms folded, solemn.
  { a: ln(20), el: (t, dur) => {
    const bu = t(wd(20, "burn"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(bu, 1.06, 960, 520, 14)]}>
        <Svg bg={<P n="47_pa" {...IN} grade="fire" />}>
          <Fire x={600} y={300} s={1.1} seed={1} /><Fire x={1100} y={330} s={1.2} seed={5} /><Smoke x={800} y={160} s={1.4} n={6} c="#3b3633" />
          <Row cs={[AG, PO, JDG]} xs={[1250, 1470, 1690]} e="solemn" flip />
        </Svg>
      </CamK>
    );
  }, amb: FIRE },

  // 21  11 people die, five of them children.  The dimmed street in smoke; eleven icons go dark, five are small.
  { a: ln(21), el: (t, dur) => {
    const el = t(wd(21, "11")), fv = t(wd(21, "five"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="47_pa" {...IN} grade="dim" />}>
          <Smoke x={900} y={200} s={1.6} n={6} c="#3b3633" />
          <rect x={300} y={420} width={1320} height={300} rx={24} fill="#f4f1ea" opacity={0.9} stroke={INK} strokeWidth={6} />
          <Figures x={960} y={580} n={11} cols={11} gap={96} s={1.3} kids={5} tint={[[11, el, "#2b2726"]]} />
          <At at={fv}>{[6, 7, 8, 9, 10].map((i) => <circle key={i} cx={960 + (i - 5) * 96 * 1.3} cy={660} r={12} fill="#ffe27a" stroke={INK} strokeWidth={3} />)}</At>
        </Svg>
      </CamK>
    );
  }, amb: FIRE },

  // 22  61 homes are destroyed.  61 little row houses; they burn out one by one.
  { a: ln(22), el: (t, dur) => {
    const ho = t(wd(22, "homes"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<P n="47_pa" {...IN} grade="dim" />}>
          <rect x={360} y={330} width={1200} height={620} rx={24} fill="#0b0f14" opacity={0.5} />
          <Houses x={960} y={650} n={61} cols={11} at={ho} gap={100} />
        </Svg>
      </CamK>
      <Big text="61" at={t(wd(22, "61"))} y={150} size={150} />
    </>);
  }, amb: FIRE },

  // 23  A city bombed its own neighborhood.  Quill (pardon_plea) in the dim studio, the burning street in a frame.
  { a: ln(23), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(4, 1.1, 900, 560, dur - 4, "inOut")]}>
      <Svg bg={<Studio dark={0.35} flag={false} />}>
        <g transform="translate(1360 380)">
          <rect x={-250} y={-150} width={500} height={300} rx={8} fill="#d8b46a" stroke={INK} strokeWidth={6} />
          <svg x={-232} y={-132} width={464} height={264} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><P n="47_pa" /></svg>
          <rect x={-232} y={-132} width={464} height={264} fill="#5a3a22" opacity={0.18} />
        </g>
        <Q2 pose="pardon_plea" x={640} y={QY} />
      </Svg>
    </CamK>
  ), amb: ROOM },

  /* ------------------------------------------------------------------------------------------- THE VOTE ERASED */
  // 24-25  Florida, in these final three states, the vote itself was erased by force.  The US map: Florida, Hawaii and
  // North Carolina turn red on "three"; Quill points; then the studio: a ballot is slashed on "erased".
  { a: ln(24), el: (t, dur) => {
    const fl = t(wd(24, "florida")), th = t(wd(24, "three")), vo = t(wd(25, "vote")), er = t(wd(25, "erased"));
    return (
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540)]}>
          <Svg bg={<USMap red={[["fl", fl], ["hi", th], ["nc", th + 4]]} hl={undefined} />}>
            <Q2 pose="speaking_facing_right" x={300} y={1100} h={360}><Pointer a={-30} len={150} /></Q2>
          </Svg>
        </CamK>],
        [vo, <CamK key="b" dur={dur} keys={[K(vo, 1.0, 960, 560), K(er, 1.08, 1100, 540, 8)]}>
          <Svg bg={<Studio dark={0.35} flag={false} />}>
            <Q2 pose="deadpan_wings_folded" x={600} y={QY} h={440} />
            <Pop at={vo} x={1250} y={500} s={2.4}><Ballot /></Pop>
            <g transform="translate(1250 500)"><XSlash at={er} s={1.3} /></g>
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: ROOM, sfx: [[sx(25, "erased", 24, 2), "slash", 0.15]] },

  /* ------------------------------------------------------------------------------------------- FLORIDA */
  // 26  Florida, election day, 1920.  STATE TITLE (Ocoee).
  { a: ln(26), el: (t, dur) => <StateTitle st="fl" pin="ocoee" pinT={t(wd(26, "florida")) + 6} date="ELECTION DAY, 1920" dateT={t(wd(26, "election"))} dur={dur} q="none" />, amb: WIND },

  // 27-28  Ocoee: a Black man, Mose Norman, tries to vote and is turned away.  Mose with his ballot on the right (name
  // card, never flipped: the sign says VOTE); on "tries" the ballot box and a poll official appear on the left; on
  // "turned" the official points him away and Mose walks off right.
  { a: ln(27), el: (t, dur) => {
    const mo = t(wd(27, "mose")), tr = t(wd(28, "tries")), tu = t(wd(28, "turned"));
    const w: [number, number] = [tu + 8, dur + 30];
    return (<>
      <CamK dur={dur} keys={[K(0, 1.08, 1250, 560), K(tr, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="48_fl" {...IN} />}>
          <Swap t={tu + 8} a={<C c={MOS} pose={4} x={1300} y={FY} e={[[0, "neutral"], [tr + 4, "solemn"], [tu + 4, "surprised"]]} fx={[[tu + 4, "sweat"]]} />}
            b={<Walker c={MOS} x={1300} w={w} dir={1} e="worried" fx="sweat" />} />
          <At at={tr}>
            <g transform="translate(860 1000)"><rect x={-130} y={-200} width={260} height={200} fill="#8a6a3c" stroke={INK} strokeWidth={5} /></g>
            <g transform="translate(860 740)"><BallotBox /></g>
            <C c={AG} pose={1} x={560} y={FY} e="angry" fx="squint" />
          </At>
          <At at={tu}><C c={AG} pose={3} x={560} y={FY} e="angry" fx="squint" talk={[tu, tu + 24]} /></At>
        </Svg>
      </CamK>
      <Name name="Mose Norman" at={mo} until={tr - 2} />
    </>);
  }, amb: BIRDS },

  // 29-30  That night, a white mob lynches July Perry and burns the Black side of town.  Night in the field: the
  // armed mob; July Perry alone in the lamp light (name card), his light goes out; then the burning houses.
  { a: ln(29), el: (t, dur) => {
    const mob = t(wd(29, "mob")), ju = t(wd(29, "july")) + 8, bu = t(wd(30, "burns"));
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540), K(mob, 1.06, 960, 560, 10)]}>
          <Svg bg={<P n="48_fl" {...IN} grade="night" />}>
            <Glow x={700} y={600} r={520} c="#ff8a3c" o={0.25} id="fl29" flicker />
            <At at={mob - 6}><Row cs={[FAR, SET, MIN, AG]} xs={[380, 600, 820, 1040, 1260]} e="angry" fx="squint" at={mob - 6} step={3} /></At>
          </Svg>
        </CamK>],
        [ju - 4, <CamK key="b" dur={dur} keys={[K(ju - 4, 1.1, 1250, 560), K(ju + 10, 1.14, 1250, 580, 20)]}>
          <Svg bg={<P n="48_fl" {...IN} grade="night" />}>
            <FadeOut at={bu - 14} frames={14}><Glow x={1350} y={640} r={360} c="#fff3c4" o={0.32} id="jp29" /><C c={JUL} pose={1} x={1350} y={FY} e="worried" /></FadeOut>
          </Svg>
        </CamK>],
        [bu, <CamK key="c" dur={dur} keys={[K(bu, 1.0, 960, 540), K(bu + 6, 1.05, 900, 520, 30)]}>
          <Svg bg={<P n="64_fl" {...IN} />}>
            <Fire x={260} y={520} s={1.1} seed={2} /><Fire x={560} y={480} s={1} seed={6} />
            <Smoke x={400} y={260} s={1.5} n={6} c="#3b3633" />
            <Glow x={420} y={600} r={640} c="#ff8a3c" o={0.3} id="fl30" flicker />
          </Svg>
        </CamK>],
      ]} />
      <Name name="July Perry" at={ju} until={bu - 4} />
    </>);
  }, amb: NIGHT, sfx: [[sx(30, "burns", 29), "gust", 0.15]] },

  // 31-32  In 1920, Ocoee had 255 Black residents. By 1930, it had two.  The field in daylight: a row of residents
  // (255); on "1930" the burnt plate, and only two are left.
  { a: ln(31), el: (t, dur) => {
    const n255 = t(wd(31, "255")), y30 = t(wd(32, "1930")), two = t(wd(32, "two"));
    const cs = [BV, ED, JUL, BV, MOS, ED, BV];
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540)]}>
          <Svg bg={<P n="48_fl" {...IN} />}>
            {cs.map((c, i) => <C key={i} c={c} pose={1} x={260 + i * 230} y={FY - (i % 2) * 16} h={PH * (i % 2 ? 0.92 : 1)} e="neutral" at={n255 + i * 2} />)}
          </Svg>
        </CamK>],
        [y30, <CamK key="b" dur={dur} keys={[K(y30, 1.0, 960, 540)]}>
          <Svg bg={<P n="64_fl" {...IN} grade="dim" />}>
            {cs.map((c, i) => i === 2 || i === 4 ? null : <FadeOut key={i} at={two - 10 + i * 2} frames={12}><C c={c} pose={1} x={260 + i * 230} y={FY - (i % 2) * 16} h={PH * (i % 2 ? 0.92 : 1)} e="worried" /></FadeOut>)}
            <C c={BV} pose={1} x={720} y={FY} e="solemn" />
            <C c={ED} pose={1} x={1180} y={FY - 16} h={PH * 0.92} e="solemn" />
          </Svg>
        </CamK>],
      ]} />
      <Year y="1920" at={0} until={y30} />
      <Big text="255" at={n255} until={y30} y={270} size={140} />
      <Year y="1930" at={y30} />
      <Big text="2" at={two} y={270} size={160} />
    </>);
  }, amb: WIND },

  /* ------------------------------------------------------------------------------------------- HAWAII */
  // 33  Hawaii, Hawaii, which in 1893 wasn't a state,  STATE TITLE (Honolulu).
  { a: ln(33), el: (t, dur) => <StateTitle st="hi" pin="honolulu" pinT={t(wd(33, "hawaii", 1))} date="1893" dateT={t(wd(33, "1893"))} dur={dur} q="none" />, amb: WIND },

  // 34  it was a kingdom.  The palace; a crown pops above it.
  { a: ln(34), el: (t, dur) => {
    const ki = t(wd(34, "kingdom"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ki, 1.06, 960, 480, 10)]}>
        <Svg bg={<P n="49_hi" {...IN} />}>
          <Pop at={ki - 2} x={960} y={140} s={1.1}><Crown /></Pop>
          <Row cs={[HSP]} xs={[300, 1620]} e="pleased" />
        </Svg>
      </CamK>
    );
  }, amb: BIRDS },

  // 35  January 17th, 1893.  The palace steps; a calendar page.
  { a: ln(35), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
      <Svg bg={<P n="49_hi" {...IN} />}>
        <Pop at={t(wd(35, "january"))} x={960} y={420} s={1.4}><Cal big="17" small="JANUARY" /></Pop>
      </Svg>
    </CamK>
    <Year y="1893" at={t(wd(35, "1893"))} />
  </>), amb: BIRDS },

  // 36-38  Queen Liliuokalani wants a new constitution that would return power to the monarchy and to native
  // Hawaiians.  The throne room: the queen holds her new constitution (name card); a sealed document pops on
  // "constitution"; Hawaiian supporters gather on the left on "native".
  { a: ln(36), el: (t, dur) => {
    const qu = t(wd(36, "queen")), co = t(wd(36, "constitution")), mo = t(wd(37, "monarchy")), na = t(wd(38, "native"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1250, 560), K(co + 10, 1.0, 960, 540, 12)]}>
        <Svg bg={<P n="54_hi" {...IN} />}>
          <C c={QLL} pose={4} x={1350} y={FY} e={[[0, "solemn"], [mo, "pleased"]]} talk={[co + 10, mo + 20]} gesture={8} />
          <Pop at={mo} x={1350} y={190} s={0.7}><Crown /></Pop>
          <At at={na}><Row cs={[HSP, HSP]} xs={[420, 640]} e="pleased" at={na} step={4} /></At>
        </Svg>
      </CamK>
      <Name name="Queen Liliuokalani" at={qu} until={co + 8} />
    </>);
  }, amb: ROOM },

  // 39-40  A group of mostly American and European businessmen, many tied to sugar, decide to stop her.  The office:
  // three businessmen; sugar sacks pop on "sugar"; on "stop" they turn angry and one points.
  { a: ln(39), el: (t, dur) => {
    const bu = t(wd(39, "businessmen")), su = t(wd(40, "sugar")), st = t(wd(40, "stop"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(st, 1.08, 960, 560, 8)]}>
        <Svg bg={<P n="56_hi" {...IN} />}>
          {[AG, DOLE, JDG].map((c, i) => <Swap key={c} t={i === 1 ? st : 99999} a={<C c={c} pose={1} x={[620, 960, 1300][i]} y={FY - (i % 2) * 14} e={[[0, "neutral"], [st + 4, "angry"]]} fx={[[st + 4, "squint"]]} at={bu - 10 + i * 3} />}
            b={<C c={c} pose={3} x={[620, 960, 1300][i]} y={FY - (i % 2) * 14} e="angry" fx="squint" />} />)}
          {[0, 1, 2].map((i) => <Pop key={i} at={su + i * 4} x={[260, 420, 1660][i]} y={860 + (i % 2) * 20} s={0.9}><Sack /></Pop>)}
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 41-43  The American minister, John L. Stevens, has Marines and sailors from the USS Boston come ashore, officially
  // to protect American lives.  Stevens in the office (name card); the harbor: the USS Boston, marines march up the
  // beach; on "protect" they stand in a line.
  { a: ln(41), el: (t, dur) => {
    const jo = t(wd(41, "john")), ma = t(wd(42, "marines")), bo = t(wd(42, "boston")), of = t(wd(43, "officially"));
    const w: [number, number] = [ma, of];
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.1, 1250, 560)]}>
          <Svg bg={<P n="56_hi" {...IN} />}>
            <C c={JLS} pose={3} x={1350} y={FY} flip e="solemn" talk={[jo + 20, ma]} gesture={8} />
          </Svg>
        </CamK>],
        [ma, <CamK key="b" dur={dur} keys={[K(ma, 1.0, 960, 540), K(of, 1.06, 960, 560, 12)]}>
          <Svg bg={<P n="55_hi" {...IN} />}>
            <Pop at={bo} x={1000} y={300} s={0.75}><Plaque t="USS BOSTON" /></Pop>
            {[0, 1, 2, 3, 4].map((i) => <Walker key={i} c={MAR} x={from(560 + i * 230, w, 1)} y={FY - (i % 2) * 16} h={PH * (i % 2 ? 0.94 : 1)} w={w} dir={1} e="solemn" />)}
          </Svg>
        </CamK>],
      ]} />
      <Name name="John L. Stevens" at={jo} until={ma} />
    </>);
  }, amb: WIND },

  // 44-45  With those troops nearby, the businessmen declare the monarchy over.  The palace: the marines on the left,
  // the businessmen on the right with their proclamation; the crown is slashed on "over".
  { a: ln(44), el: (t, dur) => {
    const tr = t(wd(44, "troops")), de = t(wd(45, "declare")), ov = t(wd(45, "over"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ov, 1.06, 960, 500, 8)]}>
        <Svg bg={<P n="49_hi" {...IN} />}>
          <Row cs={[MAR]} xs={[220, 420, 620]} e="solemn" at={tr - 6} step={3} />
          <Row cs={[AG, DOLE, JDG]} xs={[1300, 1500, 1700]} e="pleased" fx="squint" />
          <Pop at={de} x={960} y={420} s={1} rot={-4} drop><Paper title="PROCLAMATION" w={270} /></Pop>
          <Pop at={0} x={960} y={140} s={0.9}><Crown /></Pop>
          <g transform="translate(960 140)"><XSlash at={ov} s={0.9} /></g>
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(45, "declare", 44, 8), "paper", 0.1]] },

  // 46-48  The queen yields, but under protest, and only, she writes, "to the superior force of the United States of
  // America."  The throne room: the queen, solemn; on "writes" she holds her letter and her words appear in a bubble.
  { a: ln(46), el: (t, dur) => {
    const yi = t(wd(46, "yields")), pr = t(wd(46, "protest")), wr = t(wd(47, "writes")), to = t(ln(48));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 1250, 560), K(wr, 1.0, 1100, 540, 10)]}>
        <Svg bg={<P n="54_hi" {...IN} />}>
          <Swap t={wr} a={<C c={QLL} pose={1} x={1300} y={FY} e={[[0, "solemn"], [yi + 4, "worried"], [pr + 4, "angry"]]} fx={[[yi + 4, "sweat"]]} />}
            b={<C c={QLL} pose={4} x={1300} y={FY} e="solemn" talk={[to, dur]} />} />
          <Bubble x={1000} y={190} w={920} h={220} text="...TO THE SUPERIOR FORCE OF THE UNITED STATES OF AMERICA." tx={1260} ty={330} at={to} size={44} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 49  She expects Washington to put her back.  The US map: a dashed line from Hawaii to Washington; the queen on the
  // right, hopeful.
  { a: ln(49), el: (t, dur) => {
    const wa = t(wd(49, "washington")), ba = t(wd(49, "back"));
    const [hx, hy] = usCentroid("hi"), [dx, dy] = usCentroid("md");
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<USMap hl="hi" dim={0.1} />}>
          <Trace x0={hx} y0={hy} x1={dx} y1={dy} at={wa} frames={16} />
          <At at={wa + 14}><circle cx={dx} cy={dy} r={14} fill="#e0242b" stroke={INK} strokeWidth={4} /></At>
          <C c={QLL} pose={1} x={1640} y={1040} h={480} flip e={[[0, "solemn"], [ba, "pleased"]]} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 50-51  And President Grover Cleveland actually tries. He calls it an act of war and asks for her restoration.
  // Cleveland in front of the flag (name card); he speaks; "AN ACT OF WAR" in his bubble; a RESTORATION paper.
  { a: ln(50), el: (t, dur) => {
    const gr = t(wd(50, "grover")), tr = t(wd(50, "tries")), ac = t(wd(51, "act")), re = t(wd(51, "restoration"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1200, 560), K(tr, 1.0, 960, 540, 10)]}>
        <Svg bg={<Studio flag />}>
          <C c={CLE} pose={3} x={1120} y={FY} flip e={[[0, "solemn"], [ac, "angry"]]} talk={[t(ln(51)), dur]} gesture={10} />
          <Bubble x={700} y={170} w={560} h={150} text="AN ACT OF WAR." tx={1070} ty={400} at={ac} until={re} size={48} />
          <Pop at={re} x={600} y={480} s={1.1} rot={-4}><Paper title="RESTORATION" w={260} /></Pop>
        </Svg>
      </CamK>
      <Name name="Grover Cleveland" at={gr} until={tr + 6} />
    </>);
  }, amb: ROOM },

  // 52  The new government, led by Sanford Dole, simply says no.  Dole at his desk (name card); the RESTORATION paper
  // is slashed on "no".
  { a: ln(52), el: (t, dur) => {
    const sa = t(wd(52, "sanford")), si = t(wd(52, "simply")), no = t(wd(52, "no"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1250, 560), K(si, 1.0, 1000, 540, 10)]}>
        <Svg bg={<P n="56_hi" {...IN} />}>
          <C c={DOLE} pose={3} x={1350} y={FY} flip e={[[0, "solemn"], [no, "angry"]]} fx={[[no, "squint"]]} talk={[no - 4, no + 16]} />
          <At at={si}><Pop at={si} x={760} y={440} s={1.1} rot={-4}><Paper title="RESTORATION" w={260} /></Pop></At>
          <g transform="translate(760 440)"><XSlash at={no} s={1} /></g>
        </Svg>
      </CamK>
      <Name name="Sanford Dole" at={sa} until={si} />
    </>);
  }, amb: ROOM, sfx: [[sx(52, "no", 52, 2), "slash", 0.14]] },

  // 53-54  In 1895, after a failed uprising, the queen is arrested and forced to abdicate.  The palace in smoke;
  // then the queen held in the office between two officers; an ABDICATION paper on "abdicate".
  { a: ln(53), el: (t, dur) => {
    const fa = t(wd(53, "failed")), ar = t(wd(54, "arrested")), ab = t(wd(54, "abdicate"));
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540)]}>
          <Svg bg={<P n="49_hi" {...IN} grade="dusk" />}>
            <At at={fa}><Smoke x={700} y={420} s={1.6} n={6} c="#6b6460" /><Smoke x={1300} y={460} s={1.3} n={5} c="#6b6460" /></At>
            <Row cs={[HSP]} xs={[500, 720, 1240]} e={[[0, "angry"], [fa + 6, "worried"]]} fx={[[fa + 6, "sweat"]]} />
          </Svg>
        </CamK>],
        [ar - 4, <CamK key="b" dur={dur} keys={[K(ar - 4, 1.0, 960, 540), K(ab, 1.08, 960, 520, 10)]}>
          <Svg bg={<P n="56_hi" {...IN} grade="dim" />}>
            <C c={AG} pose={1} x={640} y={FY} e="solemn" fx="squint" />
            <C c={QLL} pose={1} x={960} y={FY} e="worried" fx="sweat" />
            <C c={JDG} pose={1} x={1280} y={FY} e="solemn" fx="squint" />
            <Pop at={ab} x={1590} y={430} s={1} rot={-4} drop><Paper title="ABDICATION" w={260} /></Pop>
          </Svg>
        </CamK>],
      ]} />
      <Year y="1895" at={t(wd(53, "1895"))} until={ar - 4} />
    </>);
  }, amb: WIND },

  // 55  In 1898, the United States annexes Hawaii.  The Hawaiian islands; the US flag rises over Honolulu.
  { a: ln(55), el: (t, dur) => {
    const an = t(wd(55, "annexes"));
    const [px, py] = cityAt("hi", "honolulu", 960, 600, 1300, 720);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(an, 1.08, px, py - 100, 14)]}>
        <Svg bg={<Water id="w-hi5" dim={0.1} />}>
          <StateShape st="hi" cx={960} cy={600} w={1300} h={720} fillAt={an} fill="#2f4a7a" />
          <Pop at={an} x={px} y={py + 20} s={0.8} drop><USFlag /></Pop>
        </Svg>
      </CamK>
      <Year y="1898" at={t(wd(55, "1898"))} />
    </>);
  }, amb: WIND },

  // 56  In 1993, Congress formally apologized, 100 years late.  Quill deadpan; the APOLOGY paper; a calendar runs to 100.
  { a: ln(56), el: (t, dur) => {
    const ap = t(wd(56, "apologized")), hu = t(wd(56, "100")), la = t(wd(56, "late"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(la, 1.08, 1000, 540, 10)]}>
        <Svg bg={<Studio dark={0.3} flag={false} />}>
          <Q2 pose="deadpan_wings_folded" x={560} y={QY} h={440} />
          <Pop at={ap} x={1120} y={460} s={1.2} rot={-4} drop><Paper title="APOLOGY" w={240} /></Pop>
          <Pop at={hu - 6} x={1500} y={470} s={1.1}><CalCount at={hu - 6} to={100} f1={la} /></Pop>
        </Svg>
      </CamK>
      <Year y="1993" at={t(wd(56, "1993"))} />
    </>);
  }, amb: ROOM, sfx: [[sx(56, "apologized", 56, 8), "paper", 0.1]] },

  /* ------------------------------------------------------------------------------------------- NORTH CAROLINA */
  // 57-58  North Carolina. And finally, back where we started, North Carolina.  STATE TITLE (Wilmington).
  { a: ln(57), el: (t, dur) => <StateTitle st="nc" pin="wilmington" pinT={t(wd(58, "started"))} dur={dur} q="none" />, amb: WIND },

  // 59-60  Wilmington, 1898, is the state's largest city, and it has a Black majority.  The street before the fire,
  // daylight: residents along the pavement, most of them Black.
  { a: ln(59), el: (t, dur) => {
    const la = t(wd(59, "largest")), ma = t(wd(60, "majority"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ma, 1.06, 960, 560, 12)]}>
        <Svg bg={<P n="51_nc" {...OUT} />}>
          {[BV, ED, FAR, BV, ED, BV, AG].map((c, i) => <C key={i} c={c} pose={1} x={240 + i * 240} y={FY - (i % 2) * 16} h={PH * (i % 2 ? 0.92 : 1)}
            recolor={i === 3 ? BV2 : undefined} e={[[0, "neutral"], [ma + 2 * i, "pleased"]]} at={la - 10 + i * 2} />)}
        </Svg>
      </CamK>
      <Year y="WILMINGTON, 1898" at={t(wd(59, "wilmington"))} />
    </>);
  }, amb: BIRDS },

  // 61-62  Black men serve as aldermen, police officers, and magistrates.  The chamber: three officials, a plaque pops
  // over each on his word.
  { a: ln(61), el: (t, dur) => {
    const al = t(wd(61, "aldermen")), po = t(wd(62, "police")), mg = t(wd(62, "magistrates"));
    const who: [string, number, string, number, Record<string, string> | undefined][] = [[BV, al, "ALDERMAN", 560, undefined], [ED, po, "POLICE", 960, undefined], [BV, mg, "MAGISTRATE", 1360, BV2]];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<P n="53_nc" {...IN} />}>
          {who.map(([c, at, lab, x, rc], i) => <g key={i}>
            <C c={c} pose={1} x={x} y={FY} recolor={rc} e={[[0, "neutral"], [at + 4, "pleased"]]} />
            <Pop at={at} x={x} y={330} s={0.75}><Plaque t={lab} /></Pop>
          </g>)}
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 63-64  That year, Democratic leaders run the state election on open white supremacy.  Waddell and the party men
  // at a rally, angry; election posters pop.
  { a: ln(63), el: (t, dur) => {
    const le = t(wd(63, "leaders")), el = t(wd(63, "election")), op = t(wd(64, "open"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(op, 1.08, 1100, 540, 10)]}>
        <Svg bg={<P n="51_nc" {...OUT} grade="dusk" />}>
          <Row cs={[AG, JDG]} xs={[1180, 1720]} e="angry" fx="squint" at={le} step={4} />
          <C c={WAD} pose={3} x={1460} y={FY - 10} flip e={[[0, "neutral"], [op, "angry"]]} fx={[[op, "vein"]]} talk={[le, dur]} gesture={10} at={le} />
          <Pop at={el} x={560} y={460} s={1.1} rot={-4} drop><Paper title="ELECTION 1898" w={270} /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: CROWD },

  // 65-66  Armed Red Shirts ride through Black neighborhoods to scare voters away.  The street: the Red Shirts march
  // in from the left; the residents on the right turn worried and leave.
  { a: ln(65), el: (t, dur) => {
    const sc = t(wd(66, "scare")), aw = t(wd(66, "away"));
    const w: [number, number] = [0, dur];
    const w2: [number, number] = [aw, dur + 30];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="51_nc" {...OUT} />}>
          {[0, 1, 2, 3].map((i) => <Walker key={i} c={RS} x={-140 - i * 220} y={FY - (i % 2) * 20} h={PH * (i % 2 ? 0.94 : 1)} w={w} dir={1} e="angry" fx="squint" />)}
          {[0, 1].map((i) => <Swap key={i} t={aw} a={<C c={[BV, ED][i]} pose={1} x={1420 + i * 220} y={FY - i * 14} flip e={[[0, "neutral"], [sc + 4, "worried"]]} fx={[[sc + 4, "sweat"]]} />}
            b={<Walker c={[BV, ED][i]} x={1420 + i * 220} y={FY - i * 14} w={w2} dir={1} e="worried" fx="sweat" />} />)}
        </Svg>
      </CamK>
    );
  }, amb: CROWD, sfx: [[0, "drums", 0.06]] },

  // 67-69  A former congressman, Alfred Moore Waddell, tells a crowd they'll choke the Cape Fear with carcasses if they
  // have to.  Waddell alone (name card); then he speaks to a crowd of Red Shirts, angry, the vein.
  { a: ln(67), el: (t, dur) => {
    const al = t(wd(67, "alfred")), te = t(wd(68, "tells")), ch = t(wd(68, "choke"));
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.12, 1250, 560)]}>
          <Svg bg={<P n="51_nc" {...OUT} grade="dusk" />}>
            <C c={WAD} pose={1} x={1350} y={FY} e="solemn" />
          </Svg>
        </CamK>],
        [te, <CamK key="b" dur={dur} keys={[K(te, 1.0, 960, 540), K(ch, 1.1, 1200, 540, 8)]}>
          <Svg bg={<P n="51_nc" {...OUT} grade="dusk" />}>
            <C c={WAD} pose={3} x={1400} y={FY} flip e={[[0, "angry"]]} fx={[[ch, "vein shout"]]} talk={[te, dur]} gesture={12} />
            <Row cs={[RS, FAR, RS, MIN]} xs={[260, 460, 660, 860]} e="angry" fx="squint" />
          </Svg>
        </CamK>],
      ]} />
      <Name name="Alfred Moore Waddell" at={al} until={te} />
    </>);
  }, amb: CROWD },

  // 70-73  The Democrats win the state, but Wilmington's city government isn't up for election until next year, so they
  // just take it.  North Carolina turns red on "win"; then the city chamber with its officials and an 1899 calendar;
  // on "take" the Red Shirts stride in.
  { a: ln(70), el: (t, dur) => {
    const wi = t(wd(70, "win")), ci = t(wd(71, "city")), ne = t(wd(72, "next")), ta = t(wd(73, "take"));
    const w: [number, number] = [ta - 16, ta + 14];
    return (
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 560)]}>
          <Svg bg={<Water id="w-nc5" dim={0.15} />}>
            <StateShape st="nc" cx={960} cy={600} w={1300} h={640} fillAt={wi} pin="wilmington" pinAt={2} />
          </Svg>
        </CamK>],
        [ci, <CamK key="b" dur={dur} keys={[K(ci, 1.0, 960, 560), K(ta, 1.06, 1000, 560, 8)]}>
          <Svg bg={<P n="53_nc" {...IN} grade="warm" />}>
            <C c={BV} pose={1} x={760} y={FY} e={[[0, "neutral"], [ta + 6, "surprised"]]} fx={[[ta + 6, "shock sweat"]]} />
            <C c={AG} pose={1} x={1000} y={FY} e={[[0, "neutral"], [ta + 8, "surprised"]]} fx={[[ta + 8, "shock sweat"]]} />
            <Pop at={ne} x={960} y={300} s={0.9}><Cal big="1899" small="ELECTION" /></Pop>
            {[0, 1].map((i) => <Walker key={i} c={RS} x={from(1420 + i * 220, w, -1)} w={w} dir={-1} e="angry" fx="squint" flipEnd />)}
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: ROOM },

  // 74-76  November 10th, Waddell leads the mob that burns the Daily Record, the city's Black-owned newspaper.  The
  // street: Waddell leads the Red Shirts in; the paper's sign; on "burns" the street is on fire; the newspaper.
  { a: ln(74), el: (t, dur) => {
    const le = t(wd(74, "leads")), bu = t(wd(75, "burns")), dr = t(wd(75, "daily"));
    const w: [number, number] = [0, bu];
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540), K(le, 1.05, 900, 560, 12)]}>
          <Svg bg={<P n="51_nc" {...OUT} />}>
            <Walker c={WAD} x={60} w={w} dir={1} e="angry" fx="squint" />
            {[0, 1, 2].map((i) => <Walker key={i} c={RS} x={-160 - i * 220} y={FY - ((i + 1) % 2) * 20} h={PH * ((i + 1) % 2 ? 0.94 : 1)} w={w} dir={1} e="angry" fx="squint" />)}
          </Svg>
        </CamK>],
        [bu, <CamK key="b" dur={dur} keys={[K(bu, 1.1, 800, 520), K(bu + 2, 1.0, 960, 540, 30, "inOut")]} shake={[[bu, 8, 5]]}>
          <Svg bg={<P n="50_nc" {...OUT} />}>
            <Fire x={300} y={420} s={1} seed={3} /><Fire x={620} y={400} s={1.1} seed={8} />
            <Smoke x={500} y={220} s={1.4} n={6} c="#3b3633" />
            <Glow x={500} y={600} r={700} c="#ff8a3c" o={0.3} id="nc75" flicker />
            <Pop at={dr} x={1450} y={460} s={1.2} rot={-5}><Paper title="DAILY RECORD" w={290} /></Pop>
          </Svg>
        </CamK>],
      ]} />
      <Year y="NOVEMBER 10, 1898" at={0} until={bu} />
    </>);
  }, amb: FIRE, sfx: [[sx(75, "burns", 74), "boom", 0.3]] },

  // 77  Then gunfire spreads through Black neighborhoods.  Dusk on the residential street: muzzle flashes far down the
  // road; residents run (left), worried.
  { a: ln(77), el: (t, dur) => {
    const gu = t(wd(77, "gunfire"));
    const w: [number, number] = [gu + 4, dur + 30];
    const fl = Array.from({ length: 8 }, (_, i) => gu + i * 7 + (i % 3) * 2);
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]} shake={fl.slice(0, 4).map((s) => [s, 3, 3] as [number, number, number])}>
        <Svg bg={<P n="51_nc" {...OUT} grade="dusk" />}>
          {fl.map((s, i) => <Muzzle key={i} x={1500 + (i % 3) * 120} y={620 + (i % 2) * 40} at={s} r={32} />)}
          {[0, 1, 2].map((i) => <Walker key={i} c={[BV, ED, BV][i]} x={1100 - i * 200} y={FY - (i % 2) * 16} w={w} dir={-1} e="worried" fx="shock sweat" />)}
        </Svg>
      </CamK>
    );
  }, amb: NIGHT, sfx: [[sx(77, "gunfire", 77), "gunburst", 0.25]] },

  // 78-80  The coroner counted 14 dead. A state commission later said it could have been as many as 60.  The dark
  // street; 14 icons go dark; on "60" the rest of 60 appear, faint.
  { a: ln(78), el: (t, dur) => {
    const fo = t(wd(78, "14")), si = t(wd(80, "60"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<P n="51_nc" {...OUT} grade="night" />}>
          <rect x={300} y={300} width={1320} height={580} rx={24} fill="#f4f1ea" opacity={0.9} stroke={INK} strokeWidth={6} />
          <Figures x={960} y={600} n={60} cols={15} gap={80} s={1.05} tint={[[14, fo, "#2b2726"], [60, si + 30, "#7a7470"]]} late={[14, si]} />
        </Svg>
      </CamK>
      <Big text="14" at={fo} until={si} y={150} size={150} />
      <Big text="UP TO 60" at={si} y={150} size={120} />
    </>);
  }, amb: NIGHT },

  // 81-82  By late afternoon, the mayor, aldermen, and police chief have been forced to resign.  The chamber (the
  // Part 1 framing): a clock; the elected officials walk out left on "forced"; Red Shirts on the right.
  { a: ln(81), el: (t, dur) => {
    const fo = t(wd(82, "forced"));
    const w: [number, number] = [fo, dur + 30];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(fo, 1.06, 900, 580, 10)]}>
        <Svg bg={<P n="53_nc" {...IN} grade="warm" />}>
          <Pop x={960} y={300} s={0.9}><Clock h0={3.6} h1={4.3} f0={0} f1={dur} r={70} /></Pop>
          <Swap t={fo} a={<>
            <C c={AG} pose={1} x={560} y={FY} e={[[0, "neutral"], [8, "worried"]]} />
            <C c={BV} pose={1} x={780} y={FY - 12} e={[[0, "neutral"], [12, "worried"]]} />
            <C c={PO} pose={1} x={1000} y={FY} e={[[0, "neutral"], [16, "worried"]]} />
          </>} b={<>
            <Walker c={AG} x={560} w={w} dir={-1} e="worried" fx="sweat" />
            <Walker c={BV} x={780} y={FY - 12} w={[w[0] + 4, w[1]]} dir={-1} e="worried" fx="sweat" />
            <Walker c={PO} x={1000} w={[w[0] + 8, w[1]]} dir={-1} e="worried" fx="sweat" />
          </>} />
          <C c={RS} pose={3} x={1420} y={FY} flip e="angry" fx={[[fo, "shout"]]} talk={[fo - 10, fo + 20]} gesture={6} />
          <C c={RS} pose={1} x={1660} y={FY + 6} e="angry" fx="squint" />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 83  The new board makes Waddell mayor.  Waddell at the bench; the MAYOR plaque; a push to his pleased face.
  { a: ln(83), el: (t, dur) => {
    const ma = t(wd(83, "mayor"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ma, 1.5, 1300, 540, 8)]}>
        <Svg bg={<P n="53_nc" {...IN} grade="warm" />}>
          <C c={WAD} pose={1} x={1300} y={FY} e={[[0, "solemn"], [ma, "pleased"]]} fx={[[ma, "grin squint"]]} />
          <Pop at={ma - 4} x={1300} y={340} s={0.7}><Plaque t="MAYOR" c="#5b2a2a" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 84-85  Black leaders and white allies are marched to the train station and banished.  The station: the leaders
  // walk right toward the train under guard; on "banished" the camera pulls back and they board.
  { a: ln(84), el: (t, dur) => {
    const ma = t(wd(85, "marched")), ba = t(wd(85, "banished"));
    const w: [number, number] = [0, dur + 20];
    return (
      <CamK dur={dur} keys={[K(0, 1.06, 900, 560), K(ba, 1.0, 960, 540, 14)]}>
        <Svg bg={<P n="52_nc" {...IN} grade="dusk" />}>
          {[0, 1, 2].map((i) => <Walker key={i} c={[BV, AG, ED][i]} x={540 - i * 220} y={FY - (i % 2) * 16} h={PH * (i % 2 ? 0.94 : 1)} w={w} dir={1} e="worried" fx="sweat" />)}
          <At at={ma - 6}>{[0, 1].map((i) => <Walker key={i} c={RS} x={-120 - i * 220} y={FY - (i % 2) * 18} w={[ma - 6, dur + 20]} dir={1} e="angry" fx="squint" />)}</At>
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 86-88  The federal government investigated. In 1900, it closed the files. No one was ever charged.  A federal agent
  // with the files; CASE CLOSED on "closed"; then the empty chamber.
  { a: ln(86), el: (t, dur) => {
    const cl = t(wd(87, "closed")), no = t(ln(88));
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.05, 1100, 560)]}>
          <Svg bg={<Studio dark={0.3} flag />}>
            <C c={AG} pose={1} x={1300} y={FY} e={[[0, "solemn"], [cl, "neutral"]]} />
            <Pop at={6} x={760} y={480} s={1.1}><Doc /></Pop>
            <Pop at={cl} x={760} y={480} s={1.2} rot={-5} drop><Paper title="CASE CLOSED" w={260} /></Pop>
          </Svg>
        </CamK>],
        [no, <CamK key="b" dur={dur} keys={[K(no, 1.0, 960, 540), K(no + 6, 1.05, 960, 520, Math.max(20, dur - no - 6))]}>
          <Svg bg={<P n="53_nc" {...IN} grade="dim" />} />
        </CamK>],
      ]} />
      <Year y="1900" at={t(wd(87, "1900"))} until={no} />
    </>);
  }, amb: ROOM },

  /* ------------------------------------------------------------------------------------------- OUTRO */
  // 89-90  So the final scoreboard, governors in trouble? 15 and a half.  Quill with his slate: 15 1/2.
  { a: ln(89), el: (t, dur) => {
    const sc = t(wd(89, "scoreboard")), fi = t(wd(90, "15"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(fi, 1.1, 960, 580, 8)]}>
        <Svg bg={<Studio />}>
          <Steps s={[[0, <Q2 key="a" pose="speaking_facing_right" x={960} y={QY} h={440} />], [sc, <Counter key="b" x={960} y={QY} h={440} from={15.5} to={15.5} at={fi} />]]} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(90, "15", 89), "ding", 0.08]] },

  // 91-92  Now, look at the darkest moments on this list. Wilmington, Hawaii, Ocoee, Tacoma.  The US map; each state
  // turns red on its name; Quill points.
  { a: ln(91), el: (t, dur) => {
    const wi = t(wd(92, "wilmington")), ha = t(wd(92, "hawaii")), oc = t(wd(92, "ocoee")) - 18, ta = t(wd(92, "tacoma")) + 8;
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<USMap red={[["nc", wi], ["hi", ha], ["fl", oc], ["wa", ta]]} dim={0.1} />}>
          <Q2 pose="speaking_facing_right" x={300} y={1100} h={360}><Pointer a={-30} len={150} /></Q2>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 93  Nobody was ever punished for any of them.  The four state tiles over an empty cell (bars open); Quill deadpan.
  { a: ln(93), el: (t, dur) => {
    const pu = t(wd(93, "punished"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(pu, 1.06, 1060, 540, 10)]}>
        <Svg bg={<Studio dark={0.3} flag={false} />}>
          <Tiles4 x={1200} y={300} at={0} />
          <g transform="translate(1200 640)"><rect x={-220} y={-160} width={440} height={320} rx={10} fill="#3b3a44" opacity={0.35} stroke={INK} strokeWidth={5} />
            {[-160, -80, 0, 80, 160].map((x) => <rect key={x} x={x - 8} y={-160} width={16} height={320} fill="#8a8f98" stroke={INK} strokeWidth={3} />)}</g>
          <At at={pu}><g transform="translate(1200 640)"><XSlash at={pu} s={1.1} /></g></At>
          <Q2 pose="deadpan_wings_folded" x={520} y={QY} h={440} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 94  That's the pattern.  Quill deadpan, push in.
  { a: ln(94), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(t(wd(94, "pattern")), 1.15, 860, 600, 8)]}>
      <Svg bg={<Studio dark={0.3} flag={false} />}>
        <Tiles4 x={1200} y={300} at={-20} />
        <Q2 pose="deadpan_wings_folded" x={760} y={QY} h={440} />
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 95-96  The scandals that ended in handcuffs? We remember.  Quill presents; a pair of handcuffs pops; a spotlight.
  { a: ln(95), el: (t, dur) => {
    const ha = t(wd(95, "handcuffs")), re = t(wd(96, "remember"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<Studio flag={false} />}>
          <At at={re}><Glow x={1250} y={520} r={320} c="#fff3c4" o={0.5} id="cuff" /></At>
          <Pop at={ha} x={1250} y={520} s={1.3}><Cuffs /></Pop>
          <Q2 pose="speaking_facing_right" x={600} y={QY} h={440} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 97-98  The ones where nobody paid? We mostly forgot.  The four state tiles fade to grey; Quill (pardon_plea).
  { a: ln(97), el: (t, dur) => {
    const fo = t(wd(98, "forgot"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(fo, 1.06, 1000, 540, 12)]}>
        <Svg bg={<Studio dark={0.25} flag={false} />}>
          <Tiles4 x={1200} y={420} at={0} grey={fo - 4} />
          <Q2 pose="pardon_plea" x={520} y={QY} h={440} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 99-100  North Carolina didn't officially investigate its coup until 2000.  The North Carolina map; the calendar
  // runs 1898 -> 2000.
  { a: ln(99), el: (t, dur) => {
    const co = t(wd(100, "coup")), yr = t(wd(100, "2000"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<Water id="w-nc5b" dim={0.2} />}>
          <StateShape st="nc" cx={760} cy={600} w={1000} h={520} pin="wilmington" pinAt={2} />
          <Pop at={co - 10} x={1500} y={520} s={1.4}><YearCount at={co - 10} f1={yr + 2} y0={1898} y1={2000} /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 101-102  And Alfred Moore Waddell? He stayed mayor until 1905.  Waddell at the bench, pleased (MAYOR); the
  // calendar runs to 1905; Quill deadpan on the left.
  { a: ln(101), el: (t, dur) => {
    const st = t(wd(102, "stayed")), yr = t(wd(102, "1905"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(yr, 1.06, 1000, 540, 10)]}>
        <Svg bg={<P n="53_nc" {...IN} grade="warm" />}>
          <C c={WAD} pose={1} x={1300} y={FY} e={[[0, "neutral"], [st, "pleased"]]} fx={[[st, "grin squint"]]} />
          <Pop at={2} x={1300} y={340} s={0.7}><Plaque t="MAYOR" c="#5b2a2a" /></Pop>
          <Pop at={st} x={960} y={330} s={0.9}><YearCount at={st} f1={yr + 2} y0={1898} y1={1905} /></Pop>
          <Q2 pose="deadpan_wings_folded" x={480} y={QY} h={400} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 103-104  If you'd pick a different moment for your state, tell me in the comments.  Quill in the studio with the
  // 50 state tiles; a comment bubble on "comments".
  { a: ln(103), el: (t, dur) => {
    const co = t(wd(104, "comments"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<Studio flag={false} />}>
          {STATES.map((s, i) => <g key={s} transform={`translate(${860 + (i % 10) * 96} ${130 + Math.floor(i / 10) * 96}) scale(0.88)`}><Tile t={s} c={i % 3 ? "#3c5a8a" : "#c8372d"} /></g>)}
          <Pop at={co} x={1290} y={760} s={1}><CommentIcon /></Pop>
          <Q2 pose="speaking_facing_right" x={440} y={QY} h={440} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(104, "comments", 103), "ding", 0.06]] },

  // 105-106  Next time, the vice presidents who couldn't stand their own presidents.  Two portraits turn their backs
  // on each other; Quill presents.
  { a: ln(105), el: (t, dur) => {
    const vp = t(wd(105, "vice")), st = t(wd(106, "stand"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<Studio flag={false} />}>
          <Pop at={vp} x={1100} y={420} s={1}><Portrait c="#3b3a44" /></Pop>
          <Pop at={vp + 6} x={1500} y={420} s={1}><Swap t={st} a={<Portrait c="#5b2a2a" flip />} b={<Portrait c="#5b2a2a" />} /></Pop>
          <At at={st}><Pop at={st} x={1300} y={240} s={0.9}><g><circle r={34} fill="#e0242b" stroke={INK} strokeWidth={5} /><path d="M-14 -4 L-4 -18 M4 -18 L14 -4 M-10 10 L10 10" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g></Pop></At>
          <Q2 pose="speaking_facing_right" x={520} y={QY} h={440} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 107-108  I'm Quill. See you there.  Quill to camera in the studio, push in.
  { a: ln(107), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(t(wd(108, "see")), 1.12, 960, 600, 10)]}>
      <Svg bg={<Studio />}>
        <Q2 pose="speaking_facing_right" x={960} y={QY} h={460} />
      </Svg>
    </CamK>
  ), amb: ROOM },
];

/** helicopter flying in from x0 to x1 between f0 and f1, bobbing */
function HeliPath({ f0, f1, x0, x1, y }: { f0: number; f1: number; x0: number; x1: number; y: number }) {
  const f = useCurrentFrame();
  const x = interpolate(f, [f0, f1], [x0, x1], CL), b = Math.sin(f / 7) * 6;
  return <g transform={`translate(${x} ${y + b}) scale(-0.8 0.8)`}><Heli /></g>;
}
/** the satchel falling from the helicopter to the roof */
function FallingSatchel({ at, x, y0, y1 }: { at: number; x: number; y0: number; y1: number }) {
  const f = useCurrentFrame();
  if (f < at || f > at + 14) return null;
  const y = interpolate(f, [at, at + 14], [y0, y1], CL);
  return <g transform={`translate(${x} ${y}) rotate(${(f - at) * 8})`}><Satchel /></g>;
}

export const DUSD5 = D;
export const USD5_DURATION = epDuration(D);
export const USDPart5: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS_USD5} noAudio={noAudio} />;
