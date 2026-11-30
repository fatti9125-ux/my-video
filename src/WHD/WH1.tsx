import React from "react";
import { Episode, epDuration, makeAlign, Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cam, Cap, Card, Puff, QMarks, Quill, Speed, Stamp } from "../Thanksgiving3/Kit";
import { Fling, Zzz } from "../VP/Pilot";
import { Act, Bubble, DownArrow, INK, Sweat, USMap, V } from "../VP/VKit";
import { CamK, DisasterCard, Flames, Meter, P, Plate, PlateFG, Smoke, Stink, Storm } from "./WKit";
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

/** A packed 1829 crowd from behind (3 depth rows). */
const crowdRows = (y: number, s = 1) => [
  { y: y - 120 * s, h: 300 * s, xs: [80, 300, 520, 760, 980, 1200, 1430, 1660, 1880], ps: [0, 3, 1, 2, 8, 0, 11, 3, 1] },
  { y: y - 50 * s, h: 380 * s, xs: [-40, 230, 500, 790, 1080, 1360, 1640, 1940], ps: [2, 1, 0, 3, 1, 2, 0, 3], flip: true },
  { y, h: 460 * s, xs: [120, 450, 800, 1150, 1500, 1830], ps: [1, 3, 0, 2, 1, 0] },
];

