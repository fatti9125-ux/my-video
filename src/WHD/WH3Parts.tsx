import React from "react";
import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { SImg } from "../Thanksgiving3/Kit";
import { INK } from "../VP/VKit";
import VPRIG from "../VP/vprig.json";
import VPMETA from "../Thanksgiving3/vp_sprites.json";
import { BgName, Flames, Plate } from "./WKit";

/**
 * Part 3 helpers ("Every White House Disaster Explained": the Christmas Eve Fire 1929, the Piano Leg 1948-52,
 * the Joyride 1974). Whole sheet drawings only (nothing detached), simple painted inserts and FX.
 * All frames are shot-relative.
 */

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SERIF = "DejaVu Serif, Georgia, serif";
const MONO = "DejaVu Sans Mono, monospace";
const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Map plate coords (1920x1080 space of the unzoomed plate) to frame px for a `Plate zoom ox oy` framing. */
export const zp = (zoom: number, ox: number, oy: number) => ({
  x: (px: number) => ox + (px - ox) * zoom,
  y: (py: number) => oy + (py - oy) * zoom,
  s: (v: number) => v * zoom,
  poly: (pts: [number, number][]) => pts.map(([a, b]) => `${(ox + (a - ox) * zoom).toFixed(1)},${(oy + (b - oy) * zoom).toFixed(1)}`).join(" "),
});

// ------------------------------------------------------------------------------------------------ sprites

/**
 * A pack drawing shown through its main box (stray fragments of neighbouring sheet parts cut away: the smug
 * piano, the Christmas tree, the Huey, the suitcase). `box` = [x0,y0,x1,y1] in sprite px; its bottom-centre
 * sits on x,y and its height is h on screen. `cuts` = extra rectangles removed inside the box.
 * Breathing idle off by default (props); `idle` adds the tiny bob.
 */
export const Cut: React.FC<{ k: string; p: number | string; W: number; H: number; box: [number, number, number, number]; cuts?: [number, number, number, number][];
  x: number; y: number; h: number; flip?: boolean; rot?: number; at?: number; until?: number; idle?: boolean; opacity?: number }> =
  ({ k, p, W, H, box, cuts = [], x, y, h, flip, rot = 0, at = 0, until, idle, opacity = 1 }) => {
    const f = useCurrentFrame();
    if (f < at || (until !== undefined && f >= until)) return null;
    const [x0, y0, x1, y1] = box;
    const s = h / (y1 - y0);
    const sy = idle ? 1 + Math.sin((f + x) / 11) * 0.012 : 1;
    const id = `wh3cut-${k}-${p}-${Math.round(x)}-${Math.round(y)}-${Math.round(h)}`;
    // cuts are intersected with the box (evenodd: a cut reaching outside the box would otherwise ADD that area back)
    const d = `M ${x0} ${y0} H ${x1} V ${y1} H ${x0} Z ` + cuts.map(([a, b, c, e]) => [Math.max(a, x0), Math.max(b, y0), Math.min(c, x1), Math.min(e, y1)])
      .filter(([a, b, c, e]) => c > a && e > b).map(([a, b, c, e]) => `M ${a} ${b} H ${c} V ${e} H ${a} Z`).join(" ");
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s * sy}) translate(${-(x0 + x1) / 2} ${-y1})`} opacity={opacity}>
        <defs><clipPath id={id}><path clipRule="evenodd" d={d} /></clipPath></defs>
        <g clipPath={`url(#${id})`}><SImg href={staticFile(`tg2/vp/${k}/${p}.png`)} x={0} y={0} width={W} height={H} /></g>
      </g>
    );
  };

/** The smug piano (wh_props_1929/9) without the stray sheet fragments; feet (leg tips) at x,y. */
export const Piano: React.FC<{ x: number; y: number; h: number; flip?: boolean; rot?: number }> = (p) => (
  <Cut k="wh_props_1929" p={9} W={1230} H={1137} box={[0, 32, 1200, 1104]} cuts={[[360, 0, 630, 44], [1090, 0, 1230, 60], [400, 1070, 690, 1137]]} {...p} />
);
/** The Christmas tree in its pot (wh_props_1929/3) without fragments. */
export const Tree: React.FC<{ x: number; y: number; h: number; flip?: boolean }> = (p) => (
  <Cut k="wh_props_1929" p={3} W={1020} H={1551} box={[0, 0, 980, 1518]} cuts={[[740, 1505, 1020, 1551]]} {...p} />
);
export const Suitcase: React.FC<{ x: number; y: number; h: number; flip?: boolean }> = (p) => (
  <Cut k="wh_props_1929" p={13} W={794} H={522} box={[26, 34, 794, 522]} {...p} />
);
export const Tub: React.FC<{ x: number; y: number; h: number; flip?: boolean; rot?: number }> = (p) => (
  <Cut k="wh_props_1929" p={11} W={1233} H={821} box={[0, 34, 1233, 821]} cuts={[[960, 0, 1233, 160]]} {...p} />
);
/** Lou Hoover's EXIT doorway (her sheet part 8) without the pointing hand / marks beside it; threshold at x,y. */
export const ExitDoor: React.FC<{ x: number; y: number; h: number }> = (p) => (
  <Cut k="wh_lou_hoover" p={8} W={441} H={501} box={[100, 0, 441, 501]} {...p} />
);

// ------------------------------------------------------------------------------------------------ walking

const RG = VPRIG as unknown as Record<string, { limbs: { kind: string; side: string; pivot: [number, number]; len: number; foot?: [number, number] }[]; amp?: number }>;
const MT = VPMETA as unknown as Record<string, number[]>;
/** Travel per frame (frame px) of `Kit.Rig` walking with walk=±1 at on-screen height h (same maths as Rig). */
export const rspd = (c: string, pose: string, h: number) => {
  const r = RG[`${c}/${pose}`];
  const m = MT[`vp/${c.slice(3)}/${pose}`];
  const k = h / (m[3] - m[1]);
  const AMP = r.amp ?? 17;
  const legs = r.limbs.filter((l) => l.kind === "leg");
  const footAt = (l: (typeof legs)[number], deg: number) => {
    const a = (deg * Math.PI) / 180, dx = l.foot![0] - l.pivot[0], dy = l.foot![1] - l.pivot[1];
    return l.pivot[0] + dx * Math.cos(a) - dy * Math.sin(a);
  };
  const footed = legs.length > 0 && legs.every((l) => l.foot);
  const L = Math.max(...legs.map((l) => l.len));
  const stride = footed ? Math.max(...legs.map((l) => Math.abs(footAt(l, AMP) - footAt(l, -AMP)))) : 2 * L * Math.sin((AMP * Math.PI) / 180);
  return (stride * k) / 16;
};

