import React from "react";
import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SImg, useShot } from "../Thanksgiving3/Kit";
import { mouthAt } from "../Thanksgiving/LayerPuppet";
import { closedAt, hash } from "./acting";
import CH from "./chars.json";

/**
 * Puppets of the user's own hand-drawn sheets (scripts/sheet_heads.py). The face is ALWAYS one of the heads drawn on the
 * sheet: its pupils, brows and mouth are cut out of that drawing as loose layers, so the eyes can blink, glance, widen, narrow
 * and lift a brow in the drawing's own pen line. One scale `k` for the whole cast.
 */
type L = { f: string; x: number; y: number; w: number; h: number };
type Limb = L & { n: string; kind: "arm" | "leg"; side: "L" | "R"; pivot: [number, number]; len: number };
type Box = [number, number, number, number];
type Fit = { s: number; r: number; x: number; y: number };
type Head = { W: number; H: number; chin: number; open: number; eyes: [number, number][]; mc?: Box; mm?: Box; mo?: Box; l?: Box; r?: Box; p?: Box; q?: Box; k?: Box; room?: Box };
export type PMeta = { W: number; H: number; ground: number; top: number; cx: number; hem: number; body: L; limbs: Limb[]; fit: Record<string, Fit>; chin: number };
const M = CH as unknown as Record<string, { poses: Record<string, PMeta>; heads: Record<string, Head>; exp: Record<string, string>; ext?: string }>;
export type Exp = "n" | "happy" | "grin" | "angry" | "worried" | "shock" | "smug" | "sad";
/** which drawn head, and what its mouth does while the character is silent: open = as drawn, beat = as drawn for the first beat, then shut */
const E: Record<Exp, { h: string[]; mouth: "open" | "beat" | "shut" }> = {
  n: { h: ["n"], mouth: "shut" }, happy: { h: ["happy"], mouth: "beat" }, grin: { h: ["happy"], mouth: "open" }, angry: { h: ["angry"], mouth: "beat" },
  worried: { h: ["worried"], mouth: "beat" }, shock: { h: ["shock", "worried"], mouth: "open" }, smug: { h: ["happy"], mouth: "shut" }, sad: { h: ["worried"], mouth: "shut" },
};
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INKC = "#0c0b0c";
export const meta = (c: string, p: string | number = 0) => { const m = M[c]?.poses[String(p)]; if (!m) throw new Error(`no puppet ${c}/${p}`); return m; };
const headOf = (c: string, e: Exp) => { const x = M[c].exp; return x[E[e].h.find((h) => x[h]) ?? "n"]; };
const place = (q: Fit, [a, b]: [number, number]): [number, number] => { const r = (q.r * Math.PI) / 180, co = Math.cos(r) * q.s, si = Math.sin(r) * q.s; return [co * a - si * b + q.x, si * a + co * b + q.y]; };
/** Screen point of the middle of the eyes (for camera keys, bubbles, name cards). */
export const eyes = (c: string, p: string | number, x: number, y: number, k: number, flip = false): [number, number] => {
  const m = meta(c, p), n = headOf(c, "n"), [a, b] = M[c].heads[n].eyes.map((q) => place(m.fit[n], q));
  return [x + (flip ? -1 : 1) * ((a[0] + b[0]) / 2 - m.cx) * k, y - (m.ground - (a[1] + b[1]) / 2) * k];
};
const img = (l: L, key?: string) => <SImg key={key ?? l.f} href={staticFile(l.f)} x={l.x} y={l.y} width={l.w} height={l.h} />;
const pick = <T,>(v: T | [number, T][], f: number): T => { if (!Array.isArray(v)) return v; let c = (v as [number, T][])[0][1]; for (const [t, x] of v as [number, T][]) if (f >= t) c = x; return c; };
/** frame of the last change of expression */
const since = (e: Exp | [number, Exp][], f: number, at: number) => { let t = at, c: Exp | undefined; if (Array.isArray(e)) for (const [q, x] of e) if (f >= q && x !== c) { if (c !== undefined) t = Math.max(at, q); c = x; } return t; };

