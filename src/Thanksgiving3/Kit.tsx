import React, { createContext, useContext, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { MONTSERRAT, OSWALD } from "../fonts";
import { mouthAt } from "../Thanksgiving/LayerPuppet";
import META from "./sprites.json";
import RIG from "./rig.json";
import VO from "./vo.json";
import ARCHIVES from "./archives.json";
import VPMETA from "./vp_sprites.json";
import VPRIG from "../VP/vprig.json";
import QBEAK from "./quill_beak.json";
import HDM from "./hd_manifest.json";
import VECM from "./vec_manifest.json";

/**
 * Toolkit for the pose-swap character pack (public/tg2), built to references/style-bible.md.
 * Characters are whole-pose sprites: performance = pose swaps timed to the motivating word,
 * feet registered, and a short torso rise-and-settle on stressed VO beats (Scene_Guide.md).
 */
const M = { ...(META as unknown as Record<string, number[]>), ...(VPMETA as unknown as Record<string, number[]>) };
const ENV = (VO as { env: number[] }).env;
const STRESS = (VO as { stress: number[] }).stress;
const INK = "#1d1712";
/** Built-in SFX (style bible §10: one quiet SFX on each graphic beat, landing on its frame). */
export const Sfx: React.FC<{ at: number; name: string; vol: number }> = ({ at, name, vol }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={45} layout="none"><Audio src={staticFile(`tg2/sfx/${name}.wav`)} volume={vol} /></Sequence>
);
const FPS = 30;

/** Per-shot timing context: `offset` = global VO seconds at the shot's frame 0. */
export const ShotCtx = createContext<{ offset: number; env?: number[]; stress?: number[]; sfx?: [number, string, number?][] }>({ offset: 0 });
export const useShot = () => useContext(ShotCtx);

/** Layer-pass rendering for the After Effects export: "bg" = backgrounds/graphics plates only,
 *  "fx" = transparent overlay of the drawn FX/graphics only. Characters, captions, labels and
 *  camera moves are rebuilt natively in AE, so here they are hidden / unmoved. */
export const ExportMode = createContext<"normal" | "bg" | "fx">("normal");
export const useExportMode = () => useContext(ExportMode);

/** Automatic SFX for a visual event (pop-ins, tags, drops, entrances, notes): plays at `at` unless the
 *  shot already has an explicit sfx within ±5 frames (so nothing doubles). Quiet: ≤0.12. */
const AutoSfx: React.FC<{ at: number; name: string; vol: number }> = ({ at, name, vol }) => {
  const { sfx } = useShot();
  if ((sfx ?? []).some(([f]) => Math.abs(f - at) <= 5)) return null;
  return <Sfx at={at} name={name} vol={vol} />;
};

/**
 * SVG <image> that HOLDS THE RENDER until the bitmap (and any `also` bitmaps, e.g. its blink drawing) has
 * loaded. Plain <image> is not awaited by Remotion, so a frame could be captured before a newly swapped
 * pose/expression/blink PNG arrived (characters flickering or missing). Remount per href (key={href}).
 */
const LOADED = new Set<string>();
/** 2x crisp copies of character art (scripts/hd_chars.sh): same drawing box, sharper pixels for 4K. */
const HD = new Set<string>(HDM as string[]);
/** Vector copies (scripts/vec_chars.sh: traced ink + silhouette over a smooth fill) — crisp at any zoom, preferred. */
const VEC = new Set<string>(VECM as string[]);
const hdUrl = (u: string) => {
  const i = u.indexOf("/tg2/");
  if (i < 0) return u;
  const rel = u.slice(i + 5);
  if (VEC.has(rel)) return `${u.slice(0, i)}/tg2/vec/${rel.replace(/\.png$/, ".svg")}`;
  return HD.has(rel) ? `${u.slice(0, i)}/tg2/hd/${rel}` : u;
};
type SImgProps = React.SVGProps<SVGImageElement> & { href: string; also?: string[] };
/** Always remounts when the file changes: with a constant key the hold below never ran for the new file, and a frame kept the OLD face. */
export const SImg: React.FC<SImgProps> = (p) => <SImgHeld {...p} key={p.href} />;
const SImgHeld: React.FC<SImgProps> = ({ href: href0, also: also0 = [], ...rest }) => {
  const href = hdUrl(href0);
  const also = also0.map(hdUrl);
  // Hold the frame until (a) every new URL is fully decoded and (b) THIS <image> element has loaded and painted.
  // (b) matters even for cached URLs: a freshly mounted <image> (an expression swap) could be captured blank for
  // one frame (VPD5 f3895: Clinton's body vanished, only the rig legs showed).
  const [st] = useState(() => {
    if (typeof window === "undefined") return null;
    const need = [href, ...also].filter((u) => !LOADED.has(u));
    const h = delayRender(`image ${href}`);
    const s = { left: need.length + 1, released: false, el: () => {} };
    const done = () => {
      if (--s.left > 0 || s.released) return;
      s.released = true;
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => continueRender(h), 20)));
    };
    s.el = done;
    for (const u of need) {
      const im = new Image();
      // onload is not enough: a big bitmap can still be mid-decode and get captured half-painted (top rows only).
      const ok = () => { LOADED.add(u); done(); };
      im.onload = () => { im.decode().then(ok, ok); };
      im.onerror = ok;
      im.src = u;
    }
    // never hang a render on a load event that doesn't come
    setTimeout(() => { if (!s.released) { s.released = true; continueRender(h); } }, 8000);
    return s;
  });
  const fired = React.useRef(false);
  const onEl = () => { if (!fired.current && st) { fired.current = true; st.el(); } };
  return <image href={href} onLoad={onEl} onError={onEl} {...rest} />;
};

