import React from "react";
import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SImg } from "../Thanksgiving3/Kit";
import { type Exp, HC, type HCProps, meta } from "../HATE/HC";
import { Pr, Shadow } from "../HATE/HKit";
import { G } from "../HATE/Set";
import ARMY from "./army.json";
import { Dust, Shot1 } from "./PKit";

/** The armies of the film: real sheet characters that march in step, run, kneel, aim, fire with a kick and smoke, load a cannon, and fall. */
export const BR = "British_Regular_1755", BG5 = "British_Grenadier_1755", VP = "Virginia_Provincial_1755", FR = "French_Regular_1755", CM = "Canadian_Militia_1755", EW = "Eastern_Woodlands_Ally_1755", CR = "Continental_Rifleman_1776", VC = "Virginia_Continental_1776", CA = "Continental_Artillery_1776", HA = "Hessian_Artillery_1776", HF = "Hessian_Fusilier_1776", HG = "Hessian_Rall_Grenadier_1776", MX = "Mexican_Infantryman_1847", UN = "Union_Infantryman", CF = "Confederate_Infantryman";
type L = { f: string; x: number; y: number; w: number; h: number; pivot?: [number, number] };
type AP = { W: number; H: number; ground: number; s: number; cx: number; body: L; legs?: (L & { pivot: [number, number]; len: number })[]; rest?: L[]; f?: string; muz?: [number, number] };
const A = ARMY as unknown as Record<string, Record<"1" | "2", AP>>;
export type Do = "stand" | "march" | "run" | "aim" | "fire" | "fall";
export type Acts = [number, Do][];
const GUN: Record<string, string | undefined> = { [CR]: "musketc", [VC]: "musketc", [CA]: undefined, [HA]: undefined, [UN]: "riflea", [CF]: "rifleb" };
const im = (l: L) => <SImg href={staticFile(l.f)} x={l.x} y={l.y} width={l.w} height={l.h} />;
const Ln = (c: string) => { const m = meta(c, 0); return Math.max(...m.limbs.filter((l) => l.kind === "leg").map((l) => m.ground - l.pivot[1])); };
export const marchV = (c: string, k: number) => (2 * Ln(c) * Math.sin((24 * Math.PI) / 180) * k) / 13;
export const jogV = (c: string, k: number) => (2 * Ln(c) * Math.sin((36 * Math.PI) / 180) * k) / 7.5;
export const runV = (c: string, k: number) => { const p = A[c]?.[1]; if (!p) return jogV(c, k); return (2 * Math.max(...p.legs!.map((l) => l.len)) * Math.sin((36 * Math.PI) / 180) * k * p.s) / 7; };

