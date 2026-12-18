import React from "react";
import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { Quill, SImg } from "../Thanksgiving3/Kit";
import { VChar, type VCProps } from "./VChar";

/**
 * Kit for "Every US State's Darkest Political Moment" (vector US States pack, src/USD). Plates are the pack's own
 * vector backgrounds (public/usd/bg/<n>.svg, crisp at 4K) or its three painted plates (fire_nc, chamber_co, mine_mt),
 * framed closer about the floor (`z`) so people fill ~55 % of the frame like the reference clips' medium shots.
 */
export const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const INK = "#171516";
export const PH = 560;     // a person's on-screen height in a medium shot
export const QH = 400;     // Quill (~70 % of a person)

export type PlateN = "50_nc" | "51_nc" | "52_nc" | "53_nc" | "70_gen" | "01_co" | "02_nd" | "03_me" | "04_ri" | "05_nh" | "06_nv" | "63_nv"
  | "07_ma" | "08_ok" | "09_az" | "10_mt" | "62_mt" | "fire_nc" | "chamber_co" | "mine_mt"
  | "11_ny" | "12_ct" | "13_nm" | "14_md" | "15_il" | "16_ak" | "17_wi" | "18_sc" | "19_nj" | "20_tn" | "21_id" | "29_wy" | "60_il" | "61_il" | "67_id"
  | "22_ky" | "23_la" | "24_ca" | "25_tx" | "26_ks" | "27_mo" | "28_wa" | "30_wv" | "31_in" | "32_mi" | "33_ga" | "34_ne" | "35_ia" | "36_mn"
  | "37_ut" | "38_sd" | "39_or" | "40_vt" | "41_ar" | "42_va" | "43_al" | "57_tx" | "58_tx" | "59_ky" | "65_al" | "66_al" | "69_ar"
  | "44_ms" | "45_oh" | "46_de" | "47_pa" | "48_fl" | "49_hi" | "54_hi" | "55_hi" | "56_hi" | "64_fl" | "68_pa";
/** grade = plain tinted overlay (mix-blend-mode does not apply in renders) */
const GR: Record<string, [string, number]> = { warm: ["#ff9a3c", 0.13], night: ["#0d1b3a", 0.42], dusk: ["#5b2a6e", 0.22], fire: ["#ff5a1f", 0.16], cold: ["#9fc6ff", 0.14], sepia: ["#8a6a3c", 0.18], dim: ["#0b0f14", 0.35] };
export const Plate: React.FC<{ n: PlateN; z?: number; cx?: number; cy?: number; grade?: keyof typeof GR; children?: React.ReactNode }> = ({ n, z = 1, cx = 960, cy = 1080, grade, children }) => {
  const src = staticFile(`usd/bg/${n}.${/^\d/.test(n) ? "svg" : "jpg"}`);
  return (
    <g>
      <g transform={`translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})`}>
        <SImg href={src} x={0} y={0} width={1920} height={1080} preserveAspectRatio="none" />
        {children}
      </g>
      {grade && <rect width={1920} height={1080} fill={GR[grade][0]} opacity={GR[grade][1]} />}
    </g>
  );
};

/** soft light pool (lamp / window / fire glow) */
export const Glow: React.FC<{ x: number; y: number; r: number; c?: string; o?: number; id: string; flicker?: boolean }> = ({ x, y, r, c = "#ffd27a", o = 0.5, id, flicker }) => {
  const f = useCurrentFrame();
  const k = flicker ? 0.85 + 0.15 * Math.sin(f * 0.9) * Math.sin(f * 0.37 + 1) : 1;
  return (
    <g>
      <defs><radialGradient id={`gl-${id}`}><stop offset="0" stopColor={c} stopOpacity={o * k} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs>
      <circle cx={x} cy={y} r={r} fill={`url(#gl-${id})`} />
    </g>
  );
};
/** dark vignette for mood */
export const Vig: React.FC<{ o?: number; id?: string }> = ({ o = 0.45, id = "v" }) => (
  <g>
    <defs><radialGradient id={`vg-${id}`} cx="50%" cy="50%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={o} /></radialGradient></defs>
    <rect width={1920} height={1080} fill={`url(#vg-${id})`} />
  </g>
);

