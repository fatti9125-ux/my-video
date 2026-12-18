import React from "react";
import { interpolate, useCurrentFrame, Easing, AbsoluteFill } from "remotion";
import { Swap } from "../Thanksgiving3/Episode";
import { MONTSERRAT } from "../fonts";
import { C, CL, GavelHit, INK, PH, Q } from "./UKit";
import { walkX, type ExTL, type FXTL } from "./VChar";
import { Cap, Title } from "./MG";
import { Walker } from "./USD1";

/** Shared props + helpers for Parts 3-4 (same flat ink style as Parts 1-2). */

/** Quill wrapper (talks by default, as narrator) */
export function Q2(p: React.ComponentProps<typeof Q>) { return <Q {...p} />; }
/** a walker's start x so that it stops exactly at `endX` */
export const from = (endX: number, w: [number, number], dir: 1 | -1 = 1, h = PH) => endX - walkX(w[1], w, h, dir);
/** a gavel that appears 8 f before it strikes */
export function GH(p: React.ComponentProps<typeof GavelHit>) { return <Swap t={p.at - 8} a={null} b={<GavelHit {...p} />} />; }
/** white flash frame (bomb / shot) */
export function Flash({ at, o = 1 }: { at: number; o?: number }) {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 3) return null;
  return <rect width={1920} height={1080} fill="#fff" opacity={o * (1 - f / 4)} />;
}
/** year chip top-centre */
export const Year: React.FC<{ y: string; at?: number; until?: number }> = ({ y, at = 0, until }) => <Cap text={y} at={at} until={until} pos="top" />;
/** name plate / sign sized to its text */
export const Plaque: React.FC<{ t: string; c?: string }> = ({ t, c = "#3c5a8a" }) => {
  const w = 40 + t.length * 30;
  return <g><rect x={-w / 2} y={-40} width={w} height={80} rx={12} fill={c} stroke={INK} strokeWidth={5} />
    <text y={15} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={44} fill="#fff">{t}</text></g>;
};
/** red jagged hit (4-5 f) */
export const Hit: React.FC<{ x: number; y: number; at: number; r?: number }> = ({ x, y, at, r = 120 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 5) return null;
  const N = 14, pts: string[] = [];
  for (let i = 0; i < N * 2; i++) { const a = (i / (N * 2)) * Math.PI * 2, rr = i % 2 ? r * 0.45 : r * (0.9 + ((i * 37) % 7) / 20); pts.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`); }
  return <path d={`M${pts.join(" L")} Z`} fill="#e0242b" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
};
/** muzzle flash: a small yellow-red jagged star for 3 f */
export const Muzzle: React.FC<{ x: number; y: number; at: number; r?: number }> = ({ x, y, at, r = 46 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 2) return null;
  const st = (k: number, c: string) => {
    const pts: string[] = [];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, rr = (i % 2 ? 0.42 : 1) * r * k; pts.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`); }
    return <path d={`M${pts.join(" L")} Z`} fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
  };
  return <g>{st(1, "#e0383d")}{st(0.6, "#ffe27a")}</g>;
};
/** pulsing red ring marker (a wound location, drawn non-graphically) */
export const Mark: React.FC<{ x: number; y: number; at: number; r?: number }> = ({ x, y, at, r = 22 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const k = interpolate(f, [0, 5, 9], [0, 1.25, 1], { ...CL, easing: Easing.out(Easing.quad) });
  const ring = 1 + ((f % 24) / 24) * 0.9;
  return <g transform={`translate(${x} ${y})`}>
    <circle r={r * ring * k} fill="none" stroke="#e0242b" strokeWidth={4} opacity={1 - (f % 24) / 24} />
    <circle r={r * k} fill="#e0242b" stroke={INK} strokeWidth={4} />
  </g>;
};
/** red X slashed across a prop over 6 f (centre origin) */
export const XSlash: React.FC<{ at: number; s?: number }> = ({ at, s = 1 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const a = interpolate(f, [0, 3], [0, 1], CL), b = interpolate(f, [3, 6], [0, 1], CL);
  const L = 120 * s;
  return <g strokeLinecap="round">
    <line x1={-L} y1={-L} x2={-L + 2 * L * a} y2={-L + 2 * L * a} stroke={INK} strokeWidth={34 * s} />
    <line x1={-L} y1={-L} x2={-L + 2 * L * a} y2={-L + 2 * L * a} stroke="#e0242b" strokeWidth={22 * s} />
    {b > 0 && <><line x1={L} y1={-L} x2={L - 2 * L * b} y2={-L + 2 * L * b} stroke={INK} strokeWidth={34 * s} />
      <line x1={L} y1={-L} x2={L - 2 * L * b} y2={-L + 2 * L * b} stroke="#e0242b" strokeWidth={22 * s} /></>}
  </g>;
};
/** big plain number / word in the overlay (serious beats: plain white text, outside the camera) */
export const Big: React.FC<{ text: string; at?: number; until?: number; y?: number; size?: number; color?: string }> = ({ text, at = 0, until, y = 150, size = 150, color }) => (
  <AbsoluteFill><svg viewBox="0 0 1920 1080" width={1920} height={1080}><Title text={text} y={y} size={size} at={at} until={until} color={color} /></svg></AbsoluteFill>
);
/** a row of characters (crowd / posse / committee). xs = positions; alternating depth */
export const Row: React.FC<{ cs: string[]; xs: number[]; y?: number; h?: number; flip?: boolean; e?: ExTL; fx?: FXTL; pose?: number; at?: number; step?: number }> =
  ({ cs, xs, y = 1010, h = PH, flip, e, fx, pose = 1, at, step = 3 }) => (
    <g>{xs.map((x, i) => <C key={i} c={cs[i % cs.length]} pose={pose} x={x} y={y - (i % 2) * 14} h={h * (i % 2 ? 0.94 : 1)} flip={flip} e={e} fx={fx}
      at={at === undefined ? undefined : at + i * step} />)}</g>
  );
/** a marching column: walkers at staggered starts (all walk the whole window) */
export const March: React.FC<{ cs: string[]; x0: number; dx: number; n: number; w: [number, number]; dir: 1 | -1; y?: number; h?: number; e?: ExTL; fx?: FXTL; rows?: number }> =
  ({ cs, x0, dx, n, w, dir, y = 1010, h = PH, e, fx, rows = 1 }) => (
    <g>{Array.from({ length: n }, (_, i) => {
      const r = i % rows, k = rows - 1 - r;
      return <Walker key={i} c={cs[i % cs.length]} x={x0 + i * dx} y={y - k * 30} h={h * (1 - k * 0.1)} w={w} dir={dir} e={e} fx={fx} end={2} flipEnd={dir < 0} />;
    })}</g>
  );

/* ---------------------------------------------------------------- vehicles / objects */
/** 1963 open presidential limousine, side view, facing LEFT (front at -x). Origin = ground centre. Draw it AFTER the
 * riders so its door panel hides their legs. */
export const Limo: React.FC = () => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d="M-520 -60 L-520 -150 Q-505 -190 -430 -196 L-300 -206 L-170 -214 L470 -214 Q520 -210 525 -170 L525 -60 Z" fill="#1d2a4a" />
    <path d="M-392 -200 L-356 -292 L-336 -292 L-330 -204" fill="#bfe0ee" opacity={0.85} />
    <line x1={-505} y1={-140} x2={510} y2={-140} stroke="#c9d2dc" strokeWidth={7} />
    <rect x={-30} y={-200} width={14} height={130} fill="none" stroke="#0f1830" strokeWidth={4} />
    <rect x={-528} y={-100} width={40} height={30} rx={6} fill="#c9d2dc" />
    <rect x={500} y={-100} width={34} height={30} rx={6} fill="#c9d2dc" />
    {[-320, 330].map((x) => <g key={x}><circle cx={x} cy={-58} r={62} fill="#26262b" /><circle cx={x} cy={-58} r={26} fill="#c9d2dc" /></g>)}
    {[-500, -440].map((x) => <g key={x}><line x1={x} y1={-196} x2={x} y2={-290} strokeWidth={4} />
      <rect x={x} y={-292} width={46} height={30} fill="#f6f0e3" strokeWidth={3} /><rect x={x} y={-292} width={18} height={15} fill="#2f4a7a" strokeWidth={2} />
      <line x1={x + 18} y1={-282} x2={x + 46} y2={-282} stroke="#c8372d" strokeWidth={4} /><line x1={x} y1={-268} x2={x + 46} y2={-268} stroke="#c8372d" strokeWidth={4} /></g>)}
  </g>
);
/** small 1920s biplane facing RIGHT (origin centre) */
export const Plane: React.FC = () => (
  <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <rect x={-60} y={-64} width={150} height={14} rx={6} fill="#b5a27a" />
    <path d="M-120 -20 Q-110 -40 60 -36 Q110 -34 120 -16 Q110 2 60 4 L-120 -6 Z" fill="#8a7a5a" />
    <rect x={-60} y={-8} width={150} height={14} rx={6} fill="#b5a27a" />
    <line x1={-30} y1={-50} x2={-30} y2={-8} /><line x1={60} y1={-50} x2={60} y2={-8} />
    <path d="M-120 -20 L-150 -50 L-140 -8 Z" fill="#8a7a5a" />
    <rect x={118} y={-44} width={10} height={56} rx={4} fill="#3b3a44" />
    <circle cx={10} cy={24} r={12} fill="#26262b" />
  </g>
);
/** falling homemade bomb (small dark canister) */
export const Bomb: React.FC = () => (
  <g stroke={INK} strokeWidth={4}><rect x={-14} y={-26} width={28} height={46} rx={10} fill="#3b3a44" /><path d="M-14 -26 L-24 -40 L24 -40 L14 -26" fill="#55555a" /></g>
);
/** TV news camera on a tripod, facing LEFT, red tally light (origin = floor) */
export const TVCam: React.FC<{ live?: boolean }> = ({ live = true }) => (
  <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <line x1={0} y1={0} x2={-60} y2={-200} /><line x1={0} y1={0} x2={60} y2={-200} /><line x1={0} y1={0} x2={0} y2={-200} />
    <rect x={-110} y={-300} width={190} height={110} rx={10} fill="#4a4a52" />
    <rect x={-170} y={-280} width={70} height={70} rx={8} fill="#26262b" /><circle cx={-170} cy={-245} r={26} fill="#5b7a9a" />
    <rect x={20} y={-340} width={70} height={46} rx={6} fill="#3b3a44" />
    {live && <circle cx={50} cy={-286} r={12} fill="#ff2a2a" />}
  </g>
);
/** a simple wooden trolley pole / post (bottom origin) */
export const Post: React.FC<{ h?: number }> = ({ h = 620 }) => (
  <g stroke={INK} strokeWidth={6}><rect x={-16} y={-h} width={32} height={h} fill="#6b4a33" /><rect x={-90} y={-h + 30} width={180} height={22} fill="#6b4a33" /></g>
);
/** a coil of rope (non-graphic symbol), centre origin */
export const Rope: React.FC = () => (
  <g fill="none" strokeLinecap="round">
    {[0, 1, 2].map((i) => <ellipse key={i} cx={0} cy={i * 14} rx={70} ry={26} stroke={INK} strokeWidth={16} />)}
    {[0, 1, 2].map((i) => <ellipse key={i} cx={0} cy={i * 14} rx={70} ry={26} stroke="#c8a46a" strokeWidth={9} />)}
  </g>
);
/** a hospital/medical form clipboard with a red cross (no text) */
export const Clip: React.FC = () => (
  <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <rect x={-90} y={-120} width={180} height={240} rx={10} fill="#a07a52" />
    <rect x={-74} y={-96} width={148} height={204} fill="#f6f0e3" />
    <rect x={-40} y={-136} width={80} height={34} rx={8} fill="#c9d2dc" />
    <path d="M-14 -70 h28 v24 h24 v28 h-24 v24 h-28 v-24 h-24 v-28 h24 Z" fill="#e0383d" strokeWidth={3} />
    {[30, 56, 82].map((y) => <line key={y} x1={-56} y1={y} x2={56} y2={y} strokeWidth={4} opacity={0.6} />)}
  </g>
);
/** a school door chained shut (bottom origin) */
export const Chain: React.FC = () => (
  <g fill="none" stroke={INK} strokeWidth={8}>
    {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={-150 + i * 50} cy={-20 + (i % 2) * 4} rx={30} ry={16} stroke="#8a8f98" strokeWidth={10} />)}
    <rect x={-30} y={-10} width={60} height={60} rx={8} fill="#c9a23a" stroke={INK} strokeWidth={5} />
    <path d="M-18 -10 V-36 Q0 -60 18 -36 V-10" stroke={INK} strokeWidth={8} />
  </g>
);
/** dashed red line drawing on from a to b over `frames` */
export const Trace: React.FC<{ x0: number; y0: number; x1: number; y1: number; at: number; frames?: number }> = ({ x0, y0, x1, y1, at, frames = 10 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, frames], [0, 1], { ...CL, easing: Easing.out(Easing.quad) });
  return <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke="#e0242b" strokeWidth={8} strokeDasharray="22 16" strokeLinecap="round" />;
};
/** hold a child from frame `at` on (simple wrapper) */
export const At: React.FC<{ at: number; until?: number; children: React.ReactNode }> = ({ at, until, children }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  return <>{children}</>;
};
/** fade a group out from `at` over `frames` */
export const FadeOut: React.FC<{ at: number; frames?: number; children: React.ReactNode }> = ({ at, frames = 14, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + frames], [1, 0], CL);
  if (o <= 0) return null;
  return <g opacity={o}>{children}</g>;
};
/** the old Teapot callback (Part 2) */
export const Teapot: React.FC = () => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <path d="M-120 -10 Q-190 -40 -200 -120 Q-170 -70 -110 -60" fill="#d9d2c4" />
    <path d="M110 -70 Q180 -60 170 0 Q160 40 110 30" fill="none" strokeWidth={16} />
    <path d="M-130 0 Q-140 -120 0 -130 Q140 -120 130 0 Q120 70 0 72 Q-120 70 -130 0 Z" fill="#e8e1d3" />
    <ellipse cx={0} cy={-128} rx={70} ry={16} fill="#cfc6b4" /><circle cx={0} cy={-150} r={16} fill="#cfc6b4" />
    <path d="M-100 -20 Q0 -4 100 -20" fill="none" stroke="#3c5a8a" strokeWidth={10} />
  </g>
);
