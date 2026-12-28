import React from "react";
import { hash } from "./acting";

/**
 * Body acting for the hand-drawn cast (skill rule 71). The sheets draw arms as plain pen strokes with a small fork hand, so the
 * puppet draws them itself in the same pen: two joints of fixed length, a hand per gesture, never stretched, never detached.
 * A gesture is two letters, back arm + front arm (the front arm is the one towards the partner), e.g. "HP" = hand on hip, pointing.
 */
export type Pt = [number, number];
export type Hand = "rest" | "open" | "point" | "fist";
type Spec = { w: Pt; e: "d" | "o" | "u"; h: Hand; a: number; z: 0 | 1 | 2; m?: "rub" | "wave" | "shake" | "tap" | "write" };
/** landmarks in the drawing: shoulder of this arm, side (-1 back, 1 front), chin, middle of the eyes, half face width, middle of the chest */
export type Mark = { s: Pt; o: 1 | -1; chin: Pt; eye: Pt; fw: number; cx: number; hem: number; /** elbow points just outside the coat (joints.py): low, high */ el?: Pt; eh?: Pt; /** edge of the coat at hip height */ hip?: Pt; /** as drawn on the sheet: shoulder to finger tip, direction of the hanging arm, pen width */ T: number; hang: Pt; sw: number; /** cloth sleeve (sleeves.py): width, colour, cuff, cuff stripe */ sl?: Sleeve };
export type Sleeve = { w: number; c: string; u?: string; s?: string };
const HS = 0.78, HL = 46;
const reach = (m: Mark) => m.T - HL, UPS = 0.47;
/** offsets are written for a 330 px arm and scaled to the arm this man has on his sheet */
const out = (m: Mark, u: number, v: number): Pt => { const k = reach(m) / 330; return [m.s[0] + m.o * u * k, m.s[1] - v * k]; };
const hang = (m: Mark): Pt => { const k = (reach(m) - 2) / Math.hypot(...m.hang); return [m.s[0] + m.o * m.hang[0] * k, m.s[1] + m.hang[1] * k]; };
/** gesture letters. angle of the hand is in the arm's own frame: 0 = outwards, 90 = up, 180 = across the body */
export const G: Record<string, (m: Mark) => Spec> = {
  D: (m) => ({ w: hang(m), e: "o", h: "rest", a: -Math.atan2(m.hang[1], m.hang[0]) * D2, z: 0 }), // hanging
  H: (m) => ({ w: m.hip ? [m.hip[0] - m.o * 14, m.hip[1]] : out(m, 34, -205), e: "o", h: "fist", a: -165, z: 0 }), // on the hip
  N: (m) => ({ w: out(m, -74, -150), e: "o", h: "rest", a: -140, z: 0 }), // behind the back
  S: (m) => ({ w: out(m, 268, 120), e: "d", h: "open", a: 42, z: 0 }), // spread wide
  U: (m) => ({ w: out(m, 262, 190), e: "o", h: "open", a: 60, z: 0 }), // thrown up
  G: (m) => ({ w: out(m, 214, -18), e: "d", h: "open", a: 30, z: 0 }), // palm up / shrug
  P: (m) => ({ w: out(m, 312, 62), e: "d", h: "point", a: 9, z: 0, m: "tap" }), // pointing at the partner
  I: (m) => ({ w: out(m, 238, 118), e: "d", h: "point", a: 84, z: 0, m: "tap" }), // finger in the air
  F: (m) => ({ w: out(m, 232, 110), e: "d", h: "fist", a: 82, z: 0, m: "shake" }), // shaking a fist
  V: (m) => ({ w: out(m, 128, -262), e: "o", h: "fist", a: -70, z: 0, m: "shake" }), // clenched at the side
  O: (m) => ({ w: out(m, 236, 34), e: "d", h: "open", a: 78, z: 0 }), // "stop"
  W: (m) => ({ w: out(m, 262, 160), e: "d", h: "open", a: 80, z: 0, m: "wave" }), // waving
  T: (m) => ({ w: [m.cx + m.o * 34, m.chin[1] + 172], e: "o", h: "open", a: 158, z: 1 }), // hand on the heart
  X: (m) => ({ w: [m.cx - m.o * 62, m.chin[1] + (m.o > 0 ? 168 : 200)], e: "o", h: "fist", a: m.o > 0 ? 172 : 176, z: 1 }), // arms folded
  M: (m) => ({ w: [m.cx + m.o * 30 + 30, m.chin[1] + 156], e: "o", h: "fist", a: 150, z: 1, m: "rub" }), // rubbing hands / wringing them
  C: (m) => ({ w: [m.chin[0] + m.o * 70, m.chin[1] + 46], e: "o", h: "fist", a: 112, z: 2, m: "tap" }), // hand on the chin
  K: (m) => ({ w: [m.chin[0] + m.o * m.fw * 1.02, m.chin[1] - 34], e: "d", h: "open", a: 104, z: 2 }), // hands to the cheeks
  A: (m) => ({ w: out(m, 226, 118), e: "d", h: "fist", a: 82, z: 0 }), // raising a glass, a hand for the oath
  E: (m) => ({ w: out(m, 244, 26), e: "d", h: "fist", a: 20, z: 0 }), // holding something out
  Z: (m) => ({ w: [m.eye[0] + m.o * 58, m.eye[1] + 84], e: "o", h: "fist", a: 140, z: 2 }), // pinching the nose
  R: (m) => ({ w: [m.cx - 46, m.chin[1] + 190], e: "o", h: "fist", a: 150, z: 1 }), // holding a paper in front of the chest
  Q: (m) => ({ w: out(m, 196, 112), e: "d", h: "fist", a: 12, z: 1 }), // front hand under the barrel of a levelled musket
  J: (m) => ({ w: [m.cx + 34, m.s[1] - 22], e: "o", h: "fist", a: 172, z: 1 }), // the other hand at its trigger
  L: (m) => ({ w: [m.cx + 104, m.chin[1] + 142], e: "o", h: "fist", a: 172, z: 1, m: "write" }), // writing on it
  Y: (m) => ({ w: m.o > 0 ? out(m, 250, -40) : out(m, -318, -60), e: "d", h: "fist", a: m.o > 0 ? 24 : 160, z: 0 }), // both hands forward, pushing something along
  B: (m) => ({ w: [m.chin[0] + m.o * m.fw * 1.3, m.chin[1] - 20], e: "d", h: "open", a: 100, z: 0 }), // hand to the forehead
};
const D2 = 180 / Math.PI, wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
type J = { a1: number; a2: number; ah: number; u: number; v: number };
/** joint angles (arm frame) that bring the wrist to its mark; the arm never gets longer */
export const solve = (m: Mark, q: Spec): J => {
  // in front of the body the elbow is locked just outside the coat, so the forearm always comes round the edge and never starts on the cloth
  const el = q.z === 1 ? m.el : q.h === "fist" && q.z === 2 ? m.eh : undefined;
  if (el) { const ax = (el[0] - m.s[0]) * m.o, ay = m.s[1] - el[1], bx = (q.w[0] - el[0]) * m.o, by = el[1] - q.w[1]; return { a1: Math.atan2(ay, ax) * D2, a2: Math.atan2(by, bx) * D2, ah: q.a, u: Math.hypot(ax, ay), v: Math.min(reach(m) * 0.64, Math.hypot(bx, by)) }; }
  const UP = reach(m) * UPS, FO = reach(m) - UP;
  const x = (q.w[0] - m.s[0]) * m.o, y = m.s[1] - q.w[1], d = Math.min(UP + FO - 3, Math.max(40, Math.hypot(x, y))), b = Math.atan2(y, x) * D2;
  const c = Math.acos(Math.max(-1, Math.min(1, (UP * UP + d * d - FO * FO) / (2 * UP * d)))) * D2, cand = [b + c, b - c];
  const sc = (t: number) => { const ex = Math.cos(t / D2), ey = Math.sin(t / D2); return q.e === "d" ? -ey + ex * 0.25 : q.e === "o" ? ex - ey * 0.5 : ey; };
  const a1 = sc(cand[0]) > sc(cand[1]) ? cand[0] : cand[1], px = d * Math.cos(b / D2) - UP * Math.cos(a1 / D2), py = d * Math.sin(b / D2) - UP * Math.sin(a1 / D2);
  return { a1, a2: Math.atan2(py, px) * D2, ah: q.a, u: UP, v: FO };
};
/** a gesture lands in 7 frames: small wind-up, past the mark, settle */
const SW = [-0.09, 0.3, 0.8, 1.13, 1.06, 0.98, 1];
export const swing = (n: number) => (n < 0 ? 0 : n >= SW.length ? 1 : SW[n]);
export type Beat = [number, string];