/** character: VChar with the medium-shot height by default */
export const C: React.FC<Omit<VCProps, "h"> & { h?: number }> = ({ h = PH, ...p }) => <VChar h={h} {...p} />;
/** face centre on screen of a character standing at (x, y) with height h (camera targets) */
export const face = (x: number, y: number, h = PH): [number, number] => [x, y - h * 0.8];

/** Quill as the narrator: beak on the VO by default (talk={false} while a character speaks). */
export const Q: React.FC<Omit<React.ComponentProps<typeof Quill>, "h"> & { h?: number }> = ({ talk = true, h = QH, ...p }) => <Quill talk={talk} h={h} {...p} />;

/** Quill's slate (scoreboard poses): screen box of the chalk area. Pose canvas units measured from the 2048 px PNG. */
const SLATE: Record<string, { c: [number, number]; w: number; h: number; box: [number, number, number, number] }> = {
  scoreboard_facing_left: { c: [977, 1550], w: 464, h: 279, box: [518, 606, 1526, 1884] },
  scoreboard_celebration: { c: [951, 1498], w: 434, h: 264, box: [396, 589, 1648, 1884] },
};
export const slate = (pose: string, x: number, y: number, h: number, flip = false) => {
  const S = SLATE[pose], [bx0, by0, bx1, by1] = S.box, s = h / (by1 - by0), cx = (bx0 + bx1) / 2;
  return { x: x + (flip ? -1 : 1) * (S.c[0] - cx) * s, y: y - (by1 - S.c[1]) * s, w: S.w * s, h: S.h * s };
};
/** The counter: Quill holds his slate, the chalk number flips from `from` to `to` on `at` (old number wiped, new one
 * pops 0.6 -> 1.1 -> 1 in 6 f). The narrator literally says "Counter, N": the slate IS the counter (a prop, no caption). */
export const Counter: React.FC<{ x: number; y: number; h: number; from: number; to: number; at: number; pose?: "scoreboard_facing_left" | "scoreboard_celebration"; flip?: boolean; talk?: boolean }> =
  ({ x, y, h, from, to, at, pose = "scoreboard_facing_left", flip, talk = true }) => {
    const f = useCurrentFrame();
    const S = slate(pose, x, y, h, flip);
    const v = f < at ? from : to;
    const n = Number.isInteger(v) ? String(v) : `${Math.floor(v)}\u00bd`;
    const k = f < at ? 1 : interpolate(f - at, [0, 3, 6], [0.6, 1.12, 1], { ...CL, easing: Easing.out(Easing.quad) });
    const wipe = f >= at - 4 && f < at ? (at - f) / 4 : 0;
    return (
      <g>
        <Q pose={pose} x={x} y={y} h={h} flip={flip} talk={talk} />
        <g transform={`translate(${S.x} ${S.y + S.h * 0.08}) scale(${k})`}>
          <text x={0} y={S.h * 0.3} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={S.h * (n.length > 2 ? 0.64 : 0.86)} fill="#f4f1ea" opacity={1 - wipe * 0.8}>{n}</text>
        </g>
        {f >= at && f < at + 8 && [0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2, r = S.h * (0.55 + (f - at) * 0.06);
          return <line key={i} x1={S.x + Math.cos(a) * r * 0.8} y1={S.y + Math.sin(a) * r * 0.8} x2={S.x + Math.cos(a) * r} y2={S.y + Math.sin(a) * r} stroke="#ffe27a" strokeWidth={5} strokeLinecap="round" />;
        })}
      </g>
    );
  };

