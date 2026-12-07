import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Episode, epDuration, makeAlign, Over, type Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cap, QMarks, Quill, Speed, Stamp } from "../Thanksgiving3/Kit";
import { Bubble, Sweat, USMap, V, mapXY, INK } from "../VP/VKit";
import { CamK, Rain, type CK } from "../WHD/WKit";
import { Tag2 } from "../WHD/WH1Parts";
import { AJPlate } from "./AJKit";
import { BulletBoard, Grade, NameCardL, YearFlip } from "./AJ1bParts";
import { Grave, SIL, SilFig } from "./AJ1aParts";
import { A, BigT, CardN, CountUp, Crowd, Drop, fc, Hop, Ink, MapArrow, MapLabel, MapZoom, P, Pop, Prop, Teal } from "./AJ2Parts";
import DATA from "./ep/aj3.json";

/**
 * "Andrew Jackson, but Only the Unhinged Parts", Part 3 (master VO 5:37.6-7:52.8): Number 7 The Party (lines 0-15),
 * Number 8 The Petticoat Affair (16-32), Number 9 The Removal (33-45). Number 9 is played straight: no gags, no comic
 * SFX, Quill deadpan, maps / timeline / walking families in the rain. Every beat lands on a word (`wd`).
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln, wd } = makeAlign(D);
const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
const sx = (i: number, w: string, d = 0, base = i) => Math.round((wd(i, w) - ln(base)) * 30) + d;

const JP = "aj2_president", ACT = "aj2_actions", EAT = "aj2_eaton", PEG = "aj2_peggy", FLO = "aj2_floride", RAC = "aj2_rachel",
  CLY = "aj2_clay", CAL = "aj2_calhoun", JQ = "aj2_jqadams", MVB = "aj2_vanburen";
const ROOM: [string, number][] = [["room", 0.07]];
const PARTY: [string, number][] = [["crowd", 0.09], ["room", 0.04]];
const LAWN: [string, number][] = [["birds", 0.08], ["crowd", 0.06]];
const RAIN: [string, number][] = [["rain", 0.1], ["wind", 0.05]];
const QUIET: [string, number][] = [["wind", 0.06]];

/** Quill in his studio (beak on the VO); optional bullet board. */
const Studio: React.FC<{ dur: number; pose?: string; board?: number; keys?: CK[]; quillX?: number; children?: React.ReactNode }> = ({ dur, pose = "speaking_facing_right", board, keys, quillX = 620, children }) => (
  <CamK dur={dur} keys={keys ?? [K(0, 1.0, 960, 560), K(4, 1.12, quillX + 80, 620, Math.max(10, dur - 6), "inOut")]}>
    <Svg bg={<AJPlate n="studio" />}>
      {board !== undefined && <BulletBoard x={1360} y={1010} w={760} n={board} />}
      <Quill pose={pose} x={quillX} y={1010} h={470} talk />
      {children}
    </Svg>
  </CamK>
);

