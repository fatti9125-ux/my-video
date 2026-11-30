import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { SImg, useExportMode } from "../Thanksgiving3/Kit";
import { INK, V } from "../VP/VKit";
import VPRIG from "../VP/vprig.json";
import VPMETA from "../Thanksgiving3/vp_sprites.json";
import { BgName, Plate, PlateFG } from "./WKit";

/**
 * Part 4 helpers ("Every White House Disaster Explained": Solar Panels, the Cessna, the Fence, the Mystery Bag,
 * the East Wing, the ending). All frames are shot-relative. Characters are always WHOLE sheet drawings or rigs
 * (nothing detached); inserts and small sets are flat ink-outlined SVG in the pack's style.
 */

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SERIF = "DejaVu Serif, Georgia, serif";
const MT = VPMETA as unknown as Record<string, number[]>;

// ------------------------------------------------------------------------------------------------ generic
/** Hard on/off window for any group. */
export const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = 1e9, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

/** Eased move + rotation from `at` over `frames` (flown, lifted, thrown). Holds still before `at`. */
export const Fly: React.FC<{ at: number; frames: number; dx: number; dy: number; rot?: number; cx: number; cy: number; ease?: "in" | "out" | "inout"; children: React.ReactNode }> = ({ at, frames, dx, dy, rot = 0, cx, cy, ease = "out", children }) => {
  const f = useCurrentFrame();
  const e = ease === "in" ? Easing.in(Easing.quad) : ease === "inout" ? Easing.inOut(Easing.quad) : Easing.out(Easing.cubic);
  const p = interpolate(f - at, [0, frames], [0, 1], { ...CL, easing: e });
  return <g transform={`translate(${dx * p} ${dy * p}) rotate(${rot * p} ${cx} ${cy})`}>{children}</g>;
};

/** Rattle wrapper (from `at` until `until`). */
export const Shake: React.FC<{ at: number; until?: number; amp: number; children: React.ReactNode }> = ({ at, until, amp, children }) => {
  const f = useCurrentFrame();
  const on = f >= at && (until === undefined || f < until);
  return <g transform={on ? `translate(${Math.sin(f * 2.7) * amp} ${Math.cos(f * 3.3) * amp * 0.5})` : undefined}>{children}</g>;
};

/** Pop a whole group in (scale 0 -> 1 over 8 f with a small overshoot) about x,y. */
export const PopG: React.FC<{ at: number; x: number; y: number; until?: number; children: React.ReactNode }> = ({ at, x, y, until, children }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  const s = interpolate(f - at, [0, 8], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.6)) });
  return <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>{children}</g>;
};

/** Drops in from above (ease-out) at `at`; the group's own coordinates are its landed place. */
export const DropIn: React.FC<{ at: number; frames?: number; height?: number; children: React.ReactNode }> = ({ at, frames = 7, height = 900, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, frames], [0, 1], { ...CL, easing: Easing.in(Easing.quad) });
  return <g transform={`translate(0 ${-height * (1 - p)})`}>{children}</g>;
};

/** Linear travel between `at` and `at + frames` (vehicles); `bump` = ride jitter on 2s. */
export const Travel: React.FC<{ at: number; frames: number; dx: number; dy?: number; bump?: number; children: React.ReactNode }> = ({ at, frames, dx, dy = 0, bump = 0, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, frames], [0, 1], CL);
  const b = bump && f >= at && f < at + frames ? (Math.floor(f / 2) % 2 ? -bump : 0) : 0;
  return <g transform={`translate(${dx * p} ${dy * p + b})`}>{children}</g>;
};

/** Split screen half: content clipped to [x0, x1] with an ink divider. */
export const Half: React.FC<{ x0: number; x1: number; id: string; children: React.ReactNode }> = ({ x0, x1, id, children }) => (
  <g>
    <clipPath id={id}><rect x={x0} y={0} width={x1 - x0} height={1080} /></clipPath>
    <g clipPath={`url(#${id})`}>{children}</g>
  </g>
);

/**
 * A pack sprite shown through a clip polygon in its own pixel space (leaves out a stray neighbouring fragment, or
 * picks one part of a multi-part drawing). `box` = [x0,y0,x1,y1] sprite px of the part: its bottom-centre lands on
 * x,y and its height becomes h. `bob` = gentle idle (silhouettes), `shake` = rattle.
 */
export const CropP: React.FC<{ k: string; p: number | string; box: [number, number, number, number]; poly?: [number, number][]; x: number; y: number; h: number;
  flip?: boolean; at?: number; until?: number; rot?: number; bob?: boolean; shake?: number; opacity?: number }> = ({ k, p, box, poly, x, y, h, flip, at = 0, until, rot = 0, bob, shake = 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  if (f < at || (until !== undefined && f >= until)) return null;
  const m = MT[`vp/${k}/${p}`];
  const W = m[4] ?? m[2], H = m[5] ?? m[3];
  const [bx0, by0, bx1, by1] = box;
  const s = h / (by1 - by0);
  const pts = (poly ?? [[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]]).map(([a, b]) => `${a},${b}`).join(" ");
  const id = `cp-${k}-${p}-${Math.round(x)}-${Math.round(y)}-${bx0}-${by0}`;
  const seed = Math.abs(Math.round(x * 7 + y * 3)) % 97;
  const sy = bob ? 1 + Math.sin((f + seed) / 11) * 0.012 : 1;
  const dx = shake ? Math.sin(f * 2.3) * shake : 0, dy = shake ? Math.cos(f * 3.1) * shake * 0.4 : 0;
  return (
    <g transform={`translate(${x + dx} ${y + dy}) rotate(${rot}) scale(${flip ? -s : s} ${s * sy}) translate(${-(bx0 + bx1) / 2} ${-by1})`} opacity={opacity}>
      <defs><clipPath id={id}><polygon points={pts} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><SImg href={staticFile(`tg2/vp/${k}/${p}.png`)} x={0} y={0} width={W} height={H} /></g>
    </g>
  );
};

// crops of pack drawings that carry a stray fragment of a neighbouring part
export const CROP = {
  tackle: { k: "wh_sil_modern", p: 0, box: [0, 0, 1684, 935] as [number, number, number, number] },
  pilot: { k: "wh_sil_modern", p: 2, box: [0, 0, 1680, 945] as [number, number, number, number] },
  cubbies: { k: "wh_props_2023", p: 1, box: [0, 0, 1705, 905] as [number, number, number, number] },
  excavator: { k: "wh_props_2023", p: 7, box: [0, 0, 1279, 810] as [number, number, number, number], poly: [[150, 0], [1279, 0], [1279, 810], [0, 810], [0, 140], [150, 140]] as [number, number][] },
  crane: { k: "wh_props_2023", p: 9, box: [0, 0, 1689, 1465] as [number, number, number, number], poly: [[0, 0], [1689, 0], [1689, 1465], [255, 1465], [255, 600], [0, 600]] as [number, number][] },
  magnifier: { k: "wh_props_2023", p: 5, box: [0, 0, 567, 657] as [number, number, number, number], poly: [[120, 0], [567, 0], [567, 657], [0, 657], [0, 40], [120, 40]] as [number, number][] },
  daysBoard: { k: "wh_meter", p: 15, box: [0, 0, 1532, 880] as [number, number, number, number] },
  score42: { k: "wh_meter", p: 15, box: [570, 890, 1395, 1659] as [number, number, number, number] },
};
type CropKey = keyof typeof CROP;
export const Crop: React.FC<{ c: CropKey; x: number; y: number; h: number; flip?: boolean; at?: number; until?: number; rot?: number; bob?: boolean; shake?: number }> = ({ c, ...r }) => {
  const d = CROP[c] as { k: string; p: number; box: [number, number, number, number]; poly?: [number, number][] };
  return <CropP k={d.k} p={d.p} box={d.box} poly={d.poly} {...r} />;
};

// ------------------------------------------------------------------------------------------------ walks
// Rigged walks (user round 2): legs swing about the hip, the body drops L(1-cos) so the planted foot stays put,
// travel = stride per step. Same maths as WH1's Walker; walking can start late (walkFrom) and stop (walkUntil);
// `children` (a carried prop in frame px at the start position) travels and bobs with the body.
type Limb = { kind: "arm" | "leg"; side: "L" | "R"; file: string; x: number; y: number; w: number; h: number; pivot: [number, number]; len: number };
type RigMeta = { body: { file: string; x: number; y: number; w: number; h: number }; limbs: Limb[] };
const RG = VPRIG as unknown as Record<string, RigMeta>;
const AMP = 17;

/** Travel speed (frame px per frame) of a walker of on-screen height h at walk = 1. */
export const wspd = (c: string, pose: string | number, h: number) => {
  const r = RG[`${c}/${pose}`];
  const m = MT[`vp/${c.slice(3)}/${pose}`];
  const L = Math.max(...r.limbs.filter((l) => l.kind === "leg").map((l) => l.len));
  return (2 * L * Math.sin((AMP * Math.PI) / 180) * (h / (m[3] - m[1]))) / 16;
};

export const Walker: React.FC<{ c: string; pose: string | number; x: number; y: number; h: number; flip?: boolean; at?: number; until?: number;
  walk?: number; walkFrom?: number; walkUntil?: number; armSwing?: number; children?: React.ReactNode }> =
  ({ c, pose, x, y, h, flip, at = 0, until, walk = 0, walkFrom, walkUntil = 1e9, armSwing = 1, children }) => {
    const f = useCurrentFrame();
    if (useExportMode() !== "normal") return null;
    if (f < at || (until !== undefined && f >= until)) return null;
    const r = RG[`${c}/${pose}`];
    const m = MT[`vp/${c.slice(3)}/${pose}`];
    if (!r || !m) throw new Error(`no rig ${c}/${pose}`);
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
    const dx = Math.sign(walk) * sp * (stride * k / 16) * tW;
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
              <SImg href={staticFile(r.body.file)} x={r.body.x} y={r.body.y} width={r.body.w} height={r.body.h} />
            </g>
          </g>
        </g>
        {children && <g transform={`translate(${dx} ${drop * k})`}>{children}</g>}
      </g>
    );
  };