const src = (key: string) => (key.startsWith("OLD/") ? `thanksgiving/${key.slice(4)}.png` : `tg2/${key}.png`);

/** Rise-and-settle pulse (0..1) around the nearest stressed beat: up 3 f, settle 4 f. */
const stressPulse = (f: number, offset: number, stress: number[] = STRESS) => {
  const t = f / FPS + offset;
  let best = 0;
  for (const s of stress) {
    const d = (t - s) * FPS;
    if (d < -1 || d > 8) continue;
    const p = d < 3 ? Math.max(0, (d + 1) / 4) : Math.max(0, 1 - (d - 3) / 5);
    best = Math.max(best, p);
  }
  return best;
};


/** White speed-line wedges trailing a fast side entrance (style bible §2.6 / §7), first `frames` + 3 frames. */
const EnterLines: React.FC<{ x: number; y: number; h: number; from: string; lf: number; frames: number }> = ({ x, y, h, from, lf, frames }) => {
  if ((from !== "left" && from !== "right") || lf > frames + 3) return null;
  const d = from === "right" ? 1 : -1;
  return (
    <g fill="#fff" stroke={INK} strokeWidth={3} opacity={1 - lf / (frames + 4)}>
      {[0.25, 0.45, 0.65].map((k, i) => <path key={i} d={`M ${x + d * 60} ${y - h * k} l ${d * (240 + i * 60)} -9 l 0 18 Z`} />)}
    </g>
  );
};

export type SprProps = {
  s: string;                    // sprite key, e.g. "Poses/quill/blink" or "OLD/debtor/04_Reaching_for_food"
  x: number; y: number;         // feet (bottom-centre of the drawing) on screen
  h: number;                    // on-screen height of the drawing
  flip?: boolean;
  at?: number; until?: number;  // hard on / off (frames, shot-relative)
  enter?: { from: "left" | "right" | "bottom" | "top"; frames: number; dist?: number };
  stress?: boolean;             // rise & settle on VO stresses
  walk?: number;                // walking speed in px/frame (bob + travel)
  drop?: { frames: number; height: number }; // falls in from above, ease-out (money/crate)
  shake?: number;               // rattle amplitude (px)
  opacity?: number;
  children?: React.ReactNode;   // overlays in the sprite's own 512-px space (board text, tags)
};

