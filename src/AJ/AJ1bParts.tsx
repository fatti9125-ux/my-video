import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { Rig, RigProps, SImg, useExportMode, useShot } from "../Thanksgiving3/Kit";
import { mouthAt } from "../Thanksgiving/LayerPuppet";
import { HEAD, INK, Sweat, Vein } from "../VP/VKit";
import FACES from "../VP/faces.json";
import HEADS from "../Thanksgiving3/vp_heads.json";

/**
 * Part B ("Number 2: The Duel", lines 32-56) components for "Andrew Jackson, but Only the Unhinged Parts".
 * Everything here is drawn in the house style: flat fills, ink outline, 1-frame swaps, pops on S-curves.
 */
const CL = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const SERIF = "DejaVu Serif, Georgia, serif";
const sh = "0 4px 18px rgba(0,0,0,0.6)";
const outline = "-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 2px 0 #000, 0 -2px 0 #000, 2px 0 0 #000, -2px 0 0 #000, 0 6px 14px rgba(0,0,0,0.55)";

/** Plate frame mapping (AJPlate draws the 1672x941 plate into 1920x1080, then `zoom` about ox,oy). */
export const PK = 1920 / 1672;
export const pz = (zoom: number, ox: number, oy: number) => ({
  x: (px: number) => ox + (px * PK - ox) * zoom,
  y: (py: number) => oy + (py * PK - oy) * zoom,
});

// ------------------------------------------------------------------------------------------------ actors
const FC = FACES as unknown as Record<string, Record<string, Record<string, string>>>;
const HRECT = HEADS as unknown as Record<string, [number, number, number, number]>;
type ExprTL = number | [number, number][];
const exprAt = (e: ExprTL, f: number) => { if (typeof e === "number") return e; let x = e[0][1]; for (const [t, v] of e) if (f >= t) x = v; return x; };
/**
 * VKit.Act for the new aj2 pack, drawn from the `__fill` expression bodies: the pack's face-swapped bodies have
 * transparent holes at the collar / cravat (the old head's area below the new head) that showed the background
 * through the neck; `__fill` = those enclosed holes composited over the plain body (scratchpad aj8k/partA/fillholes.py,
 * partB/fillspr.py). Same expression timeline (0 neutral, 1 talk, 2 angry, 3 shocked, 4 worried, 5 pleased), talk
 * mouth loop on the VO, natural blinks, vein / sweat, rig idle (legs, Dickinson's arms) and breathing.
 */
export const ActF: React.FC<Omit<RigProps, "c" | "pose" | "overlay" | "bodyFile"> & { c: string; e?: ExprTL; talk?: [number, number]; sweat?: number; vein?: number }> =
  ({ c, e = 0, talk, sweat, vein, ...rp }) => {
    const f = useCurrentFrame();
    const { offset, env } = useShot();
    const seed = Math.abs(Math.round(rp.x * 7 + rp.y * 3)) % 97;
    const ex = exprAt(e, f);
    const talking = !!talk && f >= talk[0] && f < talk[1];
    const open = talking && mouthAt(f, env ?? [], offset).open;
    const face = FC[c][String(HEAD[c][open ? 1 : talking && ex === 1 ? 0 : ex])];
    const blink = !open && !!face.rig__blink && (f + seed * 3) % (96 + (seed % 41)) < 3;
    // padded expression bodies (aj2_heads.py writes "_rbox") are clean and complete: use them as they are. The older
    // `__fill` copies are stale for re-cut characters (wrong size: a gap between the coat and the legs).
    const box = (FC[c] as unknown as { _rbox?: number[] })._rbox;
    const raw = blink ? face.rig__blink : face.rig;
    const file = box ? raw : raw.replace(/\.png$/, "__fill.png");
    const r = HRECT[`vp/${c}/0|${HEAD[c][0]}`];
    const fx = (<>
      {vein !== undefined && <Vein x={r[0] + r[2] * 0.86} y={r[1] + r[3] * 0.2} at={vein} s={r[3] / 300} />}
      {sweat !== undefined && <Sweat x={r[0] + r[2] * 0.95} y={r[1] + r[3] * 0.3} at={sweat} s={r[3] / 380} />}
    </>);
    return <Rig c={`vp_${c}`} pose="0" {...rp} bodyFile={file} bodyBox={box} overlay={fx} />;
  };

/** A whole sheet drawing from an explicit file (e.g. a `__fill` expression sprite) with the house idle (breathing about
 * the feet, slow sway) and natural blinks (`blinkFile`); feet x,y, height h; `children` in the drawing's own px. */