// ------------------------------------------------------------------------------------------------ 1814 callbacks
/** A crowd from behind: rows of period silhouettes (Part 1's "mobbed" framing). */
export const Mob: React.FC<{ rows: { y: number; h: number; xs: number[]; ps: number[]; flip?: boolean }[]; jostle?: number }> = ({ rows, jostle = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {rows.map((r, j) => (
        <g key={j}>
          {r.xs.map((x, i) => {
            const jy = jostle ? -Math.abs(Math.sin((f + i * 5 + j * 3) / 4)) * jostle : 0;
            return <g key={i} transform={`translate(0 ${jy})`}><V c="wh_sil_period" p={r.ps[i % r.ps.length]} x={x} y={r.y} h={r.h} flip={r.flip ? i % 2 === 0 : i % 3 === 1} /></g>;
          })}
        </g>
      ))}
    </g>
  );
};
export const crowdRows = (y: number, s = 1) => [
  { y: y - 120 * s, h: 300 * s, xs: [80, 300, 520, 760, 980, 1200, 1430, 1660, 1880], ps: [0, 3, 1, 2, 8, 0, 11, 3, 1] },
  { y: y - 50 * s, h: 380 * s, xs: [-40, 230, 500, 790, 1080, 1360, 1640, 1940], ps: [2, 1, 0, 3, 1, 2, 0, 3], flip: true },
  { y, h: 460 * s, xs: [120, 450, 800, 1150, 1500, 1830], ps: [1, 3, 0, 2, 1, 0] },
];

/** Gilbert Stuart's Washington on the dining room wall (Part 1's framing), bottom-centre x,y, height h. */
export const Portrait: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => {
  const k = h / 1550, W = 1146 * k, left = x - W / 2, top = y - h;
  const id = `wh4-port-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g>
      <clipPath id={id}><rect x={left - 5} y={top - 5} width={W + 10} height={h + 5} /></clipPath>
      <g clipPath={`url(#${id})`}><SImg href={staticFile("tg2/vp/wh_props_1814/2.png")} x={left} y={top} width={W} height={1598 * k} /></g>
    </g>
  );
};

/**
 * A redcoat SEATED at the dining room's own table (round-2 rule): derived drawings wh_redcoat/5_seated (+ chew frame)
 * and 6_seated (raising a glass) with the bundled chair/table erased. Hips bottom-centre at x,y; the shot redraws
 * the plate's table edge over the lap with PlateFG.
 */
export const Diner: React.FC<{ x: number; y: number; h: number; flip?: boolean; chewFrom?: number; toast?: number; seed?: number }> = ({ x, y, h, flip, chewFrom = 1e9, toast = 1e9, seed = 0 }) => {
  const f = useCurrentFrame();
  const k = h / 609;
  if (f >= toast) {
    const lift = interpolate(f - toast, [0, 4], [14, 0], CL);
    return <V c="wh_redcoat" p="6_seated" x={x + (flip ? 9 : -9) * k} y={y + lift} h={h * 612 / 609} flip={flip} />;
  }
  const chew = f >= chewFrom && (f + seed) % 8 >= 4;
  return <V c="wh_redcoat" p={chew ? "5_seated_chew" : "5_seated"} x={x} y={y + (chew ? 2 : 0)} h={h} flip={flip} />;
};

/** Part 1's close dining framing (plate zoom 1.7 about 960,700): plate px -> frame px. */
export const FZ = 1.7, FOX = 960, FOY = 700;
export const fz = (x: number, y: number): [number, number] => [FOX + (x - FOX) * FZ, FOY + (y - FOY) * FZ];
/** The plate's table top + near skirt below a waist line yw (plate px), as a frame-px polygon. */
export const tableBelow = (yw: number) => {
  const xl = 300 + (885 - yw) / 0.663, xr = 1920 - xl;
  return [[xl, yw], [xr, yw], [1620, 885], [1650, 1085], [270, 1085], [300, 885]].map(([x, y]) => fz(x, y).map((v) => v.toFixed(1)).join(",")).join(" ");
};
/**
 * Diners SEATED IN THE PLATE'S OWN CHAIRS (round 4: the old row put the hips ~90 px inside the table edge, so the
 * redcoats read as standing on the tablecloth). `ys` = seat (hip) heights in plate px, far to near; measured
 * chairs: 627 (7th from the front), 653, 682, 716, 762 (3rd). Hips sit on the chair cushion just left of the
 * table's left edge (x = 300 + (885 - y) / 0.663), drawing height = 1.7 x that chair's back height, so the shako
 * clears the chair back like a seated man; the right row mirrors (flipped, facing in). The tablecloth is redrawn
 * over each lap (Feast: tableBelow), the cushion shows under the waist.
 */
export const dinerRow = (ys: number[]) => ys.flatMap((y, i) => {
  const hipX = 300 + (885 - y) / 0.663 - 14, h = 1.7 * (140 + (y - 762) * 0.51);
  const off = 0.054 * h; // sprite anchor (drawing bottom-centre) sits right of the body centre (drumstick arm)
  return [{ x: hipX + off, y, h, flip: false, seed: i * 3 }, { x: 1920 - hipX - off, y, h, flip: true, seed: i * 3 + 5 }];
});
export const FEAST4 = dinerRow([682, 716, 762]);

/**
 * The redcoats' dinner (Part 1, line 6 framing): seated at the room's own table, the plate's tablecloth redrawn over
 * every lap. `diners` far to near. `extra(i)` lets the shot replace one seat (Quill with his napkin).
 */
