import React from "react";
import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SImg, useShot } from "../Thanksgiving3/Kit";
import { mouthAt } from "../Thanksgiving/LayerPuppet";
import { closedAt, hash, whoIs } from "./acting";
import { Arm, armAt, type Beat, direct, type Mark, type Sleeve, swing } from "./Body";
import CH from "./chars.json";
import { type C5, HC5, type Stance } from "./V5";

/**
 * Puppets of the user's own hand-drawn sheets (scripts/sheet_heads.py). The face is ALWAYS one of the heads drawn on the
 * sheet: its pupils, brows and mouth are cut out of that drawing as loose layers, so the eyes can blink, glance, widen, narrow
 * and lift a brow in the drawing's own pen line. One scale `k` for the whole cast.
 */
type L = { f: string; x: number; y: number; w: number; h: number };
type Limb = L & { n: string; kind: "arm" | "leg"; side: "L" | "R"; pivot: [number, number]; sh?: [number, number]; el?: [number, number]; eh?: [number, number]; hip?: [number, number]; T?: number; hang?: [number, number]; sw?: number; sl?: Sleeve; len: number };
type Box = [number, number, number, number];
type Fit = { s: number; r: number; x: number; y: number; dx?: number; dy?: number };
type Head = { W: number; H: number; chin: number; open: number; eyes: [number, number][]; mc?: Box; mm?: Box; mo?: Box; l?: Box; r?: Box; p?: Box; q?: Box; k?: Box; room?: Box; /** eyes drawn with a coloured iris under a lid line: nothing is cut loose, every state (k closed, h half, r / l glance, u brows up) is a patch of the drawing */ v4?: number; h?: Box; u?: Box };
export type PMeta = { W: number; H: number; ground: number; top: number; cx: number; hem: number; body: L; limbs: Limb[]; fit: Record<string, Fit>; chin: number; /** where the head turns: middle of the collar, just inside the jaw */ neck?: [number, number] };
const M = CH as unknown as Record<string, { poses: Record<string, PMeta>; heads: Record<string, Head>; exp: Record<string, string>; ext?: string }>;
// the measured seat of each head in its collar (hand_puppets/seat.py) goes straight into its place, so eyes, chin and camera all follow
for (const c of Object.values(M)) for (const m of Object.values(c.poses)) for (const q of Object.values(m.fit)) { q.x += q.dx ?? 0; q.y += q.dy ?? 0; q.dx = 0; q.dy = 0; }
export type Exp = "n" | "happy" | "grin" | "angry" | "worried" | "shock" | "smug" | "sad" | "laugh" | "ouch" | "side";
/** which drawn head, and what its mouth does while the character is silent: open = as drawn, beat = as drawn for the first beat, then shut */
const E: Record<Exp, { h: string[]; mouth: "open" | "beat" | "shut" }> = {
  n: { h: ["n"], mouth: "shut" }, happy: { h: ["happy"], mouth: "beat" }, grin: { h: ["happy"], mouth: "open" }, angry: { h: ["angry"], mouth: "beat" },
  worried: { h: ["worried"], mouth: "beat" }, shock: { h: ["shock", "worried"], mouth: "open" }, smug: { h: ["happy"], mouth: "shut" }, sad: { h: ["worried"], mouth: "shut" },
  laugh: { h: ["happy"], mouth: "open" }, ouch: { h: ["shock", "worried"], mouth: "open" }, side: { h: ["n"], mouth: "shut" },
};
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INKC = "#0c0b0c";
/** pose 1 (one arm drawn on the hip) is only a costume view now: arms are drawn by Body.tsx, so the open pose 0 is used where the sheet has it */
const real = (c: string, p: string | number) => { const q = M[c]?.poses; return !q ? String(p) : String(p) === "1" && q["0"] ? "0" : String(p) === "0" && !q["0"] ? "1" : String(p); };
export const meta = (c: string, p: string | number = 0) => { const m = M[c]?.poses[real(c, p)]; if (!m) throw new Error(`no puppet ${c}/${p}`); return m; };
const headOf = (c: string, e: Exp) => { const x = M[c].exp; return x[E[e].h.find((h) => x[h]) ?? "n"]; };
const place = (q: Fit, [a, b]: [number, number]): [number, number] => { const r = (q.r * Math.PI) / 180, co = Math.cos(r) * q.s, si = Math.sin(r) * q.s; return [co * a - si * b + q.x, si * a + co * b + q.y]; };
/** Screen point of the middle of the eyes (for camera keys, bubbles, name cards). */
export const eyes = (c: string, p: string | number, x: number, y: number, k: number, flip = false): [number, number] => {
  const m = meta(c, p), n = headOf(c, "n"), [a, b] = M[c].heads[n].eyes.map((q) => place(m.fit[n], q));
  return [x + (flip ? -1 : 1) * ((a[0] + b[0]) / 2 - m.cx) * k, y - (m.ground - (a[1] + b[1]) / 2) * k];
};
/** Screen y of the top of the hair, the tallest of this figure's heads. */
export const crown = (c: string, p: string | number, y: number, k: number) => { const m = meta(c, p); return y - (m.ground - Math.min(...Object.entries(m.fit).map(([h, q]) => place(q, [(M[c].heads[h]?.W ?? 0) / 2, 0])[1]))) * k; };
const img = (l: L, key?: string) => <SImg key={key ?? l.f} href={staticFile(l.f)} x={l.x} y={l.y} width={l.w} height={l.h} />;
const pick = <T,>(v: T | [number, T][], f: number): T => { if (!Array.isArray(v)) return v; let c = (v as [number, T][])[0][1]; for (const [t, x] of v as [number, T][]) if (f >= t) c = x; return c; };
/** frame of the last change of expression */
const since = (e: Exp | [number, Exp][], f: number, at: number) => { let t = at, c: Exp | undefined; if (Array.isArray(e)) for (const [q, x] of e) if (f >= q && x !== c) { if (c !== undefined) t = Math.max(at, q); c = x; } return t; };