/** Heart pops (friendship / romance), optionally with a "?" (rumor). */
const Hearts: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (<g>{[[-90, 0, 1], [0, -70, 1.3], [95, -10, 0.9]].map(([dx, dy, k], i) => {
    const t = f - at - i * 4;
    if (t < 0) return null;
    const q = Math.min(1, t / 6) * k * s, yy = y + dy * s - t * 1.2;
    return <path key={i} transform={`translate(${x + dx * s} ${yy}) scale(${q})`} d="M 0 30 C -60 -10 -40 -60 0 -30 C 40 -60 60 -10 0 30 Z" fill="#e0394a" stroke={INK} strokeWidth={6} />;
  })}</g>);
};
/** Idea bulb popping over someone's head. */
const Bulb: React.FC<{ x: number; y: number; at: number; s?: number }> = ({ x, y, at, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = interpolate(f - at, [0, 4, 7], [0.2, 1.15, 1], { extrapolateRight: "clamp" }) * s;
  const glow = (f - at) % 8 < 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} transform={`rotate(${a})`} x1={0} y1={-95} x2={0} y2={glow ? -130 : -120} stroke="#f2c94c" strokeWidth={9} strokeLinecap="round" />)}
      <path d="M 0 -80 C 50 -80 70 -40 60 -10 C 50 15 30 25 28 45 L -28 45 C -30 25 -50 15 -60 -10 C -70 -40 -50 -80 0 -80 Z" fill="#fff3a6" stroke={INK} strokeWidth={7} />
      <rect x={-26} y={45} width={52} height={30} rx={6} fill="#9aa0a6" stroke={INK} strokeWidth={6} />
    </g>
  );
};
/** A crack running down a scene at x, drawn top->bottom over 6 f; the two halves then slide apart (children split). */
const Split: React.FC<{ x: number; at: number; gap?: number; left: React.ReactNode; right: React.ReactNode }> = ({ x, at, gap = 70, left, right }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const g = interpolate(f - at, [6, 14], [0, gap], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pts = Array.from({ length: 13 }, (_, i) => [x + (i % 2 ? 26 : -26) * (i ? 1 : 0), i * 90] as [number, number]);
  const shown = pts.slice(0, Math.max(1, Math.ceil(p * pts.length)));
  return (
    <g>
      <g transform={`translate(${-g} 0)`}>{left}</g>
      <g transform={`translate(${g} 0)`}>{right}</g>
      {p > 0 && <path d={"M " + shown.map((v) => v.join(" ")).join(" L ")} fill="none" stroke={INK} strokeWidth={g > 0 ? 18 + g * 0.6 : 14} strokeLinejoin="miter" />}
      {p > 0 && <path d={"M " + shown.map((v) => v.join(" ")).join(" L ")} fill="none" stroke="#f4efe2" strokeWidth={4} strokeLinejoin="miter" />}
    </g>
  );
};
/** Soldier silhouette (shako + musket), standing; same ink as the family silhouettes. */
const Soldier: React.FC<{ x: number; y: number; h: number; flip?: boolean }> = ({ x, y, h, flip }) => {
  const s = h / 100;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill={SIL} stroke={SIL} strokeLinecap="round" strokeLinejoin="round">
      <path d="M -4 -42 L -4 -1 L -9 -1 M 4 -42 L 4 -1 L 9 -1" fill="none" strokeWidth={4.4} />
      <path d="M -10 -76 L 10 -76 L 9 -40 L -9 -40 Z" strokeWidth={2} />
      <circle cx={0} cy={-84} r={8} />
      <path d="M -8 -90 L 8 -90 L 7 -104 L -7 -104 Z" strokeWidth={2} />
      <path d="M 10 -72 L 16 -50" fill="none" strokeWidth={3.4} />
      <path d="M 18 -18 L 18 -112 M 18 -112 L 18 -124" fill="none" strokeWidth={2.6} />
    </g>
  );
};
/** Families walking west on the road (silhouettes, the mother carrying a baby), depth-scaled. */
const Families: React.FC<{ x: number; y: number; h: number; walk?: number; at?: number; n?: number; gap?: number }> = ({ x, y, h, walk = -1, at = 0, n = 2, gap = 210 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const xx = x + i * gap * (h / 300);
      return (
        <g key={i}>
          <SilFig kind="mom" x={xx} y={y} h={h} flip walk={walk} walkFrom={at + i * 5} baby={i % 2 === 0 ? 1 : undefined} />
          <SilFig kind="boy" x={xx + 80 * (h / 300)} y={y} h={h * 0.62} flip walk={walk} walkFrom={at + i * 5 + 3} />
        </g>
      );
    })}
  </g>
);
/** Homeland regions (approximate, for the explainer map) and Indian Territory. */
const LANDS: Record<string, [number, number][]> = {
  cherokee: [[-85.8, 35.2], [-83.2, 35.6], [-82.8, 34.7], [-84, 34.0], [-85.6, 34.2]],
  creek: [[-86.6, 33.5], [-85.0, 33.5], [-84.9, 32.2], [-86.4, 31.9]],
  chickasaw: [[-89.6, 35.0], [-88.0, 35.0], [-87.9, 33.8], [-89.4, 33.6]],
  choctaw: [[-90.4, 33.3], [-88.6, 33.2], [-88.5, 31.6], [-90.2, 31.8]],
  seminole: [[-82.6, 29.5], [-81.2, 29.5], [-80.6, 27.2], [-81.9, 26.8], [-82.6, 28]],
  territory: [[-100, 37], [-94.6, 37], [-94.4, 33.7], [-100, 34.5]],
};
const polyLL = (pts: [number, number][]) => pts.map(([lo, la], i) => `${i ? "L" : "M"} ${mapXY(lo, la).join(" ")}`).join(" ") + " Z";
const Land: React.FC<{ k: string; at: number; color?: string }> = ({ k, at, color = "#5f9a52" }) => {
  const f = useCurrentFrame();
  const o = interpolate(f - at, [0, 7], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o <= 0) return null;
  return <path d={polyLL(LANDS[k])} fill={color} opacity={o} stroke={INK} strokeWidth={2} strokeDasharray="6 4" />;
};
const NATIONS: { k: string; name: string; lon: number; lat: number; word: [number, string]; d?: number }[] = [
  { k: "cherokee", name: "CHEROKEE", lon: -84.4, lat: 35.9, word: [37, "cherokee"] },
  { k: "choctaw", name: "CHOCTAW", lon: -89.5, lat: 31.1, word: [37, "choctaw"], d: -12 },
  { k: "creek", name: "CREEK", lon: -85.6, lat: 31.4, word: [37, "creek"] },
  { k: "chickasaw", name: "CHICKASAW", lon: -88.8, lat: 35.5, word: [37, "chickasaw"] },
  { k: "seminole", name: "SEMINOLE", lon: -81.6, lat: 30.1, word: [38, "seminole"] },
];
/** The removal map (shared by lines 36-39): absolute VO seconds -> local frame via t(). */
const RemovalMap: React.FC<{ t: (s: number) => number; arrowsAt?: number; territoryAt?: number }> = ({ t, arrowsAt = 1e9, territoryAt = 1e9 }) => (
  <MapZoom lon={-89} lat={32.6} z={2.05}>
    {NATIONS.map((n) => <Land key={n.k} k={n.k} at={t(wd(n.word[0], n.word[1])) + (n.d ?? 0)} />)}
    <Land k="territory" at={territoryAt} color="#c9a24a" />
    {NATIONS.map((n) => <MapLabel key={n.name} lon={n.lon} lat={n.lat} text={n.name} size={15} at={t(wd(n.word[0], n.word[1])) + (n.d ?? 0)} />)}
    <MapLabel lon={-97.3} lat={35.6} text="INDIAN TERRITORY" size={14} at={territoryAt} color="#f2c94c" />
    {[[-84.4, 34.8], [-85.7, 32.7], [-88.8, 34.4], [-89.4, 32.5], [-81.8, 28.2]].map(([lo, la], i) => (
      <MapArrow key={i} a={[lo, la]} b={[-96.5 + (i % 3) * 0.8, 34.6 + (i % 2) * 0.9]} at={arrowsAt + i * 5} frames={28} w={6} bend={i === 4 ? -0.25 : 0.12} />
    ))}
  </MapZoom>
);
/** Five figure icons for "one in five": `dimAt` greys the last one. */
const FiveFigures: React.FC<{ at: number; dimAt: number }> = ({ at, dimAt }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: 5 }, (_, i) => {
        if (f < at + i * 3) return null;
        const x = 560 + i * 200, dim = i === 4 && f >= dimAt;
        const o = dim ? interpolate(f - dimAt, [0, 12], [1, 0.25], { extrapolateRight: "clamp" }) : 1;
        return (
          <g key={i} opacity={o} transform={`translate(${x} 640)`}>
            <circle cx={0} cy={-170} r={46} fill="#f4efe2" stroke={INK} strokeWidth={6} />
            <path d="M -62 40 L -62 -60 Q -62 -110 0 -110 Q 62 -110 62 -60 L 62 40 Z" fill="#f4efe2" stroke={INK} strokeWidth={6} />
          </g>
        );
      })}
    </g>
  );
};
/** Timeline on the teal plate: dots pop on their frames. */
const Timeline: React.FC<{ items: { x: number; year: string; label: string[]; at: number; hot?: boolean }[]; lineAt?: number }> = ({ items, lineAt = 0 }) => {
  const f = useCurrentFrame();
  const w = interpolate(f - lineAt, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <g>
      <line x1={220} y1={560} x2={220 + 1480 * w} y2={560} stroke="#f4efe2" strokeWidth={12} strokeLinecap="round" />
      {items.map((it, i) => (
        <Pop key={i} at={it.at} cx={it.x} cy={560}>
          <circle cx={it.x} cy={560} r={34} fill={it.hot ? "#d62828" : "#f2c94c"} stroke={INK} strokeWidth={7} />
          <BigT x={it.x} y={480} text={it.year} size={84} at={it.at} />
          {it.label.map((l, j) => <BigT key={j} x={it.x} y={680 + j * 62} text={l} size={50} at={it.at} fill="#dfe9e6" />)}
        </Pop>
      ))}
    </g>
  );
};

// staging constants
const RK = 0.6, RY = 1010; // reception / parlor floor
const JF = fc(JP, 960, 1100, 0.92); // Jackson close-up face

