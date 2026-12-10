import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { Sfx, SImg, useExportMode } from "../Thanksgiving3/Kit";
import PROPS from "./props.json";

/**
 * "Every US Vice President's Death, Explained" kit.
 * Art: the user's VP Deaths pack (Drive). Plates 7680x4320 -> public/vpd/bg/*.jpg (3840x2160); props cut from the
 * prop sheets + the exact COUNTER_n / STAMP_n overlays -> public/vpd/props/*.png (sizes in props.json); characters
 * cut with sheet_grid_cut + aj2_char + aj_hq as vd_<name> (Act heads 8,9,11,12,13,10 like the Jackson pack).
 * Quill is ALWAYS the original Thanksgiving Quill (Kit.Quill), never the pack's green-waistcoat owl (sheet 51, not cut).
 * The user asked for Quill as a FULL character in the scenes (not just the bottom-left peek), with an expression that
 * fits each beat: speaking_facing_right (presenting), nervous_side_glance (worry), deadpan_wings_folded (myth / irony),
 * startled_recoil (shock), pardon_plea (sad / pleading), scoreboard_facing_left (holding the guess slate),
 * scoreboard_celebration, closing_hoo (happy). Beak closed in story scenes; he lip-syncs only in his title-beat lines.
 */
export const VBG = {
  title: "bg_01_quill_orange_title",
  teal: "bg_02_quill_teal_ending",
  parlour: "bg_03_colonial_parlour",
  cottage: "bg_04_staten_island_cottage",
  capitol: "bg_05_early_capitol_1810s",
  road: "bg_06_muddy_washington_road",
  senate: "bg_07_old_senate_chamber",
  vproom: "bg_08_vp_room_capitol",
  cuba: "bg_09_matanzas_cuba_porch",
} as const;
export type VBgName = keyof typeof VBG;

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const INK = "#1d1712";

/** Painted plate filling the frame; `zoom`/`ox`/`oy` frame a region; `grade` = plain tinted overlay. */
export const Plate: React.FC<{ n: VBgName; grade?: "night" | "dim" | "warm" | "dark" | "sepia" | "cold"; zoom?: number; ox?: number; oy?: number; flip?: boolean }> = ({ n, grade, zoom = 1, ox = 960, oy = 540, flip }) => {
  const w = 1920 * zoom, h = 1080 * zoom, x = ox - ox * zoom, y = oy - oy * zoom;
  return (
    <g>
      <g transform={flip ? "translate(1920 0) scale(-1 1)" : undefined}>
        <SImg href={staticFile(`vpd/bg/${VBG[n]}.jpg`)} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
      </g>
      {grade === "night" && <><rect width={1920} height={1080} fill="#0c1636" opacity={0.5} /><rect width={1920} height={1080} fill="#3b5aa8" opacity={0.12} /></>}
      {grade === "dim" && <rect width={1920} height={1080} fill="#1a120c" opacity={0.3} />}
      {grade === "warm" && <rect width={1920} height={1080} fill="#d88a2a" opacity={0.14} />}
      {grade === "dark" && <rect width={1920} height={1080} fill="#120c08" opacity={0.55} />}
      {grade === "cold" && <rect width={1920} height={1080} fill="#20304a" opacity={0.35} />}
      {grade === "sepia" && <><rect width={1920} height={1080} fill="#d8c29a" opacity={0.45} /><rect width={1920} height={1080} fill="#5a3e1e" opacity={0.18} /></>}
    </g>
  );
};

const PS = PROPS as unknown as Record<string, [number, number]>;
/** A pack prop centred at (x,y), `w` px wide. `pop` = 4-frame overshoot pop-in (with a pop sfx), `drop` = falls in
 * from above over 8 frames (thud), `rot` degrees, `bob` = gentle float. */
