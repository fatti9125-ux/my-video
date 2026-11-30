import React from "react";
import { Episode, epDuration, makeAlign, Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cap, Card, Puff, QMarks, Quill, Speed, Stamp } from "../Thanksgiving3/Kit";
import { Fling, Zzz } from "../VP/Pilot";
import { Act, Bubble, DownArrow, INK, Sweat, USMap, V } from "../VP/VKit";
import { CamK, type CK, DisasterCard, Flames, Meter, P, Plate, PlateFG, Smoke, Stink, Storm } from "./WKit";
import {
  BasementDoor, BigQ, Clock, Diner, Farmhouse, Fly, Half, Mob, MopBucket, PCut, Planks, PopG, Portrait, Quote, Screws, Shake, Sign, Sil,
  Sparkle, Steam, SideDoor, Tag2, Thumb, Tornado, WalkMob, Walker, Win, wspd,
} from "./WH1Parts";
import { dinerRow } from "./WH4Parts";
import DATA from "./ep/wh1.json";

/**
 * "Every White House Disaster Explained", Part 1 (VO wh1, 2:31): cold open, Disaster 1 "The Barbecue" (1814),
 * Disaster 2 "The Open House" (1829). House style per production/WHD_BRIEF.md: pack plates per place, varied
 * shot sizes, foreground crowds/tables, 1-frame swaps on the motivating word (+4 f listener), one camera move
 * per shot, captions / cards / stamps away from faces, Quill (the original Thanksgiving Quill) talking only in
 * his studio and closed-beak in story scenes.
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln, wd } = makeAlign(D);
export const WH1_DURATION = epDuration(D);
const R = 4;

// Line 10's list words collapse in the aligner ("cheesed/goated/set" share one time); measured from the VO envelope.
const L10 = { burned: 17.8, mobbed: 18.52, cheesed: 19.27, goated: 19.9, set: 20.6, nearly: 21.71, landed: 22.71 };

const RC = "wh_redcoat";
// Gilbert Stuart's Washington hangs on the dining room's right wall panel (plate px 1200-1330, 230-480).
const WallPortrait: React.FC = () => <Portrait x={1265} y={480} h={250} />;
// ...the same panel in the wide Dolley framing (plate zoom 1.5 about 1920,700)
const WIDE = { n: "dining" as const, zoom: 1.5, ox: 1920, oy: 700 };
const WallPortraitWide: React.FC = () => <Portrait x={937} y={370} h={375} />;
// ...and the insert framing on that panel (zoom 3.6 about 1382,276): portrait bottom-centre at 960,1010, h 900
const INSERT = { n: "dining" as const, zoom: 3.6, ox: 1382, oy: 276 };
// Dolley's tight framing for her pointing / pulling poses (portrait drawn into those sheet poses)
const TIGHT = { n: "dining" as const, zoom: 2.2, ox: 1700, oy: 560 };
const DOL = "wh_dolley_madison";
/** Right half of the "window or side door" split: the East Room's right wall with a side door at floor level
 * (door bottom on the wall base, plate y 740, sized to the room's depth scale). */
const SideRoom: React.FC = () => (<><Plate n="eastRoom" zoom={1.3} ox={1700} oy={740} /><SideDoor x={1640} y={745} open={1} s={0.95} /></>);
/** Dolley pointing at the Washington portrait on the wall (pose 6 with its bundled small portrait cut off:
 * wh_dolley_madison/6_point), standing in the right aisle of the wide dining framing, facing left. */
const DolPoint: React.FC = () => <V c={DOL} p="6_point" x={1589} y={1060} h={670} flip stress />;
const AJ = "wh_andrew_jackson";

/**
 * The guests SEATED in the room's own chairs at the room's own table (user round 2): closer framing of the
 * dining plate (zoom FZ about 960,700). Diners face in toward the table (left row faces right, right row is
 * flipped); far diners first, each followed by the plate's own table redrawn over his lap (PlateFG: the cloth
 * polygon below his waist line), so only the upper bodies show above the tablecloth. No sheet furniture.
 */
const FZ = 1.7, FOX = 960, FOY = 700;
const fz = (x: number, y: number): [number, number] => [FOX + (x - FOX) * FZ, FOY + (y - FOY) * FZ];
/** Plate px: the table top + near skirt below a horizontal waist line yw (left edge (300,885)-(790,560), mirrored right). */
const tableBelow = (yw: number) => {
  const xl = 300 + (885 - yw) / 0.663, xr = 1920 - xl;
  return [[xl, yw], [xr, yw], [1620, 885], [1650, 1085], [270, 1085], [300, 885]].map(([x, y]) => fz(x, y).map((v) => v.toFixed(1)).join(",")).join(" ");
};
// diners in the room's own chairs (shared with the ending: WH4Parts.dinerRow), far to near
const DINERS = dinerRow([682, 716, 762]);
/** A dinner plate on the tablecloth (ink outline, inner ring), centre x,y, width w. */
const DinnerPlate: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <g>
    <ellipse cx={x + w * 0.02} cy={y + w * 0.05} rx={w / 2} ry={w * 0.15} fill="#000" opacity={0.12} />
    <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.15} fill="#f4ecdc" stroke={INK} strokeWidth={Math.max(3, w * 0.022)} />
    <ellipse cx={x} cy={y} rx={w * 0.33} ry={w * 0.095} fill="none" stroke="#cbbf9f" strokeWidth={Math.max(2, w * 0.016)} />
  </g>
);
const Feast: React.FC<{ grade: "warm" | "night"; chewFrom: number; toast: number; eaten: number; id: string }> = ({ grade, chewFrom, toast, eaten, id }) => {
  const pl = { n: "dining" as const, grade, zoom: FZ, ox: FOX, oy: FOY };
  return (
    <Svg bg={<Plate {...pl} />}>
      {[[0, 1], [2, 3], [4, 5]].map((pair) => (
        <React.Fragment key={pair[0]}>
          {/* each depth pair: the two diners, the table redrawn over their laps, then their own plates on the cloth */}
          {pair.map((i) => {
            const d = DINERS[i];
            const [X, Y] = fz(d.x, d.y);
            return (
              <React.Fragment key={i}>
                <Diner x={X} y={Y} h={d.h * FZ} flip={d.flip} chewFrom={chewFrom + i * 3} toast={i === 3 ? toast : i === 2 ? toast + R : 1e9} seed={d.seed} />
                <PlateFG {...pl} id={`${id}-${i}`} clip={tableBelow(d.y - 50 * d.h / 609)} />
              </React.Fragment>
            );
          })}
          {pair.map((i) => {
            const d = DINERS[i];
            const X = fz(d.x, d.y)[0], k = d.h * FZ / 609;
            return <DinnerPlate key={`p${i}`} x={X + (d.flip ? -35 : 35) * k} y={fz(0, d.y - 50 * d.h / 609)[1] + 10 * k} w={220 * k} />;
          })}
        </React.Fragment>
      ))}
      <Swap t={eaten} a={<P k="wh_props_1814" p={5} x={960} y={fz(960, 690)[1]} h={150} />} b={<P k="wh_props_1814" p={14} x={960} y={fz(960, 690)[1]} h={70} />} />
    </Svg>
  );
};

/** Feast close-up centres (shot px): the right-hand diners (far/mid/near faces ~1580-1800, y 550-620) and the left ones. */
const FEAST_R: [number, number] = [1680, 560], FEAST_L: [number, number] = [240, 560];

/** A packed 1829 crowd from behind (3 depth rows). */
const crowdRows = (y: number, s = 1) => [
  { y: y - 120 * s, h: 300 * s, xs: [80, 300, 520, 760, 980, 1200, 1430, 1660, 1880], ps: [0, 3, 1, 2, 8, 0, 11, 3, 1] },
  { y: y - 50 * s, h: 380 * s, xs: [-40, 230, 500, 790, 1080, 1360, 1640, 1940], ps: [2, 1, 0, 3, 1, 2, 0, 3], flip: true },
  { y, h: 460 * s, xs: [120, 450, 800, 1150, 1500, 1830], ps: [1, 3, 0, 2, 1, 0] },
];

/** Camera key shorthand (round 4): at frame `at` move to zoom z centred on shot px (x, y) over f frames. */
const K = (at: number, z: number, x = 960, y = 540, f = 8, ease?: "out" | "inOut"): CK => ({ at, z, x, y, f, ease });
/** sfx frame of word w (line i) inside the shot that starts at line `base` (default: the same line). */
const sx = (i: number, w: string, d = 0, base = i) => Math.round((wd(i, w) - ln(base)) * 30) + d;
const STORM: [string, number][] = [["storm", 0.2], ["wind", 0.14]];
const CROWD: [string, number][] = [["crowd", 0.1]];