export const FileSpr: React.FC<{ file: string; blinkFile?: string; W: number; H: number; x: number; y: number; h: number; flip?: boolean; children?: React.ReactNode }> =
  ({ file, blinkFile, W, H, x, y, h, flip, children }) => {
    const f = useCurrentFrame();
    if (useExportMode() !== "normal") return null;
    const seed = Math.abs(Math.round(x * 7 + y * 3)) % 97;
    const sy = 1 + Math.sin((f + seed) / 11) * 0.012, sx = 1 - Math.sin((f + seed) / 11) * 0.004, sway = Math.sin((f + seed) / 29) * 0.9;
    const blink = !!blinkFile && (f + seed * 3) % (96 + (seed % 41)) < 3;
    const k = h / H;
    return (
      <g transform={`translate(${x} ${y}) rotate(${sway}) scale(${(flip ? -1 : 1) * sx} ${sy})`}>
        <g transform={`scale(${k}) translate(${-W / 2} ${-H})`}>
          <SImg key={blink ? blinkFile : file} href={staticFile(blink && blinkFile ? blinkFile : file)} x={0} y={0} width={W} height={H} />
          {children}
        </g>
      </g>
    );
  };

/** Light colour grade over the whole picture (dawn / dusk / night), plain tinted rect. */
export const Grade: React.FC<{ color: string; o: number }> = ({ color, o }) => <rect width={1920} height={1080} fill={color} opacity={o} />;

