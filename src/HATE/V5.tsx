import React from "react";
import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SImg, useShot } from "../Thanksgiving3/Kit";
import { mouthAt } from "../Thanksgiving/LayerPuppet";
import { BlinkCtx, blinksFor, blinkState, closedAt, hash, whoIs } from "./acting";
import { drawnTalk, HW, WEye, WLens, WLines, WMouth, type Ell } from "./WFace";
import { type Beat, direct, type Hand, HANDS, G as GEST, type Mark, type Pt, solve } from "./Body";
import type { Exp, HCProps, PMeta } from "./HC";

/**
 * Living bodies for the V5 / V6 hand-drawn pack (skill rule 82). The sheets draw a man as a big head, a small coat and plain pen strokes
 * for arms and legs, so everything below the chin is posed joint by joint: hips that carry the weight, knees that bend, feet that stay on
 * the floor or take a step, a spine that leans into the gesture, and arms, hands and head that follow a few frames later.
 * Nothing is ever a frozen drawing that slides.
 */
type Box = [number, number, number, number];
type H5 = { /** how the drawn head was turned onto the body (vecbuild.py) */ G?: number[]; W: number; H: number; chin: number; cx: number; open: number; eyes: Pt[]; E: (Box | null)[]; B: (Box | null)[]; M?: Box };
export type C5 = { poses: Record<string, PMeta>; heads: Record<string, H5>; exp: Record<string, string>; v5: 1; /** parts are SVG */ svg?: 1 };
export type Stance = "kneel" | "ride" | "sit";
/** whole drawn bodies without loose limbs: they only sway about the ground */
const SOLID = new Set(["WW_Kaiser", "WW_KaiserT", "WW_Wilson", "WW_WilsonL", "WW_Corporal", "WW_CorporalN", "WW_Japanese", "WW_Prisoner"]);
const LENSED = new Set(["WW_TR", "WW_Wilson", "WW_WilsonL", "WW_Japanese", "WW_Prisoner"]);
const INKC = "#0c0b0c", D2 = 180 / Math.PI;
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic), clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
/** a move with weight: small wind-up, fast travel, past the mark, settle (n = frames since the cue) */
const spring = (n: number) => { if (n <= 0) return 0; if (n < 3) return -0.1 * Math.sin((n / 3) * Math.PI); const t = n - 2.4; return 1 - Math.exp(-t / 3.1) * Math.cos(t * 0.42); };
const bump = (n: number, a: number, b: number) => (n < a || n > b ? 0 : Math.sin(((n - a) / (b - a)) * Math.PI));

/** what the whole body does with a gesture of the front arm: lean, crouch, hips forward, front step, back step, head, shoulders */
type Bd = { l?: number; y?: number; x?: number; f?: number; b?: number; h?: number; s?: number };
const BODY: Record<string, Bd> = {
  D: {}, H: { x: 12, l: -2, h: 2, f: 10, b: -8 }, N: { l: -2.5, h: -2 }, S: { l: -4, y: 8, f: 26, b: -26, h: -3 }, U: { l: -6, y: -2, f: 24, b: -28, h: -6 }, G: { s: 9, h: 6, l: -1.5, y: 5, f: 10, b: -10 },
  P: { l: 8, y: 14, x: 22, f: 58, b: -30, h: -3 }, I: { l: 3, y: 3, x: 6, f: 20, b: -10, h: -3 }, F: { l: 7, y: 12, x: 10, f: 40, b: -20, h: -2 }, V: { l: 5, y: 12, f: 22, b: -24, h: 3 }, O: { l: -6, y: 12, x: -14, f: 26, b: -46, h: 3 },
  W: { l: -3, x: 4, f: 14, b: -12, h: -4 }, T: { l: -3, h: -5, s: 3 }, X: { l: -4, x: -4, f: 18, b: -16, h: 2 }, M: { l: 5, y: 12, h: 6, s: 4 }, C: { l: 3, x: 6, h: 5, f: 12, b: -6 }, K: { l: 4, y: 12, h: -2, s: 6 },
  A: { l: -2, h: -4, f: 14, b: -12 }, E: { l: 6, y: 8, x: 12, f: 38, b: -20, h: 1 }, Z: { l: 7, y: 9, h: 10 }, R: { l: 2, h: 6, f: 12, b: -10 }, Q: { l: 7, y: 20, x: 8, f: 62, b: -42, h: 2 }, J: { l: 3 }, L: { l: 8, y: 6, h: 8 }, Y: { l: 11, y: 10, x: 12, f: 40, b: -40 }, B: { l: -6, y: 6, h: -7, f: 14, b: -22 },
};
const FEEL: Record<Exp, Bd> = { n: {}, happy: { l: -2, y: -2, h: -3 }, grin: { l: -3, y: -3, h: -4, s: 2 }, angry: { l: 4, y: 5, h: 3 }, worried: { l: -2, y: 8, h: 2, s: 5 }, shock: { l: -7, y: -2, b: -34, h: -5, s: 7 }, smug: { l: -4, h: -4 }, sad: { l: 4, y: 12, h: 8 }, laugh: { l: -7, h: -8 }, ouch: { l: 8, y: 22, h: 8, s: 5 }, side: { l: -2, h: 4 } };
const KEYS = ["l", "y", "x", "f", "b", "h", "s"] as const;
type Full = Record<(typeof KEYS)[number], number>;
const ZERO: Full = { l: 0, y: 0, x: 0, f: 0, b: 0, h: 0, s: 0 };
/** the drawn figure stands upright with its head square on the collar: gestures live in the arms, the trunk only follows */
const AMT: Full = { l: 0.5, y: 0.35, x: 0.7, f: 0.8, b: 0.8, h: 0.4, s: 0.7 };
const poseOf = (act: string): Full => { const o = { ...ZERO }, B = BODY[act[1]] ?? {}, A = BODY[act[0]] ?? {}; for (const k of KEYS) o[k] = AMT[k] * ((B[k] ?? 0) + (A[k] ?? 0) * (act[0] === act[1] ? 0.15 : 0.35)); return o; };
const pick = <T,>(v: T | [number, T][], f: number): T => { if (!Array.isArray(v)) return v; let c = (v as [number, T][])[0][1]; for (const [t, x] of v as [number, T][]) if (f >= t) c = x; return c; };