/** Moves its children exactly with a walking `Rig` (same c/pose/h/at/walk/walkUntil): a carried prop, a pushed dolly. */
export const Carry: React.FC<{ c: string; pose: string; h: number; at?: number; walk: number; walkUntil?: number; bob?: number; children: React.ReactNode }> = ({ c, pose, h, at = 0, walk, walkUntil, bob = 0, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const lf = f - at;
  const walking = walkUntil === undefined || f < walkUntil;
  const tW = walking ? lf : walkUntil! - at;
  const dx = Math.sign(walk) * rspd(c, pose, h) * tW;
  const dy = walking && bob ? -Math.abs(Math.sin((lf / 16) * Math.PI)) * bob : 0;
  return <g transform={`translate(${dx} ${dy})`}>{children}</g>;
};

// ------------------------------------------------------------------------------------------------ motion wrappers

/** Linear/eased travel between `at` and `at + frames` (vehicles, things carried by others). */
export const Travel: React.FC<{ at: number; frames: number; dx?: number; dy?: number; ease?: "in" | "out" | "inout" | "lin"; bump?: number; children: React.ReactNode }> = ({ at, frames, dx = 0, dy = 0, ease = "lin", bump = 0, children }) => {
  const f = useCurrentFrame();
  const e = ease === "in" ? Easing.in(Easing.quad) : ease === "out" ? Easing.out(Easing.cubic) : ease === "inout" ? Easing.inOut(Easing.quad) : Easing.linear;
  const p = interpolate(f - at, [0, frames], [0, 1], { ...CL, easing: e });
  const b = bump ? (Math.floor(f / 2) % 2 ? -bump : 0) : 0;
  return <g transform={`translate(${dx * p} ${dy * p + b})`}>{children}</g>;
};

/** Camera-free shake of a group between at and until (rumble, impact). */
export const Shake: React.FC<{ at: number; until?: number; amp: number; children: React.ReactNode }> = ({ at, until = 1e9, amp, children }) => {
  const f = useCurrentFrame();
  const on = f >= at && f < until;
  const d = on ? amp * Math.max(0.25, 1 - (f - at) / 14) : 0;
  return <g transform={on ? `translate(${Math.sin(f * 2.7) * d} ${Math.cos(f * 3.3) * d * 0.6})` : undefined}>{children}</g>;
};

/** Pendulum about a pivot: amplitude ramps from 0 at `at` to `amp` over `ramp` frames (the swaying chandelier). */
export const Swing: React.FC<{ px: number; py: number; at: number; amp: number; ramp?: number; period?: number; base?: number; children: React.ReactNode }> = ({ px, py, at, amp, ramp = 20, period = 34, base = 0, children }) => {
  const f = useCurrentFrame();
  const a = f < at ? base : interpolate(f - at, [0, ramp], [Math.max(base, 0.01), amp], CL);
  const ang = a * Math.sin(((f - at) / period) * Math.PI * 2);
  return <g transform={`rotate(${ang} ${px} ${py})`}>{children}</g>;
};

/** Sinks its children by `depth` px from `at` over `frames`, clipped above the line y = `clipY` (into the floor). */
export const Sink: React.FC<{ at: number; frames: number; depth: number; clipY: number; tilt?: number; px?: number; children: React.ReactNode }> = ({ at, frames, depth, clipY, tilt = 0, px = 960, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, frames], [0, 1], { ...CL, easing: Easing.inOut(Easing.quad) });
  const jit = f >= at && f < at + frames ? Math.sin(f * 2.1) * 2 : 0;
  return (
    <g>
      <defs><clipPath id={`wh3sink-${at}-${clipY}`}><rect x={-200} y={-400} width={2400} height={clipY + 400} /></clipPath></defs>
      <g clipPath={`url(#wh3sink-${at}-${clipY})`}><g transform={`translate(${jit} ${depth * p}) rotate(${tilt * p} ${px} ${clipY})`}>{children}</g></g>
    </g>
  );
};

/** Hard on/off window for a group. */
export const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = 1e9, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

/** Pop a group in (0 -> 1 over 8 f with a small overshoot) about x,y. */
export const PopG: React.FC<{ at: number; x: number; y: number; children: React.ReactNode }> = ({ at, x, y, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 8], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.6)) });
  return <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>{children}</g>;
};

/** Excited hop of a whole drawing. */
export const Hop: React.FC<{ amp: number; period?: number; at?: number; children: React.ReactNode }> = ({ amp, period = 9, at = 0, children }) => {
  const f = useCurrentFrame();
  const dy = f >= at ? -Math.abs(Math.sin(((f - at) / period) * Math.PI)) * amp : 0;
  return <g transform={`translate(0 ${dy})`}>{children}</g>;
};

// ------------------------------------------------------------------------------------------------ plate tools

/**
 * Plate repair: the same plate cloned from `dx,dy` plate px away, shown inside `clip` (plate px). Used to show
 * Margaret's sitting-room floor and the dining-room ceiling INTACT before the piano leg breaks through
 * (the plate is painted after the break).
 */
export const PlatePatch: React.FC<{ n: BgName; zoom?: number; ox?: number; oy?: number; dx: number; dy?: number; clip: [number, number][]; id: string; grade?: "night" | "dusk" | "warm" | "smoke" | "sepia" }> = ({ n, zoom = 1, ox = 960, oy = 540, dx, dy = 0, clip, id, grade }) => {
  const Z = zp(zoom, ox, oy);
  return (
    <g>
      <defs><clipPath id={`wh3patch-${id}`}><polygon points={Z.poly(clip)} /></clipPath></defs>
      <g clipPath={`url(#wh3patch-${id})`}><g transform={`translate(${-dx * zoom} ${-dy * zoom})`}><Plate n={n} zoom={zoom} ox={ox} oy={oy} grade={grade} /></g></g>
    </g>
  );
};

/** Night in the East Room's windows (the painted panes are daytime): dark sky, a few snowflakes. Plate px panes. */
export const NightPanes: React.FC<{ zoom?: number; ox?: number; oy?: number }> = ({ zoom = 1, ox = 960, oy = 540 }) => {
  const f = useCurrentFrame();
  const Z = zp(zoom, ox, oy);
  const panes: [number, number, number, number][] = [[506, 346, 646, 698], [890, 432, 1048, 698], [1300, 346, 1442, 698]];
  return (
    <g>
      {panes.map(([a, b, c, d], i) => (
        <g key={i}>
          <rect x={Z.x(a)} y={Z.y(b)} width={Z.s(c - a)} height={Z.s(d - b)} fill="#142046" opacity={0.86} />
          {Array.from({ length: 7 }, (_, j) => {
            const yy = b + ((rnd(j, i) * (d - b) + f * 1.6) % (d - b));
            const xx = a + 8 + rnd(j, i + 5) * (c - a - 16);
            return <circle key={j} cx={Z.x(xx)} cy={Z.y(yy)} r={Z.s(3)} fill="#f2f6ff" opacity={0.85} />;
          })}
        </g>
      ))}
    </g>
  );
};

/** Gentle snowfall over the whole frame (Christmas Eve, 1929). */
export const Snow: React.FC<{ n?: number; at?: number }> = ({ n = 70, at = 0 }) => {
  const f = useCurrentFrame() - at;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const sp = 1.2 + rnd(i, 1) * 1.8;
        const y = ((rnd(i, 2) * 1200 + f * sp) % 1200) - 60;
        const x = rnd(i, 3) * 1960 - 20 + Math.sin((f + i * 13) / 22) * 14;
        const r = 2.5 + rnd(i, 4) * 4;
        return <circle key={i} cx={x} cy={y} r={r} fill="#f4f7ff" opacity={0.55 + rnd(i, 5) * 0.4} />;
      })}
    </g>
  );
};

/** Warm fire glow pulsing on 2s at x,y. */
export const Glow: React.FC<{ x: number; y: number; r: number; at?: number; color?: string }> = ({ x, y, r, at = 0, color = "#ff8a2a" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 8], [0.2, 1], CL) * (0.85 + ((Math.floor(f / 2) * 37) % 11) / 70);
  return (
    <g>
      <defs><radialGradient id={`wh3glow-${Math.round(x)}-${Math.round(y)}`}><stop offset="0%" stopColor={color} stopOpacity={0.55} /><stop offset="100%" stopColor={color} stopOpacity={0} /></radialGradient></defs>
      <circle cx={x} cy={y} r={r * k} fill={`url(#wh3glow-${Math.round(x)}-${Math.round(y)})`} />
    </g>
  );
};

/** Wavy heat shimmer lines rising from x,y. */
export const Heat: React.FC<{ x: number; y: number; s?: number; at?: number }> = ({ x, y, s = 1, at = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <g fill="none" stroke="#ffb15a" strokeWidth={7 * s} strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const ph = ((f - at) / 24 + i / 3) % 1;
        const xx = x + (i - 1) * 46 * s, yy = y - ph * 110 * s;
        return <path key={i} opacity={(1 - ph) * 0.9} d={`M ${xx} ${yy} q ${14 * s} ${-18 * s} 0 ${-36 * s} q ${-14 * s} ${-18 * s} 0 ${-36 * s}`} />;
      })}
    </g>
  );
};

