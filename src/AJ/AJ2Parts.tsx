import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { SImg, useExportMode } from "../Thanksgiving3/Kit";
import META from "../Thanksgiving3/vp_sprites.json";
import HEADS from "../Thanksgiving3/vp_heads.json";
import { HEAD, INK, mapXY, V } from "../VP/VKit";
import { ActF } from "./AJ1bParts";
import { Walker, wspd } from "./AJ1aParts";

/**
 * Shared staging kit for Parts 2-4 (Numbers 3-12 + the ending).
 * SCALE: every pack PNG is cut at one density per character, so a common scene scale `k` gives every drawing of a
 * character the same head size: on-screen height = PNG height * k * (550 / that character's pose-0 head height).
 */
const MT = META as unknown as Record<string, number[]>;
const HM = HEADS as unknown as Record<string, [number, number, number, number]>;
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const headH = (c: string) => { const r = HM[`vp/${c}/0|${(HEAD[c] ?? [8])[0]}`]; return r ? r[3] : 550; };
/** sheet-drawing scale for each pose of a character (a few poses are drawn bigger/smaller on the sheet). */
const PSC: Record<string, number> = {
  "aj2_actions/0": 0.93, "aj2_actions/3": 0.93, "aj2_actions/4": 0.93, "aj2_actions/6": 0.9,
};
/** screen height of pose p of character c at scene scale k */
export const hs = (c: string, p: number | string, k: number) => {
  const m = MT[`vp/${c}/${p}`];
  const hh = HM[`vp/${c}/0|${(HEAD[c] ?? [8])[0]}`] ? headH(c) : 550;
  return (m[3] - m[1]) * k * (550 / hh) / (PSC[`${c}/${p}`] ?? 1);
};
/** screen point of sprite px (px,py) of pose p placed with feet at x,y at scale k */
export const sp = (c: string, p: number | string, x: number, y: number, k: number, px: number, py: number, flip = false): [number, number] => {
  const [x0, y0, x1, y1] = MT[`vp/${c}/${p}`];
  const s = hs(c, p, k) / (y1 - y0);
  return [x + (flip ? -1 : 1) * (px - (x0 + x1) / 2) * s, y - (y1 - py) * s];
};
/** face centre of pose 0 (from the neutral head rect) at x,y,k */
export const fc = (c: string, x: number, y: number, k: number, flip = false): [number, number] => {
  const r = HM[`vp/${c}/0|${(HEAD[c] ?? [8])[0]}`] ?? [0, 0, 500, 520];
  return sp(c, 0, x, y, k, r[0] + r[2] / 2, r[1] + r[3] * 0.58, flip);
};
/** face of any standing pose, approximated from its top (heads are the top ~55 % of the head rect height) */
export const fp = (c: string, p: number | string, x: number, y: number, k: number, flip = false, dx = 0): [number, number] => {
  if (String(p) === "0") return fc(c, x, y, k, flip);
  const [x0, y0, x1] = MT[`vp/${c}/${p}`];
  const s = hs(c, p, k) / (MT[`vp/${c}/${p}`][3] - y0);
  return [x + (flip ? -1 : 1) * dx * s + 0 * (x1 - x0), y - hs(c, p, k) + headH(c) * 0.62 * s];
};

type ExprTL = number | [number, number][];
/** ACTOR: pose 0 three-quarter body with baked face expressions (0 neutral, 1 talk, 2 angry, 3 shocked, 4 worried,
 * 5 pleased), blinks, breathing, rig idle; `talk` = mouth on the VO for quoted speech only. */
export const A: React.FC<{ c: string; x: number; y: number; k: number; flip?: boolean; e?: ExprTL; talk?: [number, number]; gesture?: number; stress?: boolean; sweat?: number; vein?: number; at?: number; until?: number }> =
  ({ c, k, ...p }) => <ActF c={c} h={hs(c, 0, k)} {...p} />;
/** Plain sheet pose (sprite) at scene scale k. */
export const P: React.FC<{ c: string; p: number | string; x: number; y: number; k: number; flip?: boolean; at?: number; until?: number; stress?: boolean; enter?: { from: "left" | "right" | "bottom" | "top"; frames: number; dist?: number }; children?: React.ReactNode }> =
  ({ c, p, k, ...r }) => <V c={c} p={p} h={hs(c, p, k)} {...r} />;
