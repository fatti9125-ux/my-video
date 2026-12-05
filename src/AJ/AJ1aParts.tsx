import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { Rig, RigProps, SImg, useExportMode } from "../Thanksgiving3/Kit";
import { ExprTL, HEAD, INK, V, Vein } from "../VP/VKit";
import VPRIG from "../VP/vprig.json";
import FACES from "../VP/faces.json";
import HEADS from "../Thanksgiving3/vp_heads.json";
import META from "../Thanksgiving3/vp_sprites.json";

/**
 * Part A helpers ("Andrew Jackson, but Only the Unhinged Parts", lines 0-31: cold open + Number 1 "The Angry Orphan").
 * All frames are shot-relative. Characters are the "video style 8K" pack (aj2_*). Derived files (made for this part):
 * - `aj2_youth/<n>__noscar.png`, `rig/vp_aj2_youth/<p>/body*__noscar.png`: the youth without the forehead scar, for
 *   every shot before the sword strike (scar + its pale halo refilled from the surrounding skin; HD copies via
 *   hd_chars.sh, so SImg swaps them in like every other sheet file);
 * - `aj2_youth/6__noboot(__noscar).png`: pose 6 (raised bandaged palm) with the officer's boot removed;
 * - `aj2_officer/6__boot.png`: only the boot + brush + polish tin of officer pose 6 (same canvas), so the boot stays
 *   on the floor after the officer leaves that pose.
 */

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MT = META as unknown as Record<string, number[]>;
const FC = FACES as unknown as Record<string, Record<string, Record<string, string>>>;
const HM = HEADS as unknown as Record<string, [number, number, number, number]>;
export const SIL = "#121a3c";

/** Screen point of a sheet-sprite pixel (px, py) for a sprite drawn with feet at x,y and height h. */
export const pt = (c: string, p: number | string, x: number, y: number, h: number, px: number, py: number, flip = false): [number, number] => {
  const [x0, y0, x1, y1] = MT[`vp/${c}/${p}`];
  const k = h / (y1 - y0), cx = (x0 + x1) / 2;
  return [x + (flip ? -1 : 1) * (px - cx) * k, y - (y1 - py) * k];
};
/** Screen centre of the Act face (neutral head rect on body 0) for an actor at x,y,h. */
export const faceAt = (c: string, x: number, y: number, h: number, flip = false): [number, number] => {
  const r = HM[`vp/${c}/0|${HEAD[c][0]}`];
  return pt(c, 0, x, y, h, r[0] + r[2] / 2, r[1] + r[3] * 0.55, flip);
};
/** Sprite x that puts sheet column `px` of pose `c/p` at screen x `sx` (to keep feet planted across pose swaps). */
export const xAt = (c: string, p: number | string, h: number, px: number, sx: number, flip = false) => {
  const [x0, y0, x1, y1] = MT[`vp/${c}/${p}`];
  return sx - (flip ? -1 : 1) * (px - (x0 + x1) / 2) * (h / (y1 - y0));
};

/**
 * A sheet sprite drawn from an explicit file (same drawing box as the sheet part `c/p`): breathing idle like Kit.Spr.
 * Used for the derived variants (scar-free, boot removed), which are not in the sprite index. `children` are drawn
 * in the sheet's own pixel space.
 */
export const FSpr: React.FC<{ c: string; p: number | string; file: string; x: number; y: number; h: number; flip?: boolean; at?: number; until?: number; still?: boolean; children?: React.ReactNode }> =
  ({ c, p, file, x, y, h, flip, at = 0, until, still, children }) => {
    const f = useCurrentFrame();
    if (useExportMode() !== "normal") return null;
    if (f < at || (until !== undefined && f >= until)) return null;
    const [x0, y0, x1, y1, W = 512, H = 512] = MT[`vp/${c}/${p}`];
    const k = h / (y1 - y0), cx = (x0 + x1) / 2;
    const seed = Math.abs(Math.round(x * 7 + y * 3)) % 97;
    const sy = still ? 1 : 1 + Math.sin((f + seed) / 11) * 0.012;
    const sx = still ? 1 : 1 - Math.sin((f + seed) / 11) * 0.004;
    const sway = still ? 0 : Math.sin((f + seed) / 29) * 0.9;
    return (
      <g transform={`translate(${x} ${y}) rotate(${sway}) scale(${(flip ? -1 : 1) * sx} ${sy})`}>
        <g transform={`scale(${k}) translate(${-cx} ${-y1})`}>
          <SImg key={file} href={staticFile(file)} x={0} y={0} width={W} height={H} />
          {children}
        </g>
      </g>
    );
  };
/** Young Jackson pose 6 (raised bandaged palm, boot removed): `scar` false before "gashes". Only AFTER the cut. */
export const YHand: React.FC<Omit<React.ComponentProps<typeof FSpr>, "c" | "p" | "file"> & { scar?: boolean }> = ({ scar, ...p }) =>
  <FSpr c="aj2_youth" p={6} file={`tg2/vp/aj2_youth/6__noboot${scar ? "" : "__noscar"}.png`} {...p} />;

/**
 * ACTOR on the pack's three-quarter body (rig pose 0, faces right) with the pack's own expression bodies (VKit.HEAD:
 * e 0 neutral, 1 talk, 2 angry, 3 shocked, 4 worried, 5 pleased), natural blinks like VKit.Act plus forced blinks
 * (`blinkAt`: 3-frame blinks starting on those frames), the scar-free files (`noscar`, young Jackson before the
 * strike), a vein like VKit.Act (`vein`), and `children` drawn in the sheet's pixel space after the body (a held prop
 * moves with the body). It uses the `__fill` copies of the expression bodies: the pack's body_h* files have
 * transparent holes at the collar / cravat (the old head's area below the new head), which showed the background
 * through the neck; `__fill` composites those enclosed holes over the plain rig body (collar, cravat, shirt).
 */
export const Act2: React.FC<Omit<RigProps, "c" | "pose" | "overlay" | "bodyFile"> & { c: string; e?: ExprTL; blinkAt?: number[]; noBlink?: boolean; noscar?: boolean; vein?: number; children?: React.ReactNode }> =
  ({ c, e = 0, blinkAt = [], noBlink, noscar, vein, children, ...rp }) => {
    const f = useCurrentFrame();
    let ex = typeof e === "number" ? e : e[0][1];
    if (typeof e !== "number") for (const [t, x] of e) if (f >= t) ex = x;
    const face = FC[c][String(HEAD[c][ex])];
    const seed = Math.abs(Math.round(rp.x * 7 + rp.y * 3)) % 97;
    const forced = blinkAt.some((b) => f >= b && f < b + 3);
    const natural = !noBlink && (f + seed * 3) % (96 + (seed % 41)) < 3;
    const file = (face.rig__blink && (forced || natural) ? face.rig__blink : face.rig).replace(/\.png$/, noscar ? "__fill__noscar.png" : "__fill.png");
    const rect = HM[`vp/${c}/0|${HEAD[c][0]}`];
    const fx = (<>{vein !== undefined && <Vein x={rect[0] + rect[2] * 0.86} y={rect[1] + rect[3] * 0.2} at={vein} s={rect[3] / 300} />}{children}</>);
    return <Rig c={`vp_${c}`} pose="0" {...rp} bodyFile={file} overlay={fx} />;
  };