/** Sparks crackling at x,y on 2s (defective wiring). */
export const Sparks: React.FC<{ x: number; y: number; s?: number; at?: number; seed?: number }> = ({ x, y, s = 1, at = 0, seed = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const st = Math.floor((f + seed) / 2);
  return (
    <g stroke={INK} strokeWidth={4 * s} strokeLinejoin="round">
      {Array.from({ length: 6 }, (_, i) => {
        if (rnd(st, i + seed) < 0.3) return null;
        const a = rnd(st, i + 9) * Math.PI * 2, L = (40 + rnd(st, i + 3) * 60) * s;
        const mx = x + Math.cos(a) * L * 0.5 + (rnd(st, i) - 0.5) * 20 * s, my = y + Math.sin(a) * L * 0.5 + (rnd(st, i + 1) - 0.5) * 20 * s;
        return <path key={i} d={`M ${x} ${y} L ${mx} ${my} L ${x + Math.cos(a) * L} ${y + Math.sin(a) * L}`} fill="none" stroke="#ffe45c" strokeWidth={7 * s} />;
      })}
      <circle cx={x} cy={y} r={(14 + (st % 2) * 8) * s} fill="#fff6b0" />
    </g>
  );
};

/** Crack lines growing out from (x,y) over 6 f (cracked plaster / facade). */
export const Crack: React.FC<{ x: number; y: number; at: number; s?: number; seed?: number; n?: number }> = ({ x, y, at, s = 1, seed = 0, n = 4 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, 6], [0, 1], CL);
  return (
    <g stroke={INK} strokeWidth={5 * s} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + rnd(i, seed) * 0.8;
        let px = x, py = y, d = `M ${x} ${y}`;
        for (let j = 0; j < 4; j++) {
          const aa = a + (rnd(i * 7 + j, seed + 1) - 0.5) * 1.2;
          px += Math.cos(aa) * 34 * s; py += Math.sin(aa) * 34 * s;
          d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
        }
        return <path key={i} d={d} strokeDasharray={200 * s} strokeDashoffset={200 * s * (1 - p)} />;
      })}
    </g>
  );
};

/** Plaster / rubble bits falling from (x,y): a burst at `at` (n chunks), or `loop` = a slow steady trickle. */
export const Debris: React.FC<{ x: number; y: number; at?: number; n?: number; s?: number; floor?: number; loop?: boolean; color?: string }> = ({ x, y, at = 0, n = 7, s = 1, floor = 1100, loop, color = "#e9e1cf" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <g stroke={INK} strokeWidth={3 * s}>
      {Array.from({ length: n }, (_, i) => {
        const per = 34 + Math.floor(rnd(i, 1) * 20);
        const lf = loop ? (f - at + Math.floor(rnd(i, 2) * per)) % per : f - at - i;
        if (lf < 0) return null;
        const vx = (rnd(i, 3) - 0.5) * 6 * s;
        const py = y + 0.9 * lf * lf * s * 0.5 + 2 * lf;
        if (py > floor) return null;
        const px = x + vx * lf + (rnd(i, 4) - 0.5) * 40 * s;
        const r = (6 + rnd(i, 5) * 10) * s;
        return <path key={i} transform={`translate(${px} ${py}) rotate(${lf * 17 + i * 40})`} d={`M ${-r} ${-r * 0.6} L ${r * 0.8} ${-r} L ${r} ${r * 0.5} L ${-r * 0.4} ${r} Z`} fill={color} />;
      })}
    </g>
  );
};

