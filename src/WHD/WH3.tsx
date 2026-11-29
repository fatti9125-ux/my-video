import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { MONTSERRAT } from "../fonts";
import { Episode, epDuration, makeAlign, Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cam, Cap, Card, Quill, Rig, Stamp } from "../Thanksgiving3/Kit";
import { Act, Bubble, Label, V } from "../VP/VKit";
import { DisasterCard, Flames, Meter, P, Plate, Smoke } from "./WKit";
import {
  Arrow, Attic, Bathroom, BigText, Blueprint, BlueRoom, Carry, Cockpit, Counter, Crack, Cut, Debris, Doc, DustBurst, Engine, ExitDoor,
  FloorHole, Flutter, FortMeade, Glow, Gouge, HangSign, Hatch, Heat, Hop, Huey, LightsOut, Muzzle, NightPanes, Piano, PlatePatch, PopG,
  PostSign, PriceTag, Radar, Seeds, Shake, Sink, Snow, Suitcase, Swing, TrailerPark, Travel, Tree, Tub, Win, rspd, zp,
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

/** Studio Damage Meter beat: Quill talks to camera beside the meter. */
const Studio: React.FC<{ dur: number; zoom?: number; ox?: number; oy?: number; flip?: boolean; from?: number; to?: number; children: React.ReactNode }> = ({ dur, zoom, ox, oy, flip, from = 1.0, to = 1.04, children }) => (
  <Cam dur={dur} from={from} to={to}><Svg bg={<Plate n="studio" zoom={zoom} ox={ox} oy={oy} flip={flip} />}>{children}</Svg></Cam>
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
const WW_SAVE = zp(1.6, 1450, 1000);
const WW_DONE = zp(1.4, 1450, 900);
const fireRow = (Z: ReturnType<typeof zp>, s: number, at = 0) => (<>
  <Glow x={Z.x(1430)} y={Z.y(470)} r={Z.s(330)} at={at} />
  <Flames x={Z.x(1290)} y={Z.y(526)} s={s} at={at} seed={1} />
  <Flames x={Z.x(1430)} y={Z.y(522)} s={s * 1.25} at={at + 2} seed={3} />
  <Flames x={Z.x(1570)} y={Z.y(526)} s={s} at={at + 4} seed={5} />
  <Smoke x={Z.x(1430)} y={Z.y(430)} s={Z.s(0.8)} at={at} />
</>);

// Piano cutaway: patched (floor and ceiling intact) before the leg breaks through.
const PC24 = { zoom: 1.5, ox: 1450, oy: 420 };
const Intact: React.FC<{ zoom: number; ox: number; oy: number }> = (z) => {
  const Z = zp(z.zoom, z.ox, z.oy);
  return (<>
    <PlatePatch n="pianoCutaway" {...z} dx={-1115} id={`floor-${z.zoom}`} clip={[[1440, 492], [1712, 492], [1712, 549], [1440, 549]]} />
    <PlatePatch n="pianoCutaway" {...z} dx={-1100} id={`ceil-${z.zoom}`} clip={[[1388, 581], [1662, 581], [1662, 702], [1568, 702], [1568, 818], [1498, 818], [1498, 702], [1388, 702]]} />
    <rect x={Z.x(1547)} y={Z.y(479)} width={Z.s(30)} height={Z.s(15)} rx={Z.s(3)} fill="#c9a24a" stroke="#1d1712" strokeWidth={Z.s(4)} />
  </>);
};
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
    <Cam dur={dur} from={1.0} to={1.07} ox="72%" oy="50%"><Svg bg={<Plate n="westWingFire" />}>
      {fireRow(zp(1, 960, 540), 0.7)}
      <Snow />
    </Svg></Cam>
    <DisasterCard n={6} title="The Christmas Eve Fire" />
  </>) },
  // 1 Christmas Eve, 1929.
  { a: ln(1), el: (_t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.05} ox="40%" oy="50%"><Svg bg={<Plate n="westWingFire" zoom={1.7} ox={0} oy={540} />}>
      <Snow n={90} />
    </Svg></Cam>
    <Cap text="Christmas Eve, 1929" />
  </>) },
  // 2 Herbert Hoover is hosting a party for his Cabinet and their children.
  { a: ln(2), el: (t, dur) => {
    const ch = t(wd(2, "children"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.05} ox="55%" oy="70%"><Svg bg={<Plate {...PARTY} />}>
        <Party kidsAt={ch + R} />
        <Swap t={ch} a={<Act c="wh_herbert_hoover" x={1660} y={1010} h={560} e={5} gesture={10} stress />} b={<V c="wh_herbert_hoover" p={7} x={1650} y={1010} h={HV(783)} />} />
      </Svg></Cam>
      <Card text="Herbert Hoover" sub="President" until={t(wd(2, "for"))} />
    </>);
  }, sfx: [[sfxAt(2, wd(2, "children")) + 6, "cheer", 0.06]] },
  // 3 Then the West Wing catches fire.
  { a: ln(3), el: (t, dur) => {
    const ww = t(wd(3, "west")), ct = t(wd(3, "catches"));
    return (
      <Steps s={[
        [0, <Cam dur={dur} from={1.04} to={1.07} ox="70%" oy="60%"><Svg bg={<Plate {...PARTY} />}>
          <Party kidsAt={-100} />
          <Act c="wh_herbert_hoover" x={1660} y={1010} h={560} e={[[0, 5], [ww + R, 3]]} sweat={ww + R} />
        </Svg></Cam>],
        [ct, <Cam dur={dur} from={1.0} to={1.03} ox="70%" oy="45%" punch={{ at: t(wd(3, "fire")), frames: 4, to: 1.08, ox: "65%", oy: "45%" }}><Svg bg={<Plate n="westWingFire" zoom={1.5} ox={1450} oy={560} />}>
          {fireRow(WW_PUSH, 1.2, ct)}
          <Snow />
        </Svg></Cam>],
      ]} />
    );
  }, sfx: [[sfxAt(3, wd(3, "catches")), "whoosh", 0.08]] },
  // 4 It's a four-alarm fire with dozens of engines and ladder companies.
  { a: ln(4), el: (t, dur) => {
    const en = t(wd(4, "engines")), an = t(wd(4, "and"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.05} ox="60%" oy="60%"><Svg bg={<Plate n="westWingFire" zoom={1.25} ox={1400} oy={1000} />}>
        {fireRow(WW_LAWN, 0.95)}
        <Engine x={1720} y={940} s={0.5} at={an} from={700} frames={22} ladderAt={t(wd(4, "companies"))} ladderTo={34} />
        <Engine x={1180} y={1010} s={0.62} at={en} from={1000} frames={22} />
        <V c="wh_firefighter" p={6} x={560} y={1010} h={sc(400, 774)(743)} />
        <Rig c="vp_wh_firefighter" pose="8" x={90} y={1040} h={sc(400, 774)(755)} walk={1} />
        <Snow n={50} />
      </Svg></Cam>
      <Cap text="Four-alarm fire" pos="top" at={t(wd(4, "four"))} until={t(wd(4, "dozens"))} />
      <Cap text="Dozens of engines" pos="top" at={t(wd(4, "dozens"))} />
    </>);
  } },
  // 5 First Lady Lou Hoover keeps the party going and gets the guests out calmly.
  { a: ln(5), el: (t, dur) => {
    const gt = t(wd(5, "gets"));
    const EX = { n: "eastRoom" as const, zoom: 1.2, ox: 0, oy: 900, grade: "warm" as const };
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} ox="60%" oy="70%"><Svg bg={<Plate {...PARTY} />}>
          <Party kidsAt={t(wd(5, "going"))} />
          <Act c="wh_lou_hoover" x={1650} y={1010} h={540} e={[[0, 5], [t(wd(5, "party")), 1], [t(wd(5, "going")) + 6, 5]]} gesture={12} stress />
        </Svg></Cam>],
        [gt, <Cam dur={dur} from={1.0} to={1.04} ox="35%" oy="65%"><Svg bg={<Plate {...EX} />}>
          <NightPanes zoom={1.2} ox={0} oy={900} />
          <ExitDoor x={470} y={712} h={380} />
          <Rig c="vp_wh_sil_modern" pose="7" x={1120} y={930} h={400} flip walk={-1} at={gt} />
          <Rig c="vp_wh_sil_modern" pose="8" x={1430} y={985} h={390} flip walk={-1} at={gt + 5} />
          <V c="wh_lou_hoover" p={7} x={1700} y={1015} h={LH(788)} flip />
        </Svg></Cam>],
      ]} />
      <Card text="Lou Hoover" sub="First Lady" until={t(wd(5, "party"))} />
    </>);
  } },
  // 6 Staff save most of the President's important papers.
  { a: ln(6), el: (t, dur) => {
    const Z = WW_SAVE;
    const H7 = 440, H8 = 420;
    return (
      <Cam dur={dur} from={1.0} to={1.04} ox="50%" oy="70%"><Svg bg={<Plate n="westWingFire" zoom={1.6} ox={1450} oy={1000} />}>
        {fireRow(Z, 1.1)}
        <PopG at={t(wd(6, "most"))} x={1560} y={960}><P k="wh_props_1929" p={0} x={1560} y={960} h={120} /></PopG>
        <PopG at={t(wd(6, "papers"))} x={1560} y={850}><P k="wh_props_1929" p={0} x={1560} y={850} h={110} /></PopG>
        <Rig c="vp_wh_sil_modern" pose="7" x={330} y={985} h={H7} walk={1} />
        <Carry c="vp_wh_sil_modern" pose="7" h={H7} walk={1} bob={6}><P k="wh_props_1929" p={0} x={330 + 92} y={985 - 150} h={100} /></Carry>
        <Rig c="vp_wh_sil_modern" pose="8" x={-40} y={1030} h={H8} walk={1} at={6} />
        <Carry c="vp_wh_sil_modern" pose="8" h={H8} walk={1} at={6} bob={6}><P k="wh_props_1929" p={0} x={-40 + 90} y={1030 - 140} h={96} /></Carry>
        <Snow n={50} />
      </Svg></Cam>
    );
  } },
  // 7 Some end up on the lawn.
  { a: ln(7), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.04} oy="70%"><Svg bg={<Plate n="westWingFire" zoom={2} ox={700} oy={1000} />}>
      <Glow x={1900} y={300} r={600} />
      <Flutter p={1} x0={600} y0={-120} x1={720} y1={900} at={0} frames={40} h={150} seed={1} />
      <Flutter p={5} x0={1300} y0={-200} x1={1180} y1={960} at={6} frames={42} h={150} seed={2} />
      <Flutter p={2} x0={1700} y0={-160} x1={1620} y1={880} at={12} frames={38} h={140} seed={3} />
      <Flutter p={1} x0={950} y0={-260} x1={980} y1={1010} at={t(wd(7, "lawn")) - 30} frames={34} h={160} seed={4} />
      <Snow n={60} />
      <Quill pose="nervous_side_glance" x={230} y={1120} h={440} />
    </Svg></Cam>
  ) },
  // 8 The cause was first blamed on an overheated chimney flue.
  { a: ln(8), el: (t, dur) => {
    const Z = zp(3, 1665, 470);
    return (
      <Cam dur={dur} from={1.0} to={1.05} ox="80%" oy="45%"><Svg bg={<Plate n="westWingFire" zoom={3} ox={1665} oy={470} />}>
        <Glow x={Z.x(1668)} y={Z.y(490)} r={260} color="#ff3a1a" at={t(wd(8, "overheated"))} />
        <Heat x={Z.x(1668)} y={Z.y(462)} s={1.4} at={t(wd(8, "overheated"))} />
        <Smoke x={Z.x(1668)} y={Z.y(455)} s={0.7} />
        <Label x={1060} y={250} text="CHIMNEY FLUE?" to={[Z.x(1668) - 40, Z.y(480)]} at={t(wd(8, "chimney"))} size={56} />
        <Snow n={40} />
      </Svg></Cam>
    );
  } },
  // 9 Later, defective wiring in the attic.
  { a: ln(9), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.06} ox="52%" oy="60%"><Svg bg={<Attic sparkAt={t(wd(9, "defective"))} fireAt={t(wd(9, "attic"))} />}>
      <Label x={640} y={330} text="WIRING?" to={[960, 640]} at={t(wd(9, "wiring"))} size={64} />
    </Svg></Cam>
  ), sfx: [[sfxAt(9, wd(9, "defective")), "rattle", 0.05]] },
  // 10 The executive offices are destroyed.
  { a: ln(10), el: (t, dur) => {
    const Z = WW_DONE, ds = t(wd(10, "destroyed"));
    return (
      <Cam dur={dur} from={1.0} to={1.05} ox="60%" oy="55%"><Svg bg={<Plate n="westWingFire" zoom={1.4} ox={1450} oy={900} grade="smoke" />}>
        <Flames x={Z.x(1350)} y={Z.y(526)} s={0.6} seed={2} />
        <Flames x={Z.x(1520)} y={Z.y(526)} s={0.5} seed={4} />
        <Smoke x={Z.x(1300)} y={Z.y(500)} s={1.4} color="#5a5552" />
        <Smoke x={Z.x(1480)} y={Z.y(480)} s={1.7} color="#4a4644" />
        <Smoke x={Z.x(1650)} y={Z.y(500)} s={1.3} color="#5a5552" />
        <V c="wh_firefighter" p={7} x={1440} y={1020} h={sc(380, 774)(646)} />
        <Swap t={ds} a={<Act c="wh_herbert_hoover" x={480} y={1015} h={540} e={4} />} b={<V c="wh_herbert_hoover" p={6} x={500} y={1015} h={sc(540, 747)(769)} />} />
        <Snow n={40} />
      </Svg></Cam>
    );
  } },
  // 11 In 1934, Franklin Roosevelt expands the West Wing and moves the Oval Office to where it is today.
  { a: ln(11), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.06} ox="35%" oy="60%"><Svg bg={<Blueprint growAt={t(wd(11, "expands"))} moveAt={t(wd(11, "moves"))} glowAt={t(wd(11, "today"))} />} /></Cam>
    <Cap text="1934" pos="top" at={t(wd(11, "1934"))} until={t(wd(11, "franklin"))} />
    <Cap text="Franklin Roosevelt" pos="top" at={t(wd(11, "franklin"))} until={t(wd(11, "expands"))} />
    <Cap text="Today" pos="top" at={t(wd(11, "today"))} />
  </>) },
  // 12 So, in a way, the fire gave us the modern Oval Office.
  { a: ln(12), el: (t, dur) => {
    const fi = t(wd(12, "fire")), gv = t(wd(12, "gave")), md = t(wd(12, "modern"));
    return (
      <Cam dur={dur} from={1.0} to={1.04} ox="45%" oy="55%"><Svg bg={<Blueprint growAt={-100} moveAt={-100} glowAt={md} dim={0.5} />}>
        <PopG at={fi} x={420} y={680}><Flames x={420} y={700} s={1.7} /></PopG>
        <Arrow x0={600} x1={880} y={600} at={gv} />
        <PopG at={md} x={1150} y={600}>
          <ellipse cx={1150} cy={600} rx={210} ry={140} fill="#f2c94c" stroke="#1d1712" strokeWidth={10} />
          <text x={1150} y={585} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={50} fill="#1d1712">OVAL</text>
          <text x={1150} y={640} textAnchor="middle" fontFamily={MONTSERRAT} fontWeight={800} fontSize={50} fill="#1d1712">OFFICE</text>
        </PopG>
        <Quill pose="deadpan_wings_folded" x={1640} y={1060} h={430} />
      </Svg></Cam>
    );
  } },
  // 13 Damage Meter: six.
  { a: ln(13), el: (t, dur) => (
    <Studio dur={dur}>
      <Quill pose="speaking_facing_right" x={480} y={1010} h={540} talk />
      <Meter x={1260} y={700} w={840} score={6} at={Math.max(0, t(wd(13, "six")) - 12)} />
    </Studio>
  ) },
  // 14 Merry Christmas.
  { a: ln(14), el: (t, dur) => (<>
    <Studio dur={dur} zoom={1.15} ox={960} oy={900} from={1.03} to={1.0}>
      <Tree x={520} y={1030} h={600} />
      <Flames x={520} y={500} s={0.45} seed={2} />
      <Flames x={430} y={760} s={0.35} seed={4} />
      <Flames x={610} y={700} s={0.35} seed={1} />
      <Smoke x={520} y={430} s={0.7} />
      <Quill pose="deadpan_wings_folded" x={1400} y={1030} h={520} talk />
    </Studio>
    <Stamp lines={["MERRY CHRISTMAS"]} at={t(wd(14, "christmas"))} x={1040} y={210} rot={-6} variant="dark" />
  </>) },

  // ================================================================ DISASTER 7: THE PIANO LEG
  // 15 Disaster number 7: The Piano Leg  (+2 s beat)
  { a: ln(15), el: (_t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.08} ox="80%" oy="55%"><Svg bg={<Plate n="pianoCutaway" />}>
      <Debris x={1535} y={700} loop n={4} s={0.7} floor={1000} />
    </Svg></Cam>
    <DisasterCard n={7} title="The Piano Leg" />
  </>) },
  // 16 Now, the big one.  17 1948.
  { a: ln(16), el: (t, dur) => {
    const bg = t(wd(16, "big"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.03} oy="50%" punch={{ at: bg, frames: 5, to: 1.1, oy: "45%" }}><Svg bg={<Plate n="north" />}>
        <Quill pose="nervous_side_glance" x={230} y={1130} h={440} at={t(wd(16, "one")) + R} enter={{ from: "bottom", frames: 6 }} />
      </Svg></Cam>
      <Cap text="1948" at={t(wd(17, "1948"))} />
    </>);
  } },
  // 18 Harry Truman's White House is falling down.  19 Literally.
  { a: ln(18), el: (t, dur) => {
    const Z = NORTH_CLOSE, fd = t(wd(18, "falling")), lt = t(wd(19, "literally"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.04} oy="60%" punch={{ at: lt, frames: 4, to: 1.06, oy: "55%" }}><Svg bg={<Plate n="north" zoom={1.3} ox={960} oy={1000} />}>
        <Shake at={lt} until={lt + 14} amp={8}>
          <Crack x={Z.x(700)} y={Z.y(470)} at={fd} s={1.3} seed={1} />
          <Crack x={Z.x(1240)} y={Z.y(440)} at={fd + 4} s={1.2} seed={4} />
          <Crack x={Z.x(560)} y={Z.y(600)} at={fd + 8} s={1.0} seed={7} />
          <Debris x={Z.x(700)} y={Z.y(470)} at={fd} n={6} floor={Z.y(700)} />
          <Debris x={Z.x(1280)} y={Z.y(410)} at={lt} n={10} s={2.2} floor={960} color="#e6e2da" />
          <DustBurst x={1290} y={950} at={lt + 10} s={1.1} />
        </Shake>
        <Swap t={lt + R} a={<Act c="wh_harry_truman" x={1660} y={1010} h={560} e={[[0, 0], [fd + R, 3]]} sweat={fd + R} />}
          b={<V c="wh_harry_truman" p={6} x={1660} y={1010} h={TR(814)} />} />
      </Svg></Cam>
      <Card text="Harry Truman" sub="President" until={fd} />
    </>);
  }, sfx: [[sfxAt(18, wd(19, "literally")) + 10, "thud", 0.1]] },
  // 20 First, a chandelier in the Blue Room starts swaying.
  { a: ln(20), el: (t, dur) => {
    const st = t(wd(20, "starts"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.05} oy="30%"><Svg bg={<BlueRoom crackAt={st} />}>
        <Swing px={960} py={110} at={st} amp={9} ramp={18} period={30}>
          <Cut k="wh_props_1929" p={8} W={748} H={1008} box={[0, 0, 748, 1008]} x={960} y={110 + 620} h={620} />
        </Swing>
      </Svg></Cam>
      <Cap text="The Blue Room" at={t(wd(20, "blue"))} />
    </>);
  }, sfx: [[sfxAt(20, wd(20, "swaying")), "rattle", 0.05]] },
  // 21 Inspectors check the ceiling.
  { a: ln(21), el: (_t, dur) => {
    const k = 520 / 889;
    return (
      <Cam dur={dur} from={1.0} to={1.04} oy="50%"><Svg bg={<BlueRoom crackAt={-100} />}>
        <Swing px={960} py={110} at={-60} amp={7} period={30}>
          <Cut k="wh_props_1929" p={8} W={748} H={1008} box={[0, 0, 748, 1008]} x={960} y={110 + 420} h={420} />
        </Swing>
        <Beam x0={1400 - 521 * k / 2 + 420 * k} y0={1000 - (889 - 370) * k} x1={1330} y1={170} />
        <V c="wh_commissioner" p={8} x={600} y={1010} h={sc(560, 802)(766)} />
        <V c="wh_sil_modern" p={9} x={1400} y={1000} h={520} />
      </Svg></Cam>
    );
  } },
  // 22 The commissioner of public buildings says the beams are staying up "from force of habit only."
  { a: ln(22), el: (t, dur) => {
    const sy = t(wd(22, "says")), fr = t(wd(22, "from")), hb = t(wd(22, "habit")), on = t(wd(22, "only"));
    const CH = sc(760, 802);
    return (<>
      <Cam dur={dur} from={1.0} to={1.05} ox="40%" oy="45%"><Svg bg={<BlueRoom crackAt={-100} sag={36} />}>
        <Debris x={1150} y={240} at={hb} n={8} s={1.3} floor={900} />
        <Steps s={[
          [0, <V c="wh_commissioner" p={7} x={560} y={1060} h={CH(793)} />],
          [sy, <V c="wh_commissioner" p={6} x={580} y={1060} h={CH(841)} stress />],
          [on + R, <V c="wh_commissioner" p={9} x={600} y={1060} h={CH(801)} />],
        ]} />
        <Bubble x={1270} y={300} w={860} text="...FROM FORCE OF HABIT ONLY." at={fr} tail={[700, 470]} size={52} />
      </Svg></Cam>
      <Cap text="Commissioner of Public Buildings" pos="top" size={58} at={t(wd(22, "commissioner"))} until={sy} />
    </>);
  } },
  // 23 Then, June 1948.
  { a: ln(23), el: (t, dur) => {
    const z = { zoom: 1.6, ox: 500, oy: 400 }, Z = zp(z.zoom, z.ox, z.oy);
    return (<>
      <Cam dur={dur} from={1.0} to={1.04} ox="50%" oy="50%"><Svg bg={<Plate n="pianoCutaway" {...z} />}>
        <Rig c="vp_wh_margaret_truman" pose="1" x={Z.x(240)} y={Z.y(498)} h={Z.s(MT(768))} walk={1} />
      </Svg></Cam>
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
        [0, <Cam dur={dur} from={1.0} to={1.03} ox="60%" oy="45%" punch={{ at: br, frames: 3, to: 1.05, ox: "80%", oy: "55%" }}><Svg bg={<Plate n="pianoCutaway" {...PC24} />}>
          <Win to={br}><Intact {...PC24} /></Win>
          <Shake at={br} until={br + 12} amp={6}>
            <Act c="wh_margaret_truman" x={Z.x(1150)} y={Z.y(497)} h={Z.s(330)} e={[[0, 5], [br + R, 3]]} sweat={br + R} />
          </Shake>
          <DustBurst x={Z.x(1565)} y={Z.y(520)} at={br} s={0.9} />
          <Debris x={Z.x(1530)} y={Z.y(640)} at={br + 2} n={8} s={1.2} floor={1100} />
        </Svg></Cam>],
        [pk, <Cam dur={dur} from={1.0} to={1.04} ox="50%" oy="55%"><Svg bg={<Plate n="pianoCutaway" zoom={2.4} ox={1540} oy={640} />}>
          <LegPoke />
          <DustBurst x={Z2.x(1545)} y={Z2.y(640)} at={pk} s={1.1} />
          <Debris x={Z2.x(1530)} y={Z2.y(660)} at={pk + 2} n={9} s={1.6} floor={1100} />
        </Svg></Cam>],
      ]} />
      <Card text="Margaret Truman" sub="The President's daughter" at={t(wd(24, "margaret"))} until={br} />
      <Cap text="Family Dining Room" pos="top" at={t(wd(24, "family"))} />
    </>);
  }, sfx: [[sfxAt(24, wd(24, "breaks")), "thud", 0.12], [sfxAt(24, wd(24, "pokes")), "thud", 0.1]] },
  // 25 Later, the President's bathtub starts sinking into the floor.
  { a: ln(25), el: (t, dur) => {
    const sk = t(wd(25, "sinking"));
    return (
      <Cam dur={dur} from={1.0} to={1.05} ox="45%" oy="70%"><Svg bg={<Bathroom />}>
        <FloorHole x={800} y={900} w={700} at={sk} />
        <Swap t={sk} a={<Tub x={800} y={905} h={380} />} b={
          <Sink at={sk} frames={50} depth={150} clipY={905} tilt={4} px={800}>
            <Cut k="wh_props_1929" p={12} W={1272} H={787} box={[0, 1, 1272, 787]} x={800} y={905} h={390} />
          </Sink>} />
        <Act c="wh_harry_truman" x={1520} y={1010} h={600} e={[[0, 0], [sk + R, 3]]} sweat={sk + R} />
      </Svg></Cam>
    );
  }, sfx: [[sfxAt(25, wd(25, "sinking")), "rattle", 0.06]] },
  // 26 Engineers' verdict: the second floor is unsafe.
  { a: ln(26), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.04} ox="40%" oy="60%"><Svg bg={<Plate n="pianoCutaway" />}>
      <Debris x={1535} y={700} loop n={4} s={0.7} floor={1000} />
      <V c="wh_commissioner" p={7} x={470} y={1050} h={sc(340, 802)(793)} />
      <V c="wh_sil_modern" p={4} x={650} y={1050} h={340} />
    </Svg></Cam>
    <Stamp lines={["SECOND FLOOR:", "UNSAFE"]} at={t(wd(26, "unsafe"))} x={520} y={230} rot={-8} variant="dark" />
  </>) },
  // 27 In November 1948, the Trumans move across the street to Blair House.
  { a: ln(27), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.05} ox="45%" oy="70%"><Svg bg={<Plate n="blairHouse" />}>
      <Rig c="vp_wh_margaret_truman" pose="1" x={170} y={995} h={sc(400, 768)(768)} walk={1} />
      <Rig c="vp_wh_harry_truman" pose="8" x={430} y={990} h={sc(430, 799)(781)} walk={1} />
    </Svg></Cam>
    <Cap text="November 1948" pos="top" at={t(wd(27, "november"))} until={t(wd(27, "blair"))} />
    <Cap text="Blair House" pos="top" at={t(wd(27, "blair"))} />
  </>) },
  // 28 Then workers remove everything inside the outer stone walls.
  { a: ln(28), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} oy="65%"><Svg bg={<Plate n="gutted" />}>
      <Rig c="vp_wh_sil_modern" pose="7" x={760} y={880} h={320} walk={1} />
      <Carry c="vp_wh_sil_modern" pose="7" h={320} walk={1} bob={5}><P k="wh_props_1929" p={15} x={780} y={880 - 250} h={80} /></Carry>
      <Rig c="vp_wh_sil_period" pose="10" x={240} y={1010} h={420} walk={1} />
      <Rig c="vp_wh_sil_period" pose="4" x={1560} y={1030} h={400} walk={-1} />
    </Svg></Cam>
  ) },
  // 29 Everything.
  { a: ln(29), el: (_t, dur) => {
    const H = 430;
    return (
      <Cam dur={dur} from={1.0} to={1.02} oy="70%" punch={{ at: 0, frames: 4, to: 1.08, oy: "70%" }}><Svg bg={<Plate n="gutted" zoom={1.35} ox={960} oy={1000} />}>
        <Rig c="vp_wh_sil_modern" pose="7" x={560} y={1030} h={H} walk={1} />
        <Carry c="vp_wh_sil_modern" pose="7" h={H} walk={1}>
          <Dolly x={980} y={985} w={460} />
          <Piano x={980} y={987} h={380} />
        </Carry>
      </Svg></Cam>
    );
  } },
  // 30 For a while, the White House is a shell with a steel skeleton.
  { a: ln(30), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.08} oy="45%"><Svg bg={<Plate n="gutted" />}>
      <Girder x={960} y={330} at={t(wd(30, "steel")) - 4} h={110} />
    </Svg></Cam>
  ) },
  // 31 Oh, and while the house is empty, somebody quietly adds a secret bomb shelter.
  { a: ln(31), el: (t, dur) => {
    const sb = t(wd(31, "somebody")), ad = t(wd(31, "adds"));
    const stop = 820, x0 = stop - rspd("vp_wh_sil_modern", "7", SNEAK_H) * (ad - sb);
    return (
      <Cam dur={dur} from={1.0} to={1.05} ox="60%" oy="70%"><Svg bg={<Plate n="gutted" {...GUT_FLOOR} />}>
        <Hatch x={1180} y={990} w={330} openAt={ad} />
        <PostSign x={1520} y={1000} lines={["SECRET", "BOMB SHELTER"]} at={t(wd(31, "bomb"))} w={470} size={50} post={230} />
        <Rig c="vp_wh_sil_modern" pose="7" x={x0} y={1010} h={SNEAK_H} walk={1} at={sb} walkUntil={ad} />
        <BigText x={stop - 40} y={480} text="shh..." at={t(wd(31, "quietly"))} size={64} />
      </Svg></Cam>
    );
  } },
  // 32 Cost: 881,000 dollars, from a separate presidential fund.
  { a: ln(32), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.03} ox="50%" oy="60%"><Svg bg={<Plate n="gutted" {...GUT_FLOOR} />}>
      <Hatch x={1180} y={990} w={330} openAt={-100} />
      <PostSign x={1520} y={1000} lines={["SECRET", "BOMB SHELTER"]} at={-100} w={470} size={50} post={230} />
      <Rig c="vp_wh_sil_modern" pose="7" x={820} y={1010} h={SNEAK_H} />
      <PriceTag x={500} y={200} at={t(wd(32, "881000"))} lines={["$881,000"]} w={600} size={100} />
      <Label x={1290} y={300} text="SEPARATE PRESIDENTIAL FUND" at={t(wd(32, "separate"))} size={44} color="#f2c94c" />
    </Svg></Cam>
  ) },
  // 33 The Trumans move back on March 27th, 1952.
  { a: ln(33), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.05} oy="70%"><Svg bg={<Plate n="north" />}>
      <Rig c="vp_wh_margaret_truman" pose="1" x={250} y={975} h={360} walk={1} />
      <Rig c="vp_wh_harry_truman" pose="8" x={520} y={970} h={sc(390, 799)(781)} walk={1} />
    </Svg></Cam>
    <Cap text="March 27, 1952" pos="top" at={t(wd(33, "march"))} />
  </>) },
  // 34 Cost: 5.7 million dollars.
  { a: ln(34), el: (t, dur) => {
    const ml = t(wd(34, "million"));
    return (
      <Cam dur={dur} from={1.0} to={1.04} oy="60%"><Svg bg={<Plate n="north" zoom={1.3} ox={960} oy={1000} />}>
        <Act c="wh_margaret_truman" x={1180} y={1010} h={500} e={[[0, 5], [ml + R + 3, 3]]} />
        <Act c="wh_harry_truman" x={1520} y={1010} h={560} e={[[0, 5], [ml + R, 3]]} sweat={ml + R} />
        <Suitcase x={1760} y={1014} h={130} />
        <PriceTag x={560} y={210} at={t(wd(34, "57"))} lines={["$5.7 MILLION"]} w={780} size={84} />
      </Svg></Cam>
    );
  } },
  // 35 The number of rooms nearly doubles, to 132.
  { a: ln(35), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} oy="55%"><Svg bg={<Plate n="north" />}>
      <BigText x={480} y={260} text="×2" at={t(wd(35, "doubles"))} size={190} fill="#f2c94c" rot={-6} />
      <BigText x={1460} y={240} text="132 ROOMS" at={t(wd(35, "132"))} size={120} rot={4} />
    </Svg></Cam>
  ) },
  // 36 Damage Meter: nine.
  { a: ln(36), el: (t, dur) => (
    <Studio dur={dur} flip from={1.04} to={1.0}>
      <Meter x={700} y={700} w={820} score={9} at={Math.max(0, t(wd(36, "nine")) - 12)} />
      <Quill pose="deadpan_wings_folded" x={1440} y={1010} h={520} talk />
    </Studio>
  ) },
  // 37 Piano: fine, actually.
  { a: ln(37), el: (t, dur) => (<>
    <Studio dur={dur} zoom={1.15} ox={960} oy={900}>
      <Hop amp={16} period={7} at={t(wd(37, "fine"))}><Piano x={620} y={1030} h={500} /></Hop>
      <Quill pose="nervous_side_glance" x={1480} y={1040} h={520} talk />
    </Studio>
    <Stamp lines={["PIANO: FINE"]} at={t(wd(37, "actually"))} x={640} y={220} rot={-7} variant="dark" />
  </>) },

  // ================================================================ DISASTER 8: THE JOYRIDE
  // 38 Disaster number 8: The Joyride  (+2 s beat)
  { a: ln(38), el: (_t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.05}><Svg bg={<Plate n="nightRadar" />}>
      <Radar x={1752} y={895} r={138} blip={[-50, -40]} blipAt={0} />
      <Travel at={0} frames={dur} dx={2300} dy={60}><Huey x={-250} y={420} h={90} flip tilt={6} /></Travel>
    </Svg></Cam>
    <DisasterCard n={8} title="The Joyride" />
  </>) },
  // 39 February 17th, 1974.  40 Just after midnight.
  { a: ln(39), el: (t, dur) => {
    const mn = t(ln(40));
    return (<>
      <Cam dur={dur} from={1.0} to={1.06} oy="60%"><Svg bg={<Plate n="southLawnNight" />} /></Cam>
      <Cap text="February 17, 1974" until={mn} />
      <Cap text="Just after midnight" at={mn} />
    </>);
  } },
  // 41 Army Private First Class Robert Preston takes a Bell UH-1 Huey helicopter from Fort Meade, Maryland.
  { a: ln(41), el: (t, dur) => {
    const tk = t(wd(41, "takes")), hc = t(wd(41, "helicopter"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.04} ox="40%" oy="70%"><Svg bg={<FortMeade />}>
          <Huey x={1340} y={800} h={330} spin={0} />
          <Swap t={tk} a={<Act c="wh_robert_preston" x={280} y={1000} h={520} e={0} />}
            b={<Rig c="vp_wh_robert_preston" pose="1" x={280} y={1000} h={520} walk={1} at={tk} />} />
        </Svg></Cam>],
        [hc, <Cam dur={dur} from={1.0} to={1.05} ox="60%" oy="55%"><Svg bg={<FortMeade />}>
          <Travel at={hc} frames={50} dy={-430} dx={-120} ease="in"><Huey x={1340} y={800} h={330} tilt={4} /></Travel>
          <DustBurst x={1340} y={800} at={hc} s={1.3} life={40} />
        </Svg></Cam>],
      ]} />
      <Card text="Robert Preston" sub="Army Private First Class" until={tk} />
      <Cap text={'Bell UH-1 "Huey"'} pos="top" at={t(wd(41, "bell"))} until={t(wd(41, "fort"))} />
      <Cap text="Fort Meade, Maryland" pos="top" at={t(wd(41, "fort"))} />
    </>);
  }, sfx: [[sfxAt(41, wd(41, "helicopter")), "whoosh", 0.08]] },
  // 42 Without asking.
  { a: ln(42), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.03} panX={-60}><Svg bg={<Plate n="nightRadar" zoom={1.6} ox={960} oy={0} />}>
      <V c="wh_robert_preston" p={8} x={720} y={1180} h={1000} />
      <Cockpit />
    </Svg></Cam>
    <Stamp lines={["BORROWED"]} at={t(wd(42, "asking"))} x={1480} y={230} rot={-8} variant="dark" />
  </>) },
  // 43 At 12:56, an air traffic controller spots it on radar.
  { a: ln(43), el: (t, dur) => {
    const ct = t(wd(43, "controller")), sp = t(wd(43, "spots"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.12} ox="90%" oy="83%"><Svg bg={<Plate n="nightRadar" />}>
          <Radar x={1752} y={895} r={138} />
        </Svg></Cam>],
        [ct, <Cam dur={dur} from={1.0} to={1.05}><Svg bg={<rect width={1920} height={1080} fill="#0a120c" />}>
          <Radar x={960} y={560} r={400} blip={[190, -150]} blipAt={sp} label="UNKNOWN" labelAt={sp + 8} />
        </Svg></Cam>],
      ]} />
      <Cap text="12:56 A.M." pos="top" at={t(wd(43, "1256"))} until={ct} />
    </>);
  } },
  // 44 Preston touches down at a trailer park in Maryland.
  { a: ln(44), el: (t, dur) => {
    const tc = t(wd(44, "touches")), dn = t(wd(44, "down"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.04} oy="70%"><Svg bg={<TrailerPark />}>
        <g transform="translate(0 -420)"><Travel at={tc - 6} frames={dn - tc + 10} dy={420} ease="out"><Huey x={960} y={900} h={320} flip /></Travel></g>
        <DustBurst x={960} y={900} at={dn + 4} s={1.3} life={40} />
      </Svg></Cam>
      <Cap text="A trailer park, Maryland" pos="top" at={t(wd(44, "trailer"))} />
    </>);
  } },
  // 45 Then he heads for Washington.
  { a: ln(45), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.04} oy="70%"><Svg bg={<Plate n="nightRadar" />}>
      <Radar x={1752} y={895} r={138} blip={[-70, -30]} blipAt={0} />
      <Travel at={0} frames={dur} dx={1250} dy={200}><Huey x={-150} y={520} h={130} flip tilt={8} /></Travel>
    </Svg></Cam>
    <Cap text="Washington, D.C." pos="top" at={t(wd(45, "washington"))} />
  </>) },
  // 46 As he approaches the South Lawn, the Secret Service watch commander orders his agents to fire.
  { a: ln(46), el: (t, dur) => {
    const se = t(wd(46, "secret")), od = t(wd(46, "orders")), fi = t(wd(46, "fire"));
    const AG = sc(640, 796);
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} oy="55%"><Svg bg={<Plate n="southLawnNight" />}>
          <Travel at={0} frames={se} dx={420} dy={180}><Huey x={260} y={360} h={210} flip tilt={8} /></Travel>
        </Svg></Cam>],
        [se, <Cam dur={dur} from={1.0} to={1.04} ox="35%" oy="60%"><Svg bg={<Plate n="southLawnNight" zoom={1.6} ox={300} oy={1000} />}>
          <V c="wh_sil_modern" p={4} x={1180} y={1000} h={500} />
          <V c="wh_sil_modern" p={5} x={1440} y={1010} h={510} />
          <V c="wh_sil_modern" p={6} x={1700} y={1000} h={500} />
          <Swap t={od} a={<V c="wh_agent" p={0} x={520} y={1040} h={640} />} b={<V c="wh_agent" p={1} x={530} y={1040} h={AG(800)} stress />} />
          <Bubble x={920} y={250} w={400} text="FIRE!" at={fi} tail={[640, 470]} shout size={64} />
        </Svg></Cam>],
      ]} />
      <Cap text="South Lawn" pos="top" at={t(wd(46, "south"))} until={se} />
      <Cap text="Secret Service watch commander" pos="top" size={62} at={t(wd(46, "watch"))} until={fi} />
    </>);
  } },
  // 47 They fire more than 300 rounds.
  { a: ln(47), el: (t, dur) => {
    const fi = t(wd(47, "fire"));
    const ka = 470 / 693, ks = 560 / 856;
    return (
      <Cam dur={dur} from={1.0} to={1.04} oy="60%"><Svg bg={<Plate n="southLawnNight" zoom={1.3} ox={960} oy={1000} />}>
        <Shake at={0} amp={3}><Huey x={520} y={560} h={260} flip tilt={6} /></Shake>
        <V c="wh_agent" p={5} x={1250} y={1030} h={470} />
        <V c="wh_sil_modern" p={1} x={1640} y={1010} h={560} />
        <Muzzle mx={1250 - (647 * ka) / 2} my={1030 - (693 - 254) * ka} at={fi} s={0.9} seed={1} />
        <Muzzle mx={1640 - (585 * ks) / 2} my={1010 - (856 - 335) * ks} at={fi + 1} s={0.9} seed={4} />
        <Counter x={1460} y={280} at={fi} end={t(wd(47, "rounds"))} to={300} final="300+" label="ROUNDS FIRED" size={120} />
      </Svg></Cam>
    );
  }, sfx: [[sfxAt(47, wd(47, "fire")), "gunburst", 0.05]] },
  // 48 The helicopter lands.
  { a: ln(48), el: (t, dur) => {
    const ld = t(wd(48, "lands"));
    return (
      <Cam dur={dur} from={1.0} to={1.04} oy="65%"><Svg bg={<Plate n="southLawnNight" />}>
        <Gouge x={900} y={905} w={420} rot={-3} at={ld + 2} />
        <g transform="translate(0 -320)"><Travel at={0} frames={ld + 2} dy={320} ease="out"><Huey x={940} y={900} h={300} flip /></Travel></g>
        <DustBurst x={940} y={900} at={ld + 2} s={1.3} life={30} />
        <Rig c="vp_wh_sil_modern" pose="10" x={-80} y={1050} h={460} walk={1} at={ld} />
      </Svg></Cam>
    );
  } },
  // 49 Preston is hit five times, but his wounds are superficial.
  { a: ln(49), el: (t, dur) => {
    const bt = t(wd(49, "but")), sp = t(wd(49, "superficial"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.04} oy="70%"><Svg bg={<Plate n="southLawnNight" zoom={1.5} ox={960} oy={1000} />}>
        <Gouge x={600} y={1000} w={520} rot={-3} />
        <Huey x={520} y={990} h={430} flip spin={0.3} />
        <Swap t={bt} a={<V c="wh_robert_preston" p={9} x={1250} y={1030} h={sc(560, 756)(788)} />}
          b={<Act c="wh_robert_preston" x={1250} y={1030} h={560} e={[[0, 4], [sp + R, 0]]} sweat={bt} />} />
        <Rig c="vp_wh_sil_modern" pose="10" x={1980} y={1040} h={480} flip walk={-1} at={t(wd(49, "is"))} walkUntil={sp} />
      </Svg></Cam>
      <Cap text="Hit 5 times" pos="top" at={t(wd(49, "five"))} until={bt} />
      <Cap text="Superficial wounds" pos="top" at={sp} />
    </>);
  } },
  // 50 President Nixon and his family are out of town.
  { a: ln(50), el: (t, dur) => {
    const Z = zp(1.4, 960, 560), out = t(wd(50, "out"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.04} oy="55%"><Svg bg={<Plate n="southLawnNight" zoom={1.4} ox={960} oy={560} />}>
        <LightsOut at={out} step={1} rects={WIN74.map(([a, b, c, d]) => [Z.x(a), Z.y(b), Z.x(c), Z.y(d)] as [number, number, number, number])} />
        <HangSign x={Z.x(843)} y={Z.y(590)} at={t(wd(50, "town"))} lines={["OUT OF", "TOWN"]} w={250} size={40} />
      </Svg></Cam>
      <Cap text="President Nixon & family" pos="top" at={t(wd(50, "president"))} />
    </>);
  } },
  // 51 Preston pleads guilty and leaves the Army with a general discharge.
  { a: ln(51), el: (t, dur) => {
    const lv = t(wd(51, "leaves"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} oy="45%"><Svg bg={<Doc head="U.S. ARMY" sub="PFC Robert K. Preston" lines={[[t(wd(51, "pleads")), "PLEA:"], [t(wd(51, "guilty")), "GUILTY"]]} />} /></Cam>],
        [lv, <Cam dur={dur} from={1.0} to={1.04} ox="40%" oy="70%"><Svg bg={<FortMeade dawn />}>
          <Rig c="vp_wh_robert_preston" pose="1" x={1100} y={1000} h={520} flip walk={-1} at={lv} />
        </Svg></Cam>],
      ]} />
      <Cap text="General discharge" pos="top" at={t(wd(51, "general"))} />
    </>);
  } },
  // 52 Damage Meter: two.
  { a: ln(52), el: (t, dur) => (
    <Studio dur={dur} zoom={1.2} ox={1300} oy={700}>
      <Quill pose="speaking_facing_right" x={420} y={1080} h={640} talk />
      <Meter x={1240} y={680} w={900} score={2} at={Math.max(0, t(wd(52, "two")) - 12)} />
    </Studio>
  ) },
  // 53 Lawn: needs reseeding.
  { a: ln(53), el: (t, dur) => {
    const H = 440;
    return (<>
      <Cam dur={dur} from={1.0} to={1.04} oy="75%"><Svg bg={<Plate n="southLawn" zoom={1.3} ox={960} oy={1000} />}>
        <Gouge x={760} y={890} w={460} rot={-4} />
        <Gouge x={1320} y={930} w={400} rot={3} />
        <Gouge x={1000} y={1020} w={340} rot={-2} />
        <Rig c="vp_wh_sil_period" pose="10" x={150} y={1010} h={H} walk={1} />
        <Carry c="vp_wh_sil_period" pose="10" h={H} walk={1}><Seeds x={150 + 70} y={1010 - 250} groundY={1010} /></Carry>
      </Svg></Cam>
      <Stamp lines={["LAWN: NEEDS", "RESEEDING"]} at={t(wd(53, "reseeding"))} x={1380} y={250} rot={-8} variant="dark" />
    </>);
  } },
];

export const WhiteHouse3: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS} noAudio={noAudio} />;
