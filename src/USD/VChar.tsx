import React from "react";
import { useCurrentFrame } from "remotion";
import { mouthAt } from "../Thanksgiving/LayerPuppet";
import { useShot } from "../Thanksgiving3/Kit";
import DB from "./vchars.json";

/**
 * Vector puppet for the US States pack (tools/usd_vchar.py -> vchars.json). The pack's own SVG drawings, drawn as
 * native SVG (crisp at any size) and animated:
 *  - expressions: the head's FEATURES (eyes, brows, nose, moustache, mouth) are swapped from the pack's Head_*.svg;
 *    outline, ears and hair never change, so nothing can float or double;
 *  - talking: the expression's face with the pack's open "talking" mouth, flapping on the VO (mouthAt);
 *  - blinks: pupils become closed lids for 3 frames every ~3-4 s (never while the eyes are already arcs);
 *  - head: small tilt while talking, nod on the expression change; breathing; arms swing about the shoulders
 *    (gesture), legs about the hips (walk), so every limb stays attached.
 */
type Limb = { el: string; piv: [number, number]; end: [number, number]; hand?: string; prop?: string };
type Pose = { size: [number, number]; tr: [number, number]; name: string; mode: "swap" | "own"; dx?: number; base?: string;
  body?: string[]; static?: string[]; els?: string[]; legs: Limb[]; arms: Limb[] };
type Char = { heads: Record<string, { face: string[]; mouth: string[] }>; poses: Record<string, Pose> };
const C = DB as unknown as Record<string, Char>;
export type Ex = "neutral" | "angry" | "pleased" | "solemn" | "surprised" | "worried" | "talking";
export type ExTL = Ex | [number, Ex][];
export const exAt = (e: ExTL, f: number): Ex => { if (typeof e === "string") return e; let x = e[0][1]; for (const [t, v] of e) if (f >= t) x = v; return x; };
const lastChange = (e: ExTL, f: number) => { if (typeof e === "string") return -999; let t0 = -999; for (const [t] of e) if (f >= t) t0 = t; return t0; };