/** Young Jackson actor WITHOUT the scar (lines 19-24, before "gashes"). */
export const YAct: React.FC<Omit<React.ComponentProps<typeof Act2>, "c" | "noscar">> = (p) => <Act2 c="aj2_youth" noscar {...p} />;

/** The pack flintlock (aj_props1/5) held at a hand, in the holder's sheet pixels: grip at x,y, `len` long, barrel at `rot` deg. */
export const HeldPistol: React.FC<{ x: number; y: number; len: number; rot: number }> = ({ x, y, len, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot + 9}) scale(${len / 1600}) translate(-150 -430)`}>
    <SImg href={staticFile("tg2/vp/aj_props1/5.png")} x={0} y={0} width={1738} height={613} />
  </g>
);
/**
 * Officer's saber (no sheet drawing has one): vector ink outline, steel blade, brass guard, drawn in the holder's sheet
 * pixels with the grip at x,y (over the fist). Blade angle keys [[frame, deg], ...] (0 = forward, -90 = straight up),
 * each change swings in 3 f (ease-out), so the blade never jumps.
 */
export const Saber: React.FC<{ x: number; y: number; len: number; keys: [number, number][] }> = ({ x, y, len, keys }) => {
  const f = useCurrentFrame();
  let a = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f < keys[i][0]) break;
    a = interpolate(f - keys[i][0], [0, 3], [a, keys[i][1]], { ...CL, easing: Easing.out(Easing.quad) });
  }
  const L = len, w = len * 0.032;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M ${w * 2.2} ${-w} Q ${L * 0.55} ${-w * 2.6} ${L} ${-w * 0.4} Q ${L * 0.6} ${w * 0.9} ${w * 2.2} ${w} Z`} fill="#d5dbe2" stroke={INK} strokeWidth={len * 0.016} />
      <path d={`M ${w * 3.5} ${-w * 0.2} Q ${L * 0.55} ${-w * 1.5} ${L * 0.92} ${-w * 0.5}`} fill="none" stroke="#ffffff" strokeWidth={len * 0.008} opacity={0.8} />
      <rect x={-w * 4.2} y={-w * 0.75} width={w * 5.2} height={w * 1.5} rx={w * 0.5} fill="#3b2a1e" stroke={INK} strokeWidth={len * 0.012} />
      <path d={`M ${w * 1.6} ${-w * 1.9} L ${w * 1.6} ${w * 1.6} Q ${-w * 1.5} ${w * 4.2} ${-w * 4.6} ${w * 1.2}`} fill="none" stroke={INK} strokeWidth={len * 0.03} />
      <path d={`M ${w * 1.6} ${-w * 1.9} L ${w * 1.6} ${w * 1.6} Q ${-w * 1.5} ${w * 4.2} ${-w * 4.6} ${w * 1.2}`} fill="none" stroke="#d4a838" strokeWidth={len * 0.016} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// WALK (rule 5 / 41): WH1Parts.Walker with an optional replacement body layer (the scar-free young Jackson).
// ---------------------------------------------------------------------------------------------
type Limb = { kind: "arm" | "leg"; side: "L" | "R"; file: string; x: number; y: number; w: number; h: number; pivot: [number, number]; len: number };
type RigMeta = { body: { file: string; x: number; y: number; w: number; h: number }; limbs: Limb[] };
const RG = VPRIG as unknown as Record<string, RigMeta>;
const AMP = 17;
export const wspd = (c: string, pose: string | number, h: number) => {
  const r = RG[`${c}/${pose}`];
  const m = MT[`vp/${c.slice(3)}/${pose}`];
  const L = Math.max(...r.limbs.filter((l) => l.kind === "leg").map((l) => l.len));
  return (2 * L * Math.sin((AMP * Math.PI) / 180) * (h / (m[3] - m[1]))) / 16;
};
export const Walker: React.FC<{ c: string; pose: string | number; x: number; y: number; h: number; flip?: boolean; at?: number; until?: number;
  walk?: number; walkFrom?: number; walkUntil?: number; armSwing?: number; bodyFile?: string; dx?: number; children?: React.ReactNode }> =
  ({ c, pose, x, y, h, flip, at = 0, until, walk = 0, walkFrom, walkUntil = 1e9, armSwing = 1, bodyFile, dx: extra = 0, children }) => {
    const f = useCurrentFrame();
    if (useExportMode() !== "normal") return null;
    if (f < at || (until !== undefined && f >= until)) return null;
    const r = RG[`${c}/${pose}`];
    const m = MT[`vp/${c.slice(3)}/${pose}`];
    const [x0, , x1, y1] = m;
    const k = h / (y1 - m[1]);
    const cx = (x0 + x1) / 2;
    const w0 = walkFrom ?? at;
    const tW = walk === 0 ? 0 : Math.max(0, Math.min(f, walkUntil) - w0);
    const walking = walk !== 0 && f >= w0 && f < walkUntil;
    const legs = r.limbs.filter((l) => l.kind === "leg");
    const arms = r.limbs.filter((l) => l.kind === "arm");
    const L = legs.length ? Math.max(...legs.map((l) => l.len)) : 0;
    const sp = Math.abs(walk);
    const th = walking ? AMP * Math.sin((2 * Math.PI * sp * tW) / 32) : 0;
    const drop = L * (1 - Math.cos((th * Math.PI) / 180));
    const stride = 2 * L * Math.sin((AMP * Math.PI) / 180);
    const dx = Math.sign(walk) * sp * (stride * k / 16) * tW + extra;
    const seed = Math.abs(Math.round(x * 7 + y * 3)) % 97;
    const breathe = Math.sin((f + seed) / 11) * 0.012;
    const sameSide = legs.length === 2 && legs[0].side === legs[1].side;
    const legSign = (l: Limb, i: number) => (sameSide ? (i === 0 ? 1 : -1) : l.side === "L" ? 1 : -1);
    const armRot = (l: Limb, i: number) => {
      const out = arms.length === 2 && arms[0].side === arms[1].side ? (i === 0 ? 1 : -1) : l.side === "L" ? 1 : -1;
      if (walking) return -out * th * 0.6 * armSwing;
      return Math.sin((f + seed) / 23 + i * 2) * 2.5;
    };
    const lean = walking ? 2 * Math.sign(walk) : 0;
    return (
      <g>
        <g transform={`translate(${x + dx} ${y})`}>
          <g transform={`rotate(${lean}) scale(${flip ? -1 : 1} ${1 + breathe})`}>
            <g transform={`scale(${k}) translate(${-cx} ${-y1 + drop})`}>
              {legs.map((l, i) => <g key={l.file} transform={`rotate(${legSign(l, i) * th} ${l.pivot[0]} ${l.pivot[1]})`}><SImg href={staticFile(l.file)} x={l.x} y={l.y} width={l.w} height={l.h} /></g>)}
              {arms.map((l, i) => <g key={l.file} transform={`rotate(${armRot(l, i)} ${l.pivot[0]} ${l.pivot[1]})`}><SImg href={staticFile(l.file)} x={l.x} y={l.y} width={l.w} height={l.h} /></g>)}
              <SImg key={bodyFile ?? r.body.file} href={staticFile(bodyFile ?? r.body.file)} x={r.body.x} y={r.body.y} width={r.body.w} height={r.body.h} />
            </g>
          </g>
        </g>
        {children && <g transform={`translate(${dx} ${drop * k})`}>{children}</g>}
      </g>
    );
  };