/** Chapter heading: "NUMBER n" small gold + the title, over the dimmed plate (same look as the WH film's cards). */
export const ChapterCard: React.FC<{ n: number; title: string }> = ({ n, title }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  const s = interpolate(f, [0, 5], [1.25, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "rgba(0,0,0,0.62)", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
      <div style={{ transform: `scale(${s})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 58, color: "#f2c94c", textShadow: sh, letterSpacing: 8 }}>NUMBER {n}</div>
        <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 150, color: "#fff", textShadow: sh, textTransform: "uppercase", marginTop: 4, whiteSpace: "nowrap" }}>{title}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Name card in the LEFT half (the person stands in the right half, so no face is ever under the text). Hard on/off. */
export const NameCardL: React.FC<{ name: string; sub: string; at?: number; until?: number }> = ({ name, sub, at = 0, until }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  if (f < at || (until !== undefined && f >= until)) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "flex-start", flexDirection: "column", paddingLeft: 110 }}>
      <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 104, lineHeight: 1.0, color: "#fff", textShadow: outline, textTransform: "uppercase" }}>{name.split(" ")[0]}</div>
      <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 104, lineHeight: 1.0, color: "#fff", textShadow: outline, textTransform: "uppercase" }}>{name.split(" ").slice(1).join(" ")}</div>
      <div style={{ fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 48, color: "#f2c94c", textShadow: outline, textTransform: "uppercase", marginTop: 18, letterSpacing: 3 }}>{sub}</div>
    </AbsoluteFill>
  );
};

/** Tear-off year calendar: pages fly off one per `every` frames from `at`, counting `from` -> `to` (lands on `to`). */
export const YearFlip: React.FC<{ x: number; y: number; s?: number; from: number; to: number; at: number; end: number }> = ({ x, y, s = 1, from, to, at, end }) => {
  const f = useCurrentFrame();
  const yAt = (ff: number) => Math.round(from + (to - from) * interpolate(ff, [at, end], [0, 1], { ...CL, easing: Easing.in(Easing.quad) }));
  const yr = yAt(f);
  // frames since the page last changed: the torn page flies off over 5 frames, then is gone (no ghost page lingering
  // over a slow flip); on a fast flip the page changes every frame, so the flying page reads as a blur as before.
  let d = 0;
  while (d < 8 && yAt(f - d - 1) === yr) d++;
  const prev = yAt(f - d - 1);
  const flying = f >= at && yr !== from && d < 5 && prev !== yr;
  const lf = 1 + d * 0.5;
  const land = f >= end ? interpolate(f - end, [0, 5], [1.12, 1], CL) : 1;
  const page = (v: number) => (
    <g>
      <rect x={-260} y={-40} width={520} height={460} rx={10} fill="#fbf6e8" stroke={INK} strokeWidth={10} />
      <rect x={-260} y={-40} width={520} height={110} rx={10} fill="#b8362f" stroke={INK} strokeWidth={10} />
      <text x={0} y={42} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={58} fill="#fff" letterSpacing={6}>YEAR</text>
      <text x={0} y={330} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={190} fill={INK}>{v}</text>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s * land})`}>
      <rect x={-250} y={-30} width={520} height={460} rx={10} fill="#000" opacity={0.25} transform="translate(16 18)" />
      {[-150, 150].map((dx) => <g key={dx}><rect x={dx - 14} y={-62} width={28} height={52} rx={10} fill="#8a8f96" stroke={INK} strokeWidth={6} /></g>)}
      {page(yr)}
      {flying && <g transform={`translate(${lf * 60} ${-lf * 90}) rotate(${-lf * 22})`} opacity={1 - lf / 3.2}>{page(prev)}</g>}
    </g>
  );
};

// ------------------------------------------------------------------------------------------------ horse rig
type HLeg = { x: number; y: number; w: number; h: number; pivot: number[]; len: number };
/** public/aj/b/horse.json (written by the split script): leg layer boxes + pivots in the sprite's px. */
const HORSE = {"W": 1317, "H": 963, "legs": {"fFar": {"x": 327, "y": 470, "w": 134, "h": 487, "pivot": [395, 505], "len": 451.8683436577517}, "fNear": {"x": 418, "y": 470, "w": 155, "h": 493, "pivot": [505, 520], "len": 442.13685664056555}, "bFar": {"x": 780, "y": 450, "w": 231, "h": 496, "pivot": [890, 500], "len": 445.44921147084773}, "bNear": {"x": 995, "y": 560, "w": 165, "h": 395, "pivot": [1070, 600], "len": 354.5645216318181}}};
const HM = HORSE as unknown as { W: number; H: number; legs: Record<"fFar" | "fNear" | "bFar" | "bNear", HLeg> };
const HGROUND = 958, HCX = HM.W / 2;
/** Saddle seat point on the horse's back (horse sprite px, unflipped: the horse faces LEFT). */
export const SADDLE: [number, number] = [655, 236];

/**
 * The pack racehorse (aj_props1/10) RIGGED (rule 21): body + 4 leg layers (public/aj/b/horse_*), diagonal pairs
 * swing together (trot / gallop), the body dips so the planted hooves stay on the ground, and the horse travels
 * exactly one stride per half cycle (no sliding). `move` = 0 keeps it in place (tracking shot: scroll the plate
 * at `hspeed(...)`). `flip` = faces right. `rider` is drawn in the horse's px space, un-mirrored, origin at SADDLE.
 */
export const hspeed = (h: number, cycle: number, amp: number) => (2 * 440 * Math.sin((amp * Math.PI) / 180) * (h / HM.H)) / (cycle / 2);
export const Horse: React.FC<{ x: number; y: number; h: number; flip?: boolean; cycle?: number; amp?: number; move?: number; at?: number; from?: number;
  saddle?: boolean; rider?: React.ReactNode; dust?: boolean }> = ({ x, y, h, flip, cycle = 24, amp = 14, move = 1, at = 0, from = 0, saddle, rider, dust }) => {
  const f = useCurrentFrame();
  if (useExportMode() !== "normal") return null;
  if (f < at) return null;
  const k = h / HM.H;
  const tt = f - from;
  const th = amp * Math.sin((2 * Math.PI * tt) / cycle);
  const fl = flip ? -1 : 1;
  const dir = -fl;   // the sprite faces left: unflipped it travels left
  const dx = move * dir * hspeed(h, cycle, amp) * tt;
  const dip = 440 * (1 - Math.cos((th * Math.PI) / 180)) * k + (cycle < 18 ? Math.abs(Math.sin((2 * Math.PI * tt) / cycle)) * 6 * k * 10 * 0.1 : 0);
  // pairs: (fFar, bNear) +th, (fNear, bFar) -th; far legs a touch darker already in the drawing
  const legs: ["fFar" | "fNear" | "bFar" | "bNear", number][] = [["bFar", -th], ["fFar", th], ["bNear", th], ["fNear", -th]];
  return (
    <g transform={`translate(${x + dx} ${y + dip}) scale(${fl * k} ${k}) translate(${-HCX} ${-HGROUND})`}>
      {dust && move !== 0 && [0, 1, 2].map((i) => {
        const ph = ((tt + i * 5) % 15) / 15;
        return <circle key={i} cx={1150 + ph * 260 + i * 30} cy={HGROUND - 40 - ph * 120} r={(40 + ph * 70)} fill="#c9a27a" opacity={0.55 * (1 - ph)} stroke={INK} strokeWidth={5 * (1 - ph)} />;
      })}
      {legs.map(([n, a]) => {
        const L = HM.legs[n];
        return (
          <g key={n} transform={`rotate(${a} ${L.pivot[0]} ${L.pivot[1]})`}>
            <SImg href={staticFile(`aj/b/horse_${n}.png`)} x={L.x} y={L.y} width={L.w} height={L.h} />
          </g>
        );
      })}
      <SImg href={staticFile("aj/b/horse_body.png")} x={0} y={0} width={HM.W} height={HM.H} />
      {saddle && <Saddle />}
      {rider && <g transform={`translate(${SADDLE[0]} ${SADDLE[1]}) scale(${fl} 1)`}>{rider}</g>}
    </g>
  );
};

/** A leather saddle drawn onto the horse's back dip (horse px, unflipped), with a girth strap and the flap. */
const Saddle: React.FC = () => (
  <g stroke={INK} strokeWidth={9} strokeLinejoin="round">
    <path d="M 640 250 L 650 545" stroke="#2b1a10" strokeWidth={34} />
    <path d="M 640 250 L 650 545" fill="none" stroke={INK} strokeWidth={4} opacity={0.5} />
    <path d="M 585 244 Q 600 330 640 352 L 700 352 Q 735 330 742 244 Z" fill="#6e4224" />
    <path d="M 560 214 Q 572 196 590 205 Q 620 238 660 240 Q 712 240 742 214 Q 762 204 770 224 Q 760 254 712 262 L 610 262 Q 572 256 560 214 Z" fill="#8a5530" />
    <path d="M 600 236 Q 660 250 728 232" fill="none" stroke="#5a3418" strokeWidth={6} />
  </g>
);

/** Jackson's seated drawing (aj2_duel pose 4) with the stool and the two stick legs removed (scratchpad make_rider.py):
 * public/tg2/vp/aj2_duel/4__rider.png, same 606x967 px box as pose 4. Seat (sheet px) = where he sat on the stool. */
const RIDER = { file: "tg2/vp/aj2_duel/4__rider.png", W: 606, H: 967, seat: [245, 742] as [number, number], hip: [372, 738] as [number, number] };
const LEGINK = "#060606";
/**
 * Jackson (duel-era sheet, seated pose 4, faces right) IN THE SADDLE: the pack's own seated drawing (head, coat, the
 * arm reaching forward to the reins) sits deep in a leather seat drawn over his coat hem (pommel in front, cantle
 * behind); his near leg is drawn astride in the sheet's stick-leg ink (thigh down along the horse's side, shin to the
 * stirrup); the far leg is behind the horse. Origin = his seat; `s` = his px scale relative to the horse's px.
 * `children` are drawn in his own sheet px (e.g. the X-ray on his chest).
 */
export const Rider: React.FC<{ s?: number; children?: React.ReactNode; reins?: [number, number]; bob?: number }> = ({ s = 0.9, children, reins, bob = 0 }) => {
  const [sx0, sy0] = RIDER.seat, [hx, hy] = RIDER.hip;
  // near leg: thigh 150 px down-forward (35 deg), shin 188 px hanging a touch back, foot forward (sheet stick-leg width)
  const kn: [number, number] = [hx + 150 * Math.cos(0.62), hy + 150 * Math.sin(0.62)];
  const an: [number, number] = [kn[0] - 188 * Math.sin(0.12), kn[1] + 188 * Math.cos(0.12)];
  const hand: [number, number] = [528, 702];
  return (
    <g transform={`scale(${s}) translate(${-sx0} ${-sy0 + bob})`}>
      {/* stirrup leather from the saddle to the foot (behind the leg) */}
      <path d={`M ${hx - 60} ${hy + 40} L ${an[0] - 4} ${an[1] - 6}`} stroke="#3a2412" strokeWidth={14} />
      <SImg href={staticFile(RIDER.file)} x={0} y={0} width={RIDER.W} height={RIDER.H} />
      {/* the seat he sits in: cantle behind, pommel in front, covering the cut coat hem */}
      <path d={`M 112 676 Q 96 720 132 758 L 402 762 Q 436 742 446 702 Q 470 708 468 742 Q 452 790 396 796 L 138 796 Q 84 780 82 724 Q 86 690 112 676 Z`}
        fill="#8a5530" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 140 772 Q 270 782 400 774" fill="none" stroke="#5a3418" strokeWidth={7} />
      {/* near leg astride + stirrup iron */}
      <path d={`M ${hx} ${hy} L ${kn[0]} ${kn[1]} L ${an[0]} ${an[1]} L ${an[0] + 58} ${an[1] + 2}`} fill="none" stroke={LEGINK} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${an[0] - 30} ${an[1] + 24} L ${an[0] + 50} ${an[1] + 24}`} stroke="#8a8f96" strokeWidth={12} strokeLinecap="round" />
      {reins && <path d={`M ${hand[0]} ${hand[1]} Q ${(hand[0] + reins[0]) / 2} ${Math.max(hand[1], reins[1]) + 40} ${reins[0]} ${reins[1]}`} fill="none" stroke="#3a2412" strokeWidth={8} />}
      {children}
    </g>
  );
};

/** The pack dueling pistol (aj_props1/5, 1738x613) held in a sheet drawing's hand. Drawn in the drawing's own px
 * (as a `V` child): grip at `hand`, scale `s`, rotation `rot` (deg, 0 = barrel to the right), then the drawing's own
 * hand pixels (`src`, a circle of radius `r` round the hand) are drawn again over the grip so the fingers wrap it. */
export const PISTOL = { W: 1738, H: 613, grip: [150, 360] as [number, number], muzzle: [1722, 122] as [number, number], hammer: [575, 40] as [number, number] };
export const pistolPt = (hand: [number, number], s: number, rot: number, pt: [number, number], flip = false): [number, number] => {
  const a = (rot * Math.PI) / 180, dx = (pt[0] - PISTOL.grip[0]) * s, dy = (pt[1] - PISTOL.grip[1]) * s;
  const x = dx * Math.cos(a) - dy * Math.sin(a), y = dx * Math.sin(a) + dy * Math.cos(a);
  return [hand[0] + (flip ? -x : x), hand[1] + y];
};
export const HeldPistol: React.FC<{ id: string; src: string; W: number; H: number; hand: [number, number]; s: number; rot: number; r: number; at?: number }> = ({ id, src, W, H, hand, s, rot, r }) => (
  <g>
    <g transform={`translate(${hand[0]} ${hand[1]}) rotate(${rot}) scale(${s}) translate(${-PISTOL.grip[0]} ${-PISTOL.grip[1]})`}>
      <SImg href={staticFile("tg2/vp/aj_props1/5.png")} x={0} y={0} width={PISTOL.W} height={PISTOL.H} />
    </g>
    <clipPath id={id}><circle cx={hand[0]} cy={hand[1]} r={r} /></clipPath>
    <g clipPath={`url(#${id})`}><SImg href={staticFile(src)} x={0} y={0} width={W} height={H} /></g>
  </g>
);

/** X-ray window on the chest: dark disc, faint ribs and spine, and the lead ball clearly shown (bright, red pulsing
 * ring, "BULLET" tag under the disc, never toward the face). Pops in 7 f. Centre x,y, radius r. */
export const XRay: React.FC<{ x: number; y: number; r: number; at?: number; label?: boolean }> = ({ x, y, r, at = 0, label = true }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const lf = f - at;
  const s = interpolate(lf, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });
  const ring = 40 + (lf % 24) * 0.9, ro = 1 - (lf % 24) / 24;
  const tag = interpolate(lf, [8, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const id = `xr-${Math.round(x)}-${Math.round(y)}-${at}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * r / 100})`}>
      <clipPath id={id}><circle r={100} /></clipPath>
      <circle r={104} fill="#0a1322" stroke={INK} strokeWidth={10} />
      <g clipPath={`url(#${id})`} fill="none" stroke="#9fb6cf" strokeLinecap="round" opacity={0.5}>
        <path d="M -4 -100 L -4 100" strokeWidth={12} />
        {[-58, -18, 22, 62].map((yy) => (
          <g key={yy} strokeWidth={9}>
            <path d={`M -12 ${yy} Q -55 ${yy - 16} -92 ${yy + 16}`} />
            <path d={`M 4 ${yy} Q 47 ${yy - 16} 84 ${yy + 16}`} />
          </g>
        ))}
      </g>
      <circle cx={36} cy={-8} r={ring} fill="none" stroke="#ff3b3b" strokeWidth={6} opacity={ro} />
      <circle cx={36} cy={-8} r={30} fill="#c9ced6" stroke="#fff" strokeWidth={6} />
      <circle cx={42} cy={-2} r={22} fill="#8f96a1" />
      <circle cx={27} cy={-18} r={9} fill="#ffffff" />
      <circle r={104} fill="none" stroke="#d9e8ff" strokeWidth={5} opacity={0.7} />
      {label && tag > 0 && (
        <g opacity={tag}>
          <line x1={36} y1={24} x2={36} y2={118} stroke="#fff" strokeWidth={6} />
          <rect x={-74} y={118} width={220} height={60} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
          <text x={36} y={163} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={42} fill="#d62828" letterSpacing={3}>BULLET</text>
        </g>
      )}
    </g>
  );
};

/** BULLET COUNT board (pack aj_props6/0) with the current number card (aj_props6/1-3) in its window; the card flips
 * (squash to 0 and back, 3+3 f) from `from` to `n` at `flipAt`. x,y = bottom centre, w = board width. */
export const BulletBoard: React.FC<{ x: number; y: number; w: number; n: number; from?: number; flipAt?: number }> = ({ x, y, w, n, from, flipAt = -1e9 }) => {
  const f = useCurrentFrame();
  const W = 1718, H = 1151, k = w / W;
  const lf = f - flipAt;
  const showing = from !== undefined && lf < 3 ? from : n;
  const sq = from === undefined ? 1 : lf < 0 ? 1 : lf < 3 ? 1 - lf / 3 : lf < 6 ? (lf - 3) / 3 : 1;
  const pop = from !== undefined && lf >= 6 && lf < 12 ? 1 + 0.08 * Math.sin(((lf - 6) / 6) * Math.PI) : 1;
  const cw = 270, ch = 384, cx = 877, cy = 712;
  return (
    <g transform={`translate(${x - w / 2} ${y - H * k}) scale(${k})`}>
      <rect x={505} y={515} width={745} height={395} fill="#2b2018" />
      <g transform={`translate(${cx} ${cy}) scale(${pop} ${sq * pop})`}>
        <SImg href={staticFile(`tg2/vp/aj_props6/${showing + 1}.png`)} x={-cw / 2} y={-ch / 2} width={cw} height={ch} />
      </g>
      <SImg href={staticFile("tg2/vp/aj_props6/0.png")} x={0} y={0} width={W} height={H} />
    </g>
  );
};

/** Red jagged muzzle blast (2-3 f) + a white core, at the muzzle (x,y), pointing `dir` (1 = right). */
export const Blast: React.FC<{ x: number; y: number; at: number; s?: number; dir?: 1 | -1 }> = ({ x, y, at, s = 1, dir = 1 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 3) return null;
  const sc = s * (f === 0 ? 0.8 : f === 1 ? 1.15 : f === 2 ? 1 : 0.7);
  const star = (r: number, n: number, k: number) => Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * k : r * (i % 4 === 0 ? 1.15 : 0.9);
    return `${i ? "L" : "M"} ${(Math.cos(a) * rr * 1.5 + r * 0.9).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ") + " Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * sc} ${sc}) rotate(${(f % 2) * 8})`}>
      <path d={star(80, 9, 0.45)} fill="#e02b2b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={star(46, 7, 0.5)} fill="#ffd24a" />
      <circle cx={40} r={18} fill="#fff" />
    </g>
  );
};

/** Gun smoke: pale puffs drifting up and away from the muzzle, growing and fading (one shot, not a loop). */
export const GunSmoke: React.FC<{ x: number; y: number; at: number; dir?: 1 | -1; s?: number }> = ({ x, y, at, dir = 1, s = 1 }) => {
  const f = useCurrentFrame() - at;
  if (f < 1) return null;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const p = Math.min(1, (f + i * 3) / 70);
        return <circle key={i} cx={x + dir * (30 + i * 34 + p * 120) * s} cy={y - (i * 6 + p * 110) * s} r={(26 + i * 6 + p * 60) * s}
          fill="#e7e3da" stroke={INK} strokeWidth={4 * (1 - p)} opacity={0.85 * (1 - p * 0.85)} />;
      })}
    </g>
  );
};

