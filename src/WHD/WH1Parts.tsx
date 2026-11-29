import React from "react";
import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { SImg, useExportMode } from "../Thanksgiving3/Kit";
import { INK, V } from "../VP/VKit";
import VPRIG from "../VP/vprig.json";
import VPMETA from "../Thanksgiving3/vp_sprites.json";
import { BgName, Plate } from "./WKit";

/**
 * Part 1 helpers ("Every White House Disaster Explained", VO wh1): small FX, props and inserts drawn for
 * the cold open, Disaster 1 (1814) and Disaster 2 (1829). All frames are shot-relative.
 */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Silhouette from the period crowd sheet (feet at x,y). */
export const Sil: React.FC<{ p: number; x: number; y: number; h: number; flip?: boolean; at?: number }> = ({ p, ...r }) => <V c="wh_sil_period" p={p} {...r} />;

/** A crowd seen from behind: rows of silhouettes, back rows smaller. Optional rush (all slide by dx). */
export const Mob: React.FC<{ rows: { y: number; h: number; xs: number[]; ps: number[]; flip?: boolean }[]; rush?: { at: number; frames: number; dx: number; dy?: number }; jostle?: number }> = ({ rows, rush, jostle = 0 }) => {
  const f = useCurrentFrame();
  const p = rush ? interpolate(f - rush.at, [0, rush.frames], [0, 1], clamp) : 0;
  return (
    <g transform={rush ? `translate(${rush.dx * p} ${(rush.dy ?? 0) * p})` : undefined}>
      {rows.map((r, j) => (
        <g key={j}>
          {r.xs.map((x, i) => {
            const jy = jostle ? -Math.abs(Math.sin((f + i * 5 + j * 3) / 4)) * jostle : 0;
            return <g key={i} transform={`translate(0 ${jy})`}><Sil p={r.ps[i % r.ps.length]} x={x} y={r.y} h={r.h} flip={r.flip ? i % 2 === 0 : i % 3 === 1} /></g>;
          })}
        </g>
      ))}
    </g>
  );
};

/** Eased move + rotation from `at` over `frames` (thrown, lifted, flung). Before `at` it holds still. */
export const Fly: React.FC<{ at: number; frames: number; dx: number; dy: number; rot?: number; cx: number; cy: number; ease?: "in" | "out"; children: React.ReactNode }> = ({ at, frames, dx, dy, rot = 0, cx, cy, ease = "out", children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, frames], [0, 1], { ...clamp, easing: ease === "in" ? Easing.in(Easing.quad) : Easing.out(Easing.cubic) });
  return <g transform={`translate(${dx * p} ${dy * p}) rotate(${rot * p} ${cx} ${cy})`}>{children}</g>;
};

/** Rattle wrapper (from `at` until `until`). */
export const Shake: React.FC<{ at: number; until?: number; amp: number; children: React.ReactNode }> = ({ at, until, amp, children }) => {
  const f = useCurrentFrame();
  const on = f >= at && (until === undefined || f < until);
  return <g transform={on ? `translate(${Math.sin(f * 2.7) * amp} ${Math.cos(f * 3.3) * amp * 0.5})` : undefined}>{children}</g>;
};

/** White steam curls rising (hot food). */
export const Steam: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g fill="none" stroke="#fff" strokeWidth={12 * s} strokeLinecap="round">
      {[0, 1, 2].map((i) => {
        const ph = (f / 36 + i / 3) % 1;
        const xx = x + (i - 1) * 90 * s, yy = y - ph * 110 * s;
        return <path key={i} opacity={(1 - ph) * 0.9} d={`M ${xx} ${yy} q ${22 * s} ${-30 * s} 0 ${-60 * s} q ${-22 * s} ${-30 * s} 0 ${-60 * s}`} />;
      })}
    </g>
  );
};