/** Grey dust burst (ink-outlined puffs) at (x,y) that hangs a moment and fades. */
export const DustBurst: React.FC<{ x: number; y: number; at: number; s?: number; n?: number; life?: number }> = ({ x, y, at, s = 1, n = 8, life = 30 }) => {
  const f = useCurrentFrame();
  const lf = f - at;
  if (lf < 0 || lf > life) return null;
  const p = interpolate(lf, [0, 8], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  const op = interpolate(lf, [life - 10, life], [1, 0], CL);
  const puffs = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = (60 + (i % 3) * 30) * s * p;
    return { cx: x + Math.cos(a) * r * 1.5, cy: y + Math.sin(a) * r * 0.5 - lf * 0.8 * s, r: (36 + (i % 4) * 12) * s * (0.4 + 0.6 * p) };
  });
  return (
    <g opacity={op}>
      {puffs.map((c, i) => <circle key={`o${i}`} cx={c.cx} cy={c.cy} r={c.r} fill={INK} stroke={INK} strokeWidth={8 * s} />)}
      {puffs.map((c, i) => <circle key={`f${i}`} cx={c.cx} cy={c.cy} r={c.r} fill="#d6cfc2" />)}
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ 1929

/**
 * A 1929 fire engine (open-cab pumper, ladder on top, hose reel, bell), drawn in ink like the pack. Faces LEFT
 * (`flip` = right). Wheels at y. `from` = start offset in x (it drives in over `frames` with an ease-out and its
 * wheels turn with the distance). `ladderAt` raises its top ladder toward the building.
 */
export const Engine: React.FC<{ x: number; y: number; s?: number; at?: number; from?: number; frames?: number; flip?: boolean; ladderAt?: number; ladderTo?: number }> = ({ x, y, s = 1, at = 0, from = 0, frames = 24, flip, ladderAt = 1e9, ladderTo = 38 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = from ? interpolate(f - at, [0, frames], [1, 0], { ...CL, easing: Easing.out(Easing.cubic) }) : 0;
  const off = from * p;
  const ang = (-off / 45) * (180 / Math.PI) * (flip ? -1 : 1);
  const lad = interpolate(f - ladderAt, [0, 14], [0, ladderTo], { ...CL, easing: Easing.inOut(Easing.quad) });
  const bump = f - at < frames && from ? (Math.floor(f / 2) % 2 ? -2 : 0) : 0;
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} -46)`}>
      <circle r={46} fill="#2b2622" stroke={INK} strokeWidth={6} />
      <g transform={`rotate(${ang})`}>
        <circle r={26} fill="#c9a24a" stroke={INK} strokeWidth={5} />
        {[0, 60, 120].map((a) => <line key={a} x1={-24} y1={0} x2={24} y2={0} transform={`rotate(${a})`} stroke={INK} strokeWidth={5} />)}
      </g>
      <circle r={7} fill={INK} />
    </g>
  );
  return (
    <g transform={`translate(${x + off} ${y + bump}) scale(${(flip ? -1 : 1) * s} ${s})`} strokeLinejoin="round">
      {/* ladder (raised about its back end) */}
      <g transform={`rotate(${lad} 320 -206)`}>
        <rect x={-150} y={-218} width={470} height={26} fill="#b98a4a" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 10 }, (_, i) => <line key={i} x1={-130 + i * 46} y1={-218} x2={-130 + i * 46} y2={-192} stroke={INK} strokeWidth={4} />)}
      </g>
      {/* body */}
      <path d="M -300 -60 L -300 -170 Q -300 -196 -270 -196 L -170 -196 L -170 -175 L 300 -175 L 300 -60 Z" fill="#c8342c" stroke={INK} strokeWidth={7} />
      <rect x={-312} y={-176} width={20} height={104} rx={6} fill="#c9a24a" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 5 }, (_, i) => <line key={i} x1={-312} y1={-160 + i * 20} x2={-292} y2={-160 + i * 20} stroke={INK} strokeWidth={3} />)}
      <path d="M -170 -175 L -170 -262 L -96 -262 L -96 -175" fill="none" stroke={INK} strokeWidth={7} />
      <rect x={-170} y={-268} width={84} height={14} fill="#2b2622" stroke={INK} strokeWidth={5} />
      <circle cx={-318} cy={-150} r={16} fill="#fff4b0" stroke={INK} strokeWidth={5} />
      <path d="M -214 -196 q 16 -36 32 0 Z" fill="#e2c04a" stroke={INK} strokeWidth={5} />
      <circle cx={210} cy={-118} r={44} fill="#e6dcc0" stroke={INK} strokeWidth={6} />
      <circle cx={210} cy={-118} r={20} fill="#c8342c" stroke={INK} strokeWidth={5} />
      <rect x={-60} y={-150} width={220} height={50} rx={8} fill="#a7281f" stroke={INK} strokeWidth={4} />
      <text x={50} y={-112} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={30} fill="#f2c94c" transform={flip ? "scale(-1 1) translate(-100 0)" : undefined}>D.C.F.D.</text>
      <rect x={-300} y={-72} width={600} height={14} fill="#8a1f18" stroke={INK} strokeWidth={4} />
      {wheel(-200)}
      {wheel(190)}
    </g>
  );
};

/** A loose sheet of paper fluttering down from (x0,y0) to land at (x1,y1) over `frames`, then lying still. */
export const Flutter: React.FC<{ p: number; x0: number; y0: number; x1: number; y1: number; at: number; frames: number; h: number; seed?: number }> = ({ p, x0, y0, x1, y1, at, frames, h, seed = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, frames], [0, 1], CL);
  const x = x0 + (x1 - x0) * k + (k < 1 ? Math.sin((f - at) / 5 + seed) * 50 : 0);
  const y = y0 + (y1 - y0) * Math.pow(k, 0.9);
  const rot = k < 1 ? Math.sin((f - at) / 4 + seed) * 35 : (seed % 2 ? 8 : -6);
  const sy = k < 1 ? 0.6 + 0.4 * Math.abs(Math.cos((f - at) / 6 + seed)) : 0.55;
  const W = { 1: 498, 2: 517, 5: 481, 16: 972 }[p as 1 | 2 | 5 | 16] ?? 500, H = { 1: 369, 2: 392, 5: 335, 16: 508 }[p as 1 | 2 | 5 | 16] ?? 360;
  const s = h / H;
  const box: Record<number, [number, number, number, number]> = { 1: [0, 0, 466, 335], 2: [33, 33, 517, 391], 5: [0, 0, 481, 335], 16: [0, 0, 972, 508] };
  const [a, b, c, d] = box[p] ?? [0, 0, W, H];
  const id = `wh3flut-${p}-${seed}-${at}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s} ${s * sy}) translate(${-(a + c) / 2} ${-(b + d) / 2})`}>
      <defs><clipPath id={id}><rect x={a} y={b} width={c - a} height={d - b} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><SImg href={staticFile(`tg2/vp/wh_props_1929/${p}.png`)} x={0} y={0} width={W} height={H} /></g>
    </g>
  );
};

/** Attic cutaway insert (full frame): rafters under the roof slope, joists, old knob-and-tube wiring. */
export const Attic: React.FC<{ sparkAt?: number; fireAt?: number }> = ({ sparkAt = 1e9, fireAt = 1e9 }) => {
  const f = useCurrentFrame();
  return (
    <g strokeLinejoin="round">
      <rect width={1920} height={1080} fill="#2a1c14" />
      <path d="M -40 900 L 960 120 L 1960 900 Z" fill="#4a3324" stroke={INK} strokeWidth={10} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 160 + i * 200;
        const top = 900 - (900 - 120) * (1 - Math.abs(x - 960) / 1000);
        return <rect key={i} x={x - 22} y={top} width={44} height={900 - top} fill="#6b4a30" stroke={INK} strokeWidth={7} />;
      })}
      <path d="M -40 900 L 960 120 L 1960 900" fill="none" stroke="#7d5838" strokeWidth={46} />
      <path d="M -40 900 L 960 120 L 1960 900" fill="none" stroke={INK} strokeWidth={6} />
      <rect x={-20} y={900} width={1960} height={200} fill="#5a3d28" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={i * 170} y1={900} x2={i * 170 - 60} y2={1080} stroke={INK} strokeWidth={5} />)}
      {/* wiring on porcelain knobs */}
      <path d="M -20 640 Q 300 690 520 640 T 1100 650 T 1940 620" fill="none" stroke={INK} strokeWidth={14} />
      <path d="M -20 640 Q 300 690 520 640 T 1100 650 T 1940 620" fill="none" stroke="#8a7a62" strokeWidth={6} />
      {[180, 520, 840, 1100, 1420, 1720].map((x, i) => <ellipse key={i} cx={x} cy={i % 2 ? 650 : 652} rx={20} ry={26} fill="#efe9dc" stroke={INK} strokeWidth={5} />)}
      {f >= sparkAt && <Sparks x={980} y={652} s={1.4} at={sparkAt} />}
      {f >= sparkAt + 10 && <Sparks x={1260} y={642} s={1.0} at={sparkAt + 10} seed={3} />}
      {f >= fireAt && <><Flames x={990} y={900} s={1.2} at={fireAt} seed={2} /><Flames x={1120} y={900} s={0.8} at={fireAt + 4} seed={5} /></>}
      <rect width={1920} height={1080} fill="url(#wh3-attic-vig)" />
      <defs><radialGradient id="wh3-attic-vig" cx="50%" cy="55%" r="70%"><stop offset="55%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.6} /></radialGradient></defs>
    </g>
  );
};

/**
 * Blueprint insert: the West Wing (left) beside the Residence (right), north up. `growAt`: the 1934 expansion
 * (the wing grows); `moveAt`: the Oval Office moves from the middle of the south side to the southeast corner.
 * `glowAt`: the oval glows gold ("today", "the modern Oval Office").
 */
export const Blueprint: React.FC<{ growAt?: number; moveAt?: number; glowAt?: number; dim?: number }> = ({ growAt = 1e9, moveAt = 1e9, glowAt = 1e9, dim = 0 }) => {
  const f = useCurrentFrame();
  const g = interpolate(f - growAt, [0, 14], [0, 1], { ...CL, easing: Easing.inOut(Easing.cubic) });
  const m = interpolate(f - moveAt, [0, 18], [0, 1], { ...CL, easing: Easing.inOut(Easing.cubic) });
  const wx0 = 330 - 150 * g, wx1 = 820 + 30 * g, wy0 = 420 - 80 * g, wy1 = 700 + 80 * g;
  const ox0 = (wx0 + wx1) / 2, oy0 = wy1 - 70;           // middle of the south side
  const ox1 = wx1 - 110, oy1 = wy1 - 80;                  // southeast corner
  const ox = ox0 + (ox1 - ox0) * m, oy = oy0 + (oy1 - oy0) * m;
  const glow = f >= glowAt ? 0.6 + 0.4 * Math.sin((f - glowAt) / 4) : 0;
  const LN = "#e8f1ff";
  return (
    <g>
      <rect width={1920} height={1080} fill="#1d4d8c" />
      {Array.from({ length: 40 }, (_, i) => <line key={`v${i}`} x1={i * 50} y1={0} x2={i * 50} y2={1080} stroke="#3a6aa8" strokeWidth={i % 4 ? 1.5 : 3} />)}
      {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 50} x2={1920} y2={i * 50} stroke="#3a6aa8" strokeWidth={i % 4 ? 1.5 : 3} />)}
      <g fill="none" stroke={LN} strokeWidth={8} strokeLinejoin="round">
        {/* Residence */}
        <rect x={1060} y={360} width={700} height={420} />
        <path d="M 1300 780 q 110 90 220 0" />
        <line x1={1060} y1={570} x2={1760} y2={570} strokeWidth={3} strokeDasharray="14 10" />
        {/* colonnade */}
        <line x1={wx1} y1={560} x2={1060} y2={560} strokeWidth={6} strokeDasharray="22 12" />
        {/* West Wing */}
        <rect x={wx0} y={wy0} width={wx1 - wx0} height={wy1 - wy0} />
        <line x1={wx0} y1={(wy0 + wy1) / 2} x2={wx1} y2={(wy0 + wy1) / 2} strokeWidth={3} strokeDasharray="14 10" />
      </g>
      {m > 0 && m < 1 && <path d={`M ${ox0} ${oy0} L ${ox} ${oy}`} stroke="#f2c94c" strokeWidth={6} strokeDasharray="14 12" fill="none" />}
      {m >= 1 && <ellipse cx={ox0} cy={oy0} rx={70} ry={48} fill="none" stroke={LN} strokeWidth={4} strokeDasharray="10 10" opacity={0.6} />}
      {glow > 0 && <ellipse cx={ox} cy={oy} rx={70 + 30 * glow} ry={48 + 22 * glow} fill="#f2c94c" opacity={0.35} />}
      <ellipse cx={ox} cy={oy} rx={70} ry={48} fill={glow > 0 ? "#f2c94c" : "#2f63a8"} stroke={glow > 0 ? "#fff6c8" : LN} strokeWidth={8} />
      <g fontFamily={MONTSERRAT} fontWeight={800} fill={LN} textAnchor="middle">
        <text x={1410} y={330} fontSize={50} letterSpacing={4}>RESIDENCE</text>
        <text x={(wx0 + wx1) / 2} y={wy0 - 30} fontSize={50} letterSpacing={4}>WEST WING</text>
        <text x={ox} y={oy + 96} fontSize={36} fill={glow > 0 ? "#f2c94c" : LN}>OVAL OFFICE</text>
        <text x={1760} y={980} fontSize={40}>N ↑</text>
      </g>
      {dim > 0 && <rect width={1920} height={1080} fill="#000" opacity={dim} />}
    </g>
  );
};

/** Big ink arrow (→) from x0 to x1 at y, drawn on over 6 f. */
export const Arrow: React.FC<{ x0: number; x1: number; y: number; at: number; w?: number; color?: string }> = ({ x0, x1, y, at, w = 34, color = "#f4f1ea" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, 6], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  const xe = x0 + (x1 - x0) * p;
  return <path d={`M ${x0} ${y - w / 2} L ${xe - 50} ${y - w / 2} L ${xe - 50} ${y - w * 1.4} L ${xe} ${y} L ${xe - 50} ${y + w * 1.4} L ${xe - 50} ${y + w / 2} L ${x0} ${y + w / 2} Z`} fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />;
};

// ------------------------------------------------------------------------------------------------ 1948

/** The Blue Room (insert backdrop): oval-room blue walls with gilt panels, cream ceiling + crown moulding, parquet. */
export const BlueRoom: React.FC<{ crackAt?: number; sag?: number }> = ({ crackAt = 1e9, sag = 0 }) => (
  <g strokeLinejoin="round">
    <rect width={1920} height={1080} fill="#7fa6d2" />
    {[120, 560, 1000, 1440].map((x, i) => (
      <g key={i}>
        <rect x={x} y={300} width={360} height={520} fill="#8db2dc" stroke="#c9a24a" strokeWidth={8} />
        <rect x={x + 26} y={326} width={308} height={468} fill="none" stroke="#5e86b8" strokeWidth={4} />
      </g>
    ))}
    <rect x={0} y={820} width={1920} height={70} fill="#e9e1cf" stroke={INK} strokeWidth={6} />
    <rect x={0} y={890} width={1920} height={190} fill="#8a5a32" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 16 }, (_, i) => <line key={i} x1={i * 130} y1={890} x2={i * 130 - 80} y2={1080} stroke="#5e3a1e" strokeWidth={4} />)}
    <path d={`M 0 0 H 1920 V 200 Q 960 ${200 + sag} 0 200 Z`} fill="#efe6d2" stroke={INK} strokeWidth={6} />
    <path d={`M 0 200 Q 960 ${200 + sag} 1920 200 L 1920 250 Q 960 ${250 + sag} 0 250 Z`} fill="#f7f1e4" stroke={INK} strokeWidth={6} />
    <path d={`M 0 228 Q 960 ${228 + sag} 1920 228`} fill="none" stroke="#c9a24a" strokeWidth={6} />
    <Crack x={700} y={120} at={crackAt} s={1.3} seed={2} n={5} />
    <Crack x={1320} y={150} at={crackAt + 6} s={1.1} seed={5} />
  </g>
);

/** The President's bathroom (insert backdrop): white tiled walls, mirror, towel rail, chequered floor (from y 820). */
export const Bathroom: React.FC = () => (
  <g strokeLinejoin="round">
    <rect width={1920} height={820} fill="#eef1ee" />
    {Array.from({ length: 33 }, (_, i) => <line key={`v${i}`} x1={i * 60} y1={420} x2={i * 60} y2={820} stroke="#c7cfcb" strokeWidth={3} />)}
    {Array.from({ length: 7 }, (_, i) => <line key={`h${i}`} x1={0} y1={420 + i * 60} x2={1920} y2={420 + i * 60} stroke="#c7cfcb" strokeWidth={3} />)}
    <rect x={0} y={400} width={1920} height={24} fill="#5f8f8a" stroke={INK} strokeWidth={5} />
    <rect x={0} y={0} width={1920} height={400} fill="#e3ece8" />
    <rect x={1380} y={110} width={260} height={320} rx={30} fill="#c9dde3" stroke={INK} strokeWidth={8} />
    <path d="M 1420 160 L 1480 140 M 1420 210 L 1530 170" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    <rect x={240} y={300} width={300} height={16} rx={8} fill="#c9a24a" stroke={INK} strokeWidth={5} />
    <rect x={290} y={316} width={150} height={190} fill="#d9e8f0" stroke={INK} strokeWidth={6} />
    <rect x={0} y={808} width={1920} height={16} fill="#5f8f8a" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 4 }, (_, r) => Array.from({ length: 21 }, (_, c) => (
      <rect key={`${r}-${c}`} x={c * 96 - (r % 2) * 48} y={824 + r * 64} width={96} height={64} fill={(r + c) % 2 ? "#2f2f2f" : "#f1efe8"} stroke="#9a9890" strokeWidth={2} />
    )))}
  </g>
);

/** Jagged hole opening in a floor at (x,y), width w (the sinking bathtub). */
export const FloorHole: React.FC<{ x: number; y: number; w: number; at: number }> = ({ x, y, w, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, 30], [0.3, 1], CL);
  const W = w * p, H = W * 0.16;
  const pts = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2, r = 1 + (i % 2 ? 0.12 : -0.08);
    return `${(x + Math.cos(a) * W / 2 * r).toFixed(1)},${(y + Math.sin(a) * H / 2 * r).toFixed(1)}`;
  }).join(" ");
  return <polygon points={pts} fill="#140f0c" stroke={INK} strokeWidth={6} />;
};

/** A floor hatch (perspective) at x,y, width w: closed, then the lid flips open at `openAt` (the secret shelter). */
export const Hatch: React.FC<{ x: number; y: number; w: number; openAt: number }> = ({ x, y, w, openAt }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - openAt, [0, 8], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.4)) });
  const h = w * 0.32;
  const quad = `${x - w / 2},${y} ${x + w / 2},${y} ${x + w / 2 - w * 0.08},${y - h} ${x - w / 2 + w * 0.08},${y - h}`;
  const lidH = h + (w * 0.55 - h) * p;
  return (
    <g strokeLinejoin="round">
      <polygon points={quad} fill={p > 0 ? "#0d0a08" : "#6b4a30"} stroke={INK} strokeWidth={7} />
      {p > 0 && <g stroke={INK} strokeWidth={6}>
        <line x1={x - w * 0.12} y1={y - h * 0.9} x2={x - w * 0.12} y2={y - 6} stroke="#9a8a6a" strokeWidth={10} />
        <line x1={x + w * 0.12} y1={y - h * 0.9} x2={x + w * 0.12} y2={y - 6} stroke="#9a8a6a" strokeWidth={10} />
        {[0.3, 0.6].map((k) => <line key={k} x1={x - w * 0.12} y1={y - h * 0.9 + h * k} x2={x + w * 0.12} y2={y - h * 0.9 + h * k} stroke="#9a8a6a" strokeWidth={8} />)}
      </g>}
      {/* lid: closed = lies on the opening; open = stands up behind it */}
      {p === 0
        ? <g><line x1={x - w * 0.3} y1={y - h / 2} x2={x + w * 0.3} y2={y - h / 2} stroke="#4a3324" strokeWidth={6} /><circle cx={x} cy={y - h * 0.3} r={10} fill="#9a9a9a" stroke={INK} strokeWidth={4} /></g>
        : <polygon points={`${x - w / 2 + w * 0.08},${y - h} ${x + w / 2 - w * 0.08},${y - h} ${x + w / 2 - w * 0.08},${y - h - lidH * 0.9} ${x - w / 2 + w * 0.08},${y - h - lidH * 0.9}`} fill="#7d5838" stroke={INK} strokeWidth={7} />}
    </g>
  );
};

/** Yellow/black sign on a post (e.g. "BOMB SHELTER ↓"), pops in at `at`. Post base at x,y. */
export const PostSign: React.FC<{ x: number; y: number; lines: string[]; at: number; w?: number; size?: number; post?: number; fill?: string; ink?: string }> = ({ x, y, lines, at, w = 420, size = 52, post = 260, fill = "#f2c94c", ink = INK }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 6], [0.2, 1], { ...CL, easing: Easing.out(Easing.back(1.8)) });
  const h = lines.length * size * 1.15 + 40;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`} stroke={INK} strokeWidth={7}>
      <rect x={x - 12} y={y - post} width={24} height={post} fill="#8a5a32" />
      <rect x={x - w / 2} y={y - post - h} width={w} height={h} rx={10} fill={fill} />
      {lines.map((l, i) => <text key={i} x={x} y={y - post - h + 20 + size * (i + 1) * 1.05} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={ink} stroke="none">{l}</text>)}
    </g>
  );
};

