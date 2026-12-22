import React from "react";
import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SImg, useShot } from "../Thanksgiving3/Kit";
import { mouthAt } from "../Thanksgiving/LayerPuppet";
import CH from "./chars.json";

/**
 * SVG puppets of the user's own drawings (scripts/sheet_svg.py + sheet_puppet.py). Every pose keeps its own body, head,
 * hair and nose; its own brows, eyes, mouth, arms and legs are separate vector layers, so every pose (writing at a desk,
 * aiming, pointing) can blink, lip-sync and change expression. One scale `k` for all poses of the cast: no size jumps.
 */
type L = { f: string; x: number; y: number; w: number; h: number };
type F = L & { c: [number, number]; bc: [number, number]; ang: number; bw: number; bh: number };
type Limb = L & { n: string; kind: "arm" | "leg"; side: "L" | "R"; pivot: [number, number]; len: number };
export type PMeta = { W: number; H: number; ground: number; top: number; cx: number; hem: number; skin?: string; body: L; limbs: Limb[]; face: Partial<Record<"bl" | "br" | "el" | "er" | "m", F>> };
const M = CH as unknown as Record<string, Record<string, PMeta>>;
export type Exp = "n" | "happy" | "grin" | "angry" | "worried" | "shock" | "smug" | "sad";
/** bd = inner end of the brow down (deg, absolute), by = brow raise (px), eye, closed mouth */
const E: Record<Exp, { bd?: number; by: number; eye: "dot" | "wide" | "squint"; mouth: "own" | "smile" | "grin" | "frown" | "wave" | "o" | "smirk"; one?: boolean }> = {
  n: { by: 0, eye: "dot", mouth: "own" }, happy: { bd: -8, by: 12, eye: "dot", mouth: "smile" }, grin: { bd: -9, by: 18, eye: "dot", mouth: "grin" },
  angry: { bd: 22, by: -4, eye: "dot", mouth: "frown" }, worried: { bd: -20, by: 14, eye: "dot", mouth: "wave" }, shock: { bd: -8, by: 44, eye: "wide", mouth: "o" },
  smug: { bd: 8, by: 0, eye: "dot", mouth: "smirk", one: true }, sad: { bd: -18, by: 6, eye: "dot", mouth: "frown" },
};
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INKC = "#0c0b0c";
export const meta = (c: string, p: string | number = 0) => { const m = M[c]?.[String(p)]; if (!m) throw new Error(`no puppet ${c}/${p}`); return m; };
/** Screen point of the middle of the eyes (for camera keys, bubbles, name cards). */
export const eyes = (c: string, p: string | number, x: number, y: number, k: number, flip = false): [number, number] => {
  const m = meta(c, p), a = m.face.el?.c ?? [m.cx, m.top + 260], b = m.face.er?.c ?? a;
  return [x + (flip ? -1 : 1) * ((a[0] + b[0]) / 2 - m.cx) * k, y - (m.ground - (a[1] + b[1]) / 2) * k];
};
const img = (l: L, key?: string) => <SImg key={key ?? l.f} href={staticFile(l.f)} x={l.x} y={l.y} width={l.w} height={l.h} />;
const pick = <T,>(v: T | [number, T][], f: number): T => { if (!Array.isArray(v)) return v; let c = (v as [number, T][])[0][1]; for (const [t, x] of v as [number, T][]) if (f >= t) c = x; return c; };