export const SHOTS: Shot[] = [
  // 0-1 August 24th, 1814. / The President's table is set for forty guests.
  { a: ln(0), el: (t, dur) => {
    const tb = t(wd(1, "table"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.06} oy="40%"><Svg bg={<Plate n="dining" grade="warm" />}><WallPortrait /></Svg></Cam>],
        [tb, <Cam dur={dur} from={1.25} to={1.32} ox="50%" oy="78%"><Svg bg={<Plate n="dining" grade="warm" />}><WallPortrait /></Svg></Cam>],
      ]} />
      <Cap text="August 24, 1814" until={t(ln(1))} />
      <Cap text="Table for 40" at={t(wd(1, "forty"))} />
    </>);
  } },
  // 2 Hot food.
  { a: ln(2), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.08} oy="70%">
      <Svg bg={<Plate n="dining" grade="warm" zoom={2.4} ox={960} oy={980} />}>
        <P k="wh_props_1814" p={5} x={960} y={930} h={430} />
        <Steam x={960} y={560} s={1.3} />
      </Svg>
    </Cam>
  ) },
  // 3 Fine wine.
  { a: ln(3), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.07} oy="60%">
      <Svg bg={<Plate n="dining" grade="warm" zoom={2.4} ox={1400} oy={900} />}>
        <P k="wh_props_1814" p={6} x={800} y={960} h={620} />
        <P k="wh_props_1814" p={7} x={1140} y={960} h={400} />
        <Sparkle x={1000} y={560} r={330} />
      </Svg>
    </Cam>
  ) },
  // 4 Then the guests arrive.
  { a: ln(4), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} ox="60%" oy="60%">
      <Svg bg={<Plate n="north" grade="dusk" />}>
        <Walker c="vp_wh_redcoat" pose={2} x={260} y={985} h={420} walk={1} walkFrom={-20} />
        <Walker c="vp_wh_redcoat" pose={2} x={600} y={1000} h={430} walk={1} walkFrom={-12} />
        <Walker c="vp_wh_redcoat" pose={2} x={940} y={1015} h={440} walk={1} walkFrom={-4} />
      </Svg>
    </Cam>
  ) },
  // 5 They're British.
  { a: ln(5), el: (t, dur) => {
    const br = t(wd(5, "british"));
    return (
      <Cam dur={dur} from={1.0} to={1.04} punch={{ at: br, frames: 5, to: 1.12, ox: "50%", oy: "35%" }}>
        <Svg bg={<Plate n="dining" grade="warm" zoom={1.5} ox={1300} oy={600} />}>
          <Act c={RC} x={540} y={1400} h={1000} e={[[0, 0], [br + R, 5]]} gesture={8} />
          <Act c={RC} x={1380} y={1400} h={1000} e={[[0, 0], [br + R + 3, 5]]} gesture={8} />
          <Act c={RC} x={960} y={1480} h={1120} e={[[0, 0], [br, 5]]} gesture={10} />
        </Svg>
      </Cam>
    );
  } },
  // 6 They eat the dinner.
  { a: ln(6), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} oy="60%">
      <Feast grade="warm" id="l6" chewFrom={t(wd(6, "eat"))} toast={t(wd(6, "dinner"))} eaten={t(wd(6, "dinner")) + 8} />
    </Cam>
  ) },
  // 7 And then they set the house on fire.
  { a: ln(7), el: (t, dur) => {
    const set = t(wd(7, "set"));
    return (
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} oy="60%"><Svg bg={<Plate n="north" grade="night" />}>
          <Walker c="vp_wh_redcoat" pose={7} x={760} y={1010} h={450} walk={1} walkFrom={-16} />
        </Svg></Cam>],
        [set, <Cam dur={dur} from={1.0} to={1.06} oy="45%" punch={{ at: t(wd(7, "fire")), frames: 5, to: 1.1, ox: "50%", oy: "40%" }}><Svg bg={<Plate n="burning" />}>
          <Flames x={620} y={415} s={0.9} at={set} seed={1} />
          <Flames x={1000} y={405} s={1.1} at={set + 3} seed={3} />
          <Flames x={1380} y={415} s={0.85} at={set + 6} seed={5} />
          <Smoke x={1000} y={330} s={1.2} at={set} />
          <Walker c="vp_wh_redcoat" pose={7} x={240} y={1050} h={450} walk={1} walkFrom={set - 6} />
        </Svg></Cam>],
      ]} />
    );
  } },
  // 8 Hi, I'm Quill.
  { a: ln(8), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.04}>
      <Svg bg={<Plate n="studio" />}>
        <Quill pose="speaking_facing_right" x={760} y={1010} h={470} talk />
      </Svg>
    </Cam>
  ) },
  // 9 This is the White House.
  { a: ln(9), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.08} ox="50%" oy="45%">
      <Svg bg={<Plate n="north" />}>
        <Quill pose="speaking_facing_right" x={330} y={1040} h={360} />
      </Svg>
    </Cam>
  ) },
  // 10 Over two centuries, it has been burned, mobbed, cheesed, goated, set on fire again, nearly collapsed, and landed on.
  { a: ln(10), el: (t, dur) => {
    const T = (k: keyof typeof L10) => t(L10[k]);
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.08} to={1.0} oy="45%"><Svg bg={<Plate n="north" />} /></Cam>],
        [T("burned"), <Cam dur={dur} from={1.1} to={1.16} oy="40%"><Svg bg={<Plate n="burning" />}>
          <Flames x={700} y={410} s={1.0} seed={2} /><Flames x={1250} y={410} s={0.95} seed={4} />
        </Svg></Cam>],
        [T("mobbed"), <Cam dur={dur} from={1.05} to={1.1}><Svg bg={<Plate n="eastRoom" />}>
          <Mob rows={crowdRows(1120)} jostle={14} />
        </Svg></Cam>],
        [T("cheesed"), <Cam dur={dur} from={1.0} to={1.06} oy="70%"><Svg bg={<Plate n="north" zoom={1.6} ox={960} oy={800} />}>
          <P k="wh_props_1814" p={11} x={960} y={1050} h={560} />
          <Stink x={960} y={560} s={1.4} />
        </Svg></Cam>],
        [T("goated"), <Cam dur={dur} from={1.0} to={1.06} oy="70%"><Svg bg={<Plate n="southLawn" />}>
          <V c="wh_nanny" p={14} x={700} y={1020} h={470} />
          <V c="wh_nanko" p={10} x={1300} y={1030} h={470} flip />
        </Svg></Cam>],
        [T("set"), <Cam dur={dur} from={1.0} to={1.08} ox="70%" oy="45%"><Svg bg={<Plate n="westWingFire" />}>
          <Flames x={1400} y={470} s={1.1} seed={1} /><Flames x={1600} y={480} s={0.9} seed={4} />
        </Svg></Cam>],
        [T("nearly"), <Cam dur={dur} from={1.0} to={1.06} ox="85%" oy="50%"><Shake at={T("nearly")} amp={7}><Svg bg={<Plate n="pianoCutaway" />} /></Shake></Cam>],
        [T("landed"), <Cam dur={dur} from={1.0} to={1.08} oy="50%"><Svg bg={<Plate n="southLawnNight" />}>
          <BigQ x={1450} y={300} at={T("landed") + 8} size={260} />
        </Svg></Cam>],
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
  } },
  // 11 By a helicopter.
  { a: ln(11), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.05} oy="60%">
      <Svg bg={<Plate n="southLawnNight" />}>
        <Fly at={0} frames={dur} dx={0} dy={330} cx={960} cy={500} ease="out">
          <Shake at={0} amp={3}><PCut k="wh_props_1974" p={0} x={960} y={560} h={300} W={2691} H={966} cut={[2495, 735, 2691, 966]} /></Shake>
        </Fly>
      </Svg>
    </Cam>
    <Cap text="1974" pos="top" at={t(wd(11, "helicopter"))} />
  </>) },
  // 12 And then, by a plane.
  { a: ln(12), el: (t, dur) => {
    const pl = t(wd(12, "plane"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.06} ox="42%" oy="80%">
        <Svg bg={<Plate n="nightRadar" />}>
          <Fly at={0} frames={pl + 10} dx={640} dy={500} rot={22} cx={120} cy={300} ease="in">
            <PCut k="wh_props_1974" p={7} x={120} y={360} h={190} W={1510} H={612} cut={[1424, 478, 1510, 530]} flip />
          </Fly>
          <Speed x={640} y={720} at={pl} frames={6} dir={1} />
        </Svg>
      </Cam>
      <Cap text="1994" pos="top" at={pl} />
    </>);
  } },
  // 13 Today, every disaster, in order.
  { a: ln(13), el: (t, dur) => {
    const ev = t(wd(13, "every"));
    const pins: [Parameters<typeof Thumb>[0]["n"], number, number][] = [["burning", 1390, 220], ["eastRoom", 1580, 225], ["westWingFire", 1765, 215], ["pianoCutaway", 1390, 405], ["southLawnNight", 1580, 410], ["eastWingDemolition", 1765, 400]];
    return (
      <Cam dur={dur} from={1.0} to={1.05} ox="60%" oy="45%">
        <Svg bg={<Plate n="studio" />}>
          {pins.map(([n, x, y], i) => <Thumb key={n} n={n} x={x} y={y} w={160} at={ev + i * 5} rot={(i % 3 - 1) * 4} />)}
          <Quill pose="speaking_facing_right" x={640} y={1010} h={470} talk />
        </Svg>
      </Cam>
    );
  } },
  // 14 I'll be keeping score on the White House Damage Meter.
  { a: ln(14), el: (t, dur) => {
    const dm = t(wd(14, "damage"));
    return (
      <Cam dur={dur} from={1.0} to={1.05} ox="55%">
        <Svg bg={<Plate n="studio" />}>
          <PopG at={dm} x={1330} y={760}><Meter x={1330} y={790} w={780} score={0} at={dm} tile={false} /></PopG>
          <Quill pose="speaking_facing_right" x={470} y={1010} h={480} talk />
        </Svg>
      </Cam>
    );
  } },
  // 15 Zero is "minor scuff".
  { a: ln(15), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.04} ox="40%">
      <Svg bg={<Plate n="studio" zoom={1.25} ox={1300} oy={800} />}>
        <Meter x={1180} y={860} w={1000} score={0} at={-30} tile={false} />
        <Tag2 x={720} y={540} text="MINOR SCUFF" at={t(wd(15, "minor"))} size={62} rot={-8} />
        <Quill pose="speaking_facing_right" x={250} y={1040} h={520} talk />
      </Svg>
    </Cam>
  ) },
  // 16 Ten is "please send a new house".
  { a: ln(16), el: (t, dur) => {
    const nw = t(wd(16, "new"));
    return (
      <Cam dur={dur} from={1.04} to={1.08} ox="40%">
        <Svg bg={<Plate n="studio" zoom={1.25} ox={1300} oy={800} />}>
          <Meter x={1180} y={860} w={1000} score={10} at={0} tile={false} />
          <Tag2 x={1440} y={440} text="PLEASE SEND" at={t(wd(16, "please"))} size={58} rot={7} />
          <Tag2 x={1460} y={510} text="A NEW HOUSE" at={nw} size={58} rot={7} />
          <Swap t={nw} a={<Quill pose="speaking_facing_right" x={250} y={1040} h={520} talk />} b={<Quill pose="nervous_side_glance" x={250} y={1040} h={520} talk />} />
        </Svg>
      </Cam>
    );
  } },
  // 17 Disaster number 1: The Barbecue
  { a: ln(17), el: (_t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.05} oy="40%">
      <Svg bg={<Plate n="burning" />}>
        <Flames x={700} y={410} s={1.0} seed={2} /><Flames x={1250} y={410} s={0.95} seed={5} />
        <Smoke x={720} y={320} s={1.1} /><Smoke x={1260} y={330} s={0.9} color="#4a4440" />
      </Svg>
    </Cam>
    <DisasterCard n={1} title="The Barbecue" />
  </>) },
  // 18 The War of 1812 is going badly.
  { a: ln(18), el: (t, dur) => (<>
    <Cam dur={dur} from={1.55} to={1.65} ox="77%" oy="46%">
      <Svg bg={<USMap pins={[{ lon: -77.03, lat: 38.9, at: 0, name: "WASHINGTON", dy: 50 }]} />}>
        <DownArrow at={t(wd(18, "badly"))} x={640} y={330} w={500} h={260} />
      </Svg>
    </Cam>
    <Cap text="The War of 1812" pos="top" />
  </>) },
  // 19 British troops march on Washington.
  { a: ln(19), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.06} ox="40%" oy="60%">
      <Svg bg={<Plate n="capitol1829" grade="dusk" />}>
        {[1100, 1340, 1580, 1820].map((x, i) => <Walker key={`b${i}`} c="vp_wh_redcoat" pose={2} x={x} y={900} h={280} flip walk={-1} walkFrom={-i * 5} />)}
        {[980, 1260, 1540, 1820].map((x, i) => <Walker key={`f${i}`} c="vp_wh_redcoat" pose={2} x={x} y={1050} h={420} flip walk={-1} walkFrom={-8 - i * 5} />)}
      </Svg>
    </Cam>
    <Cap text="Washington, August 1814" at={t(wd(19, "washington"))} />
  </>) },
  // 20 Dolley Madison is told to leave.
  { a: ln(20), el: (t, dur) => {
    const told = t(wd(20, "told"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.05} ox="75%" oy="50%">
        <Svg bg={<Plate {...WIDE} />}>
          <WallPortraitWide />
          <Act c={DOL} x={1690} y={1060} h={680} e={[[0, 0], [told + R, 3], [t(wd(20, "leave")) + R, 2]]} />
          <Bubble x={420} y={560} w={520} text="LEAVE NOW!" at={told} tail={[-80, 760]} shout size={64} />
        </Svg>
      </Cam>
      <Card text="Dolley Madison" sub="First Lady" until={told} />
    </>);
  } },
  // 21 She refuses to go without one thing: Gilbert Stuart's full-length portrait of George Washington.
  { a: ln(21), el: (t, dur) => {
    const rf = t(wd(21, "refuses")), th = t(wd(21, "thing")), gs = t(wd(21, "gilbert"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} ox="75%" oy="50%"><Svg bg={<Plate {...WIDE} />}>
          <WallPortraitWide />
          <Swap t={rf} a={<Act c={DOL} x={1690} y={1060} h={680} e={2} />} b={<V c={DOL} p={5} x={1690} y={1060} h={620} />} />
        </Svg></Cam>],
        [th, <Cam dur={dur} from={1.04} to={1.1} ox="70%" oy="45%"><Svg bg={<Plate {...WIDE} />}>
          <WallPortraitWide />
          <DolPoint />
        </Svg></Cam>],
        [gs, <Cam dur={dur} from={1.0} to={1.08} ox="50%" oy="35%"><Svg bg={<Plate {...INSERT} grade="warm" />}>
          <Portrait x={960} y={1010} h={900} />
        </Svg></Cam>],
      ]} />
      <Cap text="Gilbert Stuart" at={gs} until={t(wd(21, "george"))} />
      <Cap text="George Washington" at={t(wd(21, "george"))} />
    </>);
  } },
  // 22 It's attached to the wall.
  { a: ln(22), el: (t, dur) => {
    const at = t(wd(22, "attached")), wl = t(wd(22, "wall"));
    const h = 900, W = 1146 * h / 1550, L = 960 - W / 2, T = 1010 - h;
    return (
      <Steps s={[
        [0, <Cam dur={dur} from={1.08} to={1.14} ox="50%" oy="35%"><Svg bg={<Plate {...INSERT} grade="warm" />}>
          <Portrait x={960} y={1010} h={h} />
          <Screws at={at} pts={[[L + 40, T + 40], [L + W - 40, T + 40], [L + 40, 1010 - 40], [L + W - 40, 1010 - 40]]} />
        </Svg></Cam>],
        [wl, <Cam dur={dur} from={1.0} to={1.04} ox="80%" oy="50%"><Svg bg={<Plate {...TIGHT} />}>
          <Shake at={wl} amp={4}><V c={DOL} p={10} x={1580} y={1080} h={760} /></Shake>
          <Sweat x={1310} y={560} at={wl + R} s={1.3} />
        </Svg></Cam>],
      ]} />
    );
  } },
  // 23 There's no time.
  { a: ln(23), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.06} ox="55%" oy="50%">
      <Svg bg={<Plate {...WIDE} />}>
        <WallPortraitWide />
        <Swap t={t(wd(23, "time")) + R} a={<Act c={DOL} x={1450} y={1060} h={680} e={3} />} b={<V c={DOL} p={9} x={1450} y={1060} h={640} />} />
        <Clock x={420} y={420} r={170} at={t(wd(23, "no"))} />
      </Svg>
    </Cam>
  ) },
  // 24 So she orders the frame broken and the canvas cut out.
  { a: ln(24), el: (t, dur) => {
    const fr = t(wd(24, "frame"));
    return (
      <Steps s={[
        [0, <Cam dur={dur} from={1.08} to={1.12} ox="70%" oy="45%"><Svg bg={<Plate {...WIDE} />}>
          <WallPortraitWide />
          <DolPoint />
        </Svg></Cam>],
        [fr, <Cam dur={dur} from={1.0} to={1.06} ox="50%" oy="40%"><Svg bg={<Plate {...INSERT} grade="warm" />}>
          <Portrait x={960} y={1010} h={900} breakAt={t(wd(24, "broken"))} />
        </Svg></Cam>],
        [t(wd(24, "cut")), <Cam dur={dur} from={1.04} to={1.1} ox="50%" oy="40%"><Svg bg={<Plate {...INSERT} grade="warm" />}>
          <Portrait x={960} y={1010} h={900} breakAt={-30} />
        </Svg></Cam>],
      ]} />
    );
  }, sfx: [[Math.round((wd(24, "broken") - ln(24)) * 30), "thud", 0.12]] },
  // 25 Paul Jennings, a fifteen-year-old enslaved servant, is told to help. (dignity: no gag)
  { a: ln(25), el: (t, dur) => {
    const hp = t(wd(25, "help"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.06} ox="45%" oy="45%">
        <Svg bg={<Plate {...WIDE} />}>
          <Win to={hp}><WallPortraitWide /></Win>
          <Swap t={hp} a={<V c="wh_paul_jennings" p={0} x={1450} y={1060} h={640} />} b={<V c="wh_paul_jennings" p={5} x={1250} y={1060} h={620} stress />} />
        </Svg>
      </Cam>
      <Cap text="Paul Jennings, age 15" />
    </>);
  } },
  // 26 Two family friends carry it to a farmhouse for safekeeping.
  { a: ln(26), el: (t, dur) => {
    const fh = t(wd(26, "farmhouse"));
    return (
      <Steps s={[
        [0, <Cam dur={dur} from={1.06} to={1.1}><Svg bg={<Plate n="capitol1829" grade="dusk" zoom={3.9} ox={0} oy={780} />}>
          <Walker c="vp_wh_sil_period" pose={4} x={560} y={1030} h={420} walk={1} walkFrom={-12} armSwing={0} />
        </Svg></Cam>],
        [fh, <Cam dur={dur} from={1.0} to={1.05} ox="60%"><Svg bg={<Plate n="capitol1829" grade="dusk" zoom={3.9} ox={0} oy={780} />}>
          <Farmhouse x={1380} y={760} s={0.8} />
          <Walker c="vp_wh_sil_period" pose={4} x={760} y={920} h={300} walk={1} walkFrom={fh - 20} armSwing={0} />
        </Svg></Cam>],
      ]} />
    );
  } },
  // 27 That night, British soldiers walk in, eat the dinner meant for forty officials, and burn the building.
  { a: ln(27), el: (t, dur) => {
    const eat = t(wd(27, "eat")), burn = t(wd(27, "burn"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} ox="60%" oy="60%"><Svg bg={<Plate n="north" grade="night" />}>
          <Walker c="vp_wh_redcoat" pose={2} x={300} y={990} h={420} walk={1} walkFrom={-30} />
          <Walker c="vp_wh_redcoat" pose={2} x={620} y={1005} h={430} walk={1} walkFrom={-24} />
          <Walker c="vp_wh_redcoat" pose={7} x={930} y={1020} h={440} walk={1} walkFrom={-18} />
        </Svg></Cam>],
        [eat, <Cam dur={dur} from={1.0} to={1.05} oy="60%">
          <Feast grade="night" id="l27" chewFrom={eat} toast={t(wd(27, "forty"))} eaten={t(wd(27, "officials"))} />
        </Cam>],
        [burn, <Cam dur={dur} from={1.0} to={1.06} oy="45%"><Svg bg={<Plate n="burning" />}>
          <Flames x={620} y={415} s={0.9} at={burn} seed={1} />
          <Flames x={1000} y={405} s={1.1} at={burn + 3} seed={3} />
          <Flames x={1380} y={415} s={0.85} at={burn + 6} seed={5} />
          <Smoke x={1000} y={330} s={1.2} at={burn} />
          <Walker c="vp_wh_redcoat" pose={7} x={1700} y={1050} h={450} flip walk={-1} walkFrom={burn - 10} />
        </Svg></Cam>],
      ]} />
      <Cap text="Dinner for 40" at={t(wd(27, "forty"))} until={burn} />
    </>);
  } },
  // 28 The next day, a storm hits.
  { a: ln(28), el: (t, dur) => {
    const st = t(wd(28, "storm"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.06} oy="50%">
        <Svg bg={<Plate n="storm" />}><Storm at={st} groundY={840} /></Svg>
      </Cam>
      <Cap text="August 25, 1814" until={st + 30} />
    </>);
  } },
  // 29 Possibly a tornado.
  { a: ln(29), el: (t, dur) => (
    <Cam dur={dur} from={1.06} to={1.12} oy="60%">
      <Svg bg={<Plate n="storm" />}>
        <Tornado x={1000} y={860} h={620} at={t(wd(29, "tornado")) - 4} />
        <Storm groundY={840} />
        <BigQ x={1450} y={330} at={2} size={240} />
      </Svg>
    </Cam>
  ) },
  // 30 It rips the roofs off government buildings and puts out the fires.
  { a: ln(30), el: (t, dur) => {
    const pu = t(wd(30, "puts")), out = t(wd(30, "out"));
    return (
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.06} oy="45%"><Svg bg={<Plate n="storm" />}>
          <Planks x={330} y={300} at={t(wd(30, "rips"))} n={5} dir={1} />
          <Planks x={1620} y={380} at={t(wd(30, "roofs"))} n={5} dir={-1} />
          <Storm groundY={840} />
        </Svg></Cam>],
        [pu, <Cam dur={dur} from={1.0} to={1.05} oy="45%"><Svg bg={<Plate n="ruins" grade="night" />}>
          <Swap t={out + 6} a={<><Flames x={700} y={410} s={1.0} seed={2} /><Flames x={1250} y={410} s={0.95} seed={5} /></>}
            b={<><Smoke x={760} y={500} s={1.0} color="#9aa0a8" /><Smoke x={1250} y={500} s={1.0} color="#9aa0a8" /></>} />
          <Storm groundY={790} />
        </Svg></Cam>],
      ]} />
    );
  } },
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
  } },
  // 32 The National Weather Service says the debris killed more British soldiers than American guns did.
  { a: ln(32), el: (t, dur) => {
    const db = t(wd(32, "debris"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.05} ox="70%" oy="60%">
        <Svg bg={<Plate n="storm" />}>
          <Planks x={900} y={500} at={db} n={6} dir={1} s={1.1} />
          <Swap t={db + R} a={<Act c={RC} x={1350} y={1020} h={420} e={3} />} b={<Shake at={0} amp={5}><V c={RC} p={8} x={1350} y={1000} h={420} /></Shake>} />
          <Swap t={db + R + 3} a={<Act c={RC} x={1680} y={980} h={360} e={3} />} b={<Fling at={t(wd(32, "guns"))} dx={900}><V c={RC} p={8} x={1680} y={960} h={360} /></Fling>} />
          <Storm groundY={840} />
        </Svg>
      </Cam>
      <Cap text="National Weather Service" pos="top" until={db} />
      <Stamp lines={["WEATHER 1", "BRITISH 0"]} at={t(wd(32, "american"))} x={520} y={330} rot={-8} variant="dark" />
    </>);
  } },
  // 33 The British leave that night.
  { a: ln(33), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} oy="60%">
      <Svg bg={<Plate n="ruins" grade="night" />}>
        <Smoke x={800} y={430} s={0.8} color="#6a6560" />
        <Walker c="vp_wh_redcoat" pose={2} x={760} y={1040} h={430} flip walk={-1} walkFrom={-6} />
        <Walker c="vp_wh_redcoat" pose={2} x={1080} y={1050} h={440} flip walk={-1} walkFrom={-14} />
        <Walker c="vp_wh_redcoat" pose={7} x={1400} y={1060} h={450} flip walk={-1} walkFrom={-22} />
      </Svg>
    </Cam>
  ) },
  // 34 The house is rebuilt.
  { a: ln(34), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.07} oy="45%"><Svg bg={<Plate n="rebuild" />} /></Cam>
    <Cap text="1815 - 1817" at={t(wd(34, "rebuilt"))} />
  </>) },
  // 35 James Monroe moves in in 1817.
  { a: ln(35), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.06} oy="55%">
      <Svg bg={<Plate n="north" />}>
        <Walker c="vp_wh_sil_period" pose={9} x={700} y={830} h={240} walk={1} walkFrom={-4} />
        <Walker c="vp_wh_sil_period" pose={10} x={500} y={845} h={250} flip walk={1} walkFrom={-12} />
      </Svg>
    </Cam>
    <Cap text="James Monroe" until={t(wd(35, "1817"))} />
    <Cap text="1817" at={t(wd(35, "1817"))} />
  </>) },
  // 36 Damage Meter: ten.
  { a: ln(36), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} ox="40%">
      <Svg bg={<Plate n="studio" />}>
        <Meter x={760} y={820} w={920} score={10} at={t(wd(36, "ten")) - 10} />
        <Quill pose="speaking_facing_right" x={1560} y={1010} h={480} flip talk />
      </Svg>
    </Cam>
  ) },
  // 37 We have to start somewhere.
  { a: ln(37), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.04} ox="60%" oy="50%">
      <Svg bg={<Plate n="studio" zoom={1.4} ox={1500} oy={700} />}>
        <Meter x={330} y={900} w={1000} score={10} at={-40} />
        <Quill pose="deadpan_wings_folded" x={1260} y={1120} h={680} talk />
      </Svg>
    </Cam>
  ) },
  // 38 Disaster number 2: The Open House
  { a: ln(38), el: (_t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.06}><Svg bg={<Plate n="eastRoom" />}><Mob rows={crowdRows(1180)} jostle={12} /></Svg></Cam>
    <DisasterCard n={2} title="The Open House" />
  </>) },
  // 39 March 4th, 1829.
  { a: ln(39), el: (_t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.05} oy="55%">
      <Svg bg={<Plate n="capitol1829" />}>
        <Mob rows={crowdRows(1180, 0.8)} jostle={6} />
      </Svg>
    </Cam>
    <Cap text="March 4, 1829" />
  </>) },
  // 40 Andrew Jackson is inaugurated, and the public is invited to the White House.
  { a: ln(40), el: (t, dur) => {
    const pb = t(wd(40, "public"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.06} ox="50%" oy="45%"><Svg bg={<Plate n="capitol1829" zoom={4.2} ox={1205} oy={660} />}>
          {/* on the portico landing (top step tread, plate y 640) at the depth scale of the steps */}
          <Swap t={t(wd(40, "inaugurated"))} a={<Act c={AJ} x={1205} y={576} h={220} e={5} gesture={10} />} b={<V c={AJ} p={5} x={1232} y={576} h={214} stress />} />
          <Mob rows={[
            { y: 1090, h: 500, xs: [80, 330, 600, 1500, 1760], ps: [0, 3, 1, 2, 0] },
            { y: 1230, h: 640, xs: [-60, 250, 1560, 1900], ps: [2, 1, 3, 0], flip: true },
          ]} jostle={10} />
        </Svg></Cam>],
        [pb, <Cam dur={dur} from={1.0} to={1.06} oy="50%"><Svg bg={<Plate n="north" />}>
          <Sign x={1500} y={640} w={440} lines={["OPEN HOUSE", "ALL WELCOME"]} at={pb + 2} post={230} size={52} />
        </Svg></Cam>],
      ]} />
      <Cap text="Andrew Jackson" until={pb} />
    </>);
  } },
  // 41 The public accepts.
  { a: ln(41), el: (t, dur) => (
    <Cam dur={dur} from={1.06} to={1.12} oy="50%">
      <Svg bg={<Plate n="north" />}>
        <Sign x={1500} y={640} w={440} lines={["OPEN HOUSE", "ALL WELCOME"]} post={230} size={52} />
        <WalkMob walkFrom={-10} rows={[
          { y: 950, h: 330, xs: [-300, -60, 180, 420, 660, 900], ps: [7, 1, 9, 10, 7, 9], walk: 1.3, flipPs: [1, 10] },
          { y: 1075, h: 460, xs: [-520, -200, 120, 440, 760], ps: [9, 7, 10, 1, 7], walk: 1.3, flipPs: [1, 10] },
        ]} />
      </Svg>
    </Cam>
  ) },
  // 42 Earlier that day, the crowd at the Capitol was so big Jackson had to sneak in through a basement door.
  { a: ln(42), el: (t, dur) => {
    const cr = t(wd(42, "crowd")), jk = t(wd(42, "jackson")), sn = t(wd(42, "sneak")), bd = t(wd(42, "basement")), dr = t(wd(42, "door"));
    // close framing of the left stair block (plate zoom 3.2 about 760,700): the basement door sits in the block's
    // front face, Jackson walks along the paved path at its foot (plate y 767), at the depth scale of the facade
    const sp = wspd("vp_wh_andrew_jackson", 1, 166) * 3.5;
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.06} ox="45%" oy="60%"><Svg bg={<Plate n="capitol1829" />}>
          <Win from={cr}><Mob rows={crowdRows(1240, 0.8)} jostle={10} /></Win>
        </Svg></Cam>],
        [jk, <Cam dur={dur} from={1.0} to={1.04} ox="50%" oy="75%"><Svg bg={<Plate n="capitol1829" zoom={3.2} ox={760} oy={700} />}>
          <BasementDoor x={766} y={892} openAt={sn} closeAt={dr + 3} s={0.77} />
          <Walker c="vp_wh_andrew_jackson" pose={1} x={766 - sp * (bd - jk)} y={915} h={166} walk={3.5} walkFrom={jk} walkUntil={bd} until={dr + 1} />
        </Svg></Cam>],
      ]} />
      <Cap text="Earlier that day" pos="top" until={cr} />
    </>);
  } },
  // 43 Now, thousands of people squeeze into the house.
  { a: ln(43), el: (t, dur) => {
    const sq = t(wd(43, "squeeze"));
    return (
      <Cam dur={dur} from={1.0} to={1.06} punch={{ at: sq, frames: 5, to: 1.08 }}>
        <Svg bg={<Plate n="eastRoom" />}>
          <Shake at={sq} amp={6}><Mob rows={[
            { y: 820, h: 280, xs: [200, 380, 560, 740, 920, 1100, 1280, 1460, 1640, 1820], ps: [0, 3, 1, 2, 8, 0, 11, 3, 1, 2] },
            ...crowdRows(1150),
          ]} jostle={14} /></Shake>
          <Quill pose="nervous_side_glance" x={210} y={1140} h={430} at={sq + R} />
        </Svg>
      </Cam>
    );
  } },
  // 44 Some climb in through the windows.
  { a: ln(44), el: (t, dur) => {
    const cl = t(wd(44, "climb"));
    return (
      <Cam dur={dur} from={1.0} to={1.05} oy="50%">
        <Svg bg={<Plate n="eastRoom" zoom={1.7} ox={960} oy={520} />}>
          <Fly at={cl} frames={14} dx={-60} dy={330} rot={-40} cx={960} cy={600}><g transform="rotate(35 960 600)"><Sil p={7} x={960} y={760} h={380} /></g></Fly>
          <Fly at={cl + 10} frames={14} dx={80} dy={330} rot={40} cx={500} cy={600}><g transform="rotate(-30 500 620)"><Sil p={1} x={480} y={780} h={380} flip /></g></Fly>
          <Fly at={cl + 18} frames={14} dx={-60} dy={330} rot={-40} cx={1460} cy={600}><g transform="rotate(30 1460 620)"><Sil p={3} x={1470} y={780} h={380} /></g></Fly>
        </Svg>
      </Cam>
    );
  } },
  // 45 Justice Joseph Story writes: "The reign of King Mob seemed triumphant."
  { a: ln(45), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.04}>
      <Svg bg={<Plate n="eastRoom" />} dim={0.5}>
        <Mob rows={crowdRows(1180)} jostle={10} />
        <Quote x={960} y={430} w={1180} lines={["“The reign of KING MOB", "seemed triumphant.”"]} at={t(wd(45, "writes"))} size={74} />
      </Svg>
    </Cam>
    <Cap text="Justice Joseph Story" until={t(wd(45, "reign"))} />
  </>) },
  // 46 How do you clear a mob?
  { a: ln(46), el: (t, dur) => (
    <Cam dur={dur} from={1.04} to={1.0} ox="40%">
      <Svg bg={<Plate n="studio" />}>
        <Thumb n="eastRoom" x={1580} y={300} w={360} rot={-3} />
        <Quill pose="pardon_plea" x={820} y={1010} h={500} talk />
        <QMarks x={820} y={620} at={t(wd(46, "mob"))} spread={210} />
      </Svg>
    </Cam>
  ) },
  // 47 Staff carry the punch out onto the lawn.
  { a: ln(47), el: (t, dur) => (
    <Cam dur={dur} from={1.1} to={1.14} panX={-80} oy="60%">
      <Svg bg={<Plate n="southLawn" />}>
        <Walker c="vp_wh_sil_period" pose={4} x={520} y={1040} h={420} walk={1} walkFrom={-8} armSwing={0}>
          <P k="wh_props_1814" p={16} x={530} y={960} h={210} />
        </Walker>
      </Svg>
    </Cam>
  ) },
  // 48 The mob follows the punch.
  { a: ln(48), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} ox="70%" oy="60%">
      <Svg bg={<Plate n="southLawn" />}>
        <P k="wh_props_1814" p={16} x={1500} y={1000} h={220} />
        <WalkMob walkFrom={t(wd(48, "follows")) - 30} rows={[
          { y: 980, h: 330, xs: [-260, -20, 220, 460], ps: [7, 9, 7, 10], walk: 2.2, flipPs: [1, 10] },
          { y: 1090, h: 430, xs: [-420, -140, 140, 420], ps: [7, 1, 7, 9], walk: 2.2, flipPs: [1, 10] },
        ]} />
      </Svg>
    </Cam>
  ) },
  // 49 Jackson himself escapes, through a window or a side door.
  { a: ln(49), el: (t, dur) => {
    const wn = t(wd(49, "window")), sd = t(wd(49, "side"));
    return (
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} oy="55%"><Svg bg={<Plate n="eastRoom" />}>
          <Act c={AJ} x={960} y={940} h={440} e={[[0, 3], [t(wd(49, "escapes")) + R, 4]]} sweat={t(wd(49, "escapes")) + R} />
          <Mob rows={crowdRows(1180)} jostle={14} />
        </Svg></Cam>],
        [wn, <Cam dur={dur} from={1.0} to={1.04} oy="55%"><Svg bg={<Plate n="north" zoom={2.4} ox={960} oy={420} />}>
          <Half x0={0} x1={t(wd(49, "or")) <= 0 ? 960 : 1920} id="wh1-l49a"><V c={AJ} p={6} x={960} y={1000} h={600} /></Half>
        </Svg></Cam>],
        [t(wd(49, "or")), <Cam dur={dur} from={1.0} to={1.03}><Svg bg={<rect width={1920} height={1080} fill="#1d1712" />}>
          <Half x0={0} x1={955} id="wh1-l49b"><Plate n="north" zoom={2.4} ox={960} oy={420} /><V c={AJ} p={6} x={480} y={980} h={560} /></Half>
          <Half x0={965} x1={1920} id="wh1-l49c"><SideRoom />
            <Walker c="vp_wh_andrew_jackson" pose={1} x={1250} y={800} h={400} walk={1.5} walkFrom={sd} at={sd} /></Half>
        </Svg></Cam>],
      ]} />
    );
  } },
  // 50 Sources disagree.
  { a: ln(50), el: (t, dur) => (
    <Cam dur={dur} from={1.03} to={1.06}>
      <Svg bg={<rect width={1920} height={1080} fill="#1d1712" />}>
        <Half x0={0} x1={955} id="wh1-l50a"><Plate n="north" zoom={2.4} ox={960} oy={420} /><V c={AJ} p={6} x={480} y={980} h={560} /></Half>
        <Half x0={965} x1={1920} id="wh1-l50b"><SideRoom />
          <Walker c="vp_wh_andrew_jackson" pose={1} x={1250 + wspd("vp_wh_andrew_jackson", 1, 400) * 1.5 * Math.max(0, ln(50) * 30 - wd(49, "side") * 30)} y={800} h={400} /></Half>
        <BigQ x={960} y={300} at={t(wd(50, "disagree"))} size={300} />
      </Svg>
    </Cam>
  ) },
  // 51 He spends the night at a hotel.
  { a: ln(51), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.06} ox="40%" oy="60%">
      <Svg bg={<Plate n="blairHouse" grade="night" flip />}>
        <Sign x={960} y={590} w={340} lines={["HOTEL"]} size={70} fill="#e8d6a8" />
        <Act c={AJ} x={560} y={1050} h={500} e={4} />
        <Zzz x={1260} y={430} at={t(wd(51, "night"))} />
      </Svg>
    </Cam>
  ) },
  // 52 Now, a myth check.
  { a: ln(52), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.05} ox="30%">
      <Svg bg={<Plate n="studio" />}>
        <Quill pose="deadpan_wings_folded" x={520} y={1010} h={500} talk />
      </Svg>
    </Cam>
    <Stamp lines={["MYTH CHECK"]} at={t(wd(52, "myth"))} x={1330} y={360} rot={-8} variant="dark" />
  </>) },
  // 53 The "house totally trashed" story is probably exaggerated.
  { a: ln(53), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.06} oy="60%">
      <Svg bg={<Plate n="eastRoom" grade="sepia" />}>
        <Shake at={0} amp={6}><Mob rows={crowdRows(1150)} jostle={30} /></Shake>
        <Fly at={4} frames={40} dx={700} dy={-300} rot={720} cx={500} cy={700}><P k="wh_props_1814" p={17} x={500} y={760} h={140} /></Fly>
        <Fly at={14} frames={40} dx={-650} dy={-260} rot={-600} cx={1450} cy={700}><P k="wh_props_1814" p={24} x={1450} y={760} h={130} /></Fly>
        <Fly at={24} frames={40} dx={500} dy={-350} rot={500} cx={900} cy={720}><P k="wh_props_1814" p={21} x={900} y={780} h={140} /></Fly>
        <P k="wh_props_1814" p={23} x={1250} y={1010} h={150} />
      </Svg>
    </Cam>
    <Cap text={"“House totally trashed”"} pos="top" until={t(wd(53, "probably"))} />
    <Stamp lines={["PROBABLY", "EXAGGERATED"]} at={t(wd(53, "exaggerated"))} x={1300} y={360} rot={-8} variant="dark" />
  </>) },
  // 54 Most witnesses reported broken glass and china, muddy boots on satin chairs, and not much else.
  { a: ln(54), el: (t, dur) => {
    const gl = t(wd(54, "broken")), ch = t(wd(54, "china")), md = t(wd(54, "muddy")), nt = t(wd(54, "not"));
    return (
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.04}><Svg bg={<Plate n="eastRoom" />} /></Cam>],
        [gl, <Cam dur={dur} from={1.0} to={1.05} oy="70%"><Svg bg={<Plate n="eastRoom" zoom={3} ox={960} oy={1080} />}>
          <P k="wh_props_1814" p={22} x={760} y={900} h={220} />
          <P k="wh_props_1814" p={23} x={1200} y={950} h={300} />
        </Svg></Cam>],
        [ch, <Cam dur={dur} from={1.0} to={1.05} oy="70%"><Svg bg={<Plate n="eastRoom" zoom={3} ox={700} oy={1080} />}>
          <P k="wh_props_1814" p={17} x={760} y={950} h={360} />
          <P k="wh_props_1814" p={24} x={1250} y={980} h={330} />
        </Svg></Cam>],
        [md, <Cam dur={dur} from={1.0} to={1.05} ox="85%" oy="75%"><Svg bg={<Plate n="eastRoom" zoom={2.6} ox={1850} oy={1000} />}>
          <P k="wh_props_1814" p={21} x={1560} y={300} h={250} />
        </Svg></Cam>],
        [nt, <Cam dur={dur} from={1.0} to={1.04}><Svg bg={<Plate n="eastRoom" />}>
          <Quill pose="deadpan_wings_folded" x={1180} y={1000} h={330} />
        </Svg></Cam>],
      ]} />
    );
  } },
  // 55 One supporter called the damage "trivial."
  { a: ln(55), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.04}>
      <Svg bg={<Plate n="eastRoom" />} dim={0.45}>
        <Quill pose="deadpan_wings_folded" x={1180} y={1000} h={330} />
        <Quote x={760} y={420} w={720} lines={["“Trivial.”"]} at={t(wd(55, "called"))} size={110} by="- a Jackson supporter" />
      </Svg>
    </Cam>
  ) },
  // 56 Damage Meter: three.
  { a: ln(56), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} ox="45%" oy="60%">
      <Svg bg={<Plate n="studio" zoom={1.2} ox={700} oy={800} />}>
        <Meter x={760} y={880} w={1100} score={3} at={t(wd(56, "three")) - 10} />
        <Quill pose="nervous_side_glance" x={1480} y={1060} h={470} talk />
      </Svg>
    </Cam>
  ) },
  // 57 Plus a lot of mopping.
  { a: ln(57), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.04}>
      <Svg bg={<Plate n="studio" />}>
        <Meter x={1630} y={600} w={440} score={3} at={-40} />
        <Quill pose="deadpan_wings_folded" x={640} y={1010} h={480} talk />
        <MopBucket x={1080} y={1010} s={0.95} at={t(wd(57, "mopping"))} />
      </Svg>
    </Cam>
  ) },
];

export const WhiteHouse1: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS} noAudio={noAudio} />;