/** A price tag on a string dropping in from the top of frame and swinging to rest. String top at (x,0), tag hole at y. */
export const PriceTag: React.FC<{ x: number; y: number; at: number; lines: string[]; w?: number; size?: number; color?: string }> = ({ x, y, at, lines, w = 560, size = 92, color = "#f3ecd8" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const lf = f - at;
  const drop = interpolate(lf, [0, 7], [-y - 500, 0], { ...CL, easing: Easing.out(Easing.cubic) });
  const ang = lf < 7 ? 0 : 10 * Math.sin((lf - 7) / 5) * Math.exp(-(lf - 7) / 30);
  const h = lines.length * size * 1.1 + 70;
  return (
    <g transform={`translate(0 ${drop}) rotate(${ang} ${x} 0)`} strokeLinejoin="round">
      <line x1={x} y1={-20} x2={x} y2={y} stroke={INK} strokeWidth={6} />
      <g transform={`translate(${x} ${y}) rotate(-6)`}>
        <path d={`M 0 -10 L ${w / 2} 30 L ${w / 2} ${30 + h} L ${-w / 2} ${30 + h} L ${-w / 2} 30 Z`} fill={color} stroke={INK} strokeWidth={8} />
        <circle cx={0} cy={22} r={14} fill="#2a2018" stroke={INK} strokeWidth={4} />
        {lines.map((l, i) => <text key={i} x={0} y={80 + size * (i + 0.8) * 1.05} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={i === 0 ? size : size * 0.5} fill="#1d1712">{l}</text>)}
      </g>
    </g>
  );
};

/** Big outlined text that pops in (graphics: "×2", "132 ROOMS"). */
export const BigText: React.FC<{ x: number; y: number; text: string; at: number; size?: number; fill?: string; rot?: number }> = ({ x, y, text, at, size = 120, fill = "#fff", rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 7], [0, 1], { ...CL, easing: Easing.out(Easing.back(2)) });
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <text textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={fill} stroke={INK} strokeWidth={size / 8} paintOrder="stroke">{text}</text>
    </g>
  );
};

