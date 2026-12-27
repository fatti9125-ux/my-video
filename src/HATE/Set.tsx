import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Board, makeAlign, type EpData, type Shot, Svg } from "../Thanksgiving3/Episode";
import { CamK, type CK } from "../WHD/WKit";
import { Backs } from "../VPD/Sample40Bg";
import { crown, eyes, HC, type Exp, type HCProps } from "./HC";
import { Q } from "./Quill";
import { BG, FG, HandDefs, Hand, INK, Meter, NameC, On, Pr, Shadow, Tint, TypePlate } from "./HKit";

/** Shared staging for parts 2-4 of "Vice Presidents Who Secretly Hated Their President" (same values as Hate1). */
export const C = (at: number, z: number, x = 960, y = 540, f = 9, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
export const K = 0.68, HQ = 520, G = 1032;
export type Amb = [string, number][];
export const ROOM: Amb = [["room", 0.06]], NIGHT: Amb = [["night", 0.07]], BIRDS: Amb = [["birds", 0.07]], CROWD: Amb = [["crowd", 0.07]], FIRE: Amb = [["fire", 0.06]], WIND: Amb = [["wind", 0.08]];
export const T8 = { fontFamily: "Montserrat", fontWeight: 800, textAnchor: "middle" as const };

type W = (i: number, word?: string, nth?: number) => number;
/** shots written against words: w(line, "word") = frame inside the shot; sfx = [line, "word" | "", name, volume, frame offset] */
export const mk = (D: EpData) => {
  const { ln, wd } = makeAlign(D), at = (i: number, s?: string, n = 0) => (s ? wd(i, s, n) : ln(i));
  const sh = (a: number | [number, string, number?], amb: Amb | undefined, sfx: [number, string, string, number, number?][], el: (w: W, d: number) => React.ReactNode): Shot => {
    const a0 = a === 0 ? 0 : typeof a === "number" ? ln(a) : wd(a[0], a[1], a[2] ?? 0);
    return { a: a0, amb, sfx: sfx.map(([i, s, n, v, o = 0]) => [Math.max(0, Math.round((at(i, s) - a0) * 30) + o), n, v]), el: (t, d) => el((i, s, n) => t(at(i, s, n)), d) };
  };
  return { ln, wd, sh };
};

export const near = (c: string, p: number | string, x: number, y: number, k: number, flip = false, dy = 60): [number, number, number] => { const e = eyes(c, p, x, y, k, flip); return [e[0], e[1] + dy, crown(c, p, y, k)]; };
/** camera on a point from near(): never lower than what keeps the hair inside the frame */
export const cn = (at: number, z: number, e: [number, number, number], dx = 0, dy = 0, f = 9): CK => C(at, z, e[0] + dx, Math.min(e[1] + dy, e[2] + 490 / (z * 1.04)), f);
/** close-up on a face */
export const cu = (at: number, c: string, x: number, z = 1.65, o: { dx?: number; dy?: number; f?: number; flip?: boolean; k?: number; y?: number; p?: number | string } = {}): CK => { const e = near(c, o.p ?? 0, x, o.y ?? G, o.k ?? K, o.flip); return cn(at, z, e, o.dx, o.dy, o.f ?? 8); };

export const Stage: React.FC<{ dur: number; bg: React.ReactNode; keys?: CK[]; shake?: [number, number, number][]; drift?: number; over?: React.ReactNode; children?: React.ReactNode }> = ({ dur, bg, keys = [C(0, 1)], shake, drift, over, children }) => (
  <AbsoluteFill><CamK dur={dur} keys={keys} shake={shake} drift={drift}><Svg bg={bg}><HandDefs />{children}</Svg></CamK>{over}</AbsoluteFill>);
/** actor with a contact shadow */
export const P: React.FC<Omit<HCProps, "y"> & { y?: number; sh?: number }> = ({ sh, y = G, ...p }) => <>{sh !== 0 && !p.enter && !p.walk && <On at={p.at} until={p.until}><Shadow x={p.x} y={y} r={sh ?? 250 * (p.k ?? K)} /></On>}<HC k={K} {...p} y={y} /></>;
const QP = { s: "speaking_facing_right", n: "nervous_side_glance", d: "deadpan_wings_folded", p: "pardon_plea", b: "scoreboard_facing_left" } as const;
/** Quill on the floor: s talks, n side glance, d deadpan, p plea, b slate (top / big) */
export const Qu: React.FC<{ x: number; y?: number; h?: number; flip?: boolean; pose?: keyof typeof QP; at?: number; until?: number; talk?: boolean; hop?: boolean; top?: string; big?: string; sh?: boolean }> = ({ x, y = G, h = HQ, flip, pose = "s", at = 0, until, talk, hop = true, top, big, sh = true }) => (
  <On at={at} until={until}>{sh && <Shadow x={x} y={y - 4} r={h * 0.27} />}<Q pose={QP[pose]} x={x} y={y} h={h} flip={flip} talk={talk} popAt={at > 0 && hop ? at : undefined}>{pose === "b" && <Board pose="scoreboard_facing_left" top={top ?? ""} big={big ?? ""} />}</Q></On>);
/** off screen while the camera is close on something else (no stray hands at the frame edge) */
export const Hide: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = 1e9, children }) => { const f = useCurrentFrame(); return f >= from && f < to ? null : <>{children}</>; };