/** Walking side pose (rigged pose 2) at scene scale k. */
export const W: React.FC<{ c: string; x: number; y: number; k: number; flip?: boolean; walk?: number; walkFrom?: number; walkUntil?: number; at?: number; until?: number; pose?: number }> =
  ({ c, k, pose = 2, ...r }) => <Walker c={`vp_${c}`} pose={pose} h={hs(c, pose, k)} {...r} />;
export const wv = (c: string, k: number, pose = 2) => wspd(`vp_${c}`, pose, hs(c, pose, k));

/** Hop (excited crowd): bounce `amp` px every `period` frames from `at`. */
export const Hop: React.FC<{ amp: number; period: number; at?: number; children: React.ReactNode }> = ({ amp, period, at = 0, children }) => {
  const f = useCurrentFrame();
  const t = f - at;
  const y = t < 0 ? 0 : -Math.abs(Math.sin((t / period) * Math.PI)) * amp;
  return <g transform={`translate(0 ${y})`}>{children}</g>;
};
/** Crowd of period silhouettes (WHD pack wh_sil_period), rows from back to front, optionally hopping / walking. */
export const Crowd: React.FC<{ y: number; x0: number; x1: number; n: number; h: number; rows?: number; seed?: number; hop?: number; at?: number; vx?: number; tint?: string }> =
  ({ y, x0, x1, n, h, rows = 2, seed = 1, hop = 0, at = 0, vx = 0 }) => {
    const f = useCurrentFrame();
    const POSES = [0, 1, 2, 3, 7, 9, 10, 11, 8];
    const out: React.ReactNode[] = [];
    for (let r = 0; r < rows; r++) {
      const hy = h * (0.8 + 0.2 * (r / Math.max(1, rows - 1)));
      for (let i = 0; i < n; i++) {
        const q = (i * 7 + r * 13 + seed * 5) % 97;
        const x = x0 + ((x1 - x0) * (i + (r % 2) * 0.5)) / n + ((q % 11) - 5) * 6 + vx * Math.max(0, f - at);
        const yy = y + r * h * 0.16;
        out.push(<Hop key={`${r}-${i}`} amp={hop * (0.6 + (q % 5) * 0.1)} period={9 + (q % 6)} at={at + (q % 7)}>
          <V c="wh_sil_period" p={POSES[q % POSES.length]} x={x} y={yy} h={hy} flip={q % 2 === 0} />
        </Hop>);
      }
    }
    return <g>{out}</g>;
  };

