import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Episode, epDuration, type EpData, type Shot, Steps, Swap } from "../Thanksgiving3/Episode";
import { crown, HC } from "../HATE/HC";
import { BG, FG, Glow, On, Pop, Pr, Shadow, Sun, Tint, Word } from "../HATE/HKit";
import { BIRDS, C, cu, Ex, G, Hide, K, mk, Named, NIGHT, P, Qu, ROOM, Stage, WIND, type Amb } from "../HATE/Set";
import { AJ15, AJ81, Along, Ball, Bob, BOY, BRA, BUSH, Card2, Column2, DateTag, Dust, GW, HES, Hole, HTally, KG2, LIN, MON, MONP, Mound, Note2, OFF, Parapet, PrB, Red, Rider, RIK, ROB, sameEyes, Score2, SHA, Shot1, Slide, Span2, SunDisc, SUR, Sweep2, White, Whole } from "./PKit";
import DATA from "./ep/pb1.json";

/** "Presidents Who Almost Died in Battle", the first three minutes (VO 0 - 183.35 s): cold open, Washington, Monroe, Jackson's wound. */
const D = DATA as unknown as EpData;
const { sh } = mk(D);
const ROAD = "Monongahela_Forest_Road", RIVER = "Monongahela_River_Clearing", TREN = "Trenton_Street_1776", DELA = "Delaware_River_Winter", FARM = "Riker_Farmhouse_Exterior", CAMP = "British_Prison_Camp_1781", FORT = "Fort_Stevens_Parapet_1864", SEA = "Pacific_Open_Sea_Rescue", ROYAL = "Colonial_Royal_Study", QTR = "Continental_Quarters", WOODS = "Shiloh_Woods", FIELD = "Bladensburg_1814", MAP1 = "Braddock_March_Map", MAP2 = "Trenton_Crossing_Map", WH = "White_House_Exterior";
const LOG = "1334,1082 1332,962 1345,943 1365,936 1430,937 1550,922 1561,907 1573,904 1600,916 1716,899 1725,887 1731,840 1761,836 1801,834 1861,840 1874,852 1874,902 1887,942 1916,960 1920,1082";
const SMOKE = <Tint c="#4a4038" o={0.24} />, DUSK = <Tint c="#2a1440" o={0.34} />;
const BATTLE: Amb = [["wind", 0.05]];
/** the four holes, on the cloth of his coat (drawing coordinates of pose 0) */
const H4: [number, number][] = [[270, 772], [450, 776], [258, 872], [463, 880]];
const Holes: React.FC<{ at?: number[] }> = ({ at = [0, 0, 0, 0] }) => <>{H4.map(([x, y], i) => <Hole key={i} x={x} y={y} at={at[i]} r={11} />)}</>;
const letter = <Pr n="pbletter" x={6} y={-18} w={150} />;
const kit = <Pr n="medkit" x={14} y={-46} w={350} />;
const gun = <Pr n="musketc" x={30} y={-60} w={430} rot={-58} />;
/** ring drawn round a hole of the coat he holds up */
const Ring2: React.FC<{ x: number; y: number; at: number; r?: number }> = ({ x, y, at, r = 34 }) => { const f = useCurrentFrame(), t = f - at; if (t < 0) return null; const L = 2 * Math.PI * r; return <circle cx={x} cy={y} r={r} fill="none" stroke="#e02424" strokeWidth={9} strokeDasharray={L} strokeDashoffset={L * (1 - Math.min(1, (t + 1) / 5))} strokeLinecap="round" />; };
const Count977: React.FC<{ at: number; f: number }> = ({ at, f: n }) => { const f = useCurrentFrame(); if (f < at) return null; const v = Math.round(interpolate(f, [at, at + n], [0, 977], { extrapolateRight: "clamp" })); return <Word x={960} y={210} t={String(v)} fs={270} />; };
const FadeOut: React.FC<{ at: number; n?: number }> = ({ at, n = 12 }) => { const f = useCurrentFrame(); return <rect x={-100} y={-100} width={2120} height={1280} fill="#000" opacity={interpolate(f, [at, at + n], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />; };
const NEAR: [number, number, number, number, number] = [1040, 440, 120, 215, 9], MID: [number, number, number, number, number] = [900, 350, 60, 180, 11], FAR: [number, number, number, number, number] = [800, 270, 140, 150, 12];
const shift = (r: [number, number, number, number, number], dx: number, n = r[4]): [number, number, number, number, number] => [r[0], r[1], r[2] + dx, r[3], n];

const shots: Shot[] = [
  // ================================================================================ COLD OPEN
  sh(0, BATTLE, [[0, "", "pistol", 0.2], [0, "bullets", "pistol", 0.16, 4], [0, "through", "pistol", 0.16, 3], [0, "coat", "pistol", 0.2]], (w, d) => { const a = [3, w(0, "bullets") + 5, w(0, "through") + 4, w(0, "coat") + 1]; return <Stage dur={d} keys={[C(0, 1.32, 1000, 600, 1), C(a[3], 1.55, 1000, 560, 8)]} shake={[[a[0], 4, 7], [a[1], 4, 7], [a[2], 4, 7], [a[3], 5, 10]]} bg={<><BG n={ROAD} />{SMOKE}</>}>
    <Dust x={420} y={1000} at={-3} s={1.1} life={70} n={4} /><P c={GW} x={1000} act="DD" e={[[0, "n"], [a[3] + 5, "side"]]} blink={false}><Holes at={a} /></P>{a.map((t, i) => <Ball key={i} y={760 + i * 18} at={t - 2} x0={i % 2 ? 1900 : 100} x1={i % 2 ? 100 : 1900} f={4} />)}</Stage>; }),
  sh(1, BATTLE, [[1, "", "gallop", 0.18], [1, "shot", "pistol", 0.2, -6], [1, "shot", "neigh", 0.12, -4], [1, "under", "pistol", 0.2], [1, "under", "thud", 0.14, 6]], (w, d) => { const a = w(1, "shot") - 6, b = w(1, "under"); return <Stage dur={d} keys={[C(0, 1.06, 900, 560)]} shake={[[a, 6, 10], [b, 6, 10]]} bg={<><BG n={ROAD} />{SMOKE}</>}>
    <Rider n="gbrown" keys={[[0, 250], [a, 820]]} down={a} e="n"><Holes /></Rider><Dust x={880} y={G} at={a + 1} s={1.5} n={7} life={30} />
    <Rider n="ggrey" keys={[[a + 10, 860], [b, 1230]]} at={a + 10} down={b} e={[[0, "n"], [b, "worried"]]}><Holes /></Rider>
    <On at={b + 9}><P c={GW} x={1230} at={b + 9} act="DD" e="side"><Holes /></P></On><Dust x={1230} y={G + 14} at={b + 1} s={1.5} n={7} life={34} /></Stage>; }),
  sh(2, ROOM, [], (w, d) => { const y = w(2, "dysentery"); return <Stage dur={d} keys={[C(0, 1.0), cu(y - 2, GW, 620, 1.45, { f: 6, dx: 60, dy: 90 })]} bg={<BG n={QTR} />}>
    <P c={GW} x={620} act={[[0, "DM"], [y, "MM"]]} e={[[0, "n"], [y - 4, "worried"]]} fx={[[0, []], [y, ["sweat1"]]]} /><Hide from={y}><Qu x={1380} flip h={560} /></Hide></Stage>; }),
  sh(3, BIRDS, [[3, "shot", "pistol", 0.22], [3, "shot", "thud", 0.14, 12], [3, "man", "swish", 0.08], [3, "standing", "swish", 0.08]], (w, d) => { const s = w(3, "shot"), m = w(3, "man"), t = w(3, "three"), st = w(3, "standing"), g = w(3, "gets"); const T = 800; return <Stage dur={d} keys={[C(0, 1.0), C(st + 6, 1.06, 930, 540, 40, "inOut"), C(m - 4, 1.0, 960, 540, 12), C(s + 12, 1.3, 860, 470, 8)]} shake={[[s, 7, 12]]} bg={<BG n={FORT} />}>
    <P c={LIN} x={820} y={T + 6} k={0.54} sh={0} act={[[0, "DD"], [st, "BD"], [s + 6, "DD"]]} e={[[0, "n"], [s + 10, "side"]]} />
    <On until={s + 5}><P c={SUR} x={1240} y={T + 6} k={0.54} sh={0} flip act={[[0, "DD"], [s, "GG"]]} e={[[0, "n"], [s, "worried"]]} /></On>
    <Slide at={s + 5} f={11} from={[1250, T + 6]} to={[1330, T + 760]} rot={[8, 34]} until={s + 17}><HC c={SUR} x={0} y={0} k={0.54} flip act="GG" e="worried" /></Slide>
    <Parapet top={T} /><Span2 x0={840} x1={1220} y={896} t="3 FEET" at={t} until={s} />
    {[st - 10, st + 14, m + 6, g - 12].map((q, i) => <Ball key={i} y={[80, 640, 60, 600][i]} at={q} f={6} x0={i % 2 ? 2100 : -200} x1={i % 2 ? -200 : 2100} r={8} />)}<Ball y={640} y1={700} at={s - 2} x0={2150} x1={1240} f={2} />
    <Hide from={s + 13}><Qu x={330} y={1050} h={450} /></Hide></Stage>; }),
  sh(4, WIND, [[4, "", "plane", 0.12], [4, "", "splash", 0.2, 32], [4, "enemy", "engine", 0.08]], (w, d) => { const h = w(4, "hurt") - 2, al = w(4, "alone"), fo = w(4, "four"), en = w(4, "enemy"); return <Steps s={[
      [0, <Stage key="a" dur={d} keys={[C(0, 1.0)]} bg={<BG n={SEA} />}><Slide at={0} f={33} from={[-60, 120]} to={[1330, 690]} s0={1.15} s1={0.62} rot={[14, 24]} until={33}><Pr n="avenger" x={0} y={0} w={820} /></Slide><Slide at={32} f={8} from={[1390, 700]} to={[1390, 650]} s0={0.5} s1={1.15}><Pr n="splash" x={0} y={0} w={520} /></Slide></Stage>],
      [h, <Stage key="b" dur={d} keys={[C(h, 1.8, 960, 620, 1), C(al - 2, 1.0, 960, 540, 26)]} bg={<><BG n={SEA} /><SunDisc at={fo - 4} f={en - fo - 8} /></>}>
        {[[1, 260, 640, 330, 690], [-1, 1660, 620, 1590, 690]].map(([q, x0, y0, x1, y1], i) => <Slide key={i} at={en - 6 + i * 12} f={96} from={[x0 - q * 300, y0]} to={[x1, y1]} s0={0.5} s1={0.86}><Bob ox={0} oy={0} a={5} r={1}><Pr n="patrol" x={0} y={-100} w={640} flip={q < 0} /></Bob></Slide>)}
        <Bob ox={960} oy={860} a={8}><HC c={BUSH} p={2} x={960} y={900} k={0.46} e={[[0, "n"], [al, "sad"], [en + 6, "worried"]]} /></Bob></Stage>]]} />; }),
  sh(5, undefined, [[5, "", "whoosh", 0.12], [5, "almost", "pop", 0.1], [5, "battle", "sub_thump", 0.16]], (w, d) => <Stage dur={d} drift={0.02} bg={<Sun />}>
    <P c={GW} x={215} k={0.5} act="HX" e="n" /><P c={AJ15} x={520} k={0.5} act="NH" e="n" /><P c={LIN} x={1400} k={0.5} flip act="DN" e="n" /><P c={MON} x={1710} k={0.5} flip act="HD" e="n" />
    <Qu x={960} h={600} /><Word x={960} y={118} t="THESE ARE THE PRESIDENTS" fs={104} /><Word x={960} y={268} t="WHO ALMOST DIED IN BATTLE" at={w(5, "almost") - 3} fs={104} c="#ff4a34" /></Stage>),
  // 6 --- a few inches, and another list
  sh(6, BIRDS, [[6, "flown", "swish", 0.12], [6, "inches", "ding", 0.08], [6, "different", "swish", 0.12, 120], [6, "list", "pop", 0.08]], (w, d) => { const i = w(6, "inches"), l = w(6, "list") - 6, df = w(6, "different", 1), f0 = w(6, "flown") - 24, cs: [number, string][] = [[1, GW], [5, MON], [7, AJ15], [16, LIN], [41, BUSH]], y = 1120, cr = crown(GW, 0, y, K); return <Steps s={[
      [0, <Stage key="a" dur={d} keys={[C(0, 1.12, 960, 600, 1), C(f0 + 20, 1.42, 960, 460, 30)]} bg={<BG n={ROAD} />}><P c={GW} x={960} y={y} act="DN" e={[[0, "n"], [i + 4, "side"]]} /><Ball y={cr - 86} at={f0} f={i - f0} x0={-160} x1={945} r={17} len={420} /><Ball y={cr - 86} at={i + 1} f={400} x0={945} x1={1020} r={17} len={420} /><On at={i}><path d={`M 945 ${cr - 58} V ${cr + 40} M 910 ${cr - 58} H 980 M 910 ${cr + 40} H 980`} stroke="#0c0b0c" strokeWidth={24} strokeLinecap="round" /><path d={`M 945 ${cr - 58} V ${cr + 40} M 910 ${cr - 58} H 980 M 910 ${cr + 40} H 980`} stroke="#e02424" strokeWidth={12} strokeLinecap="round" /></On></Stage>],
      [l, <Stage key="b" dur={d} drift={0.015} keys={[C(l, 1.0, 960, 540, 1)]} bg={<><rect width={1920} height={1080} fill="#d9b98a" /><rect y={860} width={1920} height={220} fill="#9a6236" /><rect y={846} width={1920} height={22} fill="#6b3f1f" stroke="#0c0b0c" strokeWidth={7} /></>}>
        <rect x={70} y={56} width={1780} height={620} rx={14} fill="#8a5527" stroke="#0c0b0c" strokeWidth={12} /><rect x={108} y={94} width={1704} height={544} rx={8} fill="#2f5a45" stroke="#0c0b0c" strokeWidth={8} />
        {cs.map(([n, c], j) => <Card2 key={n} n={n} c={c} x={290 + j * 335} y={365} flipAt={df + j * 5} />)}<Qu x={960} y={1052} h={400} pose="s" /></Stage>]]} />; }),
  // 7-8 --- the score, the coat
  sh(7, ROOM, [[7, "keeping", "thud", 0.16], [8, "coat", "pop", 0.12]], (w, d) => { const k = w(7, "keeping") - 6, c = w(8, "coat") - 3; return <Stage dur={d} keys={[C(0, 1.0), C(c, 1.04, 1000, 540, 8)]} bg={<><BG n={QTR} /><Tint c="#1a0f08" o={0.42} /></>}>
    <Qu x={340} h={580} /><On until={c}><Score2 x={1230} y={500} w={1080} n={[[0, 0]]} drop={k} /></On><Pop x={1230} y={540} at={c} s={1}><Pr n="pbcoat" x={0} y={0} w={880} /></Pop></Stage>; }),
  // ================================================================================ WASHINGTON
  sh(9, BIRDS, [[9, "", "whoosh", 0.12]], (w, d) => <Named d={d} c={GW} name="George|Washington" n={ROAD} e="n" act="HD" />),
  sh(10, BIRDS, [[10, "", "pop", 0.1], [12, "general", "slash", 0.1, 4], [13, "british", "slash", 0.1, 4]], (w, d) => { const t = w(11), g = w(12), b = w(13); return <Stage dur={d} keys={[C(0, 1.0), cu(t, GW, 560, 1.38, { dx: 140, dy: 90 }), C(g - 3, 1.0, 960, 540, 8)]} bg={<BG n={ROAD} />}>
    <DateTag x={1230} y={330} w={900} t="JULY 9, 1755" at={3} until={t} /><P c={GW} x={560} act={[[0, "HD"], [t, "HD"], [g + 4, "SS"], [b + 10, "DD"]]} e={[[0, "n"], [t, "smug"], [g + 4, "side"], [b + 12, "sad"]]} />
    <Hide from={t} to={g - 3}><Qu x={1640} flip h={560} /></Hide>
    <Steps s={[[0, <g key="0" />], [g - 2, <Pop key="g" x={1150} y={560} at={g - 2}><rect x={-230} y={-300} width={460} height={600} rx={18} fill="#fbf6ea" stroke="#0c0b0c" strokeWidth={12} /><g transform="translate(10 262)"><HC c={BRA} x={0} y={0} k={0.49} act="HD" e="n" blink={false} /></g><Ex x={0} y={0} at={g + 14} s={1.7} /></Pop>],
      [b - 2, <Pop key="b" x={1150} y={560} at={b - 2}><rect x={-230} y={-300} width={460} height={600} rx={18} fill="#fbf6ea" stroke="#0c0b0c" strokeWidth={12} /><Red x={6} y={268} h={530} /><Ex x={0} y={0} at={w(13, "british")} s={1.7} /></Pop>]]} /></Stage>; }),
  // 14 --- aide to Braddock, the march, the map
  sh(14, BIRDS, [[14, "marching", "drums", 0.14], [14, "toward", "paper", 0.14], [14, "french", "pop", 0.1], [14, "pittsburgh", "ding", 0.1]], (w, d) => { const m = w(14, "marching") - 4, t = w(14, "toward") - 3, fr = w(14, "french"), pi = w(14, "pittsburgh"), b = w(14, "general"); const R0: [number, number][] = [[1490, 862], [1355, 772], [1134, 716], [1045, 633], [942, 604], [825, 545], [789, 442], [692, 398], [590, 392]]; return <Steps s={[
      [0, <Stage key="a" dur={d} keys={[C(0, 1.0)]} bg={<BG n={ROAD} />}><P c={GW} x={400} act={[[0, "HA"], [30, "HD"]]} e="n" /><P c={BRA} p={2} x={1240} k={0.7} sh={420} e={[[0, "n"], [b + 4, "angry"]]} /></Stage>],
      [m, <Stage key="b" dur={d} keys={[C(m, 1.0, 960, 540, 1)]} drift={0.03} bg={<BG n={ROAD} />}><Column2 walk rows={[shift(FAR, -1080), shift(MID, -1200)]} /><Column2 walk rows={[shift(NEAR, -960, 8)]} /><HC c={BRA} x={1150} y={G + 14} k={0.66} walk={1} at={m} e="n" act="DP" /></Stage>],
      [t, <Stage key="c" dur={d} keys={[C(t, 1.0, 960, 540, 1), C(pi - 6, 1.32, 700, 420, 18)]} bg={<BG n={MAP1} />}>{[3, 2, 1, 0].map((i) => <Along key={i} pts={R0} at={t + 2} f={pi - t + 6} lag={i * 92}><Red x={0} y={26} h={150} walk={false} flip ph={i} /></Along>)}
        <On at={fr}><Word x={430} y={196} t="FRENCH FORT" at={fr} fs={62} /></On><On at={pi}><Word x={420} y={540} t="PITTSBURGH" at={pi} fs={74} c="#ffd23a" /></On></Stage>]]} />; }),
  // 15-16 --- dysentery, then the shooting
  sh(15, BIRDS, [[16, "shooting", "gunburst", 0.2], [16, "starts", "pistol", 0.16]], (w, d) => { const y = w(15, "dysentery"), s = w(16, "shooting"); return <Stage dur={d} keys={[C(0, 1.0), cu(y - 2, GW, 640, 1.42, { dx: 90, dy: 100 }), C(s - 3, 1.0, 960, 540, 6)]} shake={[[s, 7, 12]]} bg={<BG n={ROAD} />}>
    {[s + 3, s + 12, s + 21].map((q, i) => <Ball key={q} y={[700, 110, 760][i]} at={q} x0={i % 2 ? 1700 : 200} x1={i % 2 ? 100 : 1800} f={5} r={8} />)}<P c={GW} x={640} act={[[0, "DM"], [y, "MM"], [s, "GG"]]} e={[[0, "n"], [y, "worried"], [s, "worried"]]} fx={["sweat1"]} /><Hide from={y + 1} to={s - 1}><Qu x={1330} flip h={560} until={s} /><Qu x={1330} flip h={560} pose="n" at={s} /></Hide>
    {[[190, 560, 0], [1800, 520, 3], [215, 440, 9], [1770, 420, 13], [120, 660, 18], [1800, 640, 22]].map(([x, yy, t], i) => <Shot1 key={i} x={x} y={yy} at={s + t} s={0.9} flip={x > 960} />)}</Stage>; }),
  // 17 --- hit from the trees
  sh(17, BIRDS, [[17, "hits", "gunburst", 0.2], [17, "column", "pistol", 0.14], [17, "trees", "gunburst", 0.16], [17, "column", "thud", 0.1, 8]], (w, d) => { const n = w(17, "smaller") - 4, h = w(17, "hits"), c = w(17, "column"), t = w(17, "trees"); return <Stage dur={d} keys={[C(0, 1.0), C(n, 1.12, 1100, 580, 14), C(h - 2, 1.0, 960, 540, 6)]} shake={[[h, 7, 12], [t, 6, 10]]} bg={<BG n={RIVER} />}>
    <Column2 walk stop={h + 3} rows={[[810, 290, -420, 150, 7], [930, 370, -560, 190, 7]]} fall={{ "0-5": c + 2, "1-5": h + 7, "1-3": t + 6 }} />
    <On at={n}><P c={SHA} p={2} x={1600} y={962} k={0.52} flip at={n} e="angry" sh={0} /><Pr n="musketb" x={1400} y={905} w={330} flip rot={4} /></On><FG n={RIVER} pts={LOG} />
    {[[1230, 885, 0], [1880, 640, 5], [1230, 885, t - h], [1880, 560, t - h + 6]].map(([x, yy, q], i) => <Shot1 key={i} x={x} y={yy} at={h + q} s={0.8} flip />)}<Slide at={h + 2} f={5} from={[1250, 740]} to={[620, 760]} until={h + 7}><path d="M 0 0 H 180 M 0 0 l 34 -14 M 0 0 l 34 14 M 160 -16 l 26 16 l -26 16" stroke="#0c0b0c" strokeWidth={11} fill="none" strokeLinecap="round" /></Slide></Stage>; }),
  // 18 --- 977
  sh(18, WIND, [], (w, d) => { const n = w(18, "977"); const F: Record<string, number> = {}; [0, 1, 2].forEach((r) => Array.from({ length: 12 }, (_, i) => { if ((i * 5 + r * 3) % 4 !== 0) F[`${r}-${i}`] = n + 4 + ((i * 7 + r * 11) % 26) * 2; })); return <Stage dur={d} drift={0.03} bg={<><BG n={RIVER} /><Tint c="#160d18" o={0.5} /></>}>
    <Column2 rows={[[690, 220, 200, 140, 12], [840, 280, 120, 158, 12], [1030, 350, 160, 182, 10]]} fall={F} /><Tint c="#160d18" o={0.3} at={n} f={60} from={0} /><Count977 at={n} f={34} /></Stage>; }),
  // 19 --- Braddock
  sh(19, WIND, [[19, "shot", "pistol", 0.2]], (w, d) => { const s = w(19, "shot"), q = w(19, "dies") - 3; return <Steps s={[[0, <Stage key="a" dur={d} keys={[C(0, 1.25, 960, 560, 1)]} shake={[[s, 7, 12]]} bg={<><BG n={ROAD} />{SMOKE}</>}><Ball y={760} at={s - 3} x0={2100} x1={980} f={3} /><P c={BRA} x={960} k={0.72} act={[[0, "HP"], [s, "TT"]]} e={[[0, "angry"], [s, "n"]]} lean={0} /></Stage>],
      [q, <Stage key="b" dur={d} keys={[C(q, 1.0, 960, 540, 1), C(q + 4, 1.08, 900, 540, 60, "inOut")]} bg={<><BG n={ROAD} />{DUSK}</>}><P c={GW} x={640} act="DT" e="sad" /><Red x={1450} y={G - 60} h={520} flip /><Red x={1650} y={G - 60} h={520} flip /><Shadow x={1100} y={1010} r={230} /><path d="M 860 1000 Q 930 890 1100 900 Q 1290 892 1350 1000 Z" fill="#8d8f96" stroke="#0c0b0c" strokeWidth={11} strokeLinejoin="round" /><path d="M 940 980 Q 990 930 1060 940 M 1140 930 Q 1230 930 1280 984" fill="none" stroke="#5b5d66" strokeWidth={8} strokeLinecap="round" /><Pr n="sabre" x={1110} y={905} w={130} rot={52} /></Stage>]]} />; }),
  // 20 --- the grave in the road
  sh(20, WIND, [[20, "so", "drums", 0.1]], (w, d) => { const s = w(20, "so") - 4, bg = <><BG n={ROAD} />{DUSK}</>; return <Steps s={[
      [0, <Stage key="a" dur={d} keys={[C(0, 1.0), C(4, 1.1, 900, 580, 60, "inOut")]} bg={bg}><P c={GW} x={480} act="DT" e="sad" /><Mound x={1130} y={985} flat={9999} f={1} /><Red x={1640} y={G - 40} h={520} flip /></Stage>],
      [s, <Stage key="b" dur={d} keys={[C(s, 1.0, 960, 540, 1)]} drift={0.03} bg={bg}><Column2 walk from={s} rows={[[850, 330, -640, 185, 12]]} /><Mound x={960} y={985} flat={s + 8} f={56} /><Column2 walk from={s} rows={[[1030, 440, -820, 230, 10]]} /></Stage>]]} />; }),
  // 21 --- back and forth with orders
  sh(21, BATTLE, [[21, "", "gallop", 0.2], [21, "riding", "pistol", 0.12], [21, "forth", "gallop", 0.18, -10], [21, "orders", "pistol", 0.12]], (w, d) => { const m = Math.round(d * 0.5); return <Stage dur={d} keys={[C(0, 1.0)]} bg={<><BG n={RIVER} />{SMOKE}</>}>
    {[20, m + 18].map((q, i) => <Ball key={q} y={[130, 760][i]} at={q} x0={i ? 1800 : 150} x1={i ? -100 : 2050} f={5} r={8} />)}<Rider n="gbrown" s={0.54} k={0.49} keys={[[0, 440], [m - 4, 2380]]} hold={{ f: letter }} act="HE" e="n" /><Rider n="gbrown" s={0.54} k={0.49} flip at={m} keys={[[m, 2150], [d + 4, 420]]} hold={{ f: letter }} act="HE" e={[[0, "n"], [m + 14, "worried"]]} />
    {[14, 34, m + 12, m + 36].map((q, i) => <Shot1 key={q} x={i % 2 ? 1760 : 150} y={520 + i * 40} at={q} flip={i % 2 === 1} />)}</Stage>; }),
  // 22-25 --- the letter: four holes, two horses, not a scratch
  sh(22, ROOM, [[22, "writes", "scribble", 0.14], [23, "bullets", "click", 0.12], [24, "two", "scribble", 0.14], [24, "horses", "scribble", 0.14], [25, "", "ding", 0.1]], (w, d) => { const b = w(23) - 2, h = w(24) - 3, n = w(25) - 2, x2 = sameEyes(GW, 0, 2, 640), c0 = w(23, "bullets") - 4; return <Stage dur={d} keys={[C(0, 1.18, 720, 560, 1), C(b, 1.32, 760, 600, 9), C(h, 1.0, 960, 540, 9), cu(n, GW, x2, 1.6, { p: 2, dy: 60 })]} bg={<BG n={QTR} />}>
    <Swap t={b} a={<P c={GW} x={640} act="RL" hold={{ b: letter }} e="n" />} b={<P c={GW} p={2} x={x2} at={b} e={[[0, "n"], [n + 2, "smug"]]}>{[[611, 665], [677, 748], [543, 778], [650, 877]].map(([x, y], i) => <Ring2 key={i} x={x} y={y} at={c0 + i * 7} r={58} />)}</P>} />
    <Hide from={n + 2}><HTally x={1450} y={560} w={720} at={h} strokes={[w(24) + 2, w(24, "horses") + 3]} /></Hide></Stage>; }),
  // 26-27 --- the count
  sh(26, ROOM, [[26, "four", "clang", 0.12, 2], [26, "four", "ding", 0.1, 5]], (w, d) => { const n = w(26, "four"), t = w(27) - 2; return <Stage dur={d} keys={[C(0, 1.0), C(n - 3, 1.03, 960, 540, 7), C(t, 1.55, 400, 640, 8)]} bg={<><BG n={QTR} /><Tint c="#1a0f08" o={0.42} /></>}>
    <Qu x={360} h={580} until={t} /><Qu x={360} h={580} pose="d" at={t} /><Hide from={t + 3}><Score2 x={1210} y={470} w={1080} n={[[0, 0], [n, 4]]} /><HTally x={1690} y={890} w={330} strokes={[0, 0]} /></Hide></Stage>; }),
  // 28 --- the charming sound
  sh(28, NIGHT, [[28, "bullets", "swish", 0.12], [28, "whistle", "swish", 0.12], [28, "charming", "ding", 0.1]], (w, d) => { const wr = w(28, "wrote"), b = w(28, "bullets"), wh = w(28, "whistle"), ch = w(28, "charming"); return <Stage dur={d} keys={[C(0, 1.0), cu(ch - 3, GW, 680, 1.5, { dx: 60, dy: 80 })]} bg={<><BG n={WOODS} />{DUSK}</>}>
    {[24, 60, b - 4, wh - 4, wh + 20].map((q, i) => <Ball key={q} y={[130, 740, 110, 780, 100][i]} at={q} f={7} x0={i % 2 ? 2100 : -200} x1={i % 2 ? -200 : 2100} r={9} />)}<P c={GW} x={680} act={[[0, "HD"], [wr, "RL"], [b, "DD"], [ch, "TT"]]} hold={undefined} e={[[0, "n"], [wh, "side"], [ch, "happy"]]} /><Hide from={ch + 1}><Qu x={1430} flip h={560} until={wh + 8} /><Qu x={1430} flip h={560} pose="n" at={wh + 8} /></Hide>
    {[[880, 330, wh + 2], [960, 260, wh + 14], [330, 330, wh + 24], [930, 420, ch + 8], [1000, 330, ch + 24]].map(([x, y, q], i) => <Note2 key={i} x={x} y={y} at={q} />)}</Stage>; }),
  // 29 --- King George
  sh(29, ROOM, [[29, "king", "whoosh", 0.1], [29, "read", "paper", 0.14]], (w, d) => { const s = w(29, "said"), th = w(29, "think"), m = w(29, "many"), x0 = sameEyes(KG2, 2, 0, 700); return <Stage dur={d} keys={[C(0, 1.06, 900, 540, 1), cu(s, KG2, x0, 1.42, { dx: 110, dy: 90 }), cu(m - 4, KG2, x0, 1.62, { dy: 40 })]} bg={<BG n={ROYAL} />}>
    <Swap t={s} a={<P c={KG2} p={2} x={700} e="n" />} b={<P c={KG2} x={x0} at={s} talk={[s, d]} act={[[s, "HI"], [th, "HI"], [m - 4, "HX"]]} e={[[0, "n"], [s, "angry"], [m, "n"]]} />} /><Hide from={s + 3}><Qu x={1500} flip h={560} until={s - 6} /><Qu x={1500} flip h={560} pose="n" talk={false} at={s - 6} /></Hide></Stage>; }),
  // 30 --- he'd heard many
  sh(30, BATTLE, [[30, "", "gunburst", 0.16], [30, "heard", "gunburst", 0.16], [30, "many", "sub_thump", 0.12]], (w, d) => { const h = w(30, "heard"), m = w(30, "many"); return <Stage dur={d} keys={[C(0, 1.0), cu(m - 4, GW, 820, 1.55, { dy: 70 })]} shake={[[h, 5, 8]]} bg={<><BG n={RIVER} />{SMOKE}</>}>
    {Array.from({ length: 15 }, (_, i) => <Ball key={i} y={i % 2 ? 80 + ((i * 37) % 90) : 690 + ((i * 53) % 130)} at={2 + i * 7} f={6} x0={i % 2 ? 2100 : -200} x1={i % 2 ? -200 : 2100} r={9} />).filter((_, i) => i % 5 !== 2)}<P c={GW} x={820} act={[[0, "DD"], [m, "HX"]]} e={[[0, "n"], [m, "side"]]}><Holes /></P><Hide from={m - 2}><Qu x={1470} flip h={540} pose="n" /></Hide>
    </Stage>; }),
  // ================================================================================ MONROE
  sh(31, WIND, [[31, "", "whoosh", 0.12]], (w, d) => <Named d={d} c={MON} name="James|Monroe" n={TREN} e="n" act="HD" />),
  sh(32, NIGHT, [[32, "", "pop", 0.1], [33, "crosses", "paper", 0.14, -12]], (w, d) => { const m = w(33) + 8, B: [number, number][] = [[1443, 766], [1375, 654], [1154, 648], [963, 598], [727, 598], [565, 530], [530, 440]]; return <Steps s={[
      [0, <Stage key="a" dur={d} keys={[C(0, 1.0)]} drift={0.03} bg={<BG n={DELA} />}><DateTag x={1250} y={262} w={1000} t="DECEMBER 26, 1776" at={3} /><P c={MON} x={470} act="XX" e="n" shiver={2} /><Qu x={1440} flip h={540} /></Stage>],
      [m, <Stage key="b" dur={d} keys={[C(m, 1.0, 960, 540, 1), C(m + 10, 1.25, 860, 560, 50, "inOut")]} bg={<BG n={MAP2} />}>{[2, 1, 0].map((i) => <Along key={i} pts={B} at={m + 2} f={62} lag={i * 120}><Shadow x={0} y={4} r={46} /><HC c={i ? MON : GW} x={0} y={6} k={0.17} flip act="DP" e="n" /></Along>)}</Stage>]]} />; }),
  // 34 --- the charge
  sh(34, WIND, [[34, "charges", "whoosh", 0.12], [34, "cannon", "clang", 0.08], [34, "streets", "boom", 0.16]], (w, d) => { const c = w(34, "charges") - 2, n = w(34, "cannon"), s = w(34, "streets"); return <Stage dur={d} keys={[cu(0, MON, 330, 1.4, { f: 1, dx: 130, dy: 90 }), C(c - 6, 1.0, 960, 540, 9)]} shake={[[s, 9, 14]]} bg={<BG n={TREN} />}>
    <Hide from={0} to={c - 5}><HC c={HES} x={1670} y={1012} k={0.6} flip act={[[0, "DD"], [c, "HP"]]} e={[[0, "n"], [c, "angry"], [s + 8, "worried"]]} /><Shadow x={1460} y={G} r={320} /><PrB n="cannonh" x={1450} y={G + 8} w={640} flip /><Shot1 x={1150} y={745} at={s} s={1.7} flip /></Hide>
    <P c={MON} x={330} act={[[0, "HD"]]} e="n" until={c} hold={{ f: gun }} /><HC c={MON} x={330} y={G} k={K} at={c} walk={1} walkUntil={s - 2} e="angry" act="EE" hold={{ f: gun }} /></Stage>; }),
  // 35 --- the shoulder
  sh(35, WIND, [[35, "hits", "pistol", 0.22], [35, "artery", "sub_thump", 0.12]], (w, d) => { const h = w(35, "hits"), a = w(35, "artery"), x2 = sameEyes(MON, 0, 2, 900); return <Stage dur={d} keys={[C(0, 1.12, 960, 560, 1), cu(a - 8, MON, x2, 1.42, { p: 2, dy: 130, f: 14 })]} shake={[[h, 9, 14]]} bg={<><BG n={TREN} /><Tint c="#1a0a10" o={0.4} at={h} f={20} /></>}>
    <Swap t={h} a={<P c={MON} x={900} act="EE" e="angry" />} b={<P c={MON} p={2} x={x2} at={h} e="worried" />} /><Ball y={690} at={h - 3} x0={2100} x1={950} f={3} /></Stage>; }),
  // 36-38 --- the doctor's farm, the night before
  sh(36, NIGHT, [[36, "john", "whoosh", 0.1]], (w, d) => { const j = w(36, "doctor") - 6; return <Stage dur={d} keys={[C(0, 1.0), cu(j + 10, RIK, 1330, 1.4, { flip: true, dx: -110, dy: 100, f: 7 }), C(w(36, "patrol") - 4, 1.0, 960, 540, 8)]} bg={<><BG n={FARM} /><Tint o={0.52} /><Glow x={1150} y={500} r={230} /></>}>
    <Hide from={j + 12} to={w(36, "patrol") - 3}><P c={MON} x={360} act="HD" e="n" hold={{ f: gun }} /><Qu x={850} h={500} /></Hide><On at={j}><P c={RIK} x={1330} at={j} flip enter="right" act="HD" e={[[0, "n"], [w(36, "patrol"), "angry"]]} /></On></Stage>; }),
  sh(37, NIGHT, [], (w, d) => { const g = w(37, "get"); return <Stage dur={d} keys={[C(0, 1.06, 900, 560, 1)]} bg={<><BG n={FARM} /><Tint o={0.52} /><Glow x={1150} y={500} r={230} /></>}>
    <P c={MON} x={420} act={[[0, "HD"], [g + 6, "OO"]]} e={[[0, "n"], [g + 6, "worried"]]} /><P c={RIK} x={1200} flip talk act={[[0, "HF"], [g, "HP"]]} e="angry" fx={[[0, []], [g, ["vein"]]]} /></Stage>; }),
  sh(38, NIGHT, [[38, "asked", "pop", 0.1]], (w, d) => { const o = w(38, "found"), a = w(38, "asked") - 4; return <Stage dur={d} keys={[C(0, 1.06, 900, 560, 1), cu(a, RIK, 1200, 1.36, { flip: true, dx: -80, dy: 110 })]} bg={<><BG n={FARM} /><Tint o={0.52} /><Glow x={1150} y={500} r={230} /></>}>
    <Hide from={a + 4}><P c={MON} x={420} act="HD" e={[[0, "n"], [o, "happy"]]} /></Hide><P c={RIK} x={1200} flip act={[[0, "DD"], [a, "HE"]]} e={[[0, "n"], [a, "happy"]]} talk={[a + 4, d]} hold={{ f: <On at={a}>{kit}</On> }} /></Stage>; }),
  // 39 --- a doctor right there
  sh(39, WIND, [[39, "down", "thud", 0.14], [39, "doctor", "ding", 0.08]], (w, d) => { const g = w(39, "went"), r = w(39, "doctor") - 6; return <Stage dur={d} keys={[C(0, 1.2, 760, 580, 1), C(g + 2, 1.0, 960, 540, 6)]} shake={[[g + 6, 5, 8]]} bg={<><BG n={TREN} /><Tint c="#1a0a10" o={0.3} /></>}>
    <Swap t={g + 4} a={<P c={MON} p={2} x={760} e="worried" />} b={<g><Shadow x={560} y={G - 14} r={420} /><HC c={MON} p={2} x={900} y={G - 110} k={K} lean={-84} at={g + 4} e="worried" /></g>} />
    <On at={r}><P c={RIK} x={1330} at={r} flip act={[[r, "HD"], [r + 16, "WD"]]} e="n" hold={{ f: kit }} /></On></Stage>; }),
  // 40-41 --- clamped; he lived
  sh(40, WIND, [[40, "clamped", "click", 0.12]], (w, d) => <Stage dur={d} keys={[C(0, 1.0), C(w(40, "clamped"), 1.0, 960, 540, 4)]} shake={[[w(40, "clamped"), 3, 5]]} bg={<><BG n={TREN} z={1.35} oy={700} /><Tint c="#1a0a10" o={0.3} /></>}><Whole f="hate/hc/Doctor_John_Riker/2/body.webp" w={936} h={1016} x={1006} y={1098} k={0.98} /></Stage>),
  sh(41, WIND, [], (w, d) => <Stage dur={d} keys={[cu(0, MON, 900, 1.3, { p: 2, f: 1, dy: 120 })]} bg={<BG n={TREN} />}><P c={MON} p={2} x={900} e={[[0, "n"], [w(41, "lived"), "smug"]]} /></Stage>),
  // 42-43 --- the count stays
  sh(42, ROOM, [[43, "not", "sub_thump", 0.24]], (w, d) => { const n = w(43, "not"); return <Stage dur={d} keys={[C(0, 1.0), C(n - 2, 1.03, 960, 540, 6)]} shake={[[n + 4, 6, 9]]} bg={<><BG n={QTR} /><Tint c="#1a0f08" o={0.42} /></>}>
    <Qu x={360} h={580} until={w(43)} /><Qu x={360} h={580} pose="d" at={w(43)} /><Score2 x={1210} y={440} w={1080} n={[[0, 4]]} /><Slide at={n} f={5} from={[1210, 860]} to={[1210, 860]} s0={2.1} s1={1}><rect x={-312} y={-112} width={624} height={224} rx={18} transform="rotate(-10)" fill="#fbf0d6" stroke="#0c0b0c" strokeWidth={9} /><Pr n="notmiss" x={0} y={0} w={640} /></Slide></Stage>; }),
  // 44 --- a fifth president
  sh(44, BIRDS, [[44, "fifth", "ding", 0.1], [44, "stay", "swish", 0.08]], (w, d) => { const g = w(44, "we") - 3, f5 = w(44, "fifth"); return <Steps s={[
      [0, <Stage key="a" dur={d} keys={[C(0, 1.06, 900, 560, 1)]} bg={<BG n={FARM} />}><Qu x={420} h={560} /><HC c={RIK} x={1640} y={982} k={K} flip walk={-1} e="n" act="HD" hold={{ f: kit }} /></Stage>],
      [g, <Stage key="b" dur={d} keys={[C(g, 1.0, 960, 540, 1), C(f5, 1.04, 960, 540, 8)]} bg={<BG n={WH} />}><Qu x={380} h={560} /><P c={RIK} x={840} act={[[0, "DD"], [f5, "HG"]]} e={[[0, "n"], [f5, "happy"]]} /><P c={MONP} x={1390} flip at={g} act="HT" e={[[0, "n"], [f5, "smug"]]} /></Stage>]]} />; }),
  // ================================================================================ JACKSON (no jokes, no counter)
  sh(45, WIND, [[45, "", "whoosh", 0.12]], (w, d) => <Named d={d} c={BOY} name="Andrew|Jackson" n={FIELD} e="n" act="DD" />),
  sh(46, WIND, [[46, "", "pop", 0.08], [47, "messages", "paper", 0.12, -8]], (w, d) => { const y = w(47), c = w(47, "carrying") - 6; return <Stage dur={d} keys={[C(0, 1.0), cu(y, BOY, 700, 1.4, { dx: 70, dy: 100 }), C(c - 8, 1.0, 960, 540, 10)]} bg={<BG n={FIELD} />}>
    <DateTag x={1360} y={280} w={800} t="APRIL 1781" at={3} until={y} /><P c={BOY} x={700} until={c} act="HD" e="n" hold={{ f: <On at={y}>{letter}</On> }} /><HC c={BOY} x={700} y={G} k={K} at={c} walk={1} e="n" act="DE" hold={{ f: letter }} /><Hide from={y + 1} to={c - 4}><Qu x={300} h={520} /></Hide></Stage>; }),
  sh(48, WIND, [[48, "capture", "clang", 0.1]], (w, d) => { const r = w(48, "brother"); return <Stage dur={d} keys={[C(0, 1.0), C(r, 1.12, 960, 580, 16)]} bg={<><BG n={CAMP} /><Tint c="#1c1a2c" o={0.26} /></>}><Red x={330} y={930} h={560} /><Red x={1600} y={930} h={560} flip /><P c={BOY} x={770} act="NN" e={[[0, "worried"], [r, "sad"]]} /><P c={ROB} x={1180} flip act="NN" e="sad" /></Stage>; }),
  // 49 --- the boots
  sh(49, WIND, [[49, "boots", "thud", 0.1, -6]], (w, d) => { const o = w(49, "orders"), b = w(49, "boots") - 6; return <Stage dur={d} keys={[C(0, 1.05, 940, 560, 1), C(o - 2, 1.0, 960, 540, 10)]} bg={<><BG n={CAMP} /><Tint c="#1c1a2c" o={0.26} /></>}><P c={OFF} p={2} x={520} e={[[0, "n"], [o, "angry"]]} talk={[o, d]} /><Shadow x={1010} y={G + 4} r={130} /><PrB n="boots" x={1010} y={G + 12} w={230} /><P c={BOY} x={1470} flip act="DD" e={[[0, "n"], [b + 8, "angry"]]} /></Stage>; }),
  sh(50, WIND, [], (w, d) => <Stage dur={d} keys={[C(0, 1.0), cu(w(50, "refuses") - 2, BOY, 1470, 1.5, { flip: true, dx: -90, dy: 90 })]} bg={<><BG n={CAMP} /><Tint c="#1c1a2c" o={0.26} /></>}><Hide from={w(50, "refuses") + 2}><P c={OFF} p={2} x={520} e="angry" /><PrB n="boots" x={1010} y={G + 12} w={230} /></Hide><P c={BOY} x={1470} flip act={[[0, "DD"], [w(50, "refuses") - 2, "XX"]]} e="angry" blink={false} /></Stage>),
  // 51-52 --- the sword
  sh(51, WIND, [[51, "swings", "slash", 0.24], [52, "", "sub_thump", 0.16]], (w, d) => { const s = w(51, "swings"), c = w(52) - 2, h = w(52, "slashes"); return <Steps s={[
      [0, <Stage key="a" dur={d} keys={[C(0, 1.0), C(s - 4, 1.12, 960, 520, 5)]} shake={[[s + 3, 10, 14]]} bg={<><BG n={CAMP} /><Tint c="#2a0c14" o={0.4} /></>}><P c={OFF} x={700} act={[[0, "HU"], [s + 2, "HE"]]} e="angry" hold={{ f: <><On until={s + 1}><Pr n="sabre" x={80} y={-159} w={230} rot={180} /></On><On at={s + 1}><Pr n="sabre" x={166} y={63} w={230} rot={-96} /></On></> }} blink={false} /><P c={BOY} x={1330} flip act={[[0, "XX"], [s - 3, "OO"]]} e={[[0, "angry"], [s - 3, "worried"]]} blink={false} /><Sweep2 x={1080} y={560} at={s} s={1.15} /><White at={s + 4} /></Stage>],
      [c, <Stage key="b" dur={d} keys={[C(c, 1.05, 960, 540, 1), cu(h - 4, AJ81, 860, 1.5, { p: 2, dy: 60, f: 16 })]} bg={<><BG n={CAMP} /><Tint c="#1a0810" o={0.58} /></>}><P c={AJ81} p={2} x={860} e="worried" blink={false} /></Stage>]]} />; }),
  // 53 --- the scar
  sh(53, WIND, [], (w, d) => { const r = w(53, "rest") - 2; return <Steps s={[[0, <Stage key="a" dur={d} keys={[cu(0, AJ81, 690, 1.55, { f: 1, dy: 30 })]} drift={0.03} bg={<><BG n={CAMP} /><Tint c="#1a0810" o={0.5} /></>}><P c={AJ81} x={690} act="DD" e="n" /></Stage>],
      [r, <Stage key="b" dur={d} keys={[cu(r, AJ15, 960, 1.55, { f: 1, dy: 30 })]} drift={0.03} bg={<><BG n={FIELD} /><Tint c="#2a1440" o={0.3} /></>}><P c={AJ15} x={960} at={r} act="DD" e="n" /><FadeOut at={d - 14} /></Stage>]]} />; }),
];
export const PB1_FRAMES = epDuration(D);
export const Pb1: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={shots} noAudio={noAudio} />;
