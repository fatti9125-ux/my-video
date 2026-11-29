import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { SImg, useExportMode } from "../Thanksgiving3/Kit";
import { Act, INK, V } from "../VP/VKit";

/**
 * Part 2 helpers ("Every White House Disaster Explained": the Cheese, the Goats, the Roosevelt Renovation).
 * Everything here draws WHOLE sheet drawings (no separate heads) or simple props/graphics.
 */

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SERIF = "DejaVu Serif, Georgia, serif";
const MONO = "DejaVu Sans Mono, monospace";

/** Keel over: rotate the children about a pivot (their feet) to `ang` over `frames` (ease-in), from `at`. */
export const Fall: React.FC<{ at: number; px: number; py: number; ang: number; frames?: number; children: React.ReactNode }> = ({ at, px, py, ang, frames = 5, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, frames], [0, 1], { ...CL, easing: Easing.in(Easing.quad) });
  return <g transform={`rotate(${ang * p} ${px} ${py})`}>{children}</g>;
};

/** Knocked flying: an arc off-frame with a spin about its own centre (cx, cy), 7 f. */
export const Tumble: React.FC<{ at: number; dx: number; cx: number; cy: number; spin?: number; children: React.ReactNode }> = ({ at, dx, cx, cy, spin = 40, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 7], [0, 1], { ...CL, easing: Easing.out(Easing.quad) });
  if (f - at > 9) return null;
  return <g transform={`translate(${dx * p} ${-260 * Math.sin(p * Math.PI * 0.8)}) rotate(${spin * p} ${cx} ${cy})`}>{children}</g>;
};

/** Linear travel between `at` and `at + frames` (vehicles, sliding props); `bump` = ride jitter on 2s. */
export const Travel: React.FC<{ at: number; frames: number; dx: number; bump?: number; children: React.ReactNode }> = ({ at, frames, dx, bump = 0, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, frames], [0, 1], CL);
  const b = bump ? (Math.floor(f / 2) % 2 ? -bump : 0) : 0;
  return <g transform={`translate(${dx * p} ${b})`}>{children}</g>;
};

/** A sheet image with its bottom `crop` px cut away (e.g. the "Goats" label under Tad's goat cart). Feet at x,y. */
export const Img: React.FC<{ k: string; p: number; w: number; hpx: number; crop?: number; x: number; y: number; h: number; flip?: boolean }> = ({ k, p, w, hpx, crop = 0, x, y, h, flip }) => {
  const vis = hpx - crop;
  const s = h / vis;
  const id = `wh2-crop-${k}-${p}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(${-w / 2} ${-vis})`}>
      <clipPath id={id}><rect x={0} y={0} width={w} height={vis} /></clipPath>
      <g clipPath={`url(#${id})`}><SImg href={staticFile(`tg2/vp/${k}/${p}.png`)} x={0} y={0} width={w} height={hpx} /></g>
    </g>
  );
};