/** Distance (frame px) a Walker travels between walkFrom and frame f. */
export const walkDx = (c: string, pose: string | number, h: number, walk: number, frames: number) => wspd(c, pose, h) * walk * Math.max(0, frames);

// ---------------------------------------------------------------------------------------------
// SILHOUETTES (no sheet: Jackson's mother, his brother Robert). Flat navy like the White House film's
// silhouette set (round head, long dress / short coat, stick limbs), NO faces. Facing right (flip = left).
// Local units: 100 tall, feet at y 0. Walk: legs swing +-17 deg about the hip on a 32 f cycle, the body drops
// L(1-cos) so the planted foot stays down, travel = stride per 16 f (no sliding).
// ---------------------------------------------------------------------------------------------
type SilProps = { kind: "mom" | "boy"; x: number; y: number; h: number; flip?: boolean; at?: number; walk?: number; walkFrom?: number; walkUntil?: number;
  baby?: number; lantern?: { out: number }; opacity?: number; push?: { at: number; frames: number; dx: number } };
export const SilFig: React.FC<SilProps> = ({ kind, x, y, h, flip, at = 0, walk = 0, walkFrom, walkUntil = 1e9, baby, lantern, opacity = 1, push }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = h / 100;
  const mom = kind === "mom";
  const hipY = mom ? -34 : -42, L = -hipY, hx = mom ? 4 : 3.6;
  const w0 = walkFrom ?? at;
  const tW = walk === 0 ? 0 : Math.max(0, Math.min(f, walkUntil) - w0);
  const walking = walk !== 0 && f >= w0 && f < walkUntil;
  const th = walking ? AMP * Math.sin((2 * Math.PI * Math.abs(walk) * tW) / 32) : 0;
  const drop = L * (1 - Math.cos((th * Math.PI) / 180));
  const stride = 2 * L * Math.sin((AMP * Math.PI) / 180);
  let dx = Math.sign(walk) * Math.abs(walk) * (stride * s / 16) * tW;
  if (push) dx += push.dx * interpolate(f - push.at, [0, push.frames], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  const breathe = 1 + Math.sin((f + x) / 11) * 0.01;
  const leg = (sgn: number, key: string) => (
    <g key={key} transform={`rotate(${sgn * th} ${sgn * hx * 0 + (sgn > 0 ? -hx : hx)} ${hipY})`}>
      <path d={`M ${sgn > 0 ? -hx : hx} ${hipY} L ${sgn > 0 ? -hx : hx} -1.2 L ${(sgn > 0 ? -hx : hx) + 5} -1.2`} fill="none" stroke={SIL} strokeWidth={mom ? 3.2 : 5.6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  const shY = mom ? -74 : -72, sx = mom ? 5.5 : 6.5, al = mom ? 25 : 28;
  const armSw = walking ? th * 0.6 : Math.sin((f + x) / 23) * 2.5;
  const arm = (side: number, rot: number, key: string, bent?: [number, number]) => (
    <g key={key} transform={`rotate(${rot} ${side * sx} ${shY})`}>
      <path d={bent ? `M ${side * sx} ${shY} L ${bent[0]} ${bent[1]} L ${bent[0] + 7} ${bent[1] - 2}` : `M ${side * sx} ${shY} L ${side * sx + side * 2} ${shY + al}`}
        fill="none" stroke={SIL} strokeWidth={mom ? 3 : 3.6} strokeLinecap="round" strokeLinejoin="round" />
      {!bent && <circle cx={side * sx + side * 2} cy={shY + al + 1} r={2.4} fill={SIL} />}
    </g>
  );
  const holding = baby !== undefined && f >= baby;
  const lampOn = lantern ? interpolate(f, [lantern.out, lantern.out + 12], [1, 0], CL) : 0;
  return (
    <g opacity={opacity} transform={`translate(${x + dx} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <g transform={`translate(0 ${drop}) rotate(${walking ? 2 : 0}) scale(1 ${breathe})`}>
        {leg(1, "l1")}{leg(-1, "l2")}
        {mom ? (
          <g fill={SIL}>
            <circle cx={1.5} cy={-89} r={8} />
            <circle cx={-6.5} cy={-92.5} r={4.6} />
            <rect x={-2.2} y={-83} width={4.4} height={6} />
            <path d="M -7 -78 Q 0 -81.5 7 -78 L 6 -58 L -6 -58 Z" />
            <path d="M -6.5 -60 L 6.5 -60 C 10 -45 17 -30 19.5 -12 Q 0 -8 -19.5 -12 C -17 -30 -10 -45 -6.5 -60 Z" />
          </g>
        ) : (
          <g fill={SIL}>
            <circle cx={1} cy={-86} r={9} />
            <path d="M -9.6 -87 Q -8 -99 1 -99 Q 10 -99 10 -88 L 16 -86 L 9 -84.6 Z" />
            <rect x={-2.4} y={-79} width={4.8} height={5} />
            <path d="M -8.5 -75.5 Q 0 -79 8.5 -75.5 L 9.5 -43 L -9.5 -43 Z" />
          </g>
        )}
        {holding ? (
          <g>
            {arm(-1, 0, "a1", [8, -64])}{arm(1, 0, "a2", [10, -66])}
            <g transform="rotate(-18 10 -67)">
              <ellipse cx={10} cy={-67} rx={10.5} ry={5.6} fill="#efe5cf" stroke={INK} strokeWidth={1.1} />
              <circle cx={18.5} cy={-69} r={4.4} fill="#efe5cf" stroke={INK} strokeWidth={1.1} />
              <path d="M 4 -70 Q 9 -64 14 -70" fill="none" stroke="#c8b898" strokeWidth={0.9} />
            </g>
          </g>
        ) : lantern ? (
          <g>
            {arm(-1, armSw, "a1")}
            <g transform={`rotate(${-28 + Math.sin(f / 9) * 3} ${sx} ${shY})`}>
              <path d={`M ${sx} ${shY} L ${sx + 2} ${shY + al}`} fill="none" stroke={SIL} strokeWidth={3} strokeLinecap="round" />
              <g transform={`translate(${sx + 2} ${shY + al}) rotate(${28 - Math.sin(f / 9) * 3})`}>
                <circle cx={0} cy={9} r={52} fill="url(#aj-lamp)" opacity={lampOn} />
                <path d="M -3 0 Q 0 -3 3 0" fill="none" stroke={SIL} strokeWidth={1} />
                <rect x={-3.6} y={1.5} width={7.2} height={10} rx={1.2} fill={lampOn > 0.05 ? "#ffd27a" : "#3a3f55"} opacity={1} stroke={SIL} strokeWidth={1.4} />
                <rect x={-4.4} y={0.5} width={8.8} height={2} fill={SIL} /><rect x={-4.4} y={10.5} width={8.8} height={2} fill={SIL} />
              </g>
            </g>
          </g>
        ) : (
          <g>{arm(-1, armSw, "a1")}{arm(1, -armSw, "a2")}</g>
        )}
      </g>
    </g>
  );
};
/** Newborn Andrew peeking out of his mother's linen (Elizabeth pose 7): ink-outlined face in the sheet style, pops in
 *  over 5 f at `at` with two tiny cry ticks; slow breathing bob. Centre x,y and radius r in screen units. */
export const Baby: React.FC<{ x: number; y: number; r: number; at?: number }> = ({ x, y, r, at = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 5], [0.2, 1], { ...CL, easing: Easing.out(Easing.back(1.8)) });
  const bob = Math.sin(f / 14) * r * 0.03;
  const lw = r * 0.13;
  const cry = f - at < 24;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${k})`} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={0} cy={r * 0.55} rx={r * 1.35} ry={r * 0.75} fill="#f3ead6" stroke={INK} strokeWidth={lw} />
      <circle cx={0} cy={0} r={r} fill="#f6c7a8" stroke={INK} strokeWidth={lw} />
      <path d={`M ${-r * 0.2} ${-r * 0.98} q ${r * 0.25} ${-r * 0.35} ${r * 0.1} ${r * 0.25}`} fill="none" stroke={INK} strokeWidth={lw * 0.8} />
      <path d={`M ${-r * 0.5} ${-r * 0.05} q ${r * 0.15} ${r * 0.14} ${r * 0.3} 0 M ${r * 0.2} ${-r * 0.05} q ${r * 0.15} ${r * 0.14} ${r * 0.3} 0`} fill="none" stroke={INK} strokeWidth={lw * 0.75} />
      {cry ? <ellipse cx={-r * 0.05} cy={r * 0.42} rx={r * 0.16} ry={r * 0.12} fill={INK} />
           : <path d={`M ${-r * 0.2} ${r * 0.42} q ${r * 0.15} ${r * 0.1} ${r * 0.3} 0`} fill="none" stroke={INK} strokeWidth={lw * 0.7} />}
      <ellipse cx={-r * 0.62} cy={r * 0.25} rx={r * 0.16} ry={r * 0.1} fill="#f2a0a0" opacity={0.7} />
      <ellipse cx={r * 0.55} cy={r * 0.25} rx={r * 0.16} ry={r * 0.1} fill="#f2a0a0" opacity={0.7} />
      {cry && (f - at) % 8 < 5 && <path d={`M ${r * 1.25} ${-r * 0.7} l ${r * 0.35} ${-r * 0.25} M ${r * 1.35} ${-r * 0.25} l ${r * 0.42} ${-r * 0.05}`} stroke={INK} strokeWidth={lw * 0.7} />}
    </g>
  );
};
/** Warm lantern-like glow that follows a walker and dies (fades over 12 f) at `out`. Needs <LampDefs/>. */
export const Glow: React.FC<{ x: (f: number) => number; y: number; r: number; out: number }> = ({ x, y, r, out }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [out, out + 12], [1, 0], CL) * (0.85 + Math.sin(f / 5) * 0.05);
  if (o <= 0) return null;
  return <circle cx={x(f)} cy={y} r={r} fill="url(#aj-lamp)" opacity={o} />;
};
/** Defs for the lantern glow (put once per SVG that has a lantern). */
export const LampDefs: React.FC = () => (
  <defs>
    <radialGradient id="aj-lamp"><stop offset="0" stopColor="#ffe1a0" stopOpacity={0.95} /><stop offset="0.4" stopColor="#ffb64a" stopOpacity={0.45} /><stop offset="1" stopColor="#ff9a2a" stopOpacity={0} /></radialGradient>
  </defs>
);

/** Robert dying of smallpox: the boy silhouette lying on the prison's straw bed, under a patched blanket. Head at x,y. */
export const SilLying: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const br = Math.sin(f / 26) * 1.2;   // very slow, shallow breathing
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-26} r={30} fill={SIL} />
      <path d={`M 18 -40 C 70 ${-62 - br} 160 ${-60 - br} 230 -50 C 290 -44 330 -30 345 -6 L 350 8 L 10 8 Q 0 -12 18 -40 Z`} fill="#8b8478" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 90 -40 L 140 -44 L 136 -14 L 92 -12 Z" fill="#a69e8e" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 250 -36 L 290 -28 L 282 -4 L 248 -8 Z" fill="#7a7468" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 104 -40 l 6 10 M 120 -42 l -4 12 M 262 -32 l 8 10" stroke={INK} strokeWidth={3} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// FX
// ---------------------------------------------------------------------------------------------
const jag = (n: number, r: number, k: number, seed = 0) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2 + seed;
    const rr = i % 2 ? r * k : r * (0.85 + 0.3 * Math.abs(Math.sin(i * 7.3 + seed)));
    return `${i ? "L" : "M"} ${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ") + " Z";

/** Red jagged muzzle blast (3 f) + white core, pointing `dir` (1 right, -1 left), at the muzzle x,y. */
export const Blast: React.FC<{ x: number; y: number; at: number; s?: number; dir?: number }> = ({ x, y, at, s = 1, dir = 1 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 3) return null;
  const k = s * (f === 0 ? 0.8 : f === 1 ? 1.15 : f === 2 ? 1 : 0.6);
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * k} ${k}) translate(60 0)`}>
      <path d={jag(9, 90, 0.42, 0.3)} transform="scale(1.35 0.85)" fill="#e02b2b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={jag(7, 50, 0.5, 1.1)} transform="scale(1.3 0.8)" fill="#ffd24a" />
      <ellipse cx={-10} cy={0} rx={22} ry={14} fill="#fff8e0" />
    </g>
  );
};
/** Powder smoke: grey puffs bursting from x,y and drifting `dir`/up, fading over ~45 f. */
export const GunSmoke: React.FC<{ x: number; y: number; at: number; s?: number; dir?: number; n?: number }> = ({ x, y, at, s = 1, dir = 1, n = 6 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 60) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const p = interpolate(f, [0, 60], [0, 1], CL);
        const burst = interpolate(f, [0, 8], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
        const cx = x + dir * (40 + i * 34) * s * burst + dir * p * 60 * s;
        const cy = y + Math.sin(i * 2.1) * 26 * s - p * (50 + i * 12) * s;
        const r = (22 + i * 5 + p * 40) * s * burst;
        return <circle key={i} cx={cx} cy={cy} r={Math.max(0.1, r)} fill={i % 2 ? "#d9d6cf" : "#c4c0b7"} stroke={INK} strokeWidth={3 * s} opacity={(1 - p) * 0.95} />;
      })}
    </g>
  );
};
/** Red spiky impact splat (4 f) with a white hit core; then a small dark-red stain stays (`stain`). */
export const Hit: React.FC<{ x: number; y: number; at: number; r?: number; stain?: number }> = ({ x, y, at, r = 80, stain }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  return (
    <g>
      {stain !== undefined && <g transform={`translate(${x} ${y})`}><path d={jag(7, stain, 0.62, 0.5)} fill="#8e1b1b" stroke={INK} strokeWidth={2} strokeLinejoin="round" /></g>}
      {f <= 4 && (
        <g transform={`translate(${x} ${y}) rotate(${f * 9}) scale(${f === 0 ? 0.7 : 1})`}>
          <path d={jag(8, r, 0.45)} fill="#e02b2b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {f < 2 && <path d={jag(6, r * 0.45, 0.5, 0.7)} fill="#fff4d0" />}
        </g>
      )}
    </g>
  );
};
/** White crescent smear (6 f): a swing / whack through an arc centred cx,cy, radius R, angles a0 -> a1 (deg). */
export const Smear: React.FC<{ cx: number; cy: number; R: number; a0: number; a1: number; at: number; w?: number; color?: string }> = ({ cx, cy, R, a0, a1, at, w = 60, color = "#fff" }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 6) return null;
  const n = 24, pts: string[] = [], ins: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const ww = w * Math.sin(t * Math.PI) * (f < 2 ? 1 : 1 - (f - 2) / 5);
    pts.push(`${(cx + Math.cos(a) * R).toFixed(1)} ${(cy + Math.sin(a) * R).toFixed(1)}`);
    ins.unshift(`${(cx + Math.cos(a) * (R - ww)).toFixed(1)} ${(cy + Math.sin(a) * (R - ww)).toFixed(1)}`);
  }
  return <path d={`M ${pts.join(" L ")} L ${ins.join(" L ")} Z`} fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={f > 4 ? 0.6 : 1} />;
};
/** Red blade-hit slash (4 f): a jagged red streak, rotated `rot`, length `len`. */
export const Slash: React.FC<{ x: number; y: number; at: number; len?: number; rot?: number }> = ({ x, y, at, len = 260, rot = -30 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 4) return null;
  const l = len * (f === 0 ? 0.7 : 1), w = len * 0.11 * (f > 2 ? 0.6 : 1);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M ${-l / 2} 0 L ${-l / 4} ${-w * 0.6} L 0 ${-w} L ${l / 4} ${-w * 0.5} L ${l / 2} 0 L ${l / 4} ${w * 0.4} L 0 ${w * 0.7} L ${-l / 4} ${w * 0.35} Z`} fill="#e02b2b" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${-l / 3} 0 L ${l / 3} 0`} stroke="#fff4d0" strokeWidth={w * 0.3} strokeLinecap="round" />
    </g>
  );
};
/** Little yellow stars circling a head (dizzy) from `at`. */
export const Stars: React.FC<{ x: number; y: number; at: number; r?: number; s?: number; frames?: number }> = ({ x, y, at, r = 90, s = 1, frames = 60 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > frames) return null;
  const star = "M 0 -20 L 6 -6 L 21 -6 L 9 3 L 13 18 L 0 9 L -13 18 L -9 3 L -21 -6 L -6 -6 Z";
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const a = f / 6 + (i * Math.PI * 2) / 3;
        return <path key={i} d={star} transform={`translate(${x + Math.cos(a) * r} ${y + Math.sin(a) * r * 0.35}) scale(${s})`} fill="#ffd24a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
      })}
    </g>
  );
};
/** Thin white speed streak (a bullet's path) for 3 f. */
export const Streak: React.FC<{ x0: number; y0: number; x1: number; y1: number; at: number }> = ({ x0, y0, x1, y1, at }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 2) return null;
  const p = (f + 1) / 3;
  return <line x1={x0 + (x1 - x0) * (p - 0.45)} y1={y0 + (y1 - y0) * (p - 0.45)} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.9} />;
};

