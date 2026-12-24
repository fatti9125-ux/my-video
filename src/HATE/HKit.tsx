import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import PR from "./props.json";
import { SImg } from "../Thanksgiving3/Kit";
import { MONTSERRAT } from "../fonts";
import GEO from "../USD/geo.json";

/** Set pieces of "Vice Presidents Who Secretly Hated Their President": plates, the working Hate-O-Meter, trapdoor,
 * jail bars, vote columns, rope, coins, ballots, bank, night sky, split panels, name cards. All drawn as SVG. */
export const INK = "#0c0b0c";
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);
const T = { fontFamily: MONTSERRAT, fontWeight: 800, textAnchor: "middle" as const };
export const pop = (t: number, over = 1.1) => interpolate(t, [0, 4, 7], [0.2, over, 1], CL);

/** plates with a clear floor (open_floor.py): actors stand on boards and carpet, never on desks, tables or plinths */
const OPEN = new Set(["01", "02", "04", "07", "08", "10", "11", "17", "18", "20", "24", "27"]);
const plate = (n: string) => staticFile(`hate/bg/${n}${OPEN.has(n) ? "f" : ""}.jpg`);
export const BG: React.FC<{ n: string; flip?: boolean; z?: number; ox?: number; oy?: number }> = ({ n, flip, z = 1, ox = 960, oy = 540 }) => (
  <g transform={`${flip ? "translate(1920 0) scale(-1 1) " : ""}translate(${ox} ${oy}) scale(${z}) translate(${-ox} ${-oy})`}><SImg href={plate(n)} x={0} y={0} width={1920} height={1080} /></g>
);
/** the part of a plate that stands in front of the actors (desk, lectern, seats) */
export const FG: React.FC<{ n: string; pts: string; z?: number; ox?: number; oy?: number }> = ({ n, pts, z = 1, ox = 960, oy = 540 }) => {
  const id = `fg-${n}-${pts.length}-${pts.slice(0, 7).replace(/\W/g, "_")}`;
  return <g transform={`translate(${ox} ${oy}) scale(${z}) translate(${-ox} ${-oy})`}><clipPath id={id}><polygon points={pts} /></clipPath><g clipPath={`url(#${id})`}><SImg href={plate(n)} x={0} y={0} width={1920} height={1080} /></g></g>;
};
export const Pr: React.FC<{ n: string; x: number; y: number; w: number; r?: number; rot?: number; at?: number; until?: number; anim?: "pop" | "drop" | "none"; flip?: boolean }> = ({ n, x, y, w, r = (PR as Record<string, number>)[n] ?? 1, rot = 0, at = 0, until, anim = "pop", flip }) => {
  const nr = (PR as Record<string, number>)[n], f = useCurrentFrame(), t = f - at, h = w * (nr ?? r);
  if (t < 0 || (until !== undefined && f >= until)) return null;
  const dy = anim === "drop" ? -700 * (1 - Math.min(1, t / 6)) ** 2 : 0;
  return <g transform={`translate(${x} ${y + dy}) rotate(${rot}) scale(${(anim === "pop" && at > 0 ? pop(t) : 1) * (flip ? -1 : 1)} ${anim === "pop" && at > 0 ? pop(t) : 1})`}><SImg href={staticFile(`hate/pr/${n}.${nr ? "webp" : "svg"}`)} x={-w / 2} y={-h / 2} width={w} height={h} /></g>;
};
export const R = { doc: 1100 / 895, coach: 825 / 1100, pouch: 1025 / 1062, letter: 861 / 1100, gavel: 612 / 1100, cal: 989 / 1100, tv: 991 / 1100 };
/** flat tint over the whole picture, optionally ramping */
export const Tint: React.FC<{ c?: string; o: number; at?: number; f?: number; from?: number }> = ({ c = "#070b1c", o, at = 0, f: n = 6, from = 0 }) => {
  const f = useCurrentFrame();
  return <rect x={-200} y={-200} width={2320} height={1480} fill={c} opacity={at > 0 ? interpolate(f, [at, at + n], [from, o], CL) : o} />;
};
/** soft pool of warm light (candle, lamp) on a tinted set */
export const Glow: React.FC<{ x: number; y: number; r: number; c?: string; o?: number }> = ({ x, y, r, c = "#ffc56b", o = 0.5 }) => {
  const f = useCurrentFrame(), id = `gl-${x}-${y}`;
  return <g opacity={o * (0.94 + Math.sin(f * 0.7) * 0.03 + Math.sin(f * 1.9) * 0.03)}><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={0.8} /><stop offset="0.45" stopColor={c} stopOpacity={0.28} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient><circle cx={x} cy={y} r={r} fill={`url(#${id})`} /></g>;
};
export const Mv: React.FC<{ at: number; f?: number; dx?: number; dy?: number; rot?: number; ox?: number; oy?: number; back?: boolean; ease?: "in" | "out" | "lin"; children: React.ReactNode }> = ({ at, f: n = 8, dx = 0, dy = 0, rot = 0, ox = 960, oy = 540, back, ease = "out", children }) => {
  const f = useCurrentFrame(), p0 = interpolate(f, [at, at + n], [0, 1], { ...CL, easing: ease === "in" ? Easing.in(Easing.quad) : ease === "lin" ? Easing.linear : out }), p = back ? 1 - p0 : p0;
  return <g transform={`translate(${dx * p} ${dy * p}) rotate(${rot * p} ${ox} ${oy})`}>{children}</g>;
};
/** code-drawn graphics take the wobble of the pen, so they sit with the hand-drawn art (HandDefs once per Svg) */
export const HandDefs: React.FC = () => <defs><filter id="hand" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves={1} seed={7} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={10} xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation={0.62} /></filter></defs>;
export const Hand: React.FC<{ children: React.ReactNode }> = ({ children }) => <g filter="url(#hand)">{children}</g>;
export const On: React.FC<{ at?: number; until?: number; children: React.ReactNode }> = ({ at = 0, until = 1e9, children }) => { const f = useCurrentFrame(); return f >= at && f < until ? <>{children}</> : null; };
export const Pop: React.FC<{ x: number; y: number; at?: number; until?: number; rot?: number; s?: number; children: React.ReactNode }> = ({ x, y, at = 0, until = 1e9, rot = 0, s = 1, children }) => {
  const f = useCurrentFrame(); if (f < at || f >= until) return null;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (at > 0 ? pop(f - at) : 1)})`}><Hand>{children}</Hand></g>;
};
export const Shadow: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 170 }) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.12} fill="#140a06" opacity={0.34} />;

// ------------------------------------------------------------------------------------------------ Hate-O-Meter
const ANG = [180, 156.7, 140.2, 123.6, 107.6, 90, 72.4, 56.4, 39.8, 23.3, 1];
const angOf = (v: number) => { const i = Math.max(0, Math.min(9, Math.floor(v))), q = Math.max(0, Math.min(10, v)) - i; return ANG[i] + (ANG[i + 1] - ANG[i]) * q; };
/** The pack's own meter with a working needle. `x,y` = middle of its feet, `w` = width. keys: [frame, value]. The needle
 * overshoots and settles on every key; `climb` = frames per move. */
export const Meter: React.FC<{ x: number; y: number; w: number; keys?: [number, number][]; climb?: number; at?: number; drop?: boolean; /** the needle breaks off and falls */ snap?: number; /** drawn on the glass, over the dial (ice, cracks) */ over?: React.ReactNode }> = ({ x, y, w, keys = [[0, 0]], climb = 14, at = 0, drop, snap = 1e9, over }) => {
  const f = useCurrentFrame(), s = w / 1456;
  if (f < at) return null;
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [k, to] = keys[i]; if (f < k) break; const t = f - k, p = interpolate(t, [0, climb], [0, 1], { ...CL, easing: Easing.in(Easing.quad) }); v = v + (to - v) * p + (t > climb ? Math.sin((t - climb) * 0.95) * 0.75 * Math.exp(-(t - climb) / 6) : 0); }
  v += Math.sin(f * 0.8) * 0.035 + (v > 6 ? Math.sin(f * 2.3) * 0.05 : 0);
  const a = angOf(Math.min(10.15, v)), t = f - at, dy = drop ? -1100 * (1 - Math.min(1, t / 6)) ** 2 : 0, sq = drop && t >= 6 && t < 12 ? 1 - 0.05 * (1 - (t - 6) / 6) : 1;
  return (
    <g transform={`translate(${x} ${y + dy}) scale(${s / sq} ${s * sq}) translate(-717 -1494)`}>
      <SImg href={staticFile("hate/pr/dial.webp")} x={0} y={0} width={1456} height={1499} />
      {f >= snap && <path transform={`translate(731 1027) rotate(${-a})`} d="M 60 -36 L 118 -31 L 104 -12 L 126 4 L 106 33 L 60 36 Z" fill="#ee1c14" stroke={INK} strokeWidth={21} strokeLinejoin="round" />}
      <g transform={f < snap ? `translate(731 1027) rotate(${-a})` : (() => { const q = f - snap, r = (a * Math.PI) / 180; return `translate(${731 + Math.cos(r) * 200 + q * 26} ${1027 - Math.sin(r) * 200 - q * 46 + q * q * 3.1}) rotate(${-a + q * 27}) translate(-200 0)`; })()}>
        <path d="M 60 -36 L 432 -6 Q 446 0 432 6 L 60 36 Z" fill="#ee1c14" stroke={INK} strokeWidth={21} strokeLinejoin="round" />
      </g>
      {over}
      <circle cx={731} cy={1027} r={83} fill="#f0b02c" stroke={INK} strokeWidth={24} /><circle cx={731} cy={1024} r={37} fill="#f0b02c" stroke={INK} strokeWidth={13} />
    </g>
  );
};
/** riveted brass plate that flips to show the kind of hate */
export const TypePlate: React.FC<{ x: number; y: number; text: string; at: number; w?: number; c?: string; fs?: number }> = ({ x, y, text, at, w = 620, c = "#a5151a", fs = 76 }) => {
  const f = useCurrentFrame(), t = f - at; if (t < 0) return null;
  const sy = interpolate(t, [0, 3, 5, 7], [0.05, 1.12, 0.96, 1], CL);
  return <g transform={`translate(${x} ${y}) scale(1 ${sy})`}><rect x={-w / 2} y={-66} width={w} height={132} rx={16} fill="#c18a22" stroke={INK} strokeWidth={11} /><rect x={-w / 2 + 20} y={-47} width={w - 40} height={94} rx={8} fill="#fbe0bb" stroke={INK} strokeWidth={6} />
    {[-1, 1].map((d) => <circle key={d} cx={d * (w / 2 - 10)} cy={0} r={0} />)}<text {...T} y={fs * 0.36} fontSize={fs} fill={c}>{text}</text></g>;
};

// ------------------------------------------------------------------------------------------------ set gags
/** floor trapdoor: dark hole that snaps open at `at`; draw the victim between <Trap> and <TrapLip>. */
export const Trap: React.FC<{ x: number; y: number; at: number; until?: number; r?: number }> = ({ x, y, at, until = 1e9, r = 190 }) => {
  const f = useCurrentFrame(), o = f >= until ? 0 : interpolate(f, [at, at + 2], [0, 1], CL); 
  return <g><ellipse cx={x} cy={y} rx={r + 14} ry={(r + 14) * 0.24} fill="none" stroke={INK} strokeWidth={5} opacity={0.75} /><path d={`M ${x} ${y - r * 0.27} V ${y + r * 0.27}`} stroke={INK} strokeWidth={4} opacity={o ? 0 : 0.6} />
    {o > 0 && <g><ellipse cx={x} cy={y} rx={r * o} ry={r * 0.24 * o} fill="#0a0708" stroke={INK} strokeWidth={8} /><path d={`M ${x - r * 0.96} ${y + 4} A ${r} ${r * 0.24} 0 0 1 ${x + r * 0.96} ${y + 4}`} fill="none" stroke="#5a4130" strokeWidth={10} /></g>}</g>;
};
/** the falling victim: clipped at the hole's front lip */
export const Fall: React.FC<{ x: number; y: number; at: number; r?: number; children: React.ReactNode }> = ({ x, y, at, r = 190, children }) => {
  const f = useCurrentFrame(), t = Math.max(0, f - at), hang = 5, d = t <= hang ? 0 : 4.6 * (t - hang) ** 2;
  if (d > 1300) return null;
  const id = `fall-${x}-${at}`;
  return <g><clipPath id={id}><path d={`M -400 -900 H 2400 V ${t < 2 ? 1500 : y} H ${x + r} A ${r} ${r * 0.24} 0 0 1 ${x - r} ${y} H -400 Z`} /></clipPath><g clipPath={t < 2 ? undefined : `url(#${id})`}><g transform={`translate(0 ${d})`}>{children}</g></g></g>;
};
/** jail bars slamming down at `at` */
export const Bars: React.FC<{ x: number; w: number; y0?: number; y1: number; at?: number; n?: number }> = ({ x, w, y0 = -40, y1, at = 0, n = 6 }) => {
  const f = useCurrentFrame(), t = f - at; if (t < 0) return null;
  const dy = at === 0 ? 0 : -(y1 - y0) * (1 - Math.min(1, t / 4)) ** 2 + (t > 4 && t < 10 ? Math.sin(t * 3) * 5 : 0);
  return <Hand><g transform={`translate(0 ${dy})`}>{Array.from({ length: n }, (_, i) => { const bx = x - w / 2 + (w * i) / (n - 1); return <g key={i}><rect x={bx - 13} y={y0} width={26} height={y1 - y0} fill="#6d737d" stroke={INK} strokeWidth={7} /><rect x={bx - 6} y={y0} width={6} height={y1 - y0 - 4} fill="#b4bac4" /></g>; })}
    {[y0 + 60, y1 - 90].map((yy) => <g key={yy}><rect x={x - w / 2 - 30} y={yy} width={w + 60} height={34} fill="#555b65" stroke={INK} strokeWidth={7} /><rect x={x - w / 2 - 24} y={yy + 6} width={w + 48} height={7} fill="#9298a3" /></g>)}</g></Hand>;
};
/** stone cell with a barred moonlit window */
export const Cell: React.FC = () => (
  <Hand><g><rect width={1920} height={1080} fill="#4b5161" />
    {Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => { const q = (r * 13 + c * 29) % 7; return <rect key={`${r}-${c}`} x={c * 240 - (r % 2) * 120 + 5} y={r * 100 + 5} width={230} height={90} rx={14} fill={["#565d70", "#50576a", "#5d6478", "#4d5365", "#596076", "#525a6c", "#5a6173"][q]} stroke="#262a35" strokeWidth={6} />; }))}
    <path d="M 0 880 H 1920 V 1080 H 0 Z" fill="#383b46" stroke={INK} strokeWidth={8} />{[180, 620, 1100, 1560].map((x) => <path key={x} d={`M ${x} 884 L ${x - 130} 1080 M ${x - 200} 960 H ${x + 230}`} stroke="#24262e" strokeWidth={6} />)}
    <rect x={1390} y={120} width={330} height={250} rx={12} fill="#14203f" stroke={INK} strokeWidth={14} /><circle cx={1600} cy={215} r={56} fill="#f7efc6" /><circle cx={1622} cy={200} r={50} fill="#14203f" />{[1455, 1520, 1590, 1655].map((x) => <rect key={x} x={x - 9} y={120} width={18} height={250} fill="#7a808c" stroke={INK} strokeWidth={5} />)}
    <path d="M 1400 370 L 900 1080 H 1500 L 1715 370 Z" fill="#c9d6ff" opacity={0.1} /><rect width={1920} height={1080} fill="#0b1026" opacity={0.25} /></g></Hand>
);
export const Tally: React.FC<{ x: number; y: number; at: number; every: number; n?: number }> = ({ x, y, at, every, n = 9 }) => {
  const f = useCurrentFrame(), k = Math.max(0, Math.min(n, Math.floor((f - at) / every) + 1));
  return <g stroke="#e9ecf5" strokeWidth={11} strokeLinecap="round">{Array.from({ length: k }, (_, i) => { const g = Math.floor(i / 5), j = i % 5; return j === 4 ? <path key={i} d={`M ${x + g * 220 - 22} ${y + 88} L ${x + g * 220 + 128} ${y + 12}`} /> : <path key={i} d={`M ${x + g * 220 + j * 34} ${y} l ${(i % 3) - 1} 100`} />; })}</g>;
};
/** vote column a character stands on: returns the y of its top through `colTop` so the actor can ride it */
export type Col = { x: number; keys: [number, number][]; c: string; w?: number };
const lerpK = (keys: [number, number][], f: number) => { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) if (f >= keys[i][0]) v = v + (keys[i][1] - v) * interpolate(f - keys[i][0], [0, 16], [0, 1], { ...CL, easing: out }); return v; };
export const Column: React.FC<Col & { base?: number; unit: number; label?: string; labelAt?: number; children?: React.ReactNode }> = ({ x, keys, c, w = 380, base = 1044, unit, label, labelAt = 0, children }) => {
  // the man stands on the FLOOR behind his vote box (never on top of it); the colour rises inside the box with the count
  const f = useCurrentFrame(), v = lerpK(keys, f), H = 262, y = base - H, fill = Math.min(1, (v * unit) / 440) * (H - 34), id = `vb${x}`;
  return <g><Shadow x={x} y={base - 2} r={w * 0.62} />{children}<Hand><rect x={x - w / 2} y={y} width={w} height={H} fill="#efe3c8" stroke={INK} strokeWidth={9} /><clipPath id={id}><rect x={x - w / 2 + 5} y={y} width={w - 10} height={H - 5} /></clipPath><g clipPath={`url(#${id})`}><rect x={x - w / 2} y={base - fill} width={w} height={fill} fill={c} /><rect x={x - w / 2 + 16} y={y} width={22} height={H} fill="#fff" opacity={0.22} /></g><rect x={x - w / 2 - 22} y={y - 8} width={w + 44} height={42} fill={c} stroke={INK} strokeWidth={9} /><text {...T} x={x} y={y + (label ? 156 : 178)} fontSize={122} fill="#fff" stroke={INK} strokeWidth={13} strokeLinejoin="round" paintOrder="stroke">{Math.round(v)}</text>
    {label && f >= labelAt && <text {...T} x={x} y={y + 222} fontSize={label.length > 10 ? 38 : 46} fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">{label}</text>}</Hand></g>;
};
/** vote count as a rosette on a painted lectern */
export const Rosette: React.FC<Col & { y: number; r?: number }> = ({ x, y, keys, c, r = 104 }) => { const f = useCurrentFrame(), v = lerpK(keys, f); return <Hand><path d={`M ${x - 62} ${y + 60} l -26 130 l 48 -26 l 34 34 l 8 -120 l 8 120 l 34 -34 l 48 26 l -26 -130 Z`} fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" /><circle cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={10} /><circle cx={x} cy={y} r={r - 20} fill="#fbf6ea" stroke={INK} strokeWidth={6} /><text {...T} x={x} y={y + 36} fontSize={100} fill={INK}>{Math.round(v)}</text></Hand>; };
/** a gold crown (ambition), for thought clouds */
export const Crown: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`} stroke={INK} strokeWidth={10} strokeLinejoin="round"><path d="M -120 80 L -140 -60 L -70 0 L 0 -110 L 70 0 L 140 -60 L 120 80 Z" fill="#f2b821" /><path d="M -122 56 H 122 V 96 H -122 Z" fill="#d99a16" />{[-140, 0, 140].map((x) => <circle key={x} cx={x} cy={x ? -72 : -124} r={17} fill="#c9232c" strokeWidth={7} />)}</g>;
/** rope wound round two people */
export const Rope: React.FC<{ x: number; y: number; w: number; at: number; n?: number; gap?: number }> = ({ x, y, w, at, n = 4, gap = 34 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }, (_, i) => { const t = f - at - i * 3; if (t < 0) return null; const p = Math.min(1, t / 4), yy = y + i * gap, d = `M ${x - w / 2} ${yy} Q ${x} ${yy + 34} ${x + w / 2} ${yy - 4}`; return <g key={i} fill="none" strokeLinecap="round" strokeDasharray={`${w * 1.1 * p} 4000`}><path d={d} stroke={INK} strokeWidth={30} /><path d={d} stroke="#c99a55" strokeWidth={18} /><path d={d} stroke="#8a6130" strokeWidth={18} strokeDasharray={p < 1 ? undefined : "3 15"} strokeLinecap="butt" /></g>; })}
    {f >= at + n * 3 + 3 && <g transform={`translate(${x} ${y + gap * 1.6 + 14})`} fill="#c99a55" stroke={INK} strokeWidth={7}><path d="M 0 0 C -60 -50 -100 -10 -60 16 C -40 30 -10 16 0 0 C 60 -50 100 -10 60 16 C 40 30 10 16 0 0 Z" /><path d="M -6 6 L -50 96 l 20 6 L 6 14 L 44 100 l 20 -8 L 12 4 Z" /><circle r={18} /></g>}</g>;
};
const CoinG: React.FC<{ r?: number }> = ({ r = 24 }) => <g><ellipse rx={r} ry={r} fill="#f2b821" stroke={INK} strokeWidth={6} /><ellipse rx={r * 0.62} ry={r * 0.62} fill="none" stroke="#a56f0d" strokeWidth={4} /><path d={`M ${-r * 0.5} ${-r * 0.5} A ${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.2} ${-r * 0.7}`} stroke="#fff2b5" strokeWidth={5} fill="none" strokeLinecap="round" /></g>;
/** coins flying hand to hand on an arc */
export const Coins: React.FC<{ a: [number, number]; b: [number, number]; at: number; n?: number; every?: number; h?: number; frames?: number }> = ({ a, b, at, n = 6, every = 5, h = 260, frames = 16 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }, (_, i) => { const p = (f - at - i * every) / frames; if (p < 0 || p > 1) return null; return <g key={i} transform={`translate(${a[0] + (b[0] - a[0]) * p} ${a[1] + (b[1] - a[1]) * p - Math.sin(p * Math.PI) * h}) scale(${Math.max(0.12, Math.abs(Math.cos(p * 9 + i)))} 1)`}><CoinG /></g>; })}</g>;
};
/** sheets of paper flung from a point */
export const Papers: React.FC<{ x: number; y: number; at: number; n?: number; vx?: number }> = ({ x, y, at, n = 9, vx = 0 }) => {
  const f = useCurrentFrame(), t = f - at; if (t < 0) return null;
  return <Hand><g>{Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + ((i * 37) % 17 - 8) * 0.13, v = 24 + ((i * 13) % 9) * 2.4, px = x + (Math.cos(a) * v + vx) * t * 0.8, py = y + Math.sin(a) * v * t + 0.85 * t * t; return py > 1300 ? null : <g key={i} transform={`translate(${px} ${py}) rotate(${i * 40 + t * (i % 2 ? 9 : -11)}) scale(1 ${Math.max(0.25, Math.abs(Math.cos(t * 0.22 + i)))})`}><rect x={-46} y={-60} width={92} height={120} fill="#fdf6e2" stroke={INK} strokeWidth={6} /><path d="M -28 -34 H 28 M -28 -14 H 24 M -28 6 H 28 M -28 26 H 10" stroke="#8b8370" strokeWidth={5} /></g>; })}</g></Hand>;
};
/** wooden ballot box filling with ballots; the round number runs 1 -> n */
export const BallotBox: React.FC<{ x: number; y: number; at: number; end: number; n: number; s?: number }> = ({ x, y, at, end, n, s = 1 }) => {
  const f = useCurrentFrame(), k = Math.round(interpolate(f, [at, end], [1, n], CL)), per = (end - at) / n, q = ((f - at) % Math.max(3, per)) / Math.max(3, per), run = f >= at && f < end;
  return <Hand><g transform={`translate(${x} ${y}) scale(${s})`}>
    {run && <g transform={`translate(0 ${-470 + q * 190}) rotate(${(k % 5) * 4 - 8})`}><rect x={-62} y={-70} width={124} height={140} fill="#fdf6e2" stroke={INK} strokeWidth={7} /><path d="M -34 -30 l 16 18 l 34 -44" fill="none" stroke="#c9201f" strokeWidth={12} /><path d="M -36 26 H 36 M -36 46 H 20" stroke="#8b8370" strokeWidth={6} /></g>}
    <path d="M -190 -290 H 190 V 0 H -190 Z" fill="#8a5426" stroke={INK} strokeWidth={12} strokeLinejoin="round" /><path d="M -210 -318 H 210 V -272 H -210 Z" fill="#a86a33" stroke={INK} strokeWidth={12} strokeLinejoin="round" /><rect x={-84} y={-308} width={168} height={14} rx={6} fill={INK} /><path d="M -178 -200 H 178 M -178 -104 H 178" stroke="#6a3d18" strokeWidth={6} />
    <circle cy={-140} r={100} fill="#fbe0bb" stroke={INK} strokeWidth={9} /><text {...T} y={-98} fontSize={k > 9 ? 116 : 126} fill="#a5151a">{k}</text></g></Hand>;
};
/** little stone bank; cracks and comes down at `crash` */
/** one solid cartoon puff: outline of all lobes first, fills on top, so no see-through overlaps; it shrinks away */
const Puffs: React.FC<{ p: number[][]; c: string }> = ({ p: all, c }) => { const p = all.filter((q) => q[2] > 13); return <g>{p.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={Math.max(0, r + 7)} fill={INK} />)}{p.map(([x, y, r], i) => <circle key={"f" + i} cx={x} cy={y} r={Math.max(0, r)} fill={c} />)}</g>; };
export const Bank: React.FC<{ x: number; y: number; s?: number; crash?: number }> = ({ x, y, s = 1, crash = 1e9 }) => {
  const f = useCurrentFrame(), t = f - crash, sh = t > -6 && t < 14 ? Math.sin(f * 3) * 8 : 0, fall = (i: number) => (t < i * 1.5 ? "" : `translate(${(i % 2 ? 1 : -1) * Math.min(130, (t - i * 1.5) * 9)} ${Math.min(150, 0.9 * (t - i * 1.5) ** 2)}) rotate(${(i % 2 ? 1 : -1) * Math.min(74, (t - i * 1.5) * 6)} ${-210 + i * 105} -200)`);
  const st = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const };
  return <Hand><g transform={`translate(${x + sh} ${y}) scale(${s})`}><rect x={-330} y={-44} width={660} height={44} fill="#b9b2a2" {...st} /><rect x={-290} y={-84} width={580} height={42} fill="#d6cfbe" {...st} />
    {t < 6 && <rect x={-236} y={-330} width={472} height={248} fill="#6e6a62" {...st} />}{t < 6 && <path d="M -48 -84 V -240 A 48 48 0 0 1 48 -240 V -84 Z" fill="#5b371c" {...st} />}
    {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={fall(i)}><rect x={-240 + i * 105 - 5} y={-338} width={58} height={254} fill="#efe9da" {...st} /><path d={`M ${-226 + i * 105} -320 V -100 M ${-206 + i * 105} -320 V -100`} stroke="#b9b2a2" strokeWidth={6} /></g>)}
    <g transform={t < 4 ? "" : `translate(0 ${Math.min(232, 1.5 * (t - 4) ** 2)}) rotate(${Math.min(9, (t - 4) * 1.4)})`}><rect x={-290} y={-392} width={580} height={62} fill="#e4dccb" {...st} /><text {...T} y={-344} fontSize={46} fill={INK}>NATIONAL BANK</text><path d="M -310 -392 H 310 L 0 -520 Z" fill="#efe9da" {...st} /><circle cy={-438} r={30} fill="#f2b821" {...st} /></g>
    {t > 2 && t < 26 && <Puffs c="#d8cfbd" p={[0, 1, 2, 3, 4, 5, 6].map((i) => [-300 + i * 100 + Math.sin(i * 5) * 30, -40 - t * (2 + (i % 3) * 2), (62 + (i % 2) * 22 + t * 2) * Math.min(1, (26 - t) / 10)]).filter((q) => q[2] > 34)} />}</g></Hand>;
};
/** two-sided election ticket; tears in half at `tear` */
export const Ticket: React.FC<{ x: number; y: number; a: string; b: string; tear?: number; s?: number }> = ({ x, y, a, b, tear = 1e9, s = 1 }) => {
  const f = useCurrentFrame(), t = Math.max(0, f - tear), p = Math.min(1, t / 6), g = 0.5 * Math.max(0, t - 8) ** 2;
  const half = (d: -1 | 1, big: string, small: string) => <g transform={`translate(${d * p * 120} ${g + p * 14}) rotate(${d * p * 11})`}><path d={d < 0 ? "M -470 -170 H 0 l 20 40 l -26 44 l 30 50 l -34 44 l 26 50 l -22 48 l 10 34 H -470 Z" : "M 470 -170 H 0 l 20 40 l -26 44 l 30 50 l -34 44 l 26 50 l -22 48 l 10 34 H 470 Z"} fill={d < 0 ? "#f6e3bd" : "#f1d9ac"} stroke={INK} strokeWidth={10} strokeLinejoin="round" /><text {...T} x={d * 240} y={-60} fontSize={42} fill="#a5151a">{small}</text><text {...T} x={d * 240} y={44} fontSize={big.length > 9 ? 48 : big.length > 6 ? 62 : 84} fill={INK}>{big}</text><path d={`M ${d * 240 - 150} 90 h 300`} stroke={INK} strokeWidth={6} /></g>;
  return <Hand><g transform={`translate(${x} ${y}) scale(${s}) rotate(-3)`}>{half(1, b, "VICE PRESIDENT")}{half(-1, a, "PRESIDENT")}</g></Hand>;
};
export const Trophy: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round"><path d="M -52 -150 C -110 -150 -100 -70 -40 -74 M 52 -150 C 110 -150 100 -70 40 -74" fill="none" strokeWidth={14} /><path d="M -60 -170 H 60 C 60 -80 30 -56 0 -50 C -30 -56 -60 -80 -60 -170 Z" fill="#c7ccd4" /><path d="M -12 -52 H 12 V -24 H -12 Z M -50 -26 H 50 V 6 H -50 Z" fill="#8f96a1" /><text {...T} y={-90} fontSize={64} fill={INK} stroke="none">2</text></g>;
/** paper with a headline */
export const Paper: React.FC<{ s?: number; head: string }> = ({ s = 1, head }) => <g transform={`scale(${s})`}><path d="M -230 -300 H 230 V 300 H -230 Z" fill="#f4ead0" stroke={INK} strokeWidth={10} /><text {...T} y={-228} fontSize={46} fill={INK}>THE GAZETTE</text><path d="M -200 -205 H 200 M -200 -196 H 200" stroke={INK} strokeWidth={5} />{head.split("|").map((l, i) => <text {...T} key={i} y={-128 + i * 66} fontSize={60} fill="#a5151a">{l}</text>)}{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M -200 ${40 + i * 32} h 180 M 20 ${40 + i * 32} h ${i % 3 ? 180 : 130}`} stroke="#8b8370" strokeWidth={8} />)}</g>;
/** wanted-style court notice */
export const Notice: React.FC<{ st: string }> = ({ st }) => <g><rect x={-170} y={-200} width={340} height={400} fill="#f2dcae" stroke={INK} strokeWidth={10} /><circle cy={-178} r={12} fill="#b4181b" stroke={INK} strokeWidth={5} /><text {...T} y={-104} fontSize={56} fill="#a5151a">INDICTED</text><path d="M -130 -80 H 130" stroke={INK} strokeWidth={6} />{st.split("|").map((l, i) => <text {...T} key={i} y={0 + i * 60} fontSize={58} fill={INK}>{l}</text>)}<path d="M -110 120 H 110 M -110 146 H 60" stroke="#8b7a55" strokeWidth={8} /></g>;
export const Moon: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => <g><circle cx={x} cy={y} r={r * 1.35} fill="#fff6cf" opacity={0.14} /><circle cx={x} cy={y} r={r} fill="#fbf2c8" /><circle cx={x - r * 0.35} cy={y - r * 0.25} r={r * 0.16} fill="#e6d9a2" /><circle cx={x + r * 0.3} cy={y + r * 0.35} r={r * 0.22} fill="#e6d9a2" /><circle cx={x + r * 0.42} cy={y - r * 0.4} r={r * 0.1} fill="#e6d9a2" /></g>;
export const NightSky: React.FC<{ moon?: [number, number, number] }> = ({ moon = [1250, 330, 240] }) => { const f = useCurrentFrame(); return <g><linearGradient id="nsky" x2="0" y2="1"><stop offset="0" stopColor="#0b1235" /><stop offset="0.7" stopColor="#24346e" /><stop offset="1" stopColor="#41508b" /></linearGradient><rect width={1920} height={1080} fill="url(#nsky)" />{Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(i * 397) % 1920} cy={(i * 211) % 760} r={1.5 + (i % 4)} fill="#fff" opacity={0.45 + 0.4 * Math.sin(f / 9 + i)} />)}<Moon x={moon[0]} y={moon[1]} r={moon[2]} />{[0, 1, 2].map((i) => <path key={i} transform={`translate(${((i * 760 - f * (1.4 + i * 0.5)) % 2700 + 2700) % 2700 - 420} ${560 + i * 120})`} d="M 0 0 q 60 -90 170 -50 q 90 -80 190 0 q 120 -30 140 60 q -250 30 -500 -10 Z" fill="#5b6aa6" opacity={0.55} />)}<path d="M 0 1080 V 960 L 160 960 V 900 L 240 850 L 320 900 V 960 H 700 V 880 H 760 V 800 L 790 720 L 820 800 V 880 H 900 V 970 H 1300 V 910 L 1400 850 L 1500 910 V 970 H 1920 V 1080 Z" fill="#0a0e22" /></g>; };
export const Fireworks: React.FC<{ at?: number }> = ({ at = 0 }) => { const f = useCurrentFrame(); return <g>{[[210, 300, 0], [1720, 260, 9], [965, 180, 18], [1690, 620, 30], [230, 640, 39], [1740, 380, 50], [200, 420, 60]].map(([x, y, d], i) => { const t = (f - at - d) % 66; if (t < 0 || t > 34) return null; const p = out(Math.min(1, t / 18)), c = ["#ff5a4f", "#ffe08a", "#7fc4ff"][i % 3]; return <g key={i} opacity={t > 18 ? 1 - (t - 18) / 16 : 1}>{Array.from({ length: 14 }, (_, j) => { const a = (j / 14) * Math.PI * 2, r = 170 * p; return <path key={j} d={`M ${x + Math.cos(a) * r * 0.45} ${y + Math.sin(a) * r * 0.45 + t} L ${x + Math.cos(a) * r} ${y + Math.sin(a) * r + t * 1.4}`} stroke={c} strokeWidth={9} strokeLinecap="round" />; })}</g>; })}</g>; };
/** US map whose western part cracks off at `split` */
const G = (GEO as unknown as { us: Record<string, { d: string; c: [number, number] }> }).us;
const WEST = ["tx", "nm", "az", "ca", "nv", "ut", "co", "ok", "ks", "la", "ar"];
export const BreakMap: React.FC<{ red: number; split: number }> = ({ red, split }) => {
  const f = useCurrentFrame(), a = interpolate(f, [red, red + 8], [0, 1], CL), p = interpolate(f, [split, split + 7], [0, 1], { ...CL, easing: out }), wob = f > split + 7 ? Math.sin(f / 9) * 4 : 0;
  const st = (ab: string, west: boolean) => <g key={ab}><path d={G[ab].d} fill="#f0e2bd" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />{west && a > 0 && <path d={G[ab].d} fill="#d8342f" opacity={a} stroke={INK} strokeWidth={2.6} />}</g>;
  const E = Object.keys(G).filter((k) => !WEST.includes(k) && k !== "ak" && k !== "hi");
  return <g><g fill="none" stroke="#e8f4ff" strokeWidth={14} opacity={0.4} strokeLinejoin="round">{E.map((k) => <path key={k} d={G[k].d} />)}</g>{E.map((k) => st(k, false))}<g transform={`translate(${-70 * p} ${66 * p + wob}) rotate(${-5 * p} 560 760)`}>{p > 0 && <g fill="#7b5a34" stroke={INK} strokeWidth={5} transform="translate(0 20)">{WEST.map((k) => <path key={k} d={G[k].d} />)}</g>}{WEST.map((k) => st(k, true))}</g></g>;
};
/** speech bubble; the tail tip points at the speaker's mouth */
export const Bubble: React.FC<{ x: number; y: number; w: number; lines: string[]; tip: [number, number]; at?: number; until?: number; fs?: number; spiky?: boolean; c?: string }> = ({ x, y, w, lines, tip, at = 0, until = 1e9, fs = 52, spiky, c = INK }) => {
  const f = useCurrentFrame(); if (f < at || f >= until) return null;
  const h = lines.length * fs * 1.16 + 56, s = pop(f - at, 1.06), by = y + h / 2, tx = Math.max(x - w / 2 + 70, Math.min(x + w / 2 - 70, x + (tip[0] - x) * 0.45)), n = Math.floor((f - at) * 1.1);
  let left = n; const pts = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2, q = i % 2 ? 1.0 : 1.16; return `${x + Math.cos(a) * (w / 2 + 34) * q},${y + Math.sin(a) * (h / 2 + 34) * q}`; }).join(" ");
  return <g transform={`translate(${tip[0]} ${tip[1]}) scale(${s}) translate(${-tip[0]} ${-tip[1]})`}><path d={`M ${tx - 34} ${by - 20} L ${tip[0]} ${tip[1]} L ${tx + 34} ${by - 20} Z`} fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {spiky ? <polygon points={pts} fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" /> : <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={40} fill="#fff" stroke={INK} strokeWidth={9} />}<path d={`M ${tx - 28} ${by - 24} h 56 l -14 34 h -26 Z`} fill="#fff" opacity={spiky ? 0 : 1} />
    {lines.map((l, i) => { const t = l.slice(0, Math.max(0, left)); left -= l.length; return <text key={i} x={x} y={y - h / 2 + 28 + fs * (0.88 + i * 1.16)} fontSize={fs} fill={c} {...T}>{t}</text>; })}</g>;
};
/** thought cloud drifting above a head */
export const Cloud: React.FC<{ x: number; y: number; s?: number; at?: number; until?: number; from: [number, number]; children?: React.ReactNode }> = ({ x, y, s = 1, at = 0, until = 1e9, from, children }) => {
  const f = useCurrentFrame(); if (f < at || f >= until) return null;
  const q = pop(f - at, 1.06);
  return <g><g fill="#fff" stroke={INK} strokeWidth={8}>{[0.22, 0.5].map((p, i) => <circle key={p} cx={from[0] + (x - from[0]) * p} cy={from[1] + (y + 150 * s - from[1]) * p} r={(16 + i * 12) * Math.min(1, (f - at) / 3 + 0.4)} />)}</g><g transform={`translate(${x} ${y + Math.sin(f / 13) * 5}) scale(${s * (at > 0 ? q : 1)})`}><path d="M -230 90 C -330 90 -330 -30 -240 -50 C -250 -160 -110 -190 -60 -130 C -10 -210 140 -200 160 -110 C 270 -120 300 10 220 50 C 230 150 90 170 40 120 C -20 180 -190 180 -230 90 Z" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" /><clipPath id="cloudc"><path d="M -230 90 C -330 90 -330 -30 -240 -50 C -250 -160 -110 -190 -60 -130 C -10 -210 140 -200 160 -110 C 270 -120 300 10 220 50 C 230 150 90 170 40 120 C -20 180 -190 180 -230 90 Z" /></clipPath><g clipPath="url(#cloudc)">{children}</g></g></g>;
};
/** light bulb: `on` frames flicker it; `smash` breaks it */
export const Bulb: React.FC<{ flick?: number; smash?: number }> = ({ flick = 1e9, smash = 1e9 }) => {
  const f = useCurrentFrame(), t = f - flick, on = t >= 0 && t < 16 && [0, 1, 4, 5, 6, 10, 11].includes(t), b = f - smash;
  if (b >= 0) return <g>{[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i * 0.9 + 0.3, r = Math.min(150, b * 13); return b > 26 ? null : <path key={i} transform={`translate(${Math.cos(a) * r} ${Math.sin(a) * r - 20 + b * b * 0.35}) rotate(${b * 17 + i * 50})`} d="M -18 -14 L 22 -4 L -6 20 Z" fill="#dfeaf2" stroke={INK} strokeWidth={5} />; })}<rect x={-26} y={34} width={52} height={50} rx={8} fill="#8d939d" stroke={INK} strokeWidth={8} /><path d="M -24 34 l 10 -22 l 12 18 l 14 -24 l 12 28 Z" fill="#dfeaf2" stroke={INK} strokeWidth={6} /></g>;
  return <g>{on && <circle cy={-24} r={128} fill="#ffe26a" opacity={0.55} />}<path d="M -30 40 C -34 10 -70 -4 -70 -46 A 70 70 0 0 1 70 -46 C 70 -4 34 10 30 40 Z" fill={on ? "#ffe26a" : "#c9d3da"} stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M -18 36 L -24 -20 L -8 -4 L 0 -24 L 8 -4 L 24 -20 L 18 36" fill="none" stroke={INK} strokeWidth={5} /><path d="M -46 -60 A 50 50 0 0 1 -14 -92" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" /><rect x={-28} y={40} width={56} height={46} rx={8} fill="#8d939d" stroke={INK} strokeWidth={8} /><path d="M -26 56 H 26 M -26 70 H 26" stroke={INK} strokeWidth={5} /></g>;
};
/** split panel: clips children to a rectangle with an ink frame, slides in */
export const Panel: React.FC<{ x: number; y: number; w: number; h: number; at?: number; from?: "l" | "r" | "t" | "b"; children: React.ReactNode; dim?: number }> = ({ x, y, w, h, at = 0, from = "l", children }) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const p = at > 0 ? 1 - interpolate(f, [at, at + 6], [0, 1], { ...CL, easing: out }) : 0, dx = from === "l" ? -w * p : from === "r" ? w * p : 0, dy = from === "t" ? -h * p : from === "b" ? h * p : 0, id = `pan-${x}-${y}-${at}`;
  return <g transform={`translate(${dx} ${dy})`}><clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath><g clipPath={`url(#${id})`}>{children}</g><rect x={x} y={y} width={w} height={h} fill="none" stroke="#fff" strokeWidth={18} /><rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={6} /></g>;
};
/** big outlined label (used only where the picture needs the word) */
export const Word: React.FC<{ x: number; y: number; t: string; at?: number; fs?: number; c?: string; rot?: number }> = ({ x, y, t, at = 0, fs = 90, c = "#fff", rot = 0 }) => { const f = useCurrentFrame(); if (f < at) return null; return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${at > 0 ? pop(f - at) : 1})`}><text {...T} fontSize={fs} y={fs * 0.36} fill={c} stroke={INK} strokeWidth={fs * 0.17} strokeLinejoin="round" paintOrder="stroke">{t}</text></g>; };
/** name card: NAME only, white, over the half opposite the person; the set is dimmed, the person stays lit and acting */
export const NameC: React.FC<{ name: string; side: "L" | "R"; at?: number; until?: number }> = ({ name, side, at = 0, until = 1e9 }) => {
  const f = useCurrentFrame(); if (f < at || f >= until) return null;
  const ls = name.split("|"), dx = (side === "L" ? -1 : 1) * 60 * (1 - interpolate(f - at, [0, 6], [0, 1], { ...CL, easing: out }));
  return <AbsoluteFill style={{ justifyContent: "center", alignItems: side === "L" ? "flex-start" : "flex-end", padding: Math.max(...ls.map((l) => l.length)) > 8 ? "0 70px" : "0 110px" }}><div style={{ transform: `translateX(${dx}px)`, width: 860, fontFamily: MONTSERRAT, fontWeight: 800, whiteSpace: "nowrap", fontSize: Math.min(122, 960 / Math.max(...ls.map((l) => l.length))), lineHeight: 1.04, color: "#fff", textAlign: "center", textTransform: "uppercase", textShadow: "0 6px 0 #0c0b0c, 5px 5px 0 #0c0b0c, -4px 4px 0 #0c0b0c, 4px -3px 0 #0c0b0c, -4px -3px 0 #0c0b0c" }}>{ls.map((l) => <div key={l}>{l}</div>)}</div></AbsoluteFill>;
};
/** three-frame jagged muzzle blast */
export const Blast: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 1 }) => { const f = useCurrentFrame(), t = f - at; if (t < 0 || t > 20) return null; return <g transform={`translate(${x} ${y}) scale(${s})`}>{t < 4 && <g transform={`rotate(${t * 14}) scale(${1 + t * 0.15})`}><path d="M 0 0 L 60 -70 L 80 -24 L 170 -46 L 120 0 L 190 40 L 90 30 L 60 80 Z" fill="#ffd84a" stroke="#d62828" strokeWidth={14} strokeLinejoin="round" /></g>}{t >= 3 && <Puffs c="#ece9e2" p={[0, 1, 2, 3].map((i) => [40 + i * 36 + t * 4, -t * (1.5 + (i % 3)), (24 + t * 1.6 + (i % 2) * 12) * Math.min(1, (20 - t) / 9)])} />}</g>; };
/** red crescent of a kick */
export const Kick: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 1 }) => { const f = useCurrentFrame(), t = f - at; if (t < 0 || t > 6) return null; return <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-30 + t * 12})`} opacity={1 - t / 8}><path d="M -160 120 C -40 160 140 80 170 -120 C 120 20 0 90 -160 120 Z" fill="#d62828" stroke={INK} strokeWidth={6} /></g>; };
/** sunburst for the title */
export const Sun: React.FC<{ a?: string; b?: string }> = ({ a = "#ffc928", b = "#ffb000" }) => { const f = useCurrentFrame(); return <g><rect width={1920} height={1080} fill={a} /><g transform={`translate(960 640) rotate(${f * 0.25})`}>{Array.from({ length: 14 }, (_, i) => <path key={i} d="M 0 0 L 1700 -190 L 1700 190 Z" fill={b} transform={`rotate(${(i * 360) / 14})`} />)}</g><radialGradient id="sunv"><stop offset="0.5" stopColor="#7a3a00" stopOpacity={0} /><stop offset="1" stopColor="#7a3a00" stopOpacity={0.42} /></radialGradient><rect width={1920} height={1080} fill="url(#sunv)" /></g>; };
export const Broom: React.FC = () => <g stroke={INK} strokeWidth={9} strokeLinejoin="round"><path d="M -520 40 L 420 -20" strokeWidth={34} strokeLinecap="round" /><path d="M -520 40 L 420 -20" stroke="#9a6a35" strokeWidth={18} strokeLinecap="round" /><path d="M -500 38 C -560 -40 -760 -50 -860 0 C -820 20 -850 40 -870 70 C -820 80 -830 110 -840 140 C -740 150 -580 120 -500 38 Z" fill="#d9a441" /><path d="M -560 34 L -820 20 M -560 48 L -830 76 M -570 62 L -800 122" stroke="#8a5f1c" strokeWidth={7} /></g>;

/** rubber stamp: slams 2.4x -> 1x in 5 f, sized to its word (never swept over a face) */
export const Slam: React.FC<{ x: number; y: number; t: string; at: number; rot?: number; fs?: number; c?: string; fill?: string }> = ({ x, y, t, at, rot = -9, fs = 150, c = "#c81e1e", fill = "none" }) => {
  const f = useCurrentFrame(), k = f - at; if (k < 0) return null;
  const s = interpolate(k, [0, 5], [2.4, 1], { ...CL, easing: out }), w = t.length * fs * 0.78 + 90, h = fs * 1.3;
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={fill} stroke={c} strokeWidth={fs * 0.09} /><text {...T} y={fs * 0.36} fontSize={fs} fill={c}>{t}</text></g>;
};
