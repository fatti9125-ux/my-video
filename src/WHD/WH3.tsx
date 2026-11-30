import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { Episode, epDuration, makeAlign, Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cap, Card, Quill, Rig, Stamp } from "../Thanksgiving3/Kit";
import { Act, Bubble, Label, V } from "../VP/VKit";
import { CamK, CK, DisasterCard, Flames, Meter, P, Plate, Smoke } from "./WKit";
import {
  Arrow, Attic, Bathroom, BigText, Blueprint, BlueRoom, Carry, Cockpit, Counter, Crack, Cut, Debris, Doc, DustBurst, Engine, ExitDoor,
  FloorHole, Flutter, FortMeade, Glow, Gouge, HangSign, Hatch, Heat, Hop, Huey, LightsOut, Muzzle, NightPanes, Piano, PopG,
  Lift, PostSign, PriceTag, Radar, Seeds, Shake, Sink, Snow, Suitcase, Swing, TrailerPark, Travel, Tree, Tub, rspd, zp,
} from "./WH3Parts";
import DATA from "./ep/wh3.json";

/**
 * "Every White House Disaster Explained", Part 3 (VO wh3, 2:40 incl. the 2 s heading beats): Disaster 6 "The
 * Christmas Eve Fire" (1929), Disaster 7 "The Piano Leg" (1948-52), Disaster 8 "The Joyride" (1974).
 * House style (production/WHD_BRIEF.md): a pack plate per place (or a painted insert), varied shot sizes, one
 * continuous camera move per shot, 1-frame swaps on the motivating word (listeners +4 f), whole sheet drawings
 * only, walkers on rigged legs, captions/cards/stamps clear of faces. Quill lip-syncs only in his studio on the
 * Damage Meter lines; in the story he is a silent witness. Nixon is never drawn (empty, dark house + sign).
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln, wd } = makeAlign(D);
export const WH3_DURATION = epDuration(D);
const R = 4; // listener / reaction delay (frames)
const sfxAt = (line: number, s: number) => Math.round((s - ln(line)) * 30);

/** Studio Damage Meter beat: Quill talks to camera beside the meter (camera keys: push to the meter, cut to Quill). */
const Studio: React.FC<{ dur: number; zoom?: number; ox?: number; oy?: number; flip?: boolean; keys: CK[]; shake?: [number, number, number][]; children: React.ReactNode }> = ({ dur, zoom, ox, oy, flip, keys, shake, children }) => (
  <CamK dur={dur} keys={keys} shake={shake}><Svg bg={<Plate n="studio" zoom={zoom} ox={ox} oy={oy} flip={flip} />}>{children}</Svg></CamK>
);

// ---------------------------------------------------------------- recurring framings / scale helpers
// Front-pose heights: every sheet pose keeps the character's scale (pose px height * k).
const sc = (hFront: number, frontPx: number) => (posePx: number) => (hFront * posePx) / frontPx;

// The 1929 party: the East Room at night (warm grade, dark panes), the room's own tree and gifts on the floor.
const PARTY = { n: "eastRoom" as const, zoom: 1.2, ox: 960, oy: 900, grade: "warm" as const };
const HV = sc(560, 747);   // Hoover
const LH = sc(540, 770);   // Lou Hoover
const Party: React.FC<{ kidsAt?: number }> = ({ kidsAt = 1e9 }) => (<>
  <NightPanes zoom={1.2} ox={960} oy={900} />
  <V c="wh_sil_modern" p={4} x={1010} y={790} h={320} />
  <V c="wh_sil_modern" p={6} x={1190} y={796} h={320} />
  <V c="wh_sil_modern" p={5} x={1370} y={790} h={330} />
  <Tree x={470} y={780} h={600} />
  <P k="wh_props_1929" p={4} x={700} y={820} h={150} />
  <Hop amp={26} period={8} at={kidsAt}><V c="wh_lou_hoover" p={10} x={820} y={950} h={290} /></Hop>
  <Hop amp={22} period={10} at={kidsAt + 3}><V c="wh_sil_period" p={8} x={1110} y={960} h={300} flip /></Hop>
</>);

// West Wing fire plate framings
const WW_PUSH = zp(1.5, 1450, 560);
const WW_LAWN = zp(1.25, 1400, 1000);
const WW_SAVE = zp(1.5, 1450, 760);
const WW_DONE = zp(1.4, 1450, 900);
const fireRow = (Z: ReturnType<typeof zp>, s: number, at = 0) => (<>
  <Glow x={Z.x(1430)} y={Z.y(470)} r={Z.s(330)} at={at} />
  <Flames x={Z.x(1290)} y={Z.y(526)} s={s} at={at} seed={1} />
  <Flames x={Z.x(1430)} y={Z.y(522)} s={s * 1.25} at={at + 2} seed={3} />
  <Flames x={Z.x(1570)} y={Z.y(526)} s={s} at={at + 4} seed={5} />
  <Smoke x={Z.x(1430)} y={Z.y(430)} s={Z.s(0.8)} at={at} />
</>);

// Piano cutaway: the plate is painted AFTER the break, so the before-beat is a medium shot that keeps the floor out of frame.
const PC24 = { zoom: 1.5, ox: 1450, oy: 420 };
const MT = sc(330, 768);   // Margaret in plate px (sitting room depth)

// Truman scale on the North Lawn close framing
const TR = sc(560, 799);
const NORTH_CLOSE = zp(1.3, 960, 1000);

// The gutted shell: the secret shelter framing
const GUT_FLOOR = { zoom: 1.5, ox: 960, oy: 1000 };
const SNEAK_H = 460;

// 1974 South Lawn night windows (plate px), for the lights going out.
const WIN74: [number, number, number, number][] = [
  [368, 483, 400, 541], [461, 483, 494, 541], [553, 483, 586, 541], [738, 483, 767, 541], [827, 483, 858, 541], [915, 483, 942, 541],
  [1078, 483, 1110, 541], [1170, 483, 1202, 541], [1263, 483, 1295, 541],
  [368, 588, 400, 648], [461, 588, 494, 648], [553, 588, 586, 648], [737, 578, 768, 655], [820, 572, 866, 655], [915, 578, 945, 655],
  [1078, 588, 1110, 648], [1170, 588, 1202, 648], [1263, 588, 1295, 648],
];

/** The flashlight cone of the second inspector, aimed at the ceiling crack. */
const Beam: React.FC<{ x0: number; y0: number; x1: number; y1: number }> = ({ x0, y0, x1, y1 }) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, w = 90;
  return <polygon points={`${x0},${y0} ${x1 + nx * w},${y1 + ny * w} ${x1 - nx * w},${y1 - ny * w}`} fill="#fff4b0" opacity={0.35} />;
};