// ---------------------------------------------------------------------------------------------
// PROPS AND GRAPHICS
// ---------------------------------------------------------------------------------------------
/** X-ray window on the chest: dark disc, faint ribs and spine, and the lead ball clearly shown (bright, red pulsing
 * ring, "BULLET" tag under the disc, never toward the face). Pops in 7 f. Centre x,y, radius r. */
export const XRay: React.FC<{ x: number; y: number; r: number; at?: number; label?: boolean }> = ({ x, y, r, at = 0, label = true }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const lf = f - at;
  const s = interpolate(lf, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });
  const ring = 40 + (lf % 24) * 0.9, ro = 1 - (lf % 24) / 24;
  const tag = interpolate(lf, [8, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const id = `xr-${Math.round(x)}-${Math.round(y)}-${at}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * r / 100})`}>
      <clipPath id={id}><circle r={100} /></clipPath>
      <circle r={104} fill="#0a1322" stroke={INK} strokeWidth={10} />
      <g clipPath={`url(#${id})`} fill="none" stroke="#9fb6cf" strokeLinecap="round" opacity={0.5}>
        <path d="M -4 -100 L -4 100" strokeWidth={12} />
        {[-58, -18, 22, 62].map((yy) => (
          <g key={yy} strokeWidth={9}>
            <path d={`M -12 ${yy} Q -55 ${yy - 16} -92 ${yy + 16}`} />
            <path d={`M 4 ${yy} Q 47 ${yy - 16} 84 ${yy + 16}`} />
          </g>
        ))}
      </g>
      <circle cx={36} cy={-8} r={ring} fill="none" stroke="#ff3b3b" strokeWidth={6} opacity={ro} />
      <circle cx={36} cy={-8} r={30} fill="#c9ced6" stroke="#fff" strokeWidth={6} />
      <circle cx={42} cy={-2} r={22} fill="#8f96a1" />
      <circle cx={27} cy={-18} r={9} fill="#ffffff" />
      <circle r={104} fill="none" stroke="#d9e8ff" strokeWidth={5} opacity={0.7} />
      {label && tag > 0 && (
        <g opacity={tag}>
          <line x1={36} y1={24} x2={36} y2={118} stroke="#fff" strokeWidth={6} />
          <rect x={-74} y={118} width={220} height={60} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
          <text x={36} y={163} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={42} fill="#d62828" letterSpacing={3}>BULLET</text>
        </g>
      )}
    </g>
  );
};
/** Rolling year counter (dark rounded box, gold label): `from` -> `to` between frames a and b. */
export const YearRoll: React.FC<{ x: number; y: number; from: number; to: number; a: number; b: number; label: string; at?: number; s?: number }> = ({ x, y, from, to, a, b, label, at = 0, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const v = Math.round(interpolate(f, [a, b], [from, to], CL));
  const pop = f >= b ? interpolate(f - b, [0, 5], [1.2, 1], CL) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-230} y={-120} width={460} height={210} rx={22} fill="#1d1712" opacity={0.78} />
      <text y={-66} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={36} fill="#f2c94c" letterSpacing={3}>{label}</text>
      <g transform={`translate(0 40) scale(${pop})`}><text y={0} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={118} fill="#fff">{v}</text></g>
    </g>
  );
};
/** Grave mound with a plain wooden cross (ink outline). Base centre x,y; s = scale (1 = ~260 px wide). */
export const Grave: React.FC<{ x: number; y: number; s?: number; at?: number; name?: string }> = ({ x, y, s = 1, at = 0, name }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 7], [0.3, 1], { ...CL, easing: Easing.out(Easing.back(1.6)) });
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} strokeLinejoin="round">
      <path d="M -150 0 Q -120 -62 0 -66 Q 120 -62 150 0 Z" fill="#6e4b2e" stroke={INK} strokeWidth={7} />
      <path d="M -96 -30 q 10 -6 20 0 M 30 -40 q 10 -6 22 0 M -20 -18 q 8 -5 16 0" stroke="#4e3420" strokeWidth={5} fill="none" />
      <g transform="translate(0 -40)">
        <rect x={-13} y={-230} width={26} height={236} fill="#8a6038" stroke={INK} strokeWidth={7} />
        <rect x={-74} y={-184} width={148} height={28} fill="#8a6038" stroke={INK} strokeWidth={7} />
        <path d="M -4 -210 l 0 40 M 6 -120 l 0 50" stroke="#6b4626" strokeWidth={4} />
        {name && (
          <g>
            <rect x={-70} y={-140} width={140} height={58} rx={4} fill="#b88a58" stroke={INK} strokeWidth={6} />
            <text x={0} y={-97} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={40} fill="#2a1d12">{name}</text>
          </g>
        )}
      </g>
    </g>
  );
};
/** Wooden easel standing on the floor (feet y) with a gilt frame holding a bust of the president (pose 0). */
export const Easel: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const fw = 300 * s, fh = 380 * s, top = y - 760 * s, L = x - fw / 2;
  const id = `easel-${Math.round(x)}`;
  return (
    <g strokeLinejoin="round">
      <path d={`M ${x} ${top - 30 * s} L ${x} ${y}`} stroke={INK} strokeWidth={30 * s} /><path d={`M ${x} ${top - 30 * s} L ${x} ${y}`} stroke="#8a5a32" strokeWidth={18 * s} />
      {[-1, 1].map((d) => (
        <g key={d}><path d={`M ${x + d * 20 * s} ${top} L ${x + d * 180 * s} ${y}`} stroke={INK} strokeWidth={30 * s} /><path d={`M ${x + d * 20 * s} ${top} L ${x + d * 180 * s} ${y}`} stroke="#9a6a3e" strokeWidth={18 * s} /></g>
      ))}
      <rect x={x - 200 * s} y={top + fh + 40 * s} width={400 * s} height={26 * s} fill="#9a6a3e" stroke={INK} strokeWidth={7 * s} />
      <rect x={L - 26 * s} y={top + 20 * s} width={fw + 52 * s} height={fh + 52 * s} rx={8 * s} fill="#c99a3e" stroke={INK} strokeWidth={8 * s} />
      <rect x={L - 10 * s} y={top + 36 * s} width={fw + 20 * s} height={fh + 20 * s} fill="none" stroke="#f0cf78" strokeWidth={5 * s} />
      <clipPath id={id}><rect x={L} y={top + 46 * s} width={fw} height={fh} /></clipPath>
      <rect x={L} y={top + 46 * s} width={fw} height={fh} fill="#3f5a4c" />
      <rect x={L} y={top + 46 * s} width={fw} height={fh} fill="url(#aj-vig)" />
      <defs><radialGradient id="aj-vig" cx="0.5" cy="0.4" r="0.7"><stop offset="0.4" stopColor="#6f8f78" stopOpacity={0.9} /><stop offset="1" stopColor="#2a3d33" stopOpacity={0.2} /></radialGradient></defs>
      <g clipPath={`url(#${id})`}><V c="aj2_president" p={0} x={x - 25 * s} y={top + 604 * s} h={560 * s} /></g>
      <rect x={L} y={top + 46 * s} width={fw} height={fh} fill="none" stroke={INK} strokeWidth={6 * s} />
    </g>
  );
};
/** Frame px of the easel portrait's face centre (for camera keys). */
// aj2_president/0 (491x941): face centre at sheet (340, 330) -> bust drawn h 560s, feet at top + 604s, x - 25s
export const easelFace = (x: number, y: number, s = 1): [number, number] => [x - 25 * s + (340 - 245.5) * (560 * s / 941), y - 760 * s + 604 * s - (941 - 330) * (560 * s / 941)];