export const SHOTS_3: Shot[] = [
  // 0 Number 7: The Party.  Chapter card over the dimmed White House.
  { a: ln(0), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.1, 960, 560, Math.max(10, dur - 4), "inOut")]}>
      <Svg bg={<AJPlate n="whExt" />}><Grade color="#d88a2a" o={0.08} /></Svg>
    </CamK>
    <CardN n={7} title="The Party" />
  </>), amb: LAWN, sfx: [[0, "whoosh", 0.12], [2, "sub_thump", 0.22]] },

  // 1 March 4th, 1829. Inauguration Day.  Jackson on the portico steps; crowd on the lawn; date caption, then tag.
  { a: ln(1), el: (t, dur) => {
    const ia = t(wd(1, "inauguration"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ia, 1.18, 960, 640, 10, "inOut")]}>
        <Svg bg={<AJPlate n="whExt" />}>
          <A c={JP} x={960} y={880} k={0.3} e={[[0, 5]]} gesture={ia} />
          <Crowd y={1120} x0={-80} x1={2000} n={9} h={290} rows={2} hop={8} seed={3} />
        </Svg>
      </CamK>
      <Steps s={[[0, <Cap text="March 4, 1829" />], [ia, <Over><Tag2 x={960} y={170} text="INAUGURATION DAY" at={ia} size={92} color="#f2c94c" /></Over>]]} />
    </>);
  }, amb: LAWN, sfx: [[sx(1, "inauguration"), "cheer", 0.08]] },

  // 2 Jackson invites the public to the White House,  close on Jackson, pleased; OPEN HOUSE card pops on "public".
  { a: ln(2), el: (t, dur) => {
    const inv = t(wd(2, "invites")), pu = t(wd(2, "public"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(inv, 1.08, 900, 560, 8)]}>
        <Svg bg={<AJPlate n="whExt" zoom={1.6} ox={960} oy={760} />}>
          <A c={JP} x={700} y={1100} k={0.85} e={[[0, 0], [inv, 5]]} gesture={inv} stress />
          <Pop at={pu} cx={1450} cy={470}>
            <Prop k="aj_props3" p={5} x={1450} y={470} w={640} rot={4} />
            <Ink x={1450} y={450} text="OPEN HOUSE" size={70} rot={4} />
            <Ink x={1450} y={530} text="EVERYONE WELCOME" size={42} rot={4} color="#7a2a1a" />
          </Pop>
        </Svg>
      </CamK>
    );
  }, amb: LAWN, sfx: [[sx(2, "public"), "pop", 0.1]] },

  // 3 and the public shows up.  Wide: crowds pour in from both sides toward the door; Jackson on the steps, shocked.
  { a: ln(3), el: (t, dur) => {
    const sh = t(wd(3, "shows")), up = t(wd(3, "up"));
    return (
      <CamK dur={dur} keys={[K(0, 1.15, 960, 640), K(sh, 1.0, 960, 560, 10, "inOut")]}>
        <Svg bg={<AJPlate n="whExt" />}>
          <A c={JP} x={960} y={880} k={0.3} e={[[0, 5], [up + 4, 3]]} sweat={up + 8} />
          <Crowd y={1080} x0={-700} x1={-40} n={6} h={300} rows={2} hop={12} seed={5} at={sh} vx={13} />
          <Crowd y={1080} x0={1960} x1={2620} n={6} h={300} rows={2} hop={12} seed={8} at={sh} vx={-13} />
        </Svg>
      </CamK>
    );
  }, amb: LAWN, sfx: [[sx(3, "shows"), "stampede", 0.1], [sx(3, "up", 4), "boing", 0.08]] },

  // 4 Thousands of people pour in.  Reception room fills: three rows of hopping guests stream in from the right.
  { a: ln(4), el: (t, dur) => {
    const po = t(wd(4, "pour"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(po, 1.08, 960, 600, 14, "inOut")]}>
        <Svg bg={<AJPlate n="reception" />}>
          <Crowd y={900} x0={200} x1={1800} n={8} h={300} rows={1} hop={10} seed={2} />
          <Crowd y={1000} x0={1500} x1={3200} n={9} h={360} rows={2} hop={12} seed={6} at={po} vx={-11} />
        </Svg>
      </CamK>
      <Over><Tag2 x={960} y={170} text="THOUSANDS" at={t(wd(4, "thousands"))} size={100} color="#f2c94c" /></Over>
    </>);
  }, amb: PARTY },

  // 5 They stand on the furniture in muddy boots.  Guests standing on the sofa; muddy footprints + muddy chair pop.
  { a: ln(5), el: (t, dur) => {
    const fu = t(wd(5, "furniture")), mu = t(wd(5, "muddy"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(fu, 1.45, 990, 540, 6)]}>
        <Svg bg={<AJPlate n="reception" />}>
          <Hop amp={14} period={10}><V c="wh_sil_period" p={0} x={830} y={610} h={330} /></Hop>
          <Hop amp={18} period={8} at={3}><V c="wh_sil_period" p={8} x={1000} y={600} h={300} flip /></Hop>
          <Hop amp={12} period={11} at={5}><V c="wh_sil_period" p={2} x={1170} y={612} h={320} /></Hop>
          <Prop k="aj_props4" p={6} x={980} y={640} w={240} at={mu} opacity={0.9} />
          <Prop k="aj_props4" p={6} x={760} y={870} w={300} rot={-12} at={mu + 4} />
          <Pop at={mu + 2} cx={1640} cy={700}><Prop k="aj_props4" p={7} x={1640} y={700} w={230} /></Pop>
          <Crowd y={1100} x0={-60} x1={1980} n={8} h={330} rows={1} hop={8} seed={9} />
        </Svg>
      </CamK>
    );
  }, amb: PARTY, sfx: [[sx(5, "muddy"), "splash", 0.08]] },

  // 6 They break glasses and dishes.  A glass smashes to shards on "break"; a plate cracks on "dishes".
  { a: ln(6), el: (t, dur) => {
    const br = t(wd(6, "break")), di = t(wd(6, "dishes"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(br, 1.06, 960, 560, 4), K(di, 1.1, 1120, 560, 4)]}>
        <Svg bg={<AJPlate n="reception" zoom={1.5} ox={960} oy={700} />}>
          <Swap t={br} a={<Prop k="aj_props4" p={3} x={640} y={560} w={330} />} b={<Prop k="aj_props4" p={4} x={640} y={760} w={420} />} />
          <Speed x={640} y={420} at={br - 6} frames={6} dir={1} />
          <Swap t={di} a={<Prop k="aj_props4" p={5} x={1300} y={600} w={460} rot={0} until={di} />} b={<Prop k="aj_props4" p={5} x={1300} y={760} w={480} rot={-8} />} />
          <QMarks x={960} y={220} at={di + 6} />
        </Svg>
      </CamK>
    );
  }, amb: PARTY, sfx: [[sx(6, "break"), "glass", 0.14], [sx(6, "dishes"), "crash", 0.1]] },

  // 7 The new president gets squeezed so hard  Jackson in the middle; guests press in from both sides; he squashes.
  { a: ln(7), el: (t, dur) => {
    const sq = t(wd(7, "squeezed")), ha = t(wd(7, "hard"));
    const f = fc(JP, 960, RY, 0.62);
    return (
      <CamK dur={dur} keys={[K(0, 1.05, 960, 560), K(sq, 1.5, f[0], f[1] + 120, 6)]}>
        <Svg bg={<AJPlate n="reception" />}>
          <Squash at={sq} cx={960} cy={RY}>
            <A c={JP} x={960} y={RY} k={0.62} e={[[0, 0], [sq + 3, 3], [ha + 4, 4]]} sweat={ha + 6} />
          </Squash>
          <Crowd y={1060} x0={-500} x1={600} n={5} h={520} rows={1} hop={6} seed={4} at={sq - 8} vx={4} />
          <Crowd y={1060} x0={1320} x1={2400} n={5} h={520} rows={1} hop={6} seed={7} at={sq - 8} vx={-4} />
        </Svg>
      </CamK>
    );
  }, amb: PARTY, sfx: [[sx(7, "squeezed"), "boing", 0.1]] },

  // 8 he has to escape to a hotel.  The escape pose dashes out left with speed lines; then the quiet hotel lobby.
  { a: ln(8), el: (t, dur) => {
    const es = t(wd(8, "escape")), ho = t(wd(8, "hotel"));
    const dash = (f0: number) => <Dash at={f0} dx={-1500} frames={Math.max(8, ho - f0)}><P c={ACT} p={5} x={1100} y={RY} k={0.58} flip /></Dash>;
    return (
      <Swap t={ho}
        a={<CamK dur={ho} keys={[K(0, 1.05, 960, 560)]}><Svg bg={<AJPlate n="reception" />}>
          <Crowd y={1060} x0={-300} x1={2200} n={9} h={420} rows={1} hop={8} seed={11} />
          <Swap t={es} a={<A c={JP} x={1100} y={RY} k={0.6} e={4} sweat={0} />} b={dash(es)} />
          <Speed x={1300} y={700} at={es} frames={6} dir={-1} />
        </Svg></CamK>}
        b={<CamK dur={dur - ho} keys={[K(0, 1.0, 960, 560), K(2, 1.08, 900, 600, 30, "inOut")]}><Svg bg={<AJPlate n="hotel" />}>
          <Grade color="#d88a2a" o={0.08} />
          <P c={JP} p={4} x={820} y={RY} k={0.6} />
          <Sweat x={980} y={420} at={4} />
        </Svg></CamK>} />
    );
  }, amb: PARTY, sfx: [[sx(8, "escape"), "whoosh", 0.14]] },

  // 9 So the staff come up with a plan.  Two staff silhouettes at the doorway; an idea bulb pops on "plan".
  { a: ln(9), el: (t, dur) => {
    const pl = t(wd(9, "plan"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(pl, 1.15, 960, 520, 6)]}>
        <Svg bg={<AJPlate n="reception" />}>
          <Crowd y={1080} x0={-200} x1={2100} n={8} h={300} rows={1} hop={8} seed={12} />
          <V c="wh_sil_period" p={9} x={820} y={960} h={460} />
          <V c="wh_sil_period" p={1} x={1100} y={960} h={470} flip />
          <Bulb x={960} y={330} at={pl} />
        </Svg>
      </CamK>
    );
  }, amb: PARTY, sfx: [[sx(9, "plan"), "ding", 0.12]] },

  // 10 They carry the tubs of punch and whiskey  Staff jog the punch tub and the whiskey barrel out through the door.
  { a: ln(10), el: (t, dur) => {
    const tu = t(wd(10, "tubs")), wh = t(wd(10, "whiskey"));
    const Carry: React.FC<{ x: number; p: number; at: number; w: number }> = ({ x, p, at, w }) => {
      const f = useCurrentFrame();
      const dx = Math.max(0, f - at) * 9;
      return (
        <g transform={`translate(${dx} 0)`}>
          <Hop amp={10} period={8} at={at}>
            <V c="wh_sil_period" p={4} x={x} y={1000} h={330} />
            <Prop k="aj_props4" p={p} x={x} y={770} w={w} />
          </Hop>
        </g>
      );
    };
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(tu, 1.05, 1060, 560, 30, "inOut")]}>
        <Svg bg={<AJPlate n="reception" />}>
          <Crowd y={1080} x0={-200} x1={1200} n={6} h={300} rows={1} hop={8} seed={13} />
          <Carry x={700} p={0} at={0} w={330} />
          <Carry x={220} p={2} at={wh - 10} w={210} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1500} y={190} text="PUNCH + WHISKEY" at={wh} size={72} color="#f2c94c" rot={-4} /></Over>
    </>);
  }, amb: PARTY },

  // 11 outside onto the lawn, and the crowd follows the drinks.  Tub + barrel drop on the lawn; the crowd hops after them.
  { a: ln(11), el: (t, dur) => {
    const la = t(wd(11, "lawn")), fo = t(wd(11, "follows"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(fo, 1.1, 1100, 640, 16, "inOut")]}>
        <Svg bg={<AJPlate n="whExt" />}>
          <Drop at={la} cx={1300} cy={960}><Prop k="aj_props4" p={0} x={1300} y={930} w={330} /></Drop>
          <Drop at={la + 5} cx={1620} cy={960}><Prop k="aj_props4" p={2} x={1620} y={900} w={200} /></Drop>
          <Crowd y={1080} x0={-760} x1={-40} n={7} h={320} rows={2} hop={14} seed={14} at={fo} vx={15} />
        </Svg>
      </CamK>
    );
  }, amb: LAWN, sfx: [[sx(11, "lawn", 8), "thud", 0.12], [sx(11, "follows"), "cheer", 0.07]] },

  // 12 Now, the wildest stories come from people  Clay (letter) and Adams trade gossip in a parlor; letters pop.
  { a: ln(12), el: (t, dur) => {
    const wi = t(wd(12, "wildest")), st = t(wd(12, "stories"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(st, 1.1, 960, 600, 10)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <P c={CLY} p={6} x={680} y={RY} k={RK} />
          <A c={JQ} x={1280} y={RY} k={RK} flip e={[[0, 0], [st + 4, 5]]} />
          <Pop at={st} cx={960} cy={300}><Prop k="aj_props3" p={3} x={900} y={300} w={240} rot={-10} /><Prop k="aj_props3" p={3} x={1040} y={260} w={220} rot={12} /></Pop>
        </Svg>
      </CamK>
      <Over><Tag2 x={960} y={150} text="WILDEST STORIES" at={wi} size={84} color="#f2c94c" /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(12, "stories"), "paper", 0.12]] },

  // 13 who disliked Jackson.  Both turn sour on "disliked"; Adams angry.
  { a: ln(13), el: (t, dur) => {
    const di = t(wd(13, "disliked"));
    const f = fc(JQ, 1280, RY, RK, true);
    return (
      <CamK dur={dur} keys={[K(0, 1.1, 960, 560), K(di, 1.4, f[0] - 200, f[1] + 80, 5)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <A c={CLY} x={680} y={RY} k={RK} e={[[0, 0], [di, 2]]} />
          <A c={JQ} x={1280} y={RY} k={RK} flip e={[[0, 5], [di + 4, 2]]} vein={di + 6} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(13, "disliked"), "sub_thump", 0.12]] },

  // 14 So historians think the damage was exaggerated.  Quill in his studio; EXAGGERATED tag.
  { a: ln(14), el: (t, dur) => {
    const ex = t(wd(14, "exaggerated"));
    return (<>
      <Studio dur={dur} board={2} />
      <Over><Tag2 x={1360} y={260} text="EXAGGERATED?" at={ex} size={90} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(14, "exaggerated"), "pop", 0.08]] },

  // 15 But nobody denies the furniture standing.  The muddy chair, close; STILL TRUE stamp on "standing".
  { a: ln(15), el: (t, dur) => {
    const fu = t(wd(15, "furniture")), stn = t(wd(15, "standing"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(fu, 1.15, 900, 600, 6)]}>
        <Svg bg={<AJPlate n="reception" zoom={1.4} ox={960} oy={700} />}>
          <Grade color="#000" o={0.15} />
          <Prop k="aj_props4" p={7} x={860} y={640} w={560} />
          <Prop k="aj_props4" p={6} x={860} y={560} w={260} rot={-8} at={fu} />
        </Svg>
      </CamK>
      <Stamp lines={["STILL", "TRUE"]} at={stn} x={1440} y={420} rot={-9} variant="red" />
    </>);
  }, amb: ROOM },

  // 16 Number 8: The Petticoat Affair.
  { a: ln(16), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.1, 960, 560, Math.max(10, dur - 4), "inOut")]}>
      <Svg bg={<AJPlate n="parlor" />} />
    </CamK>
    <CardN n={8} title="The Petticoat Affair" />
  </>), amb: ROOM, sfx: [[0, "whoosh", 0.12], [2, "sub_thump", 0.22]] },

  // 17 Jackson's Secretary of War is his old friend, John Eaton.  Jackson and Eaton face each other; hearts on "friend".
  { a: ln(17), el: (t, dur) => {
    const se = t(wd(17, "secretary")), fr = t(wd(17, "friend")), jo = t(wd(17, "john"));
    return (<>
      <Swap t={jo}
        a={<CamK dur={jo} keys={[K(0, 1.0, 960, 560), K(fr, 1.1, 960, 520, 8)]}>
          <Svg bg={<AJPlate n="parlor" />}>
            <A c={JP} x={620} y={RY} k={RK} e={[[0, 0], [fr, 5]]} />
            <A c={EAT} x={1300} y={RY} k={RK} flip e={[[0, 0], [fr + 4, 5]]} />
            <Hearts x={960} y={300} at={fr} s={0.8} />
          </Svg>
        </CamK>}
        b={<CamK dur={dur - jo} keys={[K(0, 1.0, 960, 560), K(2, 1.06, 1000, 540, Math.max(10, dur - jo - 4), "inOut")]}>
          <Svg bg={<AJPlate n="parlor" zoom={1.3} ox={1300} oy={600} />}>
            <A c={EAT} x={1380} y={1080} k={0.8} flip e={5} />
          </Svg>
        </CamK>} />
      <Steps s={[[se, <Over><Tag2 x={1300} y={170} text="SECRETARY OF WAR" at={se} size={64} color="#f2c94c" rot={-4} /></Over>], [jo, <NameCardL name="John Eaton" sub="Jackson's Secretary of War" />]]} />
    </>);
  }, amb: ROOM, sfx: [[sx(17, "friend"), "pop", 0.08], [sx(17, "john"), "pop", 0.1]] },

  // 18 Eaton's wife is Peggy Eaton,  Peggy steps in beside Eaton (from the right); name card on "Peggy".
  { a: ln(18), el: (t, dur) => {
    const wi = t(wd(18, "wife")), pe = t(wd(18, "peggy"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 1060, 560), K(wi, 1.05, 1060, 560, 8)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <A c={EAT} x={1000} y={RY} k={RK} e={[[0, 5]]} />
          <A c={PEG} x={1480} y={RY} k={RK} flip e={[[0, 5]]} at={wi} />
          <Speed x={1700} y={700} at={wi} frames={4} dir={-1} />
        </Svg>
      </CamK>
      <NameCardL name="Peggy Eaton" sub="John Eaton's wife" at={pe} />
    </>);
  }, amb: ROOM, sfx: [[sx(18, "wife"), "whoosh", 0.1]] },

  // 19 and Washington society hates her.  Floride + society ladies glare from the right; Peggy worried, sweat.
  { a: ln(19), el: (t, dur) => {
    const so = t(wd(19, "society")), ha = t(wd(19, "hates"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ha, 1.12, 1000, 560, 5)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <A c={PEG} x={520} y={RY} k={RK} e={[[0, 0], [ha + 4, 4]]} sweat={ha + 8} />
          <V c="wh_sil_period" p={3} x={1640} y={RY} h={560} flip at={so} />
          <V c="wh_sil_period" p={11} x={1830} y={RY} h={540} flip at={so + 2} />
          <A c={FLO} x={1300} y={RY} k={RK} flip e={[[0, 0], [ha, 2]]} at={so} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(19, "hates"), "sub_thump", 0.12]] },

  // 20 The rumor is that Peggy and John had an affair  Floride gossips behind her fan at the tea table; hearts + "?".
  { a: ln(20), el: (t, dur) => {
    const ru = t(wd(20, "rumor")), af = t(wd(20, "affair"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 1100, 560), K(af, 1.12, 1200, 520, 8)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <P c={FLO} p={6} x={1080} y={RY} k={RK} />
          <V c="wh_sil_period" p={3} x={1560} y={RY} h={560} flip />
          <Prop k="aj_props3" p={8} x={1460} y={600} w={170} at={ru} />
          <Hearts x={1300} y={300} at={af} s={0.75} />
          <QMarks x={1300} y={180} at={af + 8} size={90} />
        </Svg>
      </CamK>
      <Over><Tag2 x={520} y={200} text="THE RUMOR" at={ru} size={90} color="#f2c94c" rot={-5} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(20, "affair"), "pop", 0.08]] },

  // 21 before her first husband died.  A grave for the first husband on a grey clearing; Peggy beside it, side pose.
  { a: ln(21), el: (t, dur) => {
    const hu = t(wd(21, "husband"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.08, 1000, 600, Math.max(10, dur - 4), "inOut")]}>
        <Svg bg={<AJPlate n="duel" grade="dusk" />}>
          <Grade color="#20242c" o={0.2} />
          <Grave x={1100} y={940} s={1.1} at={0} name="TIMBERLAKE" />
          <P c={PEG} p={2} x={600} y={RY} k={RK} at={hu} />
        </Svg>
      </CamK>
    );
  }, amb: QUIET },

  // 22 So the cabinet wives refuse to visit her,  Peggy holds out her calling card; the wives turn their backs.
  { a: ln(22), el: (t, dur) => {
    const re = t(wd(22, "refuse")), vi = t(wd(22, "visit"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(re, 1.06, 1000, 560, 5)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <P c={PEG} p={6} x={560} y={RY} k={RK} />
          <Swap t={re} a={<A c={FLO} x={1150} y={RY} k={RK} flip e={0} />} b={<P c={FLO} p={2} x={1150} y={RY} k={RK} />} />
          <Swap t={re + 3} a={<V c="wh_sil_period" p={3} x={1460} y={RY} h={560} flip />} b={<V c="wh_sil_period" p={3} x={1460} y={RY} h={560} />} />
          <Swap t={re + 6} a={<V c="wh_sil_period" p={2} x={1720} y={RY} h={560} flip />} b={<V c="wh_sil_period" p={2} x={1720} y={RY} h={560} />} />
        </Svg>
      </CamK>
      <Over><Tag2 x={1350} y={180} text="NO VISITS" at={vi} size={96} color="#ff8a7a" rot={-6} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(22, "refuse"), "swish", 0.1]] },

  // 23 led by the wife of the vice president, John C. Calhoun.  Floride front; her name card; Calhoun pops in behind.
  { a: ln(23), el: (t, dur) => {
    const wi = t(wd(23, "wife")), ca = t(wd(23, "calhoun"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 1100, 560), K(ca, 1.04, 1160, 560, 6)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <A c={CAL} x={1660} y={RY} k={RK} flip e={[[0, 0]]} at={ca} />
          <A c={FLO} x={1260} y={RY} k={RK} e={[[0, 2], [ca + 4, 5]]} />
        </Svg>
      </CamK>
      <NameCardL name="Floride Calhoun" sub="the Vice President's wife" at={wi} until={ca} />
      <Over><Tag2 x={1560} y={170} text="VICE PRESIDENT" at={ca} size={70} color="#f2c94c" rot={-4} /></Over>
    </>);
  }, amb: ROOM, sfx: [[sx(23, "wife"), "pop", 0.1], [sx(23, "calhoun"), "pop", 0.08]] },

  // 24 Jackson takes this extremely personally.  Close on Jackson: angry on "extremely", vein, push-in.
  { a: ln(24), el: (t, dur) => {
    const ex = t(wd(24, "extremely")), pe = t(wd(24, "personally"));
    return (
      <CamK dur={dur} keys={[K(0, 1.3, JF[0], JF[1] + 120), K(ex, 1.6, JF[0], JF[1] + 60, 5)]}>
        <Svg bg={<AJPlate n="parlor" zoom={1.4} ox={960} oy={600} />}>
          <A c={JP} x={960} y={1100} k={0.92} e={[[0, 0], [ex, 2]]} vein={pe} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(24, "extremely"), "sub_thump", 0.16]] },

  // 25 His own late wife, Rachel, had been attacked by gossip too.  Sepia memory: Rachel with the newspaper, then hurt.
  { a: ln(25), el: (t, dur) => {
    const ra = t(wd(25, "rachel")), at = t(wd(25, "attacked"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(at, 1.12, 960, 520, 8)]}>
        <Svg bg={<AJPlate n="hermitage" grade="sepia" />}>
          <Swap t={at} a={<P c={RAC} p={6} x={960} y={RY} k={RK} />} b={<A c={RAC} x={960} y={RY} k={RK} e={4} />} />
          <Grade color="#8a6a3a" o={0.22} />
        </Svg>
      </CamK>
      <NameCardL name="Rachel Jackson" sub="died December 1828" at={ra} until={at} />
    </>);
  }, amb: QUIET },

  // 26 When people warn him about Peggy,  Two whisperers lean in with a warning letter; Jackson glowers.
  { a: ln(26), el: (t, dur) => {
    const wa = t(wd(26, "warn")), pe = t(wd(26, "peggy"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(pe, 1.1, 1100, 540, 6)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <V c="wh_sil_period" p={9} x={560} y={RY} h={560} />
          <V c="wh_sil_period" p={0} x={800} y={RY} h={580} />
          <A c={JP} x={1360} y={RY} k={RK} flip e={[[0, 0], [pe + 4, 2]]} />
          <Pop at={wa} cx={1000} cy={380}><Prop k="aj_props3" p={3} x={1000} y={380} w={260} rot={-8} /><Ink x={1000} y={470} text="WARNING" size={36} color="#fff" /></Pop>
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(26, "warn"), "paper", 0.12]] },

  // 27 he says he wasn't sent to consult the ladies of Washington.  Jackson points; spiky shout bubble.
  { a: ln(27), el: (t, dur) => {
    const sa = t(wd(27, "says"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 540), K(sa, 1.05, 960, 520, 6)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <Swap t={sa} a={<A c={JP} x={760} y={RY + 40} k={0.56} e={2} />} b={<P c={JP} p={5} x={820} y={RY + 40} k={0.56} />} />
          <Bubble x={960} y={210} w={1300} text="I was not sent here to consult the ladies of Washington!" at={sa} tail={[700, 500]} shout size={52} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(27, "says"), "sub_thump", 0.14]] },

  // 28 The feud goes on for two years.  Peggy vs Floride glaring; the year flips 1829 -> 1831.
  { a: ln(28), el: (t, dur) => {
    const fe = t(wd(28, "feud")), tw = t(wd(28, "two"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <A c={PEG} x={560} y={RY} k={RK} e={[[0, 0], [fe, 2]]} />
          <A c={FLO} x={1360} y={RY} k={RK} flip e={[[0, 0], [fe + 4, 2]]} />
          <YearFlip x={960} y={260} s={0.8} from={1829} to={1831} at={tw} end={dur - 4} />
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(28, "feud"), "sub_thump", 0.12]] },

  // 29 It splits his entire government.  The cabinet in a row: a crack runs down the middle; the halves pull apart.
  { a: ln(29), el: (t, dur) => {
    const sp = t(wd(29, "splits"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<AJPlate n="house" />}>
          <Split x={960} at={sp}
            left={<g><A c={EAT} x={330} y={RY} k={0.46} e={[[0, 0], [sp + 4, 2]]} /><A c={PEG} x={560} y={RY} k={0.46} e={[[0, 0], [sp + 4, 2]]} /><A c={MVB} x={790} y={RY} k={0.46} e={[[0, 0], [sp + 6, 4]]} /></g>}
            right={<g><A c={FLO} x={1180} y={RY} k={0.46} flip e={[[0, 0], [sp + 4, 2]]} /><A c={CAL} x={1420} y={RY} k={0.46} flip e={[[0, 0], [sp + 4, 2]]} /><V c="wh_sil_period" p={0} x={1650} y={RY} h={430} flip /></g>} />
        </Svg>
      </CamK>
    </>);
  }, amb: ROOM, sfx: [[sx(29, "splits"), "wood_crack", 0.14]] },

  // 30 So in 1831, Jackson does the only logical thing.  Jackson deadpan -> a little grin on "logical"; Quill peeks.
  { a: ln(30), el: (t, dur) => {
    const lo = t(wd(30, "logical"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.25, JF[0], JF[1] + 160), K(lo, 1.45, JF[0], JF[1] + 100, 6)]}>
        <Svg bg={<AJPlate n="parlor" zoom={1.4} ox={960} oy={600} />}>
          <A c={JP} x={960} y={1100} k={0.92} e={[[0, 0], [lo, 5]]} />
        </Svg>
      </CamK>
      <Cap text="1831" pos="top" />
      <Over><Quill pose="nervous_side_glance" x={250} y={1180} h={420} at={lo + 6} enter={{ from: "bottom", frames: 5 }} /></Over>
    </>);
  }, amb: ROOM },

  // 31 He gets most of his cabinet to resign,  Resignation letters drop onto the desk pile, one per beat.
  { a: ln(31), el: (t, dur) => {
    const re = t(wd(31, "resign")), ca = t(wd(31, "cabinet"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(re, 1.08, 1100, 560, 6)]}>
        <Svg bg={<AJPlate n="parlor" />}>
          <P c={EAT} p={6} x={520} y={RY} k={RK} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Drop key={i} at={ca + i * 5} cx={1280} cy={760 - i * 30} dist={800}>
              <Prop k="aj_props3" p={4} x={1280 + (i % 2 ? 24 : -20)} y={760 - i * 30} w={300} rot={(i % 2 ? 6 : -5) + i} />
            </Drop>
          ))}
        </Svg>
      </CamK>
    );
  }, amb: ROOM, sfx: [[sx(31, "cabinet", 8), "paper", 0.12], [sx(31, "cabinet", 18), "paper", 0.12], [sx(31, "resign"), "thud", 0.1]] },

  // 32 and rebuilds it over a social snub.  The teacup that started it; OVER A SNUB stamp.
  { a: ln(32), el: (t, dur) => {
    const sn = t(wd(32, "snub"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.08, 900, 580, Math.max(10, dur - 4), "inOut")]}>
        <Svg bg={<AJPlate n="parlor" zoom={1.6} ox={1500} oy={600} />}>
          <Grade color="#000" o={0.12} />
          <Prop k="aj_props3" p={7} x={820} y={620} w={620} />
        </Svg>
      </CamK>
      <Stamp lines={["OVER A", "SNUB"]} at={sn} x={1420} y={420} rot={-9} variant="red" />
    </>);
  }, amb: ROOM },

  // 33 Number 9: The Removal.  Quiet card over the dimmed removal road (no thump).
  { a: ln(33), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.06, 960, 560, Math.max(10, dur - 4), "inOut")]}>
      <Svg bg={<AJPlate n="removal" />}><Grade color="#1c2230" o={0.2} /></Svg>
    </CamK>
    <CardN n={9} title="The Removal" />
  </>), amb: QUIET, sfx: [[0, "whoosh", 0.08]] },

  // 34 Not everything Jackson did was strange or funny.  Quill, deadpan, in a dimmed studio.
  { a: ln(34), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(4, 1.1, 700, 600, Math.max(10, dur - 6), "inOut")]}>
      <Svg bg={<AJPlate n="studio" />} dim={0.25}>
        <Quill pose="deadpan_wings_folded" x={640} y={1010} h={470} talk />
      </Svg>
    </CamK>
  ), amb: QUIET },

  // 35 In 1830, he pushed Congress to pass the Indian Removal Act.  The House chamber; the Act's title page on "act".
  { a: ln(35), el: (t, dur) => {
    const co = t(wd(35, "congress")), ac = t(wd(35, "removal"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ac, 1.05, 1100, 540, 10, "inOut")]}>
        <Svg bg={<AJPlate n="house" />} dim={0.15}>
          <A c={JP} x={520} y={RY} k={RK} e={[[0, 0], [co, 2]]} />
          <Pop at={ac} cx={1250} cy={540}>
            <Prop k="aj_props3" p={1} x={1250} y={540} w={560} />
            <Ink x={1250} y={380} text="AN ACT" size={46} />
            <Ink x={1250} y={450} text="to provide for" size={30} />
            <Ink x={1250} y={500} text="an exchange of lands" size={30} />
            <Ink x={1250} y={560} text="INDIAN REMOVAL ACT" size={40} color="#7a2a1a" />
            <Ink x={1250} y={640} text="May 28, 1830" size={30} />
          </Pop>
        </Svg>
      </CamK>
      <Cap text="1830" pos="top" />
    </>);
  }, amb: QUIET },

  // 36 Over the next two decades, about 100,000 Native people,  The Southeast; the number counts up in the top band.
  { a: ln(36), el: (t, dur) => {
    const ab = t(wd(36, "about")), na = t(wd(36, "native"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.05, 1000, 580, Math.max(10, dur - 4), "inOut")]}>
        <Svg bg={<MapZoom lon={-89} lat={32.6} z={2.05}><USMap /></MapZoom>}>
          <RemovalMap t={t} />
          <rect x={560} y={70} width={800} height={190} rx={24} fill="#0b0f14" opacity={0.55} />
          <CountUp x={960} y={220} from={0} to={100000} a={ab} b={na + 10} size={130} fmt={(v) => `~${v.toLocaleString("en-US")}`} />
        </Svg>
      </CamK>
    );
  }, amb: QUIET },

  // 37 including Cherokee, Choctaw, Creek, Chickasaw,  Each homeland shades + its name on the word.
  { a: ln(37), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.05, 1000, 580), K(2, 1.12, 1060, 560, Math.max(10, dur - 4), "inOut")]}>
      <Svg bg={<MapZoom lon={-89} lat={32.6} z={2.05}><USMap /></MapZoom>}><RemovalMap t={t} /></Svg>
    </CamK>
  ), amb: QUIET },

  // 38 and Seminole families, were forced  Seminole shades; the arrows start west on "forced".
  { a: ln(38), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.12, 1060, 560), K(2, 1.0, 960, 560, Math.max(10, dur - 4), "inOut")]}>
      <Svg bg={<MapZoom lon={-89} lat={32.6} z={2.05}><USMap /></MapZoom>}><RemovalMap t={t} arrowsAt={t(wd(38, "forced"))} /></Svg>
    </CamK>
  ), amb: QUIET },

  // 39 from their homelands in the Southeast.  Arrows reach Indian Territory (gold); label.
  { a: ln(39), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.06, 860, 560, Math.max(10, dur - 4), "inOut")]}>
      <Svg bg={<MapZoom lon={-89} lat={32.6} z={2.05}><USMap /></MapZoom>}><RemovalMap t={t} arrowsAt={t(wd(38, "forced"))} territoryAt={t(wd(39, "southeast"))} /></Svg>
    </CamK>
  ), amb: QUIET },

  // 40 The Cherokee removal came in 1838,  The removal road under grey skies; a family by the cabin; the year.
  { a: ln(40), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.06, 800, 560, Math.max(10, dur - 4), "inOut")]}>
      <Svg bg={<AJPlate n="removal" />}>
        <Grade color="#1c2230" o={0.15} />
        <Families x={600} y={700} h={150} walk={0} n={1} />
        <Rain heavy={0.5} groundY={1080} splash={false} />
      </Svg>
    </CamK>
    <Cap text="1838" pos="top" />
  </>), amb: RAIN },

  // 41 after Jackson left office, under the policy he built.  Timeline: 1830 Act, 1837 leaves office, 1838 removal.
  { a: ln(41), el: (t, dur) => {
    const le = t(wd(41, "left")), po = t(wd(41, "policy"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<Teal />}>
          <Timeline lineAt={-10} items={[
            { x: 420, year: "1830", label: ["REMOVAL", "ACT"], at: 0 },
            { x: 960, year: "1837", label: ["JACKSON", "LEAVES OFFICE"], at: le },
            { x: 1500, year: "1838", label: ["CHEROKEE", "REMOVAL"], at: po - 6, hot: true },
          ]} />
          <PolicyArc at={po} />
        </Svg>
      </CamK>
    );
  }, amb: QUIET },

  // 42 Soldiers forced families from their homes.  Soldiers by the cabin; families walk out onto the road.
  { a: ln(42), el: (t, dur) => {
    const fo = t(wd(42, "forced"));
    return (
      <CamK dur={dur} keys={[K(0, 1.25, 600, 560), K(2, 1.3, 640, 580, Math.max(10, dur - 4), "inOut")]}>
        <Svg bg={<AJPlate n="removal" />}>
          <Grade color="#1c2230" o={0.18} />
          <Soldier x={240} y={700} h={190} />
          <Soldier x={760} y={720} h={200} flip />
          <Families x={560} y={740} h={170} walk={-1} at={fo} n={1} />
          <Rain heavy={0.6} groundY={1080} splash={false} />
        </Svg>
      </CamK>
    );
  }, amb: RAIN },

  // 43 An estimated 4,000 Cherokee died on the journey west,  Families walk the long road in the rain; 4,000 in the top band.
  { a: ln(43), el: (t, dur) => {
    const n4 = t(wd(43, "4000"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(2, 1.06, 1000, 600, Math.max(10, dur - 4), "inOut")]}>
        <Svg bg={<AJPlate n="removal" />}>
          <Grade color="#1c2230" o={0.25} />
          <Families x={1500} y={900} h={260} walk={-1} n={2} gap={260} />
          <Families x={1300} y={780} h={150} walk={-1} n={2} at={6} gap={240} />
          <Rain heavy={0.8} groundY={1080} splash={false} />
          <BigT x={960} y={230} text="4,000" size={150} at={n4} fill="#f4efe2" />
        </Svg>
      </CamK>
    );
  }, amb: RAIN },

  // 44 nearly one in five.  Five figures on the teal plate; the fifth fades.
  { a: ln(44), el: (t, dur) => {
    const fi = t(wd(44, "five"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560)]}>
        <Svg bg={<Teal />}>
          <FiveFigures at={0} dimAt={fi} />
          <BigT x={960} y={220} text="NEARLY 1 IN 5" size={96} at={t(wd(44, "one"))} fill="#f4efe2" />
        </Svg>
      </CamK>
    );
  }, amb: QUIET },

  // 45 It is remembered as the Trail of Tears.  Wide road in the rain, families walking away; slow pull back; title.
  { a: ln(45), el: (t, dur) => {
    const tr = t(wd(45, "trail"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.15, 1200, 640), K(2, 1.0, 960, 560, Math.max(10, dur - 4), "inOut")]}>
        <Svg bg={<AJPlate n="removal" />}>
          <Grade color="#1c2230" o={0.25} />
          <Families x={1240} y={760} h={120} walk={-1} n={3} gap={260} />
          <Families x={1500} y={880} h={190} walk={-1} n={2} at={8} gap={280} />
          <Rain heavy={0.8} groundY={1080} splash={false} />
        </Svg>
      </CamK>
      <Cap text="The Trail of Tears" at={tr} />
    </>);
  }, amb: RAIN },
];