export type HCProps = {
  c: string; p?: string | number; x: number; y: number; k?: number; flip?: boolean;
  e?: Exp | [number, Exp][]; talk?: [number, number] | boolean; gesture?: number; stress?: boolean;
  at?: number; until?: number; walk?: number; walkUntil?: number; enter?: "left" | "right"; dist?: number; frames?: number;
  lean?: number; bounce?: number; shiver?: number; fx?: ("sweat" | "vein" | "tears" | "qm")[] | [number, string[]][]; blink?: boolean; look?: [number, [number, number]][]; children?: React.ReactNode;
};
type Act = { x: number; y: number; sx: number; sy: number; shut: 0 | 1 | 2; bl: number; br: number; rot: number };
/** what the eyes and brows do on this frame: gaze (-1..1 of the free room round the pupil), pupil size, lids, brow lift (drawing px, up < 0) and brow tilt */
const acting = (o: { f: number; lf: number; at: number; seed: number; exp: Exp; next?: number; ca: number; changed: boolean; talking: boolean; emph: number; blink: boolean; look?: [number, [number, number]][] }): Act => {
  const { f, lf, seed, exp, ca, changed, talking, emph } = o;
  // gaze: held, then a 2-frame jump. Worried eyes dart, sad eyes sink, angry eyes lock on
  const L = exp === "worried" ? 19 : exp === "angry" ? 52 : exp === "smug" ? 40 : 37 + (seed % 9);
  const T = (i: number): [number, number] => { const r = hash(i, seed);
    if (exp === "angry") return r < 0.72 ? [0.7, 0.15] : [-0.4, 0.1];
    if (exp === "worried") return r > 0.82 ? [0, 0.8] : i % 2 ? [1, 0] : [-0.9, 0];
    if (exp === "sad") return r < 0.62 ? [0.1, 0.9] : [0.7, 0.2];
    if (exp === "smug") return r < 0.6 ? [1, 0] : [-0.9, 0];
    if (exp === "shock") return [0, 0];
    if (talking) return r < 0.6 ? [0.6, 0] : r < 0.85 ? [-0.6, 0] : [0.2, -0.7];
    return r < 0.38 ? [0.3, 0] : r < 0.62 ? [1, 0] : r < 0.82 ? [-0.9, 0] : r < 0.91 ? [0.2, -0.8] : [0.3, 0.7]; };
  const i = Math.floor((f + seed) / L), u = Math.min(1, ((f + seed) % L) / 2), a = T(i - 1), b = T(i); let x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
  if (o.look) for (const [t, v] of o.look) if (f >= t) [x, y] = v;
  // lids: regular blinks, and a blink that hides every change of expression
  let shut: 0 | 1 | 2 = 0;
  if (o.blink) { const n = o.next === undefined ? 99 : o.next - f; if (n === 1 || (changed && ca === 0 && exp !== "shock")) shut = 2; else if (n === 2 || (changed && ca === 1 && exp !== "shock")) shut = 1; else if (n > 8 && (!changed || ca > 12) && (exp !== "shock" || ca > 24)) shut = closedAt(lf, seed); }
  // size and brows per expression, with a take just after the change
  const take = changed && ca < 14 ? Math.max(0, 1 - Math.max(0, ca - 2) / 11) : 0, wob = Math.sin(f / 4.5 + seed);
  const S: Record<Exp, [number, number, number, number, number]> = { n: [1, 1, 0, 0, 0], happy: [1.04, 1.04, -9, -9, 0], grin: [1.06, 1.06, -12 + wob * 3, -12 + wob * 3, 0], angry: [1, 0.86, 5, 5, 3], worried: [1.1, 1.12, -9 + wob * 3, -9 + wob * 3, -3], shock: [1.26, 1.3, -26, -26, 0], smug: [1, 0.62, 7, -24, 0], sad: [0.98, 0.84, 3, 3, -3] };
  let [sx, sy, bl, br, rot] = S[exp];
  if (exp === "shock") { sx += 0.22 * take; sy += 0.26 * take; bl -= 14 * take; br -= 14 * take; x = f % 4 < 2 ? 0.08 : -0.08; }
  else if (exp === "angry") { sy -= 0.3 * take; bl += 5 * take + 5 * emph; br += 5 * take + 5 * emph; rot += 4 * emph; sx += 0.06 * emph; }
  else if (exp === "smug" || exp === "sad") sy -= 0.15 * take;
  else { sx += 0.2 * take + 0.08 * emph; sy += 0.24 * take + 0.1 * emph; bl -= 20 * take + 15 * emph; br -= 20 * take + 15 * emph; }
  // idle brow lift on a glance up or to the side
  if (exp === "n" && !talking && Math.abs(x) > 0.8) { if (hash(i, seed + 3) < 0.6) br -= 15; }
  if (y < -0.5) { bl -= 10; br -= 10; }
  if (shut) { bl += 6; br += 6; }
  return { x, y, sx, sy, shut, bl, br, rot };
};
const Eyes: React.FC<{ H: Head; base: string; Y: Act }> = ({ H, base, Y }) => {
  const [rl, rr, ru, rd] = H.room ?? [0, 0, 0, 0], dx = Y.x > 0 ? Y.x * Math.min(20, rr * 0.8) : Y.x * Math.min(18, rl * 0.7), dy = Y.y > 0 ? Y.y * rd * 0.6 : Y.y * ru * 0.5;
  const part = (k: "l" | "r" | "p" | "q", t: string) => { const b = H[k]; return b && <g key={k} transform={t}>{img({ f: `${base}${k}.webp`, x: b[0], y: b[1], w: b[2], h: b[3] }, k)}</g>; };
  const brow = (k: "p" | "q", d: number, r: number) => { const b = H[k]; return b && part(k, `translate(0 ${d}) rotate(${r} ${b[0] + b[2] / 2} ${b[1] + b[3] / 2})`); };
  const lids = !!H.k, sy = Y.shut === 1 ? Y.sy * 0.55 : Y.shut === 2 ? 0.24 : lids ? Y.sy : 1;
  const eye = (k: "l" | "r") => { const b = H[k]!, cx = b[0] + b[2] / 2, cy = b[1] + b[3] * 0.62; return part(k, `translate(${cx + dx} ${cy + dy}) scale(${lids ? Y.sx : 1} ${sy}) translate(${-cx} ${-cy})`); };
  return <>
    {brow("p", Y.bl, Y.rot)}{brow("q", Y.br, -Y.rot)}
    {Y.shut === 2 && H.k ? img({ f: `${base}k.webp`, x: H.k[0], y: H.k[1], w: H.k[2], h: H.k[3] }, "k") : <>{eye("l")}{eye("r")}</>}
  </>;
};
export const HC: React.FC<HCProps> = ({ c, p = 0, x, y, k = 0.6, flip, e = "n", talk, gesture = 0, stress = !!talk, at = 0, until, walk = 0, walkUntil, enter, dist = 900, frames = 7, lean = 0, bounce = 0, shiver = 0, fx, blink = true, look, children }) => {
  const f = useCurrentFrame(), { offset, env, stress: st } = useShot(), m = meta(c, p);
  if (f < at || (until !== undefined && f >= until)) return null;
  const lf = f - at, seed = Math.abs(Math.round(x * 7 + c.length * 31 + Number(p) * 13)) % 83;
  const exp = pick<Exp>(e as Exp | [number, Exp][], f), X = E[exp];
  let pulse = 0; for (const s of st ?? []) { const d = (f / 30 + offset - s) * 30; if (d > -1 && d < 8) pulse = Math.max(pulse, d < 3 ? (d + 1) / 4 : 1 - (d - 3) / 5); }
  const talking = Array.isArray(talk) ? f >= talk[0] && f < talk[1] : !!talk, mo = mouthAt(f, env ?? [], offset);
  const open = talking && mo.open ? Math.min(1, Math.max(0.25, (mo.level - 2) / 6)) : 0, emph = talking ? pulse : 0;
  // walk: legs swing about the hip, body dips so the planted foot stays on the ground, travel = stride
  const legs = m.limbs.filter((l) => l.kind === "leg"), arms = m.limbs.filter((l) => l.kind === "arm"), Ln = legs.length ? Math.max(...legs.map((l) => m.ground - l.pivot[1])) : 0;
  const walking = walk !== 0 && (walkUntil === undefined || f < walkUntil), tw = walking ? lf : walkUntil !== undefined && walk ? walkUntil - at : 0;
  const AMP = 24, per = 26, th = walking ? AMP * Math.sin((2 * Math.PI * lf) / per) : 0, drop = Ln * (1 - Math.cos((th * Math.PI) / 180));
  const travel = walk * ((2 * Ln * Math.sin((AMP * Math.PI) / 180) * k) / (per / 2)) * tw;
  let dx = travel; if (enter) dx += (enter === "left" ? -1 : 1) * dist * (1 - interpolate(lf, [0, frames], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) }));
  if (shiver && f % 2) dx += shiver;
  const br = Math.sin((f + seed) / 11) * 0.007, dy = bounce ? -Math.abs(Math.sin((f / 7) * Math.PI)) * bounce : 0;
  const armRot = (l: Limb) => { const o = l.side === "L" ? 1 : -1; return walking ? -o * th * 0.7 : gesture ? o * (pulse * gesture + Math.sin(f * 0.21 + (o > 0 ? 0 : 1.7)) * gesture * 0.25) : Math.sin((f + seed) / 21 + (o > 0 ? 0 : 2)) * 2.4; };
  const hk = headOf(c, exp), H = M[c].heads[hk], q = m.fit[hk], [ey, ey2] = H.eyes.map((v) => place(q, v)), ext = "webp", base = `hate/hc/${c}/h/${hk}`;
  const ct = since(e, f, at), ca = f - ct, changed = ct > at;
  const Y = acting({ f, lf, at, seed, exp, next: Array.isArray(e) ? e.find(([t, x]) => t > f && t > at && x !== exp)?.[0] : undefined, ca, changed, talking, emph, blink, look });
  // mouth: the drawing's own, or one of its patches
  const want = talking ? (open <= 0 ? "c" : open < 0.45 ? "m" : "o") : X.mouth === "open" || (X.mouth === "beat" && ca < 26) ? "own" : "c";
  const mouth = want === "own" ? null : want === "m" ? (["m", H.mm] as const) : want === "o" ? (H.open ? null : (["o", H.mo] as const)) : H.open ? (["c", H.mc] as const) : null;
  // a change of expression lands with a small squash about the chin (never a slide: the head stays on the collar)
  const pop = ct > at && ca < 8 ? [0.955, 0.985, 1.045, 1.03, 1.012, 0.996, 0.998, 1][ca] : 1, nod = (walking ? 0 : Math.sin((f + seed) / 23) * 0.7) + emph * (seed % 2 ? 1.6 : -1.6);
  const cn = place(q, [H.W / 2, H.chin]);
  const fxs = fx ? (typeof fx[0] === "string" ? (fx as string[]) : pick(fx as [number, string[]][], f)) : [];
  const g = (
    <g transform={`translate(${x + dx} ${y + dy}) rotate(${lean + (walking ? 2 * Math.sign(walk) : 0)}) scale(${flip ? -k : k} ${k * (1 + br + emph * 0.012)}) translate(${-m.cx} ${-m.ground + drop})`}>
      {legs.map((l) => <g key={l.n} transform={`rotate(${walking ? (l.side === "L" ? 1 : -1) * th : 0} ${l.pivot[0]} ${l.pivot[1]})`}><circle cx={l.pivot[0]} cy={l.pivot[1]} r={11} fill={INKC} />{img(l)}</g>)}
      {arms.map((l) => <g key={l.n} transform={`rotate(${armRot(l)} ${l.pivot[0]} ${l.pivot[1]})`}><circle cx={l.pivot[0]} cy={l.pivot[1]} r={11} fill={INKC} />{img(l)}</g>)}
      {img(m.body)}
      <g transform={`translate(${cn[0]} ${cn[1]}) rotate(${nod}) scale(${2 - pop} ${pop}) translate(${-cn[0]} ${-cn[1]}) translate(${q.x} ${q.y}) rotate(${q.r}) scale(${q.s})`}>
        {img({ f: `${base}.${ext}`, x: 0, y: 0, w: H.W, h: H.H }, "head")}
        {mouth?.[1] && img({ f: `${base}${mouth[0]}.${ext}`, x: mouth[1][0], y: mouth[1][1], w: mouth[1][2], h: mouth[1][3] }, "mo")}
        {H.l && <Eyes H={H} base={base} Y={Y} />}
      </g>
      {fxs.includes("sweat") && [0, 1].map((i) => { const u = ((f + i * 17) % 34) / 34; return <path key={i} transform={`translate(${i ? ey2[0] + 105 : ey[0] - 95} ${ey[1] - 90 + u * 120}) scale(${1.5 - u * 0.3})`} opacity={u > 0.8 ? (1 - u) * 5 : 1} d="M 0 -22 C 12 -4 14 4 14 10 A 14 14 0 0 1 -14 10 C -14 4 -12 -4 0 -22 Z" fill="#8fd3f4" stroke={INKC} strokeWidth={5} />; })}
      {fxs.includes("tears") && [ey, ey2].map((q0, i) => { const u = ((f + i * 13) % 26) / 26; return <path key={i} transform={`translate(${q0[0]} ${q0[1] + 34 + u * 110}) scale(1.2)`} opacity={1 - u * u} d="M 0 -18 C 10 -4 12 4 12 8 A 12 12 0 0 1 -12 8 C -12 4 -10 -4 0 -18 Z" fill="#8fd3f4" stroke={INKC} strokeWidth={4} />; })}
      {fxs.includes("vein") && <g transform={`translate(${(ey[0] + ey2[0]) / 2 + 26} ${(ey[1] + ey2[1]) / 2 - 112}) scale(${1.02 + Math.sin(f / 3) * 0.12})`} fill="none" stroke="#d62828" strokeWidth={9} strokeLinecap="round"><path d="M -24 -8 Q -8 -8 -8 -24 M 8 -24 Q 8 -8 24 -8 M 24 8 Q 8 8 8 24 M -8 24 Q -8 8 -24 8" /></g>}
      {children}
    </g>);
  return <>{enter && lf <= frames + 3 && <g fill="#fff" stroke={INKC} strokeWidth={3} opacity={1 - lf / (frames + 4)}>{[0.25, 0.45, 0.65].map((q, i) => { const d = enter === "right" ? 1 : -1; return <path key={i} d={`M ${x + dx + d * 60} ${y - 1100 * k * q} l ${d * (240 + i * 60)} -9 l 0 18 Z`} />; })}</g>}{g}</>;
};