/** two bones between a and b; the joint bulges to side s (1 = forward) */
const knee = (a: Pt, b: Pt, l1: number, l2: number, s: number): Pt => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(1, Math.min(l1 + l2 - 0.5, Math.hypot(dx, dy))), q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)), ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy); return [a[0] + ux * q + uy * h * s, a[1] + uy * q - ux * h * s]; };
/** a pen stroke through three points with a soft corner in the middle */
const limb = (a: Pt, m: Pt, b: Pt, r = 26) => { const u = Math.min(r, Math.hypot(m[0] - a[0], m[1] - a[1]) * 0.6), v = Math.min(r, Math.hypot(b[0] - m[0], b[1] - m[1]) * 0.6), n = (p: Pt, q: Pt, k: number): Pt => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] + ((q[0] - p[0]) / d) * k, p[1] + ((q[1] - p[1]) / d) * k]; }, c = n(m, a, u), e = n(m, b, v); return `M ${a[0]} ${a[1]} L ${c[0]} ${c[1]} Q ${m[0]} ${m[1]} ${e[0]} ${e[1]} L ${b[0]} ${b[1]}`; };

type Leg = { foot: Pt; toe: number; /** direction of the foot: 1 forward, -1 back */ d: number; knee?: Pt };
/** speed of the feet, in drawing units per frame: the walk and the run of every man of this pack */
export const WALKV = 13.2, RUNV = 31;
const BALL = 62, sm = (a: number, b: number, v: number) => { const q = clamp((v - a) / (b - a)); return q * q * (3 - 2 * q); };
/** The gait: both legs do exactly the same thing half a cycle apart, each about its own hip. A planted foot goes back at ground speed, the heel comes up over the
 *  ball of the foot, the leg swings through with a bent knee and lands on its heel. v = 0..1 of the cycle, a = half a step, d = share on the ground. */
const gait = (v0: number, a: number, d: number, lift: number, fast: boolean): { x: number; y: number; toe: number } => {
  const v = ((v0 % 1) + 1) % 1, up = fast ? 46 : 30, sh = fast ? 0.12 * a : 0, off = fast ? 0.45 : 0.62, heel = (t: number) => ({ x: BALL * (1 - Math.cos(t / D2)), y: BALL * Math.sin(t / D2) });
  if (v < d) { const q = v / d, t = up * sm(off, 1.0, q), h = heel(t); return { x: a * (1 - 2 * q) - sh + h.x, y: h.y, toe: q < 0.2 ? -13 * (1 - q / 0.2) : t }; }
  const q = (v - d) / (1 - d), h = heel(up), p0 = -a - sh + h.x, p1 = a - sh, m = (-2 * a * (1 - d)) / d * (fast ? 0.45 : 0.6), q2 = q * q, q3 = q2 * q;
  return { x: (2 * q3 - 3 * q2 + 1) * p0 + (q3 - 2 * q2 + q) * m + (-2 * q3 + 3 * q2) * p1 + (q3 - q2) * m, y: h.y * (1 - sm(0, 0.7, q)) + lift * Math.sin(Math.PI * Math.pow(q, fast ? 0.8 : 0.9)), toe: mix(up, -13, sm(0.1, 0.85, q)) };
};
/** a foot as on the sheets: long, flat, thin at the toe; origin = ankle */
const FOOT = (w: number) => { const h = w / 2; return `M ${-h} ${-h * 0.5} L ${-h * 0.98} ${h * 0.5} Q ${-h * 0.9} ${h} ${-h * 0.2} ${h} L 84 ${h * 0.94} Q 97 ${h * 0.86} 95 ${h * 0.22} Q 92 ${-h * 0.26} 78 ${-h * 0.2} L ${h * 1.3} ${-h * 0.36} L ${h} ${-h * 0.9} Z`; };

const im = (f: string, b: Box, key?: string) => <SImg key={key ?? f} href={staticFile(f)} x={b[0]} y={b[1]} width={b[2]} height={b[3]} />;
/** how each expression is made from the drawn heads: pupil size, brow lift l / r, brow tilt, own mouth kept open */
const FACE: Record<Exp, { p: number; bl: number; br: number; r: number; m: "own" | "beat" | "shut"; sq?: number }> = {
  n: { p: 1, bl: 0, br: 0, r: 0, m: "shut" }, happy: { p: 1, bl: -12, br: -12, r: 0, m: "shut" }, grin: { p: 1.04, bl: -18, br: -18, r: 0, m: "own" }, angry: { p: 0.96, bl: 5, br: 5, r: 4, m: "beat" }, worried: { p: 1.04, bl: -4, br: -4, r: 0, m: "beat" }, shock: { p: 1.2, bl: -20, br: -20, r: 0, m: "own" },
  smug: { p: 1, bl: 4, br: -18, r: 0, m: "shut", sq: 0.8 }, sad: { p: 1, bl: 0, br: 0, r: 0, m: "shut", sq: 0.86 }, laugh: { p: 1, bl: -16, br: -16, r: 0, m: "own", sq: 0.01 }, ouch: { p: 1, bl: 8, br: 8, r: 0, m: "own", sq: 0.01 }, side: { p: 1, bl: 5, br: -10, r: 0, m: "shut" },
};
const HEAD: Record<Exp, string[]> = { n: ["n"], happy: ["happy", "n"], grin: ["grin", "happy", "n"], angry: ["angry", "n"], worried: ["worried"], shock: ["shock", "worried"], smug: ["happy", "n"], sad: ["sad", "worried"], laugh: ["laugh", "happy", "n"], ouch: ["ouch", "worried"], side: ["side", "n"] };

