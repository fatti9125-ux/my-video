import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { mouthAt } from "../Thanksgiving/LayerPuppet";
import { useShot } from "../Thanksgiving3/Kit";
import GEO from "./geo.json";
import { INK } from "./UKit";

/**
 * Motion graphics for the US States film, built from the user's reference clips (Agent Flappy style):
 *  - StateMap: the named state as a map in the film's flat painted style (mottled blue water, beige land with county
 *    lines, white coastline rings), a red pin dropping on the city, an optional red fill, and the state name as big
 *    white outlined text (shown whenever the VO names a state);
 *  - USMap: every state, the named ones filling red one by one;
 *  - Chart (whiteboard with a red zig-zag arrow drawing on), Bubble / Shout (typewriter speech bubble, spiky shout),
 *    Cap (white caps caption, hard on/off), Battle (game-style battle screen: HP bars, menu, dialogue box),
 *    Pointer (stick for Quill's presenter pose).
 */
type St = { name: string; d: string; c: string; box: [number, number, number, number]; cities: Record<string, [number, number]> };
const G = GEO as unknown as { states: Record<string, St>; us: Record<string, { d: string; c: [number, number] }> };
export const STATE = G.states;
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** mottled blue water (the references' map sea) */
export const Water: React.FC<{ id?: string; dim?: number }> = ({ id = "w", dim = 0 }) => (
  <g>
    <defs>
      <filter id={`${id}-blur`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={38} /></filter>
    </defs>
    <rect x={-200} y={-200} width={2320} height={1480} fill="#5d97c9" />
    <g filter={`url(#${id}-blur)`}>
      {Array.from({ length: 46 }, (_, i) => (
        <ellipse key={i} cx={rnd(i) * 2100 - 90} cy={rnd(i + 99) * 1260 - 90} rx={90 + rnd(i + 7) * 170} ry={60 + rnd(i + 13) * 120}
          fill={i % 3 === 0 ? "#4f88bd" : i % 3 === 1 ? "#77afdb" : "#6aa3d3"} opacity={0.85} />
      ))}
    </g>
    {Array.from({ length: 26 }, (_, i) => (
      <path key={`r${i}`} d={`M${rnd(i + 40) * 1920} ${rnd(i + 70) * 1080} q14 -7 28 0 q14 7 28 0`} fill="none" stroke="#a9d0ee" strokeWidth={3} strokeLinecap="round" opacity={0.55} />
    ))}
    {dim ? <rect x={-200} y={-200} width={2320} height={1480} fill="#0d1b2a" opacity={dim} /> : null}
  </g>
);

/** big white outlined title text (Montserrat 800, black stroke, drop shadow); pops letter-free in 6 f */
export const Title: React.FC<{ text: string; x?: number; y?: number; size?: number; at?: number; until?: number; color?: string; anchor?: "middle" | "start" | "end" }> =
  ({ text, x = 960, y = 150, size = 118, at = 0, until, color = "#ffffff", anchor = "middle" }) => {
    const f = useCurrentFrame();
    if (f < at || (until !== undefined && f >= until)) return null;
    const k = interpolate(f - at, [0, 3, 6], [0.4, 1.08, 1], { ...CL, easing: Easing.out(Easing.quad) });
    let fs = size;
    const est = text.length * size * 0.72;
    if (est > 1720) fs = (size * 1720) / est;
    return (
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <text x={6} y={8} textAnchor={anchor} dominantBaseline="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={fs} fill="#000" opacity={0.45} letterSpacing={2}>{text}</text>
        <text x={0} y={0} textAnchor={anchor} dominantBaseline="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={fs} fill={color} stroke="#111" strokeWidth={fs * 0.1} paintOrder="stroke" strokeLinejoin="round" letterSpacing={2}>{text}</text>
      </g>
    );
  };

/** HTML caption: white Montserrat caps, thin outline + shadow, hard on/off (dates bottom-centre, years top-centre) */
export const Cap: React.FC<{ text: string; at?: number; until?: number; pos?: "bottom" | "top" | "br" | "bl"; size?: number }> = ({ text, at = 0, until, pos = "bottom", size = 64 }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  const st: React.CSSProperties = { position: "absolute", fontFamily: MONTSERRAT, fontWeight: 800, fontSize: size, color: "#fff", letterSpacing: 1,
    WebkitTextStroke: `${Math.max(2, size * 0.05)}px #111`, paintOrder: "stroke fill", textShadow: "0 5px 0 rgba(0,0,0,0.55), 0 0 14px rgba(0,0,0,0.35)", whiteSpace: "nowrap" };
  if (pos === "bottom") Object.assign(st, { bottom: 70, left: 0, right: 0, textAlign: "center" });
  if (pos === "top") Object.assign(st, { top: 56, left: 0, right: 0, textAlign: "center" });
  if (pos === "br") Object.assign(st, { bottom: 70, right: 90, textAlign: "right" });
  if (pos === "bl") Object.assign(st, { bottom: 70, left: 90, textAlign: "left" });
  return <AbsoluteFill style={{ pointerEvents: "none" }}><div style={st}>{text}</div></AbsoluteFill>;
};

/** red map pin dropping in 8 f with a bounce, a pulsing ring under it */
export const Pin: React.FC<{ x: number; y: number; at?: number; s?: number; c?: string }> = ({ x, y, at = 0, s = 1, c = "#e0242b" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const lf = f - at;
  const dy = interpolate(lf, [0, 7, 10, 13], [-220, 0, -18, 0], { ...CL, easing: Easing.out(Easing.quad) });
  const ring = (lf % 30) / 30;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={0} rx={10 + ring * 46 * s} ry={(10 + ring * 46 * s) * 0.45} fill="none" stroke={c} strokeWidth={4} opacity={(1 - ring) * 0.9} />
      <ellipse cx={0} cy={2} rx={14 * s} ry={6 * s} fill="#000" opacity={0.3} />
      <g transform={`translate(0 ${dy}) scale(${s})`}>
        <path d="M0 0 C-8 -22 -30 -38 -30 -62 A30 30 0 0 1 30 -62 C30 -38 8 -22 0 0 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={0} cy={-63} r={11} fill="#fff" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** a state's map: fitted into a box, county lines, coast rings; optional red fill (cross-fade over 10 f) and pin */
export const StateShape: React.FC<{ st: string; cx?: number; cy?: number; w?: number; h?: number; fill?: string; fillAt?: number; at?: number;
  pin?: string; pinAt?: number; land?: string; children?: (p: (lonlat: [number, number]) => [number, number]) => React.ReactNode }> =
  ({ st, cx = 960, cy = 590, w = 1150, h = 760, fill = "#e0383d", fillAt, at = 0, pin, pinAt, land = "#f0e2bd" }) => {
    const f = useCurrentFrame();
    const S = STATE[st];
    if (!S) throw new Error(`no state ${st}`);
    const [x0, y0, x1, y1] = S.box;
    const k = Math.min(w / (x1 - x0), h / (y1 - y0));
    const ox = cx - ((x0 + x1) / 2) * k, oy = cy - ((y0 + y1) / 2) * k;
    const pop = interpolate(f - at, [0, 4, 8], [0.85, 1.03, 1], { ...CL, easing: Easing.out(Easing.quad) });
    const fa = fillAt === undefined ? 0 : interpolate(f - fillAt, [0, 10], [0, 1], CL);
    const pc = pin ? S.cities[pin] : undefined;
    return (
      <g transform={`translate(${cx} ${cy}) scale(${pop}) translate(${-cx} ${-cy})`}>
        <g transform={`translate(${ox} ${oy}) scale(${k})`}>
          {/* white coastline rings */}
          {[34, 22, 12].map((sw, i) => <path key={i} d={S.d} fill="none" stroke="#e8f4ff" strokeWidth={sw / k} opacity={0.22 + i * 0.18} strokeLinejoin="round" />)}
          <path d={S.d} fill={land} />
          {fa > 0 && <path d={S.d} fill={fill} opacity={fa * 0.85} />}
          <path d={S.c} fill="none" stroke="#ffffff" strokeWidth={2.4 / k} opacity={0.85} strokeLinejoin="round" />
          <path d={S.c} fill="none" stroke="#c7ae80" strokeWidth={1.1 / k} opacity={0.9} strokeLinejoin="round" />
          <path d={S.d} fill="none" stroke={INK} strokeWidth={5 / k} strokeLinejoin="round" />
        </g>
        {pc && <Pin x={ox + pc[0] * k} y={oy + pc[1] * k} at={pinAt ?? at + 8} />}
      </g>
    );
  };
/** screen position of a city on a StateShape drawn with the same box */
export const cityAt = (st: string, city: string, cx = 960, cy = 590, w = 1150, h = 760): [number, number] => {
  const S = STATE[st], [x0, y0, x1, y1] = S.box, k = Math.min(w / (x1 - x0), h / (y1 - y0));
  const c = S.cities[city];
  return [cx - ((x0 + x1) / 2) * k + c[0] * k, cy - ((y0 + y1) / 2) * k + c[1] * k];
};

/** whole US (Albers, fitted to 1920x1080); `red` states fill red from their frame; `hl` pulses one state */
export const USMap: React.FC<{ red?: [string, number][]; hl?: string; dim?: number; children?: React.ReactNode }> = ({ red = [], hl, dim = 0, children }) => {
  const f = useCurrentFrame();
  const R = new Map(red);
  return (
    <g>
      <Water id="us" dim={dim} />
      <g>
        {Object.entries(G.us).map(([ab, s]) => <path key={`r${ab}`} d={s.d} fill="none" stroke="#e8f4ff" strokeWidth={14} opacity={0.35} strokeLinejoin="round" />)}
        {Object.entries(G.us).map(([ab, s]) => {
          const t = R.get(ab);
          const a = t === undefined ? 0 : interpolate(f - t, [0, 6], [0, 1], CL);
          const pulse = hl === ab ? 0.5 + 0.5 * Math.sin(f / 5) : 0;
          return (
            <g key={ab}>
              <path d={s.d} fill="#f0e2bd" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
              {a > 0 && <path d={s.d} fill="#e0383d" opacity={a * 0.9} />}
              {pulse > 0 && <path d={s.d} fill="#e0383d" opacity={0.5 + pulse * 0.4} stroke="#fff" strokeWidth={4} />}
            </g>
          );
        })}
      </g>
      {children}
    </g>
  );
};
export const usCentroid = (ab: string) => G.us[ab].c;

/** full-frame state title card: map + pin + state name (+ optional date caption handled by the caller) */
export const StateCard: React.FC<{ st: string; at?: number; pin?: string; pinAt?: number; fillAt?: number; title?: string; titleY?: number; zoom?: boolean; children?: React.ReactNode }> =
  ({ st, at = 0, pin, pinAt, fillAt, title, titleY = 128, children }) => (
    <>
      <Water id={`sc-${st}`} />
      <StateShape st={st} at={at} pin={pin} pinAt={pinAt} fillAt={fillAt} cy={620} h={700} w={1250} />
      {children}
      <Title text={(title ?? STATE[st].name).toUpperCase()} y={titleY} at={at} />
    </>
  );

/** whiteboard chart on an easel: axes, grid, an optional label row, and a red zig-zag arrow drawing on in 12 f */
export const Chart: React.FC<{ x: number; y: number; w?: number; h?: number; pts: [number, number][]; at?: number; frames?: number; color?: string; labels?: string[]; title?: string }> =
  ({ x, y, w = 760, h = 520, pts, at = 0, frames = 14, color = "#e02424", labels, title }) => {
    const f = useCurrentFrame();
    const p = interpolate(f - at, [0, frames], [0, 1], { ...CL, easing: Easing.inOut(Easing.quad) });
    const X = (u: number) => x - w / 2 + 70 + u * (w - 120), Y = (v: number) => y + h / 2 - 60 - v * (h - 130);
    const P = pts.map(([u, v]) => [X(u), Y(v)] as [number, number]);
    const segL = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1]));
    const L = segL.reduce((a, b) => a + b, 0);
    let rem = p * L; const draw: [number, number][] = [P[0]];
    for (let i = 0; i < segL.length && rem > 0; i++) {
      const u = Math.min(1, rem / segL[i]); rem -= segL[i];
      draw.push([P[i][0] + (P[i + 1][0] - P[i][0]) * u, P[i][1] + (P[i + 1][1] - P[i][1]) * u]);
    }
    const e = draw[draw.length - 1], pe = draw[Math.max(0, draw.length - 2)];
    const ang = Math.atan2(e[1] - pe[1], e[0] - pe[0]) * 180 / Math.PI;
    return (
      <g>
        {/* easel legs */}
        <path d={`M${x - w * 0.32} ${y + h / 2} L${x - w * 0.42} ${y + h / 2 + 230} M${x + w * 0.32} ${y + h / 2} L${x + w * 0.42} ${y + h / 2 + 230} M${x} ${y + h / 2} L${x} ${y + h / 2 + 200}`} stroke="#8a6a3c" strokeWidth={14} strokeLinecap="round" />
        <rect x={x - w / 2 - 14} y={y - h / 2 - 14} width={w + 28} height={h + 28} rx={10} fill="#c9ccd1" stroke={INK} strokeWidth={6} />
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="#fbfbf7" stroke={INK} strokeWidth={3} />
        {[0.25, 0.5, 0.75].map((v) => <line key={v} x1={X(0)} x2={X(1)} y1={Y(v)} y2={Y(v)} stroke="#c9d6e3" strokeWidth={2} />)}
        <path d={`M${X(0)} ${Y(1.05)} L${X(0)} ${Y(0)} L${X(1.02)} ${Y(0)}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        {title && <text x={x} y={y - h / 2 + 46} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={34} fill={INK}>{title}</text>}
        {labels && labels.map((l, i) => <text key={i} x={X(pts[i]?.[0] ?? i / Math.max(1, labels.length - 1))} y={Y(0) + 40} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={26} fill={INK}>{l}</text>)}
        {p > 0 && <>
          <polyline points={draw.map((q) => q.join(",")).join(" ")} fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" />
          <polyline points={draw.map((q) => q.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
          <g transform={`translate(${e[0]} ${e[1]}) rotate(${ang})`}><path d="M18 0 L-16 -22 L-8 0 L-16 22 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>
        </>}
      </g>
    );
  };

/** speech bubble: pops in 4 f, typewriter text at ~15 chars/s; tail points to (tx, ty). Spiky = shout. */
export const Bubble: React.FC<{ x: number; y: number; w?: number; h?: number; text: string; at?: number; until?: number; tx: number; ty: number; spiky?: boolean; size?: number; cps?: number; red?: boolean }> =
  ({ x, y, w = 560, h = 170, text, at = 0, until, tx, ty, spiky, size = 44, cps = 15, red }) => {
    const f = useCurrentFrame();
    if (f < at || (until !== undefined && f >= until)) return null;
    const k = interpolate(f - at, [0, 2, 4], [0.3, 1.1, 1], { ...CL, easing: Easing.out(Easing.quad) });
    const n = Math.floor(((f - at) / 30) * cps * (spiky ? 1.6 : 1));
    const shown = text.slice(0, Math.max(1, n));
    const lines = wrap(shown, text, Math.floor(w / (size * 0.62)));
    let outline: string;
    if (spiky) {
      const N = 22; const pts: string[] = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2, r = i % 2 ? 0.92 : 1.18 + rnd(i) * 0.12;
        pts.push(`${(x + Math.cos(a) * (w / 2) * r).toFixed(1)},${(y + Math.sin(a) * (h / 2) * r).toFixed(1)}`);
      }
      outline = `M${pts.join(" L")} Z`;
    } else {
      outline = `M${x - w / 2 + 40} ${y - h / 2} H${x + w / 2 - 40} Q${x + w / 2} ${y - h / 2} ${x + w / 2} ${y - h / 2 + 40} V${y + h / 2 - 40} Q${x + w / 2} ${y + h / 2} ${x + w / 2 - 40} ${y + h / 2} H${x - w / 2 + 40} Q${x - w / 2} ${y + h / 2} ${x - w / 2} ${y + h / 2 - 40} V${y - h / 2 + 40} Q${x - w / 2} ${y - h / 2} ${x - w / 2 + 40} ${y - h / 2} Z`;
    }
    const bx = Math.max(x - w / 2 + 50, Math.min(x + w / 2 - 50, tx));
    const tail = `M${bx - 24} ${y + h / 2 - 6} L${tx} ${ty} L${bx + 24} ${y + h / 2 - 6} Z`;
    return (
      <g transform={`translate(${tx} ${ty}) scale(${k}) translate(${-tx} ${-ty})`}>
        <path d={tail} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={outline} fill={red ? "#fff2c2" : "#fff"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M${bx - 20} ${y + h / 2 - 9} L${bx + 20} ${y + h / 2 - 9}`} stroke="#fff" strokeWidth={10} />
        {lines.map((l, i) => <text key={i} x={x} y={y + (i - (lines.length - 1) / 2) * size * 1.12} textAnchor="middle" dominantBaseline="middle"
          fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={red ? "#c8161d" : INK}>{l}</text>)}
      </g>
    );
  };
/** wrap the shown prefix on the same line breaks as the full text (no re-flow while typing) */
const wrap = (shown: string, full: string, max: number) => {
  const words = full.split(" "); const lines: string[] = []; let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }
  if (cur) lines.push(cur);
  const out: string[] = []; let left = shown.length;
  for (const l of lines) { if (left <= 0) { out.push(""); continue; } out.push(l.slice(0, left)); left -= l.length + 1; }
  return out;
};