// ---- press room lectern (plate 14)
const LECT = "868,604 884,592 930,587 1264,587 1330,592 1346,604 1346,636 1324,648 1324,1080 890,1080 890,648 868,636";
const Mics: React.FC = () => <g stroke={INK} strokeWidth={6}>{[-90, 0, 90].map((d) => <g key={d}><path d={`M ${1105 + d * 0.5} 594 L ${1105 + d} 545`} strokeWidth={13} /><rect x={1105 + d - 17} y={500} width={34} height={54} rx={16} fill="#a9aeb7" /><path d={`M ${1105 + d - 15} 516 h 30 M ${1105 + d - 15} 529 h 30`} strokeWidth={4} /></g>)}</g>;
export const Press: React.FC<{ children: React.ReactNode; cheer?: [number, number]; crowd?: boolean }> = ({ children, cheer, crowd = true }) => <><clipPath id="lect"><rect x={0} y={-400} width={1920} height={1000} /></clipPath><g clipPath="url(#lect)">{children}</g><FG n="14b" pts={LECT} /><Mics />{crowd && <Backs y={905} n={8} r={92} seed={3} cheer={cheer} />}</>;
export const IX = 1105, IY = 772, IK = 0.6;

/** what stands in front of the actors on each plate */
export const PTS = {
  brief: "400,1080 400,975 545,836 1900,836 1900,1080",
  lunch: "240,1080 240,850 330,790 480,752 700,730 960,722 1230,732 1400,760 1540,800 1640,870 1680,960 1680,1080",
  hotel: "739,1080 737,1040 735,985 706,966 699,945 696,918 700,900 718,883 760,868 800,858 880,846 1082,846 1149,847 1166,824 1172,806 1181,795 1191,793 1195,780 1204,771 1218,766 1240,762 1262,759 1295,758 1325,760 1352,764 1378,770 1391,777 1399,788 1401,805 1399,820 1392,829 1381,831 1385,846 1420,853 1500,868 1528,905 1518,960 1500,984 1590,1000 1590,1080",
  tape: "310,1080 285,875 330,846 880,797 1370,775 1390,758 1545,756 1738,785 1745,822 1920,812 1920,1080",
  slc: "868,560 1040,560 1038,590 1030,727 893,727 885,590",
  podL: "285,590 300,545 375,508 650,502 655,545 625,590 625,880 645,890 640,942 300,952 305,900 330,890 322,600",
  podR: "1243,520 1545,506 1612,560 1606,606 1585,602 1580,890 1604,900 1600,952 1255,962 1250,905 1275,900 1275,580 1245,570",
  bench: "0,1080 0,858 890,858 896,1040 1080,1040 1075,858 1920,858 1920,1080",
  rost: "766,516 1150,516 1150,540 1142,642 1142,1080 772,1080 772,642 766,540",
};