export const Spr: React.FC<SprProps> = ({ s, x, y, h, flip, at = 0, until, enter, stress, walk, drop, shake = 0, opacity = 1, children }) => {
  const f = useCurrentFrame();
  const xm = useExportMode();
  if (xm !== "normal") return null;
  const { offset, stress: stressArr } = useShot();
  if (f < at || (until !== undefined && f >= until)) return null;
  const m = M[s];
  if (!m) throw new Error(`unknown sprite ${s}`);
  const [x0, y0, x1, y1, W = 512, H = 512] = m;
  const k = h / (y1 - y0);
  const cx = (x0 + x1) / 2;
  const lf = f - at;
  let dx = 0, dy = 0;
  if (enter) {
    const p = interpolate(lf, [0, enter.frames], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    const d = enter.dist ?? 1200;
    if (enter.from === "left") dx = -d * (1 - p);
    if (enter.from === "right") dx = d * (1 - p);
    if (enter.from === "bottom") dy = (h * 1.1) * (1 - p);
    if (enter.from === "top") dy = -d * (1 - p);
  }
  if (drop) dy += -drop.height * (1 - interpolate(lf, [0, drop.frames], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }));
  let bob = 0;
  if (walk) { dx += walk * lf; bob = -Math.abs(Math.sin((lf / 16) * Math.PI)) * h * 0.025; }
  if (shake) { dx += Math.sin(f * 2.3) * shake; dy += Math.cos(f * 3.1) * shake * 0.4; }
  const rise = stress ? stressPulse(f, offset, stressArr) : 0;
  // IDLE (reference "tiny idle"): breathing bob ~2.3 s cycle (1.2 %), slow weight-shift sway, per-character phase
  const seed = Math.abs(Math.round(x * 7 + y * 3)) % 97;
  const sy = 1 + Math.sin((f + seed) / 11) * 0.012 + rise * 0.028;   // feet registered
  const sx = 1 - rise * 0.008 - Math.sin((f + seed) / 11) * 0.004;
  const sway = Math.sin((f + seed) / 29) * 0.9;
  // BLINK: 3-frame closed-eye swap every 3-4.5 s (own rhythm per sprite) when a __blink drawing exists
  const blink = M[`${s}__blink`] && (f + seed * 3) % (96 + (seed % 41)) < 3;
  const file = blink ? `${s}__blink` : s;
  return (
    <g>{enter && <EnterLines x={x + dx} y={y + dy} h={h} from={enter.from} lf={lf} frames={enter.frames} />}
    {enter && <AutoSfx at={at} name="whoosh" vol={0.1} />}
    {drop && <AutoSfx at={at + drop.frames - 1} name="thud" vol={0.12} />}
    <g transform={`translate(${x + dx} ${y + dy + bob}) rotate(${sway}) scale(${(flip ? -1 : 1) * sx} ${sy})`} opacity={opacity}>
      <g transform={`scale(${k}) translate(${-cx} ${-y1})`}>
        <SImg key={file} href={staticFile(src(file))} also={M[`${s}__blink`] ? [staticFile(src(`${s}__blink`)), staticFile(src(s))] : []} x={0} y={0} width={W} height={H} />
        {children}
      </g>
    </g></g>
  );
};

type BeakGeo = { cx: number; ty: number; hw: number; L: number; tilt: number; sw: number; fill: string; ink: string; cream: string; ywide: number };
/**
 * Quill's beak as a vector drawing over the HD beakless pose (<pose>__nobeak, built by scripts/quill_hd.py), in the
 * pose's own 512-unit space: crisp at any size, no pasted edges. open 0 = closed beak (the pose's own shape),
 * 0..1 = jaw drops, mouth (dark red + tongue) and lower jaw show under the upper mandible.
 */