const outline = "-3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 3px 3px 0 #000, 0 3px 0 #000, 0 -3px 0 #000, 3px 0 0 #000, -3px 0 0 #000, 0 8px 16px rgba(0,0,0,0.55)";
/** Name card: the NAME only (user rule), on the left half, over empty space; the named person stands right of centre. */
export const Name: React.FC<{ name: string; at?: number; until?: number; side?: "left" | "right" }> = ({ name, at = 0, until, side = "left" }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  const s = interpolate(f - at, [0, 3, 6], [0.7, 1.06, 1], { ...CL, easing: Easing.out(Easing.quad) });
  const w = name.split(" "), mid = Math.ceil(w.length / 2);
  const lines = w.length > 2 ? [w.slice(0, mid).join(" "), w.slice(mid).join(" ")] : w.length === 2 ? w : [name];
  return (
    <div style={{ position: "absolute", top: 0, bottom: 0, [side]: 100, width: 820, display: "flex", flexDirection: "column", justifyContent: "center",
      alignItems: side === "left" ? "flex-start" : "flex-end", transform: `scale(${s})`, transformOrigin: side === "left" ? "0% 50%" : "100% 50%" }}>
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: l.length > 9 ? 92 : 108, lineHeight: 1.02, color: "#fff", textShadow: outline, textTransform: "uppercase", whiteSpace: "nowrap" }}>{l}</div>
      ))}
    </div>
  );
};