/** pupils -> closed lids (dark ellipses smaller than r 6 above the collar) */
const blinkify = (els: string[]) => els.map((s) => {
  if (!s.startsWith("<ellipse") || !/fill="#171516"/.test(s)) return s;
  const g = (a: string) => Number((s.match(new RegExp(`\\b${a}="([-\\d.]+)"`)) ?? [])[1]);
  const cx = g("cx"), cy = g("cy"), rx = g("rx"), ry = g("ry");
  if (!(rx < 6 && ry < 7 && cy < 95)) return s;
  const w = rx + 2.2;
  return `<path d="M${cx - w} ${cy - 0.5} Q${cx} ${cy + 3} ${cx + w} ${cy - 0.5}" fill="none" stroke="#171516" stroke-width="2.7" stroke-linecap="round"/>`;
});
let RC: Record<string, string> | undefined;
const H = (els: string[]) => { const s = els.join(""); return RC ? s.replace(/#[0-9a-fA-F]{6}/g, (m) => RC![m.toLowerCase()] ?? m) : s; };
const G: React.FC<{ html: string; t?: string }> = ({ html, t }) => <g transform={t} dangerouslySetInnerHTML={{ __html: html }} />;
const hash = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };

export const UNITS = 241;   // head top (~-20) to feet (221) in pack units: h = on-screen height of the figure
export type VCProps = {
  c: string; pose?: number; x: number; y: number; h: number; flip?: boolean;
  e?: ExTL; talk?: [number, number]; gesture?: number; walk?: [number, number]; noBlink?: boolean; blinkNow?: boolean; openNow?: boolean;
  at?: number; until?: number; rot?: number;
  /** walking travels along x at the stride speed (feet never slide): +1 = right, -1 = left */
  dir?: 1 | -1;
  /** colour swaps for extras ({"#2f3a4f": "#5a3b2a"}: suit colour) */
  recolor?: Record<string, string>;
};
/** stride per 16-frame step in pack units: two legs of 47 units swinging +-17 deg */
const STRIDE = 2 * 47 * Math.sin((17 * Math.PI) / 180);
/** x travelled by frame f for a walk [w0, w1] (stops at w1) */
export const walkX = (f: number, walk: [number, number] | undefined, h: number, dir = 1) =>
  walk ? dir * (Math.min(Math.max(f, walk[0]), walk[1]) - walk[0]) * (STRIDE / 16) * (h / UNITS) : 0;
export const VChar: React.FC<VCProps> = ({ c, pose = 1, x: x0, y, h, flip, e = "neutral", talk, gesture = 0, walk, noBlink, blinkNow, openNow, at, until, rot = 0, dir, recolor }) => {
  const f = useCurrentFrame();
  const { offset, env } = useShot();
  if ((at !== undefined && f < at) || (until !== undefined && f >= until)) return null;
  const x = x0 + (dir ? walkX(f, walk, h, dir) : 0);
  const ch = C[c];
  if (!ch) throw new Error(`USD VChar: no character "${c}" in vchars.json`);
  const P = ch.poses[String(pose)];
  const seed = hash(c) + Math.round(x);
  const ex = exAt(e, f);
  const talking = !!talk && f >= talk[0] && f < talk[1];
  const open = !!openNow || (talking && mouthAt(f, env ?? [], offset).open);
  const blinkP = 96 + (seed % 41);
  const blink = !!blinkNow || !noBlink && ex !== "pleased" && !open && (f + seed * 3) % blinkP < 3;
  const s = h / UNITS;
  // idle: breathing (about the feet), a slow sway; talking adds a head tilt; an expression change nods the head
  const br = Math.sin((f + seed) / 11);
  const since = f - lastChange(e, f);
  const nod = since >= 0 && since < 8 ? Math.sin((since / 8) * Math.PI) * 3 : 0;
  const tilt = (talking ? Math.sin(f / 9) * 2.2 + Math.sin(f / 23) * 1.2 : Math.sin((f + seed) / 37) * 0.8) + nod;
  const walking = !!walk && f >= walk[0] && f < walk[1];
  const ph = walking ? ((f - walk![0]) / 32) * Math.PI * 2 : 0;
  const legA = walking ? Math.sin(ph) * 17 : 0;
  const armSw = talking ? Math.sin(f / 7) * 5 + gesture : gesture;

  RC = recolor ? Object.fromEntries(Object.entries(recolor).map(([k, v]) => [k.toLowerCase(), v])) : undefined;
  const limb = (l: Limb, a: number, k: number) => <G key={k} html={H([l.el, l.hand ?? ""])} t={a ? `rotate(${a} ${l.piv[0]} ${l.piv[1]})` : undefined} />;
  // arm 0 = figure's right (screen left); swing them in opposite senses so a gesture opens outwards
  const armA = P.arms.map((l, i) => (i === 0 ? 1 : -1) * (walking ? -legA * 0.6 : 0) + (i === 1 ? -armSw : armSw * 0.35) + Math.sin((f + seed + i * 20) / 13) * 1.2);
  const arms = P.arms.map((l, i) => limb(l, armA[i], i));
  // a held prop is drawn over the body, turning with its arm
  const props = P.arms.map((l, i) => l.prop ? <G key={`p${i}`} html={H([l.prop])} t={`rotate(${armA[i]} ${l.piv[0]} ${l.piv[1]})`} /> : null);
  const legs = P.legs.map((l, i) => limb(l, i === 0 ? legA : -legA, i));

  let head: React.ReactNode;
  if (P.mode === "swap") {
    const hd = ch.heads[ex] ?? ch.heads.neutral;
    const mouth = open ? ch.heads.talking.mouth : hd.mouth;
    let feats = [...hd.face, ...mouth];
    if (blink) feats = blinkify(feats);
    head = (
      <g transform={`rotate(${tilt} 0 92)`}>
        <G html={H(P.static!)} />
        <G html={H(feats)} t={P.dx ? `translate(${P.dx} 0)` : undefined} />
      </g>
    );
  }
  const body = P.mode === "swap" ? P.body! : P.els!.map((s2) => s2);
  const bodyHtml = H(P.mode === "own" && blink ? blinkify(body) : body);
  const walkDip = walking ? (1 - Math.cos((legA * Math.PI) / 180)) * 50 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <g transform={`translate(0 ${walkDip - 221}) translate(0 221) scale(${1 - br * 0.004} ${1 + br * 0.008}) translate(0 -221)`}>
        {legs}
        {arms}
        <G html={bodyHtml} />
        {props}
        {head}
      </g>
    </g>
  );
};

/** Screen point of a character's face centre (for camera keys): pack units (0, 40) above the feet. */
export const faceAt = (x: number, y: number, h: number, flip = false): [number, number] => [x + (flip ? -1 : 1) * 0, y - (221 - 40) * (h / UNITS)];