export const QuillBeak: React.FC<{ g: BeakGeo; open: number; id: string }> = ({ g, open, id }) => {
  const W = g.hw + g.sw * 0.5, Lp = g.L + g.sw * 0.35, sw = g.sw;
  const arch = -W * 0.32;
  const closed = `M ${-W * 0.94} 0 Q 0 ${arch} ${W * 0.94} 0 C ${W * 1.06} ${Lp * 0.32} ${W * 0.62} ${Lp * 0.7} ${W * 0.04} ${Lp} C ${-W * 0.5} ${Lp * 0.74} ${-W * 1.06} ${Lp * 0.36} ${-W * 0.94} 0 Z`;
  const tf = `translate(${g.cx} ${g.ty}) rotate(${-g.tilt})`;
  if (open <= 0.01) return <g transform={tf}><path d={closed} fill={g.fill} stroke={g.ink} strokeWidth={sw} strokeLinejoin="round" /></g>;
  const jb = Lp * (0.98 + 0.42 * open);              // bottom of the lower jaw
  const mt = Lp * 0.3;                                // mouth corners
  const mouth = `M ${-W * 0.9} ${mt} C ${-W * 1.02} ${Lp * 0.78} ${-W * 0.62} ${jb} 0 ${jb} C ${W * 0.62} ${jb} ${W * 1.02} ${Lp * 0.78} ${W * 0.9} ${mt} Z`;
  const um = Lp * (0.66 - 0.06 * open);               // upper-mandible tip (shorter as the beak opens)
  const upper = `M ${-W * 0.94} 0 Q 0 ${arch} ${W * 0.94} 0 C ${W * 1.04} ${um * 0.42} ${W * 0.72} ${um * 0.78} ${W * 0.05} ${um} C ${-W * 0.62} ${um * 0.8} ${-W * 1.04} ${um * 0.44} ${-W * 0.94} 0 Z`;
  const jh = (jb - mt) * 0.36;                        // lower-jaw band height
  return (
    <g transform={tf}>
      <defs><clipPath id={`qb-${id}`}><path d={mouth} /></clipPath></defs>
      <path d={mouth} fill="#7e2630" />
      <g clipPath={`url(#qb-${id})`}>
        <ellipse cx={W * 0.05} cy={jb - jh * 0.95} rx={W * 0.58} ry={jh * 0.75} fill="#d8707a" />
        <path d={`M ${-W * 1.2} ${jb - jh} Q 0 ${jb - jh * 0.35} ${W * 1.2} ${jb - jh} L ${W * 1.2} ${jb + 5} L ${-W * 1.2} ${jb + 5} Z`} fill={g.fill} stroke={g.ink} strokeWidth={sw * 0.8} />
      </g>
      <path d={mouth} fill="none" stroke={g.ink} strokeWidth={sw} strokeLinejoin="round" />
      <path d={upper} fill={g.fill} stroke={g.ink} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
};

/** Quill: closed beak by default (Flappy rule); `talk` = lip-sync to the VO in 3-5-frame holds (vector beak). */
export const Quill: React.FC<Omit<SprProps, "s"> & { pose: string; talk?: boolean; blinkHold?: boolean }> = ({ pose, talk, blinkHold, children, ...p }) => {
  const f = useCurrentFrame();
  const { offset, env } = useShot();
  const g = (QBEAK as unknown as Record<string, BeakGeo>)[pose];
  if (!g) return <Spr s={`Poses/quill/${pose}`} stress={talk} {...p}>{children}</Spr>;
  const m = mouthAt(f, env ?? ENV, offset);
  if (blinkHold && !(talk && m.loud) && f % 70 >= 64) return <Spr s="Poses/quill/blink" stress={talk} {...p}>{children}</Spr>;
  const open = talk && m.open ? Math.min(1, Math.max(0.55, 0.55 + (m.level - 3) / 8)) : 0;
  return (
    <Spr s={`Poses/quill/${pose}__nobeak`} stress={talk} {...p}>
      <QuillBeak g={g} open={open} id={`${pose}-${Math.round(p.x)}-${Math.round(p.y)}`} />
      {children}
    </Spr>
  );
};

/** Shot camera: ambient push (from→to over dur) + optional emphasis punch-in (4-12 f, eased). */
export const Cam: React.FC<{ dur: number; from?: number; to?: number; ox?: string; oy?: string; panX?: number;
  punch?: { at: number; frames: number; to: number; ox?: string; oy?: string }; children: React.ReactNode }> =
  ({ dur, from = 1, to = 1.045, ox = "50%", oy = "55%", panX = 0, punch, children }) => {
    const f = useCurrentFrame();
    const xm = useExportMode();
    if (xm !== "normal") return <AbsoluteFill>{children}</AbsoluteFill>;
    let s = interpolate(f, [0, dur], [from, to], { extrapolateRight: "clamp" });
    let o = `${ox} ${oy}`;
    if (punch && f >= punch.at) {
      s *= interpolate(f, [punch.at, punch.at + punch.frames], [1, punch.to], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
      o = `${punch.ox ?? ox} ${punch.oy ?? oy}`;
    }
    const px = interpolate(f, [0, dur], [0, panX], { extrapolateRight: "clamp" });
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `translateX(${px}px) scale(${s})`, transformOrigin: o }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  };

const outline = "-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 2px 0 #000, 0 -2px 0 #000, 2px 0 0 #000, -2px 0 0 #000, 0 6px 14px rgba(0,0,0,0.55)";

/** Fact caption: white ExtraBold caps, thin black outline + shadow, HARD on/off. */
export const Cap: React.FC<{ text: string; at?: number; until?: number; pos?: "top" | "bottom"; size?: number }> = ({ text, at = 0, until, pos = "bottom", size = 78 }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  const sfx = <Sfx at={at} name="pop" vol={0.06} />;
  if (f < at || (until !== undefined && f >= until)) return sfx;
  return (<>{sfx}
    <AbsoluteFill style={{ justifyContent: pos === "top" ? "flex-start" : "flex-end", alignItems: "center", padding: pos === "top" ? "64px 0 0" : "0 0 70px" }}>
      <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: size, color: "#fff", textShadow: outline, textTransform: "uppercase", letterSpacing: 1 }}>{text}</div>
    </AbsoluteFill>
  </>);
};

/** Name card: current shot darkened ~70%, centred white caps, soft shadow, hard on/off. */
export const Card: React.FC<{ text: string; sub?: string; at?: number; until?: number }> = ({ text, sub, at = 0, until }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  const sfx = <Sfx at={at} name="whoosh" vol={0.12} />;
  if (f < at || (until !== undefined && f >= until)) return sfx;
  const sh = "0 4px 18px rgba(0,0,0,0.6)";
  return (<>{sfx}
    <AbsoluteFill style={{ background: "rgba(0,0,0,0.7)", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
      <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 118, color: "#fff", textShadow: sh, textTransform: "uppercase" }}>{text}</div>
      {sub && <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 50, color: "#fff", opacity: 0.85, marginTop: 14, textShadow: sh, textTransform: "uppercase" }}>{sub}</div>}
    </AbsoluteFill>
  </>);
};

/**
 * Punchline stamp (style bible §5): frame 0 ≈3× centred, settles to its corner in 6 f ease-out,
 * scene darkens ~40% over 7 f AFTER landing, optional fade-out over 5 f.
 */