/** Squash (crowd pressure): x-scale about cx,cy to 0.82 over 4 f from `at`, with a tiny wobble. */
function Squash({ at, cx, cy, children }: { at: number; cx: number; cy: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s = 1 - 0.18 * p + (p >= 1 ? Math.sin((f - at) / 2) * 0.01 : 0);
  return <g transform={`translate(${cx} ${cy}) scale(${s} ${1 + (1 - s) * 0.4}) translate(${-cx} ${-cy})`}>{children}</g>;
}
/** Dash off: translate children by dx over `frames` (ease-in) from `at`. */
function Dash({ at, dx, frames, children }: { at: number; dx: number; frames: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, frames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <g transform={`translate(${dx * p * p} 0)`}>{children}</g>;
}
/** "HIS POLICY" arc from 1830 to 1838 on the timeline. */
function PolicyArc({ at }: { at: number }) {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (p <= 0) return null;
  const pts = Array.from({ length: 30 }, (_, i) => { const u = (i / 29) * p; return [420 + 1080 * u, 520 - Math.sin(u * Math.PI) * 200 - 20]; });
  return (
    <g>
      <path d={"M " + pts.map((v) => v.join(" ")).join(" L ")} fill="none" stroke="#f2c94c" strokeWidth={10} strokeDasharray="22 14" strokeLinecap="round" />
      {p >= 1 && <BigT x={960} y={270} text="HIS POLICY" size={64} fill="#f2c94c" />}
    </g>
  );
}

export const D3 = DATA as unknown as Parameters<typeof makeAlign>[0];
export const AJ3_DURATION = epDuration(D3);
export const AndrewJackson3: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D3} shots={SHOTS_3} noAudio={noAudio} />;