export const Feast: React.FC<{ grade: "warm" | "night"; chewFrom: number; toast: number; toastEvery?: number; id: string; diners?: typeof FEAST4; roast?: number; eaten?: number;
  card?: number; seat?: { i: number; node: React.ReactNode } }> = ({ grade, chewFrom, toast, toastEvery = 0, id, diners = FEAST4, roast = 1, eaten = 1e9, card, seat }) => {
  const pl = { n: "dining" as const, grade, zoom: FZ, ox: FOX, oy: FOY };
  const order = diners.map((d, i) => ({ d, i })).sort((a, b) => a.d.y - b.d.y);
  return (
    <g>
      <Plate {...pl} />
      {order.map(({ d, i }) => {
        const [X, Y] = fz(d.x, d.y);
        return (
          <React.Fragment key={i}>
            {seat && seat.i === i ? seat.node : <Diner x={X} y={Y} h={d.h * FZ} flip={d.flip} chewFrom={chewFrom + i * 3} toast={toastEvery ? toast + (i % 4) * toastEvery : (i === 3 ? toast : i === 0 ? toast + 4 : 1e9)} seed={d.seed} />}
            <PlateFG {...pl} id={`${id}-${i}`} clip={tableBelow(d.y - 50 * d.h / 609)} />
          </React.Fragment>
        );
      })}
      {roast ? <SwapNode t={eaten} a={<V c="wh_props_1814" p={5} x={960} y={fz(960, 690)[1]} h={150} />} b={<V c="wh_props_1814" p={14} x={960} y={fz(960, 690)[1]} h={70} />} /> : null}
      {card !== undefined && <PopG at={card} x={960} y={fz(960, 760)[1]}><V c="wh_props_2023" p={12} x={960} y={fz(960, 760)[1] + 10} h={120} /></PopG>}
    </g>
  );
};
const SwapNode: React.FC<{ t: number; a: React.ReactNode; b: React.ReactNode }> = ({ t, a, b }) => {
  const f = useCurrentFrame();
  return <>{f < t ? a : b}</>;
};

// ------------------------------------------------------------------------------------------------ small FX
/** White steam curls rising (hot water). */
export const Steam: React.FC<{ x: number; y: number; s?: number; at?: number; n?: number }> = ({ x, y, s = 1, at = 0, n = 3 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <g fill="none" stroke="#fff" strokeWidth={12 * s} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const ph = ((f - at) / 36 + i / n) % 1;
        const xx = x + (i - (n - 1) / 2) * 80 * s, yy = y - ph * 110 * s;
        return <path key={i} opacity={(1 - ph) * 0.9} d={`M ${xx} ${yy} q ${22 * s} ${-30 * s} 0 ${-60 * s} q ${-22 * s} ${-30 * s} 0 ${-60 * s}`} />;
      })}
    </g>
  );
};

/** Four-point glints popping one after another over the given points from `at` (every `every` f), looping twinkle. */
export const Glints: React.FC<{ pts: [number, number][]; at?: number; every?: number; r?: number; color?: string }> = ({ pts, at = 0, every = 4, r = 34, color = "#fff6c4" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {pts.map(([x, y], i) => {
        const lf = f - at - i * every;
        if (lf < 0) return null;
        const s = (lf < 8 ? interpolate(lf, [0, 4, 8], [0, 1.3, 0.8], CL) : 0.8 + 0.25 * Math.sin((f + i * 9) / 5));
        return <path key={i} transform={`translate(${x} ${y}) scale(${s * r / 40})`} d="M 0 -40 L 8 -8 L 40 0 L 8 8 L 0 40 L -8 8 L -40 0 L -8 -8 Z" fill={color} stroke={INK} strokeWidth={4} />;
      })}
    </g>
  );
};

/** Dust: a solid grey cloud bursts out from (x,y) at `at`, then hangs and drifts. */
export const Dust: React.FC<{ x: number; y: number; at: number; s?: number; n?: number; color?: string }> = ({ x, y, at, s = 1, n = 9, color = "#c9c2b4" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const lf = f - at;
  const p = interpolate(lf, [0, 10], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  const puffs = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI - Math.PI;
    const r = (120 + (i % 3) * 60) * s * p;
    return { cx: x + Math.cos(a) * r * 1.6 + lf * 0.8, cy: y + Math.sin(a) * r * 0.7 - lf * 0.6, r: (70 + (i % 4) * 22) * s * (0.4 + 0.6 * p) };
  });
  return (
    <g>
      {puffs.map((c, i) => <circle key={`o${i}`} cx={c.cx} cy={c.cy} r={c.r} fill={INK} stroke={INK} strokeWidth={12} />)}
      {puffs.map((c, i) => <circle key={`f${i}`} cx={c.cx} cy={c.cy} r={c.r} fill={color} />)}
      {puffs.map((c, i) => <circle key={`h${i}`} cx={c.cx - c.r * 0.25} cy={c.cy - c.r * 0.3} r={c.r * 0.45} fill="#ddd7cb" />)}
    </g>
  );
};

/** Bullet strikes on stone: a chip puff + spark star at each point, one by one (non-graphic). */
export const Strikes: React.FC<{ pts: [number, number][]; at: number; every?: number; s?: number }> = ({ pts, at, every = 5, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {pts.map(([x, y], i) => {
        const lf = f - at - i * every;
        if (lf < 0) return null;
        const p = interpolate(lf, [0, 6], [0, 1], CL);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={9 * s} fill="#4a443e" stroke={INK} strokeWidth={3} />
            {lf < 12 && <g opacity={1 - lf / 12}>{[0, 1, 2, 3, 4].map((j) => { const a = -Math.PI * (0.1 + 0.2 * j); return <circle key={j} cx={x + Math.cos(a) * 46 * p * s} cy={y + Math.sin(a) * 46 * p * s} r={(9 - j) * s} fill="#d9d2c4" stroke={INK} strokeWidth={3} />; })}</g>}
            {lf < 3 && <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 -34 L 7 -7 L 34 0 L 7 7 L 0 34 L -7 7 L -34 0 L -7 -7 Z" fill="#ffe27a" stroke={INK} strokeWidth={3} />}
          </g>
        );
      })}
    </g>
  );
};

/** A crack star in a window pane at (x,y), appearing at `at`. */
export const Crack: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, 3], [0.3, 1], CL);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * p})`} stroke="#f4f7fb" strokeWidth={4} strokeLinecap="round" fill="none">
      <circle r={6} fill="#2a2f3a" />
      {[0, 55, 120, 190, 250, 310].map((a, i) => <path key={i} transform={`rotate(${a})`} d={`M 6 0 L ${26 + (i % 2) * 10} ${4 - (i % 3) * 3} L ${44 + (i % 3) * 8} ${-3 + (i % 2) * 6}`} />)}
      <circle r={22} strokeWidth={2.5} strokeDasharray="8 7" />
    </g>
  );
};

/** Muzzle flashes (pack wh_props_1974/6) at a rifle tip, on 2s in short bursts from `at` to `until`. Points left. */
export const Muzzle: React.FC<{ x: number; y: number; h: number; at: number; until: number; flip?: boolean }> = ({ x, y, h, at, until, flip }) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const lf = f - at;
  if (lf % 6 >= 2) return null;
  const w = h * 368 / 212;
  return <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}><V c="wh_props_1974" p={6} x={-w / 2 + w * 0.08} y={h / 2} h={h * (0.85 + (lf % 12 < 6 ? 0.15 : 0))} /></g>;
};

/** Big red "?" popping in. */
export const BigQ: React.FC<{ x: number; y: number; at: number; size?: number }> = ({ x, y, at, size = 300 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 7], [0, 1], { ...CL, easing: Easing.out(Easing.back(2)) });
  const wob = Math.sin((f - at) / 5) * 4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${wob}) scale(${s})`}>
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill="#e02b2b" stroke={INK} strokeWidth={size * 0.04} paintOrder="stroke">?</text>
    </g>
  );
};