export const Stamp: React.FC<{ lines: string[]; at: number; x: number; y: number; rot?: number;
  variant?: "red" | "dark" | "white"; fadeAt?: number; darken?: boolean; contain?: boolean }> = ({ lines, at, x, y, rot = -8, variant = "dark", fadeAt, darken = true, contain = true }) => {
  const f = useCurrentFrame();
  if (useExportMode() === "bg") return null;
  const sfx = <Sfx at={at + 5} name="sub_thump" vol={0.3} />;
  if (f < at) return sfx;
  const lf = f - at;
  const e = interpolate(lf, [0, 6], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  // contain (default): slam in place from 2.2x, clipped to the stamp's own corner of the frame, so the
  // oversized first frames never pass over a face (user rule: text never covers faces).
  const sc = interpolate(e, [0, 1], [contain ? 2.2 : 3, 1]);
  const cx = contain ? x : interpolate(e, [0, 1], [960, x]), cy = contain ? y : interpolate(e, [0, 1], [540, y]);
  const fade = fadeAt !== undefined ? interpolate(f, [fadeAt, fadeAt + 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const dim = darken ? interpolate(lf, [6, 13], [0, 0.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * fade : 0;
  const ink = variant === "red" ? "#d62828" : "#f4f1ea";
  const box = variant === "dark" ? "rgba(30,30,30,0.55)" : variant === "white" ? "rgba(255,255,255,0.35)" : "none";
  const lh = 78, w = 820, hh = lines.length * lh + 64;
  const ra = Math.abs(rot) * Math.PI / 180, ex = w / 2 * Math.cos(ra) + hh / 2 * Math.sin(ra) + 30, ey = w / 2 * Math.sin(ra) + hh / 2 * Math.cos(ra) + 30;
  const x0 = x > 960 ? x - ex : 0, x1 = x > 960 ? 1920 : x + ex, y0 = y > 540 ? y - ey : 0, y1 = y > 540 ? 1080 : y + ey;
  const cid = `stamp-clip-${at}`;
  return (<>{sfx}
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <rect width={1920} height={1080} fill="#000" opacity={dim} />
      {contain && <clipPath id={cid}><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} /></clipPath>}
      <defs>
        <filter id="tg2-grunge" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.07 0.45" numOctaves={3} seed={5} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -4.5 2.4" result="holes" />
          <feComposite in="SourceGraphic" in2="holes" operator="out" />
        </filter>
      </defs>
      <g clipPath={contain ? `url(#${cid})` : undefined}><g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${sc})`} opacity={fade}>
        {box !== "none" && <rect x={-w / 2} y={-hh / 2} width={w} height={hh} fill={box} />}
        <g filter="url(#tg2-grunge)">
          <rect x={-w / 2 + 12} y={-hh / 2 + 12} width={w - 24} height={hh - 24} fill="none" stroke={ink} strokeWidth={12} />
          {lines.map((l, i) => (
            <text key={i} x={0} y={-hh / 2 + 32 + lh * (i + 0.82)} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={66} fill={ink}>{l}</text>
          ))}
        </g>
      </g></g>
    </svg>
  </>);
};

/** Red "?" marks popping in at both sides of a head (confusion). */
export const QMarks: React.FC<{ x: number; y: number; at?: number; spread?: number; size?: number }> = ({ x, y, at = 0, spread = 150, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = (d: number) => interpolate(f - at - d, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  return (
    <g fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill="#e02b2b" stroke={INK} strokeWidth={6} paintOrder="stroke" textAnchor="middle">
      <AutoSfx at={at} name="boing" vol={0.06} />
      <text transform={`translate(${x - spread} ${y}) rotate(-14) scale(${p(0)})`}>?</text>
      <text transform={`translate(${x + spread} ${y - 20}) rotate(12) scale(${p(3)})`}>?</text>
    </g>
  );
};

/** Red cheering scribbles blinking on/off in alternate positions every 8 frames over a crowd. */
export const Cheer: React.FC<{ x: number; y: number; w: number; n?: number }> = ({ x, y, w, n = 6 }) => {
  const f = useCurrentFrame();
  const phase = Math.floor(f / 8) % 2;
  return (
    <g stroke="#e02b2b" strokeWidth={7} strokeLinecap="round" fill="none">
      {Array.from({ length: n }, (_, i) => i % 2 === phase && (
        <g key={i} transform={`translate(${x + (i / (n - 1)) * w} ${y + ((i * 37) % 60)}) rotate(${(i % 3 - 1) * 18})`}>
          <path d="M -26 -10 l -14 -26 M 0 -16 l 0 -30 M 26 -10 l 14 -26" />
        </g>
      ))}
    </g>
  );
};

/** White speed-line wedges (fast entrance / impact), shown for `frames`. */
export const Speed: React.FC<{ x: number; y: number; at?: number; frames?: number; dir?: 1 | -1 }> = ({ x, y, at = 0, frames = 6, dir = 1 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= at + frames) return null;
  return (
    <g fill="#fff" stroke={INK} strokeWidth={3}>
      {[-90, -30, 30, 90].map((dy, i) => (
        <path key={i} d={`M ${x} ${y + dy} l ${dir * -(260 + i * 40)} -10 l 0 20 Z`} />
      ))}
    </g>
  );
};

/** Dust/landing puffs (grey, flat, ink outlined). */
export const Puff: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 16) return null;
  return (
    <g opacity={interpolate(f, [8, 16], [1, 0], { extrapolateLeft: "clamp" })}>
      {[-1, 1].map((s) => [0, 1, 2].map((i) => (
        <circle key={`${s}${i}`} cx={x + s * (60 + i * 55 + f * 4)} cy={y - 18 - i * 6} r={22 + f * 1.6 - i * 4} fill="#d9cdb4" stroke={INK} strokeWidth={4} />
      )))}
    </g>
  );
};

/** A handwritten note that types on at ~15 chars/s. */
export const Note: React.FC<{ x: number; y: number; text: string; at?: number; rot?: number; w?: number }> = ({ x, y, text, at = 0, rot = -4, w = 760 }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor(((f - at) / FPS) * 15));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <AutoSfx at={at} name="paper" vol={0.1} />
      <rect x={-w / 2 + 14} y={-170} width={w} height={340} fill="#000" opacity={0.25} />
      <rect x={-w / 2} y={-184} width={w} height={340} fill="#f6ecd2" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={-w / 2 + 40} x2={w / 2 - 40} y1={-90 + i * 66} y2={-90 + i * 66} stroke="#b9c7d8" strokeWidth={3} />)}
      <text x={0} y={10} textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic" fontSize={92} fill="#2a2018">{text.slice(0, n)}</text>
    </g>
  );
};

/** Tag sprite (name / label) placed by its centre. */
export const Tag: React.FC<{ name: string; x: number; y: number; w: number; at?: number; rot?: number }> = ({ name, x, y, w, at = 0, rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const m = M[`Tags/${name}`];
  const [x0, y0, x1, y1] = m;
  const k = w / (x1 - x0);
  const pop = interpolate(f - at, [0, 4], [0.3, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${pop * k}) translate(${-(x0 + x1) / 2} ${-(y0 + y1) / 2})`}>
      <AutoSfx at={at} name="pop" vol={0.1} />
      <image href={staticFile(`tg2/Tags/${name}.png`)} width={512} height={512} />
    </g>
  );
};

/** Pop-in (7 f, small overshoot) wrapper for graphics. */
export const PopIn: React.FC<{ at?: number; x: number; y: number; children: React.ReactNode }> = ({ at = 0, x, y, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 7], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });
  return <g transform={`translate(${x} ${y}) scale(${s})`}><AutoSfx at={at} name="pop" vol={0.08} />{children}</g>;
};