/** Southeast map (US map plate zoomed): centre lon/lat, zoom; Spanish Florida region fill; pins; drawn arrows. */
const FLORIDA: [number, number][] = [[-87.6, 31], [-85, 31], [-81.5, 30.7], [-81.4, 30.7], [-80.6, 28.5], [-80, 27], [-80.1, 25.8], [-81.7, 25.9], [-82.7, 27.8], [-83, 29], [-85, 29.7], [-88, 30.4]];
const poly = (pts: [number, number][]) => pts.map(([lo, la], i) => `${i ? "L" : "M"} ${mapXY(lo, la).join(" ")}`).join(" ") + " Z";
export const MapZoom: React.FC<{ lon: number; lat: number; z: number; children: React.ReactNode }> = ({ lon, lat, z, children }) => {
  const [x, y] = mapXY(lon, lat);
  return <g transform={`translate(960 540) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;
};
export const FloridaFill: React.FC<{ at: number; color?: string; flash?: boolean }> = ({ at, color = "#e2b13c", flash }) => {
  const f = useCurrentFrame();
  const o = interpolate(f - at, [0, 8], [0, 0.9], CL) * (flash ? 0.75 + 0.25 * Math.sin(f / 4) : 1);
  return <path d={poly(FLORIDA)} fill={color} opacity={o} stroke={INK} strokeWidth={3} strokeDasharray="10 8" />;
};
/** A map arrow drawn on over `frames` from lon/lat A to B (curved), red. */
export const MapArrow: React.FC<{ a: [number, number]; b: [number, number]; at: number; frames?: number; color?: string; w?: number; bend?: number }> = ({ a, b, at, frames = 12, color = "#d62828", w = 14, bend = 0.2 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, frames], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  if (p <= 0) return null;
  const [x0, y0] = mapXY(a[0], a[1]), [x1, y1] = mapXY(b[0], b[1]);
  const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend;
  const q = (t: number): [number, number] => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1];
  const pts = Array.from({ length: 24 }, (_, i) => q((i / 23) * p));
  const [ex, ey] = pts[pts.length - 1], [px, py] = pts[pts.length - 2];
  const ang = (Math.atan2(ey - py, ex - px) * 180) / Math.PI;
  return (
    <g>
      <path d={"M " + pts.map((v) => v.join(" ")).join(" L ")} fill="none" stroke={INK} strokeWidth={w + 8} strokeLinecap="round" />
      <path d={"M " + pts.map((v) => v.join(" ")).join(" L ")} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <g transform={`translate(${ex} ${ey}) rotate(${ang})`}><path d={`M ${w * 2.6} 0 L ${-w * 1.2} ${-w * 2} L ${-w * 1.2} ${w * 2} Z`} fill={color} stroke={INK} strokeWidth={5} /></g>
    </g>
  );
};
export const MapLabel: React.FC<{ lon: number; lat: number; text: string; at?: number; size?: number; color?: string }> = ({ lon, lat, text, at = 0, size = 40, color = "#fff" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const [x, y] = mapXY(lon, lat);
  return <text x={x} y={y} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={color} stroke={INK} strokeWidth={size / 6} paintOrder="stroke">{text}</text>;
};

/** Pop an element in with a 7-frame overshoot (scale about cx,cy). */
export const Pop: React.FC<{ at: number; cx: number; cy: number; until?: number; children: React.ReactNode }> = ({ at, cx, cy, until, children }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  const s = interpolate(f - at, [0, 4, 7], [0.2, 1.12, 1], CL);
  return <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>;
};
/** Something dropping from above onto y (8 f, ease-in) and squashing 3 f. */
export const Drop: React.FC<{ at: number; cx: number; cy: number; dist?: number; children: React.ReactNode }> = ({ at, cx, cy, dist = 700, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const t = f - at;
  const dy = t < 8 ? -dist * (1 - (t / 8) ** 2) : 0;
  const sq = t >= 8 && t < 11 ? 1 - 0.08 * Math.sin(((t - 8) / 3) * Math.PI) : 1;
  return <g transform={`translate(0 ${dy}) translate(${cx} ${cy}) scale(${1 / sq} ${sq}) translate(${-cx} ${-cy})`}>{children}</g>;
};
/** Big outlined text (numbers / labels) in frame space, hard on. */
export const BigT: React.FC<{ x: number; y: number; text: string; at?: number; until?: number; size?: number; fill?: string; rot?: number; anchor?: "middle" | "start" | "end" }> = ({ x, y, text, at = 0, until, size = 110, fill = "#fff", rot = 0, anchor = "middle" }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  const s = interpolate(f - at, [0, 3, 6], [1.3, 0.96, 1], CL);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <text textAnchor={anchor} fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={fill} stroke={INK} strokeWidth={size / 7} paintOrder="stroke">{text}</text>
    </g>
  );
};
/** Number counting from `from` to `to` between frames a and b (ease-out), with a suffix. */
export const CountUp: React.FC<{ x: number; y: number; from: number; to: number; a: number; b: number; size?: number; fill?: string; fmt?: (v: number) => string }> = ({ x, y, from, to, a, b, size = 150, fill = "#fff", fmt }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const v = Math.round(interpolate(f, [a, b], [from, to], { ...CL, easing: Easing.out(Easing.cubic) }));
  return <text x={x} y={y} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={fill} stroke={INK} strokeWidth={size / 7} paintOrder="stroke">{fmt ? fmt(v) : v.toLocaleString("en-US")}</text>;
};
/** Teal graphic plate (timelines, charts) - style bible "dark-teal plate". */
export const Teal: React.FC = () => (
  <g><rect width={1920} height={1080} fill="#1f4a4f" />{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(i * 337) % 1920} cy={(i * 211) % 1080} r={140 + (i % 4) * 40} fill="#25575d" opacity={0.5} />)}</g>
);
/** Muzzle flashes popping along a line (cannon / musket volley): at frames ts, positions xs at y. */
export const Volley: React.FC<{ xs: number[]; y: number; ts: number[]; s?: number; dir?: 1 | -1; color?: string }> = ({ xs, y, ts, s = 1, dir = 1, color = "#e8322a" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {xs.map((x, i) => ts.map((t, j) => {
        const d = f - t - ((i * 3) % 5);
        if (d < 0 || d >= 3) return null;
        const r = (40 + 30 * ((i + j) % 2)) * s;
        const pts = Array.from({ length: 14 }, (_, q) => { const a = (q / 14) * Math.PI * 2, rr = q % 2 ? r * 0.45 : r; return `${x + dir * Math.abs(Math.cos(a)) * rr * 1.2 * (Math.cos(a) > 0 ? 1 : 0.4)},${y + Math.sin(a) * rr * 0.7}`; }).join(" ");
        return <g key={`${i}-${j}`}><polygon points={pts} fill={color} stroke={INK} strokeWidth={4} /><circle cx={x + dir * r * 0.3} cy={y} r={r * 0.25} fill="#fff6c2" /></g>;
      }))}
    </g>
  );
};
/** Drifting battle smoke puffs (grey ellipses rising), from `at`. */
export const SmokeLine: React.FC<{ x0: number; x1: number; y: number; at: number; n?: number; s?: number; color?: string }> = ({ x0, x1, y, at, n = 8, s = 1, color = "#d8d4cc" }) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  return (
    <g opacity={0.85}>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + ((x1 - x0) * i) / Math.max(1, n - 1) + Math.sin(i * 2.3) * 30;
        const g = Math.min(1, t / 20);
        return <ellipse key={i} cx={x + t * 0.6} cy={y - t * 0.5 - (i % 3) * 20} rx={(70 + (i % 3) * 30) * s * (0.4 + g)} ry={(45 + (i % 2) * 20) * s * (0.4 + g)} fill={color} stroke={INK} strokeWidth={3} opacity={0.9 - Math.min(0.5, t / 200)} />;
      })}
    </g>
  );
};
/** A slow push / drift wrapper for archive-ish inserts (scale 1 -> z over dur). */
export const Push: React.FC<{ dur: number; z?: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ dur, z = 1.08, cx = 960, cy = 540, children }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, Math.max(1, dur)], [1, z], CL);
  return <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>;
};
/** Sheet prop (aj_props* / wh_props*) placed by its centre with width w. */
export const Prop: React.FC<{ k: string; p: number; x: number; y: number; w: number; rot?: number; at?: number; until?: number; flip?: boolean; opacity?: number }> = ({ k, p, x, y, w, rot = 0, at = 0, until, flip, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  const m = MT[`vp/${k}/${p}`];
  const W = m[4] ?? m[2], H = m[5] ?? m[3];
  const h = (w * H) / W;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)`} opacity={opacity}>
      <SImg href={staticFile(`tg2/vp/${k}/${p}.png`)} x={-w / 2} y={-h / 2} width={w} height={h} />
    </g>
  );
};
/** Text written on a prop (letters, ballots), Montserrat ink. */
export const Ink: React.FC<{ x: number; y: number; text: string; size?: number; at?: number; rot?: number; color?: string; anchor?: "middle" | "start" }> = ({ x, y, text, size = 40, at = 0, rot = 0, color = INK, anchor = "middle" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <text x={x} y={y} transform={`rotate(${rot} ${x} ${y})`} textAnchor={anchor} fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={color}>{text}</text>;
};
/** Full-frame title-ish caption in the top band for split screens. */
export const TopLabel: React.FC<{ x: number; text: string; at?: number; until?: number; color?: string; size?: number; y?: number }> = ({ x, text, at = 0, until, color = "#fff", size = 64, y = 120 }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal" || f < at || (until !== undefined && f >= until)) return null;
  return <AbsoluteFill><div style={{ position: "absolute", left: x - 500, width: 1000, top: y - size, textAlign: "center", fontFamily: MONTSERRAT, fontWeight: 800, fontSize: size, color, textTransform: "uppercase", textShadow: "-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 6px 14px rgba(0,0,0,.5)" }}>{text}</div></AbsoluteFill>;
};

/** Chapter heading over the dimmed plate ("NUMBER n" gold + white title), title auto-sized to fit the frame. */
export const CardN: React.FC<{ n: number; title: string; at?: number }> = ({ n, title, at = 0 }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal" || f < at) return null;
  const s = interpolate(f - at, [0, 5], [1.25, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  const size = Math.min(140, Math.floor(1720 / (title.length * 0.74)));
  const sh = "0 4px 18px rgba(0,0,0,0.6)";
  return (
    <AbsoluteFill style={{ background: "rgba(0,0,0,0.66)", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
      <div style={{ transform: `scale(${s})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 56, color: "#f2c94c", textShadow: sh, letterSpacing: 8 }}>NUMBER {n}</div>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: size, color: "#fff", textShadow: sh, textTransform: "uppercase", marginTop: 6, whiteSpace: "nowrap" }}>{title}</div>
      </div>
    </AbsoluteFill>
  );
};