/** Mouths in the pack's own style: black outline, dark red inside, teeth strip, tongue. */
const Mouth: React.FC<{ hw: number; kind: string; open: number; id: string }> = ({ hw, kind, open, id }) => {
  const sw = 11, S = { fill: "none", stroke: INKC, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (open <= 0) {
    if (kind === "smile") return <path {...S} d={`M ${-hw} ${-hw * 0.18} Q 0 ${hw * 0.62} ${hw} ${-hw * 0.18}`} />;
    if (kind === "smirk") return <path {...S} d={`M ${-hw * 0.8} ${hw * 0.12} Q ${hw * 0.3} ${hw * 0.42} ${hw} ${-hw * 0.32}`} />;
    if (kind === "frown") return <path {...S} d={`M ${-hw} ${hw * 0.3} Q 0 ${-hw * 0.42} ${hw} ${hw * 0.3}`} />;
    if (kind === "wave") return <path {...S} d={`M ${-hw} ${hw * 0.16} Q ${-hw * 0.5} ${-hw * 0.38} 0 0 T ${hw} ${-hw * 0.04}`} />;
    if (kind !== "o" && kind !== "grin") return <path {...S} d={`M ${-hw * 0.9} 0 Q 0 ${-hw * 0.12} ${hw * 0.9} 0`} />;
  }
  let d: string, th = 0, ty = 0, h: number;
  if (kind === "o") { const r = hw * (open > 0 ? 0.55 + open * 0.3 : 0.62); h = r * 1.25; d = `M 0 ${-h * 0.8} C ${r} ${-h * 0.8} ${r} ${h} 0 ${h} C ${-r} ${h} ${-r} ${-h * 0.8} 0 ${-h * 0.8} Z`; ty = h * 0.72; }
  else if (kind === "grin" || kind === "smile" || kind === "smirk") { h = hw * (open > 0 ? 0.5 + open * 0.65 : 0.85); d = `M ${-hw * 1.1} ${-hw * 0.24} Q 0 ${hw * 0.1} ${hw * 1.1} ${-hw * 0.24} Q ${hw * 0.85} ${h} 0 ${h} Q ${-hw * 0.85} ${h} ${-hw * 1.1} ${-hw * 0.24} Z`; th = hw * 0.3; ty = h * 0.86; }
  else { const up = kind === "frown" || kind === "wave" ? 0.3 : 0.12; h = hw * (0.3 + open * 0.75); d = `M ${-hw * 0.78} ${-hw * 0.1} Q 0 ${-hw * (0.1 + up * 1.5)} ${hw * 0.78} ${-hw * 0.1} Q ${hw * 1.02} ${h * 0.7} ${hw * 0.68} ${h} Q 0 ${h * 1.16 - hw * up * 0.5} ${-hw * 0.72} ${h} Q ${-hw * 1.02} ${h * 0.6} ${-hw * 0.78} ${-hw * 0.1} Z`; th = open > 0.5 ? hw * 0.2 : 0; ty = h * 0.92; }
  return (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill="#34090c" /><g clipPath={`url(#${id})`}>
        <ellipse cx={hw * 0.05} cy={ty + hw * 0.12} rx={hw * 0.56} ry={Math.max(hw * 0.2, h * 0.36)} fill="#cf4238" />
        {th > 0 && <rect x={-hw * 1.3} y={-hw * 0.7} width={hw * 2.6} height={hw * 0.62 + th} fill="#fffdf6" />}</g>
      <path d={d} {...S} />
    </g>
  );
};

export type HCProps = {
  c: string; p?: string | number; x: number; y: number; k?: number; flip?: boolean;
  e?: Exp | [number, Exp][]; talk?: [number, number] | boolean; gesture?: number; stress?: boolean;
  at?: number; until?: number; walk?: number; walkUntil?: number; enter?: "left" | "right"; dist?: number; frames?: number;
  lean?: number; bounce?: number; shiver?: number; fx?: ("sweat" | "vein" | "tears" | "qm")[] | [number, string[]][]; blink?: boolean; children?: React.ReactNode;
};
export const HC: React.FC<HCProps> = ({ c, p = 0, x, y, k = 0.6, flip, e = "n", talk, gesture = 0, stress = !!talk, at = 0, until, walk = 0, walkUntil, enter, dist = 900, frames = 7, lean = 0, bounce = 0, shiver = 0, fx, blink = true, children }) => {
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
  const { bl, br: brw, el, er, m: mm } = m.face, bf = blink && !!er && exp !== "shock" && (f + seed) % 79 < 4 && !(until !== undefined && until - f < 2);
  const brow = (l: F | undefined, left: boolean) => {
    if (!l) return null;
    const own = left ? l.ang : -l.ang; let rot = 0, ry = X.by + emph * 9;
    if (X.bd !== undefined) rot = Math.max(-34, Math.min(30, X.bd - own)) * (left ? 1 : -1);
    if (X.one && left) { rot = -rot * 0.6; ry += 26; }
    return <g transform={`translate(0 ${-ry}) rotate(${rot} ${l.c[0]} ${l.c[1]})`}>{img(l)}</g>;
  };
  const eye = (l: F | undefined, left: boolean) => {
    if (!l) return null;
    const [ex, ey] = l.bc, rx = l.bw / 2, ry = l.bh / 2;
    if (bf) return <path d={`M ${ex - rx * 1.45} ${ey - 1} Q ${ex} ${ey + ry * 0.75} ${ex + rx * 1.45} ${ey - 1}`} fill="none" stroke={INKC} strokeWidth={9.5} strokeLinecap="round" />;
    const far = !left && String(p) !== "0" ? 0.72 : 1;
    if (X.eye === "wide") return <g><ellipse cx={ex} cy={ey - 3} rx={Math.min(46, Math.max(rx * 1.95, 36)) * far} ry={Math.min(52, Math.max(rx * 2.05, ry * 2.05, 40)) * (far < 1 ? 0.9 : 1)} fill="#fffef8" stroke={INKC} strokeWidth={9} /><circle cx={ex + (left ? 4 : -4)} cy={ey - 2} r={Math.max(9, rx * 0.5)} fill={INKC} /></g>;
    return img(l);
  };
  const hw = mm ? (exp === "shock" ? Math.min(54, Math.max(42, mm.bw / 2)) : Math.min(72, Math.max(40, mm.bw / 2))) * (exp === "shock" ? 1.35 : exp === "grin" ? 1.2 : 1) : 45, ownClosed = !!mm && mm.bh < 46, ey = el?.bc ?? [m.cx, m.top + 260], ey2 = er?.bc ?? ey;
  const mk = X.mouth === "own" && !ownClosed ? "flat" : X.mouth, rotM = mm && ownClosed && Math.abs(mm.ang) < 25 ? mm.ang : 0;
  const fxs = fx ? (typeof fx[0] === "string" ? (fx as string[]) : pick(fx as [number, string[]][], f)) : [];
  const g = (
    <g transform={`translate(${x + dx} ${y + dy}) rotate(${lean + (walking ? 2 * Math.sign(walk) : 0)}) scale(${flip ? -k : k} ${k * (1 + br + emph * 0.012)}) translate(${-m.cx} ${-m.ground + drop})`}>
      {legs.map((l) => <g key={l.n} transform={`rotate(${walking ? (l.side === "L" ? 1 : -1) * th : 0} ${l.pivot[0]} ${l.pivot[1]})`}><circle cx={l.pivot[0]} cy={l.pivot[1]} r={11} fill={INKC} />{img(l)}</g>)}
      {arms.map((l) => <g key={l.n} transform={`rotate(${armRot(l)} ${l.pivot[0]} ${l.pivot[1]})`}><circle cx={l.pivot[0]} cy={l.pivot[1]} r={11} fill={INKC} />{img(l)}</g>)}
      {img(m.body)}
      {eye(el, true)}{eye(er, false)}{brow(bl, true)}{brow(brw, false)}
      {mm && (open === 0 && X.mouth === "own" && ownClosed ? img(mm) : (
        <g transform={`translate(${mm.bc[0]} ${mm.bc[1] - (ownClosed ? 0 : mm.bh * 0.22)}) rotate(${rotM})`}><Mouth hw={hw} kind={mk} open={open} id={`mo-${c}-${p}-${Math.round(x)}-${Math.round(y)}`} /></g>))}
      {fxs.includes("sweat") && [0, 1].map((i) => { const q = ((f + i * 17) % 34) / 34; return <path key={i} transform={`translate(${i ? ey2[0] + 105 : ey[0] - 95} ${ey[1] - 90 + q * 120}) scale(${1.5 - q * 0.3})`} opacity={q > 0.8 ? (1 - q) * 5 : 1} d="M 0 -22 C 12 -4 14 4 14 10 A 14 14 0 0 1 -14 10 C -14 4 -12 -4 0 -22 Z" fill="#8fd3f4" stroke={INKC} strokeWidth={5} />; })}
      {fxs.includes("tears") && [ey, ey2].map((q0, i) => { const q = ((f + i * 13) % 26) / 26; return <path key={i} transform={`translate(${q0[0]} ${q0[1] + 34 + q * 110}) scale(1.2)`} opacity={1 - q * q} d="M 0 -18 C 10 -4 12 4 12 8 A 12 12 0 0 1 -12 8 C -12 4 -10 -4 0 -18 Z" fill="#8fd3f4" stroke={INKC} strokeWidth={4} />; })}
      {fxs.includes("vein") && <g transform={`translate(${ey2[0] + 30} ${ey2[1] - 150}) scale(${1.25 + Math.sin(f / 3) * 0.14})`} fill="none" stroke="#d62828" strokeWidth={9} strokeLinecap="round"><path d="M -24 -8 Q -8 -8 -8 -24 M 8 -24 Q 8 -8 24 -8 M 24 8 Q 8 8 8 24 M -8 24 Q -8 8 -24 8" /></g>}
      {children}
    </g>);
  return <>{enter && lf <= frames + 3 && <g fill="#fff" stroke={INKC} strokeWidth={3} opacity={1 - lf / (frames + 4)}>{[0.25, 0.45, 0.65].map((q, i) => { const d = enter === "right" ? 1 : -1; return <path key={i} d={`M ${x + dx + d * 60} ${y - 1100 * k * q} l ${d * (240 + i * 60)} -9 l 0 18 Z`} />; })}</g>}{g}</>;
};
