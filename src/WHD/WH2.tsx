import React from "react";
import { Episode, epDuration, makeAlign, Shot, Steps, Svg, Swap } from "../Thanksgiving3/Episode";
import { Cam, Cap, Quill, Rig, Stamp } from "../Thanksgiving3/Kit";
import { Act, Bubble, V, Vein } from "../VP/VKit";
import { DisasterCard, Meter, P, Plate, PlateFG, Stink } from "./WKit";
import {
  ButtonGlow, ClipV, Desk, WreckingBall, Writing, zp,
  ArrowSign, Calendar, Dust, Fall, FlowerBed, Haze, Hop, Letter, MissingPoster, Munch, Newspaper, Shards, TadAct, TitleCard, Tremble, Tumble, Whitewash, Wire,
} from "./WH2Parts";
import DATA from "./ep/wh2.json";

/**
 * Part 2 (VO wh2): Disaster 3 "The Cheese" (1837), Disaster 4 "The Goats" (1860s), Disaster 5 "The Roosevelt
 * Renovation" (1902). House style of the VP pilot: one continuous camera move per shot, 1-frame pose/expression
 * swaps on the motivating word (listeners +4 f), whole sheet drawings only (nothing detached), captions in the
 * bottom/top bands, stamps in the empty half. Quill lip-syncs only in his studio (Damage Meter lines).
 */
const D = DATA as unknown as Parameters<typeof makeAlign>[0];
const { ln, wd } = makeAlign(D);
export const WH2_DURATION = epDuration(D);
const R = 4; // listener / reaction delay (frames)
const sfxAt = (line: number, s: number) => Math.round((s - ln(line)) * 30);

/** Studio Damage Meter beat: Quill talks to camera beside the meter (score lands on the number's word). */
const Studio: React.FC<{ dur: number; zoom?: number; ox?: number; oy?: number; flip?: boolean; from?: number; to?: number; children: React.ReactNode }> = ({ dur, zoom, ox, oy, flip, from = 1.0, to = 1.04, children }) => (
  <Cam dur={dur} from={from} to={to}><Svg bg={<Plate n="studio" zoom={zoom} ox={ox} oy={oy} flip={flip} />}>{children}</Svg></Cam>
);

// recurring framings (callbacks return at the exact earlier framing)
const LINCOLN_DESK = <Plate n="elevatorHall" zoom={1.7} ox={1560} oy={600} grade="warm" />;
/** Lincoln writing at his own desk: the desk stands on the floor below frame (no painted desk in this framing), his
 * torso ends at the desk's far edge, forearms and paper lie on the green baize top; the drawing rocks as he writes. */
const LincolnAtDesk: React.FC<{ until?: number }> = ({ until }) => (<>
  <Desk far={880} near={1000} x0={300} x1={1620} />
  <P k="wh_props_1860" p={5} x={1420} y={965} h={92} />
  <P k="wh_props_1860" p={7} x={560} y={975} h={70} />
  <Writing x={960} y={985} until={until}><V c="wh_abraham_lincoln" p={6} x={960} y={985} h={640} /></Writing>
</>);
// Tad's bed = the room's own painted bed (sickroom plate): Nanny stands ON its blanket top.
const BED_Z = 1.7, BED_OX = 1440, BED_OY = 700;
const BED = zp(BED_Z, BED_OX, BED_OY);
const GOAT_BED = <Plate n="sickroom" zoom={BED_Z} ox={BED_OX} oy={BED_OY} />;
const FLOWER_LAWN = <Plate n="southLawn" zoom={1.6} ox={1700} oy={1000} />;
const ELEVATOR = <Plate n="elevatorHall" zoom={1.45} ox={0} oy={560} />;
const EL = zp(1.45, 0, 560);
/** The painted cage's own bars, redrawn in front of whoever is inside the car (U shape around the open doorway). */
const CAGE_FG = <PlateFG n="elevatorHall" zoom={1.45} ox={0} oy={560} id="cage" clip={EL.poly([[112, 360], [259, 360], [259, 789], [419, 787], [419, 360], [506, 360], [506, 808], [112, 808]])} />;
/** Algonquin INSIDE the painted elevator car (hooves on the car floor, behind the bars). */
const PonyInLift: React.FC<{ shake?: number }> = ({ shake = 0 }) => <V c="wh_algonquin" p={4} x={EL.x(292)} y={EL.y(779)} h={EL.s(320)} shake={shake} />;
// Archie in the room's own bed: sitting up against its pillow, the plate's sheet/blanket redrawn over his lap.
const AR_Z = 1.8, AR_OX = 1700, AR_OY = 600;
const AR = zp(AR_Z, AR_OX, AR_OY);
const BED_FG = [[1300, 642], [1380, 617], [1440, 609], [1500, 603], [1560, 605], [1610, 613], [1650, 628], [1690, 646], [1706, 660], [1706, 870], [1300, 870]] as [number, number][];
const FLOWERS = [120, 330, 540, 760, 980, 1200];

