import React from "react";
import { useCurrentFrame } from "remotion";
import { mouthAt } from "../Thanksgiving/LayerPuppet";
import { useShot } from "../Thanksgiving3/Kit";
import { MONTSERRAT } from "../fonts";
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
  /** Agent-Flappy exaggerations (space-separated, or a timeline [[frame, "shock sweat"], ...]):
   *  eyes: shock (huge white eyes, tiny pupils) | squint (> <) | xeyes | wide; mouth: shout (huge open, teeth, tongue; flaps
   *  with talk) | gasp | grin | cry (wobble + tear streams) | tongue | frown; marks: sweat | vein | qm | excl | blush | gloom;
   *  whole figure: sulk (grey-purple tint) | tremble */
  fx?: FXTL;
};
export type FXTL = string | [number, string][];
const fxAt = (x: FXTL | undefined, f: number): Set<string> => {
  if (!x) return new Set();
  if (typeof x === "string") return new Set(x.split(/\s+/).filter(Boolean));
  let v = ""; for (const [t, s2] of x) if (f >= t) v = s2; return new Set(v.split(/\s+/).filter(Boolean));
};
const fxSince = (x: FXTL | undefined, f: number) => { if (!x || typeof x === "string") return 999; let t0 = -999; for (const [t] of x) if (f >= t) t0 = t; return f - t0; };
const isPupil = (s: string) => s.startsWith("<ellipse") && /fill="#171516"/.test(s) && (() => {
  const g = (a: string) => Number((s.match(new RegExp(`\\b${a}="([-\\d.]+)"`)) ?? [])[1]);
  return g("rx") < 6 && g("ry") < 7 && g("cy") < 60;
})();
const pupilXY = (s: string): [number, number] => {
  const g = (a: string) => Number((s.match(new RegExp(`\\b${a}="([-\\d.]+)"`)) ?? [])[1]);
  return [g("cx"), g("cy")];
};
const INKC = "#171516";
/** exaggerated eyes / mouth in head units (eyes ~(+-15, 39), mouth ~(0, 80), chin ~98) */
const FxFace: React.FC<{ fx: Set<string>; eyes: [number, number][]; open: number; f: number }> = ({ fx, eyes, open, f }) => {
  const out: React.ReactNode[] = [];
  eyes.forEach(([cx, cy], i) => {
    if (fx.has("shock") || fx.has("wide")) {
      const big = fx.has("shock") ? 1 : 0.75;
      const jit = fx.has("shock") ? Math.sin(f * 2.1 + i) * 0.6 : 0;
      out.push(<g key={`e${i}`}><ellipse cx={cx + (cx < 0 ? -2 : 2) * big} cy={cy - 3} rx={9.5 * big} ry={11.5 * big} fill="#ffffff" stroke={INKC} strokeWidth={2.8} />
        <circle cx={cx + (cx < 0 ? -2 : 2) * big + jit} cy={cy - 3} r={2.4} fill={INKC} /></g>);
    } else if (fx.has("squint")) {
      const d = cx < 0 ? 1 : -1;
      out.push(<path key={`e${i}`} d={`M${cx - 6 * d} ${cy - 6} L${cx + 5 * d} ${cy} L${cx - 6 * d} ${cy + 6}`} fill="none" stroke={INKC} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />);
    } else if (fx.has("xeyes")) {
      out.push(<path key={`e${i}`} d={`M${cx - 6} ${cy - 6} L${cx + 6} ${cy + 6} M${cx + 6} ${cy - 6} L${cx - 6} ${cy + 6}`} fill="none" stroke={INKC} strokeWidth={3.4} strokeLinecap="round" />);
    }
  });
  if (fx.has("cry")) eyes.forEach(([cx, cy], i) => {
    const ph = ((f + i * 7) % 18) / 18;
    out.push(<g key={`t${i}`}><path d={`M${cx - 3.5} ${cy + 4} L${cx + 3.5} ${cy + 4} L${cx + 4.5} ${cy + 58} Q${cx} ${cy + 64} ${cx - 4.5} ${cy + 58} Z`} fill="#8fd0ff" stroke="#3b7fb3" strokeWidth={1.6} opacity={0.95} />
      <ellipse cx={cx} cy={cy + 10 + ph * 46} rx={2.2} ry={3.2} fill="#ffffff" opacity={0.85} /></g>);
  });
  return <>{out}</>;
};
const FxMouth: React.FC<{ fx: Set<string>; open: number; f: number }> = ({ fx, open, f }) => {
  if (fx.has("shout")) {
    const k = 0.78 + 0.32 * open;
    return <g transform={`translate(0 72) scale(1 ${k}) translate(0 -72)`}>
      <path d="M-17 72 Q0 66 17 72 Q15 101 0 103 Q-15 101 -17 72 Z" fill="#3b1515" stroke={INKC} strokeWidth={3} strokeLinejoin="round" />
      <path d="M-14.5 73.5 Q0 69 14.5 73.5 L13.5 78 Q0 74.5 -13.5 78 Z" fill="#ffffff" />
      <ellipse cx={0} cy={95} rx={9} ry={5.5} fill="#d9686a" />
    </g>;
  }
  if (fx.has("gasp")) return <g><ellipse cx={0} cy={84} rx={7.5} ry={10.5 + open * 2} fill="#3b1515" stroke={INKC} strokeWidth={2.6} /><ellipse cx={0} cy={90} rx={4.5} ry={3} fill="#d9686a" /></g>;
  if (fx.has("grin")) return <g><path d="M-17 74 Q0 98 17 74 Z" fill="#ffffff" stroke={INKC} strokeWidth={3} strokeLinejoin="round" /><path d="M-15 78 Q0 82 15 78" fill="none" stroke={INKC} strokeWidth={1.6} /></g>;
  if (fx.has("cry")) { const w = Math.sin(f * 0.9) * 2; return <path d={`M-11 ${86 + w} Q-5.5 ${79 - w} 0 ${86 + w} Q5.5 ${93 + w} 11 ${86 - w}`} fill="none" stroke={INKC} strokeWidth={3.2} strokeLinecap="round" />; }
  if (fx.has("frown")) return <path d="M-11 88 Q0 76 11 88" fill="none" stroke={INKC} strokeWidth={3.4} strokeLinecap="round" />;
  if (fx.has("tongue")) return <g><path d="M-10 80 Q0 84 10 80" fill="none" stroke={INKC} strokeWidth={3} strokeLinecap="round" /><path d="M-5 81.5 Q-6 94 0 95 Q6 94 5 81.5 Z" fill="#e0767a" stroke={INKC} strokeWidth={2.2} /><path d="M0 84 L0 90" stroke="#b04a50" strokeWidth={1.4} /></g>;
  return null;
};
const MOUTH_FX = ["shout", "gasp", "grin", "cry", "frown", "tongue"];
const EYE_FX = ["shock", "wide", "squint", "xeyes"];
/** marks around the head (head units; the figure's right = +x, top of hair ~ -12) */
const FxMarks: React.FC<{ fx: Set<string>; f: number; since: number }> = ({ fx, f, since }) => {
  const out: React.ReactNode[] = [];
  if (fx.has("sweat")) {
    const sl = (f % 46) / 46;
    out.push(<g key="sw" transform={`translate(52 ${4 + sl * 14}) scale(1.7)`} opacity={sl > 0.85 ? (1 - sl) / 0.15 : 1}>
      <path d="M0 -9 Q7.5 2 0 8.5 Q-7.5 2 0 -9 Z" fill="#9edcff" stroke={INKC} strokeWidth={1.6} /><ellipse cx={-2} cy={2} rx={1.6} ry={2.6} fill="#ffffff" /></g>);
    out.push(<g key="sw2" transform="translate(-50 18) scale(1.1)"><path d="M0 -9 Q7.5 2 0 8.5 Q-7.5 2 0 -9 Z" fill="#9edcff" stroke={INKC} strokeWidth={1.8} /></g>);
  }
  if (fx.has("vein")) {
    const k = 1 + Math.abs(Math.sin(f / 4)) * 0.18;
    out.push(<g key="vn" transform={`translate(30 -6) scale(${k * 1.5})`}>
      {[0, 90, 180, 270].map((a) => <path key={a} transform={`rotate(${a})`} d="M3 -9 Q3 -3 9 -3" fill="none" stroke="#e02424" strokeWidth={3.4} strokeLinecap="round" />)}</g>);
  }
  if (fx.has("qm") || fx.has("excl")) {
    const ch = fx.has("qm") ? "?" : "!";
    const pop = Math.min(1, since / 5);
    [[-26, -38, -12, 34], [20, -52, 14, 42], [52, -26, 20, 28]].forEach(([x, y, r, sz], i) =>
      out.push(<text key={`q${i}`} x={x} y={y + Math.sin(f / 6 + i) * 3} transform={`rotate(${r} ${x} ${y})`} fontFamily={MONTSERRAT} fontWeight={800}
        fontSize={sz * pop} fill="#e02424" stroke={INKC} strokeWidth={1.8} paintOrder="stroke" textAnchor="middle">{ch}</text>));
  }
  if (fx.has("blush")) out.push(<g key="bl" opacity={0.6}><ellipse cx={-25} cy={62} rx={8} ry={4.5} fill="#f0707a" /><ellipse cx={25} cy={62} rx={8} ry={4.5} fill="#f0707a" /></g>);
  if (fx.has("gloom")) out.push(<g key="gl" opacity={0.75}>{[-22, -8, 6, 20].map((x, i) => <path key={i} d={`M${x} ${-4} L${x} ${24 + (i % 2) * 8}`} stroke="#5b4a8a" strokeWidth={3} strokeLinecap="round" />)}</g>);
  return <>{out}</>;
};
const SULK_ID = "usd-sulk";
const SulkDefs = () => <defs><filter id={SULK_ID}><feColorMatrix type="matrix" values="0.22 0.22 0.22 0 0.10 0.2 0.2 0.2 0 0.08 0.26 0.26 0.26 0 0.17 0 0 0 1 0" /></filter></defs>;
/** stride per 16-frame step in pack units: two legs of 47 units swinging +-17 deg */
const STRIDE = 2 * 47 * Math.sin((17 * Math.PI) / 180);
/** x travelled by frame f for a walk [w0, w1] (stops at w1) */
export const walkX = (f: number, walk: [number, number] | undefined, h: number, dir = 1) =>
  walk ? dir * (Math.min(Math.max(f, walk[0]), walk[1]) - walk[0]) * (STRIDE / 16) * (h / UNITS) : 0;