/** The BULLET COUNT board (pack aj_props6/0) on a wooden stand, its number card in the window. Feet on the floor y; w = board width. */
export const BulletBoard: React.FC<{ x: number; y: number; w: number; n: number | null; dropAt?: number }> = ({ x, y, w, n, dropAt = -100 }) => {
  const f = useCurrentFrame();
  const k = w / 1718, bh = 1151 * k, legH = w * 0.36, top = y - legH - bh;
  const wx = x - w / 2 + 882 * k, wy = top + 717 * k, ch = 380 * k;
  const lf = f - dropAt;
  const dy = n === null || lf >= 8 ? 0 : -interpolate(lf, [0, 7], [w * 0.9, 0], { ...CL, easing: Easing.in(Easing.quad) });
  const sq = lf >= 7 && lf < 11 ? [1.08, 0.92, 1.04, 1][lf - 7] : 1;
  const id = `bb-win-${Math.round(x)}`;
  return (
    <g strokeLinejoin="round">
      {[-1, 1].map((d) => (
        <g key={d}>
          <rect x={x + d * w * 0.3 - w * 0.022} y={y - legH - 10} width={w * 0.044} height={legH + 10} fill="#7d5536" stroke={INK} strokeWidth={6} />
          <path d={`M ${x + d * w * 0.3 - w * 0.07} ${y} L ${x + d * w * 0.3 + w * 0.07} ${y}`} stroke={INK} strokeWidth={w * 0.03} strokeLinecap="round" />
        </g>
      ))}
      <V c="aj_props6" p={0} x={x} y={y - legH} h={bh} />
      <clipPath id={id}><rect x={x - w / 2 + 500 * k} y={top + 515 * k} width={765 * k} height={405 * k} /></clipPath>
      {n !== null && lf >= 0 && (
        <g clipPath={`url(#${id})`}>
          <g transform={`translate(${wx} ${wy + ch / 2 + dy}) scale(${2 - sq} ${sq})`}>
            <V c="aj_props6" p={1 + n} x={0} y={0} h={ch} />
          </g>
        </g>
      )}
    </g>
  );
};
/** Wooden pointer stick held at (x0,y0) (the wing tip), tip at (x1,y1). */
export const Pointer: React.FC<{ x0: number; y0: number; x1: number; y1: number; w?: number }> = ({ x0, y0, x1, y1, w = 14 }) => {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  return (
    <g transform={`translate(${x0} ${y0}) rotate(${(a * 180) / Math.PI})`} strokeLinejoin="round">
      <path d={`M -10 ${-w / 2} L ${L - 30} ${-w * 0.32} L ${L - 30} ${w * 0.32} L -10 ${w / 2} Z`} fill="#a8723f" stroke={INK} strokeWidth={5} />
      <path d={`M ${L - 30} ${-w * 0.36} L ${L} 0 L ${L - 30} ${w * 0.36} Z`} fill="#2a1d12" stroke={INK} strokeWidth={4} />
    </g>
  );
};
/** Round badge icon (cream disc, ink ring) with a label under it; pops 0 -> 1 over 11 f on an S-curve (spec §8). */
export const Badge: React.FC<{ x: number; y: number; r: number; at: number; label: string; children: React.ReactNode; size?: number }> = ({ x, y, r, at, label, children, size = 46 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 11], [0, 1], { ...CL, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r + 10} fill="#000" opacity={0.25} cx={8} cy={10} />
      <circle r={r} fill="#f3ecd8" stroke={INK} strokeWidth={10} />
      {children}
      <text y={r + size * 1.45} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill="#fff" stroke={INK} strokeWidth={size / 7} paintOrder="stroke">{label}</text>
    </g>
  );
};
/** The red X (pack aj_props5/4) slammed over an icon at `at` (2.2x -> 1x in 5 f). Centre x,y, height h. */
export const RedX: React.FC<{ x: number; y: number; h: number; at: number }> = ({ x, y, h, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 5], [2.2, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  return <g transform={`translate(${x} ${y}) scale(${s})`}><V c="aj_props5" p={4} x={0} y={h / 2} h={h} /></g>;
};
/** Head-and-shoulders cameo of a sheet drawing inside a circle (clip). */
export const Cameo: React.FC<{ c: string; p: number | string; r: number; h: number; dy: number; flip?: boolean }> = ({ c, p, r, h, dy, flip }) => {
  const id = `cameo-${c}-${p}-${r}`;
  return (<g><clipPath id={id}><circle r={r - 6} /></clipPath><g clipPath={`url(#${id})`}><V c={c} p={p} x={0} y={dy} h={h} flip={flip} /></g></g>);
};

/** "PARENTS" counter (dark box, gold label): 2, then flips to 1 on `at` (squash + red "-1"). */
export const ParentCount: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  const lf = f - at;
  const flip = lf >= 0 && lf < 4 ? Math.abs(Math.cos((lf / 4) * Math.PI)) : 1;
  const v = lf >= 2 ? 1 : 2;
  const pop = lf >= 0 ? interpolate(lf, [2, 8], [1.25, 1], CL) : 1;
  const m1 = interpolate(lf, [2, 9], [0, 1], { ...CL, easing: Easing.out(Easing.back(2)) });
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-300} y={-250} width={600} height={430} rx={26} fill="#1d1712" opacity={0.8} />
      <text y={-170} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={60} fill="#f2c94c" letterSpacing={6}>PARENTS</text>
      <g transform={`translate(0 30) scale(${pop} ${flip * pop})`}><text y={90} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={250} fill="#fff">{v}</text></g>
      {lf >= 2 && <g transform={`translate(250 -90) rotate(-10) scale(${m1})`}><text textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={110} fill="#e02b2b" stroke={INK} strokeWidth={12} paintOrder="stroke">-1</text></g>}
    </g>
  );
};

