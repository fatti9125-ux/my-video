import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Episode, epDuration, makeAlign, Over, type EpData, type Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cap, SImg, Stamp } from "../Thanksgiving3/Kit";
import { MONTSERRAT } from "../fonts";
import { ActF, FileSpr, NameCardL } from "../AJ/AJ1bParts";
import { A, hs } from "../AJ/AJ2Parts";
import { VChar } from "../USD/VChar";
import { CamK, type CK } from "../WHD/WKit";
import { Ghost, INK, Plate } from "./VPDKit";
import { Q as Q0, Ramp } from "./VPD5";
import { Backs, Campus, Chair, Gym, Placard } from "./Sample40Bg";
import DATA from "./ep/sample40.json";

/** 40 s test sample (Dec 2026): Alben Barkley + Quill's sign-off, restaged with the full-film techniques of rule 65
 * (dimmed-but-acting name card, pile-up pull-back, everyone-but-one dimmed, tragedy behind a still Quill with the
 * delayed face, pay-off after the stamp, line-up pan). Coordinates here are screen pixels (no VPD5 scene scale). */
const D = DATA as unknown as EpData;
const { ln, wd } = makeAlign(D);
const BAR = "vd_barkley", TRU = "vd_truman", BUR = "vd_burr";
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const C = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
const K = 0.64, KG = 0.5, HQ = 450;

/** same 6-frame ease-out entrance from the right as Rig's `enter` (keeps his leg under him). */
const Slide: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const p = interpolate(useCurrentFrame() - at, [0, 6], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  return <g transform={`translate(${900 * (1 - p)} 0)`}>{children}</g>;
};
/** Quill with a drawn blink (3 frames, about every 2.5 s): the eye is covered with face cream outside the lens ring and a
 * lid arc is drawn; eye / lens geometry measured on each pose in its 512-unit space. */
