import React from "react";
import { AbsoluteFill } from "remotion";
import { Board, Episode, epDuration, makeAlign, type EpData, type Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cap } from "../Thanksgiving3/Kit";
import { Horse, YearFlip } from "../AJ/AJ1bParts";
import { StateShape } from "../USD/MG";
import { CamK, type CK } from "../WHD/WKit";
import { Ghost } from "../VPD/VPDKit";
import { Beam, Clock } from "../VPD/Sample40";
import { Backs } from "../VPD/Sample40Bg";
import { eyes, HC, type HCProps } from "./HC";
import { Q } from "./Quill";
import { BallotBox, Bank, Bars, BG, Blast, BreakMap, Broom, Bubble, Bulb, Cell, Cloud, Coins, Column, Fall, FG, Fireworks, Glow, Hand, HandDefs, INK, Kick, Meter, Mv, NameC, NightSky, Notice, On, Panel, Paper, Papers, Pop, Pr, R, Rope, Shadow, Slam, Sun, Tally, Ticket, Tint, Trap, Trophy, TypePlate, Word } from "./HKit";
import DATA from "./ep/hate1.json";

/** "Vice Presidents Who Secretly Hated Their President", first five minutes (VO 0 - 298.8 s): cold open, the rules of
 * the Hate-O-Meter, Adams/Jefferson, Jefferson/Burr, Madison/Clinton. Cast = SVG puppets of the user's sheets (HC). */