export const VChar: React.FC<VCProps> = ({ c, pose = 1, x: x0, y, h, flip, e = "neutral", talk, gesture = 0, walk, noBlink, blinkNow, openNow, at, until, rot = 0, dir, recolor, fx }) => {
  const f = useCurrentFrame();
  const { offset, env } = useShot();
  if ((at !== undefined && f < at) || (until !== undefined && f >= until)) return null;
  const x = x0 + (dir ? walkX(f, walk, h, dir) : 0);
  const ch = C[c];
  if (!ch) throw new Error(`USD VChar: no character "${c}" in vchars.json`);
  const P = ch.poses[String(pose)];
  const seed = hash(c) + Math.round(x);
  const ex = exAt(e, f);
  const fxs = fxAt(fx, f);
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
    const eyeFx = EYE_FX.some((k) => fxs.has(k)), mouthFx = MOUTH_FX.some((k) => fxs.has(k));
    const eyes = hd.face.filter(isPupil).map(pupilXY);
    let face = eyeFx ? hd.face.filter((e2) => !isPupil(e2)) : hd.face;
    if (blink && !eyeFx) face = blinkify(face);
    const lvl = open ? 1 : 0;
    head = (
      <g transform={`rotate(${tilt} 0 92)`}>
        <G html={H(P.static!)} />
        <g transform={P.dx ? `translate(${P.dx} 0)` : undefined}>
          <G html={H(face)} />
          {mouthFx ? <><FxMouth fx={fxs} open={lvl} f={f} /><G html={H(face.filter((e2) => e2.startsWith("<path") && !/fill="none"/.test(e2)))} /></> : <G html={H(mouth)} />}
          {fxs.size ? <FxFace fx={fxs} eyes={eyes} open={lvl} f={f} /> : null}
        </g>
        {fxs.size ? <FxMarks fx={fxs} f={f} since={fxSince(fx, f)} /> : null}
      </g>
    );
  } else if (fxs.size) {
    head = <g transform={`translate(${P.size[0] * 0} 0)`}><FxMarks fx={fxs} f={f} since={fxSince(fx, f)} /></g>;
  }
  const body = P.mode === "swap" ? P.body! : P.els!.map((s2) => s2);
  const bodyHtml = H(P.mode === "own" && blink ? blinkify(body) : body);
  const walkDip = walking ? (1 - Math.cos((legA * Math.PI) / 180)) * 50 : 0;
  const trem = fxs.has("tremble") ? Math.sin(f * 2.7) * 1.6 : 0;
  return (
    <g transform={`translate(${x + trem * s} ${y}) rotate(${rot}) scale(${(flip ? -1 : 1) * s} ${s})`} filter={fxs.has("sulk") ? `url(#${SULK_ID})` : undefined}>
      {fxs.has("sulk") ? <SulkDefs /> : null}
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