const EYES: Record<string, { e: [number, number, number, number][]; l: [number, number, number][] }> = {
  speaking_facing_right: { e: [[226.5, 258, 9.6, 13], [291.8, 251, 9.4, 12.6]], l: [[237.7, 281.5, 15.6], [285.5, 274.8, 15.2]] },
  pardon_plea: { e: [[227, 248.5, 17, 19], [292, 248.5, 17, 19]], l: [[234.5, 277.5, 15.4], [285, 277.5, 15.4]] },
};
const Lids: React.FC<{ pose: string }> = ({ pose }) => {
  const f = useCurrentFrame(), g = EYES[pose];
  if (!g || (f + 46) % 76 >= 3) return null;
  return (
    <g>
      <mask id={`lid-${pose}`} maskUnits="userSpaceOnUse" x={150} y={200} width={200} height={110}><rect x={150} y={200} width={200} height={110} fill="#fff" />{g.l.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#000" />)}</mask>
      <g mask={`url(#lid-${pose})`}>{g.e.map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#fde4d4" />)}
        {g.e.map(([x, y, rx, ry], i) => <path key={`l${i}`} d={`M ${x - rx * 0.95} ${y + ry * 0.05} Q ${x} ${y + ry * 0.62} ${x + rx * 0.95} ${y + ry * 0.05}`} fill="none" stroke="#000" strokeWidth={4.6} strokeLinecap="round" />)}</g>
    </g>
  );
};
export const Q: React.FC<React.ComponentProps<typeof Q0>> = (p) => <Q0 {...p}><Lids pose={p.pose} />{p.children}</Q0>;
type M = "talk" | "wide" | "none";
/** Barkley at his own lectern (cut from the sheet's oration pose). `x,y` = centre / foot of the lectern drawing;
 * his face stays on the same spot when he throws his arms wide. */
const Speaker: React.FC<{ x: number; y: number; k: number; m?: [number, M][]; e?: number | [number, number][]; talk?: [number, number]; at?: number; enter?: boolean; }> =
  ({ x, y, k, m = [[0, "talk"]], e = 5, talk, at = 0, enter }) => {
    const id = `spk-${Math.round(x)}-${Math.round(y)}`, s = (k * 550) / 538, W = 958 * s, H = 1117 * s;
    const f = useCurrentFrame();
    let mode: M = m[0][1];
    for (const [t, v] of m) if (f >= t) mode = v;
    return (
      <g>
        {mode === "talk" && f >= at && <Slide at={enter ? at : -99}>
          {/* his leg reaches the same floor line as in the arms-wide drawing: the Act's own legs are clipped at the hem */}
          <g transform={`translate(${x - W / 2} ${y - H}) scale(${s})`}><path d="M 377 768 V 1071 H 314" fill="none" stroke="#0c0c0c" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" /></g>
          <clipPath id={id}><rect x={0} y={0} width={1920} height={y - 338 * s} /></clipPath></Slide>}
        {mode === "talk" && <g clipPath={`url(#${id})`}><ActF c={BAR} h={hs(BAR, 0, k)} x={x - 49 * s} y={y - 141 * s} at={at} e={e} talk={talk} gesture={13} stress enter={enter ? { from: "right", frames: 6, dist: 900 } : undefined} /></g>}
        {mode === "wide" && <FileSpr file="vpd/props/barkley_wide.png" W={958} H={1117} x={x} y={y} h={H} />}
        <SImg href={staticFile("vpd/props/barkley_lectern.png")} x={x - W / 2} y={y - H} width={W} height={H} />
      </g>
    );
  };
const Shade: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.13} fill="#1a0e08" opacity={0.32} />;

/** Everything goes dark except one soft cone of light from above. */
export const Beam: React.FC<{ x: number; y: number; w: number; at?: number; frames?: number; o: number; id: string }> = ({ x, y, w, at = 0, frames = 1, o, id }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + frames], [0, 1], CL);
  if (p <= 0) return null;
  return (
    <g opacity={p}>
      <defs>
        <filter id={`${id}-b`} x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation={16} /></filter>
        <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
          <rect width={1920} height={1080} fill="#fff" />
          <g filter={`url(#${id}-b)`} fill="#000"><path d={`M ${x - w * 0.16} -60 H ${x + w * 0.16} L ${x + w / 2} ${y} H ${x - w / 2} Z`} /><ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.09} /></g>
        </mask>
      </defs>
      <rect width={1920} height={1080} fill="#060812" opacity={o} mask={`url(#${id})`} />
      <path d={`M ${x - w * 0.16} -60 H ${x + w * 0.16} L ${x + w / 2} ${y} H ${x - w / 2} Z`} fill="#ffe7a8" opacity={0.07} filter={`url(#${id}-b)`} />
      {Array.from({ length: 16 }, (_, i) => { const yy = ((i * 131 + f * (0.7 + (i % 3) * 0.3)) % 760) + 60, q = yy / y; return <circle key={i} cx={x + Math.sin(i * 2.4 + f / 40) * w * 0.38 * q} cy={yy} r={2 + (i % 3)} fill="#fff3cf" opacity={0.45} />; })}
    </g>
  );
};
/** Growing tower of speech pages: `n` sheets land one after another from `at`. */
const Tower: React.FC<{ x: number; y: number; n: number; at: number; every?: number; seed?: number }> = ({ x, y, n, at, every = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = f - at - i * every;
        if (t < 0) return null;
        const dy = -260 * (1 - Math.min(1, t / 4)) ** 2, q = (i * 7 + seed * 3) % 11;
        return <g key={i} transform={`translate(${x + (q - 5) * 3.2} ${y - i * 21 + dy}) rotate(${(q - 5) * 0.7})`}>
          <path d="M -92 0 L -72 -26 H 96 L 80 0 Z" fill="#fdf8ea" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><rect x={-92} y={0} width={172} height={17} fill="#e9dfc6" stroke={INK} strokeWidth={4} />
          <path d="M -88 6 H 76 M -88 11 H 76" stroke="#b9ab89" strokeWidth={2} />{i === n - 1 && <path d="M -58 -18 H 62 M -64 -11 H 40" stroke="#6b6f86" strokeWidth={3.5} />}</g>;
      })}
    </g>
  );
};
/** Wall clock whose hands race. */
export const Clock: React.FC<{ x: number; y: number; at: number; r?: number }> = ({ x, y, at, r = 78 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 4, 7], [0.2, 1.12, 1], CL), a = (f - at) * 34;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill="#8a5a30" stroke={INK} strokeWidth={6} /><circle r={r * 0.82} fill="#fdf8ea" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d={`M 0 ${-r * 0.72} V ${-r * 0.6}`} stroke={INK} strokeWidth={5} />)}
      <path transform={`rotate(${a})`} d={`M 0 6 V ${-r * 0.62}`} stroke={INK} strokeWidth={6} strokeLinecap="round" /><path transform={`rotate(${a / 12 + 60})`} d={`M 0 6 V ${-r * 0.42}`} stroke={INK} strokeWidth={8} strokeLinecap="round" /><circle r={7} fill={INK} />
    </g>
  );
};
/** Days going by: the room flickers day -> night -> day. */
const Days: React.FC<{ at: number; period?: number }> = ({ at, period = 13 }) => {
  const f = useCurrentFrame();
  return f < at ? null : <rect width={1920} height={1080} fill="#0c1636" opacity={0.3 - 0.3 * Math.cos(((f - at) / period) * Math.PI * 2)} />;
};
const Zzz: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return <g fontFamily={MONTSERRAT} fontWeight={800} fill="#fff" stroke={INK} strokeWidth={7} paintOrder="stroke">{[0, 1, 2].map((i) => { const q = ((f - at + i * 13) % 39) / 39; return <text key={i} x={x + q * 70 + Math.sin(q * 7) * 8} y={y - q * 110} fontSize={34 + q * 30} opacity={q > 0.8 ? (1 - q) * 5 : 1}>Z</text>; })}</g>;
};
const Asleep: React.FC<{ c: string; x: number; y: number; h: number; flip?: boolean; at: number; wake?: number }> = ({ c, x, y, h, flip, at, wake }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  if (wake !== undefined && f >= wake) return <VChar c={c} x={x} y={y} h={h} flip={flip} e="surprised" fx="shock" pose={5} />;
  return <><VChar c={c} x={x} y={y} h={h} flip={flip} e="solemn" blinkNow rot={(flip ? 1 : -1) * (5 + Math.sin(f / 13) * 1.6)} /><Zzz x={flip ? x - 150 : x + 40} y={y - h - 6} at={at + 4} /></>;
};
/** Horizontal pan of the world, plate moving slower than the people. */
const PanX: React.FC<{ a: number; b: number; from: number; to: number; k?: number; children: React.ReactNode }> = ({ a, b, from, to, k = 1, children }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${-k * interpolate(f, [a, b], [from, to], { ...CL, easing: Easing.inOut(Easing.cubic) })} 0)`}>{children}</g>;
};
const Dim: React.FC<{ until: number; o: number }> = ({ until, o }) => (useCurrentFrame() < until ? <AbsoluteFill style={{ background: `rgba(5,6,12,${o})` }} /> : null);
/** Ghost rising out of the beam. */
const Rise: React.FC<{ at: number; d: number; children: React.ReactNode }> = ({ at, d, children }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f - at, [0, 14], [0, 1], { ...CL, easing: Easing.out(Easing.cubic) });
  return <g transform={`translate(0 ${d * (1 - p) + Math.sin(f / 9) * 5 * p})`} opacity={p}>{children}</g>;
};
/** The 1800 count: Burr and Jefferson, both on 73. */
const Tied: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 4, 7], [0.3, 1.08, 1], CL), v = Math.round(interpolate(f - at, [0, 12], [0, 73], CL));
  const side = (dx: number, img: string, w: number, h: number) => (
    <g transform={`translate(${dx} 0)`}>
      <SImg href={staticFile(`tg2/vp/${img}/8.png`)} x={-150 - (w * 190) / h / 2} y={-100} width={(w * 190) / h} height={190} />
      <text x={62} y={52} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={150} fill="#d62828">{v}</text>
    </g>);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-520} y={-130} width={1040} height={260} rx={18} fill="#fbf6ea" stroke={INK} strokeWidth={8} />
      <path d="M 0 -112 V 112" stroke={INK} strokeWidth={6} strokeDasharray="16 12" />
      {side(-250, "vd_burr", 534, 603)}{side(262, "vd_jefferson", 601, 611)}
    </g>
  );
};

const senate = <Plate n="senate" zoom={1.5} ox={960} oy={1040} />;
const LX = 1300, LY = 1010, GX = 1060, GY = 856;
const gymSet = (cheer?: [number, number]) => (<>
  <Chair x={GX - 250} y={GY - 10} s={KG * 1.02} />
  <Shade x={GX + 10} y={GY - 2} r={170} />
</>);
const hall = (cheer?: [number, number]) => (<>
  <Placard x={135} y={650} t="OHIO" d={1} cheer={cheer} /><Placard x={1782} y={690} t="TEXAS" d={2} c="#c8362e" cheer={cheer} />
  <Placard x={215} y={812} t="IOWA" d={3} c="#2f4f8f" cheer={cheer} /><Placard x={1620} y={826} t="KENTUCKY" d={4} cheer={cheer} />
  <Backs y={985} n={15} r={40} seed={2} cheer={cheer} /><Backs y={1032} n={12} r={52} seed={5} cheer={cheer} />
</>);

const S1 = ln(0), at1 = (s: number) => Math.round(s * 30);
const VPS: [string, number][] = [["vd_breckinridge", 630], ["vd_wallace", 1010], ["vd_gore", 1390]];
const lawn = (dx = 0) => <SImg href={staticFile("whd/bg/01_White_House_North_Day.jpg")} x={-160 + dx} y={-250} width={2500} height={1406} preserveAspectRatio="xMidYMid slice" />;

const SHOTS: Shot[] = [
  /* 0-2: name card (dimmed, still acting) -> Quill presents -> arms wide -> pull back: he has been at it for days */
  { a: 0, amb: [["room", 0.06]], sfx: [[at1(wd(2, "really")) + 2, "whoosh", 0.16], [at1(wd(2, "really")) + 8, "paper", 0.18]], el: (_t, dur) => {
    const cd = at1(ln(1)), lo = at1(wd(1, "loved")), sp = at1(wd(1, "speeches")), re = at1(wd(2, "really"));
    return (<>
      <CamK dur={dur} drift={0} keys={[C(0, 1.16, 1000, 470), C(cd, 1, 960, 540, 9), C(sp - 2, 1.72, LX, 470, 8), C(re, 1, 960, 540, 13, "inOut")]}>
        <Svg bg={<>{senate}<Days at={re} /></>}>
          <Clock x={760} y={170} at={re} />
          <Shade x={LX} y={LY - 6} r={250} />
          <Asleep c="william_langer" x={1790} y={1000} h={500} flip at={re + 9} />
          <Speaker x={LX} y={LY} k={K} m={[[0, "talk"], [sp, "wide"], [re + 9, "talk"]]} e={[[0, 5], [18, 1], [cd, 0], [lo, 5]]} talk={[8, 999]} />
          <Tower x={760} y={985} n={17} at={re + 1} seed={1} /><Tower x={1610} y={1030} n={11} at={re + 4} seed={4} />
          <Asleep c="joseph_mccarthy" x={140} y={1000} h={500} at={re + 9} />
          <Steps s={[[0, <Q key="a" pose="speaking_facing_right" x={430} y={1010} h={HQ} at={cd} enter={{ from: "left", frames: 6, dist: 700 }} />], [re + 4, <Q key="b" pose="deadpan_wings_folded" x={430} y={1010} h={HQ} />]]} />
        </Svg>
      </CamK>
      <Dim until={cd} o={0.62} />
      <NameCardL name="Alben Barkley" sub="" until={cd} />
    </>);
  } },
  /* 3a: Truman's vice president: two-shot, he takes his leave */
  { a: ln(3), amb: [["room", 0.06]], el: (t, dur) => {
    const tr = t(wd(3, "truman")), pr = t(wd(3, "president"));
    return (
      <CamK dur={dur} keys={[C(0, 1.0), C(tr, 1.18, 813, 560, 10), C(pr + 2, 1, 960, 540, 12, "inOut")]}>
        <Svg bg={<Plate n="vproom" zoom={1.35} ox={960} oy={1010} />}>
          <Shade x={700} y={1006} r={150} /><Shade x={1230} y={1006} r={150} />
          <Q pose="speaking_facing_right" x={290} y={1012} h={HQ} />
          <A c={TRU} x={700} y={1006} k={0.66} e={[[0, 0], [tr, 5], [pr + 8, 0], [pr + 20, 5]]} gesture={12} />
          <Swap t={pr + 4}
            a={<A c={BAR} x={1230} y={1006} k={K} flip e={[[0, 0], [tr + 4, 5]]} gesture={8} />}
            b={<ActF c={BAR} h={hs(BAR, 0, K)} x={1230} y={1006} at={pr + 4} walk={1} e={5} />} />
        </Svg>
      </CamK>);
  } },
  /* 3b: ...right back to the Senate: same set, same framing, he skids in behind the same lectern */
  { a: wd(3, "right"), amb: [["room", 0.06]], el: (t, dur) => {
    const se = t(wd(3, "senate"));
    return (
      <CamK dur={dur} shake={[[se, 7, 9]]} keys={[C(0, 1.0), C(se - 2, 1.08, 1200, 560, 8)]}>
        <Svg bg={senate}>
          <Shade x={LX} y={LY - 6} r={250} />
          <Asleep c="william_langer" x={1770} y={1000} h={500} flip at={0} wake={se + 4} />
          <Speaker x={LX} y={LY} k={K} at={5} enter m={[[0, "talk"], [se, "wide"], [se + 24, "talk"]]} e={5} talk={[se + 24, 999]} />
          <Steps s={[[0, <Q key="a" pose="speaking_facing_right" x={430} y={1010} h={HQ} />], [se + 4, <Q key="b" pose="nervous_side_glance" x={430} y={1010} h={HQ} />]]} />
        </Svg>
      </CamK>);
  } },
  /* 4: Washington and Lee, April 30, 1956 */
  { a: ln(4), amb: [["birds", 0.1]], el: (_t, dur) => (<>
    <CamK dur={dur} drift={0.07} keys={[C(0, 1.0, 960, 470)]}>
      <Svg bg={<Campus />}>
        <Shade x={1330} y={944} r={86} /><Shade x={1500} y={946} r={86} /><Shade x={330} y={1004} r={130} />
        <VChar c="kent_state_student" x={1330} y={944} h={390} pose={2} walk={[0, 200]} dir={1} e="pleased" />
        <VChar c="andrew_goodman" x={1520} y={948} h={390} pose={2} walk={[0, 200]} dir={1} talk={[0, 0]} />
        <Q pose="speaking_facing_right" x={330} y={1006} h={HQ} />
      </Svg>
    </CamK>
    <Cap text="April 30, 1956" />
  </>) },
  /* 5: close on the speaker, then the whole gym */
  { a: ln(5), amb: [["crowd", 0.1]], sfx: [[Math.round((wd(5, "convention") - ln(5)) * 30), "cheer", 0.13]], el: (t, dur) => {
    const mo = t(wd(5, "mock")), co = t(wd(5, "convention")), sv = t(wd(5, "seventy"));
    return (
      <CamK dur={dur} keys={[C(0, 2.0, 1090, 500), C(mo - 5, 1, 960, 540, 15, "inOut")]}>
        <Svg bg={<Gym />}>
          {gymSet()}
          <Speaker x={GX} y={GY} k={KG} m={[[0, "talk"], [co + 6, "wide"], [co + 32, "talk"]]} e={[[0, 1], [sv, 5], [sv + 22, 1], [co, 5]]} talk={[0, 999]} />
          <Shade x={455} y={852} r={90} />
          <Q pose="speaking_facing_right" x={455} y={852} h={330} flip={false} />
          {hall([co, co + 58])}
        </Svg>
      </CamK>);
  } },
  /* 6: his own words: Quill's beak shuts, the hall goes dark, one beam, slow push */
  { a: ln(6), amb: [["crowd", 0.05]], sfx: [[Math.round((wd(6, "mighty") - ln(6)) * 30) + 6, "applause", 0.14]], el: (t, dur) => {
    const I = t(wd(6, "i")), se = t(wd(6, "servant")), lo = t(wd(6, "lord")), si = t(wd(6, "sit")), mi = t(wd(6, "mighty"));
    return (
      <CamK dur={dur} drift={0.02} keys={[C(0, 1.0), C(I, 1.35, 1010, 520, 40, "inOut"), C(se + 8, 2.05, 1130, 470, 60, "inOut"), C(mi - 4, 1.72, 1150, 490, 9)]}>
        <Svg bg={<Gym />}>
          {gymSet()}
          <Speaker x={GX} y={GY} k={KG} m={[[0, "talk"], [mi, "wide"]]} e={[[0, 5], [I, 1], [se, 5], [lo + 14, 1], [si, 1]]} talk={[I - 2, 999]} />
          <Shade x={455} y={852} r={90} />
          <Steps s={[[0, <Q key="a" pose="speaking_facing_right" x={455} y={852} h={330} />], [I - 2, <Q key="b" talk={false} pose="speaking_facing_right" x={455} y={852} h={330} />]]} />
          {hall()}
          <Beam id="bm6" x={GX - 20} y={GY - 4} w={520} at={I} frames={26} o={0.74} />
        </Svg>
      </CamK>);
  } },
  /* 7-8: the collapse plays dim behind Quill; his face takes a second to catch up */
  { a: ln(7), amb: [["room", 0.05]], sfx: [[Math.round((wd(7, "collapsed") - ln(7)) * 30), "thud", 0.2]], el: (t, dur) => {
    const co = t(wd(7, "collapsed")), s = (KG * 550) / 538;
    return (<>
      <CamK dur={dur} drift={0.05} keys={[C(0, 1.4, 900, 560)]}>
        <Svg bg={<Gym />}>
          <Shade x={GX + 10} y={GY - 2} r={170} />
          <Swap t={co}
            a={<><Chair x={GX - 250} y={GY - 10} s={KG * 1.02} /><Speaker x={GX} y={GY} k={KG} e={4} /></>}
            b={<><FileSpr file="vpd/props/barkley_seat.png" W={592} H={978} x={GX - 262} y={GY - 6} h={978 * s} /><Speaker x={GX} y={GY} k={KG} m={[[0, "none"]]} /></>} />
          {hall()}
          <rect width={1920} height={1080} fill="#060812" opacity={0.72} />
        </Svg>
      </CamK>
      <Over>
        <Steps s={[[0, <Q key="a" pose="speaking_facing_right" x={350} y={1030} h={600} />], [co + 24, <Q key="b" pose="pardon_plea" x={350} y={1030} h={600} />]]} />
      </Over>
    </>);
  } },
  /* 9: empty lectern, one beam, the stamp, and then he is back at it */
  { a: ln(9), amb: [["room", 0.05]], el: (t, dur) => {
    const ex = t(wd(9, "exactly")), lo = t(wd(9, "loved"));
    return (<>
      <CamK dur={dur} drift={0.03} keys={[C(0, 1.28, 760, 520)]}>
        <Svg bg={<Gym />}>
          {gymSet()}
          {hall()}
          <Rise at={lo} d={120}><Ghost amp={6}>
            <Swap t={lo + 16} a={<ActF c={BAR} h={hs(BAR, 0, KG)} x={GX - 25} y={GY - 72} e={5} gesture={13} />}
              b={<ActF c={BAR} h={hs(BAR, 0, KG)} x={GX - 25} y={GY - 72} e={5} talk={[0, 999]} gesture={16} />} /></Ghost></Rise>
          <Speaker x={GX} y={GY} k={KG} m={[[0, "none"]]} />
          <Beam id="bm9" at={-1} x={GX - 6} y={GY - 4} w={470} o={0.8} />
        </Svg>
      </CamK>
      <Over><Steps s={[[0, <Q key="a" pose="pardon_plea" x={330} y={1020} h={HQ} />], [lo + 8, <Q key="b" pose="speaking_facing_right" x={330} y={1020} h={HQ} />]]} /></Over>
      <Stamp lines={["LAST SPEECH"]} at={ex + 4} x={560} y={300} rot={-6} variant="dark" darken={false} />
    </>);
  } },
  /* 10: next time: Quill opens the line-up, the camera runs along it */
  { a: ln(10) - 0.12, amb: [["birds", 0.07]], el: (t, dur) => {
    const d = t(wd(10, "doing")), al = t(wd(10, "almost")), be = t(wd(10, "became"));
    const who: [string, number][] = [[BUR, 1350], ...VPS.map(([c, x]) => [c, x + 1100] as [string, number])];
    return (
      <Svg bg={<PanX a={d} b={be + 6} from={0} to={1100} k={0.32}>{lawn()}</PanX>}>
        <PanX a={d} b={be + 6} from={0} to={1100}>
          <Q pose="speaking_facing_right" x={470} y={1000} h={540} />
          {who.map(([c, x], i) => <g key={c}><Shade x={x} y={1002} r={130} /><A c={c} x={x} y={1004} k={0.62} e={[[0, 0], [d + 16 + i * 8, 5], [al + 6 + i * 3, i === 3 ? 3 : 4]]} gesture={8} /></g>)}
        </PanX>
      </Svg>);
  } },
  /* 11: and one of them tied: everyone but Burr goes dark */
  { a: ln(11), amb: [["birds", 0.07]], sfx: [[Math.round((wd(11, "tied") - ln(11)) * 30) + 12, "ding", 0.14]], el: (t, dur) => {
    const on = t(wd(11, "one")), ti = t(wd(11, "tied")), jo = t(wd(11, "job"));
    return (
      <Svg bg={lawn(-352)}>
        {VPS.map(([c, x]) => <g key={c}><Shade x={x} y={1002} r={130} /><A c={c} x={x} y={1004} k={0.62} e={c === "vd_gore" ? 3 : 4} /></g>)}
        <Ramp at={on} frames={5} from={0} to={0.8}><rect width={1920} height={1080} fill="#060812" /></Ramp>
        <Shade x={250} y={1002} r={130} />
        <A c={BUR} x={250} y={1004} k={0.62} e={[[0, 4], [on + 4, 0], [ti + 4, 5], [jo, 2]]} gesture={12} />
        <Q pose="speaking_facing_right" x={1705} y={1006} h={HQ} flip enter={{ from: "right", frames: 6, dist: 400 }} />
        <Tied at={ti} x={1000} y={215} />
      </Svg>);
  } },
  /* 12-13: sign-off */
  { a: ln(12), sfx: [[Math.round((D.dur - 0.2 - ln(12)) * 30), "ding", 0.1]], el: (_t, dur) => {
    const end = Math.round((41.02 - ln(12)) * 30);
    return (
      <CamK dur={dur} drift={0} keys={[C(0, 1.0), C(4, 1.14, 960, 560, 10)]}>
        <Svg bg={<Plate n="teal" />}>
          <Swap t={end} a={<Q pose="speaking_facing_right" x={960} y={985} h={700} />} b={<Q pose="closing_hoo" x={960} y={985} h={700} />} />
        </Svg>
      </CamK>);
  } },
];
void S1;
export const SAMPLE40_DURATION = epDuration(D);
export const Sample40: React.FC = () => <Episode data={D} shots={SHOTS} />;