const D = DATA as unknown as EpData;
const { ln, wd } = makeAlign(D);
const ADA = "John_Adams", JEF = "Thomas_Jefferson", BUR = "Aaron_Burr", IKE = "Dwight_D_Eisenhower", NIX = "Richard_Nixon", CAL = "James_Thomson_Callender", HAM = "Hamilton", MAD = "James_Madison", CLI = "George_Clinton", JCC = "John_C_Calhoun", AJ = "Andrew_Jackson", GWB = "George_W_Bush", RUM = "Donald_Rumsfeld", CHE = "Dick_Cheney", HAI = "Alexander_Haig", CAR = "Jimmy_Carter", MON = "Walter_Mondale", LBJ = "Lyndon_B_Johnson", HHH = "Hubert_Humphrey", HST = "Harry_S_Truman", FDR = "Franklin_D_Roosevelt";
const C = (at: number, z: number, x = 960, y = 540, f = 9, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
const K = 0.68, HQ = 520, G = 1032;
const ROOM: [string, number][] = [["room", 0.06]], NIGHT: [string, number][] = [["night", 0.07]], BIRDS: [string, number][] = [["birds", 0.07]], CROWD: [string, number][] = [["crowd", 0.07]], FIRE: [string, number][] = [["fire", 0.06]], WIND: [string, number][] = [["wind", 0.08]];
const near = (c: string, p: number | string, x: number, y: number, k: number, flip = false, dy = 60): [number, number] => { const e = eyes(c, p, x, y, k, flip); return [e[0], e[1] + dy]; };

const Stage: React.FC<{ dur: number; bg: React.ReactNode; keys?: CK[]; shake?: [number, number, number][]; drift?: number; over?: React.ReactNode; children?: React.ReactNode }> = ({ dur, bg, keys = [C(0, 1)], shake, drift, over, children }) => (
  <AbsoluteFill><CamK dur={dur} keys={keys} shake={shake} drift={drift}><Svg bg={bg}><HandDefs />{children}</Svg></CamK>{over}</AbsoluteFill>);
/** actor with a contact shadow */
const P: React.FC<HCProps & { sh?: number }> = ({ sh, ...p }) => <>{sh !== 0 && !p.enter && !p.walk && <On at={p.at} until={p.until}><Shadow x={p.x} y={p.y} r={sh ?? 250 * (p.k ?? K)} /></On>}<HC k={K} {...p} /></>;
const talkQ = (x: number, y = G, h = HQ, flip = false, k = "q") => <React.Fragment key={k}><Shadow x={x} y={y - 4} r={h * 0.27} /><Q pose="speaking_facing_right" x={x} y={y} h={h} flip={flip} /></React.Fragment>;

// ---- press room lectern (plate 14): actor behind it, own microphones in front
const LECT = "868,604 884,592 930,587 1264,587 1330,592 1346,604 1346,636 1324,648 1324,1080 890,1080 890,648 868,636";
const Mics: React.FC = () => <g stroke={INK} strokeWidth={6}>{[-90, 0, 90].map((d) => <g key={d}><path d={`M ${1105 + d * 0.5} 594 L ${1105 + d} 545`} strokeWidth={13} /><rect x={1105 + d - 17} y={500} width={34} height={54} rx={16} fill="#a9aeb7" /><path d={`M ${1105 + d - 15} 516 h 30 M ${1105 + d - 15} 529 h 30`} strokeWidth={4} /></g>)}</g>;
const Press: React.FC<{ children: React.ReactNode; cheer?: [number, number]; crowd?: boolean; front?: React.ReactNode }> = ({ children, cheer, crowd = true, front }) => <><clipPath id="lect"><rect x={0} y={-400} width={1920} height={1000} /></clipPath><g clipPath="url(#lect)">{children}</g><FG n="14b" pts={LECT} /><Mics />{front}{crowd && <Backs y={905} n={8} r={92} seed={3} cheer={cheer} />}</>;
// ---- print shop (plate 04): the work table with its paper stacks stands in front of whoever is on the left
const TBL = "0,706 148,694 303,716 303,812 380,806 380,790 465,770 600,790 602,818 660,832 663,903 850,930 850,996 790,1012 790,1080 0,1080";
const DESK = "0,918 130,888 250,846 400,833 1920,833 1920,1080 0,1080";
const Tbl: React.FC<{ o?: number }> = ({ o = 0 }) => <><FG n="04" pts={TBL} />{o > 0 && <clipPath id="tbl"><polygon points={TBL} /></clipPath>}{o > 0 && <g clipPath="url(#tbl)"><Tint o={o} /></g>}</>;
const IX = 1105, IY = 772, IK = 0.6;
/** a sheet of handwriting and a quill pen, held in the hands (HC hold) */
const Sheet: React.FC<{ s?: number; rot?: number; lines?: number }> = ({ s = 1, rot = -8, lines = 5 }) => <g transform={`rotate(${rot}) scale(${s})`} stroke={INK} strokeLinejoin="round" strokeLinecap="round"><path d="M -84 -104 L 86 -110 L 92 98 L -78 106 Z" fill="#f6ecd2" strokeWidth={11} />{Array.from({ length: Math.max(0, Math.min(5, Math.floor(lines))) }, (_, i) => <path key={i} d={`M -54 ${-66 + i * 34} q 14 -8 28 0 t 28 0 t 28 0 t ${i % 2 ? 10 : 26} -2`} fill="none" strokeWidth={5.5} />)}</g>;
const Writing: React.FC<{ to: number }> = ({ to }) => { const f = useCurrentFrame(); return <g transform="translate(-62 -58)"><Sheet lines={1 + (f / to) * 4} /></g>; };
const Pen: React.FC = () => <g stroke={INK} strokeLinejoin="round" strokeLinecap="round"><path d="M -34 40 L 16 -26" strokeWidth={9} /><path d="M 10 -18 C 6 -80 50 -150 104 -166 C 110 -110 74 -40 18 -20 Z" fill="#fbfaf4" strokeWidth={9} /><path d="M 18 -26 Q 48 -86 88 -140" fill="none" strokeWidth={4.5} /></g>;

// ---- vote columns: the two men ride on their own totals
const VCOL = { a: "#2f5fa8", b: "#b3282d" };

const shots: Shot[] = [
  // 0-1 --------------------------------------------------------------------------------- cold open: August 24, 1960
  { a: 0, amb: CROWD, sfx: [[2, "shutter", 0.14], [30, "shutter", 0.1], [Math.round(ln(1) * 30) + 34, "shutter", 0.1]],
    el: (t, d) => { const one = t(wd(1, "one")), e = near(IKE, 0, IX, IY, IK);
      return <Stage dur={d} keys={[C(0, 1.02, 960, 600), C(t(ln(1)), 1.26, 1080, 445, 14, "inOut"), C(one, 1.32, e[0], e[1] + 6)]} bg={<BG n="14b" />} over={<Cap text="August 24, 1960" at={4} until={t(ln(1))} />}>
        <Press cheer={[t(wd(1, "reporter")), one + 8]}><HC c={IKE} x={IX} y={IY} k={IK} act={[[0, "GW"], [40, "GG"], [t(ln(1)), "DC"], [t(wd(1, "president")), "TG"], [one, "GI"]]} e={[[0, "happy"], [t(ln(1)), "n"], [t(wd(1, "president")), "happy"], [one + 6, "side"]]} /></Press></Stage>; } },
  // 2 ---- Nixon wants the job; name one idea
  { a: ln(2), amb: CROWD, sfx: [[Math.round((wd(2, "running") - ln(2)) * 30), "cheer", 0.09]],
    el: (t, d) => { const so = t(wd(2, "so")) - 2, nix = t(wd(2, "nixon"));
      return <Steps s={[[0, <Stage key="a" dur={d} keys={[C(0, 1.12, 700, 520), C(nix - 4, 1.3, 620, 420), C(t(wd(2, "is")) - 1, 1.06, 860, 540, 6)]} bg={<BG n="24" />} over={<NameC name="Richard|Nixon" side="R" at={nix - 4} until={t(wd(2, "is"))} />}>
            <On at={nix - 4} until={t(wd(2, "is"))}><Tint o={0.62} /></On>
            <P c={NIX} p={1} x={620} y={1000} act={[[0, "HW"], [nix, "HH"], [t(wd(2, "running")), "UU"]]} e={[[0, "smug"], [nix, "happy"], [t(wd(2, "running")), "grin"]]} />
            <On until={nix - 4}>{talkQ(1430, 1004, 540, true)}</On><On at={t(wd(2, "is"))}>{talkQ(1430, 1004, 540, true)}</On></Stage>],
        [so, <Stage key="b" dur={d} keys={[C(0, 1.24, 860, 430), C(t(wd(2, "major")), 1.34, 830, 400, 10)]} bg={<BG n="14b" />}>
            <Press crowd={false}><HC c={IKE} x={IX} y={IY} k={IK} act={[[0, "GI"], [so + 14, "DC"], [t(wd(2, "idea")), "BG"], [t(wd(2, "adopted")), "KK"]]} e={[[0, "n"], [so + 14, "side"], [t(wd(2, "idea")), "worried"], [t(wd(2, "adopted")), "shock"]]} fx={[[0, []], [t(wd(2, "idea")), ["sweat"]]]} /></Press>
            <Cloud x={560} y={290} s={0.95} at={so + 3} from={[930, 330]}><g transform="translate(-10 -6)"><Bulb flick={t(wd(2, "idea"))} /></g></Cloud></Stage>]]} />; } },
  // 3-4 ---- "if you give me a week" / "I don't remember"
  { a: ln(3), amb: CROWD, sfx: [[Math.round((ln(4) - ln(3)) * 30) + 24, "glass", 0.16]],
    el: (t, d) => { const iff = t(wd(3, "if")), wk = t(wd(3, "week")), no = t(ln(4)), e = near(IKE, 0, IX, IY, IK);
      return <Stage dur={d} keys={[C(0, 1.34, 830, 400), C(iff, 1.24, 860, 430), C(no, 1.5, e[0] - 60, e[1] + 10, 6), C(no + 22, 1.24, 860, 430, 8)]} bg={<BG n="14b" />}>
        <Press crowd={false}><HC c={IKE} x={IX} y={IY} k={IK}  talk={[iff, d]} act={[[0, "BC"], [iff, "OO"], [wk - 3, "GI"], [t(wd(3, "might")), "DC"], [no, "GG"], [no + 16, "SS"]]} e={[[0, "worried"], [iff, "n"], [wk, "happy"], [t(wd(3, "might")), "side"], [no, "worried"], [no + 16, "grin"]]} /></Press>
        <Cloud x={560} y={290} s={0.95} from={[930, 330]}><Swap t={wk - 2} a={<g transform="translate(-10 -6)"><Bulb /></g>} b={<Swap t={no} a={<Pr n="Calendar" x={-14} y={-10} w={250} r={R.cal} at={wk - 2} />} b={<g transform="translate(-10 -6)"><Bulb smash={no + 24} /></g>} />} /></Cloud></Stage>; } },
  // 5 ---- eight years, zero ideas
  { a: ln(5), amb: ROOM, sfx: [[Math.round((wd(5, "zero") - ln(5)) * 30), "ding", 0.1]],
    el: (t, d) => { const z = t(wd(5, "zero")), fr = t(wd(5, "friendly")), n = near(NIX, 0, 1400, G, 0.7, true);
      return <Stage dur={d} keys={[C(0, 1.1, 1000, 560), C(z, 1.0), C(fr - 6, 1.5, n[0] - 60, n[1] + 20)]} bg={<BG n="08" />}>
        <g transform="translate(860 640)"><path d="M -220 210 L -250 392 M 220 210 L 250 392" stroke={INK} strokeWidth={16} /><Pr n="TV" x={0} y={0} w={560} r={R.tv} />
          <clipPath id="tvs"><path d="M -164 -148 Q -10 -168 106 -150 Q 122 -20 108 100 Q -20 118 -160 104 Q -176 -20 -164 -148 Z" /></clipPath><g clipPath="url(#tvs)"><rect x={-200} y={-200} width={400} height={400} fill="#8ea08e" /><HC c={IKE} x={-30} y={215} k={0.32} e="smug" /><rect x={-200} y={-200} width={400} height={400} fill="#5d7266" opacity={0.22} /></g></g>
        <P c={NIX} x={1400} y={G} k={0.7} flip act={[[0, "KK"], [z - 10, "GG"], [z + 6, "BD"], [fr - 14, "HF"], [fr + 8, "FF"]]} e={[[0, "shock"], [z - 10, "worried"], [z + 6, "sad"], [fr - 14, "angry"]]} fx={[[0, ["sweat"]], [fr, ["vein"]]]} />
        <Swap t={z} a={<><Shadow x={330} y={G - 4} /><Q pose="nervous_side_glance" x={330} y={G} h={520} /></>} b={<><Shadow x={330} y={G - 4} /><Q popAt={z} pose="scoreboard_facing_left" x={330} y={G} h={560}><Board pose="scoreboard_facing_left" top="IDEAS" big="0" /></Q></>} />
      </Stage>; } },
  // 6 ---- secret manifesto
  { a: ln(6), amb: NIGHT, sfx: [[10, "scribble", 0.12], [Math.round((wd(6, "own") - ln(6)) * 30), "paper", 0.14]],
    el: (t, d) => { const se = t(wd(6, "secretly")), ag = t(wd(6, "against")), e = near(JEF, 2, 860, 1010, 0.7);
      return <Stage dur={d} keys={[C(0, 1.08, 900, 520), C(se, 1.5, e[0], e[1] + 40, 10), C(ag, 1.0, 960, 540, 10)]} bg={<BG n="03" />}>
        <Tint o={0.42} /><Glow x={1492} y={520} r={760} o={0.7} /><Steps s={[[0, <HC key="w" c={JEF} x={860} y={1040} k={0.7} act="RL" look={[[0, [0.2, 0.9]], [se, [1, 0]], [se + 16, [-1, 0]], [se + 30, [0.2, 0.9]]]} e={[[0, "n"], [se, "side"], [se + 34, "smug"]]} hold={{ b: <Writing to={ag} />, f: <Pen /> }} />],
          [ag, <HC key="x" c={JEF} x={960} y={1040} k={0.7} flip at={ag} act={[[ag, "VF"], [t(wd(6, "law")), "HP"]]} e="angry" talk={[ag, d]} fx={[[0, []], [ag + 8, ["vein"]]]} hold={{ b: <Sheet s={0.8} /> }} />]]} />
        <FG n="03" pts={DESK} /><Tint o={0.12} /><Glow x={1492} y={520} r={420} o={0.5} />
        <Pr n="Alien_and_Sedition_Acts" x={350} y={480} w={500} r={R.doc} rot={-5} at={ag} anim="drop" /></Stage>; } },
  // 7 ---- dumped, then accused by his own boss
  { a: ln(7), amb: ROOM, sfx: [[Math.round((wd(7, "dumped") - ln(7)) * 30), "whack", 0.2], [Math.round((wd(7, "dumped") - ln(7)) * 30) + 13, "thud", 0.18], [Math.round((wd(7, "treason") - ln(7)) * 30), "boom", 0.12]],
    el: (t, d) => { const du = t(wd(7, "dumped")), ac = t(wd(7, "accused")), tr = t(wd(7, "treason")), b = near(BUR, 0, 560, G, K);
      return <Stage dur={d} keys={[C(0, 1.06), C(du, 1.12, 900, 600, 4), C(ac, 1.0, 960, 540, 10), C(tr, 1.7, b[0] + 10, b[1] + 20, 6)]} shake={[[du, 9, 14]]} bg={<BG n="10" />}>
        <Hide from={tr + 3} to={9999}><P c={JEF} p={1} x={1420} y={G} flip act={[[0, "HV"], [du - 9, "HF"], [du, "HO"], [du + 26, "MM"], [ac, "HP"], [t(wd(7, "of")), "VI"], [tr, "FP"]]} e={[[0, "smug"], [du - 9, "angry"], [du + 26, "smug"], [ac, "angry"]]} talk={[ac, d]} fx={[[0, []], [ac, ["vein"]]]} /></Hide>
        <Steps s={[[0, <P key="a" c={BUR} x={1010} y={G} e={[[0, "smug"], [du - 5, "shock"]]} act={[[0, "HG"], [du - 5, "OO"]]} />], [du, <React.Fragment key="b"><On at={du + 9}><Shadow x={700} y={1012} r={330} /></On><Mv at={du} f={12} dx={-215} dy={78} rot={-86} ox={1010} oy={840}><HC c={BUR} x={1010} y={G} k={K} act="UU" e="ouch" /></Mv></React.Fragment>], [du + 30, <P key="c" c={BUR} x={560} y={G} at={du + 30} act={[[du + 30, "BV"], [ac, "HT"], [tr, "KK"], [tr + 34, "OO"], [tr + 62, "KK"]]} e={[[0, "ouch"], [du + 42, "angry"], [ac, "worried"], [tr, "shock"]]} fx={[[0, []], [tr, ["sweat"]]]} />]]} />
        <Kick x={1060} y={760} at={du} s={1.5} /></Stage>; } },
  // 8 ---- he simply quit
  { a: ln(8), amb: ROOM, sfx: [[Math.round((wd(8, "quit") - ln(8)) * 30), "paper", 0.2], [Math.round((wd(8, "quit") - ln(8)) * 30), "whoosh", 0.12]],
    el: (t, d) => { const so = t(wd(8, "so")), qu = t(wd(8, "quit")), m = near(JCC, 1, 520, G, K);
      return <Stage dur={d} keys={[C(0, 1.1, 960, 560), C(so, 1.5, m[0] - 10, m[1] + 40, 8), C(qu - 4, 1.0, 960, 540, 7)]} shake={[[qu, 6, 8]]} bg={<BG n="27" />}>
        <Papers x={960} y={640} at={qu} n={12} vx={0} /><Hide from={so + 5} to={qu - 3}><P c={AJ} p={1} x={1420} y={G} flip act={[[0, "HP"], [t(wd(8, "hated")), "FF"], [t(wd(8, "president")), "HI"], [qu + 4, "KK"]]} e={[[0, "angry"], [qu + 4, "shock"]]} talk={[0, so]} fx={[[0, ["vein"]], [qu + 4, []]]} /></Hide>
        <Swap t={qu} a={<P c={JCC} p={1} x={520} y={G} act={[[0, "XX"], [t(wd(8, "hated")), "VV"], [so, "HP"], [qu - 8, "VF"]]} e={[[0, "side"], [t(wd(8, "hated")), "angry"]]} talk={[so, qu]} fx={[[0, []], [so, ["vein"]]]} shiver={5} />} b={<P c={JCC} x={520} y={G} at={qu} act={[[qu, "UU"], [qu + 16, "SS"]]} e="grin" sh={170} />} /></Stage>; } },
  // 9 ---- first ever: walks away at dawn
  { a: ln(9), amb: BIRDS, el: (t, d) => <Stage dur={d} keys={[C(0, 1.18, 900, 580), C(8, 1.05, 960, 560, 60, "inOut")]} bg={<BG n="05" />}>
        <HC c={JCC} p={1} x={740} y={1000} k={0.66} walk={1} e="smug" />{talkQ(350, 1010, 480)}</Stage> },
  // 10 --- title
  { a: ln(10), sfx: [[0, "whoosh", 0.12], [Math.round((wd(10, "hated") - ln(10)) * 30), "sub_thump", 0.25]],
    el: (t, d) => { const h = t(wd(10, "hated")), row: [string, number, number, boolean, number][] = [[ADA, 0, 250, false, 0], [JEF, 1, 520, false, 3], [BUR, 0, 790, false, 6], [AJ, 0, 1130, false, 9], [JCC, 0, 1420, false, 12], [NIX, 0, 1690, false, 15]];
      return <Stage dur={d} drift={0.02} shake={[[h, 8, 10]]} bg={<Sun />}
        over={<svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}><Word x={960} y={76} t="VICE PRESIDENTS WHO" at={t(wd(10, "vice"))} fs={92} /><Word x={700} y={182} t="SECRETLY" at={t(wd(10, "secretly"))} fs={104} c="#ffe27a" /><Word x={1240} y={182} t="HATED" at={h} fs={124} c="#ff3b30" /><Word x={960} y={284} t="THEIR PRESIDENT" at={t(wd(10, "their"))} fs={84} /></svg>}>
        {row.map(([c, p, x, fl, a]) => <P key={c} c={c} p={p} x={x} y={1052} k={0.56} flip={fl} at={a} e={[[0, "happy"], [h, "angry"]]} fx={[[0, []], [h + 3, ["vein"]]]} bounce={0} />)}</Stage>; } },
  // 11 --- not very good at the secretly part
  { a: ln(11), amb: ROOM, sfx: [[Math.round((wd(11, "very") - ln(11)) * 30), "click", 0.2]],
    el: (t, d) => { const v = t(wd(11, "very")), s = t(wd(11, "secretly")), h = near(HAM, 2, 1560, G, K, true);
      return <Stage dur={d} keys={[C(0, 1.08, 900, 560), C(v, 1.0, 960, 540, 5), C(s, 1.9, h[0] - 40, h[1] + 10, 7)]} bg={<BG n="08" />}>
        <Swap t={v} a={<P c={BUR} p={0} x={620} y={G} e="happy" />} b={<P c={BUR} p={2} x={620} y={G} e="angry" />} />
        <Swap t={v + 4} a={<P c={HAM} p={0} x={1560} y={G} flip e="happy" />} b={<P c={HAM} p={2} x={1560} y={G} flip e="shock" shiver={4} fx={["sweat"]} />} />
        <Swap t={v + 5} a={talkQ(270, G, 470)} b={<><Shadow x={270} y={G - 4} r={130} /><Q pose="nervous_side_glance" x={270} y={G} h={470} /></>} /></Stage>; } },
  // 12-13 - I'm Quill
  { a: ln(12), amb: ROOM, el: (t, d) => { const p = t(wd(13, "problem"));
      return <Stage dur={d} keys={[C(0, 1.28, 900, 520), C(p, 1.0, 960, 540, 9)]} bg={<BG n="18" />}>
        <Steps s={[[0, talkQ(880, 1040, 760, false, "a")], [p, <React.Fragment key="b"><Shadow x={880} y={1036} r={200} /><Q pose="deadpan_wings_folded" x={880} y={1040} h={760} /></React.Fragment>]]} /></Stage>; } },
  // 14-16 - trapdoor
  { a: ln(14), amb: ROOM, sfx: [[Math.round((wd(14, "fire") - ln(14)) * 30), "clang", 0.13], [Math.round((wd(14, "fire") - ln(14)) * 30) + 6, "whoosh", 0.14], [Math.round((wd(15, "fire") - ln(14)) * 30), "clang", 0.13], [Math.round((wd(15, "fire") - ln(14)) * 30) + 6, "whoosh", 0.14], ...[0, 9, 18].map((q): [number, string, number] => [Math.round((wd(16, "fire") - ln(14)) * 30) + q, "click", 0.2])],
    el: (t, d) => { const f1 = t(wd(14, "fire")), g0 = t(ln(15)) - 6, f2 = t(wd(15, "fire")), c0 = t(ln(16)) - 6, f3 = t(wd(16, "fire")), X = 1380, ch = near(CHE, 0, X, 985, K);
      const Lev: React.FC = () => <g transform="translate(815 985)"><rect x={-46} y={-22} width={92} height={40} rx={8} fill="#5b616c" stroke={INK} strokeWidth={8} /><Steps s={[[0, -26], [f1, 30], [g0, -26], [f2, 30], [c0, -26], [f3, 30], [f3 + 5, -20], [f3 + 9, 30], [f3 + 14, -20], [f3 + 18, 30]].map(([a, r]): [number, React.ReactNode] => [a, <g key={a} transform={`rotate(${r})`}><path d="M 0 -10 V -190" stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d="M 0 -10 V -190" stroke="#b9bfca" strokeWidth={11} strokeLinecap="round" /><circle cy={-200} r={27} fill="#d8201c" stroke={INK} strokeWidth={8} /></g>])} /></g>;
      return <Stage dur={d} keys={[C(0, 1.08, 1010, 560), C(f1, 1.0, 960, 540, 5), C(g0, 1.08, 1010, 560, 5), C(f2, 1.0, 960, 540, 5), C(c0, 1.08, 1010, 560, 5), C(f3 + 24, 1.76, ch[0] + 20, ch[1] + 20, 8)]} bg={<BG n="27" />}>
        <Trap x={X} y={1000} at={f1} until={g0} /><Trap x={X} y={1000} at={f2} until={c0} />
        <On until={f1 + 30}><Fall x={X} y={1000} at={f1}><HC c={RUM} x={X} y={985} k={K} flip e={[[0, "n"], [f1, "shock"]]} /></Fall></On>
        <On at={g0} until={f2 + 30}><Fall x={X} y={1000} at={f2}><HC c={HAI} x={X} y={985} k={K} flip e={[[0, "n"], [f2, "shock"]]} /></Fall></On>
        <On at={c0}><HC c={CHE} x={X} y={985} k={K} e={[[0, "n"], [f3 + 22, "smug"]]} /></On>
        <Lev /><P c={GWB} p={1} x={560} y={1010} e={[[0, "grin"], [g0, "happy"], [f2, "grin"], [f3 + 6, "worried"], [f3 + 16, "shock"]]} gesture={9} fx={[[0, []], [f3 + 16, ["sweat"]]]} /></Stage>; } },
  // 17 --- stuck together
  { a: ln(17), amb: ROOM, sfx: [[Math.round((wd(17, "stuck") - ln(17)) * 30), "whoosh", 0.12], [Math.round((wd(17, "stuck") - ln(17)) * 30) + 12, "thud", 0.13]],
    el: (t, d) => { const st = t(wd(17, "stuck"));
      return <Stage dur={d} keys={[C(0, 1.05), C(st, 1.38, 1085, 470, 8)]} bg={<BG n="27" />}>
        <P c={CHE} x={1240} y={G} e={[[0, "smug"], [st + 10, "angry"]]} sh={200} /><P c={GWB} x={880} y={G} e={[[0, "worried"], [st + 6, "shock"]]} fx={["sweat"]} sh={200} /><Rope x={1058} y={705} w={690} at={st} n={5} />{talkQ(215, G, 420)}</Stage>; } },
  // 18 --- a partnership
  { a: ln(18), amb: ROOM, el: (t, d) => <Stage dur={d} keys={[C(0, 1.1, 960, 470), C(t(wd(18, "partnership")), 1.22, 980, 430)]} bg={<BG n="22" />}>
        <HC c={CAR} x={720} y={1050} k={0.72} e="grin" gesture={6} bounce={4} /><HC c={MON} x={1240} y={1050} k={0.72} e="grin" gesture={6} bounce={4} /><FG n="22" pts="240,1080 240,850 330,790 480,752 700,730 960,722 1230,732 1400,760 1540,800 1640,870 1680,960 1680,1080" /></Stage> },
  // 19 --- a hostage situation
  { a: ln(19), amb: ROOM, sfx: [[0, "sub_thump", 0.2]], el: (t, d) => { const h = t(wd(19, "hostage")), e = near(HHH, 0, 1180, G, K);
      return <Stage dur={d} keys={[C(0, 1.0), C(h, 1.42, e[0] - 150, e[1] + 40, 8)]} bg={<BG n="17" />}><Beam x={1130} y={1010} w={1050} o={0.8} id="hst" at={-30} />
        <P c={HHH} x={1180} y={G} e={[[0, "worried"], [h, "shock"]]} fx={["sweat"]} shiver={4} /><Rope x={1180} y={730} w={400} at={-60} n={5} /><P c={LBJ} p={1} x={690} y={G} e="grin" lean={3} /></Stage>; } },
  // 20-22 - the Hate-O-Meter
  { a: ln(20), amb: ROOM, sfx: [[Math.round((wd(20, "hate") - ln(20)) * 30) - 2, "thud", 0.24], [Math.round((wd(22, "ten") - ln(20)) * 30) + 12, "boom", 0.14], [Math.round((wd(22, "pistols") - ln(20)) * 30) + 6, "pistol", 0.2]],
    el: (t, d) => { const m = t(wd(20, "hate")) - 8, z = t(ln(21)), te = t(ln(22)), pi = t(wd(22, "pistols"));
      return <Stage dur={d} keys={[C(0, 1.42, 500, 690), C(m, 1.0, 960, 540, 5), C(z, 1.0, 960, 540, 5), C(te, 1.0, 960, 540, 6)]} shake={[[m + 6, 9, 14], [te + 12, 14, 9]]} bg={<><BG n="10" /><Tint o={0.45} /></>}>
        <Meter x={960} y={1040} w={760} at={m} drop keys={[[0, 0], [m + 9, 8], [z - 8, 0], [te, 10]]} climb={11} />
        <On until={z}>{talkQ(330, G, 540)}</On>
        <On at={z} until={te}><P c={CAR} x={300} y={G} k={0.62} e="grin" bounce={5} /><P c={MON} x={1620} y={G} k={0.62} e="grin" bounce={5} /></On>
        <On at={te}><P c={BUR} p={2} x={210} y={G} k={0.58} e="angry" /><Swap t={pi + 8} a={<P c={HAM} p={0} x={1660} y={G} k={0.62} flip e="angry" />} b={<P c={HAM} p={2} x={1660} y={G} k={0.62} flip e="shock" fx={["sweat"]} />} /><Blast x={690} y={650} at={pi + 6} s={0.9} /></On></Stage>; } },
  // 23 --- what kind it was
  { a: ln(23), amb: ROOM, sfx: [[Math.round((wd(23, "kind") - ln(23)) * 30), "click", 0.16]],
    el: (t, d) => { const k = t(wd(23, "kind")), s = t(wd(23, "strong"));
      return <Stage dur={d} keys={[C(0, 1.08, 880, 580), C(t(wd(23, "meter")), 1.0, 960, 540, 12)]} bg={<><BG n="10" /><Tint o={0.45} /></>}>
        <Meter x={1290} y={1040} w={780} keys={[[0, 6.4], [s, 8.6], [k, 5]]} /><TypePlate x={1290} y={150} text="TYPE: ?" at={k} w={560} />
        <Steps s={[[0, talkQ(470, G, 680, false, "a")], [s, <React.Fragment key="b"><Shadow x={470} y={G - 4} r={180} /><Q pose="deadpan_wings_folded" x={470} y={G} h={680} /></React.Fragment>], [t(wd(23, "meter")), talkQ(470, G, 680, false, "c")]]} /></Stage>; } },
  // 24 --- four kinds: quad split
  { a: ln(24), sfx: ["rivalry", "contempt", "freeze", "open"].map((w): [number, string, number] => [Math.round((wd(24, w) - ln(24)) * 30), "whoosh", 0.12]),
    el: (t, d) => { const a = [0, t(wd(24, "contempt")), t(wd(24, "freeze")), t(wd(24, "open"))], W = 948, H = 528;
      const cell = (x: number, y: number, bg: string, l: [string, number], r: [string, number], el: HCProps["e"], er: HCProps["e"], word: string, k: number, from: "l" | "r" | "t" | "b", tint?: string, xs: [number, number] = [240, 690]) => <Panel x={x} y={y} w={W} h={H} at={a[k]} from={from}><svg x={x} y={y} width={W} height={H} viewBox={`180 330 ${1920 * 0.72} ${(1920 * 0.72 * H) / W}`} preserveAspectRatio="xMidYMid slice"><BG n={bg} /></svg>{tint && <rect x={x} y={y} width={W} height={H} fill={tint} opacity={0.42} />}<HC c={l[0]} p={l[1]} x={x + xs[0]} y={y + 676} k={0.5} e={el} fx={k === 3 ? ["vein"] : undefined} /><HC c={r[0]} p={r[1]} x={x + xs[1]} y={y + 676} k={0.5} flip={r[1] > 0} e={er} fx={k === 3 ? ["vein"] : k === 2 ? ["sweat"] : undefined} /><Word x={x + W / 2} y={y + 474} t={word} fs={76} at={a[k] + 3} /></Panel>;
      return <Stage dur={d} drift={0.015} bg={<><BG n="10" /><Tint o={0.62} /></>}>
        {cell(8, 8, "01", [ADA, 1], [JEF, 1], "smug", "angry", "RIVALRY", 0, "l")}{cell(964, 8, "18", [IKE, 1], [NIX, 1], "smug", "sad", "CONTEMPT", 1, "r")}
        {cell(8, 544, "13", [FDR, 0], [HST, 1], "smug", "worried", "FREEZE-OUT", 2, "l", "#5fa8e8")}{cell(964, 544, "27", [AJ, 1], [JCC, 1], "angry", "angry", "OPEN WAR", 3, "r", "#e0301e")}</Stage>; } },
  // 25 --- loathed
  { a: ln(25), amb: ROOM, sfx: [[Math.round((wd(25, "loathed") - ln(25)) * 30), "sub_thump", 0.2]],
    el: (t, d) => { const l = t(wd(25, "loathed")); return <Stage dur={d} keys={[C(0, 1.1, 960, 560), C(l, 1.62, 960, 420, 8)]} bg={<><BG n="27" /><Tint c="#7a0f0a" o={0.22} at={l} /></>}>
        <P c={AJ} p={1} x={690} y={G} k={0.7} e="angry" talk={[0, l]} fx={["vein"]} shiver={4} lean={2} /><P c={JCC} p={1} x={1240} y={G} k={0.7} flip e="angry" talk={[l, d]} fx={["vein"]} shiver={4} lean={-2} /></Stage>; } },
  // 26 --- locked out of the room
  { a: ln(26), amb: ROOM, sfx: [[Math.round((wd(26, "locked") - ln(26)) * 30), "thud", 0.24], [Math.round((wd(26, "locked") - ln(26)) * 30) + 22, "click", 0.18]],
    el: (t, d) => { const l = t(wd(26, "locked")), e = near(HST, 1, 960, G, K);
      const Door: React.FC = () => <g stroke={INK} strokeWidth={9} strokeLinejoin="round"><path d="M 1290 110 H 1790 V 1030 H 1290 Z" fill="#efe6d3" /><path d="M 1330 150 H 1750 V 1030 H 1330 Z" fill="#20130c" /><On until={l}><clipPath id="drw"><rect x={1335} y={155} width={410} height={872} /></clipPath><g clipPath="url(#drw)"><rect x={1335} y={155} width={410} height={872} fill="#e8b866" stroke="none" /><g strokeWidth={0}><HC c={FDR} x={1540} y={1050} k={0.62} e="smug" /></g></g><path d="M 1750 150 L 1850 100 V 1070 L 1750 1030 Z" fill="#7a3d1c" /></On>
        <On at={l}><path d="M 1330 150 H 1750 V 1030 H 1330 Z" fill="#8a4a24" /><path d="M 1378 200 H 1520 V 520 H 1378 Z M 1560 200 H 1702 V 520 H 1560 Z M 1378 590 H 1520 V 970 H 1378 Z M 1560 590 H 1702 V 970 H 1560 Z" fill="#743b1a" strokeWidth={7} /><circle cx={1372} cy={560} r={24} fill="#f2b821" /></On></g>;
      return <Stage dur={d} keys={[C(0, 1.06, 1080, 560), C(l, 1.0, 960, 540, 4), C(l + 20, 1.5, e[0] + 90, e[1] + 30, 8)]} shake={[[l, 9, 14]]} bg={<BG n="17" />}><Door />
        <P c={HST} p={1} x={960} y={G} e={[[0, "happy"], [l + 3, "shock"], [l + 24, "sad"]]} fx={[[0, []], [l + 3, ["sweat"]]]} /></Stage>; } },

  // ================================================================================ ADAMS / JEFFERSON
  { a: ln(27), amb: FIRE, sfx: [[0, "whoosh", 0.12], [Math.round((wd(27, "thomas") - ln(27)) * 30), "whoosh", 0.12]],
    el: (t, d) => { const j = t(wd(27, "thomas")) - 2, y = t(wd(27, "1796")) - 1;
      return <Stage dur={d} keys={[C(0, 1.25, 1150, 500, 1), C(j, 1.25, 770, 500, 1), C(y, 1.0, 960, 540, 10)]} bg={<BG n="01" />} over={<><NameC name="John|Adams" side="L" until={j} /><NameC name="Thomas|Jefferson" side="R" at={j} until={y} /><Cap text="1796" at={y + 4} pos="top" size={96} /></>}>
        <On until={y}><Tint o={0.66} /></On>
        <On until={j}><P c={ADA} x={1370} y={G} e={[[0, "n"], [14, "smug"]]} /></On><On at={j} until={y}><P c={JEF} x={550} y={G} e={[[0, "n"], [j + 16, "smug"]]} /></On>
        <On at={y}><P c={ADA} p={1} x={560} y={G} e="smug" /><P c={JEF} p={1} x={1360} y={G} flip e="angry" /></On></Stage>; } },
  // 28 --- no ticket
  { a: ln(28), amb: FIRE, sfx: [[Math.round((wd(28, "no") - ln(28)) * 30), "slash", 0.16]],
    el: (t, d) => { const n = t(wd(28, "no")); return <Stage dur={d} keys={[C(0, 1.0), C(n, 1.04, 940, 530, 6)]} bg={<><BG n="01" /><Tint o={0.5} /></>}><Ticket x={1150} y={430} a="ADAMS" b="JEFFERSON" tear={n} s={1.05} /><Swap t={n + 4} a={talkQ(300, G, 560)} b={<><Shadow x={300} y={G - 4} /><Q pose="deadpan_wings_folded" x={300} y={G} h={560} /></>} /></Stage>; } },
  // 29-30 - second place becomes vice president
  { a: ln(29), amb: CROWD, sfx: [[Math.round((wd(29, "second") - ln(29)) * 30), "ding", 0.1], [Math.round((wd(30, "wins") - ln(29)) * 30), "cheer", 0.12]],
    el: (t, d) => { const s = t(wd(29, "second")), v = t(wd(29, "vice")), w = t(wd(30, "wins")), r = t(wd(30, "jefferson")), nx = t(wd(30, "gets"));
      const ka: [number, number][] = [[0, 20], [6, 71]], kj: [number, number][] = [[0, 20], [10, 68]], je = near(JEF, 0, 1290, 620, 0.5);
      return <Steps s={[[0, <Stage key="a" dur={d} keys={[C(0, 1.0), C(s, 1.1, 880, 440, 9), C(w - 3, 1.0, 960, 540, 7), C(r, 2.0, je[0] + 110, je[1] + 40, 9)]} bg={<><BG n="02" /><Tint o={0.35} /></>}>
          <Column x={760} keys={ka} c={VCOL.a} unit={6.0} label="PRESIDENT" labelAt={w}><HC c={ADA} x={760} y={1080} k={0.5} e={[[0, "worried"], [w, "grin"]]} bounce={0} /></Column>
          <Column x={1290} keys={kj} c={VCOL.b} unit={5.8} label="VICE PRESIDENT" labelAt={v}><HC c={JEF} x={1290} y={1080} k={0.5} e={[[0, "worried"], [w, "sad"], [r, "angry"]]} fx={[[0, []], [r, ["vein"]]]} /></Column>
          {talkQ(280, G, 480)}</Stage>],
        [nx, <Stage key="b" dur={d} keys={[C(nx, 1.0, 960, 540, 1)]} bg={<BG n="17" />}>
          <Hand>{[[470, "PRESIDENT"], [1450, "VICE PRESIDENT"]].map(([x, l], i) => <g key={i} stroke={INK} strokeWidth={9} strokeLinejoin="round"><path d={`M ${Number(x) - 240} 130 h 480 v 850 h -480 Z`} fill="#efe6d3" /><path d={`M ${Number(x) - 200} 210 h 400 v 770 h -400 Z`} fill="#8a4a24" /><path d={`M ${Number(x) - 160} 260 h 140 v 280 h -140 Z m 180 0 h 140 v 280 h -140 Z m -180 340 h 140 v 330 h -140 Z m 180 0 h 140 v 330 h -140 Z`} fill="#743b1a" strokeWidth={7} /><rect x={Number(x) - 215} y={52} width={430} height={84} rx={10} fill="#f2b821" /><text x={Number(x)} y={110} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={i ? 42 : 52} fill={INK} stroke="none">{l}</text></g>)}</Hand>
          <P c={ADA} p={1} x={620} y={G} e="grin" gesture={8} /><P c={JEF} p={1} x={1290} y={G} flip e={[[0, "angry"], [nx + 14, "sad"]]} /></Stage>]]} />; } },
  // 31 --- your prize
  { a: ln(31), amb: ROOM, sfx: [[Math.round((wd(31, "prize") - ln(31)) * 30), "ding", 0.12], [Math.round((wd(31, "backup") - ln(31)) * 30), "boing", 0.1]],
    el: (t, d) => { const p = t(wd(31, "prize")), b = t(wd(31, "backup")), e = near(JEF, 0, 1130, G, K);
      return <Stage dur={d} keys={[C(0, 1.06, 900, 550), C(p, 1.22, 930, 520, 8), C(b, 1.7, e[0] + 100, e[1] + 40, 7)]} bg={<BG n="17" />}>
        <P c={JEF} x={1130} y={G} e={[[0, "sad"], [p + 6, "shock"], [b, "angry"]]} fx={[[0, []], [b, ["vein"]]]} />
        <Pop x={850} y={790} at={p} s={1.15}><Trophy /></Pop>{talkQ(430, G, 560)}</Stage>; } },
  // 32 --- Adams signs
  { a: ln(32), amb: FIRE, sfx: [[Math.round((wd(32, "signs") - ln(32)) * 30), "scribble", 0.15], [Math.round((wd(32, "alien") - ln(32)) * 30), "paper", 0.16]],
    el: (t, d) => { const s = t(wd(32, "signs")), a = t(wd(32, "alien")), e = near(ADA, 2, 700, 1100, 0.8);
      return <Stage dur={d} keys={[C(0, 1.0), C(s, 1.27, e[0] + 20, e[1] + 80, 9), C(a, 1.0, 960, 540, 8)]} bg={<BG n="01" flip />} over={<Cap text="1798" until={s} pos="top" size={96} />}>
        <HC c={ADA} p={2} x={700} y={1100} k={0.8} e={[[0, "n"], [s, "angry"], [a + 6, "grin"]]} /><Pr n="Alien_and_Sedition_Acts" x={1470} y={520} w={680} r={R.doc} rot={5} at={a} anim="drop" /></Stage>; } },
  // 33 --- criticise in print -> jail
  { a: ln(33), amb: ROOM, sfx: [[Math.round((wd(33, "print") - ln(33)) * 30), "paper", 0.12], [Math.round((wd(33, "jail") - ln(33)) * 30) + 3, "clang", 0.25]],
    el: (t, d) => { const pr = t(wd(33, "print")), j = t(wd(33, "jail"));
      return <Stage dur={d} keys={[C(0, 1.1, 820, 560), C(pr, 1.2, 900, 540, 8), C(j, 1.0, 960, 540, 4)]} shake={[[j + 3, 12, 16]]} bg={<BG n="04" />}>
        <Swap t={j + 2} a={talkQ(560, G, 660)} b={<><Shadow x={560} y={G - 4} r={180} /><Q pose="startled_recoil" talk={false} x={560} y={G} h={660} /></>} /><Tbl />
        <Pop x={1180} y={600} at={0} rot={4}><Paper head="PRESIDENT|IS A FOOL!" s={1.05} /></Pop><Bars x={860} w={1320} y1={1060} at={j} n={9} /></Stage>; } },
  // 34 --- his own vice president: unconstitutional
  { a: ln(34), amb: ROOM, sfx: [[Math.round((wd(34, "unconst") - ln(34)) * 30), "sub_thump", 0.2]],
    el: (t, d) => { const u = t(wd(34, "unconst")), e = near(JEF, 1, 1290, G, K, true);
      return <Stage dur={d} keys={[C(0, 1.08, 960, 560), C(u, 1.6, e[0], e[1] + 30, 7)]} bg={<BG n="02" />}>
        <P c={ADA} x={420} y={G} e={[[0, "smug"], [u + 4, "worried"]]} /><Pr n="Alien_and_Sedition_Acts" x={850} y={620} w={360} r={R.doc} rot={-4} />
        <P c={JEF} p={1} x={1290} y={G} flip e="angry" talk={[u - 12, d]} gesture={11} fx={[[0, []], [u, ["vein"]]]} /></Stage>; } },
  // 35 --- Kentucky resolutions
  { a: ln(35), amb: NIGHT, sfx: [[6, "scribble", 0.14], [Math.round((wd(35, "arguing") - ln(35)) * 30), "whoosh", 0.1], [Math.round((wd(35, "void") - ln(35)) * 30) + 2, "sub_thump", 0.28]],
    el: (t, d) => { const k = t(wd(35, "kentucky")), ar = t(wd(35, "arguing")), v = t(wd(35, "void")), e = near(JEF, 2, 860, 1010, 0.7);
      return <Steps s={[[0, <Stage key="a" dur={d} keys={[C(0, 1.05), C(k, 1.42, e[0] - 10, e[1] + 70, 9)]} bg={<BG n="03" />}><Tint o={0.36} /><Glow x={1492} y={520} r={760} o={0.7} /><HC c={JEF} p={2} x={860} y={1010} k={0.7} e={[[0, "n"], [k, "angry"]]} /><FG n="03" pts={DESK} /><Glow x={1492} y={520} r={420} o={0.5} /></Stage>],
        [ar - 2, <Stage key="b" dur={d} keys={[C(ar, 1.0, 960, 540, 1), C(v, 1.08, 1080, 500, 6)]} shake={[[v + 5, 8, 10]]} bg={<><BG n="03" /><Tint o={0.72} /></>}>
          <StateShape st="ky" cx={660} cy={520} w={980} h={620} at={ar - 2} /><Word x={690} y={560} t="KENTUCKY" at={ar} fs={86} /><Pr n="Alien_and_Sedition_Acts" x={1430} y={480} w={620} r={R.doc} rot={4} at={t(wd(35, "laws"))} anim="drop" /><Slam x={1420} y={640} t="VOID" at={v - 2} fs={190} /></Stage>]]} />; } },
  // 36 --- only a few close allies knew
  { a: ln(36), amb: NIGHT, el: (t, d) => { const c = t(wd(36, "close")); return <Stage dur={d} keys={[C(0, 1.1, 900, 520), C(c, 1.17, 860, 600, 9)]} bg={<BG n="01" flip />}><Tint o={0.6} /><Beam x={930} y={1010} w={1250} o={0.72} id="ally" at={-30} /><Glow x={930} y={640} r={560} o={0.35} />
        <P c={JEF} p={1} x={700} y={G} e="smug" talk={[0, d]} lean={3} /><P c={MAD} p={0} x={1160} y={G} e={[[0, "worried"], [c, "smug"]]} lean={-3} /><Q pose="nervous_side_glance" x={260} y={G} h={480} /></Stage>; } },
  // 37 --- prosecuted under the very law
  { a: ln(37), amb: ROOM, sfx: [[Math.round((wd(37, "prosecuted") - ln(37)) * 30) + 3, "clang", 0.24], [Math.round((wd(37, "law") - ln(37)) * 30), "paper", 0.14]],
    el: (t, d) => { const p = t(wd(37, "prosecuted")), l = t(wd(37, "very")), a = t(wd(37, "attacking")), e = near(JEF, 0, 760, G, K);
      return <Stage dur={d} keys={[C(0, 1.5, e[0], e[1] + 50, 1), C(t(wd(37, "sitting")), 1.2, 820, 520, 12), C(p, 1.0, 960, 540, 4), C(a, 1.5, e[0], e[1] + 50, 8)]} shake={[[p + 3, 12, 15]]} bg={<Cell />}>
        <P c={JEF} x={760} y={G} e={[[0, "worried"], [p + 3, "shock"], [l, "worried"]]} fx={["sweat"]} shiver={3} /><Bars x={760} w={760} y1={1064} at={p} n={6} />
        <On at={l - 6}><P c={ADA} p={1} x={1610} y={G} flip e="smug" enter="right" at={l - 6} /></On><Pr n="Alien_and_Sedition_Acts" x={1290} y={690} w={280} r={R.doc} rot={5} at={l} /></Stage>; } },
  // 38 --- until 1814
  { a: ln(38), amb: ROOM, sfx: [[Math.round((wd(38, "until") - ln(38)) * 30), "rattle", 0.12], [Math.round((wd(38, "until") - ln(38)) * 30) + 34, "ding", 0.1]],
    el: (t, d) => { const u = t(wd(38, "until")) - 16; return <Stage dur={d} keys={[C(0, 1.06), C(u, 1.14, 1080, 540, 12)]} bg={<><BG n="03" /><Tint o={0.4} /></>}><YearFlip x={1240} y={380} s={1.35} from={1798} to={1814} at={u} end={u + 44} />
        <Swap t={u} a={talkQ(480, G, 640)} b={<><Shadow x={480} y={G - 4} r={170} /><Q pose="deadpan_wings_folded" x={480} y={G} h={640} /></>} /></Stage>; } },
  // 39 --- the reign of witches
  { a: ln(39), amb: NIGHT, sfx: [[8, "scribble", 0.12], [Math.round((wd(39, "witches") - ln(39)) * 30) - 18, "gust", 0.16]],
    el: (t, d) => { const w = t(wd(39, "reign")) - 4; return <Steps s={[[0, <Stage key="a" dur={d} keys={[C(0, 1.1, 860, 500), C(20, 1.32, 880, 480, 30, "inOut")]} bg={<BG n="03" />}><Tint o={0.4} /><Glow x={1492} y={520} r={760} o={0.7} /><HC c={JEF} p={2} x={860} y={1010} k={0.7} e={[[0, "n"], [w - 24, "smug"]]} /><FG n="03" pts={DESK} /><Glow x={1492} y={520} r={420} o={0.5} /></Stage>],
        [w, <Stage key="b" dur={d} keys={[C(w, 1.0, 960, 540, 1)]} bg={<NightSky />}><Mv at={w} f={d - w} dx={1450} dy={-150} ease="lin"><g transform="translate(330 640) rotate(-7) scale(0.8)"><Broom /><HC c={ADA} p={1} x={-60} y={330} k={0.62} e="angry" fx={["vein"]}><path d="M 40 170 C 240 100 560 90 740 150 C 620 176 200 196 40 170 Z M 190 150 C 250 20 300 -130 250 -250 C 380 -190 480 -20 580 140 C 460 166 300 168 190 150 Z" fill="#1c1630" stroke={INK} strokeWidth={13} strokeLinejoin="round" /><path d="M 214 100 C 330 128 440 122 552 94 L 576 134 C 450 162 310 164 194 144 Z" fill="#8e44ad" stroke={INK} strokeWidth={8} /></HC></g></Mv></Stage>]]} />; } },
  // 40 --- secret money for James Callender
  { a: ln(40), amb: ROOM, sfx: [[Math.round((wd(40, "money") - ln(40)) * 30), "rattle", 0.14], [Math.round((wd(40, "james") - ln(40)) * 30), "whoosh", 0.12], [Math.round((wd(40, "cash") - ln(40)) * 30), "ding", 0.1]],
    el: (t, d) => { const j = t(wd(40, "james")) - 3, b = t(wd(40, "buying")), c = t(wd(40, "handing")), of = t(wd(40, "off"));
      return <Steps s={[[0, <Stage key="a" dur={d} keys={[C(0, 1.1, 760, 560), C(t(wd(40, "money")), 1.3, 800, 520, 9)]} bg={<BG n="04" />}><Tint o={0.32} /><HC c={JEF} p={1} x={330} y={G} k={K} walk={0.62} walkUntil={64} e="smug" /><Tbl o={0.32} /><Mv at={0} f={1} dx={0}><On at={64}><Pr n="Coin_Pouch" x={960} y={690} w={190} r={R.pouch} at={64} /></On></Mv></Stage>],
        [j, <Stage key="b" dur={d} keys={[C(j, 1.22, 1150, 490, 1)]} bg={<BG n="04" />} over={<NameC name="James|Callender" side="L" at={j} until={b} />}><Tint o={0.66} /><P c={CAL} x={1390} y={G} e={[[0, "n"], [j + 12, "grin"]]} /></Stage>],
        [b, <Stage key="c" dur={d} keys={[C(b, 1.1, 1020, 560, 1), C(c, 1.0, 960, 540, 8), C(of, 1.16, 960, 520, 10)]} bg={<BG n="04" />}><Tint o={0.12} /><Coins a={[720, 690]} b={[1110, 860]} at={c} n={22} every={4} h={70} /><HC c={CAL} p={2} x={1290} y={1110} k={0.78} e={[[0, "happy"], [c, "grin"]]} /><P c={JEF} p={1} x={390} y={G} e={[[0, "happy"], [c, "smug"]]} gesture={9} /><Tbl o={0.12} /></Stage>]]} />; } },
  // 41 --- the insult
  { a: ln(41), amb: ROOM, sfx: [[Math.round((wd(41, "hideous") - ln(41)) * 30), "pop", 0.12], [Math.round((wd(41, "hermaph") - ln(41)) * 30) + 8, "glass", 0.12]],
    el: (t, d) => { const h = t(wd(41, "hideous")), c = t(wd(41, "character")), a = near(ADA, 0, 1470, G, K), m = eyes(CAL, 1, 420, G, K);
      return <Stage dur={d} keys={[C(0, 1.05, 960, 560), C(h, 1.0, 960, 540, 6), C(c, 1.55, a[0], a[1] + 40, 7)]} bg={<BG n="04" />}><Tint o={0.12} />
        <Hide from={c + 5} to={9999}><P c={CAL} p={1} x={420} y={G + 34} e="angry" talk={[t(wd(41, "called")), d]} gesture={13} /></Hide><Tbl o={0.12} /><P c={ADA} x={1470} y={G} e={[[0, "n"], [h + 6, "shock"], [c, "angry"]]} fx={[[0, []], [c, ["vein"]]]} />
        <Bubble x={800} y={126} w={1180} lines={["A HIDEOUS", "HERMAPHRODITICAL CHARACTER!"]} tip={[m[0] + 60, m[1] - 190]} at={h} until={c + 1} fs={58} c="#a5151a" /></Stage>; } },
  // 42 --- nine months in jail
  { a: ln(42), amb: WIND, sfx: [[0, "clang", 0.22], ...Array.from({ length: 9 }, (_, i): [number, string, number] => [Math.round((wd(42, "nine") - ln(42)) * 30) + i * 6, "click", 0.1])],
    el: (t, d) => { const n = t(wd(42, "nine")), a = t(wd(42, "adams")) - 6; return <Stage dur={d} keys={[C(0, 1.25, 760, 520), C(n, 1.05, 860, 540, 10), C(a, 1.0, 960, 540, 8)]} shake={[[2, 8, 12]]} bg={<Cell />}>
        <Tally x={960} y={230} at={n} every={6} /><P c={CAL} x={640} y={G} e={[[0, "shock"], [18, "sad"], [a + 4, "angry"]]} fx={[[0, ["sweat"]]]} /><Bars x={640} w={720} y1={1064} at={0} n={6} />
        <On at={a}><P c={ADA} p={1} x={1500} y={G} flip at={a} enter="right" e="smug" /></On></Stage>; } },
  // 43 --- funded / locked up
  { a: ln(43), amb: WIND, sfx: [[Math.round((wd(43, "funded") - ln(43)) * 30), "ding", 0.1], [Math.round((wd(43, "locked") - ln(43)) * 30) + 3, "clang", 0.24]],
    el: (t, d) => { const f = t(wd(43, "funded")), p = t(wd(43, "president", 1)), l = t(wd(43, "locked")); return <Stage dur={d} keys={[C(0, 1.32, 640, 600), C(p, 1.52, 1330, 590, 12), C(l, 1.0, 960, 540, 5)]} shake={[[l + 3, 12, 15]]} bg={<Cell />}>
        <P c={JEF} p={1} x={320} y={G} k={0.64} e={[[0, "smug"], [l + 5, "shock"]]} gesture={9} /><Coins a={[600, 720]} b={[930, 840]} at={f} n={10} every={5} h={50} /><P c={CAL} x={960} y={G} k={0.64} e={[[0, "grin"], [p, "worried"], [l + 3, "shock"]]} sh={150} /><Hide from={0} to={p}><P c={ADA} p={1} x={1580} y={G} k={0.64} flip e={[[0, "n"], [p, "angry"], [l + 6, "grin"]]} /></Hide>
        <Bars x={960} w={600} y1={1064} at={l} n={6} /></Stage>; } },
  // 44 --- 1800: Jefferson beats Adams
  { a: ln(44), amb: CROWD, sfx: [[Math.round((wd(44, "beats") - ln(44)) * 30), "cheer", 0.12]],
    el: (t, d) => { const b = t(wd(44, "beats")); return <Stage dur={d} keys={[C(0, 1.0), C(b, 1.07, 880, 440, 8)]} bg={<><BG n="02" /><Tint o={0.35} /></>} over={b > 6 ? <On until={b - 4}><svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}><Word x={1290} y={150} t="1800" fs={104} /></svg></On> : undefined}>
          <Column x={760} keys={[[0, 71], [b, 65]]} c={VCOL.a} unit={5.7}><HC c={ADA} x={760} y={1080} k={0.5} e={[[0, "smug"], [b + 4, "shock"]]} fx={[[0, []], [b + 4, ["sweat"]]]} /></Column>
          <Column x={1290} keys={[[0, 40], [b - 4, 73]]} c={VCOL.b} unit={5.7}><HC c={JEF} x={1290} y={1080} k={0.5} e={[[0, "worried"], [b, "grin"]]} /></Column>{talkQ(280, G, 480)}</Stage>; } },
  // 45 --- the 4 am coach
  { a: ln(45), amb: NIGHT, sfx: [[6, "gallop", 0.16]],
    el: (t, d) => { const f = t(wd(45, "4")); return <Stage dur={d} keys={[C(0, 1.04, 1000, 600), C(t(wd(45, "stagecoach")), 1.0, 960, 560, 20, "inOut")]} bg={<BG n="05" flip />} over={<Cap text="4 A.M." at={f - 2} pos="top" size={96} />}>
        <Tint c="#070c2c" o={0.62} /><Coach /></Stage>; } },
  // 46 --- skips the whole thing
  { a: ln(46), amb: CROWD, el: (t, d) => { const w = t(wd(46, "whole")), j = near(JEF, 0, 1180, G, K); return <Stage dur={d} keys={[C(0, 1.0), C(w, 1.35, 1235, j[1] + 100, 8)]} bg={<BG n="02" />}>
        <P c={JEF} x={1180} y={G} e={[[0, "happy"], [w, "sad"]]} /><Pop x={700} y={G - 40}><ChairG /></Pop><Q pose="nervous_side_glance" x={250} y={G} h={480} /></Stage>; } },
  // 47-48 - seven, rivalry
  { a: ln(47), amb: ROOM, sfx: [[Math.round((wd(47, "seven") - ln(47)) * 30), "rattle", 0.12], [Math.round((wd(48, "rivalry") - ln(47)) * 30), "sub_thump", 0.25]],
    el: (t, d) => <Score d={d} v={7} at={t(wd(47, "seven")) - 10} plate={[["RIVALRY", t(wd(48, "rivalry"))]]} l={[ADA, 1]} r={[JEF, 1]} /> },
  // 49-50 - letters again
  { a: ln(49), amb: FIRE, sfx: [[Math.round((wd(50, "writing") - ln(49)) * 30), "scribble", 0.14], [Math.round((wd(50, "letters") - ln(49)) * 30), "swish", 0.12]],
    el: (t, d) => { const s = t(ln(50)) + 6, w = t(wd(50, "writing")), l = t(wd(50, "letters")) - 6; return <Steps s={[[0, <Stage key="a" dur={d} keys={[C(0, 1.1, 900, 540)]} bg={<BG n="08" />}>{talkQ(880, G, 760)}</Stage>],
        [s, <Stage key="b" dur={d} drift={0.02} bg={<rect width={1920} height={1080} fill="#140b10" />}>
          <Panel x={8} y={8} w={944} h={1064}><g transform="translate(-520 0)"><BG n="01" /></g><HC c={ADA} p={2} x={470} y={1110} k={0.7} e={[[0, "n"], [w, "happy"]]} /></Panel>
          <Panel x={968} y={8} w={944} h={1064}><g transform="translate(560 0)"><BG n="03" /><Tint o={0.15} /></g><HC c={JEF} p={2} x={1440} y={1010} k={0.72} e={[[0, "n"], [w + 5, "happy"]]} /><g transform="translate(560 0)"><FG n="03" pts={DESK} /></g></Panel>
          <Letters at={l} /></Stage>]]} />; } },
  // 51 --- friends
  { a: ln(51), amb: BIRDS, el: (t, d) => { const f = t(wd(51, "friends")); return <Stage dur={d} keys={[C(0, 1.15, 960, 520), C(f, 1.32, 960, 470, 8)]} bg={<BG n="05" />}><P c={ADA} p={1} x={690} y={1000} e={[[0, "happy"], [f, "grin"]]} talk={[f, d]} /><P c={JEF} p={1} x={1240} y={1000} flip e={[[0, "happy"], [f + 4, "grin"]]} /></Stage>; } },
  // 52 --- July 4th 1826
  { a: ln(52), amb: NIGHT, sfx: [[Math.round((wd(52, "july") - ln(52)) * 30), "boom", 0.1], [Math.round((wd(52, "july") - ln(52)) * 30) + 20, "boom", 0.08]],
    el: (t, d) => { const j = t(wd(52, "july")), s = t(wd(52, "same")); return <Stage dur={d} keys={[C(0, 1.18, 960, 560), C(j, 1.0, 960, 540, 14, "inOut")]} bg={<BG n="25" />} over={<Cap text="July 4, 1826" at={j} />}>
        <Tint c="#0a1138" o={0.66} /><On at={j - 4}><Fireworks at={j - 4} /></On>
        <Ghost at={s}><HC c={ADA} p={1} x={690} y={950} k={0.62} e={[[0, "n"], [s, "happy"]]} /><HC c={JEF} p={1} x={1240} y={950} k={0.62} flip e={[[0, "n"], [s, "happy"]]} /></Ghost></Stage>; } },
  // 53-54 - hold on to that
  { a: ln(53), amb: ROOM, sfx: [[Math.round((wd(54, "last") - ln(53)) * 30), "glass", 0.18]],
    el: (t, d) => { const l = t(wd(54, "last")); return <Stage dur={d} keys={[C(0, 1.0), C(t(ln(54)), 1.12, 860, 520, 9)]} shake={[[l, 6, 8]]} bg={<BG n="08" />}>
        <Frame x={1290} y={560} crack={l} /><Steps s={[[0, <React.Fragment key="a"><Shadow x={560} y={G - 4} r={190} /><Q pose="pardon_plea" x={560} y={G} h={700} /></React.Fragment>], [t(ln(54)), talkQ(560, G, 700, false, "b")], [l + 3, <React.Fragment key="c"><Shadow x={560} y={G - 4} r={190} /><Q pose="nervous_side_glance" x={560} y={G} h={700} /></React.Fragment>]]} /></Stage>; } },

  // ================================================================================ JEFFERSON / BURR
  { a: ln(55), amb: ROOM, sfx: [[0, "whoosh", 0.12]],
    el: (t, d) => { const n = t(ln(56)) + 4, v = t(wd(56, "vice")); return <Stage dur={d} keys={[C(0, 1.25, 1150, 490, 1), C(n, 1.0, 960, 540, 9), C(v, 1.08, 1000, 520, 9)]} bg={<BG n="10" />} over={<NameC name="Aaron|Burr" side="L" until={n} />}>
        <On until={n}><Tint o={0.66} /></On><P c={BUR} x={1370} y={G} e={[[0, "n"], [12, "smug"], [v, "grin"]]} /><On at={n}><P c={JEF} p={1} x={560} y={G} e={[[0, "happy"], [v + 4, "worried"]]} fx={[[0, []], [v + 4, ["sweat"]]]} enter="left" at={n} /></On></Stage>; } },
  // 57-58 - the tie and 36 ballots
  { a: ln(57), amb: CROWD, sfx: [[Math.round((wd(57, "tie") - ln(57)) * 30), "ding", 0.12], ...[0, 1, 2, 3].map((i): [number, string, number] => [Math.round((wd(58, "needs") - ln(57)) * 30) + i * 14, "paper", 0.08]), [Math.round((wd(58, "pick") - ln(57)) * 30), "cheer", 0.1]],
    el: (t, d) => { const ti = t(wd(57, "tie")), h = t(ln(58)) - 2, p = t(wd(58, "pick")); return <Steps s={[[0, <Stage key="a" dur={d} keys={[C(0, 1.0), C(ti, 1.08, 880, 440, 7)]} bg={<><BG n="02" /><Tint o={0.35} /></>}>
          <Column x={760} keys={[[0, 30], [4, 73]]} c={VCOL.b} unit={5.6}><HC c={JEF} x={760} y={1080} k={0.5} e={[[0, "happy"], [ti, "shock"]]} /></Column><Column x={1290} keys={[[0, 30], [8, 73]]} c="#4b3f72" unit={5.6}><HC c={BUR} x={1290} y={1080} k={0.5} e={[[0, "smug"], [ti, "grin"]]} /></Column>{talkQ(280, G, 480)}</Stage>],
        [h, <Stage key="b" dur={d} keys={[C(h, 1.06, 960, 560, 1), C(p, 1.0, 960, 540, 6)]} bg={<BG n="02" />}><P c={JEF} x={420} y={G} e={[[0, "worried"], [p, "grin"]]} fx={[[0, ["sweat"]], [p, []]]} /><P c={BUR} x={1500} y={G} e={[[0, "smug"], [p + 4, "angry"]]} fx={[[0, []], [p + 4, ["vein"]]]} /><BallotBox x={960} y={1030} at={h + 2} end={p - 2} n={36} s={1.3} /></Stage>]]} />; } },
  // 59 --- private notes: distrust
  { a: ln(59), amb: NIGHT, sfx: [[6, "scribble", 0.13], [Math.round((wd(59, "distrust") - ln(59)) * 30), "sub_thump", 0.22]],
    el: (t, d) => { const b = t(wd(59, "burr")), di = t(wd(59, "distrust")), e = near(JEF, 2, 1040, 1010, 0.7); return <Stage dur={d} keys={[C(0, 1.06, 960, 540), C(b, 1.12, 860, 500, 14, "inOut"), C(di, 1.34, 850, 440, 7)]} bg={<BG n="03" />}>
        <Tint o={0.46} /><Glow x={1492} y={520} r={760} o={0.7} /><On at={b - 6}><g opacity={1}><HC c={BUR} x={520} y={1040} k={0.68} at={b - 6} enter="left" dist={700} e="smug" /></g></On>
        <HC c={JEF} p={2} x={1040} y={1010} k={0.7} e={[[0, "n"], [b, "worried"], [di, "angry"]]} /><FG n="03" pts={DESK} /><Glow x={1492} y={520} r={420} o={0.5} /></Stage>; } },
  // 60 --- warned Madison
  { a: ln(60), amb: ROOM, el: (t, d) => { const m = t(wd(60, "madison")), n = t(wd(60, "not")), e = near(MAD, 1, 1290, G, K, true); return <Stage dur={d} keys={[C(0, 1.06, 960, 550), C(n, 1.6, e[0] + 228, e[1] + 10, 8)]} bg={<BG n="17" />}>
        <Hide from={n + 4} to={9999}><P c={JEF} p={1} x={600} y={G} e="angry" talk={[0, d]} gesture={11} /></Hide><P c={MAD} p={1} x={1290} y={G} flip e={[[0, "n"], [m, "worried"], [n + 4, "shock"]]} fx={[[0, []], [n, ["sweat"]]]} /></Stage>; } },
  // 61 --- dropped: the trapdoor again
  { a: ln(61), amb: ROOM, sfx: [[Math.round((wd(61, "drops") - ln(61)) * 30), "clang", 0.14], [Math.round((wd(61, "drops") - ln(61)) * 30) + 6, "whoosh", 0.14], [Math.round((wd(61, "drops") - ln(61)) * 30) + 30, "thud", 0.12]],
    el: (t, d) => { const p = t(wd(61, "drops")), j = near(JEF, 1, 620, 1010, K); return <Stage dur={d} keys={[C(0, 1.06, 1000, 560), C(p, 1.0, 960, 540, 4), C(p + 32, 1.45, j[0] + 80, j[1] + 40, 9)]} bg={<BG n="10" />} over={<Cap text="1804" pos="top" size={96} until={p + 30} />}>
        <Trap x={1340} y={1000} at={p} /><Fall x={1340} y={1000} at={p}><HC c={BUR} x={1340} y={985} k={K} e={[[0, "smug"], [p, "shock"]]} /></Fall><P c={JEF} p={1} x={620} y={1010} e={[[0, "n"], [p + 10, "grin"]]} gesture={9} /></Stage>; } },
  // 62 --- the duel
  { a: ln(62), amb: WIND, sfx: [[Math.round((wd(62, "shoots") - ln(62)) * 30), "pistol", 0.3], [Math.round((wd(62, "duel") - ln(62)) * 30), "thud", 0.14]],
    el: (t, d) => { const s = t(wd(62, "still")), sh = t(wd(62, "shoots")), du = t(wd(62, "duel")), b = near(BUR, 2, 520, 1000, 0.64); return <Stage dur={d} keys={[C(0, 1.0), C(s, 1.6, b[0], b[1] + 40, 9), C(sh - 5, 1.0, 960, 540, 4)]} shake={[[sh, 9, 14]]} bg={<BG n="06" />}>
        <P c={BUR} p={2} x={520} y={1000} k={0.64} e="angry" />
        <Steps s={[[0, <P key="a" c={HAM} p={0} x={1500} y={1000} k={0.66} flip e={[[0, "n"], [s, "worried"]]} />], [sh + 1, <P key="b" c={HAM} p={2} x={1500} y={1000} k={0.66} flip e="shock" shiver={3} />], [du, <Mv key="c" at={du} f={7} rot={-80} dx={120} dy={0} ox={1500} oy={985}><HC c={HAM} p={0} x={1500} y={990} k={0.66} flip e="sad" /></Mv>]]} /><Blast x={1050} y={575} at={sh} s={1.2} /></Stage>; } },
  // 63 --- runs the Senate under indictment
  { a: ln(63), amb: CROWD, sfx: [[Math.round((wd(63, "runs") - ln(63)) * 30), "wood_crack", 0.18], [Math.round((wd(63, "two") - ln(63)) * 30), "paper", 0.16], [Math.round((wd(63, "two") - ln(63)) * 30) + 9, "paper", 0.16]],
    el: (t, d) => { const r = t(wd(63, "runs")), u = t(wd(63, "under")), w = t(wd(63, "two")); return <Stage dur={d} keys={[C(0, 1.0), C(r, 1.1, 960, 500, 8), C(u, 1.0, 960, 540, 10)]} bg={<BG n="02" z={1.75} ox={990} oy={520} />}>
        <HC c={BUR} x={985} y={735} k={0.6} e={[[0, "n"], [r, "smug"], [w + 6, "shock"], [w + 24, "smug"]]} talk={[r, u]} />
        <FG n="02" pts="836,517 1198,517 1198,560 1280,568 1280,690 742,690 742,565 836,560" z={1.75} ox={990} oy={520} />
        <Mv at={r - 3} f={3} rot={-28} ox={1330} oy={560} back><Pr n="Gavel" x={1250} y={500} w={330} r={R.gavel} /></Mv>
        <Pop x={330} y={420} at={w} rot={-5}><Notice st="NEW|YORK" /></Pop><Pop x={1620} y={420} at={w + 9} rot={5}><Notice st="NEW|JERSEY" /></Pop><Backs y={940} n={8} r={84} seed={5} /></Stage>; } },
  // 64 --- a chunk of the country
  { a: ln(64), amb: WIND, sfx: [[Math.round((wd(64, "break") - ln(64)) * 30), "crumble", 0.2], [Math.round((wd(64, "break") - ln(64)) * 30), "wood_crack", 0.2]],
    el: (t, d) => { const p = t(wd(64, "plotting")), b = t(wd(64, "break")); return <Stage dur={d} keys={[C(0, 1.0), C(b, 1.0, 960, 540, 5)]} shake={[[b, 10, 12]]} bg={<g><rect width={1920} height={1080} fill="#4d8fb5" />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M ${(i * 331) % 1900} ${(i * 173) % 1060} q 26 -14 52 0 t 52 0`} fill="none" stroke="#8fc3dd" strokeWidth={5} opacity={0.6} />)}</g>}>
        <g transform="translate(-190 -20) scale(1.02)"><BreakMap red={p} split={b} /></g><P c={BUR} p={1} x={1640} y={1050} k={0.7} flip e={[[0, "smug"], [b, "grin"]]} gesture={10} sh={0} /></Stage>; } },
  // 65 --- guilt beyond question, before the trial
  { a: ln(65), amb: CROWD, sfx: [[Math.round((wd(65, "guilt") - ln(65)) * 30), "sub_thump", 0.2]],
    el: (t, d) => { const g = t(wd(65, "burr")), be = t(wd(65, "before")), m = eyes(JEF, 1, 640, 960, K); return <Stage dur={d} keys={[C(0, 1.08, 760, 520), C(g, 1.0, 960, 540, 8)]} bg={<BG n="02" />}>
        <P c={JEF} p={1} x={640} y={960} e="angry" talk={[0, be]} gesture={12} fx={[[0, []], [g, ["vein"]]]} /><Bubble x={1330} y={210} w={960} lines={["HIS GUILT IS PLACED", "BEYOND QUESTION!"]} tip={[m[0] + 150, m[1] + 70]} at={g} fs={66} />
        <On at={be}><Shadow x={1560} y={926} r={130} /><Q pose="deadpan_wings_folded" x={1560} y={930} h={470} at={be} /></On><Backs y={920} n={8} r={88} seed={7} /></Stage>; } },
  // 66-67 - the court disagreed
  { a: ln(66), amb: CROWD, sfx: [[Math.round((wd(66, "disagreed") - ln(66)) * 30), "wood_crack", 0.24], [Math.round((wd(67, "acquitted") - ln(66)) * 30) + 2, "sub_thump", 0.28]],
    el: (t, d) => { const s = t(wd(66, "disagreed")), y = t(ln(67)), a = t(wd(67, "acquitted")); return <Steps s={[[0, <Stage key="a" dur={d} keys={[C(0, 1.1, 960, 540), C(s, 1.2, 960, 560, 4)]} shake={[[s, 8, 14]]} bg={<><BG n="20" /><Tint o={0.4} /></>}><Mv at={s - 4} f={4} rot={24} ox={1500} oy={640} back><Pr n="Gavel" x={960} y={590} w={1060} r={R.gavel} /></Mv></Stage>],
        [y, <Stage key="b" dur={d} keys={[C(y, 1.05, 960, 540, 1), C(a, 1.12, 820, 520, 6)]} bg={<BG n="20" />}><Tint o={0.12} /><P c={BUR} x={700} y={G} k={0.72} e={[[0, "worried"], [a, "grin"]]} fx={[[0, ["sweat"]], [a, []]]} /><Slam x={1275} y={600} t="ACQUITTED" at={a - 2} rot={-7} fs={84} c="#1f7a3a" fill="#f6ecd2" /></Stage>]]} />; } },
  // 68-69 - his letter
  { a: ln(68), amb: NIGHT, sfx: [[4, "scribble", 0.16], [Math.round((wd(69, "not") - ln(68)) * 30), "scribble", 0.14]],
    el: (t, d) => { const n = t(ln(69)), dd = t(wd(69, "doubts")), e = near(JEF, 2, 700, 1010, 0.72); return <Stage dur={d} keys={[C(0, 1.3, e[0], e[1] + 40, 1), C(n, 1.0, 960, 540, 9), C(dd, 1.34, e[0], e[1] + 30, 7)]} bg={<BG n="03" />}><Tint o={0.4} /><Glow x={1492} y={520} r={760} o={0.6} /><HC c={JEF} p={2} x={700} y={1010} k={0.72} e="angry" fx={["vein"]} shiver={3} talk={[n, d]} /><FG n="03" pts={DESK} /><Pr n="Sealed_Letter" x={1360} y={480} w={620} r={R.letter} at={n} rot={3} /></Stage>; } },
  // 70 --- the jury
  { a: ln(70), amb: ROOM, sfx: [[Math.round((wd(70, "jury") - ln(70)) * 30), "ding", 0.1]],
    el: (t, d) => { const j = t(wd(70, "jury")) - 5; return <Steps s={[[0, <Stage key="a" dur={d} keys={[C(0, 1.1, 900, 540)]} bg={<BG n="20" />}>{talkQ(880, G, 740)}</Stage>],
        [j, <Stage key="b" dur={d} keys={[C(j, 1.0, 960, 540, 1), C(j + 14, 1.05, 960, 520, 10)]} bg={<><BG n="20" z={1.6} ox={900} oy={100} /><Tint o={0.15} /></>}>
          {[0, 1, 2, 3, 4, 5].map((i) => <Q key={i} talk={false} pose={["deadpan_wings_folded", "speaking_facing_right", "deadpan_wings_folded", "nervous_side_glance", "deadpan_wings_folded", "pardon_plea"][i]} x={235 + i * 290} y={690} h={430} />)}
          <g stroke={INK} strokeWidth={10}><rect x={-20} y={640} width={1960} height={470} fill="#7a3f1c" /><rect x={-20} y={600} width={1960} height={62} fill="#a05a2a" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={70 + i * 372} y={720} width={300} height={400} rx={10} fill="#6a3516" strokeWidth={8} />)}</g>
          <Word x={960} y={870} t="THE JURY" fs={130} /></Stage>]]} />; } },
  // 71-72 - eight: distrust, then prosecution
  { a: ln(71), amb: ROOM, sfx: [[Math.round((wd(71, "eight") - ln(71)) * 30), "rattle", 0.12], [Math.round((wd(72, "distrust") - ln(71)) * 30), "sub_thump", 0.22], [Math.round((wd(72, "prosecution") - ln(71)) * 30), "sub_thump", 0.25]],
    el: (t, d) => <Score d={d} v={8} at={t(wd(71, "eight")) - 10} plate={[["DISTRUST", t(wd(72, "distrust"))], ["PROSECUTION", t(wd(72, "prosecution"))]]} l={[JEF, 1]} r={[BUR, 1]} /> },

  // ================================================================================ MADISON / CLINTON
  { a: ln(73), amb: ROOM, sfx: [[0, "whoosh", 0.12]],
    el: (t, d) => { const s = t(wd(73, "burr")), m = t(wd(73, "who")); return <Stage dur={d} keys={[C(0, 1.25, 1150, 490, 1), C(s, 1.06, 1000, 540, 9), C(m, 1.0, 960, 540, 8)]} bg={<BG n="02" />} over={<NameC name="George|Clinton" side="L" until={s} />}>
        <On until={s}><Tint o={0.66} /></On><Swap t={s} a={<P c={CLI} x={1370} y={G} e={[[0, "n"], [12, "smug"]]} />} b={<P c={CLI} p={1} x={1370} y={G} flip e="smug" />} />
        <On at={m}><P c={MAD} p={1} x={580} y={G} at={m} enter="left" e="happy" /></On></Stage>; } },
  // 74 --- wanted the top job; skipped the inauguration
  { a: ln(74), amb: CROWD, sfx: [[Math.round((wd(74, "passed") - ln(74)) * 30) - 4, "whoosh", 0.12], [Math.round((wd(74, "skipped") - ln(74)) * 30) + 8, "swish", 0.1]],
    el: (t, d) => { const r = t(wd(74, "resented")), p = t(wd(74, "passed")) - 6, s = t(wd(74, "skipped")), c = near(CLI, 1, 500, G, K); return <Steps s={[[0, <Stage key="a" dur={d} keys={[C(0, 1.0), C(t(wd(74, "top")), 1.12, 1040, 520, 9), C(r, 1.42, c[0] + 60, c[1] + 30, 8), C(p, 1.0, 960, 540, 6)]} bg={<BG n="02" />}>
          <Pop x={1300} y={G - 50} s={1.35}><ChairG throne /></Pop><On at={p}><HC c={MAD} x={1300} y={G - 30} k={0.62} at={p} e="grin" enter="right" /></On>
          <P c={CLI} p={1} x={500} y={G} e={[[0, "happy"], [r, "angry"], [p + 4, "shock"], [p + 18, "angry"]]} fx={[[0, []], [r, ["vein"]]]} /></Stage>],
        [s, <Stage key="b" dur={d} keys={[C(s, 1.04, 960, 550, 1), C(t(wd(74, "inauguration")), 1.0, 960, 540, 14)]} bg={<BG n="25" />}>
          <P c={MAD} x={1130} y={1000} e={[[0, "happy"], [s + 26, "worried"]]} fx={[[0, []], [s + 26, ["sweat"]]]} /><HC c={CLI} p={1} x={620} y={1040} k={K} flip walk={-1} at={s} e="smug" />{talkQ(1600, 1004, 480, true)}</Stage>]]} />; } },
  // 75 --- the bank vote is tied
  { a: ln(75), amb: CROWD, sfx: [[Math.round((wd(75, "tied") - ln(75)) * 30), "ding", 0.12], [Math.round((wd(75, "bank") - ln(75)) * 30) - 4, "thud", 0.16]],
    el: (t, d) => { const ti = t(wd(75, "tied")), b = t(wd(75, "national")) - 2, m = t(wd(75, "madison")); return <Stage dur={d} keys={[C(0, 1.06), C(b, 1.06, 960, 560, 8), C(m, 1.0, 960, 540, 10)]} bg={<><BG n="02" /><Tint o={0.22} /></>} over={<Cap text="1811" pos="top" size={96} until={ti} />}>
        <Pop x={330} y={230} at={ti} until={m - 3}><VoteCard n={17} l="FOR" c="#2f7a3f" /></Pop><Pop x={1590} y={230} at={ti + 4} until={m - 3}><VoteCard n={17} l="AGAINST" c="#b3282d" /></Pop>
        <On at={b}><Mv at={b} f={6} dy={-800} back><Bank x={960} y={G - 10} s={0.98} /></Mv></On><On until={b}>{talkQ(960, G, 560)}</On>
        <On at={m - 3}><P c={MAD} p={1} x={310} y={G} at={m - 3} enter="left" e="happy" gesture={9} /></On></Stage>; } },
  // 76-77 - breaks the tie: against it
  { a: ln(76), amb: CROWD, sfx: [[Math.round((wd(77, "against") - ln(76)) * 30), "wood_crack", 0.24], [Math.round((wd(77, "against") - ln(76)) * 30) + 3, "crumble", 0.24], [Math.round((wd(77, "against") - ln(76)) * 30) + 8, "debris", 0.18]],
    el: (t, d) => { const b = t(wd(76, "breaks")), a = t(ln(77)), c = near(CLI, 1, 1610, G, K, true); return <Stage dur={d} keys={[C(0, 1.0), C(b, 1.4, c[0], c[1] + 30, 8), C(a - 3, 1.0, 960, 540, 4)]} shake={[[a, 16, 16]]} bg={<><BG n="02" /><Tint o={0.22} /></>}>
        <Bank x={960} y={G - 10} s={0.98} crash={a + 2} /><Hide from={b + 4} to={a - 2}><P c={MAD} p={1} x={310} y={G} e={[[0, "worried"], [a + 4, "shock"]]} fx={["sweat"]} /></Hide><P c={CLI} p={1} x={1610} y={G} flip e={[[0, "smug"], [a, "angry"], [a + 16, "grin"]]} talk={[a, d]} gesture={12} /></Stage>; } },
  // 78-79 - six, open opposition
  { a: ln(78), amb: ROOM, sfx: [[Math.round((wd(78, "six") - ln(78)) * 30), "rattle", 0.12], [Math.round((wd(79, "open") - ln(78)) * 30), "sub_thump", 0.25]],
    el: (t, d) => <Score d={d} v={6} at={t(wd(78, "six")) - 10} plate={[["OPEN OPPOSITION", t(wd(79, "open"))]]} l={[MAD, 1]} r={[CLI, 1]} quill /> },
];

// ------------------------------------------------------------------------------------------------ small local parts
/** off screen while the camera is close on something between them (no stray hands at the frame edge) */
function Hide({ from, to, children }: { from: number; to: number; children: React.ReactNode }) { const f = useCurrentFrame(); return f >= from && f < to ? null : <>{children}</>; }
/** the verdict: needle climbs, brass plate flips to the kind of hate; the pair glare across the meter */
function Score({ d, v, at, plate, l, r }: { d: number; v: number; at: number; plate: [string, number][]; l: [string, number]; r: [string, number]; quill?: boolean }) {
  const a = Math.max(2, at), e = plate[0][1];
  return <Stage dur={d} keys={[C(0, 1.0), C(a, 2.05, 960, 640, 9), C(e - 6, 1.0, 960, 540, 7)]} shake={[[a + 14, 8, 8]]} bg={<><BG n="10" /><Tint o={0.55} /></>}>
    <Hide from={a + 9} to={e - 6}><P c={l[0]} p={l[1]} x={270} y={G} k={0.64} e={[[0, "n"], [a + 12, "angry"]]} fx={[[0, []], [e, ["vein"]]]} /><P c={r[0]} p={r[1]} x={1650} y={G} k={0.64} flip e={[[0, "smug"], [a + 16, "angry"]]} fx={[[0, []], [e, ["vein"]]]} /></Hide>
    <Meter x={960} y={1046} w={760} keys={[[0, 0], [a, v]]} />
    {plate.map(([t, k], i) => <On key={t} until={plate[i + 1]?.[1]}><TypePlate x={960} y={132} text={t} at={k} w={t.length > 10 ? 900 : 700} fs={t.length > 10 ? 78 : 88} /></On>)}</Stage>;
}
const ChairG: React.FC<{ throne?: boolean }> = ({ throne }) => <g stroke={INK} strokeWidth={9} strokeLinejoin="round"><path d="M -130 40 V -30 M 130 40 V -30 M -96 6 V -40 M 96 6 V -40" strokeWidth={22} /><path d="M -120 -140 V -470 Q 0 -540 120 -470 V -140 Z" fill="#6d3a1c" /><path d="M -86 -150 V -440 Q 0 -490 86 -440 V -150 Z" fill={throne ? "#a3222c" : "#8b2730"} /><path d="M -150 -150 H 150 V -86 H -150 Z" fill="#b5303a" /><path d="M -156 -88 H 156 V -40 H -156 Z" fill="#6d3a1c" /><path d="M -150 -260 H -110 V -140 H -150 Z M 110 -260 H 150 V -140 H 110 Z" fill="#83471f" />{throne && <path d="M -52 -508 L -60 -590 L -24 -552 L 0 -606 L 24 -552 L 60 -590 L 52 -508 Z" fill="#f2b821" />}</g>;
const VoteCard: React.FC<{ n: number; l: string; c: string }> = ({ n, l, c }) => <g fontFamily="Montserrat" fontWeight={800} textAnchor="middle"><rect x={-190} y={-150} width={380} height={300} rx={20} fill="#fbf6ea" stroke={INK} strokeWidth={11} /><rect x={-190} y={-150} width={380} height={84} rx={20} fill={c} stroke={INK} strokeWidth={11} /><text y={-90} fontSize={54} fill="#fff">{l}</text><text y={106} fontSize={176} fill={INK}>{n}</text></g>;
/** the coach at 4 am: pack stagecoach with turning wheels, Adams at the window, two horses in front */
const Coach: React.FC = () => <CoachIn />;
import { useCurrentFrame } from "remotion";
import { hspeed } from "../AJ/AJ1bParts";
function CoachIn() {
  const f = useCurrentFrame(), hh = 430, v = hspeed(hh, 24, 14), s = 0.86, b = Math.sin(f * 0.9) * 3;
  const Wheel = ({ x, y, r }: { x: number; y: number; r: number }) => <g transform={`translate(${x} ${y}) rotate(${(-f * v * 57.3) / (r * s)})`}><circle r={r - 12} fill="#2a180f" /><circle r={r - 14} fill="none" stroke={INK} strokeWidth={42} /><circle r={r - 14} fill="none" stroke="#e8a51d" strokeWidth={24} />{Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30})`}><path d={`M 0 -30 V ${-r + 28}`} stroke={INK} strokeWidth={19} /><path d={`M 0 -30 V ${-r + 28}`} stroke="#e8a51d" strokeWidth={9} /></g>)}<circle r={34} fill="#e8a51d" stroke={INK} strokeWidth={9} /><circle r={14} fill="#a56f0d" stroke={INK} strokeWidth={6} /></g>;
  return <g transform={`translate(${620 - v * f} 0)`}>
    <ellipse cx={1370} cy={1010} rx={560} ry={34} fill="#05060f" opacity={0.45} />
    <Horse x={560} y={985} h={hh} move={0} cycle={24} amp={14} /><Horse x={470} y={1012} h={hh} move={0} cycle={24} amp={14} from={-7} />
    <path d="M 640 800 L 960 800 M 560 820 L 960 830" stroke={INK} strokeWidth={13} fill="none" />
    <g transform={`translate(${900} ${1012 - 794 * s}) scale(${s})`}><g transform={`translate(0 ${b})`}><rect x={300} y={150} width={420} height={240} fill="#150c08" /><Pr n="Stagecoach" x={550} y={412.5} w={1100} r={R.coach} />
      <clipPath id="cwin"><rect x={444} y={172} width={146} height={182} rx={6} /></clipPath><g clipPath="url(#cwin)"><rect x={440} y={170} width={154} height={190} fill="#3a2413" /><rect x={440} y={170} width={154} height={190} fill="#ffb84d" opacity={0.4} /><HC c={ADA} p={1} x={540} y={510} k={0.3} flip e="angry" fx={["vein"]} /></g><rect x={444} y={172} width={146} height={182} rx={6} fill="none" stroke={INK} strokeWidth={9} /></g>
      <Wheel x={202} y={589} r={190} /><Wheel x={839} y={603} r={192} /></g></g>;
}
/** letters crossing between the two writing desks */
const Letters: React.FC<{ at: number }> = ({ at }) => { const f = useCurrentFrame(); return <g>{[0, 1, 2, 3].map((i) => { const p = (f - at - i * 13) / 26; if (p < 0 || p > 1) return null; const q = i % 2 ? 1 - p : p; return <g key={i} transform={`translate(${770 + q * 400} ${780 - Math.sin(p * Math.PI) * 640}) rotate(${(i % 2 ? -1 : 1) * (p * 30 - 15)})`}><Pr n="Sealed_Letter" x={0} y={0} w={230} r={R.letter} /></g>; })}</g>; };
/** framed snapshot of the happy ending; the glass cracks */
const Frame: React.FC<{ x: number; y: number; crack: number }> = ({ x, y, crack }) => { const f = useCurrentFrame(), t = f - crack, r = t >= 0 ? Math.min(9, t * 1.6) + (t < 14 ? Math.sin(t * 1.3) * 3 : 0) : -3; return <g transform={`translate(${x} ${y}) rotate(${r} 0 -300)`}><rect x={-390} y={-300} width={780} height={600} rx={10} fill="#d99a24" stroke={INK} strokeWidth={13} /><rect x={-346} y={-256} width={692} height={512} fill="#7a4a12" stroke={INK} strokeWidth={8} /><clipPath id="frp"><rect x={-336} y={-246} width={672} height={492} /></clipPath><g clipPath="url(#frp)"><g transform="translate(-400 -250) scale(0.42)"><BG n="05" /></g><HC c={ADA} p={1} x={-150} y={450} k={0.52} e="grin" /><HC c={JEF} p={1} x={160} y={450} k={0.52} flip e="grin" /><path d="M -336 -246 L -120 -246 L -336 60 Z" fill="#fff" opacity={0.16} />{t >= 0 && <path d="M 20 -20 L -90 -246 M 20 -20 L -336 -90 M 20 -20 L -150 246 M 20 -20 L 130 246 M 20 -20 L 336 40 M 20 -20 L 200 -246 M -30 -122 L -100 -52 L -40 66 L 54 80 L 110 0 L 74 -92 Z" fill="none" stroke="#fff" strokeWidth={6} opacity={0.95} />}</g></g>; };

export const HATE1_FRAMES = epDuration(D);
export const Hate1: React.FC = () => <Episode data={D} shots={shots} />;
void Clock;