/** Round practice target on a stake (ground at x,y), bullet holes popping at `holes` frames. */
export const Target: React.FC<{ x: number; y: number; s?: number; holes: [number, number, number][] }> = ({ x, y, s = 1, holes }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={7}>
      <rect x={-12} y={-300} width={24} height={300} fill="#8a5a32" />
      <ellipse cx={0} cy={-6} rx={40} ry={10} fill="#000" opacity={0.2} stroke="none" />
      <g transform="translate(0 -330)">
        <circle r={110} fill="#f4ecdc" />
        <circle r={82} fill="#d62828" />
        <circle r={56} fill="#f4ecdc" />
        <circle r={28} fill="#d62828" />
        {holes.map(([t, hx, hy], i) => f >= t && (
          <g key={i}>
            <circle cx={hx} cy={hy} r={9} fill="#1d1712" strokeWidth={2} />
            {f - t < 4 && <circle cx={hx} cy={hy} r={24 + (f - t) * 6} fill="none" stroke="#fff" strokeWidth={5} />}
          </g>
        ))}
      </g>
    </g>
  );
};

/** Pistol case (pack aj_props1/7, 1372x889): closed (vector lid over the box) until `openAt`, then the open case with
 * the two dueling pistols (aj_props1/5) in their slots. Bottom centre x,y, height h of the OPEN drawing. */
