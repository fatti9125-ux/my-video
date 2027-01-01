import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { type Exp, HC, type HCProps } from "../HATE/HC";
import { Pr, Shadow } from "../HATE/HKit";
import { G } from "../HATE/Set";
import { Dust, Shot1 } from "./PKit";
import { RUNV, WALKV } from "../HATE/V5";

/** The armies of the film: real sheet characters that march in step, run, kneel, aim, fire with a kick and smoke, load a cannon, and fall. */
export const BR = "British_Regular_1755", BG5 = "British_Grenadier_1755", VP = "Virginia_Provincial_1755", FR = "French_Regular_1755", CM = "Canadian_Militia_1755", EW = "Eastern_Woodlands_Ally_1755", CR = "Continental_Rifleman_1776", VC = "Virginia_Continental_1776", CA = "Continental_Artilleryman_1776", HA = "Hessian_Artillery_1776", HF = "Hessian_Fusilier_1776", HG = "Hessian_Rall_Grenadier_1776", MX = "Mexican_Infantryman_1847", UN = "Union_Infantryman", CF = "Confederate_Infantryman";
export type Do = "stand" | "march" | "run" | "aim" | "fire" | "fall";
export type Acts = [number, Do][];
const GUN: Record<string, string | undefined> = { [CR]: "musketc", [VC]: "musketc", [CA]: undefined, [HA]: undefined, [UN]: "riflea", [CF]: "rifleb" };
/** ground speed of the V5 bodies (their planted foot never slides) */
export const marchV = (_c: string, k: number) => WALKV * k;
export const jogV = (_c: string, k: number) => RUNV * k;
export const runV = jogV;
/** the musket levelled in both hands, with the flash at its muzzle */
const Level: React.FC<{ g: string; fire?: number }> = ({ g, fire }) => <><Pr n={g} x={-34} y={2} w={600} />{fire !== undefined && <Shot1 x={271} y={-20} at={fire} s={1.75} />}</>;