export type HCProps = {
  c: string; p?: string | number; x: number; y: number; k?: number; flip?: boolean;
  e?: Exp | [number, Exp][]; talk?: [number, number] | boolean; gesture?: number; stress?: boolean;
  at?: number; until?: number; walk?: number; walkUntil?: number; enter?: "left" | "right"; dist?: number; frames?: number;
  lean?: number; bounce?: number; shiver?: number; fx?: ("sweat" | "sweat1" | "vein" | "tears" | "qm")[] | [number, string[]][]; blink?: boolean; /** eyes closed for good: ill, asleep */ asleep?: boolean; look?: [number, [number, number]][]; children?: React.ReactNode;
  /** gestures by hand: [frame, "<back arm><front arm>"], "*" gives the choice back to the director */ act?: string | Beat[]; /** props in the hands, drawn upright around the palm: back and front hand */ hold?: { b?: React.ReactNode; f?: React.ReactNode }; /** something worn on the head, in the coordinates of the drawn head: it tilts with it */ hat?: React.ReactNode; /** false = in the saddle: the legs are not drawn (the rider's own leg hangs over the horse) */ legs?: boolean; /** walking with something in the front hand: that arm keeps its gesture, the other swings */ carry?: boolean; /** phase of the stride, for men who are not all in step */ ph?: number; /** running: longer, quicker strides (jogV in PB/Army is its speed) */ jog?: boolean; /** walking on the spot, for a figure that something else carries along (map routes) */ tread?: boolean;
  /** V5 bodies: down on one knee from frame stanceAt on */ stance?: Stance; stanceAt?: number; /** 0..1 a body that has given way: legs loose */ limp?: number; /** in the saddle: phase and strength of the horse's gait */ /** has just come to a stop: [frame he stopped, frame he started, was he running]; the last stride eases into the stand */ after?: [number, number, boolean?]; ride?: [number, number, number?];
};
type Act = { x: number; y: number; sx: number; sy: number; shut: 0 | 1 | 2; bl: number; br: number; rot: number };
/** what the eyes and brows do on this frame: gaze (-1..1 of the free room round the pupil), pupil size, lids, brow lift (drawing px, up < 0) and brow tilt */
const acting = (o: { f: number; seed: number; exp: Exp; clock: number; who: number; ca: number; changed: boolean; talking: boolean; emph: number; blink: boolean; look?: [number, [number, number]][] }): Act => {
  const { f, seed, exp, ca, changed, talking, emph } = o;
  // gaze: held, then a 2-frame jump. Worried eyes dart, sad eyes sink, angry eyes lock on
  const L = exp === "worried" ? 19 : exp === "angry" ? 52 : exp === "smug" ? 40 : 37 + (seed % 9);
  const T = (i: number): [number, number] => { const r = hash(i, seed);
    if (exp === "angry") return r < 0.72 ? [0.7, 0.15] : [-0.4, 0.1];
    if (exp === "worried") return r > 0.82 ? [0, 0.8] : i % 2 ? [1, 0] : [-0.9, 0];
    if (exp === "sad") return r < 0.62 ? [0.1, 0.9] : [0.7, 0.2];
    if (exp === "smug") return r < 0.6 ? [1, 0] : [-0.9, 0];
    if (exp === "shock") return [0, 0];
    if (exp === "side") return [1, 0];
    if (talking) return r < 0.6 ? [0.6, 0] : r < 0.85 ? [-0.6, 0] : [0.2, -0.7];
    return r < 0.38 ? [0.3, 0] : r < 0.62 ? [1, 0] : r < 0.82 ? [-0.9, 0] : r < 0.91 ? [0.2, -0.8] : [0.3, 0.7]; };
  const i = Math.floor((f + seed) / L), u = Math.min(1, ((f + seed) % L) / 2), a = T(i - 1), b = T(i); let x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
  if (o.look) for (const [t, v] of o.look) if (f >= t) [x, y] = v;
  // lids: one blink every 6-8 s, nothing else (a change of expression does not blink)
  let shut: 0 | 1 | 2 = 0;
  if (o.blink && (exp !== "shock" || ca > 24)) shut = closedAt(o.clock, o.who);
  // size and brows per expression, with a take just after the change
  const take = changed && ca < 14 ? Math.max(0, 1 - Math.max(0, ca - 2) / 11) : 0, wob = Math.sin(f / 4.5 + seed);
  const S: Record<Exp, [number, number, number, number, number]> = { n: [1, 1, 0, 0, 0], happy: [1.04, 1.04, -9, -9, 0], grin: [1.06, 1.06, -12 + wob * 3, -12 + wob * 3, 0], angry: [1, 0.86, 5, 5, 3], worried: [1.1, 1.12, -9 + wob * 3, -9 + wob * 3, -3], shock: [1.26, 1.3, -44, -44, 0], smug: [1, 0.62, 7, -24, 0], sad: [0.98, 0.84, 3, 3, -3], laugh: [1, 1, -16 + wob * 3, -16 + wob * 3, 0], ouch: [1, 1, 10, 10, 4], side: [1, 1, 8, -14, 0] };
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
const Eyes: React.FC<{ H: Head; base: string; Y: Act; kind?: "wide" | "squint" | "narrow" }> = ({ H, base, Y, kind }) => {
  if (H.v4) { const w = Y.shut === 2 ? "k" : Y.shut === 1 ? "h" : H.u && Math.max(-Y.bl, -Y.br) > 13 ? "u" : Y.x > 0.5 ? "r" : Y.x < -0.5 ? "l" : null, b = w && H[w as "k"]; return b ? img({ f: `${base}${w}.webp`, x: b[0], y: b[1], w: b[2], h: b[3] }, "eye") : null; }
  const [rl, rr, ru, rd] = H.room ?? [0, 0, 0, 0], dx = Y.x > 0 ? Y.x * Math.min(20, rr * 0.8) : Y.x * Math.min(18, rl * 0.7), dy = Y.y > 0 ? Y.y * rd * 0.6 : Y.y * ru * 0.5;
  const part = (k: "l" | "r" | "p" | "q", t: string) => { const b = H[k]; return b && <g key={k} transform={t}>{img({ f: `${base}${k}.webp`, x: b[0], y: b[1], w: b[2], h: b[3] }, k)}</g>; };
  const brow = (k: "p" | "q", d: number, r: number) => { const b = H[k]; return b && part(k, `translate(0 ${d}) rotate(${r} ${b[0] + b[2] / 2} ${b[1] + b[3] / 2})`); };
  const lids = !!H.k, sy = Y.shut === 1 ? Y.sy * 0.55 : Y.shut === 2 ? 0.24 : lids ? Y.sy : 1;
  const eye = (k: "l" | "r") => { const b = H[k]!, cx = b[0] + b[2] / 2, cy = b[1] + b[3] * 0.62; return part(k, `translate(${cx + dx} ${cy + dy}) scale(${lids ? Y.sx : 1} ${sy}) translate(${-cx} ${-cy})`); };
  if (kind && (Y.shut !== 2 || kind === "squint") && H.l && H.r) {
    // exaggerated eyes in the drawing's pen: white saucers, "> <" squint, narrow side-eye
    const gap = Math.abs(H.r[0] + H.r[2] / 2 - H.l[0] - H.l[2] / 2), rx = Math.min(38, gap * 0.23), at = (b: Box) => [b[0] + b[2] / 2, b[1] + b[3] / 2] as const;
    return <>{brow("p", Y.bl, Y.rot)}{brow("q", Y.br, -Y.rot)}
      <g fill="none" stroke={INKC} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round">{([H.l, H.r] as Box[]).map((b, i) => { const [cx, cy] = at(b), w = i ? rx * 0.86 : rx;
        if (kind === "squint") return <path key={i} d={i ? `M ${cx + w} ${cy - 26} L ${cx - w} ${cy} L ${cx + w} ${cy + 24}` : `M ${cx - w} ${cy - 26} L ${cx + w} ${cy} L ${cx - w} ${cy + 24}`} />;
        if (kind === "narrow") return <g key={i}><path d={`M ${cx - w - 4} ${cy - 8} Q ${cx} ${cy - 14} ${cx + w + 4} ${cy - 8} Q ${cx + w} ${cy + 22} ${cx} ${cy + 22} Q ${cx - w} ${cy + 22} ${cx - w - 4} ${cy - 8} Z`} fill="#fffdf6" strokeWidth={10} /><circle cx={cx + w * 0.55 * Y.x} cy={cy + 5} r={8} fill={INKC} stroke="none" /></g>;
        const g = Math.min(1.12, Y.sy / 1.3); return <g key={i}><ellipse cx={cx} cy={cy - 4} rx={w * g} ry={w * 1.24 * g} fill="#fffdf6" strokeWidth={10.5} /><circle cx={cx + Y.x * 40} cy={cy - 2} r={8.5} fill={INKC} stroke="none" /></g>; })}</g></>;
  }
  return <>
    {brow("p", Y.bl, Y.rot)}{brow("q", Y.br, -Y.rot)}
    {Y.shut === 2 && H.k ? img({ f: `${base}k.webp`, x: H.k[0], y: H.k[1], w: H.k[2], h: H.k[3] }, "k") : <>{eye("l")}{eye("r")}</>}
  </>;
};
const HC4: React.FC<HCProps> = ({ c, p = 0, x, y, k = 0.6, flip, e = "n", talk, gesture = 0, stress = !!talk, at = 0, until, walk = 0, walkUntil, enter, dist = 900, frames = 7, lean = 0, bounce = 0, shiver = 0, fx, blink = true, asleep, look, act, hold, hat, legs: showLegs = true, carry, ph = 0, jog, tread, children }) => {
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
  const AMP = jog ? 36 : 24, per = jog ? 15 : 26, th = walking ? AMP * Math.sin((2 * Math.PI * lf) / per + ph) : 0, drop = Ln * (1 - Math.cos((th * Math.PI) / 180));
  const travel = tread ? 0 : walk * ((2 * Ln * Math.sin((AMP * Math.PI) / 180) * k) / (per / 2)) * tw;
  let dx = travel; if (enter) dx += (enter === "left" ? -1 : 1) * dist * (1 - interpolate(lf, [0, frames], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) }));
  if (shiver && f % 2) dx += shiver;
  const br = Math.sin((f + seed) / 11) * 0.007, dy = bounce ? -Math.abs(Math.sin((f / 7) * Math.PI)) * bounce : 0;
  const hk = headOf(c, exp), H = M[c].heads[hk], q = m.fit[hk], [ey, ey2] = H.eyes.map((v) => place(q, v)), ext = "webp", base = `hate/hc/${c}/h/${hk}`;
  const ct = since(e, f, at), ca = f - ct, changed = ct > at;
  const Y = acting({ f, seed, exp, clock: f + Math.round(offset * 30), who: whoIs(c), ca, changed, talking, emph, blink, look }); if (asleep) Y.shut = 2;
  // mouth: the drawing's own, or one of its patches
  const want = talking ? (open <= 0 ? "c" : open < 0.45 ? "m" : "o") : X.mouth === "open" || (X.mouth === "beat" && ca < 26) ? "own" : "c";
  const mouth = want === "own" ? null : want === "m" ? (["m", H.mm] as const) : want === "o" ? (H.open ? null : (["o", H.mo] as const)) : H.open ? (["c", H.mc] as const) : null;
  // a change of expression lands with a small squash about the chin (never a slide: the head stays on the collar)
  const pop = ct > at && ca < 8 ? [0.955, 0.985, 1.045, 1.03, 1.012, 0.996, 0.998, 1][ca] : 1, nod = (walking ? 0 : Math.sin((f + seed) / 23) * 0.7) + emph * (seed % 2 ? 1.6 : -1.6);
  const cn = place(q, [H.W / 2, H.chin]);
  const fxs = fx ? (typeof fx[0] === "string" ? (fx as string[]) : pick(fx as [number, string[]][], f)) : [];
  // ---- body acting: gestures, lean about the hips, weight on one foot, hops; the feet stay planted
  const list = Array.isArray(e) ? (e as [number, Exp][]) : null, prevE = list ? (list.filter(([t]) => t < ct).pop()?.[1] ?? exp) : exp, isTalk = (n: number) => (Array.isArray(talk) ? n >= talk[0] && n < talk[1] : !!talk);
  const beats = arms.length ? direct({ f, at, seed, exp: (n) => pick<Exp>(e as Exp | [number, Exp][], n), changes: list ? list.filter(([t], i) => t > at && (i === 0 || list[i - 1][1] !== list[i][1])).map(([t]) => Math.round(t)) : [], talking: isTalk, hits: (st ?? []).map((q0) => Math.round((q0 - offset) * 30)), act: typeof act === "string" ? [[at, act]] : act?.map(([t, a]) => [Math.round(t), a] as Beat) }) : [];
  const LEAN: Record<Exp, [number, number, number]> = { n: [0, 0, 0], happy: [-2, -4, -2], grin: [-4, -6, -4], angry: [5, 4, 3], worried: [-4, 12, 4], shock: [-8, -6, -5], smug: [-4, 0, -4], sad: [4, 20, 8], laugh: [-7, 0, -8], ouch: [6, 22, 8], side: [-3, 0, 3] };
  const tw7 = changed ? swing(ca) : 1, mixL = (i: number) => 0.55 * (LEAN[prevE][i] + (LEAN[exp][i] - LEAN[prevE][i]) * tw7);
  const SL = 58 + (seed % 21), si = Math.floor((f + seed) / SL), su = Easing.inOut(Easing.cubic)(Math.min(1, ((f + seed) % SL) / 12)), side = (n: number) => (hash(n, seed + 11) * 2 - 1), sway = side(si - 1) + (side(si) - side(si - 1)) * su;
  const stand = !walking && legs.length > 0, still = legs.length ? 1 : 0.35;
  const HOP: Partial<Record<Exp, number[]>> = { shock: [12, 20, -34, -58, -46, -16, 14, 6, 0], grin: [10, 14, -22, -30, -14, 10, 4, 0], ouch: [6, 26, 30, 22, 14, 6, 0], angry: [-8, -14, 12, 16, 8, 2, 0], laugh: [8, -10, 6, -10, 5, -8, 3, 0] };
  const hop = changed ? (HOP[exp]?.[ca] ?? 0) * still * 0.5 : 0, giggle = exp === "laugh" ? Math.abs(Math.sin(f * 0.55)) * -9 : 0;
  const leanB = walking ? 0 : (mixL(0) + (talking ? 2 : 0) + sway * 1.6 + emph * 1.8) * (legs.length ? 1 : 0.5), hx = stand ? sway * 11 + leanB * 1.6 : 0, hy = stand ? mixL(1) + Math.max(0, hop) + giggle + emph * 9 + Math.abs(sway) * 3 : hop * 0.5, air = stand ? Math.min(0, hop) : 0;
  // idle tilt eases from the LAST angle to the next one (it used to snap to 0 for one frame: a twitch every 47 frames)
  const tn = (n: number) => hash(n, seed + 5) * 2 - 1, ti = Math.floor((f + seed) / 47), ta = tn(ti - 1), tb = tn(ti);
  const tilt = walking ? 0 : mixL(2) + (ta + (tb - ta) * Easing.inOut(Easing.cubic)(Math.min(1, ((f + seed) % 47) / 9))) * 2.6;
  // the chin always sits in the collar: 8 px deep, deeper the more the head tilts (joints.py checks the same numbers)
  const ht = Math.max(-8, Math.min(8, (nod + tilt) * 0.7));
  const qe = [ey, ey2], fw = Math.max(110, (H.W * q.s) * 0.33), hemY = legs.length ? legs[0].pivot[1] : m.ground;
  const marks = arms.map((l): Mark => ({ s: l.sh ?? l.pivot, o: l.side === "L" ? -1 : 1, chin: cn, eye: [(qe[0][0] + qe[1][0]) / 2, (qe[0][1] + qe[1][1]) / 2], fw, cx: m.cx, hem: hemY, el: l.el, eh: l.eh, T: l.T ?? 265, hang: l.hang ?? [92, 248], sw: l.sw ?? 18, sl: l.sl }));
  const run = enter && lf <= frames, sg = marks.map((mk) => { const v = armAt(mk, beats, f, emph, seed); if ((walking || run) && !(carry && mk.o > 0)) { const w = (run ? Math.sin(lf * 1.3) * 40 : th * 0.7) * mk.o; return { ...v, a1: (run ? -82 : -62) + w * mk.o, a2: (run ? 2 : -46) + w * mk.o, ah: -52, h: "rest" as const, fold: false, z: 0 as const }; } return v; });
  const armsZ = (z: 0 | 1 | 2) => marks.map((mk, i) => <React.Fragment key={mk.o}>{z === 0 && <Arm m={mk} q={sg[i]} part="up" />}{sg[i].z === z && <Arm m={mk} q={sg[i]} part="fore">{mk.o > 0 ? hold?.f : hold?.b}</Arm>}</React.Fragment>);
  const legT = (l: Limb) => { const L0 = m.ground - l.pivot[1], sc = (L0 - hy) / L0; return stand ? `matrix(1 0 ${-hx / L0} ${sc} ${(hx * m.ground) / L0} ${m.ground * (1 - sc)})` : ""; };
  const kind = exp === "shock" ? "wide" : exp === "laugh" || exp === "ouch" ? "squint" : exp === "side" ? "narrow" : undefined;
  const g = (
    <g transform={`translate(${x + dx} ${y + dy}) rotate(${lean + (walking ? (jog ? 7 : 2) * Math.sign(walk) : 0)}) scale(${flip ? -k : k} ${k * (1 + br + emph * 0.012)}) translate(${-m.cx} ${-m.ground + drop + air})`}>
      {showLegs && legs.map((l) => { const o = l.side === "L" ? 1 : -1, r = walking ? o * th : run ? o * Math.sin(lf * 1.3) * 34 : 0; return <g key={l.n} transform={`${legT(l)} rotate(${r} ${l.pivot[0]} ${l.pivot[1]})`}><path d={`M ${l.pivot[0]} ${l.pivot[1] + 6} L ${l.pivot[0]} ${l.pivot[1] - 46}`} stroke={INKC} strokeWidth={21} strokeLinecap="round" />{img(l)}</g>; })}
      <g transform={`translate(${hx} ${hy}) rotate(${leanB} ${m.cx} ${hemY})`}>
      {armsZ(0)}
      {img(m.body)}
      {armsZ(1)}
      <g transform={`translate(${cn[0]} ${cn[1]}) rotate(${ht}) scale(${2 - pop} ${pop}) translate(${-cn[0]} ${-cn[1]}) translate(${q.x} ${q.y}) rotate(${q.r}) scale(${q.s})`}>
        {img({ f: `${base}.${ext}`, x: 0, y: 0, w: H.W, h: H.H }, "head")}
        {mouth?.[1] && img({ f: `${base}${mouth[0]}.${ext}`, x: mouth[1][0], y: mouth[1][1], w: mouth[1][2], h: mouth[1][3] }, "mo")}
        {(H.l || H.v4) && <Eyes H={H} base={base} Y={Y} kind={kind} />}
        {hat}
      </g>
      {armsZ(2)}
      {fxs.includes("sweat") && [0, 1].map((i) => { const u = ((f + i * 17) % 34) / 34; return <path key={i} transform={`translate(${i ? ey2[0] + 105 : ey[0] - 95} ${ey[1] - 90 + u * 120}) scale(${1.5 - u * 0.3})`} opacity={u > 0.8 ? (1 - u) * 5 : 1} d="M 0 -22 C 12 -4 14 4 14 10 A 14 14 0 0 1 -14 10 C -14 4 -12 -4 0 -22 Z" fill="#8fd3f4" stroke={INKC} strokeWidth={5} />; })}
      {fxs.includes("sweat1") && [0, 1].map((i) => { const u = ((f + i * 17) % 34) / 34; return <path key={i} transform={`translate(${ey[0] + (i ? 62 : -92)} ${ey[1] - (i ? 200 : 90) + u * (i ? 60 : 120)}) scale(${1.4 - u * 0.3})`} opacity={u > 0.8 ? (1 - u) * 5 : 1} d="M 0 -22 C 12 -4 14 4 14 10 A 14 14 0 0 1 -14 10 C -14 4 -12 -4 0 -22 Z" fill="#8fd3f4" stroke={INKC} strokeWidth={5} />; })}
      {fxs.includes("tears") && [ey, ey2].map((q0, i) => { const u = ((f + i * 13) % 26) / 26; return <path key={i} transform={`translate(${q0[0]} ${q0[1] + 34 + u * 110}) scale(1.2)`} opacity={1 - u * u} d="M 0 -18 C 10 -4 12 4 12 8 A 12 12 0 0 1 -12 8 C -12 4 -10 -4 0 -18 Z" fill="#8fd3f4" stroke={INKC} strokeWidth={4} />; })}
      {fxs.includes("vein") && <g transform={`translate(${(ey[0] + ey2[0]) / 2 + 26} ${(ey[1] + ey2[1]) / 2 - 112}) scale(${1.02 + Math.sin(f / 3) * 0.12})`} fill="none" stroke="#d62828" strokeWidth={9} strokeLinecap="round"><path d="M -24 -8 Q -8 -8 -8 -24 M 8 -24 Q 8 -8 24 -8 M 24 8 Q 8 8 8 24 M -8 24 Q -8 8 -24 8" /></g>}
      {children}
      </g>
    </g>);
  return <>{enter && lf <= frames + 3 && <g fill="#fff" stroke={INKC} strokeWidth={3} opacity={1 - lf / (frames + 4)}>{[0.25, 0.45, 0.65].map((q, i) => { const d = enter === "right" ? 1 : -1; return <path key={i} d={`M ${x + dx + d * 60} ${y - 1100 * k * q} l ${d * (240 + i * 60)} -9 l 0 18 Z`} />; })}</g>}{g}</>;
};
export const HC: React.FC<HCProps> = (o) => { const m = M[o.c]; if (!m) throw new Error(`no puppet ${o.c}`); return (m as unknown as C5).v5 ? <HC5 {...o} M={m as unknown as C5} /> : <HC4 {...o} />; };