/** Label in white caps with ink outline, pops 7 f. */
export const Tag2: React.FC<{ x: number; y: number; text: string; at?: number; size?: number; color?: string; rot?: number; until?: number }> = ({ x, y, text, at = 0, size = 54, color = "#fff", rot = 0, until }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  const s = interpolate(f - at, [0, 7], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.8)) });
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={color} stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke">{text}</text>
    </g>
  );
};

/** Pinned photo of a plate on the studio cork board; pops in. */
export const Thumb: React.FC<{ n: BgName; x: number; y: number; w: number; at?: number; rot?: number; grade?: "night" | "dusk" | "warm" | "smoke" | "sepia" }> = ({ n, x, y, w, at = 0, rot = 0, grade }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 11], [0.11, 1], { ...CL, easing: Easing.inOut(Easing.cubic) });
  const h = w * 9 / 16;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} fill="#f4f1ea" stroke={INK} strokeWidth={5} />
      <svg x={-w / 2} y={-h / 2} width={w} height={h} viewBox="0 0 1920 1080" preserveAspectRatio="none"><Plate n={n} grade={grade} /></svg>
      <circle cx={0} cy={-h / 2 - 4} r={12} fill="#d62828" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** Wooden sign (optionally on a post) with heavy caps; pops in. Centre of the board at x,y. */
export const Sign: React.FC<{ x: number; y: number; w: number; lines: string[]; at?: number; post?: number; size?: number; fill?: string; ink?: string; rot?: number }> = ({ x, y, w, lines, at = 0, post = 0, size = 64, fill = "#f2e2b8", ink = INK, rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 7], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.8)) });
  const h = lines.length * size * 1.15 + 50;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {post > 0 && <rect x={-14} y={h / 2 - 4} width={28} height={post} fill="#7a5233" stroke={INK} strokeWidth={6} />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={fill} stroke={INK} strokeWidth={8} />
      {lines.map((l, i) => <text key={i} x={0} y={-h / 2 + 25 + size * (i + 0.85) * 1.15 - size * 0.1} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={ink}>{l}</text>)}
    </g>
  );
};

/** Parchment quote typing on (~15 chars/s), centre x,y. */
export const Quote: React.FC<{ x: number; y: number; w: number; lines: string[]; at?: number; size?: number; rot?: number; by?: string }> = ({ x, y, w, lines, at = 0, size = 72, rot = -2, by }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const n = Math.max(0, Math.floor(((f - at) / 30) * 15));
  const h = lines.length * size * 1.25 + (by ? 150 : 90);
  let left = n;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2 + 16} y={-h / 2 + 16} width={w} height={h} fill="#000" opacity={0.3} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#f3e6c4" stroke={INK} strokeWidth={8} />
      {lines.map((l, i) => {
        const shown = l.slice(0, Math.max(0, left));
        left -= l.length;
        return <text key={i} x={0} y={-h / 2 + 60 + size * (i + 0.8) * 1.25 - size * 0.2} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={size} fill="#2e1e10">{shown}</text>;
      })}
      {by && left > 0 && <text x={w / 2 - 50} y={h / 2 - 40} textAnchor="end" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size * 0.55} fill="#5a3a26">{by}</text>}
    </g>
  );
};

/** Arrow sign on a post, pops in at `at`. */
export const ArrowSign: React.FC<{ x: number; y: number; text: string; at?: number; dir?: 1 | -1; s?: number }> = ({ x, y, text, at = 0, dir = 1, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 6], [0.2, 1], { ...CL, easing: Easing.out(Easing.back(1.8)) }) * s;
  const w = text.length * 40 + 120;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth={8}>
      <rect x={-12} y={-40} width={24} height={300} fill="#8a5a32" />
      <path transform={`scale(${dir} 1)`} d={`M ${-w / 2} -130 L ${w / 2 - 50} -130 L ${w / 2 + 20} -70 L ${w / 2 - 50} -10 L ${-w / 2} -10 Z`} fill="#f3ecd8" />
      <text x={dir * -20} y={-50} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={62} fill={INK} stroke="none">{text}</text>
    </g>
  );
};