/** Rolling number counter (300+ rounds): counts from 0 to `to` between `at` and `end`, then shows `final`. */
export const Counter: React.FC<{ x: number; y: number; at: number; end: number; to: number; final?: string; label: string; size?: number }> = ({ x, y, at, end, to, final, label, size = 130 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const v = Math.round(interpolate(f, [at, end], [0, to], { ...CL, easing: Easing.out(Easing.quad) }));
  const txt = f >= end && final ? final : String(v);
  const pop = f >= end ? interpolate(f - end, [0, 5], [1.25, 1], CL) : 1;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-260} y={-size - 70} width={520} height={size + 140} rx={18} fill="#1d1712" opacity={0.72} />
      <text y={-size - 10} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={44} fill="#f2c94c" letterSpacing={4}>{label}</text>
      <g transform={`scale(${pop})`}><text y={30} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill="#fff">{txt}</text></g>
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ 1974

/**
 * The Bell UH-1 "Huey" (wh_props_1974/0, faces LEFT; `flip` faces right) with a spinning main rotor (blade
 * wh_props_1974/2 foreshortened on 1s + a blur disc) and tail rotor. Skids bottom-centre at x,y; h = body height.
 * `spin` = rotor speed (0 = parked), `tilt` = nose-down degrees in flight.
 */
export const Huey: React.FC<{ x: number; y: number; h: number; flip?: boolean; spin?: number; tilt?: number; at?: number }> = ({ x, y, h, flip, spin = 1, tilt = 0, at = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const W = 2691, H = 966, box: [number, number, number, number] = [0, 0, 2663, 932];
  const s = h / 932;
  const mast: [number, number] = [822, 112];
  const tail: [number, number] = [2545, 470];
  const a = f * 1.15 * spin;
  const bladeW = 2300;
  const id = `wh3huey-${Math.round(x)}-${Math.round(y)}-${Math.round(h)}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${flip ? -tilt : tilt}) scale(${flip ? -s : s} ${s}) translate(${-(box[0] + box[2]) / 2} ${-box[3]})`}>
      <defs><clipPath id={id}><path clipRule="evenodd" d={`M 0 0 H 2663 V 932 H 0 Z M 2470 690 H 2663 V 932 H 2470 Z`} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><SImg href={staticFile("tg2/vp/wh_props_1974/0.png")} x={0} y={0} width={W} height={H} /></g>
      {/* tail rotor */}
      <g transform={`translate(${tail[0]} ${tail[1]})`}>
        {spin > 0 && <circle r={120} fill="#cfd6dc" opacity={0.35} stroke={INK} strokeWidth={4} strokeOpacity={0.4} />}
        <g transform={`rotate(${a * 2 * (180 / Math.PI)})`}><rect x={-118} y={-12} width={236} height={24} rx={10} fill="#3a3a36" stroke={INK} strokeWidth={6} /></g>
      </g>
      {/* main rotor */}
      <rect x={mast[0] - 22} y={mast[1] - 70} width={44} height={74} fill="#4c5a35" stroke={INK} strokeWidth={8} />
      <g transform={`translate(${mast[0]} ${mast[1] - 70})`}>
        {spin > 0 && <ellipse rx={bladeW / 2} ry={60} fill="#d9dee2" opacity={0.28} stroke={INK} strokeWidth={5} strokeOpacity={0.35} />}
        <g transform={`scale(${spin > 0 ? Math.cos(a) : 1} 1)`}>
          <SImg href={staticFile("tg2/vp/wh_props_1974/2.png")} x={-bladeW / 2} y={-bladeW * 204 / 2318 / 2} width={bladeW} height={bladeW * 204 / 2318} />
        </g>
      </g>
    </g>
  );
};

/**
 * Radar scope: dark green CRT with rings, crosshair and a rotating sweep (period 60 f). `blip` [x,y] (offset
 * from the centre, px) appears from `blipAt` and glows each time the sweep passes it.
 */
