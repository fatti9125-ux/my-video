import React from "react";
import { AbsoluteFill, Easing, interpolate, Series, staticFile, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { SImg, useExportMode } from "../Thanksgiving3/Kit";
import { V } from "../VP/VKit";

/**
 * "Every White House Disaster Explained" shared kit.
 * Art: the user's White House Disasters pack (public/whd/bg, sheets cut into public/tg2/vp/wh_*).
 * Quill is ALWAYS the original Thanksgiving Quill (Kit.Quill), never the pack's owl (wh_pack_owl).
 */

export const BGS = {
  north: "01_White_House_North_Day",
  burning: "02_White_House_1814_Burning",
  ruins: "03_White_House_1814_Ruins",
  rebuild: "04_White_House_Rebuilding",
  dining: "05_Dining_Room_1814",
  storm: "06_Washington_Storm_1814",
  capitol1829: "07_Capitol_Steps_1829",
  eastRoom: "08_East_Room_Empty",
  southLawn: "09_South_Lawn_Day",
  southLawnNight: "10_South_Lawn_Night",
  conservatories: "11_Conservatories_1902",
  westWing1902: "12_Temporary_West_Wing_1902",
  elevatorHall: "13_Upstairs_Elevator_Hall",
  sickroom: "14_Archie_Sickroom",
  westWingFire: "15_West_Wing_Fire_1929",
  pianoCutaway: "16_Piano_Floor_Cutaway_1948",
  gutted: "17_Gutted_Steel_Interior_1950",
  blairHouse: "18_Blair_House_Street",
  roofSolar: "19_White_House_Roof_Solar",
  unityRoof: "20_Unity_College_Roof",
  fence: "21_Pennsylvania_Avenue_Fence",
  phoneCubby: "22_Phone_Cubby_Vestibule",
  eastWingBefore: "23_East_Wing_Before",
  eastWingDemolition: "24_East_Wing_Demolition",
  studio: "25_Quill_Studio",
  nightRadar: "26_Night_Sky_Radar",
} as const;
export type BgName = keyof typeof BGS;

/**
 * Painted plate from the pack (1672x941 JPEG, 16:9) filling the 1920x1080 frame.
 * `grade`: mood by grade and light (spec §4): "night" cool blue, "dusk", "warm" candle/lamp, "smoke".
 * `zoom`/`ox`/`oy`: frame a region of the plate (a closer shot of the same place) without a new plate.
 */
export const Plate: React.FC<{ n: BgName; grade?: "night" | "dusk" | "warm" | "smoke" | "sepia"; zoom?: number; ox?: number; oy?: number; flip?: boolean }> = ({ n, grade, zoom = 1, ox = 960, oy = 540, flip }) => {
  const w = 1920 * zoom, h = 1080 * zoom;
  const x = ox - ox * zoom, y = oy - oy * zoom;
  return (
    <g>
      <g transform={flip ? "translate(1920 0) scale(-1 1)" : undefined}>
        <SImg href={staticFile(`whd/bg/${BGS[n]}.jpg`)} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" />
      </g>
      {/* plain tinted overlays (CSS blend modes do not apply reliably inside the SVG in the renderer) */}
      {grade === "night" && <><rect width={1920} height={1080} fill="#0c1636" opacity={0.5} /><rect width={1920} height={1080} fill="#3b5aa8" opacity={0.12} /></>}
      {grade === "dusk" && <rect width={1920} height={1080} fill="#7a3410" opacity={0.28} />}
      {grade === "warm" && <rect width={1920} height={1080} fill="#d88a2a" opacity={0.16} />}
      {grade === "smoke" && <rect width={1920} height={1080} fill="#2e2620" opacity={0.38} />}
      {grade === "sepia" && <><rect width={1920} height={1080} fill="#d8c29a" opacity={0.45} /><rect width={1920} height={1080} fill="#5a3e1e" opacity={0.18} /></>}
    </g>
  );
};

/**
 * FOREGROUND MATTE from the plate itself: the same plate (same n/zoom/ox/oy/grade/flip as the shot's Plate) drawn
 * again AFTER the characters, clipped to `clip` (SVG polygon points in frame px). Use it to seat characters in
 * the room's OWN chairs at the room's OWN table (the table edge / chair backs in front of them), to stand them
 * behind a hedge, railing or desk, or to put someone in a doorway. Never add a second table or chair from a
 * sheet pose on top of a painted one.
 */
export const PlateFG: React.FC<React.ComponentProps<typeof Plate> & { clip: string; id: string }> = ({ clip, id, ...pl }) => (
  <g>
    <defs><clipPath id={`pfg-${id}`}><polygon points={clip} /></clipPath></defs>
    <g clipPath={`url(#pfg-${id})`}><Plate {...pl} /></g>
  </g>
);

/** A part cut from a pack sheet: `k` = sheet key (e.g. "wh_props_1814"), `p` = part number. Feet/bottom at x,y. */
export const P: React.FC<{ k: string; p: number; x: number; y: number; h: number; flip?: boolean; at?: number; until?: number; enter?: { from: "left" | "right" | "bottom" | "top"; frames: number; dist?: number }; stress?: boolean; shake?: number; drop?: { frames: number; height: number }; children?: React.ReactNode }> = ({ k, p, ...rest }) => <V c={k} p={p} {...rest} />;

/** Pop-in (scale 0 -> 1 over 11 f on an S-curve, spec §8) for a prop or icon, centred at x,y. */
export const PopP: React.FC<{ k: string; p: number; x: number; y: number; h: number; at: number; until?: number; rot?: number }> = ({ k, p, x, y, h, at, until, rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f >= until)) return null;
  const s = interpolate(f - at, [0, 11], [0, 1], { extrapolateRight: "clamp", easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(${-x} ${-y})`}><V c={k} p={p} x={x} y={y + h / 2} h={h} /></g>;
};

const NEEDLE_BASE: [number, number] = [105.7, 386.3]; // pivot in needle sprite px (708x494)
const NEEDLE_ANGLE = 57.6;                           // the drawn needle points 57.6° clockwise from up
const DIAL_HUB: [number, number] = [1029.3, 818.1];  // hub in dial sprite px (2057x906)

/**
 * THE WHITE HOUSE DAMAGE METER (the film's running gag). Dial (pack wh_meter/0), needle (wh_meter/1)
 * swinging from 0 to `score` over 14 f with an overshoot, then a 2-frame tremble; score tile (wh_meter
 * digit tiles) pops 6 f after the needle lands. `over`: the needle slams past 10 and rattles (Smell Meter:
 * off the chart). `title` replaces the DAMAGE plate with a text plate (e.g. "SMELL METER").
 * x,y = centre of the dial's hub; w = dial width.
 */
export const Meter: React.FC<{ x: number; y: number; w: number; score: number; at?: number; over?: boolean; title?: string; from?: number; tile?: boolean }> = ({ x, y, w, score, at = 0, over, title, from = 0, tile = true }) => {
  const f = useCurrentFrame();
  const k = w / 2057;
  const lf = f - at;
  const target = over ? 11.6 : score;
  let v = from + (target - from) * interpolate(lf, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  if (lf >= 14) v = target + (over ? Math.sin(lf * 2.1) * 0.35 : (lf < 18 ? Math.sin(lf * 3) * 0.08 : 0));
  const ang = -90 + v * 18;                       // 0 -> left (-90°), 10 -> right (+90°)
  const nl = w * 0.36;                            // needle length on screen
  const nk = nl / 708;
  const digit = Math.max(0, Math.min(10, Math.round(score)));
  const tf = lf - 20;
  const ts = interpolate(tf, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  return (
    <g>
      <SImg href={staticFile("tg2/vp/wh_meter/0.png")} x={x - DIAL_HUB[0] * k} y={y - DIAL_HUB[1] * k} width={2057 * k} height={906 * k} />
      <g transform={`translate(${x} ${y}) rotate(${ang - NEEDLE_ANGLE}) scale(${nk}) translate(${-NEEDLE_BASE[0]} ${-NEEDLE_BASE[1]})`}>
        <SImg href={staticFile("tg2/vp/wh_meter/1.png")} x={0} y={0} width={708} height={494} />
      </g>
      {title ? (
        <g transform={`translate(${x} ${y + w * 0.13})`}>
          <rect x={-w * 0.36} y={-w * 0.055} width={w * 0.72} height={w * 0.11} rx={w * 0.02} fill="#e3c792" stroke="#2b2119" strokeWidth={w * 0.006} />
          <text x={0} y={w * 0.032} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={w * 0.075} fill="#1d1712">{title}</text>
        </g>
      ) : (
        <SImg href={staticFile("tg2/vp/wh_meter/13.png")} x={x - w * 0.37} y={y + w * 0.06} width={w * 0.74} height={w * 0.74 * 378 / 1534} />
      )}
      {tile && !over && tf >= 0 && (
        <g transform={`translate(${x + w * 0.5} ${y - w * 0.08}) scale(${ts})`}>
          <SImg href={staticFile(`tg2/vp/wh_meter/${2 + digit}.png`)} x={-w * 0.07} y={-w * 0.07} width={w * 0.14} height={w * 0.14} preserveAspectRatio="xMidYMid meet" />
        </g>
      )}
      {over && lf >= 14 && (
        <g transform={`translate(${x + w * 0.42} ${y - w * 0.32}) rotate(-8)`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={w * 0.07} fill="#d62828" stroke="#fff" strokeWidth={w * 0.008} paintOrder="stroke">OFF THE CHART</text>
        </g>
      )}
    </g>
  );
};

/** Flames on 2s (fire flickers every other frame, spec §9). x,y = base centre. */
export const Flames: React.FC<{ x: number; y: number; s?: number; at?: number; seed?: number }> = ({ x, y, s = 1, at = 0, seed = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const st = Math.floor((f + seed) / 2) % 3;
  const grow = interpolate(f - at, [0, 8], [0.3, 1], { extrapolateRight: "clamp" });
  const tips = [[0, -150, -30, -90, 30, -100], [0, -170, -40, -80, 26, -120], [0, -140, -24, -110, 40, -84]][st];
  const d = (k: number) => `M ${-60 * k} 0 Q ${-70 * k} ${-60 * k} ${tips[2] * k} ${tips[3] * k} Q ${-10 * k} ${-70 * k} ${tips[0] * k} ${tips[1] * k} Q ${12 * k} ${-60 * k} ${tips[4] * k} ${tips[5] * k} Q ${70 * k} ${-50 * k} ${60 * k} 0 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * grow})`}>
      <path d={d(1)} fill="#f0782a" stroke="#1d1712" strokeWidth={6} />
      <path d={d(0.6)} fill="#ffd24a" />
    </g>
  );
};

/** Drifting smoke puffs (dark), looping. */
export const Smoke: React.FC<{ x: number; y: number; s?: number; at?: number; color?: string; n?: number }> = ({ x, y, s = 1, at = 0, color = "#3a3532", n = 5 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <g opacity={interpolate(f - at, [0, 10], [0, 0.75], { extrapolateRight: "clamp" })}>
      {Array.from({ length: n }, (_, i) => {
        const ph = ((f - at) / 70 + i / n) % 1;
        return <circle key={i} cx={x + Math.sin(i * 2.3 + ph * 3) * 40 * s + ph * 120 * s} cy={y - ph * 380 * s} r={(50 + ph * 90) * s} fill={color} opacity={1 - ph} />;
      })}
    </g>
  );
};

/** Wavy stink lines rising (cheese, smell), green, looping. */
export const Stink: React.FC<{ x: number; y: number; s?: number; at?: number; n?: number }> = ({ x, y, s = 1, at = 0, n = 3 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <g fill="none" stroke="#7e9a3a" strokeWidth={10 * s} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const ph = ((f - at) / 40 + i / n) % 1;
        const xx = x + (i - (n - 1) / 2) * 70 * s, yy = y - ph * 120 * s;
        return <path key={i} opacity={1 - ph} d={`M ${xx} ${yy} q ${18 * s} ${-25 * s} 0 ${-50 * s} q ${-18 * s} ${-25 * s} 0 ${-50 * s} q ${18 * s} ${-25 * s} 0 ${-50 * s}`} />;
      })}
    </g>
  );
};

/** Wind / rain streaks across the frame (the 1814 storm). */
const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/**
 * Proper rain (animated on 1s): three depth layers of slanted streaks (far: many, thin, short, faint, slow;
 * near: few, thick, long, fast), each drop falling continuously with wind slant `dir`, plus splash rings popping
 * on the ground band (`groundY`..1080) and a cool wet grade. Draw it OVER the characters so they stand in it.
 */
export const Rain: React.FC<{ at?: number; dir?: number; heavy?: number; groundY?: number; splash?: boolean }> = ({ at = 0, dir = 1, heavy = 1, groundY = 820, splash = true }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const lf = f - at;
  const layers = [
    { n: 150, len: 34, w: 1.6, sp: 46, op: 0.34, col: "#b9c6d8" },
    { n: 90, len: 58, w: 2.4, sp: 70, op: 0.48, col: "#d6dfeb" },
    { n: 34, len: 96, w: 3.6, sp: 104, op: 0.6, col: "#eef3fa" },
  ];
  const slant = 0.32 * dir;
  return (
    <g>
      <rect width={1920} height={1080} fill="#1c2a44" opacity={0.16} />
      {layers.map((L, li) => Array.from({ length: Math.round(L.n * heavy) }, (_, i) => {
        const span = 1080 + 260;
        const y = ((rnd(i, li) * span + lf * L.sp) % span) - 130;
        const x = rnd(i, li + 7) * 2300 - 190 - (y + 130) * slant;
        return <line key={`r${li}-${i}`} x1={x} y1={y} x2={x - L.len * slant} y2={y + L.len} stroke={L.col} strokeWidth={L.w} strokeLinecap="round" opacity={L.op} />;
      }))}
      {splash && Array.from({ length: Math.round(26 * heavy) }, (_, i) => {
        const per = 9 + Math.floor(rnd(i, 3) * 6);
        const ph = (lf + Math.floor(rnd(i, 4) * per)) % per;
        const cyc = Math.floor((lf + Math.floor(rnd(i, 4) * per)) / per);
        const x = rnd(i * 13 + cyc, 5) * 1920;
        const y = groundY + rnd(i * 7 + cyc, 6) * (1080 - groundY);
        const k = ph / per, r = 6 + k * 22 * (0.6 + (y - groundY) / 600);
        return <ellipse key={`s${i}`} cx={x} cy={y} rx={r} ry={r * 0.3} fill="none" stroke="#e6edf6" strokeWidth={2} opacity={0.55 * (1 - k)} />;
      })}
    </g>
  );
};

export const Storm: React.FC<{ at?: number; dir?: number; rain?: boolean; strength?: number; groundY?: number }> = ({ at = 0, dir = 1, rain = true, strength = 1, groundY }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const lf = f - at;
  return (
    <g>
      {rain && <Rain at={at} dir={dir} heavy={strength} groundY={groundY} />}
      {Array.from({ length: 6 }, (_, i) => {
        const yy = 180 + i * 140;
        const xx = (((lf * 60 * strength + i * 410) % 2600) - 340) * dir + (dir < 0 ? 1920 : 0);
        return <path key={`w${i}`} d={`M ${xx} ${yy} q ${120 * dir} -30 ${240 * dir} 0 t ${240 * dir} 0`} stroke="#eef2f8" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Bottom-left "DISASTER Nº" title card over the dimmed plate (chapter heading, spec §0 rule 6). */
export const DisasterCard: React.FC<{ n: number; title: string; at?: number; until?: number }> = ({ n, title, at = 0, until }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  if (f < at || (until !== undefined && f >= until)) return null;
  const sh = "0 4px 18px rgba(0,0,0,0.6)";
  const lf = f - at;
  const s = interpolate(lf, [0, 5], [1.25, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "rgba(0,0,0,0.68)", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
      <div style={{ transform: `scale(${s})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 52, color: "#f2c94c", textShadow: sh, letterSpacing: 6 }}>DISASTER Nº {n}</div>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: Math.min(124, Math.round(1700 / (title.length * 0.74))), color: "#fff", textShadow: sh, textTransform: "uppercase", marginTop: 6, whiteSpace: "nowrap" }}>{title}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Plays parts back to back (first 5 minutes: WH1 + WH2). */