/* ---------------------------------------------------------------- props (drawn in the pack's flat ink style) */
const ST = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** pop-in wrapper: scales 0 -> 1.1 -> 1 over 9 f from `at` (about the prop's own centre) */
export const Pop: React.FC<{ at?: number; x: number; y: number; s?: number; rot?: number; until?: number; drop?: boolean; children: React.ReactNode }> = ({ at = 0, x, y, s = 1, rot = 0, until, drop, children }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  const d = f - at;
  if (drop) {
    const yy = interpolate(d, [0, 8], [-700, 0], { ...CL, easing: Easing.in(Easing.quad) });
    const sq = d >= 8 && d < 12 ? 1 - Math.sin(((d - 8) / 4) * Math.PI) * 0.08 : 1;
    return <g transform={`translate(${x} ${y + yy}) rotate(${rot}) scale(${s} ${s * sq})`}>{children}</g>;
  }
  const k = interpolate(d, [0, 5, 9], [0, 1.12, 1], { ...CL, easing: Easing.out(Easing.quad) });
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * k})`}>{children}</g>;
};
/** paper ballot with a tick (centre origin, ~90 x 120) */
export const Ballot: React.FC<{ tick?: boolean }> = ({ tick = true }) => (
  <g>
    <rect x={-45} y={-60} width={90} height={120} rx={4} fill="#f6f0e3" {...ST} />
    {[-30, -8, 14].map((y) => <rect key={y} x={-30} y={y} width={14} height={14} fill="#fff" stroke={INK} strokeWidth={3} />)}
    {[-23, -1, 21].map((y) => <line key={y} x1={-8} y1={y} x2={30} y2={y} stroke="#9a8f7c" strokeWidth={4} strokeLinecap="round" />)}
    {tick && <path d="M-30 -23 l6 7 l12 -16" fill="none" stroke="#3a8a3a" strokeWidth={5} strokeLinecap="round" />}
  </g>
);
export const BallotBox: React.FC = () => (
  <g>
    <path d="M-90 -40 L90 -40 L80 90 L-80 90 Z" fill="#8a5a3a" {...ST} />
    <rect x={-100} y={-62} width={200} height={26} rx={4} fill="#a56d47" {...ST} />
    <rect x={-40} y={-55} width={80} height={10} rx={4} fill={INK} />
    <rect x={-50} y={0} width={100} height={46} rx={4} fill="#c79a6b" stroke={INK} strokeWidth={3} />
  </g>
);
/** gavel (head centre origin) */
export const Gavel: React.FC<{ a?: number }> = ({ a = 0 }) => (
  <g transform={`rotate(${a})`}>
    <rect x={-8} y={-6} width={140} height={14} rx={6} fill="#8a5a3a" {...ST} />
    <rect x={-40} y={-36} width={56} height={72} rx={10} fill="#6b4226" {...ST} />
    <rect x={-44} y={-28} width={64} height={10} fill="#d8b46a" stroke={INK} strokeWidth={3} />
    <rect x={-44} y={18} width={64} height={10} fill="#d8b46a" stroke={INK} strokeWidth={3} />
  </g>
);
/** gavel strike: rises then slams at `at` (onto y=0), with impact ticks */
export const GavelHit: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 1 }) => {
  const f = useCurrentFrame();
  const a = f < at - 6 ? -40 : f < at ? interpolate(f, [at - 6, at], [-40, 0], { easing: Easing.in(Easing.quad) }) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-90} y={30} width={180} height={26} rx={8} fill="#7a4b2c" {...ST} />
      <g transform={`translate(70 0) rotate(${a} 60 0) translate(-70 0)`}><Gavel /></g>
      {f >= at && f < at + 6 && [-1, 1].map((d) => <path key={d} d={`M${d * 50} 10 l${d * 30} -24 M${d * 56} 26 l${d * 40} -6`} stroke="#ffe27a" strokeWidth={6} strokeLinecap="round" />)}
    </g>
  );
};
/** wall calendar page: big number + small word (centre origin ~170 x 200) */
export const Cal: React.FC<{ big: string; small?: string; red?: boolean }> = ({ big, small = "", red }) => (
  <g>
    <rect x={-85} y={-100} width={170} height={200} rx={8} fill="#f6f0e3" {...ST} />
    <rect x={-85} y={-100} width={170} height={52} rx={8} fill={red ? "#c8372d" : "#3c5a8a"} {...ST} />
    {[-50, 0, 50].map((x) => <circle key={x} cx={x} cy={-100} r={8} fill="#cfc6b4" stroke={INK} strokeWidth={3} />)}
    <text y={-62} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={30} fill="#fff" dominantBaseline="middle">{small}</text>
    <text y={36} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={big.length > 4 ? 42 : big.length > 3 ? 58 : 92} fill={INK} dominantBaseline="middle">{big}</text>
  </g>
);
/** clock face; hands advance from h0 to h1 hours between f0 and f1 */
export const Clock: React.FC<{ h0?: number; h1?: number; f0?: number; f1?: number; r?: number }> = ({ h0 = 9, h1 = 9, f0 = 0, f1 = 1, r = 80 }) => {
  const f = useCurrentFrame();
  const hr = interpolate(f, [f0, f1], [h0, h1], CL);
  const ha = (hr / 12) * 360, ma = (hr % 1) * 360;
  return (
    <g>
      <circle r={r} fill="#f6f0e3" {...ST} strokeWidth={5} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-r * 0.82} x2={0} y2={-r * 0.7} stroke={INK} strokeWidth={4} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-r * 0.45} stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.7} stroke={INK} strokeWidth={4} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r={6} fill={INK} />
    </g>
  );
};
/** stack of banknotes (bottom-centre origin); `n` bills */
export const Money: React.FC<{ n?: number; w?: number }> = ({ n = 5, w = 150 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${(i % 2) * 6 - 3} ${-i * 16})`}>
        <rect x={-w / 2} y={-18} width={w} height={18} rx={3} fill="#8fbf7a" {...ST} strokeWidth={3} />
        <rect x={-w * 0.12} y={-18} width={w * 0.24} height={18} fill="#cfe5c0" stroke={INK} strokeWidth={2} />
      </g>
    ))}
  </g>
);
export const MoneyBag: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-60 60 C-90 20 -70 -30 -25 -45 L-35 -70 L35 -70 L25 -45 C70 -30 90 20 60 60 Z" fill="#c9a56a" {...ST} />
    <path d="M-30 -48 Q0 -38 30 -48" fill="none" stroke={INK} strokeWidth={4} />
    <text y={30} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={54} fill="#3f7a35">$</text>
  </g>
);
/** price tag on a string (top = string end) */
export const PriceTag: React.FC<{ txt: string }> = ({ txt }) => (
  <g>
    <line x1={0} y1={0} x2={0} y2={30} stroke={INK} strokeWidth={3} />
    <g transform="translate(0 30) rotate(-8)">
      <path d="M-46 0 L46 0 L58 22 L46 44 L-46 44 Z" fill="#f3d36b" {...ST} strokeWidth={3} />
      <circle cx={-34} cy={22} r={5} fill="#fff" stroke={INK} strokeWidth={2} />
      <text x={8} y={33} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={27} fill={INK}>{txt}</text>
    </g>
  </g>
);
/** newspaper (centre origin) */
export const Paper: React.FC<{ title: string; w?: number }> = ({ title, w = 240 }) => (
  <g>
    <rect x={-w / 2} y={-w * 0.65} width={w} height={w * 1.3} rx={4} fill="#efe8d6" {...ST} />
    <text y={-w * 0.47} textAnchor="middle" fontFamily="Oswald" fontWeight={700} fontSize={w * 0.13} fill={INK}>{title}</text>
    <line x1={-w * 0.42} y1={-w * 0.4} x2={w * 0.42} y2={-w * 0.4} stroke={INK} strokeWidth={3} />
    <rect x={-w * 0.42} y={-w * 0.32} width={w * 0.4} height={w * 0.3} fill="#b9ae96" stroke={INK} strokeWidth={2} />
    {Array.from({ length: 9 }, (_, i) => <line key={i} x1={i < 4 ? w * 0.04 : -w * 0.42} y1={-w * 0.29 + i * w * 0.09 + (i >= 4 ? w * 0.04 : 0)} x2={w * 0.42} y2={-w * 0.29 + i * w * 0.09 + (i >= 4 ? w * 0.04 : 0)} stroke="#9a8f7c" strokeWidth={4} strokeLinecap="round" />)}
  </g>
);
/** jail bars that slam down over a region (x0..x1, y0..y1) at `at` */
export const Bars: React.FC<{ x0: number; x1: number; y0: number; y1: number; at: number }> = ({ x0, x1, y0, y1, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const dy = interpolate(f - at, [0, 5], [-(y1 - y0), 0], { ...CL, easing: Easing.in(Easing.quad) });
  const n = Math.round((x1 - x0) / 70);
  return (
    <g transform={`translate(0 ${dy})`}>
      <rect x={x0} y={y0} width={x1 - x0} height={22} fill="#5d6470" {...ST} />
      <rect x={x0} y={y1 - 22} width={x1 - x0} height={22} fill="#5d6470" {...ST} />
      {Array.from({ length: n + 1 }, (_, i) => <rect key={i} x={x0 + (i * (x1 - x0)) / n - 7} y={y0} width={14} height={y1 - y0} fill="#7b8390" {...ST} strokeWidth={3} />)}
    </g>
  );
};
/** red "?" marks / sweat / anger vein reactions near a head (screen coords) */
export const Sweat: React.FC<{ x: number; y: number; at?: number; s?: number }> = ({ x, y, at = 0, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const d = (f - at) % 40;
  return <path transform={`translate(${x} ${y + d * 0.8}) scale(${s})`} d="M0 -18 C8 -6 12 2 12 8 A12 12 0 0 1 -12 8 C-12 2 -8 -6 0 -18 Z" fill="#8fd3ff" stroke={INK} strokeWidth={3} />;
};
export const Vein: React.FC<{ x: number; y: number; at?: number; s?: number }> = ({ x, y, at = 0, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = 1 + 0.12 * Math.sin((f - at) * 0.8);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} stroke="#d8262b" strokeWidth={6} strokeLinecap="round" fill="none">
      <path d="M-14 -4 Q-6 -6 -4 -14" /><path d="M14 -4 Q6 -6 4 -14" /><path d="M-14 4 Q-6 6 -4 14" /><path d="M14 4 Q6 6 4 14" />
    </g>
  );
};
/** burst ticks (emphasis lines) around a point for 8 f */
export const Burst: React.FC<{ x: number; y: number; at: number; r?: number; c?: string }> = ({ x, y, at, r = 70, c = "#ffe27a" }) => {
  const f = useCurrentFrame();
  if (f < at || f >= at + 9) return null;
  const k = (f - at) / 9;
  return (
    <g stroke={c} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.3; return <line key={i} x1={x + Math.cos(a) * r * (0.8 + k * 0.5)} y1={y + Math.sin(a) * r * (0.8 + k * 0.5)} x2={x + Math.cos(a) * r * (1.15 + k * 0.6)} y2={y + Math.sin(a) * r * (1.15 + k * 0.6)} />; })}
    </g>
  );
};
/** flames on 2s (pack-style flat fire) */
export const Fire: React.FC<{ x: number; y: number; s?: number; seed?: number }> = ({ x, y, s = 1, seed = 0 }) => {
  const f = Math.floor(useCurrentFrame() / 2) + seed;
  const w = (i: number) => Math.sin(f * 1.7 + i * 2.1) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-50 0 C-60 -50 ${-30 + w(1)} -70 ${-20 + w(2)} -120 C0 -80 10 -100 ${10 + w(3)} -150 C30 -100 60 -70 50 0 Z`} fill="#f07a2a" stroke={INK} strokeWidth={4} />
      <path d={`M-28 0 C-32 -30 ${-14 + w(4)} -44 ${-6 + w(5)} -80 C10 -50 30 -40 28 0 Z`} fill="#ffd04a" />
    </g>
  );
};
/** smoke puffs rising */
export const Smoke: React.FC<{ x: number; y: number; s?: number; n?: number; c?: string }> = ({ x, y, s = 1, n = 5, c = "#5b5450" }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: n }, (_, i) => {
        const t = ((f + i * 23) % 110) / 110;
        return <circle key={i} cx={Math.sin(i * 2 + t * 3) * 30 + t * 40} cy={-t * 320} r={40 + t * 70} fill={c} opacity={0.75 * (1 - t)} />;
      })}
    </g>
  );
};
/** ice cube */
export const Ice: React.FC<{ s?: number; r?: number }> = ({ s = 1, r = 0 }) => (
  <g transform={`rotate(${r}) scale(${s})`}>
    <rect x={-26} y={-26} width={52} height={52} rx={9} fill="#d9f2ff" stroke="#4a7fa6" strokeWidth={4} />
    <path d="M-14 -14 L4 -14" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </g>
);
/** empty chair (senate seat), bottom-centre origin */
export const Chair: React.FC<{ c?: string }> = ({ c = "#8a2f2f" }) => (
  <g>
    <rect x={-60} y={-230} width={120} height={150} rx={22} fill={c} {...ST} />
    <rect x={-74} y={-96} width={148} height={34} rx={10} fill={c} {...ST} />
    <rect x={-66} y={-64} width={12} height={64} fill="#5a3a22" {...ST} strokeWidth={3} />
    <rect x={54} y={-64} width={12} height={64} fill="#5a3a22" {...ST} strokeWidth={3} />
    {[-40, 0, 40].map((x) => <circle key={x} cx={x} cy={-210} r={5} fill="#e0b85a" />)}
  </g>
);
/** a framed paper (appointment / certificate) */
export const Doc: React.FC<{ seal?: boolean; w?: number }> = ({ seal = true, w = 150 }) => (
  <g>
    <rect x={-w / 2} y={-w * 0.65} width={w} height={w * 1.3} rx={4} fill="#f6f0e3" {...ST} />
    {Array.from({ length: 6 }, (_, i) => <line key={i} x1={-w * 0.35} y1={-w * 0.45 + i * w * 0.15} x2={w * 0.35} y2={-w * 0.45 + i * w * 0.15} stroke="#9a8f7c" strokeWidth={4} strokeLinecap="round" />)}
    {seal && <circle cx={w * 0.22} cy={w * 0.45} r={w * 0.13} fill="#c8372d" stroke={INK} strokeWidth={3} />}
  </g>
);
/** state tile (two letters) for the 50-state grid */
export const Tile: React.FC<{ t: string; c?: string }> = ({ t, c = "#c8372d" }) => (
  <g>
    <rect x={-46} y={-46} width={92} height={92} rx={14} fill={c} {...ST} />
    <text y={14} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={40} fill="#fff">{t}</text>
  </g>
);
export const STATES = "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");
/** Ramp opacity */
export const Fade: React.FC<{ at: number; frames: number; from?: number; to?: number; children: React.ReactNode }> = ({ at, frames, from = 0, to = 1, children }) => {
  const o = interpolate(useCurrentFrame(), [at, at + frames], [from, to], CL);
  return <g opacity={o}>{children}</g>;
};
/** slide a group by (dx, dy) between f0 and f1 */
export const Move: React.FC<{ f0: number; f1: number; dx?: number; dy?: number; children: React.ReactNode; ease?: boolean }> = ({ f0, f1, dx = 0, dy = 0, children, ease = true }) => {
  const p = interpolate(useCurrentFrame(), [f0, f1], [0, 1], { ...CL, easing: ease ? Easing.inOut(Easing.cubic) : undefined });
  return <g transform={`translate(${dx * p} ${dy * p})`}>{children}</g>;
};