export const Pr: React.FC<{ n: string; x: number; y: number; w: number; at?: number; until?: number; pop?: boolean; drop?: boolean; rot?: number; bob?: number; opacity?: number; flip?: boolean; sfx?: boolean }> =
  ({ n, x, y, w, at = 0, until, pop, drop, rot = 0, bob = 0, opacity = 1, flip, sfx = true }) => {
    const f = useCurrentFrame();
    if (useExportMode() === "bg") return null;
    const s = pop && sfx ? <Sfx at={at} name="pop" vol={0.08} /> : drop && sfx ? <Sfx at={at + 8} name="thud" vol={0.12} /> : null;
    if (f < at || (until !== undefined && f >= until)) return s;
    const [W, H] = PS[n];
    const h = (w * H) / W, lf = f - at;
    const sc = pop ? interpolate(lf, [0, 4], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.8)) }) : 1;
    const dy = drop ? interpolate(lf, [0, 8], [-900, 0], { ...CL, easing: Easing.in(Easing.quad) }) : 0;
    const by = bob ? Math.sin(f / 9) * bob : 0;
    return (<>{s}
      <g transform={`translate(${x} ${y + dy + by}) rotate(${rot}) scale(${sc * (flip ? -1 : 1)} ${sc})`} opacity={opacity}>
        <SImg href={staticFile(`vpd/props/${n}.png`)} x={-w / 2} y={-h / 2} width={w} height={h} />
      </g>
    </>);
  };

/** The exact DIED WHILE VICE PRESIDENT counter (pack overlay), top-right. Pops in at `at`; on `flipAt` the number
 * flips from `from` to `n` (3-frame squash, ding). */
export const Counter: React.FC<{ n: number; from?: number; at?: number; flipAt?: number; until?: number; w?: number }> = ({ n, from, at = 0, flipAt, until, w = 560 }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  const s = flipAt !== undefined ? <Sfx at={flipAt} name="ding" vol={0.12} /> : <Sfx at={at} name="pop" vol={0.08} />;
  if (f < at || (until !== undefined && f >= until)) return s;
  const cur = flipAt !== undefined && f < flipAt && from !== undefined ? from : n;
  const sq = flipAt !== undefined ? interpolate(f - flipAt, [0, 2, 4], [1, 0.1, 1], CL) : 1;
  const pin = interpolate(f - at, [0, 4], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.6)) });
  const [W, H] = PS[`counter_${cur}`];
  const h = (w * H) / W, x = 1920 - 60 - w, y = 50;
  return (<>{s}
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${pin} ${pin * sq})`}>
        <SImg href={staticFile(`vpd/props/counter_${cur}.png`)} x={-w / 2} y={-h / 2} width={w} height={h} />
      </g>
    </svg>
  </>);
};

/** The exact STAMP_n overlay slammed in (style bible LAST stamp: 2.2x -> 1 in 6 f ease-out, sub thump on landing,
 * the shot darkens ~40 % AFTER it lands), placed in a corner band so it never covers a face. */
export const PStamp: React.FC<{ n: number; at: number; x: number; y: number; w?: number; rot?: number; until?: number }> = ({ n, at, x, y, w = 1000, rot = -6, until }) => {
  const f = useCurrentFrame();
  if (useExportMode() === "bg") return null;
  const s = <Sfx at={at + 5} name="sub_thump" vol={0.3} />;
  if (f < at || (until !== undefined && f >= until)) return s;
  const lf = f - at;
  const e = interpolate(lf, [0, 6], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  const sc = interpolate(e, [0, 1], [2.2, 1]);
  const dim = interpolate(lf, [6, 13], [0, 0.4], CL);
  const key = `stamp_0${n}`;
  const [W, H] = PS[key];
  const h = (w * H) / W;
  return (<>{s}
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <rect width={1920} height={1080} fill="#000" opacity={dim} />
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={interpolate(lf, [0, 2], [0.4, 1], CL)}>
        <rect x={-w / 2 - 10} y={-h / 2 - 10} width={w + 20} height={h + 20} rx={14} fill="#f4efe2" opacity={0.92} />
        <SImg href={staticFile(`vpd/props/${key}.png`)} x={-w / 2} y={-h / 2} width={w} height={h} />
      </g>
    </svg>
  </>);
};

/** Big outlined title words (Montserrat ExtraBold, white with ink outline), hard on. */
export const Title: React.FC<{ lines: [string, number][]; x?: number; y: number; at?: number; until?: number; fill?: string; gap?: number }> = ({ lines, x = 960, y, at = 0, until, fill = "#fff", gap = 1.08 }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  if (f < at || (until !== undefined && f >= until)) return null;
  let yy = y;
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {lines.map(([t, s], i) => {
        const el = <text key={i} x={x} y={yy} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={s} fill={i === 0 ? fill : "#ffd23f"}
          stroke={INK} strokeWidth={s / 7} paintOrder="stroke" style={{ textTransform: "uppercase" }}>{t}</text>;
        yy += s * gap;
        return el;
      })}
    </svg>
  );
};

/** Ghost treatment: pale blue, half see-through, slow float (for "He didn't." - Jefferson had already died). */
export const Ghost: React.FC<{ at?: number; children: React.ReactNode; amp?: number }> = ({ at = 0, children, amp = 14 }) => {
  const f = useCurrentFrame();
  const g = interpolate(f - at, [0, 8], [0, 1], CL);
  const dy = -Math.sin((f - at) / 14) * amp * g - 30 * g;
  return (
    <g transform={`translate(0 ${dy})`} opacity={1 - 0.45 * g}>
      <defs>
        <filter id={`ghost-${at}`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={`${1 - 0.5 * g} 0 0 0 ${0.18 * g}  0 ${1 - 0.4 * g} 0 0 ${0.28 * g}  0 0 ${1 - 0.2 * g} 0 ${0.4 * g}  0 0 0 1 0`} />
        </filter>
      </defs>
      <g filter={`url(#ghost-${at})`}>{children}</g>
    </g>
  );
};