/** Wrecking ball on a chain swinging in from the top into the wall at `hit`, then swinging back. */
export const WreckingBall: React.FC<{ px: number; py: number; len: number; hit: number; from?: number; to?: number; r?: number }> = ({ px, py, len, hit, from = 55, to = 8, r = 70 }) => {
  const f = useCurrentFrame();
  const a = f < hit
    ? interpolate(f, [hit - 14, hit], [from, to], { ...CL, easing: Easing.in(Easing.quad) })
    : to + Math.sin((f - hit) / 9) * 10 * Math.exp(-(f - hit) / 40) + interpolate(f - hit, [0, 30], [0, (from - to) * 0.3], CL);
  const rad = (a * Math.PI) / 180;
  const bx = px - Math.sin(rad) * len, by = py + Math.cos(rad) * len;
  return (
    <g>
      <line x1={px} y1={py} x2={bx} y2={by} stroke={INK} strokeWidth={14} />
      <line x1={px} y1={py} x2={bx} y2={by} stroke="#6b6b6b" strokeWidth={6} strokeDasharray="14 8" />
      <circle cx={bx} cy={by} r={r} fill="#3a3a3a" stroke={INK} strokeWidth={8} />
      <circle cx={bx - r * 0.3} cy={by - r * 0.3} r={r * 0.22} fill="#6a6a6a" />
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ meters
const NEEDLE_BASE: [number, number] = [105.7, 386.3];
const NEEDLE_ANGLE = 57.6;
const DIAL_HUB: [number, number] = [1029.3, 818.1];
/**
 * The Damage Meter dial with a needle driven per frame (WKit.Meter's sprites and geometry): `v(f)` = reading 0..10.
 * `plate` = which name plate sits under the dial: DAMAGE (13), NO COMMENT (22), UNRATED (23), or swaps at `plateAt`.
 */
export const DialMeter: React.FC<{ x: number; y: number; w: number; v: (f: number) => number; plate?: 13 | 22 | 23; plate2?: 13 | 22 | 23; plateAt?: number }> = ({ x, y, w, v, plate = 13, plate2, plateAt = 1e9 }) => {
  const f = useCurrentFrame();
  const k = w / 2057;
  const ang = -90 + v(f) * 18;
  const nk = (w * 0.36) / 708;
  const pl = plate2 !== undefined && f >= plateAt ? plate2 : plate;
  const dims: Record<number, [number, number]> = { 13: [1534, 378], 22: [1391, 294], 23: [1293, 297] };
  const [pw, ph] = dims[pl];
  const sw = w * 0.74, sh = sw * ph / pw;
  const pop = plate2 !== undefined && f >= plateAt ? interpolate(f - plateAt, [0, 6], [1.6, 1], { ...CL, easing: Easing.out(Easing.cubic) }) : 1;
  return (
    <g>
      <SImg href={staticFile("tg2/vp/wh_meter/0.png")} x={x - DIAL_HUB[0] * k} y={y - DIAL_HUB[1] * k} width={2057 * k} height={906 * k} />
      <g transform={`translate(${x} ${y}) rotate(${ang - NEEDLE_ANGLE}) scale(${nk}) translate(${-NEEDLE_BASE[0]} ${-NEEDLE_BASE[1]})`}>
        <SImg href={staticFile("tg2/vp/wh_meter/1.png")} x={0} y={0} width={708} height={494} />
      </g>
      <g transform={`translate(${x} ${y + w * 0.06 + sh / 2}) scale(${pop})`}>
        <SImg href={staticFile(`tg2/vp/wh_meter/${pl}.png`)} x={-sw / 2} y={-sh / 2} width={sw} height={sh} />
      </g>
    </g>
  );
};

/**
 * "Days Since Last Disaster" flip board (wh_meter 15, board part) with three leaves. Each leaf shows `from[i]` and
 * flips (squash over 4 f) to `to[i]` at `at + i * 3`. Bottom-centre at x,y, board width w.
 */
export const DaysBoard: React.FC<{ x: number; y: number; w: number; from: string[]; to: string[]; at: number; flash?: number }> = ({ x, y, w, from, to, at, flash = 1e9 }) => {
  const f = useCurrentFrame();
  const k = w / 1532, h = 880 * k;
  const left = x - w / 2, top = y - h;
  const leaves = [355, 712, 1052];
  return (
    <g>
      <Crop c="daysBoard" x={x} y={y} h={h} />
      {leaves.map((lx, i) => {
        const lf = f - at - i * 3;
        const sq = lf >= 0 && lf < 4 ? Math.abs(Math.cos((lf / 4) * Math.PI)) : 1;
        const txt = lf >= 2 ? to[i] : from[i];
        const red = f >= flash && to[i] === "0";
        return (
          <g key={i} transform={`translate(${left + lx * k} ${top + 590 * k}) scale(1 ${Math.max(0.05, sq)})`}>
            <text x={0} y={95 * k} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={300 * k} fill={red ? "#c8281f" : INK}>{txt}</text>
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ sets & inserts
/** Storage room: concrete floor, block wall, metal shelving with boxes, one hanging lamp pool. Floor line y 760. */
export const StorageRoom: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill="#4b4f55" />
    {Array.from({ length: 9 }, (_, r) => Array.from({ length: 12 }, (_, c) => (
      <rect key={`${r}-${c}`} x={c * 170 - (r % 2) * 85} y={r * 86} width={170} height={86} fill="none" stroke="#3a3d42" strokeWidth={5} />
    )))}
    <rect y={760} width={1920} height={320} fill="#6a6b68" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={0} y1={800 + i * 80} x2={1920} y2={800 + i * 80} stroke="#5d5e5b" strokeWidth={4} />)}
    {[120, 1420].map((sx, j) => (
      <g key={j} stroke={INK} strokeWidth={7}>
        <rect x={sx} y={170} width={20} height={600} fill="#8a9097" /><rect x={sx + 360} y={170} width={20} height={600} fill="#8a9097" />
        {[300, 480, 660].map((sy) => <rect key={sy} x={sx} y={sy} width={380} height={18} fill="#9aa1a8" />)}
        {[300, 480, 660].map((sy, i) => <rect key={`b${sy}`} x={sx + 30 + (i % 2) * 120} y={sy - 90} width={150} height={90} fill="#b48a5a" />)}
        {[300, 660].map((sy, i) => <rect key={`c${sy}`} x={sx + 210 - i * 40} y={sy - 70} width={120} height={70} fill="#9c7448" />)}
      </g>
    ))}
    <line x1={960} y1={0} x2={960} y2={150} stroke={INK} strokeWidth={6} />
    <path d="M 900 150 L 1020 150 L 990 190 L 930 190 Z" fill="#2f3338" stroke={INK} strokeWidth={6} />
    <path d="M 930 190 L 990 190 L 1400 1080 L 520 1080 Z" fill="#ffe8a8" opacity={0.12} />
    <ellipse cx={960} cy={940} rx={420} ry={90} fill="#ffe8a8" opacity={0.18} />
  </g>
);

/** Museum hall: marble wall, pilasters, a plaque, dark red carpet. Floor line y 800. */
export const MuseumHall: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill="#e9e1d0" />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 400 - 120} y={0} width={110} height={800} fill="#ddd3bf" stroke={INK} strokeWidth={6} />)}
    <rect y={60} width={1920} height={30} fill="#d2c6ae" stroke={INK} strokeWidth={6} />
    <rect y={730} width={1920} height={70} fill="#cbbfa6" stroke={INK} strokeWidth={6} />
    <rect y={800} width={1920} height={280} fill="#7a2b2b" stroke={INK} strokeWidth={6} />
    <path d="M 0 860 L 1920 860" stroke="#6a2222" strokeWidth={6} />
    <rect x={1340} y={250} width={460} height={140} rx={8} fill="#2e2a24" stroke={INK} strokeWidth={6} />
    <text x={1570} y={315} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={40} fill="#e8d6a0" letterSpacing={4}>SMITHSONIAN</text>
    <text x={1570} y={362} textAnchor="middle" fontFamily={SERIF} fontSize={26} fill="#e8d6a0" letterSpacing={3}>NATIONAL COLLECTION</text>
  </g>
);

/** Camp David: wooded hills, a log lodge, a helipad with a helicopter (no people). Ground line y ~820. */
export const CampDavid: React.FC = () => (
  <g stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <rect width={1920} height={1080} fill="#9fd0ee" stroke="none" />
    <path d="M -20 620 Q 400 420 820 560 Q 1200 400 1940 580 L 1940 1100 L -20 1100 Z" fill="#7fa86a" />
    {Array.from({ length: 14 }, (_, i) => {
      const x = 40 + i * 140 + (i % 3) * 20, y = 640 + (i % 2) * 40, h = 240 + (i % 4) * 40;
      return <g key={i}><rect x={x - 10} y={y - 20} width={20} height={40} fill="#6b4a2e" /><path d={`M ${x} ${y - h} L ${x + 70} ${y - 10} L ${x - 70} ${y - 10} Z`} fill={i % 2 ? "#3f6b45" : "#4d7a4f"} /></g>;
    })}
    <path d="M -20 820 L 1940 820 L 1940 1100 L -20 1100 Z" fill="#8bb36a" />
    <rect x={260} y={600} width={620} height={220} fill="#8a5a36" />
    {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={260} y1={630 + i * 40} x2={880} y2={630 + i * 40} strokeWidth={4} />)}
    <path d="M 220 610 L 570 470 L 920 610 Z" fill="#5a3b28" />
    <rect x={530} y={700} width={80} height={120} fill="#4a2f1e" />
    {[330, 700].map((x) => <rect key={x} x={x} y={660} width={110} height={70} fill="#ffe8a8" />)}
    <rect x={680} y={480} width={50} height={90} fill="#7a7a7a" />
    <ellipse cx={1430} cy={900} rx={330} ry={70} fill="#c9c6bd" />
    <text x={1430} y={918} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={70} fill="#f4f1ea" stroke="none">H</text>
  </g>
);

/** Dark evidence table under a desk lamp (insert background). Table top y 640..1080. */
export const EvidenceTable: React.FC<{ label?: string }> = ({ label }) => (
  <g>
    <rect width={1920} height={1080} fill="#25262b" />
    <rect y={0} width={1920} height={640} fill="#30333a" />
    {label && <g><rect x={1340} y={130} width={420} height={150} rx={10} fill="#1f3b6b" stroke={INK} strokeWidth={6} />
      <text x={1550} y={232} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={88} fill="#f2c94c" letterSpacing={10}>{label}</text></g>}
    <path d="M 0 640 L 1920 640 L 1920 1080 L 0 1080 Z" fill="#6b4a33" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={0} y1={700 + i * 100} x2={1920} y2={690 + i * 104} stroke="#5d3f2b" strokeWidth={4} />)}
    <ellipse cx={960} cy={800} rx={620} ry={150} fill="#ffe9b0" opacity={0.18} />
    <rect x={720} y={700} width={480} height={300} fill="#f4f1ea" stroke={INK} strokeWidth={6} transform="rotate(-4 960 850)" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={760} y1={760 + i * 50} x2={1120} y2={740 + i * 50} stroke="#b9b2a4" strokeWidth={6} />)}
  </g>
);

