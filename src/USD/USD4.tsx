import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Episode, epDuration, makeAlign, type Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { QMarks } from "../Thanksgiving3/Kit";
import { CamK, type CK } from "../WHD/WKit";
import { MONTSERRAT } from "../fonts";
import { Ballot, BallotBox, Bars, C, Cal, CL, Clock, Counter, Doc, Fire, Glow, INK, MoneyBag, Name, Paper, PH, Plate, type PlateN, Pop, Smoke } from "./UKit";
import DATA from "./ep/usd4.json";
import { Bubble, Cap, Pin, Pointer, StateShape, USMap, Water, cityAt } from "./MG";
import { Barricade, StateTitle, Studio, Walker } from "./USD1";
import { At, Big, Chain, Clip, FadeOut, Flash, from, GH, Hit, Mark, March, Muzzle, Plaque, Post, Q2, Row, Trace, TVCam, XSlash, Year } from "./Kit3";

/**
 * "Every US State's Darkest Political Moment", PART 4 (master VO 14:09.0-18:59.0): Indiana, Michigan, Georgia,
 * Nebraska, Iowa (crowds), then Minnesota, Utah, South Dakota, Oregon, Vermont, Arkansas, Virginia and Alabama
 * (governments). The whole part is serious: no gags, no comic SFX, Quill only deadpan / pardon_plea / presenter.
 * Lynchings, massacres and executions are never shown: empty places, dimmed light, fading figures, plain numbers.
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const AL = makeAlign(D);
const ln = AL.ln, wd = AL.wd;
const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
const FY = 1010, QY = 1018;
const sx = (i: number, w: string, base: number, d = 0, n = 0) => Math.round((wd(i, w, n) - ln(base)) * 30) + d;

const DCS = "d_c_stephenson", MAD = "madge_oberholtzer", POO = "charles_poole", BLG = "black_legion_member", LEO = "leo_frank", WBR = "will_brown",
  BRA = "charles_bradley", JDL = "john_d_lee", SBU = "sitting_bull", FAU = "orval_faubus", IKE = "dwight_eisenhower", WAL = "george_wallace",
  LEW = "john_lewis", MLK = "martin_luther_king_jr", LRG = "little_rock_student_girl", LRB = "little_rock_student_boy", CRM = "civil_rights_marcher",
  DAK = "dakota_man", LAK = "lakota_woman", LBJ = "lyndon_b_johnson", NG = "national_guardsman", PO = "police_officer", AG = "federal_agent",
  JDG = "court_judge", FAR = "depression_farmer", SET = "wagon_train_settler", RSM = "red_shirt_militia", VOT = "voter_at_polls", BV = "black_voter",
  TRP = "state_trooper", ED = "black_newspaper_editor", MIN = "coal_miner";
const LEG = (i: number) => [AG, JDG, ED][((i % 3) + 3) % 3];

const IN = { z: 1.25, cy: 1000 }, OUT = { z: 1.15, cy: 1080 };
type Grade = "warm" | "night" | "dusk" | "fire" | "cold" | "sepia" | "dim";
const P: React.FC<{ n: PlateN; z?: number; cx?: number; cy?: number; grade?: Grade; children?: React.ReactNode }> = (p) => <Plate {...p} />;
const ROOM: [string, number][] = [["room", 0.08]];
const WIND: [string, number][] = [["wind", 0.06]];
const CROWD: [string, number][] = [["crowd", 0.08]];
const NIGHT: [string, number][] = [["night", 0.08]];
const FIRE: [string, number][] = [["fire", 0.1]];

/* the Selma hospital bed (66_al zoomed 3x on the right-hand bed) */
const BEDV = { n: "66_al" as PlateN, z: 1.3, cx: 960, cy: 700 };
const Blanket: React.FC = () => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d="M812 470 Q796 300 905 262 Q1150 236 1428 272 L1428 470 Z" fill="#8aa3a6" />
    <path d="M812 470 Q796 300 905 262 Q930 330 900 470 Z" fill="#e8e0cc" />
  </g>
);

/** a white flag of truce on a pole (bottom origin) */
const WhiteFlag: React.FC = () => (
  <g stroke={INK} strokeWidth={5} strokeLinejoin="round"><rect x={-7} y={-360} width={14} height={360} fill="#8a6a3c" />
    <path d="M7 -350 Q70 -370 130 -340 Q120 -300 130 -260 Q70 -290 7 -270 Z" fill="#f6f0e3" /></g>
);
/** 100 person icons in a 10 x 10 grid: all grey, `maj` turns them dark from `ma`, `reg` (count) turn yellow from `re` */
function People({ x, y, ma, re, reg }: { x: number; y: number; ma: number; re: number; reg: number }) {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 100 }, (_, i) => {
        const cx = (i % 10) * 64, cy = Math.floor(i / 10) * 64;
        const on = f >= ma + (i % 10) + Math.floor(i / 10), yl = i < reg && f >= re + i * 4;
        const c = yl ? "#ffd35a" : i < 60 && on ? "#7a4a2c" : "#b9b4aa";
        return <g key={i} transform={`translate(${cx} ${cy})`}><circle cx={0} cy={-14} r={11} fill={c} stroke={INK} strokeWidth={3} />
          <path d="M-17 22 Q-17 -2 0 -2 Q17 -2 17 22 Z" fill={c} stroke={INK} strokeWidth={3} /></g>;
      })}
    </g>
  );
}
/** a 1960s TV set (centre origin) showing `screen` (a 1920 x 1080 scene scaled into the tube) */
const TVSet: React.FC<{ screen: React.ReactNode }> = ({ screen }) => (
  <g>
    <rect x={-430} y={-300} width={860} height={600} rx={40} fill="#6b4a33" stroke={INK} strokeWidth={8} />
    <defs><clipPath id="tvclip"><rect x={-360} y={-240} width={640} height={420} rx={30} /></clipPath></defs>
    <g clipPath="url(#tvclip)"><g transform="translate(-360 -240) scale(0.3334 0.389)">{screen}</g>
      <rect x={-360} y={-240} width={640} height={420} fill="#9fb0b0" opacity={0.18} />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-360} y={-240 + i * 14} width={640} height={3} fill="#000" opacity={0.12} />)}</g>
    <rect x={-360} y={-240} width={640} height={420} rx={30} fill="none" stroke={INK} strokeWidth={8} />
    <circle cx={340} cy={-120} r={28} fill="#c9a23a" stroke={INK} strokeWidth={5} /><circle cx={340} cy={-20} r={28} fill="#c9a23a" stroke={INK} strokeWidth={5} />
    <line x1={-200} y1={300} x2={-240} y2={400} stroke={INK} strokeWidth={14} /><line x1={200} y1={300} x2={240} y2={400} stroke={INK} strokeWidth={14} />
  </g>
);
/** an old film playing (the interrupted movie): a dancing couple silhouette on a pale screen */
const Movie: React.FC = () => {
  const f = useCurrentFrame();
  return <g><rect width={1920} height={1080} fill="#e8dcc0" /><g transform={`translate(960 ${640 + Math.sin(f / 5) * 10})`}>
    <circle cx={-90} cy={-260} r={70} fill="#3b3a44" /><path d="M-180 120 Q-170 -160 -90 -170 Q0 -160 0 120 Z" fill="#3b3a44" />
    <circle cx={110} cy={-250} r={66} fill="#3b3a44" /><path d="M20 120 Q30 -150 110 -160 Q200 -150 230 120 Z" fill="#3b3a44" /></g></g>;
};
/** calendar counting years from y0 to y1 */
function YearCount({ at, f1, y0, y1 }: { at: number; f1: number; y0: number; y1: number }) {
  const f = useCurrentFrame();
  return <Cal big={String(Math.round(interpolate(f, [at, f1], [y0, y1], CL)))} small="YEAR" />;
}
function CalCount({ at, to, f1, small = "YEARS" }: { at: number; to: number; f1: number; small?: string }) {
  const f = useCurrentFrame();
  return <Cal big={String(Math.max(1, Math.round(interpolate(f, [at, f1], [1, to], CL))))} small={small} />;
}