/** Wall clock whose hands spin BACKWARDS `hours` hours from `at` over `frames` (five hours earlier). */
export const ClockBack: React.FC<{ x: number; y: number; r: number; at: number; hours?: number; frames?: number; label?: string }> = ({ x, y, r, at, hours = 5, frames = 40, label }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const pin = interpolate(f - at, [0, 4], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.6)) });
  const p = interpolate(f - at, [4, 4 + frames], [0, 1], { ...CL, easing: Easing.inOut(Easing.cubic) });
  const mins = 12 * 60 - p * hours * 60;              // from 12:00 back to 7:00
  const ma = (mins % 60) * 6, ha = ((mins / 60) % 12) * 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${pin})`}>
      <circle r={r + 16} fill="#8a5a2b" stroke={INK} strokeWidth={8} />
      <circle r={r} fill="#fbf4e2" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-r + 14} x2={0} y2={-r + (i % 3 ? 30 : 44)} stroke={INK} strokeWidth={i % 3 ? 5 : 9} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.8} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r={12} fill={INK} />
      {/* backwards arrow */}
      {f - at > 4 && f - at < 4 + frames && <path d={`M ${r * 0.9} ${-r * 0.9} A ${r * 1.25} ${r * 1.25} 0 0 0 ${-r * 0.9} ${-r * 0.9}`} fill="none" stroke="#e8322a" strokeWidth={12} strokeDasharray="30 16" />}
      {label && <text y={r + 90} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={58} fill="#fff" stroke={INK} strokeWidth={9} paintOrder="stroke">{label}</text>}
    </g>
  );
};

/** Hearts popping up and drifting (romance). */
export const Hearts: React.FC<{ x: number; y: number; at: number; until?: number }> = ({ x, y, at, until }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  return (<g>{[[-90, 0, 1], [0, -70, 1.3], [95, -10, 0.9]].map(([dx, dy, s], i) => {
    const t = f - at - i * 4;
    if (t < 0) return null;
    const k = Math.min(1, t / 6) * s, yy = y + dy - t * 1.2;
    return <path key={i} transform={`translate(${x + dx} ${yy}) scale(${k})`} d="M 0 30 C -60 -10 -40 -60 0 -30 C 40 -60 60 -10 0 30 Z" fill="#e0394a" stroke={INK} strokeWidth={6} />;
  })}</g>);
};

/** Gold coins / dollar signs twinkling around a point ("a rich widow"). */
export const Riches: React.FC<{ x: number; y: number; at: number; until?: number }> = ({ x, y, at, until }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  return (<g>{[[-170, -40], [150, -90], [-60, -170], [190, 40], [40, -10]].map(([dx, dy], i) => {
    const t = f - at - i * 3;
    if (t < 0) return null;
    const k = interpolate(t, [0, 5], [0, 1], { ...CL, easing: Easing.out(Easing.back(2)) }) * (Math.floor(t / 6) % 2 ? 1.08 : 1);
    return <text key={i} x={x + dx} y={y + dy} transform={`translate(0 0)`} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={86 * k} fill="#f5c542" stroke={INK} strokeWidth={8} paintOrder="stroke">$</text>;
  })}</g>);
};

/** Full-frame dark-teal plate behind graphics (title beat alternates with the orange sunburst). */
export const Dim: React.FC<{ o?: number }> = ({ o = 0.3 }) => <rect width={1920} height={1080} fill="#000" opacity={o} />;

/** Hard-cut white flash (2 f) for a reveal. */
export const Flash: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at || f > at + 2) return null;
  return <AbsoluteFill style={{ background: "#fff", opacity: f === at ? 0.85 : 0.4 }} />;
};