/** A partial fingerprint (whorl arcs, half of them missing) with a red X slamming on at `xAt`. Centre x,y. */
export const Fingerprint: React.FC<{ x: number; y: number; s?: number; xAt: number }> = ({ x, y, s = 1, xAt }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx={230} ry={300} fill="#f4f1ea" stroke={INK} strokeWidth={8} />
      <g fill="none" stroke="#3a3a46" strokeWidth={10} strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => {
          const rx = 30 + i * 24, ry = 40 + i * 32;
          return <path key={i} strokeDasharray={i % 2 ? "60 70" : "120 50"} d={`M ${-rx} 20 A ${rx} ${ry} 0 0 1 ${rx} 20`} />;
        })}
      </g>
      <ellipse cx={90} cy={170} rx={190} ry={150} fill="#f4f1ea" opacity={0.8} />
      {f >= xAt && <g stroke="#d62828" strokeWidth={36} strokeLinecap="round" transform={`scale(${interpolate(f - xAt, [0, 5], [1.6, 1], CL)})`}><line x1={-170} y1={-200} x2={170} y2={200} /><line x1={170} y1={-200} x2={-170} y2={200} /></g>}
    </g>
  );
};

/** A broken DNA double helix (rungs missing) with a red X at `xAt`. Centre x,y. */
export const Helix: React.FC<{ x: number; y: number; s?: number; xAt: number }> = ({ x, y, s = 1, xAt }) => {
  const f = useCurrentFrame();
  const N = 40;
  const pt = (i: number, ph: number) => [Math.sin(i / 4 + ph + f / 12) * 110, -320 + i * 16] as [number, number];
  const a = Array.from({ length: N }, (_, i) => pt(i, 0)), b = Array.from({ length: N }, (_, i) => pt(i, Math.PI));
  const path = (p: [number, number][], from: number, to: number) => p.slice(from, to).map(([px, py], i) => `${i ? "L" : "M"} ${px} ${py}`).join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: N }, (_, i) => i % 3 === 0 && (i < 14 || i > 24) ? <line key={i} x1={a[i][0]} y1={a[i][1]} x2={b[i][0]} y2={b[i][1]} stroke="#9aa6b8" strokeWidth={8} /> : null)}
      <g fill="none" strokeWidth={14} strokeLinecap="round">
        <path d={path(a, 0, 15)} stroke="#4b7bd1" /><path d={path(a, 24, N)} stroke="#4b7bd1" />
        <path d={path(b, 0, 13)} stroke="#d1574b" /><path d={path(b, 26, N)} stroke="#d1574b" />
      </g>
      {f >= xAt && <g stroke="#d62828" strokeWidth={36} strokeLinecap="round" transform={`scale(${interpolate(f - xAt, [0, 5], [1.6, 1], CL)})`}><line x1={-170} y1={-200} x2={170} y2={200} /><line x1={170} y1={-200} x2={-170} y2={200} /></g>}
    </g>
  );
};

/** Manila case folder on the desk, closing (front cover swings shut) at `closeAt`. Centre x,y. */
export const Folder: React.FC<{ x: number; y: number; s?: number; closeAt: number }> = ({ x, y, s = 1, closeAt }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - closeAt, [0, 6], [0, 1], { ...CL, easing: Easing.in(Easing.quad) });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
      <path d="M -330 -220 L -120 -220 L -90 -250 L 60 -250 L 90 -220 L 330 -220 L 330 220 L -330 220 Z" fill="#c99a52" />
      <rect x={-300} y={-190} width={600} height={380} fill="#f4f1ea" strokeWidth={5} />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-260} y1={-130 + i * 60} x2={200 - (i % 2) * 120} y2={-130 + i * 60} stroke="#b9b2a4" strokeWidth={8} />)}
      <g transform={`translate(-330 0) scale(${0.08 + 0.92 * p} 1)`}>
        <path d="M 0 -220 L 660 -220 L 660 220 L 0 220 Z" fill="#d8ab62" />
        <text x={330} y={20} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={64} fill="#5a3a1e" stroke="none">CASE FILE</text>
      </g>
    </g>
  );
};

/** Police line-up wall with height lines and an empty spot. */
export const Lineup: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill="#8b9198" />
    {Array.from({ length: 9 }, (_, i) => (
      <g key={i}>
        <line x1={0} y1={160 + i * 80} x2={1920} y2={160 + i * 80} stroke="#2b2f36" strokeWidth={i % 2 ? 3 : 7} />
        {i % 2 === 0 && <text x={60} y={150 + i * 80} fontFamily={MONTSERRAT} fontWeight={800} fontSize={40} fill="#2b2f36">{`${7 - i / 2}'`}</text>}
      </g>
    ))}
    <rect y={880} width={1920} height={200} fill="#575c63" stroke={INK} strokeWidth={6} />
    {[1, 2, 3].map((i) => <text key={i} x={i * 480} y={990} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={90} fill="#2b2f36">{i}</text>)}
  </g>
);

/** A TV showing a football game (field, yard lines, players' dots, a flying ball), in a dim living room. */
export const TVFootball: React.FC<{ at?: number }> = ({ at = 0 }) => {
  const f = useCurrentFrame();
  const lf = Math.max(0, f - at);
  const bx = 760 + ((lf * 9) % 420), by = 520 - Math.sin(((lf * 9) % 420) / 420 * Math.PI) * 150;
  const flick = 0.08 + (Math.floor(f / 3) % 3) * 0.03;
  return (
    <g>
      <rect width={1920} height={1080} fill="#2a2230" />
      <rect x={0} y={820} width={1920} height={260} fill="#3a2c25" />
      <ellipse cx={960} cy={520} rx={900} ry={520} fill="#7fd0ff" opacity={flick} />
      <rect x={520} y={830} width={880} height={60} fill="#5a3a26" stroke={INK} strokeWidth={7} />
      <rect x={560} y={170} width={800} height={620} rx={40} fill="#3a3a3a" stroke={INK} strokeWidth={10} />
      <rect x={620} y={225} width={680} height={510} rx={14} fill="#3f9a4a" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={655 + i * 76} y1={230} x2={655 + i * 76} y2={730} stroke="#e9f5e2" strokeWidth={5} />)}
      {[[700, 600, "#d62828"], [800, 640, "#d62828"], [900, 590, "#1f4fa8"], [1050, 650, "#1f4fa8"], [1150, 600, "#d62828"]].map(([x, y, c], i) => <circle key={i} cx={(x as number) + Math.sin((f + i * 9) / 6) * 14} cy={y as number} r={20} fill={c as string} stroke={INK} strokeWidth={4} />)}
      <g transform={`translate(${bx} ${by}) rotate(${lf * 20})`}><ellipse rx={34} ry={20} fill="#8a4a24" stroke={INK} strokeWidth={5} /><line x1={-12} y1={0} x2={12} y2={0} stroke="#fff" strokeWidth={4} /></g>
      <rect x={640} y={680} width={300} height={40} fill="#1d1712" opacity={0.75} />
      <text x={790} y={711} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={30} fill="#fff">SAT · 3:00 PM</text>
    </g>
  );
};

/** Prison cell bars sliding shut from the right at `at` (a mechanical door), drawn in front of the occupant. */
export const CellBars: React.FC<{ at: number; x0?: number; x1?: number }> = ({ at, x0 = 300, x1 = 1620 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 8], [0, 1], { ...CL, easing: Easing.in(Easing.quad) });
  const off = (1 - p) * (x1 - x0 + 200);
  return (
    <g transform={`translate(${off} 0)`} stroke={INK} strokeWidth={6}>
      <rect x={x0} y={120} width={x1 - x0} height={30} fill="#6e747c" />
      <rect x={x0} y={900} width={x1 - x0} height={30} fill="#6e747c" />
      {Array.from({ length: Math.round((x1 - x0) / 110) + 1 }, (_, i) => <rect key={i} x={x0 + i * 110 - 12} y={120} width={24} height={810} fill="#8a9097" />)}
    </g>
  );
};