export const Radar: React.FC<{ x: number; y: number; r: number; blip?: [number, number]; blipAt?: number; label?: string; labelAt?: number; period?: number }> = ({ x, y, r, blip, blipAt = 1e9, label, labelAt = 1e9, period = 60 }) => {
  const f = useCurrentFrame();
  const ang = ((f % period) / period) * 360;
  const id = `wh3radar-${Math.round(x)}-${Math.round(y)}`;
  let bl = 0;
  if (blip && f >= blipAt) {
    const ba = (Math.atan2(blip[1], blip[0]) * 180) / Math.PI;
    const since = (((ang - ba) % 360) + 360) % 360;
    bl = Math.max(0.35, 1 - since / 300);
    if (f - blipAt < 4) bl = 1;
  }
  return (
    <g>
      <defs>
        <clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#7dff8a" stopOpacity={0} /><stop offset="100%" stopColor="#7dff8a" stopOpacity={0.55} /></linearGradient>
      </defs>
      <circle cx={x} cy={y} r={r + r * 0.09} fill="#8a9096" stroke={INK} strokeWidth={r * 0.03} />
      <circle cx={x} cy={y} r={r} fill="#0d2a12" stroke={INK} strokeWidth={r * 0.02} />
      <g clipPath={`url(#${id})`}>
        {[0.33, 0.66, 1].map((k) => <circle key={k} cx={x} cy={y} r={r * k} fill="none" stroke="#3fa04c" strokeWidth={r * 0.012} />)}
        <line x1={x - r} y1={y} x2={x + r} y2={y} stroke="#3fa04c" strokeWidth={r * 0.012} />
        <line x1={x} y1={y - r} x2={x} y2={y + r} stroke="#3fa04c" strokeWidth={r * 0.012} />
        <g transform={`rotate(${ang} ${x} ${y})`}>
          <path d={`M ${x} ${y} L ${x + r} ${y} A ${r} ${r} 0 0 0 ${x + r * Math.cos(-0.9)} ${y + r * Math.sin(-0.9)} Z`} fill={`url(#${id}-g)`} />
          <line x1={x} y1={y} x2={x + r} y2={y} stroke="#b6ffbe" strokeWidth={r * 0.016} />
        </g>
        {blip && f >= blipAt && <>
          <circle cx={x + blip[0]} cy={y + blip[1]} r={r * 0.06 * (1 + bl * 0.6)} fill="#b6ffbe" opacity={0.3 * bl} />
          <circle cx={x + blip[0]} cy={y + blip[1]} r={r * 0.035} fill="#d8ffdc" opacity={bl} />
        </>}
      </g>
      {label && f >= labelAt && blip && (
        <g fontFamily={MONO} fontWeight={700} fill="#b6ffbe">
          <line x1={x + blip[0] + r * 0.05} y1={y + blip[1] - r * 0.05} x2={x + blip[0] + r * 0.2} y2={y + blip[1] - r * 0.2} stroke="#b6ffbe" strokeWidth={r * 0.01} />
          <text x={x + blip[0] + r * 0.22} y={y + blip[1] - r * 0.22} fontSize={r * 0.09}>{label}</text>
        </g>
      )}
    </g>
  );
};

const NightSky: React.FC<{ horizon: number }> = ({ horizon }) => (
  <g>
    <defs><linearGradient id="wh3-nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0b1430" /><stop offset="100%" stopColor="#233a6a" /></linearGradient></defs>
    <rect width={1920} height={horizon} fill="url(#wh3-nsky)" />
    {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i, 11) * 1920} cy={rnd(i, 12) * horizon * 0.8} r={1.5 + rnd(i, 13) * 2.5} fill="#f4f7ff" opacity={0.7} />)}
    <path d="M 1420 150 q 40 -60 110 -30 q 40 -50 110 0 q 70 -10 70 40 q 0 30 -50 30 h -220 q -40 0 -20 -40 Z" fill="#3b5280" opacity={0.8} />
    <path d="M 200 260 q 30 -50 90 -25 q 40 -40 90 0 q 60 -5 60 35 q 0 25 -40 25 h -180 q -35 0 -20 -35 Z" fill="#3b5280" opacity={0.7} />
  </g>
);

/** Fort Meade, Maryland, at night (insert backdrop): hangar, helipad, perimeter fence, lamp post with glow. Ground from y 700. */
export const FortMeade: React.FC<{ dawn?: boolean }> = ({ dawn }) => (
  <g strokeLinejoin="round">
    <NightSky horizon={700} />
    {dawn && <rect width={1920} height={700} fill="#d98a4a" opacity={0.28} />}
    <path d="M 0 700 Q 960 680 1920 700 V 1080 H 0 Z" fill="#26361f" stroke={INK} strokeWidth={6} />
    <path d="M 0 860 H 1920 V 1080 H 0 Z" fill="#3d3f3a" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 200 + 40} y={960} width={110} height={12} fill="#d9d3b8" opacity={0.8} />)}
    <path d="M 120 700 L 120 520 Q 360 380 600 520 L 600 700 Z" fill="#4a5340" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 6 }, (_, i) => <line key={i} x1={160 + i * 80} y1={700} x2={160 + i * 80} y2={470 + Math.abs(i - 2.5) * 22} stroke="#353c2d" strokeWidth={5} />)}
    <rect x={270} y={590} width={180} height={110} fill="#1a1c18" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 22 }, (_, i) => <line key={`f${i}`} x1={i * 90} y1={700} x2={i * 90} y2={650} stroke="#6b6e66" strokeWidth={5} />)}
    <line x1={0} y1={660} x2={1920} y2={660} stroke="#6b6e66" strokeWidth={4} />
    <line x1={0} y1={680} x2={1920} y2={680} stroke="#6b6e66" strokeWidth={4} />
    <ellipse cx={1340} cy={790} rx={420} ry={70} fill="#4b4e48" stroke="#e8e2c8" strokeWidth={8} />
    <text x={1340} y={812} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={64} fill="#e8e2c8" transform="translate(1340 790) scale(1 0.45) translate(-1340 -790)">H</text>
    <rect x={820} y={430} width={16} height={270} fill="#55584f" stroke={INK} strokeWidth={5} />
    <path d="M 828 430 l 50 0 l 10 18 l -70 0 Z" fill="#55584f" stroke={INK} strokeWidth={5} />
    <circle cx={853} cy={454} r={200} fill="#ffe9a8" opacity={0.12} />
    <ellipse cx={853} cy={720} rx={200} ry={30} fill="#ffe9a8" opacity={0.14} />
    <g transform="translate(690 700)">
      <rect x={-8} y={-120} width={16} height={120} fill="#6b4a30" stroke={INK} strokeWidth={5} />
      <rect x={-130} y={-200} width={260} height={90} rx={8} fill="#e8e2c8" stroke={INK} strokeWidth={6} />
      <text y={-166} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={30} fill={INK}>FORT MEADE</text>
      <text y={-128} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={24} fill={INK}>U.S. ARMY</text>
    </g>
  </g>
);

/** A Maryland trailer park at night (insert backdrop): mobile homes, a lamp, a clothesline; ground from y 760. */
export const TrailerPark: React.FC = () => (
  <g strokeLinejoin="round">
    <NightSky horizon={760} />
    {[[80, 560, "#c9d1c4"], [620, 580, "#d8c9a6"], [1460, 560, "#b9c6d2"]].map(([x, y, c], i) => (
      <g key={i}>
        <rect x={x as number} y={y as number} width={420} height={180} rx={36} fill={c as string} stroke={INK} strokeWidth={8} />
        <rect x={(x as number) + 10} y={(y as number) + 96} width={400} height={18} fill="#8a6a4a" stroke={INK} strokeWidth={4} />
        <rect x={(x as number) + 50} y={(y as number) + 36} width={80} height={50} fill={i === 1 ? "#ffe9a8" : "#2a3350"} stroke={INK} strokeWidth={5} />
        <rect x={(x as number) + 280} y={(y as number) + 36} width={80} height={50} fill={i === 2 ? "#ffe9a8" : "#2a3350"} stroke={INK} strokeWidth={5} />
        <rect x={(x as number) + 170} y={(y as number) + 50} width={60} height={110} fill="#5a4636" stroke={INK} strokeWidth={5} />
        <rect x={(x as number) + 40} y={(y as number) + 180} width={30} height={20} fill="#3a3a36" stroke={INK} strokeWidth={4} />
        <rect x={(x as number) + 350} y={(y as number) + 180} width={30} height={20} fill="#3a3a36" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <path d="M 0 760 Q 960 740 1920 760 V 1080 H 0 Z" fill="#2c3b24" stroke={INK} strokeWidth={6} />
    <line x1={1120} y1={560} x2={1120} y2={770} stroke="#6b4a30" strokeWidth={10} />
    <line x1={1400} y1={560} x2={1400} y2={770} stroke="#6b4a30" strokeWidth={10} />
    <path d="M 1120 575 Q 1260 610 1400 575" fill="none" stroke="#ddd" strokeWidth={3} />
    {[1170, 1240, 1320].map((x, i) => <rect key={i} x={x} y={588 + (i % 2) * 6} width={46} height={56} fill={["#c8342c", "#e6dcc0", "#4a78b0"][i]} stroke={INK} strokeWidth={4} />)}
  </g>
);

/** Cockpit dashboard + window posts as a foreground occluder (Preston at the controls). */
export const Cockpit: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M -20 0 L 150 0 L 260 760 L -20 760 Z" fill="#4c5a35" stroke={INK} strokeWidth={10} />
    <path d="M 1940 0 L 1770 0 L 1660 760 L 1940 760 Z" fill="#4c5a35" stroke={INK} strokeWidth={10} />
    <path d="M -20 760 Q 960 690 1940 760 V 1100 H -20 Z" fill="#3a4428" stroke={INK} strokeWidth={10} />
    {[360, 620, 1300, 1560].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={890} r={70} fill="#1a1c18" stroke={INK} strokeWidth={8} />
        <circle cx={x} cy={890} r={56} fill="none" stroke="#d8ffdc" strokeWidth={3} opacity={0.6} />
        <line x1={x} y1={890} x2={x + 44 * Math.cos(i * 1.3 - 2)} y2={890 + 44 * Math.sin(i * 1.3 - 2)} stroke="#f2c94c" strokeWidth={7} strokeLinecap="round" />
      </g>
    ))}
    {[860, 940, 1020, 1100].map((x, i) => <rect key={i} x={x - 26} y={850} width={52} height={36} rx={6} fill={i % 2 ? "#c8342c" : "#f2c94c"} stroke={INK} strokeWidth={5} />)}
  </g>
);

