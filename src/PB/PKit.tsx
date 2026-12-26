import React from "react";
import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SImg } from "../Thanksgiving3/Kit";
import { MONTSERRAT } from "../fonts";
import { eyes, HC, type HCProps, meta } from "../HATE/HC";
import { Blast, Hand, INK, On, pop, Pr, Shadow } from "../HATE/HKit";
import { G, K } from "../HATE/Set";
import PR from "../HATE/props.json";
import RIGS from "./rigs.json";

/** Set pieces of "Presidents Who Almost Died in Battle": riders, marching redcoats, scoreboard, horse tally, date tag, musket balls, dust, parapet. */
export const GW = "George_Washington_1755", MON = "James_Monroe_1776", BOY = "Andrew_Jackson_Boy", AJ81 = "Andrew_Jackson_1781", AJ15 = "Andrew_Jackson_1815", BRA = "Edward_Braddock", KG2 = "King_George_II", RIK = "Doctor_John_Riker", HES = "Hessian_Artilleryman", ROB = "Robert_Jackson", OFF = "British_Officer_1781", LIN = "Abraham_Lincoln_1864", SUR = "Union_Surgeon", BUSH = "George_HW_Bush_1944", SHA = "Shawnee_Warrior", MONP = "James_Monroe";
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const T = { fontFamily: MONTSERRAT, fontWeight: 800, textAnchor: "middle" as const };
type Rig = { W: number; H: number; legs: { k: string; x: number; y: number; w: number; h: number; px: number; py: number; a: number; ph: number }[] };
const R = RIGS as unknown as Record<string, Rig>, ratio = PR as Record<string, number>;
/** prop standing on the floor line y */
export const PrB: React.FC<Omit<React.ComponentProps<typeof Pr>, "y"> & { y?: number }> = ({ y = G, ...p }) => <Pr {...p} y={y - (p.w * ratio[p.n]) / 2} />;
const Puppet: React.FC<{ n: string; t: number; amp: number }> = ({ n, t, amp }) => { const o = R[n]; return <>{o.legs.map((l) => <g key={l.k} transform={`rotate(${l.a * amp * Math.sin(t + l.ph)} ${l.px} ${l.py})`}><SImg href={staticFile(`hate/pr/${n}_${l.k}.webp`)} x={l.x} y={l.y} width={l.w} height={l.h} /></g>)}<SImg href={staticFile(`hate/pr/${n}_o.webp`)} x={0} y={0} width={o.W} height={o.H} /></>; };

/** horse with a rider in the saddle; keys = [frame, x]; down = frame the horse is shot from under him (dust hides the fall) */
const SAD: Record<string, { s: [number, number]; r: [number, number]; W: number; H: number }> = { gbrown: { s: [790, 372], r: [872, 655], W: 1576, H: 1100 }, ggrey: { s: [780, 382], r: [835, 668], W: 1518, H: 1084 }, hbrown: { s: [596, 392], r: [632, 700], W: 1311, H: 1186 }, hgrey: { s: [585, 402], r: [630, 706], W: 1313, H: 1184 } };
export const Rider: React.FC<{ n: keyof typeof SAD; keys: [number, number][]; y?: number; s?: number; k?: number; flip?: boolean; at?: number; down?: number; c?: string; e?: HCProps["e"]; act?: HCProps["act"]; hold?: HCProps["hold"]; children?: React.ReactNode }> = ({ n, keys, y = G, s = 0.55, k = 0.5, flip, at = 0, down = 1e9, c = GW, e = "n", act = "HE", hold, children }) => {
  const f = useCurrentFrame(); if (f < at || f > down + 9) return null;
  const h = SAD[n], x = keys.length > 1 ? interpolate(f, keys.map((q) => q[0]), keys.map((q) => q[1]), CL) : keys[0][1], run = n[0] === "g", t = (f - at) * 0.78, up = run ? -Math.abs(Math.sin(t * 0.5 + 0.6)) * 20 : 0, d = Math.max(0, f - down), q = Math.min(1, d / 8);
  const m = meta(c, 0), hip = m.limbs.find((l) => l.kind === "leg")!.pivot[1], W = h.W, sx = h.s[0] - W / 2, sy = h.s[1] - h.H, lw = (21 * k) / s;
  return <g>{d === 0 && <Shadow x={x} y={y} r={W * s * 0.36} />}<g transform={`translate(${x} ${y + up + q * 120}) scale(${flip ? -1 : 1} 1) rotate(${run ? Math.sin(t) * 1.6 : 0}) rotate(${q * 30} ${W * s * 0.3} 0)`}>
    <g transform={`scale(${s}) translate(${-W / 2} ${-h.H})`}>{run ? <Puppet n={n} t={t} amp={1} /> : <SImg href={staticFile(`hate/pr/${n}.webp`)} x={0} y={0} width={W} height={h.H} />}
      <path d={`M ${h.s[0] + 26} ${h.s[1] + 8} Q ${h.s[0] + 176} ${h.s[1] + 96} ${h.r[0] + 34} ${h.r[1] - 118} L ${h.r[0]} ${h.r[1] + 24} L ${h.r[0] + 70} ${h.r[1] + 30}`} fill="none" stroke={INK} strokeWidth={lw} strokeLinecap="round" strokeLinejoin="round" /></g>
    <HC c={c} x={sx * s + 6} y={sy * s + 6 + (m.ground - hip) * k} k={k} legs={false} e={e} act={act} hold={hold} lean={run ? 4 : 0}>{children}</HC></g></g>;
};
export const Horse: React.FC<{ n: string; x: number; y?: number; w: number; flip?: boolean }> = ({ n, x, y = G, w, flip }) => <><Shadow x={x} y={y} r={w * 0.36} /><PrB n={n} x={x} y={y} w={w} flip={flip} /></>;