/** A flat dolly with four wheels (the piano wheeled out); top at y, centred on x. */
const Dolly: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  return (
    <g stroke="#1d1712" strokeWidth={6}>
      <rect x={x - w / 2} y={y} width={w} height={18} fill="#8a5a32" />
      {[-0.38, 0.38].map((k) => (
        <g key={k} transform={`translate(${x + k * w} ${y + 34})`}>
          <circle r={16} fill="#2b2622" />
          <line x1={-12} y1={0} x2={12} y2={0} transform={`rotate(${f * 14})`} stroke="#9a9a9a" strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** The steel I-beam lowered on a crane cable from the top of frame, landing at y, then swinging gently. */
const Girder: React.FC<{ x: number; y: number; at: number; h: number }> = ({ x, y, at, h }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const lf = f - at;
  const yy = interpolate(lf, [0, 20], [-h - 60, y], { extrapolateRight: "clamp" });
  const ang = lf > 20 ? 3 * Math.sin((lf - 20) / 6) * Math.exp(-(lf - 20) / 40) : 0;
  return (
    <g transform={`rotate(${ang} ${x} -40)`}>
      <line x1={x} y1={-40} x2={x} y2={yy - h + 10} stroke="#1d1712" strokeWidth={8} />
      <line x1={x} y1={yy - h + 10} x2={x - 110} y2={yy - h + 40} stroke="#1d1712" strokeWidth={6} />
      <line x1={x} y1={yy - h + 10} x2={x + 110} y2={yy - h + 40} stroke="#1d1712" strokeWidth={6} />
      <P k="wh_props_1929" p={14} x={x} y={yy} h={h} />
    </g>
  );
};

export const SHOTS: Shot[] = [
  // ================================================================ DISASTER 6: THE CHRISTMAS EVE FIRE
  // 0 Disaster number 6: The Christmas Eve Fire  (+2 s beat)
  { a: ln(0), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: 12, z: 1.2, x: 1420, y: 500, f: 60, ease: "inOut" }]}><Svg bg={<Plate n="westWingFire" />}>
      {fireRow(zp(1, 960, 540), 0.7)}
      <Snow />
    </Svg></CamK>
    <DisasterCard n={6} title="The Christmas Eve Fire" />
  </>), amb: [["fire", 0.12], ["wind", 0.08]] },
  // 1 Christmas Eve, 1929.
  { a: ln(1), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[{ at: 0, z: 1.15, x: 600, y: 540 }, { at: 4, z: 1.15, x: 1300, y: 520, f: 54, ease: "inOut" }]}><Svg bg={<Plate n="westWingFire" zoom={1.7} ox={0} oy={540} />}>
      <Snow n={90} />
    </Svg></CamK>
    <Cap text="Christmas Eve, 1929" />
  </>), amb: [["wind", 0.1]] },
  // 2 Herbert Hoover is hosting a party for his Cabinet and their children.
  { a: ln(2), el: (t, dur) => {
    const ch = t(wd(2, "children"));
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(2, "cabinet")), z: 1.7, x: 1690, y: 600, f: 8 }, { at: ch, z: 1.3, x: 1280, y: 640, f: 8 }]}><Svg bg={<Plate {...PARTY} />}>
        <Party kidsAt={ch + R} />
        <Swap t={ch} a={<Act c="wh_herbert_hoover" x={1660} y={1010} h={560} e={5} gesture={10} stress />} b={<V c="wh_herbert_hoover" p={7} x={1650} y={1010} h={HV(783)} />} />
      </Svg></CamK>
      <Card text="Herbert Hoover" sub="President" until={t(wd(2, "for"))} />
    </>);
  }, sfx: [[sfxAt(2, wd(2, "children")) + 6, "cheer", 0.12]], amb: [["crowd", 0.1]] },
  // 3 Then the West Wing catches fire.
  { a: ln(3), el: (t, dur) => {
    const ww = t(wd(3, "west")), ct = t(wd(3, "catches"));
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: ww + R - 3, z: 1.85, x: 1690, y: 600, f: 6 }]}><Svg bg={<Plate {...PARTY} />}>
          <Party kidsAt={-100} />
          <Act c="wh_herbert_hoover" x={1660} y={1010} h={560} e={[[0, 5], [ww + R, 3]]} sweat={ww + R} />
        </Svg></CamK>],
        [ct, <CamK dur={dur} keys={[{ at: 0, z: 1.05, x: 1300, y: 500 }, { at: t(wd(3, "fire")), z: 1.45, x: 1420, y: 440, f: 4 }]} shake={[[t(wd(3, "fire")), 12, 12]]}><Svg bg={<Plate n="westWingFire" zoom={1.5} ox={1450} oy={560} />}>
          {fireRow(WW_PUSH, 1.2, ct)}
          <Snow />
        </Svg></CamK>],
      ]} />
    );
  }, sfx: [[sfxAt(3, wd(3, "catches")), "whoosh", 0.15], [sfxAt(3, wd(3, "fire")), "boom", 0.4]], amb: [["crowd", 0.08]] },
  // 4 It's a four-alarm fire with dozens of engines and ladder companies.
  { a: ln(4), el: (t, dur) => {
    const en = t(wd(4, "engines")), an = t(wd(4, "and"));
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(4, "four")), z: 1.25, x: 1460, y: 440, f: 10 }, { at: en - 4, z: 1.3, x: 1300, y: 780, f: 8 }, { at: t(wd(4, "companies")), z: 1.3, x: 1480, y: 640, f: 10, ease: "inOut" }]}><Svg bg={<Plate n="westWingFire" zoom={1.25} ox={1400} oy={1000} />}>
        {fireRow(WW_LAWN, 0.95)}
        <Engine x={1560} y={880} s={0.9} at={an} from={700} frames={22} ladderAt={t(wd(4, "companies"))} ladderTo={30} />
        <Engine x={1380} y={1050} s={1.2} at={en} from={1100} frames={22} />
        <Cut k="wh_firefighter" p={6} W={1245} H={743} box={[0, 0, 1213, 743]} cuts={[[1120, 655, 1245, 743]]} x={560 - 16} y={1010} h={sc(400, 774)(743)} idle />
        <Rig c="vp_wh_firefighter" pose="8" x={90} y={1040} h={sc(400, 774)(755)} walk={1} />
        <Snow n={50} />
      </Svg></CamK>
      <Cap text="Four-alarm fire" pos="top" at={t(wd(4, "four"))} until={t(wd(4, "dozens"))} />
      <Cap text="Dozens of engines" pos="top" at={t(wd(4, "dozens"))} />
    </>);
  }, sfx: [[sfxAt(4, wd(4, "with")), "siren", 0.2], [sfxAt(4, wd(4, "engines")), "firebell", 0.3], [sfxAt(4, wd(4, "companies")), "rattle", 0.12]], amb: [["fire", 0.14], ["wind", 0.06]] },
  // 5 First Lady Lou Hoover keeps the party going and gets the guests out calmly.
  { a: ln(5), el: (t, dur) => {
    const gt = t(wd(5, "gets"));
    const EX = { n: "eastRoom" as const, zoom: 1.2, ox: 0, oy: 900, grade: "warm" as const };
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(5, "party")), z: 1.7, x: 1670, y: 580, f: 6 }, { at: t(wd(5, "going")), z: 1.25, x: 1100, y: 700, f: 12, ease: "inOut" }]}><Svg bg={<Plate {...PARTY} />}>
          <Party kidsAt={t(wd(5, "going"))} />
          <Act c="wh_lou_hoover" x={1650} y={1010} h={540} e={[[0, 5], [t(wd(5, "party")), 1], [t(wd(5, "going")) + 6, 5]]} gesture={12} stress />
        </Svg></CamK>],
        [gt, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(5, "out")), z: 1.35, x: 760, y: 640, f: 12, ease: "inOut" }]}><Svg bg={<Plate {...EX} />}>
          <NightPanes zoom={1.2} ox={0} oy={900} />
          <ExitDoor x={470} y={712} h={380} />
          <Rig c="vp_wh_sil_modern" pose="7" x={1120} y={930} h={400} flip walk={-1} at={gt} />
          <Rig c="vp_wh_sil_modern" pose="8" x={1340} y={985} h={390} flip walk={-1} at={gt + 3} />
          <V c="wh_lou_hoover" p={7} x={1770} y={1015} h={LH(788)} flip />
        </Svg></CamK>],
      ]} />
      <Card text="Lou Hoover" sub="First Lady" until={t(wd(5, "party"))} />
    </>);
  }, amb: [["crowd", 0.1]] },
  // 6 Staff save most of the President's important papers.
  { a: ln(6), el: (t, dur) => {
    const Z = WW_SAVE;
    const H7 = 440, H8 = 420;
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(6, "save")), z: 1.4, x: 420, y: 760, f: 10 }, { at: t(wd(6, "most")), z: 1.45, x: 1500, y: 860, f: 10, ease: "inOut" }, { at: t(wd(6, "papers")), z: 1.6, x: 1540, y: 880, f: 5 }]}><Svg bg={<Plate n="westWingFire" zoom={1.5} ox={1450} oy={760} />}>
        {fireRow(Z, 1.1)}
        <PopG at={t(wd(6, "most"))} x={1560} y={980}><P k="wh_props_1929" p={0} x={1560} y={980} h={120} /></PopG>
        <PopG at={t(wd(6, "papers"))} x={1560} y={870}><P k="wh_props_1929" p={0} x={1560} y={870} h={110} /></PopG>
        <Lift id="staff">
          <Rig c="vp_wh_sil_modern" pose="7" x={330} y={985} h={H7} walk={1} />
          <Rig c="vp_wh_sil_modern" pose="8" x={-40} y={1030} h={H8} walk={1} at={6} />
        </Lift>
        <Carry c="vp_wh_sil_modern" pose="7" h={H7} walk={1} bob={6}><P k="wh_props_1929" p={0} x={330 + 92} y={985 - 150} h={100} /></Carry>
        <Carry c="vp_wh_sil_modern" pose="8" h={H8} walk={1} at={6} bob={6}><P k="wh_props_1929" p={0} x={-40 + 90} y={1030 - 140} h={96} /></Carry>
        <Snow n={50} />
      </Svg></CamK>
    );
  }, sfx: [[sfxAt(6, wd(6, "most")), "paper", 0.14], [sfxAt(6, wd(6, "papers")), "paper", 0.14]], amb: [["fire", 0.12], ["wind", 0.06]] },
  // 7 Some end up on the lawn.
  { a: ln(7), el: (t, dur) => (
    <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(7, "lawn")) - 2, z: 1.5, x: 1000, y: 860, f: 8 }, { at: t(wd(7, "lawn")) + 14, z: 1.6, x: 330, y: 700, f: 5 }]}><Svg bg={<Plate n="westWingFire" zoom={2} ox={700} oy={1000} />}>
      <Glow x={1900} y={300} r={600} />
      <Flutter p={1} x0={600} y0={-120} x1={720} y1={900} at={0} frames={40} h={150} seed={1} />
      <Flutter p={5} x0={1300} y0={-200} x1={1180} y1={960} at={6} frames={42} h={150} seed={2} />
      <Flutter p={2} x0={1700} y0={-160} x1={1620} y1={880} at={12} frames={38} h={140} seed={3} />
      <Flutter p={1} x0={950} y0={-260} x1={980} y1={1010} at={t(wd(7, "lawn")) - 30} frames={34} h={160} seed={4} />
      <Snow n={60} />
      <Quill pose="nervous_side_glance" x={230} y={1120} h={440} />
    </Svg></CamK>
  ), sfx: [[0, "gust", 0.18], [sfxAt(7, wd(7, "lawn")) + 4, "paper", 0.12]], amb: [["fire", 0.1], ["wind", 0.1]] },
  // 8 The cause was first blamed on an overheated chimney flue.
  { a: ln(8), el: (t, dur) => {
    const Z = zp(3, 1665, 470);
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(8, "overheated")), z: 1.3, x: 1480, y: 430, f: 10 }]} shake={[[t(wd(8, "overheated")), 8, 4]]}><Svg bg={<Plate n="westWingFire" zoom={3} ox={1665} oy={470} />}>
        <Glow x={Z.x(1668)} y={Z.y(490)} r={260} color="#ff3a1a" at={t(wd(8, "overheated"))} />
        <Heat x={Z.x(1668)} y={Z.y(462)} s={1.4} at={t(wd(8, "overheated"))} />
        <Smoke x={Z.x(1668)} y={Z.y(455)} s={0.7} />
        <Label x={1060} y={250} text="CHIMNEY FLUE?" to={[Z.x(1668) - 40, Z.y(480)]} at={t(wd(8, "chimney"))} size={56} />
        <Snow n={40} />
      </Svg></CamK>
    );
  }, sfx: [[sfxAt(8, wd(8, "overheated")), "rumble", 0.22]], amb: [["fire", 0.14], ["wind", 0.06]] },
  // 9 Later, defective wiring in the attic.
  { a: ln(9), el: (t, dur) => (
    <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(9, "defective")), z: 1.7, x: 980, y: 640, f: 6 }, { at: t(wd(9, "wiring")), z: 1.2, x: 860, y: 560, f: 12, ease: "inOut" }, { at: t(wd(9, "attic")), z: 1.5, x: 1020, y: 780, f: 4 }]}
      shake={[[t(wd(9, "defective")), 6, 5], [t(wd(9, "attic")), 10, 10]]}><Svg bg={<Attic sparkAt={t(wd(9, "defective"))} fireAt={t(wd(9, "attic"))} />}>
      <Label x={640} y={330} text="WIRING?" to={[960, 640]} at={t(wd(9, "wiring"))} size={64} />
    </Svg></CamK>
  ), sfx: [[sfxAt(9, wd(9, "defective")), "rattle", 0.1], [sfxAt(9, wd(9, "defective")), "pop", 0.14], [sfxAt(9, wd(9, "attic")), "whoosh", 0.18], [sfxAt(9, wd(9, "attic")), "boom", 0.32]] },
  // 10 The executive offices are destroyed.
  { a: ln(10), el: (t, dur) => {
    const Z = WW_DONE, ds = t(wd(10, "destroyed"));
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(10, "offices")), z: 1.3, x: 1460, y: 420, f: 12, ease: "inOut" }, { at: ds - 2, z: 1.8, x: 500, y: 590, f: 5 }]} shake={[[ds, 8, 6]]}><Svg bg={<Plate n="westWingFire" zoom={1.4} ox={1450} oy={900} grade="smoke" />}>
        <Flames x={Z.x(1350)} y={Z.y(526)} s={0.6} seed={2} />
        <Flames x={Z.x(1520)} y={Z.y(526)} s={0.5} seed={4} />
        <Smoke x={Z.x(1300)} y={Z.y(500)} s={1.4} color="#5a5552" />
        <Smoke x={Z.x(1480)} y={Z.y(480)} s={1.7} color="#4a4644" />
        <Smoke x={Z.x(1650)} y={Z.y(500)} s={1.3} color="#5a5552" />
        <V c="wh_firefighter" p={7} x={1440} y={1020} h={sc(380, 774)(646)} />
        <Swap t={ds} a={<Act c="wh_herbert_hoover" x={480} y={1015} h={540} e={4} />} b={<V c="wh_herbert_hoover" p={6} x={500} y={1015} h={sc(540, 747)(769)} />} />
        <Snow n={40} />
      </Svg></CamK>
    );
  }, sfx: [[sfxAt(10, wd(10, "destroyed")), "crumble", 0.38], [sfxAt(10, wd(10, "destroyed")) + 4, "debris", 0.25]], amb: [["fire", 0.1], ["wind", 0.06]] },
  // 11 In 1934, Franklin Roosevelt expands the West Wing and moves the Oval Office to where it is today.
  { a: ln(11), el: (t, dur) => (<>
    <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(11, "expands")), z: 1.35, x: 560, y: 560, f: 12, ease: "inOut" }, { at: t(wd(11, "moves")), z: 1.7, x: 720, y: 680, f: 10, ease: "inOut" }, { at: t(wd(11, "today")), z: 1.9, x: 740, y: 700, f: 6 }]}>
      <Svg bg={<Blueprint growAt={t(wd(11, "expands"))} moveAt={t(wd(11, "moves"))} glowAt={t(wd(11, "today"))} />} /></CamK>
    <Cap text="1934" pos="top" at={t(wd(11, "1934"))} until={t(wd(11, "franklin"))} />
    <Cap text="Franklin Roosevelt" pos="top" at={t(wd(11, "franklin"))} until={t(wd(11, "expands"))} />
    <Cap text="Today" pos="top" at={t(wd(11, "today"))} />
  </>), sfx: [[sfxAt(11, wd(11, "expands")), "scribble", 0.15], [sfxAt(11, wd(11, "moves")), "whoosh", 0.12], [sfxAt(11, wd(11, "today")), "ding", 0.18]] },
  // 12 So, in a way, the fire gave us the modern Oval Office.
  { a: ln(12), el: (t, dur) => {
    const fi = t(wd(12, "fire")), gv = t(wd(12, "gave")), md = t(wd(12, "modern"));
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: fi, z: 1.4, x: 560, y: 620, f: 6 }, { at: md, z: 1.35, x: 1000, y: 620, f: 8 }, { at: t(wd(12, "office")), z: 1.8, x: 1650, y: 690, f: 5 }]}><Svg bg={<Blueprint growAt={-100} moveAt={-100} glowAt={md} dim={0.5} />}>
        <PopG at={fi} x={420} y={680}><Flames x={420} y={700} s={1.7} /></PopG>
        <Arrow x0={600} x1={880} y={600} at={gv} />
        <PopG at={md} x={1150} y={600}>
          <ellipse cx={1150} cy={600} rx={210} ry={140} fill="#f2c94c" stroke="#1d1712" strokeWidth={10} />
          <text x={1150} y={585} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={50} fill="#1d1712">OVAL</text>
          <text x={1150} y={640} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={50} fill="#1d1712">OFFICE</text>
        </PopG>
        <Quill pose="deadpan_wings_folded" x={1640} y={1060} h={430} />
      </Svg></CamK>
    );
  }, sfx: [[sfxAt(12, wd(12, "fire")), "whoosh", 0.12], [sfxAt(12, wd(12, "modern")), "ding", 0.15]] },
  // 13 Damage Meter: six.
  { a: ln(13), el: (t, dur) => (
    <Studio dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(13, "meter")), z: 1.3, x: 1220, y: 600, f: 10 }, { at: t(wd(13, "six")), z: 1.5, x: 1267, y: 600, f: 4 }, { at: t(wd(13, "six")) + 14, z: 1.5, x: 470, y: 560, f: 1 }]}
      shake={[[t(wd(13, "six")), 8, 6]]}>
      <Quill pose="speaking_facing_right" x={480} y={1010} h={540} talk />
      <Meter x={1260} y={700} w={840} score={6} at={Math.max(0, t(wd(13, "six")) - 12)} />
    </Studio>
  ), sfx: [[sfxAt(13, wd(13, "six")), "ding", 0.15]] },
  // 14 Merry Christmas.
  { a: ln(14), el: (t, dur) => (<>
    <Studio dur={dur} zoom={1.15} ox={960} oy={900} keys={[{ at: 0, z: 1.5, x: 560, y: 640 }, { at: t(wd(14, "christmas")), z: 1.5, x: 1420, y: 660, f: 5 }]}>
      <Tree x={520} y={1030} h={600} />
      <Flames x={520} y={520} s={0.75} seed={2} />
      <Flames x={440} y={780} s={0.55} seed={4} />
      <Flames x={600} y={700} s={0.55} seed={1} />
      <Smoke x={520} y={430} s={0.7} />
      <Quill pose="deadpan_wings_folded" x={1400} y={1030} h={520} talk />
    </Studio>
    <Stamp lines={["MERRY CHRISTMAS"]} at={t(wd(14, "christmas"))} x={1040} y={210} rot={-6} variant="dark" />
  </>), amb: [["fire", 0.1]] },

  // ================================================================ DISASTER 7: THE PIANO LEG
  // 15 Disaster number 7: The Piano Leg  (+2 s beat)
  { a: ln(15), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: 8, z: 1.22, x: 1450, y: 600, f: 50, ease: "inOut" }]}><Svg bg={<Plate n="pianoCutaway" />}>
      <Debris x={1535} y={700} loop n={4} s={0.7} floor={1000} />
    </Svg></CamK>
    <DisasterCard n={7} title="The Piano Leg" />
  </>), sfx: [[0, "rumble", 0.15], [20, "crumble", 0.12]] },
  // 16 Now, the big one.  17 1948.
  { a: ln(16), el: (t, dur) => {
    const bg = t(wd(16, "big"));
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: bg, z: 1.25, x: 960, y: 480, f: 5 }, { at: t(wd(16, "one")) + R, z: 1.4, x: 380, y: 760, f: 4 }, { at: t(wd(17, "1948")), z: 1.0, f: 16, ease: "inOut" }]}><Svg bg={<Plate n="north" />}>
        <Quill pose="nervous_side_glance" x={230} y={1130} h={440} at={t(wd(16, "one")) + R} enter={{ from: "bottom", frames: 6 }} />
      </Svg></CamK>
      <Cap text="1948" at={t(wd(17, "1948"))} />
    </>);
  }, sfx: [[sfxAt(16, wd(16, "big")), "rumble", 0.35]] },
  // 18 Harry Truman's White House is falling down.  19 Literally.
  { a: ln(18), el: (t, dur) => {
    const Z = NORTH_CLOSE, fd = t(wd(18, "falling")), lt = t(wd(19, "literally"));
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: fd, z: 1.5, x: 640, y: 330, f: 6 }, { at: t(wd(18, "down")), z: 1.85, x: 1600, y: 610, f: 5 }, { at: lt, z: 1.35, x: 1100, y: 500, f: 4 }]} shake={[[lt, 14, 16]]}><Svg bg={<Plate n="north" zoom={1.3} ox={960} oy={1000} />}>
        <Shake at={lt} until={lt + 14} amp={8}>
          <Crack x={Z.x(700)} y={Z.y(470)} at={fd} s={1.3} seed={1} />
          <Crack x={Z.x(1240)} y={Z.y(440)} at={fd + 4} s={1.2} seed={4} />
          <Crack x={Z.x(560)} y={Z.y(600)} at={fd + 8} s={1.0} seed={7} />
          <Debris x={Z.x(700)} y={Z.y(470)} at={fd} n={6} floor={Z.y(700)} />
          <Debris x={Z.x(1280)} y={Z.y(410)} at={lt} n={10} s={2.2} floor={960} color="#e6e2da" />
          <DustBurst x={1290} y={950} at={lt + 10} s={1.1} />
        </Shake>
        <Swap t={lt + R} a={<Act c="wh_harry_truman" x={1620} y={1010} h={560} e={[[0, 0], [fd + R, 3]]} sweat={fd + R} />}
          b={<V c="wh_harry_truman" p={6} x={1600} y={1010} h={TR(814)} />} />
      </Svg></CamK>
      <Card text="Harry Truman" sub="President" until={fd} />
    </>);
  }, sfx: [[sfxAt(18, wd(18, "falling")), "wood_crack", 0.3], [sfxAt(18, wd(19, "literally")), "crumble", 0.4], [sfxAt(18, wd(19, "literally")) + 6, "debris", 0.35], [sfxAt(18, wd(19, "literally")) + 10, "thud", 0.15]] },
  // 20 First, a chandelier in the Blue Room starts swaying.
  { a: ln(20), el: (t, dur) => {
    const st = t(wd(20, "starts"));
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.6, x: 960, y: 400 }, { at: t(wd(20, "blue")), z: 1.0, f: 20, ease: "inOut" }, { at: st, z: 1.45, x: 960, y: 380, f: 8 }]}><Svg bg={<BlueRoom crackAt={st} />}>
        <Swing px={960} py={110} at={st} amp={9} ramp={18} period={30}>
          <Cut k="wh_props_1929" p={8} W={748} H={1008} box={[0, 0, 748, 1008]} x={960} y={110 + 620} h={620} />
        </Swing>
      </Svg></CamK>
      <Cap text="The Blue Room" at={t(wd(20, "blue"))} />
    </>);
  }, sfx: [[sfxAt(20, wd(20, "starts")), "wood_crack", 0.18], [sfxAt(20, wd(20, "swaying")), "rattle", 0.12]] },
  // 21 Inspectors check the ceiling.
  { a: ln(21), el: (t, dur) => {
    const k = 520 / 889;
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.5, x: 560, y: 600 }, { at: t(wd(21, "check")) - 2, z: 1.5, x: 1250, y: 330, f: 16, ease: "inOut" }]}><Svg bg={<BlueRoom crackAt={-100} />}>
        <Swing px={960} py={110} at={-60} amp={7} period={30}>
          <Cut k="wh_props_1929" p={8} W={748} H={1008} box={[0, 0, 748, 1008]} x={960} y={110 + 420} h={420} />
        </Swing>
        <Beam x0={1400 - 521 * k / 2 + 420 * k} y0={1000 - (889 - 370) * k} x1={1330} y1={170} />
        <V c="wh_commissioner" p={8} x={600} y={1010} h={sc(560, 802)(766)} />
        <V c="wh_sil_modern" p={9} x={1400} y={1000} h={520} />
      </Svg></CamK>
    );
  }, sfx: [[sfxAt(21, wd(21, "ceiling")), "wood_crack", 0.12], [0, "rattle", 0.06]] },
  // 22 The commissioner of public buildings says the beams are staying up "from force of habit only."
  { a: ln(22), el: (t, dur) => {
    const sy = t(wd(22, "says")), hb = t(wd(22, "habit")), on = t(wd(22, "only"));
    const CH = sc(760, 802);
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(22, "commissioner")), z: 1.6, x: 450, y: 470, f: 10 }, { at: t(wd(22, "beams")), z: 1.25, x: 1000, y: 420, f: 10, ease: "inOut" }, { at: hb, z: 1.35, x: 1000, y: 360, f: 4 }, { at: on + R, z: 1.7, x: 450, y: 450, f: 5 }]}
        shake={[[hb, 10, 8]]}><Svg bg={<BlueRoom crackAt={-100} sag={36} />}>
        <Debris x={1150} y={240} at={hb} n={8} s={1.3} floor={900} />
        <Steps s={[
          [0, <V c="wh_commissioner" p={7} x={560} y={1060} h={CH(793)} />],
          [sy, <V c="wh_commissioner" p={6} x={580} y={1060} h={CH(841)} stress />],
          [on + R, <V c="wh_commissioner" p={9} x={600} y={1060} h={CH(801)} />],
        ]} />
        <Steps s={[[0, <Bubble x={1270} y={300} w={860} text="...FROM FORCE OF HABIT ONLY." at={t(wd(22, "beams"))} tail={[700, 470]} size={52} />], [on + R, <></>]]} />
      </Svg></CamK>
      <Cap text="Commissioner of Public Buildings" pos="top" size={58} at={t(wd(22, "commissioner"))} until={sy} />
    </>);
  }, sfx: [[sfxAt(22, wd(22, "habit")), "debris", 0.25], [sfxAt(22, wd(22, "habit")) + 2, "crumble", 0.15]] },
  // 23 Then, June 1948.
  { a: ln(23), el: (t, dur) => {
    const z = { zoom: 1.6, ox: 500, oy: 400 }, Z = zp(z.zoom, z.ox, z.oy);
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.35, x: 440, y: 320 }, { at: t(wd(23, "june")), z: 1.05, x: 760, y: 500, f: 40, ease: "inOut" }]}><Svg bg={<Plate n="pianoCutaway" {...z} />}>
        <Rig c="vp_wh_margaret_truman" pose="1" x={Z.x(380)} y={Z.y(498)} h={Z.s(MT(768))} walk={1} />
      </Svg></CamK>
      <Cap text="June 1948" at={t(wd(23, "june"))} />
    </>);
  } },
  // 24 A leg of Margaret Truman's piano breaks through the floor of her sitting room and pokes through the ceiling of the Family Dining Room below.
  { a: ln(24), el: (t, dur) => {
    const Z = zp(PC24.zoom, PC24.ox, PC24.oy), br = t(wd(24, "breaks")), pk = t(wd(24, "pokes"));
    const Z2 = zp(2.4, 1540, 640);
    const LegPoke: React.FC = () => {
      const f = useCurrentFrame();
      const p = interpolate(f - pk, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return (
        <g>
          <defs><clipPath id="wh3-legclip"><rect x={0} y={Z2.y(606)} width={1920} height={1080} /></clipPath></defs>
          <g clipPath="url(#wh3-legclip)"><g transform={`translate(0 ${-400 * (1 - p)})`}>
            <Cut k="wh_props_1929" p={10} W={166} H={424} box={[0, 0, 166, 424]} x={Z2.x(1545)} y={Z2.y(606) + 400} h={420} />
          </g></g>
        </g>
      );
    };
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(24, "piano")), z: 1.3, x: 700, y: 560, f: 12, ease: "inOut" }]}><Svg bg={<Plate n="pianoCutaway" zoom={2.3} ox={1920} oy={0} />}>
          <Act c="wh_margaret_truman" x={195} y={497 * 2.3} h={330 * 2.3} e={5} />
        </Svg></CamK>],
        [br, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: br, z: 1.45, x: 1560, y: 520, f: 4 }, { at: br + R + 2, z: 1.7, x: 960, y: 300, f: 5 }, { at: t(wd(24, "sitting")), z: 1.1, x: 1200, y: 500, f: 16, ease: "inOut" }]} shake={[[br, 12, 14]]}><Svg bg={<Plate n="pianoCutaway" {...PC24} />}>
          <Shake at={br} until={br + 12} amp={6}>
            <Act c="wh_margaret_truman" x={Z.x(1150)} y={Z.y(497)} h={Z.s(330)} e={[[0, 5], [br + R, 3]]} sweat={br + R} />
          </Shake>
          <DustBurst x={Z.x(1565)} y={Z.y(520)} at={br} s={0.9} />
          <Debris x={Z.x(1530)} y={Z.y(640)} at={br + 2} n={8} s={1.2} floor={1100} />
        </Svg></CamK>],
        [pk, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: pk, z: 1.4, x: 1555, y: 700, f: 4 }, { at: t(wd(24, "family")), z: 1.0, f: 20, ease: "inOut" }]} shake={[[pk, 10, 12]]}><Svg bg={<Plate n="pianoCutaway" zoom={2.4} ox={1540} oy={640} />}>
          <LegPoke />
          <DustBurst x={Z2.x(1545)} y={Z2.y(640)} at={pk} s={1.1} />
          <Debris x={Z2.x(1530)} y={Z2.y(660)} at={pk + 2} n={9} s={1.6} floor={1100} />
        </Svg></CamK>],
      ]} />
      <Cap text="Margaret Truman" pos="top" at={t(wd(24, "margaret"))} until={br} />
      <Cap text="Family Dining Room" pos="top" at={t(wd(24, "family"))} />
    </>);
  }, sfx: [[sfxAt(24, wd(24, "breaks")), "thud", 0.12], [sfxAt(24, wd(24, "breaks")), "wood_crack", 0.4], [sfxAt(24, wd(24, "breaks")), "piano_crash", 0.45],
    [sfxAt(24, wd(24, "pokes")), "thud", 0.1], [sfxAt(24, wd(24, "pokes")), "wood_crack", 0.3], [sfxAt(24, wd(24, "pokes")) + 2, "debris", 0.3]] },
  // 25 Later, the President's bathtub starts sinking into the floor.
  { a: ln(25), el: (t, dur) => {
    const sk = t(wd(25, "sinking"));
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(25, "bathtub")), z: 1.35, x: 820, y: 640, f: 10 }, { at: sk, z: 1.55, x: 820, y: 700, f: 5 }, { at: sk + R + 2, z: 1.85, x: 1520, y: 480, f: 5 }]} shake={[[sk, 10, 8]]}><Svg bg={<Bathroom />}>
        <FloorHole x={800} y={900} w={700} at={sk} />
        <Swap t={sk} a={<Tub x={800} y={905} h={380} />} b={
          <Sink at={sk} frames={50} depth={150} clipY={905} tilt={4} px={800}>
            <Cut k="wh_props_1929" p={12} W={1272} H={787} box={[0, 1, 1272, 787]} x={800} y={905} h={390} />
          </Sink>} />
        <Act c="wh_harry_truman" x={1520} y={1010} h={600} e={[[0, 0], [sk + R, 3]]} sweat={sk + R} />
      </Svg></CamK>
    );
  }, sfx: [[sfxAt(25, wd(25, "sinking")), "rattle", 0.08], [sfxAt(25, wd(25, "sinking")), "wood_crack", 0.3], [sfxAt(25, wd(25, "sinking")) + 4, "crumble", 0.25]] },
  // 26 Engineers' verdict: the second floor is unsafe.
  { a: ln(26), el: (t, dur) => (<>
    <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(26, "verdict")), z: 1.6, x: 520, y: 800, f: 10 }, { at: t(wd(26, "second")), z: 1.4, x: 1500, y: 520, f: 14, ease: "inOut" }]}><Svg bg={<Plate n="pianoCutaway" />}>
      <Debris x={1535} y={700} loop n={4} s={0.7} floor={1000} />
      <V c="wh_commissioner" p={7} x={470} y={1050} h={sc(340, 802)(793)} />
      <V c="wh_sil_modern" p={4} x={650} y={1050} h={340} />
    </Svg></CamK>
    <Stamp lines={["SECOND FLOOR:", "UNSAFE"]} at={t(wd(26, "unsafe"))} x={520} y={230} rot={-8} variant="dark" />
  </>), sfx: [[sfxAt(26, wd(26, "second")), "rumble", 0.18], [sfxAt(26, wd(26, "floor")), "crumble", 0.15]] },
  // 27 In November 1948, the Trumans move across the street to Blair House.
  { a: ln(27), el: (t, dur) => (<>
    <CamK dur={dur} keys={[{ at: 0, z: 1.4, x: 520, y: 700 }, { at: t(wd(27, "street")), z: 1.0, f: 30, ease: "inOut" }]}><Svg bg={<Plate n="blairHouse" />}>
      <Rig c="vp_wh_margaret_truman" pose="1" x={170} y={995} h={sc(400, 768)(768)} walk={1} />
      <Rig c="vp_wh_harry_truman" pose="8" x={430} y={990} h={sc(430, 799)(781)} walk={1} />
    </Svg></CamK>
    <Cap text="November 1948" pos="top" at={t(wd(27, "november"))} until={t(wd(27, "blair"))} />
    <Cap text="Blair House" pos="top" at={t(wd(27, "blair"))} />
  </>) },
  // 28 Then workers remove everything inside the outer stone walls.
  { a: ln(28), el: (t, dur) => (
    <CamK dur={dur} keys={[{ at: 0, z: 1.55, x: 780, y: 640 }, { at: t(wd(28, "everything")), z: 1.0, f: 24, ease: "inOut" }, { at: t(wd(28, "walls")), z: 1.2, x: 960, y: 420, f: 20, ease: "inOut" }]}><Svg bg={<Plate n="gutted" />}>
      <Rig c="vp_wh_sil_modern" pose="7" x={760} y={880} h={320} walk={1} />
      <Carry c="vp_wh_sil_modern" pose="7" h={320} walk={1} bob={5}><P k="wh_props_1929" p={15} x={772} y={880 - 312} h={80} /></Carry>
      <Rig c="vp_wh_sil_period" pose="10" x={240} y={1010} h={420} walk={1} />
      <Rig c="vp_wh_sil_period" pose="4" x={1560} y={1030} h={400} walk={-1} />
    </Svg></CamK>
  ), sfx: [[0, "engine", 0.18], [sfxAt(28, wd(28, "everything")), "crumble", 0.28]] },
  // 29 Everything.
  { a: ln(29), el: (_t, dur) => {
    const H = 430;
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: 1, z: 1.35, x: 1000, y: 780, f: 4 }]}><Svg bg={<Plate n="gutted" zoom={1.35} ox={960} oy={1000} />}>
        <Rig c="vp_wh_sil_modern" pose="7" x={560} y={1030} h={H} walk={1} />
        <Carry c="vp_wh_sil_modern" pose="7" h={H} walk={1}>
          <Dolly x={980} y={985} w={460} />
          <Piano x={980} y={987} h={380} />
        </Carry>
      </Svg></CamK>
    );
  }, sfx: [[0, "rattle", 0.12]] },
  // 30 For a while, the White House is a shell with a steel skeleton.
  { a: ln(30), el: (t, dur) => (
    <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(30, "shell")), z: 1.12, x: 960, y: 540, f: 14, ease: "inOut" }, { at: t(wd(30, "steel")) - 4, z: 1.45, x: 960, y: 330, f: 10 }]}
      shake={[[t(wd(30, "steel")) + 16, 8, 6]]}><Svg bg={<Plate n="gutted" />}>
      <Girder x={960} y={330} at={t(wd(30, "steel")) - 4} h={110} />
    </Svg></CamK>
  ), sfx: [[sfxAt(30, wd(30, "steel")) - 4, "engine", 0.18], [sfxAt(30, wd(30, "steel")) + 16, "clang", 0.35]] },
  // 31 Oh, and while the house is empty, somebody quietly adds a secret bomb shelter.
  { a: ln(31), el: (t, dur) => {
    const sb = t(wd(31, "somebody")), ad = t(wd(31, "adds"));
    const stop = 820, x0 = stop - rspd("vp_wh_sil_modern", "7", SNEAK_H) * (ad - sb);
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: sb, z: 1.35, x: 760, y: 700, f: 10 }, { at: t(wd(31, "quietly")), z: 1.6, x: 800, y: 580, f: 6 }, { at: ad, z: 1.45, x: 1150, y: 820, f: 10, ease: "inOut" }, { at: t(wd(31, "bomb")), z: 1.15, x: 1250, y: 720, f: 12, ease: "inOut" }]}><Svg bg={<Plate n="gutted" {...GUT_FLOOR} />}>
        <Hatch x={1180} y={990} w={330} openAt={ad} />
        <PostSign x={1520} y={1000} lines={["SECRET", "BOMB SHELTER"]} at={t(wd(31, "bomb"))} w={470} size={50} post={230} />
        <Rig c="vp_wh_sil_modern" pose="7" x={x0} y={1010} h={SNEAK_H} walk={1} at={sb} walkUntil={ad} />
        <BigText x={stop - 40} y={480} text="shh..." at={t(wd(31, "quietly"))} size={64} />
      </Svg></CamK>
    );
  }, sfx: [[sfxAt(31, wd(31, "adds")), "clang", 0.15]] },
  // 32 Cost: 881,000 dollars, from a separate presidential fund.
  { a: ln(32), el: (t, dur) => (
    <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(32, "881000")), z: 1.3, x: 600, y: 470, f: 6 }, { at: t(wd(32, "separate")), z: 1.3, x: 1290, y: 470, f: 10, ease: "inOut" }, { at: t(wd(32, "fund")), z: 1.0, f: 16, ease: "inOut" }]}><Svg bg={<Plate n="gutted" {...GUT_FLOOR} />}>
      <Hatch x={1180} y={990} w={330} openAt={-100} />
      <PostSign x={1520} y={1000} lines={["SECRET", "BOMB SHELTER"]} at={-100} w={470} size={50} post={230} />
      <Rig c="vp_wh_sil_modern" pose="7" x={820} y={1010} h={SNEAK_H} />
      <PriceTag x={500} y={200} at={t(wd(32, "881000"))} lines={["$881,000"]} w={600} size={100} />
      <Label x={1290} y={300} text="SEPARATE PRESIDENTIAL FUND" at={t(wd(32, "separate"))} size={44} color="#f2c94c" />
    </Svg></CamK>
  ), sfx: [[sfxAt(32, wd(32, "881000")), "ding", 0.2], [sfxAt(32, wd(32, "separate")), "paper", 0.12]] },
  // 33 The Trumans move back on March 27th, 1952.
  { a: ln(33), el: (t, dur) => (<>
    <CamK dur={dur} keys={[{ at: 0, z: 1.35, x: 560, y: 720 }, { at: t(wd(33, "march")), z: 1.0, f: 30, ease: "inOut" }]}><Svg bg={<Plate n="north" />}>
      <Rig c="vp_wh_margaret_truman" pose="1" x={250} y={975} h={360} walk={1} />
      <Rig c="vp_wh_harry_truman" pose="8" x={520} y={970} h={sc(390, 799)(781)} walk={1} />
    </Svg></CamK>
    <Cap text="March 27, 1952" pos="top" at={t(wd(33, "march"))} />
  </>), sfx: [[sfxAt(33, wd(33, "back")), "applause", 0.12]] },
  // 34 Cost: 5.7 million dollars.
  { a: ln(34), el: (t, dur) => {
    const ml = t(wd(34, "million"));
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(34, "57")), z: 1.8, x: 600, y: 300, f: 6 }, { at: ml + R - 2, z: 1.85, x: 1600, y: 640, f: 4 }, { at: ml + R + 10, z: 1.45, x: 1330, y: 580, f: 10, ease: "inOut" }]}><Svg bg={<Plate n="north" zoom={1.3} ox={960} oy={1000} />}>
        <Act c="wh_margaret_truman" x={1180} y={1010} h={500} e={[[0, 5], [ml + R + 3, 3]]} />
        <Act c="wh_harry_truman" x={1520} y={1010} h={560} e={[[0, 5], [ml + R, 3]]} sweat={ml + R} />
        <Suitcase x={1760} y={1014} h={130} />
        <PriceTag x={560} y={210} at={t(wd(34, "57"))} lines={["$5.7 MILLION"]} w={780} size={84} />
      </Svg></CamK>
    );
  }, sfx: [[sfxAt(34, wd(34, "57")), "thud", 0.14], [sfxAt(34, wd(34, "million")), "ding", 0.15]] },
  // 35 The number of rooms nearly doubles, to 132.
  { a: ln(35), el: (t, dur) => (
    <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(35, "doubles")), z: 1.3, x: 620, y: 400, f: 6 }, { at: t(wd(35, "132")), z: 1.3, x: 1300, y: 400, f: 8 }]}><Svg bg={<Plate n="north" />}>
      <BigText x={480} y={260} text="×2" at={t(wd(35, "doubles"))} size={190} fill="#f2c94c" rot={-6} />
      <BigText x={1360} y={240} text="132 ROOMS" at={t(wd(35, "132"))} size={120} rot={4} />
    </Svg></CamK>
  ), sfx: [[sfxAt(35, wd(35, "doubles")), "pop", 0.14], [sfxAt(35, wd(35, "132")), "pop", 0.14], [sfxAt(35, wd(35, "132")), "ding", 0.12]] },
  // 36 Damage Meter: nine.
  { a: ln(36), el: (t, dur) => (
    <Studio dur={dur} flip keys={[{ at: 0, z: 1.04 }, { at: t(wd(36, "meter")), z: 1.3, x: 700, y: 600, f: 8 }, { at: t(wd(36, "nine")), z: 1.5, x: 700, y: 600, f: 4 }, { at: t(wd(36, "nine")) + 12, z: 1.6, x: 1420, y: 620, f: 1 }]}
      shake={[[t(wd(36, "nine")), 8, 6]]}>
      <Meter x={700} y={700} w={820} score={9} at={Math.max(0, t(wd(36, "nine")) - 12)} />
      <Quill pose="deadpan_wings_folded" x={1440} y={1010} h={520} talk />
    </Studio>
  ), sfx: [[sfxAt(36, wd(36, "nine")), "thud", 0.18]] },
  // 37 Piano: fine, actually.
  { a: ln(37), el: (t, dur) => (<>
    <Studio dur={dur} zoom={1.15} ox={960} oy={900} keys={[{ at: 0, z: 1.0 }, { at: t(wd(37, "fine")), z: 1.45, x: 640, y: 780, f: 5 }, { at: t(wd(37, "actually")), z: 1.5, x: 1470, y: 680, f: 5 }]}>
      <Hop amp={16} period={7} at={t(wd(37, "fine"))}><Piano x={620} y={1030} h={500} /></Hop>
      <Quill pose="nervous_side_glance" x={1480} y={1040} h={520} talk />
    </Studio>
    <Stamp lines={["PIANO: FINE"]} at={t(wd(37, "actually"))} x={640} y={220} rot={-7} variant="dark" />
  </>), sfx: [[sfxAt(37, wd(37, "fine")), "boing", 0.12]] },

  // ================================================================ DISASTER 8: THE JOYRIDE
  // 38 Disaster number 8: The Joyride  (+2 s beat)
  { a: ln(38), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: 8, z: 1.12, x: 1100, y: 560, f: 50, ease: "inOut" }]}><Svg bg={<Plate n="nightRadar" />}>
      <Radar x={1752} y={895} r={138} blip={[-50, -40]} blipAt={0} />
      <Travel at={0} frames={dur} dx={2300} dy={60}><Huey x={-250} y={420} h={130} flip tilt={6} /></Travel>
    </Svg></CamK>
    <DisasterCard n={8} title="The Joyride" />
  </>), sfx: [[0, "heli", 0.28]], amb: [["night", 0.07]] },
  // 39 February 17th, 1974.  40 Just after midnight.
  { a: ln(39), el: (t, dur) => {
    const mn = t(ln(40));
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: 4, z: 1.25, x: 830, y: 470, f: 60, ease: "inOut" }, { at: mn, z: 1.5, x: 830, y: 460, f: 40, ease: "inOut" }]}><Svg bg={<Plate n="southLawnNight" />} /></CamK>
      <Cap text="February 17, 1974" until={mn} />
      <Cap text="Just after midnight" at={mn} />
    </>);
  }, amb: [["night", 0.08]] },
  // 41 Army Private First Class Robert Preston takes a Bell UH-1 Huey helicopter from Fort Meade, Maryland.
  { a: ln(41), el: (t, dur) => {
    const tk = t(wd(41, "takes")), hc = t(wd(41, "helicopter"));
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: tk, z: 1.5, x: 330, y: 620, f: 4 }, { at: t(wd(41, "bell")), z: 1.35, x: 1250, y: 680, f: 16, ease: "inOut" }]}><Svg bg={<FortMeade />}>
          <Huey x={1340} y={800} h={330} spin={0} />
          <Swap t={tk} a={<Act c="wh_robert_preston" x={240} y={1000} h={520} e={0} />}
            b={<Rig c="vp_wh_robert_preston" pose="1" x={240} y={1000} h={520} walk={1} at={tk} />} />
        </Svg></CamK>],
        [hc, <CamK dur={dur} keys={[{ at: 0, z: 1.35, x: 1250, y: 680 }, { at: hc + 2, z: 1.1, x: 1150, y: 450, f: 40, ease: "inOut" }]} shake={[[hc, 10, 6]]}><Svg bg={<FortMeade />}>
          <Travel at={hc} frames={50} dy={-430} dx={-120} ease="in"><Huey x={1340} y={800} h={330} tilt={4} /></Travel>
          <DustBurst x={1340} y={800} at={hc} s={1.3} life={40} />
        </Svg></CamK>],
      ]} />
      <Card text="Robert Preston" sub="Army Private First Class" until={tk} />
      <Cap text={'Bell UH-1 "Huey"'} pos="top" at={t(wd(41, "bell"))} until={t(wd(41, "fort"))} />
      <Cap text="Fort Meade, Maryland" pos="top" at={t(wd(41, "fort"))} />
    </>);
  }, sfx: [[sfxAt(41, wd(41, "helicopter")), "whoosh", 0.08], [sfxAt(41, wd(41, "huey")), "engine", 0.15], [sfxAt(41, wd(41, "helicopter")), "heli", 0.35]], amb: [["night", 0.06]] },
  // 42 Without asking.
  { a: ln(42), el: (t, dur) => (<>
    <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(42, "asking")) - 3, z: 1.4, x: 940, y: 480, f: 6 }]}><Svg bg={<Plate n="nightRadar" zoom={1.6} ox={960} oy={0} />}>
      <V c="wh_robert_preston" p={8} x={720} y={1180} h={1000} />
      <Cockpit />
    </Svg></CamK>
    <Stamp lines={["BORROWED"]} at={t(wd(42, "asking"))} x={1480} y={230} rot={-8} variant="dark" />
  </>) },
  // 43 At 12:56, an air traffic controller spots it on radar.
  { a: ln(43), el: (t, dur) => {
    const ct = t(wd(43, "controller")), sp = t(wd(43, "spots"));
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(43, "air")), z: 1.7, x: 1700, y: 860, f: 18, ease: "inOut" }]}><Svg bg={<Plate n="nightRadar" />}>
          <Radar x={1752} y={895} r={138} />
        </Svg></CamK>],
        [ct, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: sp, z: 1.5, x: 1100, y: 440, f: 4 }, { at: t(wd(43, "radar")), z: 1.15, x: 1000, y: 500, f: 14, ease: "inOut" }]}><Svg bg={<rect width={1920} height={1080} fill="#0a120c" />}>
          <Radar x={960} y={560} r={400} blip={[190, -150]} blipAt={sp} label="UNKNOWN" labelAt={sp + 8} />
        </Svg></CamK>],
      ]} />
      <Cap text="12:56 A.M." pos="top" at={t(wd(43, "1256"))} until={ct} />
    </>);
  }, sfx: [[sfxAt(43, wd(43, "spots")), "ding", 0.18]], amb: [["night", 0.05]] },
  // 44 Preston touches down at a trailer park in Maryland.
  { a: ln(44), el: (t, dur) => {
    const tc = t(wd(44, "touches")), dn = t(wd(44, "down"));
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: tc, z: 1.35, x: 1000, y: 720, f: 10 }, { at: dn + 4, z: 1.45, x: 1000, y: 760, f: 4 }, { at: t(wd(44, "trailer")), z: 1.0, f: 20, ease: "inOut" }]} shake={[[dn + 4, 10, 10]]}><Svg bg={<TrailerPark />}>
        <g transform="translate(0 -420)"><Travel at={tc - 6} frames={dn - tc + 10} dy={420} ease="out"><Huey x={960} y={900} h={320} flip /></Travel></g>
        <DustBurst x={960} y={900} at={dn + 4} s={1.3} life={40} />
      </Svg></CamK>
      <Cap text="A trailer park, Maryland" pos="top" at={t(wd(44, "trailer"))} />
    </>);
  }, sfx: [[0, "heli", 0.3], [sfxAt(44, wd(44, "down")), "gust", 0.15], [sfxAt(44, wd(44, "down")) + 4, "thud", 0.25]], amb: [["night", 0.07]] },
  // 45 Then he heads for Washington.
  { a: ln(45), el: (t, dur) => (<>
    <CamK dur={dur} keys={[{ at: 0, z: 1.3, x: 500, y: 560 }, { at: 10, z: 1.3, x: 1000, y: 640, f: 54, ease: "inOut" }]}><Svg bg={<Plate n="nightRadar" />}>
      <Radar x={1752} y={895} r={138} blip={[-70, -30]} blipAt={0} />
      <Travel at={0} frames={dur} dx={1250} dy={200}><Huey x={-150} y={520} h={130} flip tilt={8} /></Travel>
    </Svg></CamK>
    <Cap text="Washington, D.C." pos="top" at={t(wd(45, "washington"))} />
  </>), sfx: [[0, "heli", 0.25]], amb: [["night", 0.07]] },
  // 46 As he approaches the South Lawn, the Secret Service watch commander orders his agents to fire.
  { a: ln(46), el: (t, dur) => {
    const se = t(wd(46, "secret")), od = t(wd(46, "orders")), fi = t(wd(46, "fire"));
    const AG = sc(640, 796);
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(46, "south")), z: 1.3, x: 700, y: 420, f: 10 }]}><Svg bg={<Plate n="southLawnNight" />}>
          <Travel at={0} frames={se} dx={420} dy={180}><Huey x={260} y={360} h={210} flip tilt={8} /></Travel>
        </Svg></CamK>],
        [se, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(46, "commander")), z: 1.7, x: 540, y: 560, f: 8 }, { at: od, z: 1.95, x: 540, y: 540, f: 3 }, { at: fi - 2, z: 1.3, x: 760, y: 420, f: 5 }]} shake={[[od, 6, 5], [fi, 8, 8]]}><Svg bg={<Plate n="southLawnNight" zoom={1.6} ox={300} oy={1000} />}>
          <V c="wh_sil_modern" p={4} x={1180} y={1000} h={500} />
          <V c="wh_sil_modern" p={5} x={1440} y={1010} h={510} />
          <V c="wh_sil_modern" p={6} x={1700} y={1000} h={500} />
          <Swap t={od} a={<V c="wh_agent" p={0} x={520} y={1040} h={640} />} b={<V c="wh_agent" p={1} x={530} y={1040} h={AG(800)} stress />} />
          <Bubble x={920} y={210} w={400} text="FIRE!" at={fi} tail={[660, 470]} shout size={64} />
        </Svg></CamK>],
      ]} />
      <Cap text="South Lawn" pos="top" at={t(wd(46, "south"))} until={se} />
      <Cap text="Secret Service watch commander" pos="top" size={62} at={t(wd(46, "watch"))} until={fi} />
    </>);
  }, sfx: [[0, "heli", 0.35], [sfxAt(46, wd(46, "secret")), "siren", 0.15]], amb: [["night", 0.07]] },
  // 47 They fire more than 300 rounds.
  { a: ln(47), el: (t, dur) => {
    const fi = t(wd(47, "fire"));
    const ka = 470 / 693, ks = 520 / 856;
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: fi, z: 1.35, x: 1300, y: 620, f: 4 }, { at: t(wd(47, "300")), z: 1.35, x: 1480, y: 300, f: 8 }, { at: t(wd(47, "rounds")), z: 1.4, x: 480, y: 380, f: 6 }]}
        shake={[[fi, 14, 10], [t(wd(47, "rounds")), 10, 8]]}><Svg bg={<Plate n="southLawnNight" zoom={1.3} ox={960} oy={1000} />}>
        <Shake at={0} amp={3}><Huey x={420} y={460} h={240} flip tilt={6} /></Shake>
        <V c="wh_sil_modern" p={1} x={900} y={960} h={520} />
        <V c="wh_agent" p={5} x={1500} y={1030} h={470} />
        <Muzzle mx={1500 - (647 * ka) / 2} my={1030 - (693 - 254) * ka} at={fi} s={0.9} seed={1} />
        <Muzzle mx={900 - (585 * ks) / 2} my={960 - (856 - 335) * ks} at={fi + 1} s={0.9} seed={4} />
        <Counter x={1540} y={280} at={fi} end={t(wd(47, "rounds"))} to={300} final="300+" label="ROUNDS FIRED" size={120} />
      </Svg></CamK>
    );
  }, sfx: [[sfxAt(47, wd(47, "fire")), "gunburst", 0.35], [sfxAt(47, wd(47, "fire")) + 22, "gunburst", 0.3], [sfxAt(47, wd(47, "rounds")), "clang", 0.25], [0, "heli", 0.2]], amb: [["night", 0.07]] },
  // 48 The helicopter lands.
  { a: ln(48), el: (t, dur) => {
    const ld = t(wd(48, "lands"));
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(48, "helicopter")), z: 1.3, x: 940, y: 600, f: 14, ease: "inOut" }, { at: ld + 2, z: 1.5, x: 950, y: 820, f: 4 }]} shake={[[ld + 2, 12, 14]]}><Svg bg={<Plate n="southLawnNight" />}>
        <Gouge x={900} y={905} w={420} rot={-3} at={ld + 2} />
        <g transform="translate(0 -320)"><Travel at={0} frames={ld + 2} dy={320} ease="out"><Huey x={940} y={900} h={300} flip /></Travel></g>
        <DustBurst x={940} y={900} at={ld + 2} s={1.3} life={30} />
        <Rig c="vp_wh_sil_modern" pose="10" x={-80} y={1050} h={460} walk={1} at={ld} />
      </Svg></CamK>
    );
  }, sfx: [[0, "heli", 0.2], [sfxAt(48, wd(48, "lands")) + 2, "debris", 0.4], [sfxAt(48, wd(48, "lands")) + 2, "thud", 0.25]], amb: [["night", 0.07]] },
  // 49 Preston is hit five times, but his wounds are superficial.
  { a: ln(49), el: (t, dur) => {
    const bt = t(wd(49, "but")), sp = t(wd(49, "superficial"));
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(49, "hit")), z: 1.6, x: 1250, y: 600, f: 5 }, { at: bt, z: 1.85, x: 1250, y: 590, f: 4 }, { at: sp + R, z: 1.35, x: 1150, y: 620, f: 12, ease: "inOut" }]} shake={[[t(wd(49, "hit")), 8, 8]]}><Svg bg={<Plate n="southLawnNight" zoom={1.5} ox={960} oy={1000} />}>
        <Gouge x={600} y={1000} w={520} rot={-3} />
        <Huey x={520} y={990} h={430} flip spin={0.3} />
        <Swap t={bt} a={<V c="wh_robert_preston" p={9} x={1250} y={1030} h={sc(560, 756)(788)} />}
          b={<Act c="wh_robert_preston" x={1250} y={1030} h={560} e={[[0, 4], [sp + R, 0]]} sweat={bt} />} />
        <Rig c="vp_wh_sil_modern" pose="10" x={1980} y={1040} h={480} flip walk={-1} at={t(wd(49, "is"))} walkUntil={sp} />
      </Svg></CamK>
      <Cap text="Hit 5 times" pos="top" at={t(wd(49, "five"))} until={bt} />
      <Cap text="Superficial wounds" pos="top" at={sp} />
    </>);
  }, sfx: [[0, "siren", 0.12], [sfxAt(49, wd(49, "hit")), "thud", 0.15]], amb: [["night", 0.07]] },
  // 50 President Nixon and his family are out of town.
  { a: ln(50), el: (t, dur) => {
    const Z = zp(1.4, 960, 560), out = t(wd(50, "out"));
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: out, z: 1.3, x: 900, y: 560, f: 8 }, { at: t(wd(50, "town")), z: 1.6, x: 800, y: 620, f: 5 }]}><Svg bg={<Plate n="southLawnNight" zoom={1.4} ox={960} oy={560} />}>
        <LightsOut at={out} step={1} rects={WIN74.map(([a, b, c, d]) => [Z.x(a), Z.y(b), Z.x(c), Z.y(d)] as [number, number, number, number])} />
        <HangSign x={Z.x(843)} y={Z.y(590)} at={t(wd(50, "town"))} lines={["OUT OF", "TOWN"]} w={250} size={40} />
      </Svg></CamK>
      <Cap text="President Nixon & family" pos="top" at={t(wd(50, "president"))} />
    </>);
  }, sfx: [[sfxAt(50, wd(50, "out")), "pop", 0.08], [sfxAt(50, wd(50, "town")), "rattle", 0.1]], amb: [["night", 0.08]] },
  // 51 Preston pleads guilty and leaves the Army with a general discharge.
  { a: ln(51), el: (t, dur) => {
    const lv = t(wd(51, "leaves"));
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(51, "pleads")), z: 1.35, x: 760, y: 420, f: 8 }, { at: t(wd(51, "guilty")), z: 1.6, x: 720, y: 470, f: 4 }]} shake={[[t(wd(51, "guilty")), 6, 6]]}>
          <Svg bg={<Doc head="U.S. ARMY" sub="PFC Robert K. Preston" lines={[[t(wd(51, "pleads")), "PLEA:"], [t(wd(51, "guilty")), "GUILTY"]]} />} /></CamK>],
        [lv, <CamK dur={dur} keys={[{ at: 0, z: 1.35, x: 1050, y: 620 }, { at: lv + 4, z: 1.0, f: 40, ease: "inOut" }]}><Svg bg={<FortMeade dawn />}>
          <Rig c="vp_wh_robert_preston" pose="1" x={1100} y={1000} h={520} flip walk={-1} at={lv} />
        </Svg></CamK>],
      ]} />
      <Cap text="General discharge" pos="top" at={t(wd(51, "general"))} />
    </>);
  }, sfx: [[sfxAt(51, wd(51, "pleads")), "type_tick", 0.15], [sfxAt(51, wd(51, "guilty")), "type_tick", 0.15], [sfxAt(51, wd(51, "guilty")) + 2, "sub_thump", 0.18]] },
  // 52 Damage Meter: two.
  { a: ln(52), el: (t, dur) => (
    <Studio dur={dur} zoom={1.2} ox={1300} oy={700} keys={[{ at: 0, z: 1.0 }, { at: t(wd(52, "meter")), z: 1.3, x: 1230, y: 620, f: 8 }, { at: t(wd(52, "two")), z: 1.45, x: 1230, y: 640, f: 4 }, { at: t(wd(52, "two")) + 12, z: 1.5, x: 420, y: 640, f: 1 }]}>
      <Quill pose="speaking_facing_right" x={420} y={1080} h={640} talk />
      <Meter x={1240} y={680} w={900} score={2} at={Math.max(0, t(wd(52, "two")) - 12)} />
    </Studio>
  ), sfx: [[sfxAt(52, wd(52, "two")), "ding", 0.12]] },
  // 53 Lawn: needs reseeding.
  { a: ln(53), el: (t, dur) => {
    const H = 440;
    return (<>
      <CamK dur={dur} keys={[{ at: 0, z: 1.5, x: 1000, y: 900 }, { at: t(wd(53, "needs")), z: 1.0, f: 24, ease: "inOut" }, { at: t(wd(53, "reseeding")) + 20, z: 1.35, x: 420, y: 760, f: 20, ease: "inOut" }]}><Svg bg={<Plate n="southLawn" zoom={1.3} ox={960} oy={1000} />}>
        <Gouge x={760} y={890} w={460} rot={-4} />
        <Gouge x={1320} y={930} w={400} rot={3} />
        <Gouge x={1000} y={1020} w={340} rot={-2} />
        <Rig c="vp_wh_sil_period" pose="10" x={150} y={1010} h={H} walk={1} />
        <Carry c="vp_wh_sil_period" pose="10" h={H} walk={1}><Seeds x={150 + 70} y={1010 - 250} groundY={1010} /></Carry>
      </Svg></CamK>
      <Stamp lines={["LAWN: NEEDS", "RESEEDING"]} at={t(wd(53, "reseeding"))} x={1380} y={250} rot={-8} variant="dark" />
    </>);
  }, sfx: [[10, "rattle", 0.08]] },
];

export const WhiteHouse3: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS} noAudio={noAudio} />;