/** the sabre scar Jackson carried from 1781 on, on the brow of each drawn head (head coordinates); the boy before the wound is another entry of the cast */
const SCAR: Record<string, { c: string; h: Record<string, [Pt, Pt]> }> = {
  Andrew_Jackson_1781: { c: "#a53a2a", h: { "4": [[404, 342], [350, 512]], "5": [[424, 318], [366, 500]], "6": [[352, 346], [316, 512]] } },
  Andrew_Jackson_1815: { c: "#b0573c", h: { "4": [[424, 340], [392, 566]], "5": [[486, 316], [430, 520]], "6": [[380, 356], [342, 590]] } },
};
const Scar: React.FC<{ c: string; a: Pt; b: Pt }> = ({ c, a, b }) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), nx = -dy / n, ny = dx / n, at = (t: number, o: number) => `${a[0] + dx * t + nx * o} ${a[1] + dy * t + ny * o}`; return <g fill="none" stroke={c} strokeLinecap="round"><path d={`M ${at(0, 0)} Q ${at(0.5, 9)} ${at(1, 0)}`} strokeWidth={12} />{[0.3, 0.52, 0.74].map((t) => <path key={t} d={`M ${at(t, -13)} L ${at(t + 0.03, 21)}`} strokeWidth={7} />)}</g>; };