/** Press podium with microphones and a seal, no speaker. Bottom-centre x,y. */
export const Podium: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <path d="M -150 0 L -120 -420 L 120 -420 L 150 0 Z" fill="#6b4529" />
    <path d="M -170 -420 L 170 -420 L 150 -470 L -150 -470 Z" fill="#7d5333" />
    <circle cx={0} cy={-260} r={70} fill="#1f3b6b" /><circle cx={0} cy={-260} r={50} fill="#d9b44a" strokeWidth={4} />
    {[-50, 0, 50].map((dx, i) => <g key={i}><line x1={dx * 0.5} y1={-470} x2={dx} y2={-560} strokeWidth={6} /><ellipse cx={dx} cy={-575} rx={14} ry={20} fill="#2a2a2a" /></g>)}
  </g>
);

/** A cost graph: a line rising from "$200M" and shooting off the top at `upAt`; dark board. */
export const CostChart: React.FC<{ at: number; upAt: number }> = ({ at, upAt }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 40], [0, 1], { ...CL, easing: Easing.inOut(Easing.quad) });
  const u = interpolate(f - upAt, [0, 10], [0, 1], { ...CL, easing: Easing.in(Easing.quad) });
  const pts: [number, number][] = [[340, 820], [600, 760], [860, 640], [1120, 520], [1380, 360]];
  const n = 1 + p * (pts.length - 1);
  const shown = pts.slice(0, Math.floor(n)).concat(n % 1 > 0 && Math.floor(n) < pts.length ? [[pts[Math.floor(n) - 1][0] + (pts[Math.floor(n)][0] - pts[Math.floor(n) - 1][0]) * (n % 1), pts[Math.floor(n) - 1][1] + (pts[Math.floor(n)][1] - pts[Math.floor(n) - 1][1]) * (n % 1)]] : []);
  if (u > 0) shown.push([1380 + 300 * u, 360 - 520 * u]);
  const [tx, ty] = shown[shown.length - 1];
  const a = Math.atan2(ty - shown[Math.max(0, shown.length - 2)][1], tx - shown[Math.max(0, shown.length - 2)][0]) * 180 / Math.PI;
  return (
    <g>
      <rect width={1920} height={1080} fill="#1e3a2c" />
      <rect x={60} y={60} width={1800} height={960} fill="none" stroke="#6b4a33" strokeWidth={30} />
      <line x1={300} y1={880} x2={1700} y2={880} stroke="#e8e2d2" strokeWidth={8} />
      <line x1={300} y1={880} x2={300} y2={150} stroke="#e8e2d2" strokeWidth={8} />
      <text x={340} y={950} fontFamily={MONTSERRAT} fontWeight={800} fontSize={52} fill="#e8e2d2">COST ESTIMATE</text>
      <path d={shown.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ")} stroke="#f2c94c" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path transform={`translate(${tx} ${ty}) rotate(${a})`} d="M 0 0 L -50 -30 L -50 30 Z" fill="#f2c94c" stroke={INK} strokeWidth={5} />
      <g transform="translate(340 820)"><circle r={16} fill="#f2c94c" stroke={INK} strokeWidth={5} />
        <text x={30} y={-30} fontFamily={MONTSERRAT} fontWeight={800} fontSize={68} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke">$200 MILLION</text></g>
    </g>
  );
};

/** A stack of legal papers dropping in one by one on a desk ("LAWSUIT"). */
export const Lawsuits: React.FC<{ at: number; n?: number }> = ({ at, n = 4 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect width={1920} height={1080} fill="#3a2a1f" />
      <rect y={560} width={1920} height={520} fill="#6b4a33" stroke={INK} strokeWidth={6} />
      {Array.from({ length: n }, (_, i) => {
        const lf = f - at - i * 6;
        if (lf < 0) return null;
        const p = interpolate(lf, [0, 6], [0, 1], { ...CL, easing: Easing.in(Easing.quad) });
        const x = 960 + (i % 2 ? 50 : -40) + i * 12, y = 760 - i * 22, r = (i % 2 ? 6 : -5) + i;
        return (
          <g key={i} transform={`translate(${x} ${y - (1 - p) * 900}) rotate(${r})`} stroke={INK} strokeWidth={6}>
            <rect x={-330} y={-200} width={660} height={420} fill="#f4f1ea" />
            <text x={0} y={-110} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={66} fill={INK} stroke="none">LAWSUIT</text>
            {[0, 1, 2, 3].map((j) => <line key={j} x1={-270} y1={-40 + j * 52} x2={270 - (j % 2) * 120} y2={-40 + j * 52} stroke="#b9b2a4" strokeWidth={8} />)}
          </g>
        );
      })}
    </g>
  );
};

/** Drafting table (dark wood) for the floor plan insert, with dimension arrows popping at `dimAt`. */
export const PlanTable: React.FC<{ dimAt: number }> = ({ dimAt }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - dimAt, [0, 8], [0, 1], CL);
  return (
    <g>
      <rect width={1920} height={1080} fill="#5a3d2a" />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={80 + i * 140} x2={1920} y2={60 + i * 142} stroke="#4c3223" strokeWidth={5} />)}
      <V c="wh_props_2023" p={11} x={960} y={880} h={600} />
      {p > 0 && <g stroke="#d62828" strokeWidth={8} fill="#d62828" opacity={p}>
        <line x1={460} y1={210} x2={1520} y2={210} /><path d="M 460 210 l 30 -18 l 0 36 Z" /><path d="M 1520 210 l -30 -18 l 0 36 Z" />
      </g>}
    </g>
  );
};

/** A place card in the pack's "999 SEATS" style with any text (the 650 card). Bottom-centre x,y, width w. */
export const PlaceCard: React.FC<{ x: number; y: number; w: number; text: string; rot?: number }> = ({ x, y, w, text, rot = 0 }) => {
  const h = w * 0.36;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} stroke={INK} strokeWidth={w * 0.012} strokeLinejoin="round">
      <path d={`M ${-w / 2} 0 L ${-w * 0.44} ${-h} L ${w * 0.4} ${-h} L ${w * 0.5} 0 Z`} fill="#f3ead2" />
      <path d={`M ${w * 0.4} ${-h} L ${w * 0.5} 0 L ${w * 0.47} 0 Z`} fill="#d9ccaa" />
      <rect x={-w * 0.4} y={-h * 0.86} width={w * 0.76} height={h * 0.7} fill="none" stroke="#b89a5a" strokeWidth={w * 0.008} />
      <text x={-w * 0.02} y={-h * 0.36} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={w * 0.1} fill={INK} stroke="none">{text}</text>
    </g>
  );
};