export { OSWALD };

// ---------------------------------------------------------------------------------------------
// Rigged stick-figure characters (autorig_sticks.py): body layer + free limbs pinned at joints.
// ---------------------------------------------------------------------------------------------
type Limb = { kind: "arm" | "leg"; side: "L" | "R"; file: string; x: number; y: number; w: number; h: number; pivot: [number, number]; len: number; foot?: [number, number] };
// amp: walk swing (deg) for this pose (default 17); foot: the limb's ink point farthest from its pivot
type RigMeta = { body: { file: string; x: number; y: number; w: number; h: number }; limbs: Limb[]; ground: number; amp?: number };
const R = { ...(RIG as unknown as Record<string, RigMeta>), ...(VPRIG as unknown as Record<string, RigMeta>) };

export type RigProps = {
  c: string; pose: string;          // character folder + pose name (public/tg2/Poses/<c>/<pose>.png)
  x: number; y: number; h: number; flip?: boolean;
  at?: number; until?: number;
  walk?: number;                    // walking direction & speed multiplier (1 = right, -1 = left; flip follows)
  walkUntil?: number;               // stop walking at this frame (holds pose)
  gesture?: number;                 // talking-arm amplitude (deg) on stressed beats, 0 = still
  stress?: boolean;                 // rise & settle on stressed VO beats (feet registered)
  bounce?: number;                  // excited jumps (px)
  enter?: SprProps["enter"];
  bodyFile?: string;                // replacement body layer (e.g. headless body for head swaps)
  bodyBox?: number[];               // box of bodyFile in pose px when it differs from the rig body box (padded expression bodies)
  overlay?: React.ReactNode;        // drawn in the pose's own pixel space after the body (expression head)
};