/** Sparkle ticks around a prop (fine wine). Blink on 2s. */
export const Sparkle: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  const f = useCurrentFrame();
  const ph = Math.floor(f / 6) % 2;
  return (
    <g stroke="#ffe066" strokeWidth={12} strokeLinecap="round">
      {[0, 1, 2, 3].map((i) => {
        if (i % 2 !== ph) return null;
        const a = -2.2 + i * 1.3, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        return <g key={i}><line x1={px - 34} y1={py} x2={px + 34} y2={py} /><line x1={px} y1={py - 34} x2={px} y2={py + 34} /></g>;
      })}
    </g>
  );
};

/** Grey tornado funnel (tapered, ink outlined) with swirl bands that shift on 2s; base at x,y. */
export const Tornado: React.FC<{ x: number; y: number; h: number; at?: number }> = ({ x, y, h, at = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const grow = interpolate(f - at, [0, 8], [0.2, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const st = Math.floor(f / 2);
  const sway = (k: number) => Math.sin(k * 2.6 + st * 0.35) * 40 * k;
  const N = 14;
  const half = (k: number) => 24 + k * k * 230;
  const L = Array.from({ length: N + 1 }, (_, i) => { const k = i / N; return [x + sway(k) - half(k), y - k * h]; });
  const Rr = Array.from({ length: N + 1 }, (_, i) => { const k = (N - i) / N; return [x + sway(k) + half(k), y - k * h]; });
  const d = [...L, ...Rr].map(([a, b], i) => `${i ? "L" : "M"} ${a.toFixed(1)} ${b.toFixed(1)}`).join(" ") + " Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${grow}) translate(${-x} ${-y})`}>
      <ellipse cx={x} cy={y + 6} rx={150} ry={34} fill="#6e6a66" opacity={0.75} />
      <path d={d} fill="#8f959f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {Array.from({ length: 6 }, (_, i) => {
        const k = ((i + (st % 4) * 0.25) / 6);
        const w = half(k) * 0.9, cx = x + sway(k), cy = y - k * h;
        return <path key={i} d={`M ${cx - w} ${cy} Q ${cx} ${cy + 22 + k * 20} ${cx + w} ${cy - 8}`} stroke="#e4e8ee" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />;
      })}
    </g>
  );
};