export const PistolCase: React.FC<{ x: number; y: number; h: number; openAt: number }> = ({ x, y, h, openAt }) => {
  const f = useCurrentFrame();
  const W = 1372, H = 889, k = h / H;
  const open = f >= openAt;
  const pop = open ? interpolate(f - openAt, [0, 6], [1.06, 1], CL) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * pop}) translate(${-W / 2} ${-H})`}>
      <ellipse cx={W / 2} cy={H - 6} rx={W * 0.52} ry={30} fill="#000" opacity={0.22} />
      {open ? (
        <>
          <SImg href={staticFile("tg2/vp/aj_props1/7.png")} x={0} y={0} width={W} height={H} />
          <g transform="translate(160 455) rotate(3) scale(0.47)"><SImg href={staticFile("tg2/vp/aj_props1/5.png")} x={0} y={0} width={1738} height={613} /></g>
          <g transform="translate(130 585) rotate(4) scale(0.49)"><SImg href={staticFile("tg2/vp/aj_props1/5.png")} x={0} y={0} width={1738} height={613} /></g>
          {f - openAt < 10 && [[-30, 380], [W + 10, 380], [W / 2, 330]].map(([sx, sy], i) => (
            <path key={i} d={`M ${sx} ${sy} l ${i === 0 ? -60 : i === 1 ? 60 : 0} -70`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
          ))}
        </>
      ) : (
        <g>
          <defs><clipPath id="ajb-case-low"><rect x={0} y={430} width={W} height={H - 430} /></clipPath></defs>
          <g clipPath="url(#ajb-case-low)"><SImg href={staticFile("tg2/vp/aj_props1/7.png")} x={0} y={0} width={W} height={H} /></g>
          <path d={`M 40 452 L ${W - 40} 452 L ${W - 22} 790 L 22 790 Z`} fill="#9a6232" stroke={INK} strokeWidth={16} strokeLinejoin="round" />
          <path d={`M 80 480 L ${W - 80} 480`} stroke="#c58a52" strokeWidth={10} />
          <rect x={W / 2 - 60} y={740} width={120} height={70} rx={10} fill="#e2b24a" stroke={INK} strokeWidth={10} />
        </g>
      )}
    </g>
  );
};

/** Dashed thin-body outline (the "actual Jackson" inside the baggy coat), drawn on in 8 f; sprite px of the pose. */
export const ThinBody: React.FC<{ at: number; x: number; top: number; bot: number; w: number }> = ({ at, x, top, bot, w }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, 8], [0, 1], CL);
  const d = `M ${x} ${top} Q ${x + w * 0.62} ${top + 6} ${x + w * 0.5} ${top + 60} L ${x + w * 0.36} ${bot} L ${x - w * 0.36} ${bot} L ${x - w * 0.5} ${top + 60} Q ${x - w * 0.62} ${top + 6} ${x} ${top} Z`;
  return (
    <g>
      <path d={d} fill="#fff" opacity={0.18 * p} />
      <path d={d} fill="none" stroke="#fff" strokeWidth={14} strokeDasharray="34 22" pathLength={1000} strokeDashoffset={0} opacity={p} />
      <path d={d} fill="none" stroke="#e02b2b" strokeWidth={7} strokeDasharray="34 22" opacity={p} />
    </g>
  );
};

/** Arrow label (white caps, ink outline) with an arrow from the label to a point. Pops 7 f. */
export const ArrowLabel: React.FC<{ x: number; y: number; to: [number, number]; text: string[]; at: number; size?: number }> = ({ x, y, to, text, at, size = 62 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 7], [0, 1], { ...CL, easing: Easing.out(Easing.back(1.8)) });
  const a = Math.atan2(to[1] - y, to[0] - x);
  const sx0 = x + Math.cos(a) * 150, sy0 = y + Math.sin(a) * 70;
  const hx = to[0], hy = to[1];
  const ah = 34;
  return (
    <g>
      <g opacity={s}>
        <path d={`M ${sx0} ${sy0} Q ${(sx0 + hx) / 2} ${Math.min(sy0, hy) - 40} ${hx} ${hy}`} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
        <path d={`M ${sx0} ${sy0} Q ${(sx0 + hx) / 2} ${Math.min(sy0, hy) - 40} ${hx} ${hy}`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        <path d={`M ${hx} ${hy} l ${Math.cos(a + 2.6) * ah} ${Math.sin(a + 2.6) * ah} M ${hx} ${hy} l ${Math.cos(a - 2.6) * ah} ${Math.sin(a - 2.6) * ah}`} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
      </g>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {text.map((t, i) => <text key={i} y={(i - (text.length - 1) / 2) * size * 1.05 + size * 0.35} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={size} fill="#fff" stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke">{t}</text>)}
      </g>
    </g>
  );
};

/** Red blood drip running down a leg line from (x, y0) to (x2, y1) between `at` and `end`, pooling at the shoe. */
export const Drip: React.FC<{ x: number; y0: number; x2: number; y1: number; at: number; end: number; w?: number }> = ({ x, y0, x2, y1, at, end, w = 12 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, end], [0, 1], { ...CL, easing: Easing.inOut(Easing.quad) });
  const yy = y0 + (y1 - y0) * p, xx = x + (x2 - x) * p;
  const pool = f >= end ? interpolate(f - end, [0, 10], [0, 1], CL) : 0;
  const drop = (f - at) % 24;
  return (
    <g>
      <path d={`M ${x} ${y0} L ${xx} ${yy}`} stroke="#c8102e" strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${xx} ${yy - w * 0.4} q ${w * 0.9} ${w * 1.4} 0 ${w * 1.9} q ${-w * 0.9} ${-w * 0.5} 0 ${-w * 1.9} Z`} fill="#c8102e" stroke={INK} strokeWidth={2} />
      {p < 1 && drop < 14 && <circle cx={x + (x2 - x) * Math.min(1, p + drop / 60)} cy={yy + drop * 3} r={w * 0.45} fill="#c8102e" />}
      {pool > 0 && <ellipse cx={x2 + w * 1.5} cy={y1 + w * 0.8} rx={w * 3.2 * pool} ry={w * 0.9 * pool} fill="#c8102e" stroke={INK} strokeWidth={2} />}
    </g>
  );
};