export const SHOTS: Shot[] = [
  // 0-1 August 24th, 1814. / The President's table is set for forty guests.
  // camera: slow establishing push toward Washington's portrait -> cut close on one place setting -> reveal the long table on "forty"
  { a: ln(0), el: (t, dur) => {
    const tb = t(wd(1, "table")), ft = t(wd(1, "forty"));
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0), K(4, 1.16, 1150, 470, 60, "inOut")]}><Svg bg={<Plate n="dining" grade="warm" />}><WallPortrait /></Svg></CamK>],
        [tb, <CamK dur={dur} keys={[K(0, 1.8, 980, 720), K(ft, 1.15, 960, 640, 26, "inOut")]}><Svg bg={<Plate n="dining" grade="warm" />}><WallPortrait /></Svg></CamK>],
      ]} />
      <Cap text="August 24, 1814" until={t(ln(1))} />
      <Cap text="Table for 40" at={t(wd(1, "forty"))} />
    </>);
  }, sfx: [[sx(1, "table", 0, 0), "ding", 0.1]] },
  // 2 Hot food.
  { a: ln(2), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 700), K(t(wd(2, "food")), 1.35, 960, 680, 8)]}>
      <Svg bg={<Plate n="dining" grade="warm" zoom={2.4} ox={960} oy={980} />}>
        <P k="wh_props_1814" p={5} x={960} y={930} h={430} />
        <Steam x={960} y={560} s={1.3} />
      </Svg>
    </CamK>
  ), sfx: [[0, "sizzle", 0.1]] },
  // 3 Fine wine.
  { a: ln(3), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0, 960, 600), K(t(wd(3, "wine")), 1.45, 1000, 690, 8)]}>
      <Svg bg={<Plate n="dining" grade="warm" zoom={2.4} ox={1400} oy={900} />}>
        <P k="wh_props_1814" p={6} x={800} y={960} h={620} />
        <P k="wh_props_1814" p={7} x={1140} y={960} h={400} />
        <Sparkle x={1000} y={560} r={330} />
      </Svg>
    </CamK>
  ), sfx: [[sx(3, "wine"), "ding", 0.14]] },
  // 4 Then the guests arrive.
  { a: ln(4), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.2, 700, 640), K(t(wd(4, "arrive")), 1.45, 1060, 690, 14, "inOut")]}>
      <Svg bg={<Plate n="north" grade="dusk" />}>
        <Walker c="vp_wh_redcoat" pose={2} x={260} y={985} h={420} walk={1} walkFrom={-20} />
        <Walker c="vp_wh_redcoat" pose={2} x={600} y={1000} h={430} walk={1} walkFrom={-12} />
        <Walker c="vp_wh_redcoat" pose={2} x={940} y={1015} h={440} walk={1} walkFrom={-4} />
      </Svg>
    </CamK>
  ), sfx: [[0, "stampede", 0.1]] },
  // 5 They're British.
  { a: ln(5), el: (t, dur) => {
    const br = t(wd(5, "british"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(br, 1.45, 960, 600, 5)]}>
        <Svg bg={<Plate n="dining" grade="warm" zoom={1.5} ox={1300} oy={600} />}>
          <Act c={RC} x={540} y={1400} h={1000} e={[[0, 0], [br + R, 5]]} gesture={8} />
          <Act c={RC} x={1380} y={1400} h={1000} e={[[0, 0], [br + R + 3, 5]]} gesture={8} />
          <Act c={RC} x={960} y={1480} h={1120} e={[[0, 0], [br, 5]]} gesture={10} />
        </Svg>
      </CamK>
    );
  }, sfx: [[sx(5, "british"), "sub_thump", 0.25]] },
  // 6 They eat the dinner.
  // camera: wide -> close on the right-hand diners chewing on "eat" (the near-right one toasts on "dinner") -> whip to the left diners' toast
  { a: ln(6), el: (t, dur) => {
    const ea = t(wd(6, "eat")), dn = t(wd(6, "dinner"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(ea, 1.7, FEAST_R[0], FEAST_R[1], 6), K(dn + R, 1.7, FEAST_L[0], FEAST_L[1], 4)]}>
        <Feast grade="warm" id="l6" chewFrom={ea} toast={dn} eaten={dn + 8} />
      </CamK>
    );
  }, amb: [["crowd", 0.1]], sfx: [[sx(6, "dinner"), "ding", 0.16], [sx(6, "dinner", R), "ding", 0.1]] },
  // 7 And then they set the house on fire.
  { a: ln(7), el: (t, dur) => {
    const set = t(wd(7, "set")), fi = t(wd(7, "fire"));
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.3, 800, 660), K(4, 1.45, 880, 650, 14, "inOut")]}><Svg bg={<Plate n="north" grade="night" />}>
          <Walker c="vp_wh_redcoat" pose={7} x={760} y={1010} h={450} walk={1} walkFrom={-16} />
        </Svg></CamK>],
        [set, <CamK dur={dur} keys={[K(0, 1.0, 960, 480), K(fi, 1.45, 1000, 400, 4), K(fi + 14, 1.15, 960, 480, 14, "inOut")]} shake={[[fi, 10, 10]]}><Svg bg={<Plate n="burning" />}>
          <Flames x={620} y={415} s={0.9} at={set} seed={1} />
          <Flames x={1000} y={405} s={1.1} at={set + 3} seed={3} />
          <Flames x={1380} y={415} s={0.85} at={set + 6} seed={5} />
          <Smoke x={1000} y={330} s={1.2} at={set} />
          <Walker c="vp_wh_redcoat" pose={7} x={240} y={1050} h={450} walk={1} walkFrom={set - 6} />
        </Svg></CamK>],
      ]} />
    );
  }, amb: [["fire", 0.12]], sfx: [[sx(7, "set"), "whoosh", 0.2], [sx(7, "fire"), "boom", 0.4]] },
  // 8 Hi, I'm Quill.
  { a: ln(8), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(8, "quill")), 1.4, 760, 640, 6)]}>
      <Svg bg={<Plate n="studio" />}>
        <Quill pose="speaking_facing_right" x={760} y={1010} h={470} talk />
      </Svg>
    </CamK>
  ) },
  // 9 This is the White House.
  { a: ln(9), el: (_t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.1, 980, 580, 32, "inOut")]}>
      <Svg bg={<Plate n="north" />}>
        <Quill pose="speaking_facing_right" x={330} y={1040} h={360} />
      </Svg>
    </CamK>
  ) },
  // 10 Over two centuries, it has been burned, mobbed, cheesed, goated, set on fire again, nearly collapsed, and landed on.
  // camera: each montage card punches in on its subject on its word
  { a: ln(10), el: (t, dur) => {
    const T = (k: keyof typeof L10) => t(L10[k]);
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0), K(8, 1.12, 960, 470, 30, "inOut")]}><Svg bg={<Plate n="north" />} /></CamK>],
        [T("burned"), <CamK dur={dur} keys={[K(0, 1.15, 960, 430), K(T("burned") + 2, 1.38, 960, 390, 5)]} shake={[[T("burned") + 2, 8, 8]]}><Svg bg={<Plate n="burning" />}>
          <Flames x={700} y={410} s={1.0} seed={2} /><Flames x={1250} y={410} s={0.95} seed={4} />
        </Svg></CamK>],
        [T("mobbed"), <CamK dur={dur} keys={[K(0, 1.0, 960, 700), K(T("mobbed") + 2, 1.25, 960, 760, 6)]}><Svg bg={<Plate n="eastRoom" />}>
          <Mob rows={crowdRows(1120)} jostle={14} />
        </Svg></CamK>],
        [T("cheesed"), <CamK dur={dur} keys={[K(0, 1.0, 960, 700), K(T("cheesed") + 1, 1.45, 960, 790, 5)]} shake={[[T("cheesed") + 1, 8, 10]]}><Svg bg={<Plate n="north" zoom={1.6} ox={960} oy={800} />}>
          <P k="wh_props_1814" p={11} x={960} y={1050} h={560} />
          <Stink x={960} y={560} s={1.4} />
        </Svg></CamK>],
        [T("goated"), <CamK dur={dur} keys={[K(0, 1.0, 960, 700), K(T("goated") + 2, 1.4, 1000, 760, 6)]}><Svg bg={<Plate n="southLawn" />}>
          <V c="wh_nanny" p={14} x={700} y={1020} h={470} />
          <V c="wh_nanko" p={10} x={1300} y={1030} h={470} flip />
        </Svg></CamK>],
        [T("set"), <CamK dur={dur} keys={[K(0, 1.0, 1200, 540), K(T("set") + 2, 1.4, 1500, 460, 6)]}><Svg bg={<Plate n="westWingFire" />}>
          <Flames x={1400} y={470} s={1.1} seed={1} /><Flames x={1600} y={480} s={0.9} seed={4} />
        </Svg></CamK>],
        [T("nearly"), <CamK dur={dur} keys={[K(0, 1.0, 1300, 540), K(T("nearly") + 2, 1.5, 1440, 400, 5)]} shake={[[T("nearly") + 2, 10, 8]]}><Shake at={T("nearly")} amp={7}><Svg bg={<Plate n="pianoCutaway" />} /></Shake></CamK>],
        [T("landed"), <CamK dur={dur} keys={[K(0, 1.0), K(T("landed") + 8, 1.2, 1200, 420, 10)]}><Svg bg={<Plate n="southLawnNight" />}>
          <BigQ x={1450} y={300} at={T("landed") + 8} size={260} />
        </Svg></CamK>],
      ]} />
      <Cap text="Since 1800" pos="top" until={T("burned")} />
      <Cap text="Burned" pos="top" at={T("burned")} until={T("mobbed")} />
      <Cap text="Mobbed" pos="top" at={T("mobbed")} until={T("cheesed")} />
      <Cap text="Cheesed" pos="top" at={T("cheesed")} until={T("goated")} />
      <Cap text="Goated" pos="top" at={T("goated")} until={T("set")} />
      <Cap text="On fire again" pos="top" at={T("set")} until={T("nearly")} />
      <Cap text="Nearly collapsed" pos="top" at={T("nearly")} until={T("landed")} />
      <Cap text="Landed on" pos="top" at={T("landed")} />
    </>);
  }, sfx: [
    [Math.round((L10.burned - ln(10)) * 30) + 2, "boom", 0.3], [Math.round((L10.mobbed - ln(10)) * 30) + 2, "stampede", 0.22],
    [Math.round((L10.cheesed - ln(10)) * 30) + 1, "thud", 0.3], [Math.round((L10.goated - ln(10)) * 30) + 2, "goats", 0.25], [Math.round((L10.set - ln(10)) * 30) + 2, "whoosh", 0.2],
    [Math.round((L10.nearly - ln(10)) * 30) + 2, "wood_crack", 0.3], [Math.round((L10.nearly - ln(10)) * 30) + 4, "piano_crash", 0.22],
  ] },
  // 11 By a helicopter.
  { a: ln(11), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(11, "helicopter")), 1.25, 960, 640, 12, "inOut")]}>
      <Svg bg={<Plate n="southLawnNight" />}>
        <Fly at={0} frames={dur} dx={0} dy={330} cx={960} cy={500} ease="out">
          <Shake at={0} amp={3}><PCut k="wh_props_1974" p={0} x={960} y={560} h={300} W={2691} H={966} cut={[2495, 735, 2691, 966]} /></Shake>
        </Fly>
      </Svg>
    </CamK>
    <Cap text="1974" pos="top" at={t(wd(11, "helicopter"))} />
  </>), amb: [["night", 0.07]], sfx: [[0, "heli", 0.35]] },
  // 12 And then, by a plane.
  { a: ln(12), el: (t, dur) => {
    const pl = t(wd(12, "plane"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0), K(pl, 1.35, 800, 820, 8)]} shake={[[pl + 10, 12, 12]]}>
        <Svg bg={<Plate n="nightRadar" />}>
          <Fly at={0} frames={pl + 10} dx={640} dy={500} rot={22} cx={120} cy={300} ease="in">
            <PCut k="wh_props_1974" p={7} x={120} y={360} h={190} W={1510} H={612} cut={[1424, 478, 1510, 530]} flip />
          </Fly>
          <Speed x={640} y={720} at={pl} frames={6} dir={1} />
        </Svg>
      </CamK>
      <Cap text="1994" pos="top" at={pl} />
    </>);
  }, amb: [["night", 0.07]], sfx: [[0, "plane", 0.3], [sx(12, "plane", 10), "crash", 0.45]] },
  // 13 Today, every disaster, in order.
  { a: ln(13), el: (t, dur) => {
    const ev = t(wd(13, "every"));
    const pins: [Parameters<typeof Thumb>[0]["n"], number, number][] = [["burning", 1390, 220], ["eastRoom", 1580, 225], ["westWingFire", 1765, 215], ["pianoCutaway", 1390, 405], ["southLawnNight", 1580, 410], ["eastWingDemolition", 1765, 400]];
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(ev, 1.6, 1580, 320, 10), K(t(wd(13, "in")), 1.35, 660, 650, 8)]}>
        <Svg bg={<Plate n="studio" />}>
          {pins.map(([n, x, y], i) => <Thumb key={n} n={n} x={x} y={y} w={160} at={ev + i * 5} rot={(i % 3 - 1) * 4} />)}
          <Quill pose="speaking_facing_right" x={640} y={1010} h={470} talk />
        </Svg>
      </CamK>
    );
  }, sfx: [0, 1, 2, 3, 4, 5].map((i) => [sx(13, "every", i * 5), "pop", 0.08] as [number, string, number]) },
  // 14 I'll be keeping score on the White House Damage Meter.
  { a: ln(14), el: (t, dur) => {
    const dm = t(wd(14, "damage"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(14, "score")), 1.3, 560, 640, 10), K(dm, 1.4, 1330, 630, 8)]}>
        <Svg bg={<Plate n="studio" />}>
          <PopG at={dm} x={1330} y={760}><Meter x={1330} y={790} w={780} score={0} at={dm} tile={false} /></PopG>
          <Quill pose="speaking_facing_right" x={470} y={1010} h={480} talk />
        </Svg>
      </CamK>
    );
  }, sfx: [[sx(14, "damage"), "pop", 0.14]] },
  // 15 Zero is "minor scuff".
  { a: ln(15), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(15, "minor")), 1.3, 540, 640, 8)]}>
      <Svg bg={<Plate n="studio" zoom={1.25} ox={1300} oy={800} />}>
        <Meter x={1180} y={860} w={1000} score={0} at={-30} tile={false} />
        <Tag2 x={720} y={540} text="MINOR SCUFF" at={t(wd(15, "minor"))} size={62} rot={-8} />
        <Quill pose="speaking_facing_right" x={250} y={1040} h={520} talk />
      </Svg>
    </CamK>
  ), sfx: [[sx(15, "minor"), "pop", 0.12]] },
  // 16 Ten is "please send a new house".
  // camera: needle slams to ten -> push on the label -> cut to Quill's nervous face just after "new"
  { a: ln(16), el: (t, dur) => {
    const nw = t(wd(16, "new"));
    return (
      <CamK dur={dur} keys={[K(0, 1.04, 1100, 600), K(t(wd(16, "please")), 1.4, 1350, 560, 8), K(nw + 10, 1.8, 240, 700, 5)]}>
        <Svg bg={<Plate n="studio" zoom={1.25} ox={1300} oy={800} />}>
          <Meter x={1180} y={860} w={1000} score={10} at={0} tile={false} />
          <Tag2 x={1440} y={440} text="PLEASE SEND" at={t(wd(16, "please"))} size={58} rot={7} />
          <Tag2 x={1460} y={510} text="A NEW HOUSE" at={nw} size={58} rot={7} />
          <Swap t={nw} a={<Quill pose="speaking_facing_right" x={250} y={1040} h={520} talk />} b={<Quill pose="nervous_side_glance" x={250} y={1040} h={520} talk />} />
        </Svg>
      </CamK>
    );
  }, sfx: [[14, "clang", 0.22], [sx(16, "please"), "pop", 0.1]] },
  // 17 Disaster number 1: The Barbecue
  { a: ln(17), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.12, 960, 420, 50, "inOut")]}>
      <Svg bg={<Plate n="burning" />}>
        <Flames x={700} y={410} s={1.0} seed={2} /><Flames x={1250} y={410} s={0.95} seed={5} />
        <Smoke x={720} y={320} s={1.1} /><Smoke x={1260} y={330} s={0.9} color="#4a4440" />
      </Svg>
    </CamK>
    <DisasterCard n={1} title="The Barbecue" />
  </>), amb: [["fire", 0.14]], sfx: [[0, "boom", 0.3]] },
  // 18 The War of 1812 is going badly.
  // camera: close on the east coast, drift onto the Washington pin, pull back to let the arrow crash down on "badly"
  { a: ln(18), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.45, 1144, 525), K(2, 1.65, 1420, 500, 40, "inOut"), K(t(wd(18, "badly")), 1.25, 1000, 480, 10)]}>
      <Svg bg={<USMap pins={[{ lon: -77.03, lat: 38.9, at: 0, name: "WASHINGTON", dy: 50 }]} />}>
        <DownArrow at={t(wd(18, "badly"))} x={640} y={330} w={500} h={260} />
      </Svg>
    </CamK>
    <Cap text="The War of 1812" pos="top" />
  </>), sfx: [[sx(18, "badly"), "whoosh", 0.15], [sx(18, "badly", 6), "rumble", 0.25]] },
  // 19 British troops march on Washington.
  { a: ln(19), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.3, 1300, 640, 44, "inOut")]}>
      <Svg bg={<Plate n="capitol1829" grade="dusk" />}>
        {[1100, 1340, 1580, 1820].map((x, i) => <Walker key={`b${i}`} c="vp_wh_redcoat" pose={2} x={x} y={900} h={280} flip walk={-1} walkFrom={-i * 5} />)}
        {[980, 1260, 1540, 1820].map((x, i) => <Walker key={`f${i}`} c="vp_wh_redcoat" pose={2} x={x} y={1050} h={420} flip walk={-1} walkFrom={-8 - i * 5} />)}
      </Svg>
    </CamK>
    <Cap text="Washington, August 1814" at={t(wd(19, "washington"))} />
  </>), sfx: [[0, "stampede", 0.15]] },
  // 20 Dolley Madison is told to leave.
  // camera: slow push to Dolley -> back to the wide as the shout pops on "told" -> close-up on her reaction after "leave"
  { a: ln(20), el: (t, dur) => {
    const told = t(wd(20, "told")), lv = t(wd(20, "leave"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.25, 1500, 600, 24, "inOut"), K(told, 1.0, 960, 540, 5), K(lv + R - 2, 1.8, 1690, 600, 5)]}>
        <Svg bg={<Plate {...WIDE} />}>
          <WallPortraitWide />
          <Act c={DOL} x={1690} y={1060} h={680} e={[[0, 0], [told + R, 3], [lv + R, 2]]} />
          <Bubble x={420} y={560} w={520} text="LEAVE NOW!" at={told} tail={[-80, 760]} shout size={64} />
        </Svg>
      </CamK>
      <Card text="Dolley Madison" sub="First Lady" until={told} />
    </>);
  }, sfx: [[6, "boom", 0.1], [sx(20, "told"), "pop", 0.12]] },
  // 21 She refuses to go without one thing: Gilbert Stuart's full-length portrait of George Washington.
  // camera: close-up on her refusal -> two-shot Dolley pointing + the portrait -> insert starts on Washington's face,
  // pulls back to the full length, pushes in again on "George"
  { a: ln(21), el: (t, dur) => {
    const rf = t(wd(21, "refuses")), th = t(wd(21, "thing")), gs = t(wd(21, "gilbert"));
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0, 1300, 560), K(rf, 1.75, 1620, 640, 6)]}><Svg bg={<Plate {...WIDE} />}>
          <WallPortraitWide />
          <Swap t={rf} a={<Act c={DOL} x={1690} y={1060} h={680} e={2} />} b={<V c={DOL} p={5} x={1690} y={1060} h={620} />} />
        </Svg></CamK>],
        [th, <CamK dur={dur} keys={[K(0, 1.0, 1300, 500), K(th + 4, 1.3, 1250, 440, 14, "inOut")]}><Svg bg={<Plate {...WIDE} />}>
          <WallPortraitWide />
          <DolPoint />
        </Svg></CamK>],
        [gs, <CamK dur={dur} keys={[K(0, 1.9, 960, 420), K(t(wd(21, "full")), 1.0, 960, 540, 24, "inOut"), K(t(wd(21, "george")), 1.4, 960, 460, 10)]}><Svg bg={<Plate {...INSERT} grade="warm" />}>
          <Portrait x={960} y={1010} h={900} />
        </Svg></CamK>],
      ]} />
      <Cap text="Gilbert Stuart" at={gs} until={t(wd(21, "george"))} />
      <Cap text="George Washington" at={t(wd(21, "george"))} />
    </>);
  }, sfx: [[sx(21, "gilbert"), "ding", 0.12]] },
  // 22 It's attached to the wall.
  { a: ln(22), el: (t, dur) => {
    const at = t(wd(22, "attached")), wl = t(wd(22, "wall"));
    const h = 900, W = 1146 * h / 1550, L = 960 - W / 2, T = 1010 - h;
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.08, 960, 528), K(at, 1.5, 960, 320, 8)]}><Svg bg={<Plate {...INSERT} grade="warm" />}>
          <Portrait x={960} y={1010} h={h} />
          <Screws at={at} pts={[[L + 40, T + 40], [L + W - 40, T + 40], [L + 40, 1010 - 40], [L + W - 40, 1010 - 40]]} />
        </Svg></CamK>],
        [wl, <CamK dur={dur} keys={[K(0, 1.0, 1300, 560), K(wl + R - 2, 1.8, 1430, 620, 5)]}><Svg bg={<Plate {...TIGHT} />}>
          <Shake at={wl} amp={4}><V c={DOL} p={10} x={1580} y={1080} h={760} /></Shake>
          <Sweat x={1310} y={560} at={wl + R} s={1.3} />
        </Svg></CamK>],
      ]} />
    );
  }, sfx: [[sx(22, "attached"), "clang", 0.14], [sx(22, "attached", 6), "clang", 0.1], [sx(22, "wall"), "rattle", 0.2]] },
  // 23 There's no time.
  { a: ln(23), el: (t, dur) => {
    const tm = t(wd(23, "time")) + R;
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(23, "no")), 1.45, 560, 450, 6), K(tm, 1.8, 1440, 620, 4)]}>
        <Svg bg={<Plate {...WIDE} />}>
          <WallPortraitWide />
          <Swap t={tm} a={<Act c={DOL} x={1450} y={1060} h={680} e={3} />} b={<V c={DOL} p={9} x={1450} y={1060} h={640} />} />
          <Clock x={420} y={420} r={170} at={t(wd(23, "no"))} />
        </Svg>
      </CamK>
    );
  }, sfx: [[sx(23, "no"), "type_tick", 0.18]] },
  // 24 So she orders the frame broken and the canvas cut out.
  { a: ln(24), el: (t, dur) => {
    const fr = t(wd(24, "frame")), bk = t(wd(24, "broken")), ct = t(wd(24, "cut"));
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.08, 988, 536), K(t(wd(24, "orders")), 1.75, 1640, 690, 6)]}><Svg bg={<Plate {...WIDE} />}>
          <WallPortraitWide />
          <DolPoint />
        </Svg></CamK>],
        [fr, <CamK dur={dur} keys={[K(0, 1.0), K(bk, 1.35, 960, 560, 4), K(bk + 14, 1.1, 960, 540, 14, "inOut")]} shake={[[bk, 10, 12]]}><Svg bg={<Plate {...INSERT} grade="warm" />}>
          <Portrait x={960} y={1010} h={900} breakAt={bk} />
        </Svg></CamK>],
        [ct, <CamK dur={dur} keys={[K(0, 1.04, 960, 560), K(ct + 2, 1.5, 960, 560, 6)]}><Svg bg={<Plate {...INSERT} grade="warm" />}>
          <Portrait x={960} y={1010} h={900} breakAt={-30} />
        </Svg></CamK>],
      ]} />
    );
  }, sfx: [[sx(24, "broken"), "thud", 0.12], [sx(24, "broken"), "wood_crack", 0.35], [sx(24, "cut", 2), "paper", 0.25]] },
  // 25 Paul Jennings, a fifteen-year-old enslaved servant, is told to help. (dignity: no gag)
  { a: ln(25), el: (t, dur) => {
    const hp = t(wd(25, "help"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 1100, 540), K(4, 1.45, 1400, 600, 40, "inOut"), K(hp, 1.35, 1280, 600, 8)]}>
        <Svg bg={<Plate {...WIDE} />}>
          <Win to={hp}><WallPortraitWide /></Win>
          <Swap t={hp} a={<V c="wh_paul_jennings" p={0} x={1450} y={1060} h={640} />} b={<V c="wh_paul_jennings" p={5} x={1250} y={1060} h={620} stress />} />
        </Svg>
      </CamK>
      <Cap text="Paul Jennings, age 15" />
    </>);
  } },
  // 26 Two family friends carry it to a farmhouse for safekeeping.
  { a: ln(26), el: (t, dur) => {
    const fh = t(wd(26, "farmhouse"));
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.06), K(2, 1.3, 760, 700, 40, "inOut")]}><Svg bg={<Plate n="capitol1829" grade="dusk" zoom={3.9} ox={0} oy={780} />}>
          <Walker c="vp_wh_sil_period" pose={4} x={560} y={1030} h={420} walk={1} walkFrom={-12} armSwing={0} />
        </Svg></CamK>],
        [fh, <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(26, "safekeeping")), 1.4, 1200, 680, 14, "inOut")]}><Svg bg={<Plate n="capitol1829" grade="dusk" zoom={3.9} ox={0} oy={780} />}>
          <Farmhouse x={1380} y={760} s={0.8} />
          <Walker c="vp_wh_sil_period" pose={4} x={760} y={920} h={300} walk={1} walkFrom={fh - 20} armSwing={0} />
        </Svg></CamK>],
      ]} />
    );
  } },
  // 27 That night, British soldiers walk in, eat the dinner meant for forty officials, and burn the building.
  // camera: push onto the marching soldiers -> at the table: close on the right diners chewing, whip to the left
  // diners' toast, punch on the roast picked to the bone -> fire punch on "burn"
  { a: ln(27), el: (t, dur) => {
    const eat = t(wd(27, "eat")), burn = t(wd(27, "burn")), ft = t(wd(27, "forty")), of = t(wd(27, "officials"));
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.15, 620, 620), K(t(wd(27, "british")), 1.4, 900, 680, 14, "inOut")]}><Svg bg={<Plate n="north" grade="night" />}>
          <Walker c="vp_wh_redcoat" pose={2} x={300} y={990} h={420} walk={1} walkFrom={-30} />
          <Walker c="vp_wh_redcoat" pose={2} x={620} y={1005} h={430} walk={1} walkFrom={-24} />
          <Walker c="vp_wh_redcoat" pose={7} x={930} y={1020} h={440} walk={1} walkFrom={-18} />
        </Svg></CamK>],
        [eat, <CamK dur={dur} keys={[K(0, 1.0, 960, 560), K(t(wd(27, "dinner")), 1.7, FEAST_R[0], FEAST_R[1], 6), K(ft + R, 1.7, FEAST_L[0], FEAST_L[1], 4), K(of, 1.6, 960, 640, 6)]}>
          <Feast grade="night" id="l27" chewFrom={eat} toast={ft} eaten={of} />
        </CamK>],
        [burn, <CamK dur={dur} keys={[K(0, 1.0, 960, 480), K(burn + 2, 1.4, 1000, 420, 5)]} shake={[[burn + 2, 10, 10]]}><Svg bg={<Plate n="burning" />}>
          <Flames x={620} y={415} s={0.9} at={burn} seed={1} />
          <Flames x={1000} y={405} s={1.1} at={burn + 3} seed={3} />
          <Flames x={1380} y={415} s={0.85} at={burn + 6} seed={5} />
          <Smoke x={1000} y={330} s={1.2} at={burn} />
          <Walker c="vp_wh_redcoat" pose={7} x={1700} y={1050} h={450} flip walk={-1} walkFrom={burn - 10} />
        </Svg></CamK>],
      ]} />
      <Cap text="Dinner for 40" at={t(wd(27, "forty"))} until={burn} />
    </>);
  }, amb: [["night", 0.07]], sfx: [[sx(27, "forty"), "ding", 0.14], [sx(27, "forty", R), "ding", 0.1], [sx(27, "burn"), "whoosh", 0.2], [sx(27, "burn", 2), "boom", 0.4]] },
  // 28 The next day, a storm hits.
  { a: ln(28), el: (t, dur) => {
    const st = t(wd(28, "storm"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0), K(st, 1.3, 960, 400, 5), K(t(wd(28, "hits")), 1.45, 960, 460, 4)]} shake={[[st, 10, 10], [t(wd(28, "hits")), 10, 12]]}>
        <Svg bg={<Plate n="storm" />}><Storm at={st} groundY={840} /></Svg>
      </CamK>
      <Cap text="August 25, 1814" until={st + 30} />
    </>);
  }, amb: STORM, sfx: [[sx(28, "storm"), "thunder", 0.55], [sx(28, "hits"), "gust", 0.3]] },
  // 29 Possibly a tornado.
  { a: ln(29), el: (t, dur) => {
    const tn = t(wd(29, "tornado")) - 4;
    return (
      <CamK dur={dur} keys={[K(0, 1.06, 960, 600), K(tn, 1.45, 990, 540, 8)]} shake={[[tn, 24, 8]]}>
        <Svg bg={<Plate n="storm" />}>
          <Tornado x={1000} y={860} h={620} at={tn} />
          <Storm groundY={840} />
          <BigQ x={1450} y={330} at={2} size={240} />
        </Svg>
      </CamK>
    );
  }, amb: STORM, sfx: [[sx(29, "tornado", -4), "tornado", 0.55], [sx(29, "tornado", -4), "rumble", 0.3]] },
  // 30 It rips the roofs off government buildings and puts out the fires.
  // camera: punch on the left roof ripping, whip to the right roof, pull back; then the fires going out
  { a: ln(30), el: (t, dur) => {
    const pu = t(wd(30, "puts")), out = t(wd(30, "out")), rp = t(wd(30, "rips")), rf = t(wd(30, "roofs"));
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0), K(rp, 1.5, 440, 360, 5), K(rf, 1.5, 1540, 400, 4), K(t(wd(30, "government")), 1.0, 960, 500, 16, "inOut")]}
          shake={[[rp, 8, 10], [rf, 8, 10]]}><Svg bg={<Plate n="storm" />}>
          <Planks x={330} y={300} at={rp} n={5} dir={1} />
          <Planks x={1620} y={380} at={rf} n={5} dir={-1} />
          <Storm groundY={840} />
        </Svg></CamK>],
        [pu, <CamK dur={dur} keys={[K(0, 1.0, 960, 480), K(out, 1.45, 980, 430, 8)]}><Svg bg={<Plate n="ruins" grade="night" />}>
          <Swap t={out + 6} a={<><Flames x={700} y={410} s={1.0} seed={2} /><Flames x={1250} y={410} s={0.95} seed={5} /></>}
            b={<><Smoke x={760} y={500} s={1.0} color="#9aa0a8" /><Smoke x={1250} y={500} s={1.0} color="#9aa0a8" /></>} />
          <Storm groundY={790} />
        </Svg></CamK>],
      ]} />
    );
  }, amb: STORM, sfx: [[sx(30, "rips"), "wood_crack", 0.4], [sx(30, "roofs"), "wood_crack", 0.35], [sx(30, "roofs", 3), "debris", 0.3],
    [sx(30, "puts"), "thunder", 0.3], [sx(30, "out", 6), "sizzle", 0.45]] },
  // 31 One British officer says it lifted two cannons and knocked him off his horse.
  { a: ln(31), el: (t, dur) => {
    const lf = t(wd(31, "lifted")), kn = t(wd(31, "knocked"));
    // camera: wide on the cannons lifting -> push onto the officer's scared face + horse -> slam close-up on the fall
    return (
      <CamK dur={dur} keys={[{ at: 0, z: 1.0 }, { at: t(wd(31, "officer")), z: 1.55, x: 1390, y: 740, f: 10 }, { at: lf, z: 1.2, x: 700, y: 640, f: 10 }, { at: kn - 10, z: 1.75, x: 1390, y: 760, f: 8 },
        { at: kn, z: 2.05, x: 1430, y: 880, f: 4 }, { at: kn + 26, z: 1.6, x: 1400, y: 820, f: 16, ease: "inOut" }]} shake={[[kn, 12, 16]]}>
        <Svg bg={<Plate n="storm" zoom={1.3} ox={960} oy={1000} />}>
          <Fly at={lf} frames={30} dx={160} dy={-520} rot={-50} cx={420} cy={900} ease="in"><V c="wh_gleig" p={5} x={420} y={980} h={170} /></Fly>
          <Fly at={lf + 8} frames={30} dx={220} dy={-480} rot={40} cx={720} cy={940} ease="in"><V c="wh_gleig" p={5} x={720} y={1010} h={150} /></Fly>
          <Swap t={kn} a={<V c="wh_gleig" p={8} x={1380} y={1040} h={480} />}
            b={<><Fly at={kn + 3} frames={20} dx={760} dy={-20} rot={0} cx={1380} cy={900} ease="in"><V c="wh_gleig" p="horse" x={1380} y={1040} h={292} /></Fly>
              <V c="wh_gleig" p={9} x={1440} y={1060} h={330} /><Puff x={1440} y={1060} at={kn + 1} /></>} />
          <Speed x={1300} y={760} at={kn} frames={4} dir={-1} />
          <Storm groundY={880} />
        </Svg>
      </CamK>
    );
  }, amb: STORM, sfx: [[sx(31, "officer"), "gallop", 0.22], [sx(31, "lifted"), "gust", 0.3], [sx(31, "lifted", 2), "rumble", 0.3], [sx(31, "lifted", 10), "clang", 0.2],
    [sx(31, "knocked"), "debris", 0.5], [sx(31, "knocked", 2), "thud", 0.4], [sx(31, "knocked", 2), "neigh", 0.35], [sx(31, "knocked", 4), "gallop", 0.35]] },
  // 32 The National Weather Service says the debris killed more British soldiers than American guns did.
  // camera: push onto the two scared soldiers -> slam close-up as the debris hits the first -> back to the pair ->
  // pull back for the score stamp -> punch on the second one flung off on "guns"
  { a: ln(32), el: (t, dur) => {
    const db = t(wd(32, "debris")), gn = t(wd(32, "guns"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0, 1100, 560), K(t(wd(32, "weather")), 1.5, 1500, 640, 20, "inOut"), K(db + R - 2, 1.8, 1370, 690, 4), K(t(wd(32, "more")), 1.5, 1500, 660, 10),
        K(t(wd(32, "american")), 1.15, 1150, 560, 10, "inOut"), K(gn, 1.5, 1600, 660, 4)]} shake={[[db + R - 2, 12, 14], [gn, 10, 12]]}>
        <Svg bg={<Plate n="storm" />}>
          <Planks x={900} y={500} at={db} n={6} dir={1} s={1.1} />
          <Swap t={db + R} a={<Act c={RC} x={1350} y={1020} h={420} e={3} />} b={<Shake at={0} amp={5}><V c={RC} p={8} x={1350} y={1000} h={420} /></Shake>} />
          <Swap t={db + R + 3} a={<Act c={RC} x={1680} y={980} h={360} e={3} />} b={<Fling at={gn} dx={900}><V c={RC} p={8} x={1680} y={960} h={360} /></Fling>} />
          <Storm groundY={840} />
        </Svg>
      </CamK>
      <Cap text="National Weather Service" pos="top" until={db} />
      <Stamp lines={["WEATHER 1", "BRITISH 0"]} at={t(wd(32, "american"))} x={520} y={330} rot={-8} variant="dark" />
    </>);
  }, amb: STORM, sfx: [[sx(32, "debris"), "crash", 0.5], [sx(32, "debris", R), "debris", 0.35], [sx(32, "guns"), "whoosh", 0.25], [sx(32, "guns", 4), "thud", 0.3]] },
  // 33 The British leave that night.
  { a: ln(33), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.35, 1150, 700), K(2, 1.3, 900, 700, 20, "inOut"), K(t(wd(33, "night")), 1.0, 960, 540, 14, "inOut")]}>
      <Svg bg={<Plate n="ruins" grade="night" />}>
        <Smoke x={800} y={430} s={0.8} color="#6a6560" />
        <Walker c="vp_wh_redcoat" pose={2} x={760} y={1040} h={430} flip walk={-1} walkFrom={-6} />
        <Walker c="vp_wh_redcoat" pose={2} x={1080} y={1050} h={440} flip walk={-1} walkFrom={-14} />
        <Walker c="vp_wh_redcoat" pose={7} x={1400} y={1060} h={450} flip walk={-1} walkFrom={-22} />
      </Svg>
    </CamK>
  ), amb: STORM, sfx: [[0, "stampede", 0.12]] },
  // 34 The house is rebuilt.
  { a: ln(34), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.3, 960, 500), K(t(wd(34, "rebuilt")), 1.0, 960, 540, 20, "inOut")]}><Svg bg={<Plate n="rebuild" />} /></CamK>
    <Cap text="1815 - 1817" at={t(wd(34, "rebuilt"))} />
  </>), sfx: [[sx(34, "rebuilt"), "thud", 0.15], [sx(34, "rebuilt", 8), "thud", 0.12], [sx(34, "rebuilt", 16), "thud", 0.12]] },
  // 35 James Monroe moves in in 1817.
  { a: ln(35), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(35, "moves")), 1.5, 660, 680, 14, "inOut")]}>
      <Svg bg={<Plate n="north" />}>
        <Walker c="vp_wh_sil_period" pose={9} x={700} y={830} h={240} walk={1} walkFrom={-4} />
        <Walker c="vp_wh_sil_period" pose={10} x={500} y={845} h={250} flip walk={1} walkFrom={-12} />
      </Svg>
    </CamK>
    <Cap text="James Monroe" until={t(wd(35, "1817"))} />
    <Cap text="1817" at={t(wd(35, "1817"))} />
  </>), sfx: [[sx(35, "1817"), "applause", 0.12]] },
  // 36 Damage Meter: ten.
  { a: ln(36), el: (t, dur) => {
    const tn = t(wd(36, "ten")) - 10;
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(tn, 1.35, 800, 620, 8), K(tn + 21, 1.5, 1520, 650, 3)]}>
        <Svg bg={<Plate n="studio" />}>
          <Meter x={760} y={820} w={920} score={10} at={tn} />
          <Quill pose="speaking_facing_right" x={1560} y={1010} h={480} flip talk />
        </Svg>
      </CamK>
    );
  }, sfx: [[sx(36, "ten", 4), "clang", 0.25], [sx(36, "ten", 10), "ding", 0.15]] },
  // 37 We have to start somewhere.
  { a: ln(37), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(37, "somewhere")), 1.4, 1260, 640, 5)]}>
      <Svg bg={<Plate n="studio" zoom={1.4} ox={1500} oy={700} />}>
        <Meter x={330} y={900} w={1000} score={10} at={-40} />
        <Quill pose="deadpan_wings_folded" x={1260} y={1120} h={680} talk />
      </Svg>
    </CamK>
  ) },
  // 38 Disaster number 2: The Open House
  { a: ln(38), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.12, 960, 600, 50, "inOut")]}><Svg bg={<Plate n="eastRoom" />}><Mob rows={crowdRows(1180)} jostle={12} /></Svg></CamK>
    <DisasterCard n={2} title="The Open House" />
  </>), amb: CROWD },
  // 39 March 4th, 1829.
  { a: ln(39), el: (_t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.2, 960, 440), K(2, 1.0, 960, 540, 40, "inOut")]}>
      <Svg bg={<Plate n="capitol1829" />}>
        <Mob rows={crowdRows(1180, 0.8)} jostle={6} />
      </Svg>
    </CamK>
    <Cap text="March 4, 1829" />
  </>), amb: CROWD, sfx: [[sx(39, "1829"), "cheer", 0.2]] },
  // 40 Andrew Jackson is inaugurated, and the public is invited to the White House.
  { a: ln(40), el: (t, dur) => {
    const pb = t(wd(40, "public")), ia = t(wd(40, "inaugurated"));
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(40, "jackson")), 1.5, 1205, 480, 10), K(ia, 2.05, 1215, 440, 5)]}><Svg bg={<Plate n="capitol1829" zoom={4.2} ox={1205} oy={660} />}>
          {/* on the portico landing (top step tread, plate y 640) at the depth scale of the steps */}
          <Swap t={ia} a={<Act c={AJ} x={1205} y={576} h={220} e={5} gesture={10} />} b={<V c={AJ} p={5} x={1232} y={576} h={214} stress />} />
          <Mob rows={[
            { y: 1090, h: 500, xs: [80, 330, 600, 1500, 1760], ps: [0, 3, 1, 2, 0] },
            { y: 1230, h: 640, xs: [-60, 250, 1560, 1900], ps: [2, 1, 3, 0], flip: true },
          ]} jostle={10} />
        </Svg></CamK>],
        [pb, <CamK dur={dur} keys={[K(0, 1.0), K(pb + 2, 1.4, 1400, 560, 8)]}><Svg bg={<Plate n="north" />}>
          <Sign x={1500} y={640} w={440} lines={["OPEN HOUSE", "ALL WELCOME"]} at={pb + 2} post={230} size={52} />
        </Svg></CamK>],
      ]} />
      <Cap text="Andrew Jackson" until={pb} />
    </>);
  }, amb: CROWD, sfx: [[sx(40, "inaugurated"), "applause", 0.22], [sx(40, "inaugurated", 2), "cheer", 0.15], [sx(40, "public", 2), "pop", 0.12]] },
  // 41 The public accepts.
  { a: ln(41), el: (t, dur) => {
    const ac = t(wd(41, "accepts"));
    return (
      <CamK dur={dur} keys={[K(0, 1.06), K(ac, 1.3, 700, 800, 8)]} shake={[[ac, 10, 6]]}>
        <Svg bg={<Plate n="north" />}>
          <Sign x={1500} y={640} w={440} lines={["OPEN HOUSE", "ALL WELCOME"]} post={230} size={52} />
          <WalkMob walkFrom={-10} rows={[
            { y: 950, h: 330, xs: [-300, -60, 180, 420, 660, 900], ps: [7, 1, 9, 10, 7, 9], walk: 1.3, flipPs: [1, 10] },
            { y: 1075, h: 460, xs: [-520, -200, 120, 440, 760], ps: [9, 7, 10, 1, 7], walk: 1.3, flipPs: [1, 10] },
          ]} />
        </Svg>
      </CamK>
    );
  }, amb: CROWD, sfx: [[sx(41, "accepts"), "stampede", 0.35], [sx(41, "accepts"), "cheer", 0.2]] },
  // 42 Earlier that day, the crowd at the Capitol was so big Jackson had to sneak in through a basement door.
  { a: ln(42), el: (t, dur) => {
    const cr = t(wd(42, "crowd")), jk = t(wd(42, "jackson")), sn = t(wd(42, "sneak")), bd = t(wd(42, "basement")), dr = t(wd(42, "door"));
    // close framing of the left stair block (plate zoom 3.2 about 760,700): the basement door sits in the block's
    // front face, Jackson walks along the paved path at its foot (plate y 767), at the depth scale of the facade
    const sp = wspd("vp_wh_andrew_jackson", 1, 166) * 3.5;
    return (<>
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.3, 960, 420), K(cr, 1.0, 960, 540, 20, "inOut"), K(t(wd(42, "big")), 1.15, 960, 700, 10)]}><Svg bg={<Plate n="capitol1829" />}>
          <Win from={cr}><Mob rows={crowdRows(1240, 0.8)} jostle={10} /></Win>
        </Svg></CamK>],
        [jk, <CamK dur={dur} keys={[K(0, 1.0, 960, 700), K(sn, 1.8, 766, 790, 10), K(dr, 2.1, 766, 810, 5)]}><Svg bg={<Plate n="capitol1829" zoom={3.2} ox={760} oy={700} />}>
          <BasementDoor x={766} y={892} openAt={sn} closeAt={dr + 3} s={0.77} />
          <Walker c="vp_wh_andrew_jackson" pose={1} x={766 - sp * (bd - jk)} y={915} h={166} walk={3.5} walkFrom={jk} walkUntil={bd} until={dr + 1} />
        </Svg></CamK>],
      ]} />
      <Cap text="Earlier that day" pos="top" until={cr} />
    </>);
  }, amb: CROWD, sfx: [[sx(42, "crowd"), "cheer", 0.18], [sx(42, "door", 3), "thud", 0.25]] },
  // 43 Now, thousands of people squeeze into the house.
  { a: ln(43), el: (t, dur) => {
    const sq = t(wd(43, "squeeze"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(sq, 1.25, 960, 700, 4), K(sq + R + 4, 1.75, 330, 830, 5)]} shake={[[sq, 10, 8]]}>
        <Svg bg={<Plate n="eastRoom" />}>
          <Shake at={sq} amp={6}><Mob rows={[
            { y: 820, h: 280, xs: [200, 380, 560, 740, 920, 1100, 1280, 1460, 1640, 1820], ps: [0, 3, 1, 2, 8, 0, 11, 3, 1, 2] },
            ...crowdRows(1150),
          ]} jostle={14} /></Shake>
          <Quill pose="nervous_side_glance" x={210} y={1140} h={430} at={sq + R} />
        </Svg>
      </CamK>
    );
  }, amb: CROWD, sfx: [[sx(43, "squeeze"), "rattle", 0.25], [sx(43, "squeeze"), "stampede", 0.2]] },
  // 44 Some climb in through the windows.
  { a: ln(44), el: (t, dur) => {
    const cl = t(wd(44, "climb"));
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(cl, 1.3, 960, 560, 5), K(t(wd(44, "windows")), 1.0, 960, 540, 14, "inOut")]}>
        <Svg bg={<Plate n="eastRoom" zoom={1.7} ox={960} oy={520} />}>
          <Fly at={cl} frames={14} dx={-60} dy={330} rot={-40} cx={960} cy={600}><g transform="rotate(35 960 600)"><Sil p={7} x={960} y={760} h={380} /></g></Fly>
          <Fly at={cl + 10} frames={14} dx={80} dy={330} rot={40} cx={500} cy={600}><g transform="rotate(-30 500 620)"><Sil p={1} x={480} y={780} h={380} flip /></g></Fly>
          <Fly at={cl + 18} frames={14} dx={-60} dy={330} rot={-40} cx={1460} cy={600}><g transform="rotate(30 1460 620)"><Sil p={3} x={1470} y={780} h={380} /></g></Fly>
        </Svg>
      </CamK>
    );
  }, amb: CROWD, sfx: [[sx(44, "climb", 14), "thud", 0.2], [sx(44, "climb", 24), "thud", 0.18], [sx(44, "climb", 32), "thud", 0.18]] },
  // 45 Justice Joseph Story writes: "The reign of King Mob seemed triumphant."
  { a: ln(45), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(45, "writes")), 1.2, 960, 440, 10), K(t(wd(45, "mob")), 1.35, 960, 440, 6)]}>
      <Svg bg={<Plate n="eastRoom" />} dim={0.5}>
        <Mob rows={crowdRows(1180)} jostle={10} />
        <Quote x={960} y={430} w={1180} lines={["“The reign of KING MOB", "seemed triumphant.”"]} at={t(wd(45, "writes"))} size={74} />
      </Svg>
    </CamK>
    <Cap text="Justice Joseph Story" until={t(wd(45, "reign"))} />
  </>), amb: CROWD, sfx: [[sx(45, "writes"), "scribble", 0.18]] },
  // 46 How do you clear a mob?
  { a: ln(46), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.04), K(t(wd(46, "mob")), 1.45, 820, 640, 5)]}>
      <Svg bg={<Plate n="studio" />}>
        <Thumb n="eastRoom" x={1580} y={300} w={360} rot={-3} />
        <Quill pose="pardon_plea" x={820} y={1010} h={500} talk />
        <QMarks x={820} y={620} at={t(wd(46, "mob"))} spread={210} />
      </Svg>
    </CamK>
  ) },
  // 47 Staff carry the punch out onto the lawn.
  { a: ln(47), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.1, 700, 700), K(t(wd(47, "punch")), 1.5, 640, 780, 8), K(t(wd(47, "lawn")), 1.1, 900, 600, 16, "inOut")]}>
      <Svg bg={<Plate n="southLawn" />}>
        <Walker c="vp_wh_sil_period" pose={4} x={520} y={1040} h={420} walk={1} walkFrom={-8} armSwing={0}>
          <P k="wh_props_1814" p={16} x={530} y={960} h={210} />
        </Walker>
      </Svg>
    </CamK>
  ), amb: CROWD, sfx: [[sx(47, "punch"), "splash", 0.15]] },
  // 48 The mob follows the punch.
  { a: ln(48), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(48, "follows")), 1.3, 700, 780, 8), K(t(wd(48, "punch")), 1.4, 1450, 860, 6)]}>
      <Svg bg={<Plate n="southLawn" />}>
        <P k="wh_props_1814" p={16} x={1500} y={1000} h={220} />
        <WalkMob walkFrom={t(wd(48, "follows")) - 30} rows={[
          { y: 980, h: 330, xs: [-260, -20, 220, 460], ps: [7, 9, 7, 10], walk: 2.2, flipPs: [1, 10] },
          { y: 1090, h: 430, xs: [-420, -140, 140, 420], ps: [7, 1, 7, 9], walk: 2.2, flipPs: [1, 10] },
        ]} />
      </Svg>
    </CamK>
  ), amb: CROWD, sfx: [[sx(48, "follows"), "stampede", 0.35]] },
  // 49 Jackson himself escapes, through a window or a side door.
  { a: ln(49), el: (t, dur) => {
    const wn = t(wd(49, "window")), sd = t(wd(49, "side")), es = t(wd(49, "escapes")) + R;
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(49, "himself")), 1.5, 960, 560, 8), K(es, 1.9, 960, 560, 4)]}><Svg bg={<Plate n="eastRoom" />}>
          <Act c={AJ} x={960} y={940} h={440} e={[[0, 3], [es, 4]]} sweat={es} />
          <Mob rows={crowdRows(1180)} jostle={14} />
        </Svg></CamK>],
        [wn, <CamK dur={dur} keys={[K(0, 1.0), K(wn + 2, 1.3, 960, 520, 6)]}><Svg bg={<Plate n="north" zoom={2.4} ox={960} oy={420} />}>
          <Half x0={0} x1={t(wd(49, "or")) <= 0 ? 960 : 1920} id="wh1-l49a"><V c={AJ} p={6} x={960} y={1000} h={600} /></Half>
        </Svg></CamK>],
        [t(wd(49, "or")), <CamK dur={dur} keys={[K(0, 1.03), K(sd, 1.12, 1180, 540, 10)]}><Svg bg={<rect width={1920} height={1080} fill="#1d1712" />}>
          <Half x0={0} x1={955} id="wh1-l49b"><Plate n="north" zoom={2.4} ox={960} oy={420} /><V c={AJ} p={6} x={480} y={980} h={560} /></Half>
          <Half x0={965} x1={1920} id="wh1-l49c"><SideRoom />
            <Walker c="vp_wh_andrew_jackson" pose={1} x={1250} y={800} h={400} walk={1.5} walkFrom={sd} at={sd} /></Half>
        </Svg></CamK>],
      ]} />
    );
  }, amb: CROWD, sfx: [[sx(49, "escapes", R), "boing", 0.1], [sx(49, "window"), "whoosh", 0.15], [sx(49, "side"), "whoosh", 0.12]] },
  // 50 Sources disagree.
  { a: ln(50), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.03), K(t(wd(50, "disagree")), 1.15, 960, 440, 6)]}>
      <Svg bg={<rect width={1920} height={1080} fill="#1d1712" />}>
        <Half x0={0} x1={955} id="wh1-l50a"><Plate n="north" zoom={2.4} ox={960} oy={420} /><V c={AJ} p={6} x={480} y={980} h={560} /></Half>
        <Half x0={965} x1={1920} id="wh1-l50b"><SideRoom />
          <Walker c="vp_wh_andrew_jackson" pose={1} x={1250 + wspd("vp_wh_andrew_jackson", 1, 400) * 1.5 * Math.max(0, ln(50) * 30 - wd(49, "side") * 30)} y={800} h={400} /></Half>
        <BigQ x={960} y={300} at={t(wd(50, "disagree"))} size={300} />
      </Svg>
    </CamK>
  ) },
  // 51 He spends the night at a hotel.
  { a: ln(51), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0), K(4, 1.15, 800, 540, 20, "inOut"), K(t(wd(51, "night")), 1.6, 620, 600, 8)]}>
      <Svg bg={<Plate n="blairHouse" grade="night" flip />}>
        <Sign x={960} y={590} w={340} lines={["HOTEL"]} size={70} fill="#e8d6a8" />
        <Act c={AJ} x={560} y={1050} h={500} e={4} />
        <Zzz x={1260} y={430} at={t(wd(51, "night"))} />
      </Svg>
    </CamK>
  ), amb: [["night", 0.08]] },
  // 52 Now, a myth check.
  { a: ln(52), el: (t, dur) => (<>
    <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(52, "myth")), 1.3, 560, 560, 5)]}>
      <Svg bg={<Plate n="studio" />}>
        <Quill pose="deadpan_wings_folded" x={520} y={1010} h={500} talk />
      </Svg>
    </CamK>
    <Stamp lines={["MYTH CHECK"]} at={t(wd(52, "myth"))} x={1330} y={360} rot={-8} variant="dark" />
  </>) },
  // 53 The "house totally trashed" story is probably exaggerated.
  { a: ln(53), el: (t, dur) => {
    const tt = t(wd(53, "totally")), tr = t(wd(53, "trashed"));
    return (<>
      <CamK dur={dur} keys={[K(0, 1.0), K(tt, 1.25, 960, 640, 8), K(tr, 1.45, 960, 700, 4), K(t(wd(53, "probably")), 1.0, 960, 540, 16, "inOut")]} shake={[[tt, 8, 8], [tr, 8, 10]]}>
        <Svg bg={<Plate n="eastRoom" grade="sepia" />}>
          <Shake at={0} amp={6}><Mob rows={crowdRows(1150)} jostle={30} /></Shake>
          <Fly at={4} frames={40} dx={700} dy={-300} rot={720} cx={500} cy={700}><P k="wh_props_1814" p={17} x={500} y={760} h={140} /></Fly>
          <Fly at={14} frames={40} dx={-650} dy={-260} rot={-600} cx={1450} cy={700}><P k="wh_props_1814" p={24} x={1450} y={760} h={130} /></Fly>
          <Fly at={24} frames={40} dx={500} dy={-350} rot={500} cx={900} cy={720}><P k="wh_props_1814" p={21} x={900} y={780} h={140} /></Fly>
          <P k="wh_props_1814" p={23} x={1250} y={1010} h={150} />
        </Svg>
      </CamK>
      <Cap text={"“House totally trashed”"} pos="top" until={t(wd(53, "probably"))} />
      <Stamp lines={["PROBABLY", "EXAGGERATED"]} at={t(wd(53, "exaggerated"))} x={1300} y={360} rot={-8} variant="dark" />
    </>);
  }, amb: [["crowd", 0.12]], sfx: [[4, "glass", 0.25], [sx(53, "totally"), "crash", 0.3], [24, "glass", 0.2], [sx(53, "trashed"), "crash", 0.3]] },
  // 54 Most witnesses reported broken glass and china, muddy boots on satin chairs, and not much else.
  { a: ln(54), el: (t, dur) => {
    const gl = t(wd(54, "broken")), ch = t(wd(54, "china")), md = t(wd(54, "muddy")), nt = t(wd(54, "not"));
    return (
      <Steps s={[
        [0, <CamK dur={dur} keys={[K(0, 1.0), K(2, 1.1, 960, 600, 30, "inOut")]}><Svg bg={<Plate n="eastRoom" />} /></CamK>],
        [gl, <CamK dur={dur} keys={[K(0, 1.0, 960, 700), K(t(wd(54, "glass")), 1.35, 980, 860, 6)]}><Svg bg={<Plate n="eastRoom" zoom={3} ox={960} oy={1080} />}>
          <P k="wh_props_1814" p={22} x={760} y={900} h={220} />
          <P k="wh_props_1814" p={23} x={1200} y={950} h={300} />
        </Svg></CamK>],
        [ch, <CamK dur={dur} keys={[K(0, 1.0, 960, 700), K(ch + 2, 1.3, 1000, 820, 6)]}><Svg bg={<Plate n="eastRoom" zoom={3} ox={700} oy={1080} />}>
          <P k="wh_props_1814" p={17} x={760} y={950} h={360} />
          <P k="wh_props_1814" p={24} x={1250} y={980} h={330} />
        </Svg></CamK>],
        [md, <CamK dur={dur} keys={[K(0, 1.0, 1300, 540), K(t(wd(54, "boots")), 1.6, 1500, 240, 6)]}><Svg bg={<Plate n="eastRoom" zoom={2.6} ox={1850} oy={1000} />}>
          <P k="wh_props_1814" p={21} x={1560} y={300} h={250} />
        </Svg></CamK>],
        [nt, <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(54, "much")), 1.6, 1190, 760, 6)]}><Svg bg={<Plate n="eastRoom" />}>
          <Quill pose="deadpan_wings_folded" x={1180} y={1000} h={330} />
        </Svg></CamK>],
      ]} />
    );
  }, sfx: [[sx(54, "broken"), "glass", 0.3], [sx(54, "china"), "crash", 0.25], [sx(54, "muddy"), "thud", 0.2]] },
  // 55 One supporter called the damage "trivial."
  { a: ln(55), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(55, "called")), 1.2, 860, 540, 8), K(t(wd(55, "trivial")), 1.6, 1190, 760, 4)]}>
      <Svg bg={<Plate n="eastRoom" />} dim={0.45}>
        <Quill pose="deadpan_wings_folded" x={1180} y={1000} h={330} />
        <Quote x={760} y={420} w={720} lines={["“Trivial.”"]} at={t(wd(55, "called"))} size={110} by="- a Jackson supporter" />
      </Svg>
    </CamK>
  ) },
  // 56 Damage Meter: three.
  { a: ln(56), el: (t, dur) => {
    const th = t(wd(56, "three")) - 10;
    return (
      <CamK dur={dur} keys={[K(0, 1.0), K(th, 1.45, 680, 640, 8), K(th + 18, 1.6, 1460, 720, 4)]}>
        <Svg bg={<Plate n="studio" zoom={1.2} ox={700} oy={800} />}>
          <Meter x={760} y={880} w={1100} score={3} at={th} />
          <Quill pose="nervous_side_glance" x={1480} y={1060} h={470} talk />
        </Svg>
      </CamK>
    );
  }, sfx: [[sx(56, "three", 4), "clang", 0.2]] },
  // 57 Plus a lot of mopping.
  { a: ln(57), el: (t, dur) => (
    <CamK dur={dur} keys={[K(0, 1.0), K(t(wd(57, "mopping")), 1.45, 860, 760, 6), K(t(wd(57, "mopping")) + 38, 1.7, 650, 660, 12, "inOut")]}>
      <Svg bg={<Plate n="studio" />}>
        <Meter x={1630} y={600} w={440} score={3} at={-40} />
        <Quill pose="deadpan_wings_folded" x={640} y={1010} h={480} talk />
        <MopBucket x={1080} y={1010} s={0.95} at={t(wd(57, "mopping"))} />
      </Svg>
    </CamK>
  ), sfx: [[sx(57, "mopping"), "splash", 0.2]] },
];

export const WhiteHouse1: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS} noAudio={noAudio} />;