// calm by default: the sheets' own stances (arms down, one hand on the hip, one hand talking); big gestures are for directed beats only
const TALK: Record<string, string[]> = {
  n: ["DG", "HG", "DI"], happy: ["DG", "HG"], grin: ["HG", "DW"], angry: ["HP", "HI", "DP"], worried: ["DG", "DC"],
  shock: ["GG"], smug: ["HG", "HI"], sad: ["DG"], laugh: ["DT"], ouch: ["DB"], side: ["HG", "HC"],
};
const REST: Record<string, string[]> = {
  n: ["DD", "HD"], happy: ["DD", "HD"], grin: ["HD", "HH"], angry: ["HD", "VV"], worried: ["DD", "MM"],
  shock: ["GG", "DB"], smug: ["HD", "XX"], sad: ["DD"], laugh: ["DT"], ouch: ["DB"], side: ["XX", "HD"],
};
/** nobody stands in one stance for long: what a calm directed stance turns into after two or three seconds (and back again) */
const NEXT: Record<string, string[]> = { DD: ["HD", "DG", "DH"], HD: ["DD", "HG", "DH"], DH: ["DD", "HD", "GD"], HH: ["HD", "HG", "DH"], NN: ["ND", "DD"], DN: ["DD", "NN"], ND: ["NN", "DD"], XX: ["XX", "HX", "XX"], HX: ["XX", "HD"], NH: ["DH", "HD"] };
/** gestures picked from the feeling and the voice: a new one on every change of feeling, on stressed words while talking, and now and then while listening */
export const direct = (o: { f: number; at: number; seed: number; exp: (f: number) => string; changes: number[]; talking: (f: number) => boolean; hits: number[]; act?: Beat[]; /** may shift stance on his own */ live?: boolean }): Beat[] => {
  const L: Beat[] = []; let last = -99, i = 0;
  const own = (f: number) => o.act?.some(([t], k) => f >= t && (k + 1 < o.act!.length ? f < o.act![k + 1][0] : true) && o.act![k][1] !== "*");
  const put = (f: number, c?: string) => { if (c) { L.push([f, c]); last = f; return; } const s = (o.talking(f) ? TALK : REST)[o.exp(f)] ?? REST.n; let k = Math.floor(hash(i++, o.seed) * s.length); if (L.length && s[k] === L[L.length - 1][1]) k = (k + 1) % s.length; L.push([f, s[k]]); last = f; };
  for (let f = o.at; f <= o.f; f++) {
    const a = o.act?.find(([t]) => Math.max(t, o.at) === f);
    if (a && a[1] !== "*") { put(f, a[1]); continue; }
    if (own(f)) {
      if (!o.live) continue;
      const cur = [...o.act!].reverse().find(([t]) => t <= f)?.[1] ?? "", alt = NEXT[cur], nx = o.act!.find(([t]) => t > f)?.[0] ?? 1e9;
      if (alt && nx - f > 20 && f - last >= 46 + Math.floor(hash(i + 3, o.seed) * 34)) { const now = L[L.length - 1]?.[1]; i++; put(f, now === cur || !now ? alt[Math.floor(hash(i, o.seed + 1) * alt.length)] : cur); }
      continue;
    }
    if (f === o.at || (a && a[1] === "*")) put(f);
    else if (o.changes.includes(f)) put(f);
    else if (o.talking(f) && (!o.talking(f - 1) || (f - last >= 54 && o.hits.includes(f)))) put(f);
    else if (!o.talking(f) && f - last >= 170 + ((o.seed * 7 + i * 13) % 60)) put(f);
  }
  return L;
};