/** Muzzle flash (wh_props_1974/6) on 2s at a gun muzzle (mx,my), pointing left (`flip` = right). */
export const Muzzle: React.FC<{ mx: number; my: number; s?: number; at?: number; until?: number; seed?: number; flip?: boolean }> = ({ mx, my, s = 1, at = 0, until = 1e9, seed = 0, flip }) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const st = Math.floor((f + seed) / 2);
  if (rnd(st, seed) < 0.45) return null;
  const k = s * (0.7 + rnd(st, seed + 3) * 0.5) * 0.5;
  return (
    <g transform={`translate(${mx} ${my}) scale(${flip ? -k : k} ${k}) translate(-360 -106)`}>
      <SImg href={staticFile("tg2/vp/wh_props_1974/6.png")} x={0} y={0} width={368} height={212} />
    </g>
  );
};

/** Paper insert (full frame): a legal document whose lines type on from their own frames; optional red stamp. */
export const Doc: React.FC<{ head: string; sub?: string; lines: [number, string][]; stamp?: { at: number; text: string } }> = ({ head, sub, lines, stamp }) => {
  const f = useCurrentFrame();
  const sp = stamp ? interpolate(f - stamp.at, [0, 5], [2.2, 1], { ...CL, easing: Easing.out(Easing.cubic) }) : 1;
  return (
    <g>
      <rect width={1920} height={1080} fill="#2b2a2e" />
      <g transform="rotate(-2 960 540)">
        <rect x={330} y={70} width={1260} height={980} fill="#000" opacity={0.35} transform="translate(18 22)" />
        <rect x={330} y={70} width={1260} height={980} fill="#f4f1e6" stroke={INK} strokeWidth={5} />
        <text x={960} y={190} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={64} fill="#1d1712">{head}</text>
        {sub && <text x={960} y={250} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={38} fill="#3a2e22">{sub}</text>}
        <line x1={400} y1={285} x2={1520} y2={285} stroke={INK} strokeWidth={4} />
        {Array.from({ length: 9 }, (_, r) => <rect key={r} x={410} y={640 + r * 40} width={r % 4 === 3 ? 600 : 1080} height={12} fill="#cfc8b4" />)}
        {lines.map(([at, l], i) => {
          const n = Math.max(0, Math.floor((f - at) * 0.9));
          return <text key={i} x={410} y={390 + i * 100} fontFamily={MONO} fontWeight={700} fontSize={62} fill="#1d1712">{l.slice(0, n)}</text>;
        })}
        {stamp && f >= stamp.at && (
          <g transform={`translate(1220 880) rotate(-10) scale(${sp})`}>
            <rect x={-300} y={-62} width={600} height={124} fill="none" stroke="#c0282a" strokeWidth={12} />
            <text y={22} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={60} fill="#c0282a">{stamp.text}</text>
          </g>
        )}
      </g>
    </g>
  );
};

/** Lit windows going dark one after another from `at` (rects in frame px). */
export const LightsOut: React.FC<{ rects: [number, number, number, number][]; at: number; step?: number }> = ({ rects, at, step = 2 }) => {
  const f = useCurrentFrame();
  return <g>{rects.map(([x0, y0, x1, y1], i) => f >= at + i * step ? <rect key={i} x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#141b2e" opacity={0.92} /> : null)}</g>;
};

/** A sign hanging on two strings from a nail (e.g. "OUT OF TOWN" on the door), swinging in at `at`. Nail at x,y. */
export const HangSign: React.FC<{ x: number; y: number; at: number; lines: string[]; w?: number; size?: number }> = ({ x, y, at, lines, w = 300, size = 40 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const lf = f - at;
  const s = interpolate(lf, [0, 5], [0.3, 1], { ...CL, easing: Easing.out(Easing.back(2)) });
  const ang = 12 * Math.sin(lf / 4) * Math.exp(-lf / 22);
  const h = lines.length * size * 1.15 + 30;
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`} strokeLinejoin="round">
      <path d={`M 0 0 L ${-w / 2 + 20} 60 M 0 0 L ${w / 2 - 20} 60`} stroke={INK} strokeWidth={4} />
      <circle r={7} fill="#c9a24a" stroke={INK} strokeWidth={3} />
      <rect x={-w / 2} y={60} width={w} height={h} rx={8} fill="#f3ecd8" stroke={INK} strokeWidth={6} />
      {lines.map((l, i) => <text key={i} y={60 + 12 + size * (i + 1) * 1.08} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill="#b8362f">{l}</text>)}
    </g>
  );
};

/** Torn-up turf: brown skid gouges with ink edges and clods (the Huey's landing on the South Lawn). */
export const Gouge: React.FC<{ x: number; y: number; w: number; rot?: number; at?: number }> = ({ x, y, w, rot = 0, at = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const h = w * 0.12;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} strokeLinejoin="round">
      <path d={`M ${-w / 2} 0 Q ${-w / 4} ${-h} 0 ${-h * 0.8} Q ${w / 4} ${-h * 1.1} ${w / 2} 0 Q ${w / 4} ${h * 0.9} 0 ${h * 0.7} Q ${-w / 4} ${h} ${-w / 2} 0 Z`} fill="#6b4a2e" stroke={INK} strokeWidth={6} />
      {[-0.35, -0.1, 0.2, 0.4].map((k, i) => <ellipse key={i} cx={k * w} cy={(i % 2 ? -1 : 1) * h * 0.2} rx={h * 0.35} ry={h * 0.22} fill="#4a3020" />)}
      {[-0.55, 0.56, -0.2, 0.3].map((k, i) => <path key={`c${i}`} transform={`translate(${k * w} ${(i % 2 ? 1 : -1) * h * 1.2})`} d="M -14 6 L -4 -12 L 12 -6 L 10 10 Z" fill="#5f8a3a" stroke={INK} strokeWidth={4} />)}
    </g>
  );
};

/** Grass seed scattered from a sack at (x,y): little seeds arc out and fall to the ground at groundY. */
export const Seeds: React.FC<{ x: number; y: number; groundY: number; at?: number; dir?: number }> = ({ x, y, groundY, at = 0, dir = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <g fill="#e8d48a" stroke={INK} strokeWidth={2}>
      {Array.from({ length: 14 }, (_, i) => {
        const per = 22;
        const lf = (f - at + i * 3) % per;
        const vx = (2 + rnd(i, 1) * 5) * dir, vy = -4 - rnd(i, 2) * 3;
        const px = x + vx * lf, py = y + vy * lf + 0.6 * lf * lf;
        if (py > groundY) return null;
        return <ellipse key={i} cx={px} cy={py} rx={5} ry={3.5} />;
      })}
    </g>
  );
};

/** Lifts dark silhouettes (night scenes) to a readable slate grey so they separate from a dark lawn. */
export const Lift: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <g>
    <defs><filter id={`wh3lift-${id}`}><feComponentTransfer>
      <feFuncR type="linear" slope={0.7} intercept={0.2} /><feFuncG type="linear" slope={0.7} intercept={0.22} /><feFuncB type="linear" slope={0.7} intercept={0.3} />
    </feComponentTransfer></filter></defs>
    <g filter={`url(#wh3lift-${id})`}>{children}</g>
  </g>
);