const LIMB = (l: Limb, rot: number) => (
  <g key={l.file} transform={`rotate(${rot} ${l.pivot[0]} ${l.pivot[1]})`}>
    <SImg key={l.file} href={staticFile(l.file)} x={l.x} y={l.y} width={l.w} height={l.h} />
  </g>
);

/**
 * Pose-swap character with rig motion. WALK (style bible §2.3): legs swing about the hip pivot
 * ±20° on a 32-frame cycle (16-frame step), the body drops L·(1−cos θ) so the planted foot stays on
 * the ground, arms swing opposite ±12°, travel speed = stride/16 f so feet do not slide.
 * GESTURE: free arms lift outward on stressed VO beats and drift slightly every frame.
 * Limbs rotate only about the joint where they meet the body: they can never detach.
 */
export const Rig: React.FC<RigProps> = ({ c, pose, x, y, h, flip, at = 0, until, walk = 0, walkUntil, gesture = 0, stress, bounce = 0, enter, bodyFile, bodyBox, overlay }) => {
  const f = useCurrentFrame();
  const xm = useExportMode();
  if (xm !== "normal") return null;
  const { offset, stress: stressArr } = useShot();
  if (f < at || (until !== undefined && f >= until)) return null;
  const key = `${c}/${pose}`;
  const r = R[key];
  // VP sheets: c = "vp_<character>" -> sprite "vp/<character>/<pose>"
  const sk = c.startsWith("vp_") ? `vp/${c.slice(3)}/${pose}` : `Poses/${key}`;
  const m = M[sk];
  if (!m) throw new Error(`unknown pose ${key}`);
  if (!r) return <Spr s={sk} x={x} y={y} h={h} flip={flip} stress={stress} enter={enter} />;
  const [x0, y0, x1, y1] = m;
  const k = h / (y1 - y0);
  const cx = (x0 + x1) / 2;
  const lf = f - at;
  const walking = walk !== 0 && (walkUntil === undefined || f < walkUntil);
  const tW = walking ? lf : walkUntil !== undefined ? walkUntil - at : 0;
  const legs = r.limbs.filter((l) => l.kind === "leg");
  const arms = r.limbs.filter((l) => l.kind === "arm");
  const L = legs.length ? Math.max(...legs.map((l) => l.len)) : 0;
  const AMP = r.amp ?? 17;
  const ph = walking ? (2 * Math.PI * lf) / 32 : 0;
  const th = walking ? AMP * Math.sin(ph) : 0;
  // feet: with per-limb foot points (splayed / bent legs, quadrupeds) the body drops so the LOWEST foot stays on
  // the ground line in every frame, and travel = the planted foot's horizontal sweep (no sliding). Without them:
  // the straight vertical-leg formula (identical for vertical legs).
  const footed = legs.length > 0 && legs.every((l) => l.foot);
  const footAt = (l: Limb, deg: number) => {
    const a = (deg * Math.PI) / 180, dx = l.foot![0] - l.pivot[0], dy = l.foot![1] - l.pivot[1];
    return [l.pivot[0] + dx * Math.cos(a) - dy * Math.sin(a), l.pivot[1] + dx * Math.sin(a) + dy * Math.cos(a)];
  };
  const lowY = (deg: number) => Math.max(...legs.map((l) => footAt(l, l.side === "L" ? deg : -deg)[1]));
  const drop = !walking ? 0 : footed ? lowY(0) - lowY(th) : L * (1 - Math.cos((th * Math.PI) / 180));   // sprite px
  const stride = footed
    ? Math.max(...legs.map((l) => Math.abs(footAt(l, AMP)[0] - footAt(l, -AMP)[0])))
    : 2 * L * Math.sin((AMP * Math.PI) / 180);                                    // per 16 f
  const travel = walk === 0 ? 0 : Math.sign(walk) * Math.abs(walk) * (stride * k / 16) * tW;
  // talking gesture
  const rise = stress ? stressPulse(f, offset, stressArr) : 0;
  const seed = Math.abs(Math.round(x * 7 + y * 3)) % 97;
  const breathe = Math.sin((f + seed) / 11) * 0.012;
  let dx = travel, dy = 0;
  if (enter) {
    const p = interpolate(lf, [0, enter.frames], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    const d = enter.dist ?? 1200;
    if (enter.from === "left") dx += -d * (1 - p);
    if (enter.from === "right") dx += d * (1 - p);
    if (enter.from === "bottom") dy += h * 1.1 * (1 - p);
  }
  const jump = bounce ? -Math.abs(Math.sin((f / 7) * Math.PI)) * bounce : 0;
  const legRot = (l: Limb) => {
    const s = l.side === "L" ? 1 : -1;
    return walking ? s * th : 0;
  };
  const armRot = (l: Limb) => {
    const out = l.side === "L" ? 1 : -1;                    // +deg swings a screen-left limb outward
    if (walking) return -out * th * 0.6;
    if (!gesture) return Math.sin((f + seed) / 23 + (l.side === "L" ? 0 : 2)) * 2.5;   // idle: arms make small adjustments
    const wob = Math.sin(f * 0.21 + (l.side === "L" ? 0 : 1.7)) * gesture * 0.25;
    return out * (rise * gesture + wob);
  };
  return (
    <g>{enter && <EnterLines x={x + dx} y={y + dy} h={h} from={enter.from} lf={lf} frames={enter.frames} />}
    {enter && <AutoSfx at={at} name="whoosh" vol={0.1} />}
    <g transform={`translate(${x + dx} ${y + dy + jump})`}>
      <g transform={`rotate(${walking ? 2 * Math.sign(walk) : 0}) scale(${flip ? -1 : 1} ${1 + breathe + rise * 0.02})`}>
        <g transform={`scale(${k}) translate(${-cx} ${-y1 + drop})`}>
          {legs.map((l) => LIMB(l, legRot(l)))}
          {arms.map((l) => LIMB(l, armRot(l)))}
          <SImg key={bodyFile ?? r.body.file} href={staticFile(bodyFile ?? r.body.file)} x={bodyBox ? bodyBox[0] : r.body.x} y={bodyBox ? bodyBox[1] : r.body.y} width={bodyBox ? bodyBox[2] : r.body.w} height={bodyBox ? bodyBox[3] : r.body.h} />
          {overlay}
        </g>
      </g>
    </g></g>
  );
};

/**
 * Archive image (style bible §8): real public-domain scan/photo, old-film treatment —
 * sepia/B&W grade, animated grain, a few flickering scratches, brightness flicker, heavy vignette,
 * slow push. `mode`: "doc" = tall document centred on dark brown; "portrait" = small centred box on
 * black; "wide" = full frame with a thick black vignette border.
 */
export const Arch: React.FC<{ src: string; mode?: "doc" | "portrait" | "wide"; dur: number; sepia?: number; focus?: [number, number]; zoom?: [number, number] }> = ({ src: file, mode = "doc", dur, sepia = 0.55, focus = [50, 40], zoom = [1, 1.07] }) => {
  const f = useCurrentFrame();
  if (useExportMode() === "fx") return null;
  const z = interpolate(f, [0, dur], zoom, { extrapolateRight: "clamp" });
  const have = (ARCHIVES as string[]).includes(file);
  const flick = 1 + Math.sin(f * 1.7) * 0.02 + Math.sin(f * 0.37) * 0.015;
  const seed = f % 9;
  const box: React.CSSProperties = mode === "wide"
    ? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }
    : mode === "portrait"
      ? { position: "absolute", left: "50%", top: "50%", height: 800, transform: "translate(-50%,-50%)", boxShadow: "0 0 60px #000" }
      : { position: "absolute", left: "50%", top: "50%", height: 1000, transform: "translate(-50%,-50%)", boxShadow: "0 0 80px #000" };
  return (
    <AbsoluteFill style={{ background: mode === "portrait" ? "#050403" : "radial-gradient(circle at 50% 45%, #3a2a1c 0%, #120c07 75%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${focus[0]}% ${focus[1]}%`, filter: `sepia(${sepia}) contrast(1.08) brightness(${flick})` }}>
        {have ? <Img src={staticFile(`tg2/archive/${file}.jpg`)} style={box} /> : (
          // scan not downloaded yet: aged blank document placeholder in the same treatment
          <div style={{ ...box, width: mode === "portrait" ? 600 : 760, background: "linear-gradient(#e8d9b5,#cdb88c)", border: "10px solid #2a1d12" }}>
            {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ height: 6, margin: "34px 60px 0", background: "#6b5537", opacity: 0.55, width: `${70 + ((i * 37) % 25)}%` }} />)}
          </div>
        )}
      </AbsoluteFill>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <filter id={`grain${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves={2} seed={seed} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={1920} height={1080} filter={`url(#grain${seed})`} opacity={0.16} style={{ mixBlendMode: "overlay" }} />
        {[0, 1, 2].map((i) => ((f + i * 7) % 11 < 4) && (
          <line key={i} x1={(f * 97 + i * 613) % 1920} x2={(f * 97 + i * 613) % 1920 + 3} y1={0} y2={1080} stroke="#f2e6cc" strokeWidth={1.5} opacity={0.35} />
        ))}
        <radialGradient id="archvig" cx="50%" cy="50%" r="72%"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.85} /></radialGradient>
        <rect width={1920} height={1080} fill="url(#archvig)" />
      </svg>
    </AbsoluteFill>
  );
};