/** Roof planks torn off and flung up and away (the storm rips the roofs off). */
export const Planks: React.FC<{ x: number; y: number; at: number; n?: number; dir?: 1 | -1; s?: number }> = ({ x, y, at, n = 5, dir = 1, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const lf = f - at - i * 3;
        if (lf < 0) return null;
        const px = x + dir * (lf * (14 + i * 4)) * s + i * 30 * s, py = y - lf * (9 + (i % 3) * 3) * s + lf * lf * 0.08 * s;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${dir * lf * (12 + i * 5)}) scale(${s})`}>
            <rect x={-80} y={-14} width={160} height={28} fill={i % 2 ? "#7a5233" : "#5e4a3c"} stroke={INK} strokeWidth={6} />
            <line x1={-40} y1={-14} x2={-40} y2={14} stroke={INK} strokeWidth={4} /><line x1={30} y1={-14} x2={30} y2={14} stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

/** Simple farmhouse (ink outlined, warm lit window), base centre x,y. */
export const Farmhouse: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <rect x={-180} y={-200} width={360} height={200} fill="#c9b48e" />
    <path d="M -210 -195 L 0 -330 L 210 -195 Z" fill="#7b3f2e" />
    <rect x={90} y={-320} width={44} height={90} fill="#8b5a3c" />
    <rect x={-30} y={-110} width={70} height={110} fill="#5a3a26" />
    <rect x={-140} y={-150} width={70} height={60} fill="#ffd27a" /><line x1={-105} y1={-150} x2={-105} y2={-90} strokeWidth={4} />
    <rect x={80} y={-150} width={70} height={60} fill="#ffd27a" /><line x1={115} y1={-150} x2={115} y2={-90} strokeWidth={4} />
  </g>
);

/** Pinned photo of a plate on the studio cork board; pops in (S-curve 11 f). Centre x,y, width w. */
export const Thumb: React.FC<{ n: BgName; x: number; y: number; w: number; at?: number; rot?: number; grade?: "night" | "dusk" | "warm" | "smoke" | "sepia" }> = ({ n, x, y, w, at = 0, rot = 0, grade }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 11], [0.11, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const h = w * 9 / 16;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} fill="#f4f1ea" stroke={INK} strokeWidth={5} />
      <svg x={-w / 2} y={-h / 2} width={w} height={h} viewBox="0 0 1920 1080" preserveAspectRatio="none"><Plate n={n} grade={grade} /></svg>
      <circle cx={0} cy={-h / 2 - 4} r={12} fill="#d62828" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** Wooden sign on a post (or hung) with heavy caps; pops in 7 f. Centre of board at x,y. */
export const Sign: React.FC<{ x: number; y: number; w: number; lines: string[]; at?: number; post?: number; size?: number; fill?: string; ink?: string }> = ({ x, y, w, lines, at = 0, post = 0, size = 64, fill = "#f2e2b8", ink = INK }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 7], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  const h = lines.length * size * 1.15 + 50;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {post > 0 && <rect x={-14} y={h / 2 - 4} width={28} height={post} fill="#7a5233" stroke={INK} strokeWidth={6} />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={fill} stroke={INK} strokeWidth={8} />
      {lines.map((l, i) => <text key={i} x={0} y={-h / 2 + 25 + size * (i + 0.85) * 1.15 - size * 0.1} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={ink}>{l}</text>)}
    </g>
  );
};

/** Parchment quote that types on at ~15 chars/s (style bible: bubbles/notes), centre x,y. */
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
        return <text key={i} x={0} y={-h / 2 + 60 + size * (i + 0.8) * 1.25 - size * 0.2} textAnchor="middle" fontFamily="DejaVu Serif, Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={size} fill="#2e1e10">{shown}</text>;
      })}
      {by && left > 0 && <text x={w / 2 - 50} y={h / 2 - 40} textAnchor="end" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size * 0.55} fill="#5a3a26">{by}</text>}
    </g>
  );
};

/** Low basement door under the Capitol steps (opens at `openAt`, shuts at `closeAt`), bottom-centre x,y. */
export const BasementDoor: React.FC<{ x: number; y: number; openAt: number; closeAt?: number; s?: number }> = ({ x, y, openAt, closeAt = 1e9, s = 1 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f - openAt, [0, 5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) * interpolate(f - closeAt, [0, 4], [1, 0], clamp);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={7}>
      <path d="M -95 0 L -95 -170 Q 0 -230 95 -170 L 95 0 Z" fill="#cfc7b6" />
      <path d="M -70 0 L -70 -160 Q 0 -200 70 -160 L 70 0 Z" fill="#1b1612" />
      <g transform={`translate(-70 0) scale(${1 - o * 0.85} 1)`}>
        <path d="M 0 0 L 0 -160 Q 70 -200 140 -160 L 140 0 Z" fill="#6b4529" />
        <line x1={46} y1={-170} x2={46} y2={0} strokeWidth={4} /><line x1={94} y1={-172} x2={94} y2={0} strokeWidth={4} />
        <circle cx={118} cy={-80} r={7} fill="#c9a14a" />
      </g>
    </g>
  );
};

/** Plain door in a wall section (Jackson's side door), bottom-centre x,y. */
export const SideDoor: React.FC<{ x: number; y: number; open: number; s?: number }> = ({ x, y, open, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={7}>
    <rect x={-130} y={-430} width={260} height={430} fill="#e8dfc8" />
    <rect x={-95} y={-390} width={190} height={390} fill="#1b1612" />
    <g transform={`translate(-95 0) scale(${1 - open * 0.8} 1)`}>
      <rect x={0} y={-390} width={190} height={390} fill="#7a5233" />
      <rect x={25} y={-360} width={140} height={140} fill="none" strokeWidth={4} /><rect x={25} y={-190} width={140} height={160} fill="none" strokeWidth={4} />
      <circle cx={165} cy={-200} r={9} fill="#c9a14a" />
    </g>
  </g>
);

/** Big red "?" popping in (sources disagree / possibly). Centre x,y. */
export const BigQ: React.FC<{ x: number; y: number; at: number; size?: number }> = ({ x, y, at, size = 300 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 7], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const wob = Math.sin((f - at) / 5) * 4;
  return (
    <g transform={`translate(${x} ${y}) rotate(${wob}) scale(${s})`}>
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill="#e02b2b" stroke={INK} strokeWidth={size * 0.04} paintOrder="stroke">?</text>
    </g>
  );
};

/** Meter end-label (white caps, ink outline), pops 7 f. */
export const Tag2: React.FC<{ x: number; y: number; text: string; at: number; size?: number; color?: string; rot?: number }> = ({ x, y, text, at, size = 54, color = "#fff", rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 7], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={color} stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke">{text}</text>
    </g>
  );
};

/** Gilbert Stuart's Washington (pack prop wh_props_1814/2) with its frame; `broken` = frame bursts off and the
 * bare canvas stays; `rolled` = the canvas is swapped for the rolled canvas (prop 1). Bottom-centre x,y, height h. */
export const Portrait: React.FC<{ x: number; y: number; h: number; breakAt?: number; rollAt?: number }> = ({ x, y, h, breakAt = 1e9, rollAt = 1e9 }) => {
  const f = useCurrentFrame();
  const k = h / 1550;              // the drawing's frame ends at 1550 px (a stray fragment below is clipped off)
  const W = 1146 * k;
  const left = x - W / 2, top = y - h;
  const id = `wh1-port-${Math.round(x)}-${Math.round(y)}`;
  const cv = { x: 172, y: 215, w: 812, h: 1180 };   // canvas inside the frame (sprite px)
  if (f >= rollAt) {
    const s = interpolate(f - rollAt, [0, 6], [1.3, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    return <g transform={`translate(${x} ${y - h * 0.4}) scale(${s}) translate(${-x} ${-(y - h * 0.4)})`}><V c="wh_props_1814" p={1} x={x} y={y - h * 0.25} h={h * 0.32} /></g>;
  }
  if (f >= breakAt) {
    const lf = f - breakAt;
    const p = interpolate(lf, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    return (
      <g>
        <clipPath id={id}><rect x={left + cv.x * k} y={top + cv.y * k} width={cv.w * k} height={cv.h * k} /></clipPath>
        <g clipPath={`url(#${id})`}><SImg href={staticFile("tg2/vp/wh_props_1814/2.png")} x={left} y={top} width={W} height={1598 * k} /></g>
        <rect x={left + cv.x * k} y={top + cv.y * k} width={cv.w * k} height={cv.h * k} fill="none" stroke={INK} strokeWidth={5} />
        <g transform={`translate(${-p * 1100} ${p * 260}) rotate(${-p * 50} ${left} ${y - h / 2})`}>
          <V c="wh_props_1814" p={3} x={left + 0.3 * W} y={y + 10} h={h * 0.92} />
        </g>
        <g transform={`translate(${p * 1100} ${p * 300}) rotate(${p * 55} ${left + W} ${y - h / 2})`}>
          <V c="wh_props_1814" p={4} x={left + W * 0.72} y={y - h * 0.05} h={h * 0.7} />
        </g>
        {lf < 4 && <g stroke="#fff" strokeWidth={10} strokeLinecap="round">{[0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.05; return <line key={i} x1={x + Math.cos(a) * W * 0.55} y1={y - h / 2 + Math.sin(a) * h * 0.55} x2={x + Math.cos(a) * W * 0.75} y2={y - h / 2 + Math.sin(a) * h * 0.72} />; })}</g>}
      </g>
    );
  }
  return (
    <g>
      <clipPath id={id}><rect x={left - 5} y={top - 5} width={W + 10} height={h + 5} /></clipPath>
      <g clipPath={`url(#${id})`}><SImg href={staticFile("tg2/vp/wh_props_1814/2.png")} x={left} y={top} width={W} height={1598 * k} /></g>
    </g>
  );
};