/** Scale the children about a point (cheese shrinking as ten thousand people eat it). */
export const ScaleAt: React.FC<{ s: number; x: number; y: number; children: React.ReactNode }> = ({ s, x, y, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>{children}</g>
);

/** Wall calendar: month pages tear off every `every` frames from `at` (time passing: the cheese ripening for a year). */
export const Calendar: React.FC<{ x: number; y: number; s?: number; at: number; every?: number; year: string; months?: string[] }> = ({ x, y, s = 1, at, every = 4, year, months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"] }) => {
  const f = useCurrentFrame();
  const i = Math.max(0, Math.min(months.length - 1, Math.floor((f - at) / every)));
  const lf = f - at - i * every;
  const flying = f >= at && i > 0 && lf < 3;
  const page = (m: string) => (
    <g>
      <rect x={-150} y={-60} width={300} height={290} fill="#fbf6e8" stroke={INK} strokeWidth={7} />
      <rect x={-150} y={-60} width={300} height={70} fill="#b8362f" stroke={INK} strokeWidth={7} />
      <text x={0} y={-10} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={44} fill="#fff">{year}</text>
      <text x={0} y={150} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={104} fill={INK}>{m}</text>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1={0} y1={-120} x2={-60} y2={-60} stroke={INK} strokeWidth={6} />
      <line x1={0} y1={-120} x2={60} y2={-60} stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={-122} r={9} fill={INK} />
      {page(months[i])}
      {flying && <g transform={`translate(${lf * 50} ${-lf * 70}) rotate(${-lf * 25})`} opacity={1 - lf / 3}>{page(months[i - 1])}</g>}
    </g>
  );
};

/** Green smell haze over the whole frame, rising over 10 f. */
export const Haze: React.FC<{ at?: number; max?: number }> = ({ at = 0, max = 0.3 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f - at, [0, 10], [0, max], CL);
  return <rect width={1920} height={1080} fill="#8fae2e" opacity={o} />;
};

/** Whitewash: a fresh white coat sweeps across the wall band (y0..y1) left to right over `frames`, brush at the edge. */
export const Whitewash: React.FC<{ at: number; frames: number; y0: number; y1: number }> = ({ at, frames, y0, y1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, frames], [0, 1], { ...CL, easing: Easing.inOut(Easing.quad) });
  const ex = -80 + p * 2080;
  const edge = Array.from({ length: 9 }, (_, i) => `L ${ex + (i % 2 ? 22 : 0)} ${y0 + ((y1 - y0) * (i + 1)) / 9}`).join(" ");
  const by = y0 + (y1 - y0) * (0.5 + 0.35 * Math.sin((f - at) / 3));
  return (
    <g>
      <path d={`M 0 ${y0} L ${ex} ${y0} ${edge} L 0 ${y1} Z`} fill="#f7f4ec" opacity={0.86} />
      {p < 1 && (
        <g transform={`translate(${ex + 10} ${by}) rotate(-12)`}>
          <rect x={-20} y={-80} width={46} height={160} rx={10} fill="#f7f4ec" stroke={INK} strokeWidth={7} />
          <rect x={26} y={-14} width={150} height={28} rx={8} fill="#8a5a32" stroke={INK} strokeWidth={7} />
        </g>
      )}
    </g>
  );
};

/** Old newspaper insert (full frame): paper on a dark desk, column rules, the quote boxed and typed on. */
export const Newspaper: React.FC<{ at: number; quote: string[]; cps?: number; date?: string }> = ({ at, quote, cps = 20, date = "WASHINGTON · 1837" }) => {
  const f = useCurrentFrame();
  let left = Math.max(0, Math.floor(((f - at) / 30) * cps));
  return (
    <g>
      <rect width={1920} height={1080} fill="#2a2018" />
      <g transform="rotate(-2.5 960 540)">
        <rect x={250} y={70} width={1420} height={960} fill="#000" opacity={0.35} transform="translate(20 24)" />
        <rect x={250} y={70} width={1420} height={960} fill="#ece3c8" stroke={INK} strokeWidth={5} />
        <text x={960} y={190} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={96} fill="#1d1712">News of the Day</text>
        <line x1={300} y1={225} x2={1620} y2={225} stroke={INK} strokeWidth={5} />
        <text x={960} y={262} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={30} fill="#3a2e22" letterSpacing={6}>{date}</text>
        <line x1={300} y1={282} x2={1620} y2={282} stroke={INK} strokeWidth={3} />
        {[0, 1, 2].map((c) => (
          <g key={c}>
            {Array.from({ length: 17 }, (_, r) => <rect key={r} x={310 + c * 445} y={320 + r * 40} width={(r % 5 === 4 ? 230 : 400)} height={13} fill="#b9ad8f" />)}
            {c < 2 && <line x1={735 + c * 445} y1={305} x2={735 + c * 445} y2={1000} stroke="#8d8268" strokeWidth={3} />}
          </g>
        ))}
        <rect x={360} y={430} width={1200} height={130 + quote.length * 92} fill="#f6efd8" stroke={INK} strokeWidth={6} />
        <text x={400} y={500} fontFamily={SERIF} fontWeight={700} fontSize={40} fill="#7a2228">“THE ODOUR WAS...</text>
        {quote.map((l, i) => {
          const show = l.slice(0, left); left -= l.length;
          return <text key={i} x={400} y={590 + i * 92} fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={64} fill="#1d1712">{show}</text>;
        })}
      </g>
      <rect width={1920} height={1080} fill="url(#wh2-vig)" />
      <defs>
        <radialGradient id="wh2-vig" cx="50%" cy="50%" r="70%"><stop offset="60%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.55} /></radialGradient>
      </defs>
    </g>
  );
};

/** Telegram insert (full frame), each line typed on from its own frame (synced to the spoken words). */
export const Wire: React.FC<{ lines: [number, string][]; head?: string; size?: number }> = ({ lines, head = "TELEGRAM", size = 70 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect width={1920} height={1080} fill="#2e1c10" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M 0 ${40 + i * 78} Q 960 ${70 + i * 78} 1920 ${30 + i * 78}`} stroke="#25160c" strokeWidth={6} fill="none" />)}
      <g transform="rotate(-2.5 960 540)">
        <rect x={290} y={120} width={1340} height={840} fill="#000" opacity={0.35} transform="translate(18 22)" />
        <rect x={290} y={120} width={1340} height={840} fill="#efe6c8" stroke={INK} strokeWidth={5} />
        <rect x={330} y={160} width={1260} height={110} fill="none" stroke="#7a6a4a" strokeWidth={4} />
        <text x={960} y={240} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={70} fill="#2b2119" letterSpacing={14}>{head}</text>
        {lines.map(([at, l], i) => {
          const n = Math.max(0, Math.floor((f - at) * 0.9));
          return <text key={i} x={370} y={400 + i * 125} fontFamily={MONO} fontWeight={700} fontSize={size} fill="#1d1712">{l.slice(0, n)}</text>;
        })}
      </g>
      <rect width={1920} height={1080} fill="url(#wh2-vig2)" />
      <defs>
        <radialGradient id="wh2-vig2" cx="50%" cy="50%" r="70%"><stop offset="60%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.5} /></radialGradient>
      </defs>
    </g>
  );
};

/** Handwritten letter insert (Lincoln's "poor 'Nanny Goat,' is lost"): ink writes on at `cps`. */
export const Letter: React.FC<{ at: number; lines: string[]; cps?: number; sign?: string; signAt?: number }> = ({ at, lines, cps = 16, sign, signAt = 99999 }) => {
  const f = useCurrentFrame();
  let left = Math.max(0, Math.floor(((f - at) / 30) * cps));
  return (
    <g>
      <rect width={1920} height={1080} fill="#3a2616" />
      <g transform="rotate(2 960 540)">
        <rect x={360} y={90} width={1200} height={920} fill="#000" opacity={0.35} transform="translate(18 22)" />
        <rect x={360} y={90} width={1200} height={920} fill="#f3ead2" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 11 }, (_, r) => <line key={r} x1={410} y1={250 + r * 70} x2={1510} y2={250 + r * 70} stroke="#c9c0a6" strokeWidth={2} />)}
        <text x={1480} y={190} textAnchor="end" fontFamily={SERIF} fontStyle="italic" fontSize={40} fill="#3a2e22">Executive Mansion, 1863</text>
        {lines.map((l, i) => {
          const show = l.slice(0, left); left -= l.length;
          return <text key={i} x={440} y={460 + i * 140} fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={92} fill="#20180f">{show}</text>;
        })}
        {sign && f >= signAt && <text x={1460} y={900} textAnchor="end" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={62} fill="#20180f">{sign}</text>}
      </g>
    </g>
  );
};

/** "MISSING" poster nailed up, with Nanny's whole drawing on it; pops in over 6 f. */
export const MissingPoster: React.FC<{ x: number; y: number; at: number; s?: number; post?: number }> = ({ x, y, at, s = 1, post = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 6], [0.2, 1], { ...CL, easing: Easing.out(Easing.back(1.8)) }) * s;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(-4)`}>
      {post > 0 && <rect x={-16} y={0} width={32} height={250 + post} fill="#8a5a32" stroke={INK} strokeWidth={7} />}
      <rect x={-190} y={-250} width={380} height={500} fill="#000" opacity={0.25} transform="translate(10 12)" />
      <rect x={-190} y={-250} width={380} height={500} fill="#f3ecd8" stroke={INK} strokeWidth={8} />
      <text x={0} y={-180} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={74} fill="#b8362f">MISSING</text>
      <rect x={-140} y={-150} width={280} height={270} fill="#e6dcc0" stroke={INK} strokeWidth={5} />
      <V c="wh_nanny" p={3} x={0} y={110} h={240} />
      <text x={0} y={180} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={44} fill={INK}>NANNY GOAT</text>
      <text x={0} y={225} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={26} fill="#5a4a3a">ANSWERS TO "NANNY"</text>
      <circle cx={0} cy={-232} r={10} fill="#777" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** A flowerbed of whole flower drawings (wh_nanny 15). At `wiltAt` they droop and go brown, one bed after another. */
export const FlowerBed: React.FC<{ xs: number[]; y: number; h: number; wiltAt?: number; gone?: number[]; eatAt?: number; eat?: number[] }> = ({ xs, y, h, wiltAt = 99999, gone = [], eatAt = 99999, eat = [] }) => {
  const f = useCurrentFrame();
  const eaten = eat.filter((_, j) => f >= eatAt + j * 7);
  return (
    <g>
      <filter id="wh2-wilt"><feColorMatrix type="matrix" values="0.45 0.35 0.1 0 0.05  0.32 0.3 0.1 0 0.03  0.15 0.15 0.1 0 0  0 0 0 1 0" /></filter>
      {xs.map((x, i) => {
        if (gone.includes(i) || eaten.includes(i)) return null;
        const lf = f - wiltAt - i * 3;
        const p = interpolate(lf, [0, 4], [0, 1], CL);
        return (
          <g key={i} filter={lf >= 0 ? "url(#wh2-wilt)" : undefined} transform={`translate(${x} ${y}) scale(1 ${1 - 0.45 * p}) rotate(${(i % 2 ? 1 : -1) * 18 * p}) translate(${-x} ${-y})`}>
            <V c="wh_nanny" p={15} x={x} y={y} h={h} flip={i % 2 === 1} />
          </g>
        );
      })}
    </g>
  );
};

/** Demolition dust: a solid grey cloud bursts out from (x,y) at `at`, then hangs and drifts (one merged outline). */
export const Dust: React.FC<{ x: number; y: number; at: number; s?: number; n?: number }> = ({ x, y, at, s = 1, n = 9 }) => {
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
      {puffs.map((c, i) => <circle key={`f${i}`} cx={c.cx} cy={c.cy} r={c.r} fill="#c9c2b4" />)}
      {puffs.map((c, i) => <circle key={`h${i}`} cx={c.cx - c.r * 0.25} cy={c.cy - c.r * 0.3} r={c.r * 0.45} fill="#ddd7cb" />)}
    </g>
  );
};

/** Glass shards flying out from (x,y) at `at` (the conservatories coming down). */
export const Shards: React.FC<{ x: number; y: number; at: number; n?: number }> = ({ x, y, at, n = 10 }) => {
  const f = useCurrentFrame();
  const lf = f - at;
  if (lf < 0 || lf > 18) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = -Math.PI * (0.1 + 0.8 * (i / (n - 1)));
        const v = 22 + (i % 3) * 8;
        const px = x + Math.cos(a) * v * lf, py = y + Math.sin(a) * v * lf + 1.4 * lf * lf;
        return <path key={i} transform={`translate(${px} ${py}) rotate(${lf * (20 + i * 7)})`} d="M -18 -10 L 20 -16 L 6 18 Z" fill="#cfe8ef" stroke={INK} strokeWidth={4} opacity={0.95} />;
      })}
    </g>
  );
};

