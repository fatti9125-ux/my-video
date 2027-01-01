import React from "react";
import type { Exp } from "./HC";

/** Drawn eyes and mouths for the "Lost every war" cast: strong, readable feelings in the sheets' own pen ("no expressions you added"). All in head units. */
type Pt = [number, number];
export type Ell = [number, number, number, number];
const INK = "#0c0b0c", RED = "#8e1f24", TONGUE = "#d9696b", TEETH = "#fbf7ee", SKIN_LINE = 15;
export const HW: Record<Exp, string[]> = { n: ["n"], happy: ["happy", "shock", "n"], grin: ["grin", "happy", "shock", "n"], laugh: ["laugh", "happy", "shock", "n"], angry: ["angry", "n"], worried: ["worried", "shock", "n"], shock: ["shock", "n"], smug: ["smug", "n"], sad: ["sad", "shock", "n"], ouch: ["ouch", "shock", "n"], side: ["side", "n"] };
/** how the eye sits in each feeling: s size, top = upper lid (0 open .. 1 shut), tl = tilt of that lid (+ = inner corner down), low = cheek pushed up from below */
const EYE: Record<Exp, { s: number; top: number; tl: number; low: number }> = {
  n: { s: 1, top: 0, tl: 0, low: 0 }, happy: { s: 1.06, top: 0, tl: 0, low: 0.3 }, grin: { s: 1.1, top: 0, tl: 0, low: 0.34 }, laugh: { s: 1, top: 1, tl: 0, low: 0 }, angry: { s: 1.02, top: 0.3, tl: 17, low: 0 }, worried: { s: 1.1, top: 0.14, tl: -20, low: 0 }, shock: { s: 1, top: 0, tl: 0, low: 0 },
  smug: { s: 1.02, top: 0.46, tl: 0, low: 0 }, sad: { s: 1.02, top: 0.36, tl: -20, low: 0 }, ouch: { s: 1, top: 1, tl: 0, low: 0 }, side: { s: 1, top: 0.24, tl: 0, low: 0 },
};
/** blink: 0 open, 1 half, 2 shut. i = 0 near eye (left), 1 far eye (beside the nose) */
export const WEye: React.FC<{ e: Ell; i: number; exp: Exp; blink: 0 | 1 | 2; g: Pt; id: string; pop: number }> = ({ e, i, exp, blink, g, id, pop }) => {
  const [x, y, rx, ry] = e, E = EYE[exp], inn = i ? -1 : 1, L = { fill: "none", stroke: INK, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (exp === "ouch") { const z = ry * 0.92; return <path d={`M ${x - inn * z * 0.85} ${y - z * 0.85} L ${x + inn * z * 0.75} ${y} L ${x - inn * z * 0.85} ${y + z * 0.75}`} {...L} strokeWidth={SKIN_LINE + 2} />; }
  if (exp === "laugh") return <path d={`M ${x - rx * 1.55} ${y + ry * 0.34} Q ${x} ${y - ry * 1.15} ${x + rx * 1.55} ${y + ry * 0.24}`} {...L} strokeWidth={SKIN_LINE + 3} />;
  if (blink === 2) return <path d={`M ${x - rx * 1.6} ${y + ry * 0.16} Q ${x} ${y + ry * 0.92} ${x + rx * 1.6} ${y + ry * 0.08}`} {...L} strokeWidth={SKIN_LINE + 1} />;
  const dx = g[0] * rx * 0.42, dy = g[1] * ry * 0.26;
  if (exp === "shock") { // eyes pop white, small pupil
    const a = rx * (i ? 1.72 : 1.95) * pop, b = ry * 1.62 * pop, q = blink ? 0.5 : 1;
    return <g transform={`translate(${x} ${y}) rotate(-4) scale(1 ${q})`}><ellipse rx={a} ry={b} fill={TEETH} stroke={INK} strokeWidth={13} /><ellipse cx={dx * 0.7 + rx * 0.16} cy={dy} rx={rx * 0.66} ry={ry * 0.62} fill={INK} /></g>; }
  const s = E.s, a = rx * s, b = ry * s, top = Math.max(E.top, blink ? 0.58 : 0), cut = -b * 1.12 + 2.24 * b * top, sl = Math.tan((E.tl * inn * Math.PI) / 180), W = a * 1.55, low = b * (1 - 2 * E.low), cx = x + dx, cy = y + dy;
  return <g transform={`translate(${cx} ${cy})`}>
    <clipPath id={id}><path d={top > 0 ? `M ${-W * 2} ${cut - sl * W * 2} L ${W * 2} ${cut + sl * W * 2} V ${E.low ? low + 4 : b * 2} ${E.low ? `Q 0 ${low - b * 0.6} ${-W * 2} ${low + 4}` : `H ${-W * 2}`} Z` : `M ${-W * 2} ${-b * 2} H ${W * 2} V ${E.low ? low + b * 0.5 : b * 2} ${E.low ? `Q 0 ${low - b * 0.42} ${-W * 2} ${low + b * 0.5}` : `H ${-W * 2}`} Z`} /></clipPath>
    <g clipPath={`url(#${id})`}><ellipse rx={a} ry={b} transform="rotate(-5)" fill={INK} /></g>
    {top > 0 && <path d={`M ${-W} ${cut - sl * W} Q 0 ${cut - 5} ${W} ${cut + sl * W}`} {...L} strokeWidth={SKIN_LINE - 1} />}
    {E.low > 0 && !blink && <path d={`M ${-a * 1.35} ${low + b * 0.52} Q 0 ${low + b * 0.02} ${a * 1.35} ${low + b * 0.46}`} {...L} strokeWidth={SKIN_LINE - 3} />}
  </g>;
};

/** eyes drawn behind glasses (Roosevelt's pince-nez): the drawn eye stays, skin-coloured lids come down over the lens */
export const WLens: React.FC<{ e: Ell; i: number; exp: Exp; blink: 0 | 1 | 2 }> = ({ e, i, exp, blink }) => { const [x, y, rx, ry] = e, shut = blink === 2 || exp === "laugh" || exp === "ouch", top = shut ? 1 : Math.max(blink ? 0.5 : 0, { n: 0, angry: 0.26, worried: 0.2, sad: 0.42, smug: 0.42, side: 0.24, happy: 0, grin: 0, shock: 0, laugh: 1, ouch: 1 }[exp]), low = !shut && (exp === "happy" || exp === "grin"), inn = i ? -1 : 1, tl = exp === "sad" || exp === "worried" ? -0.24 * inn : exp === "angry" ? 0.2 * inn : 0, id = `wl${i}${React.useId()}`, L = { fill: "none", stroke: INK, strokeLinecap: "round" as const, strokeWidth: 13 }, c = -ry + 2 * ry * top, up = exp === "laugh" && blink !== 2;
  if (!top && !low) return null;
  return <g transform={`translate(${x} ${y})`}><clipPath id={id}><ellipse rx={rx - 1} ry={ry - 1} /></clipPath><g clipPath={`url(#${id})`}>{shut ? <><rect x={-rx} y={-ry} width={rx * 2} height={ry * 2} fill="#fabd91" /><path d={up ? `M ${-rx * 0.72} ${ry * 0.3} Q 0 ${-ry * 0.95} ${rx * 0.72} ${ry * 0.2}` : `M ${-rx * 0.78} 0 Q 0 ${ry * 0.75} ${rx * 0.78} ${-ry * 0.06}`} {...L} /></> : <>{top > 0 && <path d={`M ${-rx * 1.2} ${-ry * 1.3} H ${rx * 1.2} V ${c + tl * rx * 1.2} L ${-rx * 1.2} ${c - tl * rx * 1.2} Z`} fill="#fabd91" stroke={INK} strokeWidth={11} />}{low && <path d={`M ${-rx * 1.2} ${ry * 1.3} H ${rx * 1.2} V ${ry * 0.62} Q 0 ${ry * 0.02} ${-rx * 1.2} ${ry * 0.68} Z`} fill="#fabd91" stroke={INK} strokeWidth={10} />}</>}</g></g>; };

const zig = (w: number, h: number) => [-0.5, 0, 0.5].map((u) => `M ${w * u} ${-h * 1.2} V ${h * 1.2}`).join(" ");
/** mouth of a feeling, centred on the man's own mouth. w = half width. open = voice 0..1 (0 = mouth at rest) */
export const WMouth: React.FC<{ at: Pt; w: number; exp: Exp; open: number; id: string }> = ({ at, w, exp, open, id }) => {
  const L = { fill: "none", stroke: INK, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 17 }, big = (k: number, h: number, teeth: boolean) => { const a = w * k, d = `M ${-a} ${-h * 0.3} Q 0 ${h * 0.06} ${a} ${-h * 0.42} Q ${a * 0.86} ${h * 0.92} ${-a * 0.06} ${h} Q ${-a * 0.84} ${h * 0.86} ${-a} ${-h * 0.3} Z`; return <g><clipPath id={id}><path d={d} /></clipPath><path d={d} fill="#1a0f10" /><g clipPath={`url(#${id})`}><ellipse cx={a * 0.05} cy={h * 1.02} rx={a * 0.56} ry={h * 0.48} fill={TONGUE} />{teeth && <path d={`M ${-a * 1.1} ${-h} H ${a * 1.1} V ${-h * 0.1} Q 0 ${h * 0.42} ${-a * 1.1} ${h * 0.02} Z`} fill={TEETH} stroke={INK} strokeWidth={7} />}</g><path d={d} {...L} strokeWidth={14} /></g>; };
  /** clenched teeth: c > 0 corners down, < 0 corners up */
  const grit = (k: number, h: number, c: number) => { const a = w * k, d = `M ${-a} ${h * 0.35 + c} Q 0 ${-h - c * 0.55} ${a} ${-h * 0.15 + c * 0.7} Q ${a * 1.06} ${h * 0.8 + c * 0.7} ${a * 0.86} ${h * 0.86 + c * 0.6} Q 0 ${h * 0.9 - c * 0.95} ${-a * 0.9} ${h * 1.14 + c} Q ${-a * 1.1} ${h * 0.9 + c} ${-a} ${h * 0.35 + c} Z`; return <g><clipPath id={id}><path d={d} /></clipPath><path d={d} fill={TEETH} /><g clipPath={`url(#${id})`}><path d={`M ${-a * 1.1} ${h * 0.72 + c} Q 0 ${h * 0.05 - c * 0.9} ${a * 1.1} ${h * 0.42 + c * 0.7}`} {...L} strokeWidth={7} /><path d={zig(a * 1.15, h * 2)} {...L} strokeWidth={7} /></g><path d={d} {...L} strokeWidth={14} /></g>; };
  const rest = (): React.ReactNode => { switch (exp) {
    case "happy": return <path d={`M ${-w * 1.25} ${-w * 0.34} Q ${-w * 0.1} ${w * 0.86} ${w * 1.2} ${-w * 0.46} M ${-w * 1.42} ${-w * 0.2} L ${-w * 1.12} ${-w * 0.5} M ${w * 1.02} ${-w * 0.62} L ${w * 1.36} ${-w * 0.36}`} {...L} />;
    case "grin": return big(1.3, w * 0.92, true);
    case "laugh": return big(1.36, w * 1.35, true);
    case "smug": return <path d={`M ${-w * 0.95} ${w * 0.1} Q ${w * 0.2} ${w * 0.46} ${w * 1.12} ${-w * 0.52} M ${w * 0.9} ${-w * 0.66} L ${w * 1.3} ${-w * 0.36}`} {...L} />;
    case "angry": return grit(1.12, w * 0.42, w * 0.16);
    case "ouch": return grit(1.15, w * 0.46, w * 0.1);
    case "worried": return grit(1.05, w * 0.3, w * 0.24);
    case "sad": return <path d={`M ${-w * 1.05} ${w * 0.5} Q ${-w * 0.02} ${-w * 0.78} ${w * 1.02} ${w * 0.34}`} {...L} />;
    case "side": return <path d={`M ${-w * 0.7} ${w * 0.08} Q 0 ${w * 0.02} ${w * 0.8} ${-w * 0.12}`} {...L} />;
    default: return null; } };
  const talk = () => (exp === "happy" || exp === "grin" || exp === "laugh" || exp === "smug" ? big(1.12, w * (0.55 + 0.75 * open), true) : null);
  return <g transform={`translate(${at[0]} ${at[1]}) rotate(-5)`}>{open > 0 ? talk() : rest()}</g>;
};
export const drawnTalk = (e: Exp) => e === "happy" || e === "grin" || e === "laugh" || e === "smug";
/** lines on the forehead and between the brows */
export const WLines: React.FC<{ a: Ell; b: Ell; exp: Exp }> = ({ a, b, exp }) => { const mx = (a[0] + b[0]) / 2 + (b[0] - a[0]) * 0.06, my = (a[1] + b[1]) / 2 - a[3] * 1.55, L = { fill: "none", stroke: INK, strokeLinecap: "round" as const, strokeWidth: 8 };
  if (exp === "angry") return <path d={`M ${mx - 13} ${my - 20} Q ${mx - 4} ${my} ${mx - 11} ${my + 22} M ${mx + 12} ${my - 22} Q ${mx + 4} ${my - 2} ${mx + 9} ${my + 17}`} {...L} />;
  return null; };
void RED;
