import React from "react";
import { useCurrentFrame } from "remotion";
import { Quill as Q0 } from "../Thanksgiving3/Kit";
import { useShot } from "../Thanksgiving3/Kit";
import { BlinkCtx, blinkState, closedAt, hash, whoIs } from "./acting";

/** Quill's own eyes, measured on each pose in its 512-unit space: e = pupils [x, y, rx, ry, tilt], l = lens circles that stay in front, flat = lid line (half-shut pose) */
const G: Record<string, { e: [number, number, number, number, number][]; l: [number, number, number][]; flat?: number; still?: boolean }> = {
  speaking_facing_right: { e: [[226.5, 258, 8.2, 11, -6], [291.8, 251, 8, 10.8, -6]], l: [[237.7, 281.5, 15.6], [285.5, 274.8, 15.2]] },
  nervous_side_glance: { e: [[247, 251.5, 7.8, 10.6, 0], [311, 248.5, 7.8, 10.8, 0]], l: [[246, 279.5, 15.6], [297.5, 279.5, 15.6]] },
  scoreboard_facing_left: { e: [[199.6, 251, 7.8, 11, 6], [263.2, 263.6, 7.8, 11, 6]], l: [[204.5, 274, 15.8], [250, 283.5, 15.8]] },
  deadpan_wings_folded: { e: [[223.4, 253, 10.8, 14.5, 0], [292.6, 253, 10.8, 14.5, 0]], l: [[233.5, 277.5, 15.8], [284, 277.5, 15.8]], flat: 250 },
  pardon_plea: { e: [[227, 248.5, 15, 17, 0], [292, 248.5, 15, 17, 0]], l: [[234.5, 277.5, 15.4], [285, 277.5, 15.4]], still: true },
};
const CREAM = "#fde4d4";
const Eyes: React.FC<{ pose: string; seed: number }> = ({ pose, seed }) => {
  const f = useCurrentFrame(), { stress, offset } = useShot(), g = G[pose], plan = React.useContext(BlinkCtx)?.m.get("Quill");
  if (!g) return null;
  const c = plan ? blinkState(f, plan) : closedAt(f + Math.round(offset * 30), whoIs("Quill")); let pulse = 0; for (const s of stress ?? []) { const d = (f / 30 + offset - s) * 30; if (d > -1 && d < 9) pulse = Math.max(pulse, d < 2 ? (d + 1) / 3 : 1 - (d - 2) / 7); }
  // glances: mostly at the scene, now and then to the viewer or down over the glasses
  const L = 41, i = Math.floor((f + seed) / L), T = (n: number): [number, number] => { const r = hash(n, seed); return r < 0.4 ? [0, 0] : r < 0.65 ? [5, 0] : r < 0.88 ? [-5.5, 0] : [1, -3.5]; }, a = T(i - 1), b = T(i), u = Math.min(1, ((f + seed) % L) / 2);
  const dx = a[0] + (b[0] - a[0]) * u, dy = g.flat ? 0 : a[1] + (b[1] - a[1]) * u, s = 1 + 0.16 * pulse;
  if (g.still && !c) return null;
  const id = `qe-${pose}-${seed}`;
  return (
    <g>
      <mask id={id} maskUnits="userSpaceOnUse" x={150} y={200} width={220} height={120}><rect x={150} y={g.flat ? g.flat + 2.4 : 200} width={220} height={120} fill="#fff" />{g.l.map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} fill="#000" />)}</mask>
      <g mask={`url(#${id})`}>
        {g.e.map(([x, y, rx, ry, t], k) => <ellipse key={k} cx={x} cy={y} rx={rx + 2.2} ry={ry + 2.4} transform={`rotate(${t} ${x} ${y})`} fill={CREAM} />)}
        {c < 2 ? g.e.map(([x, y, rx, ry, t], k) => <ellipse key={`p${k}`} cx={x + dx} cy={y + dy + (c ? ry * 0.3 : 0)} rx={rx * s} ry={ry * (c ? 0.5 : s)} transform={`rotate(${t} ${x} ${y})`} fill="#050404" />)
          : g.e.map(([x, y0, rx, ry], k) => { const y = y0 + (g.flat ? 3 : 0); return <path key={`l${k}`} d={`M ${x - Math.max(10, rx * 1.05)} ${y + ry * 0.05} Q ${x} ${y + Math.max(9, ry * 0.7)} ${x + Math.max(10, rx * 1.05)} ${y + ry * 0.05}`} fill="none" stroke="#050404" strokeWidth={4.8} strokeLinecap="round" />; })}
      </g>
    </g>);
};
/** Quill: narrates (lip-sync) unless talk={false}; blinks, glances, widens his eyes and works with his whole body: leans into a stressed word, rocks from foot to foot, hops when a new pose lands (popAt) */
export const Q: React.FC<Omit<React.ComponentProps<typeof Q0>, "talk"> & { talk?: boolean; popAt?: number }> = ({ talk = true, popAt, ...p }) => {
  const f = useCurrentFrame(), { stress, offset } = useShot(), seed = Math.abs(Math.round(p.x)) % 47; let e = 0; if (talk) for (const s of stress ?? []) { const d = (f / 30 + offset - s) * 30; if (d > -3 && d < 12) e = Math.max(e, d < 1 ? (d + 3) / 4 : 1 - (d - 1) / 11); }
  const L = 52, i = Math.floor((f + seed) / L), h = (n: number) => hash(n, seed) * 2 - 1, u = Math.min(1, ((f + seed) % L) / 9), v = u * u * (3 - 2 * u), rock = h(i - 1) + (h(i) - h(i - 1)) * v;
  const n = popAt === undefined ? 99 : f - popAt, sq = n >= 0 && n < 7 ? [0.93, 0.98, 1.06, 1.05, 1.02, 0.99, 1][n] : 1, hop = n >= 0 && n < 7 ? [0, -10, -30, -22, -6, 3, 0][n] : 0, s = p.flip ? -1 : 1;
  return <g transform={`translate(0 ${hop}) rotate(${(rock * 1.8 + e * 2.6) * s} ${p.x} ${p.y}) translate(${p.x} ${p.y}) scale(${(2 - sq) * (1 + e * 0.012)} ${sq * (1 - e * 0.018)}) translate(${-p.x} ${-p.y})`}><Q0 talk={talk} {...p}><Eyes pose={p.pose} seed={seed} />{p.children}</Q0></g>;
};