/* ================================================================================================= SHOTS */
export const SHOTS_USD4: Shot[] = [
  /* ------------------------------------------------------------------------------------------- INDIANA */
  // 0  Indiana, Indiana, 1925.  STATE TITLE (Indianapolis).
  { a: 0, el: (t, dur) => <StateTitle st="in" pin="indianapolis" pinT={t(wd(0, "indiana", 1))} date="1925" dateT={t(wd(0, "1925"))} dur={dur} q="none" />, amb: WIND },

  // 1  The Klan helps run the state.  The state map greys over from the capital outward; the governor's chair pops
  // on it.
  { a: ln(1), el: (t, dur) => {
    const ru = t(wd(1, "run"));
    const [px, py] = cityAt("in", "indianapolis", 960, 600, 760, 820);
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ru, 1.1, px, py, 14)]}>
        <Svg bg={<Water id="w-in4" dim={0.2} />}>
          <StateShape st="in" cx={960} cy={600} w={760} h={820} fillAt={2} fill="#4a4440" pin="indianapolis" pinAt={0} />
          <Pop at={ru} x={px + 150} y={py - 60} s={0.9}><Doc /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: WIND },

  // 2  Its leader, D.C. Stephenson, is convicted of murder  Stephenson smug (name card), then the gavel and bars.
  { a: ln(2), el: (t, dur) => {
    const dc = t(wd(2, "dc")), cv = t(wd(2, "convicted"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 1250, 560), K(cv, 1.0, 960, 540, 8)]}>
        <Svg bg={<P n="31_in" {...IN} />}>
          <C c={DCS} pose={1} x={1350} y={FY} e={[[0, "pleased"], [cv + 4, "surprised"]]} fx={[[0, "squint"], [cv + 4, "shock sweat"]]} />
          <GH x={640} y={470} at={cv} s={1.1} />
          <Bars x0={1090} x1={1610} y0={300} y1={FY + 20} at={cv + 8} />
        </Svg>
      </CamK>
      <Name name="D.C. Stephenson" at={dc} until={cv - 4} />
    </>);
  }, amb: ROOM, sfx: [[sx(2, "convicted", 2), "sub_thump", 0.2], [sx(2, "convicted", 2, 8), "clang", 0.15]] },

  // 3-4  after abducting and assaulting Madge Oberholtzer, who died weeks later.  Madge alone in a soft light (name
  // card); on "died" she fades.
  { a: ln(3), el: (t, dur) => {
    const ma = t(wd(3, "madge")), di = t(wd(4, "died"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.05, 1150, 560), K(di, 1.15, 1250, 580, 14)]}>
        <Svg bg={<Studio dark={0.55} flag={false} />}>
          <Glow x={1350} y={640} r={380} c="#fff3c4" o={0.4} id="mad" />
          <FadeOut at={di + 6} frames={20}><C c={MAD} pose={1} x={1350} y={FY} e="worried" /></FadeOut>
        </Svg>
      </CamK>
      <Name name="Madge Oberholtzer" at={ma} until={di} />
    </>);
  }, amb: ROOM },

  // 5-6  The governor he backed is indicted for bribery, but too late to prosecute.  The governor sweats over the
  // INDICTED paper and a money bag; the clock runs out; he relaxes.
  { a: ln(5), el: (t, dur) => {
    const ind = t(wd(5, "indicted")), br = t(wd(5, "bribery")), la = t(wd(6, "late"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(la, 1.08, 1000, 520, 8)]}>
        <Svg bg={<P n="31_in" {...IN} />}>
          <C c={AG} pose={1} x={1350} y={FY} flip e={[[0, "neutral"], [ind, "surprised"], [la + 6, "pleased"]]} fx={[[ind, "shock sweat"], [la + 6, "squint"]]} />
          <Pop at={ind} x={700} y={360} s={1.1} rot={-6} drop><Paper title="INDICTED" w={250} /></Pop>
          <Pop at={br} x={1120} y={880} s={0.9}><MoneyBag /></Pop>
          <Pop at={la - 10} x={520} y={700} s={1}><Clock h0={11} h1={13} f0={la - 10} f1={la + 6} /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(5, "indicted", 5, 8), "paper", 0.1]] },

  // 7  Counter: doesn't move.
  { a: ln(7), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="31_in" {...IN} grade="dim" />}>
        <Counter x={1240} y={QY} h={440} from={15.5} to={15.5} at={0} />
      </Svg>
    </CamK>
  ), amb: ROOM },

  /* ------------------------------------------------------------------------------------------- MICHIGAN */
  // 8  Michigan, Michigan, 1936.  STATE TITLE (Detroit).
  { a: ln(8), el: (t, dur) => <StateTitle st="mi" pin="detroit" pinT={t(wd(8, "michigan", 1))} date="1936" dateT={t(wd(8, "1936"))} dur={dur} q="none" />, amb: WIND },

  // 9-10  A secret, robed terror group called the Black Legion murders a WPA worker named Charles Poole.  Robed
  // figures on the dark Detroit street; then Poole alone in the lamp light (name card).
  { a: ln(9), el: (t, dur) => {
    const bl = t(wd(9, "black")), mu = t(wd(10, "murders")), ch = t(wd(10, "charles"));
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540), K(bl, 1.1, 960, 560, 10)]}>
          <Svg bg={<P n="32_mi" {...OUT} grade="night" />}>
            <Row cs={[BLG]} xs={[640, 820, 1000, 1180, 1360]} e="angry" fx="squint" at={bl - 10} step={4} />
          </Svg>
        </CamK>],
        [mu, <CamK key="b" dur={dur} keys={[K(mu, 1.1, 1250, 560)]}>
          <Svg bg={<P n="32_mi" {...OUT} grade="night" />}>
            <Glow x={1350} y={640} r={380} c="#fff3c4" o={0.35} id="poo" />
            <C c={POO} pose={1} x={1350} y={FY} e="solemn" />
          </Svg>
        </CamK>],
      ]} />
      <Name name="Charles Poole" at={ch} until={dur} />
    </>);
  }, amb: NIGHT },

  // 11-12  The trials expose a former mayor, a police chief and other officials as members.  Three robed members;
  // on each title the robe drops to reveal the official underneath (plates above their heads).
  { a: ln(11), el: (t, dur) => {
    const ma = t(wd(11, "mayor")), po = t(wd(12, "police")), of = t(wd(12, "officials"));
    const who: [string, number, string, number][] = [[AG, ma, "MAYOR", 560], [PO, po, "POLICE CHIEF", 960], [JDG, of, "OFFICIALS", 1360]];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<Studio dark={0.4} flag={false} />}>
          {who.map(([c, at, lab, x], i) => <g key={i}>
            <Swap t={at} a={<C c={BLG} pose={1} x={x} y={FY} e="angry" fx="squint" />} b={<C c={c} pose={1} x={x} y={FY} e="surprised" fx="shock sweat" />} />
            <Pop at={at} x={x} y={300} s={0.75}><Plaque t={lab} c="#2f4a7a" /></Pop>
          </g>)}
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 13  Eight men get life.  The gavel; bars over the robed row; 8.
  { a: ln(13), el: (t, dur) => {
    const li = t(wd(13, "life"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<Studio dark={0.4} flag={false} />}>
          {[760, 960, 1160, 1360].map((x, i) => <C key={i} c={BLG} pose={1} x={x} y={FY - (i % 2) * 10} e="worried" fx="sweat" />)}
          <Bars x0={640} x1={1480} y0={300} y1={FY + 20} at={li} />
          <GH x={380} y={460} at={li - 6} s={1} />
        </Svg>
      </CamK>
      <Big text="8" at={t(wd(13, "eight"))} y={150} size={170} />
    </>);
  }, amb: ROOM, sfx: [[sx(13, "life", 13), "clang", 0.15]] },

  /* ------------------------------------------------------------------------------------------- GEORGIA */
  // 14  Georgia, Georgia, 1915.  STATE TITLE (Atlanta).
  { a: ln(14), el: (t, dur) => <StateTitle st="ga" pin="atlanta" pinT={t(wd(14, "georgia", 1))} date="1915" dateT={t(wd(14, "1915"))} dur={dur} q="none" />, amb: WIND },

  // 15-17  Leo Frank, a Jewish factory manager, is convicted of murder in a trial historians widely regard as unjust.
  // Leo Frank (name card); the gavel; red question marks over the verdict.
  { a: ln(15), el: (t, dur) => {
    const le = t(wd(15, "leo")), cv = t(wd(16, "convicted")), un = t(wd(17, "unjust"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 1250, 560), K(cv, 1.0, 960, 540, 8)]}>
        <Svg bg={<Studio dark={0.35} flag={false} />}>
          <C c={LEO} pose={1} x={1350} y={FY} e={[[0, "neutral"], [cv + 4, "worried"]]} fx={[[cv + 4, "sweat"]]} />
          <GH x={640} y={470} at={cv} s={1.1} />
          <Pop at={un - 4} x={640} y={640} s={1} rot={-6}><Paper title="VERDICT" w={240} /></Pop>
          <QMarks x={640} y={300} at={un} />
        </Svg>
      </CamK>
      <Name name="Leo Frank" at={le} until={cv - 4} />
    </>);
  }, amb: ROOM, sfx: [[sx(16, "convicted", 15), "sub_thump", 0.2]] },

  // 18  The governor commutes his death sentence.  The prison yard: a COMMUTED paper; Frank breathes.
  { a: ln(18), el: (t, dur) => {
    const co = t(wd(18, "commutes"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(co, 1.08, 1100, 540, 10)]}>
        <Svg bg={<P n="33_ga" {...IN} />}>
          <C c={LEO} pose={1} x={1300} y={FY} e={[[0, "worried"], [co + 6, "solemn"]]} fx={[[0, "sweat"]]} />
          <Pop at={co} x={720} y={420} s={1.15} rot={-5} drop><Paper title="COMMUTED" w={260} /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(18, "commutes", 18, 8), "paper", 0.1]] },

  // 19-20  A mob, reportedly including a former governor, drags Frank from prison and lynches him.  Night at the
  // prison gate: the mob gathers; then the yard is empty.
  { a: ln(19), el: (t, dur) => {
    const fg = t(wd(19, "former")), dr = t(wd(20, "drags"));
    return (
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540), K(fg, 1.06, 960, 560, 12)]}>
          <Svg bg={<P n="33_ga" {...IN} grade="night" />}>
            <Row cs={[VOT, FAR, AG, SET, MIN]} xs={[420, 640, 860, 1080, 1300, 1520]} e="angry" fx="squint" />
            <Pop at={fg} x={860} y={300} s={0.75}><Plaque t="FORMER GOVERNOR" c="#5b2a2a" /></Pop>
          </Svg>
        </CamK>],
        [dr, <CamK key="b" dur={dur} keys={[K(dr, 1.0, 960, 540), K(dr + 10, 1.05, 960, 520, Math.max(20, dur - dr - 10))]}>
          <Svg bg={<P n="33_ga" {...IN} grade="night" />} />
        </CamK>],
      ]} />
    );
  }, amb: NIGHT },

  /* ------------------------------------------------------------------------------------------- NEBRASKA */
  // 21  Nebraska, Nebraska, 1919.  STATE TITLE (Omaha).
  { a: ln(21), el: (t, dur) => <StateTitle st="ne" pin="omaha" pinT={t(wd(21, "nebraska", 1))} date="1919" dateT={t(wd(21, "1919"))} dur={dur} q="none" />, amb: WIND },

  // 22-23  A mob of thousands burns the Omaha courthouse to seize Will Brown, a Black man accused of assault.  The
  // courthouse burning, the mob's silhouettes; then Will Brown alone (name card).
  { a: ln(22), el: (t, dur) => {
    const bu = t(wd(22, "burns")), wi = t(wd(23, "will")), se = t(wd(23, "seize"));
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540), K(bu, 1.06, 960, 520, 12)]}>
          <Svg bg={<P n="34_ne" {...OUT} grade="fire" />}>
            <At at={bu}><Fire x={700} y={420} s={1.2} seed={2} /><Smoke x={760} y={260} s={1.4} n={6} c="#4a4440" /></At>
            <g opacity={0.92}><Row cs={[VOT, FAR, MIN, SET]} xs={[300, 500, 700, 900, 1100, 1300, 1500, 1700]} e="angry" fx="shout" /></g>
          </Svg>
        </CamK>],
        [se, <CamK key="b" dur={dur} keys={[K(se, 1.1, 1250, 560)]}>
          <Svg bg={<P n="34_ne" {...OUT} grade="night" />}>
            <C c={WBR} pose={1} x={1350} y={FY} e="worried" fx="sweat tremble" />
          </Svg>
        </CamK>],
      ]} />
      <Name name="Will Brown" at={wi} until={dur} />
    </>);
  }, amb: FIRE },

  // 24-26  They hang the mayor from a trolley pole when he tries to stop them. He survives.  The mayor tries to
  // stop them (arms up); a bare trolley pole in the smoke; then the mayor again, bandaged-pale but alive.
  { a: ln(24), el: (t, dur) => {
    const ha = t(wd(24, "hang")), tr = t(wd(25, "tries")), su = t(wd(26, "survives"));
    return (
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540)]}>
          <Svg bg={<P n="34_ne" {...OUT} grade="night" />}>
            <Glow x={960} y={600} r={460} c="#ff8a3c" o={0.25} id="ne24" />
            <g transform="translate(960 1010)"><Post h={640} /></g>
            <At at={ha}><Smoke x={960} y={380} s={1.5} n={5} c="#3b3633" /></At>
          </Svg>
        </CamK>],
        [tr - 6, <CamK key="b" dur={dur} keys={[K(tr - 6, 1.0, 960, 540)]}>
          <Svg bg={<P n="34_ne" {...OUT} grade="night" />}>
            <C c={AG} pose={5} x={1300} y={FY} e="worried" fx="sweat tremble" />
            <Pop at={tr - 6} x={1300} y={330} s={0.8}><Plaque t="MAYOR" /></Pop>
            <Row cs={[VOT, FAR, MIN]} xs={[420, 640, 860]} e="angry" fx="shout" />
          </Svg>
        </CamK>],
        [su - 4, <CamK key="c" dur={dur} keys={[K(su - 4, 1.1, 1100, 560)]}>
          <Svg bg={<Studio dark={0.4} flag={false} />}>
            <C c={AG} pose={1} x={1150} y={FY} e="solemn" fx="sweat" />
            <Pop at={su} x={700} y={520} s={1}><Clip /></Pop>
          </Svg>
        </CamK>],
      ]} />
    );
  }, amb: FIRE },

  // 27  Will Brown is lynched.  The dark square; Will Brown's light goes out.
  { a: ln(27), el: (t, dur) => {
    const ly = t(wd(27, "lynched"));
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 1250, 560), K(ly, 1.15, 1250, 580, 20)]}>
        <Svg bg={<P n="34_ne" {...OUT} grade="night" />}>
          <FadeOut at={ly} frames={18}><Glow x={1350} y={640} r={360} c="#fff3c4" o={0.3} id="wb27" /><C c={WBR} pose={1} x={1350} y={FY} e="solemn" /></FadeOut>
          <rect width={1920} height={1080} fill="#000" opacity={0.15} />
        </Svg>
      </CamK>
    );
  }, amb: NIGHT },

  /* ------------------------------------------------------------------------------------------- IOWA */
  // 28  Iowa, Iowa, 1933.  STATE TITLE (Le Mars).
  { a: ln(28), el: (t, dur) => <StateTitle st="ia" pin="lemars" pinT={t(wd(28, "iowa", 1))} date="1933" dateT={t(wd(28, "1933"))} dur={dur} q="none" />, amb: WIND },

  // 29  Depression farmers losing their land  Farmers before the Iowa map; FORECLOSED notices fall on the farms.
  { a: ln(29), el: (t, dur) => {
    const lo = t(wd(29, "losing"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<Water id="w-ia4" dim={0.2} />}>
          <StateShape st="ia" cx={960} cy={420} w={1100} h={640} />
          {[[620, 330], [980, 300], [1320, 380]].map(([x, y], i) => <Pop key={i} at={lo + i * 5} x={x} y={y} s={0.7} rot={i * 8 - 8} drop><Paper title="FORECLOSED" w={250} /></Pop>)}
          <Row cs={[FAR, FAR, SET]} xs={[480, 800, 1120, 1440]} y={1180} h={620} e="worried" fx="sweat" />
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(29, "losing", 29, 8), "paper", 0.1]] },

  // 30-33  storm Judge Charles Bradley's courtroom in Le Mars and, by most accounts, drag him out and put a rope around
  // his neck to make him stop foreclosures.  Bradley at the bench (name card); farmers storm in; a rope in their
  // hands; Bradley terrified; the FORECLOSURE order crossed out.
  { a: ln(30), el: (t, dur) => {
    const ch = t(wd(30, "charles")), co = t(wd(30, "courtroom")), dr = t(wd(31, "drag")), ro = t(wd(32, "rope")), fo = t(wd(33, "foreclosures"));
    const w: [number, number] = [co, co + 40];
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 1300, 560), K(co, 1.0, 960, 540, 10), K(dr, 1.08, 1000, 540, 8)]} shake={[[co + 4, 6, 5]]}>
        <Svg bg={<P n="35_ia" {...IN} />}>
          <C c={BRA} pose={4} x={1420} y={FY} flip e={[[0, "solemn"], [co + 4, "surprised"]]} fx={[[co + 4, "shock sweat"], [ro, "shock sweat tremble"]]} />
          <At at={co}>{[0, 1, 2].map((i) => <Walker key={i} c={[FAR, FAR, SET][i]} x={from(560 + i * 190, w, 1)} w={w} dir={1} e="angry" fx="shout" />)}</At>
          <Pop at={ro} x={1000} y={640} s={1}><g><ellipse cx={0} cy={0} rx={60} ry={22} fill="none" stroke={INK} strokeWidth={14} /><ellipse cx={0} cy={0} rx={60} ry={22} fill="none" stroke="#c8a46a" strokeWidth={8} /></g></Pop>
          <Pop at={fo} x={1050} y={320} s={1} rot={-5}><Paper title="FORECLOSURE" w={270} /></Pop>
          <g transform="translate(1050 320)"><XSlash at={fo + 4} s={0.9} /></g>
        </Svg>
      </CamK>
      <Name name="Charles Bradley" at={ch} until={co - 2} />
    </>);
  }, amb: CROWD },

  // 34  He survives. The governor declares martial law.  Guardsmen march in; MARTIAL LAW drops; the farmers back off.
  { a: ln(34), el: (t, dur) => {
    const ma = t(wd(34, "martial"));
    const w: [number, number] = [ma - 20, ma + 26];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="35_ia" {...IN} />}>
          <C c={BRA} pose={1} x={1450} y={FY} flip e="worried" fx="sweat" />
          {[0, 1, 2].map((i) => <Walker key={i} c={NG} x={from(420 + i * 190, w, 1)} w={w} dir={1} e="solemn" />)}
          <Pop at={ma} x={1060} y={330} s={1.1} rot={-4} drop><Paper title="MARTIAL LAW" w={270} /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(34, "martial", 34, 8), "paper", 0.1]] },

  /* ------------------------------------------------------------------------------------------- GOVERNMENTS */
  // 35-36  So far, mobs at least sometimes face a judge. Now the people with the power are the government itself.
  // Quill deadpan in the dim studio; a gavel on "judge"; the state seal on "government".
  { a: ln(35), el: (t, dur) => {
    const ju = t(wd(35, "judge")), go = t(wd(36, "government"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(go, 1.1, 1060, 540, 10)]}>
        <Svg bg={<Studio dark={0.35} flag={false} />}>
          <Q2 pose="deadpan_wings_folded" x={620} y={QY} h={440} />
          <GH x={1300} y={420} at={ju} s={1} />
          <Swap t={go - 2} a={null} b={<Pop at={go} x={1300} y={640} s={2}><Doc /></Pop>} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(35, "judge", 35), "sub_thump", 0.15]] },

  /* ------------------------------------------------------------------------------------------- MINNESOTA */
  // 37  Minnesota, December 26th, 1862.  STATE TITLE (Mankato).
  { a: ln(37), el: (t, dur) => <StateTitle st="mn" pin="mankato" pinT={t(wd(37, "minnesota")) + 6} date="DECEMBER 26, 1862" dateT={t(wd(37, "december"))} dur={dur} q="none" />, amb: WIND },

  // 38-39  After the U.S.-Dakota War, 38 Dakota men are hanged together at Mankato.  The winter square: Dakota men
  // stand between soldiers; 38; on "hanged" the light goes and they fade.
  { a: ln(38), el: (t, dur) => {
    const n = t(wd(38, "38")), ha = t(wd(39, "hanged"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ha, 1.05, 960, 560, 16)]}>
        <Svg bg={<P n="36_mn" {...OUT} grade="cold" />}>
          <C c={NG} pose={1} x={300} y={FY} e="solemn" />
          <FadeOut at={ha + 4} frames={22}><Row cs={[DAK]} xs={[600, 780, 960, 1140, 1320]} e="solemn" /></FadeOut>
          <C c={NG} pose={1} x={1620} y={FY} flip e="solemn" />
          <At at={ha}><rect width={1920} height={1080} fill="#0d1b3a" opacity={0.3} /></At>
        </Svg>
      </CamK>
      <Big text="38" at={n} y={150} size={170} />
    </>);
  }, amb: WIND },

  // 40-41  Some after trials lasting minutes. It's still the largest mass execution in American history.  Trial papers
  // stamped through in seconds under a racing clock; then the empty snowy square.
  { a: ln(40), el: (t, dur) => {
    const tr = t(wd(40, "trials")), it = t(ln(41)), la = t(wd(41, "largest"));
    return (
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540)]}>
          <Svg bg={<Studio dark={0.4} flag={false} />}>
            <Pop at={0} x={560} y={520} s={1.3}><Clock h0={9} h1={9.4} f0={tr} f1={it} r={110} /></Pop>
            {[0, 1, 2, 3, 4, 5].map((i) => <Pop key={i} at={tr + i * 5} x={1150 + (i % 3) * 30} y={420 + i * 40} s={0.9} rot={i * 5 - 10} drop><Paper title="TRIAL" w={240} /></Pop>)}
          </Svg>
        </CamK>],
        [it, <CamK key="b" dur={dur} keys={[K(it, 1.0, 960, 540), K(la, 1.06, 960, 520, 20)]}>
          <Svg bg={<P n="36_mn" {...OUT} grade="night" />} />
        </CamK>],
      ]} />
    );
  }, amb: WIND },

  /* ------------------------------------------------------------------------------------------- UTAH */
  // 42  Utah, Utah Territory, 1857.  STATE TITLE (Mountain Meadows).
  { a: ln(42), el: (t, dur) => <StateTitle st="ut" pin="mountainmeadows" pinT={t(wd(42, "utah", 1))} date="1857" dateT={t(wd(42, "1857"))} dur={dur} q="none" />, amb: WIND },

  // 43-44  Fearing invasion, local Mormon militia leaders attack an immigrant wagon train at Mountain Meadows.  The
  // wagons with the emigrant families; the militia line walks in from the left; distant flashes and smoke.
  { a: ln(43), el: (t, dur) => {
    const mi = t(wd(43, "militia")), at = t(wd(44, "attack"));
    const w: [number, number] = [mi - 10, at + 10];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(at, 1.05, 1000, 540, 12)]}>
        <Svg bg={<P n="37_ut" {...OUT} />}>
          {[0, 1, 2].map((i) => <C key={i} c={SET} pose={1} x={1250 + i * 180} y={FY - (i % 2) * 10} flip e={[[0, "neutral"], [at + 4, "surprised"]]} fx={[[at + 4, "shock sweat"]]} />)}
          {[0, 1, 2].map((i) => <Walker key={i} c={[JDL, RSM, RSM][i]} x={from(380 + i * 180, w, 1)} w={w} dir={1} e="angry" fx="squint" />)}
          <At at={at}><Smoke x={1500} y={430} s={1.3} n={5} c="#5b5450" /></At>
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(44, "attack", 43), "pistol", 0.15]] },

  // 45-46  About 120 people are killed, after being promised safe passage.  The empty camp at dusk: 120; a white
  // flag stands, then is crossed out.
  { a: ln(45), el: (t, dur) => {
    const n = t(wd(45, "120")), pr = t(wd(46, "promised"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(pr, 1.06, 1000, 540, 16)]}>
        <Svg bg={<P n="37_ut" {...OUT} grade="dusk" />}>
          <Pop at={pr - 4} x={1000} y={FY} s={1}><WhiteFlag /></Pop>
        </Svg>
      </CamK>
      <Big text="120" at={n} y={150} size={170} />
    </>);
  }, amb: WIND },

  // 47  Only one man, John D. Lee, is ever convicted.  Lee alone (name card); the gavel.
  { a: ln(47), el: (t, dur) => {
    const jo = t(wd(47, "john")), cv = t(wd(47, "convicted"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 1250, 560), K(cv, 1.0, 960, 540, 8)]}>
        <Svg bg={<P n="37_ut" {...OUT} grade="dim" />}>
          <C c={JDL} pose={1} x={1350} y={FY} e="solemn" fx="frown" />
          <GH x={640} y={470} at={cv} s={1} />
        </Svg>
      </CamK>
      <Name name="John D. Lee" at={jo} until={cv - 4} />
    </>);
  }, amb: WIND, sfx: [[sx(47, "convicted", 47), "sub_thump", 0.2]] },

  /* ------------------------------------------------------------------------------------------- SOUTH DAKOTA */
  // 48  South Dakota, South Dakota, December 1890.  STATE TITLE (Wounded Knee).
  { a: ln(48), el: (t, dur) => <StateTitle st="sd" pin="woundedknee" pinT={t(wd(48, "dakota", 1))} date="DECEMBER 1890" dateT={t(wd(48, "december"))} dur={dur} q="none" />, amb: WIND },

  // 49  Agency police sent to arrest Sitting Bull kill him.  Agency police walk through the snow camp; then Sitting
  // Bull alone (name card); a flash from off-screen; his figure fades.
  { a: ln(49), el: (t, dur) => {
    const si = t(wd(49, "sitting")), ki = t(wd(49, "kill"));
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540)]}>
          <Svg bg={<P n="38_sd" {...OUT} grade="cold" />}>
            <March cs={[PO, PO]} x0={300} dx={190} n={3} w={[0, dur]} dir={1} e="solemn" fx="squint" />
          </Svg>
        </CamK>],
        [si - 4, <CamK key="b" dur={dur} keys={[K(si - 4, 1.1, 1250, 560)]} shake={[[ki + 1, 6, 5]]}>
          <Svg bg={<P n="38_sd" {...OUT} grade="cold" />}>
            <FadeOut at={ki + 6} frames={20}><C c={SBU} pose={1} x={1350} y={FY} e={[[0, "solemn"], [ki, "surprised"]]} /></FadeOut>
            <Flash at={ki} o={0.6} />
          </Svg>
        </CamK>],
      ]} />
      <Name name="Sitting Bull" at={si} until={ki} />
    </>);
  }, amb: WIND, sfx: [[sx(49, "kill", 49), "pistol", 0.2]] },

  // 50-51  Two weeks later at Wounded Knee, the Seventh Cavalry opens fire on a Lakota band.  The camp: Lakota
  // families on the left, the soldiers' line on the right; muzzle flashes; smoke.
  { a: ln(50), el: (t, dur) => {
    const op = t(wd(51, "opens")), fi = t(wd(51, "fire"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(fi, 1.04, 960, 540, 10)]} shake={[[fi, 10, 4]]}>
        <Svg bg={<P n="38_sd" {...OUT} grade="cold" />}>
          {[0, 1, 2].map((i) => <C key={i} c={[LAK, DAK, LAK][i]} pose={1} x={320 + i * 180} y={FY - (i % 2) * 10} e={[[0, "worried"], [fi + 4, "surprised"]]} fx={[[0, "sweat"], [fi + 4, "shock"]]} />)}
          {[0, 1, 2].map((i) => <C key={`s${i}`} c={NG} pose={3} x={1250 + i * 190} y={FY - (i % 2) * 10} flip e="angry" fx="squint" />)}
          {Array.from({ length: 6 }, (_, k) => <Muzzle key={k} x={1250 + (k % 3) * 190 - 225} y={735 - (k % 2) * 10} at={fi + k * 4} r={34} />)}
          <At at={fi + 8}><Smoke x={1000} y={520} s={1.6} n={6} c="#8a8580" /></At>
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(51, "fire", 50), "gunburst", 0.25]] },

  // 52-53  Somewhere between 150 and 300 are killed, many of them women and children.  The empty, darkened camp in
  // the snow; 150-300.
  { a: ln(52), el: (t, dur) => {
    const n = t(wd(52, "150"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(30, 1.06, 960, 520, Math.max(40, dur - 30))]}>
        <Svg bg={<P n="38_sd" {...OUT} grade="night" />} />
      </CamK>
      <Big text={"150 \u2013 300"} at={n} y={150} size={150} />
    </>);
  }, amb: WIND },

  /* ------------------------------------------------------------------------------------------- OREGON */
  // 54  Oregon, Oregon, 1857.  STATE TITLE (Salem).
  { a: ln(54), el: (t, dur) => <StateTitle st="or" pin="salem" pinT={t(wd(54, "oregon", 1))} date="1857" dateT={t(wd(54, "1857"))} dur={dur} q="none" />, amb: WIND },

  // 55-56  Voters approve a constitution banning Black people from moving to the state.  The polling place: ballots
  // drop in; the CONSTITUTION; a Black settler arriving is stopped by a barricade.
  { a: ln(55), el: (t, dur) => {
    const ap = t(wd(55, "approve")), co = t(wd(55, "constitution")), ba = t(wd(55, "banning"));
    const w: [number, number] = [0, ba];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ba, 1.05, 1100, 540, 10)]}>
        <Svg bg={<P n="39_or" {...IN} />}>
          <Pop at={0} x={560} y={1000} s={1}><BallotBox /></Pop>
          {[0, 1].map((i) => <C key={i} c={VOT} pose={1} x={300 + i * 170} y={FY - i * 10} e="neutral" />)}
          <Pop at={ap} x={560} y={700} s={0.8}><Ballot /></Pop>
          <Pop at={co} x={960} y={360} s={1.1} rot={-4} drop><Paper title="CONSTITUTION" w={300} /></Pop>
          <Walker c={BV} x={from(1550, w, -1)} w={w} dir={-1} e={[[0, "neutral"], [ba + 4, "worried"]]} fx={[[ba + 4, "sweat"]]} flipEnd />
          <Pop at={ba} x={1300} y={1010} s={0.8}><Barricade /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 57-58  Oregon becomes the only free state admitted with an exclusion clause.  Quill the presenter at the US map:
  // Oregon alone in red.
  { a: ln(57), el: (t, dur) => {
    const on = t(wd(57, "only"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(on, 1.12, 900, 480, 10)]}>
        <Svg bg={<USMap red={[["or", on]]} hl="or" />}>
          <Q2 pose="speaking_facing_right" x={1440} y={1100} h={360} flip><Pointer a={-30} len={160} /></Q2>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 59  It wasn't removed until 1926.  The clause paper; the years run 1857 -> 1926; a red X.
  { a: ln(59), el: (t, dur) => {
    const re = t(wd(59, "removed")), y = t(wd(59, "1926"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<Studio dark={0.35} flag={false} />}>
          <Pop at={0} x={760} y={500} s={1.5} rot={-4}><Paper title="CLAUSE" w={250} /></Pop>
          <Pop at={0} x={1300} y={500} s={1.4}><YearCount at={0} f1={y} y0={1857} y1={1926} /></Pop>
          <g transform="translate(760 500)"><XSlash at={y} s={1.2} /></g>
        </Svg>
      </CamK>
      <Year y="1926" at={y} />
    </>);
  }, amb: ROOM, sfx: [[sx(59, "removed", 59), "type_tick", 0.08]] },

  /* ------------------------------------------------------------------------------------------- VERMONT */
  // 60  Vermont, Vermont, 1931.  STATE TITLE (Montpelier).
  { a: ln(60), el: (t, dur) => <StateTitle st="vt" pin="montpelier" pinT={t(wd(60, "vermont", 1))} date="1931" dateT={t(wd(60, "1931"))} dur={dur} q="none" />, amb: WIND },

  // 61-62  The legislature legalizes sterilizing people the state considers unfit.  The clinic corridor: the LAW
  // drops; a medical clipboard; an UNFIT label.
  { a: ln(61), el: (t, dur) => {
    const le = t(wd(61, "legalizes")), st = t(wd(61, "sterilizing")), un = t(wd(62, "unfit"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(un, 1.06, 1000, 520, 10)]}>
        <Svg bg={<P n="40_vt" {...IN} />}>
          <Pop at={le} x={620} y={420} s={1.2} rot={-5} drop><Paper title="1931 LAW" w={250} /></Pop>
          <Pop at={st} x={1250} y={480} s={1.3}><Clip /></Pop>
          <Pop at={un} x={1250} y={280} s={0.9} rot={-6}><Plaque t="UNFIT" c="#8a1f1f" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(61, "legalizes", 61, 8), "paper", 0.1]] },

  // 63-64  More than 250 people are sterilized, mostly poor, disabled, Indigenous or mixed race.  250+; people stand in
  // the corridor, one appearing on each word.
  { a: ln(63), el: (t, dur) => {
    const ws = ["poor", "disabled", "indigenous", "mixed"].map((w) => t(wd(64, w)));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="40_vt" {...IN} grade="dim" />}>
          {[FAR, VOT, LAK, BV].map((c, i) => <C key={i} c={c} pose={1} x={480 + i * 320} y={FY - (i % 2) * 10} e="solemn" at={ws[i]} />)}
        </Svg>
      </CamK>
      <Big text="250+" at={t(wd(63, "250"))} y={150} size={170} />
    </>);
  }, amb: ROOM },

  // 65  Vermont apologized in 2021.  The APOLOGY paper; 2021; Quill pleads.
  { a: ln(65), el: (t, dur) => {
    const ap = t(wd(65, "apologized"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="40_vt" {...IN} />}>
          <Pop at={ap} x={1150} y={460} s={1.3} rot={-4} drop><Paper title="APOLOGY" w={250} /></Pop>
          <Q2 pose="pardon_plea" x={620} y={QY} h={400} />
        </Svg>
      </CamK>
      <Year y="2021" at={t(wd(65, "2021"))} />
    </>);
  }, amb: ROOM, sfx: [[sx(65, "apologized", 65, 8), "paper", 0.1]] },

  /* ------------------------------------------------------------------------------------------- ARKANSAS */
  // 66  Arkansas, Arkansas, 1957.  STATE TITLE (Little Rock).
  { a: ln(66), el: (t, dur) => <StateTitle st="ar" pin="littlerock" pinT={t(wd(66, "arkansas", 1))} date="1957" dateT={t(wd(66, "1957"))} dur={dur} q="none" />, amb: WIND },

  // 67-69  Governor Orval Faubus uses the National Guard to block nine Black students from Little Rock Central High.
  // Faubus (name card); guardsmen line up at the school steps; the students walk up and stop; 9.
  { a: ln(67), el: (t, dur) => {
    const or = t(wd(67, "orval")), us = t(wd(67, "uses")), bl = t(wd(68, "block")), ni = t(wd(68, "nine"));
    const w: [number, number] = [bl - 30, bl + 10];
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.1, 1250, 560)]}>
          <Svg bg={<P n="41_ar" {...OUT} />}>
            <C c={FAU} pose={4} x={1400} y={FY} e="angry" fx="squint" talk={[0, us]} />
          </Svg>
        </CamK>],
        [us, <CamK key="b" dur={dur} keys={[K(us, 1.0, 960, 540), K(ni, 1.05, 960, 560, 10)]}>
          <Svg bg={<P n="41_ar" {...OUT} />}>
            <Row cs={[NG]} xs={[1000, 1180, 1360, 1540]} flip e="angry" fx="squint" />
            {[0, 1, 2].map((i) => <Walker key={i} c={[LRG, LRB, LRG][i]} x={from(320 + i * 170, w, 1)} w={w} dir={1} h={PH * 0.9}
              e={[[0, "neutral"], [bl + 12, "worried"]]} fx={[[bl + 12, "sweat"]]} />)}
          </Svg>
        </CamK>],
      ]} />
      <Name name="Orval Faubus" at={or} until={us} />
      <Big text="9" at={ni} y={150} size={170} />
    </>);
  }, amb: CROWD },

  // 70  Eisenhower sends the 101st Airborne to walk them in.  Eisenhower (name card), then soldiers escort the
  // students up to the doors.
  { a: ln(70), el: (t, dur) => {
    const se = t(wd(70, "sends")), wa = t(wd(70, "walk"));
    const w: [number, number] = [se + 4, dur + 20];
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.1, 1250, 560)]}>
          <Svg bg={<Studio flag />}>
            <C c={IKE} pose={4} x={1400} y={FY} e="solemn" talk={[0, se + 10]} />
          </Svg>
        </CamK>],
        [se + 4, <CamK key="b" dur={dur} keys={[K(se + 4, 1.0, 960, 540), K(wa, 1.05, 1000, 560, 14)]}>
          <Svg bg={<P n="41_ar" {...OUT} />}>
            {[0, 1, 2, 3, 4].map((i) => <Walker key={i} c={[NG, LRG, LRB, LRG, NG][i]} x={100 + i * 210} w={w} dir={1} h={PH * (i % 4 ? 0.9 : 1)} e={i % 4 ? "solemn" : "solemn"} />)}
          </Svg>
        </CamK>],
      ]} />
      <Name name="Dwight Eisenhower" at={0} until={se + 4} />
    </>);
  }, amb: CROWD },

  // 71  Faubus is reelected four more times.  Faubus, smug; four ballots pop one by one.
  { a: ln(71), el: (t, dur) => {
    const fo = t(wd(71, "four"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="41_ar" {...OUT} grade="dim" />}>
          <C c={FAU} pose={1} x={1350} y={FY} flip e="pleased" fx="squint" />
          {[0, 1, 2, 3].map((i) => <Pop key={i} at={fo + i * 5} x={420 + (i % 2) * 260} y={380 + Math.floor(i / 2) * 300} s={0.85} rot={i * 6 - 9}><Ballot /></Pop>)}
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 72  Counter: doesn't move.
  { a: ln(72), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="41_ar" {...OUT} grade="dim" />}>
        <Counter x={1240} y={QY} h={440} from={15.5} to={15.5} at={0} />
      </Svg>
    </CamK>
  ), amb: ROOM },

  /* ------------------------------------------------------------------------------------------- VIRGINIA */
  // 73  Virginia, Virginia, 1959.  STATE TITLE (Farmville).
  { a: ln(73), el: (t, dur) => <StateTitle st="va" pin="farmville" pinT={t(wd(73, "virginia", 1))} date="1959" dateT={t(wd(73, "1959"))} dur={dur} q="none" />, amb: WIND },

  // 74-76  Rather than integrate, Prince Edward County closes its public schools for five years.  The school: a
  // chain and padlock on the doors; the calendar runs to 5 YEARS.
  { a: ln(74), el: (t, dur) => {
    const cl = t(wd(75, "closes")), fi = t(wd(76, "five"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(cl, 1.25, 1150, 420, 8)]}>
        <Svg bg={<P n="42_va" {...OUT} />}>
          <Pop at={cl} x={960} y={300} s={1.1}><Chain /></Pop>
          <Pop at={fi - 6} x={1500} y={330} s={0.9}><CalCount at={fi} to={5} f1={fi + 24} /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: WIND, sfx: [[sx(75, "closes", 74), "clang", 0.15]] },

  // 77-78  Most Black children there go without public school until the Supreme Court forces them open in 1964.
  // Children wait outside the chained school; the gavel; the chain is cut; they smile.
  { a: ln(77), el: (t, dur) => {
    const su = t(wd(78, "supreme")), op = t(wd(78, "open"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(op, 1.05, 960, 560, 10)]}>
        <Svg bg={<P n="42_va" {...OUT} />}>
          <Swap t={op} a={<Pop at={0} x={960} y={300} s={1.1}><Chain /></Pop>} b={null} />
          {[0, 1, 2, 3].map((i) => <C key={i} c={[LRB, LRG, LRB, LRG][i]} pose={1} x={[420, 600, 1320, 1500][i]} y={FY - (i % 2) * 10} h={PH * 0.85}
            e={[[0, "worried"], [op + 4, "pleased"]]} fx={[[op + 4, "grin"]]} />)}
          <GH x={960} y={620} at={su + 4} s={1} />
        </Svg>
      </CamK>
      <Year y="1964" at={t(wd(78, "1964"))} />
    </>);
  }, amb: WIND, sfx: [[sx(78, "supreme", 77, 4), "sub_thump", 0.2], [sx(78, "open", 77), "clang", 0.12]] },

  /* ------------------------------------------------------------------------------------------- ALABAMA */
  // 79  Alabama, Alabama, March 7th, 1965.  STATE TITLE (Selma).
  { a: ln(79), el: (t, dur) => <StateTitle st="al" pin="selma" pinT={t(wd(79, "alabama", 1))} date="MARCH 7, 1965" dateT={t(wd(79, "march"))} dur={dur} q="none" />, amb: WIND },

  // 80-82  About 600 people set out from Selma to march to Montgomery, the state capital, for the right to vote.  The
  // Alabama map: a dashed route from Selma to Montgomery; 600; a ballot.
  { a: ln(80), el: (t, dur) => {
    const n = t(wd(80, "600")), mo = t(wd(81, "montgomery")), vo = t(wd(82, "vote"));
    const [sx0, sy0] = cityAt("al", "selma", 960, 600, 760, 900), [mx, my] = cityAt("al", "montgomery", 960, 600, 760, 900);
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(mo, 1.25, (sx0 + mx) / 2, (sy0 + my) / 2, 16)]}>
        <Svg bg={<Water id="w-al4" />}>
          <StateShape st="al" cx={960} cy={600} w={760} h={900} pin="selma" pinAt={0} />
          <Pin x={mx} y={my} at={mo} />
          <Trace x0={sx0} y0={sy0} x1={mx} y1={my} at={mo - 10} frames={18} />
          <Pop at={vo} x={(sx0 + mx) / 2 + 160} y={(sy0 + my) / 2 - 140} s={0.6}><Ballot /></Pop>
        </Svg>
      </CamK>
      <Big text="600" at={n} y={150} size={170} />
    </>);
  }, amb: WIND },

  // 83-84  In Selma's county, Black residents were a majority. Only about 2% of them were registered.  Quill the
  // presenter at a grid of 100 people: the majority turn brown; only 2 light up.
  { a: ln(83), el: (t, dur) => {
    const ma = t(wd(83, "majority")), re = t(wd(84, "registered"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(re, 1.08, 1100, 500, 10)]}>
        <Svg bg={<Studio dark={0.2} flag={false} />}>
          <People x={820} y={200} ma={ma} re={re} reg={2} />
          <Q2 pose="speaking_facing_right" x={420} y={QY} h={400}><Pointer a={-24} len={170} /></Q2>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 85  The marchers cross the Edmund Pettus Bridge.  Marchers walk onto the bridge in two rows.
  { a: ln(85), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(20, 1.05, 960, 560, Math.max(30, dur - 20))]}>
      <Svg bg={<P n="43_al" {...OUT} />}>
        <March cs={[CRM, LEW, BV, CRM, ED]} x0={-60} dx={240} n={5} w={[0, dur + 20]} dir={1} rows={2} e="solemn" />
      </Svg>
    </CamK>
    <Cap text="EDMUND PETTUS BRIDGE" at={t(wd(85, "edmund"))} />
  </>), amb: WIND },

  // 86-88  On the other side, Alabama state troopers, sent under Governor George Wallace, and a sheriff's posse, some
  // on horseback.  The trooper line; Wallace alone (name card); the posse fills in behind the troopers.
  { a: ln(86), el: (t, dur) => {
    const ge = t(wd(87, "george")), an = t(ln(88)), ho = t(wd(88, "horseback"));
    return (<>
      <Steps s={[
        [0, <CamK key="a" dur={dur} keys={[K(0, 1.0, 960, 540)]}>
          <Svg bg={<P n="43_al" {...OUT} />}>
            <Row cs={[TRP]} xs={[900, 1080, 1260, 1440, 1620]} flip e="angry" fx="squint" />
          </Svg>
        </CamK>],
        [ge - 6, <CamK key="b" dur={dur} keys={[K(ge - 6, 1.1, 1250, 560)]}>
          <Svg bg={<Studio flag />}>
            <C c={WAL} pose={4} x={1400} y={FY} e="angry" fx="vein" talk={[ge, an]} gesture={10} />
          </Svg>
        </CamK>],
        [an, <CamK key="c" dur={dur} keys={[K(an, 1.0, 960, 540)]}>
          <Svg bg={<P n="43_al" {...OUT} />}>
            <Row cs={[FAR, VOT, MIN]} xs={[1000, 1200, 1400, 1600]} y={FY - 40} h={PH * 0.9} flip e="angry" fx="shout" at={an} step={4} />
            <Row cs={[TRP]} xs={[900, 1080, 1260, 1440, 1620]} flip e="angry" fx="squint" />
          </Svg>
        </CamK>],
      ]} />
      <Name name="George Wallace" at={ge} until={an} />
    </>);
  }, amb: WIND, sfx: [[sx(88, "horseback", 86), "gallop", 0.15]] },

  // 89-90  The troopers order them to disperse, then they advance: clubs, tear gas.  Marchers (left) and the trooper
  // line (right) face each other; the troopers walk forward; grey gas rolls over everyone.
  { a: ln(89), el: (t, dur) => {
    const di = t(wd(89, "disperse")), ad = t(wd(90, "advance")), ga = t(wd(90, "gas"));
    const w: [number, number] = [ad, ad + 40];
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ga, 1.05, 900, 560, 12)]} shake={[[ga, 8, 4]]}>
        <Svg bg={<P n="43_al" {...OUT} />}>
          {[0, 1, 2].map((i) => <C key={i} c={[CRM, LEW, BV][i]} pose={1} x={300 + i * 180} y={FY - (i % 2) * 10} e={[[0, "solemn"], [ad + 6, "worried"]]} fx={[[ad + 6, "sweat"], [ga + 6, "sweat tremble"]]} />)}
          {[0, 1, 2].map((i) => <Walker key={i} c={TRP} x={1250 + i * 180} w={w} dir={-1} e="angry" fx="squint" end={3} flipEnd talk={i === 0 ? [di - 10, ad] : undefined} />)}
          <At at={ga}><Smoke x={700} y={720} s={2.4} n={7} c="#cfd2c8" /><Smoke x={1100} y={680} s={2.2} n={6} c="#d9dbd2" /></At>
        </Svg>
      </CamK>
    );
  }, amb: CROWD },

  // 91-92  A 25-year-old John Lewis, later a congressman, has his skull fractured.  Lewis with his VOTE sign (never
  // flipped) in the gas (name card); on "fractured" a red ring on his head; he sinks.
  { a: ln(91), el: (t, dur) => {
    const jo = t(wd(91, "john")), co = t(wd(91, "congressman")), fr = t(wd(92, "fractured"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1250, 560), K(fr, 1.2, 1250, 600, 8)]}>
        <Svg bg={<P n="43_al" {...OUT} grade="dim" />}>
          <Swap t={fr + 6} a={<C c={LEW} pose={4} x={1300} y={FY} e={[[0, "solemn"], [fr, "surprised"]]} fx={[[fr, "shock"]]} />}
            b={<C c={LEW} pose={1} x={1300} y={FY + 60} rot={-12} e="worried" blinkNow />} />
          <Mark x={1300} y={FY - PH * 0.95} at={fr} r={20} />
          <Smoke x={700} y={700} s={2} n={6} c="#cfd2c8" />
        </Svg>
      </CamK>
      <Name name="John Lewis" at={jo} until={co + 20} />
    </>);
  }, amb: CROWD },

  // 93  Dozens are hospitalized and the cameras are rolling.  The hospital ward: a marcher in bed, a clipboard; the
  // TV camera's red light.
  { a: ln(93), el: (t, dur) => {
    const ho = t(wd(93, "hospitalized")), ca = t(wd(93, "cameras"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(ca, 1.05, 960, 560, 10)]}>
        <Svg bg={<P {...BEDV} />}>
          <C c={CRM} pose={1} x={1110} y={340} h={520} rot={-90} e="worried" fx="sweat" />
          <Blanket />
          <Pop at={ho} x={1745} y={326} s={0.8}><Clip /></Pop>
          <Pop at={ca} x={300} y={FY} s={1}><g transform="scale(-1 1)"><TVCam /></g></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 94  That night, ABC interrupts a movie to show the footage.  A living-room TV: the late movie, then the bridge
  // footage; two viewers watch.
  { a: ln(94), el: (t, dur) => {
    const ir = t(wd(94, "interrupts")), fo = t(wd(94, "footage"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(fo, 1.12, 960, 480, 10)]}>
        <Svg bg={<Studio dark={0.55} flag={false} />}>
          <Glow x={960} y={460} r={600} c="#bfd8ff" o={0.3} id="tv94" />
          <g transform="translate(960 470)"><TVSet screen={<Swap t={ir + 6} a={<Movie />} b={<g><P n="43_al" grade="dim" /><Smoke x={900} y={760} s={2.2} n={6} c="#cfd2c8" />
            <Row cs={[TRP]} xs={[1200, 1400, 1600]} flip e="angry" /><Row cs={[CRM, BV]} xs={[400, 600]} e="worried" /></g>} />} /></g>
          <C c={BV} pose={6} x={260} y={FY + 40} e="surprised" fx="shock" />
          <C c={VOT} pose={6} x={1660} y={FY + 40} flip e="surprised" fx="shock sweat" />
        </Svg>
      </CamK>
    );
  }, amb: ROOM },

  // 95  The day becomes known as Bloody Sunday.  The bridge in the settling gas; BLOODY SUNDAY in red.
  { a: ln(95), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(10, 1.05, 960, 520, Math.max(20, dur - 10))]}>
      <Svg bg={<P n="43_al" {...OUT} grade="dim" />}>
        <Smoke x={960} y={720} s={2.6} n={7} c="#bfc2b8" />
      </Svg>
    </CamK>
    <Big text="BLOODY SUNDAY" at={t(wd(95, "bloody"))} y={150} size={130} color="#ff4a4a" />
  </>), amb: WIND },

  // 96-98  Eight days later, President Lyndon Johnson goes before Congress and says, "...And we shall overcome."
  // The House chamber: LBJ at the rostrum's side, the members listening; his quote in a bubble.
  { a: ln(96), el: (t, dur) => {
    const ei = t(wd(96, "eight")), ly = t(wd(96, "lyndon")), go = t(wd(97, "goes")), we = t(ln(98));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.1, 1150, 560), K(go, 1.0, 960, 540, 10), K(we, 1.05, 1000, 540, 8)]}>
        <Svg bg={<P n="65_al" {...IN} />}>
          <Pop at={ei} x={560} y={300} s={0.8} until={go}><Cal big="8" small="DAYS" /></Pop>
          <C c={LBJ} pose={3} x={1300} y={FY} flip e={[[0, "solemn"], [we, "solemn"]]} talk={[we, dur]} gesture={10} />
          <At at={go}><Row cs={[AG, JDG, ED, AG]} xs={[300, 480, 660, 840]} y={FY + 10} h={PH * 0.9} e="solemn" /></At>
          <Bubble x={1020} y={230} w={780} h={180} text="AND WE SHALL OVERCOME." tx={1250} ty={430} at={we} size={44} />
        </Svg>
      </CamK>
      <Name name="Lyndon Johnson" at={ly} until={go} />
    </>);
  }, amb: ROOM },

  // 99  By August, the Voting Rights Act is law.  The ACT with its seal drops; the marchers, Lewis with his VOTE
  // sign, Dr King and a voter, smile; a ballot.
  { a: ln(99), el: (t, dur) => {
    const vr = t(wd(99, "voting")), la = t(wd(99, "law"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540)]}>
        <Svg bg={<P n="43_al" {...OUT} />}>
          {[0, 1, 2, 3].map((i) => <C key={i} c={[CRM, MLK, BV, LEW][i]} pose={i === 3 ? 4 : 1} x={[300, 520, 1380, 1600][i]} y={FY - (i % 2) * 10}
            e={[[0, "solemn"], [la + 4, "pleased"]]} fx={[[la + 4, "grin"]]} />)}
          <Pop at={vr} x={960} y={420} s={1.3} rot={-4} drop><Paper title="VOTING RIGHTS ACT" w={330} /></Pop>
          <Pop at={la} x={1090} y={300} s={0.9}><Doc /></Pop>
        </Svg>
      </CamK>
      <Year y="1965" at={t(wd(99, "august"))} />
    </>);
  }, amb: CROWD, sfx: [[sx(99, "voting", 99, 8), "paper", 0.12]] },

  // 100  Counter: doesn't move.
  { a: ln(100), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 960, 560)]}>
      <Svg bg={<P n="43_al" {...OUT} grade="dim" />}>
        <Counter x={1240} y={QY} h={440} from={15.5} to={15.5} at={0} />
      </Svg>
    </CamK>
  ), amb: WIND },
];

export const DUSD4 = D;
export const USD4_DURATION = epDuration(D);
export const USDPart4: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS_USD4} noAudio={noAudio} />;