/** Little "munch" ticks beside a chewing mouth, on 2s. */
export const Munch: React.FC<{ x: number; y: number; at?: number; s?: number }> = ({ x, y, at = 0, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at || Math.floor((f - at) / 4) % 2) return null;
  return (
    <g stroke={INK} strokeWidth={6 * s} strokeLinecap="round">
      <line x1={x} y1={y - 30 * s} x2={x + 26 * s} y2={y - 44 * s} />
      <line x1={x + 6 * s} y1={y} x2={x + 36 * s} y2={y} />
      <line x1={x} y1={y + 30 * s} x2={x + 26 * s} y2={y + 44 * s} />
    </g>
  );
};

/** Arrow sign on a post (e.g. "WEST WING →"), pops in at `at`. */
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

/** Wobble lines beside a nervous character (trembling), on 2s. */
export const Tremble: React.FC<{ x: number; y: number; at?: number; s?: number }> = ({ x, y, at = 0, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const o = Math.floor(f / 2) % 2 ? 6 : -6;
  return (
    <g stroke={INK} strokeWidth={7 * s} fill="none" strokeLinecap="round">
      <path d={`M ${x - 40 * s + o} ${y - 50 * s} q ${-24 * s} ${50 * s} 0 ${100 * s}`} />
      <path d={`M ${x - 72 * s + o} ${y - 30 * s} q ${-18 * s} ${30 * s} 0 ${60 * s}`} />
    </g>
  );
};

/** Tad Lincoln as an Act (his sheet caption was stripped from the drawing itself, so no clip is needed). */
export const TadAct: React.FC<React.ComponentProps<typeof Act>> = (p) => <Act {...p} />;

/** Excited hopping (whole drawing), |sin| bounce of `amp` px every `period` frames. */
export const Hop: React.FC<{ amp: number; period?: number; at?: number; children: React.ReactNode }> = ({ amp, period = 9, at = 0, children }) => {
  const f = useCurrentFrame();
  const dy = f >= at ? -Math.abs(Math.sin(((f - at) / period) * Math.PI)) * amp : 0;
  return <g transform={`translate(0 ${dy})`}>{children}</g>;
};

/** Chapter heading card (same look as WKit.DisasterCard) with a centred title that wraps for long titles. */
export const TitleCard: React.FC<{ n: number; title: string; at?: number; until?: number; size?: number }> = ({ n, title, at = 0, until, size = 124 }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  if (f < at || (until !== undefined && f >= until)) return null;
  const sh = "0 4px 18px rgba(0,0,0,0.6)";
  const s = interpolate(f - at, [0, 5], [1.25, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "rgba(0,0,0,0.68)", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
      <div style={{ transform: `scale(${s})`, display: "flex", flexDirection: "column", alignItems: "center", maxWidth: 1700 }}>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 52, color: "#f2c94c", textShadow: sh, letterSpacing: 6 }}>DISASTER Nº {n}</div>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: size, lineHeight: 1.05, color: "#fff", textShadow: sh, textTransform: "uppercase", marginTop: 6, textAlign: "center" }}>{title}</div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------------------------------------