export const HC5: React.FC<HCProps & { M: C5 }> = ({ M, c, p = 0, x, y, k = 0.6, flip, e = "n", talk, at = 0, until, walk = 0, walkUntil, enter, dist = 900, frames = 12, lean = 0, bounce = 0, shiver = 0, fx, blink = true, asleep, look, act, hold, hat, legs: showLegs = true, carry, ph = 0, jog, tread, stance, stanceAt, limp, ride, after, children }) => {
  const f = useCurrentFrame(), { offset, env, stress: st } = useShot(), m = M.poses["0"], uid = React.useId(), bc = React.useContext(BlinkCtx); void p;
  if (f < at || (until !== undefined && f >= until)) return null;
  const lf = f - at, seed = Math.abs(Math.round((ride?.[2] ?? x) * 7 + c.length * 31 + c.charCodeAt(3) * 13)) % 83, eAt = (n: number) => pick<Exp>(e as Exp | [number, Exp][], n), exp = eAt(f);
  // ---- voice
  const isTalk = (n: number) => (Array.isArray(talk) ? n >= talk[0] && n < talk[1] : !!talk), talking = isTalk(f), mo = mouthAt(f, env ?? [], offset);
  const open = talking && mo.open ? clamp((mo.level - 2) / 6, 0.3, 1) : 0;
  const hits = (st ?? []).map((q) => (q - offset) * 30), emph = (n: number) => { let v = 0; if (isTalk(n)) for (const s of hits) { const d = n - s; if (d > -2 && d < 14) v = Math.max(v, d < 3 ? (d + 2) / 5 : 1 - (d - 3) / 11); } return io(clamp(v)); };
  // ---- the script of the body: gestures and feelings, with the frame each one starts
  const list = Array.isArray(e) ? (e as [number, Exp][]).filter(([t], i, a) => i === 0 || a[i - 1][1] !== a[i][1]) : [[at, e as Exp]] as [number, Exp][];
  const changes = list.slice(1).map(([t]) => Math.round(t)).filter((t) => t > at);
  const beats = direct({ f, at, seed, exp: eAt, changes, talking: isTalk, hits: hits.map(Math.round), act: typeof act === "string" ? [[at, act]] : act?.map(([t, a]) => [Math.round(t), a] as Beat), live: !hold && !walk && !stance && !limp });
  const nb = (n: number) => { let i = 0; for (let j = 0; j < beats.length; j++) if (beats[j][0] <= n) i = j; return i; };
  const fi = (n: number) => { let i = 0; for (let j = 0; j < list.length; j++) if (list[j][0] <= n) i = j; return i; };
  const running = !!enter && lf < frames, runOut = enter ? lf - frames : 99;
  const walking = walk !== 0 && lf >= 0 && (walkUntil === undefined || f < walkUntil), moving = walking || running, stopAt = walk !== 0 && walkUntil !== undefined && !walking ? f - walkUntil : enter ? runOut : 99;
  const legs = m.limbs.filter((l) => l.kind === "leg"), hipY = legs[0]?.pivot[1] ?? m.hem, L = m.ground - hipY, bone = (L * 1.006) / 2;
  /** posture at frame n (drawing units), before the legs are worked out */
  const post = (n: number): Full => {
    const i = nb(n), a = poseOf(beats[i]?.[1] ?? "DD"), b = i > 0 ? poseOf(beats[i - 1][1]) : a, t = i > 0 ? spring(n - beats[i][0]) : 1, j = fi(n), E = FEEL[list[j][1]], E0 = j > 0 ? FEEL[list[j - 1][1]] : E, u = j > 0 && list[j][0] > at ? spring(n - list[j][0]) : 1, o = { ...ZERO };
    const still = moving ? 0.25 : stance ? 0.35 : showLegs ? 1 : 0.6, q = moving ? 0 : 1;
    for (const w of KEYS) o[w] = (b[w] + (a[w] - b[w]) * t + 0.8 * AMT[w] * ((E0[w] ?? 0) + ((E[w] ?? 0) - (E0[w] ?? 0)) * u)) * still;
    // weight goes from one foot to the other, never at the same moment in two people
    const SL = 74 + (seed % 23), k0 = (n + seed * 3) / SL, si = Math.floor(k0), side = (z: number) => (hash(z, seed + 11) > 0.5 ? 1 : -1) * (0.55 + 0.45 * hash(z, seed + 3)), sw = mix(side(si - 1), side(si), io(clamp((k0 - si) * 4.2))), sh = bump((k0 - si) * SL, 0, SL * 0.24);
    o.x += sw * 13 * q * still; o.l -= sw * 1.1 * q; o.y += sh * 4 * q; o.h += sw * 0.9 * q;
    // dip and rise on every new gesture and feeling, a nod with the whole trunk on a stressed word
    const d1 = i > 0 ? n - beats[i][0] : 99, d2 = j > 0 ? n - list[j][0] : 99; o.y += (bump(d1, 0, 6) * 9 - bump(d1, 5, 13) * 5 + bump(d2, 0, 5) * 8 - bump(d2, 4, 12) * 6) * q;
    const em = emph(n); o.y += em * 5; o.l += em * 1.3; o.h -= em * 1.8; o.s += em * 2.5;
    if (isTalk(n)) { o.h += Math.sin((n + seed) / 7.5) * 1.1; o.l += Math.sin((n + seed) / 16) * 0.7; }
    if (list[j][1] === "laugh") { const g = Math.abs(Math.sin(n * 0.5)); o.y -= g * 9; o.s += g * 5; o.h -= g * 3; }
    // the head looks about on its own slow clock
    const hk = (n + seed * 5) / 53, hi = Math.floor(hk), ha = (z: number) => (hash(z, seed + 5) * 2 - 1) * 1.8; o.h += mix(ha(hi - 1), ha(hi), io(clamp((hk - hi) * 4.5))) * q;
    return o;
  };
  const S = post(f), Sl = post(f - 3), hop = (() => { const d = f - (fi(f) > 0 ? list[fi(f)][0] : -99); return showLegs && !stance && (exp === "shock" || exp === "grin") ? bump(d, 3, 9) * (exp === "shock" ? 34 : 18) : 0; })();
  // ---- walking and running: the ground covered is exactly the planted foot's way back
  const wkd = walk !== 0 && walkUntil !== undefined && !walking && f >= walkUntil, ex0 = after && !moving ? after : undefined, fast = running || !!jog || !!ex0?.[2] || (runOut >= 0 && runOut < 9 && !!enter), wk = running ? 1 : Math.abs(walk) || 1, back = !running && walk !== 0 && (walk > 0) === !!flip, v = (fast ? RUNV : WALKV) * wk;
  const half = L * (fast ? 0.62 : L < 150 ? 0.54 : 0.47), duty = fast ? 0.42 : 0.5, per = (2 * half) / (duty * v), clock = moving ? lf : ex0 ? ex0[0] - ex0[1] : wkd ? walkUntil! - at : enter ? frames : 0, u0 = ((back ? -1 : 1) * clock) / per + ph / (2 * Math.PI);
  /** 1 while the legs walk; eases to 0 in the eight frames after the last step, so nobody snaps from a stride into a stand */
  const since = moving ? 0 : ex0 ? f - ex0[0] : wkd ? f - walkUntil! : enter ? runOut : 99, go = moving ? 1 : 1 - sm(0, 8, since), tw = walking ? lf : walkUntil !== undefined && walk ? walkUntil - at : 0, travel = tread ? 0 : Math.sign(walk) * v * k * tw;
  let dx = travel; if (running) dx += (enter === "left" ? -1 : 1) * RUNV * k * (frames - lf); void dist; void stopAt; if (shiver && f % 2) dx += shiver;
  const br = Math.sin((f + seed) / 13), stop = !moving && since < 26 ? Math.exp(-since / 6) * Math.sin(since * 0.45) : 0, FULL = 2 * bone;
  // the hips ride one smooth wave per step: low as a foot lands, high as the body passes over it (run: low in the middle of the step, high in the air)
  const dip = FULL - Math.sqrt(FULL * FULL - half * half), c2 = Math.cos(4 * Math.PI * u0), b0 = FULL - Math.sqrt(FULL * FULL - 0.88 * 0.88 * half * half), wave = fast ? b0 + L * 0.055 + L * 0.06 * Math.cos(4 * Math.PI * (u0 - duty / 2)) : dip * (0.5 + 0.5 * c2) + L * 0.012;
  const m0 = 1 - go; let hx = S.x * (moving ? 0.4 : m0), hy = S.y * m0 + wave * go, lb = S.l + (fast ? 9 : back ? -2 : 2.4) * go - stop * 5; const air = hop + (bounce ? Math.abs(Math.sin((f / 7) * Math.PI)) * bounce : 0); if (stop) hx += stop * 8;
  if (ride) { lb += 3 + Math.sin(ride[0] + 0.9) * 3 * ride[1]; hy += Math.abs(Math.sin(ride[0] * 0.5 + 0.2)) * -13 * ride[1]; }
  const kn = stance === "kneel" ? spring(f - (stanceAt ?? at - 99)) : 0, lp = clamp(limp ?? 0);
  if (kn) { hy = mix(hy, L * 0.5, kn); lb += 5 * kn; }
  const solid = SOLID.has(c); if (solid) { hx = 0; hy = 0; lb *= 0.35; }
  // ---- feet
  const near2 = 1 - 0.62 * go, hip = (l: PMeta["limbs"][number]): Pt => { const a = (lb * 0.3 * m0) / D2, X = (l.pivot[0] - m.cx) * near2; return [m.cx + hx + X * Math.cos(a), hipY + hy + X * Math.sin(a)]; };
  const ANK = m.ground - (legs[0]?.sw ?? 20) * 0.5, planted = (l: PMeta["limbs"][number], back: boolean): Leg => { const w = back ? "b" : "f", i = nb(f), now = S[w], bt = i > 0 ? f - beats[i][0] : 99, was = i > 0 ? poseOf(beats[i - 1][1])[w] : now, to = poseOf(beats[i]?.[1] ?? "DD")[w], mv = Math.abs(to - was) > 9 ? bump(bt, back ? 3 : 1, back ? 10 : 8) * Math.min(26, 8 + Math.abs(to - was) * 0.4) : 0; return { foot: [l.pivot[0] + now, ANK - mv], toe: mv * 0.5, d: back && S.f < 30 ? -1 : 1 }; };
  const order = [...legs].sort((a, b) => a.pivot[0] - b.pivot[0]);
  let need = 0; const legsAt = order.map((l, i): Leg => {
    const w = go > 0 ? gait(u0 + (i ? 0.5 : 0), half, duty, L * (fast ? 0.42 : 0.17), fast) : null, W: Leg | null = w && { foot: [m.cx + (l.pivot[0] - m.cx) * near2 + w.x, ANK - w.y], toe: w.toe, d: 1 };
    if (W && moving) return W;
    const g = planted(l, i === 0); if (W) { const q = m0; g.foot = [mix(W.foot[0], g.foot[0], q), mix(W.foot[1], g.foot[1], q) - Math.sin(Math.PI * q) * (i ? 9 : 5)]; g.toe = mix(W.toe, g.toe, q); g.d = q < 0.6 ? 1 : g.d; }
    if (kn) { const T: Leg = i ? { foot: [m.cx + L * 0.52, m.ground], toe: 0, d: 1, knee: [m.cx + L * 0.5, m.ground - L * 0.52] } : { foot: [m.cx - L * 0.6, m.ground - 78], toe: 62, d: 1, knee: [m.cx - L * 0.1, m.ground - 8] }; g.foot = [mix(g.foot[0], T.foot[0], kn), mix(g.foot[1], T.foot[1], kn)]; g.toe = mix(g.toe, T.toe, kn); g.d = 1; g.knee = T.knee; }
    if (lp) { const a = i ? 0.55 : 0.2, sw = Math.sin(lf * 0.9 + i * 2) * 24 * (1 - lp); g.foot = [mix(g.foot[0], l.pivot[0] + 40 + i * 50 + sw, lp), mix(g.foot[1], m.ground - 40 - i * 34, lp)]; g.toe = mix(g.toe, -25 * a, lp); g.d = 1; }
    return g; });
  if (!kn && !lp && showLegs && !moving) { order.forEach((l, i) => { const h = hip(l), q = legsAt[i], dxx = q.foot[0] - h[0], max = 2 * bone - 1, r = Math.sqrt(Math.max(100, max * max - dxx * dxx)); need = Math.max(need, (q.foot[1] - h[1] - r) * m0); }); hy += need; }
  const lw = legs[0]?.sw ?? m.limbs[0]?.sw ?? 20;
  const Leg1 = (l: PMeta["limbs"][number], i: number) => { const h = hip(l), q = legsAt[i], F = q.foot, d = Math.hypot(F[0] - h[0], F[1] - h[1]);
    // a pen stroke, straight as on the sheet; the knee only shows when the leg is really folded (a swinging leg, a deep step, a kneeling man)
    const bend = sm(0, 1, (0.93 - d / FULL) / 0.2), l1 = mix(d / 2 + 0.3, bone, bend); let kp = knee(h, F, l1, l1, go > 0.5 || q.d > 0 || i ? 1 : -1); if (q.knee && kn) kp = [mix(kp[0], q.knee[0], clamp(kn)), mix(kp[1], q.knee[1], clamp(kn))];
    return <g key={i}><path d={`M ${h[0] - (lb / D2) * 24} ${h[1] - 34} L ${limb(h, kp, F, 30).slice(2)}`} strokeWidth={lw + 1} /><path transform={`translate(${F[0]} ${F[1]}) scale(${q.d} 1) rotate(${q.toe})`} d={FOOT(lw + 1)} fill={INKC} strokeWidth={3} /></g>; };
  // ---- the head: a few frames behind the trunk, chin always deep in the collar
  const WW = c.startsWith("WW_"), n0 = (WW ? HW : HEAD)[exp].map((h) => M.exp[h]).find(Boolean) ?? M.exp.n, H = M.heads[n0], q = m.fit[n0], base = `hate/hc/${c}/h/${n0}`, F0 = FACE[exp], cn: Pt = m.neck ?? [q.x + H.cx * q.s, m.chin], X = M.svg ? "svg" : "webp";
  const lagTilt = clamp((Sl.l - S.l) * 0.6 + S.h - lb * 0.45 + (moving ? -Math.cos(4 * Math.PI * u0 - 0.9) * (fast ? 1.4 : 0.7) : stop * 3), -5, 5) + (lp ? 8 * lp : 0);
  const ci = fi(f), ct = ci > 0 ? list[ci][0] : -99, ca = f - ct, pop = ca >= 0 && ca < 9 ? [0.965, 0.98, 1.02, 1.028, 1.016, 1.005, 0.996, 0.998, 1][Math.floor(ca)] : 1;
  const blinkS: 0 | 1 | 2 = asleep ? 2 : WW ? (blink ? blinkState(f, blinksFor(bc, { c, x, at, until, e: changes })) : 0) : blink && !(exp === "shock" && ca < 24) ? closedAt(f + Math.round(offset * 30), whoIs(c)) : 0;
  // gaze: small, held, now and then somewhere else; the partner is in front
  const GL = 58 + (seed % 17), gi = Math.floor((f + seed) / GL), gu = clamp(((f + seed) % GL) / 3), gz = (z: number): Pt => { const r = hash(z, seed); return exp === "side" ? [-1, 0] : exp === "sad" ? [0.2, 0.8] : exp === "angry" || exp === "shock" ? [0.4, 0] : r < 0.6 ? [0.35, 0] : r < 0.82 ? [-0.8, 0.1] : [0.3, -0.7]; }, g0 = gz(gi - 1), g1 = gz(gi); let gx = mix(g0[0], g1[0], gu), gy = mix(g0[1], g1[1], gu); if (look) for (const [t, w] of look) if (f >= t) [gx, gy] = w;
  const em0 = emph(f), size = (H.E.find((b) => b)?.[2] ?? 60) - 10, eye = (b: Box, i: number) => {
    const ex = H.eyes[i][0], ey = H.eyes[i][1], r = b[3] / 2 - 5, w = b[2] / 2 - 5, sq = F0.sq ?? 1;
    if (sq < 0.05) { const s = i ? -1 : 1, z = Math.max(20, w * 1.7); return <path key={`s${i}`} d={`M ${ex - s * z * 0.8} ${ey - z * 0.8} L ${ex + s * z * 0.8} ${ey} L ${ex - s * z * 0.8} ${ey + z * 0.7}`} fill="none" stroke={INKC} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />; }
    if (blinkS === 2) return <path key={`c${i}`} d={`M ${ex - w * 1.35} ${ey + r * 0.32} Q ${ex} ${ey + r * 0.86} ${ex + w * 1.35} ${ey + r * 0.26}`} fill="none" stroke={INKC} strokeWidth={14} strokeLinecap="round" />;
    const sy = (blinkS === 1 ? 0.5 : 1) * sq * F0.p, sx = F0.p * (blinkS === 1 ? 1.08 : 1);
    return <g key={`e${i}`} transform={`translate(${ex + gx * size * 0.17} ${ey + gy * size * 0.17}) scale(${sx} ${sy}) translate(${-ex} ${-ey})`}>{im(`${base}e${i}.${X}`, b)}</g>; };
  const bt = ca >= 0 && ca < 16 && ct > at ? Math.exp(-ca / 5) : 0, brow = (b: Box, i: number) => { const w = i ? F0.br : F0.bl, d = w * (1 + bt * 0.6) - em0 * (exp === "angry" ? -5 : 9) - (gy < -0.4 ? 7 : 0) + (blinkS ? 5 : 0); return <g key={`b${i}`} transform={`translate(0 ${d}) rotate(${(i ? -1 : 1) * F0.r} ${b[0] + b[2] / 2} ${b[1] + b[3] / 2})`}>{im(`${base}b${i}.${X}`, b)}</g>; };
  // mouth: the man's own drawn mouths; the open one is the reaction head's, sized by the voice
  const src = Object.entries(M.heads).filter(([, h]) => h.open && h.M).sort((a, b) => (WW ? b[1].M![3] - a[1].M![3] : 0))[0], O = src?.[1], oq = src ? m.fit[src[0]] : null, own = H.M, wantOpen = talking ? open : 0, ownOpen = !!H.open;
  const ells: Ell[] = WW ? ((H as { el?: Ell[] }).el ?? H.E.map((b, i): Ell => [H.eyes[i][0], H.eyes[i][1], (b?.[2] ?? 60) / 2 - 7, (b?.[3] ?? 90) / 2 - 7])) : [], popE = exp === "shock" && ca >= 0 && ca < 7 && ct > at ? [0.7, 1.18, 1.12, 1.06, 1.03, 1.01, 1][Math.floor(ca)] : 1;
  const wmouth = () => {
    const cen = (b: Box): Pt => [b[0] + b[2] / 2, b[1] + b[3] / 2], R = own ? cen(own) : O?.M && oq ? ([((cen(O.M)[0] * oq.s + oq.x) - q.x) / q.s, ((cen(O.M)[1] * oq.s + oq.y) - q.y) / q.s] as Pt) : null; if (!R) return null;
    const ref = Object.values(M.heads).find((h) => h.M && !h.open)?.M, w = clamp((ref ? ref[2] : (O?.M?.[2] ?? 120) * 0.85) * 0.5, 44, 78), id = `wm${uid}`;
    if (wantOpen > 0 && !drawnTalk(exp) && O?.M && src && oq) { const s = (oq.s / q.s) * (0.82 + 0.1 * wantOpen), b = O.M, sy = s * (0.42 + 0.6 * wantOpen); return <g transform={`translate(${R[0]} ${R[1]}) scale(${s} ${sy}) translate(${-b[0] - b[2] / 2} ${-b[1] - b[3] / 2})`}>{im(`hate/hc/${c}/h/${src[0]}m.${X}`, b, "mo")}</g>; }
    if (wantOpen > 0) return <WMouth at={R} w={w} exp={exp} open={wantOpen} id={id} />;
    if (exp === "shock" && O?.M && src && oq) { const s = oq.s / q.s, b = O.M; return <g transform={`translate(${R[0]} ${R[1]}) scale(${s * 1.04} ${s * 1.1 * popE}) translate(${-b[0] - b[2] / 2} ${-b[1] - b[3] / 2})`}>{im(`hate/hc/${c}/h/${src[0]}m.${X}`, b, "mo")}</g>; }
    if (exp === "n") { if (own && !ownOpen) return im(`${base}m.${X}`, own, "mm"); return ownOpen ? <path d={`M ${R[0] - w * 0.9} ${R[1] + 5} Q ${R[0]} ${R[1] - 9} ${R[0] + w * 0.9} ${R[1] - 4}`} fill="none" stroke={INKC} strokeWidth={17} strokeLinecap="round" /> : null; }
    return <WMouth at={R} w={w} exp={exp} open={0} id={id} />; };
  const mouth = WW ? wmouth() : (() => {
    const cen = (b: Box): Pt => [b[0] + b[2] / 2, b[1] + b[3] / 2], R = own ? cen(own) : O?.M && oq ? ([((cen(O.M)[0] * oq.s + oq.x) - q.x) / q.s, ((cen(O.M)[1] * oq.s + oq.y) - q.y) / q.s] as Pt) : null; if (!R) return null;
    if (wantOpen > 0 && O?.M && src && oq) { const s = (oq.s / q.s) * (0.82 + 0.1 * wantOpen), b = O.M, sy = s * (0.42 + 0.6 * wantOpen); return <g transform={`translate(${R[0]} ${R[1]}) scale(${s} ${sy}) translate(${-b[0] - b[2] / 2} ${-b[1] - b[3] / 2})`}>{im(`hate/hc/${c}/h/${src[0]}m.${X}`, b, "mo")}</g>; }
    const shut = talking || F0.m === "shut" || (F0.m === "beat" && ca > 26);
    if (ownOpen && shut) { const w = Math.min(58, own![2] * 0.48), d = exp === "sad" || exp === "worried" ? 11 : exp === "happy" || exp === "smug" || exp === "grin" ? -14 : 5; return <path d={`M ${R[0] - w} ${R[1] + d * 0.6} Q ${R[0]} ${R[1] - d * 1.2} ${R[0] + w} ${R[1] + d * 0.3}`} fill="none" stroke={INKC} strokeWidth={14} strokeLinecap="round" />; }
    if (!own) return null;
    if (!ownOpen && (exp === "happy" || exp === "smug" || exp === "grin" || exp === "laugh") && !M.exp.happy.includes("s") && M.exp.happy === M.exp.n) { const w = own[2] * 0.5 + 6; return <path d={`M ${R[0] - w} ${R[1] - 8} Q ${R[0] - 2} ${R[1] + 26} ${R[0] + w} ${R[1] - 12}`} fill="none" stroke={INKC} strokeWidth={14} strokeLinecap="round" />; }
    return im(`${base}m.${X}`, own, "mm"); })();
  const fxs = fx ? (typeof fx[0] === "string" ? (fx as string[]) : pick(fx as [number, string[]][], f)) : [];
  const toFig = ([a, b]: Pt): Pt => [a * q.s + q.x, b * q.s + q.y], ey = toFig(H.eyes[0]), ey2 = toFig(H.eyes[1]);
  // ---- arms: shoulder first, forearm two frames later, hand three
  const arms = m.limbs.filter((l) => l.kind === "arm"), fw = Math.max(110, H.W * q.s * 0.33);
  const marks = arms.map((l): Mark => ({ s: l.sh ?? l.pivot, o: l.side === "L" ? -1 : 1, chin: [m.cx + (cn[0] - m.cx) * 0.5, m.chin], eye: [(ey[0] + ey2[0]) / 2, (ey[1] + ey2[1]) / 2], fw, cx: m.cx, hem: m.hem, el: l.el, eh: l.eh, hip: l.hip, T: (l.T ?? 265) - 14, hang: l.hang ?? [92, 248], sw: l.sw ?? 18 }));
  const joint = (mk: Mark, n: number) => { const i = nb(n), z = mk.o < 0 ? 0 : 1, c1 = beats[i]?.[1][z] ?? "D", c0 = i > 0 ? beats[i - 1][1][z] : c1, now = GEST[c1](mk), was = GEST[c0](mk), t = i > 0 ? (c0 === c1 ? 1 : spring(n - beats[i][0])) : 1, A = solve(mk, was), B = solve(mk, now); return { a1: A.a1 + wrap(B.a1 - A.a1) * t, a2: A.a2 + wrap(B.a2 - A.a2) * t, ah: A.ah + wrap(B.ah - A.ah) * t, u: mix(A.u, B.u, clamp(t)), v: mix(A.v, B.v, clamp(t)), t, now, was, c1, on: n - (beats[i]?.[0] ?? 0) > 6 }; };
  const sg = marks.map((mk) => {
    const a = joint(mk, f), b = joint(mk, f - 1.6), h = joint(mk, f - 3), z = mk.o < 0 ? 0 : 1; let { a1 } = a, a2 = b.a2, ah = h.ah; const g = a.now, front = g.z === 1 || (g.z === 2 && g.h === "fist"), free = a.c1 === "D" || a.c1 === "S" || a.c1 === "G" || a.c1 === "U", w = front ? 0.3 : 1;
    a1 += w * Math.sin((f + seed) / 19 + z * 1.9) * 1.8 + br * 0.8; a2 += w * Math.sin((f + seed - 5) / 19 + z * 1.9) * 3; ah += w * Math.sin((f + seed - 9) / 19 + z * 1.9) * 4;
    // loose arms trail the trunk
    if (free) { const d = (S.l - Sl.l) * 1.6 + (S.x - Sl.x) * 0.5; a1 -= d * mk.o; a2 -= d * 1.6 * mk.o; }
    const e1 = emph(f - 1), e2 = emph(f - 3); if (a.on) {
      if (g.m === "wave") { a2 += Math.sin(f * 0.62) * 19; ah += Math.sin(f * 0.62 - 0.8) * 16; a1 += Math.sin(f * 0.62 + 0.6) * 4; } else if (g.m === "shake") { const s = Math.sin(f * 0.95) * (4 + e1 * 9); a2 += s; a1 += s * 0.5; ah += Math.sin(f * 0.95 - 0.7) * 6; } else if (g.m === "rub") a2 += Math.sin(f * 0.36 + z * Math.PI) * 6; else if (g.m === "write") { a2 += Math.sin(f * 0.8) * 3.4 + Math.sin(f * 0.13) * 5; ah += Math.sin(f * 0.8 + 1) * 7; } else if (g.m === "tap") { a1 += e1 * 4; a2 += e1 * 11; ah += e2 * 10; }
      else if (g.z === 0 && a.c1 !== "J") { const s = a.c1 === "D" ? (z ? 26 : 9) : 10; a1 += e1 * s * 0.35; a2 += e1 * s; ah += e2 * s * 0.8; } }
    const own = { a1, a2, ah, u: a.u, v: a.v, h: a.t > 0.5 ? g.h : a.was.h, z: (a.t > 0.5 ? g.z : a.was.z) as 0 | 1 | 2, fold: /[XTM]/.test(a.c1) && a.t > 0.5, over: false };
    if (go > 0 && !(carry && mk.o > 0)) { // each arm swings against the leg on its own side, the same way on both sides; the near arm passes in front of the coat, the far one behind it
      const sw = (n: number) => Math.cos(2 * Math.PI * (u0 - n)) * mk.o, A = fast ? 40 : 21, fwd = (n: number) => A * sw(n) + (fast ? 4 : 1), bend = fast ? 82 + 14 * sw(0.05) : 7 + 9 * Math.max(0, sw(0.06)), w1 = -90 + mk.o * fwd(0), w2 = -90 + mk.o * (fwd(0.05) + bend), full = joint(mk, -1e6), W = { a1: w1, a2: w2, ah: w2 + mk.o * 3, u: full.u, v: full.v };
      if (moving) return { ...W, h: (fast ? "fist" : "rest") as Hand, z: 0 as const, fold: false, over: mk.o < 0 };
      const q = m0; return { ...own, a1: W.a1 + wrap(own.a1 - W.a1) * q, a2: W.a2 + wrap(own.a2 - W.a2) * q, ah: W.ah + wrap(own.ah - W.ah) * q, u: mix(W.u, own.u, q), v: mix(W.v, own.v, q), z: q < 0.5 ? (0 as const) : own.z, over: q < 0.5 && mk.o < 0 }; }
    if (moving) { const s = Math.sin(4 * Math.PI * u0 - 0.7) * (fast ? 2.4 : 1); a1 += s; a2 += s * 1.3; }
    return { ...own, a1, a2, ah }; });
  const shY = -S.s * 0.8 - br * 2.2, ArmG = (mk: Mark, s: (typeof sg)[number], part: "all" | "up" | "fore") => {
    const r = (a: number) => a / D2, E: Pt = [s.u * Math.cos(r(s.a1)), -s.u * Math.sin(r(s.a1))], W: Pt = [E[0] + s.v * Math.cos(r(s.a2)), E[1] - s.v * Math.sin(r(s.a2))], prop = mk.o > 0 ? hold?.f : hold?.b;
    const d = limb([0, 0], E, W, 34); return (
      <g key={`${mk.o}${part}`} transform={`translate(${mk.s[0]} ${mk.s[1] + shY}) scale(${mk.o} 1)`} fill="none" stroke={INKC} strokeLinecap="round" strokeLinejoin="round">
        {part === "up" && <path d={`M 0 0 L ${E[0]} ${E[1]}`} strokeWidth={mk.sw + 1} />}
        {part !== "up" && <>{s.fold && <path d={`M ${mix(E[0], W[0], 0.42)} ${mix(E[1], W[1], 0.42)} L ${W[0]} ${W[1]}`} stroke="#6b645f" strokeWidth={mk.sw + 6} />}<path d={part === "all" ? d : `M ${E[0]} ${E[1]} L ${W[0]} ${W[1]}`} strokeWidth={mk.sw} />
          <g transform={`translate(${W[0]} ${W[1]}) rotate(${-s.ah})`}>{prop && <g transform={`translate(26 0) rotate(${s.ah})`}>{prop}</g>}<g transform="scale(1.06)">{HANDS[s.h]}</g></g></>}
      </g>); };
  const armsZ = (z: 0 | 1 | 2) => marks.map((mk, i) => (sg[i].over ? (z === 1 ? ArmG(mk, sg[i], "all") : null) : sg[i].z === z ? ArmG(mk, sg[i], z === 0 ? "all" : "fore") : z === 0 ? ArmG(mk, sg[i], "up") : null));
  const sq = pop > 1 ? 1 + (pop - 1) * 0.35 : 1 - (1 - pop) * 0.5, ts = (1 + br * 0.008 + S.s * 0.0022) * sq * (1 - clamp(bump(f - (beats[nb(f)]?.[0] ?? -99), 0, 6)) * 0.03 * (nb(f) > 0 ? 1 : 0));
  const PV = solid ? m.ground : m.hem, g = (
    <g transform={`translate(${x + dx} ${y}) rotate(${lean}) scale(${flip ? -k : k} ${k}) translate(${-m.cx} ${-m.ground - air})`}>
      {showLegs && <g fill="none" stroke={INKC} strokeLinecap="round" strokeLinejoin="round">{order.map(Leg1)}</g>}
      <g transform={`translate(${hx} ${hy}) rotate(${lb} ${m.cx} ${PV}) translate(${m.cx} ${PV}) scale(${2 - ts} ${ts}) translate(${-m.cx} ${-PV})`}>
        {armsZ(0)}
        {im(m.body.f, [m.body.x, m.body.y, m.body.w, m.body.h])}
        {armsZ(1)}
        <g transform={`translate(${cn[0]} ${cn[1] + Math.abs(lagTilt) * 0.5}) rotate(${lagTilt}) scale(${2 - pop} ${pop}) translate(${-cn[0]} ${-cn[1]}) translate(${q.x} ${q.y}) scale(${q.s})`}>
          {im(`${base}.${X}`, [0, 0, H.W, H.H], "head")}{mouth}{H.B.map((b, i) => b && brow(b, i))}{WW ? <>{ells.length > 1 && <WLines a={ells[0]} b={ells[1]} exp={exp} />}{ells.map((e0, i) => LENSED.has(c) ? <WLens key={`wl${i}`} e={e0} i={i} exp={exp} blink={blinkS} /> : <WEye key={`we${i}`} e={e0} i={i} exp={exp} blink={blinkS} g={[gx, gy]} id={`we${uid}${i}`} pop={popE} />)}</> : H.E.map((b, i) => b && eye(b, i))}{SCAR[c]?.h[n0] && <g transform={H.G ? `matrix(${H.G.join(" ")})` : undefined}><Scar c={SCAR[c].c} a={SCAR[c].h[n0][0]} b={SCAR[c].h[n0][1]} /></g>}{hat}
        </g>
        {armsZ(2)}
        {(fxs.includes("sweat") || fxs.includes("sweat1")) && [0, 1].map((i) => { const u = ((f + i * 17) % 34) / 34; return <path key={i} transform={`translate(${i ? ey2[0] + 105 : ey[0] - 95} ${ey[1] - 90 + u * 120}) scale(${1.5 - u * 0.3})`} opacity={u > 0.8 ? (1 - u) * 5 : 1} d="M 0 -22 C 12 -4 14 4 14 10 A 14 14 0 0 1 -14 10 C -14 4 -12 -4 0 -22 Z" fill="#8fd3f4" stroke={INKC} strokeWidth={5} />; })}
        {fxs.includes("vein") && <g transform={`translate(${ey[0] - 120} ${ey[1] - 120}) scale(${1 + 0.12 * Math.sin(f * 0.9)})`} fill="none" stroke="#e02424" strokeWidth={13} strokeLinecap="round"><path d="M -34 -8 Q -8 -8 -8 -34 M 8 -34 Q 8 -8 34 -8 M 34 8 Q 8 8 8 34 M -8 34 Q -8 8 -34 8" /></g>}
        {fxs.includes("tears") && [ey, ey2].map((q0, i) => { const u = ((f + i * 13) % 26) / 26; return <path key={i} transform={`translate(${q0[0]} ${q0[1] + 34 + u * 110}) scale(1.2)`} opacity={1 - u * u} d="M 0 -18 C 10 -4 12 4 12 8 A 12 12 0 0 1 -12 8 C -12 4 -10 -4 0 -18 Z" fill="#8fd3f4" stroke={INKC} strokeWidth={4} />; })}
        {children}
      </g>
    </g>);
  return <>{running && <g fill="#fff" stroke={INKC} strokeWidth={3} opacity={1 - lf / (frames + 2)}>{[0.25, 0.45, 0.65].map((z, i) => { const d = enter === "right" ? 1 : -1; return <path key={i} d={`M ${x + dx + d * 90} ${y - 1100 * k * z} l ${d * (200 + i * 50)} -8 l 0 16 Z`} />; })}</g>}{g}</>;
};
void interpolate; void CL;