/** name card: the named person lit in close-up on the half opposite his name */
export const Named: React.FC<{ d: number; c: string; name: string; side?: "L" | "R"; n: string; until?: number; e?: HCProps["e"]; act?: HCProps["act"]; p?: number; x?: number; hold?: HCProps["hold"]; back?: React.ReactNode; /** keep the feet in the picture */ low?: boolean }> = ({ low, d, c, name, side = "L", n, until, e = [[0, "n"], [12, "smug"]], act = "DD", p = 0, x, hold, back }) =>
  <Stage dur={d} keys={[low ? C(0, 1.18, side === "L" ? 1150 : 770, 1080 - 540 / (1.18 * 1.035), 1) : C(0, 1.25, side === "L" ? 1150 : 770, 495, 1)]} bg={<BG n={n} />} over={<NameC name={name} side={side} until={until} />}>{back}<Tint o={0.64} /><P c={c} p={p} x={x ?? (side === "L" ? 1370 : 550)} e={e} act={act} hold={hold} /></Stage>;

/** the verdict: needle climbs, brass plate flips to the kind of hate */
export const Score: React.FC<{ d: number; v: number; at: number; plate: [string, number][]; l: string; r: string; le?: [Exp, Exp]; re?: [Exp, Exp]; n?: string; ice?: number; snap?: number; vein?: boolean; la?: [string, string]; ra?: [string, string] }> = ({ d, v, at, plate, l, r, le = ["n", "angry"], re = ["smug", "angry"], n = "17", ice, snap, vein, la = ["DD", "HP"], ra = ["HD", "HX"] }) => {
  const a = Math.max(2, at), e = plate[0][1], f = useCurrentFrame(), fr = ice === undefined ? 0 : interpolate(f, [ice, ice + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <Stage dur={d} keys={[C(0, 1.0), C(a, 2.05, 960, 640, 9), C(snap ? snap + 7 : e - 6, 1.0, 960, 540, 7)]} shake={[[a + 14, 8, 8], ...(snap ? [[snap, 12, 16] as [number, number, number]] : [])]} bg={<><BG n={n} /><Tint o={0.55} />{fr > 0 && <rect width={1920} height={1080} fill="#9fd6f5" opacity={0.28 * fr} />}</>}>
    <Hide from={a + 1} to={snap ? snap + 11 : e - 2}><P c={l} x={330} k={0.64} e={[[0, le[0]], [a + 12, le[1]]]} act={[[0, la[0]], [e, la[1]]]} fx={vein ? [[0, []], [e, ["vein"]]] : undefined} /><P c={r} x={1590} k={0.64} flip e={[[0, re[0]], [a + 16, re[1]]]} act={[[0, ra[0]], [e + 6, ra[1]]]} fx={vein ? [[0, []], [e, ["vein"]]] : undefined} /></Hide>
    <Meter x={960} y={1046} w={760} keys={[[0, 0], [a, v]]} snap={snap} over={fr > 0 && <g opacity={fr}><path d="M 330 560 A 560 560 0 0 1 1130 560 L 1080 700 L 1030 590 L 960 720 L 900 585 L 830 690 L 760 580 L 690 730 L 620 590 L 540 690 L 480 600 L 400 690 Z" fill="#dff4ff" stroke={INK} strokeWidth={14} strokeLinejoin="round" opacity={0.92} /></g>} />
    {plate.map(([t, k], i) => <On key={t} until={plate[i + 1]?.[1]}><TypePlate x={960} y={132} text={t} at={k} w={Math.max(640, t.length * 62 + 150)} fs={t.length > 18 ? 66 : t.length > 10 ? 78 : 88} /></On>)}</Stage>;
};

/** panelled door in the corridor; a brass sign on it, open = what is seen inside */
export const Door: React.FC<{ x: number; sign?: string; open?: React.ReactNode; shutAt?: number; hinge?: 1 | -1 }> = ({ x, sign, open, shutAt = 1e9, hinge = 1 }) => { const f = useCurrentFrame(), o = !!open && f < shutAt, id = `dr${x}`; return <Hand><g transform={`translate(${x} 0)`} stroke={INK} strokeWidth={9} strokeLinejoin="round"><path d="M -250 150 H 250 V 1030 H -250 Z" fill="#efe6d3" />
  {o ? <><path d="M -210 190 H 210 V 1030 H -210 Z" fill="#e8b866" /><clipPath id={id}><rect x={-205} y={195} width={410} height={832} /></clipPath><g clipPath={`url(#${id})`} strokeWidth={0}>{open}</g><path d={`M ${210 * hinge} 190 L ${312 * hinge} 140 V 1070 L ${210 * hinge} 1030 Z`} fill="#7a3d1c" /></>
    : <><path d="M -210 190 H 210 V 1030 H -210 Z" fill="#8a4a24" /><path d="M -162 330 H -20 V 580 H -162 Z M 20 330 H 162 V 580 H 20 Z M -162 650 H -20 V 970 H -162 Z M 20 650 H 162 V 970 H 20 Z" fill="#743b1a" strokeWidth={7} /><circle cx={-168 * hinge} cy={616} r={22} fill="#f2b821" /></>}
  {sign && <g><rect x={-228} y={70} width={456} height={96} rx={12} fill="#c18a22" /><rect x={-214} y={84} width={428} height={68} rx={6} fill="#fbe0bb" strokeWidth={5} /><text {...T8} y={134} fontSize={Math.min(46, 610 / sign.length)} fill={INK} stroke="none">{sign}</text></g>}</g></Hand>; };

/** committee chair */
/** wooden chair standing on its four legs: y = 0 is the floor line */
export const Chair: React.FC<{ c?: string }> = ({ c = "#8b2730" }) => <g stroke={INK} strokeWidth={9} strokeLinejoin="round"><path d="M -104 -60 V -14 H -72 V -60 Z M 72 -60 V -14 H 104 V -60 Z" fill="#4f2912" /><path d="M -120 -190 V -500 Q 0 -570 120 -500 V -190 Z" fill="#6d3a1c" /><path d="M -86 -200 V -470 Q 0 -520 86 -470 V -200 Z" fill={c} /><path d="M -150 -200 H 150 V -146 H -150 Z" fill="#b5303a" /><path d="M -156 -148 H 156 V -104 H -156 Z" fill="#6d3a1c" /><path d="M -150 -108 H -112 V 0 H -146 Z M 112 -108 H 150 L 146 0 H 112 Z" fill="#6d3a1c" /></g>;
/** the big card with a number, as in the bank vote */
export const VoteCard: React.FC<{ n: number | string; l: string; c: string }> = ({ n, l, c }) => <g {...T8}><rect x={-190} y={-150} width={380} height={300} rx={20} fill="#fbf6ea" stroke={INK} strokeWidth={11} /><rect x={-190} y={-150} width={380} height={84} rx={20} fill={c} stroke={INK} strokeWidth={11} /><text y={-90} fontSize={54} fill="#fff">{l}</text><text y={106} fontSize={176} fill={INK}>{n}</text></g>;
/** a sheet of paper with a title and lines; `red` = lines struck out one after the other from that frame */
export const Sheet: React.FC<{ head: string; w?: number; h?: number; red?: number; c?: string; fs?: number; children?: React.ReactNode }> = ({ head, w = 420, h = 540, red = 1e9, c = INK, fs, children }) => { const f = useCurrentFrame(); return <g><path d={`M ${-w / 2} ${-h / 2} H ${w / 2} V ${h / 2} H ${-w / 2} Z`} fill="#f6ecd2" stroke={INK} strokeWidth={10} strokeLinejoin="round" /><text {...T8} y={-h / 2 + 78} fontSize={fs ?? Math.min(58, (w - 60) / (head.length * 0.72))} fill={c}>{head}</text><path d={`M ${-w / 2 + 34} ${-h / 2 + 108} H ${w / 2 - 34}`} stroke={INK} strokeWidth={6} />
  {children ?? Array.from({ length: Math.floor((h - 180) / 52) }, (_, i) => { const y = -h / 2 + 156 + i * 52, l = w - 80 - ((i * 53) % 90); return <g key={i}><path d={`M ${-w / 2 + 40} ${y} q ${l / 4} -10 ${l / 2} 0 t ${l / 2} 0`} fill="none" stroke="#6f6656" strokeWidth={7} strokeLinecap="round" />{f >= red + i * 5 && <path d={`M ${-w / 2 + 30} ${y + 6} L ${-w / 2 + 50 + l} ${y - 8}`} stroke="#d11f1f" strokeWidth={13} strokeLinecap="round" />}</g>; })}</g>; };
/** the picture tears down the middle and the halves drift apart */
export const Rift: React.FC<{ at: number; gap?: number; children: React.ReactNode }> = ({ at, gap = 46, children }) => { const f = useCurrentFrame(), g = f < at ? 0 : gap * Math.min(1, (f - at) / 4), L = "0,-200 990,-200 930,140 1000,330 920,560 985,760 930,960 970,1300 0,1300", Rr = "1920,-200 990,-200 930,140 1000,330 920,560 985,760 930,960 970,1300 1920,1300";
  if (f < at) return <>{children}</>;
  return <g><rect x={-60} y={-200} width={2040} height={1500} fill="#120b0a" />{[[L, -1], [Rr, 1]].map(([pts, s]) => <g key={s} transform={`translate(${(s as number) * g} 0) rotate(${(s as number) * g * 0.02} 960 1080)`}><clipPath id={`rf${s}`}><polygon points={pts as string} /></clipPath><g clipPath={`url(#rf${s})`}>{children}</g><polyline points="990,-200 930,140 1000,330 920,560 985,760 930,960 970,1300" fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" /></g>)}</g>; };
/** phone that shakes while it rings */
export const Ring: React.FC<{ x: number; y: number; s?: number; at?: number; until?: number; every?: number; children: React.ReactNode }> = ({ x, y, s = 1, at = 0, until = 1e9, every = 34, children }) => { const f = useCurrentFrame(), on = f >= at && f < until && (f - at) % every < every * 0.55; return <g transform={`translate(${x} ${y}) scale(${s}) rotate(${on ? Math.sin(f * 2.4) * 5 : 0})`}>{children}{on && <g fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round">{[-1, 1].map((d) => <path key={d} d={`M ${d * 190} -110 q ${d * 34} 40 0 84 M ${d * 232} -130 q ${d * 48} 60 0 124`} />)}</g>}</g>; };
/** tick marks scratched one after the other */
export const Marks: React.FC<{ x: number; y: number; n: number; at: number; every: number; c?: string; s?: number }> = ({ x, y, n, at, every, c = "#f4f1ea", s = 1 }) => { const f = useCurrentFrame(); return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c} strokeWidth={15} strokeLinecap="round">{Array.from({ length: n }, (_, i) => f >= at + i * every && <path key={i} d={i % 5 === 4 ? `M ${Math.floor(i / 5) * 260 - 24} 92 L ${Math.floor(i / 5) * 260 + 172} 8` : `M ${Math.floor(i / 5) * 260 + (i % 5) * 48} 0 l ${i % 2 ? 6 : -4} 100`} />)}</g>; };
/** red X drawn in two strokes */
export const Ex: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 1 }) => { const f = useCurrentFrame(); if (f < at) return null; return <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" fill="none"><path d="M -110 -110 L 110 110" stroke={INK} strokeWidth={56} /><path d="M -110 -110 L 110 110" stroke="#d11f1f" strokeWidth={36} />{f >= at + 3 && <><path d="M 110 -110 L -110 110" stroke={INK} strokeWidth={56} /><path d="M 110 -110 L -110 110" stroke="#d11f1f" strokeWidth={36} /></>}</g>; };
/** money in stacks, dropping */
export const Cash: React.FC<{ x: number; y: number; at: number; n?: number; s?: number }> = ({ x, y, at, n = 5, s = 1 }) => { const f = useCurrentFrame(); return <g transform={`translate(${x} ${y}) scale(${s})`}>{Array.from({ length: n }, (_, i) => { const t = f - at - i * 3; if (t < 0) return null; const dy = -700 * (1 - Math.min(1, t / 6)) ** 2; return <g key={i} transform={`translate(${((i * 37) % 24) - 12} ${-i * 46 + dy})`} stroke={INK} strokeWidth={8} strokeLinejoin="round"><path d="M -130 0 L 100 0 L 140 -34 L -86 -34 Z" fill="#a8d49a" /><path d="M -130 0 V 40 H 100 V 0 Z" fill="#6fae62" /><path d="M 100 0 L 140 -34 V 6 L 100 40 Z" fill="#5a9450" /><path d="M -40 0 V 40 M 14 0 V 40" stroke="#f4ead0" strokeWidth={20} /></g>; })}</g>; };
/** helicopter hovering, rotor turning */
export const Hover: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => { const f = useCurrentFrame(); return <g transform={`translate(${x + Math.sin(f / 17) * 8} ${y + Math.sin(f / 11) * 12}) rotate(${Math.sin(f / 19) * 1.6})`}>{children}</g>; };

// ---- shared by parts 3 and 4
/** television on a stand, with the picture inside */
export const TvSet: React.FC<{ x: number; y: number; s?: number; children: React.ReactNode }> = ({ x, y, s = 1, children }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -220 210 L -250 392 M 220 210 L 250 392" stroke={INK} strokeWidth={16} /><Pr n="TV" x={0} y={0} w={560} /><clipPath id="tvset"><path d="M -164 -148 Q -10 -168 106 -150 Q 122 -20 108 100 Q -20 118 -160 104 Q -176 -20 -164 -148 Z" /></clipPath><g clipPath="url(#tvset)"><rect x={-200} y={-200} width={400} height={400} fill="#8ea08e" />{children}<rect x={-200} y={-200} width={400} height={400} fill="#5d7266" opacity={0.18} /></g></g>;
/** gold picture frame on the wall */
export const Framed: React.FC<{ x: number; y: number; w?: number; h?: number; id: string; bg?: string; children: React.ReactNode }> = ({ x, y, w = 420, h = 520, id, bg = "#7d9a86", children }) => <g transform={`translate(${x} ${y})`}><Hand><rect x={-w / 2 - 34} y={-h / 2 - 34} width={w + 68} height={h + 68} rx={10} fill="#f0ae2b" stroke={INK} strokeWidth={12} /></Hand><clipPath id={id}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={bg} /><g clipPath={`url(#${id})`}>{children}</g><rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={INK} strokeWidth={10} /></g>;
/** petals or confetti drifting down */
export const Petals: React.FC<{ at?: number; c?: string[]; n?: number }> = ({ at = 0, c = ["#fff", "#ffd3dc", "#fff4d6"], n = 34 }) => { const f = useCurrentFrame() - at; if (f < 0) return null; return <g stroke={INK} strokeWidth={3}>{Array.from({ length: n }, (_, i) => { const y = ((i * 211) % 1300) - 1200 + f * (6 + (i % 4)); return y > 1100 || y < -60 ? null : <ellipse key={i} transform={`translate(${((i * 337) % 1900) + Math.sin(f / 14 + i) * 34} ${y}) rotate(${i * 50 + f * 4})`} rx={13} ry={8} fill={c[i % c.length]} />; })}</g>; };
/** red and blue police light sweeping a dark street */
export const SirenLight: React.FC = () => { const f = useCurrentFrame(), a = Math.max(0, Math.sin(f / 5)), b = Math.max(0, -Math.sin(f / 5)); return <><rect x={-100} y={-100} width={2120} height={1280} fill="#c81420" opacity={0.3 * a} /><rect x={-100} y={-100} width={2120} height={1280} fill="#1c46d0" opacity={0.3 * b} /></>; };
/** a desk telephone placed by its foot */
export const PhoneP: React.FC<{ w?: number }> = ({ w = 300 }) => <Pr n="Rotary_Phone" x={0} y={0} w={w} />;
export const Folder: React.FC<{ w?: number }> = ({ w = 210 }) => <Pr n="Briefing_Folders" x={0} y={-10} w={w} />;