// Round-2 fixes: plate-space helpers, clipped sheet drawings, desk, wrecking ball, button glow.
// ------------------------------------------------------------------------------------------------

/** Map plate coords (1920x1080 space of the unzoomed plate) to frame px for a `Plate zoom ox oy` framing. */
export const zp = (zoom: number, ox: number, oy: number) => ({
  x: (px: number) => ox + (px - ox) * zoom,
  y: (py: number) => oy + (py - oy) * zoom,
  s: (v: number) => v * zoom,
  poly: (pts: [number, number][]) => pts.map(([a, b]) => `${ox + (a - ox) * zoom},${oy + (b - oy) * zoom}`).join(" "),
});

/**
 * A WHOLE sheet drawing shown through a clip polygon in the drawing's own pixel space (to leave out a bundled prop:
 * TR's toy greenhouse, Quentin's oversized button plate). Breathing idle (feet registered), optional rock.
 * `ax` = drawing x that sits on screen x; the drawing's bottom (`hpx`) sits on y; `h` = on-screen height of hpx.
 * `recolor` = second clip polygon drawn through a hue-rotate filter (Van Buren's red curtain -> the room's gold).
 */
export const ClipV: React.FC<{ k: string; p: number; w: number; hpx: number; clip: string; ax: number; x: number; y: number; h: number; flip?: boolean;
  rock?: number; recolor?: { clip: string; hue: number; sat?: number; bright?: number }; at?: number; until?: number; shake?: number }> = ({ k, p, w, hpx, clip, ax, x, y, h, flip, rock = 0, recolor, at = 0, until, shake = 0 }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  const s = h / hpx;
  const seed = Math.abs(Math.round(x * 7 + y * 3)) % 97;
  const sy = 1 + Math.sin((f + seed) / 11) * 0.012;
  const rot = rock ? Math.sin(f * 0.9) * rock : 0;
  const dx = shake ? Math.sin(f * 2.3) * shake : 0;
  const id = `wh2-clipv-${k}-${p}-${Math.round(x)}`;
  const img = <SImg href={staticFile(`tg2/vp/${k}/${p}.png`)} x={0} y={0} width={w} height={hpx} />;
  return (
    <g transform={`translate(${x + dx} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s * sy}) translate(${-ax} ${-hpx})`}>
      <defs>
        <clipPath id={id}><polygon points={clip} /></clipPath>
        {recolor && <clipPath id={`${id}-rc`}><polygon points={recolor.clip} /></clipPath>}
        {recolor && <filter id={`${id}-f`}><feColorMatrix type="hueRotate" values={String(recolor.hue)} /><feColorMatrix type="saturate" values={String(recolor.sat ?? 1)} />
          <feComponentTransfer><feFuncR type="linear" slope={recolor.bright ?? 1} /><feFuncG type="linear" slope={recolor.bright ?? 1} /><feFuncB type="linear" slope={recolor.bright ?? 1} /></feComponentTransfer></filter>}
      </defs>
      <g clipPath={`url(#${id})`}>{img}</g>
      {recolor && <g clipPath={`url(#${id}-rc)`} filter={`url(#${id}-f)`}>{img}</g>}
    </g>
  );
};