export const Sol: React.FC<{ c: string; x: number; y?: number; k?: number; flip?: boolean; acts?: Acts; ph?: number; e?: HCProps["e"]; act?: HCProps["act"]; gun?: boolean; at?: number; until?: number; shadow?: boolean; blink?: boolean; /** fallen men keep the near arm on the body (someone stands right behind) */ low?: boolean; /** px the lying body rises so the big head stays inside the frame */ lift?: number }> = ({ c, x, y = G, k = 0.5, flip, acts = [[0, "stand"]], ph = 0, e = "n", act = "DE", gun = true, at = -1e9, until = 1e9, shadow = true, blink = c.startsWith("WW_"), low, lift = 0 }) => {
  const f = useCurrentFrame(); if (f < at || f >= until) return null;
  const d = flip ? -1 : 1; let i = 0, X = x;
  for (let j = 1; j < acts.length && f >= acts[j][0]; j++) { const n = acts[j][0] - acts[j - 1][0], w = acts[j - 1][1]; X += w === "march" ? d * marchV(c, k) * n : w === "run" ? d * runV(c, k) * n : 0; i = j; }
  const [t0, w] = acts[i], t = Math.max(0, f - t0), g = GUN[c] ?? (c in GUN ? undefined : "musketb"), mus = gun && g ? <Pr n={g} x={34} y={-84} w={545} rot={-58} /> : undefined;
  const from = Array.isArray(act) || typeof act !== "string" ? "DE" : act, before = i > 0 ? acts[i - 1][1] : w, held = before === "aim" || before === "fire" ? "JQ" : from;
  if (w === "march" || w === "run") { const v = w === "run" ? jogV(c, k) : marchV(c, k); return <g>{shadow && <Shadow x={X + d * v * t} y={y} r={230 * k} />}<HC c={c} x={X} y={y} k={k} flip={flip} at={t0} walk={d} jog={w === "run"} carry={!!mus} ph={ph} e={e} act={act} hold={{ f: mus }} blink={w === "run" ? false : blink} /></g>; }
  if (w === "stand") return <g>{shadow && <Shadow x={X} y={y} r={230 * k} />}<HC c={c} x={X} y={y} k={k} flip={flip} at={t0 - 40} ph={ph} e={e} act={i > 0 && typeof act === "string" ? [[t0 - 40, held], [t0, act]] : act} hold={{ f: mus }} blink={blink} /></g>;
  if (w === "fall") {
    const q = Easing.in(Easing.quad)(Math.min(1, t / 10)), b = t > 10 && t < 17 ? Math.sin(((t - 10) / 7) * Math.PI) * 6 : 0;
    return <g>{shadow && <Shadow x={X - d * 330 * k * q} y={y - lift * q} r={(230 + 250 * q) * k} />}{mus && <g transform={`translate(${X + d * (60 + 130 * Math.min(1, t / 8)) * k} ${y - (420 * (1 - Math.min(1, t / 8) ** 2) + 26) * k}) rotate(${d * (-58 + 62 * Math.min(1, t / 8))}) scale(${d * k} ${k})`}><Pr n={g!} x={0} y={0} w={545} /></g>}
      <HC c={c} x={X} y={y - (104 * k + lift) * q} k={k} flip={flip} at={t0 - 20} lean={-d * (84 * q - b)} limp={Math.min(1, t / 11)} act={[[t0 - 20, held], [t0, "UU"], [t0 + 9, low ? "MD" : "MS"]]} e={[[t0 - 20, "n"], [t0, "ouch"]]} blink={false} /><Dust x={X - d * 420 * k} y={y + 10} at={t0 + 10} s={k * 0.9} n={4} life={20} /></g>;
  }
  // aim, fire: down on one knee behind the sights; the shot kicks the whole man back
  let ta = i; while (ta > 0 && (acts[ta - 1][1] === "aim" || acts[ta - 1][1] === "fire")) ta--; const down = ta > 0 ? acts[ta][0] : -99, kick = w === "fire" ? interpolate(t, [0, 1, 4, 14], [0, 1, 0.7, 0], { extrapolateRight: "clamp" }) : 0;
  return <g>{shadow && <Shadow x={X} y={y} r={290 * k} />}<HC c={c} x={X - d * kick * 24 * k} y={y} k={k} flip={flip} at={down - 30} stance="kneel" stanceAt={down} e={e === "n" ? "angry" : e} act={[[down - 30, from], [down, "JQ"]]} lean={-d * kick * 4} blink={false} hold={{ f: <Level g={g ?? "musketb"} fire={w === "fire" ? t0 : undefined} /> }} /></g>;
};
/** ranks, back to front; `c` = the faces that take turns, `acts` for the i-th man */
export type Rank = { c: string | string[]; y: number; k: number; x: number; gap: number; n: number; flip?: boolean; acts?: Acts | ((i: number) => Acts); e?: Exp | ((i: number) => Exp); act?: string; gun?: boolean; low?: boolean };
export const Ranks: React.FC<{ r: Rank[]; /** first frame of the marching (shot parts that start later) */ from?: number }> = ({ r, from = 0 }) => <>{r.map((q, j) => Array.from({ length: q.n }, (_, i0) => { const i = q.flip ? q.n - 1 - i0 : i0; /* a levelled musket passes behind the next man, never over a face */ const cs = Array.isArray(q.c) ? q.c : [q.c]; return <Sol key={`${j}-${i}`} c={cs[(i + j) % cs.length]} x={q.x + i * q.gap} y={q.y + ((i * 7 + j * 3) % 3) * 4 * q.k} k={q.k} flip={q.flip} acts={((typeof q.acts === "function" ? q.acts(i) : q.acts) ?? [[0, "stand"]]).map(([t, w], n) => [n ? t : t + from, w] as Acts[number])} ph={((i * 3 + j * 5) % 4) * 0.35} e={typeof q.e === "function" ? q.e(i) : q.e} act={q.act} gun={q.gun} low={q.low} />; }))}</>;