export const Chain: React.FC<{ parts: { C: React.FC; dur: number }[] }> = ({ parts }) => (
  <Series>{parts.map(({ C, dur }, i) => <Series.Sequence key={i} durationInFrames={dur}><C /></Series.Sequence>)}</Series>
);

/**
 * KEYFRAMED CAMERA (round 4: "zoom in on the face / the action, like a close-up, in every scene").
 * `keys`: camera states in frame px of the shot's own 1920x1080 picture: at frame `at` the camera moves to zoom `z`
 * centred on (x, y) over `f` frames (default 8, ease-out = the reference's 4-12 f emphasis push; use 14-24 for a
 * slower reveal, 1 for a hard re-frame cut). keys[0] is the opening framing (at 0). The view is clamped so the
 * picture always fills the frame. `drift`: slow ambient push across the shot (every shot moves). `shake`: impact
 * shakes [at, frames, px]. Keep captions / stamps / cards OUTSIDE CamK so text never scales with the picture.
 * Close-ups: z 1.6-2.2 on a face (centre ~0.12 h below the top of the head), 1.3-1.6 for a two-shot / face+prop.
 */
export type CK = { at: number; z: number; x?: number; y?: number; f?: number; ease?: "out" | "inOut" };
export const CamK: React.FC<{ dur: number; keys: CK[]; drift?: number; shake?: [number, number, number][]; children: React.ReactNode }> =
  ({ dur, keys, drift = 0.035, shake = [], children }) => {
    const fr = useCurrentFrame();
    const xm = useExportMode();
    if (xm !== "normal") return <AbsoluteFill>{children}</AbsoluteFill>;
    const ks = [...keys].sort((a, b) => a.at - b.at).map((k) => ({ x: 960, y: 540, f: 8, ...k }));
    let cur = { z: ks[0].z, x: ks[0].x, y: ks[0].y };
    for (let i = 1; i < ks.length; i++) {
      const k = ks[i];
      if (fr < k.at) break;
      const e = k.ease === "inOut" ? Easing.inOut(Easing.cubic) : Easing.out(Easing.cubic);
      const p = k.f <= 1 ? 1 : interpolate(fr, [k.at, k.at + k.f], [0, 1], { extrapolateRight: "clamp", easing: e });
      cur = { z: cur.z + (k.z - cur.z) * p, x: cur.x + (k.x - cur.x) * p, y: cur.y + (k.y - cur.y) * p };
    }
    const z = Math.max(1, cur.z * (1 + drift * Math.min(1, fr / Math.max(1, dur))));
    let tx = 960 - cur.x * z, ty = 540 - cur.y * z;
    tx = Math.min(0, Math.max(1920 - 1920 * z, tx));
    ty = Math.min(0, Math.max(1080 - 1080 * z, ty));
    for (const [at, n, amp] of shake) {
      if (fr >= at && fr < at + n) {
        const d = 1 - (fr - at) / n;
        tx += Math.sin(fr * 2.7 + at) * amp * d; ty += Math.cos(fr * 3.3 + at) * amp * d * 0.7;
      }
    }
    // shake may expose an edge: overscan by the shake amplitude
    const os = shake.length ? 1 + (2 * Math.max(...shake.map((s) => s[2]))) / 1080 : 1;
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: "0 0" }}>
          <AbsoluteFill style={{ transform: os > 1 ? `scale(${os})` : undefined, transformOrigin: "50% 50%" }}>{children}</AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  };