/** Writing motion for a drawing at a desk: tiny rhythmic rock of the whole drawing about the paper (x,y). */
export const Writing: React.FC<{ x: number; y: number; at?: number; until?: number; children: React.ReactNode }> = ({ x, y, at = 0, until = 99999, children }) => {
  const f = useCurrentFrame();
  const on = f >= at && f < until;
  const r = on ? Math.sin(f * 0.8) * 0.7 + (Math.floor(f / 3) % 2 ? 0.25 : -0.25) : 0;
  const dx = on ? Math.sin(f * 0.8 + 1) * 3 : 0;
  return <g transform={`translate(${dx} 0) rotate(${r} ${x} ${y})`}>{children}</g>;
};

/** Lincoln's writing desk (walnut, ink outline, green baize top): top surface + front panel, in frame px. */
export const Desk: React.FC<{ far: number; near: number; x0: number; x1: number; inset?: number }> = ({ far, near, x0, x1, inset = 70 }) => (
  <g stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <path d={`M ${x0 + inset} ${far} L ${x1 - inset} ${far} L ${x1} ${near} L ${x0} ${near} Z`} fill="#6e3f22" />
    <path d={`M ${x0 + inset + 40} ${far + 12} L ${x1 - inset - 40} ${far + 12} L ${x1 - 34} ${near - 14} L ${x0 + 34} ${near - 14} Z`} fill="#3f6a45" strokeWidth={4} />
    <rect x={x0} y={near} width={x1 - x0} height={1100 - near} fill="#5a3219" />
    <rect x={x0 + 60} y={near + 26} width={(x1 - x0) / 2 - 90} height={70} rx={6} fill="#4a2814" strokeWidth={5} />
    <rect x={(x0 + x1) / 2 + 30} y={near + 26} width={(x1 - x0) / 2 - 90} height={70} rx={6} fill="#4a2814" strokeWidth={5} />
    <circle cx={(x0 + x1) / 4 + x0 / 2} cy={near + 61} r={9} fill="#c9a24a" strokeWidth={4} />
    <circle cx={((x0 + x1) / 2 + x1) / 2} cy={near + 61} r={9} fill="#c9a24a" strokeWidth={4} />
  </g>
);

/** Wrecking ball on a chain swinging in from the top-right into (hx,hy) at `hit`, then swinging back. */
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

/** A lit button: a warm glow ring that pops on at `at` (the elevator call button). */
export const ButtonGlow: React.FC<{ x: number; y: number; at: number; r?: number }> = ({ x, y, at, r = 16 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 4], [0.4, 1], CL);
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.4 * k} fill="#ffe27a" opacity={0.35} />
      <circle cx={x} cy={y} r={r} fill="#fff4b0" stroke={INK} strokeWidth={4} />
    </g>
  );
};