/** Screw heads at the four corners of a frame ("It's attached to the wall"), pop in one by one. */
export const Screws: React.FC<{ pts: [number, number][]; at: number; r?: number }> = ({ pts, at, r = 22 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {pts.map(([x, y], i) => {
        const lf = f - at - i * 3;
        if (lf < 0) return null;
        const s = interpolate(lf, [0, 5], [1.8, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><circle r={r} fill="#b9b9b9" stroke={INK} strokeWidth={5} /><line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} stroke={INK} strokeWidth={5} /></g>;
      })}
    </g>
  );
};

/** Ticking pocket-watch clock (no time), centre x,y. Hand spins fast. */
export const Clock: React.FC<{ x: number; y: number; r: number; at?: number }> = ({ x, y, r, at = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  const a = (f - at) * 24;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={r * 0.07}>
      <rect x={-r * 0.16} y={-r * 1.28} width={r * 0.32} height={r * 0.3} fill="#c9a14a" />
      <circle r={r} fill="#f4f1ea" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-r * 0.8} x2={0} y2={-r * 0.92} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} transform={`rotate(${a / 12})`} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke="#d62828" transform={`rotate(${a})`} strokeLinecap="round" />
      <circle r={r * 0.08} fill={INK} />
    </g>
  );
};

/** Mop in a bucket (studio prop), bottom-centre x,y. */
export const MopBucket: React.FC<{ x: number; y: number; s?: number; at?: number }> = ({ x, y, s = 1, at = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const pop = interpolate(f - at, [0, 7], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  return (
    <g transform={`translate(${x} ${y}) scale(${s * pop})`} stroke={INK} strokeWidth={7} strokeLinejoin="round">
      <rect x={-14} y={-420} width={22} height={380} fill="#c9a06a" transform="rotate(10 0 -40)" />
      <path d="M -110 -170 L 110 -170 L 90 0 L -90 0 Z" fill="#8a96a3" />
      <path d="M -120 -175 L 120 -175" strokeWidth={12} />
      <path d="M -60 -175 q 20 -40 40 0 q 20 -40 40 0 q 20 -40 40 0" fill="#e8e2d2" />
      <ellipse cx={-50} cy={20} rx={70} ry={12} fill="#9fc4e0" stroke="none" opacity={0.8} />
    </g>
  );
};

/** One half of a split screen: content clipped to [x0, x1], with an ink divider on the inner edge. */
export const Half: React.FC<{ x0: number; x1: number; id: string; children: React.ReactNode }> = ({ x0, x1, id, children }) => (
  <g>
    <clipPath id={id}><rect x={x0} y={0} width={x1 - x0} height={1080} /></clipPath>
    <g clipPath={`url(#${id})`}>{children}</g>
  </g>
);

/** Pop a whole group in (scale 0 -> 1 over 8 f with a small overshoot) about x,y. */
export const PopG: React.FC<{ at: number; x: number; y: number; children: React.ReactNode }> = ({ at, x, y, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>{children}</g>;
};

/** Hard on/off window for any group (shot-relative frames). */
export const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = 1e9, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

/** A pack sprite with one rectangle cut away (a stray fragment of a neighbouring part on the sheet).
 * Bottom-centre at x,y, height h; W,H = PNG size; cut = [x0, y0, x1, y1] in sprite px. */
export const PCut: React.FC<{ k: string; p: number; x: number; y: number; h: number; W: number; H: number; cut: [number, number, number, number]; flip?: boolean }> = ({ k, p, x, y, h, W, H, cut, flip }) => {
  const s = h / H;
  const id = `pcut-${k}-${p}-${Math.round(x)}-${Math.round(y)}`;
  const [a, b, c, d] = cut;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(${-W / 2} ${-H})`}>
      <clipPath id={id}><path clipRule="evenodd" d={`M 0 0 H ${W} V ${H} H 0 Z M ${a} ${b} H ${c} V ${d} H ${a} Z`} /></clipPath>
      <g clipPath={`url(#${id})`}><SImg href={staticFile(`tg2/vp/${k}/${p}.png`)} x={0} y={0} width={W} height={H} /></g>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// WALKS (user round 2, rule 3): rigged side / action poses from src/VP/vprig.json with legs that swing about
// the hip, the body dropping L(1-cos) so the planted foot stays put, and travel = stride per step (no sliding).
// Same maths as Kit.Rig, but the two legs always alternate (some rigs label both legs "R"), the leg cycle
// speeds up with |walk| (a run keeps its feet planted too), walking can start/stop (walkFrom/walkUntil), and
// `children` (a carried prop drawn in frame px at the walker's start position) travels and bobs with the body.
// ---------------------------------------------------------------------------------------------
type Limb = { kind: "arm" | "leg"; side: "L" | "R"; file: string; x: number; y: number; w: number; h: number; pivot: [number, number]; len: number };
type RigMeta = { body: { file: string; x: number; y: number; w: number; h: number }; limbs: Limb[] };
const RG = VPRIG as unknown as Record<string, RigMeta>;
const MT = VPMETA as unknown as Record<string, number[]>;
const AMP = 17;

/** Travel speed in frame px per frame for a walker of on-screen height h (walk = 1). */
export const wspd = (c: string, pose: string | number, h: number) => {
  const r = RG[`${c}/${pose}`];
  const m = MT[`vp/${c.slice(3)}/${pose}`];
  const legs = r.limbs.filter((l) => l.kind === "leg");
  const L = Math.max(...legs.map((l) => l.len));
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
    const [x0, y0, x1, y1] = m;
    const k = h / (y1 - y0);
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
    const lean = walking ? 2 * Math.sign(walk) * (flip ? 1 : 1) : 0;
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

/** A crowd walking/running across the frame: rows of rigged silhouettes (wh_sil_period walk poses). */
export const WalkMob: React.FC<{ rows: { y: number; h: number; xs: number[]; ps: number[]; walk: number; flipPs?: number[] }[]; walkFrom?: number; walkUntil?: number }> = ({ rows, walkFrom = 0, walkUntil }) => (
  <g>
    {rows.map((r, j) => r.xs.map((x, i) => {
      const p = r.ps[i % r.ps.length];
      const flip = (r.flipPs ?? []).includes(p) ? r.walk > 0 : r.walk < 0;
      return <Walker key={`${j}-${i}`} c="vp_wh_sil_period" pose={p} x={x} y={r.y + ((i * 37) % 3) * 6} h={r.h * (1 + ((i * 53) % 5 - 2) * 0.02)} flip={flip}
        walk={r.walk * (p === 7 ? 1.6 : 1)} walkFrom={walkFrom - ((i * 7 + j * 3) % 9)} walkUntil={walkUntil} />;
    }))}
  </g>
);

/**
 * A redcoat SEATED at the dining room's own table (user round 2, rule 2): derived sheet drawings with the
 * bundled chair, table and plate erased (wh_redcoat/5_seated, its chewing frame 5_seated_chew, and
 * 6_seated = pose 6 raising a glass, cut at the coat hem). Hips bottom-centre at x,y (frame px), h = drawing
 * height. Chews on 4-frame swaps from `chewFrom`; swaps to the raised glass at `toast`. The shot draws the
 * plate's own table edge over the lap with PlateFG.
 */
export const Diner: React.FC<{ x: number; y: number; h: number; flip?: boolean; chewFrom?: number; toast?: number; seed?: number }> = ({ x, y, h, flip, chewFrom = 1e9, toast = 1e9, seed = 0 }) => {
  const f = useCurrentFrame();
  const k = h / 609;
  if (f >= toast) {
    const lift = interpolate(f - toast, [0, 4], [14, 0], clamp);
    return <V c="wh_redcoat" p="6_seated" x={x + (flip ? 9 : -9) * k} y={y + lift} h={h * 612 / 609} flip={flip} />;
  }
  const chew = f >= chewFrom && (f + seed) % 8 >= 4;
  return <V c="wh_redcoat" p={chew ? "5_seated_chew" : "5_seated"} x={x} y={y + (chew ? 2 : 0)} h={h} flip={flip} />;
};