/** Chapter heading over the dimmed plate: small gold "NUMBER n" + big white title (WKit.DisasterCard look). */
export const ChapterCard: React.FC<{ n: number; title: string; at?: number }> = ({ n, title, at = 0 }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal" || f < at) return null;
  const sh = "0 4px 18px rgba(0,0,0,0.6)";
  const s = interpolate(f - at, [0, 5], [1.25, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "rgba(0,0,0,0.68)", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
      <div style={{ transform: `scale(${s})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 56, color: "#f2c94c", textShadow: sh, letterSpacing: 8 }}>NUMBER {n}</div>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 132, color: "#fff", textShadow: sh, textTransform: "uppercase", marginTop: 6, whiteSpace: "nowrap" }}>{title}</div>
      </div>
    </AbsoluteFill>
  );
};
/** The film title (two lines, left half): white Montserrat 800 with a thin black outline, each line slams in 5 f. */
export const FilmTitle: React.FC<{ a: string; b: string; at2: number }> = ({ a, b, at2 }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  const s1 = interpolate(f, [0, 5], [1.3, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  const s2 = interpolate(f - at2, [0, 5], [1.3, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  const T = (txt: string, y: number, size: number, s: number, fill = "#fff") => (
    <g transform={`translate(96 ${y}) scale(${s})`}>
      <text x={0} y={0} fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={fill} stroke="#000" strokeWidth={size * 0.05} paintOrder="stroke" style={{ filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.55))" }}>{txt}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {T(a, 500, 116, s1)}
      {f >= at2 && T(b, 610, 60, s2, "#f2c94c")}
    </svg>
  );
};

/** NIGHT RIVER (line 28; no pack plate shows a river): moonlit sky, far treeline, water with moon glints, near bank. */
export const NightRiver: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs>
        <linearGradient id="nr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070d22" /><stop offset="1" stopColor="#1d2b52" /></linearGradient>
        <linearGradient id="nr-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#17264a" /><stop offset="1" stopColor="#0b1530" /></linearGradient>
        <radialGradient id="nr-moon"><stop offset="0" stopColor="#fff6d8" stopOpacity={0.55} /><stop offset="1" stopColor="#fff6d8" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#nr-sky)" />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 397) % 1920} cy={(i * 131) % 430} r={i % 5 ? 1.6 : 2.6} fill="#dfe6ff" opacity={0.35 + 0.4 * Math.abs(Math.sin(i + f / 40))} />)}
      <circle cx={420} cy={170} r={180} fill="url(#nr-moon)" />
      <circle cx={420} cy={170} r={54} fill="#f3ecd0" stroke="#c9c2a4" strokeWidth={4} />
      <path d="M 0 520 L 0 430 Q 60 400 120 425 Q 170 380 240 420 Q 300 395 360 430 Q 430 390 520 428 Q 600 400 680 432 Q 760 396 850 430 Q 940 404 1020 436 Q 1100 398 1190 432 Q 1270 402 1360 430 Q 1450 396 1540 428 Q 1620 404 1700 432 Q 1800 398 1920 426 L 1920 520 Z" fill="#0c1a26" stroke="#081018" strokeWidth={4} />
      <rect y={510} width={1920} height={350} fill="url(#nr-water)" />
      {Array.from({ length: 9 }, (_, i) => {
        const y = 560 + i * 34, o = ((f * (0.6 + i * 0.08) + i * 90) % 140) - 70;
        return <path key={i} d={`M ${380 - 40 - i * 6 + o * 0.3} ${y} l ${70 + i * 10} 0`} stroke="#e8e2c4" strokeWidth={4} strokeLinecap="round" opacity={0.55 - i * 0.04} />;
      })}
      {Array.from({ length: 14 }, (_, i) => {
        const y = 540 + (i % 7) * 46, x = (i * 271 + f * 0.8) % 1920;
        return <path key={`r${i}`} d={`M ${x} ${y} q 30 -6 60 0`} stroke="#3c5486" strokeWidth={3} fill="none" opacity={0.6} />;
      })}
      <path d="M 0 860 Q 300 820 640 846 Q 980 870 1320 836 Q 1640 812 1920 840 L 1920 1080 L 0 1080 Z" fill="#3a4f30" stroke="#0e140d" strokeWidth={5} />
      <path d="M 0 862 Q 300 822 640 848 Q 980 872 1320 838 Q 1640 814 1920 842" stroke="#8ea3b8" strokeWidth={4} fill="none" opacity={0.5} />
      <path d="M 0 900 Q 500 880 900 905 Q 1400 930 1920 896 L 1920 1080 L 0 1080 Z" fill="#46603a" />
      <path d="M 0 960 Q 600 940 1100 965 Q 1500 980 1920 958" stroke="#6a5c40" strokeWidth={50} fill="none" opacity={0.7} />
      {[120, 380, 700, 1010, 1300, 1580, 1840].map((x, i) => (
        <path key={x} d={`M ${x} ${880 + (i % 2) * 12} l -8 -34 m 8 34 l 4 -40 m -4 40 l 14 -30`} stroke="#2a3a22" strokeWidth={5} strokeLinecap="round" />
      ))}
    </g>
  );
};
/** The prison-ship hulk: dismasted hull riding at anchor, ink outline, a few lit portholes + their reflections. Waterline centre x,y. */
export const Hulk: React.FC<{ x: number; y: number; s?: number; lights?: number }> = ({ x, y, s = 1, lights = 1 }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 30) * 3 * s, rock = Math.sin(f / 37) * 0.8;
  const ports = [-200, -130, -60, 10, 80, 150];
  const lit = [0, 2, 3, 5];
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rock}) scale(${s})`} strokeLinejoin="round">
      {lit.map((i) => <rect key={`rf${i}`} x={ports[i] - 6} y={18} width={16} height={60} fill="#ffcf6a" opacity={0.22 * lights} />)}
      <path d="M -330 -70 L 300 -70 L 330 -110 L 345 -108 L 320 -20 Q 300 10 240 14 L -250 14 Q -300 8 -315 -30 Z" fill="#2b2119" stroke="#0a0705" strokeWidth={8} />
      <path d="M -330 -70 L -330 -128 L -230 -128 L -220 -70 Z" fill="#2f241b" stroke="#0a0705" strokeWidth={7} />
      <path d="M -300 -40 L 300 -40" stroke="#3c2e22" strokeWidth={6} />
      <path d="M -290 -12 L 290 -12" stroke="#3c2e22" strokeWidth={5} />
      <path d="M -60 -70 L -54 -230 L -40 -236 L -38 -170 L -30 -70" fill="#3a2c20" stroke="#0a0705" strokeWidth={6} />
      <path d="M 120 -70 L 124 -150 L 140 -140 L 136 -70" fill="#3a2c20" stroke="#0a0705" strokeWidth={6} />
      <path d="M -54 -200 L -10 -170" stroke="#0a0705" strokeWidth={4} />
      <path d="M 300 -70 L 420 -150" stroke="#0a0705" strokeWidth={6} />
      {ports.map((px, i) => (
        <g key={px}>
          {lit.includes(i) && <circle cx={px + 2} cy={-24} r={26} fill="url(#aj-lamp)" opacity={0.8 * lights} />}
          <rect x={px - 8} y={-34} width={20} height={18} rx={3} fill={lit.includes(i) ? "#ffcf6a" : "#141010"} opacity={lit.includes(i) ? 0.35 + 0.65 * lights : 1} stroke="#0a0705" strokeWidth={4} />
        </g>
      ))}
      <path d="M -260 -128 Q -240 -150 -250 -170 M -200 -130 Q -186 -152 -196 -168" stroke="#4a4a5a" strokeWidth={6} fill="none" opacity={0.5} />
    </g>
  );
};