/** one redcoat of the column: legs swing about the hip, v = px per frame keeps the feet planted */
const RH = R.redcoat.H, RW = R.redcoat.W;
export const redV = (h: number) => (2 * 190 * 0.2588 * (h / RH)) / 12;
export const Red: React.FC<{ x: number; y: number; h: number; ph?: number; walk?: boolean; flip?: boolean; fall?: number; from?: number; stop?: number }> = ({ x, y, h, ph = 0, walk, flip, fall = 1e9, from = 0, stop = 1e9 }) => {
  const f = useCurrentFrame(), s = h / RH, on = walk && f < Math.min(fall, stop), t = ((f - from) * 2 * Math.PI) / 24 + ph, q = Math.min(1, Math.max(0, f - fall) / 6), a = q * q * -86, X = x + (walk ? (flip ? -1 : 1) * redV(h) * (Math.min(f, fall, stop) - from) : 0);
  return <g><Shadow x={X} y={y} r={h * (0.2 + q * 0.2)} /><g transform={`translate(${X} ${y - (on ? Math.abs(Math.cos(t)) * 5 * s * 1.6 : 0)}) scale(${flip ? -s : s} ${s}) rotate(${a}) translate(${-RW * 0.55} ${-RH + 6 - q * 40})`}><Puppet n="redcoat" t={t} amp={on ? 1 : 0.12} /></g></g>;
};
/** rows of redcoats: rows = [y, height, first x, gap, n] back to front; fall = {"row-i": frame} */
export const Column2: React.FC<{ rows: [number, number, number, number, number][]; walk?: boolean; flip?: boolean; fall?: Record<string, number>; from?: number; stop?: number }> = ({ rows, walk, flip, fall = {}, from, stop }) => <>{rows.map(([y, h, x0, gap, n], r) => Array.from({ length: n }, (_, i) => <Red key={`${r}-${i}`} x={x0 + i * gap} y={y} h={h} ph={(r * 1.7 + i * Math.PI) % 6.28} walk={walk} flip={flip} fall={fall[`${r}-${i}`]} from={from} stop={stop} />))}</>;

