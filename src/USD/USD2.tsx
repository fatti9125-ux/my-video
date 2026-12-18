import React from "react";
import { interpolate, useCurrentFrame, Easing, AbsoluteFill } from "remotion";
import { Episode, epDuration, makeAlign, type Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Arch, QMarks } from "../Thanksgiving3/Kit";
import { CamK, type CK } from "../WHD/WKit";
import { MONTSERRAT } from "../fonts";
import {
  Ballot, BallotBox, Bars, Burst, C, Cal, Chair, CL, Clock, Counter, Doc, Gavel, GavelHit, Glow, INK, Money, MoneyBag,
  Move, Name, Paper, PH, Plate, type PlateN, Pop, Q, Smoke, Tile,
} from "./UKit";
import { walkX } from "./VChar";
import DATA from "./ep/usd2.json";
import { Battle, Block3D, Bubble, Cap, Chart, Pointer, StateShape, Water } from "./MG";
import { DimAt, Peek, StateTitle, Studio, Tally, Walker } from "./USD1";

/**
 * "Every US State's Darkest Political Moment", PART 2 (master VO 5:05.3-9:32.7): New York, Connecticut, New Mexico
 * (+ the Wyoming tease), Maryland, Illinois, Alaska, Wisconsin, South Carolina, New Jersey, Tennessee and Idaho.
 * Every state name opens on its painted state map (StateTitle); the user's own pack characters with Agent-Flappy fx;
 * Quill as presenter / peeker / companion. From "people get hurt" (South Carolina) on: serious, no comic SFX.
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const AL = makeAlign(D);
const ln = AL.ln, wd = AL.wd;
const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
const FY = 1010, QY = 1018;
const sx = (i: number, w: string, base: number, d = 0, n = 0) => Math.round((wd(i, w, n) - ln(base)) * 30) + d;

const TW = "william_boss_tweed", HAY = "t_frank_hayes", FAL = "albert_fall", AGN = "spiro_agnew", KER = "otto_kerner", DWK = "dan_walker",
  RYN = "george_ryan", BLA = "rod_blagojevich", OBA = "barack_obama", TRU = "donald_trump", STV = "ted_stevens", MCC = "joseph_mccarthy",
  WEL = "joseph_welch", BRK = "preston_brooks", SUM = "charles_sumner", BUR = "aaron_burr", HAM = "alexander_hamilton", CAR = "edward_carmack",
  COO = "duncan_cooper", STE = "frank_steunenberg", BBH = "big_bill_haywood", DAR = "clarence_darrow", AG = "federal_agent", JDG = "court_judge",
  ED = "black_newspaper_editor", BV = "black_voter", VOT = "voter_at_polls", FAR = "depression_farmer", MIN = "coal_miner", NG = "national_guardsman",
  PO = "police_officer";
const LEG = (i: number) => [AG, JDG, ED][((i % 3) + 3) % 3];

const IN = { z: 1.25, cy: 1000 }, OUT = { z: 1.15, cy: 1080 };
const P: React.FC<{ n: PlateN; z?: number; cx?: number; cy?: number; grade?: "warm" | "night" | "dusk" | "fire" | "cold" | "sepia" | "dim"; children?: React.ReactNode }> = (p) => <Plate {...p} />;
const ROOM: [string, number][] = [["room", 0.08]];
const WIND: [string, number][] = [["wind", 0.06]];
const CROWD: [string, number][] = [["crowd", 0.1]];
const BIRDS: [string, number][] = [["birds", 0.07]];

/* ---------------------------------------------------------------------------------------------- props */
/** a name plate / sign sized to its text */
const Plaque: React.FC<{ t: string; c?: string }> = ({ t, c = "#3c5a8a" }) => {
  const w = 40 + t.length * 30;
  return <g><rect x={-w / 2} y={-40} width={w} height={80} rx={12} fill={c} stroke={INK} strokeWidth={5} />
    <text y={15} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={44} fill="#fff">{t}</text></g>;
};
const Teapot: React.FC = () => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d="M-120 -10 Q-190 -40 -200 -120 Q-170 -70 -110 -60" fill="#d9d2c4" />
    <path d="M110 -70 Q180 -60 170 0 Q160 40 110 30" fill="none" strokeWidth={16} />
    <path d="M-130 0 Q-140 -120 0 -130 Q140 -120 130 0 Q120 70 0 72 Q-120 70 -130 0 Z" fill="#e8e1d3" />
    <ellipse cx={0} cy={-128} rx={70} ry={16} fill="#cfc6b4" /><circle cx={0} cy={-150} r={16} fill="#cfc6b4" />
    <path d="M-100 -20 Q0 -4 100 -20" fill="none" stroke="#3c5a8a" strokeWidth={10} />
  </g>
);
const Gift: React.FC<{ c?: string }> = ({ c = "#c8372d" }) => (
  <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <rect x={-60} y={-60} width={120} height={110} fill={c} /><rect x={-70} y={-84} width={140} height={30} fill={c} />
    <rect x={-12} y={-84} width={24} height={134} fill="#ffd35a" />
    <path d="M0 -84 Q-50 -130 -40 -90 Q-20 -84 0 -84 Q50 -130 40 -90 Q20 -84 0 -84" fill="#ffd35a" />
  </g>
);
const Cane: React.FC = () => (
  <g><path d="M0 0 L0 -260 Q0 -300 -36 -300 Q-66 -300 -66 -268" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
    <path d="M0 0 L0 -260 Q0 -300 -36 -300 Q-66 -300 -66 -268" fill="none" stroke="#8a5a2c" strokeWidth={11} strokeLinecap="round" />
    <circle cx={0} cy={-150} r={9} fill="#e0b85a" stroke={INK} strokeWidth={3} /></g>
);
const Half: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 10], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.6)) });
  return (
    <g>
      <circle r={170} fill="#f0e2bd" stroke={INK} strokeWidth={8} />
      <path d="M0 -170 A170 170 0 0 1 0 170 Z" fill="#e0383d" stroke={INK} strokeWidth={8} transform={`translate(${p * 40} 0)`} />
      <line x1={0} y1={-170} x2={0} y2={170} stroke={INK} strokeWidth={8} />
    </g>
  );
};
/** a wired microphone + headphones on a desk (wiretap) */
const Headset: React.FC = () => (
  <g stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round">
    <path d="M-60 0 Q-60 -80 0 -80 Q60 -80 60 0" strokeWidth={10} />
    <rect x={-80} y={-14} width={34} height={50} rx={12} fill="#3b3a44" /><rect x={46} y={-14} width={34} height={50} rx={12} fill="#3b3a44" />
  </g>
);
/** sound waves radiating (phone / wiretap) */
const Waves: React.FC<{ x: number; y: number; at?: number; dir?: 1 | -1 }> = ({ x, y, at = 0, dir = 1 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  return <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>{[0, 1, 2].map((i) => {
    const r = 30 + (((f + i * 6) % 18) / 18) * 70;
    return <path key={i} d={`M${r * 0.7} ${-r * 0.7} A${r} ${r} 0 0 1 ${r * 0.7} ${r * 0.7}`} fill="none" stroke="#3c5a8a" strokeWidth={7} strokeLinecap="round" opacity={1 - r / 110} />;
  })}</g>;
};
/** dark-teal year chip at the top centre (references: years top-centre) */
const Year: React.FC<{ y: string; at?: number; until?: number }> = ({ y, at = 0, until }) => <Cap text={y} at={at} until={until} pos="top" />;
/** big red jagged hit (violence: red spiky splat 4-5 f) */
const Hit: React.FC<{ x: number; y: number; at: number; r?: number }> = ({ x, y, at, r = 120 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 5) return null;
  const N = 14, pts: string[] = [];
  for (let i = 0; i < N * 2; i++) { const a = (i / (N * 2)) * Math.PI * 2, rr = i % 2 ? r * 0.45 : r * (0.9 + ((i * 37) % 7) / 20); pts.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`); }
  return <path d={`M${pts.join(" L")} Z`} fill="#e0242b" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
};
/** calendar counting up from 1 to `to` */
function CalCount({ at, to, f1, small = "YEARS" }: { at: number; to: number; f1: number; small?: string }) {
  const f = useCurrentFrame();
  const n = Math.max(1, Math.round(interpolate(f, [at, f1], [1, to], CL)));
  return <Cal big={String(n)} small={small} />;
}

/* ================================================================================================= SHOTS */
export const SHOTS_USD2: Shot[] = [
  /* ------------------------------------------------------------------------------------------- NEW YORK */
  // 0  New York, New York, 1870s.  STATE TITLE (pin: New York City).
  { a: 0, el: (t, dur) => <StateTitle st="ny" pin="nyc" pinT={t(wd(0, "new", 1))} date="1870s" dateT={t(wd(0, "1870s"))} dur={dur} q="peek" />, amb: WIND },

  // 1  Boss Tweed's ring runs the city.  The courthouse street: Tweed with his cash, two cronies grinning; Quill side-eye.
  { a: ln(1), el: (t, dur) => {
    const tw = t(wd(1, "tweed's")), ri = t(wd(1, "ring")), ci = t(wd(1, "city"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ci, 1.25, 1250, 520, 8)]}>
        <Svg bg={<P n="11_ny" {...OUT} />}>
          {[0, 1].map((i) => <C key={i} c={LEG(i)} pose={1} x={1500 + i * 190} y={FY - i * 12} h={PH * 0.95} at={ri + i * 3} e="pleased" fx={[[ri + i * 3, "grin"]]} />)}
          <C c={TW} pose={4} x={1230} y={FY} e={[[0, "pleased"]]} fx={[[0, "grin"], [ci, "grin squint"]]} gesture={6} />
          <Q2 pose="nervous_side_glance" x={420} y={QY} at={ci - 2} />
        </Svg>
      </CamK>
      <Name name="Boss Tweed" at={tw} until={ci - 2} />
    </>);
  }, amb: CROWD },

  // 2-3  A courthouse budgeted at $250,000 ends up costing about 13 million.  Quill the presenter with his pointer:
  // the cost chart's red arrow shoots up; Tweed grins beside the easel; money drops on "million".
  { a: ln(2), el: (t, dur) => {
    const bu = t(wd(2, "budgeted")), co = t(wd(3, "costing")), mi = t(wd(3, "million"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(mi, 1.12, 1060, 500, 8)]}>
        <Svg bg={<P n="11_ny" {...OUT} grade="dim" />}>
          <Chart x={1060} y={400} w={860} h={520} pts={[[0, 0.06], [0.45, 0.12], [0.7, 0.5], [1, 0.97]]} labels={["$250K", "", "", "$13M"]} title="COURTHOUSE COST" at={co - 4} frames={Math.max(12, mi - co + 4)} />
          <Steps s={[[0, <Q2 key="a" pose="speaking_facing_right" x={300} y={1080} h={380}><Pointer a={-26} len={160} /></Q2>],
            [mi + 4, <Q2 key="b" pose="startled_recoil" x={300} y={1080} h={380} talk={false} />]]} />
          <Pop at={bu} x={1650} y={940} s={1.1}><MoneyBag /></Pop>
          {[0, 1, 2].map((i) => <Pop key={i} at={mi + i * 4} x={1480 + i * 130} y={1000} drop s={1.2}><Money n={5} /></Pop>)}
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(3, "costing", 2), "whoosh", 0.1], [sx(3, "million", 2, 8), "thud", 0.12]] },

  // 4  Tweed flees to Spain,  Tweed hurries off with his money bag, sweating; a ship horn? no: a SPAIN tag on the dock.
  { a: ln(4), el: (t, dur) => {
    const sp = t(wd(4, "spain"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="11_ny" {...OUT} />}>
          <Walker c={TW} x={500} w={[0, dur + 20]} dir={1} e="worried" fx="sweat" />
          <Pop at={sp} x={1560} y={330} s={1}><Plaque t={"SPAIN \u2192"} c="#c8a22d" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: CROWD },

  // 5  where he's recognized from a political cartoon.  The real Thomas Nast cartoon ("Who stole the people's
  // money?"), archive treatment, pushing in on Tweed.
  { a: ln(5), el: (t, dur) => <Arch src="tweed_nast" dur={dur} mode="doc" focus={[22, 45]} zoom={[1, 1.18]} />, amb: ROOM, sfx: [[0, "paper", 0.1]] },

  // 6  His worst enemy wasn't a prosecutor, it was a cartoonist.  Tweed close-up shouting at the newspaper cartoon
  // (spiky bubble: his real line "STOP THEM DAMNED PICTURES!"); Quill peeks, sweating.
  { a: ln(6), el: (t, dur) => {
    const pr = t(wd(6, "prosecutor")), ca = t(wd(6, "cartoonist"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ca, 1.35, 1000, 540, 6)]} shake={[[ca + 2, 6, 6]]}>
        <Svg bg={<P n="11_ny" {...OUT} />}>
          <C c={JDG} pose={5} x={560} y={FY} at={pr} until={ca} e="worried" fx="qm" />
          <Pop at={ca} x={560} y={760} s={1.1} rot={-8}><Paper title="HARPER'S" w={260} /></Pop>
          <C c={TW} pose={3} x={1180} y={FY} flip e={[[0, "neutral"], [ca, "angry"]]} talk={[ca, dur]} gesture={10} fx={[[0, "frown"], [ca, "shout vein"]]} />
          <Bubble x={640} y={370} w={560} h={190} text="STOP THEM DAMNED PICTURES!" tx={1090} ty={560} at={ca + 2} spiky red size={46} />
        </Svg>
      </CamK>
      <Peek at={ca + 6} />
    </>);
  }, amb: CROWD, sfx: [[sx(6, "cartoonist", 6, 2), "sub_thump", 0.2]] },

  /* ------------------------------------------------------------------------------------------- CONNECTICUT */
  // 7  Connecticut, Connecticut, 1940.  STATE TITLE (Waterbury).
  { a: ln(7), el: (t, dur) => <StateTitle st="ct" pin="waterbury" pinT={t(wd(7, "connecticut", 1))} date="1940" dateT={t(wd(7, "1940"))} dur={dur} q="point" />, amb: WIND },

  // 8-9  T. Frank Hayes is mayor of Waterbury and lieutenant governor at the same time.  His office: two name plates
  // pop either side of him (MAYOR / LT. GOV.); on "same time" he grins, Quill side-eye.
  { a: ln(8), el: (t, dur) => {
    const ha = t(wd(8, "hayes")), ma = t(wd(8, "mayor")), li = t(wd(9, "lieutenant")), sa = t(wd(9, "same"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(sa, 1.35, 1250, 520, 8)]}>
        <Svg bg={<P n="12_ct" {...IN} />}>
          <C c={HAY} pose={1} x={1250} y={FY} e={[[0, "neutral"], [sa, "pleased"]]} fx={[[sa, "grin blush"]]} gesture={8} />
          <Pop at={ma} x={990} y={330} s={0.9} rot={-6}><Plaque t="MAYOR" /></Pop>
          <Pop at={li} x={1520} y={330} s={0.9} rot={6}><Plaque t="LT. GOV." c="#c8372d" /></Pop>
          <Q2 pose="nervous_side_glance" x={460} y={QY} at={sa} />
        </Svg>
      </CamK>
      <Name name="T. Frank Hayes" at={ha} until={ma} />
    </>);
  }, amb: ROOM },

  // 10-11  He's convicted in a conspiracy to defraud the city of over a million dollars.  Gavel on "convicted" (shock,
  // sweat, close-up), money bags on "million".
  { a: ln(10), el: (t, dur) => {
    const cv = t(wd(10, "convicted")), de = t(wd(11, "defraud")), mi = t(wd(11, "million"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(cv, 2.0, 1150, 560, 5), K(de, 1.0, 960, 540, 10)]} shake={[[cv + 1, 6, 6]]}>
        <Svg bg={<P n="12_ct" {...IN} />}>
          <C c={HAY} pose={4} x={1150} y={FY} e={[[0, "pleased"], [cv, "surprised"]]} fx={[[0, "grin"], [cv, "shock sweat"], [de + 10, "gasp sweat tremble"]]} />
          <GH x={620} y={520} at={cv} s={1.2} />
          {[0, 1, 2].map((i) => <Pop key={i} at={mi + i * 4} x={1450 + i * 120} y={980} drop s={1}><MoneyBag /></Pop>)}
        </Svg>
      </CamK>
    </>);
  }, amb: ROOM, sfx: [[sx(10, "convicted", 10), "sub_thump", 0.25], [sx(11, "million", 10, 8), "thud", 0.12]] },

  // 12  Lieutenant governors count as half.  Quill presents a pie: one half pulls away, red.
  { a: ln(12), el: (t, dur) => {
    const ha = t(wd(12, "half"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<Studio flag={false} />}>
          <g transform="translate(1240 470)"><Half at={ha - 6} /></g>
          <Q2 pose="speaking_facing_right" x={600} y={QY} h={420}><Pointer a={-30} len={170} /></Q2>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 13  Counter, six and a half.  Hayes sulks beside Quill's slate: 6 -> 6½.
  { a: ln(13), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="12_ct" {...IN} />}>
        <C c={HAY} x={640} y={FY} e="solemn" fx="sulk gloom" />
        <Counter x={1240} y={QY} h={440} from={6} to={6.5} at={t(wd(13, "half"))} />
      </Svg>
    </CamK>
  ), amb: ROOM, sfx: [[sx(13, "half", 13), "ding", 0.12]] },

  /* ------------------------------------------------------------------------------------------- NEW MEXICO */
  // 14  New Mexico, New Mexico.  STATE TITLE (Santa Fe).
  { a: ln(14), el: (t, dur) => <StateTitle st="nm" pin="santafe" pinT={t(wd(14, "new", 1))} dur={dur} q="side" />, amb: WIND },

  // 15-17  Former Senator Albert Fall becomes interior secretary and leases the Teapot Dome oil reserve to oil men
  // who'd handed him a fortune.  The oil field: Fall with an oil can; a giant teapot rock pops; two oil men walk in
  // with money bags; Fall grins.
  { a: ln(15), el: (t, dur) => {
    const fa = t(wd(15, "fall")), se = t(wd(15, "secretary")), te = t(wd(16, "teapot")), oi = t(wd(17, "oil")), fo = t(wd(17, "fortune"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(te, 1.0, 960, 500, 8), K(fo, 1.25, 1150, 540, 8)]}>
        <Svg bg={<P n="13_nm" {...OUT} />}>
          <Pop at={te} x={860} y={560} s={0.9}><Teapot /></Pop>
          <C c={FAL} pose={4} x={1250} y={FY} e={[[0, "neutral"], [se, "pleased"]]} fx={[[se, "grin"], [fo, "grin squint blush"]]} />
          {[0, 1].map((i) => <C key={i} c={LEG(i * 2)} pose={1} x={470 + i * 170} y={FY - i * 10} at={oi + i * 3} e="pleased" fx="grin" />)}
          <Pop at={fo} x={1050} y={860} s={1}><MoneyBag /></Pop>
        </Svg>
      </CamK>
      <Name name="Albert Fall" at={fa} until={se} />
    </>);
  }, amb: WIND, sfx: [[sx(16, "teapot", 15), "pop", 0.1]] },

  // 18-19  In 1929, he's the first cabinet member imprisoned for crimes in office.  The cell: bars drop on
  // "imprisoned"; Fall cries; Quill peeks.
  { a: ln(18), el: (t, dur) => {
    const im = t(wd(18, "imprisoned"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(im + 6, 1.5, 960, 520, 8)]} shake={[[im, 6, 6]]}>
        <Svg bg={<P n="61_il" {...IN} />}>
          <C c={FAL} pose={1} x={960} y={FY} e={[[0, "worried"], [im + 4, "worried"]]} fx={[[0, "sweat"], [im + 4, "cry"]]} />
          <Bars x0={700} x1={1220} y0={280} y1={FY + 20} at={im} />
        </Svg>
      </CamK>
      <Year y="1929" at={t(wd(18, "1929"))} />
      <Peek at={im + 8} />
    </>);
  }, amb: ROOM, sfx: [[sx(18, "imprisoned", 18), "clang", 0.2]] },

  // 20-21  Teapot Dome is in Wyoming.  Wyoming has its own problems.  STATE TITLE Wyoming (pin: Teapot Dome); Quill
  // deadpan.
  { a: ln(20), el: (t, dur) => <StateTitle st="wy" pin="teapot" pinT={t(wd(20, "wyoming"))} dur={dur} q="side" />, amb: WIND },

  /* ------------------------------------------------------------------------------------------- MARYLAND */
  // 22  Maryland, Maryland.  STATE TITLE (Annapolis).
  { a: ln(22), el: (t, dur) => <StateTitle st="md" pin="annapolis" pinT={t(wd(22, "maryland", 1))} dur={dur} q="peek" />, amb: WIND },

  // 23-25  Former governor Spiro Agnew is vice president when prosecutors find contractor cash payments that they said
  // continued into his vice presidency.  The VP office: Agnew smug; the agent walks in on "prosecutors"; envelopes of
  // cash pop round Agnew; he's shocked and sweating.
  { a: ln(23), el: (t, dur) => {
    const ag = t(wd(23, "agnew")), vi = t(wd(23, "vice")), pr = t(wd(24, "prosecutors")), ca = t(wd(24, "cash")), co = t(wd(25, "continued"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ca, 1.0, 960, 540, 8), K(co, 1.6, 1300, 520, 8)]}>
        <Svg bg={<P n="14_md" {...IN} />}>
          <C c={AGN} pose={1} x={1300} y={FY} flip e={[[0, "pleased"], [ca + 4, "surprised"]]} fx={[[0, "grin"], [ca + 4, "shock sweat"], [co, "gasp sweat tremble"]]} />
          <C c={AG} pose={3} x={460} y={FY} at={pr} e="angry" fx="squint" />
          {[[1100, 380], [1500, 400], [1180, 700], [1460, 720]].map(([x, y], i) => <Pop key={i} at={ca + i * 3} x={x} y={y} s={0.8} rot={i * 9 - 12}><Money n={3} w={130} /></Pop>)}
          <Pop at={vi} x={1660} y={860} s={0.8}><Chair c="#2f4a7a" /></Pop>
        </Svg>
      </CamK>
      <Name name="Spiro Agnew" at={ag} until={pr} side="left" />
    </>);
  }, amb: ROOM, sfx: [[sx(24, "cash", 23), "pop", 0.1]] },

  // 26  In 1973, he pleads no contest to tax evasion and resigns.  Agnew, hands on head, sulks out the door.
  { a: ln(26), el: (t, dur) => {
    const pl = t(wd(26, "pleads")), re = t(wd(26, "resigns"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 960, 540), K(re, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="14_md" {...IN} />}>
          <Swap t={re} a={<C c={AGN} pose={5} x={1000} y={FY} e="worried" fx={[[0, "sweat"], [pl, "cry"]]} />}
            b={<Walker c={AGN} x={1000} w={[re, dur + 20]} dir={-1} e="solemn" fx="sulk gloom" />} />
          <Pop at={re} x={1500} y={520} s={1}><Paper title="RESIGN" w={240} /></Pop>
          <Q2 pose="deadpan_wings_folded" x={1600} y={QY} h={360} at={re + 4} />
        </Svg>
      </CamK>
      <Year y="1973" at={t(wd(26, "1973"))} />
    </>);
  }, amb: ROOM },

  // 27  Counter, seven and a half.
  { a: ln(27), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="14_md" {...IN} />}>
        <C c={AGN} x={640} y={FY} e="solemn" fx="sulk gloom" />
        <Counter x={1240} y={QY} h={440} from={6.5} to={7.5} at={t(wd(27, "half"))} />
      </Svg>
    </CamK>
  ), amb: ROOM, sfx: [[sx(27, "half", 27), "ding", 0.12]] },

  /* ------------------------------------------------------------------------------------------- ILLINOIS */
  // 28-29  Illinois, plenty of states have had one governor go to prison.  STATE TITLE (Springfield).
  { a: ln(28), el: (t, dur) => <StateTitle st="il" pin="springfield" pinT={t(wd(28, "illinois")) + 6} dur={dur} q="point" />, amb: WIND },

  // 30  Illinois has had four.  The prison corridor: four governors drop into the cells one after another; Quill
  // recoils on "four".
  { a: ln(30), el: (t, dur) => {
    const fo = t(wd(30, "four"));
    const G = [KER, DWK, RYN, BLA];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]} shake={[[fo + 8, 6, 6]]}>
        <Svg bg={<P n="61_il" {...IN} />}>
          {G.map((c, i) => <Pop key={c} at={fo - 6 + i * 4} x={420 + i * 300} y={FY - (i % 2) * 10} drop s={1}><C c={c} x={0} y={0} h={PH * 0.92} e="worried" fx="sweat" /></Pop>)}
          <Bars x0={260} x1={1660} y0={330} y1={FY + 20} at={fo + 8} />
          <Block3D text="4" x={1690} y={300} size={200} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(30, "four", 30, 8), "clang", 0.2]] },

  // 31-33  Otto Kerner, Democrat. Convicted in 1973 over a racetrack stock deal from his time as governor.
  { a: ln(31), el: (t, dur) => {
    const cv = t(wd(32, "convicted")), ra = t(wd(32, "racetrack"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(cv, 1.8, 1260, 540, 5), K(ra, 1.0, 960, 540, 10)]} shake={[[cv + 1, 6, 6]]}>
        <Svg bg={<P n="15_il" {...IN} />}>
          <C c={KER} pose={4} x={1260} y={FY} e={[[0, "neutral"], [cv, "surprised"]]} fx={[[cv, "shock sweat"], [ra + 8, "sweat frown"]]} />
          <Pop at={0} x={1560} y={360} s={0.8}><Tile t="D" c="#3c5a8a" /></Pop>
          <GH x={900} y={500} at={cv} s={1.1} />
          <Pop at={ra} x={720} y={560} s={1.2} rot={-6}><Paper title="RACETRACK STOCK" w={300} /></Pop>
        </Svg>
      </CamK>
      <Name name="Otto Kerner" at={0} until={cv} />
      <Year y="1973" at={t(wd(32, "1973"))} until={ra + 30} />
    </>);
  }, amb: ROOM, sfx: [[sx(32, "convicted", 31), "sub_thump", 0.22]] },

  // 34-36  Dan Walker, Democrat. Pleaded guilty to bank fraud in 1987 after leaving office.
  { a: ln(34), el: (t, dur) => {
    const gu = t(wd(35, "guilty")), ba = t(wd(35, "bank"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(gu, 1.7, 1260, 540, 6), K(ba + 12, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="15_il" {...IN} grade="warm" />}>
          <Swap t={gu} a={<C c={DWK} pose={1} x={1260} y={FY} e="neutral" />} b={<C c={DWK} pose={5} x={1260} y={FY} e="worried" fx="sweat cry" />} />
          <Pop at={0} x={1560} y={360} s={0.8}><Tile t="D" c="#3c5a8a" /></Pop>
          <Pop at={ba} x={700} y={560} s={1.2} rot={5}><Paper title="BANK FRAUD" w={280} /></Pop>
        </Svg>
      </CamK>
      <Name name="Dan Walker" at={0} until={gu} />
      <Year y="1987" at={t(wd(35, "1987"))} />
    </>);
  }, amb: ROOM },

  // 37-38  George Ryan, Republican. Convicted of corruption in 2006.  Ryan in the cell; bars drop on "convicted".
  { a: ln(37), el: (t, dur) => {
    const cv = t(wd(38, "convicted"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(cv + 4, 1.45, 1200, 520, 6)]} shake={[[cv, 6, 6]]}>
        <Svg bg={<P n="61_il" {...IN} />}>
          <C c={RYN} pose={1} x={1200} y={FY} e={[[0, "neutral"], [cv + 4, "surprised"]]} fx={[[cv + 4, "shock sweat"]]} />
          <Pop at={0} x={1500} y={360} s={0.8}><Tile t="R" c="#c8372d" /></Pop>
          <Bars x0={960} x1={1460} y0={300} y1={FY + 20} at={cv} />
        </Svg>
      </CamK>
      <Name name="George Ryan" at={0} until={cv} />
      <Year y="2006" at={t(wd(38, "2006"))} />
    </>);
  }, amb: ROOM, sfx: [[sx(38, "convicted", 37), "clang", 0.2]] },

  // 39-40  And then Rod Blagojevich, Democrat. December, 2008.  He swaggers in, grinning.
  { a: ln(39), el: (t, dur) => {
    const ro = t(wd(39, "rod")), de = t(wd(40, "december"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(de, 1.3, 1260, 520, 10)]}>
        <Svg bg={<P n="15_il" {...IN} />}>
          <Walker c={BLA} x={1700} w={[0, ro + 30]} dir={-1} end={1} e="pleased" fx="grin" />
          <Pop at={ro + 30} x={1560} y={360} s={0.8}><Tile t="D" c="#3c5a8a" /></Pop>
        </Svg>
      </CamK>
      <Name name="Rod Blagojevich" at={ro + 30} until={de} />
      <Cap text="DECEMBER 2008" at={de} />
    </>);
  }, amb: ROOM },

  // 41-43  Barack Obama has just been elected president, which leaves his Senate seat empty.  In Illinois, the
  // governor picks the replacement.  Obama waves and walks out; the red Senate chair stays; Blagojevich steps up and
  // points at it, grinning.
  { a: ln(41), el: (t, dur) => {
    const ob = t(wd(41, "obama")), el = t(wd(41, "elected")), le = t(wd(42, "leaves")), em = t(wd(42, "empty")), go = t(wd(43, "governor"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(go, 1.15, 1000, 540, 10)]}>
        <Svg bg={<P n="15_il" {...IN} />}>
          <Pop at={0} x={860} y={FY - 20} s={1.1}><Chair /></Pop>
          <Glow x={860} y={800} r={240} c="#ffe27a" o={0.4} id="seat" />
          <Swap t={le} a={<C c={OBA} pose={1} x={1200} y={FY} e={[[0, "neutral"], [el, "pleased"]]} fx={[[el, "grin"]]} gesture={8} />}
            b={<Walker c={OBA} x={1200} w={[le, dur + 30]} dir={-1} e="pleased" />} />
          <Walker c={BLA} x={from(1650, [0, go + 4], -1)} w={[0, go + 4]} dir={-1} end={3} flipEnd e="pleased" fx={[[0, "grin"], [go + 4, "grin squint"]]} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 44  Federal agents are already recording Blagojevich's calls.  The wiretap office: two agents with headsets, the
  // tape machines rolling, sound waves.
  { a: ln(44), el: (t, dur) => {
    const re = t(wd(44, "recording"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(re, 1.25, 960, 540, 10)]}>
        <Svg bg={<P n="60_il" {...IN} />}>
          <C c={AG} pose={4} x={700} y={FY} e="solemn" fx="squint" />
          <C c={AG} pose={1} x={1240} y={FY} flip e="solemn" />
          <g transform={`translate(1240 ${FY - PH * 0.82})`}><Headset /></g>
          <Waves x={1000} y={560} at={re} />
          <Waves x={920} y={560} at={re} dir={-1} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(44, "recording", 44), "click", 0.12]] },

  // 45-47  They hear him call the seat "golden". He's not planning to give it away for nothing.  Blagojevich on the
  // phone, talking, the chair glowing gold; spiky bubble with his real words; a price tag on the seat.
  { a: ln(45), el: (t, dur) => {
    const se = t(wd(45, "seat")), go = t(wd(46, "golden")), no = t(wd(47, "nothing"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(go, 1.25, 1100, 520, 8), K(no, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="15_il" {...IN} />}>
          <Glow x={620} y={780} r={300} c="#ffd84a" o={0.6} id="gold" />
          <Pop at={se} x={620} y={FY - 20} s={1.1}><Chair c="#d8a520" /></Pop>
          <C c={BLA} pose={4} x={1180} y={FY} flip e={[[0, "pleased"]]} talk={[0, dur]} gesture={10} fx={[[0, "grin"], [go, "shout"], [no, "grin squint"]]} />
          <Bubble x={1100} y={240} w={760} h={170} text="I'VE GOT THIS THING AND IT'S... GOLDEN!" tx={1150} ty={380} at={go - 6} until={no} spiky size={40} />
          <Pop at={no} x={620} y={560} s={1.2} rot={-10}><Money n={4} /></Pop>
        </Svg>
      </CamK>
      <Peek at={no + 4} />
    </>);
  }, amb: ROOM, sfx: [[sx(46, "golden", 45), "ding", 0.1]] },

  // 48  He's arrested that month.  Agent and policeman march in; Blagojevich, hands on head, shocked.
  { a: ln(48), el: (t, dur) => {
    const ar = t(wd(48, "arrested"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ar + 6, 1.3, 1200, 520, 6)]} shake={[[ar + 4, 6, 6]]}>
        <Svg bg={<P n="15_il" {...IN} />}>
          <Swap t={ar + 4} a={<C c={BLA} pose={1} x={1250} y={FY} e="pleased" fx="grin" />} b={<C c={BLA} pose={5} x={1250} y={FY} e="surprised" fx="shock sweat tremble" />} />
          <C c={PO} pose={3} x={560} y={FY} e="angry" fx="squint" />
          <C c={AG} pose={1} x={320} y={FY - 10} e="solemn" />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(48, "arrested", 48, 4), "sub_thump", 0.22]] },

  // 49  The state Senate removes him 59 to nothing.  Senators raise their hands; the tally board 59 - 0; Blagojevich
  // sulks.
  { a: ln(49), el: (t, dur) => {
    const re = t(wd(49, "removes")), n59 = t(wd(49, "59"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(n59, 1.1, 960, 520, 8)]}>
        <Svg bg={<P n="15_il" {...IN} grade="dim" />}>
          {[0, 1, 2].map((i) => <C key={i} c={LEG(i)} pose={i === 1 ? 3 : 5} x={300 + i * 190} y={FY - (i % 2) * 12} e="angry" fx={[[re, "shout"]]} />)}
          <Pop at={re - 4} x={1020} y={300} s={1}><Tally x={0} y={0} a="YES" b="NO" na="59" nb="0" win="a" /></Pop>
          <C c={BLA} pose={1} x={1500} y={FY} flip e={[[0, "worried"], [n59, "solemn"]]} fx={[[0, "sweat"], [n59, "sulk gloom"]]} />
        </Svg>
      </CamK>
    );
  }, amb: CROWD, sfx: [[sx(49, "59", 49), "whack", 0.12]] },

  // 50-51  In 2011, a federal jury convicts him and he gets 14 years.  The cell: bars drop; the calendar counts to 14.
  { a: ln(50), el: (t, dur) => {
    const cv = t(wd(50, "convicts")), fo = t(wd(51, "14"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(fo, 1.2, 1060, 520, 8)]} shake={[[cv, 6, 6]]}>
        <Svg bg={<P n="61_il" {...IN} />}>
          <C c={BLA} pose={1} x={960} y={FY} e={[[0, "worried"], [fo, "worried"]]} fx={[[0, "sweat"], [fo, "cry"]]} />
          <Bars x0={700} x1={1220} y0={300} y1={FY + 20} at={cv} />
          <Pop at={fo - 8} x={1450} y={400} s={1.1}><CalCount at={fo - 8} to={14} f1={fo + 8} /></Pop>
        </Svg>
      </CamK>
      <Year y="2011" at={t(wd(50, "2011"))} />
    </>);
  }, amb: ROOM, sfx: [[sx(50, "convicts", 50), "clang", 0.2]] },

  // 52-53  President Trump commuted the sentence in 2020 and pardoned him in 2025.  Trump walks in with a paper; the
  // bars lift on "commuted"; the sealed pardon on "pardoned"; Blagojevich beams.
  { a: ln(52), el: (t, dur) => {
    const tr = t(wd(52, "trump")), cm = t(wd(52, "commuted")), pa = t(wd(53, "pardoned"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(pa, 1.15, 1000, 520, 8)]}>
        <Svg bg={<P n="61_il" {...IN} />}>
          <C c={BLA} pose={1} x={960} y={FY} e={[[0, "worried"], [cm + 4, "pleased"]]} fx={[[0, "sweat"], [cm + 4, "grin"], [pa + 4, "grin blush"]]} />
          <Move f0={cm} f1={cm + 14} dy={-900}><Bars x0={700} x1={1220} y0={300} y1={FY + 20} at={-99} /></Move>
          <Walker c={TRU} x={from(1450, [0, tr + 34], -1)} w={[0, tr + 34]} dir={-1} end={4} e="pleased" fx="grin" />
          <Pop at={pa} x={1250} y={420} s={1.1}><Doc /></Pop>
        </Svg>
      </CamK>
      <Name name="Donald Trump" at={tr} until={cm} side="left" />
      <Year y="2025" at={pa} />
      <Year y="2020" at={t(wd(52, "2020"))} until={pa} />
    </>);
  }, amb: ROOM, sfx: [[sx(52, "commuted", 52), "whoosh", 0.1], [sx(53, "pardoned", 52), "paper", 0.1]] },

  // 54  Four governors, both parties.  The four in a row with their D / D / R / D chips; Quill deadpan.
  { a: ln(54), el: (t, dur) => {
    const bo = t(wd(54, "both"));
    const G: [string, string, string][] = [[KER, "D", "#3c5a8a"], [DWK, "D", "#3c5a8a"], [RYN, "R", "#c8372d"], [BLA, "D", "#3c5a8a"]];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="61_il" {...IN} />}>
          {G.map(([c, p, col], i) => <g key={c}><C c={c} x={360 + i * 300} y={FY - (i % 2) * 10} h={PH * 0.92} e="solemn" fx="gloom" /><Pop at={bo + i * 3} x={360 + i * 300} y={330} s={0.75}><Tile t={p} c={col} /></Pop></g>)}
          <Q2 pose="deadpan_wings_folded" x={1680} y={QY} h={340} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 55  Counter, 11 and a half.
  { a: ln(55), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="61_il" {...IN} />}>
        <C c={BLA} x={640} y={FY} e="solemn" fx="sulk" />
        <Counter x={1240} y={QY} h={440} from={7.5} to={11.5} at={t(wd(55, "11"))} pose="scoreboard_celebration" />
      </Svg>
    </CamK>
  ), amb: ROOM, sfx: [[sx(55, "11", 55), "ding", 0.12]] },

  /* ------------------------------------------------------------------------------------------- ALASKA */
  // 56  Alaska, Alaska, 2008.  STATE TITLE (Anchorage).
  { a: ln(56), el: (t, dur) => <StateTitle st="ak" pin="anchorage" pinT={t(wd(56, "alaska", 1))} date="2008" dateT={t(wd(56, "2008"))} dur={dur} q="point" />, amb: WIND },

  // 57-58  Senator Ted Stevens is convicted of hiding gifts on his disclosure forms, then narrowly loses reelection.
  // The snowy courthouse: gavel on "convicted"; gifts pop behind his back; on "loses" he sulks.
  { a: ln(57), el: (t, dur) => {
    const te = t(wd(57, "ted")), cv = t(wd(57, "convicted")), gi = t(wd(57, "gifts")), fo = t(wd(58, "forms")), lo = t(wd(58, "loses"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(cv, 1.7, 1250, 540, 5), K(gi + 8, 1.0, 960, 540, 10)]} shake={[[cv + 1, 6, 6]]}>
        <Svg bg={<P n="16_ak" {...OUT} grade="cold" />}>
          <C c={STV} pose={1} x={1250} y={FY} e={[[0, "neutral"], [cv, "surprised"], [lo, "solemn"]]} fx={[[cv, "shock sweat"], [gi + 8, "sweat"], [lo, "sulk gloom"]]} />
          <GH x={860} y={500} at={cv} s={1.1} />
          {[[1500, 900, "#c8372d"], [1620, 930, "#3c5a8a"], [1560, 790, "#5a8a3c"]].map(([x, y, c], i) => <Pop key={i} at={gi + i * 3} x={x as number} y={y as number} s={0.9}><Gift c={c as string} /></Pop>)}
          <Pop at={fo} x={700} y={600} s={1.1} rot={-6}><Paper title="DISCLOSURE" w={260} /></Pop>
          <Pop at={lo} x={600} y={940} s={1}><BallotBox /></Pop>
        </Svg>
      </CamK>
      <Name name="Ted Stevens" at={te} until={cv} />
    </>);
  }, amb: WIND, sfx: [[sx(57, "convicted", 57), "sub_thump", 0.22], [sx(57, "gifts", 57), "pop", 0.1]] },

  // 59-61  Then the justice department admits its prosecutors withheld evidence. A judge throws out the conviction.
  // The prosecutor, hands on head, sweating, an EVIDENCE file pops from behind him; the judge bangs his gavel and the
  // conviction paper flies off; Stevens grins.
  { a: ln(59), el: (t, dur) => {
    const ad = t(wd(59, "admits")), ev = t(wd(60, "evidence")), ju = t(wd(61, "judge")), th = t(wd(61, "throws"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ad, 1.5, 620, 540, 6), K(ju, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="16_ak" {...OUT} grade="cold" />}>
          <Swap t={ad} a={<C c={AG} pose={1} x={620} y={FY} e="solemn" />} b={<C c={AG} pose={5} x={620} y={FY} e="worried" fx="sweat blush tremble" />} />
          <Pop at={ev} x={360} y={620} s={1.1} rot={-8}><Paper title="EVIDENCE" w={240} /></Pop>
          <C c={JDG} pose={4} x={1100} y={FY} at={ju - 4} e={[[0, "angry"]]} fx="squint" />
          <GH x={1100} y={400} at={th} s={0.9} />
          <Move f0={th} f1={th + 14} dx={900} dy={-400}><Pop at={ju} x={1330} y={300} s={1}><Paper title="GUILTY" w={160} /></Pop></Move>
          <C c={STV} pose={1} x={1560} y={FY} flip e={[[0, "worried"], [th + 4, "pleased"]]} fx={[[th + 4, "grin"]]} />
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(61, "throws", 59), "swish", 0.12]] },

  // 62  Here, the dark part was the prosecution.  The plate dims; Quill (pointer) points out the sweating prosecutor.
  { a: ln(62), el: (t, dur) => {
    const da = t(wd(62, "dark")), pr = t(wd(62, "prosecution"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(pr, 1.3, 1100, 540, 8)]}>
        <Svg bg={<P n="16_ak" {...OUT} grade="night" />}>
          <DimAt at={da} to={0.35} />
          <Glow x={1250} y={640} r={300} c="#fff4c0" o={0.45} id="spot" />
          <C c={AG} pose={5} x={1250} y={FY} flip e="worried" fx="sweat blush" />
          <Q2 pose="speaking_facing_right" x={760} y={QY} h={360}><Pointer a={-14} len={170} /></Q2>
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  /* ------------------------------------------------------------------------------------------- WISCONSIN */
  // 63  Wisconsin, Wisconsin.  STATE TITLE (Appleton, McCarthy's home).
  { a: ln(63), el: (t, dur) => <StateTitle st="wi" pin="appleton" pinT={t(wd(63, "wisconsin", 1))} dur={dur} q="peek" />, amb: WIND },

  // 64-66  Senator Joseph McCarthy spends four years accusing people of being communists, often without evidence.
  // The hearing room: McCarthy shouts and points; the accused gasp; on "evidence" he waves his list, red ?s pop.
  { a: ln(64), el: (t, dur) => {
    const jo = t(wd(64, "joseph")), ac = t(wd(65, "accusing")), co = t(wd(65, "communists")), wi = t(wd(66, "without"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(co, 1.6, 1320, 520, 6), K(wi, 1.0, 960, 540, 10)]}>
        <Svg bg={<P n="17_wi" {...IN} />}>
          {[ED, BV, FAR].map((c, i) => <C key={c} c={c} pose={i === 1 ? 5 : 1} x={240 + i * 185} y={FY - (i % 2) * 12} at={ac - 2} e={[[0, "neutral"], [ac + 4 + i * 2, "surprised"]]} fx={[[ac + 4 + i * 2, "shock sweat"]]} />)}
          <Swap t={wi} a={<C c={MCC} pose={3} x={1300} y={FY} flip e={[[0, "neutral"], [ac, "angry"]]} talk={[ac, wi]} gesture={10} fx={[[ac, "shout vein"]]} />}
            b={<C c={MCC} pose={4} x={1300} y={FY} e="angry" fx="squint" />} />
          <QMarks x={1300} y={300} at={wi + 4} />
        </Svg>
      </CamK>
      <Name name="Joseph McCarthy" at={jo} until={ac} side="left" />
    </>);
  }, amb: ROOM, sfx: [[sx(66, "without", 64, 4), "boing", 0.1]] },

  // 67  Careers end.  The accused turn grey and sulk; McCarthy grins.
  { a: ln(67), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
      <Svg bg={<P n="17_wi" {...IN} grade="dim" />}>
        {[ED, BV, FAR].map((c, i) => <C key={c} c={c} pose={1} x={240 + i * 185} y={FY - (i % 2) * 12} e="solemn" fx="sulk gloom" />)}
        <C c={MCC} pose={4} x={1300} y={FY} e="pleased" fx="grin squint" />
      </Svg>
    </CamK>
  ), amb: ROOM },

  // 68  Then he goes after the army on live TV.  The real 1954 televised hearing photo (archive).
  { a: ln(68), el: (t, dur) => <Arch src="welch" dur={dur} mode="doc" sepia={0.2} focus={[62, 30]} zoom={[1, 1.15]} />, amb: ROOM, sfx: [[0, "shutter", 0.1]] },

  // 69  Have you no sense of decency, sir?  Army counsel Joseph Welch, finger raised, says it (bubble); McCarthy
  // shocked, facing him.
  { a: ln(69), el: (t, dur) => {
    const de = t(wd(69, "decency"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(de, 1.2, 760, 460, 8)]}>
        <Svg bg={<P n="17_wi" {...IN} />}>
          <C c={WEL} pose={3} x={620} y={FY} e={[[0, "solemn"], [de, "angry"]]} talk={[0, dur]} gesture={8} fx={[[de, "squint"]]} />
          <Bubble x={720} y={190} w={840} h={170} text="HAVE YOU NO SENSE OF DECENCY, SIR?" tx={640} ty={340} at={0} size={42} />
          <C c={MCC} pose={1} x={1360} y={FY} flip e={[[0, "angry"], [de + 4, "surprised"]]} fx={[[de + 4, "shock sweat"]]} />
        </Svg>
      </CamK>
    </>);
  }, amb: ROOM },

  // 70  The Senate condemns him, 67 to 22.  BATTLE SCREEN: the Senate vs McCarthy; "SENATE used CONDEMN!";
  // McCarthy's HP drains and he faints.
  { a: ln(70), el: (t, dur) => {
    const co = t(wd(70, "condemns")), n = t(wd(70, "67"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]} shake={[[co + 2, 8, 7]]}>
        <Svg bg={<rect width={1920} height={1080} fill="#cfe9c4" />}>
          <Battle a="SENATE" b="JOE McCARTHY" hpA={[[0, 1], [co + 2, 0.75]]} hpB={[[0, 1], [co + 2, 0.08]]} menuAt={0} menuUntil={co} menuName="VOTE"
            text={[[0, "What will the\nSENATE do?"], [co, "SENATE used CONDEMN!\nIt's super effective!"], [n, "67 to 22...\nJOE McCARTHY fainted!"]]}>
            {[0, 1, 2].map((i) => <C key={i} c={LEG(i)} pose={i === 1 ? 3 : 1} x={330 + i * 190} y={1010 + (i % 2) * 10} h={480} e="angry" fx={[[co, "shout"]]} />)}
            <Swap t={n} a={<C c={MCC} pose={1} x={1420} y={610} h={420} flip e={[[0, "pleased"], [co, "surprised"]]} fx={[[0, "grin"], [co + 2, "shock sweat tremble"]]} />}
              b={<C c={MCC} pose={1} x={1420} y={610} h={420} flip rot={-70} e="solemn" fx="xeyes" />} />
            <Swap t={co} a={null} b={<Block3D text="CONDEMN!" x={860} y={330} size={120} />} />
          </Battle>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(70, "condemns", 70), "sub_thump", 0.25]] },

  /* ------------------------------------------------------------------------------------------- SOUTH CAROLINA */
  // 71  South Carolina.  STATE TITLE (Columbia), no mascot: the tone turns.
  { a: ln(71), el: (t, dur) => <StateTitle st="sc" pin="columbia" pinT={t(wd(71, "carolina"))} dur={dur} q="none" />, amb: WIND },

  // 72  From here on, people get hurt.  The studio goes dark; Quill, serious (pardon plea), under a single spotlight.
  { a: ln(72), el: (t, dur) => {
    const hu = t(wd(72, "hurt"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(hu, 1.25, 960, 600, 12, "inOut")]}>
        <Svg bg={<Studio flag={false} dark={0.55} />}>
          <Glow x={960} y={620} r={380} c="#fff4d0" o={0.5} id="spot72" />
          <Swap t={hu} a={<Q2 pose="speaking_facing_right" x={960} y={QY} h={440} />} b={<Q2 pose="pardon_plea" x={960} y={QY} h={440} />} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 73  South Carolina, 1856.  The US Senate chamber; Sumner at his desk with his book.
  { a: ln(73), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
      <Svg bg={<P n="18_sc" {...IN} />}>
        <C c={SUM} pose={4} x={1250} y={FY} e="neutral" />
      </Svg>
    </CamK>
    <Cap text="1856" at={t(wd(73, "1856"))} />
  </>), amb: ROOM },

  // 74-76  Congressman Preston Brooks walks into the Senate and beats anti-slavery Senator Charles Sumner
  // unconscious with a cane.  Brooks walks in with his cane, angry; Sumner turns; on "beats" red hits + shake, Sumner
  // goes down.
  { a: ln(74), el: (t, dur) => {
    const pb = t(wd(74, "preston")), wa = t(wd(74, "walks")), be = t(wd(75, "beats")), su = t(wd(75, "charles")), un = t(wd(76, "unconscious"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(be, 1.45, 1100, 560, 5), K(un, 1.0, 960, 540, 6)]} shake={[[be, 6, 9], [be + 8, 6, 9], [un, 6, 8]]}>
        <Svg bg={<P n="18_sc" {...IN} />}>
          <Walker c={BRK} x={from(1000, [0, be - 2])} w={[0, be - 2]} dir={1} end={4} e="angry" fx={[[0, "frown"], [be - 2, "shout vein"]]} />
          <Swap t={un} a={<C c={SUM} pose={4} x={1250} y={FY} flip e={[[0, "neutral"], [be, "surprised"]]} fx={[[be, "shock"]]} />}
            b={<C c={SUM} pose={1} x={1560} y={FY - 40} rot={-80} e="solemn" fx="squint" />} />
          <Hit x={1200} y={560} at={be} />
          <Hit x={1260} y={600} at={be + 8} r={100} />
          <Hit x={1230} y={540} at={un} r={110} />
        </Svg>
      </CamK>
      <Name name="Preston Brooks" at={pb} until={be - 6} />
      <Name name="Charles Sumner" at={su} until={un} side="left" />
    </>);
  }, amb: ROOM, sfx: [[sx(75, "beats", 74), "whack", 0.3], [sx(75, "beats", 74, 8), "whack", 0.25], [sx(76, "unconscious", 74), "whack", 0.25]] },

  // 77  Sumner needs over three years to return.  His empty Senate chair; the calendar counts 1 -> 3 years.
  { a: ln(77), el: (t, dur) => {
    const th = t(wd(77, "three"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(dur, 1.1, 960, 560, dur)]}>
        <Svg bg={<P n="18_sc" {...IN} grade="dim" />}>
          <Pop at={0} x={960} y={FY - 30} s={1.3}><Chair c="#2f4a7a" /></Pop>
          <Pop at={th - 10} x={1400} y={420} s={1.2}><CalCount at={th - 10} to={3} f1={th + 6} /></Pop>
          <Q2 pose="pardon_plea" x={480} y={QY} h={360} talk={false} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 78-79  Brooks resigns and is promptly reelected. Supporters mail him new canes.  Brooks smug; ballots fly in on
  // "reelected"; canes rain down on "canes".
  { a: ln(78), el: (t, dur) => {
    const re = t(wd(78, "reelected")), ca = t(wd(79, "canes"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ca, 1.15, 960, 560, 10)]}>
        <Svg bg={<P n="18_sc" {...IN} />}>
          <C c={BRK} pose={4} x={960} y={FY} e={[[0, "neutral"], [re, "pleased"]]} fx={[[re, "grin"], [ca, "grin blush"]]} />
          {[0, 1, 2, 3].map((i) => <Pop key={i} at={re + i * 3} x={420 + i * 120} y={400 + (i % 2) * 80} s={0.7} rot={i * 14 - 20}><Ballot /></Pop>)}
          {[0, 1, 2, 3, 4].map((i) => <Pop key={i} at={ca + i * 4} x={1260 + i * 90} y={FY - 10} drop s={0.9} rot={i * 7 - 14}><Cane /></Pop>)}
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(79, "canes", 78, 8), "wood_crack", 0.12]] },

  /* ------------------------------------------------------------------------------------------- NEW JERSEY */
  // 80  New Jersey, New Jersey, July 11th, 1804.  STATE TITLE (Weehawken).
  { a: ln(80), el: (t, dur) => <StateTitle st="nj" pin="weehawken" pinT={t(wd(80, "new", 1))} date="JULY 11, 1804" dateT={t(wd(80, "july"))} dur={dur} q="none" />, amb: WIND },

  // 81-82  The sitting vice president, Aaron Burr, shoots Alexander Hamilton in a duel at Weehawken.  The dueling
  // ground at dawn: Burr (pistol) left, Hamilton right facing him; on "shoots" the muzzle blast, smoke, Hamilton hit.
  { a: ln(81), el: (t, dur) => {
    const bu = t(wd(81, "aaron")), sh = t(wd(82, "shoots")), ha = t(wd(82, "alexander")), du = t(wd(82, "duel"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.55, 560, 560), K(ha - 6, 1.55, 1400, 560, 6), K(du + 8, 1.0, 960, 540, 12)]} shake={[[sh, 6, 8]]}>
        <Svg bg={<P n="19_nj" {...OUT} grade="dusk" />}>
          <C c={BUR} pose={4} x={540} y={FY} e={[[0, "solemn"], [sh, "angry"]]} fx={[[sh, "squint"]]} />
          <Burst x={720} y={680} at={sh} r={70} c="#e0242b" />
          <Smoke x={720} y={660} s={0.7} n={4} />
          <Swap t={du + 8} a={<C c={HAM} pose={1} x={1400} y={FY} flip e={[[0, "solemn"], [ha, "surprised"]]} fx={[[ha, "shock"]]} />}
            b={<C c={HAM} pose={1} x={1250} y={FY - 40} flip rot={80} e="solemn" fx="squint" />} />
          <Hit x={1390} y={700} at={ha} r={80} />
        </Svg>
      </CamK>
      <Name name="Aaron Burr" at={bu} until={ha - 6} side="right" />
      <Name name="Alexander Hamilton" at={ha + 2} until={du + 8} side="left" />
    </>);
  }, amb: BIRDS, sfx: [[sx(82, "shoots", 81), "pistol", 0.4]] },

  // 83  Hamilton dies the next day.  Hamilton on the grass, the dawn dimmed; the calendar flips to JULY 12.
  { a: ln(83), el: (t, dur) => {
    const ne = t(wd(83, "next"));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 1300, 640), K(dur, 1.2, 1300, 640, dur)]}>
        <Svg bg={<P n="19_nj" {...OUT} grade="dusk" />}>
          <C c={HAM} pose={1} x={1250} y={FY - 40} flip rot={80} e="solemn" fx="squint" />
          <DimAt at={0} to={0.3} />
          <Pop at={ne} x={900} y={420} s={1.1}><Cal big="12" small="JULY" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: BIRDS },

  // 84-85  Burr is indicted for murder in two states, never tried and goes back to presiding over the Senate.  New
  // York and New Jersey fill red on "two states"; then the Senate chamber: Burr presiding, gavel in hand; Quill deadpan.
  { a: ln(84), el: (t, dur) => {
    const tw = t(wd(84, "two")), ne = t(wd(85, "never")), pr = t(wd(85, "presiding"));
    return (
      <Steps s={[[0, (
        <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
          <Svg bg={<Water id="w84" />}>
            <StateShape st="ny" cx={620} cy={560} w={720} h={600} fillAt={tw} />
            <StateShape st="nj" cx={1380} cy={560} w={420} h={640} fillAt={tw + 4} />
            <C c={BUR} pose={5} x={980} y={FY} h={420} e="worried" fx={[[0, "sweat"]]} />
          </Svg>
        </CamK>
      )], [ne, (
        <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(pr, 1.25, 960, 520, 10)]}>
          <Svg bg={<P n="18_sc" {...IN} />}>
            <C c={BUR} pose={1} x={960} y={FY} e={[[0, "neutral"], [pr, "pleased"]]} fx={[[pr, "grin"]]} />
            <Pop at={pr} x={1140} y={560} s={0.9} rot={-20}><Gavel /></Pop>
            <Q2 pose="deadpan_wings_folded" x={1580} y={QY} h={360} at={pr + 4} />
          </Svg>
        </CamK>
      )]]} />
    );
  }, amb: ROOM },

  /* ------------------------------------------------------------------------------------------- TENNESSEE */
  // 86  Tennessee, Tennessee, 1908.  STATE TITLE (Nashville).
  { a: ln(86), el: (t, dur) => <StateTitle st="tn" pin="nashville" pinT={t(wd(86, "tennessee", 1))} date="1908" dateT={t(wd(86, "1908"))} dur={dur} q="none" />, amb: WIND },

  // 87-88  Former Senator Edward Carmack is shot dead on a Nashville street in a political feud.  The street: Carmack
  // with his newspaper (left, unflipped), Cooper's side angry (right); shot, red hit, he falls.
  { a: ln(87), el: (t, dur) => {
    const ed = t(wd(87, "edward")), sh = t(wd(87, "shot")), fe = t(wd(88, "feud"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.5, 600, 560), K(sh - 6, 1.0, 960, 540, 6), K(sh, 1.3, 840, 560, 5), K(fe, 1.0, 960, 540, 12)]} shake={[[sh, 6, 8]]}>
        <Svg bg={<P n="20_tn" {...OUT} />}>
          <Swap t={sh + 4} a={<C c={CAR} pose={4} x={700} y={FY} e={[[0, "angry"], [sh, "surprised"]]} fx={[[sh, "shock"]]} />}
            b={<C c={CAR} pose={1} x={900} y={FY - 40} rot={-82} e="solemn" fx="squint" />} />
          <C c={COO} pose={3} x={1400} y={FY} flip e="angry" fx={[[0, "frown"], [sh, "shout vein"]]} />
          <Burst x={1250} y={640} at={sh} r={60} c="#e0242b" />
          <Hit x={700} y={800} at={sh + 1} r={90} />
          <Swap t={sh} a={null} b={<Smoke x={1240} y={630} s={0.6} n={3} />} />
        </Svg>
      </CamK>
      <Name name="Edward Carmack" at={ed} until={sh - 6} side="left" />
    </>);
  }, amb: CROWD, sfx: [[sx(87, "shot", 87), "pistol", 0.4]] },

  // 89-91  Duncan Cooper is convicted. Within an hour of the state Supreme Court upholding it, the governor, his old
  // friend, pardons him.  Gavel on "convicted"; the clock spins an hour; the governor hands him the pardon; Cooper
  // grins.
  { a: ln(89), el: (t, dur) => {
    const cv = t(wd(89, "convicted")), ho = t(wd(90, "hour")), up = t(wd(90, "upholding")), go = t(wd(91, "governor")), pa = t(wd(91, "pardons"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(cv, 1.5, 1100, 540, 5), K(ho, 1.0, 960, 540, 10), K(pa, 1.3, 1000, 540, 8)]} shake={[[cv + 1, 6, 6]]}>
        <Svg bg={<P n="20_tn" {...OUT} />}>
          <C c={COO} pose={1} x={1100} y={FY} flip e={[[0, "neutral"], [cv, "surprised"], [pa + 4, "pleased"]]} fx={[[cv, "shock sweat"], [pa + 4, "grin"]]} />
          <GH x={760} y={480} at={cv} s={1.1} />
          <Pop at={ho} x={1500} y={330} s={0.9}><Clock h0={2} h1={3} f0={ho} f1={up + 12} /></Pop>
          <Swap t={go - 30} a={null} b={<Walker c={ED} x={from(700, [go - 30, go + 6])} w={[go - 30, go + 6]} dir={1} end={1} e="pleased" fx="grin" />} />
          <Pop at={pa} x={930} y={560} s={0.9}><Doc /></Pop>
        </Svg>
      </CamK>
      <Name name="Duncan Cooper" at={0} until={cv} side="left" />
    </>);
  }, amb: CROWD, sfx: [[sx(89, "convicted", 89), "sub_thump", 0.2], [sx(91, "pardons", 89), "paper", 0.1]] },

  // 92  Voters punish the governor instead.  Voters shout at the sweating governor; the ballot box.
  { a: ln(92), el: (t, dur) => {
    const pu = t(wd(92, "punish"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(pu + 4, 1.2, 1200, 540, 8)]}>
        <Svg bg={<P n="20_tn" {...OUT} />}>
          {[VOT, FAR, BV].map((c, i) => <C key={c} c={c} pose={i === 1 ? 3 : 1} x={520 + i * 190} y={FY - (i % 2) * 12} e={[[0, "neutral"], [pu, "angry"]]} fx={[[pu, "shout vein"]]} />)}
          <Pop at={pu} x={1140} y={950} s={1}><BallotBox /></Pop>
          <C c={ED} pose={5} x={1360} y={FY} flip e="worried" fx={[[pu + 4, "sweat tremble"]]} />
        </Svg>
      </CamK>
    );
  }, amb: CROWD },

  /* ------------------------------------------------------------------------------------------- IDAHO */
  // 93  Idaho, Idaho, December 30th, 1905.  STATE TITLE (Caldwell).
  { a: ln(93), el: (t, dur) => <StateTitle st="id" pin="caldwell" pinT={t(wd(93, "idaho", 1))} date="DECEMBER 30, 1905" dateT={t(wd(93, "december"))} dur={dur} q="none" />, amb: WIND },

  // 94-96  Former Governor Frank Steunenberg opens the gate at his home in Caldwell. A bomb kills him.  The snowy
  // gate at dusk: he walks to it; on "bomb" a white flash, a red-orange blast, smoke; he is gone.
  { a: ln(94), el: (t, dur) => {
    const fr = t(wd(94, "frank")), op = t(wd(95, "opens")), bo = t(wd(96, "bomb"));
    const w: [number, number] = [0, op + 6];
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(op, 1.2, 1000, 560, 10)]} shake={[[bo, 12, 14]]}>
        <Svg bg={<P n="21_id" {...OUT} grade="dusk" />}>
          <Swap t={bo} a={<Walker c={STE} x={from(1000, w, -1)} w={w} dir={-1} end={6} flipEnd e="neutral" />} b={null} />
          <Hit x={1000} y={720} at={bo} r={330} />
          <Burst x={1000} y={740} at={bo} r={320} c="#ff8a2a" />
          <Burst x={1000} y={740} at={bo + 2} r={200} c="#ffe27a" />
          <Flash at={bo} />
          <Pop at={bo + 3} x={1000} y={760} s={2.2}><Smoke x={0} y={0} s={1} n={6} c="#4a4440" /></Pop>
        </Svg>
      </CamK>
      <Name name="Frank Steunenberg" at={fr} until={op} side="left" />
    </>);
  }, amb: WIND, sfx: [[sx(96, "bomb", 94), "boom", 0.5], [sx(96, "bomb", 94, 4), "debris", 0.2]] },

  // 97  The bomber says union leaders hired him.  The courtroom: the bomber (a miner) testifies, pointing at the
  // union leader, who is shocked.
  { a: ln(97), el: (t, dur) => {
    const un = t(wd(97, "union")), hi = t(wd(97, "hired"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(hi, 1.5, 1350, 540, 8)]}>
        <Svg bg={<P n="67_id" {...IN} />}>
          <C c={MIN} pose={3} x={560} y={FY} e="solemn" talk={[0, dur]} gesture={8} fx="squint" />
          <C c={BBH} pose={1} x={1350} y={FY} flip e={[[0, "neutral"], [un + 4, "surprised"]]} fx={[[un + 4, "shock sweat"]]} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 98-99  Big Bill Haywood is defended by Clarence Darrow and acquitted.  Darrow argues (talking, gesturing) beside
  // Haywood; the gavel on "acquitted", Haywood grins.
  { a: ln(98), el: (t, dur) => {
    const bb = t(wd(98, "big")), cl = t(wd(98, "clarence")), aq = t(wd(99, "acquitted"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(cl - 4, 1.5, 520, 560, 6), K(aq, 1.15, 1100, 540, 8)]}>
        <Svg bg={<P n="67_id" {...IN} />}>
          <C c={BBH} pose={1} x={1400} y={FY} flip e={[[0, "worried"], [aq + 4, "pleased"]]} fx={[[0, "sweat"], [aq + 4, "grin blush"]]} />
          <C c={DAR} pose={3} x={820} y={FY} at={cl - 4} e="angry" talk={[cl, aq]} gesture={10} fx="shout" />
          <GH x={1080} y={420} at={aq} s={1} />
        </Svg>
      </CamK>
      <Name name="Big Bill Haywood" at={bb} until={cl - 4} side="left" />
      <Name name="Clarence Darrow" at={cl} until={aq} side="left" />
    </>);
  }, amb: ROOM, sfx: [[sx(99, "acquitted", 98), "sub_thump", 0.2]] },

  // 100  Counter, 12 and a half.
  { a: ln(100), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="67_id" {...IN} grade="dim" />}>
        <Counter x={1240} y={QY} h={440} from={11.5} to={12.5} at={t(wd(100, "12"))} />
      </Svg>
    </CamK>
  ), amb: ROOM, sfx: [[sx(100, "12", 100), "ding", 0.12]] },
];

/* ---------------------------------------------------------------------------------------- helpers */
/** Quill wrapper (talks by default, as narrator) */
function Q2(p: React.ComponentProps<typeof Q>) { return <Q {...p} />; }
/** a walker's start x so that it stops exactly at `endX` */
const from = (endX: number, w: [number, number], dir: 1 | -1 = 1, h = PH) => endX - walkX(w[1], w, h, dir);
/** a gavel that appears 8 f before it strikes (no floating gavel before its beat) */
function GH(p: React.ComponentProps<typeof GavelHit>) { return <Swap t={p.at - 8} a={null} b={<GavelHit {...p} />} />; }
/** white flash frame on the bomb */
function Flash({ at }: { at: number }) {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 3) return null;
  return <rect width={1920} height={1080} fill="#fff" opacity={1 - f / 4} />;
}

export const DUSD2 = D;
export const USD2_DURATION = epDuration(D);
export const USDPart2: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS_USD2} noAudio={noAudio} />;