/** Year counter box (top), counting `from` -> `to` between `at` and `end`, pops when it lands. */
export const YearCounter: React.FC<{ x: number; y: number; from: number; to: number; at: number; end: number }> = ({ x, y, from, to, at, end }) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [at, end], [from, to], CL));
  const pop = f >= end ? interpolate(f - end, [0, 6], [1.2, 1], CL) : 1;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-230} y={-80} width={460} height={150} rx={18} fill="#1d1712" opacity={0.72} />
      <g transform={`scale(${pop})`}><text y={44} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={118} fill="#fff">{v}</text></g>
    </g>
  );
};

/** Gazette insert overlay text (drawn in the pack Nashville Gazette's own px, 1068x809): the insults type on. */
export const GazetteText: React.FC<{ lines: [number, string][]; cps?: number }> = ({ lines, cps = 26 }) => {
  const f = useCurrentFrame();
  return (
    <g transform="rotate(-7 580 560)">
      <rect x={200} y={418} width={760} height={318} fill="#efe4cf" stroke={INK} strokeWidth={5} />
      <text x={580} y={456} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={26} fill="#7a2228" letterSpacing={3}>A CARD FROM C. DICKINSON</text>
      <line x1={230} y1={470} x2={930} y2={470} stroke={INK} strokeWidth={3} />
      {lines.map(([at, l], i) => {
        const n = Math.max(0, Math.floor(((f - at) / 30) * cps));
        if (f < at) return null;
        return <text key={i} x={580} y={540 + i * 82} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontStyle="italic" fontSize={64} fill="#1d1712">{l.slice(0, n)}</text>;
      })}
    </g>
  );
};

/** White wind streaks blowing across (coat flapping beat). */
export const Wind: React.FC<{ y: number; n?: number; dir?: 1 | -1 }> = ({ y, n = 4, dir = -1 }) => {
  const f = useCurrentFrame();
  return (
    <g stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.75}>
      {Array.from({ length: n }, (_, i) => {
        const ph = ((f + i * 11) % 40) / 40;
        const x = dir < 0 ? 2000 - ph * 2300 : -100 + ph * 2300;
        const yy = y + i * 70 - (i % 2) * 30;
        return <path key={i} d={`M ${x} ${yy} q ${dir * -90} -16 ${dir * -180} 0 q ${dir * -40} 10 ${dir * -60} -8`} opacity={Math.sin(ph * Math.PI)} />;
      })}
    </g>
  );
};

/** Small tremble / impact lines beside a point (the "click" of a hammer). */
export const ClickTicks: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 1 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 9) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinecap="round">
      {[-50, -10, 30].map((a, i) => <path key={i} transform={`rotate(${a})`} d={`M 0 -50 L 0 -${90 + (f % 2) * 10}`} />)}
    </g>
  );
};