/** Quill's presenter pointer: a stick held in the wing tip of `speaking_facing_right` (pose canvas units, 512) */
export const Pointer: React.FC<{ a?: number; len?: number }> = ({ a = -38, len = 130 }) => {
  const f = useCurrentFrame();
  const wob = Math.sin(f / 9) * 3;
  return (
    <g transform={`translate(398 322) rotate(${a + wob})`}>
      <line x1={-6} y1={0} x2={len} y2={0} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={-6} y1={0} x2={len} y2={0} stroke="#b07c3e" strokeWidth={5} strokeLinecap="round" />
      <circle cx={len} cy={0} r={6} fill="#e02424" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** game-style battle screen (reference: Jackson vs DEBT). Fighters are drawn by the caller (left fighter at
 *  (520, 900), right at (1420, 560)); this draws the stage pads, HP boxes, menu and dialogue. */
export const Battle: React.FC<{ a: string; b: string; hpA: [number, number][]; hpB: [number, number][]; text: [number, string][]; menuAt?: number; menuUntil?: number; menuName?: string; children?: React.ReactNode }> =
  ({ a, b, hpA, hpB, text, menuAt, menuUntil = 99999, menuName, children }) => {
    const menu = menuAt !== undefined && useCurrentFrame() >= menuAt && useCurrentFrame() < menuUntil;
    const f = useCurrentFrame();
    const hp = (k: [number, number][]) => { let v = k[0][1]; for (let i = 1; i < k.length; i++) { const [t, x] = k[i]; if (f >= t) v = interpolate(f, [t, t + 14], [k[i - 1][1], x], CL); } return v; };
    const box = (x: number, y: number, name: string, v: number) => (
      <g transform={`translate(${x} ${y})`}>
        <rect x={0} y={0} width={600} height={130} rx={16} fill="#f8f4e3" stroke={INK} strokeWidth={6} />
        <text x={28} y={50} fontFamily={MONTSERRAT} fontWeight={800} fontSize={38} fill={INK}>{name}</text>
        <text x={28} y={104} fontFamily={MONTSERRAT} fontWeight={800} fontSize={28} fill="#c88a1c">HP</text>
        <rect x={80} y={82} width={480} height={28} rx={14} fill="#55555a" stroke={INK} strokeWidth={4} />
        <rect x={84} y={86} width={Math.max(0, 472 * v)} height={20} rx={10} fill={v > 0.5 ? "#3fbf5a" : v > 0.2 ? "#f0c02a" : "#e0383d"} />
      </g>
    );
    let line = ""; let lt = 0;
    for (const [t, s] of text) if (f >= t) { line = s; lt = t; }
    const shown = line.slice(0, Math.floor(((f - lt) / 30) * 26) + 1);
    return (
      <g>
        <rect x={0} y={0} width={1920} height={1080} fill="#cfe9c4" />
        <rect x={0} y={0} width={1920} height={520} fill="#bfe3f5" />
        <ellipse cx={1420} cy={600} rx={330} ry={70} fill="#9ccf7f" stroke="#6ea657" strokeWidth={6} />
        <ellipse cx={520} cy={930} rx={380} ry={80} fill="#9ccf7f" stroke="#6ea657" strokeWidth={6} />
        {children}
        {box(110, 80, b, hp(hpB))}
        {box(1210, 640, a, hp(hpA))}
        <rect x={40} y={800} width={1840} height={250} rx={20} fill="#3a4c66" stroke={INK} strokeWidth={8} />
        <rect x={62} y={822} width={menu ? 1040 : 1796} height={206} rx={12} fill="#f8f4e3" stroke="#c9b98a" strokeWidth={4} />
        <text x={104} y={900} fontFamily={MONTSERRAT} fontWeight={800} fontSize={50} fill={INK}>{shown.split("\n")[0]}</text>
        <text x={104} y={975} fontFamily={MONTSERRAT} fontWeight={800} fontSize={50} fill={INK}>{shown.split("\n")[1] ?? ""}</text>
        {menu && <g>
          <rect x={1120} y={822} width={738} height={206} rx={12} fill="#fff" stroke={INK} strokeWidth={5} />
          {["FIGHT", "BAG", menuName ?? "SWITCH", "RUN"].map((m, i) => <text key={m} x={1190 + (i % 2) * 340} y={900 + Math.floor(i / 2) * 82}
            fontFamily={MONTSERRAT} fontWeight={800} fontSize={44} fill={INK}>{m}</text>)}
          <path d={`M1160 ${886 + (Math.floor(f / 20) % 2 ? 0 : 0)} l18 -14 l0 28 Z`} fill={INK} />
        </g>}
      </g>
    );
  };

/** big 3D-ish block word (the battle screen's "DEBT" style): extruded, bobbing */
export const Block3D: React.FC<{ text: string; x: number; y: number; size?: number; c?: string }> = ({ text, x, y, size = 150, c = "#e0383d" }) => {
  const f = useCurrentFrame();
  const b = Math.sin(f / 10) * 8;
  return (
    <g transform={`translate(${x} ${y + b})`}>
      {Array.from({ length: 12 }, (_, i) => <text key={i} x={12 - i} y={14 - i} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill="#7a1418" stroke={INK} strokeWidth={i === 0 ? 8 : 0}>{text}</text>)}
      <text x={0} y={0} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill={c} stroke={INK} strokeWidth={6} paintOrder="stroke">{text}</text>
    </g>
  );
};

/** cartoon eyes + mouth composited on an archive portrait (reference: the Lincoln photo that talks) */
export const PhotoFace: React.FC<{ x: number; y: number; s?: number; talk?: [number, number]; angry?: boolean; look?: number }> = ({ x, y, s = 1, talk, angry, look = 0 }) => {
  const f = useCurrentFrame();
  const { offset, env } = useShot();
  const open = !!talk && f >= talk[0] && f < talk[1] && mouthAt(f, env ?? [], offset).open;
  const blink = (f % 97) < 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-46, 46].map((ex) => (
        <g key={ex}>
          <ellipse cx={ex} cy={0} rx={30} ry={blink ? 4 : 24} fill="#fff" stroke={INK} strokeWidth={5} />
          {!blink && <circle cx={ex + look * 10} cy={2} r={9} fill={INK} />}
          {angry && <path d={`M${ex - 34} ${ex < 0 ? -40 : -22} L${ex + 34} ${ex < 0 ? -22 : -40}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />}
        </g>
      ))}
      {open
        ? <g><path d="M-38 84 Q0 74 38 84 Q34 140 0 142 Q-34 140 -38 84 Z" fill="#3b1515" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={126} rx={18} ry={9} fill="#d9686a" /></g>
        : <path d={angry ? "M-34 100 Q0 84 34 100" : "M-32 96 Q0 108 32 96"} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />}
    </g>
  );
};

/** dark name card (references: shot darkened ~70 %, white caps name centred; hard on/off) */
export const NameCard: React.FC<{ name: string; at?: number; until?: number; y?: number }> = ({ name, at = 0, until, y = 540 }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(8,10,14,0.68)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: y - 60, textAlign: "center", fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 92, color: "#fff",
        letterSpacing: 2, textShadow: "0 6px 0 rgba(0,0,0,0.6)" }}>{name.toUpperCase()}</div>
    </AbsoluteFill>
  );
};