/** A tablecloth close-up (insert background for the place cards). */
export const Tablecloth: React.FC = () => (
  <g>
    <rect width={1920} height={1080} fill="#6b2a2a" />
    <path d="M 0 380 L 1920 380 L 1920 1080 L 0 1080 Z" fill="#f2eadb" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${i * 380 - 60} 380 Q ${i * 380 + 40} 700 ${i * 380 - 20} 1080`} stroke="#e1d6c2" strokeWidth={8} fill="none" />)}
    <ellipse cx={400} cy={820} rx={190} ry={60} fill="#fbfaf6" stroke={INK} strokeWidth={6} />
    <ellipse cx={1520} cy={820} rx={190} ry={60} fill="#fbfaf6" stroke={INK} strokeWidth={6} />
  </g>
);

/** Cartoon bandage (patched up) popping on at `at`, centre x,y. */
export const BandAid: React.FC<{ x: number; y: number; at: number; rot?: number; s?: number }> = ({ x, y, at, rot = -20, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 6], [1.8, 1], { ...CL, easing: Easing.out(Easing.cubic) }) * s;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} stroke={INK} strokeWidth={5}>
      <rect x={-90} y={-28} width={180} height={56} rx={28} fill="#e9b98a" />
      <rect x={-34} y={-28} width={68} height={56} fill="#f3d6b4" />
      {[-60, 60].map((dx) => [-8, 8].map((dy) => <circle key={`${dx}${dy}`} cx={dx + (dy > 0 ? 8 : -8)} cy={dy} r={3} fill={INK} stroke="none" />))}
    </g>
  );
};

/** Dark rectangles switching the windows' lights off one by one from `at` (every `every` f). */
export const LightsOff: React.FC<{ rects: [number, number, number, number][]; at: number; every?: number }> = ({ rects, at, every = 2 }) => {
  const f = useCurrentFrame();
  return <g>{rects.map(([x, y, w, h], i) => f >= at + i * every ? <rect key={i} x={x} y={y} width={w} height={h} fill="#141a2c" opacity={0.9} /> : null)}</g>;
};

/** Radar sweep on the nightRadar plate's scope (hub cx,cy radius r) with a blip at (bx,by) from `blipAt`. */
export const Radar: React.FC<{ cx: number; cy: number; r: number; blip?: [number, number]; blipAt?: number }> = ({ cx, cy, r, blip, blipAt = 1e9 }) => {
  const f = useCurrentFrame();
  const a = (f * 6) % 360;
  const rad = (a * Math.PI) / 180;
  return (
    <g>
      <path d={`M ${cx} ${cy} L ${cx + Math.cos(rad) * r} ${cy + Math.sin(rad) * r} A ${r} ${r} 0 0 0 ${cx + Math.cos(rad - 0.6) * r} ${cy + Math.sin(rad - 0.6) * r} Z`} fill="#7dff7a" opacity={0.25} />
      <line x1={cx} y1={cy} x2={cx + Math.cos(rad) * r} y2={cy + Math.sin(rad) * r} stroke="#9dff9a" strokeWidth={4} />
      {blip && f >= blipAt && <circle cx={blip[0]} cy={blip[1]} r={10 + (Math.floor(f / 4) % 2) * 3} fill="#c8ffc4" stroke="#2a6a2a" strokeWidth={3} />}
    </g>
  );
};

/** Twinkling stars (night shots stay alive). */
export const Twinkle: React.FC<{ pts: [number, number][] }> = ({ pts }) => {
  const f = useCurrentFrame();
  return <g>{pts.map(([x, y], i) => { const o = 0.4 + 0.6 * Math.abs(Math.sin((f + i * 13) / 9)); return <path key={i} transform={`translate(${x} ${y}) scale(${0.5 + o * 0.4})`} d="M 0 -14 L 3 -3 L 14 0 L 3 3 L 0 14 L -3 3 L -14 0 L -3 -3 Z" fill="#fff8d6" opacity={o} />; })}</g>;
};

/** Hand-made protest sign on a stick, the stick's bottom held at (x,y) (a silhouette's raised fist); bobs with `bob`. */
export const Placard: React.FC<{ x: number; y: number; text: string[]; w?: number; s?: number; seed?: number }> = ({ x, y, text, w = 300, s = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const r = Math.sin((f + seed * 7) / 9) * 4;
  const hh = text.length * 54 + 40;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={6}>
      <rect x={-8} y={-260} width={16} height={270} fill="#a07040" />
      <rect x={-w / 2} y={-260 - hh} width={w} height={hh} rx={6} fill="#f4f1ea" />
      {text.map((t, i) => <text key={i} x={0} y={-260 - hh + 64 + i * 54} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={48} fill="#b8362f" stroke="none">{t}</text>)}
    </g>
  );
};

/** Excited/protest hop: |sin| bounce of `amp` px. */
export const Hop: React.FC<{ amp: number; period?: number; at?: number; children: React.ReactNode }> = ({ amp, period = 9, at = 0, children }) => {
  const f = useCurrentFrame();
  const dy = f >= at ? -Math.abs(Math.sin(((f - at) / period) * Math.PI)) * amp : 0;
  return <g transform={`translate(0 ${dy})`}>{children}</g>;
};

/** Glass of water with a thermometer: red column rises to "lukewarm" at `warmAt`, sinks back at `coolAt`. */
export const WaterTherm: React.FC<{ x: number; y: number; s?: number; warmAt: number; coolAt: number }> = ({ x, y, s = 1, warmAt, coolAt }) => {
  const f = useCurrentFrame();
  const up = interpolate(f - warmAt, [0, 12], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  const dn = interpolate(f - coolAt, [0, 10], [0, 1], { ...CL, easing: Easing.in(Easing.quad) });
  const lvl = 0.18 + 0.32 * up - 0.3 * dn;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round">
      <path d="M -110 -260 L 110 -260 L 90 0 L -90 0 Z" fill="#dff1fb" opacity={0.9} />
      <path d="M -102 -170 L 102 -170 L 90 0 L -90 0 Z" fill="#8fcbef" strokeWidth={0} />
      <path d="M -110 -260 L 110 -260 L 90 0 L -90 0 Z" fill="none" />
      <g transform="translate(40 -40) rotate(12)">
        <rect x={-16} y={-330} width={32} height={320} rx={16} fill="#f4f1ea" />
        <circle cx={0} cy={0} r={30} fill="#d62828" />
        <rect x={-8} y={-300 * lvl - 10} width={16} height={300 * lvl + 10} fill="#d62828" strokeWidth={0} />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={16} y1={-60 - i * 55} x2={34} y2={-60 - i * 55} strokeWidth={4} />)}
      </g>
    </g>
  );
};

/** Name-card style full-frame dim with a heavy line (for in-house title moments). */
export const DimText: React.FC<{ text: string; at?: number; until?: number; size?: number }> = ({ text, at = 0, until, size = 120 }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  if (f < at || (until !== undefined && f >= until)) return null;
  return (
    <AbsoluteFill style={{ background: "rgba(0,0,0,0.6)", justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: size, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,0.6)", textTransform: "uppercase" }}>{text}</div>
    </AbsoluteFill>
  );
};

/** Resurfacing: a fresh dark tar coat sweeps across a floor band (y0..y1) with a roller at its edge. */
export const TarSweep: React.FC<{ at: number; frames: number; y0: number; y1: number; x0?: number; x1?: number }> = ({ at, frames, y0, y1, x0 = 0, x1 = 1920 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, frames], [0, 1], { ...CL, easing: Easing.inOut(Easing.quad) });
  const ex = x0 + p * (x1 - x0 + 100);
  return (
    <g>
      <rect x={x0} y={y0} width={Math.max(0, ex - x0)} height={y1 - y0} fill="#2e2c2c" opacity={0.75} />
      {p < 1 && <g transform={`translate(${ex} ${(y0 + y1) / 2})`} stroke={INK} strokeWidth={7}>
        <rect x={-30} y={-(y1 - y0) / 2} width={60} height={y1 - y0} rx={26} fill="#5c5c5c" />
        <line x1={0} y1={0} x2={120} y2={-160} strokeWidth={14} />
      </g>}
    </g>
  );
};

/** Lifting ropes from above the frame down to two hooks at (x0,y)/(x1,y) that travel with the load. */
export const Ropes: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => (
  <g stroke={INK} strokeWidth={8}>
    <line x1={(x0 + x1) / 2} y1={-400} x2={x0} y2={y} /><line x1={(x0 + x1) / 2} y1={-400} x2={x1} y2={y} />
    <circle cx={x0} cy={y} r={12} fill="#888" /><circle cx={x1} cy={y} r={12} fill="#888" />
  </g>
);

/** Darkened outline patches where the panels stood (clean spots on the old roof). */
export const Ghosts: React.FC<{ rects: [number, number, number, number][] }> = ({ rects }) => (
  <g>{rects.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx={6} fill="#a8a6a6" stroke="#6a6868" strokeWidth={5} strokeDasharray="20 12" opacity={0.8} />)}</g>
);

/** Floor-plate key used across the file for the near-roof framing (no painted panels in shot). */
export const ROOF_NEAR = { n: "roofSolar" as const, zoom: 2.2, ox: 960, oy: 1080 };