const INKC = "#0c0b0c";
const line = (a: number, l: number, w = 14, x = 0, y = 0) => { const r = a / D2, c = Math.cos(r), s = Math.sin(r); return <path key={`${a}${l}`} d={`M ${x} ${y} Q ${x + c * l * 0.5 - s * 3} ${y + s * l * 0.5 + c * 3} ${x + c * l} ${y + s * l}`} strokeWidth={w} />; };
export const HANDS: Record<Hand, React.ReactNode> = {
  rest: <>{line(-38, 50)}{line(-4, 56)}{line(30, 50)}</>,
  open: <>{line(-56, 50)}{line(-20, 62)}{line(10, 62)}{line(42, 52)}</>,
  point: <>{line(-3, 88, 15)}<path d="M 6 4 C 10 -14 40 -14 42 4 C 44 24 14 28 6 4 Z" fill={INKC} strokeWidth={9} />{line(-52, 34, 13, 10, -4)}<path d="M 24 8 q 8 2 14 -2" stroke="#5a5450" strokeWidth={3.5} /></>,
  fist: <><path d="M 0 -4 C 4 -24 44 -24 48 -2 C 50 24 8 28 0 6 Z" fill={INKC} strokeWidth={9} />{line(-58, 26, 13, 14, -6)}<path d="M 27 -10 q 8 0 13 5 M 28 1 q 7 0 12 3 M 27 11 q 6 0 10 1" stroke="#5a5450" strokeWidth={3.5} /></>,
};
/** one arm at frame f: joints interpolated between the last two gestures, plus the small life each gesture has of its own */
export const armAt = (m: Mark, beats: Beat[], f: number, pulse: number, seed: number) => {
  const k = m.o < 0 ? 0 : 1, n = beats.length - 1, c1 = beats[n]?.[1][k] ?? "D", now = G[c1](m), was = n > 0 ? G[beats[n - 1][1][k]](m) : now;
  const t = n > 0 ? swing(f - beats[n][0]) : 1, A = solve(m, was), B = solve(m, now), mix = (a: number, b: number) => a + wrap(b - a) * t;
  let a1 = mix(A.a1, B.a1), a2 = mix(A.a2, B.a2), ah = mix(A.ah, B.ah); const on = f - (beats[n]?.[0] ?? 0) > 5;
  const lerp = (a: number, b: number) => a + (b - a) * Math.max(0, Math.min(1, t)), front = now.z === 1 || (now.z === 2 && now.h === "fist");
  const w = (front ? 0.35 : 1) * Math.sin((f + seed) / 17 + k * 1.9); a1 += w * 1.3; a2 += w * 2.1;
  if (on && now.m === "wave") { a2 += Math.sin(f * 0.75) * 17; ah += Math.sin(f * 0.75 - 0.6) * 14; }
  if (on && now.m === "shake") { const q = Math.sin(f * 1.05) * (3 + pulse * 7); a2 += q; a1 += q * 0.4; ah += q; }
  if (on && now.m === "rub") { const q = Math.sin(f * 0.42 + k * Math.PI) * 5; a2 += q; }
  if (on && now.m === "write") { a2 += Math.sin(f * 0.9) * 3.2 + Math.sin(f * 0.13) * 5; ah += Math.sin(f * 0.9 + 1) * 7; }
  if (on && now.m === "tap") { a2 += pulse * 9; ah += pulse * 6 + Math.sin(f / 9) * 2; }
  if (on && !now.m && now.z === 0) { a1 += pulse * 6; a2 += pulse * 11; ah += pulse * 8; }
  return { a1, a2, ah, u: lerp(A.u, B.u), v: lerp(A.v, B.v), sw: m.sw, h: t > 0.5 ? now.h : was.h, fold: /[XTM]/.test(c1) && t > 0.5, z: (t > 0.5 ? now.z : was.z) as 0 | 1 | 2 };
};
/** forearm in a cloth sleeve with its cuff; behind the body both halves share one fill, so no crease line crosses the elbow */
const SleeveFore: React.FC<{ sl: Sleeve; up?: string; d: string; x: number; y: number; a: number }> = ({ sl, up, d, x, y, a }) => {
  const w = sl.w, h = w * 0.72; return (
    <>
      <path d={d} strokeWidth={w + 27} strokeLinecap="butt" />
      {up && <path d={up} stroke={sl.c} strokeWidth={w} />}<path d={d} stroke={sl.c} strokeWidth={w} strokeLinecap={sl.u ? "round" : "butt"} />
      <g transform={`translate(${x} ${y}) rotate(${a})`}>{sl.u ? <><path d={`M ${-w * 1.18} ${-h} L 2 ${-h * 1.12} L 4 ${h * 1.08} L ${-w * 1.14} ${h * 0.98} Z`} fill={sl.u} strokeWidth={13.5} />{sl.s && <path d={`M ${-w * 0.98} ${-h * 0.72} L ${-w * 0.96} ${h * 0.7}`} stroke={sl.s} strokeWidth={9} strokeLinecap="butt" />}</> : <path d={`M 0 ${-w / 2 - 4} L 0 ${w / 2 + 4}`} strokeWidth={14} />}</g>
    </>);
};
/** drawn in two parts: "up" = shoulder to elbow, always BEHIND the coat (so the arm grows out of the shoulder), "fore" = elbow to hand, in the layer the gesture needs */
export const Arm: React.FC<{ m: Mark; q: ReturnType<typeof armAt>; part: "up" | "fore"; children?: React.ReactNode }> = ({ m, q, part, children }) => {
  const r = (a: number) => a / D2, ex = q.u * Math.cos(r(q.a1)), ey = -q.u * Math.sin(r(q.a1)), wx = ex + q.v * Math.cos(r(q.a2)), wy = ey - q.v * Math.sin(r(q.a2));
  const bow = (ax: number, ay: number, bx: number, by: number, d: number) => { const l = Math.hypot(bx - ax, by - ay) || 1; return `M ${ax} ${ay} Q ${(ax + bx) / 2 - ((by - ay) / l) * d} ${(ay + by) / 2 + ((bx - ax) / l) * d} ${bx} ${by}`; };
  return (
    <g transform={`translate(${m.s[0]} ${m.s[1]}) scale(${m.o} 1)`} fill="none" stroke={INKC} strokeLinecap="round" strokeLinejoin="round">
      {part === "up" ? <><path d={bow(0, 0, ex, ey, 4)} strokeWidth={m.sl ? m.sl.w + 27 : q.sw + 1} />{m.sl && <path d={bow(0, 0, ex, ey, 4)} stroke={m.sl.c} strokeWidth={m.sl.w} />}</> : <>
        {m.sl ? <SleeveFore sl={m.sl} up={q.z === 0 ? bow(0, 0, ex, ey, 4) : undefined} d={bow(ex, ey, wx, wy, -4)} x={wx} y={wy} a={-q.a2} /> : <>
        {q.fold && <path d={bow(ex + (wx - ex) * 0.42, ey + (wy - ey) * 0.42, wx, wy, -2)} stroke="#6b645f" strokeWidth={q.sw + 6} />}
        <path d={bow(ex, ey, wx, wy, -4)} strokeWidth={q.sw} /></>}
        <g transform={`translate(${wx} ${wy}) rotate(${-q.ah})`}>{children && <g transform={`translate(26 0) rotate(${q.ah})`}>{children}</g>}<g transform={`scale(${m.sl ? 1.06 : HS})`}>{HANDS[q.h]}</g></g></>}
    </g>);
};