/** the running score, on the pack's own wooden board; n = [frame, number][] */
export const Score2: React.FC<{ x: number; y: number; w: number; n: [number, number][]; drop?: number }> = ({ x, y, w, n, drop }) => {
  const f = useCurrentFrame(), s = w / 1961, H = 1961 * ratio.scoreb; if (drop !== undefined && f < drop) return null;
  const t0 = drop === undefined ? 99 : f - drop, dy = -900 * (1 - Math.min(1, t0 / 6)) ** 2 + (t0 > 6 && t0 < 14 ? -Math.abs(Math.sin((t0 - 6) * 0.8)) * 14 : 0);
  let i = 0; for (let j = 0; j < n.length; j++) if (f >= n[j][0]) i = j;
  const t = i > 0 ? f - n[i][0] : 99, sy = t < 3 ? 1 - t / 3 : Math.min(1, (t - 3) / 3), v = String(t < 3 ? n[i - 1][1] : n[i][1]).padStart(2, "0");
  return <g transform={`translate(${x} ${y + dy}) scale(${s}) translate(${-1961 / 2} ${-H / 2})`}><SImg href={staticFile("hate/pr/scoreb.webp")} x={0} y={0} width={1961} height={H} />
    <text {...T} x={980} y={296} fontSize={98} fill={INK}>BULLETS THAT MISSED</text><text {...T} x={980} y={414} fontSize={98} fill="#a5151a">A FUTURE PRESIDENT</text>
    {[640, 1348].map((cx, j) => <g key={cx} transform={`translate(${cx} 890) scale(1 ${Math.max(0.03, sy)})`}><text {...T} y={150} fontSize={430} fill={INK}>{v[j]}</text><path d="M -212 0 H 212" stroke={INK} strokeWidth={9} /></g>)}</g>;
};
/** the pack's chalkboard: horses shot under Washington */
export const HTally: React.FC<{ x: number; y: number; w: number; at?: number; strokes: number[] }> = ({ x, y, w, at = 0, strokes }) => {
  const f = useCurrentFrame(); if (f < at) return null; const s = w / 1510;
  return <g transform={`translate(${x} ${y}) scale(${s * (at > 0 ? pop(f - at) : 1)}) translate(-755 -568)`}><SImg href={staticFile("hate/pr/tally.webp")} x={0} y={0} width={1510} height={1136} />{strokes.map((a, i) => f >= a && <g key={i}><clipPath id={`ch${i}-${a}`}><rect x={800} y={260} width={600} height={Math.min(1, (f - a + 1) / 4) * 400} /></clipPath><g clipPath={`url(#ch${i}-${a})`}><SImg href={staticFile("hate/pr/chalk1.webp")} x={849 + i * 135} y={291} width={87} height={321} /></g></g>)}</g>;
};
/** parchment tag with a date */
export const DateTag: React.FC<{ x: number; y: number; t: string; at?: number; until?: number; w?: number; rot?: number }> = ({ x, y, t, at = 0, until = 1e9, w = 760, rot = -3 }) => {
  const f = useCurrentFrame(); if (f < at || f >= until) return null; const s = w / 1871, q = f - at;
  return <g transform={`translate(${x} ${y}) rotate(${rot + Math.sin(q / 5) * 5 * Math.exp(-q / 12)} ${-w * 0.45} 0) scale(${s * (at > 0 ? pop(q) : 1)}) translate(-935 -388)`}><SImg href={staticFile("hate/pr/datetag.webp")} x={0} y={0} width={1871} height={777} /><text {...T} x={1090} y={440} fontSize={Math.min(168, 1330 / (t.length * 0.69))} fill={INK}>{t}</text></g>;
};
/** musket ball crossing the picture: streak and ball */
export const Ball: React.FC<{ y: number; at: number; x0?: number; x1?: number; y1?: number; f?: number; r?: number; len?: number }> = ({ y, at, x0 = -200, x1 = 2120, y1 = y, f: n = 5, r = 11, len = 330 }) => {
  const f = useCurrentFrame(), t = f - at; if (t < 0 || t > n) return null; const p = t / n, d = Math.sign(x1 - x0), a = (Math.atan2(y1 - y, x1 - x0) * 180) / Math.PI;
  return <g transform={`translate(${x0 + (x1 - x0) * p} ${y + (y1 - y) * p}) rotate(${d < 0 ? a - 180 : a})`}><path d={`M 0 ${-r} L ${-d * len} 0 L 0 ${r} Z`} fill="#fff3c4" stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={0.94} /><circle r={r + 3} fill="#3a3d44" stroke={INK} strokeWidth={5} /></g>;
};
/** frayed bullet hole, in drawing coordinates of the coat (child of HC) */
export const Hole: React.FC<{ x: number; y: number; at?: number; r?: number }> = ({ x, y, at = 0, r = 15 }) => { const f = useCurrentFrame(); if (f < at) return null; const p = Array.from({ length: 18 }, (_, i) => { const a = (i * Math.PI) / 9, q = i % 2 ? r * 1.15 : r * (1.75 + ((i * 7) % 3) * 0.12); return `${x + Math.cos(a) * q},${y + Math.sin(a) * q}`; }).join(" "); return <g><polygon points={p} fill="#c9b08a" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><circle cx={x} cy={y} r={r} fill={INK} /></g>; };
/** dust or gun smoke out of the pack's own clouds: pops up, drifts, thins out to nothing by getting smaller (never see-through) */
export const Dust: React.FC<{ x: number; y: number; at: number; s?: number; n?: number; life?: number }> = ({ x, y, at, s = 1, n = 6, life = 26 }) => {
  const f = useCurrentFrame(), t = f - at; if (t < 0 || t > life) return null;
  return <g>{Array.from({ length: n }, (_, i) => { const b = Math.min(1, (t + 1) / 3) * Math.min(1, Math.max(0, (life - t - (i % 3) * 3) / 9)), ox = (i - (n - 1) / 2) * 135 * s, w = (300 + ((i * 53) % 130)) * s * b; return w < 14 ? null : <Pr key={i} n={`smoke${(i % 2) + 1}`} x={x + ox * (1 + t * 0.012)} y={y - (70 + ((i * 47) % 90)) * s - t * (1.4 + (i % 3))} w={w} flip={i % 2 === 1} />; })}</g>;
};
/** muzzle flash with the smoke that hangs after it */
export const Shot1: React.FC<{ x: number; y: number; at: number; s?: number; flip?: boolean }> = ({ x, y, at, s = 1, flip }) => { const f = useCurrentFrame(), t = f - at; if (t < 0 || t > 24) return null; return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{t < 3 && <Pr n="blast" x={60} y={0} w={190 + t * 30} rot={t * 11} />}{t >= 2 && <Pr n="smoke3" x={90 + t * 4} y={-10 - t * 3} w={Math.max(1, 190 * Math.min(1, t / 5) * Math.min(1, (24 - t) / 8))} />}</g>; };
/** bush in the plates' own greens */
export const Bush2: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <Hand><g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={10} strokeLinejoin="round"><path d="M -330 20 C -390 -40 -350 -130 -270 -130 C -270 -220 -150 -250 -100 -190 C -60 -270 70 -270 100 -190 C 170 -240 270 -190 260 -120 C 350 -120 380 -30 320 20 Z" fill="#3f7d32" /><path d="M -270 -20 q 30 -40 66 -10 M -120 -110 q 34 -44 74 -8 M 60 -50 q 34 -44 74 -8 M 180 -90 q 30 -34 60 -4 M -60 -10 q 26 -30 54 -4" fill="none" stroke="#1f4a1c" strokeWidth={9} strokeLinecap="round" /><path d="M -230 -110 q 20 -60 90 -60 M -40 -200 q 40 -34 96 -16" fill="none" stroke="#7fb545" strokeWidth={13} strokeLinecap="round" /></g></Hand>;
/** log wall with an earth top, drawn after the actors: top = y of the edge they stand on */
export const Parapet: React.FC<{ top: number }> = ({ top }) => <Hand><g stroke={INK} strokeWidth={9} strokeLinejoin="round">{Array.from({ length: 23 }, (_, i) => <g key={i}><rect x={-60 + i * 90} y={top + 26} width={90} height={420} fill={["#8d5a30", "#7f4f29", "#96623a", "#855430"][(i * 7) % 4]} /><path d={`M ${-30 + i * 90} ${top + 90 + ((i * 53) % 60)} v ${70 + ((i * 31) % 60)} M ${4 + i * 90} ${top + 150 + ((i * 37) % 50)} v 60`} stroke="#4d2c14" strokeWidth={6} fill="none" /></g>)}<path d={`M -80 ${top + 200} H 2000 V ${top + 236} H -80 Z`} fill="#6f4322" /><path d={`M -80 ${top - 6} ${Array.from({ length: 21 }, (_, i) => `q 25 -10 50 0 t 50 0`).join(" ")} V ${top + 48} ${Array.from({ length: 21 }, () => "q -25 16 -50 0 t -50 0").join(" ")} Z`} fill="#8fb63c" /></g></Hand>;
/** dimension arrow with a caption under it */
export const Span2: React.FC<{ x0: number; x1: number; y: number; t: string; at: number; until?: number }> = ({ x0, x1, y, t, at, until = 1e9 }) => { const f = useCurrentFrame(); if (f < at || f >= until) return null; const p = Math.min(1, (f - at + 1) / 5), m = (x0 + x1) / 2, h = ((x1 - x0) / 2) * p; return <g><Hand><path d={`M ${m - h} ${y} H ${m + h} M ${m - h} ${y - 30} V ${y + 30} M ${m + h} ${y - 30} V ${y + 30}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" /><path d={`M ${m - h} ${y} H ${m + h} M ${m - h} ${y - 30} V ${y + 30} M ${m + h} ${y - 30} V ${y + 30}`} stroke="#ffd23a" strokeWidth={12} fill="none" strokeLinecap="round" /></Hand>{f >= at + 3 && <text {...T} x={m} y={y + 108} fontSize={78} fill="#fff" stroke={INK} strokeWidth={15} strokeLinejoin="round" paintOrder="stroke">{t}</text>}</g>; };
/** gentle rise and fall on water */
export const Bob: React.FC<{ a?: number; r?: number; children: React.ReactNode; ox: number; oy: number }> = ({ a = 9, r = 1.6, ox, oy, children }) => { const f = useCurrentFrame(); return <g transform={`translate(0 ${Math.sin(f / 13) * a}) rotate(${Math.sin(f / 17) * r} ${ox} ${oy})`}>{children}</g>; };
export const SunDisc: React.FC<{ at: number; f: number }> = ({ at, f: n }) => { const f = useCurrentFrame(), p = interpolate(f, [at, at + n], [0, 1], { ...CL, easing: Easing.inOut(Easing.quad) }); return <g transform={`translate(${330 + p * 1280} ${330 - Math.sin(Math.PI * (0.15 + p * 0.7)) * 210})`}><circle r={96} fill="#fff2a8" opacity={0.45} /><circle r={66} fill="#ffd23a" stroke={INK} strokeWidth={9} /></g>; };
/** moves along a list of points; keys in frames */
export const Along: React.FC<{ pts: [number, number][]; at: number; f: number; lag?: number; children: React.ReactNode }> = ({ pts, at, f: n, lag = 0, children }) => { const f = useCurrentFrame(), L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), sum = L.reduce((a, b) => a + b, 0); let d = Math.max(0, interpolate(f, [at, at + n], [0, 1], { ...CL, easing: Easing.inOut(Easing.quad) }) * sum - lag), i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const u = Math.min(1, d / L[i]), [a, b] = [pts[i], pts[i + 1]]; return <g transform={`translate(${a[0] + (b[0] - a[0]) * u} ${a[1] + (b[1] - a[1]) * u})`}>{children}</g>; };
export const Slide: React.FC<{ at: number; f: number; from: [number, number]; to: [number, number]; s0?: number; s1?: number; rot?: [number, number]; until?: number; children: React.ReactNode }> = ({ at, f: n, from, to, s0 = 1, s1 = 1, rot = [0, 0], until = 1e9, children }) => { const f = useCurrentFrame(); if (f < at || f >= until) return null; const p = interpolate(f, [at, at + n], [0, 1], CL); return <g transform={`translate(${from[0] + (to[0] - from[0]) * p} ${from[1] + (to[1] - from[1]) * p}) rotate(${rot[0] + (rot[1] - rot[0]) * p}) scale(${s0 + (s1 - s0) * p})`}>{children}</g>; };
/** card with a president that flips over to a question mark */
export const Card2: React.FC<{ x: number; y: number; n: number; c: string; flipAt: number; w?: number; h?: number }> = ({ x, y, n, c, flipAt, w = 306, h = 400 }) => { const f = useCurrentFrame(), t = f - flipAt, sx = t < 0 ? 1 : t < 3 ? 1 - t / 3 : Math.min(1, (t - 3) / 3), id = `pc${n}`, hat = c === LIN, k = hat ? 0.33 : 0.39, e = eyes(c, 0, 0, 0, k); return <g transform={`translate(${x} ${y}) scale(${Math.max(0.03, sx)} 1)`}>{t < 3 ? <><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill="#fbf6ea" stroke={INK} strokeWidth={10} /><clipPath id={id}><rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 112} rx={8} /></clipPath><rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 112} rx={8} fill="#8fc3dd" stroke={INK} strokeWidth={6} /><g clipPath={`url(#${id})`}><HC c={c} x={-e[0] + (hat ? 0 : 12)} y={-e[1] + (hat ? -2 : -30)} k={k} blink={false} act="DD" e="n" /></g><text {...T} y={h / 2 - 28} fontSize={70} fill="#a5151a">{n}</text></> : <Pr n="qcard" x={0} y={0} w={w * 1.18} />}</g>; };
/** music note */
export const Note2: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => { const f = useCurrentFrame(), t = f - at; if (t < 0 || t > 44) return null; return <g transform={`translate(${x + Math.sin(t / 6) * 16} ${y - t * 2.4}) rotate(${Math.sin(t / 7) * 12}) scale(${pop(t) * Math.min(1, (44 - t) / 6)})`} stroke={INK} strokeLinejoin="round" strokeLinecap="round"><path d="M 0 0 V -92 L 62 -108 V -18" fill="none" strokeWidth={13} /><ellipse cx={-18} cy={2} rx={24} ry={17} fill={INK} transform="rotate(-18)" /><ellipse cx={44} cy={-14} rx={24} ry={17} fill={INK} /></g>; };
/** earth heaped on the grave, trodden flat from `flat` on */
export const Mound: React.FC<{ x: number; y: number; flat: number; f: number }> = ({ x, y, flat, f: n }) => { const f = useCurrentFrame(), p = interpolate(f, [flat, flat + n], [1, 0.08], CL); return <Hand><g transform={`translate(${x} ${y}) scale(1 ${p})`}><path d="M -330 10 C -290 -70 -190 -150 -60 -168 C 90 -186 240 -110 330 10 Z" fill="#7a4a2a" stroke={INK} strokeWidth={10} strokeLinejoin="round" />{p > 0.5 && <path d="M -210 -30 q 22 -18 44 0 M -90 -90 q 26 -20 50 0 M 70 -60 q 24 -18 46 0 M 170 -20 q 20 -16 40 0 M -20 -30 q 20 -16 40 0" fill="none" stroke="#4a2a14" strokeWidth={9} strokeLinecap="round" />}</g></Hand>; };
/** the sword's sweep: pale crescent for five frames */
export const Sweep2: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 1 }) => { const f = useCurrentFrame(), t = f - at; if (t < 0 || t > 5) return null; return <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-26 + t * 9})`}><path d="M -330 -300 C 60 -330 330 -100 330 250 C 230 0 10 -190 -330 -300 Z" fill="#f4f7fb" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>; };
export const White: React.FC<{ at: number }> = ({ at }) => <On at={at} until={at + 2}><rect x={-100} y={-100} width={2120} height={1280} fill="#fff" /></On>;
/** x that puts the eyes of pose b where pose a (standing at x) has them */
export const sameEyes = (c: string, a: number, b: number, x: number, k = K, flip = false) => x + eyes(c, a, x, G, k, flip)[0] - eyes(c, b, x, G, k, flip)[0];
void Blast;

/** a sheet drawing used exactly as drawn (head included): for bent poses where a separate head would show the old jaw behind it. x = left edge, y = bottom */
export const Whole: React.FC<{ f: string; w: number; h: number; x: number; y: number; k: number }> = ({ f, w, h, x, y, k }) => { const t = useCurrentFrame(); return <g transform={`translate(${x} ${y}) scale(${k} ${k * (1 + Math.sin(t / 11) * 0.006)}) translate(0 ${-h})`}><SImg href={staticFile(f)} x={0} y={0} width={w} height={h} /></g>; };