export const SHOTS: Shot[] = [
  // ================================================================ DISASTER 3: THE CHEESE
  // 0 Disaster number 3: The Cheese
  { a: ln(0), el: (_t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.06} oy="70%"><Svg bg={<Plate n="eastRoom" />}>
      <P k="wh_props_1814" p={13} x={960} y={1010} h={250} />
    </Svg></Cam>
    <DisasterCard n={3} title="The Cheese" />
  </>) },
  // 1 A New York dairy farmer named Thomas Meacham gives Jackson a wheel of cheese.
  { a: ln(1), el: (t, dur) => {
    const gv = t(wd(1, "gives"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} oy="70%"><Svg bg={<Plate n="north" />}>
          <Rig c="vp_wh_thomas_meacham" pose="9" x={430} y={1010} h={480} walk={1} />
        </Svg></Cam>],
        [gv, <Cam dur={dur} from={1.0} to={1.05} oy="65%"><Svg bg={<Plate n="north" zoom={1.35} ox={960} oy={760} />}>
          <V c="wh_thomas_meacham" p={7} x={700} y={1010} h={600} />
          <Act c="wh_andrew_jackson" x={1480} y={1010} h={640} flip e={[[0, 0], [t(wd(1, "wheel")) + R, 3]]} sweat={t(wd(1, "cheese")) + R} />
        </Svg></Cam>],
      ]} />
      <Cap text="A New York dairy farmer" pos="top" until={t(wd(1, "thomas"))} />
      <Cap text="Thomas Meacham" pos="top" at={t(wd(1, "thomas"))} until={gv} />
      <Cap text="President Andrew Jackson" pos="top" at={t(wd(1, "jackson"))} />
    </>);
  } },
  // 2 It weighs 1,400 pounds.
  { a: ln(2), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.04} oy="80%" punch={{ at: 6, frames: 4, to: 1.05, oy: "85%" }}><Svg bg={<Plate n="eastRoom" zoom={1.3} ox={960} oy={1000} />}>
      <P k="wh_props_1814" p={13} x={820} y={985} h={420} drop={{ frames: 6, height: 900 }} />
      <Dust x={820} y={990} at={6} s={0.45} n={7} />
      <Quill pose="startled_recoil" x={1430} y={1000} h={340} at={6 + R} />
    </Svg></Cam>
    <Cap text="1,400 pounds" pos="top" at={t(wd(2, "1400"))} />
  </>) },
  // 3 It sits in the White House for over a year.
  { a: ln(3), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.06} oy="70%"><Svg bg={<Plate n="eastRoom" />}>
      <P k="wh_props_1814" p={13} x={960} y={930} h={300} />
      <Calendar x={350} y={300} s={0.85} at={t(wd(3, "for"))} every={3} year="1836" />
    </Svg></Cam>
  ) },
  // 4 Ripening.
  { a: ln(4), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.03} oy="80%" punch={{ at: 3, frames: 5, to: 1.12, oy: "75%" }}><Svg bg={<Plate n="eastRoom" zoom={1.8} ox={960} oy={980} />}>
      <Swap t={3} a={<P k="wh_props_1814" p={13} x={960} y={1000} h={480} />} b={<P k="wh_props_1814" p={11} x={960} y={1000} h={760} />} />
      <Stink x={960} y={480} s={1.6} at={3} n={4} />
      <Haze at={3} max={0.22} />
    </Svg></Cam>
  ) },
  // 5 On George Washington's birthday in 1837, Jackson invites the public to eat it.
  { a: ln(5), el: (t, dur) => {
    const jk = t(wd(5, "jackson")), pub = t(wd(5, "public"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.06} oy="45%"><Svg bg={<Plate n="north" />} /></Cam>],
        [jk, <Cam dur={dur} from={1.0} to={1.04} oy="60%"><Svg bg={<Plate n="north" zoom={1.7} ox={960} oy={640} />}>
          <Swap t={t(wd(5, "invites"))} a={<Act c="wh_andrew_jackson" x={960} y={930} h={560} e={0} />} b={<V c="wh_andrew_jackson" p={5} x={990} y={930} h={560} />} />
          <Hop amp={22} period={9} at={pub + 8 + 0}><V c="wh_sil_period" p={1} x={300} y={1200} h={560} at={pub} enter={{ from: "bottom", frames: 6 }} /></Hop>
          <Hop amp={22} period={12} at={pub + 8 + 3}><V c="wh_sil_period" p={2} x={620} y={1230} h={520} at={pub + 3} enter={{ from: "bottom", frames: 6 }} /></Hop>
          <Hop amp={22} period={14} at={pub + 8 + 5}><V c="wh_sil_period" p={0} x={1340} y={1220} h={560} at={pub + 5} enter={{ from: "bottom", frames: 6 }} /></Hop>
          <Hop amp={22} period={11} at={pub + 8 + 2}><V c="wh_sil_period" p={3} x={1660} y={1200} h={540} at={pub + 2} enter={{ from: "bottom", frames: 6 }} /></Hop>
        </Svg></Cam>],
      ]} />
      <Cap text="Washington's Birthday, Feb. 22, 1837" size={64} at={t(wd(5, "george"))} until={jk} />
    </>);
  }, sfx: [[sfxAt(5, wd(5, "public")) + 6, "cheer", 0.07]] },
  // 6 About ten thousand people show up.
  { a: ln(6), el: (t, dur) => {
    const th = t(wd(6, "thousand")), pp = t(wd(6, "people"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.05} oy="70%"><Svg bg={<Plate n="eastRoom" />}>
        <P k="wh_props_1814" p={13} x={960} y={930} h={300} />
        {[[180, 0], [430, 3], [1490, 1], [1740, 2]].map(([x, p], i) => <V key={`a${i}`} c="wh_sil_period" p={p} x={x} y={900} h={330} />)}
        {/* middle row: people stream in through both sides of the room, walking (rigged legs), facing where they go */}
        {([[30, "9", false, 1, 0], [-110, "7", false, 1, 6], [1890, "10", false, -1, 2], [2030, "1", false, -1, 8], [-250, "1", true, 1, 12], [2170, "9", true, -1, 14]] as [number, string, boolean, number, number][]).map(([x, p, fl, w, d], i) => (
          <Rig key={`b${i}`} c="vp_wh_sil_period" pose={p} x={x} y={1010 - (i % 2) * 30} h={430} flip={fl} walk={w} at={th + d} />
        ))}
        {[[230, 1], [560, 2], [1360, 0], [1700, 3]].map(([x, p], i) => <V key={`c${i}`} c="wh_sil_period" p={p} x={x} y={1200} h={520} at={pp + i * 2} enter={{ from: "bottom", frames: 5 }} />)}
      </Svg></Cam>
      <Cap text="About 10,000 people" pos="top" at={t(wd(6, "ten"))} />
    </>);
  }, sfx: [[sfxAt(6, wd(6, "show")), "cheer", 0.08]] },
  // 7 They finish it in two hours.
  { a: ln(7), el: (t, dur) => {
    const steps: [number, number][] = [[0, 360], [t(wd(7, "finish")), 270], [t(wd(7, "it")), 190], [t(wd(7, "two")), 110]];
    const hr = t(wd(7, "hours"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.05} oy="75%"><Svg bg={<Plate n="eastRoom" zoom={1.5} ox={960} oy={960} />}>
        <Steps s={[
          ...steps.map(([f, h]) => [f, <P key={f} k="wh_props_1814" p={13} x={960} y={960} h={h} />] as [number, React.ReactNode]),
          [hr, <P k="wh_props_1814" p={14} x={960} y={960} h={120} />],
        ]} />
        <V c="wh_sil_period" p={6} x={420} y={1080} h={560} shake={3} />
        <V c="wh_sil_period" p={6} x={1500} y={1080} h={560} flip shake={3} />
        <V c="wh_sil_period" p={11} x={160} y={1150} h={620} shake={2} />
        <V c="wh_sil_period" p={9} x={1780} y={1150} h={620} flip shake={2} />
      </Svg></Cam>
      <Cap text="2 hours" pos="top" at={t(wd(7, "two"))} />
    </>);
  } },
  // 8 The smell does not leave in two hours.
  { a: ln(8), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.07} oy="70%"><Svg bg={<Plate n="eastRoom" />}>
      <P k="wh_props_1814" p={14} x={960} y={930} h={90} />
      <Stink x={960} y={840} s={1.4} n={4} />
      <Stink x={420} y={620} s={1.1} at={t(wd(8, "does"))} />
      <Stink x={1520} y={600} s={1.1} at={t(wd(8, "not"))} />
      <Haze max={0.3} />
      <Quill pose="nervous_side_glance" x={260} y={1100} h={420} at={t(wd(8, "leave"))} enter={{ from: "bottom", frames: 7 }} />
    </Svg></Cam>
  ) },
  // 9 A newspaper says the odour was "so strong as to overpower a number of dandies and lackadaisical ladies."
  { a: ln(9), el: (t, dur) => {
    const dn = t(wd(9, "dandies")), la = t(wd(9, "ladies"));
    return (
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.08} oy="50%"><Svg bg={<Newspaper at={t(wd(9, "so"))} cps={50} quote={["...so strong as to overpower", "a number of dandies and", "lackadaisical ladies.”"]} />} /></Cam>],
        [dn, <Cam dur={dur} from={1.04} to={1.08} oy="70%"><Svg bg={<Plate n="eastRoom" />}>
          <Stink x={960} y={600} s={1.3} n={4} />
          <Fall at={2} px={520} py={1010} ang={-84}><V c="wh_sil_period" p={0} x={520} y={1010} h={520} /></Fall>
          <Fall at={la} px={900} py={1010} ang={80}><V c="wh_sil_period" p={2} x={900} y={1010} h={500} /></Fall>
          <Fall at={la + 3} px={1300} py={1010} ang={-80}><V c="wh_sil_period" p={3} x={1300} y={1010} h={500} /></Fall>
          <Fall at={la + 6} px={1660} py={1010} ang={84}><V c="wh_sil_period" p={11} x={1660} y={1010} h={500} /></Fall>
          <Haze max={0.32} />
        </Svg></Cam>],
      ]} />
    );
  }, sfx: [[sfxAt(9, wd(9, "dandies")) + 6, "thud", 0.08], [sfxAt(9, wd(9, "ladies")) + 6, "thud", 0.08]] },
  // 10 The next President, Martin Van Buren, has his staff air out the carpets, take down the curtains, and whitewash the walls.
  { a: ln(10), el: (t, dur) => {
    const has = t(wd(10, "has")), tk = t(wd(10, "take")), an = t(wd(10, "and"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} oy="45%"><Svg bg={<Plate n="eastRoom" zoom={1.4} ox={960} oy={760} />}>
          <Haze max={0.22} />
          <V c="wh_martin_van_buren" p={5} x={960} y={1030} h={660} />
          <Stink x={1300} y={700} s={1.1} />
        </Svg></Cam>],
        [has, <Cam dur={dur} from={1.0} to={1.04} oy="70%"><Svg bg={<Plate n="eastRoom" />}>
          <Haze max={0.16} />
          <Swap t={t(wd(10, "air"))} a={<Act c="wh_martin_van_buren" x={420} y={1010} h={520} e={2} />} b={<V c="wh_martin_van_buren" p={7} x={460} y={1010} h={520} />} />
          <Rig c="vp_wh_sil_period" pose="4" x={1200} y={1020} h={430} walk={1} at={t(wd(10, "air")) - 30} />
        </Svg></Cam>],
        // close shot: Van Buren yanks one of the room's own gold curtains (his sheet curtain recoloured gold, laid over the
        // painted panel; its top runs out of frame, its hem reaches the floor beside his feet)
        [tk, <Cam dur={dur} from={1.0} to={1.04} oy="70%"><Svg bg={<Plate n="eastRoom" zoom={2.6} ox={1254} oy={692} />}>
          <ClipV k="wh_martin_van_buren" p={8} w={879} hpx={780} clip="0,0,879,0,879,780,0,780" ax={640} x={1300} y={836} h={900} rock={0.8}
            recolor={{ clip: "448,0,879,0,879,780,478,780,478,380,448,380", hue: 56, sat: 1.25, bright: 1.8 }} />
        </Svg></Cam>],
        [an, <Cam dur={dur} from={1.0} to={1.04} oy="70%"><Svg bg={<Plate n="eastRoom" />}>
          <Whitewash at={t(wd(10, "whitewash"))} frames={22} y0={40} y1={700} />
          <Act c="wh_martin_van_buren" x={1520} y={1010} h={520} e={[[0, 0], [t(wd(10, "walls")) + R, 5]]} />
        </Svg></Cam>],
      ]} />
      <Cap text="President Martin Van Buren" pos="top" at={t(wd(10, "martin"))} until={has} />
    </>);
  } },
  // 11 Then he bans food at receptions.
  { a: ln(11), el: (t, dur) => {
    const bn = t(wd(11, "bans"));
    return (
      <Cam dur={dur} from={1.0} to={1.04} oy="60%" punch={{ at: t(wd(11, "food")), frames: 5, to: 1.12, ox: "68%", oy: "50%" }}><Svg bg={<Plate n="eastRoom" zoom={1.3} ox={960} oy={760} />}>
        <Whitewash at={-100} frames={1} y0={0} y1={660} />
        <Swap t={bn} a={<Act c="wh_martin_van_buren" x={840} y={1020} h={620} e={2} vein={0} />} b={<V c="wh_martin_van_buren" p={6} x={960} y={1020} h={620} />} />
      </Svg></Cam>
    );
  } },
  // 12 Damage Meter: four.
  { a: ln(12), el: (t, dur) => (
    <Studio dur={dur}>
      <Quill pose="speaking_facing_right" x={480} y={1010} h={540} talk />
      <Meter x={1260} y={700} w={840} score={4} at={Math.max(0, t(wd(12, "four")) - 12)} />
    </Studio>
  ) },
  // 13 Smell Meter: off the chart.
  { a: ln(13), el: (t, dur) => (
    <Studio dur={dur} zoom={1.3} ox={700} oy={600} from={1.04} to={1.0}>
      <Meter x={800} y={700} w={1000} score={10} over title="SMELL METER" at={Math.max(0, t(wd(13, "off")) - 8)} />
      <Stink x={800} y={330} s={1.3} n={4} />
      <Quill pose="nervous_side_glance" x={1580} y={1040} h={560} talk />
    </Studio>
  ) },

  // ================================================================ DISASTER 4: THE GOATS
  // 14 Disaster number 4: The Goats
  { a: ln(14), el: (_t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.05} oy="70%"><Svg bg={<Plate n="southLawn" />}>
      <V c="wh_nanny" p={5} x={760} y={900} h={210} />
      <V c="wh_nanko" p={2} x={1180} y={920} h={210} flip />
    </Svg></Cam>
    <DisasterCard n={4} title="The Goats" />
  </>) },
  // 15 The 1860s.
  { a: ln(15), el: (_t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.06} oy="70%"><Svg bg={<Plate n="southLawn" />}>
      <V c="wh_nanny" p={5} x={760} y={900} h={210} />
      <V c="wh_nanko" p={2} x={1180} y={920} h={210} flip />
    </Svg></Cam>
    <Cap text="The 1860s" pos="top" />
  </>) },
  // 16 Abraham Lincoln's son Tad has two goats, Nanny and Nanko.
  { a: ln(16), el: (t, dur) => {
    const hs = t(wd(16, "has")), tad = t(wd(16, "tad")), nanko = Math.round((wd(16, "and") + 0.3 - ln(16)) * 30);
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.04} oy="80%"><Svg bg={<Plate n="southLawn" zoom={1.4} ox={960} oy={900} />}>
          <Act c="wh_abraham_lincoln" x={700} y={1020} h={700} e={[[0, 0], [t(wd(16, "son")) + R, 5]]} stress />
          <TadAct c="wh_tad_lincoln" x={1250} y={1020} h={470} e={[[0, 0], [tad, 5]]} />
        </Svg></Cam>],
        [hs, <Cam dur={dur} from={1.0} to={1.05} oy="75%"><Svg bg={<Plate n="southLawn" zoom={1.6} ox={700} oy={900} />}>
          <TadAct c="wh_tad_lincoln" x={960} y={1020} h={540} e={5} bounce={6} />
          <Rig c="vp_wh_nanny" pose="5" x={170} y={1030} h={400} walk={1} />
          <Rig c="vp_wh_nanko" pose="2" x={1760} y={1030} h={380} flip walk={-1} />
        </Svg></Cam>],
      ]} />
      <Cap text="Abraham Lincoln" pos="top" until={tad} />
      <Cap text="Tad Lincoln" pos="top" at={tad} until={hs} />
      <Cap text="Nanny" pos="top" at={t(wd(16, "nanny"))} until={nanko} />
      <Cap text="Nanny & Nanko" pos="top" at={nanko} />
    </>);
  } },
  // 17 They live on the grounds.
  { a: ln(17), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} oy="75%"><Svg bg={<Plate n="southLawn" />}>
      <V c="wh_nanny" p={5} x={620} y={930} h={250} />
      <V c="wh_nanko" p={2} x={1340} y={950} h={250} flip />
      <Munch x={760} y={830} s={0.6} />
    </Svg></Cam>
  ) },
  // 18 Mostly.
  { a: ln(18), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.03} oy="70%"><Svg bg={<Plate n="eastRoom" />}>
      <V c="wh_nanko" p={0} x={960} y={1010} h={560} />
      <Munch x={1030} y={720} s={0.8} />
    </Svg></Cam>
  ) },
  // 19 Tad is not a calm child.
  { a: ln(19), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} oy="60%"><Svg bg={<Plate n="eastRoom" zoom={1.3} ox={960} oy={760} />}>
      <Swap t={t(wd(19, "not"))} a={<TadAct c="wh_tad_lincoln" x={800} y={1020} h={560} e={0} />} b={<Hop amp={45} period={8}><V c="wh_tad_lincoln" p={7} x={820} y={1020} h={600} shake={3} /></Hop>} />
      <Quill pose="deadpan_wings_folded" x={1480} y={1020} h={400} />
    </Svg></Cam>
  ) },
  // 20 He harnesses a goat to a chair and drives it through the East Room, scattering a group of visitors from Boston.
  { a: ln(20), el: (t, dur) => {
    const ch = t(wd(20, "chair")), dr = t(wd(20, "drives"));
    // Nanko (rigged, legs trotting) hauls the chair to the right; Tad runs behind it on the reins. Both rigs travel at
    // the same speed (stride-matched heights) so the reins stay taut and no foot slides.
    const GX = 760, GH = 360, TH = 429, v = 2.8;
    const front = GX + (1169 / 603) * GH / 2;
    const hit = (X: number) => dr + Math.max(0, Math.round((X - 40 - front) / v));
    const vis: [number, number, number][] = [[1200, 0, 0], [1300, 2, 1], [1390, 9, 0], [1460, 11, 1]];
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} oy="65%"><Svg bg={<Plate n="eastRoom" zoom={1.25} ox={960} oy={800} />}>
          <TadAct c="wh_tad_lincoln" x={460} y={1020} h={540} e={5} gesture={10} stress />
          <Swap t={ch} a={<><V c="wh_nanko" p={1} x={980} y={1020} h={400} flip /><V c="wh_props_1860" p={0} x={1450} y={1020} h={420} /></>}
            b={<V c="wh_nanko" p={8} x={1200} y={1020} h={400} flip />} />
        </Svg></Cam>],
        [dr, <Cam dur={dur} from={1.0} to={1.04} ox="60%" oy="70%"><Svg bg={<Plate n="eastRoom" />}>
          {vis.map(([X, p, fl], i) => (
            <Tumble key={i} at={hit(X)} dx={700 + i * 60} cx={X} cy={780}><V c="wh_sil_period" p={p} x={X} y={1010} h={400} flip={!!fl} /></Tumble>
          ))}
          <Rig c="vp_wh_nanko" pose="8" x={GX} y={1030} h={GH} flip walk={1} at={dr} />
          <Rig c="vp_wh_tad_lincoln" pose="8" x={GX - (1169 / 603) * GH / 2 - 80} y={1040} h={TH} walk={1} at={dr} />
        </Svg></Cam>],
      ]} />
      <Cap text="The East Room" pos="top" at={t(wd(20, "east"))} until={t(wd(20, "visitors"))} />
      <Cap text="Visitors from Boston" pos="top" at={t(wd(20, "visitors"))} />
    </>);
  }, sfx: [[sfxAt(20, wd(20, "scattering")), "boing", 0.06]] },
  // 21 Shouting, "Get out of the way there!"
  { a: ln(21), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} oy="60%"><Svg bg={<Plate n="eastRoom" zoom={1.4} ox={600} oy={780} />}>
      <V c="wh_tad_lincoln" p={9} x={640} y={1030} h={660} />
      <Rig c="vp_wh_sil_period" pose="7" x={1420} y={1030} h={520} walk={1} at={t(wd(21, "get")) - 20} />
      <Bubble x={1120} y={170} w={1000} text="GET OUT OF THE WAY THERE!" at={t(wd(21, "get"))} tail={[740, 600]} shout size={52} />
    </Svg></Cam>
  ) },
  // 22 In 1863, Lincoln sends a telegram reporting that Nanny was found on Tad's bed, "chewing her little cud."
  { a: ln(22), el: (t, dur) => {
    const tg = t(wd(22, "telegram")), bed = t(wd(22, "bed"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} oy="60%"><Svg bg={LINCOLN_DESK}>
          <LincolnAtDesk />
        </Svg></Cam>],
        [tg, <Cam dur={dur} from={1.0} to={1.06} oy="50%"><Svg bg={<Wire lines={[[t(wd(22, "reporting")), "NANNY WAS FOUND"], [t(wd(22, "found")), "ON TAD'S BED"]]} />} /></Cam>],
        [bed, <Cam dur={dur} from={1.0} to={1.06} oy="60%"><Svg bg={GOAT_BED}>
          <V c="wh_nanny" p={10} x={BED.x(1420)} y={BED.y(648)} h={BED.s(300)} />
          <Munch x={BED.x(1420) + BED.s(150)} y={BED.y(648) - BED.s(205)} s={0.9} at={t(wd(22, "chewing"))} />
        </Svg></Cam>],
      ]} />
      <Cap text="1863" pos="top" at={t(wd(22, "1863"))} until={tg} />
    </>);
  }, sfx: [[2, "scribble", 0.06]] },
  // 23 The gardener complains she's eating the flowers.
  { a: ln(23), el: (t, dur) => {
    const cp = t(wd(23, "complains"));
    return (
      <Cam dur={dur} from={1.0} to={1.05} oy="70%"><Svg bg={FLOWER_LAWN}>
        <V c="wh_sil_period" p={10} x={330} y={1030} h={600} flip />
        <Vein x={420} y={470} at={cp + R} s={1.2} />
        <FlowerBed xs={FLOWERS} y={1060} h={180} eatAt={t(wd(23, "eating"))} eat={[5, 4]} />
        <V c="wh_nanny" p={14} x={1460} y={1040} h={500} />
      </Svg></Cam>
    );
  } },
  // 24 Then Nanny goes missing.
  { a: ln(24), el: (t, dur) => {
    const ms = t(wd(24, "missing"));
    return (
      <Cam dur={dur} from={1.0} to={1.05} oy="70%"><Svg bg={FLOWER_LAWN}>
        <FlowerBed xs={FLOWERS} y={1060} h={180} gone={[4, 5]} />
        <TadAct c="wh_tad_lincoln" x={620} y={1030} h={560} e={[[0, 0], [ms + R, 4]]} tears={ms + R} />
        <MissingPoster x={1400} y={470} at={ms} post={330} />
      </Svg></Cam>
    );
  } },
  // 25 Lincoln writes, sadly, "poor 'Nanny Goat,' is lost."
  { a: ln(25), el: (t, dur) => {
    const sd = t(wd(25, "sadly")), pr = t(wd(25, "poor"));
    return (
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.05} oy="60%"><Svg bg={LINCOLN_DESK}>
          <LincolnAtDesk until={t(wd(25, "sadly"))} />
        </Svg></Cam>],
        [sd, <Cam dur={dur} from={1.0} to={1.04} oy="40%"><Svg bg={<Plate n="elevatorHall" zoom={2.0} ox={1560} oy={500} grade="warm" />}>
          <Act c="wh_abraham_lincoln" x={960} y={1260} h={1100} e={4} tears={4} />
        </Svg></Cam>],
        [pr, <Cam dur={dur} from={1.0} to={1.06} oy="50%"><Svg bg={<Letter at={pr} cps={17} lines={["poor “Nanny Goat,”", "is lost..."]} sign="A. Lincoln" signAt={t(wd(25, "lost")) + 6} />} /></Cam>],
      ]} />
    );
  }, sfx: [[2, "scribble", 0.06]] },
  // 26 In 1864, another telegram: "Tell Tad the goats and father are very well — especially the goats."
  { a: ln(26), el: (t, dur) => {
    const es = t(wd(26, "especially")), th = t(wd(26, "the", 1));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.04} oy="50%" punch={{ at: es, frames: 6, to: 1.2, ox: "50%", oy: "75%" }}><Svg bg={<Wire size={64} lines={[
          [t(wd(26, "tell")), "TELL TAD THE GOATS"], [t(wd(26, "and")), "AND FATHER ARE"], [t(wd(26, "very")), "VERY WELL --"], [es, "ESPECIALLY THE GOATS."],
        ]} />} /></Cam>],
        [th, <Cam dur={dur} from={1.0} to={1.04} oy="75%"><Svg bg={<Plate n="southLawn" zoom={1.4} ox={960} oy={900} />}>
          <V c="wh_abraham_lincoln" p={7} x={560} y={1030} h={680} />
          <V c="wh_nanny" p={4} x={1150} y={1030} h={440} flip />
          <V c="wh_nanko" p={1} x={1560} y={1030} h={440} flip />
        </Svg></Cam>],
      ]} />
      <Cap text="1864" pos="top" at={t(wd(26, "1864"))} until={es} />
    </>);
  } },
  // 27 Damage Meter: one.
  { a: ln(27), el: (t, dur) => (
    <Studio dur={dur} flip from={1.04} to={1.0}>
      <Meter x={700} y={700} w={820} score={1} at={Math.max(0, t(wd(27, "one")) - 12)} />
      <Quill pose="deadpan_wings_folded" x={1440} y={1010} h={520} talk />
    </Studio>
  ) },
  // 28 Flowerbeds: zero survivors.
  { a: ln(28), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.04} oy="80%"><Svg bg={FLOWER_LAWN}>
      <FlowerBed xs={FLOWERS} y={1060} h={180} wiltAt={4} />
      <V c="wh_nanny" p={4} x={1560} y={1040} h={440} />
      <Munch x={1740} y={760} s={0.8} />
    </Svg></Cam>
    <Stamp lines={["ZERO", "SURVIVORS"]} at={t(wd(28, "survivors"))} x={560} y={300} rot={-8} variant="dark" />
  </>) },

  // ================================================================ DISASTER 5: THE ROOSEVELT RENOVATION
  // 29 Disaster number 5: The Roosevelt Renovation
  { a: ln(29), el: (_t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.05}><Svg bg={<Plate n="conservatories" />} /></Cam>
    <TitleCard n={5} title="The Roosevelt Renovation" />
  </>) },
  // 30 The year is 1902.
  { a: ln(30), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.06} oy="55%"><Svg bg={<Plate n="conservatories" />} /></Cam>
    <Cap text="1902" pos="top" at={t(wd(30, "1902"))} />
  </>) },
  // 31 Theodore Roosevelt has six children and the office is inside the family's house.
  { a: ln(31), el: (t, dur) => {
    const six = t(wd(31, "six")), an = t(wd(31, "and"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.04} oy="80%"><Svg bg={<Plate n="conservatories" zoom={1.35} ox={960} oy={1000} />}>
          <V c="wh_theodore_roosevelt" p={8} x={620} y={1030} h={660} />
          {/* the children are already beside him; on "six" they light up and jump (no sliding entrances) */}
          <Swap t={six + R} a={<Act c="wh_quentin" x={1120} y={1030} h={420} e={0} />} b={<Act c="wh_quentin" x={1120} y={1030} h={420} e={5} bounce={22} />} />
          <Swap t={six + R + 3} a={<Act c="wh_kermit" x={1420} y={1030} h={480} e={0} />} b={<Act c="wh_kermit" x={1420} y={1030} h={480} e={5} bounce={14} />} />
          <Swap t={six + R + 6} a={<Act c="wh_archie" x={1700} y={1030} h={440} e={0} />} b={<Act c="wh_archie" x={1700} y={1030} h={440} e={5} bounce={18} />} />
        </Svg></Cam>],
        [an, <Cam dur={dur} from={1.0} to={1.05} oy="60%"><Svg bg={<Plate n="elevatorHall" />}>
          <Act c="wh_kermit" x={420} y={930} h={380} e={5} />
          <Rig c="vp_wh_quentin" pose="7" x={1000} y={940} h={330} flip walk={-1} at={t(wd(31, "and"))} />
          <Act c="wh_theodore_roosevelt" x={1300} y={1020} h={600} e={[[0, 0], [t(wd(31, "inside")) + R, 4]]} sweat={t(wd(31, "inside")) + R} />
        </Svg></Cam>],
      ]} />
      <Cap text="Theodore Roosevelt" pos="top" until={six} />
      <Cap text="Six children" pos="top" at={six} until={an} />
    </>);
  } },
  // 32 Something has to go.
  { a: ln(32), el: (t, dur) => {
    const go = t(wd(32, "go"));
    return (
      <Cam dur={dur} from={1.0} to={1.04} oy="40%" punch={{ at: go, frames: 4, to: 1.1, ox: "50%", oy: "35%" }}><Svg bg={<Plate n="elevatorHall" zoom={1.6} ox={1300} oy={500} />}>
        <Act c="wh_theodore_roosevelt" x={960} y={1220} h={960} e={[[0, 4], [go, 2]]} vein={go} />
      </Svg></Cam>
    );
  } },
  // 33 That something is the glass conservatories, the greenhouses, which are torn down.
  { a: ln(33), el: (t, dur) => {
    const wh = t(wd(33, "which")), tn = t(wd(33, "torn"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.08} ox="25%" oy="60%"><Svg bg={<Plate n="conservatories" zoom={1.25} ox={300} oy={700} />} /></Cam>],
        [wh, <Cam dur={dur} from={1.0} to={1.03} oy="70%" punch={{ at: tn, frames: 4, to: 1.06, oy: "60%" }}><Svg bg={<Plate n="conservatories" zoom={1.2} ox={1700} oy={760} />}>
          <ClipV k="wh_theodore_roosevelt" p={5} w={1161} hpx={792} clip="0,0,662,0,662,428,410,428,410,792,0,792" ax={258} x={620} y={1040} h={600} />
          <WreckingBall px={1650} py={-220} len={820} hit={tn} from={-62} to={6} />
          <Dust x={1500} y={640} at={tn} s={1.4} n={10} />
          <Shards x={1500} y={600} at={tn} n={12} />
          <Dust x={850} y={820} at={tn + 2} s={0.6} n={7} />
        </Svg></Cam>],
      ]} />
      <Cap text="The glass conservatories" at={t(wd(33, "conservatories"))} until={wh} />
    </>);
  }, sfx: [[sfxAt(33, wd(33, "torn")), "rattle", 0.1]] },
  // 34 In their place, a new office building.
  { a: ln(34), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.07} ox="40%" oy="60%"><Svg bg={<Plate n="westWing1902" />}>
      <V c="wh_theodore_roosevelt" p={8} x={1600} y={1040} h={560} />
    </Svg></Cam>
  ) },
  // 35 It's described as "temporary."
  { a: ln(35), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.03} oy="60%" punch={{ at: t(wd(35, "temporary")), frames: 5, to: 1.15, ox: "70%", oy: "55%" }}><Svg bg={<Plate n="westWing1902" zoom={1.4} ox={700} oy={900} />}>
      <V c="wh_theodore_roosevelt" p={6} x={960} y={1040} h={660} />
    </Svg></Cam>
  ) },
  // 36 Today, it's called the West Wing.
  { a: ln(36), el: (t, dur) => (<>
    <Cam dur={dur} from={1.0} to={1.06} ox="70%" oy="60%"><Svg bg={<Plate n="north" />}>
      <ArrowSign x={1540} y={800} text="WEST WING" at={t(wd(36, "west"))} />
    </Svg></Cam>
    <Cap text="Today" pos="top" until={t(wd(36, "west"))} />
  </>) },
  // 37 It is still there.  38 It is still, technically, the temporary one.
  { a: ln(37), el: (t, dur) => {
    const tc = Math.round((wd(38, "technically") - ln(37)) * 30), tp = Math.round((wd(38, "temporary") - ln(37)) * 30);
    return (<>
      <Cam dur={dur} from={1.0} to={1.05} oy="70%"><Svg bg={<Plate n="north" zoom={1.25} ox={1300} oy={900} />}>
        <ArrowSign x={1540} y={800} text="WEST WING" />
        <Quill pose="deadpan_wings_folded" x={420} y={1040} h={400} />
        <P k="wh_props_1860" p={6} x={1000} y={1040} h={360} at={tc} drop={{ frames: 6, height: 900 }} />
      </Svg></Cam>
      <Stamp lines={["WEST WING:", "STILL TEMPORARY"]} at={tp} x={1350} y={260} rot={-8} variant="dark" />
    </>);
  } },
  // 39 Meanwhile, the children.
  { a: ln(39), el: (_t, dur) => (
    <Cam dur={dur} from={1.0} to={1.06} oy="65%"><Svg bg={<Plate n="elevatorHall" />}>
      <V c="wh_quentin" p={8} x={760} y={1010} h={520} />
      <V c="wh_kermit" p={8} x={1150} y={1010} h={560} />
    </Svg></Cam>
  ) },
  // 40 When Archie Roosevelt is stuck in bed with measles, his brothers Quentin and Kermit decide to cheer him up.
  { a: ln(40), el: (t, dur) => {
    const hi = t(wd(40, "his")), dc = t(wd(40, "decide"));
    return (<>
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.06} ox="70%" oy="50%"><Svg bg={<Plate n="sickroom" zoom={AR_Z} ox={AR_OX} oy={AR_OY} />}>
          <Act c="wh_archie" x={AR.x(1572)} y={AR.y(680)} h={AR.s(262)} e={[[0, 4], [t(wd(40, "measles")) + R, 3], [t(wd(40, "measles")) + R + 14, 4]]} sweat={t(wd(40, "measles")) + R} />
          <PlateFG n="sickroom" zoom={AR_Z} ox={AR_OX} oy={AR_OY} id="archiebed" clip={AR.poly(BED_FG)} />
        </Svg></Cam>],
        [hi, <Cam dur={dur} from={1.0} to={1.05} oy="60%"><Svg bg={<Plate n="elevatorHall" zoom={1.3} ox={1100} oy={760} />}>
          <Swap t={dc} a={<Act c="wh_quentin" x={700} y={1020} h={540} e={0} />} b={<V c="wh_quentin" p={8} x={700} y={1020} h={560} />} />
          <Swap t={dc + R} a={<Act c="wh_kermit" x={1250} y={1020} h={620} e={0} />} b={<Swap t={t(wd(40, "cheer"))} a={<V c="wh_kermit" p={8} x={1250} y={1020} h={620} />} b={<Act c="wh_kermit" x={1250} y={1020} h={620} e={5} />} />} />
        </Svg></Cam>],
      ]} />
      <Cap text="Archie Roosevelt" pos="top" at={t(wd(40, "archie"))} until={t(wd(40, "measles"))} />
      <Cap text="Measles" pos="top" at={t(wd(40, "measles"))} until={hi} />
      <Cap text="Quentin" pos="top" at={t(wd(40, "quentin"))} until={t(wd(40, "kermit"))} />
      <Cap text="Kermit" pos="top" at={t(wd(40, "kermit"))} until={dc} />
    </>);
  } },
  // 41 With Algonquin.  42 Their pony.
  { a: ln(41), el: (t, dur) => {
    const py = Math.round((wd(42, "pony") - ln(41)) * 30);
    return (<>
      <Cam dur={dur} from={1.0} to={1.04} oy="70%" punch={{ at: py, frames: 5, to: 1.7, ox: "56%", oy: "40%" }}><Svg bg={<Plate n="southLawn" zoom={1.3} ox={960} oy={900} />}>
        <Act c="wh_quentin" x={420} y={1030} h={480} e={5} />
        <V c="wh_algonquin" p={1} x={960} y={1030} h={560} />
        <Act c="wh_kermit" x={1520} y={1030} h={540} e={5} />
      </Svg></Cam>
      <Cap text="Algonquin" pos="top" at={t(wd(41, "algonquin"))} until={py} />
    </>);
  } },
  // 43 They take Algonquin upstairs.
  { a: ln(43), el: (t, dur) => {
    const up = t(wd(43, "upstairs"));
    return (
      <Steps s={[
        [0, <Cam dur={dur} from={1.0} to={1.04} oy="70%"><Svg bg={<Plate n="north" zoom={1.3} ox={960} oy={900} />}>
          <Rig c="vp_wh_quentin" pose="5" x={1250} y={1030} h={460} walk={-1} />
        </Svg></Cam>],
        [up, <Cam dur={dur} from={1.0} to={1.04} oy="65%"><Svg bg={<Plate n="elevatorHall" />}>
          <Rig c="vp_wh_quentin" pose="5" x={1060} y={1010} h={400} walk={-1} at={up} />
          <Act c="wh_kermit" x={1620} y={1010} h={460} e={5} walk={-1} at={up} />
        </Svg></Cam>],
      ]} />
    );
  } },
  // 44 In the elevator.
  { a: ln(44), el: (t, dur) => (
    <Cam dur={dur} from={1.0} to={1.05} ox="30%" oy="55%"><Svg bg={ELEVATOR}>
      <PonyInLift shake={2} />
      {CAGE_FG}
      <Tremble x={EL.x(200)} y={EL.y(560)} at={t(wd(44, "elevator")) + R} s={1.0} />
      <ButtonGlow x={EL.x(522)} y={EL.y(530)} at={t(wd(44, "elevator"))} r={11} />
      <ClipV k="wh_quentin" p={6} w={818} hpx={770} clip="0,0,672,0,672,770,0,770" ax={672} x={EL.x(541)} y={898} h={520} flip />
    </Svg></Cam>
  ), sfx: [[sfxAt(44, wd(44, "elevator")), "ding", 0.08]] },
  // 45 Damage Meter: two.
  { a: ln(45), el: (t, dur) => (
    <Studio dur={dur} zoom={1.2} ox={1300} oy={700}>
      <Quill pose="speaking_facing_right" x={420} y={1080} h={640} talk />
      <Meter x={1240} y={680} w={900} score={2} at={Math.max(0, t(wd(45, "two")) - 12)} />
    </Studio>
  ) },
  // 46 Elevator: traumatised.
  { a: ln(46), el: (t, dur) => {
    const tr = t(wd(46, "traumatised"));
    return (<>
      <Cam dur={dur} from={1.0} to={1.08} ox="30%" oy="55%"><Svg bg={ELEVATOR}>
        <PonyInLift shake={4} />
        {CAGE_FG}
        <Tremble x={EL.x(200)} y={EL.y(560)} at={tr} s={1.2} />
      </Svg></Cam>
      <Stamp lines={["ELEVATOR:", "TRAUMATISED"]} at={tr} x={1360} y={300} rot={-8} variant="dark" />
    </>);
  } },
];

export const WhiteHouse2: React.FC<{ noAudio?: boolean }> = ({ noAudio }) => <Episode data={D} shots={SHOTS} noAudio={noAudio} />;