export const Sol: React.FC<{ c: string; x: number; y?: number; k?: number; flip?: boolean; acts?: Acts; ph?: number; e?: HCProps["e"]; act?: HCProps["act"]; gun?: boolean; at?: number; until?: number; shadow?: boolean; blink?: boolean; /** fallen men keep the near arm on the body (someone stands right behind) */ low?: boolean; /** px the lying body rises so the big head stays inside the frame */ lift?: number }> = ({ c, x, y = G, k = 0.5, flip, acts = [[0, "stand"]], ph = 0, e = "n", act = "DE", gun = true, at = -1e9, until = 1e9, shadow = true, blink = false, low, lift = 0 }) => {
  const f = useCurrentFrame(); if (f < at || f >= until) return null;
  const d = flip ? -1 : 1; let i = 0, X = x;
  for (let j = 1; j < acts.length && f >= acts[j][0]; j++) { const n = acts[j][0] - acts[j - 1][0], w = acts[j - 1][1]; X += w === "march" ? d * marchV(c, k) * n : w === "run" ? d * runV(c, k) * n : 0; i = j; }
  const [t0, w] = acts[i], t = Math.max(0, f - t0), g = GUN[c] ?? (c in GUN ? undefined : "musketb"), mus = gun && g ? <Pr n={g} x={34} y={-84} w={545} rot={-58} /> : undefined;
  if (w === "stand" || w === "march") return <g>{shadow && <Shadow x={X + (w === "march" ? d * marchV(c, k) * t : 0)} y={y} r={230 * k} />}<HC c={c} x={X} y={y} k={k} flip={flip} at={t0} walk={w === "march" ? d : 0} carry={!!mus} ph={ph} e={e} act={act} hold={{ f: mus }} blink={blink} /></g>;
  if (w === "fall") {
    const q = Easing.in(Easing.quad)(Math.min(1, t / 9)), b = t > 9 && t < 14 ? Math.sin(((t - 9) / 5) * Math.PI) * 4 : 0;
    return <g>{shadow && <Shadow x={X - d * 330 * k * q} y={y - lift * q} r={(230 + 250 * q) * k} />}{mus && <g transform={`translate(${X + d * (60 + 130 * Math.min(1, t / 8)) * k} ${y - (420 * (1 - Math.min(1, t / 8) ** 2) + 26) * k}) rotate(${d * (-58 + 62 * Math.min(1, t / 8))}) scale(${d * k} ${k})`}><Pr n={g!} x={0} y={0} w={545} /></g>}
      <HC c={c} x={X} y={y - (104 * k + lift) * q} k={k} flip={flip} at={t0} lean={-d * (84 * q - b)} act={t < 7 ? "UU" : low ? "SD" : "SS"} e="ouch" blink={false} /><Dust x={X - d * 420 * k} y={y + 10} at={t0 + 9} s={k * 0.9} n={4} life={20} /></g>;
  }
  if (w === "run" && !A[c]?.[1]) return <g>{shadow && <Shadow x={X + d * jogV(c, k) * t} y={y} r={230 * k} />}<HC c={c} x={X} y={y - Math.abs(Math.sin(((t / 15) * 2 + ph / Math.PI) * Math.PI)) * 14 * k} k={k} flip={flip} at={t0} walk={d} jog carry={!!mus} ph={ph} e={e} act={act} hold={{ f: mus }} blink={false} /></g>;
  if (w === "run") {
    const p = A[c][1], s = k * p.s, a = ((t + ph * 2.2) / 14) * 2 * Math.PI, u = (1 - Math.cos(a)) / 2, up = Math.abs(Math.sin(a)) * 24, Y = X + d * runV(c, k) * t;
    return <g>{shadow && <Shadow x={Y} y={y} r={240 * k} />}<g transform={`translate(${Y} ${y - up * s}) scale(${d * s} ${s}) translate(${-p.cx} ${-p.ground})`}>
      {p.legs!.map((l, j) => <g key={l.f} transform={`rotate(${(j ? 58 : -62) * u} ${l.pivot[0]} ${l.pivot[1]})`}><path d={`M ${l.pivot[0]} ${l.pivot[1] + 4} L ${p.cx + (l.pivot[0] - p.cx) * 0.8} ${l.pivot[1] - 40}`} stroke="#0c0b0c" strokeWidth={20} strokeLinecap="round" />{im(l)}</g>)}{p.rest?.map((l) => <React.Fragment key={l.f}>{im(l)}</React.Fragment>)}
      <g transform={`rotate(${Math.sin(a) * 1.6} ${p.cx} ${p.legs![0].pivot[1]})`}>{im(p.body)}</g></g></g>;
  }
  if (!A[c]?.[2]) { // no kneeling drawing on the sheet: stands behind the sights, both hands on the musket
    const kick = w === "fire" ? interpolate(t, [0, 1, 10], [0, 1, 0], { extrapolateRight: "clamp" }) : 0;
    return <g>{shadow && <Shadow x={X} y={y} r={230 * k} />}<g transform={`rotate(${-d * kick * 5} ${X} ${y})`}><HC c={c} x={X - d * kick * 22 * k} y={y} k={k} flip={flip} at={t0 - 30} e={e} act="JQ" lean={d * 2} blink={false} hold={{ f: <><Pr n={g ?? "musketb"} x={-10} y={6} w={600} />{w === "fire" && <Shot1 x={295} y={-16} at={t0} s={1.75} />}</> }} /></g></g>;
  }
  // aim, fire: kneeling behind the sights exactly as drawn; the shot kicks the whole man back
  const p = A[c][2], s = k * p.s, kick = w === "fire" ? interpolate(t, [0, 1, 10], [0, 1, 0], { extrapolateRight: "clamp" }) : 0, [mx, my] = p.muz!, wx = X + d * (mx - p.cx) * s, wy = y - (p.ground - my) * s;
  return <g>{shadow && <Shadow x={X} y={y} r={300 * k} />}<g transform={`translate(${X - d * kick * 26 * k} ${y}) rotate(${-d * kick * 3.5}) scale(${d * s} ${s * (1 + Math.sin((f + x) / 12) * 0.006)}) translate(${-p.cx} ${-p.ground})`}><SImg href={staticFile(p.f!)} x={0} y={0} width={p.W} height={p.H} /></g>
    {w === "fire" && <Shot1 x={wx} y={wy} at={t0} s={k * 1.75} flip={flip} />}</g>;
};
/** ranks, back to front; `c` = the faces that take turns, `acts` for the i-th man */
export type Rank = { c: string | string[]; y: number; k: number; x: number; gap: number; n: number; flip?: boolean; acts?: Acts | ((i: number) => Acts); e?: Exp | ((i: number) => Exp); act?: string; gun?: boolean; low?: boolean };
export const Ranks: React.FC<{ r: Rank[]; /** first frame of the marching (shot parts that start later) */ from?: number }> = ({ r, from = 0 }) => <>{r.map((q, j) => Array.from({ length: q.n }, (_, i) => { const cs = Array.isArray(q.c) ? q.c : [q.c]; return <Sol key={`${j}-${i}`} c={cs[(i + j) % cs.length]} x={q.x + i * q.gap} y={q.y + ((i * 7 + j * 3) % 3) * 4 * q.k} k={q.k} flip={q.flip} acts={((typeof q.acts === "function" ? q.acts(i) : q.acts) ?? [[0, "stand"]]).map(([t, w], n) => [n ? t : t + from, w] as Acts[number])} ph={((i * 3 + j * 5) % 4) * 0.35} e={typeof q.e === "function" ? q.e(i) : q.e} act={q.act} gun={q.gun} low={q.low} />; }))}</>;
